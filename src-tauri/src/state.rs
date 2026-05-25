use std::sync::{Arc, RwLock};

use crate::models::{Health, Mode, SecretMetadata};

#[derive(Clone)]
pub struct AppState {
    inner: Arc<RwLock<Inner>>,
}

#[derive(Default)]
struct Inner {
    locked: bool,
    mode: Option<Mode>,
    secrets: Vec<SecretMetadata>,
}

impl AppState {
    pub fn new() -> Self {
        Self {
            inner: Arc::new(RwLock::new(Inner {
                locked: true,
                mode: Some(Mode::Standalone),
                secrets: Vec::new(),
            })),
        }
    }

    pub fn health(&self) -> Health {
        let guard = self.inner.read().expect("state poisoned");
        Health {
            ok: true,
            locked: guard.locked,
            mode: guard.mode.clone().unwrap_or(Mode::Standalone),
            version: env!("CARGO_PKG_VERSION").to_string(),
        }
    }

    pub fn list_secret_metadata(&self) -> Vec<SecretMetadata> {
        self.inner.read().expect("state poisoned").secrets.clone()
    }

    pub fn lock(&self) {
        if let Ok(mut guard) = self.inner.write() {
            guard.locked = true;
        }
    }
}
