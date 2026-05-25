#!/usr/bin/env node
import { createServer } from "node:http";
import { randomBytes, createCipheriv, createDecipheriv } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { homedir } from "node:os";
import { join, dirname } from "node:path";
import { mkdirSync, existsSync, readFileSync, writeFileSync } from "node:fs";

const PORT = parseInt(process.env.KEYGUARD_PORT || "47822", 10);
const STORE_DIR = join(homedir(), ".spinny-local");
const DB_PATH = join(STORE_DIR, "keyguard.sqlite");
const KEY_SECRET_PATH = join(STORE_DIR, "keyguard-key-v1.secret");
const KEY_VERSION = 1;

// ── Key management ───────────────────────────────────────────────────────────

function ensureMasterKey() {
  if (existsSync(KEY_SECRET_PATH)) {
    return Buffer.from(readFileSync(KEY_SECRET_PATH, "utf8").trim(), "base64");
  }
  const key = randomBytes(32);
  mkdirSync(dirname(KEY_SECRET_PATH), { recursive: true });
  writeFileSync(KEY_SECRET_PATH, key.toString("base64"), "utf8");
  return key;
}

const MASTER_KEY = ensureMasterKey();

function encrypt(plaintext) {
  const nonce = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", MASTER_KEY, nonce);
  const ct = Buffer.concat([cipher.update(Buffer.from(plaintext, "utf8")), cipher.final()]);
  const tag = cipher.getAuthTag();
  return {
    nonce: nonce.toString("base64"),
    tag: tag.toString("base64"),
    ciphertext: ct.toString("base64"),
  };
}

function decrypt(nonceB64, tagB64, ciphertextB64) {
  const decipher = createDecipheriv("aes-256-gcm", MASTER_KEY, Buffer.from(nonceB64, "base64"));
  decipher.setAuthTag(Buffer.from(tagB64, "base64"));
  const pt = Buffer.concat([decipher.update(Buffer.from(ciphertextB64, "base64")), decipher.final()]);
  return pt.toString("utf8");
}

// ── Database ─────────────────────────────────────────────────────────────────

mkdirSync(STORE_DIR, { recursive: true });
const db = new DatabaseSync(DB_PATH);
db.exec(`
  CREATE TABLE IF NOT EXISTS keys (
    name TEXT PRIMARY KEY,
    key_version INTEGER NOT NULL,
    nonce TEXT NOT NULL,
    tag TEXT NOT NULL,
    ciphertext TEXT NOT NULL,
    metadata TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )
`);

// ── HTTP handlers ────────────────────────────────────────────────────────────

function json(res, data, status = 200) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve) => {
    let body = "";
    req.on("data", (d) => { body += d; });
    req.on("end", () => { try { resolve(JSON.parse(body || "{}")); } catch { resolve({}); } });
  });
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const name = decodeURIComponent(url.pathname.replace(/^\/keys\/?/, "")) || null;

  // Health check
  if (url.pathname === "/health" && req.method === "GET") {
    return json(res, { ok: true, pid: process.pid });
  }

  // GET /keys — list all key names (no values)
  if (url.pathname === "/keys" && req.method === "GET") {
    const rows = db.prepare("SELECT name, metadata, created_at, updated_at FROM keys ORDER BY updated_at DESC").all();
    return json(res, rows.map((r) => ({
      name: r.name,
      metadata: r.metadata ? JSON.parse(r.metadata) : null,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    })));
  }

  // GET /keys/:name — get a key value (returns decrypted)
  if (name && req.method === "GET") {
    const row = db.prepare("SELECT * FROM keys WHERE name = ?").get(name);
    if (!row) return json(res, { error: "not_found" }, 404);
    const value = decrypt(row.nonce, row.tag, row.ciphertext);
    return json(res, {
      name: row.name,
      value,
      metadata: row.metadata ? JSON.parse(row.metadata) : null,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    });
  }

  // POST /keys/:name — store a key
  if (name && req.method === "POST") {
    const body = await readBody(req);
    if (!body.value && body.value !== "") return json(res, { error: "value required" }, 400);
    const { nonce, tag, ciphertext } = encrypt(String(body.value));
    const now = new Date().toISOString();
    const metadata = body.metadata ? JSON.stringify(body.metadata) : null;
    db.prepare(`
      INSERT INTO keys (name, key_version, nonce, tag, ciphertext, metadata, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(name) DO UPDATE SET
        key_version = excluded.key_version, nonce = excluded.nonce, tag = excluded.tag,
        ciphertext = excluded.ciphertext, metadata = excluded.metadata, updated_at = excluded.updated_at
    `).run(name, KEY_VERSION, nonce, tag, ciphertext, metadata, now, now);
    return json(res, { ok: true, name });
  }

  // DELETE /keys/:name
  if (name && req.method === "DELETE") {
    db.prepare("DELETE FROM keys WHERE name = ?").run(name);
    return json(res, { ok: true, name });
  }

  json(res, { error: "not_found" }, 404);
});

server.listen(PORT, "127.0.0.1", () => {
  process.stdout.write(JSON.stringify({ ready: true, port: PORT, pid: process.pid }));
});
