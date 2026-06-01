use serde::{Deserialize, Serialize};
use std::{env, fs, path::PathBuf, sync::Mutex};
use tauri::{
    image::Image,
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    Emitter,
    Manager,
    Position,
    Size,
};

#[cfg(target_os = "macos")]
use objc2_app_kit::{NSColor, NSWindow, NSWindowCollectionBehavior};
#[cfg(target_os = "macos")]
use objc2_core_graphics::kCGNormalWindowLevel;

const TOGGLE_EDIT_EVENT: &str = "deskboard-toggle-edit";
const CURTAIN_EVENT: &str = "deskboard-curtain-open";
const RELOAD_EVENT: &str = "deskboard-reload";

#[derive(Debug, Serialize, Deserialize)]
struct FilePayload {
    content: String,
}

#[derive(Default)]
struct RuntimeState {
    edit_mode: Mutex<bool>,
    curtain_open: Mutex<bool>,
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
    let path = config_dir()?.join(&name);
    if !path.exists() && name == "deskboard.yaml" {
        return Ok(FilePayload {
            content: include_str!("../../deskboard.example.yaml").to_string(),
        });
    }

    let content = fs::read_to_string(path).map_err(|error| error.to_string())?;
    Ok(FilePayload { content })
}

#[tauri::command]
fn write_board_file(name: String, content: String) -> Result<(), String> {
    let dir = config_dir()?;
    fs::create_dir_all(&dir).map_err(|error| error.to_string())?;
    fs::write(dir.join(name), content).map_err(|error| error.to_string())
}

fn window_mode() -> String {
    env::var("DESKBOARD_WINDOW_MODE").unwrap_or_else(|_| "desktop".to_string())
}

fn emit_to_main(app: &tauri::AppHandle, event: &str) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.emit(event, ());
    }
    let _ = app.emit(event, ());
}

fn sync_edit_mode(app: &tauri::AppHandle, enabled: bool) {
    if let Some(window) = app.get_webview_window("main") {
        let script = format!(
            "window.dispatchEvent(new CustomEvent('deskboard-edit-mode', {{ detail: {} }}));",
            if enabled { "true" } else { "false" },
        );
        let _ = window.emit(TOGGLE_EDIT_EVENT, enabled);
        let _ = window.eval(script);
    }
}

fn sync_curtain(app: &tauri::AppHandle, open: bool) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.set_ignore_cursor_events(!open);
        let script = format!(
            "window.dispatchEvent(new CustomEvent('deskboard-curtain-open', {{ detail: {} }}));",
            if open { "true" } else { "false" },
        );
        let _ = window.emit(CURTAIN_EVENT, open);
        let _ = window.eval(script);
    }
}

fn set_curtain(app: &tauri::AppHandle, open: bool) {
    let state = app.state::<RuntimeState>();
    {
        let mut curtain_open = state.curtain_open.lock().expect("curtain mutex poisoned");
        *curtain_open = open;
    }
    if !open {
        let mut edit_mode = state.edit_mode.lock().expect("edit mode mutex poisoned");
        *edit_mode = false;
        sync_edit_mode(app, false);
    }
    eprintln!("Deskboard: curtain {}", if open { "open" } else { "closed" });
    sync_curtain(app, open);
}

fn toggle_curtain(app: &tauri::AppHandle) {
    let state = app.state::<RuntimeState>();
    let open = {
        let curtain_open = state.curtain_open.lock().expect("curtain mutex poisoned");
        !*curtain_open
    };
    set_curtain(app, open);
}

fn toggle_edit_mode(app: &tauri::AppHandle) {
    let state = app.state::<RuntimeState>();
    let enabled = {
        let mut edit_mode = state.edit_mode.lock().expect("edit mode mutex poisoned");
        *edit_mode = !*edit_mode;
        *edit_mode
    };
    if enabled {
        {
            let mut curtain_open = state.curtain_open.lock().expect("curtain mutex poisoned");
            *curtain_open = true;
        }
        sync_curtain(app, true);
    }
    eprintln!("Deskboard: edit mode {}", if enabled { "on" } else { "off" });
    sync_edit_mode(app, enabled);
}

