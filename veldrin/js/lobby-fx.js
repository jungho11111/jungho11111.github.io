/* ═══════════════════════════════════════════════════════════════
   VELDRIN KNIGHTS — Step 0.6 Winter Lobby Living Atmosphere
   Canvas 2D, honours the existing Settings modal:
     • Graphics Quality (high / medium / low) → density + dpr cap
     • Frame rate (30 / 60) → rAF throttle
   • multi-depth falling snow (soft far specks + crisp near flakes)
   • drifting blue foxfire embers around the shrine path
   • tap burst: snow puff when the representative hero is tapped
   ═══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const PRESET = {
    high:   { snow: 120, embers: 18, dprMax: 2 },
    medium: { snow: 62,  embers: 9,  dprMax: 1.5 },
    low:    { snow: 22,  embers: 0,  dprMax: 1 }
  };

  // Emission zones in viewport fractions — along the shrine path toward the torii & pines.
  const ZONES = [
    { x0: 0.28, x1: 0.60, y0: 0.50, y1: 0.86 },
    { x0: 0.56, x1: 0.82, y0: 0.40, y1: 0.74 },
    { x0: 0.78, x1: 0.96, y0: 0.56, y1: 0.86 }
  ];

  function rand(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }

  function buildSnowSoft() {
    const c = makeCanvas(64, 64);
    const x = c.getContext('2d');
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.32, 'rgba(240,248,255,0.92)');
    g.addColorStop(0.62, 'rgba(206,228,255,0.35)');
    g.addColorStop(1, 'rgba(180,212,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
    return c;
  }

  function buildSnowCrystal() {
    const c = makeCanvas(64, 64);
    const x = c.getContext('2d');
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 30);
    g.addColorStop(0, 'rgba(255,255,255,0.95)');
    g.addColorStop(0.5, 'rgba(235,246,255,0.45)');
    g.addColorStop(1, 'rgba(210,232,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
    x.translate(32, 32);
    x.strokeStyle = 'rgba(250,253,255,0.92)';
    x.lineWidth = 1.7;
    x.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      x.save();
      x.rotate((Math.PI / 3) * i);
      x.beginPath();
      x.moveTo(0, 0);
      x.lineTo(0, -19);
      x.moveTo(0, -11); x.lineTo(-5, -16);
      x.moveTo(0, -11); x.lineTo(5, -16);
      x.stroke();
      x.restore();
    }
    x.fillStyle = 'rgba(255,255,255,0.95)';
    x.beginPath();
    x.arc(0, 0, 3.4, 0, Math.PI * 2);
    x.fill();
    return c;
  }

  function buildEmber() {
    const c = makeCanvas(96, 96);
    const x = c.getContext('2d');
    const g = x.createRadialGradient(48, 48, 0, 48, 48, 48);
    g.addColorStop(0, 'rgba(240,252,255,1)');
    g.addColorStop(0.12, 'rgba(170,226,255,0.95)');
    g.addColorStop(0.3, 'rgba(96,172,255,0.52)');
    g.addColorStop(0.58, 'rgba(52,122,255,0.17)');
    g.addColorStop(1, 'rgba(30,80,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 96, 96);
    return c;
  }

  function buildBurstFlake() {
    const c = makeCanvas(32, 32);
    const x = c.getContext('2d');
    const g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.45, 'rgba(224,240,255,0.8)');
    g.addColorStop(1, 'rgba(190,220,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 32, 32);
    return c;
  }

  class VeldrinLobbyFX {
    constructor() {
      this.canvas = null;
      this.ctx = null;
      this.w = 0; this.h = 0; this.dpr = 1;
      this.quality = 'high';
      this.fps = 60;
      this.snow = [];
      this.embers = [];
      this.bursts = [];
      this.running = false;
      this._paused = false;
      this.t = 0;
      this._last = 0;
      this._acc = 0;
      this._raf = 0;
      this._attached = false;
      this._sprites = null;
      this._reduced = false;
      try {
        this._reduced = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
      } catch (e) { /* ignore */ }
    }

    attach(canvas) {
      if (this._attached || !canvas || !canvas.getContext) return;
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', { alpha: true });
      this._sprites = {
        soft: buildSnowSoft(),
        crystal: buildSnowCrystal(),
        ember: buildEmber(),
        puff: buildBurstFlake()
      };
      this._onResize = this.resize.bind(this);
      global.addEventListener('resize', this._onResize);
      global.addEventListener('orientationchange', this._onResize);
      this._attached = true;
      this.resize();
    }

    _targets() {
      const p = PRESET[this.quality] || PRESET.high;
      if (this._reduced) return { snow: Math.min(p.snow, 26), embers: 0 };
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

    rebuild() {
      if (!this._sprites) return;
      const tg = this._targets();
      this._fillSnow(tg.snow, true);
      this._fillEmbers(tg.embers, true);
    }

    /* ── particle factories ── */
    _newSnow(initial) {
      const z = rand(0.32, 1.25);              // depth factor: far → near
      const big = z > 1.0;
      const size = (big ? rand(7, 12) : rand(2.2, 5.2) * (0.55 + z * 0.5));
      return {
        x: initial ? rand(-30, this.w + 30) : rand(-0.08 * this.w, 1.06 * this.w),
        y: initial ? rand(-30, this.h + 10) : rand(-50, -10),
        z: z,
        size: size,
        vx: -rand(10, 30) * z,
        vy: rand(24, 58) * (0.6 + z * 0.55),
        swayAmp: rand(8, 24) * (0.5 + z * 0.5),
        swayFreq: rand(0.45, 1.15),
        phase: rand(0, Math.PI * 2),
        alpha: rand(0.38, 0.92) * (big ? 0.85 : 1),
        rot: rand(0, Math.PI * 2),
        vr: rand(-0.7, 0.7),
        big: big,
        crystal: big && Math.random() < 0.55,
        t: rand(0, 10)
      };
    }

    _fillSnow(n, initial) {
      const list = this.snow;
      while (list.length > n) list.pop();
      while (list.length < n) list.push(this._newSnow(initial));
    }

    _newEmber(initial) {
      const zi = (Math.random() * ZONES.length) | 0;
      const zone = ZONES[zi];
      return {
        zone: zi,
        p: initial ? Math.random() : 0,
        x: rand(zone.x0, zone.x1),
        speed: rand(0.016, 0.042),
        wander: rand(0.008, 0.02),
        wFreq: rand(0.4, 1.1),
        pulse: rand(0.7, 1.8),
        size: rand(5, 15),
        phase: rand(0, Math.PI * 2),
        t: rand(0, 10)
      };
    }

    _fillEmbers(n, initial) {
      const list = this.embers;
      while (list.length > n) list.pop();
      while (list.length < n) list.push(this._newEmber(initial));
    }

    /* ── snow burst on hero tap ── */
    burst(x, y, count) {
      if (!this._sprites) return;
      if (this._reduced) count = Math.min(count || 14, 8);
      const n = count || 26;
      for (let i = 0; i < n; i++) {
        const a = rand(-Math.PI * 0.95, -Math.PI * 0.05); // upward fan
        const sp = rand(70, 240);
        this.bursts.push({
          x: x + rand(-18, 18),
          y: y + rand(-14, 14),
          vx: Math.cos(a) * sp * rand(0.5, 1),
          vy: Math.sin(a) * sp * rand(0.55, 1),
          size: rand(3, 9),
          life: 0,
          dur: rand(0.55, 1.15),
          rot: rand(0, Math.PI * 2),
          vr: rand(-4, 4),
          drift: rand(-26, 26)
        });
      }
      if (this.bursts.length > 140) this.bursts.splice(0, this.bursts.length - 140);
    }

    /* ── lifecycle ── */
    start() {
      if (this.running || !this._sprites) return;
      this.running = true;
      this._paused = false;
      this.resize();
      this.rebuild();
      this._last = 0; this._acc = 0;
      const self = this;
      this._loop = function (ts) { self._tick(ts); };
      this._raf = global.requestAnimationFrame(this._loop);
    }

    stop() {
      this.running = false;
      this._paused = false;
      if (this._raf && global.cancelAnimationFrame) { try { global.cancelAnimationFrame(this._raf); } catch (e) { /* ignore */ } }
      this._raf = 0;
      if (this.ctx) this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    /* Pause the rAF loop entirely while Roster / Codex / a modal covers the
       lobby — zero wasted GPU frames behind opaque screens. */
    setPaused(on) {
      const next = !!on;
      if (this._paused === next) return;
      this._paused = next;
      if (next) {
        if (this._raf && global.cancelAnimationFrame) { try { global.cancelAnimationFrame(this._raf); } catch (e) { /* ignore */ } }
        this._raf = 0;
        if (this.ctx) { try { this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height); } catch (e) { /* ignore */ } }
      } else if (this.running && !this._raf && this._sprites) {
        this._last = 0; this._acc = 0;
        const self = this;
        this._loop = function (ts) { self._tick(ts); };
        this._raf = global.requestAnimationFrame(this._loop);
      }
    }

    _tick(ts) {
      if (!this.running || this._paused) { this._raf = 0; return; }
      this._raf = global.requestAnimationFrame(this._loop);
      if (!this.ctx) return;
      if (!this._last) { this._last = ts; return; }
      const stepMs = 1000 / this.fps;
      this._acc += ts - this._last;
      this._last = ts;
      if (this._acc < stepMs) return;
      let dt = this._acc / 1000;
      this._acc = this._acc % stepMs;
      if (dt > 0.08) dt = 0.08;
      this.t += dt;
      this._update(dt);
      this._draw();
    }

    _update(dt) {
      const w = this.w, h = this.h;
      for (let i = 0; i < this.snow.length; i++) {
        const p = this.snow[i];
        p.t += dt;
        p.x += (p.vx + Math.sin(p.t * p.swayFreq + p.phase) * p.swayAmp) * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        if (p.y > h + 26 || p.x < -40) {
          const np = this._newSnow(false);
          np.y = rand(-60, -12);
          this.snow[i] = np;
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
      for (let i = this.bursts.length - 1; i >= 0; i--) {
        const b = this.bursts[i];
        b.life += dt;
        if (b.life >= b.dur) { this.bursts.splice(i, 1); continue; }
        b.vy += 420 * dt;
        b.vx *= (1 - 1.4 * dt);
        b.x += (b.vx + b.drift * Math.sin(b.life * 5)) * dt;
        b.y += b.vy * dt;
        b.rot += b.vr * dt;
      }
    }

    _draw() {
      const ctx = this.ctx;
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.clearRect(0, 0, this.w, this.h);
      const w = this.w, h = this.h;

      // foxfire embers (additive) — behind snow
      if (this.embers.length) {
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < this.embers.length; i++) {
          const e = this.embers[i];
          const z = ZONES[e.zone];
          const x = (e.x + Math.sin(e.t * e.wFreq + e.phase) * e.wander) * w;
          const y = (z.y1 - (z.y1 - z.y0) * e.p) * h;
          const env = Math.sin(Math.PI * clamp(e.p, 0, 1));
          const pulse = 0.55 + 0.45 * Math.sin(e.t * e.pulse + e.phase);
          const a = env * pulse * 0.72;
          if (a <= 0.01) continue;
          const s = e.size * (0.9 + 0.35 * pulse);
          ctx.globalAlpha = a;
          ctx.drawImage(this._sprites.ember, x - s, y - s, s * 2, s * 2);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
      }

      // falling snow — far to near for depth
      for (let i = 0; i < this.snow.length; i++) {
        const p = this.snow[i];
        ctx.globalAlpha = p.alpha;
        if (p.big) {
          const sp = p.crystal ? this._sprites.crystal : this._sprites.soft;
          const s = p.size;
          if (p.crystal) {
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.drawImage(sp, -s, -s, s * 2, s * 2);
            ctx.restore();
          } else {
            ctx.drawImage(sp, p.x - s, p.y - s, s * 2, s * 2);
          }
        } else {
          const s = p.size * 2.1;
          ctx.drawImage(this._sprites.soft, p.x - s, p.y - s, s * 2, s * 2);
        }
      }
      ctx.globalAlpha = 1;

      // tap-burst snow puffs
      if (this.bursts.length) {
        for (let i = 0; i < this.bursts.length; i++) {
          const b = this.bursts[i];
          const k = b.life / b.dur;
          const a = Math.sin(Math.PI * Math.min(1, k * 1.15)) * 0.95;
          const s = b.size * (0.6 + k * 0.7);
          ctx.globalAlpha = a;
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.rotate(b.rot);
          ctx.drawImage(this._sprites.puff, -s, -s, s * 2, s * 2);
          ctx.restore();
        }
        ctx.globalAlpha = 1;
      }
    }

    stats() {
      return {
        running: this.running,
        paused: this._paused,
        quality: this.quality,
        fpsTarget: this.fps,
        snow: this.snow.length,
        embers: this.embers.length,
        canvas: [this.w, this.h],
        dpr: this.dpr
      };
    }
  }

  global.VeldrinLobbyFX = new VeldrinLobbyFX();
})(window);
