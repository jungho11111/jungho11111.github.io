/* ═══════════════════════════════════════════════════════════════
   VELDRIN KNIGHTS — Step 0.25 Adventure Stage 1-1 (모험 시작)
   5-hero real-time combat · 3-wave stage (Boss 모르트)
   • Actual team (veldrin.formation.v1 3×3 grid) on the left, enemies
     mirrored on the right in staggered slots (Front-Mid / Back-Top /
     Back-Bottom → 0px HP-bar / name overlap).
   • Live stats from VeldrinHeroes.getHeroStats() + 9-slot Equip
     bonuses + Formation 공/방/체 upgrades (+3% / Lv).
   • 16-cut 4×4 WebP sprite strips (assets/battle/sheet_{id}.webp) with
     a graceful standing-cutout procedural fallback for any hero.
   • Melee roles (attacker / assassin / tank): real dash-to-target →
     impact slash + hitstop (0.045–0.065s) + micro-shake + target recoil
     + damage popup → dash back home · afterimage ghosts · live Y z-order.
   • Ranged roles (archer / mage / healer / support): cast hop + aura ring
     → glowing canvas projectile (fox-orb / emerald arrow / sakura petal
     bolt / element orb · violet orb for enemies) whose damage, hitstop,
     recoil, burst and popup fire EXACTLY on arrival.
   • AoE Skill 2: melee sweeping multi-hit dash · ranged staggered
     multi-projectiles. Healer/support single & party heals.
   • Top HUD (pack544): ui_184 back medal · ui_151 stage plaque ·
     ui_160 boss bar frame · ui_152 1×/2× · AUTO pills.
   • Wave / Skill ribbon banners ui_156 · bottom hero frames ui_150 ·
     skill buttons ui_152 + ui_164 cooldown ring + real ui_508–543 icons.
   • Victory / Defeat modal (ui_154 frame + ui_152 buttons · ZERO
     backdrop-filter) → +800 Gold · +50 Gems persisted to the Lobby.
   • ko / en / ja / tw · zero Korean in EN/JA/TW.
   ═══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const H = global.VeldrinHeroes;
  const F = global.VeldrinFormation;
  const I18n = global.VeldrinI18n;
  const Audio = global.VeldrinAudio;
  const Showcase = global.VeldrinShowcase;
  const SD = global.VELDRIN_SKILL_DATA;
  const SE = global.VeldrinSkillEnhance || null;   // 스킬 강화석 · +1~+5 스킬 강화
  function shop() { return global.VeldrinShop || null; }   // 상점 버프(골드 2배 · 드랍률 UP) — STEP 0.37
  function shopBuffs() {
    const S = shop();
    if (S && typeof S.getBuffs === 'function') { try { return S.getBuffs() || {}; } catch (e) { /* ignore */ } }
    return {};
  }

  const STAGE_NO = '1-1';
  const REWARD = { gold: 800, gems: 50 };
  const MAX_WAVES = 3;

  /* ── Stage backdrop map ────────────────────────────────────────
     Chapter 1 (1-1 ~ 1-12) → wide snowy shrine plaza
     (assets/bg/battle_ch1_snow.webp, composed for the 915×412 arena:
      plaza floor spans the whole 3-row feet band, zero floating).
     Any other stage falls back to the CSS default lobby_winter. */
  const CHAPTER_BACKDROPS = [
    { chapter: 1, from: 1, to: 12, cls: 'is-ch1-snow', key: 'ch1-snow' }
  ];
  function backdropFor(stage) {
    const m = /^(\d+)-(\d+)$/.exec(String(stage || ''));
    if (!m) return null;
    const ch = parseInt(m[1], 10), no = parseInt(m[2], 10);
    for (let i = 0; i < CHAPTER_BACKDROPS.length; i++) {
      const b = CHAPTER_BACKDROPS[i];
      if (b.chapter === ch && no >= b.from && no <= b.to) return b;
    }
    return null;
  }
  function applyBackdrop(stage) {
    if (!els.bgPan) return;
    const b = backdropFor(stage);
    els.bgPan.classList.toggle('is-ch1-snow', !!b);
    els.bgPan.setAttribute('data-backdrop', b ? b.key : 'default');
    if (els.view) els.view.classList.toggle('is-ch1', !!b);
  }
  function normalizeStage(stage) {
    const s = String(stage || '');
    return /^\d+-\d+$/.test(s) ? s : STAGE_NO;
  }

  /* 4×4 16-cut WebP sprite strips (1024×1024 · 256px cells · y=496 baseline) */
  const SHEET_IDS = { yukihime: 1, char_01: 1, char_03: 1, char_27: 1, char_09: 1 };
  function sheetUrl(id) { return 'assets/battle/sheet_' + id + '.webp'; }
  const sheetCache = {}; // id -> 'ok' | 'fail'

  /* Element colour VFX palettes (hex) */
  const ELEMENT_COL = {
    fire:  { a: '#ffe0a8', b: '#ff7a45', c: '#ff3b2f' },
    water: { a: '#d2f2ff', b: '#4aa0ff', c: '#2f6fff' },
    wind:  { a: '#d2fbe0', b: '#34c79a', c: '#1fbf7a' },
    light: { a: '#fff5cf', b: '#ffc94f', c: '#ff9fc4' },
    dark:  { a: '#e6d8ff', b: '#8a58ff', c: '#5a2bd0' }
  };
  const ENEMY_COL = { a: '#ffd0d3', b: '#ff4d5a', c: '#c21f3a' };
  const BOSS_COL  = { a: '#f0dcff', b: '#a35cff', c: '#5e1fb8' };

  /* Stage 1-1 · 3 waves · ZERO new AI art — existing standing cutouts.
     Staggered (row, col) slots: Front-Mid (r1,c2) · Back-Top (r0,c1) · Back-Bottom (r2,c0)
     → every enemy HP bar + name has 0px overlap (verified by QA). */
  const WAVES = [
    { id: 1, enemies: [
      { heroId: 'char_38', slot: 5, hp: 15000, atk: 250, def: 80,  interval: 2.0 },
      { heroId: 'char_37', slot: 1, hp: 16000, atk: 230, def: 70,  interval: 2.2 },
      { heroId: 'char_41', slot: 6, hp: 14500, atk: 270, def: 85,  interval: 1.9 }
    ] },
    { id: 2, enemies: [
      { heroId: 'char_17', slot: 5, hp: 22000, atk: 360, def: 120, interval: 1.9 },
      { heroId: 'char_47', slot: 1, hp: 25000, atk: 330, def: 150, interval: 2.1 },
      { heroId: 'char_42', slot: 6, hp: 20000, atk: 390, def: 110, interval: 1.8 }
    ] },
    { id: 3, enemies: [
      { heroId: 'char_41', slot: 5, hp: 18000, atk: 330, def: 110, interval: 1.8 },
      { heroId: 'char_39', slot: 1, hp: 90000, atk: 520, def: 190, interval: 1.9, boss: true, scale: 1.22 },
      { heroId: 'char_42', slot: 6, hp: 18000, atk: 350, def: 110, interval: 1.8 }
    ] }
  ];

  /* Role-based Skill 1 / Skill 2 behaviour (names & cooldowns from skills_data) */
  const SKILL_SPEC = {
    attacker: { s1: { mult: 1.9, targets: 'one' }, s2: { mult: 2.85, targets: 'all' } },
    assassin: { s1: { mult: 2.0, targets: 'one' }, s2: { mult: 1.75, targets: 'all' } },
    archer:   { s1: { mult: 1.8, targets: 'one' }, s2: { mult: 2.55, targets: 'all' } },
    mage:     { s1: { mult: 1.35, targets: 'all' }, s2: { mult: 2.95, targets: 'all' } },
    tank:     { s1: { mult: 1.45, targets: 'one' }, s2: { mult: 1.5, targets: 'all' } },
    healer:   { s1: { heal: 0.24, targets: 'lowest' }, s2: { heal: 0.14, targets: 'allAllies' } },
    support:  { s1: { mult: 1.5, targets: 'one', healLow: 0.10 }, s2: { heal: 0.16, targets: 'allAllies' } }
  };
  const ROLE_INTERVAL = { attacker: 1.05, assassin: 0.95, archer: 1.1, mage: 1.2, tank: 1.25, healer: 1.3, support: 1.3 };

  /* Layout in % of the battlefield (feet anchor) — STEP 0.30 compact 3-row spread.
     The 3 rows are pulled toward the centre of the stone plaza (top row was
     parked far back by the fence) and the perspective scale difference is
     softened (0.68 / 0.77 / 0.86 vs the old 0.54 / 0.66 / 0.80) so every row
     reads large and close while all feet still stand on the paving
     (feetAbovePlaza === 0, QA maxInfoOverlap === 0).
     ROW_DX slants each row slightly (back row left → front row right). */
  const ALLY_X = [12.4, 25.2, 38.0];
  const ENEMY_X = [87.6, 74.8, 62.0];
  const ROW_Y  = [37.0, 63.5, 91.5];
  const ROW_SC = [0.68, 0.77, 0.86];
  const ROW_DX = [-1.5, 0, 1.5];
  const DEFAULT_GRID_POS = [3, 2, 8, 1, 7];
  const DASH_CONTACT = 0.9;    // how close to target centre the dasher stops (× half-width sum)
  const GHOST_T = [0.30, 0.58, 0.84];

  /* Action timing (seconds at 1×) */
  const FRAME_ATK    = [2, 3, 4];
  const FRAME_SKILL1 = [5, 6, 7, 8];
  const FRAME_SKILL2 = [9, 10, 11, 12];

  /* ── Sequential turn-action (Seven Knights 1 classic) constants ──
     ONE actor on screen at a time. Every alive unit fills its ATB
     gauge while the stage is idle; the moment the stage is free the
     highest gauge (≥ 100%) acts, and ALL ATB gain pauses until that
     unit's move + recoil + return + 0.16s breathing beat is over. */
  const TURN_GAP = 0.16;            // breathing beat between actors (sim s @1×)
  const TURN_DMG_SCALE = 3.0;       // sequential-turn damage amplification (keeps 1-1 2× AUTO ≈ 25–30s)
  const MARCH_DUR = 1.25;           // Wave 1→2 / 2→3 marching scroll duration (sim s @1×)
  const MARCH_ZOOM = 0.26;          // bg overscan zoom during the march (pan = overscan)
  const MARCH_HOPS = 7;             // marching hops across the transition
  const QUEUE_MAX = 3;              // manual skill queue slots (badges 1·2·3)
  const ATB_START_ALLIES = [0.52, 0.38, 0.30, 0.22, 0.16];
  const ATB_START_ENEMIES = [0.12, 0.20, 0.28];

  let bound = false;
  let isOpen = false;
  let els = {};
  let token = 0;
  let rafId = 0;
  let lastTs = 0;
  let T = 0;                    // real seconds (unscaled) — idle animation clock
  let buVal = 1;
  let fxCtx = null;
  let canvasW = 915, canvasH = 412;
  let fieldBox = { top: 58, height: 272, width: 915, left: 0 };
  let hitstopT = 0;
  const projectiles = [];

  let phase = 'idle';           // idle | intro | combat | transition | result
  let waveIndex = 0;
  let stageNo = STAGE_NO;       // active stage id (Chapter 1: 1-1 ~ 1-12)
  let speed = 1;
  let auto = false;
  let allies = [];
  let enemies = [];
  let bossUnit = null;
  let uidSeq = 0;

  /* sequential turn state — exactly ONE unit acts at any moment */
  let turnActor = null;         // the acting unit (null while ATB fills)
  let turnGap = 0;              // breathing beat (sim s) after an action finishes
  let queue = [];               // manual skill queue [{ unit, slot }] (max QUEUE_MAX)
  let pendingClear = false;     // last enemy died mid-action → wave clear when actor finishes
  let pendingDefeat = false;
  let actionCount = 0;
  let skillBannerSeq = 0;

  let introT = 0;
  let transitionT = 0;
  let march = { active: false, p: 0, dur: MARCH_DUR, next: 0, pan: 0, zoom: 1, puffs: 0, spawned: false, boss: false, hop: 0, fade: 1, acc: 0 };
  let lastDrop = 0;                 // 스킬 강화석 dropped on the last victory (0 · 1 · 2)
  let lastGoldGain = REWARD.gold;   // last victory gold (×2 while the shop gold2x buff is active)
  let lastGoldMul = 1;              // 1 | 2 — gold2x buff applied to the last victory
  let lastDropMul = 1;              // 1 | 2 — dropUp buff applied to the last victory
  let buffPaintT = 0;               // throttles the battle HUD buff badge (0.5s)
  let settleTimer = 0;
  let resultDelayT = 0;
  let pendingResult = null;
  let result = null;            // null | { victory: bool }
  let rewardsGiven = false;
  let barPaintT = 0;

  const fxList = [];
  const timers = [];
  let shake = { t: 0, dur: 0, amp: 0, active: false };
  let lastHitSfx = -10;

  function $(id) { return document.getElementById(id); }
  function lang() { return (I18n && I18n.lang) || document.documentElement.dataset.lang || 'ko'; }
  function t(key) { return I18n ? I18n.t(key) : key; }
  function fmt(tpl, vars) { return String(tpl).replace(/\{(\w+)\}/g, function (m, k) { return vars && vars[k] != null ? vars[k] : m; }); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function easeIn(t) { return t * t; }
  function easeInOut(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function buzz(ms) { try { const st = global.__veldrin && global.__veldrin.state; if (st && st.haptics && typeof navigator.vibrate === 'function') navigator.vibrate(ms || 16); } catch (e) { /* ignore */ } }
  function sfxClick() { try { Audio.click(); } catch (e) { /* ignore */ } buzz(16); }
  function sfxSelect() { try { Audio.select(); } catch (e) { /* ignore */ } buzz(14); }
  function sfxConfirm() { try { Audio.confirm(); } catch (e) { /* ignore */ } buzz(20); }
  function sfxBack() { try { Audio.back(); } catch (e) { /* ignore */ } buzz(14); }
  function sfxUpgrade() { try { Audio.upgrade(); } catch (e) { /* ignore */ } buzz(24); }
  function syncMotion() { try { if (global.__veldrin && typeof global.__veldrin.syncMotion === 'function') global.__veldrin.syncMotion(); } catch (e) { /* ignore */ } }

  function later(fn, ms) {
    const id = setTimeout(function () { fn(); }, ms);
    timers.push(id);
    return id;
  }
  function clearTimers() {
    while (timers.length) { clearTimeout(timers.pop()); }
  }

  /* ── small helpers ──────────────────────────────────────────── */
  function hexToRgb(hex) {
    const h = String(hex || '#fff').replace('#', '');
    const n = parseInt(h.length === 3 ? h.replace(/(.)/g, '$1$1') : h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rgba(hex, a) { const c = hexToRgb(hex); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }
  function elementColors(el) { return ELEMENT_COL[el] || ELEMENT_COL.light; }
  function heroName(id) { return H && H.shortName ? H.shortName(id, lang()) : id; }
  function skillNames(id) {
    const rec = SD && SD.names && SD.names[id];
    const lg = lang();
    if (rec && rec.n) {
      const arr = rec.n[lg] || rec.n.en || rec.n.ko || [];
      if (arr && arr.length >= 2) return arr;
    }
    return ['Skill 1', 'Skill 2'];
  }
  function skillCds(id) {
    const rec = SD && SD.names && SD.names[id];
    if (rec && rec.cd && rec.cd.length >= 2) return [rec.cd[0], rec.cd[1]];
    return [16, 28];
  }
  function skillIcon(id, slot) {
    const h = H.getHero(id);
    try {
      if (Showcase && Showcase.skillIconSrc) return Showcase.skillIconSrc(h || { role: 'attacker', element: 'light' }, slot);
    } catch (e) { /* ignore */ }
    return 'assets/ui/pack544/frames/skill_508.webp';
  }

  /* ── canvas sizing (design unit --bu) ───────────────────────── */
  function measureField() {
    if (!els.field) return;
    const r = els.field.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) fieldBox = { top: r.top, height: r.height, width: r.width, left: r.left };
  }
  function updateBu() {
    const vw = global.innerWidth || 915;
    const vh = global.innerHeight || 412;
    buVal = Math.max(0.4, Math.min(vw / 915, vh / 412));
    if (els.view) els.view.style.setProperty('--bu', String(buVal));
    measureField();
  }
  function resizeCanvas() {
    if (!els.canvas) return;
    const dpr = Math.min(global.devicePixelRatio || 1, 2);
    const w = global.innerWidth || 915;
    const h = global.innerHeight || 412;
    canvasW = w; canvasH = h;
    els.canvas.width = Math.round(w * dpr);
    els.canvas.height = Math.round(h * dpr);
    fxCtx = els.canvas.getContext('2d');
    if (fxCtx) fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    measureField();
  }

  /* ── combat role helpers (melee dash vs ranged projectile) ──── */
  function isRangedRole(role) {
    return role === 'archer' || role === 'mage' || role === 'healer' || role === 'support';
  }
  function isRangedUnit(u) { return isRangedRole(u.role); }
  function specOf(u, slot) {
    const s = SKILL_SPEC[u.role] || SKILL_SPEC.attacker;
    return slot === 2 ? s.s2 : s.s1;
  }
  /* skill enhancement (+1~+5) — damage/heal multiplier for one skill slot */
  function skillEnhK(u, slot) {
    if (!SE || !u || u.side !== 'ally') return 1;
    try { return 1 + (SE.getDmgBonus(u.heroId, slot === 2 ? 2 : 1) || 0); } catch (e) { return 1; }
  }
  function skillCdMax(heroId) {
    const base = skillCds(heroId);
    if (!SE) return base;
    try {
      return [Math.max(0.6, base[0] - (SE.getCdCut(heroId, 1) || 0)), Math.max(0.6, base[1] - (SE.getCdCut(heroId, 2) || 0))];
    } catch (e) { return base; }
  }

  /* unit chest point in viewport px (uses live x% / y%, no layout reads) */
  function chestOf(u) {
    const bw = fieldBox.width, bh = fieldBox.height;
    const x = (u.curX / 100) * bw;
    const y = fieldBox.top + (u.curY / 100) * bh - 116 * buVal * 0.52 * u.scale * (u.usc || 1);
    return { x: x, y: y };
  }
  function handOf(u) {
    const c = chestOf(u);
    return { x: c.x + (u.side === 'ally' ? 1 : -1) * 22 * buVal, y: c.y - 8 * buVal };
  }

  /* ── sprite sheet preload ───────────────────────────────────── */
  function preloadNeeded() {
    const ids = [];
    let team = [];
    try { team = H.getTeamSlots() || []; } catch (e) { team = []; }
    team.forEach(function (id) { if (SHEET_IDS[id] && !sheetCache[id]) ids.push(id); });
    const jobs = ids.map(function (id) {
      return new Promise(function (res) {
        const img = new Image();
        img.onload = function () { sheetCache[id] = (img.naturalWidth > 0) ? 'ok' : 'fail'; res(sheetCache[id]); };
        img.onerror = function () { sheetCache[id] = 'fail'; res('fail'); };
        img.src = sheetUrl(id);
      });
    });
    if (!jobs.length) return Promise.resolve();
    const timeout = new Promise(function (res) { setTimeout(res, 2600); });
    return Promise.race([Promise.all(jobs), timeout]);
  }

  /* ── 5×2 skill matrix (bottom-right · Seven Knights 1 classic) ──
     One column per team hero: top cell = Skill 1, bottom cell = Skill 2,
     and a mini portrait badge sits on the seam (bottom-left of Skill 1).
     Tapping a cell queues that skill → gold/red number badge (1·2·3) + label. */
  function chipPortrait(id) {
    let src = '';
    try { src = (H.fullPortraitSrc && H.fullPortraitSrc(id)) || ''; } catch (e) { src = ''; }
    if (!src) { const h = H.getHero(id); src = (h && (h.portraitSrc || h.cardArtSrc || h.sdSprite)) || (H.standingArt && H.standingArt(id)) || ''; }
    return src;
  }

  function cellHtml(u, i, slot) {
    return '<button class="bskillcell is-s' + slot + '" type="button" data-idx="' + i + '" data-slot="' + slot + '" aria-pressed="false">' +
      '<img class="bskill-ico" src="' + esc(skillIcon(u.heroId, slot)) + '" alt="" draggable="false" decoding="async">' +
      '<span class="bskill-sweep" aria-hidden="true"></span>' +
      '<span class="bskill-cd" aria-hidden="true"></span>' +
      '<span class="bskill-queue" aria-hidden="true"><b class="bskill-qnum"></b><i class="bskill-qlabel"></i></span>' +
    '</button>';
  }

  function buildSkillMatrix() {
    if (!els.skills) return;
    let html = '';
    allies.forEach(function (u, i) {
      const port = chipPortrait(u.heroId);
      html +=
        '<div class="bskillcol" data-idx="' + i + '">' +
          cellHtml(u, i, 1) +
          '<span class="bhero-badge" aria-hidden="true"><img src="' + esc(port) + '" alt="" draggable="false" decoding="async"></span>' +
          cellHtml(u, i, 2) +
        '</div>';
      u._skillNames = skillNames(u.heroId);
    });
    els.skills.innerHTML = html;
    allies.forEach(function (u, i) {
      const col = els.skills.querySelector('.bskillcol[data-idx="' + i + '"]');
      if (!col) return;
      u.colEl = col;
      u.cells = [col.querySelector('.bskillcell[data-slot="1"]'), col.querySelector('.bskillcell[data-slot="2"]')];
      u.cellCd = []; u.cellSweep = []; u.cellQueue = []; u.cellQNum = []; u.cellQLabel = [];
      for (let s = 0; s < 2; s++) {
        const c = u.cells[s];
        u.cellCd[s] = c.querySelector('.bskill-cd');
        u.cellSweep[s] = c.querySelector('.bskill-sweep');
        u.cellQueue[s] = c.querySelector('.bskill-queue');
        u.cellQNum[s] = c.querySelector('.bskill-qnum');
        u.cellQLabel[s] = c.querySelector('.bskill-qlabel');
        u.cellQLabel[s].textContent = t('battleQueued');
      }
      u._cellKeys = ['', ''];
    });
    paintSkillMatrix(true);
  }

  function queueIndexOf(u, slot) {
    for (let i = 0; i < queue.length; i++) { if (queue[i].unit === u && queue[i].slot === slot) return i; }
    return -1;
  }

  function paintSkillMatrix(force) {
    const qLabel = t('battleQueued');
    allies.forEach(function (u, i) {
      if (!u.cells) return;
      if (u.colEl && u._deadState !== u.dead) { u._deadState = u.dead; u.colEl.classList.toggle('is-dead', !!u.dead); }
      for (let s = 0; s < 2; s++) {
        const btn = u.cells[s];
        if (!btn) continue;
        const slot = s + 1;
        const cd = u.dead ? 0 : u.cd[s];
        const max = u.cdMax[s] || 1;
        const frac = clamp(cd / max, 0, 1);
        const txt = cd > 0.05 ? String(Math.ceil(cd)) : '';
        const qi = queueIndexOf(u, slot);
        const queued = qi >= 0;
        const key = txt + '|' + frac.toFixed(2) + '|' + (u.dead ? 1 : 0) + '|' + (queued ? qi : -1) + '|' + qLabel;
        if (!force && u._cellKeys[s] === key) continue;
        u._cellKeys[s] = key;
        u.cellCd[s].textContent = txt;
        u.cellSweep[s].style.setProperty('--cdp', frac.toFixed(3));
        btn.classList.toggle('is-ready', !u.dead && cd <= 0.05);
        btn.classList.toggle('is-cooling', !u.dead && cd > 0.05);
        btn.classList.toggle('is-disabled', !!u.dead);
        btn.classList.toggle('is-queued', queued);
        btn.disabled = !!u.dead;
        btn.setAttribute('aria-pressed', queued ? 'true' : 'false');
        const names = u._skillNames || skillNames(u.heroId);
        btn.setAttribute('aria-label', heroName(u.heroId) + ' · ' + names[s] + (queued ? ' · ' + qLabel + ' ' + (qi + 1) : ''));
        btn.title = names[s];
        if (queued) {
          u.cellQNum[s].textContent = String(qi + 1);
          u.cellQLabel[s].textContent = qLabel;
        }
      }
    });
  }

  function refreshSkillLabels() {
    allies.forEach(function (u) {
      if (!u.cells) return;
      u._skillNames = skillNames(u.heroId);
      for (let s = 0; s < 2; s++) {
        if (u.cells[s]) u.cells[s].title = u._skillNames[s];
        if (u.cellQLabel[s]) u.cellQLabel[s].textContent = t('battleQueued');
        if (u._cellKeys) u._cellKeys[s] = '';
      }
    });
    paintSkillMatrix(true);
  }

  /* ── HUD ────────────────────────────────────────────────────── */
  /* 상점에서 구매한 기간제 버프 남은 시간 배지 (전투 상단) */
  function paintBattleBuffs() {
    if (!els.buffs) return;
    const S = shop();
    const ends = (S && typeof S.getBuffEnds === 'function') ? (S.getBuffEnds() || {}) : {};
    const now = Date.now();
    const defs = (S && S.BUFFS) ? S.BUFFS : null;
    const keys = Object.keys(ends);
    if (!keys.length) { els.buffs.hidden = true; els.buffs.innerHTML = ''; return; }
    els.buffs.hidden = false;
    els.buffs.innerHTML = keys.map(function (k) {
      const d = (defs && defs[k]) || null;
      const rem = Math.max(0, ends[k] - now);
      const total = Math.ceil(rem / 1000);
      const h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), s = total % 60;
      const pad = function (n) { return (n < 10 ? '0' : '') + n; };
      const label = d ? t(d.labelKey) : k;
      return '<span class="battle-buff-chip is-' + esc(k) + '">' +
        (d && d.icon ? '<img src="' + esc(d.icon) + '" alt="" draggable="false" decoding="async">' : '') +
        '<b>' + esc(label) + '</b><i>' + pad(h) + ':' + pad(m) + ':' + pad(s) + '</i></span>';
    }).join('');
  }

  function updateHud() {
    if (els.speedText) els.speedText.textContent = speed + '×';
    if (els.speed) els.speed.classList.toggle('is-on', speed === 2);
    if (els.autoText) els.autoText.textContent = t('battleAutoSkill');
    if (els.auto) { els.auto.classList.toggle('is-on', auto); els.auto.setAttribute('aria-pressed', auto ? 'true' : 'false'); }
    if (els.stageNo) els.stageNo.textContent = stageNo;
    if (els.waveLabel) els.waveLabel.textContent = fmt(t('battleWave'), { n: waveIndex + 1, max: MAX_WAVES });
    if (bossUnit && els.bossName) els.bossName.textContent = heroName(bossUnit.heroId);
    paintBattleBuffs();
  }

  function showBanner(text, isBoss, quick) {
    if (!els.banner) return;
    els.bannerText.textContent = text;
    els.banner.classList.toggle('is-boss', !!isBoss);
    els.banner.classList.toggle('is-quick', !!quick);
    els.banner.classList.remove('is-show');
    void els.banner.offsetWidth;
    els.banner.classList.add('is-show');
  }

  function showSkillBanner(u, slot) {
    if (!els.skillBanner) return;
    const seq = ++skillBannerSeq;
    const names = skillNames(u.heroId);
    els.skillBannerHero.textContent = heroName(u.heroId);
    els.skillBannerName.textContent = names[(slot || 2) - 1];
    els.skillBanner.classList.remove('is-show');
    void els.skillBanner.offsetWidth;
    els.skillBanner.classList.add('is-show');
    later(function () { if (seq === skillBannerSeq) els.skillBanner.classList.remove('is-show'); }, 1220);
  }

  /* ── sequential-turn spotlight (no backdrop-filter) ─────────── */
  function setSpotlight(kind) {
    if (!els.view) return;
    els.view.classList.toggle('is-spot-mild', kind === 'mild');
    els.view.classList.toggle('is-spot-strong', kind === 'strong');
    els.view.classList.toggle('is-cinematic', kind === 'strong');
  }
  function clearTurnMarker() {
    allies.concat(enemies).forEach(function (u) {
      if (u.el) u.el.classList.remove('is-turn', 'is-turn-target');
    });
  }
  function markTurn(u, d) {
    clearTurnMarker();
    if (u && u.el) u.el.classList.add('is-turn');
    if (u && u.side === 'ally' && d) {
      const seen = {};
      const lists = [d.hits || [], d.releases || []];
      for (let li = 0; li < lists.length; li++) {
        for (let i = 0; i < lists[li].length; i++) {
          const tg = lists[li][i].target;
          if (tg && tg.el && !seen[tg.uid]) { seen[tg.uid] = 1; tg.el.classList.add('is-turn-target'); }
        }
      }
      if (d.target && d.target.el && !seen[d.target.uid]) d.target.el.classList.add('is-turn-target');
    }
  }

  /* ── unit creation ──────────────────────────────────────────── */
  function slotPos(side, slotIndex) {
    const row = Math.floor(slotIndex / 3);
    const col = slotIndex % 3;
    // allies slant back-left → front-right; enemies mirror it (back-right → front-left)
    const dx = side === 'ally' ? ROW_DX[row] : -ROW_DX[row];
    const x = (side === 'ally' ? ALLY_X[col] : ENEMY_X[col]) + dx;
    return { x: clamp(x, 5, 95), y: ROW_Y[row], scale: ROW_SC[row], row: row, col: col };
  }

  function makeUnit(o) {
    const pos = slotPos(o.side, o.slot);
    const uid = ++uidSeq;
    const useSheet = !!o.useSheet;
    let artSrc = '';
    if (!useSheet) {
      artSrc = (H.standingArt && H.standingArt(o.heroId)) || '';
      if (!artSrc) { const h = H.getHero(o.heroId); artSrc = (h && (h.sdSprite || h.portraitSrc)) || ''; }
    }
    const usc = pos.scale;                       // row perspective scale (unit-level --usc)
    const scale = (o.scale || 1);                // extra scale (boss · enemy)
    const rarity = o.rarity || (H.rarityOf ? H.rarityOf(o.heroId) : ((H.getHero && H.getHero(o.heroId)) || {}).rarity) || 'N';
    const u = {
      uid: uid, side: o.side, heroId: o.heroId, name: o.name || heroName(o.heroId),
      element: o.element || (H.elementOf ? H.elementOf(o.heroId) : 'light'),
      role: o.role || (H.roleOf ? H.roleOf(o.heroId) : 'attacker'),
      isBoss: !!o.boss, useSheet: useSheet, artSrc: artSrc, rarity: rarity, usc: usc,
      maxHp: o.maxHp, hp: o.maxHp, atk: o.atk, def: o.def,
      interval: o.interval || 1.2, atkTimer: o.atkTimer != null ? o.atkTimer : 1.0,
      cd: [0, 0], cdMax: o.cdMax || [16, 28],
      slot: o.slot, row: pos.row, col: pos.col,
      x: pos.x, y: pos.y, homeX: pos.x, homeY: pos.y, curX: pos.x, curY: pos.y, scale: scale,
      dead: false, act: null, state: 'idle', frame: -1,
      phase: Math.random() * Math.PI * 2,
      spawn: o.side === 'enemy' ? -(o.spawnDelay || 0) : 1,
      hurtT: 0, recoilT: 0, recoilDur: 0.22, recoilDir: 0, _zi: -1, _selState: null, _deadState: null, _lastHpPct: -1,
      atb: 0, atbShown: -1, falling: false, fallT: 0, specialIn: o.boss ? 2 : 0, skBonus: [0, 0],
      el: null, bodyEl: null, spriteEl: null, hpFillEl: null, nameEl: null, atbFillEl: null, ringEl: null, pedEl: null, shadowEl: null
    };
    const wrap = document.createElement('div');
    wrap.innerHTML =
      '<div class="unit ' + (u.side === 'enemy' ? 'enemy' : 'ally') + (u.isBoss ? ' boss' : '') + '">' +
        '<span class="unit-aura" aria-hidden="true"></span>' +
        '<span class="unit-shadow" aria-hidden="true"></span>' +
        (u.side === 'ally'
          ? '<span class="unit-pedestal" data-rarity="' + esc(rarity) + '" aria-hidden="true">' +
              '<i class="ped-glow"></i>' +
              '<i class="ped-ring ped-ring-1"></i>' +
              '<i class="ped-ring ped-ring-2"></i>' +
              '<i class="ped-sigil"></i>' +
              '<i class="ped-marks"></i>' +
              '<span class="ped-sparks"><b></b><b></b><b></b><b></b><b></b></span>' +
            '</span>'
          : '') +
        '<span class="unit-turn-ring" aria-hidden="true"></span>' +
        '<div class="unit-body">' +
          '<div class="unit-sprite ' + (useSheet ? 'is-sheet' : 'is-standing') + '">' +
            (useSheet ? '' : '<img src="' + esc(artSrc) + '" alt="" draggable="false" decoding="async">') +
          '</div>' +
        '</div>' +
        '<div class="unit-info">' +
          '<span class="unit-name">' + esc(u.name) + '</span>' +
          '<span class="unit-hp"><span class="unit-hp-fill"></span></span>' +
          '<span class="unit-atb" aria-hidden="true"><span class="unit-atb-fill"></span></span>' +
        '</div>' +
      '</div>';
    u.el = wrap.firstElementChild;
    u.bodyEl = u.el.querySelector('.unit-body');
    u.spriteEl = u.el.querySelector('.unit-sprite');
    u.hpFillEl = u.el.querySelector('.unit-hp-fill');
    u.nameEl = u.el.querySelector('.unit-name');
    u.atbFillEl = u.el.querySelector('.unit-atb-fill');
    u.ringEl = u.el.querySelector('.unit-turn-ring');
    u.pedEl = u.el.querySelector('.unit-pedestal');
    u.shadowEl = u.el.querySelector('.unit-shadow');
    u.el.style.setProperty('--usc', usc.toFixed(3));
    u.el.style.left = u.x + '%';
    u.el.style.top = u.y + '%';
    u.el.style.zIndex = String(Math.round(u.y * 10));
    if (useSheet) u.spriteEl.style.backgroundImage = 'url(' + sheetUrl(u.heroId) + ')';
    // initial frame / opacity
    if (useSheet) setFrame(u, 0);
    if (u.side === 'enemy') u.el.style.opacity = '0';
    (u.side === 'ally' ? els.allies : els.enemies).appendChild(u.el);
    return u;
  }

  function setFrame(u, idx) {
    if (!u.useSheet || u.frame === idx) return;
    u.frame = idx;
    const col = idx % 4;
    const row = Math.floor(idx / 4);
    u.spriteEl.style.backgroundPosition = (col * 100 / 3).toFixed(3) + '% ' + (row * 100 / 3).toFixed(3) + '%';
  }

  function updateUnitHp(u) {
    const pct = u.dead ? 0 : Math.max(0, Math.min(100, (u.hp / u.maxHp) * 100));
    if (u.hpFillEl) u.hpFillEl.style.width = pct.toFixed(1) + '%';
    if (u.isBoss && u === bossUnit && els.bossFill) els.bossFill.style.width = pct.toFixed(1) + '%';
  }

  /* ── ally / enemy construction ──────────────────────────────── */
  function buildAllies() {
    els.allies.innerHTML = '';
    els.popups.innerHTML = '';
    allies = [];
    const teamSlots = H.getTeamSlots() || [];
    const team = [];
    teamSlots.forEach(function (id) { if (id && H.getHero(id) && team.indexOf(id) < 0) team.push(id); });
    let grid = [];
    try { grid = (F && F.getGrid) ? F.getGrid() : []; } catch (e) { grid = []; }
    // map team hero -> 3×3 slot index (exact veldrin.formation.v1 placement)
    const slotOf = {};
    const used = {};
    for (let i = 0; i < 9; i++) {
      const id = grid[i];
      if (id && team.indexOf(id) >= 0 && !used[id] && slotOf[id] == null) { slotOf[id] = i; used[id] = true; }
    }
    for (let s = 0; s < team.length; s++) {
      const id = team[s];
      if (slotOf[id] != null) continue;
      let target = DEFAULT_GRID_POS[s] != null ? DEFAULT_GRID_POS[s] : -1;
      if (target < 0 || Object.keys(slotOf).some(function (k) { return slotOf[k] === target; })) {
        for (let i = 0; i < 9; i++) {
          if (!Object.keys(slotOf).some(function (k) { return slotOf[k] === i; })) { target = i; break; }
        }
      }
      if (target >= 0 && target < 9) slotOf[id] = target;
    }
    // formation upgrade percentages (공/방/체 +3% per Lv above 1)
    let lvPct = { atk: 0, def: 0, hp: 0 };
    try {
      if (F && F.bonusPct) lvPct = { atk: F.bonusPct('atk') / 100, def: F.bonusPct('def') / 100, hp: F.bonusPct('hp') / 100 };
    } catch (e) { /* ignore */ }

    team.forEach(function (id, s) {
      const h = H.getHero(id);
      const st = (H.getHeroStats && H.getHeroStats(id)) || { hp: 2000, atk: 420, def: 240, power: 800 };
      const maxHp = Math.max(1, Math.round(st.hp * (1 + (lvPct.hp || 0))));
      const atk = Math.max(1, Math.round(st.atk * (1 + (lvPct.atk || 0))));
      const def = Math.max(0, Math.round(st.def * (1 + (lvPct.def || 0))));
      const role = (h && h.role) || 'attacker';
      const useSheet = !!SHEET_IDS[id] && sheetCache[id] === 'ok';
      const u = makeUnit({
        side: 'ally', heroId: id, name: heroName(id),
        element: (h && h.element) || 'light', role: role, rarity: (h && h.rarity) || 'N',
        slot: slotOf[id] != null ? slotOf[id] : (DEFAULT_GRID_POS[s] != null ? DEFAULT_GRID_POS[s] : s),
        maxHp: maxHp, atk: atk, def: def,
        interval: ROLE_INTERVAL[role] || 1.1,
        atkTimer: 0.45 + s * 0.16,
        cdMax: skillCdMax(id),
        useSheet: useSheet
      });
      u.cd = [0, 0];
      try { u.skBonus = SE ? [SE.getDmgBonus(id, 1) || 0, SE.getDmgBonus(id, 2) || 0] : [0, 0]; } catch (e) { u.skBonus = [0, 0]; }
      allies.push(u);
    });
    // sort allies by Y for stable rendering order (build order doesn't matter, z-index handles)
  }

  function buildWaveEnemies(n) {
    els.enemies.innerHTML = '';
    enemies = [];
    bossUnit = null;
    const wave = WAVES[n];
    wave.enemies.forEach(function (e, i) {
      const uh = H.getHero ? H.getHero(e.heroId) : null;
      const u = makeUnit({
        side: 'enemy', heroId: e.heroId, name: heroName(e.heroId),
        element: (uh && uh.element) || 'dark', role: (uh && uh.role) || 'attacker',
        slot: e.slot,
        maxHp: e.hp, atk: e.atk, def: e.def,
        interval: e.interval,
        atkTimer: 1.15 + i * 0.32,
        boss: e.boss,
        scale: e.boss ? (e.scale || 1.22) : 0.94 * (e.scale || 1),
        spawnDelay: i * 0.08,
        useSheet: false
      });
      u.isBoss = !!e.boss;
      if (e.boss) bossUnit = u;
      enemies.push(u);
    });
    // boss bar
    if (els.bossbar) {
      if (bossUnit) {
        els.bossbar.hidden = false;
        if (els.bossName) els.bossName.textContent = heroName(bossUnit.heroId);
        if (els.bossFill) els.bossFill.style.width = '100%';
      } else {
        els.bossbar.hidden = true;
      }
    }
  }

  /* ── combat queries ─────────────────────────────────────────── */
  function aliveEnemies() { return enemies.filter(function (u) { return !u.dead; }); }
  function aliveAllies() { return allies.filter(function (u) { return !u.dead; }); }

  function frontScore(u) { return u.col * 10 - Math.abs(u.row - 1); }
  function pickTarget(u) {
    const list = (u && u.side === 'enemy') ? aliveAllies() : aliveEnemies();
    if (!list.length) return null;
    let best = null, bestScore = -999;
    for (let i = 0; i < list.length; i++) {
      const s = frontScore(list[i]) + Math.random() * 0.4;
      if (s > bestScore) { bestScore = s; best = list[i]; }
    }
    return best;
  }
  function lowestAlly() {
    const list = aliveAllies();
    if (!list.length) return null;
    let best = list[0], ratio = list[0].hp / list[0].maxHp;
    for (let i = 1; i < list.length; i++) {
      const r = list[i].hp / list[i].maxHp;
      if (r < ratio) { ratio = r; best = list[i]; }
    }
    return best;
  }

  /* ── actions ────────────────────────────────────────────────── */
  function setHitstop(sec) { if (sec > hitstopT) hitstopT = sec; }

  function actionPlan(u, type, ranged) {
    const es = u.side === 'enemy' ? 1.05 : 1;
    if (type === 'atk') {
      if (ranged) return { dur: 0.66 * es, hitAt: 0.16 * es, outAt: 0, backAt: 0.40 * es };
      /* melee: fast ease-out dash → strike hold (hitAt) → ease-in-out return */
      return { dur: 0.80 * es, hitAt: 0.33 * es, outAt: 0.30 * es, backAt: 0.52 * es };
    }
    if (type === 'skill1') {
      if (ranged) return { dur: 0.96, hitAt: 0.32, outAt: 0, backAt: 0.60 };
      return { dur: 1.00, hitAt: 0.37, outAt: 0.32, backAt: 0.66 };
    }
    if (ranged) return { dur: 1.26, hitAt: 0.40, outAt: 0, backAt: 0.88 };
    return { dur: 1.30, hitAt: 0.43, outAt: 0.36, backAt: 0.88 };
  }

  function beginAct(u, type, opts) {
    if (!u || u.dead) return;
    opts = opts || {};
    const dir = u.side === 'ally' ? 1 : -1;
    const d = {
      type: type, t: 0, dir: dir, target: opts.target || null,
      slot: opts.slot || (type === 'skill1' ? 1 : (type === 'skill2' ? 2 : 0)),
      hits: [], releases: [], ranged: false, dash: false, castStatic: false,
      destX: u.homeX, destY: u.homeY, outAt: 0, backAt: 0, hitAt: -1, dur: 0.5, ghost: 0,
      _sigFx: false, _bossDark: false
    };
    if (type === 'atk' || type === 'skill1' || type === 'skill2') {
      const ranged = isRangedUnit(u);
      const plan = actionPlan(u, type, ranged);
      d.dur = plan.dur; d.hitAt = plan.hitAt; d.outAt = plan.outAt; d.backAt = plan.backAt;
      d.ranged = ranged;
      if (opts.bossCast) {
        buildBossCast(u, d);
      } else if (ranged) {
        buildRangedAction(u, d, type);
      } else {
        d.dash = true;
        computeDashDest(u, d, type);
        buildMeleeHits(u, d, type);
      }
    }
    u.act = d;
    u.state = type;
    actionCount++;
    markTurn(u, d);
  }

  /* on-screen px that puts the dasher's body right in front of the target
     (both unit boxes are 116px × --bu × usc wide → stop at DASH_CONTACT of
     the combined half-widths, converted back to field %). */
  function dashGapPct(uscA, uscB) {
    const halfSum = 58 * buVal * ((uscA || 1) + (uscB || 1));
    return clamp((halfSum * DASH_CONTACT) / Math.max(1, fieldBox.width) * 100, 5.2, 12.5);
  }

  function computeDashDest(u, d, type) {
    if (type === 'skill2') {
      const list = aliveEnemies();
      if (list.length > 1) {
        let sx = 0, sy = 0, su = 0;
        list.forEach(function (e) { sx += e.x; sy += e.y; su += (e.usc || 1); });
        const cx = sx / list.length, cy = sy / list.length;
        const avgU = su / list.length;
        d.destX = clamp(cx - d.dir * (dashGapPct(u.usc, avgU) + 4), 4, 96);
        d.destY = clamp(cy, ROW_Y[0] - 4, ROW_Y[2] + 3);
        return;
      }
    }
    let tgt = d.target && !d.target.dead ? d.target : pickTarget(u);
    if (!tgt) { d.dash = false; return; }
    d.target = tgt;
    d.destX = clamp(tgt.x - d.dir * dashGapPct(u.usc, tgt.usc), 4, 96);
    d.destY = clamp(tgt.y, ROW_Y[0] - 4, ROW_Y[2] + 3);
  }

  function buildMeleeHits(u, d, type) {
    if (type === 'atk') {
      d.hits.push({ at: d.hitAt, kind: 'atk', target: d.target });
    } else if (type === 'skill1') {
      const sp = specOf(u, 1);
      const k = skillEnhK(u, 1);
      d.hits.push({ at: d.hitAt, kind: 'skill1', target: d.target, mult: (sp.mult || 1.5) * k, healLow: (sp.healLow || 0) * k });
    } else {
      const sp = specOf(u, 2);
      const k = skillEnhK(u, 2);
      const list = aliveEnemies();
      if (!list.length) {
        if (d.target) d.hits.push({ at: d.hitAt, kind: 'skill2', target: d.target, mult: (sp.mult || 2) * k, final: true });
      } else {
        list.forEach(function (tgt, i) {
          d.hits.push({ at: d.hitAt + i * 0.075, kind: 'skill2', target: tgt, mult: (sp.mult || 2) * k, final: i === list.length - 1 });
        });
      }
      if (sp.healLow) d.hits.push({ at: d.hitAt, kind: 'healLow', pct: sp.healLow * k });
    }
  }

  /* Boss 모르트 (dark) — violet shockwave + dark lightning storm on all allies */
  function buildBossCast(u, d) {
    d.castStatic = true; d._bossDark = true; d.dash = false;
    d.dur = 1.28; d.hitAt = 0.58;
    aliveAllies().forEach(function (a, i) {
      d.hits.push({ at: d.hitAt + i * 0.06, kind: 'bossDark', target: a, mult: 1.15 });
    });
    const c = centerOf(u);
    if (c) addFx({ type: 'shockwave', x: c.x, y: c.y + buVal * 30, col: BOSS_COL, r0: buVal * 18, r1: buVal * 250, dur: 0.88, pre: -(d.hitAt - 0.14) });
  }

  /* ranged/magic signature skill families (element + role) */
  function signatureOf(u) {
    if (!u || u.side !== 'ally' || !isRangedUnit(u)) return null;
    if (u.role === 'healer') return null;
    const el = u.element || 'light';
    if (el === 'fire') return 'foxPillar';
    if (el === 'light') return 'petals';
    if (el === 'wind' && u.role === 'archer') return 'arrows';
    return null;
  }

  function buildRangedAction(u, d, type) {
    if (type === 'atk') {
      d.releases.push({ at: d.hitAt, kind: 'atk', target: d.target });
      return;
    }
    const sp = specOf(u, d.slot);
    const k = skillEnhK(u, d.slot);
    const sig = signatureOf(u);
    if (sig) {
      // signature whole-stage skill VFX: fox-fire pillar / sakura petal storm / wind arrow volley
      const list = aliveEnemies();
      if (sp.targets === 'one') {
        if (d.target) d.hits.push({ at: d.hitAt, kind: 'sigHit', sig: sig, target: d.target, mult: sp.mult * k, crit: true });
      } else if (sp.targets === 'all') {
        list.forEach(function (e, i) {
          d.hits.push({ at: d.hitAt + i * 0.07, kind: 'sigHit', sig: sig, target: e, mult: sp.mult * k, crit: true });
        });
      } else if (sp.targets === 'lowest') {
        d.hits.push({ at: d.hitAt, kind: 'healOne', pct: sp.heal * k });
      }
      if (sp.healLow) d.hits.push({ at: d.hitAt, kind: 'healLow', pct: sp.healLow * k });
      return;
    }
    if (type === 'skill1') {
      if (sp.targets === 'one') {
        d.releases.push({ at: d.hitAt, kind: 'skill1', target: d.target, mult: sp.mult * k, crit: true, size: 1.22 });
      } else if (sp.targets === 'all') {
        aliveEnemies().forEach(function (e, i) {
          d.releases.push({ at: d.hitAt + i * 0.08, kind: 'skill1', target: e, mult: sp.mult * k, crit: true, size: 1.15 });
        });
      } else if (sp.targets === 'lowest') {
        d.hits.push({ at: d.hitAt, kind: 'healOne', pct: sp.heal * k });
      }
      if (sp.healLow) d.hits.push({ at: d.hitAt, kind: 'healLow', pct: sp.healLow * k });
    } else {
      if (sp.targets === 'all') {
        aliveEnemies().forEach(function (e, i) {
          d.releases.push({ at: d.hitAt + i * 0.085, kind: 'skill2', target: e, mult: sp.mult * k, crit: true, size: 1.55 });
        });
      } else if (sp.targets === 'allAllies') {
        d.hits.push({ at: d.hitAt, kind: 'healAll', pct: sp.heal * k });
      } else if (sp.targets === 'lowest') {
        d.hits.push({ at: d.hitAt, kind: 'healOne', pct: sp.heal * k });
      }
    }
  }

  function startNormalAttack(u) {
    const tgt = pickTarget(u);
    if (!tgt) return false;
    beginAct(u, 'atk', { target: tgt });
    return true;
  }

  /* cast a skill on the unit's own turn (cooldown is spent now) */
  function castSkillNow(u, slot) {
    if (!u || u.dead) return false;
    if (u.cd[slot - 1] > 0.05) return false;
    if (!aliveEnemies().length) return false;
    u.cd[slot - 1] = u.cdMax[slot - 1];
    beginAct(u, slot === 2 ? 'skill2' : 'skill1', { slot: slot, target: pickTarget(u) });
    setSpotlight(slot === 2 ? 'strong' : 'mild');
    if (slot === 2) showSkillBanner(u, 2);
    else castGlow(u, elementColors(u.element), 0.8);
    return true;
  }

  /* AUTO AI — decide the acting ally's move */
  function autoChooseAction(u) {
    if (!aliveEnemies().length) return 'atk';
    const sp2 = specOf(u, 2);
    if (sp2.targets === 'allAllies') {
      // healer / support: heal only when the party actually needs it
      const low = lowestAlly();
      const ratio = low ? low.hp / low.maxHp : 1;
      if (ratio < 0.86) {
        if (ratio < 0.72 && u.cd[1] <= 0.05) return 'skill2';
        if (u.cd[0] <= 0.05) return 'skill1';
        if (u.cd[1] <= 0.05) return 'skill2';
      }
      return 'atk';
    }
    if (u.cd[1] <= 0.05) return 'skill2';
    if (u.cd[0] <= 0.05) return 'skill1';
    return 'atk';
  }

  function bossTurn(u) {
    if (u.specialIn > 0) { u.specialIn -= 1; startNormalAttack(u); return; }
    u.specialIn = 3;
    beginAct(u, 'skill2', { slot: 2, bossCast: true });
    setSpotlight('strong');
    showSkillBanner(u, 2);
  }

  /* ── sequential turn engine (ONE actor at a time) ────────────── */
  function seedAtb() {
    allies.forEach(function (a, i) { a.atb = ATB_START_ALLIES[i] != null ? ATB_START_ALLIES[i] : 0.15; });
    enemies.forEach(function (e, i) { e.atb = ATB_START_ENEMIES[i] != null ? ATB_START_ENEMIES[i] : 0.12; });
  }

  function pickAtbActor() {
    const all = allies.concat(enemies);
    let best = null, bestAtb = 0.9999;
    for (let i = 0; i < all.length; i++) {
      const u = all[i];
      if (u.dead || u.act) continue;
      if (u.atb > bestAtb) { best = u; bestAtb = u.atb; }
    }
    return best;
  }

  function startTurn(u) {
    if (!u || u.dead || phase !== 'combat' || turnActor) return;
    turnActor = u;
    u.atb = 0;
    turnGap = 0;
    clearPopups();
    if (u.side === 'ally') {
      const choice = auto ? autoChooseAction(u) : 'atk';
      if (choice === 'skill2') { if (!castSkillNow(u, 2)) startNormalAttack(u); }
      else if (choice === 'skill1') { if (!castSkillNow(u, 1)) startNormalAttack(u); }
      else startNormalAttack(u);
    } else if (u.isBoss) {
      bossTurn(u);
    } else {
      startNormalAttack(u);
    }
    if (!u.act) { turnActor = null; turnGap = TURN_GAP; }
  }

  function finishAction(u) {
    u.act = null;
    u.state = 'idle';
    if (u === turnActor) {
      turnActor = null;
      turnGap = TURN_GAP;
      setSpotlight(null);
      clearTurnMarker();
      if (pendingDefeat) { pendingDefeat = false; pendingClear = false; onDefeat(); return; }
      if (pendingClear) { pendingClear = false; onWaveCleared(); return; }
    }
  }

  /* fire a RESERVED manual skill as the next action — ONLY when its own delay
     gauge (ATB) is already 100% (u.atb >= 1.0), its cooldown is finished and
     nobody is acting right now. Entries whose gauge is still below 100% stay
     queued and wait for their gauge to fill. */
  function readyQueuedIndex() {
    for (let i = 0; i < queue.length; i++) {
      const q = queue[i];
      const u = q.unit, slot = q.slot;
      if (!u || u.dead || u.cd[slot - 1] > 0.05) { queue.splice(i, 1); i--; continue; }
      if (u.act) continue;
      if (u.atb < 1 - 1e-6) continue;
      return i;
    }
    return -1;
  }
  function tryStartQueued() {
    if (phase !== 'combat' || turnActor) return false;
    if (!aliveEnemies().length) return false;
    const qi = readyQueuedIndex();
    if (qi < 0) { paintSkillMatrix(true); return false; }
    const q = queue.splice(qi, 1)[0];
    const u = q.unit, slot = q.slot;
    clearPopups();
    turnActor = u; u.atb = 0; turnGap = 0;
    if (!castSkillNow(u, slot)) { turnActor = null; turnGap = TURN_GAP; paintSkillMatrix(true); return false; }
    paintSkillMatrix(true);
    return true;
  }

  /* projectile style derived from element + role */
  function projectileLook(u) {
    if (u.side === 'enemy') {
      return { style: 'orb', col: u.isBoss ? BOSS_COL : { a: '#ecdcff', b: '#9a5cff', c: '#5a2bd0' } };
    }
    const el = u.element || 'light';
    const col = elementColors(el);
    if (el === 'fire') return { style: 'fox', col: col };
    if (el === 'light') return { style: 'petal', col: col };
    if (el === 'wind' && u.role === 'archer') return { style: 'arrow', col: col };
    return { style: 'orb', col: col };
  }

  function spawnFromRelease(u, d, rel) {
    const tgt = rel.target && !rel.target.dead ? rel.target : pickTarget(u);
    if (!tgt) return;
    const start = handOf(u);
    const end = chestOf(tgt);
    const dist = Math.hypot(end.x - start.x, end.y - start.y);
    const speed = (rel.kind === 'atk' ? 1500 : 1650) * buVal;
    const dur = clamp(dist / Math.max(1, speed), 0.13, 0.30);
    const look = projectileLook(u);
    const crit = rel.kind === 'atk' ? (Math.random() < 0.12) : !!rel.crit;
    const sz = rel.size || (rel.kind === 'atk' ? 1 : 1.3);
    projectiles.push({
      x0: start.x, y0: start.y, x1: end.x, y1: end.y,
      t: 0, dur: dur,
      arc: buVal * (look.style === 'arrow' ? 4 : 14) * sz * (tgt.side === 'ally' ? 0.4 : 1),
      col: look.col, style: look.style, size: sz,
      tgt: tgt, src: u, kind: rel.kind, mult: rel.mult || 1, crit: crit, slot: d.slot
    });
    castGlow(u, look.col, rel.kind === 'atk' ? 0.55 : 0.95);
    if (rel.kind !== 'atk') synthCast();
  }

  function synthCast() {
    try {
      if (!Audio || !Audio._ready || !Audio._ready()) return;
      const ctx = Audio.ctx, bus = Audio.sfxBus;
      if (!ctx || !bus) return;
      const t0 = ctx.currentTime + 0.004;
      const o = ctx.createOscillator(); o.type = 'triangle';
      o.frequency.setValueAtTime(420, t0); o.frequency.exponentialRampToValueAtTime(880, t0 + 0.16);
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.12, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.2);
      o.connect(g); g.connect(bus); o.start(t0); o.stop(t0 + 0.24);
    } catch (e) { /* ignore */ }
  }

  function projectileImpact(o) {
    const tgt = o.tgt, src = o.src, col = o.col;
    if (!tgt || tgt.dead) return;
    if (o.kind === 'atk') {
      if (src.side === 'ally') {
        hitEnemy(src, tgt, o.crit ? 1.45 : 1.0, o.crit, col, 'atk');
        slashAt(tgt, col, 1, false);
        synthHit(o.crit ? 'crit' : 'hit');
        setHitstop(o.crit ? 0.065 : 0.045);
        screenShake(o.crit ? 2.8 : 1.6, 0.13);
      } else {
        const ecol = src.isBoss ? BOSS_COL : ENEMY_COL;
        hitAlly(src, tgt, 1.0, ecol);
        slashAt(tgt, ecol, -1, src.isBoss);
        synthHit('hit');
        setHitstop(0.045);
        screenShake(1.6, 0.12);
      }
    } else if (o.kind === 'skill1') {
      hitEnemy(src, tgt, o.mult, true, col, 'skill');
      burstAt(tgt, col, true);
      slashAt(tgt, col, 1, true);
      setHitstop(0.065); screenShake(3.6, 0.2); synthHit('skill');
    } else if (o.kind === 'skill2') {
      hitEnemy(src, tgt, o.mult, true, col, 'skill');
      burstAt(tgt, col, true);
      slashAt(tgt, col, 1, true);
      setHitstop(0.065); screenShake(5.2, 0.26); synthHit('crit');
    }
  }

  function advanceProjectiles(sdt) {
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const o = projectiles[i];
      o.t += sdt;
      if (o.tgt && !o.tgt.dead) {
        const c = chestOf(o.tgt);
        o.x1 = c.x; o.y1 = c.y;
      }
      if (o.t >= o.dur) {
        projectiles.splice(i, 1);
        projectileImpact(o);
      }
    }
  }

  /* visual-only wind arrow volley from the caster's hand to the enemy list */
  function spawnArrowVolley(u, list, col) {
    const start = handOf(u);
    const targets = [];
    for (let i = 0; i < list.length; i++) {
      const c = chestOf(list[i]);
      targets.push({ x: c.x, y: c.y });
    }
    if (!targets.length) return;
    const count = Math.max(6, Math.min(9, targets.length * 3));
    const travel = 0.22;
    addFx({ type: 'arrows', x0: start.x, y0: start.y, targets: targets, count: count, gap: 0.04, travel: travel, arc: 26 * buVal, col: col, dur: travel + count * 0.04 + 0.05, pre: travel });
  }

  function runHit(u, d, h) {
    if (u.dead) return;
    const col = elementColors(u.element);
    const healCol = { a: '#d6ffe6', b: '#58e09a', c: '#1f9c62' };
    if (h.kind === 'atk') {
      const tgt = h.target && !h.target.dead ? h.target : pickTarget(u);
      if (!tgt) return;
      if (u.side === 'ally') {
        const crit = Math.random() < 0.12;
        hitEnemy(u, tgt, crit ? 1.45 : 1.0, crit, col, 'atk');
        slashAt(tgt, col, d.dir, false);
        synthHit(crit ? 'crit' : 'hit');
        setHitstop(crit ? 0.065 : 0.045);
        screenShake(crit ? 3.0 : 1.9, 0.14);
      } else {
        const ecol = u.isBoss ? BOSS_COL : ENEMY_COL;
        hitAlly(u, tgt, 1.0, ecol);
        slashAt(tgt, ecol, d.dir, u.isBoss);
        synthHit('hit');
        setHitstop(0.045);
        screenShake(1.9, 0.12);
      }
    } else if (h.kind === 'skill1') {
      const tgt = h.target && !h.target.dead ? h.target : pickTarget(u);
      if (tgt) {
        hitEnemy(u, tgt, h.mult, true, col, 'skill');
        burstAt(tgt, col, true);
        slashAt(tgt, col, d.dir, true);
      }
      if (h.healLow) healAlly(u, lowestAlly(), h.healLow);
      castGlow(u, col, 0.9);
      setHitstop(0.065); screenShake(4.4, 0.24); synthHit('skill');
    } else if (h.kind === 'skill2') {
      const tgt = h.target && !h.target.dead ? h.target : null;
      if (!tgt) return;
      hitEnemy(u, tgt, h.mult, true, col, 'skill');
      burstAt(tgt, col, true);
      slashAt(tgt, col, d.dir, true);
      setHitstop(h.final ? 0.065 : 0.045);
      screenShake(h.final ? 5.6 : 2.6, h.final ? 0.28 : 0.16);
      synthHit('skill');
    } else if (h.kind === 'sigHit') {
      /* signature ranged/magic skill hit (whole-stage VFX already owns the spotlight) */
      const tgt = h.target && !h.target.dead ? h.target : null;
      if (!tgt) return;
      const c = centerOf(tgt);
      if (h.sig === 'foxPillar' && c) {
        addFx({ type: 'pillar', x: c.x, y: c.y + buVal * 12, col: col, len: buVal * 190, w: buVal * 48, r: buVal * 60, dur: 0.62, pre: 0.12 });
        setHitstop(0.075); screenShake(5.0, 0.24); synthHit('crit');
      } else if (h.sig === 'petals') {
        if (!d._sigFx) {
          d._sigFx = true;
          const list = aliveEnemies();
          let cx = 0, cy = 0, n = 0;
          list.forEach(function (e) { const cc = centerOf(e); if (cc) { cx += cc.x; cy += cc.y; n++; } });
          if (n) addFx({ type: 'petals', x: cx / n, y: cy / n, col: col, r: buVal * 205, dur: 0.95, pre: 0.18 });
        }
        setHitstop(0.07); screenShake(4.6, 0.22); synthHit('skill');
      } else if (h.sig === 'arrows') {
        if (!d._sigFx) {
          d._sigFx = true;
          spawnArrowVolley(u, aliveEnemies(), col);
        }
        setHitstop(0.07); screenShake(h.final ? 4.2 : 2.6, h.final ? 0.2 : 0.14); synthHit('crit');
      }
      hitEnemy(u, tgt, h.mult, true, col, 'skill');
      burstAt(tgt, col, true);
      slashAt(tgt, col, d.dir, true);
    } else if (h.kind === 'bossDark') {
      /* boss 모르트 — dark lightning strikes a single ally */
      const tgt = h.target && !h.target.dead ? h.target : null;
      if (!tgt) return;
      const c = centerOf(tgt);
      if (c) addFx({ type: 'lightning', x: c.x, y: c.y, col: BOSS_COL, len: buVal * 250, jag: buVal * 17, r: buVal * 58, seed: (tgt.uid || 1) * 1.37, dur: 0.42, pre: 0.16 });
      hitAlly(u, tgt, h.mult, BOSS_COL);
      burstAt(tgt, BOSS_COL, true);
      synthHit('skill');
      setHitstop(0.055); screenShake(4.4, 0.2);
    } else if (h.kind === 'healOne') {
      healAlly(u, lowestAlly(), h.pct);
      castGlow(u, healCol, 0.9);
    } else if (h.kind === 'healLow') {
      healAlly(u, lowestAlly(), h.pct);
    } else if (h.kind === 'healAll') {
      aliveAllies().forEach(function (a) { healAlly(u, a, h.pct); });
      castGlow(u, healCol, 1.1);
    }
  }

  function hitEnemy(src, tgt, mult, crit, col, kind) {
    if (!tgt || tgt.dead) return;
    const raw = src.atk * mult * TURN_DMG_SCALE * (0.92 + Math.random() * 0.16);
    const mit = 500 / (500 + tgt.def);
    const dmg = Math.max(1, Math.round(raw * mit));
    dealDamage(tgt, dmg, crit, col, src.side === 'ally' ? 1 : -1);
    burstAt(tgt, col, crit || kind === 'skill');
  }

  function hitAlly(src, tgt, mult, col) {
    if (!tgt || tgt.dead) return;
    const raw = src.atk * mult * TURN_DMG_SCALE * (0.9 + Math.random() * 0.2);
    const mit = 500 / (500 + tgt.def);
    const dmg = Math.max(1, Math.round(raw * mit));
    dealDamage(tgt, dmg, false, col, src.side === 'enemy' ? -1 : 1);
    burstAt(tgt, col, false);
  }

  function dealDamage(tgt, dmg, crit, col, pushDir) {
    if (!tgt || tgt.dead) return;
    tgt.hp = Math.max(0, tgt.hp - dmg);
    updateUnitHp(tgt);
    popup(tgt, String(dmg), crit ? 'crit' : (tgt.side === 'ally' ? 'hurt' : 'hit'));
    tgt.hurtT = 0.22;
    tgt.recoilT = tgt.recoilDur = 0.2;
    tgt.recoilDir = pushDir || 0;
    if (tgt.hp <= 0) killUnit(tgt);
  }

  function healAlly(src, tgt, pct) {
    if (!tgt || tgt.dead) return;
    const amt = Math.max(1, Math.round(tgt.maxHp * pct));
    tgt.hp = Math.min(tgt.maxHp, tgt.hp + amt);
    updateUnitHp(tgt);
    popup(tgt, '+' + amt, 'heal');
    healFx(tgt);
  }

  /* death is a reaction (faint tween), NOT a turn action — u.act stays exclusive to the ONE actor */
  function killUnit(u) {
    if (!u || u.dead) return;
    u.dead = true;
    u.hp = 0;
    u.atb = 0;
    updateUnitHp(u);
    if (u.act) u.act = null;
    if (u === turnActor) {
      turnActor = null; turnGap = TURN_GAP;
      setSpotlight(null); clearTurnMarker();
    }
    u.falling = true; u.fallT = 0;
    u.el.classList.add('is-dead');
    if (u === bossUnit) screenShake(9, 0.5);
    // drop any queued skills of the fallen hero, then renumber the rest
    for (let qi = queue.length - 1; qi >= 0; qi--) { if (queue[qi].unit === u) queue.splice(qi, 1); }
    if (u.side === 'ally') {
      if (!aliveAllies().length) pendingDefeat = true;
    } else {
      if (!aliveEnemies().length) pendingClear = true;
    }
    paintSkillMatrix(true);
  }

  /* ── wave flow ──────────────────────────────────────────────── */
  function startWave(n) {
    waveIndex = n;
    turnActor = null; turnGap = 0; queue = [];
    pendingClear = false; pendingDefeat = false;
    setSpotlight(null);
    buildWaveEnemies(n);
    updateHud();
    phase = 'intro';
    introT = 0.95;
    enemies.forEach(function (e) { e.atb = 0; });
    if (n === MAX_WAVES - 1) showBanner(t('battleBossAppear'), true);
    else showBanner('WAVE ' + (n + 1), false);
  }

  function onWaveCleared() {
    if (phase !== 'combat') return;
    if (waveIndex < MAX_WAVES - 1) {
      const next = waveIndex + 1;
      phase = 'transition';
      transitionT = MARCH_DUR;
      march = { active: true, p: 0, dur: MARCH_DUR, next: next, pan: 0, zoom: 1, puffs: 0, spawned: false, boss: (next === MAX_WAVES - 1), hop: 0, fade: 1, acc: 0 };
      queue = [];
      turnActor = null; turnGap = 0;
      setSpotlight(null); clearTurnMarker(); clearPopups();
      paintSkillMatrix(true);
      if (els.view) els.view.classList.add('is-marching');
      if (els.bgPan) { els.bgPan.classList.remove('is-settling'); els.bgPan.style.transform = 'translate3d(0,0,0) scale(1)'; }
      showBanner(fmt(t('battleWaveClear'), { n: waveIndex + 1 }), false, true);
      sfxSelect();
    } else {
      endBattle(true);
    }
  }

  /* ── STEP 0.28 · Wave 1→2→3 horizontal marching scroll ──────────
     ~1.25s Seven Knights 1-style: winter shrine pans RIGHT→LEFT on an
     overscan zoom, alive allies lean +5° and hop in sync kicking up snow
     puffs, the scroll brakes smoothly, and the next wave slides in from
     the right (boss wave = heavier stop + crimson/violet banner). */
  function advanceMarch(sdt) {
    if (!march.active) { phase = 'intro'; introT = 0.35; return; }
    const dur = march.dur || MARCH_DUR;
    march.p = Math.min(1, march.p + sdt / dur);
    transitionT = Math.max(0, (1 - march.p) * dur);
    const p = march.p;
    const q = march.boss ? (1 - Math.pow(1 - p, 2.4)) : easeOut(p);
    const zoom = 1 + MARCH_ZOOM * Math.min(1, p / 0.16);
    const over = ((global.innerWidth || 915) * (zoom - 1)) / 2;
    const tx = over * (1 - 2 * q);
    march.zoom = zoom;
    march.pan = Number((over - tx).toFixed(1));
    if (els.bgPan) els.bgPan.style.transform = 'translate3d(' + tx.toFixed(1) + 'px,0,0) scale(' + zoom.toFixed(3) + ')';
    march.hop = Math.abs(Math.sin(p * Math.PI * MARCH_HOPS));
    march.fade = p < 0.72 ? 1 : Math.max(0, 1 - (p - 0.72) / 0.28);
    march.acc += sdt;
    while (march.acc >= 0.052) {
      march.acc -= 0.052;
      if (p < 0.88) spawnMarchPuffs();
    }
    if (!march.spawned && p >= 0.68) {
      march.spawned = true;
      waveIndex = march.next;
      buildWaveEnemies(march.next);
      updateHud();
      if (march.boss) {
        const b = WAVES[march.next].enemies.filter(function (e) { return e.boss; })[0];
        showBanner('BOSS ' + heroName((b && b.heroId) || 'char_39'), true);
      } else {
        showBanner('WAVE ' + (march.next + 1), false);
      }
    }
    if (p >= 1) completeMarch();
  }

  function completeMarch() {
    const wasBoss = march.boss;
    march.active = false;
    march.hop = 0; march.fade = 1;
    if (els.view) els.view.classList.remove('is-marching');
    if (els.bgPan) {
      const panEl = els.bgPan;
      panEl.classList.add('is-settling');
      panEl.style.transform = 'translate3d(0,0,0) scale(1)';
      clearTimeout(settleTimer);
      settleTimer = setTimeout(function () { panEl.classList.remove('is-settling'); }, 540);
    }
    phase = 'intro';
    introT = 0.5;
    turnActor = null; turnGap = 0; queue = [];
    pendingClear = false; pendingDefeat = false;
    setSpotlight(null); clearTurnMarker();
    enemies.forEach(function (e) { e.atb = 0; });
    if (wasBoss) {
      screenShake(9, 0.55);
      if (els.view) {
        els.view.classList.add('is-boss-stop');
        later(function () { if (els.view) els.view.classList.remove('is-boss-stop'); }, 760);
      }
    }
  }

  function spawnMarchPuffs() {
    const list = aliveAllies();
    for (let i = 0; i < list.length; i++) {
      const u = list[i];
      const fx = fieldBox.left + (u.curX / 100) * fieldBox.width;
      const fy = fieldBox.top + (u.curY / 100) * fieldBox.height;
      const n = Math.random() < 0.55 ? 2 : 1;
      for (let k = 0; k < n; k++) {
        addFx({
          type: 'puff',
          x: fx + (Math.random() - 0.5) * 22 * buVal,
          y: fy - Math.random() * 4 * buVal,
          r: (3.4 + Math.random() * 3.6) * buVal * Math.max(0.7, u.usc || 1) / 0.7,
          dx: -(12 + Math.random() * 24) * buVal,
          dy: -(3 + Math.random() * 7) * buVal,
          dur: 0.4 + Math.random() * 0.22
        });
        march.puffs++;
      }
    }
  }

  function onDefeat() {
    if (phase === 'result') return;
    endBattle(false);
  }

  function endBattle(victory) {
    if (phase === 'result') return;
    phase = 'result';
    queue = []; turnActor = null; turnGap = 0;
    pendingClear = false; pendingDefeat = false;
    setSpotlight(null); clearTurnMarker();
    paintSkillMatrix(true);
    result = { victory: !!victory };
    pendingResult = { victory: !!victory };
    resultDelayT = victory ? 1.05 : 0.9;
    els.view.classList.remove('is-cinematic');
    lastDrop = 0;
    if (victory) {
      if (!rewardsGiven) {
        rewardsGiven = true;
        /* 상점 버프 — 골드 2배(골드 보상 ×2) · 드랍률 UP(스킬 강화석 드롭 확률 ×2) */
        const bf = shopBuffs();
        lastGoldMul = (bf && bf.gold2x > 0) ? 2 : 1;
        lastDropMul = (bf && bf.dropUp > 0) ? 2 : 1;
        lastGoldGain = REWARD.gold * lastGoldMul;
        try { H.addGold(lastGoldGain); } catch (e) { /* ignore */ }
        try { H.addGems(REWARD.gems); } catch (e) { /* ignore */ }
        // 스킬 강화석 — NO guaranteed drop (10% → 1 or 2 stones · dropUp buff → 20%)
        try { if (SE && typeof SE.grantVictoryDrop === 'function') lastDrop = SE.grantVictoryDrop(null, lastDropMul) || 0; } catch (e) { lastDrop = 0; }
        paintBattleBuffs();
      }
    }
  }

  function showResult(victory) {
    if (!els.result) return;
    els.result.classList.remove('is-victory', 'is-defeat');
    els.result.classList.add(victory ? 'is-victory' : 'is-defeat');
    if (els.resultKicker) els.resultKicker.textContent = victory ? t('battleVictorySub') : t('battleDefeatSub');
    if (els.resultTitle) els.resultTitle.textContent = victory ? t('battleVictory') : t('battleDefeat');
    if (els.retryText) els.retryText.textContent = victory ? t('battleRetry') : t('battleRetryDefeat');
    if (els.rewardGoldText) els.rewardGoldText.textContent = '+' + lastGoldGain;
    if (els.rewardGoldMul) {
      els.rewardGoldMul.hidden = !(victory && lastGoldMul > 1);
      els.rewardGoldMul.textContent = '×' + lastGoldMul;
    }
    if (els.rewardGemText) els.rewardGemText.textContent = '+' + REWARD.gems;
    if (els.rewardStone) {
      const drop = victory ? (lastDrop || 0) : 0;
      els.rewardStone.hidden = !(drop > 0);
      if (els.rewardStoneText) els.rewardStoneText.textContent = drop > 0 ? '+' + drop : '';
    }
    els.result.hidden = false;
    void els.result.offsetWidth;
    els.result.classList.add('is-open');
    if (victory) later(sfxUpgrade, 140);
    else later(sfxBack, 140);
    later(function () { try { if (els.toLobby) els.toLobby.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }, 260);
  }

  function hideResult() {
    if (!els.result) return;
    els.result.classList.remove('is-open');
    els.result.hidden = true;
  }

  function boot() {
    clearTimers();
    fxList.length = 0;
    projectiles.length = 0;
    hitstopT = 0;
    shake = { t: 0, dur: 0, amp: 0, active: false };
    if (els.field) els.field.style.transform = '';
    els.enemies.innerHTML = '';
    if (els.bossbar) els.bossbar.hidden = true;
    result = null; pendingResult = null; rewardsGiven = false; lastDrop = 0;
    lastGoldGain = REWARD.gold; lastGoldMul = 1; lastDropMul = 1; buffPaintT = 0;
    march = { active: false, p: 0, dur: MARCH_DUR, next: 0, pan: 0, zoom: 1, puffs: 0, spawned: false, boss: false, hop: 0, fade: 1, acc: 0 };
    clearTimeout(settleTimer);
    if (els.bgPan) { els.bgPan.classList.remove('is-settling'); els.bgPan.style.transform = 'translate3d(0,0,0) scale(1)'; }
    if (els.view) els.view.classList.remove('is-marching', 'is-boss-stop');
    phase = 'idle'; waveIndex = 0;
    turnActor = null; turnGap = 0; queue = [];
    pendingClear = false; pendingDefeat = false; actionCount = 0;
    speed = 1; auto = false;
    hideResult();
    els.view.classList.remove('is-cinematic', 'is-spot-mild', 'is-spot-strong');
    if (els.skillBanner) els.skillBanner.classList.remove('is-show');
    if (els.banner) els.banner.classList.remove('is-show');
    skillBannerSeq++;
    updateBu();
    resizeCanvas();
    // clear any leftover afterimage ghosts
    const ghosts = els.view.querySelectorAll('.unit-ghost');
    for (let gi = 0; gi < ghosts.length; gi++) { if (ghosts[gi].parentNode) ghosts[gi].parentNode.removeChild(ghosts[gi]); }
    buildAllies();
    if (!allies.length) {
      // no heroes deployed — straight to defeat modal
      phase = 'result'; result = { victory: false };
      showResult(false);
      return;
    }
    buildSkillMatrix();
    updateHud();
    startWave(0);
  }

  function restart() {
    sfxConfirm();
    boot();
  }

  /* ── sequential turn tick (ONE actor at a time, ATB paused while acting) ── */
  function tick(sdt, dt) {
    if (phase === 'intro') {
      introT -= sdt;
      if (introT <= 0) {
        phase = 'combat';
        seedAtb();
      }
      return;
    }
    if (phase === 'transition') {
      advanceMarch(sdt);
      return;
    }
    if (phase === 'result') {
      if (pendingResult) {
        resultDelayT -= dt;
        if (resultDelayT <= 0) {
          const pr = pendingResult; pendingResult = null;
          showResult(pr.victory);
        }
      }
      return;
    }
    if (phase !== 'combat') return;

    // safety: a resolved wave / wipe with no actor left mid-swing
    if (!turnActor && (pendingClear || pendingDefeat)) {
      const pc = pendingClear, pd = pendingDefeat;
      pendingClear = false; pendingDefeat = false;
      if (pd) { onDefeat(); return; }
      if (pc) { onWaveCleared(); return; }
    }

    // 1) a reserved skill whose unit is ALREADY at 100% delay fires first
    //    (never before 100% — that check lives inside tryStartQueued)
    if (!turnActor && queue.length) {
      if (tryStartQueued()) return;
    }

    // 2) breathing beat between turns — ATB stays paused until it elapses
    if (!turnActor && turnGap > 0) {
      turnGap = Math.max(0, turnGap - sdt);
      if (turnGap > 0) return;
    }
    if (turnActor) return;
    if (!aliveEnemies().length || !aliveAllies().length) return;

    // 3) fill every alive unit's ATB gauge (only while the stage is idle)
    const all = allies.concat(enemies);
    for (let i = 0; i < all.length; i++) {
      const u = all[i];
      if (u.dead) continue;
      u.atb += sdt / Math.max(0.2, u.interval);
    }

    // 4) a unit that has just reached 100% and holds a reservation uses it now
    if (queue.length) {
      if (tryStartQueued()) return;
    }
    // 5) the moment a gauge hits 100% → that ONE unit acts
    const next = pickAtbActor();
    if (next) startTurn(next);
  }

  function advanceUnits(sdt) {
    const all = allies.concat(enemies);
    for (let i = 0; i < all.length; i++) {
      const u = all[i];
      if (u.side === 'ally' && !u.dead) {
        u.cd[0] = Math.max(0, u.cd[0] - sdt);
        u.cd[1] = Math.max(0, u.cd[1] - sdt);
      }
      if (u.hurtT > 0) u.hurtT = Math.max(0, u.hurtT - sdt);
      if (u.recoilT > 0) u.recoilT = Math.max(0, u.recoilT - sdt);
      if (u.dead) {
        if (u.falling) {
          u.fallT += sdt;
          if (u.fallT >= 0.95) { u.falling = false; u.el.classList.add('is-gone'); }
        }
        continue;
      }
      const d = u.act;
      if (!d) continue;
      d.t += sdt;
      if (d.hits.length) {
        for (let k = 0; k < d.hits.length; k++) {
          const h = d.hits[k];
          if (!h.done && d.t >= h.at) { h.done = true; runHit(u, d, h); }
        }
      }
      if (d.releases.length) {
        for (let k = 0; k < d.releases.length; k++) {
          const rel = d.releases[k];
          if (!rel.done && d.t >= rel.at) { rel.done = true; spawnFromRelease(u, d, rel); }
        }
      }
      if (d.t >= d.dur) finishAction(u);
    }
  }

  /* ── per-frame visuals ──────────────────────────────────────── */
  function spawnGhost(u, cx, cy) {
    if (!u || !u.spriteEl || !u.el || !u.el.parentNode) return;
    const ghost = document.createElement('div');
    ghost.className = 'unit-ghost ' + u.side;
    ghost.style.setProperty('--usc', (u.usc || 1).toFixed(3));
    ghost.style.left = cx.toFixed(2) + '%';
    ghost.style.top = cy.toFixed(2) + '%';
    ghost.style.zIndex = String(Math.max(1, Math.round(cy * 10) - 1));
    const wrap = document.createElement('div');
    wrap.className = 'unit-body';
    wrap.style.transform = 'scale(' + u.scale.toFixed(3) + ')';
    const sp = document.createElement('div');
    sp.className = 'unit-sprite ' + (u.useSheet ? 'is-sheet' : 'is-standing');
    if (u.useSheet) {
      sp.style.backgroundImage = 'url(' + sheetUrl(u.heroId) + ')';
      sp.style.backgroundPosition = u.spriteEl.style.backgroundPosition;
    } else {
      const img = u.spriteEl.querySelector('img');
      if (img) {
        const im = document.createElement('img');
        im.src = img.getAttribute('src') || '';
        im.alt = ''; im.draggable = false;
        sp.appendChild(im);
      }
    }
    wrap.appendChild(sp);
    ghost.appendChild(wrap);
    u.el.parentNode.appendChild(ghost);
    setTimeout(function () { if (ghost.parentNode) ghost.parentNode.removeChild(ghost); }, 300);
  }

  function paintUnit(u, dt) {
    let x = 0, y = 0, rot = 0, sc = u.scale, sy = u.scale;
    // whole-unit dash offset (field px) — moves pedestal + shadow + body + info as one
    let udx = 0, udy = 0;
    const useSheet = u.useSheet;
    // idle breathing (stopped once fallen)
    const br = u.dead ? 0 : Math.sin(T * 2.2 + u.phase);
    y += br * buVal * (useSheet ? 0.55 : 1.4);
    sy *= 1 + br * 0.006;
    // enemy wave arrival — slide in from the right (staggered per slot)
    if (u.spawn < 1) {
      u.spawn = Math.min(1, u.spawn + dt / 0.56);
      if (u.spawn <= 0) {
        u.el.style.opacity = '0';
        x += fieldBox.width * 0.62;
      } else {
        const sp = easeOut(u.spawn);
        x += (1 - sp) * fieldBox.width * 0.62;
        u.el.style.opacity = Math.min(1, u.spawn * 2.4).toFixed(2);
        sc *= 0.86 + 0.14 * sp;
        sy *= 0.86 + 0.14 * sp;
      }
    }
    // STEP 0.28 · marching transition — alive allies lean +5° and hop in sync
    if (march.active && phase === 'transition' && u.side === 'ally' && !u.dead) {
      const ramp = Math.min(1, march.p / 0.08);
      rot += 5 * ramp * (0.72 + 0.28 * march.fade);
      y -= buVal * 9.6 * march.hop * march.fade;
      x += buVal * 1.8 * (1 - march.fade);
      sy *= 1 + 0.02 * march.hop * march.fade;
    }
    // hit flinch tiny shake
    if (u.hurtT > 0) {
      x += Math.sin(u.hurtT * 70) * buVal * 1.6;
    }
    // knock-back recoil (decays to home)
    if (u.recoilT > 0) {
      const k = Math.max(0, u.recoilT / Math.max(0.01, u.recoilDur));
      x += (u.recoilDir || 0) * buVal * 11 * k * k;
      rot += (u.recoilDir || 0) * -4.5 * k;
    }
    const d = u.act;
    if (!d && u.dead) {
      // faint tween (reaction, not a turn action) then settled fallen pose
      const fp = u.falling ? clamp(u.fallT / 0.95, 0, 1) : 1;
      const fade = easeOut(fp);
      if (useSheet) {
        setFrame(u, fp < 0.32 ? 14 : 15);
        y += buVal * 3 * fade;
      } else {
        rot += 78 * fade;
        y += buVal * 6 * fade;
        x += buVal * 8 * fade;
      }
      u.curX = u.homeX; u.curY = u.homeY;
      if (u._ux !== 0 || u._uy !== 0) {
        u._ux = 0; u._uy = 0;
        u.el.style.setProperty('--udx', '0px'); u.el.style.setProperty('--udy', '0px');
      }
      u.bodyEl.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0) rotate(' + rot.toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ',' + sy.toFixed(3) + ')';
      return;
    }
    let curX = u.homeX, curY = u.homeY;
    if (d) {
      const p = clamp(d.t / d.dur, 0, 1);
      const hitP = d.hitAt > 0 ? d.hitAt / d.dur : 0.5;
      if (d.dash) {
        // melee: dash home → right in front of target → hit → dash back home
        let k;
        const outAt = Math.max(0.05, d.outAt);
        const backAt = Math.max(outAt + 0.05, d.backAt);
        if (d.t < outAt) k = easeOut(clamp(d.t / outAt, 0, 1));
        else if (d.t < backAt) k = 1;
        else k = 1 - easeInOut(clamp((d.t - backAt) / Math.max(0.05, d.dur - backAt), 0, 1));
        curX = u.homeX + (d.destX - u.homeX) * k;
        curY = u.homeY + (d.destY - u.homeY) * k;
        // Dash displacement goes on the WHOLE `.unit` (via --udx/--udy, applied
        // outside the --usc scale in the CSS transform), so pedestal · shadow ·
        // name/HP/ATB bar · body all travel as one piece and the screen-space
        // field-% offset is exact without any /usc correction. Only the jump /
        // lean / recoil bounce stays on `.unit-body` below.
        udx = ((curX - u.homeX) / 100) * fieldBox.width;
        udy = ((curY - u.homeY) / 100) * fieldBox.height;
        // subtle afterimage trail hugging the path behind the real body
        if (d.t < outAt) {
          const frac = d.t / outAt;
          while (d.ghost < GHOST_T.length && frac >= GHOST_T[d.ghost]) {
            spawnGhost(u, curX, curY);
            d.ghost++;
          }
        }
        // body lean + skill2 airborne arc
        if (d.t < outAt) {
          const q = d.t / outAt;
          rot += d.dir * (d.type === 'atk' ? 6.5 : 8.5) * q;
          if (!useSheet) { sc *= 1 + 0.035 * q; sy *= 1 + 0.035 * q; }
          if (d.type === 'skill2') {
            y -= buVal * 26 * Math.sin(Math.PI * q);
            if (!useSheet) rot += d.dir * 8 * Math.sin(Math.PI * q);
          }
        } else if (d.t < backAt) {
          // strike hold: slight forward lean, hit recoil handled by hurt/recoil
          rot += d.dir * (d.type === 'atk' ? 4.5 : 6.5);
        } else {
          const q = clamp((d.t - backAt) / Math.max(0.05, d.dur - backAt), 0, 1);
          rot += d.dir * (d.type === 'atk' ? 4.5 : 6.5) * (1 - q);
          if (d.type === 'skill2') y -= buVal * 14 * Math.sin(Math.PI * q);
        }
      } else if (d.ranged && (d.type === 'atk' || d.type === 'skill1' || d.type === 'skill2')) {
        // ranged: step forward cast hop + settle back
        const rel = d.hitAt;
        const amp = d.type === 'atk' ? 1 : (d.type === 'skill1' ? 1.35 : 1.6);
        if (d.t < rel) {
          const q = clamp(d.t / Math.max(0.05, rel), 0, 1);
          const hop = Math.sin(q * Math.PI);
          x += d.dir * buVal * 15 * amp * hop;
          y -= buVal * 7 * amp * hop;
          if (!useSheet) { rot += d.dir * 3.5 * amp * hop; sc *= 1 + 0.03 * hop; sy *= 1 + 0.03 * hop; }
        } else {
          const q = clamp((d.t - rel) / Math.max(0.05, d.dur - rel), 0, 1);
          const settle = Math.sin((1 - q) * Math.PI) * 0.35;
          x += d.dir * buVal * 15 * amp * settle;
        }
      } else if (d.castStatic) {
        // boss dark cast: rises in place, violet energy gathers (no dash)
        const rel = d.hitAt || 0.6;
        if (d.t < rel) {
          const q = clamp(d.t / Math.max(0.05, rel), 0, 1);
          const hop = Math.sin(q * Math.PI * 0.85);
          y -= buVal * 10 * hop;
          if (!useSheet) { sc *= 1 + 0.05 * hop; sy *= 1 + 0.05 * hop; }
        } else {
          const q = clamp((d.t - rel) / Math.max(0.05, d.dur - rel), 0, 1);
          x += Math.sin(q * Math.PI) * buVal * 5 * d.dir;
        }
      }
    }
    u.curX = curX; u.curY = curY;
    // whole-unit dash offset: the turn ring, pedestal, shadow, sprite and
    // name/HP/ATB info all ride this single transform, so nothing stays behind.
    if (u._ux !== udx || u._uy !== udy) {
      u._ux = udx; u._uy = udy;
      u.el.style.setProperty('--udx', udx.toFixed(2) + 'px');
      u.el.style.setProperty('--udy', udy.toFixed(2) + 'px');
    }
    // dynamic z-order synced to live Y (attacking dasher +4 so it never clips under target)
    const zi = Math.round(curY * 10) + ((d && d.dash) ? 4 : 0);
    if (u._zi !== zi) { u._zi = zi; u.el.style.zIndex = String(zi); }
    // ground shadow rides the unit for the dash (--udx/--udy) and only follows
    // the local body bounce (jump/recoil/spawn) inside the unit box
    if (u.shadowEl) {
      u.shadowEl.style.transform = 'translate(calc(-50% + ' + x.toFixed(2) + 'px), ' + y.toFixed(2) + 'px)';
    }
    u.bodyEl.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0) rotate(' + rot.toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ',' + sy.toFixed(3) + ')';

    // sprite frame
    if (useSheet) {
      let f = 0;
      if (d) {
        const p = clamp(d.t / d.dur, 0, 1);
        if (d.type === 'atk') f = p < 0.34 ? FRAME_ATK[0] : (p < 0.68 ? FRAME_ATK[1] : FRAME_ATK[2]);
        else if (d.type === 'skill1') f = p < 0.24 ? FRAME_SKILL1[0] : (p < 0.5 ? FRAME_SKILL1[1] : (p < 0.78 ? FRAME_SKILL1[2] : FRAME_SKILL1[3]));
        else if (d.type === 'skill2') f = p < 0.22 ? FRAME_SKILL2[0] : (p < 0.5 ? FRAME_SKILL2[1] : (p < 0.82 ? FRAME_SKILL2[2] : FRAME_SKILL2[3]));
      } else if (march.active && phase === 'transition' && u.side === 'ally') {
        f = (Math.floor(march.p * MARCH_HOPS * 2) % 2 + 2) % 2;
      } else {
        f = (Math.floor(T * 2.1 + u.phase) % 2 + 2) % 2;
      }
      setFrame(u, f);
    }
  }

  /* ── canvas VFX ─────────────────────────────────────────────── */
  function centerOf(u) {
    if (!u || !u.bodyEl) return null;
    const r = u.bodyEl.getBoundingClientRect();
    const c = els.canvas.getBoundingClientRect();
    return { x: r.left + r.width / 2 - c.left, y: r.top + r.height * 0.46 - c.top };
  }
  function addFx(o) { o.t = 0; fxList.push(o); }

  function slashAt(tgt, col, dir, heavy) {
    const c = centerOf(tgt);
    if (!c) return;
    addFx({ type: 'slash', x: c.x, y: c.y, dir: dir || 1, col: col, size: buVal * (heavy ? 58 : 42), dur: 0.24, heavy: !!heavy });
  }
  function burstAt(tgt, col, heavy) {
    const c = centerOf(tgt);
    if (!c) return;
    addFx({ type: 'burst', x: c.x, y: c.y, col: col, r0: buVal * 6, r1: buVal * (heavy ? 54 : 34), dur: heavy ? 0.5 : 0.34, sparks: heavy ? 12 : 7, heavy: !!heavy });
  }
  function castGlow(u, col, scale) {
    const c = centerOf(u);
    if (!c) return;
    const k = scale || 1;
    addFx({ type: 'cast', x: c.x, y: c.y + buVal * 16, col: col, r0: buVal * 18 * k, r1: buVal * 64 * k, dur: 0.55 });
  }
  function healFx(tgt) {
    const c = centerOf(tgt);
    if (!c) return;
    addFx({ type: 'heal', x: c.x, y: c.y, dur: 0.62 });
  }

  /* ── flying projectile draw (canvas, additive glow + trail) ── */
  function drawProjectiles() {
    for (let i = 0; i < projectiles.length; i++) {
      const o = projectiles[i];
      const p = clamp(o.t / o.dur, 0, 1);
      const ex = o.x1, ey = o.y1;
      const arc = o.arc || 0;
      function pos(q) {
        const qq = clamp(q, 0, 1);
        return [o.x0 + (ex - o.x0) * qq, o.y0 + (ey - o.y0) * qq - Math.sin(qq * Math.PI) * arc];
      }
      const hd = pos(p);
      const tl = pos(p - 0.16);
      const ang = Math.atan2(hd[1] - tl[1], hd[0] - tl[0]);
      const sz = buVal * (o.size || 1);
      fxCtx.save();
      fxCtx.globalCompositeOperation = 'lighter';
      // trail
      const grad = fxCtx.createLinearGradient(tl[0], tl[1], hd[0], hd[1]);
      grad.addColorStop(0, rgba(o.col.b, 0));
      grad.addColorStop(0.55, rgba(o.col.b, 0.45));
      grad.addColorStop(1, rgba(o.col.a, 0.95));
      fxCtx.strokeStyle = grad;
      fxCtx.lineCap = 'round';
      fxCtx.lineWidth = 5.4 * sz;
      fxCtx.beginPath(); fxCtx.moveTo(tl[0], tl[1]); fxCtx.lineTo(hd[0], hd[1]); fxCtx.stroke();
      fxCtx.lineWidth = 2.0 * sz;
      fxCtx.strokeStyle = rgba(o.col.a, 0.9);
      fxCtx.beginPath(); fxCtx.moveTo((tl[0] + hd[0]) / 2, (tl[1] + hd[1]) / 2); fxCtx.lineTo(hd[0], hd[1]); fxCtx.stroke();
      // glow head
      const gr = fxCtx.createRadialGradient(hd[0], hd[1], 0, hd[0], hd[1], 20 * sz);
      gr.addColorStop(0, rgba(o.col.a, 0.95));
      gr.addColorStop(0.35, rgba(o.col.b, 0.72));
      gr.addColorStop(1, rgba(o.col.c, 0));
      fxCtx.fillStyle = gr;
      fxCtx.beginPath(); fxCtx.arc(hd[0], hd[1], 20 * sz, 0, Math.PI * 2); fxCtx.fill();
      fxCtx.translate(hd[0], hd[1]);
      fxCtx.rotate(ang);
      if (o.style === 'arrow') {
        fxCtx.fillStyle = rgba(o.col.a, 0.98);
        fxCtx.beginPath(); fxCtx.moveTo(12 * sz, 0); fxCtx.lineTo(-6 * sz, 5.5 * sz); fxCtx.lineTo(-2 * sz, 0); fxCtx.lineTo(-6 * sz, -5.5 * sz); fxCtx.closePath(); fxCtx.fill();
        fxCtx.strokeStyle = rgba(o.col.b, 0.9); fxCtx.lineWidth = 2 * sz;
        fxCtx.beginPath(); fxCtx.moveTo(-4 * sz, 0); fxCtx.lineTo(-18 * sz, 0); fxCtx.stroke();
      } else if (o.style === 'fox') {
        fxCtx.fillStyle = rgba(o.col.a, 0.98);
        fxCtx.beginPath(); fxCtx.arc(0, 0, 6.5 * sz, 0, Math.PI * 2); fxCtx.fill();
        fxCtx.fillStyle = rgba(o.col.b, 0.92);
        fxCtx.beginPath(); fxCtx.moveTo(-2 * sz, -4 * sz); fxCtx.lineTo(-8 * sz, -13 * sz); fxCtx.lineTo(2 * sz, -7 * sz); fxCtx.closePath(); fxCtx.fill();
        fxCtx.beginPath(); fxCtx.moveTo(-2 * sz, 4 * sz); fxCtx.lineTo(-8 * sz, 13 * sz); fxCtx.lineTo(2 * sz, 7 * sz); fxCtx.closePath(); fxCtx.fill();
        fxCtx.strokeStyle = rgba(o.col.b, 0.85); fxCtx.lineWidth = 3 * sz;
        fxCtx.beginPath(); fxCtx.moveTo(-8 * sz, 0); fxCtx.quadraticCurveTo(-22 * sz, -9 * sz, -31 * sz, 2 * sz); fxCtx.stroke();
        fxCtx.strokeStyle = rgba(o.col.a, 0.6); fxCtx.lineWidth = 1.6 * sz;
        fxCtx.beginPath(); fxCtx.moveTo(-8 * sz, 0); fxCtx.quadraticCurveTo(-20 * sz, 9 * sz, -27 * sz, -2 * sz); fxCtx.stroke();
      } else if (o.style === 'petal') {
        for (let k = 0; k < 3; k++) {
          fxCtx.save();
          fxCtx.rotate(k * 2.094 + o.t * 14);
          fxCtx.fillStyle = rgba(k % 2 ? o.col.c : o.col.a, 0.95);
          fxCtx.beginPath(); fxCtx.ellipse(7 * sz, 0, 6.5 * sz, 3 * sz, 0, 0, Math.PI * 2); fxCtx.fill();
          fxCtx.restore();
        }
        fxCtx.fillStyle = 'rgba(255,255,255,0.95)';
        fxCtx.beginPath(); fxCtx.arc(0, 0, 3.2 * sz, 0, Math.PI * 2); fxCtx.fill();
      } else {
        fxCtx.fillStyle = rgba(o.col.a, 0.96);
        fxCtx.beginPath(); fxCtx.arc(0, 0, 6.8 * sz, 0, Math.PI * 2); fxCtx.fill();
        fxCtx.strokeStyle = rgba(o.col.b, 0.95); fxCtx.lineWidth = 2.4 * sz;
        fxCtx.beginPath(); fxCtx.arc(0, 0, 9.6 * sz, 0, Math.PI * 2); fxCtx.stroke();
        fxCtx.strokeStyle = rgba(o.col.a, 0.7); fxCtx.lineWidth = 1.4 * sz;
        fxCtx.beginPath(); fxCtx.ellipse(0, 0, 13 * sz, 4.5 * sz, o.t * 10, 0, Math.PI * 2); fxCtx.stroke();
      }
      fxCtx.restore();
    }
  }

  function drawFx() {
    if (!fxCtx) return;
    fxCtx.clearRect(0, 0, canvasW, canvasH);
    if (!fxList.length && !projectiles.length) return;
    fxCtx.save();
    for (let i = 0; i < fxList.length; i++) {
      const o = fxList[i];
      // pre > 0: visual began before spawn · pre < 0: delayed start
      const v = o.t + (o.pre || 0);
      if (v < 0) continue;
      const p = clamp(v / o.dur, 0, 1);
      const a = 1 - p;
      if (o.type === 'slash') {
        fxCtx.save();
        fxCtx.translate(o.x, o.y);
        fxCtx.rotate(o.dir > 0 ? -0.46 : Math.PI + 0.46);
        fxCtx.globalCompositeOperation = 'lighter';
        fxCtx.globalAlpha = Math.min(1, a * 1.25);
        fxCtx.lineCap = 'round';
        const r = o.size * (0.72 + 0.32 * p);
        for (let k = 0; k < 2; k++) {
          fxCtx.beginPath();
          fxCtx.arc(0, 0, r * (1 - k * 0.24), -1.0, 1.0);
          fxCtx.strokeStyle = k ? o.col.a : o.col.b;
          fxCtx.lineWidth = (k ? 2.4 : 6.8) * buVal * (1 - p * 0.55);
          fxCtx.shadowColor = o.col.b;
          fxCtx.shadowBlur = 14 * buVal;
          fxCtx.stroke();
        }
        fxCtx.restore();
      } else if (o.type === 'burst') {
        fxCtx.save();
        fxCtx.translate(o.x, o.y);
        fxCtx.globalCompositeOperation = 'lighter';
        const r = o.r0 + (o.r1 - o.r0) * easeOut(p);
        const g = fxCtx.createRadialGradient(0, 0, 0, 0, 0, r);
        g.addColorStop(0, rgba(o.col.a, 0.9 * a));
        g.addColorStop(0.45, rgba(o.col.b, 0.55 * a));
        g.addColorStop(1, rgba(o.col.c, 0));
        fxCtx.fillStyle = g;
        fxCtx.beginPath(); fxCtx.arc(0, 0, r, 0, Math.PI * 2); fxCtx.fill();
        fxCtx.strokeStyle = rgba(o.col.a, 0.85 * a);
        fxCtx.lineWidth = (o.heavy ? 3.2 : 2.2) * buVal;
        fxCtx.beginPath(); fxCtx.arc(0, 0, r * 0.9, 0, Math.PI * 2); fxCtx.stroke();
        fxCtx.lineCap = 'round';
        for (let s = 0; s < o.sparks; s++) {
          const ang = (s / o.sparks) * Math.PI * 2 + o.dur;
          const r0 = r * 0.55, r1 = r * (1.12 + 0.22 * ((s % 3) / 2));
          fxCtx.strokeStyle = rgba(s % 2 ? o.col.a : o.col.b, 0.8 * a);
          fxCtx.lineWidth = 2 * buVal;
          fxCtx.beginPath();
          fxCtx.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0);
          fxCtx.lineTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
          fxCtx.stroke();
        }
        fxCtx.restore();
      } else if (o.type === 'cast') {
        fxCtx.save();
        fxCtx.translate(o.x, o.y);
        fxCtx.globalCompositeOperation = 'lighter';
        const r = o.r0 + (o.r1 - o.r0) * easeOut(p);
        fxCtx.strokeStyle = rgba(o.col.b, 0.8 * a);
        fxCtx.lineWidth = 3 * buVal;
        fxCtx.beginPath(); fxCtx.ellipse(0, 0, r, r * 0.38, 0, 0, Math.PI * 2); fxCtx.stroke();
        fxCtx.strokeStyle = rgba(o.col.a, 0.55 * a);
        fxCtx.lineWidth = 1.6 * buVal;
        fxCtx.beginPath(); fxCtx.ellipse(0, 0, r * 0.68, r * 0.26, 0, 0, Math.PI * 2); fxCtx.stroke();
        fxCtx.restore();
      } else if (o.type === 'heal') {
        fxCtx.save();
        fxCtx.translate(o.x, o.y);
        fxCtx.globalCompositeOperation = 'lighter';
        // ring
        fxCtx.strokeStyle = 'rgba(150,255,190,' + (0.75 * a).toFixed(3) + ')';
        fxCtx.lineWidth = 2.4 * buVal;
        const rr = buVal * (16 + 40 * easeOut(p));
        fxCtx.beginPath(); fxCtx.ellipse(0, buVal * 14, rr, rr * 0.34, 0, 0, Math.PI * 2); fxCtx.stroke();
        // rising motes
        for (let s = 0; s < 7; s++) {
          const ox = Math.sin(s * 2.1 + o.t * 4) * buVal * 16;
          const yy = -p * buVal * (38 + (s % 3) * 10) - (s * 3);
          fxCtx.fillStyle = 'rgba(170,255,205,' + (0.85 * a).toFixed(3) + ')';
          fxCtx.beginPath(); fxCtx.arc(ox * (1 - p * 0.3), yy, (2.4 - (s % 2) * 0.7) * buVal, 0, Math.PI * 2); fxCtx.fill();
        }
        fxCtx.restore();
      } else if (o.type === 'pillar') {
        /* 유키히메 fire — falling fox-fire pillar + glowing ground rings */
        fxCtx.save();
        fxCtx.translate(o.x, o.y);
        fxCtx.globalCompositeOperation = 'lighter';
        const topY = -o.len;
        const wp = clamp(p * 3.4, 0, 1);
        const w = o.w * (0.3 + 0.7 * easeOut(wp));
        const al = a * Math.min(1, p * 14);
        const lg = fxCtx.createLinearGradient(0, topY, 0, 0);
        lg.addColorStop(0, rgba(o.col.a, 0));
        lg.addColorStop(0.22, rgba(o.col.b, 0.5 * al));
        lg.addColorStop(0.68, rgba(o.col.a, 0.9 * al));
        lg.addColorStop(1, rgba(o.col.c, 0.92 * al));
        fxCtx.fillStyle = lg;
        fxCtx.beginPath();
        fxCtx.moveTo(-w * 0.42, topY); fxCtx.lineTo(w * 0.42, topY);
        fxCtx.lineTo(w * 0.86, 0); fxCtx.lineTo(-w * 0.86, 0);
        fxCtx.closePath(); fxCtx.fill();
        fxCtx.fillStyle = 'rgba(255,246,224,' + (0.7 * al).toFixed(3) + ')';
        fxCtx.fillRect(-w * 0.13, topY, w * 0.26, -topY);
        for (let k = 0; k < 2; k++) {
          const q = clamp(p * 1.4 - k * 0.2, 0, 1);
          if (q <= 0) continue;
          const rr = o.r * (0.22 + 1.0 * easeOut(q));
          fxCtx.strokeStyle = rgba(k ? o.col.a : o.col.b, (1 - q) * 0.92 * al);
          fxCtx.lineWidth = (k ? 2 : 3.6) * buVal;
          fxCtx.beginPath(); fxCtx.ellipse(0, 0, rr, rr * 0.34, 0, 0, Math.PI * 2); fxCtx.stroke();
        }
        for (let s = 0; s < 8; s++) {
          const sd = s * 1.73 + 0.4;
          const xx = Math.sin(sd * 3.1 + p * 2.2) * w * 0.62;
          const yy = -o.len * (0.1 + 0.82 * ((p * 1.2 + s * 0.13) % 1));
          fxCtx.fillStyle = rgba(s % 2 ? o.col.a : o.col.b, 0.88 * al);
          fxCtx.beginPath(); fxCtx.arc(xx, yy, (2.8 - (s % 2) * 0.9) * buVal, 0, Math.PI * 2); fxCtx.fill();
        }
        fxCtx.restore();
      } else if (o.type === 'petals') {
        /* 세레나 light — sweeping sakura petal storm */
        fxCtx.save();
        fxCtx.translate(o.x, o.y);
        fxCtx.globalCompositeOperation = 'lighter';
        for (let k = 0; k < 3; k++) {
          const q = clamp(p * 1.12 - k * 0.12, 0, 1);
          if (q <= 0) continue;
          const rr = o.r * (0.32 + 0.78 * easeOut(q));
          fxCtx.strokeStyle = rgba(k % 2 ? o.col.a : o.col.c, (1 - q) * 0.5 * (1 - p * 0.45));
          fxCtx.lineWidth = 2.2 * buVal;
          fxCtx.beginPath(); fxCtx.ellipse(0, 0, rr, rr * 0.5, -0.22 + k * 0.2, 0, Math.PI * 2); fxCtx.stroke();
        }
        const N = 36;
        for (let s = 0; s < N; s++) {
          const sd = s * 0.37;
          const life = clamp(p * 1.32 - (s % 6) * 0.04, 0, 1);
          if (life <= 0) continue;
          const ang = sd * 6.28 + life * 5.6 + Math.sin(sd * 9 + life * 2) * 0.8;
          const rad = o.r * (0.2 + 0.86 * ((sd * 3.7) % 1)) * (0.55 + 0.45 * easeOut(life));
          const px = Math.cos(ang) * rad - o.r * 0.16 * life;
          const py = Math.sin(ang) * rad * 0.5 - life * o.r * 0.15;
          const sz = (3.5 + ((s * 7) % 5) * 0.6) * buVal;
          fxCtx.save();
          fxCtx.translate(px, py);
          fxCtx.rotate(ang + life * 9);
          fxCtx.globalAlpha = (1 - life * 0.82) * 0.95;
          fxCtx.fillStyle = s % 3 === 0 ? '#fff5e2' : (s % 3 === 1 ? rgba(o.col.c, 0.95) : rgba(o.col.b, 0.92));
          fxCtx.beginPath(); fxCtx.ellipse(0, 0, sz, sz * 0.46, 0, 0, Math.PI * 2); fxCtx.fill();
          fxCtx.restore();
        }
        const pg = fxCtx.createRadialGradient(0, 0, 0, 0, 0, o.r * 1.1);
        pg.addColorStop(0, rgba(o.col.a, 0.3 * a));
        pg.addColorStop(0.55, rgba(o.col.c, 0.16 * a));
        pg.addColorStop(1, rgba(o.col.c, 0));
        fxCtx.fillStyle = pg;
        fxCtx.beginPath(); fxCtx.arc(0, 0, o.r * 1.1, 0, Math.PI * 2); fxCtx.fill();
        fxCtx.restore();
      } else if (o.type === 'arrows') {
        /* 피오나 wind archer — crisp multi-arrow wind barrage volley */
        fxCtx.save();
        fxCtx.globalCompositeOperation = 'lighter';
        fxCtx.lineCap = 'round';
        const n = o.count || 6;
        for (let s = 0; s < n; s++) {
          const q = (v - s * o.gap) / o.travel;
          if (q < 0 || q > 1) continue;
          const tgt = o.targets[s % o.targets.length];
          const midx = (o.x0 + tgt.x) / 2;
          const midy = (o.y0 + tgt.y) / 2 - (o.arc || 0) * (0.6 + (s % 3) * 0.2);
          const x = (1 - q) * (1 - q) * o.x0 + 2 * (1 - q) * q * midx + q * q * tgt.x;
          const y = (1 - q) * (1 - q) * o.y0 + 2 * (1 - q) * q * midy + q * q * tgt.y;
          const q2 = Math.max(0, q - 0.16);
          const x2 = (1 - q2) * (1 - q2) * o.x0 + 2 * (1 - q2) * q2 * midx + q2 * q2 * tgt.x;
          const y2 = (1 - q2) * (1 - q2) * o.y0 + 2 * (1 - q2) * q2 * midy + q2 * q2 * tgt.y;
          const ang = Math.atan2(y - y2, x - x2);
          const fade = q > 0.84 ? (1 - q) / 0.16 : 1;
          fxCtx.strokeStyle = rgba(o.col.b, 0.55 * fade);
          fxCtx.lineWidth = 3.2 * buVal;
          fxCtx.beginPath(); fxCtx.moveTo(x2, y2); fxCtx.lineTo(x, y); fxCtx.stroke();
          fxCtx.save();
          fxCtx.translate(x, y); fxCtx.rotate(ang);
          fxCtx.strokeStyle = rgba(o.col.a, 0.96 * fade);
          fxCtx.lineWidth = 2.2 * buVal;
          fxCtx.beginPath(); fxCtx.moveTo(-22 * buVal, 0); fxCtx.lineTo(4 * buVal, 0); fxCtx.stroke();
          fxCtx.fillStyle = 'rgba(255,255,255,' + (0.98 * fade).toFixed(3) + ')';
          fxCtx.beginPath(); fxCtx.moveTo(13 * buVal, 0); fxCtx.lineTo(1 * buVal, 5.2 * buVal); fxCtx.lineTo(1 * buVal, -5.2 * buVal); fxCtx.closePath(); fxCtx.fill();
          fxCtx.fillStyle = rgba(o.col.b, 0.88 * fade);
          fxCtx.beginPath(); fxCtx.moveTo(-22 * buVal, 0); fxCtx.lineTo(-15 * buVal, -4.2 * buVal); fxCtx.lineTo(-13 * buVal, 0); fxCtx.lineTo(-15 * buVal, 4.2 * buVal); fxCtx.closePath(); fxCtx.fill();
          fxCtx.restore();
        }
        fxCtx.restore();
      } else if (o.type === 'lightning') {
        /* boss 모르트 — dark lightning bolt from the sky */
        fxCtx.save();
        fxCtx.globalCompositeOperation = 'lighter';
        const flick = 0.74 + 0.26 * Math.sin(v * 62 + (o.seed || 0));
        const al = a * flick;
        const topY = o.y - o.len;
        fxCtx.lineCap = 'round'; fxCtx.lineJoin = 'round';
        for (let pass = 0; pass < 2; pass++) {
          fxCtx.strokeStyle = pass ? 'rgba(255,240,255,' + (0.95 * al).toFixed(3) + ')' : rgba(o.col.b, 0.78 * al);
          fxCtx.lineWidth = (pass ? 2.2 : 7) * buVal;
          fxCtx.shadowColor = rgba(o.col.b, 0.9);
          fxCtx.shadowBlur = (pass ? 8 : 18) * buVal;
          fxCtx.beginPath();
          fxCtx.moveTo(o.x + Math.sin((o.seed || 0) + 1.3) * o.jag * 0.5, topY);
          for (let k = 1; k <= 6; k++) {
            const q = k / 6;
            const jag = k === 6 ? 0 : Math.sin((o.seed || 0) * 7.3 + k * 9.1 + Math.floor(v * 38)) * o.jag;
            fxCtx.lineTo(o.x + jag, topY + (o.y - topY) * q);
          }
          fxCtx.stroke();
        }
        fxCtx.shadowBlur = 0;
        const rr = o.r * (0.35 + 0.85 * easeOut(p));
        const gr = fxCtx.createRadialGradient(o.x, o.y, 0, o.x, o.y, rr);
        gr.addColorStop(0, rgba(o.col.a, 0.9 * a));
        gr.addColorStop(0.5, rgba(o.col.b, 0.5 * a));
        gr.addColorStop(1, rgba(o.col.c, 0));
        fxCtx.fillStyle = gr;
        fxCtx.beginPath(); fxCtx.arc(o.x, o.y, rr, 0, Math.PI * 2); fxCtx.fill();
        fxCtx.strokeStyle = rgba(o.col.a, 0.85 * a);
        fxCtx.lineWidth = 2.6 * buVal;
        fxCtx.beginPath(); fxCtx.ellipse(o.x, o.y, rr, rr * 0.4, 0, 0, Math.PI * 2); fxCtx.stroke();
        fxCtx.restore();
      } else if (o.type === 'puff') {
        /* marching snow / dust puff kicked up behind the feet */
        const e = easeOut(p);
        const px = o.x + o.dx * e, py = o.y + o.dy * e;
        const rr = o.r * (0.62 + 1.55 * e);
        const al = (1 - p) * 0.66;
        const g = fxCtx.createRadialGradient(px, py, 0, px, py, rr);
        g.addColorStop(0, 'rgba(255,255,255,' + (al * 0.95).toFixed(3) + ')');
        g.addColorStop(0.5, 'rgba(228,240,255,' + (al * 0.52).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(214,232,255,0)');
        fxCtx.fillStyle = g;
        fxCtx.beginPath(); fxCtx.arc(px, py, rr, 0, Math.PI * 2); fxCtx.fill();
      } else if (o.type === 'shockwave') {
        /* boss violet shockwave ring sweeping the whole stage */
        fxCtx.save();
        fxCtx.translate(o.x, o.y);
        fxCtx.globalCompositeOperation = 'lighter';
        for (let k = 0; k < 3; k++) {
          const q = clamp(p * 1.15 - k * 0.1, 0, 1);
          if (q <= 0) continue;
          const rr = o.r0 + (o.r1 - o.r0) * easeOut(q);
          fxCtx.strokeStyle = rgba(k === 1 ? o.col.a : o.col.b, (1 - q) * 0.85);
          fxCtx.lineWidth = (k === 1 ? 1.8 : 4.2) * buVal * (1 - q * 0.35);
          fxCtx.beginPath(); fxCtx.ellipse(0, 0, rr, rr * 0.36, 0, 0, Math.PI * 2); fxCtx.stroke();
        }
        const sg = fxCtx.createRadialGradient(0, 0, 0, 0, 0, o.r0 * 4 + o.r1 * 0.35 * easeOut(p));
        sg.addColorStop(0, rgba(o.col.a, 0.35 * a));
        sg.addColorStop(1, rgba(o.col.c, 0));
        fxCtx.fillStyle = sg;
        fxCtx.beginPath(); fxCtx.ellipse(0, 0, o.r0 * 4 + o.r1 * 0.35 * easeOut(p), (o.r0 * 4 + o.r1 * 0.35 * easeOut(p)) * 0.36, 0, 0, Math.PI * 2); fxCtx.fill();
        fxCtx.restore();
      }
    }
    fxCtx.restore();
    fxCtx.save();
    drawProjectiles();
    fxCtx.restore();
  }

  /* ── damage popups (DOM) — ONE centered stream per action ──── */
  function clearPopups() {
    if (els.popups) els.popups.innerHTML = '';
  }
  function popup(u, text, kind) {
    if (!els.popups || !u.bodyEl) return;
    const fr = els.field.getBoundingClientRect();
    const r = u.bodyEl.getBoundingClientRect();
    const x = r.left + r.width / 2 - fr.left;
    let y = r.top + r.height * 0.24 - fr.top;
    // start clearly ABOVE the name + HP bar (unit-info sits on top of the unit box)
    // so a damage number never overlaps the target's HP bar.
    const infoEl = u.el ? u.el.querySelector('.unit-info') : null;
    if (infoEl) {
      const ir = infoEl.getBoundingClientRect();
      if (ir.height > 0) y = (ir.top - fr.top) - 11 * buVal;
    }
    const el = document.createElement('span');
    el.className = 'dmg-pop' + (kind === 'crit' ? ' is-crit' : kind === 'heal' ? ' is-heal' : kind === 'hurt' ? ' is-hurt' : '');
    el.textContent = text;
    el.style.left = x.toFixed(1) + 'px';
    el.style.top = y.toFixed(1) + 'px';
    els.popups.appendChild(el);
    later(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 920);
  }

  /* ── synthesized impact SFX (soft thump + slash, via audio.js bus) ── */
  function synthHit(kind) {
    try {
      if (!Audio || !Audio._ready || !Audio._ready()) return;
      const now = (global.performance && performance.now ? performance.now() : Date.now()) / 1000;
      if (now - lastHitSfx < 0.055) return;
      lastHitSfx = now;
      const ctx = Audio.ctx, bus = Audio.sfxBus;
      if (!ctx || !bus) return;
      const t0 = ctx.currentTime + 0.004;
      const crit = kind === 'crit';
      const o = ctx.createOscillator();
      o.type = crit ? 'sawtooth' : 'sine';
      o.frequency.setValueAtTime(crit ? 170 : (kind === 'skill' ? 145 : 112), t0);
      o.frequency.exponentialRampToValueAtTime(42, t0 + (crit ? 0.22 : 0.15));
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(crit ? 0.36 : 0.22, t0 + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + (crit ? 0.34 : 0.19));
      o.connect(g); g.connect(bus);
      o.start(t0); o.stop(t0 + (crit ? 0.4 : 0.24));
      const nb = Audio._noiseBuf;
      if (nb) {
        const src = ctx.createBufferSource();
        src.buffer = nb;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = crit ? 2500 : (kind === 'skill' ? 2100 : 1700);
        bp.Q.value = 0.9;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.0001, t0);
        ng.gain.linearRampToValueAtTime(crit ? 0.26 : 0.14, t0 + 0.004);
        ng.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.13);
        src.connect(bp); bp.connect(ng); ng.connect(bus);
        src.start(t0); src.stop(t0 + 0.17);
      }
    } catch (e) { /* ignore */ }
  }

  function screenShake(amp, dur) {
    if (!shake.active || amp >= shake.amp * (1 - shake.t / Math.max(0.01, shake.dur))) {
      shake = { t: 0, dur: dur, amp: amp, active: true };
    }
  }

  /* ── main loop ──────────────────────────────────────────────── */
  function loop(ts) {
    if (!isOpen) { rafId = 0; return; }
    if (document.hidden) { rafId = 0; return; }
    rafId = requestAnimationFrame(loop);
    if (!lastTs) lastTs = ts;
    let dt = (ts - lastTs) / 1000;
    lastTs = ts;
    if (dt > 0.1) dt = 0.1;
    if (dt < 0) dt = 0;
    T += dt;
    let sdt = dt * ((phase === 'combat' || phase === 'transition') ? speed : 1);
    // hitstop micro-pause (crits/skills/heavy melee impact) — freezes combat sim only
    if (hitstopT > 0) {
      const hs = dt * (phase === 'combat' ? speed : 1);
      hitstopT = Math.max(0, hitstopT - hs);
      sdt = 0;
    }

    // screen shake on the field
    if (shake.active) {
      shake.t += dt;
      if (shake.t >= shake.dur) {
        shake.active = false;
        if (els.field) els.field.style.transform = '';
      } else {
        const k = 1 - shake.t / shake.dur;
        const ox = Math.sin(shake.t * 96) * shake.amp * buVal * k;
        const oy = Math.cos(shake.t * 73) * shake.amp * buVal * 0.55 * k;
        if (els.field) els.field.style.transform = 'translate3d(' + ox.toFixed(2) + 'px,' + oy.toFixed(2) + 'px,0)';
      }
    }

    advanceUnits(sdt);
    advanceProjectiles(sdt);
    tick(sdt, dt);

    const all = allies.concat(enemies);
    for (let i = 0; i < all.length; i++) paintUnit(all[i], dt);

    // fx
    for (let i = fxList.length - 1; i >= 0; i--) {
      fxList[i].t += dt;
      if (fxList[i].t + (fxList[i].pre || 0) >= fxList[i].dur) fxList.splice(i, 1);
    }
    drawFx();

    // skill matrix cooldown + unit ATB gauge paint (~15 fps)
    barPaintT += dt;
    if (barPaintT >= 0.066) { barPaintT = 0; paintSkillMatrix(false); paintAtb(); }
    // battle HUD buff badge countdown (~2 fps)
    buffPaintT += dt;
    if (buffPaintT >= 0.5) { buffPaintT = 0; paintBattleBuffs(); }
  }

  function paintAtb() {
    const all = allies.concat(enemies);
    for (let i = 0; i < all.length; i++) {
      const u = all[i];
      if (!u.atbFillEl) continue;
      const q = u.dead ? 0 : clamp(u.atb, 0, 1);
      const pct = Math.round(q * 100);
      if (u.atbShown === pct) continue;
      u.atbShown = pct;
      u.atbFillEl.style.width = pct + '%';
      if (u.el) u.el.classList.toggle('is-atb-full', !u.dead && u.atb >= 1);
    }
  }

  function startLoop() {
    if (rafId) return;
    lastTs = 0;
    rafId = requestAnimationFrame(loop);
  }
  function stopLoop() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
  }
  function onVisibility() {
    if (!isOpen) return;
    if (document.hidden) stopLoop();
    else startLoop();
  }

  /* ── manual skill queue from the 5×2 matrix ─────────────────── */
  function tryQueueSkill(idx, slot) {
    if (phase !== 'combat') return;
    const u = allies[idx];
    if (!u || u.dead) return;
    if (!aliveEnemies().length) { sfxClick(); return; }
    const qi = queueIndexOf(u, slot);
    if (qi >= 0) {
      // tapping the same cell again cancels that reservation and renumbers the rest
      queue.splice(qi, 1);
      sfxBack();
      paintSkillMatrix(true);
      return;
    }
    if (u.cd[slot - 1] > 0.05) { sfxClick(); return; }
    if (queue.length >= QUEUE_MAX) { sfxClick(); return; }
    queue.push({ unit: u, slot: slot });
    sfxSelect();
    paintSkillMatrix(true);
    // Immediate cast ONLY when this unit's delay gauge is already 100% (>= 1.0),
    // cooldown is done and it is not attacking/casting right now. Below 100% it
    // stays as a reservation (예약 · NEXT badge) until the gauge fills up.
    if (!turnActor && !u.act && u.atb >= 1 - 1e-6 && u.cd[slot - 1] <= 0.05) {
      tryStartQueued();
    }
    return;
  }

  /* ── language refresh ───────────────────────────────────────── */
  function refreshLang() {
    allies.concat(enemies).forEach(function (u) {
      u.name = heroName(u.heroId);
      if (u.nameEl) u.nameEl.textContent = u.name;
    });
    updateHud();
    refreshSkillLabels();
    if (result && els.result && !els.result.hidden) {
      showResult(result.victory);
    }
  }

  /* ── open / close ───────────────────────────────────────────── */
  function open(stage) {
    if (isOpen) return;
    if (!bound) init();
    isOpen = true;
    token++;
    T = 0;
    stageNo = normalizeStage(stage);
    applyBackdrop(stageNo);
    updateBu();
    resizeCanvas();
    phase = 'idle';
    updateHud();
    els.view.removeAttribute('inert');
    try { els.view.inert = false; } catch (e) { /* ignore */ }
    els.view.setAttribute('aria-hidden', 'false');
    void els.view.offsetWidth;
    els.view.classList.add('is-open');
    if (els.lobbyFrame) {
      els.lobbyFrame.setAttribute('inert', '');
      try { els.lobbyFrame.inert = true; } catch (e) { /* ignore */ }
    }
    document.body.classList.add('battle-open');
    syncMotion();
    startLoop();
    const myToken = token;
    preloadNeeded().then(function () {
      if (!isOpen || token !== myToken) return;
      boot();
    });
  }

  function close(immediate) {
    if (!isOpen) return;
    isOpen = false;
    token++;
    stopLoop();
    clearTimers();
    hideResult();
    els.view.classList.remove('is-open', 'is-cinematic', 'is-spot-mild', 'is-spot-strong');
    els.view.setAttribute('aria-hidden', 'true');
    els.view.setAttribute('inert', '');
    try { els.view.inert = true; } catch (e) { /* ignore */ }
    if (els.lobbyFrame) {
      els.lobbyFrame.removeAttribute('inert');
      try { els.lobbyFrame.inert = false; } catch (e) { /* ignore */ }
    }
    document.body.classList.remove('battle-open');
    syncMotion();
    if (!immediate) {
      try { const btn = $('btnAdventure'); if (btn) btn.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
    }
  }

  /* ── init / bindings ────────────────────────────────────────── */
  function init() {
    if (bound) return;
    bound = true;
    els = {
      view: $('battleView'),
      stage: $('battleStage'),
      field: $('battleField'),
      allies: $('battleAllies'),
      enemies: $('battleEnemies'),
      popups: $('battlePopups'),
      canvas: $('battleFx'),
      back: $('battleBack'),
      stageNo: $('battleStageNo'),
      waveLabel: $('battleWaveLabel'),
      bossbar: $('battleBossBar'),
      bossName: $('battleBossName'),
      bossFill: $('battleBossFill'),
      buffs: $('battleBuffs'),
      bgPan: $('battleBgPan'),
      speed: $('battleSpeed'),
      speedText: $('battleSpeedText'),
      auto: $('battleAuto'),
      autoText: $('battleAutoText'),
      banner: $('battleBanner'),
      bannerText: $('battleBannerText'),
      skillBanner: $('battleSkillBanner'),
      skillBannerHero: $('battleSkillBannerHero'),
      skillBannerName: $('battleSkillBannerName'),
      skills: $('battleSkills'),
      result: $('battleResult'),
      resultKicker: $('battleResultKicker'),
      resultTitle: $('battleResultTitle'),
      rewardGoldText: $('battleRewardGoldText'),
      rewardGoldMul: $('battleRewardGoldMul'),
      rewardGemText: $('battleRewardGemText'),
      rewardStone: $('battleRewardStone'),
      rewardStoneText: $('battleRewardStoneText'),
      toLobby: $('battleToLobby'),
      retry: $('battleRetry'),
      retryText: $('battleRetryText'),
      lobbyFrame: $('lobbyFrame')
    };
    if (!els.view) return;

    if (els.back) els.back.addEventListener('click', function () { sfxBack(); close(); });
    if (els.speed) els.speed.addEventListener('click', function () {
      speed = speed === 1 ? 2 : 1;
      sfxClick();
      updateHud();
    });
    if (els.auto) els.auto.addEventListener('click', function () {
      auto = !auto;
      sfxSelect();
      updateHud();
      paintSkillMatrix(true);
    });
    if (els.skills) els.skills.addEventListener('click', function (e) {
      const cell = e.target.closest ? e.target.closest('.bskillcell') : null;
      if (!cell || cell.disabled) return;
      const idx = parseInt(cell.getAttribute('data-idx'), 10);
      const slot = parseInt(cell.getAttribute('data-slot'), 10);
      if (!isNaN(idx) && (slot === 1 || slot === 2)) tryQueueSkill(idx, slot);
    });
    if (els.toLobby) els.toLobby.addEventListener('click', function () { sfxConfirm(); close(); });
    if (els.retry) els.retry.addEventListener('click', function () { restart(); });

    document.addEventListener('keydown', function (e) {
      if (!isOpen) return;
      if (e.key === 'Escape') { e.preventDefault(); sfxBack(); close(); }
    });
    document.addEventListener('veldrin:lang', function () { if (isOpen) refreshLang(); });
    document.addEventListener('visibilitychange', onVisibility);
    global.addEventListener('resize', function () {
      if (!isOpen) return;
      updateBu();
      resizeCanvas();
    });
    global.addEventListener('orientationchange', function () {
      if (!isOpen) return;
      updateBu();
      resizeCanvas();
    });
  }

  global.VeldrinBattle = {
    open: open,
    close: close,
    restart: function () { if (isOpen) restart(); },
    backdropFor: backdropFor,
    get stage() { return stageNo; },
    get isOpen() { return isOpen; },
    getState: function () {
      function snap(u) {
        return {
          id: u.heroId, name: u.name, side: u.side, boss: !!u.isBoss, sheet: !!u.useSheet, ranged: isRangedUnit(u),
          hp: Math.round(u.hp), maxHp: u.maxHp, atk: u.atk, def: u.def,
          dead: !!u.dead, act: u.act ? u.act.type : null,
          falling: !!u.falling,
          atb: Number(clamp(u.dead ? 0 : u.atb, 0, 2).toFixed(3)),
          isTurn: u === turnActor,
          cd: [Number(u.cd[0].toFixed(2)), Number(u.cd[1].toFixed(2))],
          cdMax: [Number(u.cdMax[0].toFixed(2)), Number(u.cdMax[1].toFixed(2))],
          slot: u.slot, row: u.row, col: u.col, rarity: u.rarity, usc: u.usc,
          skBonus: [u.skBonus ? u.skBonus[0] : 0, u.skBonus ? u.skBonus[1] : 0],
          x: Number(u.curX.toFixed(2)), y: Number(u.curY.toFixed(2)),
          homeX: u.homeX, homeY: u.homeY, role: u.role, element: u.element,
          dash: !!(u.act && u.act.dash), destX: u.act && u.act.dash ? u.act.destX : null,
          actT: u.act ? Number(u.act.t.toFixed(3)) : null, hitAt: u.act ? u.act.hitAt : null,
          active: !!(u.act && (u.act.type === 'atk' || u.act.type === 'skill1' || u.act.type === 'skill2'))
        };
      }
      const allUnits = allies.concat(enemies);
      const activeActors = [];
      for (let i = 0; i < allUnits.length; i++) { if (allUnits[i].act && (allUnits[i].act.type === 'atk' || allUnits[i].act.type === 'skill1' || allUnits[i].act.type === 'skill2')) activeActors.push(allUnits[i].side + ':' + allUnits[i].heroId + ':' + allUnits[i].act.type); }
      return {
        open: isOpen, phase: phase, wave: waveIndex + 1, maxWave: MAX_WAVES,
        stage: stageNo, backdrop: backdropFor(stageNo) ? backdropFor(stageNo).key : 'default',
        speed: speed, auto: auto,
        turnActor: turnActor ? { side: turnActor.side, id: turnActor.heroId, type: turnActor.act ? turnActor.act.type : null } : null,
        activeActorsCount: activeActors.length,
        activeActors: activeActors,
        turnGap: Number(turnGap.toFixed(3)),
        actionCount: actionCount,
        queued: queue.map(function (q) { return { id: q.unit.heroId, idx: allies.indexOf(q.unit), slot: q.slot, atb: Number(clamp(q.unit.atb, 0, 2).toFixed(3)) }; }),
        spotlight: els.view ? (els.view.classList.contains('is-spot-strong') ? 'strong' : (els.view.classList.contains('is-spot-mild') ? 'mild' : 'none')) : 'none',
        result: result ? { victory: result.victory } : null,
        rewardsGiven: rewardsGiven,
        lastDrop: lastDrop,
        lastGoldGain: lastGoldGain,
        lastGoldMul: lastGoldMul,
        lastDropMul: lastDropMul,
        buffs: shopBuffs(),
        stones: SE ? SE.getStones() : 0,
        march: {
          active: !!march.active, p: Number(march.p.toFixed(3)), pan: march.pan,
          zoom: Number(march.zoom.toFixed(3)), puffs: march.puffs, spawned: !!march.spawned,
          boss: !!march.boss, hop: Number(march.hop.toFixed(3)), fade: Number(march.fade.toFixed(3))
        },
        hitstop: Number(hitstopT.toFixed(3)),
        projectiles: projectiles.map(function (o) {
          return { style: o.style, kind: o.kind, crit: !!o.crit, t: Number(o.t.toFixed(3)), dur: Number(o.dur.toFixed(3)), size: o.size,
            x0: Math.round(o.x0), y0: Math.round(o.y0), x1: Math.round(o.x1), y1: Math.round(o.y1) };
        }),
        allies: allies.map(snap),
        enemies: enemies.map(snap)
      };
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
