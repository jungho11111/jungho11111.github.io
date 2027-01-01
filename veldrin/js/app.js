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

  let state = null;
  let guest = null;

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
  }

  function topModal() { return stack.length ? stack[stack.length - 1].id : null; }

  function syncDebug() {
    if (global.__veldrin) global.__veldrin.openModal = topModal();
  }

  /* ── scale the 16:9 frame ─────────────────────────────────── */
  const frame = $('frame');
  function resizeFrame() {
    const vw = global.innerWidth || 1280;
    const vh = global.innerHeight || 720;
    const s = Math.min(vw / 1280, vh / 720);
    frame.style.setProperty('--fs', String(Math.max(0.1, s)));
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
  }

  function applyAll() {
    document.documentElement.dataset.quality = state.quality;
    I18n.apply(state.lang);
    FX.setQuality(state.quality);
    FX.setFps(state.fps);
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
    } else if (key === 'fps') {
      FX.setFps(state.fps);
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
    if (!parallaxEnabled() || topModal()) return;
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

    // GAME START → honest Step 0.6 notice
    $('btnStart').addEventListener('click', function () {
      const b = $('btnStart');
      b.classList.remove('pulse');
      void b.offsetWidth;
      b.classList.add('pulse');
      setTimeout(function () { b.classList.remove('pulse'); }, 460);
      buzz(20);
      try { Audio.chime(); } catch (e) { /* ignore */ }
      openModal('modalStart');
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
        sfxClick();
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

    // "ready" flips true only once the splash screen has finished its cross-fade
    // (js/splash.js calls setDone → __veldrin.ready = true).
    var splashDone = !!(global.__veldrinSplash && global.__veldrinSplash.done);
    global.__veldrin = {
      version: VERSION,
      ready: splashDone,
      splashDone: splashDone,
      openModal: null,
      get state() { return JSON.parse(JSON.stringify(state)); },
      get guest() { return guest ? JSON.parse(JSON.stringify(guest)) : null; },
      get modal() { return topModal(); },
      fx: FX,
      audio: Audio,
      i18n: I18n,
      toast: toast
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
