/* Vibe — 2027 Zero-Jank Vanilla ES Module
 * Progressive CSS Scroll-Driven Animations + cached-geometry JS fallback.
 * Intro film controller w/ offscreen auto-pause, 2D GPU-gliding 6-tab showcase,
 * real Dark/Light Library preview toggle, snap carousel, and static version.json resolver.
 */

const REPO_API = 'https://api.github.com/repos/anandsudeep9430-btech-cse/vibe-releases/releases/latest';
const FALLBACK_RELEASE = {
  tag_name: 'v1.0-osa27',
  displayLabel: 'v1.0 · O.S.A.27',
  published_at: '2026-12-30T09:30:00Z',
  apkUrl: 'https://github.com/anandsudeep9430-btech-cse/vibe-releases/releases/latest/download/app-universal-release.apk',
  sizeBytes: 14182145,
  sizeMb: 13.53,
  sha256: '244c438bbef4fa8d6a5a2e2b299edf33052423fd3b6f9a9cf22360262de6bb96',
  apks: {
    'arm64-v8a': {
      url: 'https://github.com/anandsudeep9430-btech-cse/vibe-releases/releases/latest/download/app-arm64-v8a-release.apk',
      sha256: 'd67d9d0e85496169273a62cdd056fa903a6b085f97d46cbe9f4a114b660752dc',
      sizeBytes: 6219659,
      sizeMb: 5.93
    },
    'armeabi-v7a': {
      url: 'https://github.com/anandsudeep9430-btech-cse/vibe-releases/releases/latest/download/app-armeabi-v7a-release.apk',
      sha256: '6b0c3782f48805c5e4a0d3bb4f92bbb790eef480dc19e9c3288d17cb54a163b6',
      sizeBytes: 5201161,
      sizeMb: 4.96
    },
    universal: {
      url: 'https://github.com/anandsudeep9430-btech-cse/vibe-releases/releases/latest/download/app-universal-release.apk',
      sha256: '244c438bbef4fa8d6a5a2e2b299edf33052423fd3b6f9a9cf22360262de6bb96',
      sizeBytes: 14182145,
      sizeMb: 13.53
    }
  },
  notes: [
    'Smart ABI auto-selection updater downloads the smallest verified APK (arm64-v8a 5.93 MB, armeabi-v7a 4.96 MB, universal 13.53 MB) with strict HTTPS + SHA-256 verification.',
    'Signed CN=Sudeep Anand release builds sharing versionCode 1 with Conscrypt TLS 1.3 (Android 8–9), 16 KB page-size alignment, and Baseline Profiles.',
    'Full 2027 suite: 3-tier global catalog, unlimited paginated playlist imports, 7 sort modes, folders, pins, notes, Home Screen widgets, Vibe Replay, Lyric Quote cards, A–B Loop, Mono Audio, Android Auto, and Predictive Back.',
    'Zero-heating Thermal Guard pauses idle animations and drops paused Home CPU to ~0–1% while scaling cleanly up to peak display refresh rates during motion.'
  ]
};

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const supportsScrollTimeline = window.CSS?.supports?.('animation-timeline', 'scroll()') || false;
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
menuBtn?.addEventListener('click', e => {
  toggleDrawer();
  if (e.detail > 0) e.currentTarget.blur();
});
mobileDrawer?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => toggleDrawer(false)));
document.addEventListener('keydown', e => { if (e.key === 'Escape') toggleDrawer(false); });

/* ---------- Intro Film Controller (Autoplay + Offscreen Auto-Pause + Chapters) ---------- */
const vid = document.getElementById('intro-vid');
const playBtn = document.getElementById('film-play-btn');
const playLabel = document.getElementById('film-play-label');
const muteBtn = document.getElementById('film-mute-btn');
const muteLabel = document.getElementById('film-mute-label');
const rail = document.getElementById('film-rail');
const railFill = document.getElementById('film-rail-fill');
const timeEl = document.getElementById('film-time');
const chapterBtns = Array.from(document.querySelectorAll('.chapter-btn'));
let userPaused = reducedMotion;

