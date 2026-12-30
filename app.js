/* Vibe 2027 — Tiny deferred controller (theme toggle, version.json sync, ABI switcher, copy SHA-256) */
(function () {
  'use strict';

  var root = document.documentElement;
  var themeMeta = document.getElementById('theme-color-meta');
  var themeBtn = document.getElementById('theme-toggle');

  function applyTheme(t) {
    root.setAttribute('data-theme', t);
    if (themeMeta) themeMeta.setAttribute('content', t === 'light' ? '#f5f5f7' : '#000000');
    try { localStorage.setItem('vibe-theme', t); } catch (e) {}
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      applyTheme(root.getAttribute('data-theme') === 'light' ? 'dark' : 'light');
    });
  }

  // Follow OS color-scheme live if the user has not explicitly picked a theme
  try {
    var mq = window.matchMedia('(prefers-color-scheme: light)');
    var onMq = function (ev) {
      if (!localStorage.getItem('vibe-theme')) applyTheme(ev.matches ? 'light' : 'dark');
    };
    if (mq.addEventListener) mq.addEventListener('change', onMq);
  } catch (e) {}

  // Scroll reveals that NEVER leave content hidden if observer is missing or skipped
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    reveals.forEach(function (el) { el.classList.add('pending'); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.remove('pending');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -24px 0px', threshold: 0.05 });
    reveals.forEach(function (el) { io.observe(el); });
    // Safety reveal fallback so fast jumps can never leave sections invisible
    window.setTimeout(function () {
      reveals.forEach(function (el) { el.classList.remove('pending'); });
    }, 900);
  }

  var state = {
    selectedAbi: 'universal',
    data: {
      latestVersionCode: 1,
      versionName: '1.0',
      minSdk: 26,
      targetSdk: 35,
      apkUrl: 'https://github.com/anandsudeep9430-btech-cse/vibe-releases/releases/latest/download/app-universal-release.apk',
      sha256: '244c438bbef4fa8d6a5a2e2b299edf33052423fd3b6f9a9cf22360262de6bb96',
      sizeMb: 13.53,
      apks: {
        'universal': {
          url: 'https://github.com/anandsudeep9430-btech-cse/vibe-releases/releases/latest/download/app-universal-release.apk',
          sha256: '244c438bbef4fa8d6a5a2e2b299edf33052423fd3b6f9a9cf22360262de6bb96',
          sizeMb: 13.53
        },
        'arm64-v8a': {
          url: 'https://github.com/anandsudeep9430-btech-cse/vibe-releases/releases/latest/download/app-arm64-v8a-release.apk',
          sha256: 'd67d9d0e85496169273a62cdd056fa903a6b085f97d46cbe9f4a114b660752dc',
          sizeMb: 5.93
        },
        'armeabi-v7a': {
          url: 'https://github.com/anandsudeep9430-btech-cse/vibe-releases/releases/latest/download/app-armeabi-v7a-release.apk',
          sha256: '6b0c3782f48805c5e4a0d3bb4f92bbb790eef480dc19e9c3288d17cb54a163b6',
          sizeMb: 4.96
        }
      }
    }
  };

  function setText(id, val) {
    var el = document.getElementById(id);
    if (el && val != null) el.textContent = String(val);
  }

  function formatMb(n) {
    var num = Number(n);
    return Number.isFinite(num) && num > 0 ? num.toFixed(2) + ' MB' : '—';
  }

  function abiLabel(abi) {
    if (abi === 'arm64-v8a') return 'arm64-v8a APK';
    if (abi === 'armeabi-v7a') return 'armeabi-v7a APK';
    return 'Universal APK';
  }

  function sdkLabel(minSdk, targetSdk) {
    var map = { 26: '8.0', 34: '14', 35: '15', 36: '16', 37: '17' };
    return 'Android ' + (map[minSdk] || minSdk) + '–' + (map[targetSdk] || targetSdk);
  }

  function renderAbi() {
    var d = state.data;
    var asset = (d.apks && d.apks[state.selectedAbi]) || {
      url: d.apkUrl,
      sha256: d.sha256,
      sizeMb: d.sizeMb
    };
    setText('sec-size', formatMb(asset.sizeMb));
    setText('sec-sha', asset.sha256 || '');
    setText('meta-size', formatMb(asset.sizeMb));
    setText('meta-abi', abiLabel(state.selectedAbi));
    var heroDl = document.getElementById('hero-download');
    var abiDl = document.getElementById('abi-download');
    if (heroDl && asset.url) heroDl.setAttribute('href', asset.url);
    if (abiDl && asset.url) abiDl.setAttribute('href', asset.url);

    document.querySelectorAll('.abi-pill').forEach(function (btn) {
      var active = btn.getAttribute('data-abi') === state.selectedAbi;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }

  function renderRelease(d) {
    state.data = d;
    setText('meta-version', 'v' + (d.versionName || '1.0'));
    setText('rel-version', 'v' + (d.versionName || '1.0'));
    setText('rel-code', 'Build ' + (d.latestVersionCode || 1));
    setText('sec-sdk', sdkLabel(d.minSdk || 26, d.targetSdk || 35));
    var list = document.getElementById('changelog-list');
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

  document.querySelectorAll('.abi-pill').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var abi = btn.getAttribute('data-abi');
      if (abi) {
        state.selectedAbi = abi;
        renderAbi();
      }
    });
  });

  var copyBtn = document.getElementById('copy-sha');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var shaEl = document.getElementById('sec-sha');
      var txt = shaEl ? shaEl.textContent : '';
      if (!txt) return;
      var done = function () {
        copyBtn.textContent = 'Copied';
        window.setTimeout(function () { copyBtn.textContent = 'Copy'; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(done).catch(done);
      } else {
        done();
      }
    });
  }

  // Live single source of truth from version.json (matches VibeUpdateManager.kt exactly)
  fetch('./version.json', { cache: 'no-cache' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (json) {
      if (json && json.latestVersionCode && json.apks) renderRelease(json);
    })
    .catch(function () {});
})();
