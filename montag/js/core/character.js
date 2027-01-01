// PROJECT MONTAG — rig wrapper: SkeletonUtils clone + AnimationMixer + one-shot/loop control + weapon attach
import * as THREE from 'three';
import { clone as skeletonClone } from '../../lib/utils/SkeletonUtils.js';

const LOOP = THREE.LoopRepeat;
const ONCE = THREE.LoopOnce;

export class CharacterRig {
  /**
   * @param {THREE.Object3D} gltfScene template GLTF scene
   * @param {object} opts { clips, show, hide, weapon, weaponT, tint, tintEmissive, scale }
   */
  constructor(gltf, opts = {}) {
    this.gltf = gltf;
    const root = skeletonClone(gltf.scene);
    root.scale.setScalar(opts.scale || 1);
    root.traverse(o => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = false;
        o.frustumCulled = false; // skinned meshes: avoid disappearing when bounds shift
        if (o.material) {
          o.material = o.material.clone();
          o.material.shadowSide = THREE.FrontSide;
        }
      }
    });

    if (opts.show) for (const n of opts.show) { const o = root.getObjectByName(n); if (o) o.visible = true; }
    if (opts.hide) for (const n of opts.hide) { const o = root.getObjectByName(n); if (o) o.visible = false; }

    if (opts.tint != null) {
      const col = new THREE.Color(opts.tint);
      root.traverse(o => {
        if (o.isMesh && o.material) {
          o.material.color.lerp(col, 0.45);
          if (opts.tintEmissive != null) {
            o.material.emissive = new THREE.Color(opts.tintEmissive);
            o.material.emissiveIntensity = 0.9;
          }
        }
      });
    }

    // external weapon attached to right hand slot (skeleton enemies)
    if (opts.weapon) {
      // Three.js sanitizes glTF node names ('handslot.r' → 'handslotr')
      const slot = root.getObjectByName('handslotr') || root.getObjectByName('handslot.r') || root.getObjectByName('handr') || root.getObjectByName('hand.r');
      if (slot) {
        const w = skeletonClone(opts.weapon.scene);
        const t = opts.weaponT || {};
        if (t.pos) w.position.set(t.pos[0], t.pos[1], t.pos[2]);
        if (t.rotY != null) w.rotation.y = t.rotY;
        w.traverse(o => {
          if (o.isMesh) {
            o.castShadow = true;
            o.frustumCulled = false;
            if (o.material) o.material = o.material.clone();
            if (opts.tint != null && o.material) {
              o.material.color.lerp(new THREE.Color(opts.tint), 0.35);
            }
          }
        });
        slot.add(w);
        this.weaponObj = w;
      }
    }

    this.model = root;
    this.meshes = [];
    root.traverse(o => { if (o.isMesh) this.meshes.push(o); });

    this.mixer = new THREE.AnimationMixer(root);
    this.clips = {};
    (gltf.animations || []).forEach(c => { this.clips[c.name] = c; });

    this.actions = new Map();
    this.current = null;
    this.loopName = null;
    this.oneShotName = null;
    this.flash = 0;
    this._flashColor = new THREE.Color(1, 0.78, 0.55);
    this._flashGate = 0;
    this._flashApplied = false;
  }

  has(name) { return !!this.clips[name]; }
  clipDur(name) { const c = this.clips[name]; return c ? c.duration : 0.5; }

  _get(name) {
    let a = this.actions.get(name);
    if (!a) {
      const clip = this.clips[name] || this.clips['Idle'] || (this.gltf.animations && this.gltf.animations[0]);
      if (!clip) return null;
      a = this.mixer.clipAction(clip);
      this.actions.set(name, a);
    }
    return a;
  }

  /** looping locomotion state */
  playLoop(name, fade = 0.16, timeScale = 1) {
    if (this.loopName === name && this.current && this.current.isRunning()) {
      this.current.setEffectiveTimeScale(timeScale);
      return;
    }
    const a = this._get(name);
    if (!a) return;
    const prev = this.current;
    a.reset();
    a.setLoop(LOOP, Infinity);
    a.clampWhenFinished = false;
    a.enabled = true;
    a.setEffectiveWeight(1);
    a.setEffectiveTimeScale(timeScale);
    a.play();
    if (prev && prev !== a) {
      a.crossFadeFrom(prev, fade, false);
    }
    this.current = a;
    this.loopName = name;
    this.oneShotName = null;
  }

  /** one-shot action compressed/expanded to last `dur` seconds (null → native speed).
   *  `startAt` (seconds) skips the wind-up part of the source clip. */
  playOnce(name, dur = null, fade = 0.08, startAt = 0) {
    const a = this._get(name);
    if (!a) return 0;
    const full = a.getClip().duration || 0.5;
    const clipDur = Math.max(0.05, full - startAt);
    const prev = this.current;
    a.reset();
    a.setLoop(ONCE, 1);
    a.clampWhenFinished = true;
    a.enabled = true;
    a.setEffectiveWeight(1);
    a.setEffectiveTimeScale(dur ? clipDur / dur : 1);
    a.time = startAt;
    a.play();
    if (prev && prev !== a) {
      a.crossFadeFrom(prev, fade, false);
    }
    this.current = a;
    this.loopName = null;
    this.oneShotName = name;
    return dur || clipDur;
  }

  /** stop all one-shot / loops (e.g. on death) */
  stopAll() {
    this.mixer.stopAllAction();
    this.current = null;
    this.loopName = null;
    this.oneShotName = null;
    this.flash = 0;
  }

  update(dt) {
    this.mixer.update(dt);
    if (this._flashGate > 0) this._flashGate = Math.max(0, this._flashGate - dt);
    if (this.flash > 0) {
      this.flash = Math.max(0, this.flash - dt * 6.5);
      const v = this.flash;
      for (const m of this.meshes) {
        const mat = m.material;
        if (mat && mat.emissive) {
          if (!mat.userData._baseEmissive) mat.userData._baseEmissive = mat.emissive.clone();
          // gentle tint: a brief warm glow instead of a full white ghost
          mat.emissive.copy(mat.userData._baseEmissive).lerp(this._flashColor, Math.min(1, v * 0.18));
          mat.emissiveIntensity = 1.0 + v * 0.3;
        }
      }
    } else if (this._flashApplied) {
      // restore emissive once
      for (const m of this.meshes) {
        const mat = m.material;
        if (mat && mat.emissive && mat.userData._baseEmissive) {
          mat.emissive.copy(mat.userData._baseEmissive);
          mat.emissiveIntensity = 1.0;
        }
      }
      this._flashApplied = false;
    }
  }

  hitFlash(strength = 1, r = 1, g = 0.78, b = 0.55) {
    // re-apply gate: rapid multi-hits should not stack into a permanent glow
    if (this._flashGate > 0 && strength <= this.flash + 0.05) return;
    this._flashGate = 0.14;
    this.flash = Math.max(this.flash, strength);
    this._flashColor.setRGB(r, g, b);
    this._flashApplied = true;
  }

  setOpacity(v) {
    for (const m of this.meshes) {
      const mat = m.material;
      if (!mat) continue;
      mat.transparent = v < 0.999;
      mat.opacity = v;
      mat.depthWrite = v >= 0.999;
    }
  }
}
