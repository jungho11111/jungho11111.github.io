// PROJECT MONTAG — bootstrap, title 3D showcase, input handling, QA hooks
import * as THREE from 'three';
import { I18n, detectLang, LANG_LIST } from './i18n.js';
import { HEROES } from './data/heroes.js';
import { SKILLS } from './data/skills.js';
import { loadAssets } from './core/assets.js';
import { CharacterRig } from './core/character.js';
import { createArena, createLights as createSceneLights } from './core/arena.js';
import { SFX } from './core/audio.js';
import { UI } from './core/ui.js';
import { MontagGame } from './core/game.js';

const canvas = document.getElementById('gl');
const i18n = new I18n(detectLang());
const ui = new UI(i18n);
const sfx = new SFX();

let renderer, titleScene, titleCamera, titleArena, titleRigs = [], titleTime = 0;
let game = null;
let state = 'loading';
let qaFrozen = false;
let lastFrame = performance.now();

function setLang(lang) {
  if (!LANG_LIST.includes(lang)) return;
  i18n.set(lang);
  document.querySelectorAll('.lang-btn').forEach(b => b.classList.toggle('active', b.dataset.lang === lang));
  ui.refreshPartyLabels();
  if (game && game.party.length) {
    const h = game.activeHero;
    if (h) ui.setSkillLabels(h.def);
    game.updateHUD();
  }
  try { localStorage.setItem('montag_lang', lang); } catch (e) { /* ignore */ }
}

function renderNow() {
  if (state === 'title') renderer.render(titleScene, titleCamera);
  else if (game) renderer.render(game.scene, game.camera);
}

// ── Title 3D showcase ───────────────────────────────────────────────
function buildTitle() {
  titleScene = new THREE.Scene();
  titleScene.background = new THREE.Color(0x120a17);
  titleScene.fog = new THREE.FogExp2(0x1a0f1c, 0.012);
  createSceneLights(titleScene);

  titleArena = createArena(assets);
  titleArena.group.position.set(0, 0, 0);
  titleScene.add(titleArena.group);

  titleCamera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.1, 200);
  titleCamera.position.set(0, 3.25, 11.4);
  titleCamera.lookAt(0, 1.85, 0);

  // 3-hero party standing in a relaxed arc, facing the camera
  const spots = [
    { x: -2.75, z: 0.6, ry: 0.3 },
    { x: 0.0, z: 1.7, ry: 0.0 },
    { x: 2.75, z: 0.6, ry: -0.3 },
  ];
  titleRigs = HEROES.map((def, i) => {
    const rig = new CharacterRig(assets.chars[def.model], { show: def.show, hide: def.hide });
    rig.model.position.set(spots[i].x, 0, spots[i].z);
    rig.model.rotation.y = spots[i].ry;
    rig.playLoop(def.anim.idle, 0, 1);
    // desync idle phases a bit
    rig.mixer.update(i * 0.35);
    titleScene.add(rig.model);
    return rig;
  });

  // soft gold key light pool on the heroes (toned down for the new exposure)
  const spot = new THREE.PointLight(0xffc27a, 18, 16, 2);
  spot.position.set(0, 5.2, 4.5);
  titleScene.add(spot);
}

