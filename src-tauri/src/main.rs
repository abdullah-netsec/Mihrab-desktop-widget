#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod desktop_pin;

use std::sync::atomic::{AtomicBool, Ordering};
use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, TrayIconBuilder, TrayIconEvent},
    Manager,
};
use tauri_plugin_autostart::MacosLauncher;

static POSITION_LOCKED: AtomicBool = AtomicBool::new(false);

#[tauri::command]
fn update_tray_title(app: tauri::AppHandle, text: String) {
    if let Some(tray) = app.tray_by_id("mihrab-tray") {
        let _ = tray.set_title(Some(text));
    }
}

#[tauri::command]
fn set_position_locked(window: tauri::WebviewWindow, locked: bool) -> Result<(), String> {
    POSITION_LOCKED.store(locked, Ordering::Relaxed);
    // Keep strictly attached to desktop layer whenever lock state toggles
    desktop_pin::attach_to_desktop_layer(&window);
    Ok(())
}

#[tauri::command]
fn is_position_locked() -> bool {
    POSITION_LOCKED.load(Ordering::Relaxed)
}

#[tauri::command]
fn reattach_desktop_layer(window: tauri::WebviewWindow) {
    desktop_pin::attach_to_desktop_layer(&window);
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_autostart::init(
            MacosLauncher::LaunchAgent,
            None,
        ))
        .invoke_handler(tauri::generate_handler![
            update_tray_title,
            set_position_locked,
            is_position_locked,
            reattach_desktop_layer
        ])
        .setup(|app| {
            // Hide macOS Dock icon so Mihrab lives purely on the desktop + menu bar tray
            #[cfg(target_os = "macos")]
            app.set_activation_policy(tauri::ActivationPolicy::Accessory);

            if let Some(window) = app.get_webview_window("main") {
                desktop_pin::attach_to_desktop_layer(&window);
            }

            let show_item =
                MenuItem::with_id(app, "toggle", "Show / Hide on Desktop", true, None::<&str>)?;
            let lock_item = MenuItem::with_id(
                app,
                "toggle_lock",
                "Lock / Unlock Desktop Position",
                true,
                None::<&str>,
            )?;
            let quit_item = MenuItem::with_id(app, "quit", "Quit Mihrab", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&show_item, &lock_item, &quit_item])?;

            TrayIconBuilder::with_id("mihrab-tray")
                .menu(&menu)
                .title("Mihrab")
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "toggle" => {
                        if let Some(window) = app.get_webview_window("main") {
                            let visible = window.is_visible().unwrap_or(true);
                            if visible {
                                let _ = window.hide();
                            } else {
                                let _ = window.show();
                                desktop_pin::attach_to_desktop_layer(&window);
                            }
                        }
                    }
                    "toggle_lock" => {
                        let next = !POSITION_LOCKED.load(Ordering::Relaxed);
                        POSITION_LOCKED.store(next, Ordering::Relaxed);
                    }
                    "quit" => app.exit(0),
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        ..
                    } = event
                    {
                        if let Some(window) = tray.app_handle().get_webview_window("main") {
                            let _ = window.show();
                            desktop_pin::attach_to_desktop_layer(&window);
                        }
                    }
                })
                .build(app)?;

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running Mihrab desktop widget");
}