function fmtTime(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
function syncFilmUI() {
  if (!vid) return;
  const playing = !vid.paused && !vid.ended;
  if (playBtn) {
    playBtn.setAttribute('aria-pressed', String(playing));
    playBtn.setAttribute('aria-label', playing ? 'Pause film' : 'Play film');
  }
  if (playLabel) playLabel.textContent = playing ? 'Pause' : 'Play';
  if (muteBtn) {
    muteBtn.setAttribute('aria-pressed', String(vid.muted));
    muteBtn.setAttribute('aria-label', vid.muted ? 'Unmute film' : 'Mute film');
  }
  if (muteLabel) muteLabel.textContent = vid.muted ? 'Sound' : 'Mute';
}
function syncFilmTime() {
  if (!vid || !vid.duration || !Number.isFinite(vid.duration)) return;
  const p = Math.min(1, Math.max(0, vid.currentTime / vid.duration));
  if (railFill) railFill.style.transform = `scaleX(${p.toFixed(4)})`;
  if (timeEl) timeEl.textContent = `${fmtTime(vid.currentTime)} / ${fmtTime(vid.duration)}`;
  let activeIdx = 0;
  for (let i = 0; i < chapterBtns.length; i++) {
    if (vid.currentTime >= parseFloat(chapterBtns[i].dataset.t || '0') - 0.3) activeIdx = i;
  }
  chapterBtns.forEach((b, i) => b.classList.toggle('active', i === activeIdx));
}
function togglePlay() {
  if (!vid) return;
  if (vid.paused) { userPaused = false; vid.play().catch(() => {}); }
  else { userPaused = true; vid.pause(); }
  syncFilmUI();
}
playBtn?.addEventListener('click', e => { togglePlay(); if (e.detail > 0) e.currentTarget.blur(); });
vid?.addEventListener('click', togglePlay);
muteBtn?.addEventListener('click', e => {
  if (!vid) return;
  vid.muted = !vid.muted;
  if (!vid.muted && vid.paused) { userPaused = false; vid.play().catch(() => {}); }
  syncFilmUI();
  if (e.detail > 0) e.currentTarget.blur();
});
vid?.addEventListener('play', syncFilmUI);
vid?.addEventListener('pause', syncFilmUI);
vid?.addEventListener('volumechange', syncFilmUI);
vid?.addEventListener('loadedmetadata', syncFilmTime);
vid?.addEventListener('timeupdate', syncFilmTime);

rail?.addEventListener('click', e => {
  if (!vid || !vid.duration || !Number.isFinite(vid.duration)) return;
  const r = rail.getBoundingClientRect();
  vid.currentTime = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * vid.duration;
  syncFilmTime();
});
chapterBtns.forEach(btn => {
  btn.addEventListener('click', e => {
    if (!vid) return;
    vid.currentTime = parseFloat(btn.dataset.t || '0');
    userPaused = false;
    vid.play().catch(() => {});
    syncFilmTime();
    syncFilmUI();
    if (e.detail > 0) btn.blur();
  });
});
if (vid && reducedMotion) { vid.removeAttribute('autoplay'); vid.pause(); }
syncFilmUI();

// Defer video metadata/stream load until after Hero LCP settles or user nears #film
function armVideoPreload() {
  if (!vid || vid.dataset.armed === '1') return;
  vid.dataset.armed = '1';
  vid.preload = 'metadata';
  if (!userPaused && vid.paused) vid.play().catch(() => {});
}
window.addEventListener('load', () => {
  if ('requestIdleCallback' in window) requestIdleCallback(armVideoPreload, { timeout: 1500 });
  else setTimeout(armVideoPreload, 800);
}, { once: true });

if (vid && 'IntersectionObserver' in window) {
  const filmIO = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        armVideoPreload();
        if (!userPaused) vid.play().catch(() => {});
      } else if (!vid.paused) vid.pause();
    });
  }, { rootMargin: '320px 0px', threshold: 0.1 });
  filmIO.observe(vid);
}

