/* Vibe — 2027 Zero-Dependency Vanilla ES Module
 * Single passive rAF scroll engine with cached geometry (zero forced reflows).
 */

const REPO_API = 'https://api.github.com/repos/anandsudeep9430-btech-cse/vibe-releases/releases/latest';
const FALLBACK_RELEASE = {
  tag_name: 'v1.0-osa27',
  name: 'Vibe O.S.A.27 — 2027 Final Stable',
  published_at: '2026-12-29T23:01:49Z',
  apkUrl: 'https://github.com/anandsudeep9430-btech-cse/vibe-releases/releases/latest/download/Vibe-latest.apk',
  sizeBytes: 3289704,
  sha256: 'cc6127dfc6047162acd507a5e2a1b4a51444a81a701669a449f7697d8c70bcb7',
  notes: [
    'Ultra-light 3.1 MB R8-minified native Android APK (16 KB page-size aligned).',
    'Pure OLED dark interface with adaptive high-refresh motion.',
    'Vibe AI personal DJ, bilingual synced lyrics, live global charts, and spatial audio controls.',
    'Universal ARM64, ARMv7, x86, and x86_64 binary signed by Sudeep Anand.'
  ]
};

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;

/* ---------- Theme Switch (Dark Default, synced with theme-color meta) ---------- */
function setTheme(theme) {
  root.dataset.theme = theme;
  try { localStorage.setItem('vibe-theme', theme); } catch {}
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'light' ? '#ffffff' : '#000000');
}

document.getElementById('theme-toggle')?.addEventListener('click', () => {
  setTheme(root.dataset.theme === 'light' ? 'dark' : 'light');
});

/* ---------- Mobile Navigation Drawer ---------- */
const menuBtn = document.getElementById('menu-btn');
const mobileDrawer = document.getElementById('mobile-drawer');
function toggleDrawer(force) {
  if (!menuBtn || !mobileDrawer) return;
  const open = typeof force === 'boolean' ? force : !mobileDrawer.classList.contains('open');
  menuBtn.setAttribute('aria-expanded', String(open));
  mobileDrawer.classList.toggle('open', open);
}
menuBtn?.addEventListener('click', () => toggleDrawer());
mobileDrawer?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => toggleDrawer(false)));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') toggleDrawer(false);
});

/* ---------- Cached-Geometry Scroll Engine (Zero getBoundingClientRect in scroll!) ---------- */
const heroDevice = document.getElementById('hero-device');
const manifesto = document.getElementById('manifesto');
const mLines = Array.from(document.querySelectorAll('.m-line'));
let docScrollMax = 1;
let vh = window.innerHeight;
let mTop = 0;
let mHeight = 1;
let ticking = false;

function cacheMetrics() {
  vh = window.innerHeight;
  docScrollMax = Math.max(1, document.documentElement.scrollHeight - vh);
  if (manifesto) {
    mTop = manifesto.offsetTop;
    mHeight = Math.max(1, manifesto.offsetHeight - vh);
  }
}

function paintScroll() {
  const y = window.scrollY;
  root.style.setProperty('--sp', Math.min(1, Math.max(0, y / docScrollMax)).toFixed(4));

  if (!reducedMotion && heroDevice && y < vh * 1.4) {
    const p = Math.min(1, Math.max(0, y / vh));
    heroDevice.style.setProperty('--hy', (p * -34).toFixed(1) + 'px');
    heroDevice.style.setProperty('--hs', (1 + p * 0.035).toFixed(4));
  }

  if (manifesto && mLines.length) {
    if (reducedMotion) {
      mLines.forEach(l => l.classList.add('lit'));
    } else {
      const mp = Math.min(1, Math.max(0, (y - mTop + vh * 0.25) / (mHeight + vh * 0.35)));
      const lit = Math.max(1, Math.ceil(mp * mLines.length));
      mLines.forEach((l, i) => l.classList.toggle('lit', i < lit));
    }
  }
  ticking = false;
}

if ('ResizeObserver' in window) {
  new ResizeObserver(() => {
    cacheMetrics();
    if (!ticking) { ticking = true; requestAnimationFrame(paintScroll); }
  }).observe(document.body);
}
window.addEventListener('resize', () => {
  cacheMetrics();
  if (!ticking) { ticking = true; requestAnimationFrame(paintScroll); }
}, { passive: true });
window.addEventListener('scroll', () => {
  if (!ticking) { ticking = true; requestAnimationFrame(paintScroll); }
}, { passive: true });
cacheMetrics();
paintScroll();

