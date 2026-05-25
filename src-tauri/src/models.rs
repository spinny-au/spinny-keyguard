use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Mode {
    Standalone,
    Host,
    Client,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "SCREAMING_SNAKE_CASE")]
pub enum SecretType {
    ApiKey,
    Token,
    Password,
    Certificate,
    Webhook,
    Custom,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Health {
    pub ok: bool,
    pub locked: bool,
    pub mode: Mode,
    pub version: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SecretMetadata {
    pub id: String,
    pub name: String,
    pub provider: String,
    pub project: String,
    pub key_preview: String,
    pub secret_type: SecretType,
    pub active: bool,
    pub tags: Vec<String>,
    pub created_at: String,
    pub updated_at: String,
    pub last_accessed_at: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AuditEntry {
    pub id: String,
    pub at: String,
    pub event_type: String,
    pub client_id: Option<String>,
    pub client_name: Option<String>,
    pub action: String,
    pub success: bool,
    pub failure_reason: Option<String>,
    pub previous_hash: String,
    pub chain_hash: String,
}
