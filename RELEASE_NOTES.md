# Vibe — v1.0 · O.S.A.27 (2027 Final Stable)

Signed production release builds (`CN=Sudeep Anand`, SHA-256 cert `51872f85351d90f0c3f929cdc5756c83b2fd121db445281ffb8a04dddbcc8330`). All three Release APKs share **`versionCode = 1`** (`versionName = 1.0`), include Conscrypt TLS 1.3 for Android 8–9, pack `assets/dexopt/baseline.prof`, and pass **`zipalign -c -P 16 4`** (16 KB page-size aligned).

| Build | File | Size | SHA-256 |
| :--- | :--- | :--- | :--- |
| **`arm64-v8a` (Recommended for Android 15 & Modern 64-bit Phones)** | `app-arm64-v8a-release.apk` | `5.93 MB` (`6,219,659` B) | `d67d9d0e85496169273a62cdd056fa903a6b085f97d46cbe9f4a114b660752dc` |
| **`armeabi-v7a` (Older 32-bit Phones)** | `app-armeabi-v7a-release.apk` | `4.96 MB` (`5,201,161` B) | `6b0c3782f48805c5e4a0d3bb4f92bbb790eef480dc19e9c3288d17cb54a163b6` |
| **`universal` (All ARM Phones)** | `app-universal-release.apk` | `13.53 MB` (`14,182,145` B) | `244c438bbef4fa8d6a5a2e2b299edf33052423fd3b6f9a9cf22360262de6bb96` |

## What’s New
- **Bulletproof ABI Auto-Selection Updater** — Picks the smallest compatible HTTPS-verified APK via `Build.SUPPORTED_ABIS` (`arm64-v8a` → `armeabi-v7a` → `universal` → legacy fallback) with strict 64-char hex SHA-256 validation and OOM-safe streaming disk copy.
- **Zero-Heating Thermal Guard & Tightened R8** — `PowerManager.OnThermalStatusChangedListener` (API 29+) + lifecycle pausing drop paused Home CPU to `0–1%` while scaling cleanly up to peak display refresh rates during motion.
- **Full 2027 Feature Suite** — 3-tier global catalog, unlimited paginated playlist imports, 7 sort modes, folders, pins, notes, Home Screen widgets, Vibe Replay, Lyric Quote cards, A–B Loop, Mono Audio, Android Auto (`pl_<id>` browsing), `vibe://shortcut` deep links, and Predictive Back.
