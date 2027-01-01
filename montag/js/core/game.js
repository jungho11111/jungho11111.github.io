// PROJECT MONTAG — core gameplay: 3-hero real-time tag party, combo combat, waves, boss groggy, AUTO AI
import * as THREE from 'three';
import { HEROES } from '../data/heroes.js';
import {
  SKILLS, TAG_CD, TAG_INVULN, TAG_REGEN_PCT, TAG_COMBO_MULT, GROGGY_DURATION, GROGGY_DMG_MULT,
  JUST_DODGE_WINDOW, JUST_DODGE_BUFF, DODGE_CD, DODGE_TIME, DODGE_DIST, DODGE_INVULN,
} from '../data/skills.js';
import { ENEMY_TYPES, getStage } from '../data/stages.js';
import { CharacterRig } from './character.js';
import { ARENA_RADIUS, createArena, createLights } from './arena.js';
import { FX } from './fx.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist2D = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

export class MontagGame {
  constructor({ scene, camera, renderer, assets, sfx, ui, i18n }) {
    this.scene = scene;
    this.camera = camera;
    this.renderer = renderer;
    this.assets = assets;
    this.sfx = sfx;
    this.ui = ui;
    this.i18n = i18n;

    this.lights = createLights(scene);
    this.arena = createArena(assets);
    scene.add(this.arena.group);
    this.fx = new FX(scene);

    this.state = 'idle'; // idle | playing | paused | clear | gameover
    this.prevState = null;
    this.stageNum = 1;
    this.stage = null;
    this.waveIndex = -1;
    this.bossSpawned = false;
    this.boss = null;
    this.enemies = [];
    this.projectiles = [];
    this.strikes = []; // scheduled enemy ground strikes
    this.party = [];
    this.activeIdx = 0;
    this.tagCd = 0;
    this.speed = 1;
    this.auto = false;
    this.hitstop = 0;
    this.shake = 0;
    this.time = 0;
    this.stageTime = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.maxCombo = 0;
    this.stats = { tags: 0, groggy: 0 };
    this.waveClearDelay = null;
    this.autoTagT = 0;
    this.endDelay = null;
    this.endResult = null;
    this.counters = { hits: 0, basicAttacks: 0, skillCasts: 0, tags: 0, tagCombos: 0, justDodges: 0, bossGroggies: 0, wavesCleared: 0 };

    this.input = {
      keys: new Set(),
      joy: { x: 0, z: 0 },
      attackHeld: false,
      attackPressed: false,
      skill1Pressed: false,
      skill2Pressed: false,
      dodgePressed: false,
    };
    this._camTarget = new THREE.Vector3(0, 1.4, 0);
    this._tmpA = new THREE.Vector3();
    this._tmpB = new THREE.Vector3();
    this._autoWarnChecked = 0;
    this.hitPulse = 0;
  }

  // ════════════════════════════════════════════════════════════════════
  //  RUN / STAGE FLOW
  // ════════════════════════════════════════════════════════════════════
  buildParty() {
    // remove old party models
    for (const h of this.party) this.scene.remove(h.rig.model);
    this.party = HEROES.map((def, idx) => {
      const rig = new CharacterRig(this.assets.chars[def.model], { show: def.show, hide: def.hide, scale: 1.0 });
      rig.model.position.set(0, 0, 0);
      rig.model.visible = false;
      this.scene.add(rig.model);
      return {
        team: 'hero', idx, heroId: def.id, def, rig, model: rig.model,
        pos: new THREE.Vector3(0, 0, 4), facing: Math.PI,
        radius: def.radius,
        hp: def.hp, maxHp: def.hp, alive: true,
        atk: def.atk, crit: def.crit, critDmg: def.critDmg, defRate: def.def, speed: def.speed,
        action: null, comboStep: 0, comboTimer: 0,
        cds: { s1: 0, s2: 0, dodge: 0 },
        buffs: { justDodge: 0, speed: 0 },
        invuln: 0, justDodgeT: 0, deathT: 0, hitT: 0,
        status: { stun: 0, freeze: 0, slow: 0, slowFactor: 1 },
        hitFlashT: 0,
      };
    });
    this.activeIdx = 0;
  }

  startRun() {
    this.stageNum = 1;
    this.buildParty();
    this.startStage(1);
  }

  startStage(n) {
    this.stageNum = n;
    this.stage = getStage(n);
    this.fx.clearAll();
    this.clearProjectiles();
    this.strikes.length = 0;
    // remove enemies
    for (const e of this.enemies) this.scene.remove(e.rig.model);
    this.enemies.length = 0;
    this.boss = null;
    this.bossSpawned = false;
    this.waveIndex = -1;
    this.waveClearDelay = null;
    this.endDelay = null;
    this.endResult = null;
    this.stageTime = 0;
    this.combo = 0; this.comboTimer = 0; this.maxCombo = 0;
    this.stats = { tags: 0, groggy: 0 };
    this.counters = { hits: 0, basicAttacks: 0, skillCasts: 0, tags: 0, tagCombos: 0, justDodges: 0, bossGroggies: 0, wavesCleared: 0 };
    this.tagCd = 0;
    this.autoTagT = 0;
    this.hitstop = 0;
    this.ui.clearFloaters();
    this.ui.hideResult();
    this.ui.showPause(false);
    this.ui.setBoss(false);

    // reset heroes
    if (this.party.length !== 3) this.buildParty();
    this.party.forEach((h, idx) => {
      h.hp = h.maxHp; h.alive = true; h.action = null; h.deathT = 0;
      h.cds.s1 = 0; h.cds.s2 = 0; h.cds.dodge = 0;
      h.buffs.justDodge = 0; h.buffs.speed = 0;
      h.invuln = 0; h.justDodgeT = 0; h.comboStep = 0; h.comboTimer = 0; h.hitT = 0;
      h.status.stun = 0; h.status.slow = 0;
      h.rig.model.visible = false;
      h.rig.setOpacity(1);
      h.rig.stopAll();
      h.rig.playLoop(h.def.anim.idle, 0, 1);
      h.rig.mixer.update(0.01);
      h.pos.set(0, 0, 4); h.facing = Math.PI;
    });
    this.activeIdx = 0;
    const a = this.party[0];
    a.rig.model.visible = true;
    a.rig.playLoop(a.def.anim.idle, 0);
    a.invuln = 1.0;

    this.state = 'playing';
    this.camSnap();
    this.ui.setStage(n, '');
    this.ui.setSkillLabels(a.def);
    this.ui.banner(this.i18n.t('msg.stageStart', { n }), this.i18n.t('msg.stageStartSub'), 'gold', 1400);
    this.sfx.play('wave');
    this.nextWave();
  }

  nextWave() {
    this.waveClearDelay = null;
    this.waveIndex++;
    const waves = this.stage.waves;
    if (this.waveIndex < waves.length) {
      this.spawnWave(waves[this.waveIndex]);
      this.ui.setStage(this.stageNum, this.i18n.t('hud.wave', { n: this.waveIndex + 1, total: waves.length }));
      this.ui.banner(this.i18n.t('msg.wave', { n: this.waveIndex + 1 }), '', 'red', 1000);
      this.sfx.play('wave');
    } else {
      this.spawnBoss();
    }
  }

  spawnWave(list) {
    const spots = [];
    for (const group of list) {
      for (let i = 0; i < group.n; i++) spots.push(group.type);
    }
    const total = spots.length;
    spots.forEach((typeId, i) => {
      const ang = (i / total) * TAU + Math.random() * 0.5 + 0.3;
      const r = 9.5 + (i % 2) * 2.6 + Math.random() * 1.2;
      this.spawnEnemy(typeId, Math.sin(ang) * r, Math.cos(ang) * r);
    });
  }

  spawnBoss() {
    this.bossSpawned = true;
    const def = ENEMY_TYPES[ENEMY_TYPES.boss ? 'boss' : 'boss'];
    const b = this.spawnEnemy('boss', 0, -7.5);
    b.isBoss = true;
    b.groggyGauge = 0;
    b.groggyT = 0;
    b.isGroggy = false;
    b.enraged = false;
    b.groggyCount = 0;
    b.patternIdx = 0;
    b.attackCd = 1.4;
    b.state = 'chase';
    b.stateT = 0;
    b.rig.playLoop(def.anim.idle, 0);
    this.boss = b;
    b.facing = 0;
    this.ui.setStage(this.stageNum, this.i18n.t('hud.bossWave'));
    this.ui.banner(this.i18n.t('msg.boss'), this.i18n.t('msg.bossSub'), 'red', 1700);
    this.sfx.play('telegraph');
    this.shake = 0.5;
    this.fx.ringPulse(0, -7.5, 0xff5a3a, 6, 0.7, 0.1);
    this.fx.burst(0, 1.5, -7.5, 0xff5a3a, 40, { speed: 8, life: 0.9, size: 1.0 });
  }

  spawnEnemy(typeId, x, z) {
    const def = ENEMY_TYPES[typeId];
    const isBoss = typeId === 'boss';
    const rig = new CharacterRig(this.assets.chars[def.model], {
      weapon: this.assets.weapons[def.weapon],
      weaponT: def.weaponT,
      tint: def.tint,
      tintEmissive: def.tintEmissive,
      scale: def.scale || 1,
    });
    rig.model.position.set(x, 0, z);
    rig.model.rotation.y = Math.atan2(-x, -z);
    this.scene.add(rig.model);

    const hpMul = this.stage ? this.stage.hpMul : 1;
    const atkMul = this.stage ? this.stage.atkMul : 1;
    const hp = Math.round(def.hp * (isBoss ? 1 : hpMul));
    const enemy = {
      team: 'enemy', typeId, def, rig, model: rig.model,
      pos: new THREE.Vector3(x, 0, z), facing: rig.model.rotation.y,
      radius: def.radius * (def.scale || 1) * 0.8,
      hp, maxHp: hp, atk: def.atk * atkMul, speed: def.speed,
      alive: true, dying: 0,
      state: 'spawn', stateT: 0, spawnT: 0.45,
      attackCd: 0.7 + Math.random() * 0.8,
      hitDone: false, curAtk: null,
      status: { stun: 0, freeze: 0, slow: 0, slowFactor: 0.5 },
      knockV: new THREE.Vector3(),
      isBoss, groggyGauge: 0, groggyT: 0, isGroggy: false, enraged: false, groggyCount: 0,
      patternIdx: Math.floor(Math.random() * 3), attackCd: 1.0, strikesLeft: 0, strikeTimer: 0,
      scaleIn: 0,
      burnT: 0,
    };
    rig.playLoop(def.anim.idle, 0);
    this.enemies.push(enemy);
    // spawn fx
    this.fx.ringPulse(x, z, isBoss ? 0xff5a3a : 0xb07aff, isBoss ? 4 : 1.6, 0.45, 0.08);
    this.fx.burst(x, 0.4, z, isBoss ? 0xff6a4a : 0x9a7aff, isBoss ? 26 : 10, { speed: 3.5, life: 0.5, size: 0.5 });
    return enemy;
  }

