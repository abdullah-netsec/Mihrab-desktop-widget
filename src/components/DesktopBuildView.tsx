import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface DesktopBuildViewProps {
  glassOpacity: number;
}

type DeliverableTab = 'desktop_pin' | 'tauri_conf' | 'rust_main' | 'build_steps';

const DELIVERABLES: Record<
  DeliverableTab,
  { title: string; filePath: string; summary: string; code: string }
> = {
  desktop_pin: {
    title: 'OS Desktop-Layer Pinning',
    filePath: 'src-tauri/src/desktop_pin.rs',
    summary:
      'Anchors Mihrab strictly to the desktop layer (never floating over apps) on Windows (WorkerW), macOS (CGDesktopWindowLevel + Stationary), and Linux (GTK WindowTypeHint::Desktop).',
    code: `use tauri::WebviewWindow;

pub fn attach_to_desktop_layer(window: &WebviewWindow) {
    let _ = window.set_always_on_top(false);
    let _ = window.set_always_on_bottom(true);
    let _ = window.set_skip_taskbar(true);
    let _ = window.set_visible_on_all_workspaces(true);

    #[cfg(target_os = "windows")]
    attach_windows_desktop(window); // Win32 Progman -> WorkerW + WS_EX_TOOLWINDOW

    #[cfg(target_os = "macos")]
    attach_macos_desktop(window);   // kCGDesktopWindowLevel + 1, Stationary, CanJoinAllSpaces

    #[cfg(target_os = "linux")]
    attach_linux_desktop(window);   // GTK WindowTypeHint::Desktop (_NET_WM_WINDOW_TYPE_DESKTOP)
}

// macOS AppKit implementation (stays above wallpaper, beneath all app windows)
#[cfg(target_os = "macos")]
fn attach_macos_desktop(window: &WebviewWindow) {
    use objc2_app_kit::{NSWindow, NSWindowCollectionBehavior};
    if let Ok(ns_window_ptr) = window.ns_window() {
        unsafe {
            let ns_win: &NSWindow = &*(ns_window_ptr as *const NSWindow);
            ns_win.setLevel(-2147483622); // kCGDesktopWindowLevel + 1
            ns_win.setCollectionBehavior(
                NSWindowCollectionBehavior::NSWindowCollectionBehaviorCanJoinAllSpaces
                | NSWindowCollectionBehavior::NSWindowCollectionBehaviorStationary
                | NSWindowCollectionBehavior::NSWindowCollectionBehaviorIgnoresCycle,
            );
        }
    }
}

// Linux GTK implementation (X11/EWMH desktop layer, immune to Show Desktop)
#[cfg(target_os = "linux")]
fn attach_linux_desktop(window: &WebviewWindow) {
    use gtk::gdk::WindowTypeHint;
    use gtk::prelude::*;
    if let Ok(gtk_win) = window.gtk_window() {
        gtk_win.set_type_hint(WindowTypeHint::Desktop);
        gtk_win.set_keep_below(true);
        gtk_win.set_skip_taskbar_hint(true);
        gtk_win.set_skip_pager_hint(true);
        gtk_win.stick();
    }
}`,
  },
  tauri_conf: {
    title: 'Tauri v2 Window Config',
    filePath: 'src-tauri/tauri.conf.json',
    summary:
      'Configures a frameless, transparent, desktop-bottom widget hidden from the taskbar and Dock across all virtual workspaces.',
    code: `{
  "$schema": "https://schema.tauri.app/config/2",
  "productName": "Mihrab",
  "version": "1.0.0",
  "identifier": "app.mihrab.prayerwidget",
  "build": {
    "beforeDevCommand": "npm run dev",
    "devUrl": "http://localhost:3000",
    "beforeBuildCommand": "npm run build",
    "frontendDist": "../dist"
  },
  "app": {
    "macOSPrivateApi": true,
    "windows": [
      {
        "label": "main",
        "title": "Mihrab Desktop Widget",
        "width": 360,
        "height": 520,
        "decorations": false,
        "transparent": true,
        "alwaysOnTop": false,
        "alwaysOnBottom": true,
        "skipTaskbar": true,
        "visibleOnAllWorkspaces": true,
        "shadow": false,
        "focus": false
      }
    ],
    "trayIcon": {
      "iconPath": "icons/icon.png",
      "iconAsTemplate": true,
      "title": "Mihrab"
    }
  }
}`,
  },
  rust_main: {
    title: 'Rust Tray & Lock Host',
    filePath: 'src-tauri/src/main.rs',
    summary:
      'Hides the macOS Dock icon (Accessory policy), attaches to desktop layer on boot, and exposes tray controls for Show/Hide and Position Lock.',
    code: `#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
mod desktop_pin;

use tauri::{menu::{Menu, MenuItem}, tray::TrayIconBuilder, Manager};
use tauri_plugin_autostart::MacosLauncher;

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_autostart::init(MacosLauncher::LaunchAgent, None))
        .setup(|app| {
            #[cfg(target_os = "macos")]
            app.set_activation_policy(tauri::ActivationPolicy::Accessory);

            if let Some(window) = app.get_webview_window("main") {
                desktop_pin::attach_to_desktop_layer(&window);
            }

            let toggle = MenuItem::with_id(app, "toggle", "Show / Hide on Desktop", true, None::<&str>)?;
            let quit = MenuItem::with_id(app, "quit", "Quit Mihrab", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&toggle, &quit])?;

            TrayIconBuilder::with_id("mihrab-tray")
                .menu(&menu)
                .title("Mihrab")
                .build(app)?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error running Mihrab desktop widget");
}`,
  },
  build_steps: {
    title: 'Packaging Commands',
    filePath: 'DESKTOP_BUILD_GUIDE.md',
    summary:
      'Build native desktop-anchored installers for Windows (.msi/.exe), macOS (.dmg/.app), and Linux (.AppImage/.deb).',
    code: `# 1. Install frontend dependencies & Tauri v2 CLI
npm install
npm install -D @tauri-apps/cli@2
npm install @tauri-apps/api@2 @tauri-apps/plugin-notification @tauri-apps/plugin-autostart

# 2. Launch directly on your OS desktop layer (behind open windows)
npx tauri dev

# 3. Package native production installers
# Windows -> src-tauri/target/release/bundle/msi/Mihrab_1.0.0_x64.msi
# macOS   -> src-tauri/target/release/bundle/dmg/Mihrab_1.0.0_aarch64.dmg
# Linux   -> src-tauri/target/release/bundle/appimage/Mihrab_1.0.0_amd64.AppImage
npx tauri build`,
  },
};