/* ---------- Reveal Observer ---------- */
if ('IntersectionObserver' in window && !reducedMotion) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
} else {
  document.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));
}

/* ---------- Highlights Snap Carousel ---------- */
const carousel = document.getElementById('highlights-track');
const prevBtn = document.getElementById('hl-prev');
const nextBtn = document.getElementById('hl-next');
const dots = Array.from(document.querySelectorAll('.c-dot'));
const cards = Array.from(document.querySelectorAll('.hl-card'));

function getActiveSlide() {
  if (!carousel || !cards.length) return 0;
  const center = carousel.scrollLeft + carousel.offsetWidth * 0.2;
  let best = 0, bestDist = Infinity;
  cards.forEach((c, i) => {
    const dist = Math.abs(c.offsetLeft - center);
    if (dist < bestDist) { bestDist = dist; best = i; }
  });
  return best;
}

function updateCarouselUI() {
  if (!carousel || !cards.length) return;
  const idx = getActiveSlide();
  dots.forEach((d, i) => d.classList.toggle('active', i === idx));
  if (prevBtn) prevBtn.disabled = carousel.scrollLeft <= 12;
  if (nextBtn) nextBtn.disabled = carousel.scrollLeft + carousel.offsetWidth >= carousel.scrollWidth - 16;
}

function scrollToSlide(i) {
  const target = cards[Math.max(0, Math.min(cards.length - 1, i))];
  if (!target || !carousel) return;
  const padLeft = parseFloat(getComputedStyle(carousel).paddingLeft) || 20;
  carousel.scrollTo({ left: target.offsetLeft - padLeft, behavior: reducedMotion ? 'auto' : 'smooth' });
}

prevBtn?.addEventListener('click', () => scrollToSlide(getActiveSlide() - 1));
nextBtn?.addEventListener('click', () => scrollToSlide(getActiveSlide() + 1));
dots.forEach((d, i) => d.addEventListener('click', () => scrollToSlide(i)));
carousel?.addEventListener('scroll', () => requestAnimationFrame(updateCarouselUI), { passive: true });
carousel?.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { e.preventDefault(); scrollToSlide(getActiveSlide() + 1); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); scrollToSlide(getActiveSlide() - 1); }
});
updateCarouselUI();

/* ---------- Interactive 5-Band EQ Preview (Chapter 1) ---------- */
const EQ_PRESETS = {
  flat: [0.52, 0.50, 0.48, 0.50, 0.52],
  bass: [0.88, 0.72, 0.48, 0.58, 0.64],
  spatial: [0.68, 0.56, 0.64, 0.78, 0.86]
};
const eqFills = Array.from(document.querySelectorAll('.eq-fill'));
document.querySelectorAll('[data-eq]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-eq]').forEach(b => b.classList.toggle('active', b === btn));
    const vals = EQ_PRESETS[btn.dataset.eq] || EQ_PRESETS.spatial;
    eqFills.forEach((el, i) => el.style.setProperty('--lvl', String(vals[i])));
  });
});

/* ---------- Chapter 3 Interactive Screen + Hardware Finish Switch ---------- */
const ch3Img = document.getElementById('ch3-img');
const ch3Device = document.getElementById('ch3-device');
const SCREENS = {
  ai: { src: 'assets/ui/vibe_ai.webp', alt: 'Vibe AI playlists and mood blends screen' },
  lyrics: { src: 'assets/ui/lyrics.webp', alt: 'Vibe bilingual synced lyrics screen' },
  splash: { src: 'assets/ui/meet_vibe.webp', alt: 'Vibe minimalist launch screen' }
};
document.querySelectorAll('[data-screen]').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = SCREENS[btn.dataset.screen];
    if (!item || !ch3Img) return;
    document.querySelectorAll('[data-screen]').forEach(b => b.classList.toggle('active', b === btn));
    ch3Img.style.opacity = '0.2';
    setTimeout(() => {
      ch3Img.src = item.src;
      ch3Img.alt = item.alt;
      ch3Img.style.opacity = '1';
    }, 110);
  });
});
document.querySelectorAll('[data-finish-btn]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-finish-btn]').forEach(b => b.classList.toggle('active', b === btn));
    if (ch3Device) ch3Device.dataset.finish = btn.dataset.finishBtn;
  });
});