  // ════════════════════════════════════════════════════════════════════
  //  ACTIVE HERO / TAG
  // ════════════════════════════════════════════════════════════════════
  get activeHero() { return this.party[this.activeIdx]; }

  tryTag(targetIdx) {
    if (this.state !== 'playing') return false;
    if (this.tagCd > 0) return false;
    const cur = this.party[this.activeIdx];
    const nxt = this.party[targetIdx];
    if (!nxt || targetIdx === this.activeIdx || !nxt.alive) return false;

    const pos = cur.pos.clone();
    const facing = cur.facing;

    // hide current, cancel its action
    cur.action = null;
    cur.rig.stopAll();
    cur.rig.model.visible = false;
    cur.comboStep = 0; cur.comboTimer = 0;

    // bring in the waiting hero at the same spot
    this.activeIdx = targetIdx;
    nxt.pos.copy(pos);
    nxt.facing = facing;
    nxt.rig.model.visible = true;
    nxt.invuln = Math.max(nxt.invuln, TAG_INVULN);
    nxt.action = null;
    nxt.comboStep = 0; nxt.comboTimer = 0;
    nxt.status.stun = 0; nxt.status.freeze = 0;
    this.tagCd = TAG_CD;
    this.stats.tags++;
    this.counters.tags++;

    // tag combo check: any frozen / stunned / groggy enemy nearby?
    let combo = false;
    for (const e of this.enemies) {
      if (!e.alive) continue;
      const disabled = e.status.freeze > 0 || e.status.stun > 0 || e.isGroggy;
      if (disabled && dist2D(e.pos, pos) <= 10.5) { combo = true; break; }
    }

    // face nearest enemy
    const tgt = this.nearestEnemy(nxt.pos, 13);
    if (tgt) nxt.facing = Math.atan2(tgt.pos.x - pos.x, tgt.pos.z - pos.z);
    nxt.model.rotation.y = nxt.facing;

    // fx + sfx
    const col = nxt.def.glow;
    this.fx.ringPulse(pos.x, pos.z, 0xffd257, 3.4, 0.45, 0.1);
    this.fx.ringPulse(pos.x, pos.z, col, 2.2, 0.35, 0.14);
    this.fx.burst(pos.x, 1.1, pos.z, 0xffd257, 18, { speed: 6, life: 0.55, size: 0.65 });
    this.fx.groundFlash(pos.x, pos.z, 0xffd257, 2.8, 0.3);
    this.sfx.play(combo ? 'tagCombo' : 'tag');
    this.shake = Math.max(this.shake, 0.25);

    if (combo) {
      this.counters.tagCombos++;
      this.ui.banner(this.i18n.t('msg.tagCombo'), this.i18n.t('msg.tagComboSub'), 'gold', 1200);
      this.fx.slashArc(pos.x, pos.z, nxt.facing, 3.8, 2.6, 0xffe27a, 0.9, 0.35);
    } else {
      this.ui.toast(this.i18n.t('msg.tag'), 700);
    }
    this.ui.setSkillLabels(nxt.def);

    // entrance skill auto-cast
    const tagSkill = SKILLS[nxt.def.tagSkill];
    this.startSkill(nxt, tagSkill, { tagCombo: combo });
    return true;
  }

  tagNext() {
    const order = [];
    for (let k = 1; k < 3; k++) {
      const idx = (this.activeIdx + k) % 3;
      if (this.party[idx] && this.party[idx].alive) order.push(idx);
    }
    if (!order.length) return false;
    // prefer a waiting hero that gives tag combo potential
    return this.tryTag(order[0]);
  }

  // ════════════════════════════════════════════════════════════════════
  //  HERO ACTIONS
  // ════════════════════════════════════════════════════════════════════
  canAct(hero) {
    return hero.alive && !hero.action && !(hero.status.stun > 0) && !(hero.status.freeze > 0);
  }
  atkSpeedMul(hero) { return hero.buffs.justDodge > 0 ? 1.3 : 1; }

  nearestEnemy(pos, maxDist = 99) {
    let best = null, bd = maxDist;
    for (const e of this.enemies) {
      if (!e.alive) continue;
      const d = dist2D(e.pos, pos) - (e.radius || 0);
      if (d < bd) { bd = d; best = e; }
    }
    return best;
  }

  currentMoveDir() {
    const k = this.input.keys;
    let x = 0, z = 0;
    if (k.has('KeyA') || k.has('ArrowLeft')) x -= 1;
    if (k.has('KeyD') || k.has('ArrowRight')) x += 1;
    if (k.has('KeyW') || k.has('ArrowUp')) z -= 1;
    if (k.has('KeyS') || k.has('ArrowDown')) z += 1;
    // joystick (screen space: up = -Z)
    x += this.input.joy.x;
    z += this.input.joy.z;
    const len = Math.hypot(x, z);
    if (len > 1) { x /= len; z /= len; }
    return { x, z, len: Math.min(1, len) };
  }

  tryBasic(hero) {
    if (!this.canAct(hero)) return false;
    const basic = hero.def.basic;
    const combo = basic.combo;
    const step = hero.comboTimer > 0 ? hero.comboStep % combo.length : 0;
    const c = combo[step];

    // soft aim assist toward nearest enemy in range
    const tgt = this.nearestEnemy(hero.pos, basic.range + 3.5);
    if (tgt) hero.facing = Math.atan2(tgt.pos.x - hero.pos.x, tgt.pos.z - hero.pos.z);
    else {
      const md = this.currentMoveDir();
      if (md.len > 0.2) hero.facing = Math.atan2(md.x, md.z);
    }
    hero.model.rotation.y = hero.facing;

    const dur = c.dur / this.atkSpeedMul(hero);
    hero.action = {
      kind: 'basic', step, def: c, t: 0, dur,
      hitAt: c.hitAt * dur / c.dur, hitDone: false,
      lunge: basic.lunge || 0, lungeDur: Math.min(dur * 0.45, 0.22), lungeDone: false,
    };
    hero.rig.playOnce(c.anim, dur, 0.05, c.start || 0);
    this.sfx.play(basic.type === 'melee' ? 'swing' : 'arrow', { vol: 0.55 });

    // melee slash arc visual at hit moment is handled in performActionHit
    return true;
  }

  startSkill(hero, skill, opts = {}) {
    const dur = skill.dur;
    const hits = [];
    if (skill.kind === 'whirl' || skill.kind === 'volley') {
      (skill.hits || []).forEach(h => hits.push(h * dur / skill.dur));
    } else {
      hits.push(skill.hitAt * dur / skill.dur);
    }
    hero.action = {
      kind: 'skill', skill, t: 0, dur, hitTimes: hits, hitIdx: 0, hitAt: hits[0] || 0,
      tagCombo: !!opts.tagCombo, dashDir: null,
    };
    this.counters.skillCasts++;
    if (skill.kind === 'dash') {
      // dash straight toward nearest enemy or facing
      const tgt = this.nearestEnemy(hero.pos, 9);
      if (tgt) hero.facing = Math.atan2(tgt.pos.x - hero.pos.x, tgt.pos.z - hero.pos.z);
      hero.model.rotation.y = hero.facing;
      hero.action.dashDir = { x: Math.sin(hero.facing), z: Math.cos(hero.facing) };
      hero.action.dashDone = false;
    }
    hero.rig.playOnce(skill.anim, dur, 0.07, skill.start || 0);
    if (skill.sfx) this.sfx.play(skill.sfx);
    // charge-up ring at the feet
    this.fx.groundFlash(hero.pos.x, hero.pos.z, skill.color || 0xffd257, skill.kind === 'nova' ? (skill.radius || 3) * 0.6 : 1.8, 0.25);
    return true;
  }

  trySkill(hero, which) {
    if (!this.canAct(hero)) return false;
    const id = hero.def.skills[which];
    const skill = SKILLS[id];
    const key = which === 0 ? 's1' : 's2';
    if (hero.cds[key] > 0) return false;
    // don't waste offensive skills with no enemies nearby
    const tgt = this.nearestEnemy(hero.pos, 14);
    if (!tgt) return false;
    hero.cds[key] = skill.cd;
    this.startSkill(hero, skill, {});
    return true;
  }

  tryDodge(hero, dirOverride) {
    if (!hero.alive || hero.action || hero.cds.dodge > 0) return false;
    let dir = dirOverride;
    if (!dir) {
      const md = this.currentMoveDir();
      if (md.len > 0.25) dir = { x: md.x / Math.max(0.001, Math.hypot(md.x, md.z)), z: md.z / Math.max(0.001, Math.hypot(md.x, md.z)) };
    }
    if (!dir) dir = { x: -Math.sin(hero.facing), z: -Math.cos(hero.facing) };
    hero.action = { kind: 'dodge', t: 0, dur: DODGE_TIME, dir, moved: 0 };
    hero.cds.dodge = DODGE_CD;
    hero.invuln = Math.max(hero.invuln, DODGE_INVULN);
    hero.justDodgeT = JUST_DODGE_WINDOW;
    hero.facing = Math.atan2(dir.x, dir.z);
    hero.model.rotation.y = hero.facing;
    hero.rig.playOnce(hero.def.anim.dodge, DODGE_TIME, 0.04);
    this.sfx.play('dodge');
    this.fx.burst(hero.pos.x, 0.25, hero.pos.z, 0xffe0a0, 8, { speed: 2.5, life: 0.35, size: 0.4, grav: -2, up: 0.1 });
    return true;
  }

