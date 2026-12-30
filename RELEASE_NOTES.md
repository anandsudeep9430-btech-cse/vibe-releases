# Vibe — v1.0 · O.S.A.27 Release Notes

## Live Downloadable Signed Release (`v1.0-osa27`)
- **APK:** `Vibe-latest.apk` (`3,289,704` bytes / `3.14 MiB`)
- **SHA-256:** `cc6127dfc6047162acd507a5e2a1b4a51444a81a701669a449f7697d8c70bcb7`
- **Signer:** `CN=Sudeep Anand` (`certSha256: 51872f85351d90f0c3f929cdc5756c83b2fd121db445281ffb8a04dddbcc8330`)
- **Compatibility:** Android 8.0 (API 26)+ · Target API 35 · `16 KB` page-size aligned · Universal 4-ABI (`arm64-v8a`, `armeabi-v7a`, `x86`, `x86_64`)

## Local 2027 Premium Suite Build (Awaiting `VibeKey.jks` Release Signing)
A newer local build (`14,697,113` bytes / `14.02 MiB`, SHA-256 `379a495a5485fdb48e7fcad99f7ebbbb7889c89db70f6ac88a0de758d299456f`, `libconscrypt_jni.so` TLS 1.3 for Android 8–9) is compiled locally and running on the emulator, **but is currently signed with `CN=Android Debug`** because `RELEASE_STORE_FILE` is not set in `VibeMusic/local.properties`.

> Do **not** publish the debug-signed APK over `v1.0-osa27`: Android rejects upgrades when the signing certificate changes. Once rebuilt with `VibeKey.jks`, upload it to GitHub Releases and bump `version.json`, `latest.json`, and `SHA256SUMS.txt`.

## 2027 Feature Suite (Showcased in the Live Emulator Captures)
- **Unlimited Paginated Importing & 7 Sort Modes** — YouTube Music, YouTube, JioSaavn, Deezer, web metadata, M3U, and song lists with no 100-song cap, plus folders, up to 6 Library pins, custom covers, multi-select, Hide Track, and Undo.
- **Studio Acoustics & AutoMix** — AutoMix transitions, 180ms soft play/pause fades, 5-band Equalizer, Bass Boost, 3D Surround, Mono Audio, Balance, Speed, Pitch, A–B Loop, Audio Output Switcher, and per-device EQ profiles.
- **Vibe Replay & Lyric Quote Cards** — On-device Monthly & All-Time Replay stats, `Aa` lyrics scaling, Romanization, and 1-tap shareable PNG quote/recap cards.
- **Widgets, Android Auto & Batch Offline** — `4×1` & `4×2` OLED/Light Home Screen widgets, Android Auto browsing with voice search, Wi-Fi-only batch downloads, storage breakdown, `.vibe.json` backup/restore, Listening History, and Predictive Back.
