mod notes;
mod stt;

use notes::Note;
use std::path::PathBuf;
use std::sync::Mutex;
use tauri::Manager;

struct AppState {
    api_key: String,
    notes: Mutex<Vec<Note>>,
    data_dir: PathBuf,
}

#[tauri::command]
async fn transcribe(
    state: tauri::State<'_, AppState>,
    audio: Vec<u8>,
) -> Result<String, String> {
    if audio.is_empty() {
        return Err("No audio data received".to_string());
    }

    stt::transcribe_audio(&state.api_key, audio).await
}

#[tauri::command]
fn get_notes(state: tauri::State<'_, AppState>) -> Vec<Note> {
    state.notes.lock().unwrap().clone()
}

#[tauri::command]
fn save_note(state: tauri::State<'_, AppState>, text: String) -> Result<Note, String> {
    let note = Note::new(text);
    let mut notes = state.notes.lock().unwrap();
    notes.push(note.clone());
    notes::save_notes(&state.data_dir, &notes)?;
    Ok(note)
}

#[tauri::command]
fn delete_note(state: tauri::State<'_, AppState>, id: u64) -> Result<(), String> {
    let mut notes = state.notes.lock().unwrap();
    notes.retain(|n| n.id != id);
    notes::save_notes(&state.data_dir, &notes)
}

#[tauri::command]
fn export_notes(
    state: tauri::State<'_, AppState>,
    ids: Vec<u64>,
    path: String,
) -> Result<(), String> {
    let notes = state.notes.lock().unwrap();
    let selected: Vec<&Note> = notes.iter().filter(|n| ids.contains(&n.id)).collect();

    if selected.is_empty() {
        return Err("No notes selected".to_string());
    }

    let mut output = String::from("# Vibe Speaking — Exported Notes\n\n");
    for note in &selected {
        output.push_str(&format!("## {}\n\n{}\n\n---\n\n", note.created_at, note.text));
    }

    std::fs::write(&path, output).map_err(|e| format!("Failed to write file: {e}"))
}

pub fn run() {
    // Load .env from project root (for dev) and CWD
    let _ = dotenvy::from_path("../.env");
    let _ = dotenvy::dotenv();

    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .setup(|app| {
            let data_dir = app
                .path()
                .app_data_dir()
                .expect("Failed to get app data dir");

            // Also load .env from app data dir (for installed app)
            let _ = dotenvy::from_path(data_dir.join(".env"));

            let api_key =
                std::env::var("MISTRAL_API_KEY").unwrap_or_default();

            let notes = notes::load_notes(&data_dir);

            app.manage(AppState {
                api_key,
                notes: Mutex::new(notes),
                data_dir,
            });

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            transcribe,
            get_notes,
            save_note,
            delete_note,
            export_notes,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
