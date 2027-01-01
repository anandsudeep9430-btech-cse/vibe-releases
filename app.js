(() => {
  'use strict';

  const OFFICIAL_RELEASES_URL = 'https://github.com/anandsudeep9430-btech-cse/vibe-releases/releases/latest';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const supportsFineHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  let currentSha256 = '';
  let toastTimer = null;

  /* ---------------- Global Apple Glass Toast ---------------- */
  function showToast(msg) {
    const el = document.getElementById('vibeToast');
    if (!el || !msg) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2300);
  }

  async function copyText(text, successMsg) {
    if (!text) return false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        showToast(successMsg);
        return true;
      }
    } catch (_) { /* fall through */ }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none;';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      if (ok) showToast(successMsg);
      return ok;
    } catch (_) {
      return false;
    }
  }

  /* ---------------- Circular Iris Theme Toggle ---------------- */
  function initTheme() {
    const root = document.documentElement;
    const metaTheme = document.getElementById('metaThemeColor');
    const toggle = document.getElementById('themeToggle');

    function applyTheme(mode) {
      root.setAttribute('data-theme', mode);
      if (metaTheme) metaTheme.setAttribute('content', mode === 'light' ? '#f4f6fd' : '#05060c');
      try { localStorage.setItem('vibe_web_theme', mode); } catch (_) {}
    }

    try {
      const saved = localStorage.getItem('vibe_web_theme');
      if (saved === 'light' || saved === 'dark') applyTheme(saved);
    } catch (_) {}

    if (!toggle) return;
    toggle.addEventListener('click', (e) => {
      const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      if (!document.startViewTransition || prefersReducedMotion) {
        applyTheme(next);
        return;
      }
      const rect = toggle.getBoundingClientRect();
      const x = e.clientX || rect.left + rect.width / 2;
      const y = e.clientY || rect.top + rect.height / 2;
      const maxR = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

      const vt = document.startViewTransition(() => applyTheme(next));
      vt.ready.then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${maxR}px at ${x}px ${y}px)`] },
          { duration: 460, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' }
        );
      }).catch(() => {});
    });
  }

  /* ---------------- Scroll Progress, Nav & Mobile Sticky Bar ---------------- */
  function initScrollChrome() {
    const navbar = document.getElementById('navbar');
    const stickyBar = document.getElementById('mobileStickyBar');
    const heroBtn = document.getElementById('heroDownloadBtn');
    const nativeTimeline = CSS.supports && CSS.supports('animation-timeline: scroll()');
    let ticking = false;

    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY || 0;
        if (navbar) navbar.classList.toggle('scrolled', y > 24);
        if (!nativeTimeline) {
          const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
          document.documentElement.style.setProperty('--scroll-p', Math.min(1, Math.max(0, y / max)).toFixed(4));
        }
        ticking = false;
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (stickyBar && heroBtn && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        const heroVisible = entries[0]?.isIntersecting;
        stickyBar.classList.toggle('visible', !heroVisible);
        stickyBar.setAttribute('aria-hidden', heroVisible ? 'true' : 'false');
      }, { threshold: 0.1 });
      io.observe(heroBtn);
    }
  }

  /* ---------------- Scroll-Triggered Stagger Reveals ---------------- */
  function initReveals() {
    const targets = document.querySelectorAll('.reveal');
    if (!targets.length) return;
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('in'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });

    targets.forEach((el) => io.observe(el));

    // Safety fallback so nothing ever stays hidden
    setTimeout(() => {
      targets.forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight * 1.1) el.classList.add('in');
      });
    }, 950);
  }

  /* ---------------- Desktop 3D Specular Tilt & Spotlight ---------------- */
  function initDesktop3D() {
    if (!supportsFineHover || prefersReducedMotion) return;
    const panels = document.querySelectorAll('.glass-panel, [data-tilt]');
    panels.forEach((el) => {
      let rafId = 0;
      const tiltMode = el.getAttribute('data-tilt');
      el.addEventListener('pointermove', (e) => {
        if (rafId) return;
        rafId = requestAnimationFrame(() => {
          rafId = 0;
          const r = el.getBoundingClientRect();
          const px = (e.clientX - r.left) / Math.max(1, r.width);
          const py = (e.clientY - r.top) / Math.max(1, r.height);
          el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
          el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
          if (tiltMode === 'card') {
            const rx = ((0.5 - py) * 7).toFixed(2);
            const ry = ((px - 0.5) * 7).toFixed(2);
            el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`;
          }
        });
      });
      el.addEventListener('pointerleave', () => {
        if (tiltMode === 'card') el.style.transform = '';
      });
    });
  }

  /* ---------------- Bulletproof Mobile & Tablet HTML5 Video ---------------- */
  function initVideoPlayer() {
    const video = document.getElementById('vibeVideo');
    const bigPlay = document.getElementById('videoBigPlay');
    const spinner = document.getElementById('videoSpinner');
    const errOverlay = document.getElementById('videoErrorOverlay');
    const retryBtn = document.getElementById('videoRetryBtn');
    const playBtn = document.getElementById('vidPlayBtn');
    const muteBtn = document.getElementById('vidMuteBtn');
    const fsBtn = document.getElementById('vidFsBtn');
    const scrubber = document.getElementById('vidScrubber');
    const bufBar = document.getElementById('vidBuffered');
    const playBar = document.getElementById('vidPlayed');
    const timeEl = document.getElementById('vidTime');
    if (!video) return;

    const isMobileOrConstrained =
      window.innerWidth <= 1024 ||
      Boolean(navigator.connection && navigator.connection.saveData) ||
      /Mobi|Android|iPad|iPhone/i.test(navigator.userAgent);

    const primarySrc = isMobileOrConstrained
      ? 'assets/video/vibe-intro-mobile.mp4'
      : 'assets/video/vibe-intro-hd.mp4';
    const fallbackSrc = 'assets/video/vibe-intro-mobile.mp4';

    video.src = primarySrc;
    video.muted = false;

    let stallTimer = null;
    let recoveryCount = 0;
    let isScrubbing = false;

    const fmt = (sec) => {
      if (!Number.isFinite(sec) || sec < 0) return '0:00';
      const s = Math.floor(sec);
      return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    };

    function syncIcons() {
      const playing = !video.paused && !video.ended;
      if (bigPlay) bigPlay.classList.toggle('is-hidden', playing);
      if (playBtn) {
        const icP = playBtn.querySelector('.ic-play');
        const icPa = playBtn.querySelector('.ic-pause');
        icP?.toggleAttribute('hidden', playing);
        icPa?.toggleAttribute('hidden', !playing);
      }
      if (muteBtn) {
        const icV = muteBtn.querySelector('.ic-vol');
        const icM = muteBtn.querySelector('.ic-muted');
        icV?.toggleAttribute('hidden', video.muted);
        icM?.toggleAttribute('hidden', !video.muted);
      }
    }

    function clearStall() {
      clearTimeout(stallTimer);
      stallTimer = null;
      if (spinner) spinner.hidden = true;
    }

    function armStallWatchdog() {
      if (video.paused || video.ended) return;
      if (spinner) spinner.hidden = false;
      clearTimeout(stallTimer);
      stallTimer = setTimeout(() => {
        if (video.paused || video.ended) return;
        recoveryCount += 1;
        if (recoveryCount === 1 && video.readyState >= 2) {
          video.currentTime = Math.min(video.duration || 0, video.currentTime + 0.05);
          video.play().catch(() => {});
        } else if (recoveryCount === 2) {
          const t = video.currentTime || 0;
          video.src = fallbackSrc;
          video.load();
          video.addEventListener('loadedmetadata', () => {
            try { video.currentTime = Math.min(t, Math.max(0, (video.duration || 0) - 0.2)); } catch (_) {}
            video.play().catch(() => {});
          }, { once: true });
        } else {
          if (spinner) spinner.hidden = true;
          if (errOverlay) errOverlay.hidden = false;
        }
      }, 4500);
    }

    async function togglePlay() {
      if (errOverlay) errOverlay.hidden = true;
      if (video.paused || video.ended) {
        if (video.ended) video.currentTime = 0;
        try {
          await video.play();
        } catch (_) {
          // Mobile autoplay fallback: retry muted cleanly
          video.muted = true;
          syncIcons();
          video.play().catch(() => {
            if (errOverlay) errOverlay.hidden = false;
          });
        }
      } else {
        video.pause();
      }
    }

    bigPlay?.addEventListener('click', togglePlay);
    playBtn?.addEventListener('click', togglePlay);
    video.addEventListener('click', togglePlay);

    muteBtn?.addEventListener('click', () => {
      video.muted = !video.muted;
      syncIcons();
    });

    fsBtn?.addEventListener('click', () => {
      if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      } else if (video.requestFullscreen) {
        video.requestFullscreen().catch(() => {});
      } else if (typeof video.webkitEnterFullscreen === 'function') {
        video.webkitEnterFullscreen();
      }
    });

    retryBtn?.addEventListener('click', () => {
      recoveryCount = 0;
      if (errOverlay) errOverlay.hidden = true;
      const t = video.currentTime || 0;
      video.src = fallbackSrc;
      video.load();
      video.addEventListener('loadedmetadata', () => {
        try { video.currentTime = t; } catch (_) {}
        video.play().catch(() => {});
      }, { once: true });
    });

    function seekFromEvent(e) {
      if (!scrubber || !video.duration) return;
      const r = scrubber.getBoundingClientRect();
      const frac = Math.min(1, Math.max(0, (e.clientX - r.left) / Math.max(1, r.width)));
      video.currentTime = frac * video.duration;
      if (playBar) playBar.style.width = `${(frac * 100).toFixed(2)}%`;
      if (timeEl) timeEl.textContent = fmt(video.currentTime);
    }

    scrubber?.addEventListener('pointerdown', (e) => {
      isScrubbing = true;
      scrubber.setPointerCapture?.(e.pointerId);
      seekFromEvent(e);
    });
    scrubber?.addEventListener('pointermove', (e) => {
      if (isScrubbing) seekFromEvent(e);
    });
    scrubber?.addEventListener('pointerup', () => { isScrubbing = false; });
    scrubber?.addEventListener('pointercancel', () => { isScrubbing = false; });

    video.addEventListener('play', syncIcons);
    video.addEventListener('pause', () => { clearStall(); syncIcons(); });
    video.addEventListener('ended', () => { clearStall(); syncIcons(); });
    video.addEventListener('playing', () => { recoveryCount = 0; clearStall(); if (errOverlay) errOverlay.hidden = true; syncIcons(); });
    video.addEventListener('waiting', armStallWatchdog);
    video.addEventListener('stalled', armStallWatchdog);
    video.addEventListener('error', () => {
      if (video.src.indexOf(fallbackSrc) === -1) {
        video.src = fallbackSrc;
        video.load();
      } else {
        clearStall();
        if (errOverlay) errOverlay.hidden = false;
      }
    });

    video.addEventListener('timeupdate', () => {
      if (isScrubbing || !video.duration) return;
      const pct = Math.min(100, Math.max(0, (video.currentTime / video.duration) * 100));
      if (playBar) playBar.style.width = `${pct.toFixed(2)}%`;
      if (scrubber) scrubber.setAttribute('aria-valuenow', String(Math.round(pct)));
      if (timeEl) timeEl.textContent = fmt(video.currentTime);
    });

    video.addEventListener('progress', () => {
      if (!video.duration || !video.buffered.length || !bufBar) return;
      const end = video.buffered.end(video.buffered.length - 1);
      bufBar.style.width = `${Math.min(100, (end / video.duration) * 100).toFixed(2)}%`;
    });

    // Auto-pause when scrolled out of viewport
    if ('IntersectionObserver' in window) {
      const vio = new IntersectionObserver((entries) => {
        if (!entries[0]?.isIntersecting && !video.paused) video.pause();
      }, { threshold: 0.12 });
      vio.observe(video);
    }

    syncIcons();
  }

  /* ---------------- Native Scroll-Snap Gallery ---------------- */
  function initGallery() {
    const track = document.getElementById('galleryTrack');
    const prev = document.getElementById('galleryPrev');
    const next = document.getElementById('galleryNext');
    const dotsWrap = document.getElementById('galleryDots');
    if (!track) return;

    const cards = Array.from(track.querySelectorAll('.shot-card'));
    if (!cards.length) return;

    if (dotsWrap) {
      dotsWrap.innerHTML = cards.map((_, i) => `<span class="g-dot${i === 0 ? ' active' : ''}"></span>`).join('');
    }
    const dots = dotsWrap ? Array.from(dotsWrap.querySelectorAll('.g-dot')) : [];

    function updateActiveDot() {
      const center = track.scrollLeft + track.clientWidth / 2;
      let best = 0;
      let bestDist = Infinity;
      cards.forEach((c, i) => {
        const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - center);
        if (d < bestDist) { bestDist = d; best = i; }
      });
      dots.forEach((dot, i) => dot.classList.toggle('active', i === best));
    }

    let scrollRaf = 0;
    track.addEventListener('scroll', () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => { scrollRaf = 0; updateActiveDot(); });
    }, { passive: true });

    const step = () => (cards[0]?.offsetWidth || 240) + 18;
    prev?.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
    next?.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
  }

  /* ---------------- Smooth FAQ Accordions ---------------- */
  function initFaq() {
    document.querySelectorAll('.faq-trigger').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.faq-item');
        if (!item) return;
        const willOpen = !item.classList.contains('open');
        document.querySelectorAll('.faq-item.open').forEach((other) => {
          if (other !== item) {
            other.classList.remove('open');
            other.querySelector('.faq-trigger')?.setAttribute('aria-expanded', 'false');
          }
        });
        item.classList.toggle('open', willOpen);
        btn.setAttribute('aria-expanded', String(willOpen));
      });
    });
  }

  /* ---------------- Live Release Feed (version.json / latest.json) ---------------- */
  function resolveApkPayload(data) {
    if (!data || typeof data !== 'object') return null;
    const version = data.versionName || data.version || '1.5';
    let url = data.apkUrl || data.downloadUrl || data.url || '';
    let sha = data.sha256 || '';
    let sizeMb = data.sizeMb || data.size_mb || '';

    const splits = data.apks || data.splits || data.abiApks;
    if (splits && typeof splits === 'object') {
      const pick = splits['arm64-v8a'] || splits.universal || Object.values(splits)[0];
      if (typeof pick === 'string') {
        url = url || pick;
      } else if (pick && typeof pick === 'object') {
        url = pick.url || pick.apkUrl || url;
        sha = pick.sha256 || sha;
        sizeMb = pick.sizeMb || sizeMb;
      }
    }
    return {
      version: String(version).replace(/^v/i, ''),
      url: url || OFFICIAL_RELEASES_URL,
      sha: String(sha || ''),
      sizeMb: sizeMb ? Number(sizeMb) : null,
      changelog: Array.isArray(data.changelog) ? data.changelog : null
    };
  }

  async function initReleaseMetadata() {
    let payload = null;
    for (const file of ['version.json', 'latest.json']) {
      try {
        const res = await fetch(`${file}?t=${Math.floor(Date.now() / 60000)}`, { cache: 'no-cache' });
        if (res.ok) {
          payload = resolveApkPayload(await res.json());
          if (payload) break;
        }
      } catch (_) { /* try next manifest */ }
    }
    if (!payload) return;

    const verLabel = `v${payload.version}`;
    document.querySelectorAll('.js-ver-short').forEach((el) => { el.textContent = verLabel; });
    document.querySelectorAll('.js-apk-link').forEach((a) => {
      a.setAttribute('href', payload.url);
      if (payload.url.endsWith('.apk')) a.setAttribute('download', '');
    });

    const sizeMeta = document.getElementById('apkSizeMeta');
    if (sizeMeta && payload.sizeMb && Number.isFinite(payload.sizeMb)) {
      sizeMeta.textContent = `Android 8.0+ • ${payload.sizeMb.toFixed(2)} MB APK`;
    }

    if (payload.sha) {
      currentSha256 = payload.sha;
      const preview = document.getElementById('shaPreview');
      const fullBox = document.getElementById('shaFullBox');
      if (preview) preview.textContent = `${payload.sha.slice(0, 12)}…`;
      if (fullBox) fullBox.textContent = payload.sha;
    }

    if (payload.changelog && payload.changelog.length) {
      const list = document.getElementById('changelogList');
      if (list) {
        list.innerHTML = '';
        payload.changelog.slice(0, 6).forEach((line) => {
          const li = document.createElement('li');
          const text = String(line || '').trim();
          const idx = text.indexOf(' — ');
          if (idx > 0) {
            const strong = document.createElement('strong');
            strong.textContent = text.slice(0, idx);
            li.appendChild(strong);
            li.appendChild(document.createTextNode(text.slice(idx)));
          } else {
            li.textContent = text;
          }
          list.appendChild(li);
        });
      }
    }
  }

  /* ---------------- Shared-Song Deep Link Preservation ---------------- */
  function initDeepLinks() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id') || params.get('songId') || '';
    const title = params.get('title') || params.get('song') || params.get('q') || '';
    const artist = params.get('artist') || '';
    if (!id && !title) return;

    const card = document.getElementById('sharedSongCard');
    const titleEl = document.getElementById('sharedSongTitle');
    const artistEl = document.getElementById('sharedSongArtist');
    const openBtn = document.getElementById('openInAppBtn');
    const dismissBtn = document.getElementById('dismissSharedBtn');
    if (!card) return;

    if (titleEl) titleEl.textContent = title || 'Shared Track';
    if (artistEl) artistEl.textContent = artist ? `${artist} • Play instantly in Vibe` : 'Play instantly inside Vibe';

    const deepQuery = params.toString();
    if (openBtn) {
      openBtn.href = `vibe://play?${deepQuery}`;
    }
    card.hidden = false;
    dismissBtn?.addEventListener('click', () => { card.hidden = true; });
  }

  /* ---------------- Copy Actions (SHA-256 & Creator Email) ---------------- */
  function initCopyButtons() {
    const copySha = () => {
      if (!currentSha256) return showToast('Checksum loads from official release feed');
      copyText(currentSha256, 'SHA-256 checksum copied');
    };
    document.getElementById('shaCopyBtn')?.addEventListener('click', copySha);
    document.getElementById('copyShaFullBtn')?.addEventListener('click', copySha);

    const emailBtn = document.getElementById('copyEmailBtn');
    emailBtn?.addEventListener('click', async () => {
      const email = emailBtn.getAttribute('data-email') || 'anandsudeep9430@gmail.com';
      const copied = await copyText(email, 'Email copied to clipboard');
      if (!copied) window.location.href = `mailto:${email}`;
    });
  }

  /* ---------------- Boot ---------------- */
  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initScrollChrome();
    initReveals();
    initDesktop3D();
    initVideoPlayer();
    initGallery();
    initFaq();
    initDeepLinks();
    initCopyButtons();
    initReleaseMetadata();
  });
})();
