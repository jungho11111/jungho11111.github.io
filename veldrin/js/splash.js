/* ═══════════════════════════════════════════════════════════════
   VELDRIN KNIGHTS — Splash / Logo Loading Screen controller
   Real preload of the page's key assets with a smooth antique-gold
   progress bar, a crisp minimum display time, a ~200ms hold at
   100%, a 0.55s cross-fade into the title screen, and a 5s
   fail-safe so a slow network can never trap the user on loading.
   ═══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  var doc = global.document;
  var splash = doc.getElementById('splash');

  var MIN_MS = 1300;      // minimum on-screen time so the logo & bar are genuinely seen
  var HOLD_MS = 200;      // pause at 100%
  var FADE_MS = 550;      // cross-fade out
  var FAILSAFE_MS = 5000; // hard ceiling — never lock the user on loading

  function now() {
    return (global.performance && typeof global.performance.now === 'function')
      ? global.performance.now()
      : Date.now();
  }

  function setDone(extra) {
    var info = extra || {};
    var state = global.__veldrinSplash || (global.__veldrinSplash = {});
    state.done = true;
    if (info.startedAt != null) state.startedAt = info.startedAt;
    if (info.readyAt != null) state.readyAt = info.readyAt;
    if (info.fadeAt != null) state.fadeAt = info.fadeAt;
    if (info.doneAt != null) state.doneAt = info.doneAt;
    if (info.failsafe != null) state.failsafe = info.failsafe;
    var v = global.__veldrin;
    if (v) { v.splashDone = true; v.ready = true; }
  }

  // Defensive: if the splash markup is missing, behave as "already done".
  if (!splash) {
    global.__veldrinSplash = { done: true };
    if (global.__veldrin) { global.__veldrin.splashDone = true; global.__veldrin.ready = true; }
    return;
  }

  var bar = doc.getElementById('splashBar');
  var fill = doc.getElementById('splashFill');
  var spark = doc.getElementById('splashSpark');
  var pctEl = doc.getElementById('splashPercent');
  var statusEl = doc.getElementById('splashStatus');
  var readyText = splash.getAttribute('data-ready-text') || 'Ready';

  var startedAt = now();
  global.__veldrinSplash = { done: false, startedAt: startedAt, readyAt: 0, fadeAt: 0, doneAt: 0, failsafe: false };

  // Tiny pause/resume control (used by QA to freeze a real mid-loading frame for a
  // slow full-page screenshot; the timers shift so the minimum-time logic stays exact).
  var paused = false;
  var pauseStart = 0;
  function pauseSplash() {
    if (paused || removed) return false;
    paused = true;
    pauseStart = now();
    return true;
  }
  function resumeSplash() {
    if (!paused) return false;
    var d = now() - pauseStart;
    paused = false;
    startedAt += d;
    prevT += d;
    global.__veldrinSplash.startedAt = startedAt;
    return true;
  }
  global.__veldrinSplash.pause = pauseSplash;
  global.__veldrinSplash.resume = resumeSplash;

  /* ── not skippable: the loading screen absorbs all input until the fade ends ──
     The title layer behind it is made inert (non-interactive, unfocusable, hidden from
     assistive tech) and stays that way through the cross-fade, then is restored.
     Pointer / touch / click events are swallowed at window capture so nothing
     behind the splash (GAME START, Google, GLOBAL-1, ⚙, WebAudio unlock) ever fires. */
  var stage = doc.getElementById('stage');
  var stagePrevAriaHidden = null;
  var stagePrevPointer = '';
  if (stage) {
    try { stage.inert = true; } catch (e) { /* ignore */ }
    stage.setAttribute('inert', '');
    stagePrevAriaHidden = stage.getAttribute('aria-hidden');
    stage.setAttribute('aria-hidden', 'true');
    stagePrevPointer = stage.style.pointerEvents;
    stage.style.pointerEvents = 'none';
  }

  var POINTER_EVENTS = ['pointerdown', 'pointerup', 'pointermove', 'pointercancel', 'mousedown', 'mouseup',
    'touchstart', 'touchend', 'touchmove', 'touchcancel', 'click', 'dblclick', 'auxclick', 'contextmenu', 'gesturestart'];
  function shieldPointer(e) {
    e.stopImmediatePropagation();
    e.stopPropagation();
    if (e.cancelable) e.preventDefault();
  }
  function shieldKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return; // never interfere with browser shortcuts
    var k = e.key || '';
    if (k === 'Enter' || k === ' ' || k === 'Spacebar' || k === 'Escape' || k === 'Esc' || k === 'Tab' || k.indexOf('Arrow') === 0) {
      e.stopImmediatePropagation();
      e.stopPropagation();
      if (e.cancelable) e.preventDefault();
    }
  }
  for (var pi = 0; pi < POINTER_EVENTS.length; pi++) {
    global.addEventListener(POINTER_EVENTS[pi], shieldPointer, { capture: true, passive: false });
  }
  global.addEventListener('keydown', shieldKey, true);
  global.addEventListener('keypress', shieldKey, true);
  global.addEventListener('keyup', shieldKey, true);

  function unshield() {
    for (var i = 0; i < POINTER_EVENTS.length; i++) {
      global.removeEventListener(POINTER_EVENTS[i], shieldPointer, { capture: true });
    }
    global.removeEventListener('keydown', shieldKey, true);
    global.removeEventListener('keypress', shieldKey, true);
    global.removeEventListener('keyup', shieldKey, true);
    if (stage) {
      try { stage.inert = false; } catch (e) { /* ignore */ }
      stage.removeAttribute('inert');
      if (stagePrevAriaHidden === null) stage.removeAttribute('aria-hidden');
      else stage.setAttribute('aria-hidden', stagePrevAriaHidden);
      stage.style.pointerEvents = stagePrevPointer;
    }
  }

  /* ── real preload steps (weights sum to 100) ───────────────── */

  // Pick the same responsive background the <picture> srcset resolves to (100vw slot).
  function activeBgUrl() {
    var dpr = Math.min(global.devicePixelRatio || 1, 3);
    var need = (global.innerWidth || 1280) * dpr;
    return need <= 960 ? 'assets/bg_title-960.webp' : 'assets/bg_title.webp';
  }

  function loadImage(url, done) {
    var img = new global.Image();
    var finished = false;
    function finish() { if (finished) return; finished = true; done(true); }
    img.onload = function () {
      if (typeof img.decode === 'function') {
        img.decode().then(finish, finish); // decode() may reject (e.g. SVG); image itself is loaded
      } else {
        finish();
      }
    };
    img.onerror = function () { if (finished) return; finished = true; done(false); };
    img.src = url;
  }

  // Main stylesheet is fetched via rel=preload (never render-blocking the splash);
  // count "styles applied" as a real readiness step so the cross-fade reveals a styled title.
  function waitStylesheet(done) {
    var link = doc.getElementById('cssMain');
    if (!link) return done(true);
    if (link.sheet) return done(true);
    var settled = false;
    var tries = 0;
    function finish(ok) {
      if (settled) return;
      settled = true;
      clearInterval(iv);
      done(ok !== false);
    }
    link.addEventListener('load', function () { if (link.sheet || link.rel === 'stylesheet') finish(true); });
    link.addEventListener('error', function () { finish(false); });
    var iv = setInterval(function () {
      if (settled) return;
      if (link.rel !== 'stylesheet') {
        // preload may have completed before listeners attached — promote it (served from memory cache)
        try { link.rel = 'stylesheet'; } catch (e) { /* ignore */ }
      }
      if (link.sheet) finish(true);
      if (++tries > 100) finish(false);
    }, 40);
  }

  function waitFonts(done) {
    if (doc.fonts && doc.fonts.ready && typeof doc.fonts.ready.then === 'function') {
      doc.fonts.ready.then(function () { done(true); }, function () { done(true); });
    } else {
      done(true);
    }
  }

  // Weights sum to 100. The logo carries the largest early share so the bar sits in the
  // ~50% range (logo already fully visible) while the heavy title key art finishes loading.
  var STEPS = [
    { w: 8,  run: waitStylesheet },
    { w: 6,  run: waitFonts },
    { w: 6,  run: function (done) { loadImage('assets/icon-192.png', done); } },
    { w: 34, run: function (done) { loadImage('assets/logo.webp', done); } },
    { w: 46, run: function (done) { loadImage(activeBgUrl(), done); } }
  ];
  // NOTE: every step starts in parallel; progress only advances as each really finishes.

  // ── progress state ──────────────────────────────────────────
  var target = 0;       // real completion (0..100) from finished steps
  var smooth = 0;       // eased toward target
  var shown = 0;        // displayed value (never decreases, capped by the min-time curve)
  var lastPct = -1;
  var ready = false;
  var fading = false;
  var removed = false;
  var rafId = 0;
  var holdTimer = 0;
  var fadeTimer = 0;
  var prevT = startedAt;

  function paint() {
    var p = Math.max(0, Math.min(100, shown));
    var v = Math.round(p);
    if (v > 99 && !ready) v = 99; // never print 100% before actually ready
    if (fill) fill.style.width = p.toFixed(2) + '%';
    if (spark) {
      spark.style.left = p.toFixed(2) + '%';
      spark.style.opacity = p > 0.4 ? '1' : '0';
    }
    if (v !== lastPct) {
      lastPct = v;
      if (pctEl) pctEl.textContent = v + '%';
      if (bar) {
        bar.setAttribute('aria-valuenow', String(v));
        bar.setAttribute('aria-valuetext', v + '%');
      }
    }
  }

  function finishReady(failsafe) {
    if (ready) return;
    ready = true;
    shown = 100;
    global.__veldrinSplash.readyAt = now();
    global.__veldrinSplash.failsafe = !!failsafe;
    paint();
    if (statusEl) statusEl.textContent = readyText;
    splash.classList.add('is-ready');
    splash.setAttribute('aria-busy', 'false');
    if (rafId && global.cancelAnimationFrame) { try { global.cancelAnimationFrame(rafId); } catch (e) { /* ignore */ } }
    rafId = 0;
    holdTimer = setTimeout(startFade, HOLD_MS);
  }

  function startFade() {
    if (fading) return;
    fading = true;
    global.__veldrinSplash.fadeAt = now();
    splash.classList.add('is-out');
    splash.setAttribute('aria-hidden', 'true');
    // NOTE: input stays shielded and #stage stays inert until cleanup() (after the fade completes)
    splash.addEventListener('transitionend', onTransitionEnd);
    fadeTimer = setTimeout(cleanup, FADE_MS + 140);
  }

  function onTransitionEnd(e) {
    if (e && e.target === splash && e.propertyName === 'opacity') cleanup();
  }

  function cleanup() {
    if (removed) return;
    removed = true;
    clearTimeout(failsafeTimer);
    clearTimeout(holdTimer);
    clearTimeout(fadeTimer);
    splash.removeEventListener('transitionend', onTransitionEnd);
    if (splash.parentNode) splash.parentNode.removeChild(splash);
    unshield();
    var doneAt = now();
    var s = global.__veldrinSplash;
    s.doneAt = doneAt;
    // measured on-screen time (ms)
    s.shownMs = Math.round(doneAt - startedAt);
    s.fadeMs = Math.round(doneAt - (s.fadeAt || doneAt));
    setDone({ startedAt: s.startedAt, readyAt: s.readyAt, fadeAt: s.fadeAt, doneAt: doneAt, failsafe: s.failsafe });
  }

  /* ── animation loop ────────────────────────────────────────── */

  function frame(t) {
    if (removed || ready) return;
    if (paused) {
      // hold the current frame; reschedule so the loop wakes up on resume()
      rafId = global.requestAnimationFrame(frame);
      return;
    }
    var dt = Math.min(80, Math.max(0, t - prevT));
    prevT = t;
    var elapsed = t - startedAt;
    var tt = Math.min(1, Math.max(0, elapsed / MIN_MS));
    var timeCap = 100 * (1 - Math.pow(1 - tt, 1.75)); // ease-out minimum-time curve
    var k = 1 - Math.pow(1 - 0.16, dt / 16.667);
    smooth += (target - smooth) * k;
    var next = Math.min(timeCap, smooth);
    if (next > shown) shown = next;

    if (target >= 100 && elapsed >= MIN_MS) {
      finishReady(false);
      return;
    }
    paint();
    rafId = global.requestAnimationFrame(frame);
  }

  /* ── step wiring ───────────────────────────────────────────── */

  var remaining = 0;
  STEPS.forEach(function (step) { remaining += step.w; });
  var total = remaining;

  STEPS.forEach(function (step) {
    var called = false;
    function done(ok) {
      if (called) return;
      called = true;
      remaining -= step.w;
      target = total > 0 ? (100 * (total - remaining)) / total : 100;
      if (remaining <= 0) target = 100;
    }
    try {
      step.run(done);
    } catch (e) {
      done(false);
    }
  });

  /* ── fail-safe: a slow/hung network can never trap the user ── */
  var failsafeTimer = setTimeout(function () {
    if (ready) return;
    target = 100;
    smooth = 100;
    shown = 100;
    finishReady(true);
  }, FAILSAFE_MS);

  /* ── go ────────────────────────────────────────────────────── */
  paint();
  if (typeof global.requestAnimationFrame === 'function') {
    rafId = global.requestAnimationFrame(frame);
  } else {
    // Extremely old browsers: no rAF → just let the fail-safe / step timer finish.
    var legacy = setInterval(function () {
      if (ready) { clearInterval(legacy); return; }
      shown = Math.min(100, shown + 4);
      target = remaining <= 0 ? 100 : target;
      paint();
      if (target >= 100 && now() - startedAt >= MIN_MS) { clearInterval(legacy); finishReady(false); }
    }, 60);
  }
})(window);
