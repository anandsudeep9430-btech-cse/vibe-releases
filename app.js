// Vibe v1.5 (2027) — 120Hz Motion, 3D Specular Cards, Zero-Stall Video, Deep-Link Router & OTA Hydration

const root = document.documentElement;
const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
const finePointer = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches ?? false;
const $ = (id) => document.getElementById(id);

// --- 0. Shared Sleek Floating Glass Toast ---
let toastTimer = null;
function showToast(msg) {
  const el = $('glass-toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  el.setAttribute('aria-hidden', 'false');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove('show');
    el.setAttribute('aria-hidden', 'true');
  }, 2100);
}

// --- 1. Smooth Animated Theme Toggle ---
const themeMeta = $('theme-color-meta');
function setTheme(t) {
  root.classList.add('theme-anim');
  root.dataset.theme = t;
  themeMeta?.setAttribute('content', t === 'light' ? '#F4F6FC' : '#05060C');
  try { localStorage.setItem('vibe-theme', t); } catch {}
  setTimeout(() => root.classList.remove('theme-anim'), 420);
}
$('theme-toggle')?.addEventListener('click', () => {
  setTheme(root.dataset.theme === 'light' ? 'dark' : 'light');
});

// --- 2. Mobile Nav Sheet ---
const menuBtn = $('menu-btn');
const sheet = $('mobile-sheet');
function closeSheet() {
  sheet?.setAttribute('hidden', '');
  menuBtn?.setAttribute('aria-expanded', 'false');
}
menuBtn?.addEventListener('click', () => {
  sheet?.removeAttribute('hidden');
  menuBtn.setAttribute('aria-expanded', 'true');
});
$('sheet-close')?.addEventListener('click', closeSheet);
sheet?.addEventListener('click', (e) => { if (e.target === sheet) closeSheet(); });
sheet?.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeSheet));

