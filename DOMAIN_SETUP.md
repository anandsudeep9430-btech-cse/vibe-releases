# Connecting `vibemusicplayer.com` to Vibe Releases

The site uses **100% relative paths** (`styles.css`, `app.js`, `assets/ui/...`, `latest.json`), so it works identically at both:
- `https://anandsudeep9430-btech-cse.github.io/vibe-releases/` (active today)
- `https://vibemusicplayer.com/` (once DNS below is live)

> **Why no `CNAME` file is committed yet:** As of Dec 30, 2026, `dig +short vibemusicplayer.com A` returned no records. Adding `CNAME` before DNS points to GitHub Pages would disrupt HTTPS on the live `github.io` URL.

## 1-Minute Activation Steps

1. **Add these DNS records at your domain registrar** (DNS for `vibemusicplayer.com`):
   - **4 `A` records** for apex `@`:
     - `185.199.108.153`
     - `185.199.109.153`
     - `185.199.110.153`
     - `185.199.111.153`
   - **1 `CNAME` record** for `www`:
     - Host: `www` → Target: `anandsudeep9430-btech-cse.github.io`

2. **Add `CNAME` to the repo root** (only after DNS resolves):
   - Create a file named `CNAME` containing one line:
     ```
     vibemusicplayer.com
     ```
   - Or set **Settings → Pages → Custom domain → `vibemusicplayer.com`**, check **Enforce HTTPS** once the certificate issues.

3. **Update `<link rel="canonical">` & Open Graph URLs** in `index.html` from `https://anandsudeep9430-btech-cse.github.io/vibe-releases/` to `https://vibemusicplayer.com/` (optional — GitHub Pages automatically redirects `github.io/vibe-releases/` to `vibemusicplayer.com`).