/* ---------- Cached-Geometry Scroll Engine (ZERO reflows inside scroll!) ---------- */
const heroDevice = document.getElementById('hero-device');
const manifesto = document.getElementById('overview');
const mLines = Array.from(document.querySelectorAll('.m-line'));
let docScrollMax = 1, vh = window.innerHeight, mTop = 0, mHeight = 1, ticking = false;

function cacheLayout() {
  vh = window.innerHeight;
  docScrollMax = Math.max(1, document.documentElement.scrollHeight - vh);
  if (manifesto) {
    mTop = manifesto.offsetTop;
    mHeight = Math.max(1, manifesto.offsetHeight);
  }
}
function paintScroll() {
  const y = window.scrollY;
  if (!supportsScrollTimeline) {
    if (topProgress) {
      topProgress.style.transform = `scaleX(${Math.min(1, Math.max(0, y / docScrollMax)).toFixed(4)})`;
    }
    if (!reducedMotion && heroDevice && y < vh * 1.2) {
      const p = Math.min(1, Math.max(0, y / vh));
      heroDevice.style.setProperty('--hy', (p * -24).toFixed(1) + 'px');
      heroDevice.style.setProperty('--hs', (1 + p * 0.025).toFixed(4));
    }
  }
  if (manifesto && mLines.length) {
    if (reducedMotion) {
      mLines.forEach(l => l.classList.add('lit'));
    } else {
      const start = mTop - vh * 0.72;
      const span = Math.max(vh * 0.45, mHeight * 0.85);
      const mp = Math.min(1, Math.max(0, (y - start) / span));
      const lit = Math.max(1, Math.ceil(mp * mLines.length));
      mLines.forEach((l, i) => l.classList.toggle('lit', i < lit));
    }
  }
  ticking = false;
}

window.addEventListener('resize', () => {
  cacheLayout();
  positionTabIndicator();
  cacheCarousel();
}, { passive: true });
if ('ResizeObserver' in window) {
  const ro = new ResizeObserver(() => {
    cacheLayout();
    positionTabIndicator();
    cacheCarousel();
  });
  [manifesto, document.getElementById('highlights-track'), document.getElementById('showcase-tabs')].forEach(el => {
    if (el) ro.observe(el);
  });
}
window.addEventListener('load', () => {
  cacheLayout();
  positionTabIndicator();
  cacheCarousel();
  revealVisibleNow();
  paintScroll();
}, { once: true });
window.addEventListener('scroll', () => {
  if (!ticking) { ticking = true; requestAnimationFrame(paintScroll); }
}, { passive: true });
cacheLayout();
paintScroll();

/* ---------- Reveal Observer ---------- */
const revealEls = Array.from(document.querySelectorAll('.reveal'));
function revealVisibleNow() {
  revealEls.forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 1.05 && r.bottom > -40) el.classList.add('in');
  });
}
if ('IntersectionObserver' in window && !reducedMotion) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -2% 0px', threshold: 0.01 });
  revealEls.forEach(el => io.observe(el));
} else {
  revealEls.forEach(el => el.classList.add('in'));
}
revealVisibleNow();

/* ---------- Highlights 7-Card Snap Carousel ---------- */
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
prevBtn?.addEventListener('click', e => { scrollToSlide(getActiveSlide() - 1); if (e.detail > 0) e.currentTarget.blur(); });
nextBtn?.addEventListener('click', e => { scrollToSlide(getActiveSlide() + 1); if (e.detail > 0) e.currentTarget.blur(); });
dots.forEach((d, i) => d.addEventListener('click', e => { scrollToSlide(i); if (e.detail > 0) e.currentTarget.blur(); }));
carousel?.addEventListener('scroll', () => {
  if (!cTicking) { cTicking = true; requestAnimationFrame(updateCarouselUI); }
}, { passive: true });
carousel?.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { e.preventDefault(); scrollToSlide(getActiveSlide() + 1); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); scrollToSlide(getActiveSlide() - 1); }
});
cacheCarousel();

