# Changelog

All notable releases of **Vibe (`com.sudeep.vibe`)** are documented here following [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [1.5] — 2027-01-01 (Official Release, Build 6)

### Added
- **Vibe AI Occasion Sync** — Authentic curated playlists for festivals & special days with balanced nested-title deduplication and strict spam filtering.
- **Website Rebuild & Zero-Stall Video Masters** — Adaptive `720p` Main@L3.1 mobile (`5.01 MB`) & `1080p` High@L4.0 desktop (`9.68 MB`) H.264 faststart streams, live `v1.5` showcase gallery, and `.well-known/assetlinks.json`.
- **Android Auto-Restart Support** — Seamless post-update relaunch after verified installs.

### Improved
- **Zero-Buffer Instant Playback** — Dual-deck preloading, `512 MB` LRU disk cache, single-flight request coalescing, and accurate 3-second Previous step-back behavior.
- **120Hz Liquid Glass UI** — Clipped full-bleed ambient artwork on Now Playing, instant Frame-0 system bar contrast switching, animated chart shimmer cards, and live 36-bar spectrum.
- **Studio Audio DSP** — Free Spatial Atmos 3D, 5-Band EQ, Bass Boost, Sound Check, Crossfade & A–B Loop.
- **Safer Sheets & Off-Main Backup Restore** — Hoisted Singer Hub headers, empty-state Retry button, swipe-guarded Mini Player taps, async JSON backup restore, and bounded text inputs.

### Verified
- `99` passing unit tests, `0` lint errors, `16 KB` page-aligned native binaries signed with `CN=Sudeep Anand`.

---

## [1.4] — 2026-12-31 (Build 5)
- Optical Liquid Glass synced lyrics (AGSL RuntimeShader blur, vibrancy, micro-frost grain).
- Instant website song sharing (`?song=` / `?artist=` / `?id=` → `vibe://play`).
- Unified 50ms playback clock & scrubber accuracy fixes.
- 120–265Hz+ spring animation continuity across dock, mini-player, artwork, and sheets.

## [1.3] — 2026-12-30 (Build 4)
- Mandatory update safety locks and enhanced OTA reliability.

## [1.2] — 2026-12-30 (Build 3)
- Smart auto-update check scheduling and ABI asset selection.

## [1.1] — 2026-12-29 (Build 2)
- Liquid Glass visual polish and refined Dark/Light surfaces.

## [1.0] — 2026-12-29 (O.S.A.27 Final Stable, Build 1)
- Initial signed stable release with ABI auto-selection updater, Thermal Guard, Conscrypt TLS 1.3 for Android 8–9, widgets, Vibe Replay, Lyric Quote cards, A–B Loop, Mono Audio, and Android Auto browse support.
