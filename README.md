<div align="center">

<img src="docs/assets/mihrab-icon.svg" alt="Mihrab App Icon" width="112" height="112" />

# Mihrab — محراب

**A lightweight, desktop-anchored Islamic Prayer Times Widget for Windows, macOS, and Linux**

*Stays strictly on your desktop wallpaper behind open apps — with real Adhan recordings, vocal Iqama (**قَدْ قَامَتِ الصَّلَاةُ**), live countdowns, and a local prayer streak tracker.*

<p>
  <img src="https://img.shields.io/badge/Windows-10%20%2F%2011-0078D6?style=flat-square&logo=windows&logoColor=white" alt="Windows" />
  <img src="https://img.shields.io/badge/macOS-Apple%20Silicon%20%26%20Intel-0F172A?style=flat-square&logo=apple&logoColor=white" alt="macOS" />
  <img src="https://img.shields.io/badge/Linux-X11%20%2F%20GTK-D4AF37?style=flat-square&logo=linux&logoColor=0B1120" alt="Linux" />
  <img src="https://img.shields.io/badge/Tauri-v2-24C8DB?style=flat-square&logo=tauri&logoColor=0B1120" alt="Tauri v2" />
  <img src="https://img.shields.io/badge/React-19%20%2B%20TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="React + TypeScript" />
  <img src="https://img.shields.io/badge/Audio-Real%20Adhan%20%26%20Iqama-10B981?style=flat-square" alt="Real Adhan & Iqama Audio" />
</p>

