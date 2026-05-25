# KeyGuard Architecture

KeyGuard is an independent Tauri 2 repository. Spinny integrates with it as a local dependency/service, but the project is not part of the Spinny web/local monorepo.

## Runtime Layers

1. Rust core
   - Unlock state and master-password key derivation.
   - AES-256-GCM encryption/decryption.
   - Secret store and append-only audit log.
   - Ed25519 identity and client token signing.

2. Localhost API
   - Binds to `127.0.0.1:52137`.
   - `/health` is unauthenticated and reports lock/mode/version only.
   - Secret value endpoints require authenticated client tokens and per-secret permissions.
   - WebSocket channel will publish key updates, lock changes, host/client events, and provider status changes.

3. Tauri dashboard
   - React + TypeScript + Tailwind.
   - Metadata-first UI: key values are not displayed after save.
   - User actions that could expose or export secrets require explicit confirmation.

4. LAN mode
   - Host mode broadcasts `_keyguard._tcp`.
   - Client mode discovers and requests approval.
   - All LAN payloads are encrypted and mutually authenticated.

## Integration Points

- `spinny-local-minimal` starts KeyGuard as a subprocess and waits for `/health`.
- `spinny.au` may query the local API from the browser only when the local node is available.
- VSIX registers as a separate client and receives scoped key access.
