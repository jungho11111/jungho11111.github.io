// PROJECT MONTAG — visual effects: particle bursts, projectiles, telegraph warnings, slash arcs, shock rings
import * as THREE from 'three';

const MAX_PARTICLES = 600;

export class FX {
  constructor(scene) {
    this.scene = scene;
    this.time = 0;

    // ── GPU points particle pool ──────────────────────────────────────
    this.p = [];
    for (let i = 0; i < MAX_PARTICLES; i++) {
      this.p.push({ life: 0, max: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: -9, drag: 1, size: 0.5, r: 1, gC: 1, b: 1, alpha: 1 });
    }
    this.pCur = 0;
    const geo = new THREE.BufferGeometry();
    this.posArr = new Float32Array(MAX_PARTICLES * 3);
    this.colArr = new Float32Array(MAX_PARTICLES * 3);
    this.sizeArr = new Float32Array(MAX_PARTICLES);
    this.alphaArr = new Float32Array(MAX_PARTICLES);
    geo.setAttribute('position', new THREE.BufferAttribute(this.posArr, 3));
    geo.setAttribute('pcolor', new THREE.BufferAttribute(this.colArr, 3));
    geo.setAttribute('psize', new THREE.BufferAttribute(this.sizeArr, 1));
    geo.setAttribute('palpha', new THREE.BufferAttribute(this.alphaArr, 1));
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute vec3 pcolor; attribute float psize; attribute float palpha;
        varying vec3 vC; varying float vA;
        void main(){
          vC = pcolor; vA = palpha;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = psize * (340.0 / max(1.0, -mv.z));
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        varying vec3 vC; varying float vA;
        void main(){
          vec2 d = gl_PointCoord - vec2(0.5);
          float r = length(d);
          if (r > 0.5 || vA <= 0.001) discard;
          float a = smoothstep(0.5, 0.08, r) * vA;
          gl_FragColor = vec4(vC, a);
        }`,
    });
    this.points = new THREE.Points(geo, mat);
    this.points.frustumCulled = false;
    this.points.renderOrder = 5;
    scene.add(this.points);

    // shared geometry / mats
    this.geos = {
      sphere: new THREE.SphereGeometry(1, 12, 10),
      arrow: new THREE.ConeGeometry(0.1, 0.9, 6).rotateX(Math.PI / 2),
      ring: new THREE.RingGeometry(0.9, 1.0, 64).rotateX(-Math.PI / 2),
      disc: new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2),
      sector: new THREE.RingGeometry(0.25, 1.0, 30, 1, -0.5, 1.0).rotateX(-Math.PI / 2),
      cylinder: new THREE.CylinderGeometry(1, 1, 1, 32, 1, true),
    };
    this.matCache = new Map();
    this.warnings = [];
    this.flashes = [];
  }

  mat(color, opacity = 1, additive = true) {
    const key = `${color}_${opacity}_${additive}`;
    let m = this.matCache.get(key);
    if (!m) {
      m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: false, side: THREE.DoubleSide });
      this.matCache.set(key, m);
    }
    return m;
  }

  // ── particles ─────────────────────────────────────────────────────────
  burst(x, y, z, color, count = 12, opt = {}) {
    const col = new THREE.Color(color);
    const speed = opt.speed == null ? 5 : opt.speed;
    const life = opt.life == null ? 0.5 : opt.life;
    const size = opt.size == null ? 0.6 : opt.size;
    const up = opt.up == null ? 0.55 : opt.up;
    const grav = opt.grav == null ? -11 : opt.grav;
    const spread = opt.spread == null ? 1 : opt.spread;
    for (let i = 0; i < count; i++) {
      const p = this.p[this.pCur];
      this.pCur = (this.pCur + 1) % MAX_PARTICLES;
      const a = Math.random() * Math.PI * 2;
      const el = (Math.random() - 0.3) * Math.PI * 0.5;
      const sp = speed * (0.45 + Math.random() * 0.75);
      p.life = p.max = life * (0.65 + Math.random() * 0.6);
      p.x = x + (Math.random() - 0.5) * 0.3 * spread;
      p.y = y + (Math.random() - 0.5) * 0.3 * spread;
      p.z = z + (Math.random() - 0.5) * 0.3 * spread;
      p.vx = Math.cos(a) * Math.cos(el) * sp;
      p.vy = (Math.abs(Math.sin(el)) + up) * sp;
      p.vz = Math.sin(a) * Math.cos(el) * sp;
      p.g = grav;
      p.drag = 1.4;
      p.size = size * (0.55 + Math.random() * 0.9);
      p.r = col.r; p.gC = col.g; p.b = col.b;
      p.alpha = 1;
    }
  }

  ringPulse(x, z, color, radius = 3, life = 0.45, y = 0.08, thickness = 0.1) {
    const m = new THREE.Mesh(this.geos.ring, this.mat(color, 0.9, true).clone());
    m.material.opacity = 0.78;
    m.position.set(x, y, z);
    m.scale.setScalar(radius);
    this.scene.add(m);
    this.flashes.push({ mesh: m, t: 0, life, mode: 'ring', radius, color: new THREE.Color(color), thickness });
  }

  groundFlash(x, z, color, radius = 3, life = 0.3, y = 0.07) {
    const m = new THREE.Mesh(this.geos.disc, this.mat(color, 0.55, false).clone());
    m.material.opacity = 0.3;
    m.position.set(x, y, z);
    m.scale.setScalar(radius);
    this.scene.add(m);
    this.flashes.push({ mesh: m, t: 0, life, mode: 'disc', radius });
  }

  slashArc(x, z, rotY, radius, arc, color, y = 0.75, life = 0.22) {
    const g = new THREE.RingGeometry(radius * 0.5, radius, 26, 1, -arc / 2, arc).rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(g, this.mat(color, 0.85, false).clone());
    m.material.opacity = 0.55;
    m.position.set(x, y, z);
    m.rotation.y = rotY;
    this.scene.add(m);
    this.flashes.push({ mesh: m, t: 0, life, mode: 'arc', disposeGeo: true });
  }

  // ── telegraph warning zones (boss / caster ground AoE) ──────────────
  spawnWarning({ x, z, radius, duration, color = 0xff3a2a, kind = 'circle', follow = null }) {
    const g = new THREE.Group();
    const c = new THREE.Color(color);
    const disc = new THREE.Mesh(this.geos.disc, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide }));    const ring = new THREE.Mesh(this.geos.ring, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide }));
    const inner = new THREE.Mesh(this.geos.ring, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide }));
    disc.position.y = 0.03; ring.position.y = 0.05; inner.position.y = 0.045;
    g.add(disc, ring, inner);
    g.position.set(x, 0, z);
    g.userData = { radius, duration, t: 0, disc, ring, inner, follow, color: c, kind };
    this.scene.add(g);
    this.warnings.push(g);
    return g;
  }

  updateWarnings(dt) {
    for (let i = this.warnings.length - 1; i >= 0; i--) {
      const w = this.warnings[i];
      const u = w.userData;
      u.t += dt;
      if (u.follow) w.position.set(u.follow.x, 0, u.follow.z);
      const p = Math.min(1, u.t / u.duration);
      const r = u.radius;
      w.scale.set(r, 1, r);
      u.disc.material.opacity = 0.1 + p * 0.24;
      u.ring.material.opacity = 0.55 + 0.45 * Math.abs(Math.sin(u.t * 14));
      u.inner.scale.setScalar(1 - p * 0.92);
      u.inner.material.opacity = 0.75 * (1 - p) + 0.15;
      if (u.t >= u.duration) {
        this.groundFlash(w.position.x, w.position.z, u.color.getHex(), r, 0.28);
        this.ringPulse(w.position.x, w.position.z, u.color.getHex(), r, 0.3, 0.09);
        this.scene.remove(w);
        u.disc.material.dispose(); u.ring.material.dispose(); u.inner.material.dispose();
        this.warnings.splice(i, 1);
      }
    }
  }

  clearWarnings() {
    for (const w of this.warnings) {
      this.scene.remove(w);
      w.userData.disc.material.dispose(); w.userData.ring.material.dispose(); w.userData.inner.material.dispose();
    }
    this.warnings.length = 0;
  }

  // ── projectile mesh factory ──────────────────────────────────────────
  projectileMesh(kind, color) {
    let m;
    if (kind === 'arrow') {
      m = new THREE.Mesh(this.geos.arrow, new THREE.MeshBasicMaterial({ color, toneMapped: false }));
      m.scale.set(1.15, 1.15, 1.35);
    } else if (kind === 'fireball') {
      m = new THREE.Mesh(this.geos.sphere, new THREE.MeshBasicMaterial({ color, toneMapped: false }));
      m.scale.setScalar(0.55);
    } else {
      m = new THREE.Mesh(this.geos.sphere, new THREE.MeshBasicMaterial({ color, toneMapped: false }));
      m.scale.setScalar(0.34);
    }
    return m;
  }

  update(dt) {
    this.time += dt;
    // particles
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.p[i];
      if (p.life > 0) {
        p.life -= dt;
        const k = Math.min(1, dt * p.drag);
        p.vx -= p.vx * k; p.vz -= p.vz * k;
        p.vy += p.g * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        if (p.y < 0.02) { p.y = 0.02; p.vy *= -0.35; p.vx *= 0.7; p.vz *= 0.7; }
        const a = Math.max(0, p.life / p.max);
        this.posArr[i * 3] = p.x; this.posArr[i * 3 + 1] = p.y; this.posArr[i * 3 + 2] = p.z;
        this.colArr[i * 3] = p.r; this.colArr[i * 3 + 1] = p.gC; this.colArr[i * 3 + 2] = p.b;
        this.sizeArr[i] = p.size * (0.5 + a * 0.8);
        this.alphaArr[i] = a;
      } else {
        this.alphaArr[i] = 0;
      }
    }
    const g = this.points.geometry;
    g.attributes.position.needsUpdate = true;
    g.attributes.pcolor.needsUpdate = true;
    g.attributes.psize.needsUpdate = true;
    g.attributes.palpha.needsUpdate = true;

    // flashes
    for (let i = this.flashes.length - 1; i >= 0; i--) {
      const f = this.flashes[i];
      f.t += dt;
      const p = Math.min(1, f.t / f.life);
      if (f.mode === 'ring') {
        f.mesh.scale.setScalar(f.radius * (0.7 + p * 0.55));
        f.mesh.material.opacity = 0.78 * (1 - p);
      } else if (f.mode === 'disc') {
        f.mesh.material.opacity = 0.3 * (1 - p);
      } else if (f.mode === 'arc') {
        f.mesh.material.opacity = 0.55 * (1 - p) * (1 - p);
        f.mesh.scale.setScalar(1 + p * 0.12);
      }
      if (f.t >= f.life) {
        this.scene.remove(f.mesh);
        f.mesh.material.dispose();
        if (f.disposeGeo) f.mesh.geometry.dispose();
        this.flashes.splice(i, 1);
      }
    }
    this.updateWarnings(dt);
  }

  clearAll() {
    this.clearWarnings();
    for (const f of this.flashes) { this.scene.remove(f.mesh); f.mesh.material.dispose(); if (f.disposeGeo) f.mesh.geometry.dispose(); }
    this.flashes.length = 0;
  }
}
