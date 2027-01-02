/* ═══════════════════════════════════════════════════════════════
   VELDRIN KNIGHTS — WebAudio engine
   • BGM : soft pentatonic breeze + koto-like plucked chimes (fully synthesized)
   • SFX : approved D-major fantasy 5-pack (assets/audio/*.mp3)
           click · select · confirm · back · upgrade
           Preloaded & decoded into AudioBuffers on the first unlock();
           every call gracefully falls back to the synth voice if a
           buffer is not ready yet (or fetch/decode is unavailable).
   All SFX route through sfxBus, so the existing volume/mute sliders stay synced.
   Audio unlocks on the first user gesture.
   ═══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const AC = global.AudioContext || global.webkitAudioContext;

  // D major pentatonic (D E G A B) — gentle, koto-flavoured
  const NOTE = {
    D3: 146.83, A3: 220.00, D4: 293.66, E4: 329.63, G4: 392.00, A4: 440.00, B4: 493.88,
    D5: 587.33, E5: 659.25, G5: 783.99, A5: 880.00, B5: 987.77, D6: 1174.66
  };

  // 32-step phrase (eighth notes @ 72 bpm). null = rest
  const PHRASE = [
    'D5', null, 'A4', 'B4', 'D5', null, 'E5', null,
    'D5', 'B4', 'A4', null, 'G4', 'A4', 'B4', null,
    'D5', null, 'E5', 'D5', 'B4', 'A4', 'G4', null,
    'A4', null, 'D5', null, 'E5', 'D5', 'A4', null
  ];
  const BASS = { 0: 'D3', 8: 'A3', 16: 'D3', 24: 'G4' };

  // Approved D-major fantasy UI SFX 5-pack (44.1 kHz stereo MP3, −14 LUFS)
  const SFX_FILES = {
    click:   'assets/audio/button_click.mp3',
    select:  'assets/audio/portrait_select.mp3',
    confirm: 'assets/audio/confirm_place.mp3',
    back:    'assets/audio/back_close.mp3',
    upgrade: 'assets/audio/upgrade_chime.mp3'
  };

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  class VeldrinAudio {
    constructor() {
      this.ctx = null;
      this.unlocked = false;
      this.started = false;
      this.vol = { bgm: 45, sfx: 70 };
      this.mute = { bgm: false, sfx: false };
      this._timer = null;
      this._nextTime = 0;
      this._step = 0;
      this._noiseBuf = null;
      this._sfxBuf = {};        // decoded AudioBuffers by name
      this._sfxFailed = {};     // name → reason (synth fallback stays available)
      this._sfxStarted = false; // preload runs once on first unlock()
      this._sfxLoadPromise = null;
      this._onVis = this._onVisibility.bind(this);
    }

    /* ── setup ─────────────────────────────────────────────── */
    init() {
      if (this.ctx || !AC) return;
      const ctx = this.ctx = new AC();
      this.master = ctx.createGain();
      this.master.gain.value = 1;
      this.master.connect(ctx.destination);

      // gentle limiter-ish glue
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 18;
      comp.ratio.value = 3;
      comp.attack.value = 0.01;
      comp.release.value = 0.25;
      comp.connect(this.master);

      this.bgmBus = ctx.createGain();
      this.bgmBus.gain.value = this._bgmGain();
      this.bgmBus.connect(comp);

      this.sfxBus = ctx.createGain();
      this.sfxBus.gain.value = this._sfxGain();
      this.sfxBus.connect(comp);

      // ambient echo for the plucks
      this.delay = ctx.createDelay(1.0);
      this.delay.delayTime.value = 0.42;
      this._fb = ctx.createGain();
      this._fb.gain.value = 0.3;
      this._wet = ctx.createGain();
      this._wet.gain.value = 0.34;
      this._damp = ctx.createBiquadFilter();
      this._damp.type = 'lowpass';
      this._damp.frequency.value = 2400;
      this.delay.connect(this._damp);
      this._damp.connect(this._fb);
      this._fb.connect(this.delay);
      this._damp.connect(this._wet);
      this._wet.connect(this.bgmBus);
      this.pluckBus = ctx.createGain();
      this.pluckBus.gain.value = 1;
      this.pluckBus.connect(this.bgmBus);
      this.pluckBus.connect(this.delay);

      this._noiseBuf = this._makeNoise(ctx, 4.0);
      document.addEventListener('visibilitychange', this._onVis);
      this._applyGains(0);
    }

    _makeNoise(ctx, seconds) {
      const len = Math.floor(ctx.sampleRate * seconds);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        last = last * 0.72 + white * 0.28; // slightly softened pinkish noise
        d[i] = last;
      }
      return buf;
    }

    _bgmGain() {
      if (this.mute.bgm) return 0;
      return Math.pow(clamp(this.vol.bgm, 0, 100) / 100, 1.55) * 0.62;
    }
    _sfxGain() {
      if (this.mute.sfx) return 0;
      return Math.pow(clamp(this.vol.sfx, 0, 100) / 100, 1.45) * 0.78;
    }

    _applyGains(ramp) {
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      const b = this._bgmGain();
      const s = this._sfxGain();
      try {
        this.bgmBus.gain.setTargetAtTime(b, t, ramp || 0.05);
        this.sfxBus.gain.setTargetAtTime(s, t, ramp || 0.03);
      } catch (e) { /* ignore */ }
    }

    /* ── public settings sync ──────────────────────────────── */
    setSettings(s) {
      if (typeof s.bgmVol === 'number') this.vol.bgm = s.bgmVol;
      if (typeof s.sfxVol === 'number') this.vol.sfx = s.sfxVol;
      if (typeof s.bgmMute === 'boolean') this.mute.bgm = s.bgmMute;
      if (typeof s.sfxMute === 'boolean') this.mute.sfx = s.sfxMute;
      this._applyGains(0.06);
    }

    /* ── unlock on first gesture ───────────────────────────── */
    unlock() {
      if (!AC) return;
      if (!this.ctx) this.init();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(function () {});
      }
      this.unlocked = true;
      this._preloadSfx();
      if (!this.started) this._startAmbience();
    }

    /* ── SFX preload: fetch + decode all 5 MP3s lazily on first unlock ── */
    _preloadSfx() {
      if (this._sfxStarted || !this.ctx) return;
      this._sfxStarted = true;
      const ctx = this.ctx;
      const self = this;
      const names = Object.keys(SFX_FILES);
      const jobs = names.map(function (name) {
        const url = SFX_FILES[name];
        return fetch(url, { cache: 'force-cache' })
          .then(function (r) {
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return r.arrayBuffer();
          })
          .then(function (ab) {
            return new Promise(function (resolve, reject) {
              let p;
              try {
                p = ctx.decodeAudioData(ab, resolve, function (err) { reject(err || new Error('decode failed')); });
              } catch (e) { reject(e); return; }
              if (p && typeof p.then === 'function') p.then(resolve, reject);
            });
          })
          .then(function (buf) {
            self._sfxBuf[name] = buf;
            delete self._sfxFailed[name];
          })
          .catch(function (err) {
            self._sfxFailed[name] = String((err && err.message) || err || 'load failed');
          });
      });
      this._sfxLoadPromise = Promise.all(jobs).then(function () { return self.sfxState(); });
    }

    /* Play a decoded MP3 through sfxBus (respects mute / volume / limiter). */
    _playSfx(name) {
      if (!this._ready()) return false;
      const buf = this._sfxBuf[name];
      if (!buf) return false;
      try {
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.connect(this.sfxBus);
        src.start(0);
        return true;
      } catch (e) { return false; }
    }

    sfxState() {
      const names = Object.keys(SFX_FILES);
      const loaded = names.filter(function (n) { return !!this._sfxBuf[n]; }, this);
      const failed = names.filter(function (n) { return !!this._sfxFailed[n]; }, this);
      const pending = names.filter(function (n) { return !this._sfxBuf[n] && !this._sfxFailed[n]; }, this);
      return {
        total: names.length,
        loaded: loaded,
        failed: failed,
        failedReasons: Object.assign({}, this._sfxFailed),
        pending: pending,
        decoded: loaded.length === names.length,
        started: this._sfxStarted
      };
    }

    _onVisibility() {
      if (!this.ctx || !this.unlocked) return;
      if (document.hidden) { this.ctx.suspend().catch(function () {}); }
      else { this.ctx.resume().catch(function () {}); }
    }

    /* ── BGM ambience ──────────────────────────────────────── */
    _startAmbience() {
      if (this.started || !this.ctx) return;
      this.started = true;
      const ctx = this.ctx;
      const t0 = ctx.currentTime + 0.05;

      // ── warm pad (D3 + A3 + D4) ──
      const padOut = ctx.createGain();
      padOut.gain.value = 0.9;
      padOut.connect(this.bgmBus);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 520;
      lp.Q.value = 0.6;
      lp.connect(padOut);

      const padNotes = [
        { f: NOTE.D3, g: 0.085, type: 'triangle', det: -3 },
        { f: NOTE.A3, g: 0.06,  type: 'sine',     det: 4 },
        { f: NOTE.D4, g: 0.035, type: 'sine',     det: -5 }
      ];
      this._padOsc = [];
      padNotes.forEach(function (n) {
        const o = ctx.createOscillator();
        o.type = n.type;
        o.frequency.value = n.f;
        o.detune.value = n.det;
        const g = ctx.createGain();
        g.gain.value = n.g;
        o.connect(g);
        g.connect(lp);
        o.start(t0);
        this._padOsc.push({ osc: o, gain: g, base: n.g });
      }, this);

      // slow filter breathing
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.045;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 190;
      lfo.connect(lfoGain);
      lfoGain.connect(lp.frequency);
      lfo.start(t0);

      // gentle tremolo on the pad
      const trem = ctx.createOscillator();
      trem.frequency.value = 0.07;
      const tremGain = ctx.createGain();
      tremGain.gain.value = 0.16;
      trem.connect(tremGain);
      tremGain.connect(padOut.gain);
      trem.start(t0);

      // ── wind / breeze bed ──
      const wind = ctx.createBufferSource();
      wind.buffer = this._noiseBuf;
      wind.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 620;
      bp.Q.value = 0.45;
      const wlp = ctx.createBiquadFilter();
      wlp.type = 'lowpass';
      wlp.frequency.value = 1400;
      const wg = ctx.createGain();
      wg.gain.value = 0.5;
      wind.connect(bp);
      bp.connect(wlp);
      wlp.connect(wg);
      wg.connect(this.bgmBus);
      wind.start(t0);

      const wLfo = ctx.createOscillator();
      wLfo.frequency.value = 0.055;
      const wLfoGain = ctx.createGain();
      wLfoGain.gain.value = 320;
      wLfo.connect(wLfoGain);
      wLfoGain.connect(bp.frequency);
      wLfo.start(t0);

      const wAmp = ctx.createOscillator();
      wAmp.frequency.value = 0.085;
      const wAmpGain = ctx.createGain();
      wAmpGain.gain.value = 0.26;
      wAmp.connect(wAmpGain);
      wAmpGain.connect(wg.gain);
      wAmp.start(t0);

      // ── koto pluck scheduler ──
      this._stepDur = 60 / 72 / 2; // eighth notes at 72 bpm
      this._nextTime = ctx.currentTime + 1.1;
      this._step = 0;
      const self = this;
      this._timer = setInterval(function () { self._schedule(); }, 180);
      this._schedule();
    }

    _schedule() {
      if (!this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      while (this._nextTime < now + 0.5) {
        const i = this._step % PHRASE.length;
        const name = PHRASE[i];
        const t = this._nextTime;
        if (name) {
          const vary = (this._step % 32) >= 16 ? 0.86 : 1.0;
          this._pluck(NOTE[name], t, 0.26 * vary, this.pluckBus);
          // soft octave shimmer now and then
          if (i % 8 === 0) this._pluck(NOTE[name] * 2, t + this._stepDur * 0.5, 0.075, this.pluckBus);
        }
        if (BASS[i]) this._pluck(NOTE[BASS[i]], t, 0.15, this.pluckBus, 1.5);
        this._nextTime += this._stepDur;
        this._step++;
      }
    }

    _pluck(freq, time, peak, dest, decay) {
      const ctx = this.ctx;
      if (!ctx) return;
      const t = Math.max(time, ctx.currentTime + 0.005);
      const d = decay || 1.15;
      const out = ctx.createGain();
      out.gain.setValueAtTime(0.0001, t);
      out.gain.linearRampToValueAtTime(peak, t + 0.008);
      out.gain.exponentialRampToValueAtTime(0.0001, t + d);
      out.connect(dest || this.sfxBus);

      const o1 = ctx.createOscillator();
      o1.type = 'triangle';
      o1.frequency.setValueAtTime(freq * 1.008, t);
      o1.frequency.exponentialRampToValueAtTime(freq, t + 0.055);
      o1.connect(out);
      o1.start(t);
      o1.stop(t + d + 0.1);

      const o2 = ctx.createOscillator();
      o2.type = 'sine';
      o2.frequency.setValueAtTime(freq * 2.004, t);
      const g2 = ctx.createGain();
      g2.gain.value = 0.22;
      o2.connect(g2);
      g2.connect(out);
      o2.start(t);
      o2.stop(t + d + 0.1);
    }

    _bell(freq, t, peak, dur, dest) {
      const ctx = this.ctx;
      if (!ctx) return;
      const out = ctx.createGain();
      out.gain.setValueAtTime(0.0001, t);
      out.gain.linearRampToValueAtTime(peak, t + 0.006);
      out.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      out.connect(dest || this.sfxBus);
      const parts = [[1, 'sine', 1], [2.0, 'sine', 0.35], [2.76, 'sine', 0.16]];
      parts.forEach(function (p) {
        const o = ctx.createOscillator();
        o.type = p[1];
        o.frequency.value = freq * p[0];
        const g = ctx.createGain();
        g.gain.value = p[2];
        o.connect(g);
        g.connect(out);
        o.start(t);
        o.stop(t + dur + 0.08);
      });
    }

    _noiseBurst(t, peak, dur, type, freq) {
      const ctx = this.ctx;
      if (!ctx || !this._noiseBuf) return;
      const src = ctx.createBufferSource();
      src.buffer = this._noiseBuf;
      const f = ctx.createBiquadFilter();
      f.type = type || 'highpass';
      f.frequency.value = freq || 2400;
      const g = ctx.createGain();
      g.gain.setValueAtTime(peak, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f);
      f.connect(g);
      g.connect(this.sfxBus);
      src.start(t, Math.random() * 2);
      src.stop(t + dur + 0.03);
    }

    /* ── SFX (D-major fantasy 5-pack · synth fallback) ──────── */
    _ready() {
      return !!(this.ctx && this.sfxBus && this.ctx.state === 'running' && !this.mute.sfx && this.vol.sfx > 0);
    }

    click() { if (!this._ready()) return; if (!this._playSfx('click')) this._synthClick(); }
    select() { if (!this._ready()) return; if (!this._playSfx('select')) this._synthSelect(); }
    confirm() { if (!this._ready()) return; if (!this._playSfx('confirm')) this._synthChime(); }
    back() { if (!this._ready()) return; if (!this._playSfx('back')) this._synthClick(); }
    upgrade() { if (!this._ready()) return; if (!this._playSfx('upgrade')) this._synthChime(); }
    chime() { this.confirm(); }

    /* ── synth fallbacks (used only until the MP3 buffers are decoded) ── */
    _synthClick() {
      if (!this._ready()) return;
      const ctx = this.ctx, t = ctx.currentTime + 0.005;
      const o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.setValueAtTime(920, t);
      o.frequency.exponentialRampToValueAtTime(520, t + 0.07);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.32, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
      o.connect(g);
      g.connect(this.sfxBus);
      o.start(t);
      o.stop(t + 0.16);
      this._noiseBurst(t, 0.1, 0.035, 'highpass', 2600);
    }

    _synthSelect() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime + 0.008;
      this._pluck(NOTE.D5, t, 0.26, this.sfxBus, 0.6);
      this._pluck(NOTE.A5, t + 0.07, 0.17, this.sfxBus, 0.75);
    }

    _synthChime() {
      if (!this._ready()) return;
      const ctx = this.ctx, t = ctx.currentTime + 0.01;
      const seq = [NOTE.D5, NOTE.A5, NOTE.D6, NOTE.E5 * 2];
      seq.forEach(function (f, i) {
        this._bell(f, t + i * 0.07, 0.2 - i * 0.02, 1.35 - i * 0.1);
      }, this);
      this._noiseBurst(t, 0.05, 0.55, 'highpass', 5200);
    }

    toggle(on) {
      if (!this._ready()) return;
      const ctx = this.ctx, t = ctx.currentTime + 0.005;
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(on ? 1180 : 880, t);
      o.frequency.exponentialRampToValueAtTime(on ? 1620 : 620, t + 0.06);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.2, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
      o.connect(g);
      g.connect(this.sfxBus);
      o.start(t);
      o.stop(t + 0.13);
    }

    test() {
      if (!this._ready()) return;
      this._pluck(NOTE.D5, this.ctx.currentTime + 0.01, 0.3, this.sfxBus, 0.95);
    }

    blocked() {
      if (!this._ready()) return;
      const ctx = this.ctx, t = ctx.currentTime + 0.005;
      const o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.setValueAtTime(230, t);
      o.frequency.exponentialRampToValueAtTime(130, t + 0.14);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.26, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      o.connect(g);
      g.connect(this.sfxBus);
      o.start(t);
      o.stop(t + 0.24);
    }

    resetDone() {
      if (!this._ready()) return;
      const ctx = this.ctx, t = ctx.currentTime + 0.01;
      this._bell(NOTE.A5, t, 0.18, 0.7);
      this._bell(NOTE.E5, t + 0.11, 0.18, 1.0);
    }

    /* ── HERO SUMMON (gacha) — crisp bell cues, all respect sfx mute ── */
    summon(tier) {
      if (!this._ready()) return;
      const ctx = this.ctx, t = ctx.currentTime + 0.01;
      const seqs = {
        UR:  [NOTE.D5, NOTE.A5, NOTE.D6, NOTE.E5 * 2, NOTE.A5 * 2, NOTE.D6 * 2],
        SSR: [NOTE.D5, NOTE.A5, NOTE.D6, NOTE.E5 * 2, NOTE.A5 * 2],
        SR:  [NOTE.E5, NOTE.A5, NOTE.D6, NOTE.E5 * 2],
        R:   [NOTE.E5, NOTE.B4, NOTE.D6],
        N:   [NOTE.D5, NOTE.A5]
      };
      const seq = seqs[tier] || seqs.N;
      seq.forEach(function (f, i) { this._bell(f, t + i * 0.085, 0.2 - i * 0.012, 1.5 - i * 0.08); }, this);
      this._noiseBurst(t, tier === 'UR' ? 0.085 : 0.05, 0.7, 'highpass', 4800);
    }

    reveal(tier) {
      if (!this._ready()) return;
      const ctx = this.ctx, t = ctx.currentTime + 0.01;
      const bases = {
        UR:  [NOTE.D5, NOTE.E5 * 2, NOTE.A5 * 2, NOTE.D6 * 2],
        SSR: [NOTE.A5, NOTE.D6, NOTE.E5 * 2],
        SR:  [NOTE.A5, NOTE.D6]
      };
      const base = bases[tier] || [NOTE.A5];
      base.forEach(function (f, i) { this._bell(f, t + i * 0.11, 0.22 - i * 0.02, 1.7 - i * 0.1); }, this);
      this._noiseBurst(t, 0.06, 0.6, 'highpass', 5600);
    }

    cardFlip() {
      if (!this._ready()) return;
      const ctx = this.ctx, t = ctx.currentTime + 0.005;
      this._bell(NOTE.G5 * (1 + Math.random() * 0.05), t, 0.1, 0.4);
    }

    state() {
      return {
        ctx: this.ctx ? this.ctx.state : 'none',
        unlocked: this.unlocked,
        started: this.started,
        bgmGain: this.ctx ? Number(this.bgmBus.gain.value.toFixed(4)) : 0,
        sfxGain: this.ctx ? Number(this.sfxBus.gain.value.toFixed(4)) : 0,
        sfx: this.sfxState()
      };
    }
  }

  global.VeldrinAudio = new VeldrinAudio();
})(window);