/* ---------- Interactive 6-Tab Showcase (2D GPU Sliding Pill + Real Dark/Light Toggle) ---------- */
const tabBar = document.getElementById('showcase-tabs');
const tabIndicator = document.getElementById('tab-indicator');
const tabBtns = Array.from(document.querySelectorAll('.seg-tab'));
const scImg = document.getElementById('sc-img');
const scTitle = document.getElementById('sc-title');
const scBody = document.getElementById('sc-body');
const scChips = document.getElementById('sc-chips');
const scEq = document.getElementById('sc-eq');
const ptBtns = Array.from(document.querySelectorAll('.pt-btn'));
let phoneTheme = 'dark';

const SHOWCASE = {
  home: {
    src: './assets/images/home-dark.webp',
    srcLight: './assets/images/home-light.webp',
    alt: 'Vibe Home screen with Quick Picks, Recently Played, and Live Trending charts',
    title: 'Clean discovery, zero clutter.',
    body: 'Quick Picks with always-visible favorites, Recently Played history, Live Trending charts, and Vibe AI Mix anchored on pure OLED black.',
    chips: ['Quick Picks', 'Live Trending', 'Instant Hearts'],
    showEq: false
  },
  nowplaying: {
    src: './assets/images/nowplaying.webp',
    alt: 'Vibe Now Playing screen with Phone Speaker selector and HQ 320k audio badge',
    title: 'Made for the chorus.',
    body: 'Ambient artwork glow, fluid waveform seeking, output switcher, and HQ 320k audio info anchored cleanly against OLED black.',
    chips: ['320 kbps', 'Output Switcher', 'Gapless Handoff'],
    showEq: false
  },
  lyrics: {
    src: './assets/images/lyrics.webp',
    alt: 'Vibe bilingual synced lyrics screen with Aa Quote button',
    title: 'Every word, right on beat.',
    body: 'Time-aligned lyrics with Aa scaling, on-device Romanization, and 1-tap shareable ambient Lyric Quote cards.',
    chips: ['Aa Scaling', 'Romanization', 'Quote Cards'],
    showEq: false
  },
  ai: {
    src: './assets/images/vibe-ai.webp',
    alt: 'Vibe AI Afternoon Autopilot and AI playlists screen',
    title: 'Intelligence that stays quiet.',
    body: 'Natural English & Hinglish commands, circadian Autopilot, Mood Blend, Hum-to-Find, and 1-tap Song Radio—ready when you ask.',
    chips: ['English & Hinglish', 'Mood Blend', 'Hum-to-Find'],
    showEq: false
  },
  controls: {
    src: './assets/images/controls.webp',
    alt: 'Vibe Studio Controls sheet with A-B loop, Balance, Mono Audio, Speed, Pitch, and Bass Boost',
    title: 'Studio acoustics, built in.',
    body: 'AutoMix fades, 5-band Equalizer, Bass Boost, 3D Surround, Mono Audio, A–B loop, Speed, Pitch, and saved per-device EQ profiles.',
    chips: ['5-Band EQ', 'A–B Loop', 'Mono Audio', 'Per-Device EQ'],
    showEq: true
  },
  library: {
    src: './assets/images/library-dark.webp',
    srcLight: './assets/images/library-light.webp',
    alt: 'Vibe Library screen with Vibe Replay, History, Pins, Folders, and 2x2 Mosaic',
    title: 'Your library. Your rules.',
    body: 'Unlimited playlist imports with zero 100-song caps, 7 sort modes, folders, up to 6 pins, Vibe Replay, History, and instant Porcelain Light mode.',
    chips: ['No 100-Cap', 'Folders & Pins', '7 Sort Modes', 'Vibe Replay'],
    showEq: false
  }
};

