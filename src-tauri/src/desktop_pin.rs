use tauri::WebviewWindow;

/// Anchors the widget strictly to the OS desktop layer (behind all normal app windows,
/// excluded from taskbar/dock/Alt-Tab, and resilient to Show Desktop / Mission Control).
pub fn attach_to_desktop_layer(window: &WebviewWindow) {
    let _ = window.set_always_on_top(false);
    let _ = window.set_always_on_bottom(true);
    let _ = window.set_skip_taskbar(true);
    let _ = window.set_visible_on_all_workspaces(true);

    #[cfg(target_os = "windows")]
    attach_windows_desktop(window);

    #[cfg(target_os = "macos")]
    attach_macos_desktop(window);

    #[cfg(target_os = "linux")]
    attach_linux_desktop(window);
}

#[cfg(target_os = "windows")]
fn attach_windows_desktop(window: &WebviewWindow) {
    use windows_sys::Win32::Foundation::{BOOL, HWND, LPARAM};
    use windows_sys::Win32::UI::WindowsAndMessaging::{
        EnumWindows, FindWindowExW, FindWindowW, GetWindowLongPtrW, SendMessageTimeoutW,
        SetParent, SetWindowLongPtrW, SetWindowPos, GWL_EXSTYLE, HWND_BOTTOM, SMTO_NORMAL,
        SWP_NOACTIVATE, SWP_NOMOVE, SWP_NOSIZE, WS_EX_APPWINDOW, WS_EX_NOACTIVATE,
        WS_EX_TOOLWINDOW,
    };

    unsafe extern "system" fn find_workerw(hwnd: HWND, lparam: LPARAM) -> BOOL {
        let shell_view: Vec<u16> = "SHELLDLL_DefView\0".encode_utf16().collect();
        let worker_cls: Vec<u16> = "WorkerW\0".encode_utf16().collect();
        let def_view = FindWindowExW(hwnd, std::ptr::null_mut(), shell_view.as_ptr(), std::ptr::null());
        if !def_view.is_null() {
            let worker = FindWindowExW(
                std::ptr::null_mut(),
                hwnd,
                worker_cls.as_ptr(),
                std::ptr::null(),
            );
            if !worker.is_null() {
                *(lparam as *mut HWND) = worker;
                return 0;
            }
        }
        1
    }

    if let Ok(raw_hwnd) = window.hwnd() {
        let hwnd = raw_hwnd.0 as HWND;
        unsafe {
            // 1. Hide from Taskbar & Alt-Tab; prevent stealing focus on click
            let ex_style = GetWindowLongPtrW(hwnd, GWL_EXSTYLE);
            let next_style = (ex_style | WS_EX_TOOLWINDOW as isize | WS_EX_NOACTIVATE as isize)
                & !(WS_EX_APPWINDOW as isize);
            SetWindowLongPtrW(hwnd, GWL_EXSTYLE, next_style);

            // 2. Spawn desktop WorkerW behind desktop icons (survives Win+D / Show Desktop)
            let progman_cls: Vec<u16> = "Progman\0".encode_utf16().collect();
            let progman = FindWindowW(progman_cls.as_ptr(), std::ptr::null());
            if !progman.is_null() {
                let mut result: usize = 0;
                SendMessageTimeoutW(progman, 0x052C, 0, 0, SMTO_NORMAL, 1000, &mut result);

                let mut worker_w: HWND = std::ptr::null_mut();
                EnumWindows(Some(find_workerw), (&mut worker_w as *mut HWND) as LPARAM);

                if !worker_w.is_null() {
                    // Embed directly on the Windows Desktop wallpaper host
                    SetParent(hwnd, worker_w);
                } else {
                    // Fallback: keep strictly at bottom of Z-order
                    SetWindowPos(
                        hwnd,
                        HWND_BOTTOM,
                        0,
                        0,
                        0,
                        0,
                        SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE,
                    );
                }
            }
        }
    }
}

#[cfg(target_os = "macos")]
fn attach_macos_desktop(window: &WebviewWindow) {
    use objc2_app_kit::{NSWindow, NSWindowCollectionBehavior};

    if let Ok(ns_window_ptr) = window.ns_window() {
        unsafe {
            let ns_win: &NSWindow = &*(ns_window_ptr as *const NSWindow);
            // kCGDesktopWindowLevel (-2147483623) + 1 places widget right above the wallpaper
            // and strictly beneath all normal app windows.
            const K_CG_DESKTOP_ICON_LEVEL: isize = -2147483622;
            ns_win.setLevel(K_CG_DESKTOP_ICON_LEVEL);

            // Stationary prevents Mission Control / Show Desktop from hiding the widget;
            // CanJoinAllSpaces keeps it on every Space; IgnoresCycle hides it from Cmd+Tab.
            let behavior = NSWindowCollectionBehavior::NSWindowCollectionBehaviorCanJoinAllSpaces
                | NSWindowCollectionBehavior::NSWindowCollectionBehaviorStationary
                | NSWindowCollectionBehavior::NSWindowCollectionBehaviorIgnoresCycle;
            ns_win.setCollectionBehavior(behavior);
        }
    }
}

#[cfg(target_os = "linux")]
fn attach_linux_desktop(window: &WebviewWindow) {
    use gtk::gdk::WindowTypeHint;
    use gtk::prelude::*;

    if let Ok(gtk_win) = window.gtk_window() {
        // Sets _NET_WM_WINDOW_TYPE_DESKTOP on X11/EWMH so the window manager
        // treats Mihrab strictly as a desktop widget (immune to Show Desktop).
        gtk_win.set_type_hint(WindowTypeHint::Desktop);
        gtk_win.set_keep_below(true);
        gtk_win.set_skip_taskbar_hint(true);
        gtk_win.set_skip_pager_hint(true);
        gtk_win.stick();
    }
}
