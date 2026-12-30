# Vibe Dual-URL Hosting, Auto-Updater & Cloudflare Edge Cache Guide

All paths in `vibe-releases` (`./assets/...`, `./styles.css`, `./app.js`, `./version.json`, `./config.json`) are **100% relative**. The exact same folder works identically across:

1. **Current GitHub Pages URL:** `https://anandsudeep9430-btech-cse.github.io/vibe-releases/`
2. **Planned Org Mirror:** `https://vibemusicplayer.github.io/` (or `/releases/`)
3. **Future Custom Domain:** `https://vibemusicplayer.com/`
4. **Optional Free CDN Mirrors:** Cloudflare Pages (`*.pages.dev`) or Vercel (`*.vercel.app`) — `_headers` and `vercel.json` are already included.

> **Important:** Do NOT commit an unverified `CNAME` file pointing to `vibemusicplayer.com` until DNS records are live, or HTTPS on your existing `github.io` URL will break.

---

## 1. Publishing a New App Update (`version.json`)

The Vibe Android app checks **static CDN JSON** (never `api.github.com`!) from:
1. `https://anandsudeep9430-btech-cse.github.io/vibe-releases/version.json`
2. `https://vibemusicplayer.github.io/version.json`

Whenever you ship a new APK:
1. Upload `Vibe-latest.apk` to GitHub Releases (or place it in `vibe-releases/`).
2. Compute its exact SHA-256 checksum: `shasum -a 256 app-release.apk`.
3. Update `version.json` (`latestVersionCode`, `minRequiredVersionCode`, `versionName`, `mandatory`, `apkUrl`, `sha256`, `sizeMb`, `changelog`).
4. Set `"mandatory": true` or raise `minRequiredVersionCode` to force older installs to update immediately before continuing playback.

---

## 2. Remote Hot-Fix Endpoint Switching (`config.json`)

If an upstream JioSaavn mirror goes down or slows down, edit `config.json` and push to GitHub Pages—every running Vibe install picks up the updated mirrors, timeouts, or `edgeProxyUrl` automatically with **zero APK rebuild**.

---

## 3. Deploying `vibe-edge-cache/` (Free Cloudflare Workers Tier)

```bash
cd vibe-edge-cache
npx wrangler login
npx wrangler deploy
```

Copy the deployed `https://vibe-edge-cache.<your-subdomain>.workers.dev` URL into `config.json` → `"edgeProxyUrl"`. Read-only responses are cached globally at Cloudflare's edge (15m search, 6h charts, 30d lyrics) so shared Wi-Fi networks never hit upstream `429` limits.
