# Test Plan

Planned verification:

1. Crypto round trip: derive key, encrypt secret, decrypt with same master password, reject wrong password.
2. Audit chain: append entries, verify tamper detection.
3. Local API binding: confirm listener is `127.0.0.1` only.
4. Lock state: locked API returns 423 for value endpoints.
5. Client registration: token issuance, refresh, revocation.
6. LAN mode: host mDNS broadcast, client approval, encrypted sync, offline cache fallback.
7. UI: value never renders after save; only masked preview appears.
