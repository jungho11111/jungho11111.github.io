/* 🦴 Chibi Knight — Part-separated Hierarchical Skeletal Rig Demo
 * 8 RGBA parts, 9 bones (pelvis → torso → head / arm_front → sword / arm_back / cape, pelvis → leg_front / leg_back)
 * Pure Canvas 2D, no dependencies.
 */
(function () {
  'use strict';

  const $ = (s) => document.querySelector(s);
  const canvas = $('#cv');
  const ctx = canvas.getContext('2d');
  const appEl = $('#app');
  const statusChip = $('#statuschip');
  const hintEl = $('#hint');

  // ------------------------------------------------------------------ state
  const state = {
    dpr: 1, cw: 0, ch: 0,
    anim: 'idle', t: 0, speed: 1,
    bones: false, exploded: false, bg: 'dark',
    frozen: false, hitstop: 0,
    shakeT: 0, shakeDur: 1, shakeAmp: 0,
    hitTint: 0, flashA: 0, flashColor: '255,255,255',
    started: false,
  };

  const rig = { data: null, imgs: {}, bones: [], boneByName: {}, order: [], parts: {}, pivots: {} };

  // ------------------------------------------------------------------ math
  const I = [1, 0, 0, 1, 0, 0];
  function mm(a, b) {
    return [
      a[0] * b[0] + a[2] * b[1],
      a[1] * b[0] + a[3] * b[1],
      a[0] * b[2] + a[2] * b[3],
      a[1] * b[2] + a[3] * b[3],
      a[0] * b[4] + a[2] * b[5] + a[4],
      a[1] * b[4] + a[3] * b[5] + a[5],
    ];
  }
  function mT(x, y) { return [1, 0, 0, 1, x, y]; }
  function mR(deg) {
    const r = deg * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
    return [c, s, -s, c, 0, 0];
  }
  function mApply(m, x, y) { return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }
  function mVec(m, x, y) { return [m[0] * x + m[2] * y, m[1] * x + m[3] * y]; }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  const rad = (d) => d * Math.PI / 180;

  // ------------------------------------------------------------------ poses
  const BONE_NAMES = ['pelvis', 'torso', 'head', 'arm_front', 'sword', 'arm_back', 'cape', 'leg_front', 'leg_back'];

  function fullPose(p) {
    const out = {};
    for (const b of BONE_NAMES) {
      const v = (p && p[b]) || [0, 0, 0];
      out[b] = [v[0] || 0, v[1] || 0, v[2] || 0];
    }
    return out;
  }

  const EASE = {
    lin: (u) => u,
    inout: (u) => u * u * (3 - 2 * u),
    in: (u) => u * u,
    in3: (u) => u * u * u,
    out: (u) => 1 - (1 - u) * (1 - u),
    out3: (u) => 1 - Math.pow(1 - u, 3),
    outback: (u) => { const c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); },
  };

  function evalKeys(keys, t) {
    const n = keys.length;
    if (t <= keys[0].t) return fullPose(keys[0].pose);
    if (t >= keys[n - 1].t) return fullPose(keys[n - 1].pose);
    let i = 1;
    while (i < n && keys[i].t < t) i++;
    const a = keys[i - 1], b = keys[i];
    let u = (t - a.t) / Math.max(1e-6, b.t - a.t);
    u = clamp(u, 0, 1);
    u = (EASE[b.ease || 'inout'] || EASE.inout)(u);
    const out = {};
    for (const bn of BONE_NAMES) {
      const pa = a.pose[bn] || [0, 0, 0], pb = b.pose[bn] || [0, 0, 0];
      out[bn] = [lerp(pa[0], pb[0], u), lerp(pa[1], pb[1], u), lerp(pa[2], pb[2], u)];
    }
    return out;
  }

  // ------------------------------------------------------------------ animations
  const ANIMS = {};
  const ANIM_LABEL = { idle: '대기', walk: '걷기', attack: '공격', skill: '스킬', hit: '피격' };
  const ONE_SHOT = { attack: 1.0, skill: 1.5, hit: 0.65 };

  // Idle — breathing, shoulder/head 0.1s offset, cape wave
  ANIMS.idle = {
    loop: 2.6,
    pose(t) {
      const w = 2 * Math.PI / 2.6, p = t * w, s = Math.sin;
      return fullPose({
        pelvis: [0.5 * s(p - 0.3), 0, 1.4 * s(p)],
        torso: [0.9 * s(p - 0.5), 0, 1.0 * s(p - 0.35)],
        head: [1.2 * s(p - 0.9), 0, 0.9 * s(p - 0.75)],
        arm_front: [1.9 * s(p - 0.8), 0, 0],
        arm_back: [-1.7 * s(p - 0.8), 0, 0],
        sword: [2.4 * s(p - 1.25), 0, 0],
        cape: [2.6 * s(p - 1.05) + 1.3 * s(2 * p - 0.4), 0, 0],
        leg_front: [0, 0, 0],
        leg_back: [0, 0, 0],
      });
    },
  };

  // Walk — cross arm/leg swing, vertical bounce, cape flapping behind
  ANIMS.walk = {
    loop: 0.82,
    pose(t) {
      const w = 2 * Math.PI / 0.82, p = t * w, s = Math.sin;
      const sw = s(p);
      const bounce = 20 * sw * sw - 2; // body dips as legs spread, grounded feet
      return fullPose({
        pelvis: [1.8 * sw, 0, bounce],
        torso: [2.6 + 2.2 * sw, 0, -1.2],
        head: [-1.6 * sw - 1.0, 0, 0.8 * s(p - 0.5)],
        arm_front: [12 * sw, 0, 0],
        arm_back: [-18 * sw, 0, 0],
        sword: [5.5 * s(p - 0.7) - 9 * sw, 0, 0],
        cape: [9 + 7 * s(p - 0.9) + 2.5 * s(2 * p - 0.3), 0, 0],
        leg_front: [-22 * sw, 0, 0],
        leg_back: [22 * sw, 0, 0],
      });
    },
  };

  // Attack — wind-up back, lunge + overhead sword arc, hit-stop, recover
  ANIMS.attack = {
    dur: 1.0,
    keys: [
      { t: 0.00, pose: {}, ease: 'inout' },
      { t: 0.24, ease: 'out', pose: {
        pelvis: [-3, -12, 3], torso: [-8, 0, -2], head: [5, 0, 0],
        arm_front: [130, 0, 0], sword: [-106, 0, 0], arm_back: [24, 0, 0], cape: [8, 0, 0],
        leg_front: [9, 0, 0], leg_back: [-8, 0, 0] } },
      { t: 0.29, ease: 'inout', pose: {
        pelvis: [-4, -14, 3], torso: [-10, 0, -2], head: [6, 0, 0],
        arm_front: [140, 0, 0], sword: [-113, 0, 0], arm_back: [26, 0, 0], cape: [10, 0, 0],
        leg_front: [10, 0, 0], leg_back: [-9, 0, 0] } },
      { t: 0.345, ease: 'in', pose: {
        pelvis: [0, -6, 5], torso: [-2, 0, -1], head: [2, 0, 0],
        arm_front: [168, 0, 0], sword: [-65, 0, 0], arm_back: [4, 0, 0], cape: [16, 0, 0],
        leg_front: [2, 0, 0], leg_back: [-1, 0, 0] } },
      { t: 0.385, ease: 'lin', pose: {
        pelvis: [2, 4, 7], torso: [5, 0, 1], head: [-1, 0, 0],
        arm_front: [205, 0, 0], sword: [-66, 0, 0], arm_back: [-10, 0, 0], cape: [18, 0, 0],
        leg_front: [-4, 0, 0], leg_back: [3, 0, 0] } },
      { t: 0.42, ease: 'in', pose: {
        pelvis: [5, 20, 9], torso: [12, 0, 3], head: [-3, 0, 0],
        arm_front: [262, 0, 0], sword: [-101, 0, 0], arm_back: [-32, 0, 0], cape: [23, 0, 0],
        leg_front: [-17, 0, 0], leg_back: [14, 0, 0] } },
      { t: 0.48, ease: 'out', pose: {
        pelvis: [5, 24, 9], torso: [15, 0, 3], head: [-3, 0, 0],
        arm_front: [278, 0, 0], sword: [-116, 0, 0], arm_back: [-36, 0, 0], cape: [21, 0, 0],
        leg_front: [-18, 0, 0], leg_back: [15, 0, 0] } },
      { t: 0.74, ease: 'inout', pose: {
        pelvis: [3, 18, 5], torso: [8, 0, 2], head: [-1, 0, 0],
        arm_front: [318, 0, 0], sword: [-101, 0, 0], arm_back: [-14, 0, 0], cape: [10, 0, 0],
        leg_front: [-10, 0, 0], leg_back: [9, 0, 0] } },
      { t: 1.00, ease: 'inout', pose: {
        pelvis: [0, 0, 0], torso: [0, 0, 0], head: [0, 0, 0],
        arm_front: [360, 0, 0], sword: [-360, 0, 0], arm_back: [0, 0, 0], cape: [0, 0, 0],
        leg_front: [0, 0, 0], leg_back: [0, 0, 0] } },
    ],
  };

  // Skill — crouch, leap, overhead raise at apex, slam with shockwave, land
  ANIMS.skill = {
    dur: 1.5,
    keys: [
      { t: 0.00, pose: {}, ease: 'inout' },
      { t: 0.12, ease: 'out', pose: {
        pelvis: [3, -6, 9], torso: [8, 0, 3], head: [5, 0, 0],
        arm_front: [26, 0, 0], sword: [18, 0, 0], arm_back: [14, 0, 0], cape: [6, 0, 0],
        leg_front: [-15, 0, 0], leg_back: [15, 0, 0] } },
      { t: 0.34, ease: 'out', pose: {
        pelvis: [-4, 26, -142], torso: [-10, 0, -2], head: [-7, 0, 0],
        arm_front: [168, 0, 0], sword: [-158, 0, 0], arm_back: [-18, 0, 0], cape: [16, 0, 0],
        leg_front: [-30, 0, 0], leg_back: [26, 0, 0] } },
      { t: 0.44, ease: 'inout', pose: {
        pelvis: [-4, 28, -150], torso: [-11, 0, -2], head: [-8, 0, 0],
        arm_front: [176, 0, 0], sword: [-155, 0, 0], arm_back: [-20, 0, 0], cape: [12, 0, 0],
        leg_front: [-32, 0, 0], leg_back: [28, 0, 0] } },
      { t: 0.50, ease: 'in', pose: {
        pelvis: [-3, 26, -130], torso: [-8, 0, -2], head: [-5, 0, 0],
        arm_front: [180, 0, 0], sword: [-77, 0, 0], arm_back: [-22, 0, 0], cape: [16, 0, 0],
        leg_front: [-30, 0, 0], leg_back: [26, 0, 0] } },
      { t: 0.535, ease: 'in3', pose: {
        pelvis: [2, 28, -80], torso: [1, 0, 0], head: [0, 0, 0],
        arm_front: [215, 0, 0], sword: [-41, 0, 0], arm_back: [-28, 0, 0], cape: [20, 0, 0],
        leg_front: [-25, 0, 0], leg_back: [22, 0, 0] } },
      { t: 0.57, ease: 'in', pose: {
        pelvis: [6, 30, 10], torso: [16, 0, 4], head: [8, 0, 0],
        arm_front: [272, 0, 0], sword: [-95, 0, 0], arm_back: [-38, 0, 0], cape: [28, 0, 0],
        leg_front: [-18, 0, 0], leg_back: [17, 0, 0] } },
      { t: 0.70, ease: 'out', pose: {
        pelvis: [5, 28, 9], torso: [13, 0, 3], head: [6, 0, 0],
        arm_front: [280, 0, 0], sword: [-96, 0, 0], arm_back: [-30, 0, 0], cape: [18, 0, 0],
        leg_front: [-17, 0, 0], leg_back: [16, 0, 0] } },
      { t: 1.10, ease: 'inout', pose: {
        pelvis: [2, 22, 3], torso: [5, 0, 1], head: [2, 0, 0],
        arm_front: [342, 0, 0], sword: [-92, 0, 0], arm_back: [-8, 0, 0], cape: [6, 0, 0],
        leg_front: [-7, 0, 0], leg_back: [6, 0, 0] } },
      { t: 1.50, ease: 'inout', pose: {
        pelvis: [0, 0, 0], torso: [0, 0, 0], head: [0, 0, 0],
        arm_front: [360, 0, 0], sword: [-360, 0, 0], arm_back: [0, 0, 0], cape: [0, 0, 0],
        leg_front: [0, 0, 0], leg_back: [0, 0, 0] } },
    ],
  };

  // Hit — knock-back lean + red flash + small shake, recover
  ANIMS.hit = {
    dur: 0.65,
    keys: [
      { t: 0.00, pose: {}, ease: 'inout' },
      { t: 0.06, ease: 'out', pose: {
        pelvis: [-4, -20, -1], torso: [-15, 0, -3], head: [-11, 0, 0],
        arm_front: [14, 0, 0], sword: [10, 0, 0], arm_back: [-22, 0, 0], cape: [-12, 0, 0],
        leg_front: [9, 0, 0], leg_back: [-8, 0, 0] } },
      { t: 0.17, ease: 'inout', pose: {
        pelvis: [-4, -22, -1], torso: [-16, 0, -2], head: [-12, 0, 0],
        arm_front: [16, 0, 0], sword: [12, 0, 0], arm_back: [-24, 0, 0], cape: [-9, 0, 0],
        leg_front: [10, 0, 0], leg_back: [-8, 0, 0] } },
      { t: 0.38, ease: 'inout', pose: {
        pelvis: [2, 6, 1], torso: [4, 0, 1], head: [3, 0, 0],
        arm_front: [-4, 0, 0], sword: [-3, 0, 0], arm_back: [5, 0, 0], cape: [4, 0, 0],
        leg_front: [-2, 0, 0], leg_back: [2, 0, 0] } },
      { t: 0.65, ease: 'inout', pose: {} },
    ],
  };

  function evalPose(anim, t) {
    const a = ANIMS[anim];
    if (a.keys) return evalKeys(a.keys, t);
    let tt = t;
    if (a.loop) tt = t % a.loop;
    return a.pose(tt, t);
  }

  // ------------------------------------------------------------------ world matrices
  function computeWorld(pose) {
    const M = {};
    for (const b of rig.bones) {
      const p = pose[b.name] || [0, 0, 0];
      const [ang, tx, ty] = p;
      const piv = b.pivot;
      const c = Math.cos(ang * Math.PI / 180), s = Math.sin(ang * Math.PI / 180);
      const local = [c, s, -s, c, piv[0] + tx - (c * piv[0] - s * piv[1]), piv[1] + ty - (s * piv[0] + c * piv[1])];
      const par = b.parent ? M[b.parent] : I;
      M[b.name] = mm(par, local);
    }
    return M;
  }

  // ------------------------------------------------------------------ FX
  const FX = {
    trail: null,        // active trail {kind, pts:[{th, R, S}], fade:1}
    trails: [],         // finished trails fading
    parts: [],
    rings: [],
    lastTh: null,
  };

  function resetFx() {
    FX.trail = null; FX.trails = []; FX.parts = []; FX.rings = []; FX.lastTh = null;
    state.flashA = 0; state.hitTint = 0; state.hitstop = 0; state.shakeT = 0; state.shakeAmp = 0;
  }

  function addShake(amp, dur) { state.shakeAmp = Math.max(state.shakeAmp * (state.shakeT > 0 ? 1 : 0), amp); state.shakeDur = dur; state.shakeT = dur; }
  function addFlash(a, col) { state.flashA = Math.max(state.flashA, a); state.flashColor = col || '255,255,255'; }

  function spawnSparks(x, y, n, o) {
    o = o || {};
    const sp0 = o.sp0 || 380, sp1 = o.sp1 || 1250;
    for (let i = 0; i < n; i++) {
      const a = (o.dir !== undefined ? o.dir + (Math.random() - 0.5) * (o.spread || Math.PI * 2) : Math.random() * Math.PI * 2);
      const sp = lerp(sp0, sp1, Math.pow(Math.random(), 1.6));
      FX.parts.push({
        kind: 'spark', x, y,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (o.up || 0),
        life: lerp(o.life0 || 0.18, o.life1 || 0.5, Math.random()),
        max: 0.5, size: lerp(o.size0 || 3, o.size1 || 7, Math.random()),
        col: o.col || '255,220,120', g: o.g !== undefined ? o.g : 900, drag: 0.985,
      });
    }
  }
  function spawnRocks(x, y, n) {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
      const sp = lerp(320, 980, Math.random());
      FX.parts.push({
        kind: 'rock', x: x + (Math.random() - 0.5) * 60, y: y + (Math.random() - 0.5) * 12,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: lerp(0.5, 0.95, Math.random()), max: 0.95,
        size: lerp(5, 13, Math.random()), rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 14,
        col: Math.random() < 0.4 ? '255,205,110' : '150,160,190', g: 2300, drag: 0.992,
      });
    }
  }
  function spawnDust(x, y, n) {
    for (let i = 0; i < n; i++) {
      const a = Math.PI + (Math.random() - 0.5) * 1.2;
      FX.parts.push({
        kind: 'dust', x: x + (Math.random() - 0.5) * 120, y: y - Math.random() * 14,
        vx: Math.cos(a) * lerp(60, 240, Math.random()), vy: -lerp(10, 70, Math.random()),
        life: lerp(0.35, 0.7, Math.random()), max: 0.7,
        size: lerp(18, 40, Math.random()), col: '220,225,240', g: -30, drag: 0.95,
      });
    }
  }
  function addRing(x, y, delay, r0, r1, dur, col, lw) {
    FX.rings.push({ x, y, r0, r1, t: -delay, dur, col, lw: lw || 10, ys: 0.30 });
  }

  // ---- sword / shoulder world helpers
  const SWORD_TIP_REST = [180, 335];
  const SWORD_GRIP_REST = [288, 768];

  function bladeInfo(M) {
    const S = mApply(M.arm_front, rig.boneByName.arm_front.pivot[0], rig.boneByName.arm_front.pivot[1]);
    const tip = mApply(M.sword, SWORD_TIP_REST[0], SWORD_TIP_REST[1]);
    const grip = mApply(M.sword, SWORD_GRIP_REST[0], SWORD_GRIP_REST[1]);
    const th = Math.atan2(tip[1] - S[1], tip[0] - S[0]);
    const R = Math.hypot(tip[0] - S[0], tip[1] - S[1]);
    return { S, tip, grip, th, R };
  }

  function contAngle(th) {
    if (FX.lastTh === null) return th;
    let d = th - FX.lastTh;
    while (d > Math.PI) { th -= 2 * Math.PI; d = th - FX.lastTh; }
    while (d < -Math.PI) { th += 2 * Math.PI; d = th - FX.lastTh; }
    return th;
  }

  function startTrail(kind) {
    FX.lastTh = null;
    FX.trail = { kind, pts: [], fade: 1, active: true };
  }
  function stopTrail() {
    if (FX.trail) { FX.trail.active = false; FX.trails.push(FX.trail); FX.trail = null; FX.lastTh = null; }
  }
  function sampleTrail(M) {
    if (!FX.trail) return;
    const b = bladeInfo(M);
    const th = contAngle(b.th);
    FX.lastTh = th;
    FX.trail.pts.push({ th, R: b.R, S: b.S, t: state.t });
    const maxAge = FX.trail.kind === 'atk' ? 0.185 : 0.21;
    while (FX.trail.pts.length > 2 && state.t - FX.trail.pts[0].t > maxAge) FX.trail.pts.shift();
    if (FX.trail.pts.length > 60) FX.trail.pts.shift();
  }

  function updateFx(dt) {
    // trails fade
    if (FX.trail && !FX.trail.active) FX.trail.fade -= dt / 0.2;
    for (let i = FX.trails.length - 1; i >= 0; i--) {
      FX.trails[i].fade -= dt / 0.2;
      if (FX.trails[i].fade <= 0) FX.trails.splice(i, 1);
    }
    // particles
    for (let i = FX.parts.length - 1; i >= 0; i--) {
      const p = FX.parts[i];
      p.life -= dt;
      if (p.life <= 0) { FX.parts.splice(i, 1); continue; }
      p.vy += (p.g || 0) * dt;
      p.vx *= (p.drag || 1); p.vy *= (p.drag || 1);
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.kind === 'rock') p.rot += p.vr * dt;
      if (p.kind === 'rock' && p.y > 1075 && p.vy > 0) { p.y = 1075; p.vy *= -0.32; p.vx *= 0.6; p.vr *= 0.5; }
    }
    // rings
    for (let i = FX.rings.length - 1; i >= 0; i--) {
      const r = FX.rings[i];
      r.t += dt;
      if (r.t >= r.dur) FX.rings.splice(i, 1);
    }
  }

  function updateShake(dt) {
    if (state.shakeT > 0) {
      state.shakeT = Math.max(0, state.shakeT - dt);
      if (state.shakeT <= 0) state.shakeAmp = 0;
    }
    if (state.flashA > 0) state.flashA = Math.max(0, state.flashA - dt * 4.0);
  }

  // ------------------------------------------------------------------ audio (WebAudio synth)
  const SFX = (function () {
    let ac = null, noiseBuf = null, master = null;
    function ensure() {
      if (!ac) {
        try {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return null;
          ac = new AC();
          master = ac.createGain(); master.gain.value = 0.22; master.connect(ac.destination);
          const len = ac.sampleRate * 1.2;
          noiseBuf = ac.createBuffer(1, len, ac.sampleRate);
          const d = noiseBuf.getChannelData(0);
          for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        } catch (e) { ac = null; }
      }
      if (ac && ac.state === 'suspended') { try { ac.resume(); } catch (e) {} }
      return ac;
    }
    function noise(dur, freq0, freq1, q, gain, type) {
      const a = ensure(); if (!a) return;
      try {
        const src = a.createBufferSource(); src.buffer = noiseBuf;
        const f = a.createBiquadFilter(); f.type = type || 'bandpass'; f.Q.value = q || 1;
        f.frequency.setValueAtTime(freq0, a.currentTime);
        f.frequency.exponentialRampToValueAtTime(Math.max(60, freq1), a.currentTime + dur);
        const g = a.createGain();
        g.gain.setValueAtTime(0.0001, a.currentTime);
        g.gain.exponentialRampToValueAtTime(gain, a.currentTime + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
        src.connect(f); f.connect(g); g.connect(master);
        src.start(); src.stop(a.currentTime + dur + 0.02);
      } catch (e) {}
    }
    function tone(type, f0, f1, dur, gain, delay) {
      const a = ensure(); if (!a) return;
      try {
        const t0 = a.currentTime + (delay || 0);
        const o = a.createOscillator(); o.type = type;
        o.frequency.setValueAtTime(f0, t0);
        o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t0 + dur);
        const g = a.createGain();
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(gain, t0 + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        o.connect(g); g.connect(master);
        o.start(t0); o.stop(t0 + dur + 0.02);
      } catch (e) {}
    }
    return {
      unlock() { ensure(); },
      click() { tone('triangle', 620, 880, 0.07, 0.5); },
      swing() { noise(0.24, 2600, 380, 1.2, 0.9); tone('sine', 300, 120, 0.16, 0.18); },
      hit() { noise(0.2, 1800, 260, 0.8, 1.1); tone('sine', 150, 52, 0.24, 0.9); tone('square', 220, 80, 0.08, 0.2); },
      jump() { tone('sine', 260, 720, 0.22, 0.55); noise(0.14, 900, 2600, 1.0, 0.25); },
      land() { tone('sine', 120, 46, 0.2, 0.9); noise(0.16, 700, 140, 0.8, 0.55); },
      slam() { noise(0.5, 1400, 90, 0.7, 1.3); tone('sine', 130, 34, 0.5, 1.2); tone('sawtooth', 420, 60, 0.3, 0.3); tone('triangle', 1560, 780, 0.5, 0.25, 0.03); },
      hurt() { tone('sawtooth', 420, 140, 0.2, 0.5); noise(0.16, 600, 200, 0.8, 0.5); },
    };
  })();

  // ------------------------------------------------------------------ anim control
  function setAnim(name, silent) {
    state.anim = name;
    state.t = 0;
    FX.trail = null; FX.trails = []; FX.parts = []; FX.rings = []; FX.lastTh = null;
    state.hitstop = 0;
    if (name === 'hit') {
      state.hitTint = 1; addFlash(0.2, '255,60,60'); addShake(7, 0.3); SFX.hurt();
      spawnSparks(480, 560, 14, { col: '255,90,90', sp0: 150, sp1: 520, life0: 0.15, life1: 0.4, g: 500, up: 120 });
    }
    if (!silent) {
      updateButtons();
      hintEl.classList.add('hide');
    }
  }

  function advance(dt) {
    updateShake(dt);
    if (state.anim === 'hit') {
      state.hitTint = Math.max(0, 1 - state.t / 0.22);
    }
    if (state.hitstop > 0) {
      state.hitstop = Math.max(0, state.hitstop - dt);
      return;
    }
    const prevT = state.t;
    const sdt = dt * state.speed;
    const cur = state.anim;
    state.t += sdt;

    // pose now (for FX placement)
    const M = computeWorld(evalPose(cur, state.t));

    if (cur === 'attack') {
      if (prevT < 0.29 && state.t >= 0.29) { SFX.swing(); startTrail('atk'); }
      if (FX.trail) sampleTrail(M);
      if (prevT < 0.43 && state.t >= 0.43) {
        const b = bladeInfo(M);
        // impact point: along blade at ~78% toward tip
        const ix = lerp(b.S[0], b.tip[0], 0.80), iy = lerp(b.S[1], b.tip[1], 0.80);
        spawnSparks(ix, iy, 30, { col: '190,235,255', sp0: 420, sp1: 1500, life0: 0.16, life1: 0.48 });
        spawnSparks(ix, iy, 14, { col: '255,225,140', sp0: 260, sp1: 900, life0: 0.2, life1: 0.5, size0: 2, size1: 5 });
        addFlash(0.2, '210,240,255');
        addShake(9, 0.32);
        state.hitstop = 0.07;
        SFX.hit();
      }
      if (prevT < 0.50 && state.t >= 0.50) stopTrail();
    } else if (cur === 'skill') {
      if (prevT < 0.12 && state.t >= 0.12) { SFX.jump(); spawnDust(440, 1072, 6); }
      if (prevT < 0.455 && state.t >= 0.455) { SFX.swing(); startTrail('skill'); }
      if (FX.trail) sampleTrail(M);
      if (prevT < 0.57 && state.t >= 0.57) {
        const gx = 520, gy = 1080;
        addRing(gx, gy, 0, 40, 330, 0.5, '255,215,110', 16);
        addRing(gx, gy, 0.06, 30, 250, 0.45, '120,225,255', 12);
        addRing(gx, gy, 0.13, 20, 180, 0.42, '255,255,255', 8);
        addRing(gx, gy, 0.2, 12, 120, 0.4, '255,190,80', 5);
        spawnSparks(gx, gy - 20, 40, { col: '255,220,120', sp0: 350, sp1: 1500, life0: 0.25, life1: 0.7, up: 240, g: 1000 });
        spawnSparks(gx, gy - 20, 22, { col: '150,230,255', sp0: 300, sp1: 1300, life0: 0.25, life1: 0.65, up: 320, g: 800 });
        spawnRocks(gx, gy - 8, 22);
        spawnDust(gx, gy, 14);
        addFlash(0.36, '255,240,200');
        addShake(14, 0.55);
        state.hitstop = 0.085;
        SFX.slam();
      }
      if (prevT < 0.625 && state.t >= 0.625) stopTrail();
    }

    updateFx(sdt);

    if (ONE_SHOT[cur] && state.t >= ONE_SHOT[cur]) {
      setAnim('idle');
    }
  }

  // ------------------------------------------------------------------ drawing
  const EXPLODE = {
    cape: [-150, 70], leg_back: [46, 128], leg_front: [-58, 128], torso: [0, 0],
    arm_back: [140, -20], head: [0, -150], arm_front: [-100, -26], sword: [-118, -210],
  };
  const PART_BONE = {
    cape: 'cape', leg_back: 'leg_back', leg_front: 'leg_front', torso: 'torso',
    arm_back: 'arm_back', head: 'head', arm_front: 'arm_front', sword: 'sword',
  };
  const JOINT_LABEL = {
    pelvis: '골반(루트)', torso: '허리', head: '목', arm_front: '어깨F', sword: '손목',
    arm_back: '어깨B', cape: '망토', leg_front: '고관절F', leg_back: '고관절B',
  };
  const LABEL_OFF = {
    pelvis: [0, 48], torso: [0, -40], head: [80, -30], arm_front: [-8, -44], sword: [-66, 44],
    arm_back: [10, -44], cape: [0, -58], leg_front: [0, 46], leg_back: [0, 48],
  };

  let offCanvas = null, offCtx = null;

  function fitView() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const cw = canvas.clientWidth, ch = canvas.clientHeight;
    if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      state.dpr = dpr;
    }
    state.cw = cw; state.ch = ch;
    let FX0 = -24, FX1 = 900, FY0 = -290, FY1 = 1220;
    if (canvas.width / Math.max(1, canvas.height) > 1.25) { FX0 = 30; FX1 = 840; FY0 = -200; FY1 = 1170; }
    const s = Math.min(canvas.width / (FX1 - FX0), canvas.height / (FY1 - FY0));
    const fcx = (FX0 + FX1) / 2, fcy = (FY0 + FY1) / 2 + 8;
    let shx = 0, shy = 0;
    if (state.shakeT > 0 && state.shakeDur > 0) {
      const k = state.shakeAmp * (state.shakeT / state.shakeDur);
      shx = (Math.random() * 2 - 1) * k;
      shy = (Math.random() * 2 - 1) * k;
    }
    return [s, 0, 0, s, canvas.width / 2 - fcx * s + shx * s, canvas.height / 2 - fcy * s + shy * s];
  }

  function drawShadow(view, pose) {
    const px = 462 + pose.pelvis[1];
    const lift = Math.max(0, -pose.pelvis[2]);
    const rx = 168 - lift * 0.22;
    const a = Math.max(0.08, 0.36 - lift * 0.0011);
    ctx.save();
    ctx.setTransform(view[0], view[1], view[2], view[3], view[4], view[5]);
    ctx.translate(px, 1074);
    ctx.scale(1, 0.26);
    const g = ctx.createRadialGradient(0, 0, rx * 0.2, 0, 0, rx);
    g.addColorStop(0, `rgba(4,6,14,${a})`);
    g.addColorStop(1, 'rgba(4,6,14,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawRings(view) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.setTransform(view[0], view[1], view[2], view[3], view[4], view[5]);
    for (const r of FX.rings) {
      if (r.t < 0) continue;
      const u = clamp(r.t / r.dur, 0, 1);
      const eu = 1 - Math.pow(1 - u, 2.2);
      const rr = lerp(r.r0, r.r1, eu);
      const a = Math.pow(1 - u, 1.4);
      ctx.strokeStyle = `rgba(${r.col},${a * 0.9})`;
      ctx.lineWidth = r.lw * (1 - u * 0.7) + 1;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, rr, rr * r.ys, 0, 0, Math.PI * 2);
      ctx.stroke();
      // inner fill glow at start
      if (u < 0.5) {
        ctx.fillStyle = `rgba(${r.col},${(0.5 - u) * 0.32})`;
        ctx.beginPath();
        ctx.ellipse(r.x, r.y, rr * 0.96, rr * 0.96 * r.ys, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawTrail(tr, view) {
    const n = tr.pts.length;
    if (n < 3 || tr.fade <= 0) return;
    const S = tr.pts[n - 1].S;
    const am = clamp(tr.fade, 0, 1);
    const atk = tr.kind === 'atk';
    const base = atk ? '150,228,255' : '255,214,110';
    const lite = atk ? '205,245,255' : '255,240,190';
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.setTransform(view[0], view[1], view[2], view[3], view[4], view[5]);
    ctx.lineCap = 'butt';
    const K = 5;
    const wid = atk ? 150 : 200;
    for (let k = 0; k < K; k++) {
      const i1 = n - 1;
      const i0 = Math.max(1, Math.ceil(n - 1 - (k + 1) * (n - 1) / K));
      if (i1 - i0 < 0) continue;
      const a = tr.pts[i0 - 1], b = tr.pts[i1];
      const u = 1 - k / K;
      const R1 = b.R * 0.855;
      ctx.strokeStyle = `rgba(${base},${0.085 * am * u})`;
      ctx.lineWidth = wid * (0.52 + 0.48 * u);
      ctx.beginPath(); ctx.arc(S[0], S[1], R1, a.th, b.th, false); ctx.stroke();
      ctx.strokeStyle = `rgba(${lite},${0.20 * am * u})`;
      ctx.lineWidth = (atk ? 72 : 96) * (0.4 + 0.6 * u);
      ctx.beginPath(); ctx.arc(S[0], S[1], R1 * 1.045, a.th, b.th, false); ctx.stroke();
    }
    // white-hot leading edge (last ~32% of the arc)
    const j0 = Math.max(1, Math.ceil(n - 1 - 0.32 * (n - 1)));
    if (j0 < n - 1) {
      const a = tr.pts[j0 - 1], b = tr.pts[n - 1];
      ctx.strokeStyle = `rgba(255,255,255,${0.82 * am})`;
      ctx.lineWidth = atk ? 21 : 28;
      ctx.beginPath(); ctx.arc(S[0], S[1], b.R * 1.005, a.th, b.th, false); ctx.stroke();
    }
    ctx.restore();
  }

  function drawParticles(view) {
    ctx.save();
    ctx.setTransform(view[0], view[1], view[2], view[3], view[4], view[5]);
    // dust & rocks normal blend
    for (const p of FX.parts) {
      const u = clamp(p.life / p.max, 0, 1);
      if (p.kind === 'dust') {
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * (1.5 - u * 0.5));
        g.addColorStop(0, `rgba(${p.col},${0.22 * u})`);
        g.addColorStop(1, `rgba(${p.col},0)`);
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1.5 - u * 0.5), 0, Math.PI * 2); ctx.fill();
      } else if (p.kind === 'rock') {
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.globalAlpha = Math.min(1, u * 2.2);
        ctx.fillStyle = `rgb(${p.col})`;
        ctx.strokeStyle = 'rgba(30,20,10,0.85)'; ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-p.size, p.size * 0.5); ctx.lineTo(-p.size * 0.5, -p.size * 0.8);
        ctx.lineTo(p.size * 0.7, -p.size * 0.4); ctx.lineTo(p.size, p.size * 0.6);
        ctx.lineTo(0, p.size); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    }
    // sparks additive
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    for (const p of FX.parts) {
      if (p.kind !== 'spark') continue;
      const u = clamp(p.life / p.max, 0, 1);
      const sp = Math.hypot(p.vx, p.vy);
      const len = clamp(sp * 0.028, 4, 42);
      const ang = Math.atan2(p.vy, p.vx);
      ctx.strokeStyle = `rgba(${p.col},${Math.min(1, u * 1.6)})`;
      ctx.lineWidth = p.size * (0.5 + u * 0.7);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - Math.cos(ang) * len, p.y - Math.sin(ang) * len);
      ctx.stroke();
      ctx.fillStyle = `rgba(255,255,255,${u * 0.8})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 0.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawBonesOverlay(view, M, pose) {
    ctx.save();
    ctx.setTransform(view[0], view[1], view[2], view[3], view[4], view[5]);
    const P = {};
    for (const b of rig.bones) {
      P[b.name] = mApply(M[b.name], b.pivot[0], b.pivot[1]);
    }
    // bone links
    ctx.lineCap = 'round';
    for (const b of rig.bones) {
      if (!b.parent) continue;
      const a = P[b.parent], c = P[b.name];
      ctx.strokeStyle = 'rgba(20,14,4,0.75)'; ctx.lineWidth = 11;
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(c[0], c[1]); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,205,70,0.95)'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(c[0], c[1]); ctx.stroke();
    }
    // labels
    ctx.font = '700 24px "Pretendard","Noto Sans KR",system-ui,sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const b of rig.bones) {
      const c = P[b.name];
      const lbl = JOINT_LABEL[b.name] || b.name;
      const tw = ctx.measureText(lbl).width;
      const off = LABEL_OFF[b.name] || [0, -34];
      const lx = c[0] + off[0], ly = c[1] + off[1];
      ctx.fillStyle = 'rgba(10,14,28,0.82)';
      roundRect(ctx, lx - tw / 2 - 10, ly - 17, tw + 20, 34, 11); ctx.fill();
      ctx.strokeStyle = 'rgba(255,205,70,0.85)'; ctx.lineWidth = 2.5;
      roundRect(ctx, lx - tw / 2 - 10, ly - 17, tw + 20, 34, 11); ctx.stroke();
      ctx.fillStyle = '#ffe08a';
      ctx.fillText(lbl, lx, ly + 1);
    }
    // joints
    for (const b of rig.bones) {
      const c = P[b.name];
      const r = b.name === 'pelvis' ? 15 : 11;
      ctx.fillStyle = 'rgba(12,16,30,0.92)';
      ctx.beginPath(); ctx.arc(c[0], c[1], r + 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = b.name === 'pelvis' ? '#ff9f1a' : '#ffd94a';
      ctx.beginPath(); ctx.arc(c[0], c[1], r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(c[0], c[1], r * 0.42, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  function drawLabelsExploded(view, M, pose) {
    ctx.save();
    ctx.setTransform(view[0], view[1], view[2], view[3], view[4], view[5]);
    ctx.font = '800 25px "Pretendard","Noto Sans KR",system-ui,sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const name of rig.order) {
      const p = rig.parts[name];
      const off = EXPLODE[name] || [0, 0];
      // anchor: part bbox center transformed by bone matrix approx (use rest center + explode offset)
      const cx = p.x + p.w / 2 + off[0], cy = p.y + p.h / 2 + off[1];
      const tw = ctx.measureText(name).width;
      ctx.fillStyle = 'rgba(8,12,24,0.78)';
      roundRect(ctx, cx - tw / 2 - 12, cy - 20, tw + 24, 40, 14); ctx.fill();
      ctx.strokeStyle = 'rgba(120,220,255,0.9)'; ctx.lineWidth = 2.5;
      roundRect(ctx, cx - tw / 2 - 12, cy - 20, tw + 24, 40, 14); ctx.stroke();
      ctx.fillStyle = '#c9f2ff';
      ctx.fillText(name, cx, cy + 1);
    }
    ctx.restore();
  }

  function draw() {
    const view = fitView();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const pose = evalPose(state.anim, state.t);
    const M = computeWorld(pose);

    drawShadow(view, pose);
    drawRings(view);

    // ---- character parts
    const tint = state.anim === 'hit' ? state.hitTint : 0;
    if (tint > 0.02) {
      if (!offCanvas || offCanvas.width !== canvas.width || offCanvas.height !== canvas.height) {
        offCanvas = document.createElement('canvas');
        offCanvas.width = canvas.width; offCanvas.height = canvas.height;
        offCtx = offCanvas.getContext('2d');
      }
      offCtx.setTransform(1, 0, 0, 1, 0, 0);
      offCtx.clearRect(0, 0, offCanvas.width, offCanvas.height);
      drawParts(offCtx, view, M, pose);
      offCtx.setTransform(1, 0, 0, 1, 0, 0);
      offCtx.globalCompositeOperation = 'source-atop';
      offCtx.fillStyle = `rgba(255,48,48,${0.5 * tint})`;
      offCtx.fillRect(0, 0, offCanvas.width, offCanvas.height);
      offCtx.globalCompositeOperation = 'source-over';
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(offCanvas, 0, 0);
    } else {
      drawParts(ctx, view, M, pose);
    }

    // ---- front FX
    if (FX.trail) drawTrail(FX.trail, view);
    for (const tr of FX.trails) drawTrail(tr, view);
    drawParticles(view);

    if (state.bones) drawBonesOverlay(view, M, pose);
    if (state.exploded) drawLabelsExploded(view, M, pose);

    // ---- screen flash
    if (state.flashA > 0.005) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = `rgba(${state.flashColor},${state.flashA * 0.40})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  }

  function drawParts(c, view, M, pose) {
    for (const name of rig.order) {
      const p = rig.parts[name];
      const img = rig.imgs[name];
      if (!img) continue;
      let m = M[PART_BONE[name]];
      if (state.exploded) {
        const off = EXPLODE[name] || [0, 0];
        m = mm(mT(off[0], off[1]), m);
      }
      const T = mm(view, m);
      c.setTransform(T[0], T[1], T[2], T[3], T[4], T[5]);
      c.drawImage(img, p.x, p.y, p.w, p.h);
    }
  }

  // ------------------------------------------------------------------ UI
  function updateButtons() {
    document.querySelectorAll('.btn.act').forEach((b) => b.classList.toggle('active', b.dataset.anim === state.anim));
    statusChip.textContent = ANIM_LABEL[state.anim] || state.anim;
    $('#btn-speed').querySelector('.lb').textContent = `속도 ${state.speed}×`;
    $('#btn-bones').classList.toggle('on', state.bones);
    $('#btn-explode').classList.toggle('on', state.exploded);
    const bgNames = { dark: '배경 다크', light: '배경 밝음', grid: '배경 격자' };
    $('#btn-bg').querySelector('.lb').textContent = bgNames[state.bg];
    appEl.dataset.bg = state.bg;
  }

  function play(anim) {
    SFX.unlock();
    SFX.click();
    setAnim(anim);
  }

  function bindUi() {
    document.querySelectorAll('.btn.act').forEach((b) => {
      b.addEventListener('click', () => play(b.dataset.anim));
    });
    $('#btn-speed').addEventListener('click', () => {
      SFX.unlock(); SFX.click();
      state.speed = state.speed === 0.5 ? 1 : state.speed === 1 ? 2 : 0.5;
      updateButtons();
    });
    $('#btn-bones').addEventListener('click', () => {
      SFX.unlock(); SFX.click();
      state.bones = !state.bones; updateButtons();
    });
    $('#btn-explode').addEventListener('click', () => {
      SFX.unlock(); SFX.click();
      state.exploded = !state.exploded; updateButtons();
    });
    $('#btn-bg').addEventListener('click', () => {
      SFX.unlock(); SFX.click();
      const seq = ['dark', 'light', 'grid'];
      state.bg = seq[(seq.indexOf(state.bg) + 1) % seq.length];
      updateButtons();
    });
    window.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      if (k === '1') play('idle');
      else if (k === '2') play('walk');
      else if (k === '3') play('attack');
      else if (k === '4') play('skill');
      else if (k === '5') play('hit');
      else if (k === 'b') { state.bones = !state.bones; updateButtons(); }
      else if (k === 'e') { state.exploded = !state.exploded; updateButtons(); }
      else if (k === 's') { $('#btn-speed').click(); }
      else if (k === 'g') { $('#btn-bg').click(); }
    });
    window.addEventListener('resize', () => { if (!state.frozen) draw(); });
    window.addEventListener('orientationchange', () => setTimeout(() => { if (!state.frozen) draw(); }, 150));
    // unlock audio on any first gesture
    const unlock = () => { SFX.unlock(); };
    window.addEventListener('pointerdown', unlock, { once: true, passive: true });
  }

  // ------------------------------------------------------------------ main loop
  let lastTs = 0;
  function loop(ts) {
    requestAnimationFrame(loop);
    if (state.frozen) return;
    if (!lastTs) lastTs = ts;
    let dt = (ts - lastTs) / 1000;
    lastTs = ts;
    if (dt > 0.05) dt = 0.05; // clamp after tab switch
    advance(dt);
    draw();
  }

  // ------------------------------------------------------------------ boot
  async function boot() {
    bindUi();
    const res = await fetch('assets/rig.json');
    rig.data = await res.json();
    rig.bones = rig.data.bones;
    rig.order = rig.data.order;
    rig.parts = rig.data.parts;
    rig.pivots = rig.data.pivots;
    for (const b of rig.bones) rig.boneByName[b.name] = b;
    // load images
    const names = Object.keys(rig.parts);
    await Promise.all(names.map((n) => new Promise((resolve, reject) => {
      const im = new Image();
      im.onload = () => { rig.imgs[n] = im; resolve(); };
      im.onerror = () => reject(new Error('image load failed: ' + n));
      im.src = 'assets/' + rig.parts[n].file;
    })));
    updateButtons();
    draw();
    window.__rig.ready = true;
    requestAnimationFrame(loop);
  }

  // ------------------------------------------------------------------ test / deterministic API
  window.__rig = {
    ready: false,
    state,
    setAnim: (n) => setAnim(n),
    setBones(v) { state.bones = !!v; updateButtons(); draw(); },
    setExploded(v) { state.exploded = !!v; updateButtons(); draw(); },
    setBg(v) { state.bg = v; updateButtons(); draw(); },
    setSpeed(v) { state.speed = v; updateButtons(); },
    freeze(v) { state.frozen = !!v; },
    /** Deterministically simulate `anim` from t=0 to real time T (seconds), then draw. */
    renderAt(anim, T, opts) {
      opts = opts || {};
      if (opts.bones !== undefined) state.bones = !!opts.bones;
      if (opts.exploded !== undefined) state.exploded = !!opts.exploded;
      if (opts.bg) state.bg = opts.bg;
      if (opts.speed) state.speed = opts.speed;
      state.frozen = true;
      updateButtons();
      setAnim(anim, true);
      const savedSpeed = state.speed;
      state.speed = 1;
      const step = 1 / 120;
      let cur = 0;
      let guard = 0;
      while (cur < T - 1e-9 && guard < 100000) {
        advance(Math.min(step, T - cur));
        cur += step; guard++;
      }
      state.speed = savedSpeed;
      updateButtons();
      draw();
      return { anim: state.anim, t: state.t };
    },
    draw,
    info() {
      const pose = evalPose(state.anim, state.t);
      const M = computeWorld(pose);
      const P = {};
      for (const b of rig.bones) P[b.name] = mApply(M[b.name], b.pivot[0], b.pivot[1]);
      const tip = mApply(M.sword, SWORD_TIP_REST[0], SWORD_TIP_REST[1]);
      const grip = mApply(M.sword, SWORD_GRIP_REST[0], SWORD_GRIP_REST[1]);
      const bldDeg = Math.atan2(tip[1] - grip[1], tip[0] - grip[0]) * 180 / Math.PI;
      return { anim: state.anim, t: state.t, pose, joints: P, tip, grip, bldDeg };
    },
  };

  boot().catch((e) => {
    console.error('boot failed', e);
    document.getElementById('hint').textContent = '로딩 실패: ' + e.message;
  });
})();