// --- 3. Scroll Progress & GPU Hero Parallax (--sy) ---
const progBar = $('scroll-progress');
let scrollTick = false;
window.addEventListener('scroll', () => {
  if (scrollTick) return;
  scrollTick = true;
  requestAnimationFrame(() => {
    scrollTick = false;
    const y = window.scrollY;
    if (progBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progBar.style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0, y / max)).toFixed(4) : 0})`;
    }
    if (!reducedMotion && y < 1100) {
      root.style.setProperty('--sy', `${y.toFixed(1)}px`);
    }
  });
}, { passive: true });

// --- 4. Scroll-Triggered Reveals + Hard Fallback Timer ---
const reveals = document.querySelectorAll('.reveal');
if (reducedMotion || !('IntersectionObserver' in window)) {
  reveals.forEach((el) => el.classList.add('is-visible'));
} else {
  const revObs = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) {
        e.target.classList.add('is-visible');
        revObs.unobserve(e.target);
      }
    }
  }, { rootMargin: '0px 0px 90px 0px', threshold: 0.04 });
  reveals.forEach((el) => revObs.observe(el));

  // Safety guarantee: nothing stays invisible if an observer ever misses
  setTimeout(() => {
    reveals.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 1.15) el.classList.add('is-visible');
    });
  }, 1400);
}

// --- 5. Animated Hero Metric Counters ---
if (!reducedMotion) {
  document.querySelectorAll('.metric-pill strong[data-count]').forEach((el) => {
    const target = Number(el.getAttribute('data-count') || 0);
    const suffix = el.getAttribute('data-suffix') || '';
    if (target <= 0) return;
    const start = performance.now();
    const dur = 760;
    function step(now) {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = `${Math.round(target * eased)}${suffix}`;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });
}

// --- 6. Smooth CSS Grid Accordions (What's New, Arch Builds, FAQ) ---
document.querySelectorAll('.acc-card > .acc-trigger').forEach((btn) => {
  btn.addEventListener('click', () => {
    const card = btn.closest('.acc-card');
    if (!card) return;
    const willOpen = !card.classList.contains('is-open');
    card.classList.toggle('is-open', willOpen);
    btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
  });
});

// --- 7. Floating Mobile Download Pill ---
const floatWrap = $('float-cta-wrap');
const floatCta = $('mobile-float-cta');
const heroCtas = $('hero-ctas');
if (floatWrap && floatCta && heroCtas && 'IntersectionObserver' in window) {
  new IntersectionObserver((entries) => {
    const show = !entries[0].isIntersecting && window.scrollY > 120;
    floatWrap.classList.toggle('is-visible', show);
    floatWrap.setAttribute('aria-hidden', show ? 'false' : 'true');
    floatCta.tabIndex = show ? 0 : -1;
  }, { threshold: 0 }).observe(heroCtas);
}

// --- 8. Desktop-Only 3D Perspective Tilt + rAF Pointer Spotlight ---
if (finePointer && !reducedMotion) {
  document.querySelectorAll('.spot-card').forEach((card) => {
    let rafId = 0, mx = 0, my = 0;
    const isTilt = card.classList.contains('tilt');
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      mx = e.clientX - r.left;
      my = e.clientY - r.top;
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        card.style.setProperty('--mx', `${mx.toFixed(1)}px`);
        card.style.setProperty('--my', `${my.toFixed(1)}px`);
        if (isTilt) {
          const px = mx / r.width - 0.5;
          const py = my / r.height - 0.5;
          card.style.transform = `perspective(1100px) rotateX(${(-py * 5.2).toFixed(2)}deg) rotateY(${(px * 6.2).toFixed(2)}deg) translate3d(0, -3px, 0)`;
        }
      });
    }, { passive: true });
    card.addEventListener('pointerleave', () => {
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      if (isTilt) card.style.transform = '';
    });
  });

  // Hero phones subtle 3D tilt on desktop hover
  document.querySelectorAll('[data-tilt="phone"]').forEach((wrap) => {
    let rafId = 0, px = 0, py = 0;
    wrap.addEventListener('pointermove', (e) => {
      const r = wrap.getBoundingClientRect();
      px = (e.clientX - r.left) / r.width - 0.5;
      py = (e.clientY - r.top) / r.height - 0.5;
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        wrap.style.transform = `perspective(1100px) rotateX(${(-py * 7).toFixed(2)}deg) rotateY(${(px * 8).toFixed(2)}deg) scale(1.02)`;
      });
    }, { passive: true });
    wrap.addEventListener('pointerleave', () => {
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      wrap.style.transform = '';
    });
  });
}

// --- 9. Zero-Stall Hardware-Decoded HTML5 Video Engine ---
(function initVideoPlayer() {
  const video = $('intro-video');
  const shell = $('video-shell');
  const centerBtn = $('vid-center-btn');
  const icPlayLg = centerBtn?.querySelector('.ic-play-lg');
  const icReplayLg = centerBtn?.querySelector('.ic-replay-lg');
  const playBtn = $('vid-play-btn');
  const icP = playBtn?.querySelector('.ic-p');
  const icPa = playBtn?.querySelector('.ic-pa');
  const muteBtn = $('vid-mute-btn');
  const icVol = muteBtn?.querySelector('.ic-vol');
  const icMute = muteBtn?.querySelector('.ic-mute');
  const fsBtn = $('vid-fs-btn');
  const timeEl = $('vid-time');
  const scrubber = $('vid-scrubber');
  const fillBar = $('vid-fill');
  const bufBar = $('vid-buf');
  const buffEl = $('vid-buffering');
  const errEl = $('vid-error');
  const retryBtn = $('vid-retry-btn');
  const badgeEl = $('vid-source-badge');
  if (!video) return;

  const isMobileOrConstrained =
    window.innerWidth <= 1024 ||
    navigator.connection?.saveData === true ||
    /Mobi|Android|iPad|iPhone|iPod/i.test(navigator.userAgent);

  const primarySrc = isMobileOrConstrained
    ? './assets/video/vibe-intro-mobile.mp4'
    : './assets/video/vibe-intro-hd.mp4';
  const fallbackSrc = './assets/video/vibe-intro-mobile.mp4';

  video.src = primarySrc;
  video.load();
  if (badgeEl) {
    badgeEl.textContent = isMobileOrConstrained ? '720p Main@L3.1' : '1080p High@L4.0';
  }

  let mutedPref = false;
  try { mutedPref = localStorage.getItem('vibe-vid-muted') === '1'; } catch {}
  video.muted = mutedPref;

  function fmt(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const s = Math.floor(sec);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }
  function syncIcons() {
    const playing = !video.paused && !video.ended;
    icP?.toggleAttribute('hidden', playing);
    icPa?.toggleAttribute('hidden', !playing);
    playBtn?.setAttribute('aria-label', playing ? 'Pause video' : 'Play video');
    icVol?.toggleAttribute('hidden', video.muted);
    icMute?.toggleAttribute('hidden', !video.muted);
    icPlayLg?.toggleAttribute('hidden', video.ended);
    icReplayLg?.toggleAttribute('hidden', !video.ended);
    centerBtn?.classList.toggle('is-hidden', playing);
    centerBtn?.setAttribute('aria-label', video.ended ? 'Replay video' : 'Play Vibe official intro video');
  }
  function syncProgress() {
    const dur = video.duration || 90;
    const cur = video.currentTime || 0;
    const frac = Math.min(1, Math.max(0, cur / dur));
    if (fillBar) fillBar.style.transform = `scaleX(${frac.toFixed(4)})`;
    if (scrubber) scrubber.setAttribute('aria-valuenow', String(Math.round(frac * 100)));
    if (timeEl) timeEl.textContent = `${fmt(cur)} / ${fmt(dur)}`;
    if (bufBar && video.buffered.length > 0) {
      const end = video.buffered.end(video.buffered.length - 1);
      bufBar.style.transform = `scaleX(${Math.min(1, Math.max(0, end / dur)).toFixed(4)})`;
    }
  }

  let stallTimer = null;
  let recoveryAttempts = 0;
  function clearStallWatchdog() {
    if (stallTimer) { clearTimeout(stallTimer); stallTimer = null; }
    buffEl?.setAttribute('hidden', '');
  }
  function armStallWatchdog() {
    if (video.paused || video.ended) return;
    buffEl?.removeAttribute('hidden');
    if (stallTimer) return;
    stallTimer = setTimeout(() => {
      stallTimer = null;
      if (video.paused || video.ended) { buffEl?.setAttribute('hidden', ''); return; }
      const savedTime = video.currentTime;
      if (recoveryAttempts === 0) {
        recoveryAttempts++;
        try { video.currentTime = Math.max(0, savedTime + 0.05); } catch {}
        video.play().catch(() => {});
        armStallWatchdog();
      } else if (recoveryAttempts === 1) {
        recoveryAttempts++;
        video.src = fallbackSrc;
        video.load();
        video.addEventListener('loadedmetadata', () => {
          try { video.currentTime = savedTime; } catch {}
          video.play().catch(() => {});
        }, { once: true });
      } else {
        buffEl?.setAttribute('hidden', '');
        errEl?.removeAttribute('hidden');
      }
    }, 4500);
  }

  async function togglePlay() {
    errEl?.setAttribute('hidden', '');
    if (video.ended) {
      video.currentTime = 0;
      recoveryAttempts = 0;
    }
    if (video.paused) {
      try {
        await video.play();
      } catch {
        video.muted = true;
        try { await video.play(); } catch { errEl?.removeAttribute('hidden'); }
      }
    } else {
      video.pause();
    }
    syncIcons();
  }

  centerBtn?.addEventListener('click', togglePlay);
  playBtn?.addEventListener('click', togglePlay);
  video.addEventListener('click', togglePlay);

  muteBtn?.addEventListener('click', () => {
    video.muted = !video.muted;
    try { localStorage.setItem('vibe-vid-muted', video.muted ? '1' : '0'); } catch {}
    syncIcons();
  });

  fsBtn?.addEventListener('click', () => {
    if (document.fullscreenElement) {
      document.exitFullscreen?.();
    } else if (typeof video.webkitEnterFullscreen === 'function') {
      video.webkitEnterFullscreen();
    } else if (shell?.requestFullscreen) {
      shell.requestFullscreen().catch(() => video.requestFullscreen?.());
    } else {
      video.requestFullscreen?.();
    }
  });

  retryBtn?.addEventListener('click', () => {
    const t = video.currentTime || 0;
    recoveryAttempts = 0;
    errEl?.setAttribute('hidden', '');
    video.src = fallbackSrc;
    video.load();
    video.addEventListener('loadedmetadata', () => {
      try { video.currentTime = t; } catch {}
      video.play().catch(() => {});
    }, { once: true });
  });

  let seeking = false;
  function seekAt(clientX) {
    if (!scrubber || !video.duration) return;
    const r = scrubber.getBoundingClientRect();
    const frac = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    video.currentTime = frac * video.duration;
    syncProgress();
  }
  scrubber?.addEventListener('pointerdown', (e) => {
    seeking = true;
    scrubber.setPointerCapture?.(e.pointerId);
    seekAt(e.clientX);
  });
  scrubber?.addEventListener('pointermove', (e) => { if (seeking) seekAt(e.clientX); });
  scrubber?.addEventListener('pointerup', () => { seeking = false; });
  scrubber?.addEventListener('keydown', (e) => {
    if (!video.duration) return;
    if (e.key === 'ArrowRight') { video.currentTime = Math.min(video.duration, video.currentTime + 5); syncProgress(); }
    if (e.key === 'ArrowLeft') { video.currentTime = Math.max(0, video.currentTime - 5); syncProgress(); }
  });

  video.addEventListener('loadedmetadata', syncProgress);
  video.addEventListener('timeupdate', () => { clearStallWatchdog(); syncProgress(); });
  video.addEventListener('progress', syncProgress);
  video.addEventListener('playing', () => { clearStallWatchdog(); recoveryAttempts = 0; syncIcons(); });
  video.addEventListener('pause', () => { clearStallWatchdog(); syncIcons(); });
  video.addEventListener('ended', () => { clearStallWatchdog(); syncIcons(); syncProgress(); });
  video.addEventListener('waiting', armStallWatchdog);
  video.addEventListener('stalled', armStallWatchdog);
  video.addEventListener('error', () => {
    clearStallWatchdog();
    if (video.currentSrc.includes('hd.mp4') && recoveryAttempts < 1) {
      recoveryAttempts++;
      video.src = fallbackSrc;
      video.load();
      return;
    }
    errEl?.removeAttribute('hidden');
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting && !video.paused) video.pause();
    }, { threshold: 0.12 }).observe(video);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !video.paused) video.pause();
  });
  syncIcons();
})();

// --- 10. Scroll-Snap Gallery + Morphing Dots + Lightbox ---
const shots = [
  { src: './assets/images/v15-home-dark.webp', cap: 'Home · OLED Dark (v1.5)' },
  { src: './assets/images/v15-home-light.webp', cap: 'Home · Pearl Light (v1.5)' },
  { src: './assets/images/v15-nowplaying.webp', cap: 'Now Playing · 36-Bar Spectrum (v1.5)' },
  { src: './assets/images/v15-lyrics.webp', cap: 'Liquid Glass Lyrics (v1.5)' },
  { src: './assets/images/v15-dsp-eq.webp', cap: 'Spatial Atmos 3D & 5-Band EQ (v1.5)' },
  { src: './assets/images/v15-vibe-ai.webp', cap: 'Vibe AI · Personal DJ (v1.5)' },
  { src: './assets/images/v15-charts.webp', cap: 'Live Charts (v1.5)' },
  { src: './assets/images/v15-import.webp', cap: 'Universal Playlist Import (v1.5)' },
];
const galTrack = $('gal-track');
const galDots = $('gal-dots');
const galItems = galTrack ? Array.from(galTrack.querySelectorAll('.gal-item')) : [];
if (galTrack && galDots && galItems.length) {
  const dots = galItems.map((_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'gal-dot' + (i === 0 ? ' active' : '');
    b.setAttribute('aria-label', `Go to screenshot ${i + 1}`);
    b.addEventListener('click', () => {
      galTrack.scrollTo({ left: galItems[i].offsetLeft - galTrack.offsetLeft, behavior: 'smooth' });
    });
    galDots.appendChild(b);
    return b;
  });
  let gt = false;
  galTrack.addEventListener('scroll', () => {
    if (gt) return;
    gt = true;
    requestAnimationFrame(() => {
      gt = false;
      const left = galTrack.scrollLeft;
      let best = 0, dist = Infinity;
      galItems.forEach((el, i) => {
        const d = Math.abs((el.offsetLeft - galTrack.offsetLeft) - left);
        if (d < dist) { dist = d; best = i; }
      });
      dots.forEach((d, i) => d.classList.toggle('active', i === best));
    });
  }, { passive: true });
  $('gal-prev')?.addEventListener('click', () => galTrack.scrollBy({ left: -260, behavior: 'smooth' }));
  $('gal-next')?.addEventListener('click', () => galTrack.scrollBy({ left: 260, behavior: 'smooth' }));
}

const lb = $('lightbox');
const lbImg = $('lb-img');
const lbCap = $('lb-cap');
let lbIdx = 0;
function showLb(i) {
  if (!lb || !lbImg || !lbCap) return;
  lbIdx = (i + shots.length) % shots.length;
  lbImg.src = shots[lbIdx].src;
  lbImg.alt = shots[lbIdx].cap;
  lbCap.textContent = `${shots[lbIdx].cap} (${lbIdx + 1}/${shots.length})`;
  lb.removeAttribute('hidden');
}
function closeLb() { lb?.setAttribute('hidden', ''); }
document.querySelectorAll('[data-lb]').forEach((el) => {
  el.addEventListener('click', () => showLb(parseInt(el.getAttribute('data-lb') || '0', 10) || 0));
});
$('lb-close')?.addEventListener('click', closeLb);
$('lb-prev')?.addEventListener('click', () => showLb(lbIdx - 1));
$('lb-next')?.addEventListener('click', () => showLb(lbIdx + 1));
lb?.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { closeSheet(); closeLb(); }
  if (lb && !lb.hasAttribute('hidden')) {
    if (e.key === 'ArrowLeft') showLb(lbIdx - 1);
    if (e.key === 'ArrowRight') showLb(lbIdx + 1);
  }
});

// --- 11. Copy SHA-256 & Creator Email Toast ---
function copyText(value, successMsg, fallbackFn) {
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(value).then(() => showToast(successMsg)).catch(() => {
      if (fallbackFn) fallbackFn();
      else showToast(successMsg);
    });
  } else if (fallbackFn) {
    fallbackFn();
  } else {
    showToast(successMsg);
  }
}

$('copy-uni-sha')?.addEventListener('click', () => {
  const hash = $('hub-sha')?.textContent?.trim() || '';
  if (!hash) return;
  copyText(hash, 'SHA-256 copied!');
});
$('hero-copy-sha')?.addEventListener('click', () => {
  const hash = $('hub-sha')?.textContent?.trim() || '';
  if (!hash) return;
  copyText(hash, 'SHA-256 copied!');
});

$('creator-email-btn')?.addEventListener('click', (e) => {
  const email = e.currentTarget.getAttribute('data-email') || 'anandsudeep9430@gmail.com';
  e.preventDefault();
  copyText(email, 'Email copied!', () => {
    window.location.href = `mailto:${email}`;
  });
});

// --- 12. Shared Song Deep-Link Card (?song= / ?title= & ?artist= & ?id=) ---
(function initSharedSong() {
  const card = $('shared-track-card');
  if (!card || typeof URLSearchParams !== 'function') return;
  const p = new URLSearchParams(window.location.search);
  const clean = (v, n) => String(v || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, n);
  const title = clean(p.get('song') || p.get('title'), 90);
  if (!title) return;
  const artist = clean(p.get('artist'), 80);
  const id = clean(p.get('id'), 64);
  const titleEl = $('shared-song-title');
  const artistEl = $('shared-song-artist');
  if (titleEl) titleEl.textContent = title;
  if (artistEl) artistEl.textContent = artist || 'Shared on Vibe Music';
  const q = [];
  if (id) q.push(`id=${encodeURIComponent(id)}`);
  q.push(`song=${encodeURIComponent(title)}`);
  if (artist) q.push(`artist=${encodeURIComponent(artist)}`);
  $('shared-open-app')?.setAttribute('href', `vibe://play?${q.join('&')}`);
  card.removeAttribute('hidden');
  document.title = `${title} — Shared on Vibe`;
  $('shared-dismiss-btn')?.addEventListener('click', () => card.setAttribute('hidden', ''));
})();

