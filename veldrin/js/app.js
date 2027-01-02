/* ═══════════════════════════════════════════════════════════════
   VELDRIN KNIGHTS — v0.1.0 title screen (Steps 0.1 – 0.5)
   State, persistence, modals, audio/haptics, i18n wiring, scaling.
   ═══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const SETTINGS_KEY = 'veldrin.settings.v1';
  const GUEST_KEY = 'veldrin.guest.v1';
  const VERSION = '0.1.0';

  const I18n = global.VeldrinI18n;
  const Audio = global.VeldrinAudio;
  const FX = global.VeldrinFX;
  const Lobby = global.VeldrinLobby;
  const LobbyFX = global.VeldrinLobbyFX;

  let state = null;
  let guest = null;
  let view = 'title';

  function $(id) { return document.getElementById(id); }

  function safeParse(raw) {
    try { return JSON.parse(raw); } catch (e) { return null; }
  }
  function storageGet(key) {
    try { return global.localStorage.getItem(key); } catch (e) { return null; }
  }
  function storageSet(key, val) {
    try { global.localStorage.setItem(key, val); } catch (e) { /* private mode */ }
  }
  function storageRemove(key) {
    try { global.localStorage.removeItem(key); } catch (e) { /* ignore */ }
  }

  function defaults() {
    return {
      bgmVol: 45,
      bgmMute: false,
      sfxVol: 70,
      sfxMute: false,
      haptics: true,
      push: false,
      quality: 'high',
      fps: 60,
      lang: I18n.detectLang()
    };
  }

  function sanitize(raw) {
    const d = defaults();
    if (!raw || typeof raw !== 'object') return d;
    const s = d;
    if (typeof raw.bgmVol === 'number' && isFinite(raw.bgmVol)) s.bgmVol = Math.max(0, Math.min(100, Math.round(raw.bgmVol)));
    if (typeof raw.sfxVol === 'number' && isFinite(raw.sfxVol)) s.sfxVol = Math.max(0, Math.min(100, Math.round(raw.sfxVol)));
    if (typeof raw.bgmMute === 'boolean') s.bgmMute = raw.bgmMute;
    if (typeof raw.sfxMute === 'boolean') s.sfxMute = raw.sfxMute;
    if (typeof raw.haptics === 'boolean') s.haptics = raw.haptics;
    if (typeof raw.push === 'boolean') s.push = raw.push;
    if (raw.quality === 'high' || raw.quality === 'medium' || raw.quality === 'low') s.quality = raw.quality;
    if (raw.fps === 30 || raw.fps === 60) s.fps = raw.fps;
    if (raw.lang && I18n.LANG_META[raw.lang]) s.lang = raw.lang;
    return s;
  }

  function persist() {
    storageSet(SETTINGS_KEY, JSON.stringify(state));
  }

  function ensureGuest() {
    const raw = safeParse(storageGet(GUEST_KEY));
    if (raw && raw.mode === 'guest' && typeof raw.id === 'string') {
      guest = raw;
      return guest;
    }
    let id = 'guest';
    try {
      if (global.crypto && crypto.randomUUID) id = 'g-' + crypto.randomUUID();
      else id = 'g-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    } catch (e) { id = 'g-' + Date.now().toString(36); }
    guest = { id: id, mode: 'guest', createdAt: Date.now() };
    storageSet(GUEST_KEY, JSON.stringify(guest));
    return guest;
  }

  /* ── feedback helpers ─────────────────────────────────────── */
  function buzz(ms) {
    if (!state || !state.haptics) return;
    try { if (typeof navigator.vibrate === 'function') navigator.vibrate(ms || 18); } catch (e) { /* ignore */ }
  }
  function sfxClick() { try { Audio.click(); } catch (e) { /* ignore */ } buzz(18); }
  function sfxBack() { try { Audio.back(); } catch (e) { /* ignore */ } buzz(14); }
  function sfxToggle(on) { try { Audio.toggle(on); } catch (e) { /* ignore */ } buzz(14); }

  /* ── toast ────────────────────────────────────────────────── */
  let toastTimer = 0;
  function toast(msg) {
    const el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2200);
    const live = $('srLive');
    if (live) live.textContent = msg;
  }

  /* ── modal stack ──────────────────────────────────────────── */
  const stack = [];

  function openModal(id) {
    const el = $(id);
    if (!el || stack.some(function (s) { return s.id === id; })) return;
    stack.push({ id: id, prevFocus: document.activeElement });
    el.hidden = false;
    // force reflow so the transition always plays
    void el.offsetWidth;
    global.requestAnimationFrame(function () { el.classList.add('is-open'); });
    const target = el.querySelector('[data-autofocus]') || el.querySelector('.btn-close') || el.querySelector('button');
    if (target) setTimeout(function () { try { target.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }, 60);
    syncDebug();
    syncMotion();
  }

  function closeModal(id) {
    const idx = stack.findIndex(function (s) { return s.id === id; });
    if (idx < 0) return;
    const entry = stack.splice(idx, 1)[0];
    const el = $(id);
    if (el) {
      el.classList.remove('is-open');
      setTimeout(function () { if (!el.classList.contains('is-open')) el.hidden = true; }, 240);
    }
    if (entry.prevFocus && typeof entry.prevFocus.focus === 'function' && document.contains(entry.prevFocus)) {
      setTimeout(function () {
        try { entry.prevFocus.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
      }, 30);
    }
    syncDebug();
    syncMotion();
  }

  function topModal() { return stack.length ? stack[stack.length - 1].id : null; }

  function syncDebug() {
    if (global.__veldrin) global.__veldrin.openModal = topModal();
  }

  /* ── Motion budget: pause EVERY decorative loop behind opaque screens ──
     Title FX stops while the lobby or a modal is showing; Lobby FX stops
     while Roster / Codex / any modal covers it. CSS animations are paused
     in style.css via the same body classes (modal-open · roster-open · codex-open). */
  function syncMotion() {
    const top = topModal();
    const overlay = document.body.classList.contains('roster-open') || document.body.classList.contains('codex-open') || document.body.classList.contains('gacha-open') || document.body.classList.contains('formation-open');
    const inLobby = view === 'lobby';
    document.body.classList.toggle('modal-open', !!top);
    if (FX) FX.setPaused(inLobby || !!top);
    if (LobbyFX) LobbyFX.setPaused(!inLobby || overlay || !!top);
  }

  /* ── scale the 16:9 frames (title + lobby) + safe-area insets ── */
  const frame = $('frame');
  const lobbyFrame = $('lobbyFrame');
  function readSafeInsets() {
    const probe = $('safeProbe');
    if (!probe) return { t: 0, r: 0, b: 0, l: 0 };
    const c = global.getComputedStyle(probe);
    function g(v) { const n = parseFloat(v); return isFinite(n) && n > 0 ? n : 0; }
    return { t: g(c.paddingTop), r: g(c.paddingRight), b: g(c.paddingBottom), l: g(c.paddingLeft) };
  }
  function resizeFrame() {
    const vw = global.innerWidth || 1280;
    const vh = global.innerHeight || 720;
    const s = Math.min(vw / 1280, vh / 720);
    const fs = String(Math.max(0.1, s));
    frame.style.setProperty('--fs', fs);
    if (stage) stage.style.setProperty('--fs', fs);
    // Lobby HUD unit (--hu): the lobby fills the real viewport edge-to-edge
    // (100vw × 100dvh) instead of a letterboxed 16:9 frame. On compact landscape
    // phones (≤600px tall) the unit is boosted 1.4× for chunky thumb-friendly
    // buttons (design height 514.3 units), while the design width is kept
    // ≥1113 units so the HUD never crowds. Safe-area insets (notch / home bar)
    // are subtracted first so nothing collides when they are present.
    const si = readSafeInsets();
    const compact = vh <= 600 && vw > vh;
    const hu = compact
      ? Math.min((vh - si.t - si.b) / 514.3, (vw - si.l - si.r) / 1113)
      : Math.min((vh - si.t - si.b) / 720, (vw - si.l - si.r) / 1280);
    const huSafe = Math.max(0.1, hu);
    if (lobbyFrame) lobbyFrame.style.setProperty('--hu', String(huSafe));
    const lobbyLayerEl = $('lobbyLayer');
    if (lobbyLayerEl) lobbyLayerEl.style.setProperty('--hu', String(huSafe));
    // Open-stage Detail / Codex design unit (--du): px per 915×412 design px,
    // fitted inside the safe area so the standing stage + slim panel scale together.
    const du = Math.min((vw - si.l - si.r) / 915, (vh - si.t - si.b) / 412);
    const duSafe = Math.max(0.1, du).toFixed(4);
    if (lobbyFrame) lobbyFrame.style.setProperty('--du', duSafe);
    if (lobbyLayerEl) lobbyLayerEl.style.setProperty('--du', duSafe);
    // safe-area insets: title frame is scaled by --fs (design px), the lobby
    // frame fills the real viewport unscaled, so it takes the insets in real px
    const inv = 1 / Math.max(0.1, s);
    frame.style.setProperty('--inv', inv.toFixed(4));
    ['t', 'r', 'b', 'l'].forEach(function (k) {
      frame.style.setProperty('--safe-' + k, (si[k] * inv).toFixed(2) + 'px');
      if (lobbyFrame) lobbyFrame.style.setProperty('--safe-' + k, si[k].toFixed(2) + 'px');
    });
  }

  /* ── Automatic landscape fullscreen (best-effort, never throws) ──
     Attempts on the first touch/mobile gesture and on GAME START (any
     device). Every browser refusal (iOS Safari, desktop policy, headless)
     is swallowed silently — zero console/page errors. Without fullscreen
     the 100dvh + safe-area layout still fills the whole landscape screen. */
  let fullscreenAutoTried = false;
  let fsPending = false;
  function fsElement() {
    return document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement || null;
  }
  function isMobileLike() {
    try {
      if (global.matchMedia && global.matchMedia('(pointer: coarse)').matches) return true;
      if (navigator.maxTouchPoints > 0 && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '')) return true;
    } catch (e) { /* ignore */ }
    return false;
  }
  function lockLandscape() {
    try {
      const so = global.screen && global.screen.orientation;
      if (so && typeof so.lock === 'function') {
        const p = so.lock('landscape');
        if (p && typeof p.catch === 'function') p.catch(function () {});
      }
    } catch (e) { /* ignore */ }
  }
  function requestLandscapeFullscreen() {
    try {
      if (fsElement()) { lockLandscape(); paintFullscreen(); return; }
      if (fsPending) return;
      // Never call without transient user activation (avoids browser warnings / rejections)
      try { if (navigator.userActivation && navigator.userActivation.isActive === false) return; } catch (e0) { /* ignore */ }
      const el = document.documentElement;
      const req = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;
      if (typeof req !== 'function') return;
      let p;
      fsPending = true;
      try { p = req.call(el, { navigationUI: 'hide' }); }
      catch (e1) {
        try { p = req.call(el); }
        catch (e2) { fsPending = false; return; }
      }
      if (p && typeof p.then === 'function') {
        p.then(function () { fsPending = false; lockLandscape(); paintFullscreen(); },
               function () { fsPending = false; /* blocked: keep edge-to-edge layout */ });
      } else {
        setTimeout(function () { fsPending = false; lockLandscape(); paintFullscreen(); }, 80);
      }
    } catch (e) { fsPending = false; /* ignore */ }
  }
  function exitLandscapeFullscreen() {
    try {
      const ex = document.exitFullscreen || document.webkitExitFullscreen || document.msExitFullscreen;
      if (typeof ex !== 'function' || !fsElement()) return;
      const p = ex.call(document);
      if (p && typeof p.then === 'function') p.then(paintFullscreen, function () {});
    } catch (e) { /* ignore */ }
  }
  function paintFullscreen() {
    const on = !!fsElement();
    const btn = $('swFullscreen');
    if (btn) btn.setAttribute('aria-checked', on ? 'true' : 'false');
    const tag = $('tagFullscreen');
    if (tag) {
      tag.textContent = I18n.t(on ? 'on' : 'off');
      tag.classList.toggle('is-off', !on);
    }
  }

  /* ── apply state to every control & subsystem ─────────────── */
  function paintRange(input, out, val, muted) {
    if (input) {
      input.value = String(val);
      input.style.setProperty('--p', val + '%');
      input.classList.toggle('is-muted', !!muted);
    }
    if (out) out.textContent = String(val);
  }

  function paintSwitch(btn, tag, on) {
    if (btn) btn.setAttribute('aria-checked', on ? 'true' : 'false');
    if (tag) {
      tag.textContent = I18n.t(on ? 'on' : 'off');
      tag.classList.toggle('is-off', !on);
    }
  }

  function paintSeg(containerId, value) {
    const seg = $(containerId);
    if (!seg) return;
    seg.querySelectorAll('.seg-btn').forEach(function (b) {
      const on = String(b.getAttribute('data-value')) === String(value);
      b.setAttribute('aria-checked', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
    });
  }

  function refreshControls() {
    paintRange($('rngBgm'), $('valBgm'), state.bgmVol, state.bgmMute || state.bgmVol === 0);
    paintRange($('rngSfx'), $('valSfx'), state.sfxVol, state.sfxMute || state.sfxVol === 0);
    paintSwitch($('swBgm'), $('tagBgm'), !state.bgmMute);
    paintSwitch($('swSfx'), $('tagSfx'), !state.sfxMute);
    paintSwitch($('swHaptics'), $('tagHaptics'), state.haptics);
    paintSwitch($('swPush'), $('tagPush'), state.push);
    paintSeg('segQuality', state.quality);
    paintSeg('segFps', state.fps);
    paintSeg('segLang', state.lang);
    paintFullscreen();
  }

  function applyAll() {
    document.documentElement.dataset.quality = state.quality;
    I18n.apply(state.lang);
    FX.setQuality(state.quality);
    FX.setFps(state.fps);
    if (LobbyFX) { LobbyFX.setQuality(state.quality); LobbyFX.setFps(state.fps); }
    Audio.setSettings(state);
    refreshControls();
    syncDebug();
  }

  function setSetting(key, value, opts) {
    state[key] = value;
    persist();
    if (key === 'lang') {
      I18n.apply(state.lang);
    } else if (key === 'quality') {
      document.documentElement.dataset.quality = state.quality;
      FX.setQuality(state.quality);
      if (LobbyFX) LobbyFX.setQuality(state.quality);
    } else if (key === 'fps') {
      FX.setFps(state.fps);
      if (LobbyFX) LobbyFX.setFps(state.fps);
    }
    if (key === 'bgmVol' || key === 'bgmMute' || key === 'sfxVol' || key === 'sfxMute') {
      Audio.setSettings(state);
    }
    refreshControls();
  }

  /* ── parallax (subtle, desktop + non-low quality) ─────────── */
  const stage = $('stage');
  let parX = 0, parY = 0, tgX = 0, tgY = 0, parRaf = 0;
  let finePointer = false;
  let reducedMotion = false;
  try {
    finePointer = global.matchMedia && global.matchMedia('(pointer: fine)').matches;
    reducedMotion = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (e) { /* ignore */ }

  function parallaxEnabled() { return finePointer && !reducedMotion && state.quality !== 'low'; }

  function parallaxStep() {
    parX += (tgX - parX) * 0.08;
    parY += (tgY - parY) * 0.08;
    stage.style.setProperty('--px', parX.toFixed(3));
    stage.style.setProperty('--py', parY.toFixed(3));
    if (Math.abs(tgX - parX) > 0.002 || Math.abs(tgY - parY) > 0.002) {
      parRaf = global.requestAnimationFrame(parallaxStep);
    } else {
      parRaf = 0;
    }
  }

  function onPointerMove(e) {
    if (!parallaxEnabled() || topModal() || view !== 'title') return;
    const vw = global.innerWidth || 1, vh = global.innerHeight || 1;
    tgX = Math.max(-1, Math.min(1, (e.clientX / vw - 0.5) * 2));
    tgY = Math.max(-1, Math.min(1, (e.clientY / vh - 0.5) * 2));
    if (!parRaf) parRaf = global.requestAnimationFrame(parallaxStep);
  }

  function onPointerLeave() {
    tgX = 0; tgY = 0;
    if (!parRaf) parRaf = global.requestAnimationFrame(parallaxStep);
  }

  /* ── bindings ─────────────────────────────────────────────── */
  function bind() {
    // first gesture unlocks WebAudio
    const unlock = function () { try { Audio.unlock(); } catch (e) { /* ignore */ } };
    global.addEventListener('pointerdown', unlock, { capture: true, passive: true });
    global.addEventListener('keydown', unlock, { capture: true });

    // top-right language pill: cycles ko → en → ja → tw
    $('btnLang').addEventListener('click', function () {
      const next = I18n.next(state.lang);
      sfxClick();
      setSetting('lang', next);
      toast(I18n.t('toastLang', next));
    });

    // settings orb
    $('btnSettings').addEventListener('click', function () {
      sfxClick();
      openModal('modalSettings');
    });

    // GAME START → smooth fade into the Winter Lobby (Step 0.6)
    $('btnStart').addEventListener('click', function () {
      if (view === 'lobby') return;
      // any device: go automatic landscape fullscreen if not already
      if (!fsElement()) requestLandscapeFullscreen();
      const b = $('btnStart');
      b.classList.remove('pulse');
      void b.offsetWidth;
      b.classList.add('pulse');
      setTimeout(function () { b.classList.remove('pulse'); }, 460);
      buzz(20);
      try { Audio.chime(); } catch (e) { /* ignore */ }
      setTimeout(enterLobby, 210);
    });

    // Google → honest local-guest info modal
    $('btnGoogle').addEventListener('click', function () {
      sfxClick();
      openModal('modalGoogle');
    });

    // Server pill
    $('btnServer').addEventListener('click', function () {
      sfxClick();
      openModal('modalServer');
    });

    // Server list rows
    $('serverList').querySelectorAll('.srv').forEach(function (row) {
      row.addEventListener('click', function () {
        if (row.classList.contains('is-active')) {
          sfxClick();
          closeModal('modalServer');
          return;
        }
        try { Audio.blocked(); } catch (e) { /* ignore */ }
        buzz(30);
        toast(I18n.t('toastServerPreparing'));
        row.classList.remove('shake');
        void row.offsetWidth;
        row.classList.add('shake');
      });
    });

    // generic close controls
    document.querySelectorAll('[data-close]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const layer = btn.closest('.modal-layer');
        if (!layer) return;
        sfxBack();
        closeModal(layer.id);
      });
    });
    document.querySelectorAll('[data-close-scrim]').forEach(function (scrim) {
      scrim.addEventListener('click', function () {
        const layer = scrim.closest('.modal-layer');
        if (layer) closeModal(layer.id);
      });
    });

    // Settings — switches
    function bindSwitch(btnId, key, invert) {
      const btn = $(btnId);
      btn.addEventListener('click', function () {
        const on = btn.getAttribute('aria-checked') !== 'true';
        sfxToggle(on);
        if (invert) setSetting(key, !on);
        else setSetting(key, on);
      });
    }
    bindSwitch('swBgm', 'bgmMute', true);       // ON == not muted
    bindSwitch('swSfx', 'sfxMute', true);
    bindSwitch('swHaptics', 'haptics', false);
    bindSwitch('swPush', 'push', false);

    // Settings — Fullscreen toggle (reflects live document.fullscreenElement)
    const swFs = $('swFullscreen');
    if (swFs) {
      swFs.addEventListener('click', function () {
        const on = !!fsElement();
        sfxToggle(!on);
        if (on) exitLandscapeFullscreen(); else requestLandscapeFullscreen();
        setTimeout(paintFullscreen, 140);
      });
    }
    document.addEventListener('fullscreenchange', function () {
      paintFullscreen();
      if (fsElement() && isMobileLike()) lockLandscape();
    });
    document.addEventListener('webkitfullscreenchange', function () {
      paintFullscreen();
      if (fsElement() && isMobileLike()) lockLandscape();
    });

    // First touch/mobile tap (click) or key gesture → try automatic landscape fullscreen once.
    // Only activation-granting events ('click', 'keydown') are used so browsers never log a
    // "requires a user gesture" warning from pointerup/touchend.
    function autoFullscreenOnGesture() {
      if (fullscreenAutoTried || !isMobileLike()) return;
      fullscreenAutoTried = true;
      if (!fsElement()) requestLandscapeFullscreen();
    }
    ['click', 'keydown'].forEach(function (ev) {
      global.addEventListener(ev, autoFullscreenOnGesture, { capture: true, passive: true });
    });

    // Settings — sliders
    $('rngBgm').addEventListener('input', function (e) {
      setSetting('bgmVol', parseInt(e.target.value, 10) || 0);
    });
    $('rngSfx').addEventListener('input', function (e) {
      setSetting('sfxVol', parseInt(e.target.value, 10) || 0);
    });
    $('rngSfx').addEventListener('change', function () { try { Audio.test(); } catch (e) { /* ignore */ } });
    $('rngBgm').addEventListener('change', function () { try { Audio.test(); } catch (e) { /* ignore */ } });

    // Settings — segmented controls
    function bindSeg(containerId, key, cast) {
      const seg = $(containerId);
      seg.querySelectorAll('.seg-btn').forEach(function (b) {
        b.addEventListener('click', function () {
          const raw = b.getAttribute('data-value');
          const val = cast ? cast(raw) : raw;
          if (state[key] === val) return;
          sfxToggle(true);
          setSetting(key, val);
          if (key === 'lang') toast(I18n.t('toastLang', val));
        });
      });
    }
    bindSeg('segQuality', 'quality');
    bindSeg('segFps', 'fps', function (v) { return parseInt(v, 10); });
    bindSeg('segLang', 'lang');

    // Account actions
    $('btnGoogleInfo').addEventListener('click', function () {
      sfxClick();
      openModal('modalGoogle');
    });
    $('btnResetData').addEventListener('click', function () {
      sfxClick();
      openModal('modalReset');
    });

    // Google modal: continue as local guest
    $('btnGuestContinue').addEventListener('click', function () {
      ensureGuest();
      sfxClick();
      try { Audio.chime(); } catch (e) { /* ignore */ }
      closeModal('modalGoogle');
      toast(I18n.t('toastGuest'));
    });

    // Reset confirm
    $('btnResetConfirm').addEventListener('click', function () {
      storageRemove(SETTINGS_KEY);
      storageRemove(GUEST_KEY);
      if (global.VeldrinHeroes && global.VeldrinHeroes.resetAll) global.VeldrinHeroes.resetAll();
      if (global.VeldrinGacha && typeof global.VeldrinGacha.reset === 'function') global.VeldrinGacha.reset();
      state = defaults();
      persist();
      ensureGuest();
      applyAll();
      try { Audio.resetDone(); } catch (e) { /* ignore */ }
      buzz(24);
      closeModal('modalReset');
      closeModal('modalSettings');
      toast(I18n.t('toastReset'));
    });

    // ESC + focus containment for top modal
    document.addEventListener('keydown', function (e) {
      const top = topModal();
      if (!top) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeModal(top);
        return;
      }
      if (e.key === 'Tab') {
        const layer = $(top);
        const f = Array.prototype.slice.call(layer.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'))
          .filter(function (el) { return !el.disabled && el.offsetParent !== null; });
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    // resize → frame scale
    global.addEventListener('resize', resizeFrame);
    global.addEventListener('orientationchange', function () { setTimeout(resizeFrame, 60); });
    if (global.visualViewport) global.visualViewport.addEventListener('resize', resizeFrame);

    // parallax
    global.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);

    // keep marquee img draggable-free & stop double-tap zoom on iOS
    document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
    document.addEventListener('dblclick', function (e) { e.preventDefault(); }, { passive: false });
  }

  /* ── Title ⇄ Winter Lobby view transitions ────────────────── */
  function closeAllModals() {
    while (stack.length) closeModal(stack[stack.length - 1].id);
  }

  function enterLobby() {
    if (view === 'lobby') return;
    view = 'lobby';
    closeAllModals();
    document.body.dataset.view = 'lobby';
    if (stage) stage.classList.add('is-lobby');
    const layer = $('lobbyLayer');
    if (layer) {
      layer.removeAttribute('inert');
      try { layer.inert = false; } catch (e) { /* ignore */ }
      layer.setAttribute('aria-hidden', 'false');
    }
    if (Lobby) Lobby.enter();
    syncMotion();
    syncDebug();
  }

  function leaveLobby() {
    if (view === 'title') return;
    view = 'title';
    closeAllModals();
    document.body.dataset.view = 'title';
    if (stage) stage.classList.remove('is-lobby');
    const layer = $('lobbyLayer');
    if (layer) {
      layer.setAttribute('aria-hidden', 'true');
      try { layer.inert = true; } catch (e) { /* ignore */ }
      layer.setAttribute('inert', '');
    }
    if (Lobby) Lobby.leave();
    syncMotion();
    syncDebug();
  }

  /* ── boot ─────────────────────────────────────────────────── */
  function init() {
    state = sanitize(safeParse(storageGet(SETTINGS_KEY)));
    persist();
    ensureGuest();

    resizeFrame();
    FX.attach($('fxCanvas'));
    applyAll();

    // preload confirms the logo is decoded before the shimmer mask is needed
    const logo = $('logoImg');
    if (logo && logo.decode) { logo.decode().catch(function () {}); }

    bind();

    // Native-game guards: block the Chrome long-press image menu / right-click
    // menu and drag ghosts everywhere except text inputs (search, nickname).
    document.addEventListener('contextmenu', function (e) {
      const tgt = e.target;
      if (tgt && tgt.closest && tgt.closest('input, textarea')) return;
      e.preventDefault();
    }, { passive: false });
    document.addEventListener('dragstart', function (e) { e.preventDefault(); }, { passive: false });

    // "ready" flips true only once the splash screen has finished its cross-fade
    // (js/splash.js calls setDone → __veldrin.ready = true).
    var splashDone = !!(global.__veldrinSplash && global.__veldrinSplash.done);
    global.__veldrin = {
      version: VERSION,
      ready: splashDone,
      splashDone: splashDone,
      openModal: null,
      get view() { return view; },
      get state() { return JSON.parse(JSON.stringify(state)); },
      get guest() { return guest ? JSON.parse(JSON.stringify(guest)) : null; },
      get modal() { return topModal(); },
      fx: FX,
      lobbyFx: LobbyFX,
      audio: Audio,
      i18n: I18n,
      toast: toast,
      showModal: openModal,
      hideModal: closeModal,
      syncMotion: syncMotion,
      enterLobby: enterLobby,
      leaveLobby: leaveLobby,
      fullscreen: {
        request: requestLandscapeFullscreen,
        exit: exitLandscapeFullscreen,
        isFullscreen: function () { return !!fsElement(); }
      }
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