function makePortraits(assetBundle, defs) {
  const size = 160;
  let pr;
  try { pr = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); }
  catch (e) { return defs.map(() => ''); }
  pr.setPixelRatio(1);
  pr.setSize(size, size, false);
  pr.outputColorSpace = THREE.SRGBColorSpace;
  pr.toneMapping = THREE.ACESFilmicToneMapping;
  pr.toneMappingExposure = 1.0;
  const scene = new THREE.Scene();
  scene.add(new THREE.AmbientLight(0xffffff, 1.05));
  const dl = new THREE.DirectionalLight(0xfff0d8, 2.0); dl.position.set(1.5, 3.2, 2.5); scene.add(dl);
  const rim = new THREE.DirectionalLight(0x8aa4ff, 1.0); rim.position.set(-1.8, 2.2, -1.5); scene.add(rim);
  const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 20);
  const out = [];
  for (const def of defs) {
    const rig = new CharacterRig(assetBundle.chars[def.model], { show: def.show, hide: def.hide });
    rig.playLoop(def.anim ? def.anim.idle : 'Idle', 0, 1);
    rig.mixer.update(0.22);
    rig.model.rotation.y = 0.32;
    scene.add(rig.model);
    rig.model.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(rig.model);
    const top = isFinite(box.max.y) && box.max.y > 0.5 ? box.max.y : 2.25;
    // Phase-1 framing fix: pull the camera back and centre lower on the head/shoulders (no more clipped hat/helmet).
    // cyFrac = look-target height as a fraction of the model's full standing height (per-hero override in heroes.js).
    const pf = def.portrait || {};
    const cy = top * (pf.cyFrac != null ? pf.cyFrac : 0.80);
    const dist = top * (pf.distF != null ? pf.distF : 1.42) + 0.12;
    cam.position.set(dist * 0.24, cy + 0.06, dist);
    cam.lookAt(0, cy, 0);
    pr.render(scene, cam);
    out.push(pr.domElement.toDataURL('image/png'));
    scene.remove(rig.model);
  }
  pr.dispose();
  if (pr.forceContextLoss) pr.forceContextLoss();
  return out;
}

// ── Game state transitions ──────────────────────────────────────────
let assets = null;
function startGame() {
  sfx.unlock();
  sfx.play('click');
  ui.showTitle(false);
  ui.showHud(true);
  ui.hideResult();
  ui.showPause(false);
  // reparent arena to the game scene
  titleScene.remove(titleArena.group);
  game.scene.add(game.arena.group);
  if (!ui.cards.length) ui.buildParty(HEROES, makePortraits(assets, HEROES));
  state = 'playing';
  game.startRun();
  renderNow();
}

function goTitle() {
  if (game) {
    game.state = 'idle';
    game.fx.clearAll();
    game.clearProjectiles();
    for (const e of game.enemies) game.scene.remove(e.rig.model);
    game.enemies.length = 0;
    for (const h of game.party) h.rig.model.visible = false;
    game.scene.remove(game.arena.group);
    titleScene.add(game.arena.group);
  }
  ui.showHud(false);
  ui.showPause(false);
  ui.hideResult();
  ui.hideBanner();
  ui.showTitle(true);
  state = 'title';
  sfx.play('uiBack');
}

function nextStage() {
  ui.hideResult();
  sfx.unlock();
  sfx.play('click');
  state = 'playing';
  game.startStage(game.stageNum + 1);
}

function retryStage() {
  ui.hideResult();
  sfx.unlock();
  sfx.play('click');
  state = 'playing';
  game.startStage(game.stageNum);
}

function syncStateFromGame() {
  // called each frame: game.state may be paused / clear / gameover
  if (!game) return;
  if (game.state === 'paused') state = 'paused';
  else if (game.state === 'clear') state = 'clear';
  else if (game.state === 'gameover') state = 'gameover';
  else if (game.state === 'playing') state = 'playing';
}

// ── Input binding ───────────────────────────────────────────────────
function bindHold(el, onDown, onUp) {
  if (!el) return;
  el.addEventListener('pointerdown', ev => {
    ev.preventDefault();
    el.classList.add('pressed');
    try { el.setPointerCapture(ev.pointerId); } catch (e) { /* ignore */ }
    sfx.unlock();
    onDown(ev);
  });
  const up = ev => { el.classList.remove('pressed'); if (onUp) onUp(ev); };
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
  el.addEventListener('lostpointercapture', up);
}