function positionTabIndicator() {
  if (!tabBar || !tabIndicator) return;
  const active = tabBtns.find(b => b.classList.contains('active'));
  if (!active) return;
  tabIndicator.style.setProperty('--tx', active.offsetLeft + 'px');
  tabIndicator.style.setProperty('--ty', active.offsetTop + 'px');
  tabIndicator.style.setProperty('--tw', active.offsetWidth + 'px');
  tabIndicator.style.setProperty('--th', active.offsetHeight + 'px');
}

function swapShowcaseImage(src, alt) {
  if (!scImg) return;
  scImg.classList.add('swapping');
  setTimeout(() => {
    scImg.src = src;
    scImg.alt = alt;
    scImg.classList.remove('swapping');
  }, reducedMotion ? 0 : 100);
}

function selectTab(btn) {
  const key = btn.dataset.tab;
  const data = SHOWCASE[key];
  if (!data) return;
  tabBtns.forEach(b => {
    const on = b === btn;
    b.classList.toggle('active', on);
    b.setAttribute('aria-selected', String(on));
  });
  positionTabIndicator();

  const imgSrc = (phoneTheme === 'light' && data.srcLight) ? data.srcLight : data.src;
  swapShowcaseImage(imgSrc, data.alt);
  if (scTitle) scTitle.textContent = data.title;
  if (scBody) scBody.textContent = data.body;
  if (scChips) {
    scChips.innerHTML = '';
    scChips.classList.toggle('four-up', data.chips.length === 4);
    data.chips.forEach(c => {
      const li = document.createElement('li');
      li.textContent = c;
      scChips.appendChild(li);
    });
  }
  if (scEq) scEq.hidden = !data.showEq;
}

tabBtns.forEach(b => b.addEventListener('click', e => {
  selectTab(b);
  if (e.detail > 0) b.blur();
}));

ptBtns.forEach(btn => {
  btn.addEventListener('click', e => {
    phoneTheme = btn.dataset.pt === 'light' ? 'light' : 'dark';
    ptBtns.forEach(b => {
      const on = b === btn;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    const targetBtn = tabBtns.find(b => b.classList.contains('active') && SHOWCASE[b.dataset.tab]?.srcLight) || tabBtns.find(b => b.dataset.tab === 'library');
    if (targetBtn) selectTab(targetBtn);
    if (e.detail > 0) btn.blur();
  });
});

requestAnimationFrame(positionTabIndicator);

/* ---------- Interactive 5-Band EQ Presets ---------- */
const EQ_PRESETS = {
  flat: [0.52, 0.50, 0.48, 0.50, 0.52],
  bass: [0.88, 0.72, 0.48, 0.58, 0.64],
  spatial: [0.68, 0.56, 0.64, 0.78, 0.86]
};
const eqFills = Array.from(document.querySelectorAll('.eq-fill'));
document.querySelectorAll('[data-eq]').forEach(btn => {
  btn.addEventListener('click', e => {
    document.querySelectorAll('[data-eq]').forEach(b => b.classList.toggle('active', b === btn));
    const vals = EQ_PRESETS[btn.dataset.eq] || EQ_PRESETS.spatial;
    eqFills.forEach((el, i) => el.style.setProperty('--lvl', String(vals[i])));
    if (e.detail > 0) btn.blur();
  });
});

/* ---------- Accordions ---------- */
document.querySelectorAll('.acc-trigger').forEach(btn => {
  btn.addEventListener('click', e => {
    const exp = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!exp));
    document.getElementById(btn.getAttribute('aria-controls'))?.classList.toggle('open', !exp);
    setTimeout(cacheLayout, 360);
    if (e.detail > 0) btn.blur();
  });
});

/* ---------- Expandable Smaller Architecture Builds ---------- */
const archToggle = document.getElementById('arch-toggle');
const archPanel = document.getElementById('arch-panel');
archToggle?.addEventListener('click', e => {
  const exp = archToggle.getAttribute('aria-expanded') === 'true';
  archToggle.setAttribute('aria-expanded', String(!exp));
  archPanel?.classList.toggle('open', !exp);
  setTimeout(cacheLayout, 360);
  if (e.detail > 0) archToggle.blur();
});

