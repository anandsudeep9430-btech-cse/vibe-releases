<div align="center">

<img src="./assets/images/vibe-logo.png" alt="Vibe Logo" width="92" />

# Vibe v1.5.4 — 2027 Signature Edition

**Built for instant listening and effortless flow. 100% free, zero-ad, up to 265Hz native Kotlin & Jetpack Compose music player for Android.**

[![Version](https://img.shields.io/badge/Version-v1.5.4%20(Build%2010)-7B61FF?style=for-the-badge)](https://github.com/anandsudeep9430-btech-cse/vibe-releases/releases/tag/v1.5.4)
[![Release Date](https://img.shields.io/badge/Released-Jan%202%2C%202027-00C2FF?style=for-the-badge)](./CHANGELOG.md)
[![Android](https://img.shields.io/badge/Android-8.0%2B%20(API%2026–35)-30D158?style=for-the-badge)](https://anandsudeep9430-btech-cse.github.io/vibe-releases/)
[![Ads](https://img.shields.io/badge/Ads-Zero%20Forever-EC4899?style=for-the-badge)](#highlights)
[![Stack](https://img.shields.io/badge/Kotlin-Jetpack%20Compose-5B42F3?style=for-the-badge)](#highlights)

[**Official Website**](https://anandsudeep9430-btech-cse.github.io/vibe-releases/) · [**Download ARM64 (Recommended)**](https://github.com/anandsudeep9430-btech-cse/vibe-releases/releases/download/v1.5.4/app-arm64-v8a-release.apk) · [**Download Universal APK**](https://github.com/anandsudeep9430-btech-cse/vibe-releases/releases/download/v1.5.4/app-universal-release.apk) · [**Watch Official Intro**](https://www.youtube.com/shorts/9uQpYxfQid4) · [**Changelog**](./CHANGELOG.md) · [**Security**](./SECURITY.md)

</div>

---

<p align="center">
  <img src="./assets/images/og-preview.jpg" alt="Vibe v1.5.4 Showcase" width="840" />
</p>

## Highlights

| Pillar | What Ships Free in Vibe v1.5.4 |
| :--- | :--- |
| **Seamless One-Tap In-App Updates** | Download, SHA-256 verify, install natively inside Vibe, and relaunch automatically without leaving the app. |
| **True 265Hz Native Refresh Engine** | Frame-locked motion up to 265Hz with RAM-cached ambient artwork, pure 2D GPU tab glides, and single-pass lyrics blur. |
| **1:1 Finger-Glued Gestures & Sheets** | Effortless MiniPlayer-to-Now Playing swipe transitions and silky Controls, Sleep Timer, Queue, and Download sheets. |
| **Crisp Tactile Controls** | Precision spring press feedback across Play/Pause, Skip, MiniPlayer, and every circular icon button. |
| **Instant-Start Proactive Streaming** | Background read-ahead prefetching, warm HTTP/2 connection pooling, and parallel HD routing for seamless playback and seeking. |
| **Adaptive Wi-Fi & 5G Audio** | Intelligently tunes bitrate to live bandwidth with rapid startup resume and smooth continuity across network switches. |
| **Studio Output Switcher & Mono Mode** | Direct native Audio Output picker plus synchronized Mono Audio and smart balance controls in Player and Settings. |
| **Upgraded Library & Live Charts** | Dedicated Play and Shuffle for Favorites and Offline music, device rescanning, and direct Home-to-Charts links. |

---

## Latest Official Release — `v1.5.4` (January 2, 2027)

All release binaries are **16 KB page-aligned** and signed directly with **`CN=Sudeep Anand`** (`V2 + V3`, `SHA-256: 51872f85351d90f0c3f929cdc5756c83b2fd121db445281ffb8a04dddbcc8330`).

| Asset | Architecture | Exact Bytes | Size | SHA-256 |
| :--- | :--- | ---: | ---: | :--- |
| [`app-arm64-v8a-release.apk`](https://github.com/anandsudeep9430-btech-cse/vibe-releases/releases/download/v1.5.4/app-arm64-v8a-release.apk) *(Recommended)* | Modern 64-bit | `6,307,699` | `6.02 MB` | `139c20da823221bb371523f76e37f9181062398c02e9f9faa6c1237a637950e2` |
| [`app-universal-release.apk`](https://github.com/anandsudeep9430-btech-cse/vibe-releases/releases/download/v1.5.4/app-universal-release.apk) *(All Devices)* | All ARM / x86 | `14,188,265` | `13.53 MB` | `e5e40bcc838f24306e1d8a0c93280963cf1fa84ac0c00a5f6fbb07027f8147a9` |
| [`app-armeabi-v7a-release.apk`](https://github.com/anandsudeep9430-btech-cse/vibe-releases/releases/download/v1.5.4/app-armeabi-v7a-release.apk) | Legacy 32-bit | `5,305,585` | `5.06 MB` | `eb4e701caac035c4e4a313e36f572ac5eaf4a735d4e2d605eb897df62745ec36` |

### 3-Step Install & SHA-256 Verification

1. **Download** `app-arm64-v8a-release.apk` for modern Android phones (or `app-universal-release.apk` if unsure).
2. **Verify integrity (optional):**
   ```bash
   # macOS / Linux
   shasum -a 256 app-arm64-v8a-release.apk
   # Compare against SHA256SUMS.txt
   ```
3. **Install** directly over your existing Vibe app on Android 8.0+ (allow *Install from this source* once when prompted). Your favorites, playlists, followed singers, and history remain safely synced across updates.

---

## Repository Endpoints

| Endpoint | Purpose |
| :--- | :--- |
| `version.json` | Primary OTA feed consumed by Vibe (`latestVersionCode`, `versionName`, `mandatory`, `apks`, `changelog`) |
| `latest.json` | Synchronized mirror release manifest |
| `config.json` | Remote API configuration & verified occasion metadata |
| `.well-known/assetlinks.json` | Android App Links verification (`com.sudeep.vibe`) |
| `SHA256SUMS.txt` | Official checksums for all published `v1.5.4` APKs |

> **Distribution note:** This repository hosts only official signed release APKs (via GitHub Releases), checksums, website assets, and update metadata — never private source code or signing keys.

---

## Author

Crafted by **Sudeep Anand** · [GitHub](https://github.com/anandsudeep9430-btech-cse) · [LinkedIn](https://www.linkedin.com/in/sudeep-anand-87553041a/) · [Official Intro](https://www.youtube.com/shorts/9uQpYxfQid4) · `anandsudeep9430@gmail.com`
