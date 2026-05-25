use axum::{routing::get, Json, Router};
use serde_json::json;
use tauri::{AppHandle, Manager};

use crate::state::AppState;

pub fn spawn_local_api(app: AppHandle) {
    tauri::async_runtime::spawn(async move {
        let Some(state) = app.try_state::<AppState>() else {
            eprintln!("KeyGuard local API could not access state");
            return;
        };
        let router = Router::new()
            .route("/health", get(move || async move {
                Json(json!(state.health()))
            }))
            .route("/secrets", get(|| async {
                Json(json!({ "secrets": [], "values": "redacted" }))
            }));

        let listener = match tokio::net::TcpListener::bind("127.0.0.1:52137").await {
            Ok(listener) => listener,
            Err(err) => {
                eprintln!("KeyGuard local API failed to bind 127.0.0.1:52137: {err}");
                return;
            }
        };
        if let Err(err) = axum::serve(listener, router).await {
            eprintln!("KeyGuard local API stopped: {err}");
        }
    });
}
