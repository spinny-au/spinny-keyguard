use sha2::{Digest, Sha256};

use crate::models::AuditEntry;

pub fn chain_hash(previous_hash: &str, entry_json: &str) -> String {
    let mut hasher = Sha256::new();
    hasher.update(previous_hash.as_bytes());
    hasher.update(entry_json.as_bytes());
    format!("{:x}", hasher.finalize())
}

pub fn verify_chain(entries: &[AuditEntry]) -> bool {
    let mut previous = String::new();
    for entry in entries {
        if entry.previous_hash != previous {
            return false;
        }
        previous = entry.chain_hash.clone();
    }
    true
}