/* ---------- Accordions ---------- */
document.querySelectorAll('.acc-trigger').forEach(btn => {
  btn.addEventListener('click', () => {
    const expanded = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!expanded));
    const panel = document.getElementById(btn.getAttribute('aria-controls'));
    panel?.classList.toggle('open', !expanded);
  });
});

/* ---------- GitHub Releases Live Resolver + sessionStorage Cache + Fallback ---------- */
function applyRelease(rel) {
  const mb = (rel.sizeBytes / 1048576).toFixed(rel.sizeBytes < 10485760 ? 1 : 1) + ' MB';
  const verLabel = rel.tag_name === 'v1.0-osa27' ? 'v1.0 · O.S.A.27' : rel.tag_name;
  const dateStr = rel.published_at
    ? new Date(rel.published_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
    : 'Dec 2026';

  const setText = (id, v) => { const el = document.getElementById(id); if (el && v) el.textContent = v; };
  setText('hero-meta', `${verLabel} • ${mb} • Free forever • Android 8.0 or later`);
  setText('dl-version', verLabel);
  setText('dl-meta', `Released ${dateStr} • ${mb} APK • Android 8.0 or later • Free & ad-free`);
  setText('sha-short', rel.sha256 ? `${rel.sha256.slice(0, 12)}…${rel.sha256.slice(-8)}` : 'SHA-256 unavailable');

  ['nav-dl', 'hero-dl', 'card-dl'].forEach(id => {
    const a = document.getElementById(id);
    if (a && rel.apkUrl) a.href = rel.apkUrl;
  });

  const shaBtn = document.getElementById('sha-copy');
  if (shaBtn && rel.sha256) shaBtn.dataset.sha = rel.sha256;

  const notesEl = document.getElementById('release-notes-list');
  if (notesEl && Array.isArray(rel.notes) && rel.notes.length) {
    notesEl.innerHTML = '';
    rel.notes.forEach(line => {
      const li = document.createElement('li');
      li.textContent = line;
      notesEl.appendChild(li);
    });
  }
}

function parseRelease(data) {
  const apk = (data.assets || []).find(a => a.name.toLowerCase().endsWith('.apk'));
  const shaMatch = (data.body || '').match(/\b([a-f0-9]{64})\b/i);
  const lines = (data.body || '')
    .split('\n')
    .map(l => l.replace(/^[-*•]\s*/, '').replace(/\*\*/g, '').replace(/`/g, '').trim())
    .filter(l => l.length > 8 && !l.startsWith('(') && !l.startsWith('http'))
    .slice(0, 6);
  return {
    tag_name: data.tag_name || FALLBACK_RELEASE.tag_name,
    name: data.name || FALLBACK_RELEASE.name,
    published_at: data.published_at || FALLBACK_RELEASE.published_at,
    apkUrl: apk ? apk.browser_download_url : FALLBACK_RELEASE.apkUrl,
    sizeBytes: apk ? apk.size : FALLBACK_RELEASE.sizeBytes,
    sha256: shaMatch ? shaMatch[1].toLowerCase() : FALLBACK_RELEASE.sha256,
    notes: lines.length ? lines : FALLBACK_RELEASE.notes
  };
}

applyRelease(FALLBACK_RELEASE);
try {
  const cached = sessionStorage.getItem('vibe-rel-v1');
  if (cached) {
    applyRelease(JSON.parse(cached));
  } else {
    fetch(REPO_API, { headers: { Accept: 'application/vnd.github+json' } })
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (!data) return;
        const parsed = parseRelease(data);
        applyRelease(parsed);
        try { sessionStorage.setItem('vibe-rel-v1', JSON.stringify(parsed)); } catch {}
      })
      .catch(() => {});
  }
} catch {}

/* ---------- Copy SHA-256 & Download Micro-Confirmation ---------- */
const shaCopy = document.getElementById('sha-copy');
const shaState = document.getElementById('sha-state');
shaCopy?.addEventListener('click', () => {
  const val = shaCopy.dataset.sha || FALLBACK_RELEASE.sha256;
  navigator.clipboard?.writeText(val).then(() => {
    if (shaState) shaState.textContent = 'Copied ✓';
    setTimeout(() => { if (shaState) shaState.textContent = 'Copy SHA-256'; }, 1800);
  }).catch(() => {});
});

document.getElementById('card-dl')?.addEventListener('click', e => {
  const lbl = e.currentTarget.querySelector('span');
  if (!lbl) return;
  const orig = lbl.textContent;
  lbl.textContent = 'Starting download…';
  setTimeout(() => { lbl.textContent = orig; }, 2200);
});