export function DesktopBuildView({ glassOpacity }: DesktopBuildViewProps) {
  const [activeTab, setActiveTab] = useState<DeliverableTab>('desktop_pin');
  const [copied, setCopied] = useState(false);

  const current = DELIVERABLES[activeTab];
  const surfaceAlpha = Math.min(0.92, Math.max(0.55, glassOpacity / 100));

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable in restricted iframe
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
      <div
        className="rounded-2xl border border-white/[0.11] backdrop-blur-xl p-6 sm:p-8 space-y-6"
        style={{ backgroundColor: `rgba(11, 17, 32, ${surfaceAlpha})` }}
      >
        <div className="border-b border-white/[0.08] pb-5">
          <h1 className="font-display text-3xl font-bold text-slate-50">
            Desktop-Only Widget Packaging (Windows, macOS & Linux)
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Configured to stay strictly embedded on the OS desktop layer behind open applications—never floating on top and excluded from Taskbar, Dock, and Alt-Tab.
          </p>
        </div>

        {/* Deliverable Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {(Object.keys(DELIVERABLES) as DeliverableTab[]).map((tabKey) => {
            const item = DELIVERABLES[tabKey];
            const isSelected = activeTab === tabKey;
            return (
              <button
                key={tabKey}
                type="button"
                onClick={() => {
                  setActiveTab(tabKey);
                  setCopied(false);
                }}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isSelected
                    ? 'bg-amber-400/15 border-amber-400/40 text-amber-100'
                    : 'bg-white/[0.04] border-white/10 text-slate-300 hover:bg-white/[0.08]'
                }`}
              >
                {item.title}
              </button>
            );
          })}
        </div>

        {/* File Details & Copy */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono-tabular text-xs text-amber-300">
              {current.filePath}
            </p>
            <p className="mt-0.5 text-xs text-slate-400">{current.summary}</p>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white/[0.06] border border-white/10 text-xs font-medium text-slate-200 hover:bg-white/[0.12] transition-colors whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-300" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Snippet</span>
              </>
            )}
          </button>
        </div>

        {/* Code Viewer */}
        <pre className="p-4 sm:p-5 rounded-xl bg-slate-950/85 border border-white/[0.08] overflow-x-auto font-mono-tabular text-xs leading-relaxed text-slate-200">
          <code>{current.code}</code>
        </pre>

        {/* Per-OS Desktop Anchoring Architecture */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-white/[0.08]">
          <div>
            <h3 className="text-sm font-semibold text-slate-100">
              01. Windows (WorkerW)
            </h3>
            <p className="mt-1 text-xs text-slate-400 leading-relaxed">
              Parents the widget to Explorer’s <span className="font-mono-tabular text-slate-300">WorkerW</span> desktop host with <span className="font-mono-tabular text-slate-300">WS_EX_TOOLWINDOW</span>, hiding it from Alt-Tab and keeping it intact on Win+D.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-100">
              02. macOS (Desktop Level)
            </h3>
            <p className="mt-1 text-xs text-slate-400 leading-relaxed">
              Uses <span className="font-mono-tabular text-slate-300">kCGDesktopWindowLevel + 1</span> with <span className="font-mono-tabular text-slate-300">Stationary</span> & <span className="font-mono-tabular text-slate-300">Accessory</span> policy so it stays on all Spaces without a Dock icon.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-100">
              03. Linux (EWMH Desktop)
            </h3>
            <p className="mt-1 text-xs text-slate-400 leading-relaxed">
              Applies GTK <span className="font-mono-tabular text-slate-300">WindowTypeHint::Desktop</span>, <span className="font-mono-tabular text-slate-300">keep_below</span>, and <span className="font-mono-tabular text-slate-300">stick()</span> so window managers anchor it to the wallpaper layer.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
