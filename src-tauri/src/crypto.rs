use aes_gcm::{
    aead::{Aead, KeyInit, OsRng},
    Aes256Gcm, Nonce,
};
use argon2::{password_hash::SaltString, Argon2, PasswordHasher};
use rand_core::RngCore;
use zeroize::Zeroize;

#[derive(Debug, thiserror::Error)]
pub enum CryptoError {
    #[error("key derivation failed")]
    Derive,
    #[error("encryption failed")]
    Encrypt,
    #[error("decryption failed")]
    Decrypt,
}

pub struct DerivedKey(pub [u8; 32]);

impl Drop for DerivedKey {
    fn drop(&mut self) {
        self.0.zeroize();
    }
}

pub fn derive_key(master_password: &str, salt: Option<&str>) -> Result<(DerivedKey, String), CryptoError> {
    let salt = salt.map(|s| SaltString::from_b64(s).map_err(|_| CryptoError::Derive)).transpose()?
        .unwrap_or_else(|| SaltString::generate(&mut OsRng));
    let hash = Argon2::default()
        .hash_password(master_password.as_bytes(), &salt)
        .map_err(|_| CryptoError::Derive)?;
    let raw = hash.hash.ok_or(CryptoError::Derive)?;
    let mut key = [0u8; 32];
    key.copy_from_slice(&raw.as_bytes()[..32]);
    Ok((DerivedKey(key), salt.as_str().to_string()))
}

pub fn encrypt(key: &DerivedKey, plaintext: &[u8]) -> Result<(Vec<u8>, [u8; 12]), CryptoError> {
    let cipher = Aes256Gcm::new_from_slice(&key.0).map_err(|_| CryptoError::Encrypt)?;
    let mut nonce = [0u8; 12];
    OsRng.fill_bytes(&mut nonce);
    let ciphertext = cipher.encrypt(Nonce::from_slice(&nonce), plaintext).map_err(|_| CryptoError::Encrypt)?;
    Ok((ciphertext, nonce))
}

pub fn decrypt(key: &DerivedKey, nonce: &[u8; 12], ciphertext: &[u8]) -> Result<Vec<u8>, CryptoError> {
    let cipher = Aes256Gcm::new_from_slice(&key.0).map_err(|_| CryptoError::Decrypt)?;
    cipher.decrypt(Nonce::from_slice(nonce), ciphertext).map_err(|_| CryptoError::Decrypt)
}
