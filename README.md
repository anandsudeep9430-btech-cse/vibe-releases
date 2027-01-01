<div align="center">

<img src="./assets/images/vibe-logo.png" alt="Vibe Logo" width="92" />

# Vibe v1.5.1 — 2027 Signature Edition

**Built for instant listening and effortless flow. 100% free, zero-ad, 120Hz native Kotlin & Jetpack Compose music player for Android.**

[![Version](https://img.shields.io/badge/Version-v1.5.1%20(Build%207)-7B61FF?style=for-the-badge)](https://github.com/anandsudeep9430-btech-cse/vibe-releases/releases/tag/v1.5.1)
[![Release Date](https://img.shields.io/badge/Released-Jan%201%2C%202027-00C2FF?style=for-the-badge)](./CHANGELOG.md)
[![Android](https://img.shields.io/badge/Android-8.0%2B%20(API%2026–35)-30D158?style=for-the-badge)](https://anandsudeep9430-btech-cse.github.io/vibe-releases/)
[![Ads](https://img.shields.io/badge/Ads-Zero%20Forever-EC4899?style=for-the-badge)](#highlights)
[![Stack](https://img.shields.io/badge/Kotlin-Jetpack%20Compose-5B42F3?style=for-the-badge)](#highlights)

[**Official Website**](https://anandsudeep9430-btech-cse.github.io/vibe-releases/) · [**Download ARM64 (Recommended)**](https://github.com/anandsudeep9430-btech-cse/vibe-releases/releases/download/v1.5.1/app-arm64-v8a-release.apk) · [**Download Universal APK**](https://github.com/anandsudeep9430-btech-cse/vibe-releases/releases/download/v1.5.1/app-universal-release.apk) · [**Watch Official Intro**](https://www.youtube.com/shorts/9uQpYxfQid4) · [**Changelog**](./CHANGELOG.md) · [**Security**](./SECURITY.md)

</div>

---

<p align="center">
  <img src="./assets/images/og-preview.jpg" alt="Vibe v1.5.1 Showcase" width="840" />
</p>

## Highlights

| Pillar | What Ships Free in Vibe v1.5.1 |
| :--- | :--- |
| **Instant Playback & Smart Streaming** | Faster track startup with intelligent read-ahead buffering, dual-deck preloading, and a **512 MB LRU smart cache**. |
| **Search Mood Radio** | Playing any song from Search, History, or Vibe Replay automatically queues mood-matched tracks next. |
| **Real-Time History & Favorites** | Songs you play and heart sync instantly across Home, Library, Recently Played, and Now Playing. |
| **Faster Home Launch** | Parallel chart loading brings Quick Picks, Trending Today, and New Releases onto screen right away. |
| **Protected Library Across Updates** | Strengthened local library storage keeps favorites, playlists, and followed singers safely synced. |
| **120Hz Motion & Controls** | Refined tab transitions, magnetic `1.00x` speed & pitch snap, and more accurate song matching. |
| **Vibe AI & Occasion Sync** | Smarter live mood tuning, Hum-to-Identify, cleaner queue automation, and real-time time-of-day mixes. |
| **Studio Audio DSP** | Free **Spatial Atmos (3D)**, **5-Band EQ**, Bass Boost, Sound Check, equal-power Crossfade, and A–B Loop. |

---

## Latest Official Release — `v1.5.1` (January 1, 2027)

All release binaries are **16 KB page-aligned** and signed directly with **`CN=Sudeep Anand`** (`V2 + V3`, `SHA-256: 51872f85351d90f0c3f929cdc5756c83b2fd121db445281ffb8a04dddbcc8330`).

| Asset | Architecture | Size | SHA-256 |
| :--- | :--- | ---: | :--- |
| [`app-arm64-v8a-release.apk`](https://github.com/anandsudeep9430-btech-cse/vibe-releases/releases/download/v1.5.1/app-arm64-v8a-release.apk) *(Recommended)* | Modern 64-bit | `5.92 MB` | `eab80545ba30c37cdba891218a30468adf04fa7ce76d5393bca8ff5a93e1ee83` |
| [`app-universal-release.apk`](https://github.com/anandsudeep9430-btech-cse/vibe-releases/releases/download/v1.5.1/app-universal-release.apk) *(All Devices)* | All ARM / x86 | `13.44 MB` | `f4ac7b670554bdbdf1c91ebdc8f14c7eccf62de631cc63d346befbbbe15164d3` |
| [`app-armeabi-v7a-release.apk`](https://github.com/anandsudeep9430-btech-cse/vibe-releases/releases/download/v1.5.1/app-armeabi-v7a-release.apk) | Legacy 32-bit | `4.97 MB` | `f46443d9a6aa575aa633a0bab16d2a5e642f4bc42a45aede634f8c04dca5c6b3` |

### 3-Step Install & SHA-256 Verification

1. **Download** `app-arm64-v8a-release.apk` for modern Android phones (or `app-universal-release.apk` if unsure).
2. **Verify integrity (optional):**
   ```bash
   # macOS / Linux
   shasum -a 256 app-arm64-v8a-release.apk
   # Compare against SHA256SUMS.txt
   ```
3. **Install** directly over your existing Vibe app on Android 8.0+ (allow *Install from this source* when prompted). Your favorites, playlists, followed singers, and history remain safely synced across updates.

---

## Repository Endpoints

| Endpoint | Purpose |
| :--- | :--- |
| `version.json` | Primary OTA feed consumed by Vibe (`latestVersionCode`, `versionName`, `mandatory`, `apks`, `changelog`) |
| `latest.json` | Synchronized mirror release manifest |
| `config.json` | Remote API configuration & verified occasion metadata |
| `.well-known/assetlinks.json` | Android App Links verification (`com.sudeep.vibe`) |
| `SHA256SUMS.txt` | Official checksums for all published `v1.5.1` APKs |

> **Distribution note:** This repository hosts only official signed release APKs (via GitHub Releases), checksums, website assets, and update metadata — never private source code or signing keys.

---

## Author

Crafted by **Sudeep Anand** · [GitHub](https://github.com/anandsudeep9430-btech-cse) · [LinkedIn](https://www.linkedin.com/in/sudeep-anand-87553041a/) · [Official Intro](https://www.youtube.com/shorts/9uQpYxfQid4) · `anandsudeep9430@gmail.com`
