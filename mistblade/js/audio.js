/* Mistblade — audio: sampled BGM + SFX (assets/audio, OGG first → MP3 fallback)
   with the original procedural WebAudio synth kept as fallback.
   Nothing plays — and no AudioContext is created — until the first user gesture calls SFX.unlock(). */
(function (global) {
  const BASE = 'assets/audio/';
  const BGM_KEYS = ['field', 'battle'];
  const SFX_KEYS = ['slash', 'hit', 'freeze', 'chest', 'levelup', 'shatter', 'vortex', 'star', 'boss_down', 'hurt', 'click'];
  const BGM_VOL = 0.42;

  let ctx = null, master = null, sfxBus = null, enabled = true, unlocked = false;
  let bgmMode = null;        // 'field' | 'battle' | null
  let tickTimer = 0;
  const bgm = {};            // key -> { el, vol, fallback, retryAt }
  const sfx = {};            // key -> { buf, failed, loading }

  /* ------------------------------------------------------------------ *
   *  AudioContext (procedural synth fallback + sample playback)
   * ------------------------------------------------------------------ */
  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
      return ctx;
    }
    try {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.32;
      master.connect(ctx.destination);
      sfxBus = ctx.createGain();
      sfxBus.gain.value = 1.0;
      sfxBus.connect(ctx.destination);
    } catch (e) { ctx = null; sfxBus = null; master = null; }
    return ctx;
  }

  function ok() { return enabled && ctx && ctx.state === 'running'; }

  /* ------------------------------------------------------------------ *
   *  BGM (HTMLAudioElement: streams, loops, crossfades field ↔ battle)
   * ------------------------------------------------------------------ */
  function desiredVol(key) { return (enabled && unlocked && bgmMode === key) ? BGM_VOL : 0; }

  function tryPlay(key) {
    const o = bgm[key]; if (!o) return;
    if (o.el.paused === false) return;
    const p = o.el.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => { o.retryAt = Date.now() + 900; });
    }
  }

  function ensureBgm(key) {
    let o = bgm[key]; if (o) return o;
    const el = new Audio();
    el.preload = 'auto';
    el.loop = true;
    el.volume = 0;
    o = { el, vol: 0, fallback: false, retryAt: 0, src: BASE + 'bgm_' + key + '.ogg' };
    el.addEventListener('error', () => {
      if (o.fallback) return;          // MP3 also failed → stay silent (game keeps running)
      o.fallback = true;
      o.src = BASE + 'bgm_' + key + '.mp3';
      try { el.src = o.src; el.load(); } catch (e) {}
      if (desiredVol(key) > 0) tryPlay(key);
    });
    el.src = o.src;
    bgm[key] = o;
    return o;
  }

  function startTick() {
    if (tickTimer) return;
    tickTimer = setInterval(tick, 70);
  }

  function tick() {
    for (const k of BGM_KEYS) {
      const o = bgm[k]; if (!o) continue;
      const tgt = desiredVol(k);
      const step = 0.05;               // ≈ 0.6 s crossfade at 70 ms ticks
      if (o.vol < tgt) o.vol = Math.min(tgt, o.vol + step);
      else if (o.vol > tgt) o.vol = Math.max(tgt, o.vol - step);
      try { o.el.volume = Math.max(0, Math.min(1, o.vol)); } catch (e) {}
      if (tgt > 0) {
        if (o.vol > 0 && o.el.paused && unlocked && Date.now() >= (o.retryAt || 0)) tryPlay(k);
      } else if (!o.el.paused) {
        try { o.el.pause(); } catch (e) {}
      }
    }
  }

  /* ------------------------------------------------------------------ *
   *  SFX samples (decoded once, 16 KB–50 KB each; OGG first → MP3)
   * ------------------------------------------------------------------ */
  function loadSfx(key) {
    const o = sfx[key] || (sfx[key] = { buf: null, failed: false, loading: false });
    if (!ctx || o.buf || o.loading || o.failed) return;
    o.loading = true;
    const attempt = (ext) => fetch(BASE + 'sfx_' + key + '.' + ext)
      .then((r) => { if (!r.ok) throw new Error('http ' + r.status); return r.arrayBuffer(); })
      .then((ab) => new Promise((res, rej) => { try { ctx.decodeAudioData(ab, res, rej); } catch (e) { rej(e); } }))
      .then((buf) => { o.buf = buf; o.loading = false; })
      .catch(() => {
        if (ext === 'ogg') return attempt('mp3');
        o.failed = true; o.loading = false;
      });
    attempt('ogg');
  }

  function playSample(key, vol, rate) {
    if (!enabled || !unlocked) return false;
    const o = sfx[key];
    if (!o || !o.buf) { if (!o) { ensure(); loadSfx(key); } return false; }
    if (!ctx) return false;
    if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
    try {
      const src = ctx.createBufferSource();
      src.buffer = o.buf;
      if (rate && rate !== 1) src.playbackRate.value = rate;
      const g = ctx.createGain();
      g.gain.value = vol == null ? 0.6 : vol;
      src.connect(g); g.connect(sfxBus);
      src.start(0);
      return true;
    } catch (e) { return false; }
  }

  /* ------------------------------------------------------------------ *
   *  Procedural synth fallback (original M1 voices)
   * ------------------------------------------------------------------ */
  function tone(f0, f1, dur, type, vol, delay, curve) {
    const c = ctx, t0 = c.currentTime + (delay || 0);
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f0, t0);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol == null ? 0.25 : vol), t0 + (curve === 'pluck' ? 0.008 : 0.02));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(master);
    o.start(t0); o.stop(t0 + dur + 0.03);
  }

  let noiseBuf = null;
  function noise(dur, vol, f0, f1, q, delay, type) {
    const c = ctx, t0 = c.currentTime + (delay || 0);
    if (!noiseBuf) {
      const len = Math.floor(c.sampleRate * 1.0);
      noiseBuf = c.createBuffer(1, len, c.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    const src = c.createBufferSource(); src.buffer = noiseBuf;
    const flt = c.createBiquadFilter(); flt.type = type || 'bandpass';
    flt.Q.value = q || 0.9;
    flt.frequency.setValueAtTime(f0, t0);
    if (f1 && f1 !== f0) flt.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t0 + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol == null ? 0.25 : vol), t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(flt); flt.connect(g); g.connect(master);
    src.start(t0, Math.random() * 0.5); src.stop(t0 + dur + 0.03);
  }

  const SYNTH = {
    click() { if (!ok()) return; tone(880, 1320, 0.06, 'triangle', 0.12, 0); },
    slash() { if (!ok()) return; noise(0.16, 0.22, 4200, 900, 1.3, 0); tone(1480, 620, 0.12, 'sawtooth', 0.055, 0.01); },
    hit(crit) {
      if (!ok()) return;
      noise(0.07, 0.16, 1400, 420, 0.8, 0);
      tone(crit ? 760 : 420, crit ? 1240 : 240, crit ? 0.16 : 0.09, 'square', crit ? 0.11 : 0.07, 0.0);
      if (crit) tone(1560, 2340, 0.2, 'triangle', 0.12, 0.02);
    },
    vortex() { if (!ok()) return; noise(0.55, 0.2, 300, 1900, 2.2, 0, 'bandpass'); tone(140, 520, 0.5, 'sine', 0.12, 0.02); tone(520, 140, 0.45, 'sine', 0.06, 0.12); },
    frost() { if (!ok()) return; [1568, 2093, 2637, 3136].forEach((f, i) => tone(f, f * 0.98, 0.34, 'sine', 0.085, i * 0.045)); noise(0.35, 0.1, 5200, 2600, 1.0, 0); },
    arcane() {
      if (!ok()) return;
      noise(0.34, 0.28, 800, 5200, 1.1, 0, 'bandpass'); noise(0.26, 0.22, 5200, 700, 1.1, 0.06, 'bandpass');
      tone(520, 1560, 0.22, 'sawtooth', 0.08, 0.02); tone(1560, 784, 0.3, 'triangle', 0.1, 0.12);
    },
    shatter() {
      if (!ok()) return;
      [2637, 3520, 4186].forEach((f, i) => tone(f, f * 1.02, 0.22, 'triangle', 0.11, i * 0.035));
      noise(0.22, 0.22, 6200, 2400, 1.4, 0, 'highpass'); tone(1100, 220, 0.24, 'square', 0.08, 0.02);
    },
    star() {
      if (!ok()) return;
      tone(1568, 523, 0.5, 'sawtooth', 0.09, 0); noise(0.55, 0.24, 6200, 300, 0.8, 0.16);
      tone(90, 44, 0.5, 'sine', 0.22, 0.2); [2093, 1568, 1047].forEach((f, i) => tone(f, f, 0.4, 'triangle', 0.07, 0.26 + i * 0.05));
    },
    chest() { if (!ok()) return; [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, 0.26, 'triangle', 0.13, i * 0.075)); noise(0.3, 0.1, 3000, 6000, 0.8, 0.05, 'highpass'); },
    coin() { if (!ok()) return; tone(1976, 2637, 0.07, 'triangle', 0.05, 0); },
    levelUp() { if (!ok()) return; [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, f, 0.3, 'triangle', 0.12, i * 0.06)); },
    bossDown() {
      if (!ok()) return;
      tone(220, 44, 0.8, 'sawtooth', 0.2, 0); noise(0.8, 0.28, 1200, 120, 0.7, 0);
      [523, 659, 784, 1047, 1568].forEach((f, i) => tone(f, f, 0.5, 'triangle', 0.11, 0.25 + i * 0.07));
    },
    hurt() { if (!ok()) return; noise(0.1, 0.18, 320, 160, 1.0, 0); tone(180, 90, 0.12, 'square', 0.08, 0); },
    boot() { if (!ok()) return; tone(392, 784, 0.35, 'triangle', 0.14, 0.0); tone(784, 1175, 0.4, 'sine', 0.1, 0.14); },
    bossSlam() { if (!ok()) return; noise(0.4, 0.26, 500, 80, 0.7, 0); tone(110, 40, 0.45, 'sine', 0.22, 0); }
  };

  /* ------------------------------------------------------------------ *
   *  Public API
   * ------------------------------------------------------------------ */
  const SFX = {
    unlock() {
      if (unlocked && ctx && ctx.state === 'running') return;
      unlocked = true;
      const c = ensure();
      if (c && c.state === 'suspended') { try { c.resume(); } catch (e) {} }
      startTick();
      for (const k of BGM_KEYS) ensureBgm(k);
      for (const k of SFX_KEYS) loadSfx(k);
      if (bgmMode) tryPlay(bgmMode);
    },
    setEnabled(b) {
      enabled = !!b;
      if (enabled && unlocked) SFX.unlock();
      if (!enabled) {
        for (const k of BGM_KEYS) {
          const o = bgm[k]; if (!o) continue;
          o.vol = 0;
          try { o.el.volume = 0; } catch (e) {}
          if (!o.el.paused) { try { o.el.pause(); } catch (e) {} }
        }
      }
    },
    isEnabled() { return enabled; },
    /* 'field' (title / exploration) ↔ 'battle' (boss) — crossfaded, looped; null = silence */
    music(mode) {
      if (mode !== 'field' && mode !== 'battle') mode = null;
      if (bgmMode === mode) return;
      bgmMode = mode;
      if (!unlocked) return;
      for (const k of BGM_KEYS) ensureBgm(k);
      if (bgmMode) tryPlay(bgmMode);
    },
    musicMode() { return bgmMode; },
    debug() {
      const loaded = [], failed = [], loading = [];
      for (const k of SFX_KEYS) { const o = sfx[k]; if (!o) continue; if (o.buf) loaded.push(k); else if (o.failed) failed.push(k); else if (o.loading) loading.push(k); }
      const bgmState = {};
      for (const k of BGM_KEYS) { const o = bgm[k]; bgmState[k] = o ? { src: o.src, paused: o.el.paused, vol: +o.vol.toFixed(2), t: o.el.currentTime, ready: o.el.readyState } : null; }
      return { unlocked, enabled, ctxState: ctx ? ctx.state : 'none', mode: bgmMode, loaded, failed, loading, bgm: bgmState };
    },

    click() { if (!enabled || !unlocked) return; if (playSample('click', 0.45)) return; SYNTH.click(); },
    slash() { if (!enabled || !unlocked) return; if (playSample('slash', 0.42)) return; SYNTH.slash(); },
    hit(crit) { if (!enabled || !unlocked) return; if (playSample('hit', crit ? 0.6 : 0.5, crit ? 1.12 : 1)) return; SYNTH.hit(crit); },
    vortex() { if (!enabled || !unlocked) return; if (playSample('vortex', 0.5)) return; SYNTH.vortex(); },
    frost() { if (!enabled || !unlocked) return; if (playSample('freeze', 0.5)) return; SYNTH.frost(); },
    arcane() { if (!enabled || !unlocked) return; if (playSample('slash', 0.62, 0.82)) return; SYNTH.arcane(); },
    shatter() { if (!enabled || !unlocked) return; if (playSample('shatter', 0.56)) return; SYNTH.shatter(); },
    star() { if (!enabled || !unlocked) return; if (playSample('star', 0.58)) return; SYNTH.star(); },
    chest() { if (!enabled || !unlocked) return; if (playSample('chest', 0.55)) return; SYNTH.chest(); },
    coin() { if (!enabled || !unlocked) return; SYNTH.coin(); },
    levelUp() { if (!enabled || !unlocked) return; if (playSample('levelup', 0.55)) return; SYNTH.levelUp(); },
    bossDown() { if (!enabled || !unlocked) return; if (playSample('boss_down', 0.68)) return; SYNTH.bossDown(); },
    hurt() { if (!enabled || !unlocked) return; if (playSample('hurt', 0.5)) return; SYNTH.hurt(); },
    boot() { if (!enabled || !unlocked) return; SYNTH.boot(); },
    bossSlam() { if (!enabled || !unlocked) return; SYNTH.bossSlam(); }
  };

  global.SFX = SFX;
})(window);
