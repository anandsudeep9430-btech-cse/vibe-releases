/* Vibe — 2027 Zero-Jank Vanilla ES Module
 * Single passive rAF scroll engine with cached layout geometry (zero forced reflows).
 * GPU-sliding pill tab engine, momentum carousel, live GitHub Releases resolver.
 */

const REPO_API = 'https://api.github.com/repos/anandsudeep9430-btech-cse/vibe-releases/releases/latest';
const FALLBACK_RELEASE = {
  tag_name: 'v1.0-osa27',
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
const topProgress = document.querySelector('.topbar-progress');

/* ---------- Theme Toggle ---------- */
function setTheme(theme) {
  root.dataset.theme = theme;
  try { localStorage.setItem('vibe-theme', theme); } catch {}
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'light' ? '#ffffff' : '#000000');
}
document.getElementById('theme-toggle')?.addEventListener('click', e => {
  setTheme(root.dataset.theme === 'light' ? 'dark' : 'light');
  if (e.detail > 0) e.currentTarget.blur();
});

/* ---------- Mobile Drawer ---------- */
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
document.addEventListener('keydown', e => { if (e.key === 'Escape') toggleDrawer(false); });

/* ---------- Cached-Geometry Scroll Engine (ZERO reflows inside scroll!) ---------- */
const heroDevice = document.getElementById('hero-device');
const manifesto = document.getElementById('manifesto');
const mLines = Array.from(document.querySelectorAll('.m-line'));
let docScrollMax = 1, vh = window.innerHeight, mTop = 0, mHeight = 1, ticking = false;

function cacheLayout() {
  vh = window.innerHeight;
  docScrollMax = Math.max(1, document.documentElement.scrollHeight - vh);
  if (manifesto) {
    mTop = manifesto.offsetTop;
    mHeight = Math.max(1, manifesto.offsetHeight - vh);
  }
}

function paintScroll() {
  const y = window.scrollY;
  if (topProgress) {
    topProgress.style.transform = `scaleX(${Math.min(1, Math.max(0, y / docScrollMax)).toFixed(4)})`;
  }
  if (!reducedMotion && heroDevice && y < vh * 1.3) {
    const p = Math.min(1, Math.max(0, y / vh));
    heroDevice.style.setProperty('--hy', (p * -32).toFixed(1) + 'px');
    heroDevice.style.setProperty('--hs', (1 + p * 0.03).toFixed(4));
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

window.addEventListener('resize', () => { cacheLayout(); positionTabIndicator(); cacheCarousel(); }, { passive: true });
window.addEventListener('load', () => { cacheLayout(); positionTabIndicator(); cacheCarousel(); paintScroll(); }, { once: true });
window.addEventListener('scroll', () => {
  if (!ticking) { ticking = true; requestAnimationFrame(paintScroll); }
}, { passive: true });
cacheLayout();
paintScroll();

/* ---------- Reveal Observer ---------- */
if ('IntersectionObserver' in window && !reducedMotion) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
} else {
  document.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));
}

/* ---------- Highlights Snap Carousel (Cached Offsets = Zero Scroll Reflow!) ---------- */
const carousel = document.getElementById('highlights-track');
const prevBtn = document.getElementById('hl-prev');
const nextBtn = document.getElementById('hl-next');
const dots = Array.from(document.querySelectorAll('.c-dot'));
const cards = Array.from(document.querySelectorAll('.hl-card'));
let cardOffsets = [], maxScrollLeft = 1, padLeft = 20, cTicking = false;

function cacheCarousel() {
  if (!carousel || !cards.length) return;
  padLeft = parseFloat(getComputedStyle(carousel).paddingLeft) || 20;
  cardOffsets = cards.map(c => c.offsetLeft - padLeft);
  maxScrollLeft = Math.max(1, carousel.scrollWidth - carousel.clientWidth);
  updateCarouselUI();
}

function getActiveSlide() {
  if (!carousel || !cardOffsets.length) return 0;
  const x = carousel.scrollLeft;
  let best = 0, bestD = Infinity;
  for (let i = 0; i < cardOffsets.length; i++) {
    const d = Math.abs(cardOffsets[i] - x);
    if (d < bestD) { bestD = d; best = i; }
  }
  return best;
}

function updateCarouselUI() {
  if (!carousel || !cardOffsets.length) return;
  const idx = getActiveSlide();
  dots.forEach((d, i) => d.classList.toggle('active', i === idx));
  if (prevBtn) prevBtn.disabled = carousel.scrollLeft <= 12;
  if (nextBtn) nextBtn.disabled = carousel.scrollLeft >= maxScrollLeft - 14;
  cTicking = false;
}