function bindArchShaButtons() {
  document.querySelectorAll('.arch-sha').forEach(btn => {
    if (btn.dataset.bound === '1') return;
    btn.dataset.bound = '1';
    btn.addEventListener('click', e => {
      const sha = btn.dataset.sha || '';
      const orig = btn.dataset.origLabel || btn.textContent;
      btn.dataset.origLabel = orig;
      const copyPromise = navigator.clipboard?.writeText(sha);
      const doneUi = () => {
        btn.textContent = 'Copied ✓';
        btn.classList.add('done');
        setTimeout(() => { btn.textContent = orig; btn.classList.remove('done'); }, 1800);
      };
      if (copyPromise) copyPromise.then(doneUi).catch(doneUi);
      else doneUi();
      if (e.detail > 0) btn.blur();
    });
  });
}
bindArchShaButtons();

/* ---------- Live Static version.json + GitHub Releases Resolver ---------- */
function applyRelease(rel) {
  const univMbNum = typeof rel.sizeMb === 'number' && rel.sizeMb > 0 ? rel.sizeMb : (rel.sizeBytes / 1048576);
  const mb = univMbNum.toFixed(2) + ' MB';
  const arm64Mb = rel.apks?.['arm64-v8a']?.sizeMb;
  const verLabel = (rel.tag_name === 'v1.0-osa27' || rel.tag_name === 'v1.0-o.s.a.27')
    ? 'v1.0 · O.S.A.27'
    : (rel.displayLabel || rel.tag_name);
  const dateStr = rel.published_at
    ? new Date(rel.published_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
    : 'Dec 2026';

  const set = (id, v) => { const el = document.getElementById(id); if (el && v) el.textContent = v; };
  set('hero-meta', `${verLabel} • ${mb} • Free forever • Android 8–17`);
  set('spec-size', arm64Mb ? `${arm64Mb.toFixed(2)} MB` : mb);
  set('spec-size-lbl', arm64Mb ? `arm64-v8a split APK (${mb} universal)` : `Universal APK (${rel.sizeBytes.toLocaleString('en-US')} bytes)`);
  set('dl-version', verLabel);
  set('dl-meta', `Released ${dateStr} • ${mb} Universal APK • Android 8.0+ • Free & ad-free`);
  set('sha-short', rel.sha256 ? `${rel.sha256.slice(0, 12)}…${rel.sha256.slice(-8)}` : 'SHA-256 verified');

  const cardDlSpan = document.querySelector('#card-dl span');
  if (cardDlSpan) cardDlSpan.textContent = `Download Vibe (${mb})`;

  ['nav-dl', 'hero-dl', 'card-dl'].forEach(id => {
    const a = document.getElementById(id);
    if (a && rel.apkUrl) a.href = rel.apkUrl;
  });

  const shaBtn = document.getElementById('sha-copy');
  if (shaBtn && rel.sha256) shaBtn.dataset.sha = rel.sha256;

  // Populate architecture build rows dynamically from version.json apks
  if (rel.apks) {
    const descMap = {
      'arm64-v8a': 'Recommended for Android 15 & Modern 64-bit Phones',
      'armeabi-v7a': 'Older 32-bit Phones',
      universal: 'All ARM Phones'
    };
    document.querySelectorAll('.arch-row').forEach(row => {
      const abi = row.dataset.abi;
      const entry = rel.apks[abi];
      if (!entry) return;
      const szEl = row.querySelector('.arch-size');
      if (szEl && typeof entry.sizeMb === 'number') {
        szEl.textContent = `${entry.sizeMb.toFixed(2)} MB • ${descMap[abi] || ''}`;
      }
      const dlEl = row.querySelector('.arch-dl');
      if (dlEl && entry.url) dlEl.href = entry.url;
      const shaEl = row.querySelector('.arch-sha');
      if (shaEl && entry.sha256) {
        shaEl.dataset.sha = entry.sha256;
        const lbl = `${entry.sha256.slice(0, 8)}…${entry.sha256.slice(-4)} · Copy`;
        shaEl.dataset.origLabel = lbl;
        shaEl.textContent = lbl;
      }
    });
  }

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
  const cached = sessionStorage.getItem('vibe-rel-v10');
  if (cached) applyRelease(JSON.parse(cached));
  else {
    fetch('./version.json', { cache: 'no-cache' })
      .then(r => (r.ok ? r.json() : null))
      .then(v => {
        if (!v || !v.apkUrl) return null;
        return {
          tag_name: v.buildLabel ? `v${v.versionName}-${v.buildLabel.toLowerCase()}` : `v${v.versionName}`,
          displayLabel: v.buildLabel ? `v${v.versionName} · ${v.buildLabel}` : `v${v.versionName}`,
          published_at: v.updatedAt || FALLBACK_RELEASE.published_at,
          apkUrl: v.apkUrl,
          sizeBytes: v.sizeBytes || Math.round((v.sizeMb || 0) * 1048576) || FALLBACK_RELEASE.sizeBytes,
          sizeMb: v.sizeMb || FALLBACK_RELEASE.sizeMb,
          sha256: v.sha256 || FALLBACK_RELEASE.sha256,
          apks: v.apks || FALLBACK_RELEASE.apks,
          notes: Array.isArray(v.changelog) && v.changelog.length ? v.changelog : FALLBACK_RELEASE.notes
        };
      })
      .then(parsed => {
        if (parsed) {
          applyRelease(parsed);
          try { sessionStorage.setItem('vibe-rel-v10', JSON.stringify(parsed)); } catch {}
          return;
        }
        return fetch(REPO_API, { headers: { Accept: 'application/vnd.github+json' } })
          .then(r => (r.ok ? r.json() : null))
          .then(data => {
            if (!data) return;
            const gh = parseRelease(data);
            applyRelease(gh);
            try { sessionStorage.setItem('vibe-rel-v10', JSON.stringify(gh)); } catch {}
          });
      })
      .catch(() => {});
  }
} catch {}

/* ---------- Copy SHA-256 & Copy Email (Zero Layout Shift) ---------- */
const shaCopy = document.getElementById('sha-copy');
const shaState = document.getElementById('sha-state');
shaCopy?.addEventListener('click', e => {
  const val = shaCopy.dataset.sha || FALLBACK_RELEASE.sha256;
  navigator.clipboard?.writeText(val).then(() => {
    if (shaState) { shaState.textContent = 'Copied ✓'; shaState.classList.add('done'); }
    setTimeout(() => { if (shaState) { shaState.textContent = 'Copy SHA-256'; shaState.classList.remove('done'); } }, 1800);
  }).catch(() => {});
  if (e.detail > 0) shaCopy.blur();
});

const copyEmailBtn = document.getElementById('copy-email-btn');
const copyEmailLabel = document.getElementById('copy-email-label');
copyEmailBtn?.addEventListener('click', e => {
  navigator.clipboard?.writeText('anandsudeep9430@gmail.com').then(() => {
    copyEmailBtn.classList.add('copied');
    if (copyEmailLabel) copyEmailLabel.textContent = 'Copied ✓';
    setTimeout(() => {
      copyEmailBtn.classList.remove('copied');
      if (copyEmailLabel) copyEmailLabel.textContent = 'Copy Email';
    }, 1800);
  }).catch(() => {});
  if (e.detail > 0) copyEmailBtn.blur();
});

document.getElementById('card-dl')?.addEventListener('click', e => {
  const lbl = e.currentTarget.querySelector('span');
  if (!lbl) return;
  const orig = lbl.textContent;
  lbl.textContent = 'Starting download…';
  setTimeout(() => { lbl.textContent = orig; }, 2200);
});
