/* =====================================================================
   묵금록 · INK & GOLD — Canvas VFX (particles, slashes, swords, numbers)
   ===================================================================== */
'use strict';

const VFX = (() => {
  const cv = document.getElementById('vfx');
  const ctx = cv.getContext('2d');
  let W = 0, H = 0, DPR = 1;
  let parts = [];
  let raf = 0, last = 0;
  let running = false;

  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();
  const k = () => H / 720; // design scale

  function ensureLoop() {
    if (running) return;
    running = true; last = performance.now();
    raf = requestAnimationFrame(loop);
  }

  function add(p) { p.t = 0; parts.push(p); ensureLoop(); return p; }

  function rnd(a, b) { return a + Math.random() * (b - a); }

  /* ---------------- spawners ---------------- */
  function burst(x, y, o = {}) {
    const col = o.color || '#ffd257';
    const n = o.count || 18;
    for (let i = 0; i < n; i++) {
      const a = rnd(0, Math.PI * 2), sp = rnd(0.25, 1) * (o.speed || 320);
      add({ type: 'spark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (o.up || 60), g: o.gravity == null ? 520 : o.gravity, drag: 0.94, life: rnd(0.35, 0.8) * (o.life || 1), size: rnd(1.2, 2.8) * (o.size || 1) * k(), color: col, add: true });
    }
  }

  function embers(x, y, o = {}) {
    const col = o.color || '#ffcf6a';
    const n = o.count || 14;
    for (let i = 0; i < n; i++) {
      add({ type: 'dot', x: x + rnd(-1, 1) * (o.spread || 30) * k(), y: y + rnd(-1, 1) * (o.spread || 30) * k(), vx: rnd(-25, 25) * k(), vy: rnd(-140, -40) * k(), g: -20, drag: 0.985, life: rnd(0.6, 1.4) * (o.life || 1), size: rnd(1.2, 3.2) * k(), color: col, add: true });
    }
  }

  function inkSplash(x, y, o = {}) {
    const col = o.color || 'rgba(12,9,7,';
    const n = o.count || 10;
    for (let i = 0; i < n; i++) {
      const a = rnd(-Math.PI, 0), sp = rnd(0.3, 1) * (o.speed || 260);
      add({ type: 'ink', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 700, drag: 0.96, life: rnd(0.4, 0.9), size: rnd(4, 16) * k() * (o.size || 1), color: col });
    }
  }

  function slash(x, y, o = {}) {
    add({ type: 'slash', x, y, ang: o.ang == null ? -0.6 : o.ang, rad: (o.rad || 90) * k(), sweep: o.sweep || 1.9, width: (o.width || 10) * k(), color: o.color || '#ffe9a8', life: o.life || 0.3, flip: !!o.flip, spin: o.spin || 0 });
  }

  function ring(x, y, o = {}) {
    add({ type: 'ring', x, y, r: (o.r0 || 10) * k(), rv: (o.rv || 480) * k(), life: o.life || 0.45, width: (o.width || 6) * k(), color: o.color || '#ffd88c', squash: o.squash || 0.42 });
  }

  function text(x, y, str, o = {}) {
    const dx = o.dx != null ? o.dx * k() : rnd(-44, 44) * k();
    const dy = o.dy != null ? o.dy * k() : rnd(-26, 18) * k();
    add({ type: 'text', x: x + dx, y: y + dy, vy: -(o.rise || 110) * k(), life: o.life || 1.15, str: String(str), color: o.color || '#fff3d0', crit: !!o.crit, size: (o.size || 26) * k(), delay: o.delay || 0, critLabel: o.critLabel || 'CRIT!' });
  }

  function blade(x, y0, y1, o = {}) {
    add({ type: 'blade', x, y: y0, y1, vy: (o.speed || 2600) * k(), life: 3, ang: o.ang == null ? rnd(-0.12, 0.12) : o.ang, len: (o.len || 150) * k(), onLand: o.onLand, color: o.color || '#ffe08a', delay: o.delay || 0 });
  }

  function lightning(x0, y0, x1, y1, o = {}) {
    const segs = 9, pts = [[x0, y0]];
    let dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy);
    const nx = -dy / len, ny = dx / len;
    const jag = (o.jag || 22) * k();
    for (let i = 1; i < segs; i++) {
      const t = i / segs, off = rnd(-jag, jag) * Math.sin(t * Math.PI);
      pts.push([x0 + dx * t + nx * off, y0 + dy * t + ny * off]);
    }
    pts.push([x1, y1]);
    add({ type: 'bolt', pts, life: o.life || 0.35, width: (o.width || 5) * k(), color: o.color || '#ff5a4a', delay: o.delay || 0 });
  }

  function shardBurst(x, y, o = {}) {
    const n = o.count || 14;
    for (let i = 0; i < n; i++) {
      const a = rnd(0, Math.PI * 2), sp = rnd(0.3, 1) * (o.speed || 420);
      add({ type: 'shard', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, g: 620, drag: 0.97, life: rnd(0.5, 1.0), size: rnd(6, 16) * k(), rot: rnd(0, 6.28), vr: rnd(-6, 6), color: o.color || '#bfeaff' });
    }
  }

  function flame(x, y, o = {}) {
    const col = o.color || '#ff8a3c';
    const n = o.count || 26;
    for (let i = 0; i < n; i++) {
      const a = rnd(0, Math.PI * 2), sp = rnd(0.2, 1) * (o.speed || 380);
      add({ type: 'dot', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 120, g: -160, drag: 0.94, life: rnd(0.35, 0.8), size: rnd(3, 9) * k(), color: col, add: true });
    }
  }

  /* ---------------- per-ult VFX orchestrations ---------------- */
  function ultSwordRain(targets, onHit, opts = {}) {
    // five golden spirit blades rain from the sky on each target
    const n = targets.length;
    const hits = 5;
    for (let h = 0; h < hits; h++) {
      targets.forEach((tg, ti) => {
        const x = tg.x + rnd(-70, 70) * k() * 0.6, delay = (h * 0.16 + ti * 0.05) * 1000;
        ring(x, tg.y, { color: 'rgba(255,215,120,.9)', r0: 8, rv: 900, life: 0.35, width: 3 });
      });
    }
    for (let h = 0; h < hits; h++) {
      for (const tg of targets) {
        const idx = h;
        setTimeout(() => {
          const x = tg.x + rnd(-60, 60) * k();
          blade(x, -120 * k(), tg.y, { len: 170, speed: 3000, onLand: () => {
            burst(x, tg.y, { color: '#ffd257', count: 14, speed: 360, gravity: 300 });
            ring(x, tg.y, { color: '#fff0b8', r0: 6, rv: 1200, life: 0.3, width: 4 });
            inkSplash(x, tg.y, { count: 5, speed: 220 });
            slash(x, tg.y - 30 * k(), { ang: -1.2 + rnd(-0.4, 0.4), rad: 60, width: 6, color: '#ffe9a8', life: 0.22 });
            if (onHit) onHit(idx, tg);
          } });
        }, (h * 150));
      }
    }
  }

  /* ---------------- draw ---------------- */
  function draw(dt) {
    ctx.clearRect(0, 0, W, H);
    const alive = [];
    for (const p of parts) {
      if (p.delay > 0) { p.delay -= dt; alive.push(p); continue; }
      p.t += dt;
      const u = p.t / p.life;
      if (u >= 1) { if (p.type === 'blade' && !p.landed) { p.landed = true; if (p.onLand) p.onLand(); } continue; }
      alive.push(p);

      if (p.type === 'dot' || p.type === 'spark') {
        p.vy += (p.g || 0) * dt; p.vx *= Math.pow(p.drag || 1, dt * 60); p.vy *= Math.pow(p.drag || 1, dt * 60);
        p.x += p.vx * dt; p.y += p.vy * dt;
        const a = (1 - u) * (1 - u);
        ctx.globalCompositeOperation = p.add ? 'lighter' : 'source-over';
        if (p.type === 'spark') {
          ctx.strokeStyle = p.color; ctx.globalAlpha = a; ctx.lineWidth = p.size; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035); ctx.stroke();
        } else {
          ctx.fillStyle = p.color; ctx.globalAlpha = a;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (0.6 + 0.6 * (1 - u)), 0, 6.283); ctx.fill();
        }
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      } else if (p.type === 'ink') {
        p.vy += p.g * dt; p.vx *= Math.pow(p.drag, dt * 60); p.vy *= Math.pow(p.drag, dt * 60);
        p.x += p.vx * dt; p.y += p.vy * dt;
        const a = (1 - u);
        ctx.fillStyle = p.color + (a * 0.85).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (0.5 + u), 0, 6.283); ctx.fill();
      } else if (p.type === 'slash') {
        const prog = Math.min(1, u * 1.9);
        const a = u < 0.35 ? 1 : 1 - (u - 0.35) / 0.65;
        const r = p.rad * (0.7 + 0.5 * prog);
        const a0 = p.ang - p.sweep / 2, a1 = p.ang + p.sweep / 2;
        const cur = a0 + (a1 - a0) * prog;
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        const grad = ctx.createLinearGradient(p.x + Math.cos(a0) * r, p.y + Math.sin(a0) * r, p.x + Math.cos(cur) * r, p.y + Math.sin(cur) * r);
        grad.addColorStop(0, 'rgba(255,255,255,0)');
        grad.addColorStop(1, p.color);
        ctx.strokeStyle = grad; ctx.globalAlpha = Math.max(0, a);
        ctx.lineWidth = p.width * (1.15 - 0.5 * prog);
        ctx.beginPath(); ctx.arc(p.x, p.y, r, a0, cur, p.flip); ctx.stroke();
        // core white line
        ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = Math.max(1, p.width * 0.28);
        ctx.beginPath(); ctx.arc(p.x, p.y, r, Math.max(a0, cur - 0.5), cur, p.flip); ctx.stroke();
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      } else if (p.type === 'ring') {
        p.r += p.rv * dt; p.rv *= Math.pow(0.93, dt * 60);
        const a = 1 - u;
        ctx.save(); ctx.translate(p.x, p.y); ctx.scale(1, p.squash);
        ctx.strokeStyle = p.color; ctx.globalAlpha = a * 0.9; ctx.lineWidth = p.width * (0.4 + 0.6 * (1 - u));
        ctx.beginPath(); ctx.arc(0, 0, p.r, 0, 6.283); ctx.stroke(); ctx.restore();
        ctx.globalAlpha = 1;
      } else if (p.type === 'text') {
        const inPop = Math.min(1, p.t / 0.16);
        const pop = 1 + (1 - inPop) * 0.9;
        const a = u < 0.7 ? 1 : 1 - (u - 0.7) / 0.3;
        p.y += p.vy * dt; p.vy *= Math.pow(0.9, dt * 60);
        ctx.save(); ctx.translate(p.x, p.y); ctx.scale(pop, pop);
        ctx.globalAlpha = Math.max(0, a);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const fs = p.size;
        ctx.font = `900 ${fs}px "Trebuchet MS","Noto Sans CJK KR",sans-serif`;
        ctx.lineJoin = 'round';
        if (p.crit) {
          const g = ctx.createLinearGradient(0, -fs * 0.6, 0, fs * 0.6);
          g.addColorStop(0, '#fffbe0'); g.addColorStop(0.45, '#ffd257'); g.addColorStop(1, '#ff8a1e');
          ctx.lineWidth = fs * 0.24; ctx.strokeStyle = 'rgba(40,14,0,.92)'; ctx.strokeText(p.str, 0, 0);
          ctx.fillStyle = g; ctx.fillText(p.str, 0, 0);
          ctx.font = `900 ${fs * 0.52}px "Trebuchet MS",sans-serif`;
          ctx.lineWidth = fs * 0.14; ctx.strokeText(p.critLabel, fs * 0.9, -fs * 0.42);
          ctx.fillStyle = '#fff3c0'; ctx.fillText(p.critLabel, fs * 0.9, -fs * 0.42);
        } else {
          ctx.lineWidth = fs * 0.22; ctx.strokeStyle = 'rgba(10,6,4,.9)'; ctx.strokeText(p.str, 0, 0);
          ctx.fillStyle = p.color; ctx.fillText(p.str, 0, 0);
        }
        ctx.restore(); ctx.globalAlpha = 1;
      } else if (p.type === 'blade') {
        p.y += p.vy * dt;
        if (p.y >= p.y1) { p.y = p.y1; p.t = p.life; if (!p.landed) { p.landed = true; if (p.onLand) p.onLand(); } continue; }
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.ang);
        const L = p.len, Wd = L * 0.13;
        // trail
        const tg = ctx.createLinearGradient(0, -L * 1.9, 0, 0);
        tg.addColorStop(0, 'rgba(255,220,120,0)'); tg.addColorStop(1, 'rgba(255,225,140,.8)');
        ctx.fillStyle = tg; ctx.globalCompositeOperation = 'lighter';
        ctx.beginPath(); ctx.moveTo(-Wd * 0.5, -L * 1.9); ctx.lineTo(0, 0); ctx.lineTo(Wd * 0.5, -L * 1.9); ctx.closePath(); ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
        // glow
        ctx.shadowColor = p.color; ctx.shadowBlur = 26;
        const bg = ctx.createLinearGradient(-Wd, 0, Wd, 0);
        bg.addColorStop(0, '#ffe9a8'); bg.addColorStop(0.5, '#fff8dd'); bg.addColorStop(1, '#d99a2e');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(Wd, -L * 0.22); ctx.lineTo(Wd * 0.62, -L * 0.86); ctx.lineTo(0, -L); ctx.lineTo(-Wd * 0.62, -L * 0.86); ctx.lineTo(-Wd, -L * 0.22); ctx.closePath(); ctx.fill();
        // guard
        ctx.fillStyle = '#b9771d'; ctx.fillRect(-Wd * 1.5, -L * 0.2, Wd * 3, L * 0.05);
        ctx.fillRect(-Wd * 0.28, -L * 0.2, Wd * 0.56, L * 0.3);
        ctx.restore();
      } else if (p.type === 'bolt') {
        const flick = (Math.sin(p.t * 90) * 0.5 + 0.5) * 0.6 + 0.4;
        const a = Math.min(1, (1 - u) * 1.6) * flick;
        ctx.globalCompositeOperation = 'lighter'; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.strokeStyle = p.color; ctx.globalAlpha = a; ctx.lineWidth = p.width;
        ctx.beginPath(); p.pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = p.width * 0.38; ctx.beginPath();
        p.pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      } else if (p.type === 'shard') {
        p.vy += p.g * dt; p.vx *= Math.pow(p.drag, dt * 60); p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        const a = 1 - u * u;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.globalAlpha = a; ctx.fillStyle = p.color; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.2;
        const s = p.size;
        ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 0.5, 0); ctx.lineTo(0, s); ctx.lineTo(-s * 0.5, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore(); ctx.globalAlpha = 1;
      }
    }
    parts = alive;
    if (parts.length === 0) { running = false; ctx.clearRect(0, 0, W, H); return; }
    raf = requestAnimationFrame(loop);
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    draw(dt);
  }

  function clear() { parts.length = 0; ctx.clearRect(0, 0, W, H); }

  return { resize, burst, embers, inkSplash, slash, ring, text, blade, lightning, shardBurst, flame, ultSwordRain, clear, get k() { return k(); }, get W() { return W; }, get H() { return H; } };
})();

