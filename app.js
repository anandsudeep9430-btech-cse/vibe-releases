/* Vibe 2027 — Zero-lag controller (View Transitions, Phone Screen Switcher, Auto-Play Video, DSP Canvas, AI/Lyrics, Universal APK Hydration) */
(function () {
  'use strict';

  var root = document.documentElement;
  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js-ready');

  // --- Theme toggle with View Transitions API + instant CSS fallback ---
  var themeMeta = document.getElementById('theme-color-meta');
  var themeBtn = document.getElementById('theme-toggle');

  function setMiniTheme(t) {
    var mini = document.getElementById('mini-dual');
    if (!mini) return;
    mini.setAttribute('data-mini', t);
    document.querySelectorAll('[data-mini-theme]').forEach(function (b) {
      var on = b.getAttribute('data-mini-theme') === t;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }
  function applyTheme(t, withAnim) {
    var commit = function () {
      root.dataset.theme = t;
      if (themeMeta) themeMeta.setAttribute('content', t === 'light' ? '#F5F6FA' : '#000000');
      try { localStorage.setItem('vibe-theme', t); } catch (e) {}
      setMiniTheme(t);
    };
    if (withAnim && !reducedMotion && typeof document.startViewTransition === 'function') {
      document.startViewTransition(commit);
    } else {
      commit();
    }
  }
  setMiniTheme(root.dataset.theme === 'light' ? 'light' : 'dark');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      applyTheme(root.dataset.theme === 'light' ? 'dark' : 'light', true);
    });
  }
  document.querySelectorAll('[data-mini-theme]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var t = btn.getAttribute('data-mini-theme');
      if (t) setMiniTheme(t);
    });
  });

  // --- Mobile drawer ---
  var menuBtn = document.getElementById('menu-btn');
  var sheet = document.getElementById('mobile-sheet');
  var sheetClose = document.getElementById('sheet-close');
  function closeSheet() {
    if (!sheet) return;
    sheet.setAttribute('hidden', '');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
  }
  if (menuBtn && sheet) {
    menuBtn.addEventListener('click', function () {
      sheet.removeAttribute('hidden');
      menuBtn.setAttribute('aria-expanded', 'true');
    });
    if (sheetClose) sheetClose.addEventListener('click', closeSheet);
    sheet.addEventListener('click', function (ev) { if (ev.target === sheet) closeSheet(); });
    sheet.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', closeSheet); });
  }

  // --- Scroll progress + fail-safe reveal sweep ---
  var progBar = document.getElementById('scroll-progress');
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  var scrollTick = false;

  var allRevealed = false;
  function sweepReveals() {
    if (allRevealed) return;
    var vh = window.innerHeight || 900;
    var remaining = 0;
    reveals.forEach(function (el) {
      if (el.classList.contains('is-visible')) return;
      var r = el.getBoundingClientRect();
      if (r.top < vh * 1.15 || r.bottom < 0) el.classList.add('is-visible');
      else remaining++;
    });
    if (remaining === 0) allRevealed = true;
  }
  function onScroll() {
    if (scrollTick) return;
    scrollTick = true;
    window.requestAnimationFrame(function () {
      scrollTick = false;
      if (progBar) {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        var frac = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
        progBar.style.transform = 'scaleX(' + frac.toFixed(4) + ')';
      }
      sweepReveals();
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  if (reducedMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var revIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revIo.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px 80px 0px', threshold: 0.01 });
    reveals.forEach(function (el) { revIo.observe(el); });
    sweepReveals();
    window.setTimeout(function () {
      reveals.forEach(function (el) { el.classList.add('is-visible'); });
      allRevealed = true;
    }, 1000);
  }

  // --- Hero Phone Screen Switcher (Intro Film / Now Playing / Charts / Vibe AI / Lyrics) ---
  var heroVideo = document.getElementById('hero-video');
  var activeHeroScreen = 'film';
  function tryPlay(v) {
    if (!v) return;
    v.muted = true;
    var p = v.play();
    if (p && typeof p.catch === 'function') p.catch(function () {});
  }
  document.querySelectorAll('[data-target-screen]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = btn.getAttribute('data-target-screen');
      if (!target) return;
      activeHeroScreen = target;
      document.querySelectorAll('[data-target-screen]').forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      document.querySelectorAll('#hero-screen .screen-layer').forEach(function (el) {
        el.classList.toggle('is-active', el.getAttribute('data-screen') === target);
      });
      if (heroVideo) {
        if (target === 'film' && !document.hidden) tryPlay(heroVideo);
        else heroVideo.pause();
      }
    });
  });

  // --- Cinema Intro Film Controls ---
  var cinemaVideo = document.getElementById('cinema-video');
  var cinemaToggle = document.getElementById('cinema-toggle');
  var cinemaRestart = document.getElementById('cinema-restart');
  var cinemaPauseIcon = document.getElementById('cinema-icon-pause');
  var cinemaPlayIcon = document.getElementById('cinema-icon-play');
  var cinemaLabel = document.getElementById('cinema-label');
  var userPausedCinema = false;

  function syncCinemaBtn() {
    if (!cinemaVideo) return;
    var paused = cinemaVideo.paused;
    if (cinemaPauseIcon) cinemaPauseIcon.toggleAttribute('hidden', paused);
    if (cinemaPlayIcon) cinemaPlayIcon.toggleAttribute('hidden', !paused);
    if (cinemaLabel) cinemaLabel.textContent = paused ? 'Play' : 'Pause';
    if (cinemaToggle) cinemaToggle.setAttribute('aria-label', paused ? 'Play intro film' : 'Pause intro film');
  }
  if (cinemaVideo) {
    cinemaVideo.addEventListener('play', syncCinemaBtn);
    cinemaVideo.addEventListener('pause', syncCinemaBtn);
  }
  if (cinemaToggle && cinemaVideo) {
    cinemaToggle.addEventListener('click', function () {
      if (cinemaVideo.paused) {
        userPausedCinema = false;
        tryPlay(cinemaVideo);
      } else {
        userPausedCinema = true;
        cinemaVideo.pause();
      }
    });
  }
  if (cinemaRestart && cinemaVideo) {
    cinemaRestart.addEventListener('click', function () {
      userPausedCinema = false;
      cinemaVideo.currentTime = 0;
      tryPlay(cinemaVideo);
    });
  }

  // --- Auto-pause Videos / AI Orb / DSP Canvas when offscreen or tab hidden ---
  var aiOrbWrap = document.getElementById('ai-orb-wrap');
  var dspCanvas = document.getElementById('dsp-canvas');
  var dspVisible = false;
  var lyricsVisible = false;
  var heroVidVisible = true;
  var cinemaVidVisible = false;

  function syncMediaPlayback() {
    if (heroVideo) {
      if (heroVidVisible && activeHeroScreen === 'film' && !document.hidden && !reducedMotion) tryPlay(heroVideo);
      else heroVideo.pause();
    }
    if (cinemaVideo) {
      if (cinemaVidVisible && !userPausedCinema && !document.hidden && !reducedMotion) tryPlay(cinemaVideo);
      else cinemaVideo.pause();
    }
  }
  if ('IntersectionObserver' in window) {
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var t = entry.target;
        if (t === heroVideo) { heroVidVisible = entry.isIntersecting; syncMediaPlayback(); }
        if (t === cinemaVideo) { cinemaVidVisible = entry.isIntersecting; syncMediaPlayback(); }
        if (t === aiOrbWrap) aiOrbWrap.classList.toggle('is-paused', !entry.isIntersecting || document.hidden);
        if (t === dspCanvas) {
          dspVisible = entry.isIntersecting;
          if (dspVisible && !document.hidden) startDspLoop();
        }
        if (t.id === 'lyrics-stage') lyricsVisible = entry.isIntersecting;
      });
    }, { threshold: 0.08 });
    if (heroVideo) obs.observe(heroVideo);
    if (cinemaVideo) obs.observe(cinemaVideo);
    if (aiOrbWrap) obs.observe(aiOrbWrap);
    if (dspCanvas) obs.observe(dspCanvas);
    var lyrStage = document.getElementById('lyrics-stage');
    if (lyrStage) obs.observe(lyrStage);
  }
  document.addEventListener('visibilitychange', function () {
    syncMediaPlayback();
    if (aiOrbWrap) aiOrbWrap.classList.toggle('is-paused', document.hidden);
    if (!document.hidden && dspVisible) startDspLoop();
  });
  syncMediaPlayback();

  // --- Highlights Horizontal Reel + Dots ---
  var reelTrack = document.getElementById('reel-track');
  var reelDotsWrap = document.getElementById('reel-dots');
  var reelCards = reelTrack ? Array.prototype.slice.call(reelTrack.querySelectorAll('.reel-card')) : [];
  if (reelTrack && reelDotsWrap && reelCards.length) {
    var dots = reelCards.map(function (_, idx) {
      var d = document.createElement('button');
      d.type = 'button';
      d.className = 'reel-dot' + (idx === 0 ? ' active' : '');
      d.setAttribute('aria-label', 'Go to highlight ' + (idx + 1));
      d.addEventListener('click', function () {
        reelTrack.scrollTo({ left: reelCards[idx].offsetLeft - reelTrack.offsetLeft, behavior: 'smooth' });
      });
      reelDotsWrap.appendChild(d);
      return d;
    });
    var rt = false;
    reelTrack.addEventListener('scroll', function () {
      if (rt) return;
      rt = true;
      window.requestAnimationFrame(function () {
        rt = false;
        var left = reelTrack.scrollLeft;
        var best = 0;
        var bestDist = Infinity;
        reelCards.forEach(function (c, i) {
          var dist = Math.abs((c.offsetLeft - reelTrack.offsetLeft) - left);
          if (dist < bestDist) { bestDist = dist; best = i; }
        });
        dots.forEach(function (d, i) { d.classList.toggle('active', i === best); });
      });
    }, { passive: true });
    var rPrev = document.getElementById('reel-prev');
    var rNext = document.getElementById('reel-next');
    if (rPrev) rPrev.addEventListener('click', function () { reelTrack.scrollBy({ left: -372, behavior: 'smooth' }); });
    if (rNext) rNext.addEventListener('click', function () { reelTrack.scrollBy({ left: 372, behavior: 'smooth' }); });
  }

  // --- Acoustic DSP Spectrum Canvas ---
  var dspProfiles = {
    atmos: { title: 'Spatial Atmos 3D', desc: 'Wider soundstage with virtualized depth and anchored vocals.', curve: [0.58, 0.62, 0.56, 0.50, 0.55, 0.64, 0.72, 0.66, 0.62, 0.70, 0.78, 0.72, 0.64, 0.58, 0.68, 0.74, 0.62, 0.54] },
    eq: { title: 'Studio 5-Band EQ', desc: 'Tune 60 Hz sub, 230 Hz warmth, 910 Hz vocals, 3.6 kHz presence, and 14 kHz air.', curve: [0.68, 0.60, 0.44, 0.36, 0.48, 0.66, 0.78, 0.62, 0.46, 0.42, 0.58, 0.74, 0.80, 0.64, 0.52, 0.66, 0.72, 0.58] },
    bass: { title: 'Dynamic Bass Boost', desc: 'Deep low-end punch with soft-knee limiting and zero clipping.', curve: [0.96, 0.92, 0.84, 0.72, 0.58, 0.46, 0.42, 0.40, 0.38, 0.36, 0.38, 0.40, 0.42, 0.44, 0.42, 0.40, 0.38, 0.34] },
    check: { title: 'Sound Check Normalization', desc: 'Evens loudness between quiet tracks and modern masters automatically.', curve: [0.56, 0.58, 0.56, 0.58, 0.57, 0.59, 0.58, 0.56, 0.58, 0.57, 0.59, 0.58, 0.56, 0.58, 0.57, 0.58, 0.56, 0.55] },
    automix: { title: 'AutoMix Equal-Power Crossfade', desc: 'Gapless dual-deck transitions that glide effortlessly between songs.', curve: [0.22, 0.30, 0.40, 0.52, 0.62, 0.70, 0.78, 0.84, 0.86, 0.86, 0.84, 0.78, 0.70, 0.62, 0.52, 0.40, 0.30, 0.22] }
  };
  var dspCur = dspProfiles.atmos.curve.slice();
  var dspTgt = dspProfiles.atmos.curve.slice();
  var dspRaf = 0;
  var dspPhase = 0;

  function drawDsp() {
    dspRaf = 0;
    if (!dspCanvas) return;
    var ctx = dspCanvas.getContext('2d');
    if (!ctx) return;
    var W = dspCanvas.width, H = dspCanvas.height;
    ctx.clearRect(0, 0, W, H);
    dspPhase += 0.045;
    for (var i = 0; i < dspCur.length; i++) dspCur[i] += (dspTgt[i] - dspCur[i]) * 0.12;
    var n = dspCur.length, gap = 14, bw = (W - gap * (n - 1)) / n;
    var g = ctx.createLinearGradient(0, H, 0, 0);
    g.addColorStop(0, '#7B61FF');
    g.addColorStop(0.55, '#A78FFF');
    g.addColorStop(1, '#5CE1E6');
    ctx.fillStyle = g;
    for (var j = 0; j < n; j++) {
      var wob = reducedMotion ? 0 : Math.sin(dspPhase + j * 0.65) * 0.08;
      var amp = Math.max(0.1, Math.min(0.98, dspCur[j] + wob));
      var bh = amp * (H - 36);
      var x = j * (bw + gap), y = H - bh - 10;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, bw, bh, 8);
      else ctx.rect(x, y, bw, bh);
      ctx.fill();
    }
    if (dspVisible && !document.hidden && !reducedMotion) dspRaf = window.requestAnimationFrame(drawDsp);
  }
  function startDspLoop() { if (!dspRaf && dspCanvas) dspRaf = window.requestAnimationFrame(drawDsp); }
  drawDsp();

  document.querySelectorAll('[data-dsp]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var m = btn.getAttribute('data-dsp');
      var prof = dspProfiles[m];
      if (!prof) return;
      dspTgt = prof.curve.slice();
      var te = document.getElementById('dsp-title');
      var de = document.getElementById('dsp-desc');
      if (te) te.textContent = prof.title;
      if (de) de.textContent = prof.desc;
      document.querySelectorAll('[data-dsp]').forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      startDspLoop();
    });
  });

  // --- Vibe AI Prompt Chips ---
  var aiMap = {
    lofi: ['Vibe AI · Mood Mix Ready', 'Queued 24 midnight lo-fi tracks • Bass +22% • Sleep timer standby.'],
    workout: ['Vibe AI · Energy Boost Active', 'Built 140 BPM workout mix • Bass Boost 45% • Gapless AutoMix on.'],
    hum: ['Vibe AI · Acoustic Fingerprint', 'Matched hummed melody in 2.1s with synced lyrics and 320 kbps audio.'],
    queue: ['Vibe AI · Queue Optimized', 'Removed 3 duplicates and preserved every pinned playlist track.']
  };
  document.querySelectorAll('[data-ai]').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var r = aiMap[chip.getAttribute('data-ai')];
      if (!r) return;
      document.querySelectorAll('[data-ai]').forEach(function (c) { c.classList.toggle('active', c === chip); });
      var a = document.getElementById('ai-action');
      var b = document.getElementById('ai-reply');
      if (a) a.textContent = r[0];
      if (b) b.textContent = r[1];
    });
  });

  // --- Synced Lyrics + Romanization ---
  var lyricSets = {
    native: ['केसरिया तेरा इश्क़ है पिया', 'रंग जाऊँ जो मैं हाथ लगाऊँ', 'दिन बीते सारा तेरी फ़िक्र में', 'रैन सारी तेरी खैर मनाऊँ'],
    roman: ['Kesariya tera ishq hai piya', 'Rang jaaun jo main haath lagaaun', 'Din beete saara teri fikr mein', 'Rain saari teri khair manaau']
  };
  var isRoman = false, activeLyr = 0;
  var lyrNodes = Array.prototype.slice.call(document.querySelectorAll('#lyrics-stage .lyr-line'));
  function renderLyrics() {
    var src = isRoman ? lyricSets.roman : lyricSets.native;
    lyrNodes.forEach(function (el, i) {
      el.textContent = src[i] || '';
      el.classList.toggle('is-active', i === activeLyr);
    });
  }
  renderLyrics();
  var romanBtn = document.getElementById('romanize-toggle');
  if (romanBtn) {
    romanBtn.addEventListener('click', function () {
      isRoman = !isRoman;
      romanBtn.setAttribute('aria-pressed', isRoman ? 'true' : 'false');
      renderLyrics();
    });
  }
  if (!reducedMotion) {
    window.setInterval(function () {
      if (lyricsVisible && !document.hidden) { activeLyr = (activeLyr + 1) % 4; renderLyrics(); }
    }, 2600);
  }

  // --- Fullscreen Lightbox (All 11 Real App Screenshots) ---
  var shots = [
    { src: './assets/images/home-dark.webp', cap: 'Home · OLED Dark Mode' },
    { src: './assets/images/home-light.webp', cap: 'Home · Porcelain Light Mode' },
    { src: './assets/images/nowplaying.webp', cap: 'Now Playing · Ambient Artwork' },
    { src: './assets/images/lyrics.webp', cap: 'Synced Lyrics · Real-Time' },
    { src: './assets/images/vibe-ai.webp', cap: 'Vibe AI · Personal DJ' },
    { src: './assets/images/charts.webp', cap: 'Live Global & Regional Charts' },
    { src: './assets/images/controls.webp', cap: 'Studio Controls · EQ & A–B Loop' },
    { src: './assets/images/audio-info.webp', cap: 'Verified Audio Info · 320 kbps' },
    { src: './assets/images/library-dark.webp', cap: 'Library · OLED Dark Mode' },
    { src: './assets/images/library-light.webp', cap: 'Library · Porcelain Light Mode' },
    { src: './assets/images/replay.webp', cap: 'Vibe Replay · Stats' }
  ];
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lb-img');
  var lbCap = document.getElementById('lb-cap');
  var lbIdx = 0;
  function showLb(i) {
    if (!lb || !lbImg || !lbCap) return;
    lbIdx = (i + shots.length) % shots.length;
    lbImg.src = shots[lbIdx].src;
    lbImg.alt = shots[lbIdx].cap;
    lbCap.textContent = shots[lbIdx].cap + ' (' + (lbIdx + 1) + '/' + shots.length + ')';
    lb.removeAttribute('hidden');
  }
  function closeLb() { if (lb) lb.setAttribute('hidden', ''); }
  document.querySelectorAll('[data-lightbox-idx]').forEach(function (el) {
    el.addEventListener('click', function () {
      showLb(parseInt(el.getAttribute('data-lightbox-idx') || '0', 10) || 0);
    });
  });
  var lbClose = document.getElementById('lb-close');
  var lbPrev = document.getElementById('lb-prev');
  var lbNext = document.getElementById('lb-next');
  if (lbClose) lbClose.addEventListener('click', closeLb);
  if (lbPrev) lbPrev.addEventListener('click', function () { showLb(lbIdx - 1); });
  if (lbNext) lbNext.addEventListener('click', function () { showLb(lbIdx + 1); });
  if (lb) lb.addEventListener('click', function (ev) { if (ev.target === lb) closeLb(); });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') { closeSheet(); closeLb(); }
    if (lb && !lb.hasAttribute('hidden')) {
      if (ev.key === 'ArrowLeft') showLb(lbIdx - 1);
      if (ev.key === 'ArrowRight') showLb(lbIdx + 1);
    }
  });

  // --- Copy SHA-256 with Copy ↔ Checkmark SVG Morph ---
  var copyBtn = document.getElementById('copy-uni-sha');
  if (copyBtn) {
    var icCopy = copyBtn.querySelector('.ic-copy');
    var icCheck = copyBtn.querySelector('.ic-check');
    var labelSpan = copyBtn.querySelector('span');
    copyBtn.addEventListener('click', function () {
      var code = document.getElementById('hub-sha');
      var txt = code ? code.textContent : '';
      if (!txt) return;
      var done = function () {
        if (icCopy) icCopy.setAttribute('hidden', '');
        if (icCheck) icCheck.removeAttribute('hidden');
        if (labelSpan) labelSpan.textContent = 'Copied';
        window.setTimeout(function () {
          if (icCopy) icCopy.removeAttribute('hidden');
          if (icCheck) icCheck.setAttribute('hidden', '');
          if (labelSpan) labelSpan.textContent = 'Copy SHA-256';
        }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(done).catch(done);
      } else {
        done();
      }
    });
  }

  // --- Shared Track Spotlight Card (?song=...&artist=...&id=...) — strictly sanitized via textContent ---
  var sharedCard = document.getElementById('shared-track-card');
  var sharedOpenBtn = document.getElementById('shared-open-app');
  var sharedDismissBtn = document.getElementById('shared-dismiss-btn');
  var sharedMetaVersion = null;
  var sharedMetaSize = null;
  function cleanSharedParam(v, maxLen) {
    return String(v || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLen);
  }
  function updateSharedMetaLine() {
    var noteEl = document.getElementById('shared-version-note');
    var labelEl = document.getElementById('shared-dl-label');
    if (noteEl && sharedMetaVersion && sharedMetaSize) {
      noteEl.textContent = 'v' + sharedMetaVersion + ' Universal APK • ' + sharedMetaSize + ' • Free & Ad-Free';
    }
    if (labelEl && sharedMetaVersion && sharedMetaSize) {
      labelEl.textContent = 'Download Vibe to Play Free · ' + sharedMetaSize;
    }
  }
  (function initSharedTrackCard() {
    if (!sharedCard || typeof URLSearchParams !== 'function') return;
    var params = new URLSearchParams(window.location.search);
    var songTitle = cleanSharedParam(params.get('song') || params.get('title'), 90);
    if (!songTitle) return;
    var artistName = cleanSharedParam(params.get('artist'), 80);
    var songId = cleanSharedParam(params.get('id'), 64);

    var titleEl = document.getElementById('shared-song-title');
    var artistEl = document.getElementById('shared-song-artist');
    if (titleEl) titleEl.textContent = songTitle;
    if (artistEl) artistEl.textContent = artistName || 'Shared on Vibe Music';
    if (sharedOpenBtn) {
      var q = [];
      if (songId) q.push('id=' + encodeURIComponent(songId));
      q.push('song=' + encodeURIComponent(songTitle));
      if (artistName) q.push('artist=' + encodeURIComponent(artistName));
      sharedOpenBtn.setAttribute('href', 'vibe://play?' + q.join('&'));
    }
    sharedCard.removeAttribute('hidden');
    document.title = songTitle + ' — Shared on Vibe';
    if (sharedDismissBtn) {
      sharedDismissBtn.addEventListener('click', function () {
        sharedCard.setAttribute('hidden', '');
      });
    }
  })();

  // --- Live Hydration from ./version.json (Universal ALWAYS on primary CTAs; ABIs strictly in #other-downloads) ---
  function setText(id, val) {
    var el = document.getElementById(id);
    if (el && val != null) el.textContent = String(val);
  }
  function fmtMb(n) {
    var x = Number(n);
    return Number.isFinite(x) && x > 0 ? x.toFixed(2) + ' MB' : '—';
  }
  fetch('./version.json', { cache: 'no-cache' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      if (!d || !d.latestVersionCode || !d.apks) return;
      var vName = d.versionName || '1.0';
      var vCode = d.latestVersionCode;
      var uni = d.apks.universal || { url: d.apkUrl, sha256: d.sha256, sizeMb: d.sizeMb };
      var arm64 = d.apks['arm64-v8a'];
      var v7a = d.apks['armeabi-v7a'];

      sharedMetaVersion = vName;
      sharedMetaSize = fmtMb(uni.sizeMb);
      updateSharedMetaLine();

      setText('hero-status', 'v' + vName + ' • Free • Zero Ads • Android 16+');
      setText('dl-version', 'v' + vName);
      setText('dl-code', 'Build ' + vCode);
      setText('dl-size', fmtMb(uni.sizeMb));
      setText('dl-sdk', (d.minSdk === 26 ? '8.0' : d.minSdk) + ' – ' + (d.targetSdk === 35 ? '15+' : d.targetSdk));
      setText('hub-sha', uni.sha256 || '');
      setText('hero-dl-label', 'Download for Android · ' + fmtMb(uni.sizeMb));

      if (uni.url) {
        document.querySelectorAll('.primary-dl-link').forEach(function (a) { a.setAttribute('href', uni.url); });
      }
      if (arm64) {
        setText('arm64-size', fmtMb(arm64.sizeMb));
        setText('arm64-sha', arm64.sha256);
        var a64 = document.getElementById('arm64-dl');
        if (a64 && arm64.url) a64.href = arm64.url;
      }
      if (v7a) {
        setText('v7a-size', fmtMb(v7a.sizeMb));
        setText('v7a-sha', v7a.sha256);
        var av7 = document.getElementById('v7a-dl');
        if (av7 && v7a.url) av7.href = v7a.url;
      }
      var list = document.getElementById('notes-list');
      if (list && Array.isArray(d.changelog) && d.changelog.length) {
        list.innerHTML = '';
        d.changelog.slice(0, 5).forEach(function (line) {
          var li = document.createElement('li');
          li.textContent = String(line);
          list.appendChild(li);
        });
      }
    })
    .catch(function () {});
})();