function scrollToSlide(i) {
  if (!carousel || !cardOffsets.length) return;
  const idx = Math.max(0, Math.min(cards.length - 1, i));
  carousel.scrollTo({ left: cardOffsets[idx], behavior: reducedMotion ? 'auto' : 'smooth' });
}

prevBtn?.addEventListener('click', () => scrollToSlide(getActiveSlide() - 1));
nextBtn?.addEventListener('click', () => scrollToSlide(getActiveSlide() + 1));
dots.forEach((d, i) => d.addEventListener('click', () => scrollToSlide(i)));
carousel?.addEventListener('scroll', () => {
  if (!cTicking) { cTicking = true; requestAnimationFrame(updateCarouselUI); }
}, { passive: true });
carousel?.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { e.preventDefault(); scrollToSlide(getActiveSlide() + 1); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); scrollToSlide(getActiveSlide() - 1); }
});
cacheCarousel();

/* ---------- Interactive 5-Tab Showcase w/ GPU Sliding Pill Indicator ---------- */
const tabBar = document.getElementById('showcase-tabs');
const tabIndicator = document.getElementById('tab-indicator');
const tabBtns = Array.from(document.querySelectorAll('.seg-tab'));
const scImg = document.getElementById('sc-img');
const scTitle = document.getElementById('sc-title');
const scBody = document.getElementById('sc-body');
const scChips = document.getElementById('sc-chips');
const scEq = document.getElementById('sc-eq');

const SHOWCASE = {
  launch: {
    src: 'assets/ui/meet_vibe.webp',
    alt: 'Vibe minimalist launch screen on pure OLED black',
    title: 'Instant cold launch.',
    body: 'No splash spinners, no web wrappers, and no waiting. Native Android code opens Vibe straight into your music in a fraction of a second.',
    chips: ['3.1 MB Binary', 'Pure OLED', 'Zero Bloat'],
    showEq: false
  },
  nowplaying: {
    src: 'assets/ui/nowplaying.webp',
    alt: 'Vibe Now Playing screen with waveform and controls',
    title: 'Made for the chorus.',
    body: 'High-contrast album art, fluid waveform seeking, and one-hand playback controls anchored cleanly against true #000000 black.',
    chips: ['320 kbps', 'Offline M4A', 'Gapless Handoff'],
    showEq: false
  },
  lyrics: {
    src: 'assets/ui/lyrics.webp',
    alt: 'Vibe bilingual synced lyrics screen',
    title: 'Every word, right on beat.',
    body: 'Bilingual, time-aligned lyrics follow the song smoothly so every line lands effortlessly across English, Hindi, and regional tracks.',
    chips: ['Bilingual Sync', 'Tap to Seek', 'OLED Contrast'],
    showEq: false
  },
  ai: {
    src: 'assets/ui/vibe_ai.webp',
    alt: 'Vibe AI playlists and mood blends screen',
    title: 'Intelligence that stays quiet.',
    body: 'Ask in English or Hinglish, blend two moods, match songs from lyrics, or launch Focus and Bhakti mixes—then vanish when you just want to listen.',
    chips: ['English & Hinglish', 'Mood Blend', 'Hum-to-Find'],
    showEq: false
  },
  controls: {
    src: 'assets/ui/nowplaying.webp',
    alt: 'Vibe Now Playing studio audio controls preview',
    title: 'Studio acoustics, built in.',
    body: 'Shape every track with a 5-band Equalizer, Bass Boost, 3D Surround, Spatial Audio, Sound Check, and equal-power crossfade.',
    chips: ['5-Band EQ', 'Bass Boost', 'Spatial Audio', 'Crossfade'],
    showEq: true
  }
};

function positionTabIndicator() {
  if (!tabBar || !tabIndicator) return;
  const active = tabBtns.find(b => b.classList.contains('active'));
  if (!active) return;
  tabIndicator.style.setProperty('--tx', active.offsetLeft + 'px');
  tabIndicator.style.setProperty('--tw', active.offsetWidth + 'px');
}

