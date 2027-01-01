<div align="center">

<img src="./assets/images/vibe-logo.png" alt="Vibe Logo" width="92" />

# Vibe v1.5 — Feel Every Frequency

**100% Free, Ad-Free, Native Kotlin & Jetpack Compose Music Player for Android**

[![Version](https://img.shields.io/badge/Version-v1.5%20(Build%206)-7B61FF?style=for-the-badge)](https://github.com/anandsudeep9430-btech-cse/vibe-releases/releases/tag/v1.5)
[![Release Date](https://img.shields.io/badge/Released-Jan%201%2C%202027-00C2FF?style=for-the-badge)](./CHANGELOG.md)
[![Android](https://img.shields.io/badge/Android-8.0%2B%20(API%2026–35)-30D158?style=for-the-badge)](https://anandsudeep9430-btech-cse.github.io/vibe-releases/)
[![Ads](https://img.shields.io/badge/Ads-Zero%20Forever-EC4899?style=for-the-badge)](#highlights)
[![Stack](https://img.shields.io/badge/Kotlin-Jetpack%20Compose-5B42F3?style=for-the-badge)](#highlights)

[**Official Website**](https://anandsudeep9430-btech-cse.github.io/vibe-releases/) · [**Download v1.5 APK**](https://github.com/anandsudeep9430-btech-cse/vibe-releases/releases/download/v1.5/app-universal-release.apk) · [**Watch Official Intro**](https://www.youtube.com/shorts/9uQpYxfQid4) · [**Changelog**](./CHANGELOG.md) · [**Security**](./SECURITY.md)

</div>

---

<p align="center">
  <img src="./assets/images/og-preview.jpg" alt="Vibe v1.5 Showcase" width="840" />
</p>

## Highlights

| Pillar | What Ships Free in Vibe v1.5 |
| :--- | :--- |
| **120Hz Native Compose Engine** | Pure OLED Dark & Pearl Light themes in 100% Kotlin & Jetpack Compose with Strong Skipping, keep-alive tab navigation, clipped ambient art, and hardware-ready 120–265Hz+ smoothness. |
| **Zero-Buffer Playback** | Dual-deck preloading paired with a **512 MB LRU disk cache**, offline M4A downloads, single-flight request coalescing, and accurate 3-second Previous step-back behavior. |
| **Liquid Glass Synced Lyrics** | Real-time AGSL frosted artwork optics, balanced multi-line highlight bars, romanization toggle, and shareable lyric quote cards. |
| **Studio Audio DSP** | Free **Spatial Atmos (3D)**, **5-Band EQ**, Bass Boost, Sound Check loudness normalization, equal-power Crossfade, and A–B Loop. |
| **Vibe AI Autonomous DJ** | On-device **Hum-to-Identify**, Mood Blending, Circadian Autopilot, and verified **Occasion Sync** queues with nested-title deduplication & spam filtering. |
| **Universal Playlist Import** | 1-tap import from **Spotify**, **YouTube**, **JioSaavn**, **Apple Music**, or raw **M3U / Song–Artist** lists with bounded safe parsing. |
| **SHA-256 Verified Updates** | Signed HTTPS releases verified against `version.json` / `latest.json` with SHA-256 checksum checks and seamless post-update auto-restart. |

---

## Latest Official Release — `v1.5` (January 1, 2027)

All release binaries are **16 KB page-aligned** and signed directly with **`CN=Sudeep Anand`** (`SHA-256: 51872f85351d90f0c3f929cdc5756c83b2fd121db445281ffb8a04dddbcc8330`).

| Asset | Architecture | Size | SHA-256 |
| :--- | :--- | ---: | :--- |
| [`app-universal-release.apk`](https://github.com/anandsudeep9430-btech-cse/vibe-releases/releases/download/v1.5/app-universal-release.apk) *(Recommended)* | All ARM / x86 | `13.41 MB` | `b4b546abaa849584d129eec6fc03a97c752232496042efff5ea5cdb9c263d166` |
| [`Vibe-latest.apk`](https://github.com/anandsudeep9430-btech-cse/vibe-releases/releases/download/v1.5/Vibe-latest.apk) *(Universal Alias)* | All ARM / x86 | `13.41 MB` | `b4b546abaa849584d129eec6fc03a97c752232496042efff5ea5cdb9c263d166` |
| [`app-arm64-v8a-release.apk`](https://github.com/anandsudeep9430-btech-cse/vibe-releases/releases/download/v1.5/app-arm64-v8a-release.apk) | Modern 64-bit | `5.89 MB` | `6a49f29be59f91fc39a3192ef0094329cbddc52084ee536868272d5c70dfa3cd` |
| [`app-armeabi-v7a-release.apk`](https://github.com/anandsudeep9430-btech-cse/vibe-releases/releases/download/v1.5/app-armeabi-v7a-release.apk) | Legacy 32-bit | `4.93 MB` | `878edea8fcabfda97b0c4b5eabe6f9908fe2fe9c2c543bc93a20e72e084363bd` |

### 3-Step Install & SHA-256 Verification

1. **Download** `app-universal-release.apk` (or the smaller `arm64-v8a` build for modern phones).
2. **Verify integrity (optional):**
   ```bash
   # macOS / Linux
   shasum -a 256 app-universal-release.apk
   # Compare against SHA256SUMS.txt
   ```
3. **Install** on Android 8.0+ (allow *Install from this source* when prompted). Existing Vibe playlists, favorites, and history stay completely intact across upgrades.

---

## Repository Endpoints

| Endpoint | Purpose |
| :--- | :--- |
| `version.json` | Primary OTA feed consumed by Vibe (`latestVersionCode`, `versionName`, `mandatory`, `apks`, `changelog`) |
| `latest.json` | Synchronized mirror release manifest |
| `config.json` | Remote API configuration & verified occasion metadata |
| `.well-known/assetlinks.json` | Android App Links verification (`com.sudeep.vibe`) |
| `SHA256SUMS.txt` | Official checksums for all published `v1.5` APKs |

> **Distribution note:** This repository hosts only official signed release APKs (via GitHub Releases), checksums, website assets, and update metadata — never private source code or signing keys.

---

## Author

Crafted by **Sudeep Anand** · [GitHub](https://github.com/anandsudeep9430-btech-cse) · [LinkedIn](https://www.linkedin.com/in/sudeep-anand-87553041a/) · [Official Intro](https://www.youtube.com/shorts/9uQpYxfQid4) · `anandsudeep9430@gmail.com`
