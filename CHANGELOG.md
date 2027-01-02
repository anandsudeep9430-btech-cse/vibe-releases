# Changelog

All notable releases of **Vibe (`com.sudeep.vibe`)** are documented here following [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [1.5.4] — 2027-01-02 (2027 Signature Edition, Build 10)

### Automatic In-App Updates & Instant Relaunch
- **Seamless One-Tap In-App Updates** — Download, SHA-256 verify, install natively inside Vibe, and relaunch automatically without leaving the app.
- **Smart Download Controls** — Optional downloads support clean pause/cancel, instant connectivity detection, mobile-data resume, and automatic mirror fallback.

### Display, Touch & 265Hz Native Fluidity
- **True 265Hz Native Refresh Engine** — Frame-locked motion up to 265Hz with RAM-cached ambient artwork, pure 2D GPU tab glides, and single-pass lyrics blur.
- **1:1 Finger-Glued Gestures & Sheets** — Effortless MiniPlayer-to-Now Playing swipe transitions and silky Controls, Sleep Timer, Queue, and Download sheets.
- **Crisp Tactile Controls** — Precision spring press feedback across Play/Pause, Skip, MiniPlayer, and every circular icon button.

### Proactive Streaming, Audio & Library Upgrades
- **Instant-Start Proactive Streaming** — Background read-ahead prefetching, warm HTTP/2 connection pooling, and parallel HD routing for seamless playback and seeking.
- **Adaptive Wi-Fi & 5G Audio** — Intelligently tunes bitrate to live bandwidth with rapid startup resume and smooth continuity across network switches.
- **Studio Output Switcher & Mono Mode** — Direct native Audio Output picker plus synchronized Mono Audio and smart balance controls in Player and Settings.
- **Upgraded Library & Live Charts** — Dedicated Play and Shuffle for Favorites and Offline music, device rescanning, and direct Home-to-Charts links.

### Verified
- `139` passing unit tests, `0` Kotlin warnings, `0` lint errors, `16 KB` page-aligned native binaries signed with `CN=Sudeep Anand` (`V2 + V3`).

---

## [1.5.3] — 2027-01-02 (2027 Signature Edition, Build 9)

### Display, Touch & 265Hz Fluidity
- **True 265Hz Native Motion** — Pre-cached ambient visuals, pure 2D GPU tab glides, and frame-locked responsiveness up to 265Hz.
- **1:1 Finger-Glued Player & Popups** — Silky MiniPlayer-to-Now Playing swipe transitions and instant, fluid Controls, Timer, and Queue sheets.
- **Crisp Zero-Flash Tactile Controls** — Refined spring press feedback across Play/Pause, Skip, MiniPlayer, and every circular icon button.

### Streaming, Audio & Network Intelligence
- **Instant-Start Proactive Streaming** — Background read-ahead prefetching, warm connection pooling, and parallel HD routing for seamless playback and seeking.
- **Adaptive Wi-Fi & 5G Audio** — Intelligently matches streaming bitrate to live bandwidth with rapid startup resume and smooth network handoffs.
- **Studio Output Switcher & Mono Mode** — Direct native Audio Output picker plus synchronized Mono Audio and balance controls across Player and Settings.

### Library, Charts & Verified Updates
- **Upgraded Library & Live Charts** — Dedicated Play & Shuffle for Favorites and Offline music, device rescanning, and direct Home-to-Charts links.
- **Smarter Verified Updates** — Instant connectivity awareness, streamlined mirror routing, and full SHA-256 verification built right in.

### Verified
- `136` passing unit tests, `0` Kotlin warnings, `0` lint errors, `16 KB` page-aligned native binaries signed with `CN=Sudeep Anand` (`V2 + V3`).

---

## [1.5.2] — 2027-01-01 (2027 Signature Edition, Build 8)

### Highlights
- **Precision Track & Lyrics Matching** — Smarter song identity pairs every search and playback with the exact recording and synced lyrics.
- **Instant Spotify & Track Link Play** — Paste any Spotify, YouTube, or JioSaavn song link in Search to play the exact track right away.
- **Seamless Full-Length Streaming** — Upgraded adaptive streaming and smarter pre-buffering keep long tracks flowing smoothly from start to finish.
- **Richer Artist & Film Credits** — Search results and top picks now showcase co-singers and film or album details cleanly.
- **Mood-Matched Radio & Gapless Flow** — Tap any track from Search, History, or Vibe Replay for curated queues with smooth crossfade handoffs.
- **Faster Launch & 120Hz Polish** — Lighter startup, lazy audio DSP, and smoother floating dock and modal animations across every screen.
- **Protected Library & Offline Sync** — Your favorites, playlists, followed singers, history, and offline lyrics stay safely synced across upgrades.
- **Resilient Multi-Mirror Updates** — Smarter IPv4-first update checks with automatic mirror failover and one-tap release link copy.

### Verified
- `118` passing unit tests, `0` Kotlin warnings, `0` lint errors, `16 KB` page-aligned native binaries signed with `CN=Sudeep Anand` (`V2 + V3`).

---

## [1.5.1] — 2027-01-01 (2027 Signature Edition, Build 7)

### Highlights
- **Instant Playback & Smart Streaming** — Faster track startup with intelligent read-ahead buffering for smoother, uninterrupted listening.
- **Search Mood Radio** — Playing any song from Search, History, or Vibe Replay now automatically queues mood-matched tracks next.
- **Real-Time History & Favorites** — Songs you play and heart now sync instantly across Home, Library, Recently Played, and Now Playing.
- **Faster Home Launch** — Parallel chart loading brings your Quick Picks, Trending Today, and New Releases onto screen right away.
- **Protected Library Across Updates** — Strengthened local library storage keeps your favorites, playlists, and followed singers safely synced.
- **Smoother 120Hz Motion & Controls** — Refined tab transitions, magnetic 1.00x speed & pitch snap, and more accurate song matching.
- **Vibe AI & Occasion Sync** — Smarter live mood tuning, cleaner queue automation, and real-time time-of-day mixes.
- **Polish & Efficiency** — Under-the-hood optimizations for lighter battery use, seamless audio handoffs, and everyday reliability.

### Verified
- `110` passing unit tests, `0` lint errors, `16 KB` page-aligned native binaries signed with `CN=Sudeep Anand` (`V2 + V3`).

---

## [1.5] — 2027-01-01 (Official Release, Build 6)

### Added
- **Vibe AI Occasion Sync** — Authentic curated playlists for festivals & special days with balanced nested-title deduplication and smart filtering.
- **Website Rebuild & Adaptive Video Masters** — Fast-start `720p` mobile and `1080p` desktop intro streams, live interface gallery, and `.well-known/assetlinks.json`.
- **Android Auto-Restart Support** — Seamless post-update relaunch after verified installs.

### Improved
- **Zero-Buffer Instant Playback** — Dual-deck preloading, `512 MB` LRU disk cache, single-flight request coalescing, and accurate 3-second Previous step-back behavior.
- **120Hz Liquid Glass UI** — Clipped full-bleed ambient artwork on Now Playing, instant Frame-0 system bar contrast switching, animated chart shimmer cards, and live 36-bar spectrum.
- **Studio Audio DSP** — Free Spatial Atmos 3D, 5-Band EQ, Bass Boost, Sound Check, Crossfade & A–B Loop.
- **Refined Sheets & Backup Restore** — Hoisted Singer Hub headers, empty-state Retry button, swipe-guarded Mini Player taps, async JSON backup restore, and bounded text inputs.

---

## [1.4] — 2026-12-31 (Build 5)
- Optical Liquid Glass synced lyrics (AGSL RuntimeShader blur, vibrancy, micro-frost grain).
- Instant website song sharing (`?song=` / `?artist=` / `?id=` → `vibe://play`).
- Unified 50ms playback clock & scrubber accuracy refinements.
- 120–265Hz+ spring animation continuity across dock, mini-player, artwork, and sheets.

## [1.3] — 2026-12-30 (Build 4)
- Enhanced update reliability and version checks.

## [1.2] — 2026-12-30 (Build 3)
- Smart auto-update check scheduling and ABI asset selection.

## [1.1] — 2026-12-29 (Build 2)
- Liquid Glass visual polish and refined Dark/Light surfaces.

## [1.0] — 2026-12-29 (O.S.A.27 Final Stable, Build 1)
- Initial signed stable release with ABI auto-selection updater, Thermal Guard, Conscrypt TLS 1.3 for Android 8–9, widgets, Vibe Replay, Lyric Quote cards, A–B Loop, Mono Audio, and Android Auto browse support.