function selectTab(btn) {
  const data = SHOWCASE[btn.dataset.tab];
  if (!data) return;
  tabBtns.forEach(b => {
    const on = b === btn;
    b.classList.toggle('active', on);
    b.setAttribute('aria-selected', String(on));
  });
  positionTabIndicator();

  if (scImg) {
    scImg.classList.add('swapping');
    setTimeout(() => {
      scImg.src = data.src;
      scImg.alt = data.alt;
      scImg.classList.remove('swapping');
    }, reducedMotion ? 0 : 120);
  }
  if (scTitle) scTitle.textContent = data.title;
  if (scBody) scBody.textContent = data.body;
  if (scChips) {
    scChips.innerHTML = '';
    data.chips.forEach(c => {
      const li = document.createElement('li');
      li.textContent = c;
      scChips.appendChild(li);
    });
  }
  if (scEq) scEq.hidden = !data.showEq;
}

tabBtns.forEach(b => b.addEventListener('click', () => selectTab(b)));
requestAnimationFrame(positionTabIndicator);

/* ---------- Interactive 5-Band EQ Presets ---------- */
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

/* ---------- Accordions ---------- */
document.querySelectorAll('.acc-trigger').forEach(btn => {
  btn.addEventListener('click', () => {
    const exp = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!exp));
    document.getElementById(btn.getAttribute('aria-controls'))?.classList.toggle('open', !exp);
    setTimeout(cacheLayout, 360);
  });
});

/* ---------- Live GitHub Releases Resolver ---------- */
function applyRelease(rel) {
  const mb = (rel.sizeBytes / 1048576).toFixed(1) + ' MB';
  const verLabel = rel.tag_name === 'v1.0-osa27' ? 'v1.0 · O.S.A.27' : rel.tag_name;
  const dateStr = rel.published_at
    ? new Date(rel.published_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
    : 'Dec 2026';

  const set = (id, v) => { const el = document.getElementById(id); if (el && v) el.textContent = v; };
  set('hero-meta', `${verLabel} • ${mb} • Free forever • Android 8.0 or later`);
  set('dl-version', verLabel);
  set('dl-meta', `Released ${dateStr} • ${mb} APK • Android 8.0 or later • Free & ad-free`);
  set('sha-short', rel.sha256 ? `${rel.sha256.slice(0, 12)}…${rel.sha256.slice(-8)}` : 'SHA-256 verified');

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
    published_at: data.published_at || FALLBACK_RELEASE.published_at,
    apkUrl: apk ? apk.browser_download_url : FALLBACK_RELEASE.apkUrl,
    sizeBytes: apk ? apk.size : FALLBACK_RELEASE.sizeBytes,
    sha256: shaMatch ? shaMatch[1].toLowerCase() : FALLBACK_RELEASE.sha256,
    notes: lines.length ? lines : FALLBACK_RELEASE.notes
  };
}

applyRelease(FALLBACK_RELEASE);
try {
  const cached = sessionStorage.getItem('vibe-rel-v2');
  if (cached) applyRelease(JSON.parse(cached));
  else {
    fetch(REPO_API, { headers: { Accept: 'application/vnd.github+json' } })
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (!data) return;
        const parsed = parseRelease(data);
        applyRelease(parsed);
        try { sessionStorage.setItem('vibe-rel-v2', JSON.stringify(parsed)); } catch {}
      })
      .catch(() => {});
  }
} catch {}

/* ---------- Copy SHA-256 & Copy Email (Zero Layout Shift) ---------- */
const shaCopy = document.getElementById('sha-copy');
const shaState = document.getElementById('sha-state');
shaCopy?.addEventListener('click', () => {
  const val = shaCopy.dataset.sha || FALLBACK_RELEASE.sha256;
  navigator.clipboard?.writeText(val).then(() => {
    if (shaState) { shaState.textContent = 'Copied ✓'; shaState.classList.add('done'); }
    setTimeout(() => { if (shaState) { shaState.textContent = 'Copy SHA-256'; shaState.classList.remove('done'); } }, 1800);
  }).catch(() => {});
});

const copyEmailBtn = document.getElementById('copy-email-btn');
const copyEmailLabel = document.getElementById('copy-email-label');
copyEmailBtn?.addEventListener('click', () => {
  navigator.clipboard?.writeText('anandsudeep9430@gmail.com').then(() => {
    copyEmailBtn.classList.add('copied');
    if (copyEmailLabel) copyEmailLabel.textContent = 'Copied ✓';
    setTimeout(() => {
      copyEmailBtn.classList.remove('copied');
      if (copyEmailLabel) copyEmailLabel.textContent = 'Copy Email';
    }, 1800);
  }).catch(() => {});
});

document.getElementById('card-dl')?.addEventListener('click', e => {
  const lbl = e.currentTarget.querySelector('span');
  if (!lbl) return;
  const orig = lbl.textContent;
  lbl.textContent = 'Starting download…';
  setTimeout(() => { lbl.textContent = orig; }, 2200);
});