  triggerJustDodge(hero) {
    if (hero.justDodgeT <= 0) return;
    hero.justDodgeT = 0;
    hero.buffs.justDodge = JUST_DODGE_BUFF;
    this.counters.justDodges++;
    const col = 0xffe27a;
    this.fx.ringPulse(hero.pos.x, hero.pos.z, col, 3.2, 0.5, 0.12);
    this.fx.burst(hero.pos.x, 1.3, hero.pos.z, col, 14, { speed: 5, life: 0.6, size: 0.6 });
    this.ui.banner(this.i18n.t('msg.justDodge'), this.i18n.t('msg.justDodgeSub'), 'gold', 1000);
    this.ui.floater(hero.pos.x, 2.9, hero.pos.z, 'JUST DODGE!', 'buff');
    this.sfx.play('justDodge');
    if (this.boss && this.boss.alive && !this.boss.isGroggy) this.addGroggy(this.boss, 16);
  }

  // ════════════════════════════════════════════════════════════════════
  //  HERO UPDATE
  // ════════════════════════════════════════════════════════════════════
  updateHeroes(dt, dtReal) {
    const active = this.activeHero;
    for (let i = 0; i < this.party.length; i++) {
      const h = this.party[i];
      // timers
      if (h.alive) {
        h.invuln = Math.max(0, h.invuln - dt);
        h.justDodgeT = Math.max(0, h.justDodgeT - dt);
        h.buffs.justDodge = Math.max(0, h.buffs.justDodge - dt);
        h.buffs.speed = Math.max(0, h.buffs.speed - dt);
        h.cds.s1 = Math.max(0, h.cds.s1 - dt);
        h.cds.s2 = Math.max(0, h.cds.s2 - dt);
        h.cds.dodge = Math.max(0, h.cds.dodge - dt);
        h.status.stun = Math.max(0, h.status.stun - dt);
        h.status.slow = Math.max(0, h.status.slow - dt);
        if (h.comboTimer > 0) h.comboTimer = Math.max(0, h.comboTimer - dt);
        if (h.hitT > 0) h.hitT = Math.max(0, h.hitT - dt);
        // waiting hero regen: 3% max HP / s
        if (i !== this.activeIdx) {
          const before = h.hp;
          h.hp = Math.min(h.maxHp, h.hp + h.maxHp * TAG_REGEN_PCT * dt);
          if (Math.floor(before / (h.maxHp * 0.1)) !== Math.floor(h.hp / (h.maxHp * 0.1))) {
            // minor heal sparkle when crossing 10% ticks
            this.fx.burst(h.pos.x, 1.2, h.pos.z, 0x8df07a, 5, { speed: 1.6, life: 0.5, size: 0.4, grav: 2 });
          }
        }
      } else {
        // dead hero: fade out after death anim
        if (h.deathT > 0) {
          h.deathT -= dtReal;
          if (h.deathT <= 0) h.rig.model.visible = false;
        }
        continue;
      }

      if (h !== active) {
        // waiting heroes don't simulate actions
        h.rig.update(dt);
        continue;
      }

      // ── active hero: action state machine ─────────────
      if (h.action) {
        this.updateHeroAction(h, dt);
      } else {
        // locomotion from input (keyboard + joystick) or AUTO
        const md = this.auto ? this.autoMove : this.currentMoveDir();
        let mx = md.x, mz = md.z;
        const ml = Math.hypot(mx, mz);
        if (ml > 0.05) {
          const sp = h.speed * (h.buffs.speed > 0 ? 1.3 : 1) * (h.buffs.justDodge > 0 ? 1.08 : 1);
          h.pos.x += (mx / Math.max(1, ml)) * sp * Math.min(1, ml) * dt;
          h.pos.z += (mz / Math.max(1, ml)) * sp * Math.min(1, ml) * dt;
          const R = ARENA_RADIUS;
          const rr = Math.hypot(h.pos.x, h.pos.z);
          if (rr > R) { h.pos.x *= R / rr; h.pos.z *= R / rr; }
          h.facing = Math.atan2(mx, mz);
          h.hitT = 0;
          h.rig.playLoop(h.def.anim.run, 0.15, 1.0);
        } else if (h.hitT > 0 && h.rig.oneShotName === h.def.anim.hit) {
          // let the Hit flinch one-shot play out before returning to Idle
        } else {
          h.rig.playLoop(h.def.anim.idle, 0.2, 1.0);
        }
        // input actions
        if (this.auto) this.autoActions(h);
        else {
          if (this.input.attackPressed || this.input.attackHeld) this.tryBasic(h);
          if (!h.action && this.input.skill1Pressed) this.trySkill(h, 0);
          if (!h.action && this.input.skill2Pressed) this.trySkill(h, 1);
          if (!h.action && this.input.dodgePressed) this.tryDodge(h);
        }
      }
      this.input.attackPressed = false;
      this.input.skill1Pressed = false;
      this.input.skill2Pressed = false;
      this.input.dodgePressed = false;

      // clamp to arena
      const rr = Math.hypot(h.pos.x, h.pos.z);
      if (rr > ARENA_RADIUS) { h.pos.x *= ARENA_RADIUS / rr; h.pos.z *= ARENA_RADIUS / rr; }

      // apply transform
      h.model.position.set(h.pos.x, 0, h.pos.z);
      h.model.rotation.y = h.facing;
      // invuln shimmer: golden ring pulse rarely
      h.rig.update(dt);
    }
  }

  updateHeroAction(h, dt) {
    const a = h.action;
    a.t += dt;

    if (a.kind === 'dodge') {
      const p = Math.min(1, a.t / a.dur);
      const target = DODGE_DIST * (p * p * (3 - 2 * p));
      const step = target - a.moved;
      a.moved = target;
      h.pos.x += a.dir.x * step;
      h.pos.z += a.dir.z * step;
      if (a.t >= a.dur) {
        h.action = null;
        h.comboTimer = 0;
      }
      return;
    }

    if (a.kind === 'basic') {
      // lunge forward slightly during start of swing
      if (a.lunge > 0 && !a.lungeDone) {
        const p = Math.min(1, a.t / a.lungeDur);
        if (a._lungePrev == null) a._lungePrev = 0;
        const step = a.lunge * p - a._lungePrev;
        a._lungePrev = a.lunge * p;
        h.pos.x += Math.sin(h.facing) * step;
        h.pos.z += Math.cos(h.facing) * step;
        if (p >= 1) a.lungeDone = true;
      }
      if (!a.hitDone && a.t >= a.hitAt) {
        a.hitDone = true;
        this.performBasicHit(h, a);
      }
      if (a.t >= a.dur) {
        h.comboStep = (a.step + 1) % h.def.basic.combo.length;
        h.comboTimer = 0.9;
        h.action = null;
      }
      return;
    }

    if (a.kind === 'skill') {
      const sk = a.skill;
      if (sk.kind === 'dash' && !a.dashDone) {
        const p = Math.min(1, a.t / Math.max(0.08, a.hitAt));
        if (a._dashPrev == null) a._dashPrev = 0;
        const step = sk.dist * p - a._dashPrev;
        a._dashPrev = sk.dist * p;
        h.pos.x += a.dashDir.x * step;
        h.pos.z += a.dashDir.z * step;
        // trail
        if (Math.random() < 0.7) this.fx.burst(h.pos.x, 0.8, h.pos.z, sk.color || 0xffd257, 1, { speed: 1.2, life: 0.32, size: 0.7, grav: 0, up: 0.2 });
        if (p >= 1) a.dashDone = true;
      }
      while (a.hitIdx < a.hitTimes.length && a.t >= a.hitTimes[a.hitIdx]) {
        const idx = a.hitIdx++;
        this.performSkillHit(h, a, idx);
      }
      if (a.t >= a.dur) {
        h.action = null;
        h.comboTimer = 0.5;
      }
    }
  }

  // ════════════════════════════════════════════════════════════════════
  //  HIT RESOLUTION (hero → enemy)
  // ════════════════════════════════════════════════════════════════════
  performBasicHit(hero, a) {
    const basic = hero.def.basic;
    const c = a.def;
    let mult = c.mult;
    this.counters.basicAttacks++;
    if (basic.type === 'melee') {
      const range = c.range || basic.range;
      const arc = c.arc || basic.arc;
      this.fx.slashArc(hero.pos.x, hero.pos.z, hero.facing, range * 0.95, Math.min(Math.PI * 1.4, arc), hero.def.glow, 0.75, 0.22);
      this.hitEnemiesCone(hero, range, arc, mult, {
        hero, cls: a.step === 2 ? 'skill' : 'dmg', knock: c.knock || 0, hitstop: a.step === 2 ? 0.065 : 0.04, shake: a.step === 2 ? 0.32 : 0.16,
      });
    } else {
      const p = c.proj;
      this.spawnProjectile({
        team: 'hero', kind: 'bolt', owner: hero, hero,
        x: hero.pos.x + Math.sin(hero.facing) * 0.8, z: hero.pos.z + Math.cos(hero.facing) * 0.8,
        dir: { x: Math.sin(hero.facing), z: Math.cos(hero.facing) },
        speed: p.speed, radius: p.radius, mult, pierce: p.pierce || 0, color: p.color,
        cls: 'dmg', aoe: 0,
      });
    }
  }

