# Mihrab — Desktop-Pinned Widget Build Guide (Windows, macOS & Linux)

Mihrab is engineered as a **true desktop-layer widget** — it stays **only on your desktop** behind all open applications, never floats over your work, never clutters your Taskbar or Dock, and remains visible even when using Show Desktop / Mission Control.

## How Desktop-Only Anchoring Works Per OS (`src-tauri/src/desktop_pin.rs`)
- **Windows**: Uses Win32 `FindWindowW("Progman")` + `0x052C` to locate the desktop `WorkerW` wallpaper layer, attaches via `SetParent` (with `HWND_BOTTOM` fallback), and sets `WS_EX_TOOLWINDOW | WS_EX_NOACTIVATE` so it hides from the Taskbar/Alt-Tab and survives `Win + D`.
- **macOS**: Sets `NSWindow` level to `kCGDesktopWindowLevel + 1` (just above the wallpaper, beneath all apps), applies `NSWindowCollectionBehaviorCanJoinAllSpaces | Stationary | IgnoresCycle`, and uses `ActivationPolicy::Accessory` to hide the Dock icon.
- **Linux**: Uses GTK `WindowTypeHint::Desktop` (`_NET_WM_WINDOW_TYPE_DESKTOP` on X11/EWMH), `set_keep_below(true)`, `set_skip_taskbar_hint(true)`, `set_skip_pager_hint(true)`, and `stick()`.

## Prerequisites
- **Node.js 20+** and **npm**
- **Rust toolchain** (`rustup`)
- OS build tools:
  - **Windows**: Visual Studio C++ Build Tools + WebView2 Runtime
  - **macOS**: Xcode Command Line Tools (`xcode-select --install`)
  - **Linux**: `libwebkit2gtk-4.1-dev`, `libgtk-3-dev`, `libappindicator3-dev`, `librsvg2-dev`, `patchelf`

## 1. Install Dependencies
```bash
npm install
npm install -D @tauri-apps/cli@2
npm install @tauri-apps/api@2 @tauri-apps/plugin-notification @tauri-apps/plugin-autostart
```

## 2. Run Locally on Your Desktop Layer
```bash
npx tauri dev
```

## 3. Package Native Installers
```bash
npx tauri build
```
Generated installers:
- **Windows**: `src-tauri/target/release/bundle/msi/Mihrab_1.0.0_x64.msi` and `nsis/*.exe`
- **macOS**: `src-tauri/target/release/bundle/dmg/Mihrab_1.0.0_aarch64.dmg`
- **Linux**: `src-tauri/target/release/bundle/appimage/Mihrab_1.0.0_amd64.AppImage` and `deb/*.deb`