function bindInputs() {
  // keyboard
  window.addEventListener('keydown', ev => {
    if (ev.repeat) return;
    const code = ev.code;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) ev.preventDefault();
    if (state === 'title') {
      if (code === 'Enter' || code === 'Space') { startGame(); return; }
      return;
    }
    if (!game) return;
    sfx.unlock();
    game.input.keys.add(code);
    switch (code) {
      case 'KeyJ': game.input.attackHeld = true; game.input.attackPressed = true; break;
      case 'KeyK': game.input.skill1Pressed = true; break;
      case 'KeyL': game.input.skill2Pressed = true; break;
      case 'Space': game.input.dodgePressed = true; break;
      case 'Digit1': game.tryTag(0); break;
      case 'Digit2': game.tryTag(1); break;
      case 'Digit3': game.tryTag(2); break;
      case 'KeyP': case 'Escape': game.togglePause(); break;
      case 'KeyR': if (state === 'gameover' || state === 'clear') retryStage(); break;
      default: break;
    }
  });
  window.addEventListener('keyup', ev => {
    const code = ev.code;
    if (game) {
      game.input.keys.delete(code);
      if (code === 'KeyJ') game.input.attackHeld = false;
    }
  });
  window.addEventListener('blur', () => {
    if (game) { game.input.keys.clear(); game.input.attackHeld = false; game.input.joy.x = 0; game.input.joy.z = 0; }
  });

  // action buttons
  bindHold(ui.el.btnAttack, () => { if (game) { game.input.attackHeld = true; game.input.attackPressed = true; } }, () => { if (game) game.input.attackHeld = false; });
  bindHold(ui.el.btnSkill1, () => { if (game) game.input.skill1Pressed = true; });
  bindHold(ui.el.btnSkill2, () => { if (game) game.input.skill2Pressed = true; });
  bindHold(ui.el.btnDodge, () => { if (game) game.input.dodgePressed = true; });
  bindHold(ui.el.btnTag, () => { if (game) game.tagNext(); });

  // party cards (tap to tag)
  ui.el.party.addEventListener('pointerdown', ev => {
    const card = ev.target.closest('.hero-card');
    if (card && game) { sfx.unlock(); game.tryTag(parseInt(card.dataset.idx, 10)); }
  });

  // virtual joystick
  const joyEl = ui.el.joystick;
  const knob = ui.el.joyKnob;
  let joyId = null, cx = 0, cy = 0, maxR = 46;
  const setJoy = (dx, dy) => {
    const len = Math.hypot(dx, dy);
    if (len > maxR) { dx = dx / len * maxR; dy = dy / len * maxR; }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    if (game) { game.input.joy.x = dx / maxR; game.input.joy.z = dy / maxR; }
  };
  joyEl.addEventListener('pointerdown', ev => {
    ev.preventDefault();
    sfx.unlock();
    joyId = ev.pointerId;
    try { joyEl.setPointerCapture(joyId); } catch (e) { /* ignore */ }
    const rect = ui.el.joyBase.getBoundingClientRect();
    cx = rect.left + rect.width / 2; cy = rect.top + rect.height / 2;
    maxR = rect.width * 0.32;
    setJoy(ev.clientX - cx, ev.clientY - cy);
  });
  joyEl.addEventListener('pointermove', ev => {
    if (joyId !== ev.pointerId) return;
    setJoy(ev.clientX - cx, ev.clientY - cy);
  });
  const endJoy = ev => {
    if (joyId !== ev.pointerId) return;
    joyId = null;
    knob.style.transform = 'translate(0px, 0px)';
    if (game) { game.input.joy.x = 0; game.input.joy.z = 0; }
  };
  joyEl.addEventListener('pointerup', endJoy);
  joyEl.addEventListener('pointercancel', endJoy);
  joyEl.addEventListener('lostpointercapture', endJoy);

  // system buttons
  ui.el.btnAuto.addEventListener('click', () => { sfx.unlock(); sfx.play('click'); if (game) game.setAuto(!game.auto); });
  ui.el.btnSpeed.addEventListener('click', () => { sfx.unlock(); sfx.play('click'); if (game) game.setSpeed(game.speed < 2); });
  ui.el.btnSound.addEventListener('click', () => {
    sfx.unlock();
    sfx.setEnabled(!sfx.enabled);
    ui.setSys({ sound: sfx.enabled });
    sfx.play('click');
  });
  ui.el.btnPause.addEventListener('click', () => { if (game) game.togglePause(); });

  // modal buttons
  document.getElementById('btnResume').addEventListener('click', () => { if (game) game.togglePause(false); });
  document.getElementById('btnRestart').addEventListener('click', () => { ui.showPause(false); retryStage(); });
  document.getElementById('btnToTitle').addEventListener('click', goTitle);
  document.getElementById('btnResultTitle').addEventListener('click', goTitle);
  document.getElementById('btnNext').addEventListener('click', nextStage);
  document.getElementById('btnRetry').addEventListener('click', retryStage);

  // title
  document.getElementById('startBtn').addEventListener('click', startGame);
  document.querySelectorAll('.lang-btn').forEach(b => {
    b.addEventListener('click', () => { sfx.unlock(); sfx.play('click'); setLang(b.dataset.lang); });
  });

  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', () => setTimeout(onResize, 250));
}

