# Dependency Licence Notes

All dependencies selected for the bootstrap are expected to be MIT, Apache-2.0, BSD, ISC, or similarly permissive. GPL dependencies are not allowed.

| Dependency | Purpose | Licence expectation |
| --- | --- | --- |
| Tauri 2 | Desktop shell | MIT / Apache-2.0 |
| React | Dashboard UI | MIT |
| Tailwind CSS | Styling | MIT |
| lucide-react | Icons | ISC |
| aes-gcm | AES-256-GCM | MIT / Apache-2.0 |
| argon2 | Argon2id KDF | MIT / Apache-2.0 |
| ed25519-dalek | Ed25519 signing | BSD-3-Clause |
| axum / tokio | Local API server | MIT |
| mdns-sd | LAN discovery | MIT / Apache-2.0 |
| zeroize | Memory zeroing | MIT / Apache-2.0 |

Before first release, run `cargo deny` and `npm ls --json` licence checks and record exact versions.
