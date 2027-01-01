/* ═══════════════════════════════════════════════════════════════
   VELDRIN KNIGHTS — Canvas 2D living atmosphere
   • drifting sakura petals (tumbling, wind-swayed)
   • faint glowing blue foxfire embers + gold sparkles around shrine & logo
   Controlled live by Graphics Quality (high / medium / low) and Frame rate (30 / 60).
   ═══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const PRESET = {
    high:   { petals: 30, embers: 26, sparks: 10, dprMax: 2 },
    medium: { petals: 16, embers: 13, sparks: 5,  dprMax: 1.5 },
    low:    { petals: 7,  embers: 0,  sparks: 0,  dprMax: 1 }
  };

  const ZONES = [
    { x0: 0.05, x1: 0.43, y0: 0.24, y1: 0.60 }, // logo
    { x0: 0.42, x1: 0.63, y0: 0.34, y1: 0.80 }, // torii shrine
    { x0: 0.60, x1: 0.84, y0: 0.28, y1: 0.72 }  // white fox / foxfire
  ];

  function rand(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }

  /* ── pre-rendered sprites ── */
  function buildPetals() {
    const palettes = [
      ['rgba(255,244,249,0.98)', 'rgba(255,196,220,0.95)', 'rgba(247,131,178,0.92)'],
      ['rgba(255,232,242,0.98)', 'rgba(255,170,203,0.95)', 'rgba(232,105,156,0.92)'],
      ['rgba(255,250,252,0.98)', 'rgba(255,214,231,0.95)', 'rgba(255,158,196,0.92)'],
      ['rgba(255,224,238,0.98)', 'rgba(244,150,190,0.95)', 'rgba(210,88,140,0.92)']
    ];
    return palettes.map(function (pal) {
      const c = makeCanvas(64, 64);
      const x = c.getContext('2d');
      x.translate(32, 33);
      const g = x.createLinearGradient(0, -26, 0, 26);
      g.addColorStop(0, pal[0]);
      g.addColorStop(0.55, pal[1]);
      g.addColorStop(1, pal[2]);
      x.fillStyle = g;
      x.beginPath();
      x.moveTo(0, 26);
      x.bezierCurveTo(-16, 16, -23, -4, -12, -20);
      x.bezierCurveTo(-8, -26, -2, -24, 0, -16);
      x.bezierCurveTo(2, -24, 8, -26, 12, -20);
      x.bezierCurveTo(23, -4, 16, 16, 0, 26);
      x.closePath();
      x.fill();
      // soft vein + sheen
      x.strokeStyle = 'rgba(255,255,255,0.5)';
      x.lineWidth = 1.1;
      x.beginPath();
      x.moveTo(0, 22);
      x.quadraticCurveTo(-2, 2, 0, -12);
      x.stroke();
      x.fillStyle = 'rgba(255,255,255,0.28)';
      x.beginPath();
      x.ellipse(-6, -4, 4.5, 9, -0.5, 0, Math.PI * 2);
      x.fill();
      return c;
    });
  }

  function buildEmber() {
    const c = makeCanvas(96, 96);
    const x = c.getContext('2d');
    const g = x.createRadialGradient(48, 48, 0, 48, 48, 48);
    g.addColorStop(0, 'rgba(236,250,255,1)');
    g.addColorStop(0.12, 'rgba(170,224,255,0.95)');
    g.addColorStop(0.3, 'rgba(96,170,255,0.5)');
    g.addColorStop(0.58, 'rgba(52,120,255,0.16)');
    g.addColorStop(1, 'rgba(30,80,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 96, 96);
    return c;
  }

  function buildSpark() {
    const c = makeCanvas(64, 64);
    const x = c.getContext('2d');
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,252,235,1)');
    g.addColorStop(0.18, 'rgba(255,232,170,0.8)');
    g.addColorStop(0.5, 'rgba(255,205,110,0.18)');
    g.addColorStop(1, 'rgba(255,190,90,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
    x.strokeStyle = 'rgba(255,246,214,0.85)';
    x.lineWidth = 1.2;
    x.beginPath();
    x.moveTo(32, 8); x.lineTo(32, 56);
    x.moveTo(8, 32); x.lineTo(56, 32);
    x.stroke();
    return c;
  }

  class VeldrinFX {
    constructor() {
      this.canvas = null;
      this.ctx = null;
      this.w = 0; this.h = 0; this.dpr = 1;
      this.quality = 'high';
      this.fps = 60;
      this.petals = [];
      this.embers = [];
      this.sparks = [];
      this.t = 0;
      this._last = 0;
      this._acc = 0;
      this._raf = 0;
      this._frames = 0;
      this._fpsT = 0;
      this._measured = 0;
      this._sprites = null;
      this._paused = false;
      this._reduced = false;
      try {
        this._reduced = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
      } catch (e) { /* ignore */ }
    }

    attach(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', { alpha: true });
      this._sprites = {
        petals: buildPetals(),
        ember: buildEmber(),
        spark: buildSpark()
      };
      this._onResize = this.resize.bind(this);
      global.addEventListener('resize', this._onResize);
      global.addEventListener('orientationchange', this._onResize);
      this.resize();
      this.rebuild();
      this._last = 0; this._acc = 0;
      const self = this;
      this._loop = function (ts) { self._tick(ts); };
      this._raf = global.requestAnimationFrame(this._loop);
    }

    _targets() {
      const p = PRESET[this.quality] || PRESET.high;
      if (this._reduced) return { petals: Math.min(p.petals, 8), embers: 0, sparks: 0 };
      return p;
    }

    resize() {
      if (!this.canvas) return;
      const w = global.innerWidth, h = global.innerHeight;
      const dpr = Math.min(global.devicePixelRatio || 1, (PRESET[this.quality] || PRESET.high).dprMax);
      if (this.w === w && this.h === h && this.dpr === dpr) return;
      this.w = w; this.h = h; this.dpr = dpr;
      this.canvas.width = Math.max(1, Math.round(w * dpr));
      this.canvas.height = Math.max(1, Math.round(h * dpr));
    }

    setQuality(q) {
      if (!PRESET[q]) q = 'high';
      this.quality = q;
      this.resize();
      this.rebuild();
    }

    setFps(f) {
      this.fps = f >= 45 ? 60 : 30;
      this._acc = 0;
    }

    // Pause scene rendering while the lobby is on screen (title scene is faded out).
    // Also stops the rAF loop completely so zero frames are scheduled behind it.
    setPaused(on) {
      const next = !!on;
      if (this._paused === next) return;
      this._paused = next;
      if (next) {
        if (this._raf && global.cancelAnimationFrame) { try { global.cancelAnimationFrame(this._raf); } catch (e) { /* ignore */ } }
        this._raf = 0;
        if (this.ctx) {
          try { this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height); } catch (e) { /* ignore */ }
        }
      } else if (this._sprites && !this._raf) {
        this._last = 0; this._acc = 0;
        const self = this;
        this._loop = function (ts) { self._tick(ts); };
        this._raf = global.requestAnimationFrame(this._loop);
      }
    }

    /* ── population ── */
    rebuild() {
      if (!this._sprites) return;
      const tg = this._targets();
      this._fillPetals(tg.petals, true);
      this._fillEmbers(tg.embers, true);
      this._fillSparks(tg.sparks, true);
    }

    _newPetal(initial) {
      const z = rand(0.45, 1.25);
      const size = rand(11, 24) * (0.7 + z * 0.4);
      return {
        x: initial ? rand(-40, this.w + 40) : rand(-0.05 * this.w, 1.05 * this.w),
        y: initial ? rand(-40, this.h + 20) : rand(-80, -20),
        z: z,
        size: size,
        vx: -rand(16, 48),
        vy: rand(22, 56),
        rot: rand(0, Math.PI * 2),
        vr: rand(-0.9, 0.9),
        swayAmp: rand(10, 30),
        swayFreq: rand(0.5, 1.25),
        phase: rand(0, Math.PI * 2),
        flip: rand(0, Math.PI * 2),
        flipSpeed: rand(0.7, 2.0),
        alpha: rand(0.5, 0.95),
        sprite: (Math.random() * 4) | 0,
        t: rand(0, 10)
      };
    }

    _fillPetals(n, initial) {
      while (this.petals.length > n) this.petals.pop();
      while (this.petals.length < n) this.petals.push(this._newPetal(initial));
    }

    _newEmber(initial) {
      const zi = (Math.random() * ZONES.length) | 0;
      const zone = ZONES[zi];
      const p = initial ? Math.random() : 0;
      return {
        zone: zi,
        p: p,                       // 0 (bottom) → 1 (top)
        x: rand(zone.x0, zone.x1),
        y: rand(zone.y0, zone.y1),
        speed: rand(0.018, 0.045),  // fraction of zone height per second
        wander: rand(0.008, 0.022),
        wFreq: rand(0.4, 1.2),
        phase: rand(0, Math.PI * 2),
        pulse: rand(0.6, 1.6),
        size: rand(8, 22),
        t: rand(0, 10)
      };
    }

    _fillEmbers(n, initial) {
      while (this.embers.length > n) this.embers.pop();
      while (this.embers.length < n) this.embers.push(this._newEmber(initial));
    }

    _newSpark(initial) {
      const zone = ZONES[(Math.random() * ZONES.length) | 0];
      return {
        x: rand(zone.x0, zone.x1),
        y: rand(zone.y0, zone.y1),
        size: rand(6, 13),
        life: rand(0, 1),
        dur: rand(1.6, 3.4),
        phase: rand(0, Math.PI * 2)
      };
    }

    _fillSparks(n, initial) {
      while (this.sparks.length > n) this.sparks.pop();
      while (this.sparks.length < n) this.sparks.push(this._newSpark(initial));
    }

    /* ── loop ── */
    _tick(ts) {
      if (this._paused) { this._raf = 0; return; }
      this._raf = global.requestAnimationFrame(this._loop);
      if (!this.ctx) return;
      if (!this._last) { this._last = ts; this._fpsT = ts; return; }
      const stepMs = 1000 / this.fps;
      this._acc += ts - this._last;
      this._last = ts;
      if (this._acc < stepMs) return;
      let dt = this._acc / 1000;
      this._acc = this._acc % stepMs;
      if (dt > 0.08) dt = 0.08;
      this.t += dt;
      this._frames++;
      if (ts - this._fpsT >= 1000) {
        this._measured = Math.round(this._frames * 1000 / (ts - this._fpsT));
        this._frames = 0; this._fpsT = ts;
      }
      this._update(dt);
      this._draw();
    }

    _update(dt) {
      const w = this.w, h = this.h;
      for (let i = 0; i < this.petals.length; i++) {
        const p = this.petals[i];
        p.t += dt;
        p.x += (p.vx + Math.sin(p.t * p.swayFreq + p.phase) * p.swayAmp) * dt * p.z;
        p.y += p.vy * dt * p.z;
        p.rot += p.vr * dt;
        p.flip += p.flipSpeed * dt;
        if (p.y > h + 50 || p.x < -60) {
          const np = this._newPetal(false);
          np.y = rand(-90, -20);
          this.petals[i] = np;
        }
      }
      for (let i = 0; i < this.embers.length; i++) {
        const e = this.embers[i];
        e.t += dt;
        e.p += e.speed * dt;
        if (e.p >= 1) {
          this.embers[i] = this._newEmber(false);
          this.embers[i].p = 0;
        }
      }
      for (let i = 0; i < this.sparks.length; i++) {
        const s = this.sparks[i];
        s.life += dt / s.dur;
        if (s.life >= 1) this.sparks[i] = this._newSpark(false);
      }
    }

    _draw() {
      const ctx = this.ctx;
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.clearRect(0, 0, this.w, this.h);
      const w = this.w, h = this.h;

      // embers (additive glow) — behind petals
      if (this.embers.length) {
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < this.embers.length; i++) {
          const e = this.embers[i];
          const z = ZONES[e.zone];
          const x = (e.x + Math.sin(e.t * e.wFreq + e.phase) * e.wander) * w;
          const p = e.p;
          const y = (z.y1 - (z.y1 - z.y0) * p) * h;
          const env = Math.sin(Math.PI * clamp(p, 0, 1));
          const pulse = 0.55 + 0.45 * Math.sin(e.t * e.pulse + e.phase);
          const a = env * pulse * 0.8;
          if (a <= 0.01) continue;
          const s = e.size * (0.85 + 0.3 * pulse);
          ctx.globalAlpha = a;
          ctx.drawImage(this._sprites.ember, x - s, y - s, s * 2, s * 2);
        }
        // gold sparkles
        for (let i = 0; i < this.sparks.length; i++) {
          const s0 = this.sparks[i];
          const a = Math.sin(Math.PI * s0.life);
          const tw = 0.6 + 0.4 * Math.sin(this.t * 3 + s0.phase);
          ctx.globalAlpha = a * tw * 0.9;
          ctx.drawImage(this._sprites.spark, s0.x * w - s0.size, s0.y * h - s0.size, s0.size * 2, s0.size * 2);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
      }

      // sakura petals
      for (let i = 0; i < this.petals.length; i++) {
        const p = this.petals[i];
        const sp = this._sprites.petals[p.sprite];
        const flip = Math.cos(p.flip);
        const sx = p.size * p.z * (0.42 + 0.58 * Math.abs(flip));
        const sy = p.size * p.z;
        ctx.globalAlpha = p.alpha * (0.72 + 0.28 * Math.abs(flip));
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot + (flip < 0 ? 0.5 : 0));
        ctx.drawImage(sp, -sx, -sy, sx * 2, sy * 2);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }

    stats() {
      return {
        paused: this._paused,
        quality: this.quality,
        fpsTarget: this.fps,
        measuredFps: this._measured,
        petals: this.petals.length,
        embers: this.embers.length,
        sparks: this.sparks.length,
        canvas: [this.w, this.h],
        dpr: this.dpr
      };
    }
  }

  global.VeldrinFX = new VeldrinFX();
})(window);