  performSkillHit(hero, a, hitIdx) {
    const sk = a.skill;
    const tagCombo = a.tagCombo;
    const comboMul = tagCombo ? TAG_COMBO_MULT : 1;
    const cls = sk.isTag ? 'tag' : 'skill';
    const opts = {
      hero, cls, tagCombo, hitstop: 0.055, shake: sk.kind === 'dash' ? 0.45 : 0.32,
      knock: sk.knock || 0, stun: sk.stun || 0, slow: sk.slow || 0,
    };
    const mult = sk.mult * comboMul;
    switch (sk.kind) {
      case 'dash': {
        // damage enemies near the travelled line
        const end = { x: hero.pos.x, z: hero.pos.z };
        const start = { x: end.x - (a.dashDir?.x || Math.sin(hero.facing)) * sk.dist, z: end.z - (a.dashDir?.z || Math.cos(hero.facing)) * sk.dist };
        this.fx.slashArc(hero.pos.x, hero.pos.z, hero.facing, sk.radius + 1.2, Math.PI * 0.9, sk.color, 0.8, 0.3);
        this.fx.ringPulse(hero.pos.x, hero.pos.z, sk.color, sk.radius + 1.0, 0.35, 0.1);
        this.hitEnemiesLine(start, end, sk.radius, mult, opts);
        break;
      }
      case 'whirl': {
        this.fx.ringPulse(hero.pos.x, hero.pos.z, sk.color, sk.radius, 0.35, 0.1);
        this.fx.slashArc(hero.pos.x, hero.pos.z, hero.facing + hitIdx * 2.1, sk.radius, Math.PI * 1.5, sk.color, 0.8, 0.28);
        this.hitEnemiesCircle(hero.pos, sk.radius, mult, { ...opts, hitstop: 0.035, shake: 0.24 });
        break;
      }
      case 'nova': {
        this.fx.ringPulse(hero.pos.x, hero.pos.z, sk.color, sk.radius, 0.55, 0.12);
        this.fx.groundFlash(hero.pos.x, hero.pos.z, sk.color, sk.radius, 0.45);
        this.fx.burst(hero.pos.x, 1.2, hero.pos.z, sk.color, 26, { speed: 7, life: 0.7, size: 0.75, grav: -3 });
        this.shake = Math.max(this.shake, 0.45);
        this.hitEnemiesCircle(hero.pos, sk.radius, mult, opts);
        break;
      }
      case 'fireball': {
        const pr = sk.projectile;
        this.spawnProjectile({
          team: 'hero', kind: 'fireball', owner: hero, hero,
          x: hero.pos.x + Math.sin(hero.facing) * 1.0, z: hero.pos.z + Math.cos(hero.facing) * 1.0,
          dir: { x: Math.sin(hero.facing), z: Math.cos(hero.facing) },
          speed: pr.speed, radius: pr.radius, mult, pierce: 0, color: pr.color, aoe: pr.aoe, cls: 'skill', tagCombo,
        });
        break;
      }
      case 'volley': {
        const pr = sk.projectile;
        const spread = sk.spread || 0.5;
        const off = (hitIdx - (sk.count - 1) / 2) * (spread / Math.max(1, sk.count - 1)) * 2;
        const ang = hero.facing + off;
        this.spawnProjectile({
          team: 'hero', kind: 'arrow', owner: hero, hero,
          x: hero.pos.x + Math.sin(hero.facing) * 0.8, z: hero.pos.z + Math.cos(hero.facing) * 0.8,
          dir: { x: Math.sin(ang), z: Math.cos(ang) },
          speed: pr.speed, radius: pr.radius, mult, pierce: pr.pierce || 0, color: sk.color, aoe: 0, cls, tagCombo,
        });
        break;
      }
      case 'barrage': {
        const pr = sk.projectile;
        const spread = sk.spread || 0.2;
        for (let i = 0; i < sk.count; i++) {
          const off = (i - (sk.count - 1) / 2) * spread;
          const ang = hero.facing + off;
          this.spawnProjectile({
            team: 'hero', kind: 'arrow', owner: hero, hero,
            x: hero.pos.x + Math.sin(hero.facing) * 0.8, z: hero.pos.z + Math.cos(hero.facing) * 0.8,
            dir: { x: Math.sin(ang), z: Math.cos(ang) },
            speed: pr.speed, radius: pr.radius, mult, pierce: pr.pierce ?? 99, color: sk.color, aoe: 0, cls, tagCombo,
          });
        }
        if (sk.speedBuff) {
          hero.buffs.speed = Math.max(hero.buffs.speed, sk.speedBuff);
          this.fx.ringPulse(hero.pos.x, hero.pos.z, 0x9cff8a, 2.4, 0.4, 0.1);
          this.ui.floater(hero.pos.x, 2.9, hero.pos.z, '+30% SPD', 'heal');
        }
        break;
      }
    }
  }

  hitEnemiesCone(hero, range, arc, mult, opts) {
    let hits = 0;
    for (const e of this.enemies) {
      if (!e.alive) continue;
      const dx = e.pos.x - hero.pos.x, dz = e.pos.z - hero.pos.z;
      const d = Math.hypot(dx, dz);
      if (d > range + e.radius) continue;
      const ang = Math.atan2(dx, dz);
      const diff = Math.abs(angDiff(ang, hero.facing));
      if (diff > arc / 2 && d > e.radius + 0.9) continue;
      this.applyHit(e, hero.atk * mult, opts);
      hits++;
      if (opts.knock) {
        const nx = dx / (d || 1), nz = dz / (d || 1);
        e.knockV.x += nx * opts.knock; e.knockV.z += nz * opts.knock;
      }
    }
    if (hits > 0) {
      if (opts.hitstop) this.hitstop = Math.max(this.hitstop, opts.hitstop);
      if (opts.shake) this.shake = Math.max(this.shake, opts.shake);
    }
    return hits;
  }

  hitEnemiesCircle(center, radius, mult, opts) {
    let hits = 0;
    for (const e of this.enemies) {
      if (!e.alive) continue;
      if (dist2D(e.pos, center) > radius + e.radius) continue;
      this.applyHit(e, this._optsHero(opts).atk * mult, opts);
      hits++;
    }
    if (hits > 0 && opts.hitstop) this.hitstop = Math.max(this.hitstop, opts.hitstop);
    return hits;
  }

  _optsHero(opts) { return opts.hero; }

  hitEnemiesLine(start, end, radius, mult, opts) {
    let hits = 0;
    for (const e of this.enemies) {
      if (!e.alive) continue;
      if (this.pointSegDist(e.pos, start, end) > radius + e.radius) continue;
      this.applyHit(e, opts.hero.atk * mult, opts);
      hits++;
    }
    return hits;
  }

  pointSegDist(p, a, b) {
    const vx = b.x - a.x, vz = b.z - a.z;
    const wx = p.x - a.x, wz = p.z - a.z;
    const len2 = vx * vx + vz * vz || 1;
    const t = clamp((wx * vx + wz * vz) / len2, 0, 1);
    const cx = a.x + vx * t, cz = a.z + vz * t;
    return Math.hypot(p.x - cx, p.z - cz);
  }

  applyHit(enemy, baseDmg, opts = {}) {
    if (!enemy.alive) return 0;
    let dmg = baseDmg * (1 - (enemy.def.def || 0));
    if (enemy.isGroggy) dmg *= GROGGY_DMG_MULT;

    let crit = false;
    if (opts.hero) {
      const critChance = opts.hero.crit + (opts.hero.buffs.justDodge > 0 ? 0.3 : 0);
      if (Math.random() < critChance) crit = true;
      if (crit) dmg *= opts.hero.critDmg;
    }
    dmg = Math.max(1, Math.round(dmg * (0.94 + Math.random() * 0.12)));
    enemy.hp -= dmg;

    // statuses
    const immune = enemy.isBoss;
    if (opts.stun && !immune) enemy.status.freeze = Math.max(enemy.status.freeze, opts.stun);
    if (opts.stun && immune && enemy.isGroggy) enemy.groggyT = Math.max(0, enemy.groggyT - 0.15); // tiny extension
    if (opts.slow && !immune) enemy.status.slow = Math.max(enemy.status.slow, opts.slow);

    // visuals
    const hx = enemy.pos.x, hy = 1.6 * (enemy.def.scale || 1), hz = enemy.pos.z;
    const col = opts.tagCombo ? 0xffe27a : (opts.cls === 'skill' ? 0x8fe6ff : (crit ? 0xffd23e : 0xfff0c8));
    enemy.rig.hitFlash(crit ? 0.95 : 0.55, 1, crit ? 0.80 : 0.70, crit ? 0.42 : 0.50);
    this.fx.burst(hx, hy * 0.75, hz, col, crit ? 12 : 6, { speed: crit ? 6 : 4, life: 0.36, size: crit ? 0.65 : 0.45, up: 0.5 });

    const cls = crit ? 'crit' : (opts.cls || 'dmg');
    this.ui.floater(hx, hy + 0.6, hz, (opts.tagCombo ? '★' : '') + String(dmg), cls);

    // combo count
    this.combo++;
    this.comboTimer = 2.6;
    if (this.combo > this.maxCombo) this.maxCombo = this.combo;
    this.ui.combo(this.combo);

    this.sfx.play(crit ? 'crit' : 'hit', { vol: opts.cls === 'skill' || opts.tagCombo ? 0.9 : 0.65 });
    this.counters.hits++;

    // boss groggy gauge (from damage)
    if (enemy.isBoss && !enemy.isGroggy) {
      this.addGroggy(enemy, dmg * 0.065);
    }

    if (enemy.hp <= 0) this.killEnemy(enemy);
    return dmg;
  }

  addGroggy(boss, amount) {
    if (!boss.alive || boss.isGroggy) return;
    boss.groggyGauge = Math.min(100, boss.groggyGauge + amount);
    if (boss.groggyGauge >= 100) this.triggerGroggy(boss);
  }

  triggerGroggy(boss) {
    boss.isGroggy = true;
    boss.groggyT = GROGGY_DURATION;
    boss.groggyGauge = 100;
    boss.groggyCount++;
    this.counters.bossGroggies++;
    boss.state = 'groggy';
    boss.stateT = 0;
    boss.curAtk = null;
    boss.strikesLeft = 0;
    // cancel every pending boss strike and its telegraph
    this.strikes = this.strikes.filter(s => !s.fromBoss);
    this.fx.clearWarnings();
    boss.rig.playOnce('Hit_A', 0.7, 0.08);
    this.fx.ringPulse(boss.pos.x, boss.pos.z, 0xffd257, 6.0, 0.7, 0.12);
    this.fx.groundFlash(boss.pos.x, boss.pos.z, 0xffd257, 5.0, 0.5);
    this.fx.burst(boss.pos.x, 2.2, boss.pos.z, 0xffd257, 34, { speed: 8, life: 0.8, size: 0.8 });
    this.shake = Math.max(this.shake, 0.55);
    this.ui.banner(this.i18n.t('msg.groggy'), this.i18n.t('msg.groggySub'), 'gold', 1400);
    this.sfx.play('groggy');
    this.stats.groggy++;
  }

