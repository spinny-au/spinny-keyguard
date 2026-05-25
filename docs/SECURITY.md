# Security Model

## Secrets

- Plaintext secret values are only present inside Rust memory while needed.
- Secret values are never logged.
- The dashboard receives metadata and masked previews by default.
- Clipboard access is explicit and must auto-clear after 30 seconds.

## Encryption

- At rest: AES-256-GCM.
- Master key derivation: Argon2id.
- Request/client identity: Ed25519.
- Audit integrity: SHA-256 chained entries.

## API Binding

The local API must bind to `127.0.0.1` only. LAN host/client mode is a separate encrypted channel and must never reuse the localhost API binding.

## Future Hardening Checklist

- Pin the self-signed localhost certificate at client registration.
- Use OS biometric unlock where available.
- Zeroize all key material on lock and exit.
- Add tamper detection to the dashboard audit view.
