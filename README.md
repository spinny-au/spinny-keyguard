# KeyGuard

KeyGuard is a local-first secrets manager for the Spinny ecosystem. It runs as a quiet Tauri desktop app with a localhost-only API, an encrypted Rust backend, and a small React dashboard for managing projects, providers, clients, and access logs.

Status: bootstrap scaffold for `spinny-au/spinny-keyguard`.

## Core Principles

- Secrets are encrypted at rest with AES-256-GCM.
- Master passwords are never stored.
- Argon2id derives unlock keys in Rust only.
- API keys never appear in UI, logs, errors, or JavaScript state beyond explicit user entry.
- Local API binds to `127.0.0.1` only.
- LAN host/client mode uses mDNS discovery and mutual Ed25519 authentication.
- Spinny and VSIX integrate through authenticated local API tokens.

## Commands

```bash
npm install
npm run dev
npm run build
npm run tauri dev
```

## Layout

- `src-tauri/` Rust backend, crypto, local API, tray, LAN sync.
- `src/` React dashboard.
- `shared/` TypeScript contracts shared by clients.
- `docs/` architecture, security, and dependency notes.
- `tests/` verification checklist and future integration tests.