  killEnemy(enemy) {
    if (!enemy.alive) return;
    enemy.alive = false;
    enemy.state = 'dead';
    enemy.dying = enemy.isBoss ? 1.9 : 1.05;
    enemy.curAtk = null;
    enemy.rig.playOnce(enemy.def.anim.death, enemy.isBoss ? 1.5 : 0.7, 0.1);
    enemy.rig.setOpacity(1);
    const col = enemy.isBoss ? 0xffd257 : 0xb07aff;
    this.fx.burst(enemy.pos.x, 1.2, enemy.pos.z, col, enemy.isBoss ? 40 : 14, { speed: enemy.isBoss ? 9 : 5, life: 0.7, size: 0.7 });
    this.fx.ringPulse(enemy.pos.x, enemy.pos.z, col, enemy.isBoss ? 5 : 1.8, 0.4, 0.08);
    this.sfx.play(enemy.isBoss ? 'bossDown' : 'hit', { vol: enemy.isBoss ? 1 : 0.5 });

    if (enemy.isBoss) {
      this.boss = null;
      this.ui.setBoss(false);
      this.fx.clearWarnings();
      this.strikes.length = 0;
      this.endDelay = 1.3;
      this.endResult = true;
    }
  }

  // ════════════════════════════════════════════════════════════════════
  //  PROJECTILES
  // ════════════════════════════════════════════════════════════════════
  spawnProjectile(def) {
    const mesh = this.fx.projectileMesh(def.kind, def.color);
    const y = def.kind === 'arrow' ? 1.15 : 1.35;
    mesh.position.set(def.x, y, def.z);
    mesh.rotation.y = Math.atan2(def.dir.x, def.dir.z);
    this.scene.add(mesh);
    const p = { ...def, mesh, y, life: 2.4, trailT: 0, dead: false, hitIds: new Set() };
    this.projectiles.push(p);
    // muzzle flash
    this.fx.burst(def.x, y, def.z, def.color, def.kind === 'fireball' ? 8 : 3, { speed: 2, life: 0.25, size: 0.4, grav: 0, up: 0.1 });
    return p;
  }

  clearProjectiles() {
    for (const p of this.projectiles) { this.scene.remove(p.mesh); }
    this.projectiles.length = 0;
  }

  updateProjectiles(dt) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.life -= dt;
      const step = p.speed * dt;
      p.x += p.dir.x * step;
      p.z += p.dir.z * step;
      p.mesh.position.set(p.x, p.y, p.z);
      // trail particles
      p.trailT -= dt;
      if (p.trailT <= 0) {
        p.trailT = p.kind === 'fireball' ? 0.025 : 0.04;
        this.fx.burst(p.x, p.y, p.z, p.color, 1, { speed: 0.6, life: 0.28, size: p.kind === 'fireball' ? 0.8 : 0.35, grav: 0, up: 0.02, spread: 0.2 });
      }
      let remove = p.life <= 0 || Math.hypot(p.x, p.z) > 17.2;

      if (!remove) {
        if (p.team === 'hero') {
          for (const e of this.enemies) {
            if (!e.alive || p.hitIds.has(e)) continue;
            if (dist2D(e.pos, p) > p.radius + e.radius) continue;
            p.hitIds.add(e);
            // apply damage
            if (p.aoe > 0) {
              this.projectileExplode(p, e);
              remove = true;
              break;
            }
            if (p.tagCombo) {
              this.applyHit(e, p.hero.atk * p.mult, { hero: p.hero, cls: p.cls || 'tag', tagCombo: true, hitstop: 0.05, shake: 0.3 });
            } else {
              this.applyHit(e, p.hero.atk * p.mult, { hero: p.hero, cls: p.cls || 'dmg', hitstop: p.cls === 'skill' ? 0.04 : 0.025, shake: p.cls === 'skill' ? 0.22 : 0.1 });
              if (p.cls !== 'skill') this.hitstop = Math.max(this.hitstop, 0.028);
            }
            if (p.pierce > 0) { p.pierce--; }
            else { remove = true; break; }
          }
        } else {
          // enemy projectile vs active hero
          const h = this.activeHero;
          if (h && h.alive && dist2D(h.pos, p) <= p.radius + h.radius) {
            this.damageHero(h, p.mult, p.x, p.z);
            remove = true;
          }
        }
      }