function onResize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  if (titleCamera) { titleCamera.aspect = w / h; titleCamera.updateProjectionMatrix(); }
  if (game) { game.camera.aspect = w / h; game.camera.updateProjectionMatrix(); }
  if (state === 'title') renderNow();
}

// ── Boot ────────────────────────────────────────────────────────────
async function boot() {
  // saved language or navigator
  try {
    const saved = localStorage.getItem('montag_lang');
    if (saved && LANG_LIST.includes(saved)) i18n.set(saved);
  } catch (e) { /* ignore */ }
  setLang(i18n.lang);
  ui.setLoading(0, i18n.t('title.loading'));

  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  assets = await loadAssets((p, url, err) => {
    ui.setLoading(p, `${i18n.t('title.loading')} ${Math.round(p * 100)}%`);
  });
  window.__montagAssets = assets;

  // build game scene
  const gameScene = new THREE.Scene();
  gameScene.background = new THREE.Color(0x140c18);
  gameScene.fog = new THREE.FogExp2(0x1d1220, 0.013);
  const gameCamera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 200);
  gameCamera.position.set(0, 13, 12);

  game = new MontagGame({ scene: gameScene, camera: gameCamera, renderer, assets, sfx, ui, i18n });
  ui.setCamera(gameCamera);
  ui.el.btnSound.classList.add('on');

  buildTitle();
  sfx.setEnabled(true);
  ui.setSys({ auto: false, speed: false, sound: true });

  ui.setLoading(1, i18n.t('title.loading'));
  setTimeout(() => {
    ui.hideLoading();
    ui.showTitle(true);
    state = 'title';
  }, 220);

  bindInputs();

  // QA hooks (used by automated verification)
  window.__montag = {
    version: 'M1',
    get ready() { return state !== 'loading'; },
    get state() { return state; },
    get game() { return game; },
    ui, i18n, sfx, assets,
    startGame, goTitle, nextStage, retryStage, setLang,
    freeze(v) { qaFrozen = !!v; },
    step(dt = 1 / 60, n = 1) {
      for (let i = 0; i < n; i++) {
        if (game.state === 'playing' || game.state === 'paused' || game.state === 'clear' || game.state === 'gameover') game.update(dt);
        else if (state === 'title') {
          titleTime += dt;
          titleArena.update(dt, titleTime);
          for (const r of titleRigs) r.update(dt);
          titleCamera.position.x = Math.sin(titleTime * 0.2) * 0.9;
          titleCamera.position.y = 3.25 + Math.sin(titleTime * 0.5) * 0.08;
          titleCamera.lookAt(0, 1.85, 0);
        }
        syncStateFromGame();
      }
      renderNow();
      return game.debugState();
    },
    render() { renderNow(); },
    advance(dt = 1 / 60, n = 1) {
      for (let i = 0; i < n; i++) {
        if (game.state === 'playing' || game.state === 'paused' || game.state === 'clear' || game.state === 'gameover') game.update(dt);
        syncStateFromGame();
      }
      return game.debugState();
    },
    sync() { syncStateFromGame(); return state; },
    state_() { return game.debugState(); },
    killAllEnemies() { for (const e of game.enemies) if (e.alive) game.applyHit(e, 999999, { hero: game.activeHero, cls: 'skill' }); },
    spawnBossNow() { for (const e of game.enemies) if (e.alive) game.killEnemy(e); game.waveIndex = game.stage.waves.length - 1; game.nextWave(); },
    setBossGroggy() { if (game.boss) game.triggerGroggy(game.boss); },
    freezeEnemies(sec) { for (const e of game.enemies) if (e.alive && !e.isBoss) e.status.freeze = sec; },
    testStrikeAtHero(delay = 0.2, radius = 3) {
      const h = game.activeHero;
      game.fx.spawnWarning({ x: h.pos.x, z: h.pos.z, radius, duration: delay, color: 0xff3a2a });
      game.scheduleStrike({ delay, x: h.pos.x, z: h.pos.z, radius, rawDmg: 50, fromBoss: true, color: 0xff3a2a });
    },
    feetCheck() {
      const out = {};
      const findBone = (root, name) => root.getObjectByName(name) || root.getObjectByName(name.replace(/\./g, ''));
      for (const p of game.party) {
        if (!p.rig.model.visible) continue;
        const bone = findBone(p.rig.model, 'toes.l') || findBone(p.rig.model, 'foot.l');
        if (bone) { const v = bone.position.clone(); bone.getWorldPosition(v); out[p.heroId] = { rootY: p.model.position.y, toeY: +v.y.toFixed(3) }; }
      }
      for (const e of game.enemies) {
        if (!e.alive) continue;
        const bone = findBone(e.rig.model, 'toes.l') || findBone(e.rig.model, 'foot.l');
        if (bone) { const v = bone.position.clone(); bone.getWorldPosition(v); out['enemy_' + e.typeId] = { rootY: e.model.position.y, toeY: +v.y.toFixed(3) }; }
      }
      return out;
    },
    makeEnemiesTough(hp = 50000) { for (const e of game.enemies) if (e.alive && !e.isBoss) { e.hp = e.maxHp = hp; } },
    setTagCd(v) { game.tagCd = v; },
    press(key) {
      game.input.keys.add(key);
    },
    release(key) { game.input.keys.delete(key); },
    tapAttack() { game.input.attackPressed = true; game.input.attackHeld = true; },
    tapSkill(i) { if (i === 0) game.input.skill1Pressed = true; else game.input.skill2Pressed = true; },
    tapDodge() { game.input.dodgePressed = true; },
    tag(i) { return game.tryTag(i); },
    setAuto(v) { game.setAuto(v); },
    setSpeed(v) { game.setSpeed(v); },
    move(x, z) { game.input.joy.x = x; game.input.joy.z = z; },
  };

  lastFrame = performance.now();
  requestAnimationFrame(frame);
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000));
  lastFrame = now;
  if (qaFrozen) return;

  if (state === 'title') {
    titleTime += dt;
    titleArena.update(dt, titleTime);
    for (const r of titleRigs) r.update(dt);
    titleCamera.position.x = Math.sin(titleTime * 0.2) * 0.9;
    titleCamera.position.y = 3.25 + Math.sin(titleTime * 0.5) * 0.08;
    titleCamera.lookAt(0, 1.85, 0);
    renderer.render(titleScene, titleCamera);
  } else if (game) {
    game.update(dt);
    syncStateFromGame();
    renderer.render(game.scene, game.camera);
  }
}

boot().catch(err => {
  console.error('[montag] boot failed', err);
  const t = document.getElementById('loadText');
  if (t) t.textContent = 'Error: ' + (err && err.message ? err.message : err);
});
