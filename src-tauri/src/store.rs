use crate::models::SecretMetadata;

pub trait SecretStore {
    fn list_metadata(&self) -> Vec<SecretMetadata>;
    fn get_value(&self, id: &str) -> Option<Vec<u8>>;
    fn put_value(&self, metadata: SecretMetadata, encrypted_value: Vec<u8>);
    fn soft_delete(&self, id: &str);
}