#[cfg(target_os = "macos")]
fn configure_desktop_window(window: &tauri::WebviewWindow) -> Result<(), String> {
    if let Some(monitor) = window.current_monitor().map_err(|error| error.to_string())? {
        let _ = window.set_position(Position::Physical(*monitor.position()));
        let _ = window.set_size(Size::Physical(*monitor.size()));
    }

    let ns_window = window.ns_window().map_err(|error| error.to_string())? as *mut NSWindow;
    if ns_window.is_null() {
        return Err("Unable to access native macOS window".to_string());
    }

    unsafe {
        let ns_window = &*ns_window;
        ns_window.setOpaque(false);
        ns_window.setBackgroundColor(Some(&NSColor::clearColor()));
        ns_window.setLevel((kCGNormalWindowLevel - 1) as isize);
        ns_window.setCollectionBehavior(
            NSWindowCollectionBehavior::CanJoinAllSpaces
                | NSWindowCollectionBehavior::Stationary
                | NSWindowCollectionBehavior::IgnoresCycle
                | NSWindowCollectionBehavior::FullScreenAuxiliary,
        );
        ns_window.setHidesOnDeactivate(false);
        ns_window.setCanHide(false);
        ns_window.orderFrontRegardless();
    }

    Ok(())
}

fn configure_preview_window(window: &tauri::WebviewWindow) {
    let _ = window.set_decorations(true);
    let _ = window.set_resizable(true);
    let _ = window.set_shadow(true);
    let _ = window.set_skip_taskbar(false);
    let _ = window.set_focusable(true);
    let _ = window.center();
    let _ = window.show();
    let _ = window.set_focus();
}

#[cfg(not(target_os = "macos"))]
fn configure_desktop_window(_window: &tauri::WebviewWindow) -> Result<(), String> {
    Ok(())
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .manage(RuntimeState::default())
        .setup(|app| {
            let mode = window_mode();
            #[cfg(target_os = "macos")]
            if mode == "preview" {
                let _ = app.set_activation_policy(tauri::ActivationPolicy::Regular);
            } else {
                let _ = app.set_activation_policy(tauri::ActivationPolicy::Accessory);
            }

            let curtain = MenuItem::with_id(app, "toggle_curtain", "Toggle Curtain", true, None::<&str>)?;
            let edit = MenuItem::with_id(app, "toggle_edit", "Toggle Edit Mode", true, None::<&str>)?;
            let reload = MenuItem::with_id(app, "reload", "Reload Config", true, None::<&str>)?;
            let quit = MenuItem::with_id(app, "quit", "Quit", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&curtain, &edit, &reload, &quit])?;

            TrayIconBuilder::new()
                .menu(&menu)
                .icon(Image::new(&[0, 0, 0, 255], 1, 1))
                .icon_as_template(true)
                .title("Deskboard")
                .tooltip("Deskboard")
                .show_menu_on_left_click(false)
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        toggle_curtain(tray.app_handle());
                    }
                })
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "toggle_curtain" => {
                        toggle_curtain(app);
                    }
                    "toggle_edit" => {
                        toggle_edit_mode(app);
                    }
                    "reload" => {
                        emit_to_main(app, RELOAD_EVENT);
                    }
                    "quit" => {
                        app.exit(0);
                    }
                    _ => {}
                })
                .build(app)?;

            if let Some(window) = app.get_webview_window("main") {
                let _ = window.show();
                if mode == "preview" {
                    configure_preview_window(&window);
                    eprintln!("Deskboard: running in preview window mode");
                } else {
                    if let Err(error) = configure_desktop_window(&window) {
                        eprintln!("Deskboard: failed to configure desktop window: {error}");
                    }
                    let _ = window.set_ignore_cursor_events(true);
                    eprintln!("Deskboard: running in desktop layer mode");
                }
            }

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![read_board_file, write_board_file])
        .run(tauri::generate_context!())
        .expect("error while running Deskboard");
}