[Screenshots](#-screenshots) · [Features](#-features) · [Desktop-Only Mode](#-desktop-only-layer-architecture) · [Installation](#-step-by-step-installation) · [Mobile Widgets](#-mobile-home-screen-widgets)

</div>

---

## 🖼️ Screenshots

### Desktop-Anchored Widget (Stays Only on Desktop)
*Frameless, translucent, and pinned to your wallpaper layer behind active application windows.*

![Mihrab Desktop Widget](docs/assets/screenshot-desktop-widget.jpg)

### Expanded Sanctuary Workspace & Daily Prayer Tracker
*Two-column architectural layout featuring live tabular countdowns, active prayer progress, and one-tap **On Time / Late / Missed** logging.*

![Mihrab Expanded Sanctuary View](docs/assets/screenshot-workspace.jpg)

### Built-In High-Resolution Mosque Backdrops
*Switch instantly between dimmed architectural photography of Makkah, Madinah, Al-Quds, and Grand Marble Courtyard (plus minimal Midnight Lattice).*

| 🕋 Masjid al-Haram (Makkah) | 🕌 Al-Masjid an-Nabawi (Madinah) | 🌙 Al-Aqsa Sanctuary (Al-Quds) | ✨ Grand Marble Courtyard |
| :---: | :---: | :---: | :---: |
| ![Makkah](docs/assets/backdrop-makkah.jpg) | ![Madinah](docs/assets/backdrop-madinah.jpg) | ![Al-Quds](docs/assets/backdrop-quds.jpg) | ![Grand Mosque](docs/assets/backdrop-grand-mosque.jpg) |

---

## ✨ Features

| Icon | Capability | Details |
| :---: | :--- | :--- |
| 🧭 | **Accurate Offline Prayer Times** | Powered by [`adhan`](https://github.com/batoulapps/adhan-js) supporting 11 calculation authorities (Umm al-Qura, MWL, ISNA, Egyptian, Karachi, Dubai, Qatar, Kuwait, Turkey, Singapore, Moonsighting), Shafi'i & Hanafi Asr, Hijri calendar, and Qibla bearing. |
| 📍 | **Auto Location & Manual Override** | Detects coordinates via GPS or IP geolocation, or override instantly using the 42-city global directory or custom latitude/longitude. |
| ⏱️ | **Live Countdown & Active Window** | Real-time `HH:MM:SS` tabular countdown to the next prayer, active prayer window progress track, and automatic post-Adhan Iqama countdown banner. |
| 🔊 | **Authentic Vocal Adhan & Iqama** | Real bundled MP3 Mu'adhin recordings (Makkah, Madinah, Mishary Alafasy, Nasser Al-Qatami) and real vocal Iqama recitations featuring **قَدْ قَامَتِ الصَّلَاةُ**, plus custom local MP3/WAV upload. |
| ✅ | **Daily Prayer Tracker & Streaks** | Log all 5 obligatory prayers as **On Time**, **Late**, or **Missed** directly from the widget, with a 7-day rolling matrix, current/longest streak counters, and JSON backup stored locally. |
| 🖥️ | **True Desktop-Only Layer** | Never floats on top of your apps. Anchors strictly to the OS desktop wallpaper layer, hides from Taskbar/Dock/Alt-Tab, supports position locking, and displays next prayer countdown in the system tray. |

---

## 🎙️ Built-In Real Adhan & Iqama Audio (`public/audio/`)

Zero synthetic ringtones — Mihrab ships with verified, offline-ready vocal MP3 recordings:

| Type | Profile | File |
| :--- | :--- | :--- |
| 🕌 **Adhan** | Masjid al-Haram (Makkah — Full Stereo) | `public/audio/adhan-makkah.mp3` |
| 🕌 **Adhan** | Al-Masjid an-Nabawi (Madinah — Full Stereo) | `public/audio/adhan-madinah.mp3` |
| 🎙️ **Adhan** | Sheikh Mishary Rashid Alafasy | `public/audio/adhan-mishary.mp3` |
| 🎙️ **Adhan** | Sheikh Nasser Al-Qatami | `public/audio/adhan-qatami.mp3` |
| 📢 **Iqama** | Makkah Haram Iqama — Sheikh Farouk Hadrawi (*قَدْ قَامَتِ الصَّلَاةُ*) | `public/audio/iqama-makkah.mp3` |
| 📢 **Iqama** | Classic Masjid Full Iqama (*قَدْ قَامَتِ الصَّلَاةُ*) | `public/audio/iqama-madinah.mp3` |
| 📢 **Iqama** | Madinah Concise Iqama (*قَدْ قَامَتِ الصَّلَاةُ*) | `public/audio/iqama-short.mp3` |

> **Tip:** You can also upload any personal `.mp3` / `.wav` / `.ogg` Mu'adhin recording inside **Settings → Adhan Audio & Iqama Alerts**.

---

## 🖥️ Desktop-Only Layer Architecture

Unlike floating pop-up widgets (`alwaysOnTop: true`), Mihrab stays **strictly on your desktop** behind all open applications via OS-native desktop APIs in `src-tauri/src/desktop_pin.rs`:

| Platform | Native Mechanism | Desktop Behavior |
| :--- | :--- | :--- |
| **Windows** | Win32 `FindWindowW("Progman")` → `0x052C` → `WorkerW` + `WS_EX_TOOLWINDOW \| WS_EX_NOACTIVATE` | Attached to Explorer's wallpaper layer; excluded from Taskbar & `Alt+Tab`; survives `Win + D` (Show Desktop). |
| **macOS** | AppKit `NSWindow.setLevel(kCGDesktopWindowLevel + 1)` + `Stationary \| CanJoinAllSpaces \| IgnoresCycle` + `ActivationPolicy::Accessory` | Sits above the wallpaper and beneath all apps across every Space; hidden from Dock & `Cmd+Tab`; stays fixed during Mission Control. |
| **Linux** | GTK `WindowTypeHint::Desktop` (`_NET_WM_WINDOW_TYPE_DESKTOP`), `keep_below(true)`, `skip_taskbar`, `stick()` | Treated as a native desktop widget by X11/EWMH window managers across all workspaces. |

---

## 🚀 Step-by-Step Installation

### Option A: Quick Web Preview (Any OS)

Run Mihrab immediately in your browser without installing Rust:

```bash
# 1. Clone the repository
git clone <your-repo-url> mihrab
cd mihrab

# 2. Install dependencies
npm install

# 3. Start the local server (http://localhost:3000)
npm run dev
```

---

### Option B: Build Native Desktop Widget (Windows, macOS & Linux)

#### Step 1 — Install Common Prerequisites
1. **Node.js 20+** — Download from [nodejs.org](https://nodejs.org)
2. **Rust Toolchain** — Install via [rustup.rs](https://rustup.rs):
   - **Windows (PowerShell / CMD):**
     ```powershell
     winget install Rustlang.Rustup
     ```
     *(Then close and reopen your terminal so `cargo` and `rustc` are in `PATH`.)*
   - **macOS / Linux:**
     ```bash
     curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
     ```

#### Step 2 — Install Platform-Specific Native Dependencies

<details open>
<summary><b>🪟 Windows 10 / 11</b></summary>

1. Install **Microsoft Visual Studio Build Tools** with the **Desktop development with C++** workload:
   ```powershell
   winget install Microsoft.VisualStudio.2022.BuildTools --override "--quiet --wait --add Microsoft.VisualStudio.Workload.VCTools --includeRecommended"
   ```
   *(If you already installed Build Tools without C++, open **Visual Studio Installer → Modify → check "Desktop development with C++"**.)*
2. Verify **WebView2 Runtime** is installed (pre-installed on Windows 11 and modern Windows 10).

</details>

<details>
<summary><b>🍎 macOS (Apple Silicon & Intel)</b></summary>

1. Install Xcode Command Line Tools:
   ```bash
   xcode-select --install
   ```

</details>

<details>
<summary><b>🐧 Linux (Ubuntu / Debian / Fedora / Arch)</b></summary>

- **Ubuntu / Debian:**
  ```bash
  sudo apt update
  sudo apt install -y libwebkit2gtk-4.1-dev libgtk-3-dev build-essential curl wget file \
    libxdo-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev patchelf
  ```
- **Fedora:**
  ```bash
  sudo dnf install -y webkit2gtk4.1-devel gtk3-devel openssl-devel libappindicator-gtk3-devel librsvg2-devel
  ```
- **Arch Linux:**
  ```bash
  sudo pacman -S --needed webkit2gtk-4.1 gtk3 base-devel curl wget file openssl appmenu-gtk-module libappindicator-gtk3 librsvg
  ```

</details>

#### Step 3 — Open the Project Folder & Install Tauri v2 Packages

> **Important:** Download/extract (or clone) the Mihrab project first, then **`cd` into the project folder** (the folder containing `package.json` and `src-tauri/`) before running any `npm` or `tauri` commands.

```bash
cd path/to/mihrab
npm install
npm install -D @tauri-apps/cli@2
npm install @tauri-apps/api@2 @tauri-apps/plugin-notification @tauri-apps/plugin-autostart
```

#### Step 4 — Generate App Icons for Tauri (Optional)

If you want Tauri to generate `.ico`, `.icns`, and `.png` icon bundles automatically from the included vector icon:

```bash
npx tauri icon docs/assets/mihrab-icon.svg
```

#### Step 5 — Run Live on Your Desktop Layer

```bash
npx tauri dev
```

> Mihrab will open directly on your desktop wallpaper layer behind your open windows and add a live prayer countdown indicator to your system tray / menu bar.

#### Step 6 — Package Native Production Installers

```bash
npx tauri build
```

Find your compiled installers in `src-tauri/target/release/bundle/`:

| OS | Output Installer Path |
| :--- | :--- |
| 🪟 **Windows** | `src-tauri/target/release/bundle/msi/Mihrab_1.0.0_x64.msi` & `nsis/*.exe` |
| 🍎 **macOS** | `src-tauri/target/release/bundle/dmg/Mihrab_1.0.0_aarch64.dmg` & `macos/Mihrab.app` |
| 🐧 **Linux** | `src-tauri/target/release/bundle/appimage/Mihrab_1.0.0_amd64.AppImage` & `deb/*.deb` |

---

## 📱 Mobile Home-Screen Widgets

Mihrab's offline TypeScript Adhan core shares a flat timeline schema with native mobile widget templates included in `mobile-widgets/`:

- **iOS (WidgetKit):** `mobile-widgets/ios/MihrabWidget.swift` — Reads daily prayer schedules from App Group `group.app.mihrab.prayerwidget` (`UserDefaults`).
- **Android (Jetpack Glance):** `mobile-widgets/android/MihrabGlanceWidget.kt` — Renders a native home-screen widget backed by `SharedPreferences` and `AlarmManager` notifications.

---

## 📂 Project Structure

```text
mihrab/
├── docs/assets/                   # README icon & high-res screenshots
├── public/audio/                  # Bundled real Adhan & Iqama (قد قامت الصلاة) MP3s
├── src/
│   ├── components/
│   │   ├── BackdropLayer.tsx          # Dimmed mosque photo canvas + Islamic lattice
│   │   ├── CompactFloatingWidget.tsx  # Desktop-layer compact/slim widget & position lock
│   │   ├── ExpandedWidgetView.tsx     # Full sanctuary schedule + countdown + tracker
│   │   ├── PrayerStatusControl.tsx    # On Time / Late / Missed prayer logger
│   │   ├── TrackerView.tsx            # 7-day rolling prayer matrix & streaks
│   │   ├── SettingsView.tsx           # Location, calc methods, audio, Iqama & desktop config
│   │   └── DesktopBuildView.tsx       # In-app packaging & OS config viewer
│   ├── data/cities.ts                 # 42 global cities, calc authorities & audio catalog
│   ├── types/prayer.ts                # Core TypeScript schemas
│   └── utils/
│       ├── prayerEngine.ts            # Adhan calculation, Iqama window, Hijri & Qibla
│       ├── audioNotificationEngine.ts # Real MP3 Adhan/Iqama player + Tauri bridge
│       └── storage.ts                 # localStorage persistence & streak computation
├── src-tauri/
│   ├── Cargo.toml                     # Rust dependencies (windows-sys, objc2-app-kit, gtk)
│   ├── tauri.conf.json                # Frameless, transparent, alwaysOnBottom window config
│   ├── capabilities/default.json      # Tauri v2 security capabilities
│   └── src/
│       ├── main.rs                    # System tray, autostart & lock commands
│       └── desktop_pin.rs             # Windows WorkerW, macOS DesktopLevel, Linux DesktopHint
├── mobile-widgets/
│   ├── ios/MihrabWidget.swift         # iOS WidgetKit adapter
│   └── android/MihrabGlanceWidget.kt  # Android Jetpack Glance adapter
└── DESKTOP_BUILD_GUIDE.md             # Concise native packaging reference
```

---

## 🛠️ Troubleshooting

- **Adhan audio paused in browser preview:** Modern browsers block autoplay before your first click. Click **Play Adhan** or interact with the page once; native Tauri desktop builds play automatically without browser autoplay restrictions.
- **Repositioning the widget on Desktop:** Click the **Unlock** icon on the widget header (or select *Lock / Unlock Desktop Position* from the system tray menu), drag Mihrab to your preferred corner, and click **Lock** to anchor it.
- **Custom Iqama delays per prayer:** Open **Settings → Iqama Delay After Adhan** to customize individual offsets (+5 to +45 minutes) for Fajr, Dhuhr, Asr, Maghrib, and Isha.

---

<div align="center">
  <sub>Built with care for daily remembrance and calm focus.</sub>
</div>