/* =====================================================================
   Ambient lobby embers (separate faint canvas under the UI)
   ===================================================================== */
const Ambient = (() => {
  const cv = document.getElementById('ambient');
  const ctx = cv.getContext('2d');
  let W = 0, H = 0, DPR = 1, embers = [], raf = 0, on = false, last = 0;

  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  window.addEventListener('resize', resize); resize();

  function seed() {
    embers = [];
    for (let i = 0; i < 46; i++) {
      embers.push({ x: Math.random() * W, y: Math.random() * H, r: (Math.random() * 2.2 + 0.8) * (H / 720), vy: -(Math.random() * 26 + 10) * (H / 720), vx: (Math.random() - 0.5) * 14 * (H / 720), ph: Math.random() * 6.28, sp: Math.random() * 1.6 + 0.6, a: Math.random() * 0.5 + 0.25, hue: Math.random() < 0.25 ? '255,170,90' : '255,215,130' });
    }
  }
  function start() { if (on) return; on = true; if (!embers.length) seed(); last = performance.now(); raf = requestAnimationFrame(loop); }
  function stop() { on = false; cancelAnimationFrame(raf); ctx.clearRect(0, 0, W, H); }
  function loop(now) {
    if (!on) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    for (const e of embers) {
      e.ph += dt * e.sp; e.y += e.vy * dt; e.x += (e.vx + Math.sin(e.ph) * 12 * (H / 720)) * dt;
      if (e.y < -10) { e.y = H + 10; e.x = Math.random() * W; }
      const tw = 0.55 + 0.45 * Math.sin(e.ph * 2.3);
      ctx.fillStyle = `rgba(${e.hue},${(e.a * tw).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(e.x, e.y, e.r * (0.7 + 0.5 * tw), 0, 6.283); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    raf = requestAnimationFrame(loop);
  }
  return { start, stop, resize };
})();
