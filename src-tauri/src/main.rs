mod api;
mod audit;
mod auth;
mod crypto;
mod models;
mod network;
mod state;
mod store;
mod tray;

use state::AppState;

#[tauri::command]
fn health(state: tauri::State<'_, AppState>) -> models::Health {
    state.health()
}

#[tauri::command]
fn list_secrets(state: tauri::State<'_, AppState>) -> Vec<models::SecretMetadata> {
    state.list_secret_metadata()
}

#[tauri::command]
fn lock_keyguard(state: tauri::State<'_, AppState>) -> Result<(), String> {
    state.lock();
    Ok(())
}

fn main() {
    let state = AppState::new();
    tauri::Builder::default()
        .manage(state)
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_notification::init())
        .invoke_handler(tauri::generate_handler![health, list_secrets, lock_keyguard])
        .setup(|app| {
            tray::setup(app.handle())?;
            api::spawn_local_api(app.handle().clone());
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("failed to run KeyGuard");
}
