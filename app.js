(() => {
  'use strict';

  const FALLBACK_APKS = {
    'arm64-v8a': {
      label: 'ARM64',
      url: 'https://github.com/anandsudeep9430-btech-cse/vibe-releases/releases/download/v1.5.4/app-arm64-v8a-release.apk',
      sha256: '139c20da823221bb371523f76e37f9181062398c02e9f9faa6c1237a637950e2',
      sizeMb: 6.02,
    },
    universal: {
      label: 'Universal',
      url: 'https://github.com/anandsudeep9430-btech-cse/vibe-releases/releases/download/v1.5.4/app-universal-release.apk',
      sha256: 'e5e40bcc838f24306e1d8a0c93280963cf1fa84ac0c00a5f6fbb07027f8147a9',
      sizeMb: 13.53,
    },
    'armeabi-v7a': {
      label: 'ARM32',
      url: 'https://github.com/anandsudeep9430-btech-cse/vibe-releases/releases/download/v1.5.4/app-armeabi-v7a-release.apk',
      sha256: 'eb4e701caac035c4e4a313e36f572ac5eaf4a735d4e2d605eb897df62745ec36',
      sizeMb: 5.06,
    },
  };

  const RX_SHA256 = /^[0-9a-f]{64}$/i;
  const PRIMARY_ABI = 'arm64-v8a';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const supportsFineHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const apkState = {
    version: '1.5.4',
    'arm64-v8a': { ...FALLBACK_APKS['arm64-v8a'] },
    universal: { ...FALLBACK_APKS.universal },
    'armeabi-v7a': { ...FALLBACK_APKS['armeabi-v7a'] },
  };
  let toastTimer = null;

  function safeHttpsUrl(raw, fallback) {
    if (typeof raw !== 'string') return fallback;
    const trimmed = raw.trim();
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'https:') return parsed.toString();
    } catch (_) {}
    return fallback;
  }

  function safeSha256(raw, fallback) {
    const clean = String(raw || '').trim().toLowerCase();
    return RX_SHA256.test(clean) ? clean : fallback;
  }

  function sanitizeParam(raw, maxLen) {
    return String(raw || '').replace(/[\u0000-\u001F\u007F]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLen);
  }

  /* ---------------- Dynamic-Island Top Toast ---------------- */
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
    } catch (_) { /* fallback below */ }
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
      else showToast('Copy unavailable — select checksum manually');
      return ok;
    } catch (_) {
      showToast('Copy unavailable — select checksum manually');
      return false;
    }
  }

  /* ---------------- Battery & GPU Thermal Animation Guard ---------------- */
  function initAnimationGuard() {
    const aurora = document.getElementById('ambientAurora');
    const heroFloat = document.getElementById('heroFloat');
    const heroSec = document.getElementById('heroSection');
    let heroVisible = true;

    function syncMotionState() {
      const hidden = document.hidden;
      aurora?.classList.toggle('anim-paused', hidden);
      heroFloat?.classList.toggle('anim-paused', hidden || !heroVisible);
    }

    document.addEventListener('visibilitychange', syncMotionState, { passive: true });

    if (heroSec && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        heroVisible = Boolean(entries[0]?.isIntersecting);
        syncMotionState();
      }, { threshold: 0.05 });
      io.observe(heroSec);
    }
  }

  /* ---------------- Circular Iris Theme Toggle ---------------- */
  function initTheme() {
    const root = document.documentElement;
    const metaTheme = document.getElementById('metaThemeColor');
    const toggle = document.getElementById('themeToggle');
    let isTransitioning = false;

    function applyTheme(mode) {
      root.setAttribute('data-theme', mode);
      if (metaTheme) metaTheme.setAttribute('content', mode === 'light' ? '#f4f6fd' : '#05060c');
      try { localStorage.setItem('vibe_web_theme', mode); } catch (_) {}
    }

    if (!toggle) return;
    toggle.addEventListener('click', (e) => {
      if (isTransitioning) return;
      const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      if (!document.startViewTransition || prefersReducedMotion) {
        applyTheme(next);
        return;
      }
      isTransitioning = true;
      const rect = toggle.getBoundingClientRect();
      const x = e.clientX || rect.left + rect.width / 2;
      const y = e.clientY || rect.top + rect.height / 2;
      const maxR = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

      try {
        const vt = document.startViewTransition(() => applyTheme(next));
        vt.ready.then(() => {
          document.documentElement.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${maxR}px at ${x}px ${y}px)`] },
            { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' }
          );
        }).catch(() => {});
        vt.finished.finally(() => { isTransitioning = false; });
      } catch (_) {
        applyTheme(next);
        isTransitioning = false;
      }
    });
  }

  /* ---------------- Scroll Chrome, Active Nav Spy & Smart Mobile Sticky Bar ---------------- */
  function initScrollChrome() {
    const navbar = document.getElementById('navbar');
    const stickyBar = document.getElementById('mobileStickyBar');
    const heroBtn = document.getElementById('heroDownloadBtn');
    const downloadSec = document.getElementById('download');
    const footerEl = document.getElementById('creatorFooter');
    const introEl = document.getElementById('intro');
    const navAnchors = Array.from(document.querySelectorAll('#navLinks a[data-section]'));
    const nativeTimeline = CSS.supports && CSS.supports('animation-timeline: scroll()');
    let ticking = false;

    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY || 0;
        if (navbar) navbar.classList.toggle('scrolled', y > 24);
        if (introEl && y < introEl.offsetTop - window.innerHeight * 0.45) {
          navAnchors.forEach((a) => a.classList.remove('active'));
        }
        if (!nativeTimeline) {
          const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
          document.documentElement.style.setProperty('--scroll-p', Math.min(1, Math.max(0, y / max)).toFixed(4));
        }
        ticking = false;
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if ('IntersectionObserver' in window) {
      const sectionIds = navAnchors.map((a) => a.getAttribute('data-section'));
      const spyIo = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navAnchors.forEach((a) => a.classList.toggle('active', a.getAttribute('data-section') === id));
          }
        });
      }, { rootMargin: '-35% 0px -55% 0px', threshold: 0.01 });
      sectionIds.forEach((id) => {
        const sec = id && document.getElementById(id);
        if (sec) spyIo.observe(sec);
      });

      if (stickyBar && heroBtn) {
        const visibleSet = new Set();
        const stickyIo = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) visibleSet.add(entry.target);
            else visibleSet.delete(entry.target);
          });
          const show = visibleSet.size === 0;
          stickyBar.classList.toggle('visible', show);
          document.body.classList.toggle('has-mobile-sticky', show);
          stickyBar.setAttribute('aria-hidden', show ? 'false' : 'true');
          stickyBar.inert = !show;
        }, { threshold: 0.08 });
        [heroBtn, downloadSec, footerEl].filter(Boolean).forEach((el) => stickyIo.observe(el));
      }
    }
  }

  /* ---------------- Below-the-Fold Scroll Reveals ---------------- */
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
    }, { rootMargin: '0px 0px -5% 0px', threshold: 0.04 });
    targets.forEach((el) => io.observe(el));

    setTimeout(() => {
      targets.forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight * 1.15) el.classList.add('in');
      });
    }, 850);
  }

  /* ---------------- Desktop-Only 3D Specular Tilt & Spotlight ---------------- */
  function initDesktop3D() {
    if (!supportsFineHover || prefersReducedMotion) return;
    const panels = document.querySelectorAll('.surface-card, [data-tilt]');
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
            const rx = ((0.5 - py) * 6).toFixed(2);
            const ry = ((px - 0.5) * 6).toFixed(2);
            el.style.transform = `perspective(950px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`;
          }
        });
      });
      el.addEventListener('pointerleave', () => {
        if (tiltMode === 'card') el.style.transform = '';
      });
    });
  }

  /* ---------------- Zero-Startup-Cost, Zero-Stall HTML5 Video ---------------- */
  function initVideoPlayer() {
    const video = document.getElementById('vibeVideo');
    const introSection = document.getElementById('intro');
    const watchIntroBtn = document.getElementById('watchIntroBtn');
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
      Boolean(navigator.connection && (navigator.connection.saveData || /2g|3g/.test(navigator.connection.effectiveType || ''))) ||
      /Mobi|Android|iPad|iPhone/i.test(navigator.userAgent);

    const primarySrc = isMobileOrConstrained
      ? 'assets/video/vibe-intro-mobile.mp4'
      : 'assets/video/vibe-intro-hd.mp4';
    const fallbackSrc = 'assets/video/vibe-intro-mobile.mp4';

    let srcAttached = false;
    let stallTimer = null;
    let recoveryCount = 0;
    let isScrubbing = false;

    function attachSourceIfNeeded() {
      if (srcAttached) return;
      srcAttached = true;
      video.preload = 'metadata';
      video.src = primarySrc;
      video.load();
    }

    // Lazy-attach MP4 only when user approaches #intro (0 KB video network cost on initial load!)
    if (introSection && 'IntersectionObserver' in window) {
      const preloadIo = new IntersectionObserver((entries) => {
        if (entries[0]?.isIntersecting) {
          attachSourceIfNeeded();
          preloadIo.disconnect();
        }
      }, { rootMargin: '120px 0px' });
      preloadIo.observe(introSection);
    }
    watchIntroBtn?.addEventListener('click', attachSourceIfNeeded);

    const fmt = (sec) => {
      if (!Number.isFinite(sec) || sec < 0) return '0:00';
      const s = Math.floor(sec);
      return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    };

    function syncIcons() {
      const playing = !video.paused && !video.ended;
      if (bigPlay) bigPlay.classList.toggle('is-hidden', playing);
      if (playBtn) {
        // SVGElement does not reflect JS .hidden property — always use toggleAttribute
        playBtn.querySelector('.ic-play')?.toggleAttribute('hidden', playing);
        playBtn.querySelector('.ic-pause')?.toggleAttribute('hidden', !playing);
      }
      if (muteBtn) {
        muteBtn.querySelector('.ic-vol')?.toggleAttribute('hidden', video.muted);
        muteBtn.querySelector('.ic-muted')?.toggleAttribute('hidden', !video.muted);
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
          const t = Number.isFinite(video.currentTime) ? video.currentTime : 0;
          video.src = fallbackSrc;
          video.load();
          video.addEventListener('loadedmetadata', () => {
            if (Number.isFinite(video.duration) && video.duration > 0) {
              try { video.currentTime = Math.min(t, Math.max(0, video.duration - 0.2)); } catch (_) {}
            }
            video.play().catch(() => {});
          }, { once: true });
        } else {
          if (spinner) spinner.hidden = true;
          if (errOverlay) errOverlay.hidden = false;
        }
      }, 4500);
    }

    async function togglePlay() {
      attachSourceIfNeeded();
      if (errOverlay) errOverlay.hidden = true;
      if (video.paused || video.ended) {
        if (video.ended) video.currentTime = 0;
        try {
          await video.play();
        } catch (_) {
          video.muted = true;
          syncIcons();
          video.play().catch(() => { if (errOverlay) errOverlay.hidden = false; });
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
      srcAttached = true;
      if (errOverlay) errOverlay.hidden = true;
      const t = Number.isFinite(video.currentTime) ? video.currentTime : 0;
      video.src = fallbackSrc;
      video.load();
      video.addEventListener('loadedmetadata', () => {
        if (Number.isFinite(video.duration) && video.duration > 0) {
          try { video.currentTime = Math.min(t, Math.max(0, video.duration - 0.2)); } catch (_) {}
        }
        video.play().catch(() => {});
      }, { once: true });
    });

    function seekToFraction(frac) {
      if (!video.duration) return;
      const c = Math.min(1, Math.max(0, frac));
      video.currentTime = c * video.duration;
      if (playBar) playBar.style.width = `${(c * 100).toFixed(2)}%`;
      if (scrubber) scrubber.setAttribute('aria-valuenow', String(Math.round(c * 100)));
      if (timeEl) timeEl.textContent = fmt(video.currentTime);
    }

    function seekFromEvent(e) {
      if (!scrubber || !video.duration) return;
      const r = scrubber.getBoundingClientRect();
      seekToFraction((e.clientX - r.left) / Math.max(1, r.width));
    }

    scrubber?.addEventListener('pointerdown', (e) => {
      isScrubbing = true;
      scrubber.setPointerCapture?.(e.pointerId);
      seekFromEvent(e);
    });
    scrubber?.addEventListener('pointermove', (e) => { if (isScrubbing) seekFromEvent(e); });
    scrubber?.addEventListener('pointerup', () => { isScrubbing = false; });
    scrubber?.addEventListener('pointercancel', () => { isScrubbing = false; });
    scrubber?.addEventListener('keydown', (e) => {
      if (!video.duration) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); seekToFraction((video.currentTime + 5) / video.duration); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); seekToFraction((video.currentTime - 5) / video.duration); }
      else if (e.key === 'Home') { e.preventDefault(); seekToFraction(0); }
      else if (e.key === 'End') { e.preventDefault(); seekToFraction(1); }
      else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); togglePlay(); }
    });

    video.addEventListener('play', syncIcons);
    video.addEventListener('pause', () => { clearStall(); syncIcons(); });
    video.addEventListener('ended', () => { clearStall(); syncIcons(); });
    video.addEventListener('playing', () => { recoveryCount = 0; clearStall(); if (errOverlay) errOverlay.hidden = true; syncIcons(); });
    video.addEventListener('waiting', armStallWatchdog);
    video.addEventListener('stalled', armStallWatchdog);
    video.addEventListener('error', () => {
      if (!srcAttached) return;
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

    if ('IntersectionObserver' in window) {
      const vio = new IntersectionObserver((entries) => {
        if (!entries[0]?.isIntersecting && !video.paused) video.pause();
      }, { threshold: 0.12 });
      vio.observe(video);
    }

    syncIcons();
  }

  /* ---------------- Interactive Scroll-Snap Gallery ---------------- */
  function initGallery() {
    const track = document.getElementById('galleryTrack');
    const prev = document.getElementById('galleryPrev');
    const next = document.getElementById('galleryNext');
    const dotsWrap = document.getElementById('galleryDots');
    if (!track) return;

    const cards = Array.from(track.querySelectorAll('.shot-card'));
    if (!cards.length) return;

    const dots = [];
    if (dotsWrap) {
      dotsWrap.replaceChildren();
      cards.forEach((card, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `g-dot${i === 0 ? ' active' : ''}`;
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
        btn.setAttribute('aria-label', `Show screenshot ${i + 1}`);
        btn.addEventListener('click', () => {
          const targetLeft = card.offsetLeft - (track.clientWidth - card.offsetWidth) / 2;
          track.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
        });
        dotsWrap.appendChild(btn);
        dots.push(btn);
      });
    }

    function updateActiveDot() {
      const center = track.scrollLeft + track.clientWidth / 2;
      let best = 0;
      let bestDist = Infinity;
      cards.forEach((c, i) => {
        const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - center);
        if (d < bestDist) { bestDist = d; best = i; }
      });
      dots.forEach((dot, i) => {
        const active = i === best;
        dot.classList.toggle('active', active);
        dot.setAttribute('aria-selected', active ? 'true' : 'false');
      });
    }

    let scrollRaf = 0;
    track.addEventListener('scroll', () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => { scrollRaf = 0; updateActiveDot(); });
    }, { passive: true });

    const step = () => (cards[0]?.offsetWidth || 230) + 16;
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

  /* ---------------- Interactive "What's New" Modal (Accessible, Focus-Safe, Zero Jump) ---------------- */
  function initWhatsNewModal() {
    const modal = document.getElementById('whatsNewModal');
    const sheet = document.getElementById('whatsNewSheet');
    const closeBtn = document.getElementById('closeWhatsNewBtn');
    const openers = Array.from(document.querySelectorAll('.js-open-whats-new'));
    if (!modal || !sheet || !openers.length) return;

    let lastFocused = null;
    let isOpen = false;
    let closeTimer = null;

    function getFocusable() {
      return Array.from(
        sheet.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
      ).filter((el) => el.offsetParent !== null);
    }

    function openModal(trigger) {
      if (isOpen) return;
      isOpen = true;
      lastFocused = trigger || document.activeElement;
      clearTimeout(closeTimer);
      const scrollbarGap = window.innerWidth - document.documentElement.clientWidth;
      if (scrollbarGap > 0) document.body.style.paddingRight = `${scrollbarGap}px`;
      document.body.classList.add('modal-open');
      modal.hidden = false;
      modal.setAttribute('aria-hidden', 'false');
      const grid = document.getElementById('whatsNewGrid');
      if (grid) grid.scrollTop = 0;
      sheet.scrollTop = 0;
      requestAnimationFrame(() => modal.classList.add('open'));
      setTimeout(() => (closeBtn || sheet).focus(), 40);
    }

    function closeModal() {
      if (!isOpen) return;
      isOpen = false;
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
      document.body.style.paddingRight = '';
      clearTimeout(closeTimer);
      closeTimer = setTimeout(() => {
        if (!isOpen) modal.hidden = true;
        if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
      }, prefersReducedMotion ? 0 : 220);
    }

    openers.forEach((btn) => btn.addEventListener('click', () => openModal(btn)));
    closeBtn?.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
    document.addEventListener('keydown', (e) => {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeModal();
      } else if (e.key === 'Tab') {
        const focusable = getFocusable();
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ---------------- Live Release Feed (ARM64 Primary + Universal + ARM32, Cache-Safe) ---------------- */
  function applyReleaseMetadata(data) {
    if (!data || typeof data !== 'object') return;
    const rawVer = String(data.versionName || data.version || '1.5.4').replace(/^v/i, '').trim();
    const version = /^[0-9][0-9a-zA-Z.\-_]{0,20}$/.test(rawVer) ? rawVer : '1.5.4';
    apkState.version = version;

    const splits = data.apks || data.splits || data.abiApks || {};
    const topUniversal = {
      url: safeHttpsUrl(data.apkUrl || data.downloadUrl || data.url, FALLBACK_APKS.universal.url),
      sha256: safeSha256(data.sha256, FALLBACK_APKS.universal.sha256),
      sizeMb: Number.isFinite(Number(data.sizeMb || data.size_mb)) && Number(data.sizeMb || data.size_mb) > 0
        ? Number(data.sizeMb || data.size_mb)
        : FALLBACK_APKS.universal.sizeMb,
    };

    ['arm64-v8a', 'universal', 'armeabi-v7a'].forEach((abi) => {
      const entry = splits[abi];
      const base = abi === 'universal' ? topUniversal : FALLBACK_APKS[abi];
      if (entry && typeof entry === 'object') {
        const candidateMb = Number(entry.sizeMb || entry.size_mb);
        apkState[abi] = {
          label: FALLBACK_APKS[abi].label,
          url: safeHttpsUrl(entry.url || entry.apkUrl, base.url),
          sha256: safeSha256(entry.sha256, base.sha256),
          sizeMb: Number.isFinite(candidateMb) && candidateMb > 0 ? candidateMb : base.sizeMb,
        };
      } else if (typeof entry === 'string') {
        apkState[abi] = { ...base, label: FALLBACK_APKS[abi].label, url: safeHttpsUrl(entry, base.url) };
      } else {
        apkState[abi] = { ...base, label: FALLBACK_APKS[abi].label };
      }

      const sizeEl = document.getElementById(`size-${abi}`);
      const dlEl = document.getElementById(`dl-${abi}`);
      const shaCodeEl = document.getElementById(`sha-code-${abi}`);
      if (sizeEl && Number.isFinite(apkState[abi].sizeMb)) {
        sizeEl.textContent = `${apkState[abi].sizeMb.toFixed(2)} MB`;
      }
      if (dlEl) {
        dlEl.setAttribute('href', apkState[abi].url);
        dlEl.setAttribute('download', '');
      }
      if (shaCodeEl && apkState[abi].sha256) {
        shaCodeEl.textContent = `${apkState[abi].sha256.slice(0, 12)}…`;
      }
      document.querySelectorAll(`.build-sha-pill[data-abi="${abi}"]`).forEach((pill) => {
        const sha = apkState[abi].sha256;
        if (sha) pill.textContent = `${sha.slice(0, 8)}…${sha.slice(-4)} • Copy`;
      });
    });

    const primary = apkState[PRIMARY_ABI];
    const verLabel = `v${version}`;
    document.querySelectorAll('.js-ver-short').forEach((el) => { el.textContent = verLabel; });
    document.querySelectorAll('.js-apk-link').forEach((a) => {
      const abi = a.getAttribute('data-abi') || PRIMARY_ABI;
      const target = apkState[abi] || primary;
      a.setAttribute('href', target.url);
      a.setAttribute('download', '');
    });

    const sizeMeta = document.getElementById('apkSizeMeta');
    if (sizeMeta && Number.isFinite(primary.sizeMb)) {
      sizeMeta.textContent = `Android 8.0+ • ${primary.sizeMb.toFixed(2)} MB ARM64 (Recommended)`;
    }
    const shaPreview = document.getElementById('shaPreview');
    const fullBox = document.getElementById('shaFullBox');
    if (shaPreview && primary.sha256) shaPreview.textContent = `${primary.sha256.slice(0, 12)}…`;
    if (fullBox && primary.sha256) fullBox.textContent = primary.sha256;

    const modalArm64Btn = document.querySelector('#whatsNewModal .js-apk-link[data-abi="arm64-v8a"]');
    if (modalArm64Btn) modalArm64Btn.textContent = `Download ARM64 (${primary.sizeMb.toFixed(2)} MB)`;
    const modalUniBtn = document.querySelector('#whatsNewModal .js-apk-link[data-abi="universal"]');
    if (modalUniBtn) {
      modalUniBtn.setAttribute('href', apkState.universal.url);
      modalUniBtn.textContent = `Universal APK (${apkState.universal.sizeMb.toFixed(2)} MB)`;
    }
    document.querySelectorAll('.js-size-arm64').forEach((el) => { el.textContent = `${apkState['arm64-v8a'].sizeMb.toFixed(2)} MB`; });
    document.querySelectorAll('.js-size-universal').forEach((el) => { el.textContent = `${apkState.universal.sizeMb.toFixed(2)} MB`; });
    document.querySelectorAll('.js-size-arm32').forEach((el) => { el.textContent = `${apkState['armeabi-v7a'].sizeMb.toFixed(2)} MB`; });

    if (Array.isArray(data.changelog) && data.changelog.length) {
      const wnTags = ['In-App Updates', '265Hz Engine', 'Player & Sheets', 'Tactile Controls', 'Read-Ahead HD', 'Adaptive 5G', 'Studio Audio', 'Library & Charts'];
      const items = data.changelog.slice(0, 8);
      const list = document.getElementById('changelogList');
      if (list) {
        list.replaceChildren();
        items.forEach((line) => {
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
      const grid = document.getElementById('whatsNewGrid');
      if (grid && items.length) {
        grid.replaceChildren();
        items.forEach((line, i) => {
          const text = String(line || '').trim();
          const idx = text.indexOf(' — ');
          const title = idx > 0 ? text.slice(0, idx) : `Highlight ${i + 1}`;
          const desc = idx > 0 ? text.slice(idx + 3) : text;
          const card = document.createElement('article');
          card.className = 'wn-card';
          const tag = document.createElement('span');
          tag.className = 'wn-tag';
          tag.textContent = wnTags[i] || 'Upgrade';
          const h3 = document.createElement('h3');
          h3.textContent = title;
          const p = document.createElement('p');
          p.textContent = desc;
          card.append(tag, h3, p);
          grid.appendChild(card);
        });
      }
    }
  }

  async function initReleaseMetadata() {
    const bust = Date.now();
    for (const file of ['version.json', 'latest.json']) {
      try {
        const res = await fetch(`${file}?t=${bust}`, { cache: 'no-store' });
        if (res.ok) {
          const parsed = await res.json();
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            applyReleaseMetadata(parsed);
            return;
          }
        }
      } catch (_) { /* try next manifest */ }
    }
  }

  /* ---------------- Shared-Song Deep Link Preservation (XSS-Safe) ---------------- */
  function initDeepLinks() {
    const params = new URLSearchParams(window.location.search);
    const id = sanitizeParam(params.get('id') || params.get('songId') || '', 64);
    const title = sanitizeParam(params.get('title') || params.get('song') || params.get('q') || '', 90);
    const artist = sanitizeParam(params.get('artist') || '', 80);
    if (!id && !title) return;

    const card = document.getElementById('sharedSongCard');
    const titleEl = document.getElementById('sharedSongTitle');
    const artistEl = document.getElementById('sharedSongArtist');
    const openBtn = document.getElementById('openInAppBtn');
    const copyLinkBtn = document.getElementById('copySharedLinkBtn');
    const dismissBtn = document.getElementById('dismissSharedBtn');
    if (!card) return;

    const cleanParams = new URLSearchParams();
    if (id) cleanParams.set('id', id);
    if (title) cleanParams.set('song', title);
    if (artist) cleanParams.set('artist', artist);
    const shareUrl = `${window.location.origin}${window.location.pathname}?${cleanParams.toString()}`;

    if (titleEl) titleEl.textContent = title || 'Shared Track';
    if (artistEl) artistEl.textContent = artist ? `${artist} • Play instantly in Vibe` : 'Play instantly inside Vibe';
    if (openBtn) openBtn.setAttribute('href', `vibe://play?${cleanParams.toString()}`);
    let shareCopyTimer = null;
    copyLinkBtn?.addEventListener('click', async () => {
      const ok = await copyText(shareUrl, 'Song link copied');
      if (ok && copyLinkBtn) {
        copyLinkBtn.textContent = 'Copied';
        clearTimeout(shareCopyTimer);
        shareCopyTimer = setTimeout(() => { copyLinkBtn.textContent = 'Copy Link'; }, 1800);
      }
    });
    card.hidden = false;
    dismissBtn?.addEventListener('click', () => { card.hidden = true; });
  }

  /* ---------------- Copy & Download Toast Feedback ---------------- */
  function initActions() {
    const copyPrimarySha = () => {
      copyText(apkState[PRIMARY_ABI].sha256, 'ARM64 SHA-256 copied');
    };
    document.getElementById('shaCopyBtn')?.addEventListener('click', copyPrimarySha);
    document.getElementById('copyShaFullBtn')?.addEventListener('click', copyPrimarySha);

    document.querySelectorAll('.apk-sha-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const abi = btn.getAttribute('data-abi') || PRIMARY_ABI;
        const info = apkState[abi] || apkState[PRIMARY_ABI];
        copyText(info.sha256, `${info.label} SHA-256 copied`);
      });
    });

    document.querySelectorAll('.js-apk-link').forEach((link) => {
      link.addEventListener('click', () => {
        const label = link.getAttribute('data-label') || 'ARM64';
        showToast(`Starting Vibe v${apkState.version} ${label} download…`);
      });
    });
    document.querySelectorAll('.apk-dl-btn:not(.js-apk-link)').forEach((link) => {
      link.addEventListener('click', () => {
        const label = link.getAttribute('data-label') || 'Universal';
        showToast(`Starting Vibe v${apkState.version} ${label} download…`);
      });
    });

    const emailBtn = document.getElementById('copyEmailBtn');
    emailBtn?.addEventListener('click', async () => {
      const email = emailBtn.getAttribute('data-email') || 'anandsudeep9430@gmail.com';
      const copied = await copyText(email, 'Email copied to clipboard');
      if (!copied) window.location.href = `mailto:${email}`;
    });
  }

  /* ---------------- Boot ---------------- */
  document.addEventListener('DOMContentLoaded', () => {
    initAnimationGuard();
    initTheme();
    initScrollChrome();
    initReveals();
    initDesktop3D();
    initVideoPlayer();
    initGallery();
    initFaq();
    initWhatsNewModal();
    initDeepLinks();
    initActions();
    initReleaseMetadata();
  });
})();