      if (remove) {
        if (p.aoe > 0 && p.team === 'hero') {
          // exploded by timeout/wall: still explode
          if (p.life > 0 && Math.hypot(p.x, p.z) <= 17.2) this.projectileExplode(p, null);
        }
        this.scene.remove(p.mesh);
        p.mesh.material.dispose();
        this.projectiles.splice(i, 1);
      }
    }
  }

  projectileExplode(p, directHit) {
    const R = p.aoe;
    this.fx.groundFlash(p.x, p.z, p.color, R, 0.4);
    this.fx.ringPulse(p.x, p.z, p.color, R, 0.45, 0.1);
    this.fx.burst(p.x, 1.0, p.z, p.color, 30, { speed: 8, life: 0.65, size: 0.85, grav: -4 });
    this.shake = Math.max(this.shake, 0.5);
    this.sfx.play('fire');
    const m = p.mult * (p.tagCombo ? TAG_COMBO_MULT : 1);
    for (const e of this.enemies) {
      if (!e.alive) continue;
      if (dist2D(e.pos, p) > R + e.radius) continue;
      this.applyHit(e, p.hero.atk * m * (e === directHit ? 1 : 0.9), { hero: p.hero, cls: 'skill', tagCombo: p.tagCombo, hitstop: 0 });
    }
    this.hitstop = Math.max(this.hitstop, 0.06);
  }

  // ════════════════════════════════════════════════════════════════════
  //  ENEMY AI
  // ════════════════════════════════════════════════════════════════════
  updateEnemies(dt) {
    const hero = this.activeHero;
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];

      if (!e.alive) {
        e.dying -= dt;
        // knockback drift / settle
        e.rig.update(dt);
        if (e.dying <= 0) {
          this.scene.remove(e.rig.model);
          this.enemies.splice(i, 1);
        }
        continue;
      }

      // spawn scale-in
      if (e.spawnT > 0) {
        e.spawnT -= dt;
        const p = clamp(1 - e.spawnT / 0.45, 0, 1);
        e.rig.model.scale.setScalar((e.def.scale || 1) * (0.4 + 0.6 * p));
      }

      // statuses
      e.status.freeze = Math.max(0, e.status.freeze - dt);
      e.status.stun = Math.max(0, e.status.stun - dt);
      e.status.slow = Math.max(0, e.status.slow - dt);
      e.attackCd = Math.max(0, e.attackCd - dt);

      // knockback
      if (e.knockV.lengthSq() > 0.01) {
        e.pos.x += e.knockV.x * dt; e.pos.z += e.knockV.z * dt;
        e.knockV.multiplyScalar(Math.max(0, 1 - dt * 7));
        if (!e.isBoss) {
          const R = ARENA_RADIUS;
          const rr = Math.hypot(e.pos.x, e.pos.z);
          if (rr > R) { e.pos.x *= R / rr; e.pos.z *= R / rr; }
        }
      }

      // boss groggy
      if (e.isBoss && e.isGroggy) {
        e.groggyT -= dt;
        if (e.groggyT <= 0) {
          e.isGroggy = false;
          e.groggyGauge = 0;
          e.enraged = true;
          e.state = 'chase';
          e.stateT = 0;
          e.attackCd = 0.9;
          e.rig.playLoop(e.def.anim.idle, 0.25);
          this.fx.ringPulse(e.pos.x, e.pos.z, 0xff5a3a, 4, 0.5, 0.1);
        }
        e.model.position.set(e.pos.x, 0, e.pos.z);
        e.rig.update(dt);
        continue;
      }

      // frozen / stunned
      const disabled = e.status.freeze > 0 || e.status.stun > 0;
      if (disabled) {
        if (e.state !== 'stunned') {
          e.state = 'stunned';
          e.stateT = 0;
          e.curAtk = null;
          e.strikesLeft = 0;
          if (!e.isBoss) e.rig.playLoop(e.def.anim.idle, 0.12, 0.15);
          else e.rig.playLoop(e.def.anim.idle, 0.12, 0.2);
          if (e.status.freeze > 0) e.rig.hitFlash(0.8, 0.4, 0.8, 1.0);
        }
        e.model.position.set(e.pos.x, 0, e.pos.z);
        e.rig.update(dt);
        continue;
      } else if (e.state === 'stunned') {
        e.state = 'chase';
        e.stateT = 0;
        e.attackCd = Math.max(e.attackCd, 0.35);
        e.rig.playLoop(e.def.anim.idle, 0.2);
      }

      if (!hero || !hero.alive) {
        e.rig.playLoop(e.def.anim.idle, 0.2);
        e.model.position.set(e.pos.x, 0, e.pos.z);
        e.rig.update(dt);
        continue;
      }

      const dx = hero.pos.x - e.pos.x, dz = hero.pos.z - e.pos.z;
      const d = Math.hypot(dx, dz) || 0.001;
      const slowMul = e.status.slow > 0 ? e.status.slowFactor : 1;

      if (e.isBoss) this.updateBoss(e, dt, hero, dx, dz, d, slowMul);
      else this.updateMinion(e, dt, hero, dx, dz, d, slowMul);

      e.model.position.set(e.pos.x, 0, e.pos.z);
      e.rig.update(dt);
    }
  }

  updateMinion(e, dt, hero, dx, dz, d, slowMul) {
    const def = e.def;
    const atk = def.attack;
    e.stateT += dt;

    if (e.state === 'spawn') {
      e.facing = Math.atan2(dx, dz);
      if (e.stateT >= e.spawnT + 0.1) { e.state = 'chase'; e.stateT = 0; }
      return;
    }

    if (e.state === 'chase') {
      e.facing = Math.atan2(dx, dz);
      const isRanged = atk.kind !== 'melee';
      const stop = isRanged ? (def.keep || 7) : atk.range * 0.78;
      let move = 0;
      if (d > stop + 0.5) move = 1;
      else if (isRanged && d < stop - 2.0) move = -1;
      if (move !== 0) {
        const sp = e.speed * slowMul * (move < 0 ? 0.85 : 1);
        e.pos.x += (dx / d) * sp * move * dt;
        e.pos.z += (dz / d) * sp * move * dt;
        e.rig.playLoop(def.anim.run, 0.16, 1.0);
      } else {
        // slight strafe for ranged
        if (isRanged) {
          const side = (e.typeId === 'ranged' ? 1 : -1);
          e.pos.x += (-dz / d) * e.speed * 0.35 * slowMul * side * dt;
          e.pos.z += (dx / d) * e.speed * 0.35 * slowMul * side * dt;
        }
        e.rig.playLoop(def.anim.idle, 0.2, 1.0);
      }
      // clamp to arena
      const rr = Math.hypot(e.pos.x, e.pos.z);
      if (rr > ARENA_RADIUS - 0.5) { e.pos.x *= (ARENA_RADIUS - 0.5) / rr; e.pos.z *= (ARENA_RADIUS - 0.5) / rr; }

      const inRange = d <= (isRanged ? def.attackRange : atk.range) && (isRanged ? d >= 2.5 : true);
      if (e.attackCd <= 0 && inRange) {
        e.state = 'windup';
        e.stateT = 0;
        e.hitDone = false;
        e.curAtk = atk;
        e.attackCd = atk.cd;
        e.facing = Math.atan2(dx, dz);
        e.rig.playOnce(def.anim.attack, atk.dur, 0.08);
        if (atk.windup) {
          // small red warning glint under the enemy during windup
          this.fx.groundFlash(e.pos.x, e.pos.z, 0xff4a3a, 0.9, atk.hitAt, 0.06);
        }
        this.sfx.play(atk.kind === 'projectile' ? 'arrow' : (atk.kind === 'aoe' ? 'telegraph' : 'swing'), { vol: 0.35 });
      }
      return;
    }

    if (e.state === 'windup') {
      const prog = e.stateT;
      if (atk.kind === 'melee') {
        // stay facing hero during first half
        if (prog < atk.hitAt * 0.6) e.facing = Math.atan2(dx, dz);
        if (!e.hitDone && prog >= atk.hitAt) {
          e.hitDone = true;
          this.fx.slashArc(e.pos.x, e.pos.z, e.facing, atk.range, atk.arc, 0xff5a4a, 0.7, 0.2);
          // cone check vs hero
          const hx = hero.pos.x - e.pos.x, hz = hero.pos.z - e.pos.z;
          const hd = Math.hypot(hx, hz);
          if (hd <= atk.range + hero.radius) {
            const diff = Math.abs(angDiff(Math.atan2(hx, hz), e.facing));
            if (diff <= atk.arc / 2 || hd < hero.radius + 1.0) {
              this.damageHero(hero, e.atk * atk.mult, e.pos.x, e.pos.z);
            } else this.checkJustDodgeNearby(hero, e.pos, atk.range + 2.0);
          } else {
            this.checkJustDodgeNearby(hero, e.pos, atk.range + 1.6);
          }
          this.sfx.play('swing', { vol: 0.5 });
        }
      } else if (atk.kind === 'projectile') {
        if (prog < atk.hitAt * 0.7) e.facing = Math.atan2(dx, dz);
        if (!e.hitDone && prog >= atk.hitAt) {
          e.hitDone = true;
          const ang = Math.atan2(hero.pos.x - e.pos.x, hero.pos.z - e.pos.z);
          this.spawnProjectile({
            team: 'enemy', kind: 'arrow', x: e.pos.x + Math.sin(ang) * 0.9, z: e.pos.z + Math.cos(ang) * 0.9,
            dir: { x: Math.sin(ang), z: Math.cos(ang) }, speed: atk.proj.speed, radius: atk.proj.radius,
            mult: e.atk * atk.mult, color: atk.proj.color, pierce: 0, aoe: 0, cls: 'enemy',
          });
        }
      } else if (atk.kind === 'aoe') {
        if (!e.hitDone && prog >= atk.hitAt * 0.35) {
          e.hitDone = true;
          // telegraph at hero's current position, lands after aoeDelay
          const tx = hero.pos.x, tz = hero.pos.z;
          this.scheduleStrike({
            delay: atk.aoeDelay, x: tx, z: tz, radius: atk.aoeRadius, rawDmg: e.atk * atk.mult, fromBoss: false, color: 0xb07aff, warnDuration: atk.aoeDelay,
          });
          this.sfx.play('telegraph', { vol: 0.5 });
        }
      }
      if (prog >= atk.dur) {
        e.state = 'recover';
        e.stateT = 0;
        e.curAtk = null;
      }
      return;
    }

    if (e.state === 'recover') {
      if (e.stateT >= 0.25) { e.state = 'chase'; e.stateT = 0; }
    }
  }

  updateBoss(b, dt, hero, dx, dz, d, slowMul) {
    const def = b.def;
    b.stateT += dt;

    if (b.state === 'chase') {
      b.facing = Math.atan2(dx, dz);
      if (d > 3.4) {
        const sp = b.speed * slowMul * (b.enraged ? 1.25 : 1);
        b.pos.x += (dx / d) * sp * dt;
        b.pos.z += (dz / d) * sp * dt;
        b.rig.playLoop(def.anim.run, 0.18, 0.85);
      } else {
        b.rig.playLoop(def.anim.idle, 0.2);
      }
      const rr = Math.hypot(b.pos.x, b.pos.z);
      if (rr > 11) { b.pos.x *= 11 / rr; b.pos.z *= 11 / rr; }

      if (b.attackCd <= 0) {
        // choose next pattern (cycle)
        const pat = def.patterns[b.patternIdx % def.patterns.length];
        b.patternIdx++;
        b.state = 'windup';
        b.stateT = 0;
        b.hitDone = false;
        b.curPat = pat;
        b.facing = Math.atan2(dx, dz);
        const animName = pat.kind === 'slam' ? def.anim.slam : (pat.kind === 'shockwave' ? def.anim.cast : def.anim.attack);
        b.rig.playOnce(animName, pat.dur, 0.1);

        // telegraphs
        if (pat.kind === 'slam') {
          // follows the boss
          this.fx.spawnWarning({ x: b.pos.x, z: b.pos.z, radius: pat.radius, duration: pat.hitAt, color: 0xff3a2a, follow: b.pos });
          this.scheduleStrike({ delay: pat.hitAt, x: b.pos.x, z: b.pos.z, radius: pat.radius, rawDmg: b.atk * pat.mult, fromBoss: true, followBoss: true, color: 0xff3a2a, warnDuration: 0 });
          this.sfx.play('telegraph', { vol: 0.8 });
        } else if (pat.kind === 'shockwave') {
          for (let i = 0; i < pat.count; i++) {
            const lead = 0.75 + i * pat.gap;
            // predict hero position slightly ahead
            const tx = clamp(hero.pos.x + (i ? (Math.random() - 0.5) * 3 : 0), -ARENA_RADIUS + 1, ARENA_RADIUS - 1);
            const tz = clamp(hero.pos.z + (i ? (Math.random() - 0.5) * 3 : 0), -ARENA_RADIUS + 1, ARENA_RADIUS - 1);
            this.fx.spawnWarning({ x: tx, z: tz, radius: pat.radius, duration: lead, color: 0xff6a2a });
            this.scheduleStrike({ delay: lead, x: tx, z: tz, radius: pat.radius, rawDmg: b.atk * pat.mult, fromBoss: true, color: 0xff6a2a });
          }
          this.sfx.play('telegraph', { vol: 0.8 });
        } else if (pat.kind === 'cleave') {
          const cx = b.pos.x + (dx / d) * pat.offset;
          const cz = b.pos.z + (dz / d) * pat.offset;
          this.fx.spawnWarning({ x: cx, z: cz, radius: pat.radius, duration: pat.hitAt, color: 0xff3a2a });
          this.scheduleStrike({ delay: pat.hitAt, x: cx, z: cz, radius: pat.radius, rawDmg: b.atk * pat.mult, fromBoss: true, color: 0xff3a2a });
          this.sfx.play('telegraph', { vol: 0.8 });
        }
      }
      return;
    }

    if (b.state === 'windup') {
      const pat = b.curPat;
      // slight lunge for cleave
      if (pat.kind === 'cleave' && b.stateT < pat.hitAt) {
        const sp = b.speed * 1.4 * slowMul;
        b.pos.x += Math.sin(b.facing) * sp * 0.4 * dt;
        b.pos.z += Math.cos(b.facing) * sp * 0.4 * dt;
      }
      if (b.stateT >= pat.dur) {
        b.state = 'recover';
        b.stateT = 0;
        b.curPat = null;
        b.attackCd = pat.cd * (b.enraged ? 0.6 : 1);
        // finishing an attack leaves the boss briefly open: +groggy
        if (!b.isGroggy) this.addGroggy(b, 8);
      }
    } else if (b.state === 'recover') {
      if (b.stateT >= (b.enraged ? 0.35 : 0.55)) {
        b.state = 'chase';
        b.stateT = 0;
      }
    }
  }

  scheduleStrike(s) {
    this.strikes.push({ ...s, t: s.delay });
  }

  updateStrikes(dt) {
    for (let i = this.strikes.length - 1; i >= 0; i--) {
      const s = this.strikes[i];
      if (s.followBoss && this.boss && this.boss.alive) { s.x = this.boss.pos.x; s.z = this.boss.pos.z; }
      s.t -= dt;
      if (s.t <= 0) {
        this.resolveStrike(s);
        this.strikes.splice(i, 1);
      }
    }
  }

  resolveStrike(s) {
    const hero = this.activeHero;
    if (hero && hero.alive) {
      const d = dist2D(hero.pos, s);
      if (d <= s.radius + hero.radius * 0.6) {
        if (hero.invuln > 0) {
          if (hero.justDodgeT > 0) this.triggerJustDodge(hero);
        } else {
          this.damageHero(hero, s.rawDmg, s.x, s.z);
        }
      } else if (hero.invuln > 0 && hero.justDodgeT > 0 && d <= s.radius + 2.4) {
        this.triggerJustDodge(hero);
      }
    }
    // ground impact fx
    this.fx.ringPulse(s.x, s.z, s.color || 0xff4a3a, s.radius, 0.4, 0.1);
    this.fx.burst(s.x, 0.5, s.z, s.color || 0xff4a3a, 18, { speed: 6, life: 0.5, size: 0.7, up: 0.35 });
    this.shake = Math.max(this.shake, s.fromBoss ? 0.6 : 0.3);
    this.sfx.play(s.fromBoss ? 'slam' : 'hit', { vol: s.fromBoss ? 0.9 : 0.4 });
  }

  checkJustDodgeNearby(hero, pos, radius) {
    if (hero.invuln > 0 && hero.justDodgeT > 0 && dist2D(hero.pos, pos) <= radius) {
      this.triggerJustDodge(hero);
    }
  }

  damageHero(hero, rawDmg, srcX, srcZ) {
    if (!hero.alive) return;
    if (hero.invuln > 0) {
      if (hero.justDodgeT > 0) this.triggerJustDodge(hero);
      return;
    }
    let dmg = rawDmg * (1 - hero.defRate);
    dmg = Math.max(1, Math.round(dmg * (0.94 + Math.random() * 0.12)));
    hero.hp -= dmg;
    hero.rig.hitFlash(0.85, 1, 0.25, 0.2);
    this.fx.burst(hero.pos.x, 1.2, hero.pos.z, 0xff5a4a, 8, { speed: 4, life: 0.4, size: 0.5 });
    this.ui.floater(hero.pos.x, 2.6, hero.pos.z, '-' + dmg, 'player');
    this.sfx.play('hit', { vol: 0.8 });
    this.shake = Math.max(this.shake, 0.35);
    // hit animation when idle (hold Idle off briefly so the flinch actually reads)
    if (!hero.action) { hero.rig.playOnce(hero.def.anim.hit, 0.3, 0.05); hero.hitT = 0.26; }
    // reset combo briefly? keep combo (action game lenient)
    if (hero.hp <= 0) this.koHero(hero);
  }

  koHero(hero) {
    if (!hero.alive) return;
    hero.alive = false;
    hero.hp = 0;
    hero.action = null;
    hero.rig.playOnce(hero.def.anim.death, 0.8, 0.08);
    hero.deathT = 1.25;
    this.sfx.play('heroDown');
    this.ui.toast(this.i18n.t('hero.' + hero.heroId) + ' — ' + this.i18n.t('hud.ko'), 1400);
    // pick next alive hero
    let nextIdx = -1;
    for (let k = 1; k < 3; k++) {
      const idx = (this.activeIdx + k) % 3;
      if (this.party[idx].alive) { nextIdx = idx; break; }
    }
    if (nextIdx >= 0) {
      const pos = hero.pos.clone();
      this.activeIdx = nextIdx;
      const nxt = this.party[nextIdx];
      nxt.pos.copy(pos);
      nxt.facing = hero.facing;
      nxt.rig.model.visible = true;
      nxt.invuln = Math.max(nxt.invuln, 1.4);
      nxt.action = null;
      nxt.rig.playLoop(nxt.def.anim.idle, 0.15);
      this.tagCd = Math.max(this.tagCd, 1.5);
      this.ui.setSkillLabels(nxt.def);
      this.fx.ringPulse(pos.x, pos.z, 0xffd257, 3, 0.4, 0.1);
    } else {
      this.endDelay = 0.9;
      this.endResult = false;
    }
  }

  // ════════════════════════════════════════════════════════════════════
  //  AUTO MODE AI
  // ════════════════════════════════════════════════════════════════════
  computeAuto(dt) {
    this.autoMove = { x: 0, z: 0 };
    const hero = this.activeHero;
    if (!hero || !hero.alive) return;

    // ── dodge incoming boss / caster strikes before they land ──
    if (hero.cds.dodge <= 0 && !hero.action) {
      for (const s of this.strikes) {
        if (s.t > 0.26) continue;
        const d = dist2D(hero.pos, s);
        if (d <= s.radius + 0.9) {
          // dodge away from the strike centre (pick direction with most clearance)
          let ax = hero.pos.x - s.x, az = hero.pos.z - s.z;
          let al = Math.hypot(ax, az);
          if (al < 0.05) { ax = -Math.sin(hero.facing); az = -Math.cos(hero.facing); al = 1; }
          const dir = { x: ax / al, z: az / al };
          if (this.tryDodge(hero, dir)) return;
        }
      }
      // warnings from caster (telegraph circles we know about via strikes already)
    }

    // ── pick target ──
    const target = this.nearestEnemy(hero.pos, 40);
    if (!target) {
      // walk back toward the arena centre
      const d0 = Math.hypot(hero.pos.x, hero.pos.z);
      if (d0 > 2.5) this.autoMove = { x: -hero.pos.x / d0, z: -hero.pos.z / d0 };
      return;
    }
    const dx = target.pos.x - hero.pos.x, dz = target.pos.z - hero.pos.z;
    const d = Math.hypot(dx, dz) || 0.001;
    const ranged = hero.def.basic.type === 'projectile';
    const desired = ranged ? 7.2 : 2.35;

    if (d > desired + 0.7) this.autoMove = { x: dx / d, z: dz / d };
    else if (ranged && d < 4.2) this.autoMove = { x: -dx / d, z: -dz / d };
    else {
      // subtle strafe so ranged heroes are not static targets
      if (ranged) this.autoMove = { x: (-dz / d) * 0.5, z: (dx / d) * 0.5 };
      else this.autoMove = { x: 0, z: 0 };
    }
    // keep inside arena
    if (Math.hypot(hero.pos.x + this.autoMove.x * 2, hero.pos.z + this.autoMove.z * 2) > ARENA_RADIUS) {
      this.autoMove = { x: -hero.pos.x / (Math.hypot(hero.pos.x, hero.pos.z) || 1), z: -hero.pos.z / (Math.hypot(hero.pos.x, hero.pos.z) || 1) };
    }

    // ── AUTO tag logic ──
    this.autoTagT = Math.max(0, this.autoTagT - dt);
    if (this.tagCd <= 0 && this.autoTagT <= 0 && !hero.action) {
      const others = [0, 1, 2].filter(i => i !== this.activeIdx && this.party[i].alive);
      if (others.length) {
        // 1) tag combo: enemy disabled near → bring the strongest entrance
        const anyDisabled = this.enemies.some(e => e.alive && (e.status.freeze > 0 || e.status.stun > 0 || e.isGroggy) && dist2D(e.pos, hero.pos) <= 10.5);
        let want = -1;
        if (anyDisabled) want = (this.activeIdx + 1) % 3;
        // 2) low HP → swap to healthiest
        else if (hero.hp / hero.maxHp < 0.4) {
          let best = -1, bh = -1;
          for (const i of others) { if (this.party[i].hp > bh) { bh = this.party[i].hp; best = i; } }
          want = best;
        } else {
          want = (this.activeIdx + 1) % 3;
          if (!this.party[want].alive) want = others[0];
        }
        if (want >= 0 && want !== this.activeIdx && this.party[want].alive) {
          if (this.tryTag(want)) { this.autoTagT = 2.6; return; }
        }
      }
    }

    // ── face target ──
    if (!hero.action) {
      // handled inside tryBasic / startSkill facing
    }
  }

  autoActions(hero) {
    if (hero.action) return;
    const target = this.nearestEnemy(hero.pos, 40);
    if (!target) return;
    const dx = target.pos.x - hero.pos.x, dz = target.pos.z - hero.pos.z;
    const d = Math.hypot(dx, dz);

    // skills
    const s1 = SKILLS[hero.def.skills[0]];
    const s2 = SKILLS[hero.def.skills[1]];
    const s1Range = s1.kind === 'dash' ? 6.5 : (s1.kind === 'fireball' || s1.kind === 'volley' || s1.kind === 'barrage' ? 12.5 : 4.4);
    const s2Range = s2.kind === 'dash' ? 6.5 : (s2.kind === 'fireball' || s2.kind === 'volley' || s2.kind === 'barrage' ? 12.5 : 4.6);

    if (hero.cds.s1 <= 0 && d <= s1Range) {
      hero.facing = Math.atan2(dx, dz);
      if (this.trySkill(hero, 0)) return;
    }
    if (hero.cds.s2 <= 0 && d <= s2Range) {
      hero.facing = Math.atan2(dx, dz);
      if (this.trySkill(hero, 1)) return;
    }
    // basic attack when in range
    const basicRange = hero.def.basic.type === 'melee' ? hero.def.basic.range + target.radius : hero.def.basic.range;
    if (d <= basicRange) {
      hero.facing = Math.atan2(dx, dz);
      this.tryBasic(hero);
    }
  }

  // ════════════════════════════════════════════════════════════════════
  //  MAIN UPDATE
  // ════════════════════════════════════════════════════════════════════
  update(dtRaw) {
    dtRaw = Math.min(0.05, dtRaw);
    this.time += dtRaw;
    this.arena.update(dtRaw, this.time);

    if (this.state !== 'playing') {
      // still update visual fx slowly for paused/result screens
      if (this.state !== 'paused') this.fx.update(dtRaw);
      this.updateCamera(dtRaw);
      return;
    }

    // hitstop (real time)
    let hf = 1;
    if (this.hitstop > 0) {
      this.hitstop -= dtRaw;
      hf = 0.04;
    }
    const dt = dtRaw * this.speed * hf;

    this.stageTime += dt;

    // timers
    this.tagCd = Math.max(0, this.tagCd - dt);
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) { this.combo = 0; this.ui.combo(0); }
    }

    if (this.auto) this.computeAuto(dt);

    this.updateHeroes(dt, dtRaw);
    this.updateEnemies(dt);
    this.updateProjectiles(dt);
    this.updateStrikes(dt);
    this.fx.update(dt);

    // wave clear / boss end progression
    if (this.endDelay != null) {
      this.endDelay -= dtRaw;
      if (this.endDelay <= 0) { this.endDelay = null; this.endStage(this.endResult); }
    } else if (!this.bossSpawned) {
      const anyAlive = this.enemies.some(e => e.alive);
      if (!anyAlive) {
        if (this.waveClearDelay == null) this.waveClearDelay = 0.9;
        else {
          this.waveClearDelay -= dtRaw;
          if (this.waveClearDelay <= 0) this.nextWave();
        }
      }
    }

    // shake decay
    this.shake = Math.max(0, this.shake - dtRaw * 2.6);

    this.updateCamera(dtRaw);
    this.updateHUD();
  }

  endStage(clear) {
    if (this.state !== 'playing') return;
    this.state = clear ? 'clear' : 'gameover';
    this.fx.clearWarnings();
    this.sfx.play(clear ? 'victory' : 'defeat');
    if (clear) {
      this.ui.banner(this.i18n.t('msg.stageClear'), this.i18n.t('msg.stageClearSub'), 'gold', 1200);
      this.fx.burst(this.activeHero.pos.x, 1.5, this.activeHero.pos.z, 0xffe27a, 50, { speed: 9, life: 1.0, size: 0.8 });
    } else {
      this.ui.banner(this.i18n.t('msg.gameOver'), this.i18n.t('msg.gameOverSub'), 'red', 1200);
    }
    const stats = this.stageStats();
    setTimeout(() => {
      if (this.state === 'clear' || this.state === 'gameover') this.ui.showResult({ clear, stats });
    }, 900);
  }

  stageStats() {
    const t = Math.floor(this.stageTime);
    return { time: `${String(Math.floor(t / 60)).padStart(1, '0')}:${String(t % 60).padStart(2, '0')}`, combo: this.maxCombo, tags: this.stats.tags, groggy: this.stats.groggy };
  }

  togglePause(force) {
    if (this.state === 'playing') {
      this.prevState = 'playing';
      this.state = 'paused';
      this.ui.showPause(true);
      this.sfx.play('click');
    } else if (this.state === 'paused' && force !== true) {
      this.state = 'playing';
      this.ui.showPause(false);
      this.sfx.play('click');
    }
  }

  setAuto(v) {
    this.auto = !!v;
    this.autoTagT = 0.5;
    this.ui.setSys({ auto: this.auto });
    this.ui.toast(this.i18n.t(this.auto ? 'msg.autoOn' : 'msg.autoOff'), 900);
  }

  setSpeed(v) {
    this.speed = v ? 2 : 1;
    this.ui.setSys({ speed: this.speed > 1 });
  }

  // ════════════════════════════════════════════════════════════════════
  //  CAMERA & HUD
  // ════════════════════════════════════════════════════════════════════
  // Phase-1 camera: closer + lower pitch so the dungeon wall & torches stay in frame
  camOffset() {
    const aspect = this.camera.aspect || 16 / 9;
    if (aspect < 1.05) return new THREE.Vector3(0, 11.4, 15.0); // portrait phone
    if (aspect < 1.55) return new THREE.Vector3(0, 8.2, 12.2); // mobile landscape 844×390
    return new THREE.Vector3(0, 6.5, 10.9); // wide 16:9 → ~12.0 from look target, pitch ~25° so the dungeon wall stays in frame
  }

  // look focus: hero, pulled 32% toward the boss / nearest enemy so fights stay framed
  cameraFocus() {
    const hero = this.activeHero;
    if (!hero) return null;
    let fx = hero.pos.x, fz = hero.pos.z;
    let tgt = null;
    if (this.boss && this.boss.alive) tgt = this.boss;
    else {
      let bd = 12;
      for (const e of this.enemies) {
        if (!e.alive) continue;
        const d = dist2D(e.pos, hero.pos);
        if (d < bd) { bd = d; tgt = e; }
      }
    }
    if (tgt) {
      fx += (tgt.pos.x - fx) * 0.32;
      fz += (tgt.pos.z - fz) * 0.32;
    }
    const rr = Math.hypot(fx, fz);
    if (rr > 12.5) { fx *= 12.5 / rr; fz *= 12.5 / rr; }
    return { x: fx, z: fz };
  }

  camSnap() {
    const hero = this.activeHero;
    if (!hero) return;
    const off = this.camOffset();
    const f = this.cameraFocus() || hero.pos;
    this.camera.position.set(f.x + off.x, off.y, f.z + off.z);
    this._camTarget.set(f.x, 1.45, f.z);
    this.camera.lookAt(this._camTarget);
  }

  updateCamera(dtRaw) {
    const hero = this.activeHero;
    if (!hero) return;
    const off = this.camOffset();
    const f = this.cameraFocus() || hero.pos;
    const tx = f.x * 0.95, tz = f.z * 0.95;
    const k = 1 - Math.exp(-6.5 * dtRaw);
    this.camera.position.x += (tx + off.x - this.camera.position.x) * k;
    this.camera.position.y += (off.y - this.camera.position.y) * k;
    this.camera.position.z += (tz + off.z - this.camera.position.z) * k;
    this._camTarget.x += (f.x - this._camTarget.x) * Math.min(1, k * 1.5);
    this._camTarget.z += (f.z - this._camTarget.z) * Math.min(1, k * 1.5);
    this._camTarget.y += (1.45 - this._camTarget.y) * k;
    const sx = this.shake > 0 ? (Math.random() - 0.5) * this.shake * 0.9 : 0;
    const sy = this.shake > 0 ? (Math.random() - 0.5) * this.shake * 0.6 : 0;
    this.camera.position.x += sx;
    this.camera.position.y += sy;
    this.camera.lookAt(this._camTarget);
    if (this.shake > 0) { this.camera.position.x -= sx; this.camera.position.y -= sy; }
  }

  updateHUD() {
    const hero = this.activeHero;
    if (!hero) return;
    // party
    const st = this.party.map(h => ({
      hpPct: h.maxHp ? clamp(h.hp / h.maxHp, 0, 1) : 0,
      ko: !h.alive,
    }));
    this.ui.updateParty(st, this.activeIdx, this.tagCd);

    // skills cooldowns
    const s1 = SKILLS[hero.def.skills[0]], s2 = SKILLS[hero.def.skills[1]];
    this.ui.setCooldown(this.ui.el.btnSkill1, hero.cds.s1 / s1.cd, hero.cds.s1 > 0.05 ? hero.cds.s1.toFixed(1) : '');
    this.ui.setCooldown(this.ui.el.btnSkill2, hero.cds.s2 / s2.cd, hero.cds.s2 > 0.05 ? hero.cds.s2.toFixed(1) : '');
    this.ui.setCooldown(this.ui.el.btnDodge, hero.cds.dodge / DODGE_CD, hero.cds.dodge > 0.05 ? hero.cds.dodge.toFixed(1) : '');
    this.ui.setCooldown(this.ui.el.btnTag, this.tagCd / TAG_CD, this.tagCd > 0.05 ? Math.ceil(this.tagCd).toString() : '');
    this.ui.el.btnTag.classList.toggle('ready', this.tagCd <= 0);

    // buffs
    const buffs = [];
    if (hero.invuln > 0) buffs.push({ key: 'inv', icon: '✦', label: this.i18n.t('buff.invuln'), t: hero.invuln, cls: 'timer' });
    if (hero.buffs.justDodge > 0) buffs.push({ key: 'jd', icon: '⚡', label: this.i18n.t('buff.justDodge'), t: hero.buffs.justDodge, cls: 'timer' });
    if (hero.buffs.speed > 0) buffs.push({ key: 'sp', icon: '»', label: this.i18n.t('buff.speed'), t: hero.buffs.speed, cls: 'timer' });
    this.ui.buffs(buffs);

    // boss bar
    const b = this.boss;
    if (b && b.alive) {
      let state = '';
      if (b.isGroggy) state = this.i18n.t('boss.state.groggy');
      else if (b.enraged) state = this.i18n.t('boss.state.enraged');
      this.ui.setBoss(true, {
        name: this.i18n.t('boss.name'), hpPct: b.hp / b.maxHp, groggyPct: b.groggyGauge / 100,
        state, groggy: b.isGroggy,
      });
    } else if (!this.bossSpawned) {
      this.ui.setBoss(false);
    }
  }

  // ── debug / QA state ────────────────────────────────────────────────
  debugState() {
    const h = this.activeHero;
    return {
      state: this.state, stage: this.stageNum, wave: this.waveIndex, bossSpawned: this.bossSpawned,
      activeIdx: this.activeIdx, activeHero: h ? h.heroId : null,
      tagCd: +this.tagCd.toFixed(2), speed: this.speed, auto: this.auto, combo: this.combo, maxCombo: this.maxCombo,
      stats: { ...this.stats }, stageTime: +this.stageTime.toFixed(2),
      party: this.party.map(p => ({
        id: p.heroId, hp: Math.round(p.hp), maxHp: p.maxHp, alive: p.alive, visible: p.rig.model.visible,
        x: +p.pos.x.toFixed(2), y: +p.model.position.y.toFixed(3), z: +p.pos.z.toFixed(2),
        action: p.action ? p.action.kind : null, cds: { ...p.cds },
        buffs: { justDodge: +p.buffs.justDodge.toFixed(2), speed: +p.buffs.speed.toFixed(2) },
        invuln: +p.invuln.toFixed(2), anim: p.rig.oneShotName || p.rig.loopName,
        clip: p.rig.current ? p.rig.current.getClip().name : null,
        clipTime: p.rig.current ? +p.rig.current.time.toFixed(2) : 0,
      })),
      enemies: this.enemies.map(e => ({
        type: e.typeId, hp: Math.round(e.hp), maxHp: e.maxHp, alive: e.alive, state: e.state,
        x: +e.pos.x.toFixed(2), y: +e.model.position.y.toFixed(3), z: +e.pos.z.toFixed(2),
        freeze: +e.status.freeze.toFixed(2), isBoss: !!e.isBoss, isGroggy: !!e.isGroggy,
        groggyGauge: e.groggyGauge != null ? +e.groggyGauge.toFixed(1) : undefined,
        groggyT: e.groggyT != null ? +e.groggyT.toFixed(2) : undefined,
        anim: e.rig.oneShotName || e.rig.loopName,
      })),
      boss: this.boss ? { hp: Math.round(this.boss.hp), maxHp: this.boss.maxHp, groggyGauge: +this.boss.groggyGauge.toFixed(1), isGroggy: this.boss.isGroggy, groggyT: +this.boss.groggyT.toFixed(2), enraged: this.boss.enraged, state: this.boss.state } : null,
      projectiles: this.projectiles.length,
      warnings: this.fx.warnings.length,
      strikes: this.strikes.length,
      counters: { ...this.counters },
      floaters: document.querySelectorAll('#floaters .floater').length,
    };
  }
}
