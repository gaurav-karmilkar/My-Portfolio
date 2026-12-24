/* ============================================================
   GK PORTFOLIO — SESSION LOADING OVERLAY CONTROLLER
   Self-contained: zero flash, once per session, 99% hold -> 100% exit,
   5s hard failsafe, scroll lock/restore, prefers-reduced-motion aware.
   ============================================================ */
(function () {
  'use strict';

  var STORAGE_KEY = 'gk_portfolio_loader_seen';
  var WORD_DURATION_MS = 650;
  var TOTAL_WORDS_MS = WORD_DURATION_MS * 4; // 2600ms
  var FORCE_EXIT_MS = 5000;
  var EXIT_TRANSITION_MS = 820;
  var REDUCED_EXIT_MS = 400;

  var WORDS = [
    { text: 'Code', style: 'bold' },
    { text: 'Design', style: 'light' },
    { text: 'Build', style: 'bold' },
    { text: 'Deploy', style: 'light' }
  ];

  // 1. Show only once per browser session (safe fallback if storage is blocked)
  try {
    if (window.sessionStorage && window.sessionStorage.getItem(STORAGE_KEY) === '1') {
      return;
    }
  } catch (_) {
    // Continue normally if sessionStorage is unavailable
  }

  var root = document.documentElement;
  var body = document.body;
  if (!body) return;

  var reducedMotion = false;
  try {
    reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (_) {
    reducedMotion = false;
  }

  // 2. Lock scrolling immediately (blocks both native scroll and Lenis wheel/touch)
  root.classList.add('gk-loader-lock');

  var SCROLL_KEYS = {
    ArrowUp: true,
    ArrowDown: true,
    PageUp: true,
    PageDown: true,
    Home: true,
    End: true,
    Space: true,
    ' ': true
  };

  function blockScrollEvent(e) {
    e.preventDefault();
    e.stopImmediatePropagation();
  }

  function blockScrollKey(e) {
    if (SCROLL_KEYS[e.key] || SCROLL_KEYS[e.code]) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }

  window.addEventListener('wheel', blockScrollEvent, { passive: false, capture: true });
  window.addEventListener('touchmove', blockScrollEvent, { passive: false, capture: true });
  window.addEventListener('keydown', blockScrollKey, { passive: false, capture: true });

  // 3. Build & mount overlay synchronously before page content is parsed (zero flash)
  var overlay = document.createElement('div');
  overlay.id = 'gk-page-loader';
  overlay.setAttribute('role', 'status');
  overlay.setAttribute('aria-live', 'polite');
  overlay.setAttribute('aria-label', 'Loading portfolio');

  overlay.innerHTML =
    '<div class="gk-loader-spacer" aria-hidden="true"></div>' +
    '<div class="gk-loader-stage">' +
      '<div class="gk-loader-mask">' +
        '<span class="gk-loader-word gk-loader-word--bold" id="gkLoaderWord"></span>' +
      '</div>' +
    '</div>' +
    '<div class="gk-loader-bottom">' +
      '<div class="gk-loader-meta">' +
        '<span class="gk-loader-percent" id="gkLoaderPercent">0%</span>' +
      '</div>' +
      '<div class="gk-loader-track" aria-hidden="true">' +
        '<div class="gk-loader-fill" id="gkLoaderFill"></div>' +
      '</div>' +
    '</div>';

  body.insertBefore(overlay, body.firstChild);

  var wordEl = overlay.querySelector('#gkLoaderWord');
  var percentEl = overlay.querySelector('#gkLoaderPercent');
  var fillEl = overlay.querySelector('#gkLoaderFill');

  // 4. State tracking
  var startTime = performance.now();
  var wordsDone = false;
  var pageReady = false;
  var exiting = false;
  var rafId = null;
  var timers = [];

  function setProgress(pct) {
    var clamped = Math.max(0, Math.min(100, Math.round(pct)));
    if (percentEl) percentEl.textContent = clamped + '%';
    if (fillEl) fillEl.style.transform = 'scaleX(' + (clamped / 100).toFixed(4) + ')';
  }

  function showWord(index) {
    if (!wordEl || exiting) return;
    var item = WORDS[index];
    if (!item) return;

    wordEl.className = 'gk-loader-word gk-loader-word--' + item.style;
    wordEl.textContent = item.text;

    if (!reducedMotion) {
      // Trigger mask slide-up cleanly for each word
      void wordEl.offsetWidth;
      wordEl.classList.add('gk-loader-word-in');
    }
  }

  function unlockScroll() {
    root.classList.remove('gk-loader-lock');
    window.removeEventListener('wheel', blockScrollEvent, true);
    window.removeEventListener('touchmove', blockScrollEvent, true);
    window.removeEventListener('keydown', blockScrollKey, true);
  }

  function finishAndExit() {
    if (exiting) return;
    exiting = true;

    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    for (var i = 0; i < timers.length; i++) {
      clearTimeout(timers[i]);
    }
    timers.length = 0;

    setProgress(100);

    try {
      if (window.sessionStorage) {
        window.sessionStorage.setItem(STORAGE_KEY, '1');
      }
    } catch (_) {
      // Ignore storage errors
    }

    // Brief beat at 100% so the user sees completion, then slide up & away
    setTimeout(function () {
      overlay.classList.add('gk-loader-exiting');
      var cleanupMs = reducedMotion ? REDUCED_EXIT_MS : EXIT_TRANSITION_MS;
      setTimeout(function () {
        unlockScroll();
        if (overlay.parentNode) {
          overlay.parentNode.removeChild(overlay);
        }
      }, cleanupMs);
    }, reducedMotion ? 80 : 120);
  }

  function tryExit() {
    if (!exiting && wordsDone && pageReady) {
      finishAndExit();
    }
  }

  // 5. Track page + fonts + optional dynamic data readiness
  var windowLoaded = document.readyState === 'complete';
  var fontsReady = !(document.fonts && document.fonts.ready);
  var dataReady = !window.__gkLoaderDataPromise;

  function evaluateReadiness() {
    if (windowLoaded && fontsReady && dataReady) {
      pageReady = true;
      tryExit();
    }
  }

  if (!windowLoaded) {
    window.addEventListener('load', function () {
      windowLoaded = true;
      evaluateReadiness();
    }, { once: true });
  }

  if (!fontsReady) {
    document.fonts.ready.then(
      function () {
        fontsReady = true;
        evaluateReadiness();
      },
      function () {
        fontsReady = true;
        evaluateReadiness();
      }
    );
  }

  if (!dataReady && window.__gkLoaderDataPromise && typeof window.__gkLoaderDataPromise.then === 'function') {
    window.__gkLoaderDataPromise.then(
      function () {
        dataReady = true;
        evaluateReadiness();
      },
      function () {
        dataReady = true;
        evaluateReadiness();
      }
    );
  }

  // Optional custom event hook for future dynamic fetches
  window.addEventListener('gk-loader:ready', function () {
    dataReady = true;
    evaluateReadiness();
  }, { once: true });

  evaluateReadiness();

  // 6. Schedule 4-word sequence once (650ms each = 2600ms total)
  showWord(0);
  for (var w = 1; w < WORDS.length; w++) {
    (function (idx) {
      timers.push(setTimeout(function () {
        showWord(idx);
      }, idx * WORD_DURATION_MS));
    })(w);
  }

  timers.push(setTimeout(function () {
    wordsDone = true;
    setProgress(99);
    tryExit();
  }, TOTAL_WORDS_MS));

  // 7. Smooth progress bar & counter 0% -> 99% (holds at 99% until ready)
  function tickProgress(now) {
    if (exiting) return;
    var elapsed = now - startTime;
    var ratio = Math.min(1, elapsed / TOTAL_WORDS_MS);
    // Smooth ease-out curve reaching 99% at 2.6s and holding there until ready
    var eased = 1 - Math.pow(1 - ratio, 2.2);
    var pct = Math.min(99, Math.floor(eased * 99));
    setProgress(pct);

    if (ratio < 1) {
      rafId = requestAnimationFrame(tickProgress);
    } else {
      setProgress(99);
      rafId = null;
    }
  }
  rafId = requestAnimationFrame(tickProgress);

  // 8. Hard 5-second failsafe so loader can never get stuck
  timers.push(setTimeout(function () {
    finishAndExit();
  }, FORCE_EXIT_MS));
})();
