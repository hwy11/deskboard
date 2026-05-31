use serde::{Deserialize, Serialize};
use std::{env, fs, path::PathBuf};
use tauri::{
    menu::{Menu, MenuItem},
    tray::TrayIconBuilder,
    Manager,
};

#[derive(Debug, Serialize, Deserialize)]
struct FilePayload {
    content: String,
}

fn config_dir() -> Result<PathBuf, String> {
    if let Ok(dir) = env::var("DESKBOARD_CONFIG_DIR") {
        return Ok(PathBuf::from(dir));
    }

    dirs::home_dir()
        .map(|home| {
            home.join("Library")
                .join("Application Support")
                .join("Deskboard")
        })
        .ok_or_else(|| "Unable to resolve home directory".to_string())
}

#[tauri::command]
fn read_board_file(name: String) -> Result<FilePayload, String> {
    let path = config_dir()?.join(name);
    let content = fs::read_to_string(path).map_err(|error| error.to_string())?;
    Ok(FilePayload { content })
}

#[tauri::command]
fn write_board_file(name: String, content: String) -> Result<(), String> {
    let dir = config_dir()?;
    fs::create_dir_all(&dir).map_err(|error| error.to_string())?;
    fs::write(dir.join(name), content).map_err(|error| error.to_string())
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .setup(|app| {
            let edit = MenuItem::with_id(app, "toggle_edit", "Toggle Edit Mode", true, None::<&str>)?;
            let reload = MenuItem::with_id(app, "reload", "Reload Config", true, None::<&str>)?;
            let quit = MenuItem::with_id(app, "quit", "Quit", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&edit, &reload, &quit])?;

            TrayIconBuilder::new()
                .menu(&menu)
                .show_menu_on_left_click(true)
                .build(app)?;

            if let Some(window) = app.get_webview_window("main") {
                let _ = window.set_always_on_bottom(true);
            }

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![read_board_file, write_board_file])
        .run(tauri::generate_context!())
        .expect("error while running Deskboard");
}
