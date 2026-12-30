/* Vibe 2027 — Zero-lag controller (View Transitions, Scroll Choreography, DSP Canvas, AI/Lyrics, Lightbox, Live JSON) */
(function () {
  'use strict';

  var root = document.documentElement;
  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js-ready');

  // --- Theme toggle with View Transitions API + smooth fallback ---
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

  function applyTheme(t, withTransition) {
    var commit = function () {
      root.dataset.theme = t;
      if (themeMeta) themeMeta.setAttribute('content', t === 'light' ? '#F5F6FA' : '#000000');
      try { localStorage.setItem('vibe-theme', t); } catch (e) {}
      setMiniTheme(t);
    };
    if (withTransition && !reducedMotion && typeof document.startViewTransition === 'function') {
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

  // --- Mobile sheet menu (Escape + backdrop close) ---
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

  // --- Passive rAF scroll progress fallback ---
  var progBar = document.getElementById('scroll-progress');
  var supportsCssScroll = window.CSS && CSS.supports && CSS.supports('animation-timeline: scroll()');
  var scrollTick = false;
  function updateScrollProgress() {
    scrollTick = false;
    if (!progBar || supportsCssScroll) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var frac = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    progBar.style.transform = 'scaleX(' + frac.toFixed(4) + ')';
  }
  window.addEventListener('scroll', function () {
    if (!scrollTick) {
      scrollTick = true;
      window.requestAnimationFrame(updateScrollProgress);
    }
    sweepReveals();
  }, { passive: true });

  // --- Fail-safe scroll reveal choreography (never leaves any section stuck at opacity 0) ---
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  function sweepReveals() {
    var vh = window.innerHeight || 900;
    reveals.forEach(function (el) {
      if (el.classList.contains('is-visible')) return;
      var rect = el.getBoundingClientRect();
      if (rect.top < vh * 1.12 || rect.bottom < 0) el.classList.add('is-visible');
    });
  }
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
    }, 1200);
  }

  // --- Desktop pointer-reactive hero tilt & bento radial sheen ---
  var tiltPhone = document.getElementById('tilt-phone');
  var heroStage = document.getElementById('hero-stage');
  if (!reducedMotion && heroStage && tiltPhone && window.matchMedia('(hover: hover)').matches) {
    heroStage.addEventListener('pointermove', function (ev) {
      var r = heroStage.getBoundingClientRect();
      var x = ((ev.clientX - r.left) / r.width - 0.5) * 14;
      var y = ((ev.clientY - r.top) / r.height - 0.5) * -10;
      tiltPhone.classList.add('is-paused');
      tiltPhone.style.transform = 'rotateY(' + x.toFixed(2) + 'deg) rotateX(' + y.toFixed(2) + 'deg)';
    }, { passive: true });
    heroStage.addEventListener('pointerleave', function () {
      tiltPhone.style.transform = '';
      tiltPhone.classList.remove('is-paused');
    });
  }
  if (window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.sheen-card').forEach(function (card) {
      card.addEventListener('pointermove', function (ev) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (ev.clientX - r.left).toFixed(0) + 'px');
        card.style.setProperty('--my', (ev.clientY - r.top).toFixed(0) + 'px');
      }, { passive: true });
    });
  }

  // --- Pause hero HUD / AI orb / DSP canvas automatically when offscreen or tab hidden ---
  var heroHud = document.getElementById('hero-hud');
  var aiOrbWrap = document.getElementById('ai-orb-wrap');
  var dspCanvas = document.getElementById('dsp-canvas');
  var dspVisible = false;
  var lyricsVisible = false;

  if ('IntersectionObserver' in window) {
    var pauseObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var t = entry.target;
        if (t === tiltPhone && heroHud) {
          heroHud.classList.toggle('is-paused', !entry.isIntersecting || document.hidden);
          tiltPhone.classList.toggle('is-paused', !entry.isIntersecting || document.hidden);
        }
        if (t === aiOrbWrap) aiOrbWrap.classList.toggle('is-paused', !entry.isIntersecting || document.hidden);
        if (t === dspCanvas) {
          dspVisible = entry.isIntersecting;
          if (dspVisible && !document.hidden) startDspLoop();
        }
        if (t.id === 'lyrics-stage') lyricsVisible = entry.isIntersecting;
      });
    }, { threshold: 0.05 });
    if (tiltPhone) pauseObs.observe(tiltPhone);
    if (aiOrbWrap) pauseObs.observe(aiOrbWrap);
    if (dspCanvas) pauseObs.observe(dspCanvas);
    var lyrEl = document.getElementById('lyrics-stage');
    if (lyrEl) pauseObs.observe(lyrEl);
  }
  document.addEventListener('visibilitychange', function () {
    if (heroHud) heroHud.classList.toggle('is-paused', document.hidden);
    if (aiOrbWrap) aiOrbWrap.classList.toggle('is-paused', document.hidden);
    if (!document.hidden && dspVisible) startDspLoop();
  });

  // --- Highlights horizontal reel + dots ---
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
    var reelTick = false;
    reelTrack.addEventListener('scroll', function () {
      if (reelTick) return;
      reelTick = true;
      window.requestAnimationFrame(function () {
        reelTick = false;
        var mid = reelTrack.scrollLeft + reelTrack.clientWidth * 0.35;
        var best = 0;
        var bestDist = Infinity;
        reelCards.forEach(function (c, i) {
          var dist = Math.abs((c.offsetLeft - reelTrack.offsetLeft) - mid + c.clientWidth * 0.35);
          if (dist < bestDist) { bestDist = dist; best = i; }
        });
        dots.forEach(function (d, i) { d.classList.toggle('active', i === best); });
      });
    }, { passive: true });
    var rPrev = document.getElementById('reel-prev');
    var rNext = document.getElementById('reel-next');
    if (rPrev) rPrev.addEventListener('click', function () { reelTrack.scrollBy({ left: -420, behavior: 'smooth' }); });
    if (rNext) rNext.addEventListener('click', function () { reelTrack.scrollBy({ left: 420, behavior: 'smooth' }); });
  }

  // --- On-demand 60fps Intro Video ---
  var introVideo = document.getElementById('intro-video');
  var playBtn = document.getElementById('video-play-btn');
  if (introVideo && playBtn) {
    playBtn.addEventListener('click', function () {
      introVideo.setAttribute('controls', 'controls');
      playBtn.classList.add('is-hidden');
      var p = introVideo.play();
      if (p && typeof p.catch === 'function') p.catch(function () {});
    });
    introVideo.addEventListener('ended', function () {
      playBtn.classList.remove('is-hidden');
      introVideo.removeAttribute('controls');
    });
  }

  // --- Acoustic Deep-Dive Interactive DSP Spectrum Canvas ---
  var dspProfiles = {
    atmos: {
      title: 'Spatial Atmos 3D',
      desc: 'Wider soundstage with virtualized height depth and crystal-clear vocal anchoring.',
      curve: [0.58, 0.62, 0.56, 0.50, 0.55, 0.64, 0.72, 0.66, 0.62, 0.70, 0.78, 0.72, 0.64, 0.58, 0.68, 0.74, 0.62, 0.54]
    },
    eq: {
      title: 'Studio 5-Band EQ',
      desc: 'Sculpt 60 Hz sub, 230 Hz warmth, 910 Hz vocals, 3.6 kHz presence, and 14 kHz air.',
      curve: [0.68, 0.60, 0.44, 0.36, 0.48, 0.66, 0.78, 0.62, 0.46, 0.42, 0.58, 0.74, 0.80, 0.64, 0.52, 0.66, 0.72, 0.58]
    },
    bass: {
      title: 'Dynamic Bass Boost',
      desc: 'Deep low-end punch with soft-knee limiting so kicks hit tight with zero clipping.',
      curve: [0.96, 0.92, 0.84, 0.72, 0.58, 0.46, 0.42, 0.40, 0.38, 0.36, 0.38, 0.40, 0.42, 0.44, 0.42, 0.40, 0.38, 0.34]
    },
    check: {
      title: 'Sound Check Normalization',
      desc: 'Balances loudness across older masters and modern hits without crushing dynamics.',
      curve: [0.56, 0.58, 0.56, 0.58, 0.57, 0.59, 0.58, 0.56, 0.58, 0.57, 0.59, 0.58, 0.56, 0.58, 0.57, 0.58, 0.56, 0.55]
    },
    automix: {
      title: 'AutoMix Equal-Power Crossfade',
      desc: 'Gapless dual-deck transitions that glide between songs seamlessly.',
      curve: [0.22, 0.30, 0.40, 0.52, 0.62, 0.70, 0.78, 0.84, 0.86, 0.86, 0.84, 0.78, 0.70, 0.62, 0.52, 0.40, 0.30, 0.22]
    }
  };
  var currentDsp = 'atmos';
  var dspCurrent = dspProfiles.atmos.curve.slice();
  var dspTarget = dspProfiles.atmos.curve.slice();
  var dspRaf = 0;
  var dspPhase = 0;

  function drawDspFrame() {
    dspRaf = 0;
    if (!dspCanvas) return;
    var ctx = dspCanvas.getContext('2d');
    if (!ctx) return;
    var W = dspCanvas.width;
    var H = dspCanvas.height;
    ctx.clearRect(0, 0, W, H);
    dspPhase += 0.045;

    // Smooth morph
    for (var i = 0; i < dspCurrent.length; i++) {
      dspCurrent[i] += (dspTarget[i] - dspCurrent[i]) * 0.12;
    }

    var n = dspCurrent.length;
    var gap = 14;
    var barW = (W - gap * (n - 1)) / n;
    var grad = ctx.createLinearGradient(0, H, 0, 0);
    grad.addColorStop(0, '#7B61FF');
    grad.addColorStop(0.55, '#A78FFF');
    grad.addColorStop(1, '#5CE1E6');

    ctx.fillStyle = grad;
    for (var j = 0; j < n; j++) {
      var wobble = reducedMotion ? 0 : Math.sin(dspPhase + j * 0.65) * 0.08;
      var amp = Math.max(0.10, Math.min(0.98, dspCurrent[j] + wobble));
      var bh = amp * (H - 36);
      var x = j * (barW + gap);
      var y = H - bh - 10;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, barW, bh, 8);
      else ctx.rect(x, y, barW, bh);
      ctx.fill();
    }

    // Subtle EQ spline curve overlay
    ctx.strokeStyle = 'rgba(255,255,255,0.62)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (var k = 0; k < n; k++) {
      var cx = k * (barW + gap) + barW * 0.5;
      var cy = H - dspCurrent[k] * (H - 36) - 10;
      if (k === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    }
    ctx.stroke();

    if (dspVisible && !document.hidden && !reducedMotion) {
      dspRaf = window.requestAnimationFrame(drawDspFrame);
    }
  }
  function startDspLoop() {
    if (!dspRaf && dspCanvas) dspRaf = window.requestAnimationFrame(drawDspFrame);
  }
  drawDspFrame();

  document.querySelectorAll('[data-dsp]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var mode = btn.getAttribute('data-dsp');
      var prof = dspProfiles[mode];
      if (!prof) return;
      currentDsp = mode;
      dspTarget = prof.curve.slice();
      var titleEl = document.getElementById('dsp-title');
      var descEl = document.getElementById('dsp-desc');
      if (titleEl) titleEl.textContent = prof.title;
      if (descEl) descEl.textContent = prof.desc;
      document.querySelectorAll('[data-dsp]').forEach(function (b) {
        var on = b.getAttribute('data-dsp') === currentDsp;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      startDspLoop();
    });
  });

  // --- Vibe AI Interactive Prompt Preview ---
  var aiResponses = {
    lofi: { step: 'Vibe AI · Mood Mix Ready', reply: 'Queued 24 slowed reverb & midnight lo-fi tracks • Bass +22% • Sleep timer standby.' },
    workout: { step: 'Vibe AI · Energy Boost Active', reply: 'Built 140 BPM high-energy mix • Bass Boost 45% • Gapless AutoMix enabled.' },
    hum: { step: 'Vibe AI · Acoustic Fingerprint', reply: 'Listening via mic… Matched track in 2.1s with synced lyrics and 320 kbps stream ready.' },
    queue: { step: 'Vibe AI · Queue Optimized', reply: 'Removed 3 duplicates, preserved your pinned tracks, and smoothed key transitions.' }
  };
  document.querySelectorAll('[data-ai]').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var k = chip.getAttribute('data-ai');
      var r = aiResponses[k];
      if (!r) return;
      document.querySelectorAll('[data-ai]').forEach(function (c) { c.classList.toggle('active', c === chip); });
      var stepEl = document.getElementById('ai-action');
      var replyEl = document.getElementById('ai-reply');
      if (stepEl) stepEl.textContent = r.step;
      if (replyEl) replyEl.textContent = r.reply;
    });
  });

  // --- Synced Lyrics Interactive Preview + Romanization Toggle ---
  var lyricSets = {
    native: [
      'केसरिया तेरा इश्क़ है पिया',
      'रंग जाऊँ जो मैं हाथ लगाऊँ',
      'दिन बीते सारा तेरी फ़िक्र में',
      'रैन सारी तेरी खैर मनाऊँ'
    ],
    roman: [
      'Kesariya tera ishq hai piya',
      'Rang jaaun jo main haath lagaaun',
      'Din beete saara teri fikr mein',
      'Rain saari teri khair manaau'
    ]
  };
  var isRoman = false;
  var activeLyrIdx = 0;
  var lyrNodes = Array.prototype.slice.call(document.querySelectorAll('#lyrics-stage .lyr-line'));
  function renderLyrics() {
    var lines = isRoman ? lyricSets.roman : lyricSets.native;
    lyrNodes.forEach(function (node, idx) {
      node.textContent = lines[idx] || '';
      node.classList.toggle('is-active', idx === activeLyrIdx);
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
      if (lyricsVisible && !document.hidden) {
        activeLyrIdx = (activeLyrIdx + 1) % 4;
        renderLyrics();
      }
    }, 2600);
  }

  // --- Fullscreen Lightbox for all 11 screenshots ---
  var shots = [
    { src: './assets/images/home-dark.webp', cap: 'Home · OLED Dark Mode' },
    { src: './assets/images/home-light.webp', cap: 'Home · Porcelain Light Mode' },
    { src: './assets/images/nowplaying.webp', cap: 'Now Playing · Ambient Artwork & Live Waveform' },
    { src: './assets/images/lyrics.webp', cap: 'Synced Lyrics · Real-Time Line-by-Line' },
    { src: './assets/images/vibe-ai.webp', cap: 'Vibe AI · Personal DJ & Autopilot' },
    { src: './assets/images/charts.webp', cap: 'Real-Time Charts · Trending & New Releases' },
    { src: './assets/images/controls.webp', cap: 'Studio Controls · EQ, Bass, Speed & A–B Loop' },
    { src: './assets/images/audio-info.webp', cap: 'Verified Audio Info · 320 kbps & Cache' },
    { src: './assets/images/library-dark.webp', cap: 'Library · OLED Dark Mode' },
    { src: './assets/images/library-light.webp', cap: 'Library · Porcelain Light Mode' },
    { src: './assets/images/replay.webp', cap: 'Vibe Replay · Listening Stats & Highlights' }
  ];
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lb-img');
  var lbCap = document.getElementById('lb-cap');
  var lbIdx = 0;
  function showLb(idx) {
    if (!lb || !lbImg || !lbCap) return;
    lbIdx = (idx + shots.length) % shots.length;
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

  // --- Live Release Data Hydration (version.json = VibeUpdateManager.kt contract; config.json preserved untouched) ---
  var releaseState = {
    abi: 'arm64-v8a',
    data: {
      latestVersionCode: 1,
      versionName: '1.0',
      minSdk: 26,
      targetSdk: 35,
      apkUrl: 'https://github.com/anandsudeep9430-btech-cse/vibe-releases/releases/latest/download/app-universal-release.apk',
      sha256: '244c438bbef4fa8d6a5a2e2b299edf33052423fd3b6f9a9cf22360262de6bb96',
      sizeMb: 13.53,
      apks: {
        'arm64-v8a': {
          url: 'https://github.com/anandsudeep9430-btech-cse/vibe-releases/releases/latest/download/app-arm64-v8a-release.apk',
          sha256: 'd67d9d0e85496169273a62cdd056fa903a6b085f97d46cbe9f4a114b660752dc',
          sizeMb: 5.93
        },
        'armeabi-v7a': {
          url: 'https://github.com/anandsudeep9430-btech-cse/vibe-releases/releases/latest/download/app-armeabi-v7a-release.apk',
          sha256: '6b0c3782f48805c5e4a0d3bb4f92bbb790eef480dc19e9c3288d17cb54a163b6',
          sizeMb: 4.96
        },
        'universal': {
          url: 'https://github.com/anandsudeep9430-btech-cse/vibe-releases/releases/latest/download/app-universal-release.apk',
          sha256: '244c438bbef4fa8d6a5a2e2b299edf33052423fd3b6f9a9cf22360262de6bb96',
          sizeMb: 13.53
        }
      }
    }
  };
  function setText(id, v) {
    var el = document.getElementById(id);
    if (el && v != null) el.textContent = String(v);
  }
  function fmtMb(n) {
    var num = Number(n);
    return Number.isFinite(num) && num > 0 ? num.toFixed(2) + ' MB' : '—';
  }
  function renderAbi() {
    var d = releaseState.data;
    var asset = (d.apks && d.apks[releaseState.abi]) || { url: d.apkUrl, sha256: d.sha256, sizeMb: d.sizeMb };
    setText('dl-size', fmtMb(asset.sizeMb));
    setText('hub-sha', asset.sha256 || '');
    setText('hero-dl-text', 'Download for Android · ' + fmtMb(asset.sizeMb));
    var heroDl = document.getElementById('hero-dl-cta');
    var hubDl = document.getElementById('hub-dl-btn');
    if (heroDl && asset.url) heroDl.href = asset.url;
    if (hubDl && asset.url) hubDl.href = asset.url;
    document.querySelectorAll('.abi-tab').forEach(function (t) {
      var on = t.getAttribute('data-abi') === releaseState.abi;
      t.classList.toggle('active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }
  function renderRelease(d) {
    releaseState.data = d;
    var vName = d.versionName || '1.0';
    var vCode = d.latestVersionCode || 1;
    setText('hero-status', 'Vibe v' + vName + ' • Free • Zero Ads • Android 16+ Ready');
    setText('dl-version', 'v' + vName + ' (Build ' + vCode + ')');
    setText('notes-title', 'Release v' + vName);
    setText('dl-sdk', (d.minSdk === 26 ? '8.0' : d.minSdk) + ' – ' + (d.targetSdk === 35 ? '15+' : d.targetSdk));
    var list = document.getElementById('notes-list');
    if (list && Array.isArray(d.changelog) && d.changelog.length) {
      list.innerHTML = '';
      d.changelog.slice(0, 5).forEach(function (line) {
        var li = document.createElement('li');
        li.textContent = String(line);
        list.appendChild(li);
      });
    }
    renderAbi();
  }
  document.querySelectorAll('.abi-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      var abi = tab.getAttribute('data-abi');
      if (abi) { releaseState.abi = abi; renderAbi(); }
    });
  });

  function wireCopy(btnId, getText, defaultLabel, doneLabel) {
    var btn = document.getElementById(btnId);
    if (!btn) return;
    btn.addEventListener('click', function () {
      var txt = getText();
      if (!txt) return;
      var finish = function () {
        btn.textContent = doneLabel;
        window.setTimeout(function () { btn.textContent = defaultLabel; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(finish).catch(finish);
      } else {
        finish();
      }
    });
  }
  wireCopy('copy-sha', function () {
    var el = document.getElementById('hub-sha');
    return el ? el.textContent : '';
  }, 'Copy SHA-256', 'Copied ✓');
  wireCopy('copy-email', function () {
    var el = document.getElementById('copy-email');
    return el ? (el.getAttribute('data-email') || '') : '';
  }, 'Copy Email', 'Copied ✓');

  // Hydrate live from ./version.json (VibeUpdateManager.kt feed)
  fetch('./version.json', { cache: 'no-cache' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) { if (j && j.latestVersionCode && j.apks) renderRelease(j); })
    .catch(function () {});
})();