// --- 13. Live Hydration from ./version.json (Safe Two-Tone Bullets) ---
const fmtMb = (n) => (Number.isFinite(Number(n)) && Number(n) > 0 ? `${Number(n).toFixed(2)} MB` : '—');
const setText = (id, v) => { const el = $(id); if (el && v != null) el.textContent = String(v); };

fetch('./version.json', { cache: 'no-cache' })
  .then((r) => (r.ok ? r.json() : null))
  .then((d) => {
    if (!d?.latestVersionCode || !d?.apks) return;
    const vName = d.versionName || '1.5';
    const vCode = d.latestVersionCode;
    const relDate = d.releaseDateLabel || 'January 1, 2027';
    const shortDate = relDate.replace('January ', 'Jan ');
    const uni = d.apks.universal || { url: d.apkUrl, sha256: d.sha256, sizeMb: d.sizeMb };
    const arm64 = d.apks['arm64-v8a'];
    const v7a = d.apks['armeabi-v7a'];

    setText('nav-ver', `v${vName}`);
    setText('wn-ver', `v${vName}`);
    setText('metric-ver', `v${vName}`);
    setText('metric-date', shortDate);
    setText('hero-status', `v${vName} · ${relDate}`);
    setText('hero-dl-label', `Download Vibe v${vName}`);
    setText('hero-dl-size', fmtMb(uni.sizeMb));
    setText('dl-version', `v${vName}`);
    setText('dl-code', `Build ${vCode}`);
    setText('dl-date', shortDate);
    setText('dl-size', fmtMb(uni.sizeMb));
    setText('dl-sdk', `${d.minSdk === 26 ? '8.0' : d.minSdk} – ${d.targetSdk === 35 ? '17' : d.targetSdk}`);
    setText('hub-sha', uni.sha256 || '');
    setText('hub-dl-label', `Download Universal · ${fmtMb(uni.sizeMb)}`);
    setText('float-cta-label', `Download Vibe v${vName}`);
    setText('shared-version-note', `v${vName} Universal APK · ${fmtMb(uni.sizeMb)} · Free & Ad-Free`);
    setText('footer-copy', `Vibe v${vName} • Released ${relDate.replace(/ /g, '\u00A0')} • ©\u00A02027\u00A0Sudeep\u00A0Anand`);
    if (uni.url) document.querySelectorAll('.primary-dl-link').forEach((a) => a.setAttribute('href', uni.url));
    if (arm64) {
      setText('arm64-size', fmtMb(arm64.sizeMb));
      setText('arm64-sha', arm64.sha256);
      const a64 = $('arm64-dl'); if (a64 && arm64.url) a64.href = arm64.url;
    }
    if (v7a) {
      setText('v7a-size', fmtMb(v7a.sizeMb));
      setText('v7a-sha', v7a.sha256);
      const av7 = $('v7a-dl'); if (av7 && v7a.url) av7.href = v7a.url;
    }
    const list = $('notes-list');
    if (list && Array.isArray(d.changelog) && d.changelog.length) {
      list.innerHTML = '';
      d.changelog.slice(0, 6).forEach((raw) => {
        const line = String(raw);
        const li = document.createElement('li');
        const idx = line.indexOf(' — ');
        if (idx > 0) {
          const strong = document.createElement('strong');
          strong.textContent = line.slice(0, idx);
          li.appendChild(strong);
          li.appendChild(document.createTextNode(` — ${line.slice(idx + 3)}`));
        } else {
          li.textContent = line;
        }
        list.appendChild(li);
      });
    }
  })
  .catch(() => {});
