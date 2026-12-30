# Dual-URL Hosting & `vibemusicplayer.com` Setup Guide

Every image, video, stylesheet, script, and metadata file in this repository uses **100% relative paths** (`./assets/...`, `./styles.css`, `./app.js`, `./latest.json`). The exact same repository works identically across:

1. **Primary today:** `https://anandsudeep9430-btech-cse.github.io/vibe-releases/`
2. **Free instant secondary mirror:** Cloudflare Pages (`https://<project>.pages.dev`) or Vercel (`https://<project>.vercel.app`)
3. **Future custom domain:** `https://vibemusicplayer.com/`

> **Important safety note:** As of Dec 30, 2026, `dig +short vibemusicplayer.com A` returns no DNS records. Do **not** add a `CNAME` file to this repository until you own the domain and point DNS to GitHub Pages—committing an unconfigured `CNAME` breaks HTTPS on the live `github.io` URL.

---

## Option A — Add a 100% Free Secondary Link Right Now (2 Minutes)

This repository already ships `_headers` (for Cloudflare Pages) and `vercel.json` (for Vercel).

### Cloudflare Pages (`*.pages.dev`)
1. Open [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Select `anandsudeep9430-btech-cse/vibe-releases`, branch `main`.
3. Leave Build command empty and Output directory as `/`.
4. Click **Save and Deploy** — you get an instant global CDN URL (e.g. `vibemusicplayer.pages.dev`) alongside GitHub Pages.

### Vercel (`*.vercel.app`)
1. Open [vercel.com/new](https://vercel.com/new) and import `anandsudeep9430-btech-cse/vibe-releases`.
2. Framework Preset: **Other** (no build command needed).
3. Click **Deploy** — `vercel.json` applies immutable caching and security headers automatically.

---

## Option B — Promote `vibemusicplayer.com` When Ready

1. **Claim or register a domain:**
   - Students with a verified `.edu` / university email can check [education.github.com/pack](https://education.github.com/pack) for partner registrar offers (availability and TLDs vary by registrar), or register `vibemusicplayer.com` directly at Cloudflare Registrar / Porkbun / Namecheap.
2. **Add DNS records for `vibemusicplayer.com`:**
   - **4 `A` records** for apex `@`:
     - `185.199.108.153`
     - `185.199.109.153`
     - `185.199.110.153`
     - `185.199.111.153`
   - **1 `CNAME` record** for `www`:
     - Host: `www` → Target: `anandsudeep9430-btech-cse.github.io`
3. **Enable Custom Domain on GitHub Pages:**
   - Add a `CNAME` file containing `vibemusicplayer.com` (or enter it under **Settings → Pages → Custom domain**).
   - Enable **Enforce HTTPS** once the TLS certificate issues.
   - GitHub Pages automatically keeps your `github.io` URL forwarding to `vibemusicplayer.com`, and `index.html` dynamically updates `<link rel="canonical">` for non-`github.io` HTTPS origins.
