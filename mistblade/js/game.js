/* =====================================================================
   Mistblade M1 — vertical anime-fantasy idle exploration RPG
   Canvas 2D world + frosted-glass DOM HUD. Zero external dependencies.
   ===================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ *
   *  Helpers
   * ------------------------------------------------------------------ */
  const $ = (id) => document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rand = (a, b) => a + Math.random() * (b - a);
  const randi = (a, b) => Math.floor(rand(a, b + 1));
  const easeOut = (t) => 1 - (1 - t) * (1 - t);
  const easeIn = (t) => t * t;
  const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const TAU = Math.PI * 2;
  const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
  const fmt = (n) => I18N.fmt(n);
  const t = (k, v) => I18N.t(k, v);

  const FONT = '"Segoe UI", Roboto, "Helvetica Neue", Arial, "Liberation Sans", "Noto Sans KR", "Noto Sans CJK KR", "Noto Sans JP", "Noto Sans CJK JP", "Noto Sans TC", "Noto Sans CJK TC", "Malgun Gothic", sans-serif';

  /* ------------------------------------------------------------------ *
   *  Icons (inline SVG)
   * ------------------------------------------------------------------ */
  function spiralPath(turns, r0, r1, steps) {
    let d = '';
    for (let i = 0; i <= steps; i++) {
      const p = i / steps, a = p * turns * TAU - Math.PI / 2, r = r0 + (r1 - r0) * p;
      d += (i ? 'L' : 'M') + (12 + r * Math.cos(a)).toFixed(2) + ' ' + (12 + r * Math.sin(a)).toFixed(2);
    }
    return d;
  }
  const ICONS = {
    vortex: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="${spiralPath(1.7, 0.9, 8.8, 40)}"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/></svg>`,
    frost: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 2v20M3.2 7l17.6 10M20.8 7L3.2 17"/><path d="M12 6.4L9.8 4.2M12 6.4l2.2-2.2M12 17.6l-2.2 2.2M12 17.6l2.2 2.2M7.4 9.4l-3-.5M7.4 14.6l-3 .5M16.6 9.4l3-.5M16.6 14.6l3 .5"/></svg>`,
    slash: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.2 2.8c-.6 7.4-3.9 13.2-9.6 16.6-2.3 1.4-4.9 2.1-7.2 2.1 1.3-2.4 2.2-4.6 2.9-7C8.8 8.9 14.2 4.4 21.2 2.8z"/><path d="M5.6 19.2c3.8-5.2 8.6-9.3 13.4-12.2" stroke="#06233f" stroke-width="1.3" stroke-linecap="round" fill="none" opacity=".45"/></svg>`,
    star: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1.6c.9 5.2 3.8 8.1 9 9-5.2.9-8.1 3.8-9 9-.9-5.2-3.8-8.1-9-9 5.2-.9 8.1-3.8 9-9z"/><path d="M19.3 15.2c.35 2 1.45 3.1 3.5 3.5-2.05.4-3.15 1.5-3.5 3.5-.35-2-1.45-3.1-3.5-3.5 2.05-.4 3.15-1.5 3.5-3.5z" opacity=".85"/><path d="M4.6 1.4c.3 1.7 1.2 2.6 2.9 2.9-1.7.3-2.6 1.2-2.9 2.9-.3-1.7-1.2-2.6-2.9-2.9 1.7-.3 2.6-1.2 2.9-2.9z" opacity=".85"/></svg>`,
    fang: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.5 3c0 7.5 2.2 13.5 7.5 18 5.3-4.5 7.5-10.5 7.5-18-2.2 2.3-4.7 3.4-7.5 3.4S6.7 5.3 4.5 3z" opacity=".92"/><path d="M8.2 8.8l1.2 6.2 2.6-2.4v5.2l2.6-5.2 1.2-3.8-3.8 1.2-3.8-1.2z" fill="#06233f" opacity=".55"/></svg>`,
    feather: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 3.5C11 3.5 5 9 4 20c4.5-.8 8.5-3.5 11-7.5"/><path d="M20.5 3.5c.5 8-4.5 14-12.5 15"/><path d="M20.5 3.5L9.5 14.5"/></svg>`,
    eye: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>`,
    coinCharm: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.2l1.4 2.9 3.2.4-2.3 2.2.6 3.2-2.9-1.5-2.9 1.5.6-3.2-2.3-2.2 3.2-.4z" fill="currentColor" stroke="none"/></svg>`,
    coin: `<svg viewBox="0 0 24 24"><defs><radialGradient id="cg" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff5c8"/><stop offset=".55" stop-color="#ffcf4d"/><stop offset="1" stop-color="#d98a16"/></radialGradient></defs><circle cx="12" cy="12" r="10" fill="url(#cg)" stroke="#8a5608" stroke-width="1.6"/><circle cx="12" cy="12" r="6.6" fill="none" stroke="#fff0b8" stroke-width="1.2" opacity=".8"/><path d="M12 7.6l1.3 2.7 3 .4-2.2 2.1.5 3-2.6-1.4-2.6 1.4.5-3-2.2-2.1 3-.4z" fill="#fff6d6"/></svg>`,
    gem: `<svg viewBox="0 0 24 24"><defs><linearGradient id="gg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9fdff"/><stop offset=".5" stop-color="#5fd9ff"/><stop offset="1" stop-color="#2a7fe0"/></linearGradient></defs><path d="M6.5 3.5h11l4 6-9.5 11L2.5 9.5z" fill="url(#gg)" stroke="#123a6e" stroke-width="1.4" stroke-linejoin="round"/><path d="M2.5 9.5h19M9 3.5l3 6 3-6M12 20.5v-11" fill="none" stroke="#e8fbff" stroke-width="1" opacity=".75"/></svg>`,
    skull: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.2c-4.8 0-8.3 3.4-8.3 8 0 2.6 1.2 4.5 3.1 5.7v3.2c0 .7.5 1.2 1.2 1.2h1.1v-2.3h1.5v2.3h2.8v-2.3h1.5v2.3H15c.7 0 1.2-.5 1.2-1.2v-3.2c1.9-1.2 3.1-3.1 3.1-5.7 0-4.6-3.5-8-7.3-8z"/><circle cx="8.6" cy="10.3" r="2" fill="#0d2c4c"/><circle cx="15.4" cy="10.3" r="2" fill="#0d2c4c"/><path d="M12 13.2l-1.1 2.1h2.2z" fill="#0d2c4c"/></svg>`,
    chestMini: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3.2 10.2c0-2.9 2.2-5 5-5h7.6c2.8 0 5 2.1 5 5v1.2H3.2v-1.2z"/><path d="M3.2 12.3h17.6v6.3c0 1-.7 1.8-1.7 1.8H4.9c-1 0-1.7-.8-1.7-1.8v-6.3z"/><rect x="10.3" y="9.6" width="3.4" height="5.2" rx="1.2" fill="#0d2c4c"/><circle cx="12" cy="12.2" r=".9" fill="#ffd36a"/></svg>`,
    pause: `<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4.5" width="4.4" height="15" rx="1.6"/><rect x="13.6" y="4.5" width="4.4" height="15" rx="1.6"/></svg>`,
    gear: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3.1"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/></svg>`,
    sword: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 3.5l-9.5 9.5"/><path d="M20.5 3.5h-3.6M20.5 3.5v3.6"/><path d="M4.2 19.8l3.3-1.3 9-9-2-2-9 9z" fill="currentColor" stroke="none"/><path d="M3 21l2.2-2.2M8.5 12l3.5 3.5"/></svg>`,
    heart: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 20.5S3.8 15.4 3.8 9.3A4.6 4.6 0 0112 6.4a4.6 4.6 0 018.2 2.9c0 6.1-8.2 11.2-8.2 11.2z"/></svg>`,
    crit: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1.8l2.3 6.4 6.4.4-5 4.1 1.7 6.3L12 15.2 6.6 19l1.7-6.3-5-4.1 6.4-.4z"/></svg>`,
    book: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M4 4.5h6.2c1 0 1.8.8 1.8 1.8v13.2c-.5-.7-1.3-1.1-2.2-1.1H4v-14z"/><path d="M20 4.5h-6.2c-1 0-1.8.8-1.8 1.8v13.2c.5-.7 1.3-1.1 2.2-1.1H20v-14z"/></svg>`,
    sound: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3.2 9.2h3.4L11.8 5c.5-.4 1.2 0 1.2.6v12.8c0 .6-.7 1-1.2.6l-5.2-4.2H3.2c-.5 0-.9-.4-.9-.9v-4.8c0-.5.4-.9.9-.9z"/><path d="M15.6 8.6a4.8 4.8 0 010 6.8" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M18.1 6.2a8.2 8.2 0 010 11.6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>`,
    soundOff: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3.2 9.2h3.4L11.8 5c.5-.4 1.2 0 1.2.6v12.8c0 .6-.7 1-1.2.6l-5.2-4.2H3.2c-.5 0-.9-.4-.9-.9v-4.8c0-.5.4-.9.9-.9z"/><path d="M15.4 9.4l5.2 5.2M20.6 9.4l-5.2 5.2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>`
  };

  /* ------------------------------------------------------------------ *
   *  Config
   * ------------------------------------------------------------------ */
  const CFG = {
    ell: { cx: 0.5, cy: 0.565, rx: 0.46, ry: 0.205 },
    heroH: 0.245,
    revealR: 0.185,       // ×W
    moveSpeed: 0.255,     // ×W per second
    attackInterval: 0.62,
    attackRange: 0.165,   // ×W
    grid: { cols: 10, rows: 8 },
    skills: [
      { id: 'vortex', cd: 5.5, ap: 60, mul: 0.7, range: 0.44 },
      { id: 'frost', cd: 5.0, ap: 70, mul: 0.9, range: 0.335 },
      { id: 'slash', cd: 4.0, ap: 85, mul: 1.5, range: 0.44 },
      { id: 'star', cd: 9.0, ap: 125, mul: 2.4, range: 0.56 }
    ],
    skillGap: 0.5,
    region2FromStage: 49,   // STAGE 5-1 → Whispering Forest (Region 2); 4-12 stays Floating Ruins (Region 1)
    bossReach: 0.25,
    bossSep: 0.38,
    upCost: { atk: [120, 1.55], hp: [100, 1.5], crit: [150, 1.6], skill: [200, 1.6] },
    hpScale: 1.32, dmgScale: 1.16, rewardScale: 1.25,
    charmlist: ['fang', 'feather', 'eye', 'coin'],
    charmCap: 3,
    presets: {
      farm: { order: [0, 1, 2, 3], charms: ['coin', 'fang', 'feather'] },
      boss: { order: [1, 2, 3, 0], charms: ['eye', 'fang', 'feather'] }
    }
  };

  /* ------------------------------------------------------------------ *
   *  Regions — Region 1 Floating Ruins (4-12) · Region 2 Whispering Forest (5-1+)
   * ------------------------------------------------------------------ */
  const REGIONS = {
    1: {
      id: 1, bg: 'bg_floating_ruins', bossKey: 'boss_knight', chestKey: 'chest', shrineKey: 'shrine', chestW: 0.165, shrineW: 0.125,
      nameKey: 'region', objWaveKey: 'obj_wave', objBossKey: 'obj_boss', bossNameKey: 'boss_name',
      bossBeam: '120,210,255', bossRing: '170,120,255',
      waves: [
        ['blue', 'blue', 'blue'],
        ['blue', 'ice', 'blue', 'ice'],
        ['blue', 'ice', 'gold', 'ice', 'blue']
      ],
      enemy: {
        blue: { hp: 1550, dmg: 170, spd: 0.118, xp: 22, gold: [16, 26], size: 0.115, key: 'slime_blue' },
        ice: { hp: 2300, dmg: 210, spd: 0.098, xp: 32, gold: [22, 34], size: 0.155, key: 'slime_ice', ranged: true },
        gold: { hp: 3100, dmg: 200, spd: 0.132, xp: 60, gold: [60, 90], gems: [1, 2], size: 0.135, key: 'slime_gold', rare: true }
      },
      boss: { hp: 24000, dmg: 480, slam: 640, spd: 0.088, xp: 260, gold: [160, 220], gems: [6, 10], size: 0.36, key: 'boss_knight' }
    },
    2: {
      id: 2, bg: 'bg_whispering_forest', bossKey: 'boss_golem', chestKey: 'prop_chest_woods', shrineKey: 'prop_shrine_woods', chestW: 0.175, shrineW: 0.155,
      nameKey: 'region2', objWaveKey: 'obj_wave2', objBossKey: 'obj_boss2', bossNameKey: 'boss_name2',
      bossBeam: '140,255,190', bossRing: '90,220,150',
      waves: [
        ['mushroom', 'mushroom', 'mushroom'],
        ['mushroom', 'wolf', 'mushroom', 'wolf'],
        ['mushroom', 'skeleton', 'wolf', 'skeleton', 'mushroom']
      ],
      enemy: {
        mushroom: { hp: 1620, dmg: 168, spd: 0.114, xp: 23, gold: [16, 26], size: 0.150, key: 'mob_mushroom' },
        wolf: { hp: 1960, dmg: 232, spd: 0.150, xp: 34, gold: [24, 36], size: 0.170, key: 'mob_wolf', scale: 0.86 },
        skeleton: { hp: 2680, dmg: 218, spd: 0.104, xp: 44, gold: [28, 42], size: 0.168, key: 'mob_skeleton' }
      },
      boss: { hp: 25500, dmg: 500, slam: 660, spd: 0.082, xp: 280, gold: [170, 235], gems: [7, 11], size: 0.345, key: 'boss_golem' }
    }
  };

  /* ------------------------------------------------------------------ *
   *  State & save
   * ------------------------------------------------------------------ */
  const SAVE_KEY = 'mistblade_save_v1';
  const DEFAULT_STATE = {
    hero: 'f', lang: null, sound: true, started: false,
    region: 1, stageR1: 48, stageR2: 49,
    stageNum: 48, level: 45, xp: 0, gold: 350, gems: 12,
    up: { atk: 0, hp: 0, crit: 0, skill: 0 },
    order: [0, 1, 2, 3], charms: ['coin', 'fang', 'feather'], preset: 'farm',
    kills: 0, auto: true, speed: 1, lastSeen: 0
  };
  let state = JSON.parse(JSON.stringify(DEFAULT_STATE));

  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const s = JSON.parse(raw);
      if (!s || typeof s !== 'object') return false;
      const hadRegion = s.region !== undefined;
      const base = JSON.parse(JSON.stringify(DEFAULT_STATE));
      for (const k in base) if (s[k] !== undefined) base[k] = s[k];
      if (!base.up) base.up = { atk: 0, hp: 0, crit: 0, skill: 0 };
      if (!Array.isArray(base.order) || base.order.length !== 4) base.order = [0, 1, 2, 3];
      if (!Array.isArray(base.charms)) base.charms = ['fang', 'feather'];
      base.charms = base.charms.filter((c) => CFG.charmlist.indexOf(c) >= 0).slice(0, CFG.charmCap);
      // migrate pre-region saves: stage ≥ 5-1 belongs to the Whispering Forest
      if (!hadRegion) base.region = regionOfStage(base.stageNum);
      base.region = base.region === 2 ? 2 : 1;
      base.stageR1 = 48;
      base.stageR2 = Math.max(CFG.region2FromStage, Math.round(Number(base.stageR2) || CFG.region2FromStage));
      if (base.region === 2) {
        if (!(base.stageNum >= CFG.region2FromStage)) base.stageNum = base.stageR2; else base.stageR2 = base.stageNum;
      } else base.stageNum = 48;
      for (const k in base) state[k] = base[k];
      return true;
    } catch (e) { return false; }
  }
  let saveTimer = 0, saveDirty = false;
  function save() {
    try { state.lastSeen = Date.now(); localStorage.setItem(SAVE_KEY, JSON.stringify(state)); saveDirty = false; } catch (e) {}
  }
  function markDirty() { saveDirty = true; }

  /* ------------------------------------------------------------------ *
   *  Derived hero stats
   * ------------------------------------------------------------------ */
  function hasCharm(c) { return state.charms.indexOf(c) >= 0; }
  function stats() {
    const u = state.up, lvK = 1 + 0.02 * (state.level - 45);
    const s = {
      atk: Math.round(480 * Math.pow(1.12, u.atk) * lvK),
      maxHp: Math.round(2400 * Math.pow(1.15, u.hp) * lvK),
      crit: 0.10 + 0.03 * u.crit + (hasCharm('eye') ? 0.20 : 0),
      skillMul: Math.pow(1.10, u.skill),
      atkSpd: hasCharm('feather') ? 1.25 : 1,
      moveSpd: CFG.moveSpeed * (hasCharm('feather') ? 1.25 : 1),
      goldMul: 1 + (hasCharm('coin') ? 0.35 : 0),
      vamp: hasCharm('fang') ? 0.08 : 0
    };
    if (G.blessT > 0) s.atk = Math.round(s.atk * 1.10);
    return s;
  }
  function xpNext() { return Math.round(180 * Math.pow(1.18, state.level - 45)); }
  function upCost(key) { const c = CFG.upCost[key]; return Math.round(c[0] * Math.pow(c[1], state.up[key])); }
  function stageParts(n) { return { a: Math.floor((n - 1) / 12) + 1, b: ((n - 1) % 12) + 1 }; }
  function stageIdx() { return state.stageNum - 48; }
  function regionId() { return state.region === 2 ? 2 : 1; }
  function regionCfg() { return REGIONS[regionId()]; }
  function enemyCfg(kind) { return regionCfg().enemy[kind] || REGIONS[1].enemy[kind]; }
  function regionOfStage(n) { return n >= CFG.region2FromStage ? 2 : 1; }

  /* ------------------------------------------------------------------ *
   *  DOM refs
   * ------------------------------------------------------------------ */
  const stage = $('stage'), cv = $('game');
  const ctx = cv.getContext('2d');
  const el = {
    title: $('title'), hud: $('hud'), dock: $('dock'),
    stageTitle: $('stageTitle'), progFill: $('progFill'), objText: $('objText'), objective: $('objective'),
    marks: Array.from(document.querySelectorAll('.mark')),
    bossBar: $('bossBar'), bossNameTxt: $('bossNameTxt'), bossHpTxt: $('bossHpTxt'), bossFill: $('bossFill'),
    langBtn: $('langBtn'), langBtnTxt: $('langBtnTxt'), langMenu: $('langMenu'),
    pauseBtn: $('pauseBtn'), gearBtn: $('gearBtn'),
    autoBtn: $('autoBtn'), speedBtn: $('speedBtn'), goldTxt: $('goldTxt'), gemTxt: $('gemTxt'), goldPill: $('goldPill'), gemPill: $('gemPill'),
    skillsBtn: $('skillsBtn'), skillsBtnTxt: $('skillsBtnTxt'),
    lvTxt: $('lvTxt'), heroNameTxt: $('heroNameTxt'), hpFill: $('hpFill'), hpTxt: $('hpTxt'), hpTrack: document.querySelector('.hpTrack'), xpFill: $('xpFill'),
    slots: Array.from(document.querySelectorAll('.slot')), charmsMini: $('charmsMini'),
    minimap: $('minimap'),
    hint: $('hint'), toast: $('toast'),
    tagline: $('tagline'), chooseLabel: $('chooseLabel'), startBtn: $('startBtn'),
    cardF: $('cardF'), cardM: $('cardM'), hNameF: $('hNameF'), hNameM: $('hNameM'), hDescF: $('hDescF'), hDescM: $('hDescM'),
    langSeg: $('langSeg'), langSegModal: $('langSegModal'),
    drawer: $('drawer'), drawerSheet: $('drawerSheet'), drawerTitle: $('drawerTitle'), drawerSub: $('drawerSub'), drawerClose: $('drawerClose'),
    presets: $('presets'), presetFarm: $('presetFarm'), presetBoss: $('presetBoss'), skillList: $('skillList'),
    charmsTitle: $('charmsTitle'), charmsCap: $('charmsCap'), charmGrid: $('charmGrid'),
    modal: $('modal'), modalTitle: $('modalTitle'), modalClose: $('modalClose'), statRow: $('statRow'), upTitle: $('upTitle'), upList: $('upList'),
    soundLabel: $('soundLabel'), soundBtn: $('soundBtn'), soundTxt: $('soundTxt'), soundTopBtn: $('soundTopBtn'), langLabel: $('langLabel'), resumeBtn: $('resumeBtn'), resetBtn: $('resetBtn'),
    regionChips: Array.from(document.querySelectorAll('.regionChip')), regionLabel: $('regionLabel'), regionSeg: $('regionSeg'), regionSegR1: $('regionSegR1'), regionSegR2: $('regionSegR2'),
    icoCoin: $('icoCoin'), icoGem: $('icoGem')
  };
  const slotEls = el.slots;

  /* ------------------------------------------------------------------ *
   *  Canvas / layout
   * ------------------------------------------------------------------ */
  let W = 390, H = 844, DPR = 1;
  const assets = {};
  let pillTarget = { gold: { x: 0, y: 0 }, gem: { x: 0, y: 0 } };

  function ELL() { return { cx: W * CFG.ell.cx, cy: H * CFG.ell.cy, rx: W * CFG.ell.rx, ry: H * CFG.ell.ry }; }
  function heroH() { return H * CFG.heroH; }
  function clampIsland(x, y, m) {
    const e = ELL(); m = m == null ? 0.96 : m;
    let dx = (x - e.cx) / e.rx, dy = (y - e.cy) / e.ry;
    const d = Math.hypot(dx, dy);
    if (d > m) { dx *= m / d; dy *= m / d; }
    return { x: e.cx + dx * e.rx, y: e.cy + dy * e.ry };
  }
  function randIsland(rMax) {
    const e = ELL(), a = Math.random() * TAU, r = Math.sqrt(Math.random()) * (rMax || 0.9);
    return { x: e.cx + Math.cos(a) * r * e.rx, y: e.cy + Math.sin(a) * r * e.ry };
  }

  /* ------------------------------------------------------------------ *
   *  Game runtime container
   * ------------------------------------------------------------------ */
  const G = {
    mode: 'title', paused: false, speed: 1, t: 0,
    hero: null, enemies: [], boss: null, chest: null, shrine: null,
    wave: 0, wavesCleared: 0, chestOpen: false, phase: 'waves',
    skills: [{ cd: 0 }, { cd: 0 }, { cd: 0 }, { cd: 0 }],
    comboStep: 0, comboCount: 0, comboT: 0, skillGap: 0,
    blessT: 0, clearedT: 0, phaseT: 0,
    fx: [], parts: [], floats: [], banners: [], projs: [],
    shake: 0, hurtFlash: 0, goldFlash: 0, flash: 0,
    cells: [], cellMap: {}, cols: CFG.grid.cols, rows: CFG.grid.rows,
    ambient: [], clouds: [],
    tapFx: null,
    stageDirty: true, objDirty: true
  };

  function makeHeroPos() {
    const e = ELL();
    return { x: e.cx, y: e.cy + e.ry * 0.12 };
  }

  /* ------------------------------------------------------------------ *
   *  Fog grid
   * ------------------------------------------------------------------ */
  function buildCells(resetFog) {
    const e = ELL();
    const bx = e.cx - e.rx, by = e.cy - e.ry, bw = e.rx * 2, bh = e.ry * 2;
    if (G.cells.length === 0 || resetFog) {
      G.cells = []; G.cellMap = {};
      for (let j = 0; j < G.rows; j++) {
        for (let i = 0; i < G.cols; i++) {
          const u = (i + 0.5) / G.cols, v = (j + 0.5) / G.rows;
          const dx = (u - 0.5) * 2, dy = (v - 0.5) * 2;
          if (dx * dx + dy * dy > 1.08) continue;
          const c = { i, j, u, v, fog: 1, revealed: false, ph: Math.random() * 6.28, drift: rand(-1, 1) };
          G.cells.push(c); G.cellMap[j * G.cols + i] = c;
        }
      }
    }
    G.bb = { x: bx, y: by, w: bw, h: bh };
  }
  function cellPx(c) { return { x: G.bb.x + c.u * G.bb.w, y: G.bb.y + c.v * G.bb.h }; }
  function cellAt(x, y) {
    const u = (x - G.bb.x) / G.bb.w, v = (y - G.bb.y) / G.bb.h;
    const i = Math.floor(u * G.cols), j = Math.floor(v * G.rows);
    return G.cellMap[j * G.cols + i] || null;
  }
  function isRevealedAt(x, y) { const c = cellAt(x, y); return !c || c.revealed; }

  function revealAround(x, y, dt) {
    const R = W * CFG.revealR;
    for (const c of G.cells) {
      const p = cellPx(c);
      if (!c.revealed && dist(x, y, p.x, p.y) < R) c.revealed = true;
      if (c.revealed && c.fog > 0) c.fog = Math.max(0, c.fog - dt * 2.1);
    }
  }

  /* ------------------------------------------------------------------ *
   *  Assets & textures
   * ------------------------------------------------------------------ */
  const IMG_LIST = ['bg_floating_ruins', 'hero_f', 'hero_m', 'slime_blue', 'slime_ice', 'slime_gold', 'boss_knight', 'chest', 'shrine',
    'bg_whispering_forest', 'mob_mushroom', 'mob_wolf', 'mob_skeleton', 'boss_golem', 'prop_chest_woods', 'prop_shrine_woods'];
  const IMG_DIR = { bg_whispering_forest: 'assets/region2/', mob_mushroom: 'assets/region2/', mob_wolf: 'assets/region2/', mob_skeleton: 'assets/region2/', boss_golem: 'assets/region2/', prop_chest_woods: 'assets/region2/', prop_shrine_woods: 'assets/region2/' };
  function loadAssets() {
    return Promise.all(IMG_LIST.map((k) => new Promise((res) => {
      const im = new Image();
      im.onload = () => { assets[k] = im; res(); };
      im.onerror = () => { res(); };
      im.src = (IMG_DIR[k] || 'assets/') + k + '.webp';
    })));
  }
  function enemyDims(e) {
    const b = enemyCfg(e.kind), img = assets[b.key];
    const w = W * b.size * (b.scale == null ? 1 : b.scale);
    const h = w * ((img && img.naturalWidth) ? img.naturalHeight / img.naturalWidth : 1);
    return { w, h };
  }
  function bossDims(b) {
    const img = assets[b.key];
    const w = W * regionCfg().boss.size;
    const h = w * ((img && img.naturalWidth) ? img.naturalHeight / img.naturalWidth : 760 / 618);
    return { w, h };
  }

  const tintCache = {};
  function tinted(key, color) {
    const k = key + '|' + color;
    if (tintCache[k]) return tintCache[k];
    const img = assets[key];
    if (!img || !img.naturalWidth) return img;
    const c = document.createElement('canvas');
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    const x = c.getContext('2d');
    x.drawImage(img, 0, 0);
    x.globalCompositeOperation = 'source-atop';
    x.fillStyle = color;
    x.fillRect(0, 0, c.width, c.height);
    tintCache[k] = c;
    return c;
  }

  let puffTex = null;
  function makePuffTex() {
    const s = 128;
    const c = document.createElement('canvas'); c.width = s; c.height = s;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, 'rgba(244,250,255,1)');
    g.addColorStop(0.35, 'rgba(232,244,255,0.92)');
    g.addColorStop(0.7, 'rgba(214,234,255,0.42)');
    g.addColorStop(1, 'rgba(208,230,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, s, s);
    puffTex = c;
  }

  /* ------------------------------------------------------------------ *
   *  Particles / floating text / banners / fx spawners
   * ------------------------------------------------------------------ */
  const FSTYLE = {
    normal: { size: 20, fill: '#ffffff', stroke: 'rgba(8,28,52,.95)' },
    crit: { size: 27, fill: '#ffd75a', stroke: '#5a2a00', glow: 'rgba(255,200,80,.9)' },
    shatter: { size: 25, fill: '#fff3c4', stroke: '#a54300', glow: 'rgba(255,170,60,.95)' },
    ap: { size: 13, fill: '#8fe6ff', stroke: 'rgba(6,34,60,.95)' },
    heal: { size: 14, fill: '#8dffb0', stroke: 'rgba(4,40,20,.95)' },
    hurt: { size: 15, fill: '#ff8c8c', stroke: 'rgba(60,6,12,.95)' },
    gold: { size: 14, fill: '#ffe07a', stroke: 'rgba(60,36,0,.95)' },
    info: { size: 12.5, fill: '#ffffff', stroke: 'rgba(8,28,52,.95)' }
  };

  function addFloat(text, x, y, style, dur) {
    const K = W / 390;
    style = style || 'normal';
    const cls = (style === 'normal' || style === 'crit') ? 'dmg' : style;
    // 1) same class, same anchor, still young → refresh it in place (pop again) instead of piling numbers up
    for (const f of G.floats) {
      const fc = (f.style === 'normal' || f.style === 'crit') ? 'dmg' : f.style;
      if (fc !== cls || f.age > (f.dur || 0.95) * 0.7) continue;
      const by = f.by == null ? f.y : f.by;
      if (Math.abs(by - y) < 16 * K && Math.abs(f.x - x) < 46 * K) {
        f.text = text; f.style = style; f.age = 0; f.dur = dur || 0.95; f.x = x + rand(-6, 6);
        return;
      }
    }
    // 2) slide upward until the new float clears every live float (x AND current y) — hurt -N and +AP never sit on each other
    const clash = (fy) => {
      for (const f of G.floats) {
        if (Math.abs(f.x - x) < 78 * K && Math.abs(f.y - fy) < 25 * K) return true;
      }
      return false;
    };
    let fy = y, guard = 0;
    while (clash(fy) && guard++ < 6) fy -= 26 * K;
    G.floats.push({ text, x: x + rand(-10, 10), y: fy, by: y, style: style, age: 0, dur: dur || 0.95 });
  }
  function addBanner(text, sub, style, dur) {
    G.banners.push({ text, sub: sub || '', style: style || 'wave', age: 0, dur: dur || 1.7 });
  }
  function spawnParts(n, opt) {
    for (let i = 0; i < n; i++) {
      const a = opt.angle != null ? opt.angle + rand(-(opt.spread || Math.PI), opt.spread || Math.PI) : rand(0, TAU);
      const sp = rand(opt.spMin != null ? opt.spMin : 40, opt.spMax != null ? opt.spMax : 160) * (W / 390);
      G.parts.push({
        type: opt.type || 'dot',
        x: opt.x + rand(-(opt.jx || 0), opt.jx || 0), y: opt.y + rand(-(opt.jy || 0), opt.jy || 0),
        vx: Math.cos(a) * sp + (opt.vx || 0), vy: Math.sin(a) * sp + (opt.vy || 0),
        grav: opt.grav || 0, drag: opt.drag != null ? opt.drag : 0.9,
        size: rand(opt.sizeMin || 2, opt.sizeMax || 5) * (W / 390),
        color: opt.colors ? opt.colors[randi(0, opt.colors.length - 1)] : (opt.color || '#fff'),
        life: 0, maxLife: rand(opt.lifeMin || 0.4, opt.lifeMax || 0.9),
        rot: rand(0, TAU), vr: rand(-6, 6),
        delay: opt.delay || 0, home: opt.home || null, hx: 0, hy: 0, fx: 0, fy: 0
      });
    }
  }
  function spawnSparks(x, y, n, color, spd) {
    spawnParts(n, { type: 'dot', x, y, colors: [color || '#eaffff', '#ffffff', '#8fe6ff'], spMin: 50, spMax: spd || 190, sizeMin: 1.6, sizeMax: 3.6, lifeMin: 0.25, lifeMax: 0.55, drag: 0.88 });
  }
  function spawnStars(x, y, n, color) {
    spawnParts(n, { type: 'star', x, y, colors: [color || '#ffd75a', '#fff3c4', '#ffe07a'], spMin: 40, spMax: 150, sizeMin: 4, sizeMax: 8, lifeMin: 0.5, lifeMax: 1.0, drag: 0.9, grav: 30 });
  }
  function spawnShards(x, y, n, color) {
    spawnParts(n, { type: 'shard', x, y, colors: [color || '#bff1ff', '#e8fbff', '#7fdcff'], spMin: 90, spMax: 260, sizeMin: 4, sizeMax: 8, lifeMin: 0.45, lifeMax: 0.85, drag: 0.9, grav: 260, jy: 12 });
  }
  function spawnCoins(x, y, n) {
    for (let i = 0; i < n; i++) {
      const a = rand(-Math.PI * 0.85, -Math.PI * 0.15), sp = rand(90, 210) * (W / 390);
      G.parts.push({ type: 'coin', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, grav: 380, drag: 0.96, size: 11 * (W / 390), color: '#ffd75a', life: 0, maxLife: rand(1.0, 1.3), rot: rand(0, TAU), vr: rand(-9, 9), delay: 0.26 + i * 0.012, home: pillTarget.gold, hx: 0, hy: 0, fx: 0, fy: 0 });
    }
  }
  function spawnGems(x, y, n) {
    for (let i = 0; i < n; i++) {
      const a = rand(-Math.PI * 0.85, -Math.PI * 0.15), sp = rand(90, 200) * (W / 390);
      G.parts.push({ type: 'gem', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, grav: 360, drag: 0.96, size: 10 * (W / 390), color: '#7fe4ff', life: 0, maxLife: rand(1.05, 1.35), rot: rand(0, TAU), vr: rand(-7, 7), delay: 0.34 + i * 0.015, home: pillTarget.gem, hx: 0, hy: 0, fx: 0, fy: 0 });
    }
  }
  function spawnSnow(x, y, n) {
    spawnParts(n, { type: 'snow', x, y, colors: ['#ffffff', '#d8f4ff', '#a9e6ff'], spMin: 20, spMax: 110, sizeMin: 2, sizeMax: 4.5, lifeMin: 0.5, lifeMax: 1.1, drag: 0.94, grav: 30 });
  }
  function spawnMist(x, y, n, r) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, TAU);
      G.parts.push({ type: 'mist', x: x + Math.cos(a) * rand(0, r || 16), y: y - rand(0, 22), vx: Math.cos(a) * rand(10, 46), vy: -rand(6, 30), grav: 0, drag: 0.95, size: rand(26, 46) * (W / 390), color: '#eaf5ff', life: 0, maxLife: rand(0.45, 0.8), rot: 0, vr: 0, delay: 0, home: null });
    }
  }

  /* ------------------------------------------------------------------ *
   *  Audio wrappers
   * ------------------------------------------------------------------ */
  const sfx = {
    click() { SFX.click(); }, slash() { SFX.slash(); }, hit(c) { SFX.hit(c); }, vortex() { SFX.vortex(); }, frost() { SFX.frost(); },
    arcane() { SFX.arcane(); }, shatter() { SFX.shatter(); }, star() { SFX.star(); }, chest() { SFX.chest(); }, coin() { SFX.coin(); },
    levelUp() { SFX.levelUp(); }, bossDown() { SFX.bossDown(); }, hurt() { SFX.hurt(); }, boot() { SFX.boot(); }, slam() { SFX.bossSlam(); }
  };

  /* ------------------------------------------------------------------ *
   *  Stage setup
   * ------------------------------------------------------------------ */
  function scaledHp(base) { return Math.round(base * Math.pow(CFG.hpScale, Math.max(0, stageIdx()))); }
  function scaledDmg(base) { return Math.round(base * Math.pow(CFG.dmgScale, Math.max(0, stageIdx()))); }
  function scaledReward(base) { return base * Math.pow(CFG.rewardScale, Math.max(0, stageIdx())); }

  function setupStage(fresh) {
    buildCells(true);
    G.enemies = []; G.boss = null; G.projs = [];
    G.fx = []; G.floats = []; G.banners = []; G.parts = (G.parts || []).filter((p) => p.type === 'petal' || p.type === 'mote');
    G.wave = 0; G.wavesCleared = 0; G.chestOpen = false; G.phase = 'waves'; G.clearedT = 0; G.phaseT = 0;
    G.skills.forEach((s) => (s.cd = 0));
    G.comboStep = 0; G.comboCount = 0; G.comboT = 0; G.blessT = 0;
    G.shake = 0; G.hurtFlash = 0; G.flash = 0;
    const p = makeHeroPos();
    G.hero = {
      x: p.x, y: p.y, facing: 1, hp: stats().maxHp, walkT: 0, moving: false, manual: false, mtx: 0, mty: 0, manualT: 0,
      atkT: 0.3, attackAnim: 0, hurtT: 0, ghosts: [], dead: 0, inCombat: false, lungeT: 0, lungeDir: 0
    };
    revealAround(G.hero.x, G.hero.y, 0.2);
    // initial reveal cells animate from partial fog
    for (const c of G.cells) if (c.revealed) c.fog = 0.85;

    G.shrine = makePointItem('shrine');
    G.chest = makePointItem('chest');
    G.chest.opened = false; G.chest.openT = 0; G.chest.ready = false;
    spawnWave(0, true);
    G.stageDirty = true; G.objDirty = true;
    if (!fresh) { addBanner(t('wave_banner', { w: 1 }), '', 'wave', 1.4); }
  }

  function makePointItem(kind) {
    const p = pickSpot([{ x: G.hero.x, y: G.hero.y, r: 0.34 * W }]);
    const it = { x: p.x, y: p.y, visible: false, used: false, opened: false, openT: 0, ready: false, pulse: Math.random() * 6 };
    if (kind === 'shrine') it.used = false;
    return it;
  }

  function pickSpot(avoid) {
    let best = null, bestScore = -1;
    for (let k = 0; k < 40; k++) {
      const cand = randIsland(0.88);
      let ok = true, minD = 1e9;
      const list = (avoid || []).concat(G.enemies.filter((e) => !e.dead).map((e) => ({ x: e.x, y: e.y, r: 0.15 * W })));
      if (G.chest && G.chest.x != null) list.push({ x: G.chest.x, y: G.chest.y, r: 0.12 * W });
      if (G.shrine && G.shrine.x != null) list.push({ x: G.shrine.x, y: G.shrine.y, r: 0.12 * W });
      for (const a of list) { const d = dist(cand.x, cand.y, a.x, a.y); if (d < a.r) { ok = false; break; } minD = Math.min(minD, d); }
      if (ok) return cand;
      if (minD > bestScore) { bestScore = minD; best = cand; }
    }
    return best || randIsland(0.85);
  }

  function spawnWave(w, silent) {
    const kinds = regionCfg().waves[w];
    if (!kinds) return;
    G.wave = w;
    for (const kind of kinds) {
      const p = pickSpot([{ x: G.hero.x, y: G.hero.y, r: 0.3 * W }]);
      const e = makeEnemy(kind, p.x, p.y);
      G.enemies.push(e);
      spawnMist(e.x, e.y, 6, 20);
      G.fx.push({ type: 'ring', x: e.x, y: e.y, age: 0, dur: 0.45, r: 34 * (W / 390), color: '140,220,255' });
    }
    if (!silent) addBanner(t('wave_banner', { w: w + 1 }), '', 'wave', 1.35);
    G.objDirty = true;
  }

  function makeEnemy(kind, x, y) {
    const b = enemyCfg(kind);
    return {
      kind, x, y, hp: scaledHp(b.hp), maxHp: scaledHp(b.hp), dmg: scaledDmg(b.dmg), spd: b.spd * W * 0.5, xp: b.xp,
      size: b.size, key: b.key, phase: Math.random() * 6.28, flash: 0, rx: 0, ry: 0, dead: false, deadT: 0,
      pulled: 0, frozen: 0, pull: null, atkT: rand(0.4, 1.3), iceCd: rand(1.5, 3), visible: false, spawnT: 0.45, aggro: false, moving: false, hop: 0
    };
  }

  /* ------------------------------------------------------------------ *
   *  Combat: hero attacks & skills
   * ------------------------------------------------------------------ */
  function aliveEnemies() { return G.enemies.filter((e) => !e.dead && (e.visible || e.spawnT <= 0 ? true : false)); }
  function nearestEnemy(x, y, maxD) {
    let best = null, bd = maxD || 1e9;
    for (const e of G.enemies) {
      if (e.dead || !visibleNow(e)) continue;
      const d = dist(x, y, e.x, e.y);
      if (d < bd) { bd = d; best = e; }
    }
    if (G.boss && !G.boss.dead && G.boss.visible) {
      const d = dist(x, y, G.boss.x, G.boss.y);
      if (d < bd) { bd = d; best = G.boss; }
    }
    return best;
  }
  function visibleNow(e) {
    if (e === G.boss) return G.boss.visible && G.boss.spawnT <= 0;
    if (e.spawnT > 0.3) return false;
    return isRevealedAt(e.x, e.y) || e.aggro;
  }
  function reachOf(e) { return W * CFG.attackRange + (e === G.boss ? W * CFG.bossReach : W * 0.02); }
  function effDist(e, x, y) { return Math.max(0, dist(x, y, e.x, e.y) - (e === G.boss ? W * CFG.bossReach : 0)); }

  function basicAttack(target) {
    const h = G.hero, s = stats();
    h.atkT = CFG.attackInterval / s.atkSpd;
    h.attackAnim = 0.28;
    const dir = Math.sign(target.x - h.x) || h.facing;
    h.facing = dir;
    h.ghosts.push({ x: h.x, y: h.y, facing: dir, age: 0 });
    const hy = h.y - heroH() * 0.48;
    G.fx.push({ type: 'slash', x: h.x + dir * W * 0.085, y: hy + heroH() * 0.05, ang: dir > 0 ? -0.35 : Math.PI + 0.35, age: 0, dur: 0.2, r: W * 0.145, flip: dir < 0 });
    let dmg = s.atk * rand(0.93, 1.07);
    let style = 'normal';
    if (Math.random() < s.crit) { dmg *= 2; style = 'crit'; }
    sfx.slash();
    damageEnemy(target, dmg, style, { fromX: h.x });
  }

  function damageEnemy(e, dmg, style, opt) {
    if (!e || e.dead) return 0;
    opt = opt || {};
    dmg = Math.max(1, Math.round(dmg));
    e.hp -= dmg; e.flash = 0.13;
    if (opt.fromX != null) { const d = Math.sign(e.x - opt.fromX) || 1; e.rx = d * (e === G.boss ? 3 : 7); }
    const topY = e === G.boss ? e.y - bossDims(e).h : e.y - enemyDims(e).h * 0.88;
    let text, st = style;
    if (style === 'crit') text = t('crit') + ' ' + fmt(dmg);
    else if (style === 'shatter') text = t('shatter') + ' ' + fmt(dmg);
    else text = fmt(dmg);
    addFloat(text, e.x, topY - 4, st, style === 'normal' ? 0.8 : 1.0);
    sfx.hit(style === 'crit' || style === 'shatter');
    spawnSparks(e.x, topY + 14, style === 'normal' ? 5 : 10, style === 'normal' ? '#eaffff' : '#ffe07a', style === 'normal' ? 150 : 260);
    if (e.hp <= 0) killEnemy(e);
    return dmg;
  }

  function killEnemy(e) {
    if (e.dead) return;
    e.dead = true; e.deadT = 0; e.hp = 0;
    state.kills++; markDirty();
    const s = stats();
    if (e === G.boss) {
      bossDefeated(e);
      return;
    }
    const b = enemyCfg(e.kind);
    const gold = Math.round(scaledReward(rand(b.gold[0], b.gold[1])) * s.goldMul);
    addGold(gold, e.x, e.y);
    let gems = 0;
    if (b.gems) { gems = Math.round(scaledReward(rand(b.gems[0], b.gems[1]))); addGems(gems, e.x, e.y); }
    addXp(Math.round(e.xp * Math.pow(1.12, Math.max(0, stageIdx()))), e.x, e.y);
    if (s.vamp > 0) { const heal = Math.round(s.maxHp * s.vamp); G.hero.hp = Math.min(s.maxHp, G.hero.hp + heal); addFloat('+' + fmt(heal), G.hero.x, G.hero.y - heroH() * 0.95, 'heal', 0.8); }
    spawnMist(e.x, e.y, 6, 18);
    spawnSparks(e.x, e.y - 14, 12, '#ffe9a8', 220);
    // wave cleared?
    checkWaveCleared();
  }

  function checkWaveCleared() {
    if (G.phase !== 'waves') return;
    if (G.enemies.some((e) => !e.dead)) return;
    G.wavesCleared = G.wave + 1;
    G.stageDirty = true;
    if (G.wave < regionCfg().waves.length - 1) {
      addFloat(t('wave_clear', { w: G.wave + 1 }), G.hero.x, G.hero.y - heroH() * 1.02, 'info', 1.1);
      G.phaseT = 0.85; // delay before next wave spawns
      G.pendingWave = G.wave + 1;
    } else {
      // all waves cleared -> reveal the chest
      G.phase = 'chest'; G.chest.ready = true;
      const c = cellAt(G.chest.x, G.chest.y); if (c) { c.revealed = true; if (c.fog <= 0) c.fog = 0.7; }
      G.chest.visible = true;
      G.fx.push({ type: 'ring', x: G.chest.x, y: G.chest.y, age: 0, dur: 0.7, r: 60 * (W / 390), color: '255,214,110' });
      G.floats.push({ text: t('chest_open'), x: G.chest.x, y: G.chest.y - 44 * (W / 390), style: 'gold', age: 0, dur: 1.2 });
      G.objDirty = true;
      sfx.chest();
      G.flash = 0.25;
    }
  }

  function openChest() {
    const ch = G.chest; if (!ch || ch.opened) return;
    ch.opened = true; ch.openT = 0.001; G.chestOpen = true;
    const s = stats();
    const gold = Math.round((240 + 70 * Math.max(0, stageIdx())) * s.goldMul);
    const gems = 4 + Math.max(0, Math.floor(stageIdx() / 2));
    addGold(gold, ch.x, ch.y - 10); addGems(gems, ch.x, ch.y - 10);
    G.fx.push({ type: 'ring', x: ch.x, y: ch.y, age: 0, dur: 0.6, r: 70 * (W / 390), color: '255,214,110' });
    G.fx.push({ type: 'burst', x: ch.x, y: ch.y - 20, age: 0, dur: 0.36, r: 66 * (W / 390), color: '255,224,140' });
    spawnStars(ch.x, ch.y - 20, 14, '#ffe07a');
    spawnCoins(ch.x, ch.y - 14, 12); spawnGems(ch.x, ch.y - 14, 4);
    spawnMist(ch.x, ch.y - 10, 5, 20);
    sfx.chest();
    G.shake = 5; G.goldFlash = 0.35;
    G.stageDirty = true; G.objDirty = true;
    G.phaseT = 0.55; G.pendingBoss = true;
  }

  function spawnBoss() {
    const h = G.hero;
    let p = null;
    for (let k = 0; k < 40; k++) { const c = randIsland(0.8); if (dist(c.x, c.y, h.x, h.y) > 0.34 * W) { p = c; break; } }
    if (!p) p = clampIsland(h.x + 0.3 * W, h.y - 0.1 * H);
    const b = regionCfg().boss;
    G.boss = {
      kind: 'boss', x: p.x, y: p.y, hp: scaledHp(b.hp), maxHp: scaledHp(b.hp), dmg: scaledDmg(b.dmg), slam: scaledDmg(b.slam),
      spd: b.spd * W * 0.5, xp: b.xp, size: b.size, key: b.key, phase: 0, flash: 0, rx: 0, ry: 0, dead: false, deadT: 0,
      pulled: 0, frozen: 0, pull: null, atkT: 1.6, slamCd: 4.5, windup: 0, windupHit: false, visible: false, spawnT: 0.85, aggro: true, moving: false, alpha: 0
    };
    G.phase = 'boss';
    const rc = regionCfg();
    G.fx.push({ type: 'beam', x: p.x, y: p.y, age: 0, dur: 0.9, r: 30 * (W / 390), color: rc.bossBeam });
    G.fx.push({ type: 'ring', x: p.x, y: p.y, age: 0, dur: 0.8, r: 84 * (W / 390), color: rc.bossRing });
    spawnMist(p.x, p.y, 12, 30); spawnShards(p.x, p.y - 20, 10, '#bfe9ff');
    addBanner(t('boss_banner'), t(rc.bossNameKey), 'boss', 1.9);
    G.shake = 7; G.flash = 0.3;
    G.stageDirty = true; G.objDirty = true;
    SFX.bossSlam();
  }

  function bossDefeated(b) {
    const s = stats();
    const bc = regionCfg().boss;
    const gold = Math.round(scaledReward(rand(bc.gold[0], bc.gold[1])) * s.goldMul);
    const gems = Math.round(scaledReward(rand(bc.gems[0], bc.gems[1])));
    addGold(gold, b.x, b.y - 30); addGems(gems, b.x, b.y - 30);
    addXp(Math.round(b.xp * Math.pow(1.12, Math.max(0, stageIdx()))), b.x, b.y - 20);
    spawnShards(b.x, b.y - 40, 26, '#c8f0ff'); spawnStars(b.x, b.y - 40, 18, '#ffe07a'); spawnSparks(b.x, b.y - 40, 26, '#efffff', 340); spawnMist(b.x, b.y - 20, 12, 40);
    G.boss.visible = false;
    G.fx.push({ type: 'burst', x: b.x, y: b.y - 40, age: 0, dur: 0.5, r: 120 * (W / 390), color: '255,230,170' });
    G.fx.push({ type: 'ring', x: b.x, y: b.y, age: 0, dur: 0.9, r: 140 * (W / 390), color: '255,214,120' });
    G.shake = 12; G.flash = 0.45; G.goldFlash = 0.5;
    sfx.bossDown();
    G.phase = 'clear'; G.clearedT = 0;
    G.stageDirty = true; G.objDirty = true;
  }

  function addGold(amount, x, y) {
    state.gold += amount; markDirty();
    popPill(el.goldPill);
    if (x != null) addFloat('+' + fmt(amount), x + rand(-8, 8), y - 10, 'gold', 1.0);
  }
  function addGems(amount, x, y) {
    state.gems += amount; markDirty();
    popPill(el.gemPill);
    if (x != null) addFloat('+' + fmt(amount), x + rand(-8, 8), y - 22, 'ap', 1.0);
  }
  function popPill(p) { if (!p) return; p.classList.remove('pop'); void p.offsetWidth; p.classList.add('pop'); }
  function addXp(amount, x, y) {
    state.xp += amount; markDirty();
    while (state.xp >= xpNext()) {
      state.xp -= xpNext(); state.level++;
      const s = stats();
      G.hero.hp = s.maxHp;
      addBanner(t('levelup'), t('lv', { n: state.level }) + ' ' + heroName(), 'level', 1.5);
      spawnStars(G.hero.x, G.hero.y - heroH() * 0.6, 16, '#ffe07a');
      G.fx.push({ type: 'beam', x: G.hero.x, y: G.hero.y, age: 0, dur: 0.8, r: 26 * (W / 390), color: '255,226,140' });
      G.fx.push({ type: 'ring', x: G.hero.x, y: G.hero.y, age: 0, dur: 0.7, r: 70 * (W / 390), color: '255,214,110' });
      sfx.levelUp(); G.goldFlash = 0.45; markDirty();
    }
  }
  function heroName() { return t('hero_' + state.hero + '_name'); }

  function dealHeroDamage(dmg, fromX) {
    const h = G.hero; if (h.dead > 0 || G.mode !== 'play') return;
    dmg = Math.max(1, Math.round(dmg));
    h.hp -= dmg; h.hurtT = 0.28;
    G.hurtFlash = 0.55; G.shake = Math.max(G.shake, 3.5);
    addFloat('-' + fmt(dmg), h.x + rand(-8, 8), h.y - heroH() * 0.9, 'hurt', 0.8);
    spawnSparks(h.x, h.y - heroH() * 0.55, 6, '#ffb0b0', 150);
    sfx.hurt();
    if (h.hp <= 0) {
      h.hp = 0; h.dead = 1.6; h.manual = false;
      addBanner(t('defeat_title'), t('defeat_sub'), 'defeat', 1.6);
      G.hurtFlash = 0.9;
    }
  }

  /* ------------------------------------------------------------------ *
   *  Skill casting
   * ------------------------------------------------------------------ */
  function pickTarget() {
    const h = G.hero;
    let best = null, bestScore = -1e9;
    for (const e of G.enemies) {
      if (e.dead || !visibleNow(e)) continue;
      const d = effDist(e, h.x, h.y);
      if (d > W * 0.56) continue;
      let n = 0;
      for (const o of G.enemies) if (!o.dead && dist(e.x, e.y, o.x, o.y) < 95 * (W / 390)) n++;
      if (G.boss && !G.boss.dead && dist(e.x, e.y, G.boss.x, G.boss.y) < 110 * (W / 390)) n += 1.5;
      const score = n * 100 - d * 0.15;
      if (score > bestScore) { bestScore = score; best = e; }
    }
    if (!best && G.boss && !G.boss.dead && G.boss.visible && G.boss.spawnT <= 0) {
      if (effDist(G.boss, h.x, h.y) <= W * 0.56) best = G.boss;
    }
    return best;
  }
  function hasTargetInRange(rangeW) {
    const h = G.hero, R = W * rangeW;
    for (const e of G.enemies) { if (!e.dead && visibleNow(e) && effDist(e, h.x, h.y) < R) return true; }
    if (G.boss && !G.boss.dead && G.boss.visible && G.boss.spawnT <= 0 && effDist(G.boss, h.x, h.y) < R) return true;
    return false;
  }

  function castSkill(sk, slot, target) {
    const h = G.hero, S = CFG.skills[sk], s = stats();
    G.skills[sk].cd = S.cd;
    G.skillGap = CFG.skillGap;
    const hy = h.y - heroH() * 0.5;
    const dirSign = target ? (Math.sign(target.x - h.x) || h.facing) : h.facing;
    h.facing = dirSign;
    h.attackAnim = 0.3;
    const dmgBase = s.atk * S.mul * s.skillMul;
    const critRoll = () => Math.random() < s.crit;
    const pushAp = () => addFloat('+' + S.ap + ' AP', h.x + rand(-10, 10), h.y - heroH() * 1.06, 'ap', 1.0);

    // combo chain
    if (slot === G.comboStep) G.comboCount++; else G.comboCount = 1;
    G.comboStep = (slot + 1) % 4; G.comboT = 3.2;
    if (G.comboCount >= 4 && state.order.length === 4) {
      G.comboCount = 0; G.comboStep = 0;
      G.skills.forEach((k) => (k.cd *= 0.72));
      addBanner(t('perfect_combo'), '', 'combo', 1.35);
      addFloat('+250 AP', h.x, h.y - heroH() * 1.26, 'ap', 1.15);
      G.shake = Math.max(G.shake, 5);
      sfx.levelUp();
    }

    if (sk === 0) {
      // Vortex Pull
      let cx = h.x + dirSign * W * 0.14, cy = hy;
      if (target) { cx = target.x; cy = target.y; }
      G.fx.push({ type: 'vortex', x: cx, y: cy, age: 0, dur: 1.05, r: 108 * (W / 390) });
      const R = 132 * (W / 390);
      const hitList = [];
      for (const e of G.enemies) if (!e.dead && visibleNow(e) && dist(cx, cy, e.x, e.y) < R) hitList.push(e);
      if (G.boss && !G.boss.dead && G.boss.visible && dist(cx, cy, G.boss.x, G.boss.y) < R + W * CFG.bossReach) hitList.push(G.boss);
      hitList.forEach((e, i) => {
        const a = (i / Math.max(1, hitList.length)) * TAU + 0.6;
        if (e === G.boss) {
          // heavy boss resists the pull: only dragged a little, kept at reach distance from the hero
          const ddx = cx - e.x, ddy = cy - e.y, dd = Math.hypot(ddx, ddy) || 1;
          let tx = e.x + ddx * 0.22, ty = e.y + ddy * 0.22;
          const hd = Math.hypot(tx - h.x, ty - h.y) || 1;
          const minSep = W * (CFG.bossSep + 0.02);
          if (hd < minSep) { tx = h.x + ((tx - h.x) / hd) * minSep; ty = h.y + ((ty - h.y) / hd) * minSep; }
          const cl = clampIsland(tx, ty, 0.94); tx = cl.x; ty = cl.y;
          e.pull = { x: tx, y: ty, t: 0, dur: 0.42 };
        } else {
          const rad = 30 * (W / 390);
          e.pull = { x: cx + Math.cos(a) * rad, y: cy + Math.sin(a) * rad * 0.6, t: 0, dur: 0.42 };
        }
        e.pulled = 2.6; e.aggro = true;
        let d = dmgBase * rand(0.95, 1.05); let style = 'normal'; if (critRoll()) { d *= 2; style = 'crit'; }
        damageEnemy(e, d, style, { fromX: cx });
        spawnSparks(e.x, e.y - 16, 6, '#8fe6ff', 190);
      });
      sfx.vortex();
      pushAp();
    } else if (sk === 1) {
      // Frost Nova
      const R = 130 * (W / 390);
      G.fx.push({ type: 'frost', x: h.x, y: h.y - 4, age: 0, dur: 0.68, r: R });
      const hitList = [];
      for (const e of G.enemies) if (!e.dead && visibleNow(e) && dist(h.x, h.y, e.x, e.y) < R + 8) hitList.push(e);
      if (G.boss && !G.boss.dead && G.boss.visible && effDist(G.boss, h.x, h.y) < R + 8) hitList.push(G.boss);
      hitList.forEach((e) => {
        e.frozen = e === G.boss ? 1.3 : 2.3; e.aggro = true;
        let d = dmgBase * rand(0.95, 1.05); let style = 'normal'; if (critRoll()) { d *= 2; style = 'crit'; }
        damageEnemy(e, d, style, { fromX: h.x });
        spawnSnow(e.x, e.y - 22, 8);
      });
      spawnSnow(h.x, h.y - 20, 22);
      sfx.frost();
      pushAp();
    } else if (sk === 2) {
      // Arcane Slash
      const ang = target ? Math.atan2((target.y - 10) - hy, target.x - h.x) : (dirSign > 0 ? 0 : Math.PI);
      const R = 128 * (W / 390);
      G.fx.push({ type: 'bigslash', x: h.x + Math.cos(ang) * W * 0.02, y: hy, ang: ang, age: 0, dur: 0.52, r: R });
      let shattered = 0;
      const hitList = [];
      for (const e of G.enemies) {
        if (e.dead || !visibleNow(e)) continue;
        const d = dist(h.x, hy, e.x, e.y - 12);
        if (d < R + 34 * (W / 390)) hitList.push(e);
      }
      if (G.boss && !G.boss.dead && G.boss.visible) {
        const d = effDist(G.boss, h.x, hy);
        if (d < R + 30 * (W / 390)) hitList.push(G.boss);
      }
      hitList.forEach((e) => {
        const isFrozen = e.frozen > 0, isPulled = e.pulled > 0;
        let d = dmgBase * rand(0.96, 1.06); let style = 'normal';
        if (isFrozen || isPulled) {
          d *= 2; style = 'shatter'; shattered++;
          e.frozen = 0;
          spawnShards(e.x, e.y - 20, 12, '#ffe6a8'); spawnStars(e.x, e.y - 24, 5, '#ffe07a');
          G.fx.push({ type: 'burst', x: e.x, y: e.y - 22, age: 0, dur: 0.32, r: 52 * (W / 390), color: '255,214,110' });
          sfx.shatter();
          G.shake = Math.max(G.shake, 6);
        } else if (critRoll()) { d *= 2; style = 'crit'; }
        damageEnemy(e, d, style, { fromX: h.x });
      });
      sfx.arcane();
      G.shake = Math.max(G.shake, 3);
      pushAp();
    } else if (sk === 3) {
      // Starfall Smite
      let tx = h.x + dirSign * W * 0.16, ty = hy + 10;
      if (target) { tx = target.x; ty = target.y; }
      const R = 88 * (W / 390);
      G.fx.push({ type: 'star', x: tx, y: ty, age: 0, dur: 1.08, r: R, hit: false, dmg: dmgBase, crit: critRoll() });
      addFloat('+' + S.ap + ' AP', h.x + rand(-10, 10), h.y - heroH() * 1.14, 'ap', 1.0);
      // note: pushAp handled inside fx on hit for star; so return early
      return;
    }
  }

  function starHit(f) {
    const s = stats();
    const R = f.r * 1.14;
    const hitList = [];
    for (const e of G.enemies) if (!e.dead && visibleNow(e) && dist(f.x, f.y, e.x, e.y) < R) hitList.push(e);
    if (G.boss && !G.boss.dead && G.boss.visible && dist(f.x, f.y, G.boss.x, G.boss.y) < R + W * CFG.bossReach) hitList.push(G.boss);
    hitList.forEach((e) => {
      let d = f.dmg * rand(0.96, 1.06); let style = 'normal';
      if (f.crit || Math.random() < s.crit) { d *= 2; style = 'crit'; }
      if (e.frozen > 0 || e.pulled > 0) { /* star is not a shatter skill */ }
      damageEnemy(e, d, style, { fromX: f.x });
    });
    G.fx.push({ type: 'burst', x: f.x, y: f.y, age: 0, dur: 0.4, r: f.r * 1.1, color: '255,226,140' });
    spawnStars(f.x, f.y - 10, 16, '#ffe07a'); spawnSparks(f.x, f.y, 22, '#fff3c4', 320);
    spawnMist(f.x, f.y, 6, 30);
    G.shake = Math.max(G.shake, 9); G.flash = Math.max(G.flash, 0.28);
    sfx.star();
  }

  /* ------------------------------------------------------------------ *
   *  Update: play mode
   * ------------------------------------------------------------------ */
  function updatePlay(dt) {
    const h = G.hero, s = stats();

    // phase timers
    if (G.phaseT > 0) {
      G.phaseT -= dt;
      if (G.phaseT <= 0) {
        if (G.pendingWave != null) { const w = G.pendingWave; G.pendingWave = null; spawnWave(w); }
        if (G.pendingBoss) { G.pendingBoss = false; spawnBoss(); }
      }
    }
    if (G.blessT > 0) G.blessT -= dt;
    if (G.comboT > 0) { G.comboT -= dt; if (G.comboT <= 0) { G.comboStep = 0; G.comboCount = 0; } }

    // hero
    if (h.dead > 0) {
      h.dead -= dt;
      if (h.dead <= 0) {
        h.dead = 0; h.hp = s.maxHp;
        const p = makeHeroPos(); h.x = p.x; h.y = p.y;
        G.fx.push({ type: 'beam', x: h.x, y: h.y, age: 0, dur: 0.7, r: 26 * (W / 390), color: '140,230,255' });
        G.fx.push({ type: 'ring', x: h.x, y: h.y, age: 0, dur: 0.6, r: 70 * (W / 390), color: '140,230,255' });
        spawnStars(h.x, h.y - heroH() * 0.5, 12, '#bff1ff');
      }
    } else {
      // ---- hero movement & combat ----
      if (h.manualT > 0) h.manualT -= dt;
      if (h.manual && h.manualT <= 0) h.manual = false;
      if (h.atkT > 0) h.atkT -= dt;
      if (G.skillGap > 0) G.skillGap -= dt;
      if (h.attackAnim > 0) h.attackAnim -= dt;
      if (h.hurtT > 0) h.hurtT -= dt;
      for (let i = h.ghosts.length - 1; i >= 0; i--) { h.ghosts[i].age += dt; if (h.ghosts[i].age > 0.26) h.ghosts.splice(i, 1); }

      revealAround(h.x, h.y, dt);

      const near = nearestEnemy(h.x, h.y, 1e9);
      const dNear = near ? dist(h.x, h.y, near.x, near.y) : 1e9;
      h.inCombat = !!near && dNear < W * 0.47;

      let dst = null; // {x,y,stopAt}
      if (h.manual) {
        dst = { x: h.mtx, y: h.mty, stopAt: 0 };
      } else if (state.auto) {
        dst = autoTarget();
      }
      if (!dst && near && dNear < W * 0.48) dst = { x: near.x, y: near.y, stopAt: reachOf(near) - 8 };

      let mvx = 0, mvy = 0;
      if (dst) {
        const d = dist(h.x, h.y, dst.x, dst.y);
        const stopAt = dst.stopAt || 0;
        if (d > stopAt + 3) {
          const spd = s.moveSpd * W;
          const step = Math.min(d - stopAt, spd * dt);
          mvx = ((dst.x - h.x) / d) * step; mvy = ((dst.y - h.y) / d) * step;
          h.x += mvx; h.y += mvy;
          const cl = clampIsland(h.x, h.y, 0.97); h.x = cl.x; h.y = cl.y;
          h.moving = true; h.walkT += dt;
          if (Math.abs(mvx) > 0.02) h.facing = mvx > 0 ? 1 : -1;
        } else {
          h.moving = false;
          if (h.manual) { const dd = dist(h.x, h.y, dst.x, dst.y); if (dd < 8) h.manual = false; }
        }
      } else {
        h.moving = false;
      }
      // facing when idle in combat
      if (!h.moving && near && dNear < W * 0.5) h.facing = near.x >= h.x ? 1 : -1;

      // attacks & skills
      if (near && dNear <= reachOf(near) + 6) {
        if (h.atkT <= 0) basicAttack(near);
        // skills: first ready slot in the configured order (paced by skillGap)
        if (G.skillGap <= 0) {
          for (let slot = 0; slot < state.order.length; slot++) {
            const sk = state.order[slot];
            if (G.skills[sk].cd <= 0 && hasTargetInRange(CFG.skills[sk].range)) {
              const tg = (sk === 1) ? null : pickTarget();
              castSkill(sk, slot, tg);
              slotFlash(slot);
              break;
            }
          }
        }
      }
      // skill cooldowns
      for (let i = 0; i < 4; i++) if (G.skills[i].cd > 0) G.skills[i].cd = Math.max(0, G.skills[i].cd - dt);

      // chest opening
      if (G.phase === 'chest' && G.chest && G.chest.visible && !G.chest.opened && dist(h.x, h.y, G.chest.x, G.chest.y) < W * 0.11) openChest();
      // shrine blessing
      if (G.shrine && G.shrine.visible && !G.shrine.used && G.blessT <= 0 && dist(h.x, h.y, G.shrine.x, G.shrine.y) < W * 0.10) {
        G.shrine.used = true; G.blessT = 45; h.hp = s.maxHp;
        G.fx.push({ type: 'beam', x: G.shrine.x, y: G.shrine.y, age: 0, dur: 0.9, r: 30 * (W / 390), color: '140,230,255' });
        G.fx.push({ type: 'ring', x: G.shrine.x, y: G.shrine.y, age: 0, dur: 0.7, r: 80 * (W / 390), color: '255,214,110' });
        spawnStars(G.shrine.x, G.shrine.y - 40, 12, '#bff1ff');
        G.floats.push({ text: t('shrine_bless'), x: G.shrine.x, y: G.shrine.y - 90 * (W / 390), style: 'gold', age: 0, dur: 1.5 });
        sfx.levelUp();
      }
      // passive out-of-combat regen
      if (!h.inCombat && h.hp < s.maxHp) h.hp = Math.min(s.maxHp, h.hp + s.maxHp * 0.02 * dt);
    }

    // enemies
    for (let i = G.enemies.length - 1; i >= 0; i--) {
      const e = G.enemies[i];
      if (e.dead) { e.deadT += dt; if (e.deadT > 0.36) G.enemies.splice(i, 1); continue; }
      updateEnemy(e, dt);
    }
    if (G.boss) {
      if (G.boss.dead) { G.boss.deadT += dt; }
      else updateBoss(G.boss, dt);
    }

    // projectiles
    for (let i = G.projs.length - 1; i >= 0; i--) {
      const p = G.projs[i]; p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += dt * 7;
      if (dist(p.x, p.y, G.hero.x, G.hero.y - heroH() * 0.4) < W * 0.055 || p.age > 2.2) {
        if (p.age <= 2.2) { dealHeroDamage(p.dmg, p.x); spawnShards(p.x, p.y, 5, '#bfe9ff'); }
        G.projs.splice(i, 1);
      }
    }

    // stage clear countdown
    if (G.phase === 'clear') {
      G.clearedT += dt;
      if (G.clearedT > 2.3) { nextStage(); }
    }
  }

  function autoTarget() {
    const h = G.hero;
    if (G.boss && !G.boss.dead && G.boss.visible && G.boss.spawnT <= 0) return { x: G.boss.x, y: G.boss.y, stopAt: W * CFG.bossSep };
    if (G.phase === 'chest' && G.chest && !G.chest.opened) return { x: G.chest.x, y: G.chest.y, stopAt: W * 0.075 };
    if (G.shrine && G.shrine.visible && !G.shrine.used && G.blessT <= 0 && G.phase !== 'clear') return { x: G.shrine.x, y: G.shrine.y, stopAt: W * 0.07 };
    // nearest unrevealed item cell
    let best = null, bd = 1e9;
    const consider = (x, y) => {
      if (isRevealedAt(x, y)) return;
      const c = cellAt(x, y); if (!c) return;
      const p = cellPx(c); const d = dist(h.x, h.y, p.x, p.y);
      if (d < bd) { bd = d; best = { x: p.x, y: p.y, stopAt: 0 }; }
    };
    for (const e of G.enemies) if (!e.dead) consider(e.x, e.y);
    if (G.chest && !G.chest.visible) consider(G.chest.x, G.chest.y);
    if (G.shrine && !G.shrine.visible) consider(G.shrine.x, G.shrine.y);
    if (best) return best;
    // nearest visible enemy
    let near = null, nd = 1e9;
    for (const e of G.enemies) { if (e.dead || !visibleNow(e)) continue; const d = dist(h.x, h.y, e.x, e.y); if (d < nd) { nd = d; near = e; } }
    if (near) return { x: near.x, y: near.y, stopAt: reachOf(near) - 8 };
    return null;
  }

  function updateEnemy(e, dt) {
    e.phase += dt; e.moving = false;
    if (e.spawnT > 0) e.spawnT -= dt;
    if (e.flash > 0) e.flash -= dt;
    e.rx *= Math.pow(0.001, dt); e.ry *= Math.pow(0.001, dt);
    const revealed = isRevealedAt(e.x, e.y);
    e.visible = revealed || e.spawnT > 0;
    if (!e.visible) return;
    if (e.frozen > 0) e.frozen -= dt;
    if (e.pulled > 0) e.pulled -= dt;
    if (e.pull) {
      const p = e.pull; p.t += dt; const k = easeOut(clamp(p.t / p.dur, 0, 1));
      const sx = e.x, sy = e.y;
      e.x = lerp(sx, p.x, k * 0.35 + 0.65 * k); e.y = lerp(sy, p.y, k * 0.35 + 0.65 * k);
      if (p.t >= p.dur) { e.x = p.x; e.y = p.y; e.pull = null; }
      return;
    }
    const h = G.hero;
    if (h.dead > 0) return;
    const d = dist(e.x, e.y, h.x, h.y);
    e.atkT -= dt; e.iceCd -= dt;
    if (!e.aggro && d < W * 0.30) e.aggro = true;
    if (e.aggro && e.frozen <= 0) {
      if (d > W * 0.085) {
        const spd = e.spd * (e.frozen > 0 ? 0 : 1);
        if (spd > 0) { e.x += ((h.x - e.x) / d) * spd * dt; e.y += ((h.y - e.y) / d) * spd * dt; e.moving = true; const cl = clampIsland(e.x, e.y, 0.95); e.x = cl.x; e.y = cl.y; }
      } else if (e.atkT <= 0) {
        e.atkT = rand(1.35, 1.65);
        e.hop = 0.25;
        dealHeroDamage(e.dmg, e.x);
      }
    }
    if (e.hop > 0) e.hop -= dt;
    // ranged enemies (ice slime) shoot icicles
    if (enemyCfg(e.kind).ranged && e.iceCd <= 0 && d < W * 0.42 && e.frozen <= 0 && e.aggro) {
      e.iceCd = rand(2.8, 3.8);
      const ang = Math.atan2((h.y - heroH() * 0.4) - (e.y - 20), h.x - e.x);
      const spd = W * 0.62;
      G.projs.push({ x: e.x, y: e.y - 22 * (W / 390), vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, rot: ang, age: 0, dmg: Math.round(e.dmg * 0.75) });
      sfx.frost && SFX.click();
    }
  }

  function updateBoss(b, dt) {
    b.phase += dt;
    if (b.flash > 0) b.flash -= dt;
    b.rx *= Math.pow(0.001, dt); b.ry *= Math.pow(0.001, dt);
    if (b.spawnT > 0) { b.spawnT -= dt; b.alpha = 1 - clamp(b.spawnT / 0.85, 0, 1); if (b.spawnT <= 0) { b.visible = true; spawnMist(b.x, b.y, 10, 34); } return; }
    b.visible = true; b.alpha = 1;
    if (b.frozen > 0) b.frozen -= dt;
    if (b.pulled > 0) b.pulled -= dt;
    if (b.pull) { const p = b.pull; p.t += dt; const k = easeOut(clamp(p.t / p.dur, 0, 1)); b.x = lerp(b.x, p.x, k); b.y = lerp(b.y, p.y, k); if (p.t >= p.dur) { b.x = p.x; b.y = p.y; b.pull = null; } return; }
    const h = G.hero; if (h.dead > 0) { b.moving = false; return; }
    const d = dist(b.x, b.y, h.x, h.y);
    const hy = h.y - heroH() * 0.45;
    // attack timers
    b.atkT -= dt; b.slamCd -= dt;
    if (b.windup > 0) {
      b.windup -= dt; b.moving = false;
      if (b.windup <= 0) {
        // sweep hit
        const ang = b.ang || 0;
        G.fx.push({ type: 'bossslash', x: b.x, y: b.y - W * 0.02, ang, age: 0, dur: 0.34, r: 104 * (W / 390) });
        G.shake = Math.max(G.shake, 5); sfx.slash();
        const dd = dist(b.x, b.y, h.x, h.y);
        if (dd < W * 0.50) dealHeroDamage(b.dmg, b.x);
      }
      return;
    }
    if (b.frozen > 0) return;
    if (b.slamCd <= 0 && d < W * 0.55) {
      b.slamCd = rand(5.8, 7.2);
      G.fx.push({ type: 'slam', x: G.hero.x, y: G.hero.y, age: 0, dur: 0.95, r: 66 * (W / 390), dmg: b.slam, hit: false });
      sfx.slam();
      return;
    }
    if (d < W * 0.46 && b.atkT <= 0) {
      b.atkT = rand(2.0, 2.6);
      b.windup = 0.42;
      b.ang = Math.atan2(hy - (b.y - W * 0.02), h.x - b.x);
      G.fx.push({ type: 'ring', x: b.x, y: b.y, age: 0, dur: 0.42, r: 108 * (W / 390), color: '255,120,150' });
      return;
    }
    // move toward hero
    if (d > W * CFG.bossSep) {
      const spd = b.spd;
      b.x += ((h.x - b.x) / d) * spd * dt; b.y += ((h.y - b.y) / d) * spd * dt;
      const cl = clampIsland(b.x, b.y, 0.94); b.x = cl.x; b.y = cl.y;
      b.moving = true;
    } else b.moving = false;
  }

  function nextStage() {
    const prevRegion = regionId();
    state.stageNum++;
    if (regionOfStage(state.stageNum) === 2 && prevRegion === 1) {
      // cleared the Floating Ruins finale (4-12) → the Whispering Forest opens (resume deepest forest stage reached)
      state.region = 2;
      state.stageNum = Math.max(CFG.region2FromStage, state.stageR2 || CFG.region2FromStage);
    } else {
      state.region = regionOfStage(state.stageNum);
    }
    if (state.region === 1) state.stageR1 = state.stageNum; else state.stageR2 = state.stageNum;
    save();
    setupStage(false);
    if (regionId() !== prevRegion) {
      G.stageDirty = true; G.objDirty = true; hudCache.bossOn = null; hudCache.marks = '';
      buildAmbient();
      updateRegionUI();
      toast(t(regionCfg().nameKey) + ' · ' + t('stage', stageParts(state.stageNum)), 2200);
    }
  }

  /* Region switching (R1 · R2 chip / modal) — each region remembers its stage */
  function setRegion(r) {
    r = r === 2 ? 2 : 1;
    if (G.mode !== 'play' || r === regionId()) return;
    if (regionId() === 1) state.stageR1 = state.stageNum; else state.stageR2 = state.stageNum;
    state.region = r;
    if (r === 1) state.stageNum = 48;
    else { state.stageR2 = Math.max(CFG.region2FromStage, state.stageR2 || CFG.region2FromStage); state.stageNum = state.stageR2; }
    sfx.click();
    setupStage(false);
    buildAmbient();
    G.stageDirty = true; G.objDirty = true; hudCache.bossOn = null; hudCache.marks = ''; hudCache.boss = -1;
    updateRegionUI(); updateMusic();
    toast(t(regionCfg().nameKey) + ' · ' + t('stage', stageParts(state.stageNum)), 2000);
    save();
    syncHud();
  }

  function updateMusic() {
    if (!window.SFX || typeof SFX.music !== 'function') return;
    const bossOn = G.mode === 'play' && G.boss && !G.boss.dead && G.phase === 'boss';
    SFX.music(bossOn ? 'battle' : 'field');
  }

  /* ------------------------------------------------------------------ *
   *  Update: fx, particles, floats, banners
   * ------------------------------------------------------------------ */
  function updateFx(dt) {
    for (let i = G.fx.length - 1; i >= 0; i--) {
      const f = G.fx[i]; f.age += dt;
      if (f.type === 'star' && !f.hit && f.age >= 0.34) { f.hit = true; starHit(f); }
      if (f.type === 'slam' && !f.hit && f.age >= f.dur) {
        f.hit = true;
        G.fx.push({ type: 'burst', x: f.x, y: f.y, age: 0, dur: 0.38, r: f.r * 1.1, color: '255,120,120' });
        G.shake = Math.max(G.shake, 8);
        sfx.slam();
        spawnShards(f.x, f.y, 10, '#ffc0c8');
        if (dist(f.x, f.y, G.hero.x, G.hero.y) < f.r) dealHeroDamage(f.dmg, f.x);
      }
      if (f.age >= f.dur) G.fx.splice(i, 1);
    }
    // smoke trail while vortex / frost active
    for (const f of G.fx) {
      if (f.type === 'vortex' && Math.random() < dt * 30) {
        const a = rand(0, TAU), r = f.r * rand(0.6, 1.0);
        G.parts.push({ type: 'dot', x: f.x + Math.cos(a) * r, y: f.y + Math.sin(a) * r * 0.55, vx: -Math.cos(a) * 90, vy: -Math.sin(a) * 50, grav: 0, drag: 0.95, size: rand(1.6, 3.4) * (W / 390), color: '#8fe6ff', life: 0, maxLife: 0.45, rot: 0, vr: 0, delay: 0, home: null });
      }
      if (f.type === 'frost' && f.age < 0.3 && Math.random() < dt * 40) {
        const a = rand(0, TAU), r = f.r * rand(0.3, 0.92);
        G.parts.push({ type: 'snow', x: f.x + Math.cos(a) * r, y: f.y - 10 + Math.sin(a) * r * 0.5, vx: rand(-20, 20), vy: rand(-50, -10), grav: 40, drag: 0.96, size: rand(1.8, 3.6) * (W / 390), color: '#dff6ff', life: 0, maxLife: rand(0.4, 0.8), rot: 0, vr: 0, delay: 0, home: null });
      }
    }
  }

  function updateParts(dt) {
    const remove = [];
    for (let i = 0; i < G.parts.length; i++) {
      const p = G.parts[i];
      if (p.type === 'mote' || p.type === 'petal') { updateAmbientPart(p, dt); continue; }
      p.life += dt;
      if (p.home) {
        const t0 = p.delay;
        if (p.life < t0) {
          p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.grav * dt; p.vx *= Math.pow(p.drag, dt * 60); p.rot += p.vr * dt;
        } else {
          if (p.hx === 0 && p.hy === 0) { p.hx = p.x; p.hy = p.y; }
          const k = clamp((p.life - t0) / (p.maxLife - t0), 0, 1);
          const e = easeIn(k);
          p.x = lerp(p.hx, p.home.x, e); p.y = lerp(p.hy, p.home.y, e) - Math.sin(k * Math.PI) * 24 * (W / 390);
          if (k >= 1) { remove.push(i); if (Math.random() < 0.4) sfx.coin(); continue; }
        }
      } else {
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.grav * dt; p.vx *= Math.pow(p.drag, dt * 60); p.rot += p.vr * dt;
      }
      if (p.life >= p.maxLife) remove.push(i);
    }
    for (let i = remove.length - 1; i >= 0; i--) G.parts.splice(remove[i], 1);
    if (G.parts.length > 520) G.parts.splice(0, G.parts.length - 520);
  }

  function updateAmbientPart(p, dt) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; p.life += dt;
    if (p.x < -20) p.x = W + 20; if (p.x > W + 20) p.x = -20;
    if (p.y < -20) p.y = H + 20; if (p.y > H + 20) p.y = -20;
  }

  function updateFloats(dt) {
    for (let i = G.floats.length - 1; i >= 0; i--) { const f = G.floats[i]; f.age += dt; f.y -= dt * 42 * (W / 390) * (f.age < f.dur * 0.6 ? 1 : 0.35); if (f.age >= f.dur) G.floats.splice(i, 1); }
    for (let i = G.banners.length - 1; i >= 0; i--) { const b = G.banners[i]; b.age += dt; if (b.age >= b.dur) G.banners.splice(i, 1); }
  }

  function updateCommon(dt) {
    if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 34);
    if (G.hurtFlash > 0) G.hurtFlash = Math.max(0, G.hurtFlash - dt * 1.9);
    if (G.goldFlash > 0) G.goldFlash = Math.max(0, G.goldFlash - dt * 1.8);
    if (G.flash > 0) G.flash = Math.max(0, G.flash - dt * 3.2);
    // ambient particles
    for (const p of G.ambientParts) updateAmbientPart(p, dt);
    for (const c of G.clouds) { c.x += c.vx * dt; if (c.x > W + c.w) c.x = -c.w; }
  }

  /* ------------------------------------------------------------------ *
   *  Rendering helpers
   * ------------------------------------------------------------------ */
  function drawBg() {
    const img = assets[regionCfg().bg] || assets.bg_floating_ruins; if (!img) return;
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const s = Math.max(W / iw, H / ih);
    const dw = iw * s, dh = ih * s;
    ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
  }

  function drawShadow(x, y, w, alpha) {
    ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.34);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, w);
    g.addColorStop(0, 'rgba(6,20,18,' + alpha + ')');
    g.addColorStop(0.55, 'rgba(6,20,18,' + alpha * 0.6 + ')');
    g.addColorStop(1, 'rgba(6,20,18,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, w, 0, TAU); ctx.fill(); ctx.restore();
  }

  function drawImageKey(key, cx, footY, h, o) {
    o = o || {};
    const img = (typeof key === 'string') ? assets[key] : key;
    if (!img || !img.naturalWidth) return;
    const w = (o.w != null) ? o.w : h * (img.naturalWidth / img.naturalHeight);
    ctx.save();
    ctx.translate(cx, footY);
    if (o.rot) ctx.rotate(o.rot);
    ctx.scale((o.flip ? -1 : 1) * (o.sx == null ? 1 : o.sx), o.sy == null ? 1 : o.sy);
    if (o.alpha != null) ctx.globalAlpha *= o.alpha;
    if (o.comp) ctx.globalCompositeOperation = o.comp;
    if (o.anchor != null) ctx.drawImage(img, -w * o.anchor, -h, w, h); else ctx.drawImage(img, -w / 2, -h, w, h);
    ctx.restore();
  }

  function drawEntities() {
    const list = [];
    if (G.chest && G.chest.visible) list.push({ y: G.chest.y, k: 'chest' });
    if (G.shrine && G.shrine.visible) list.push({ y: G.shrine.y, k: 'shrine' });
    for (const e of G.enemies) { if (!e.dead || e.deadT < 0.36) list.push({ y: e.y, k: 'enemy', e }); }
    if (G.boss && (G.boss.visible || (G.boss.dead && G.boss.deadT < 0.4))) list.push({ y: G.boss.y, k: 'boss' });
    if (G.hero) list.push({ y: G.hero.y, k: 'hero' });
    list.sort((a, b) => a.y - b.y);
    for (const it of list) {
      if (it.k === 'chest') drawChest();
      else if (it.k === 'shrine') drawShrine();
      else if (it.k === 'enemy') drawEnemy(it.e);
      else if (it.k === 'boss') drawBoss();
      else drawHero();
    }
  }

  function drawHero() {
    const h = G.hero; const key = 'hero_' + state.hero; const img = assets[key]; if (!img) return;
    const hh = heroH(), w = hh * (img.naturalWidth / img.naturalHeight);
    const blink = h.dead > 0 ? (Math.sin(G.t * 30) > 0 ? 0.35 : 0.9) : 1;
    drawShadow(h.x, h.y + 2, w * 0.34, 0.30 * blink);
    // afterimage ghosts (cyan)
    for (const g of h.ghosts) {
      const a = 0.34 * (1 - g.age / 0.26);
      drawImageKey(tinted(key, '#39d8ff'), g.x, g.y, hh, { alpha: a, flip: g.facing < 0, anchor: g.facing > 0 ? 0.45 : 0.55, comp: 'lighter' });
    }
    if (h.dead > 0) {
      drawImageKey(img, h.x, h.y, hh, { alpha: 0.35, flip: h.facing < 0, anchor: h.facing > 0 ? 0.45 : 0.55, sy: 0.9, sx: 1.02 });
      return;
    }
    const breathe = Math.sin(G.t * 2.4) * 0.011;
    const step = h.moving ? Math.abs(Math.sin(h.walkT * 10.5)) : 0;
    const hop = -step * hh * 0.028 - Math.sin(G.t * 1.8) * hh * 0.003;
    let dx = 0;
    if (h.attackAnim > 0) { const p = 1 - h.attackAnim / 0.3; dx = h.facing * Math.sin(clamp(p, 0, 1) * Math.PI) * hh * 0.085; }
    const tilt = h.moving ? Math.sin(h.walkT * 10.5) * 0.022 : Math.sin(G.t * 1.3) * 0.012;
    if (G.blessT > 0) {
      // blessing aura ring
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const gr = ctx.createRadialGradient(h.x, h.y - 4, 2, h.x, h.y - 4, w * 0.62);
      gr.addColorStop(0, 'rgba(255,220,130,.20)'); gr.addColorStop(0.6, 'rgba(120,220,255,.10)'); gr.addColorStop(1, 'rgba(120,220,255,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(h.x, h.y - 4, w * 0.62, w * 0.24, 0, 0, TAU); ctx.fill(); ctx.restore();
    }
    const anchor = h.facing > 0 ? 0.45 : 0.55;
    drawImageKey(img, h.x + dx, h.y + hop, hh, { flip: h.facing < 0, anchor, sx: (1 - breathe * 0.7) * (h.moving ? 1 + step * 0.012 : 1), sy: 1 + breathe + step * 0.02, rot: tilt * (h.facing > 0 ? 1 : -1) });
    if (h.hurtT > 0) {
      drawImageKey(tinted(key, '#ff5a6a'), h.x + dx, h.y + hop, hh, { flip: h.facing < 0, anchor, alpha: Math.min(0.42, h.hurtT * 1.6), sx: (1 - breathe * 0.7), sy: 1 + breathe, rot: tilt * (h.facing > 0 ? 1 : -1) });
    }
  }

  function drawEnemy(e) {
    const img = assets[e.key]; if (!img) return;
    const dims = enemyDims(e), w = dims.w, h = dims.h;
    const deadP = e.dead ? clamp(e.deadT / 0.36, 0, 1) : 0;
    const aggroMove = e.moving ? 1 : 0.25;
    const bounce = Math.sin(G.t * 7.5 + e.phase);
    const hopY = -Math.abs(Math.sin(G.t * 9 + e.phase)) * h * 0.11 * aggroMove - (e.hop > 0 ? Math.sin((e.hop / 0.25) * Math.PI) * h * 0.2 : 0);
    const sq = 1 + 0.075 * bounce * (e.moving ? 0.7 : 1);
    const spawnP = e.spawnT > 0 ? 1 - e.spawnT / 0.45 : 1;
    drawShadow(e.x, e.y + 2, w * 0.44, 0.27 * (1 - deadP) * Math.min(1, spawnP + 0.3));
    const cx = e.x + e.rx, cy = e.y + e.ry + hopY + deadP * 14;
    const sc = (0.6 + 0.4 * spawnP) * (1 + deadP * 0.25);
    const alpha = Math.min(1, spawnP) * (1 - deadP);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sc * (1 / sq), sc * sq);
    ctx.globalAlpha = alpha;
    ctx.drawImage(img, -w / 2, -h, w, h);
    if (e.flash > 0) { ctx.globalAlpha = alpha * Math.min(0.85, e.flash * 7); ctx.drawImage(tinted(e.key, '#ffffff'), -w / 2, -h, w, h); }
    if (e.frozen > 0) {
      ctx.globalAlpha = alpha * 0.52; ctx.drawImage(tinted(e.key, '#6fd4ff'), -w / 2, -h, w, h);
      ctx.globalAlpha = alpha; ctx.fillStyle = 'rgba(225,248,255,.85)';
      ctx.beginPath(); const ix = w * 0.3, iy = -h * 0.52;
      ctx.moveTo(ix, iy - h * 0.16); ctx.lineTo(ix + w * 0.09, iy); ctx.lineTo(ix, iy + h * 0.16); ctx.lineTo(ix - w * 0.09, iy); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    if (e.pulled > 0 && !e.dead) {
      ctx.save(); ctx.globalAlpha = 0.75; ctx.strokeStyle = 'rgba(120,225,255,.9)'; ctx.lineWidth = 1.6 * (W / 390);
      ctx.beginPath(); ctx.ellipse(e.x, e.y + 1, w * 0.36, w * 0.11, 0, 0, TAU); ctx.stroke(); ctx.restore();
    }
    // mini hp bar when damaged
    if (!e.dead && e.hp < e.maxHp) {
      const bw = w * 0.72, bx = e.x - bw / 2, by = e.y - h - 9 * (W / 390);
      ctx.fillStyle = 'rgba(8,20,40,.72)'; ctx.fillRect(bx - 1, by - 1, bw + 2, 5 * (W / 390) + 2);
      ctx.fillStyle = enemyCfg(e.kind).rare ? '#ffd75a' : '#7fe6ff'; ctx.fillRect(bx, by, bw * clamp(e.hp / e.maxHp, 0, 1), 5 * (W / 390));
    }
  }

  function drawBoss() {
    const b = G.boss; const img = assets[b.key]; if (!img) return;
    const bd = bossDims(b), w = bd.w, h = bd.h;
    const deadP = b.dead ? clamp(b.deadT / 0.4, 0, 1) : 0;
    const sp = b.spawnT > 0 ? 1 - b.spawnT / 0.85 : 1;
    drawShadow(b.x, b.y + 2, w * 0.36, 0.32 * (1 - deadP) * sp);
    const breathe = Math.sin(G.t * 1.8) * 0.012;
    const wind = b.windup > 0 ? Math.sin((b.windup / 0.42) * Math.PI) * -0.05 : 0;
    ctx.save();
    ctx.translate(b.x + b.rx, b.y + b.ry + deadP * 10);
    ctx.scale(1 * (1 - deadP * 0.1), (0.72 + 0.28 * sp) * (1 + breathe));
    ctx.globalAlpha = (1 - deadP) * Math.min(1, sp);
    ctx.rotate(wind + (b.moving ? Math.sin(G.t * 6) * 0.014 : 0));
    ctx.drawImage(img, -w / 2, -h, w, h);
    if (b.flash > 0) { ctx.globalAlpha = Math.min(0.9, b.flash * 7); ctx.drawImage(tinted(b.key, '#ffffff'), -w / 2, -h, w, h); }
    if (b.frozen > 0) { ctx.globalAlpha = 0.42; ctx.drawImage(tinted(b.key, '#6fd4ff'), -w / 2, -h, w, h); }
    ctx.restore();
    // eyes glow pulse
    if (!b.dead && sp >= 1) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const gx = b.x + b.rx, gy = b.y - h * 0.86;
      const g = ctx.createRadialGradient(gx, gy, 1, gx, gy, w * 0.22);
      const a = 0.25 + 0.15 * Math.sin(G.t * 4);
      g.addColorStop(0, 'rgba(150,240,255,' + a + ')'); g.addColorStop(1, 'rgba(150,240,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(gx, gy, w * 0.22, 0, TAU); ctx.fill(); ctx.restore();
    }
  }

  function drawChest() {
    const c = G.chest; const rc = regionCfg(); const img = assets[rc.chestKey]; if (!img) return;
    const w = W * rc.chestW, h = w * (img.naturalHeight / img.naturalWidth);
    let bounce = 0, sc = 1;
    if (c.opened) { c.openT += 0.016; const p = clamp(c.openT / 0.45, 0, 1); bounce = Math.sin(p * Math.PI) * h * 0.35; sc = 1 + Math.sin(p * Math.PI) * 0.18; }
    const pulse = 0.5 + 0.5 * Math.sin(G.t * 3 + c.pulse);
    if (!c.opened && G.phase !== 'boss' && !(G.phase === 'clear')) {
      // glow
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const gr = ctx.createRadialGradient(c.x, c.y - h * 0.45, 2, c.x, c.y - h * 0.45, w * 0.85);
      const a = c.ready ? 0.5 + 0.25 * pulse : 0.22 + 0.1 * pulse;
      gr.addColorStop(0, 'rgba(255,226,140,' + a + ')'); gr.addColorStop(0.5, 'rgba(255,200,100,' + a * 0.4 + ')'); gr.addColorStop(1, 'rgba(255,200,100,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(c.x, c.y - h * 0.45, w * 0.85, 0, TAU); ctx.fill(); ctx.restore();
    }
    drawShadow(c.x, c.y + 2, w * 0.48, 0.28);
    ctx.save(); ctx.translate(c.x, c.y - bounce); ctx.scale(sc, sc);
    ctx.drawImage(img, -w / 2, -h, w, h);
    ctx.restore();
    if (!c.opened && c.ready && Math.random() < 0.08) {
      G.parts.push({ type: 'star', x: c.x + rand(-w * 0.4, w * 0.4), y: c.y - h * rand(0.2, 0.9), vx: rand(-8, 8), vy: rand(-40, -18), grav: 0, drag: 0.98, size: rand(3, 6) * (W / 390), color: '#ffe07a', life: 0, maxLife: rand(0.5, 0.9), rot: rand(0, 6), vr: rand(-3, 3), delay: 0, home: null });
    }
  }

  function drawShrine() {
    const s = G.shrine; const rc = regionCfg(); const img = assets[rc.shrineKey]; if (!img) return;
    const w = W * rc.shrineW, h = w * (img.naturalHeight / img.naturalWidth);
    const pulse = 0.5 + 0.5 * Math.sin(G.t * 2.2 + s.pulse);
    if (!s.used) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const gr = ctx.createRadialGradient(s.x, s.y - h * 0.75, 2, s.x, s.y - h * 0.75, w * 1.1);
      gr.addColorStop(0, 'rgba(120,225,255,' + (0.32 + 0.18 * pulse) + ')'); gr.addColorStop(1, 'rgba(120,225,255,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(s.x, s.y - h * 0.75, w * 1.1, 0, TAU); ctx.fill(); ctx.restore();
    }
    drawShadow(s.x, s.y + 2, w * 0.55, 0.26);
    drawImageKey(img, s.x, s.y, undefined, { w, alpha: s.used ? 0.78 : 1 });
  }

  /* ---------------- FX drawing ---------------- */
  function groundFx(f) {
    if (f.type === 'slam') {
      const p = clamp(f.age / f.dur, 0, 1);
      ctx.save(); ctx.translate(f.x, f.y); ctx.scale(1, 0.5);
      ctx.fillStyle = 'rgba(255,70,80,' + (0.10 + 0.10 * Math.sin(f.age * 30)) + ')';
      ctx.beginPath(); ctx.arc(0, 0, f.r, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,140,140,.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, f.r, 0, TAU); ctx.stroke();
      ctx.fillStyle = 'rgba(255,120,120,' + (0.25 + 0.2 * p) + ')'; ctx.beginPath(); ctx.arc(0, 0, f.r * p, 0, TAU); ctx.fill();
      ctx.restore();
    } else if (f.type === 'vortex') {
      const p = clamp(f.age / f.dur, 0, 1), a = Math.min(1, p * 5) * (1 - Math.max(0, p - 0.7) / 0.3);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(f.x, f.y); ctx.scale(1, 0.5);
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, f.r);
      g.addColorStop(0, 'rgba(150,235,255,' + 0.35 * a + ')'); g.addColorStop(0.6, 'rgba(50,150,230,' + 0.22 * a + ')'); g.addColorStop(1, 'rgba(20,80,160,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, f.r, 0, TAU); ctx.fill(); ctx.restore();
    } else if (f.type === 'frost') {
      const p = clamp(f.age / f.dur, 0, 1);
      ctx.save(); ctx.translate(f.x, f.y); ctx.scale(1, 0.5);
      ctx.strokeStyle = 'rgba(170,236,255,' + 0.32 * (1 - p) + ')'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, f.r * easeOut(p), 0, TAU); ctx.stroke(); ctx.restore();
    }
  }

  function frontFx(f) {
    const p = clamp(f.age / f.dur, 0, 1);
    const K = W / 390;
    ctx.save();
    if (f.type === 'slash') {
      ctx.globalCompositeOperation = 'lighter';
      const a = 1 - p;
      ctx.translate(f.x, f.y); ctx.rotate(f.ang);
      ctx.lineCap = 'round';
      const sweep = 1.7, r = f.r * (0.9 + 0.15 * easeOut(p));
      ctx.globalAlpha = a * 0.75; ctx.strokeStyle = 'rgba(60,200,255,.9)'; ctx.lineWidth = 16 * K * (1 - p * 0.4);
      ctx.beginPath(); ctx.arc(0, 0, r, -sweep / 2 + p * 0.4, sweep / 2); ctx.stroke();
      ctx.globalAlpha = a; ctx.strokeStyle = 'rgba(240,252,255,.98)'; ctx.lineWidth = 5.5 * K * (1 - p * 0.4);
      ctx.beginPath(); ctx.arc(0, 0, r, -sweep / 2 + 0.25 + p * 0.4, sweep / 2); ctx.stroke();
    } else if (f.type === 'bigslash') {
      ctx.globalCompositeOperation = 'lighter';
      const a = p < 0.62 ? 1 : clamp((1 - p) / 0.38, 0, 1);
      ctx.translate(f.x, f.y - heroH() * 0.02); ctx.rotate(f.ang);
      ctx.lineCap = 'round';
      const sweepP = easeOut(clamp(p * 2.2, 0, 1));
      const r = f.r * (0.92 + 0.08 * easeOut(p));
      const a0 = -1.42, a1 = a0 + 2.9 * sweepP;
      // outer gold rim
      ctx.globalAlpha = a * 0.95; ctx.strokeStyle = 'rgba(255,214,120,.95)'; ctx.lineWidth = 5 * K;
      ctx.beginPath(); ctx.arc(0, 0, r + 3 * K, a0, a1); ctx.stroke();
      // cyan body
      ctx.globalAlpha = a * 0.8; ctx.strokeStyle = 'rgba(72,208,255,.85)'; ctx.lineWidth = 30 * K * (1 - p * 0.35);
      ctx.beginPath(); ctx.arc(0, 0, r, a0 + 0.1, a1); ctx.stroke();
      // white hot core
      ctx.globalAlpha = a; ctx.strokeStyle = 'rgba(240,252,255,.97)'; ctx.lineWidth = 13 * K * (1 - p * 0.35);
      ctx.beginPath(); ctx.arc(0, 0, r - 2 * K, a0 + 0.18, a1); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,1)'; ctx.lineWidth = 5 * K * (1 - p * 0.35);
      ctx.beginPath(); ctx.arc(0, 0, r - 3 * K, a0 + 0.26, a1); ctx.stroke();
      // inner echo arcs
      ctx.globalAlpha = a * 0.55; ctx.strokeStyle = 'rgba(130,232,255,.9)'; ctx.lineWidth = 9 * K * (1 - p * 0.4);
      ctx.beginPath(); ctx.arc(0, 0, r * 0.70, a0 + 0.7, a1 - 0.15); ctx.stroke();
      ctx.globalAlpha = a * 0.4; ctx.strokeStyle = 'rgba(255,224,150,.9)'; ctx.lineWidth = 3 * K;
      ctx.beginPath(); ctx.arc(0, 0, r * 0.52, a0 + 0.9, a1 - 0.3); ctx.stroke();
      // leading edge star flash
      if (p < 0.7) {
        const lx = Math.cos(a1) * r, ly = Math.sin(a1) * r;
        ctx.globalAlpha = a; ctx.strokeStyle = 'rgba(255,252,235,.95)'; ctx.lineWidth = 2.4 * K;
        for (let i = 0; i < 6; i++) { const an = i * Math.PI / 3 + p * 2; const L = (14 + 20 * Math.sin(p * Math.PI)) * K; ctx.beginPath(); ctx.moveTo(lx + Math.cos(an) * 6 * K, ly + Math.sin(an) * 6 * K); ctx.lineTo(lx + Math.cos(an) * (6 + L), ly + Math.sin(an) * (6 + L)); ctx.stroke(); }
      }
      // sparkles along arc
      if (Math.random() < 0.7) { const an = rand(a0, a1); spawnSparks(f.x + Math.cos(f.ang + an) * r, f.y + Math.sin(f.ang + an) * r, 1, '#bff1ff', 90); }
    } else if (f.type === 'vortex') {
      const a = Math.min(1, p * 6) * (1 - clamp((p - 0.72) / 0.28, 0, 1));
      ctx.globalCompositeOperation = 'lighter'; ctx.translate(f.x, f.y);
      ctx.lineCap = 'round';
      const rot = f.age * 9;
      for (let arm = 0; arm < 3; arm++) {
        for (let k = 0; k < 3; k++) {
          const rr = f.r * (0.28 + 0.23 * k) * (1 - p * 0.25);
          const a0 = rot + arm * 2.094 + k * 0.5, span = 1.25 - k * 0.15;
          ctx.globalAlpha = a * (0.85 - k * 0.18);
          ctx.strokeStyle = k === 0 ? 'rgba(235,252,255,.95)' : 'rgba(90,215,255,.9)';
          ctx.lineWidth = (7 - k * 1.8) * K * (1 - p * 0.5);
          ctx.beginPath(); ctx.ellipse(0, 0, rr, rr * 0.55, 0, a0, a0 + span); ctx.stroke();
        }
      }
      const gr = ctx.createRadialGradient(0, 0, 1, 0, 0, f.r * 0.4);
      gr.addColorStop(0, 'rgba(210,248,255,' + 0.5 * a + ')'); gr.addColorStop(1, 'rgba(90,200,255,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, f.r * 0.4, 0, TAU); ctx.fill();
    } else if (f.type === 'frost') {
      ctx.globalCompositeOperation = 'lighter'; ctx.translate(f.x, f.y); ctx.scale(1, 0.52);
      const r = f.r * easeOut(Math.min(1, p * 1.15));
      ctx.globalAlpha = (1 - p) * 0.95;
      ctx.strokeStyle = 'rgba(170,235,255,.95)'; ctx.lineWidth = (16 * (1 - p) + 3) * K;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.98)'; ctx.lineWidth = (6 * (1 - p) + 1.5) * K;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
      // frost crystals on the ring
      ctx.globalAlpha = (1 - p);
      for (let i = 0; i < 12; i++) {
        const an = i * TAU / 12 + 0.26; const cx = Math.cos(an) * r, cy = Math.sin(an) * r;
        const s = (7 + 5 * Math.sin(i * 1.7)) * K * (1 - p * 0.4);
        ctx.fillStyle = 'rgba(225,248,255,.95)';
        ctx.beginPath(); ctx.moveTo(cx, cy - s); ctx.lineTo(cx + s * 0.5, cy); ctx.lineTo(cx, cy + s); ctx.lineTo(cx - s * 0.5, cy); ctx.closePath(); ctx.fill();
      }
    } else if (f.type === 'star') {
      const hitT = clamp((f.age - 0.34) / (f.dur - 0.34), 0, 1);
      ctx.translate(f.x, f.y);
      if (!f.hit) {
        // telegraph reticle
        const q = clamp(f.age / 0.34, 0, 1);
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.85; ctx.strokeStyle = 'rgba(255,226,140,.9)'; ctx.lineWidth = 2.2 * K;
        ctx.beginPath(); ctx.ellipse(0, 0, f.r * (1.45 - 0.45 * q), f.r * 0.5 * (1.45 - 0.45 * q), 0, 0, TAU); ctx.stroke();
        ctx.globalAlpha = 0.5; ctx.fillStyle = 'rgba(255,226,140,.35)';
        ctx.beginPath(); ctx.ellipse(0, 0, f.r * q, f.r * 0.5 * q, 0, 0, TAU); ctx.fill();
        // falling streak
        ctx.globalAlpha = 0.9; ctx.fillStyle = 'rgba(255,252,235,.95)';
        ctx.beginPath(); ctx.ellipse(0, -H * 0.5 * (1 - q) - 10, 2.6 * K, 26 * K, 0, 0, TAU); ctx.fill();
      } else {
        const a = 1 - hitT;
        ctx.globalCompositeOperation = 'lighter';
        // pillar from sky
        const bw = f.r * (0.62 - 0.28 * hitT), topY = -f.y - 40;
        const lg = ctx.createLinearGradient(0, topY, 0, 0);
        lg.addColorStop(0, 'rgba(255,255,255,0)');
        lg.addColorStop(0.55, 'rgba(255,246,210,' + (0.55 * a) + ')');
        lg.addColorStop(1, 'rgba(255,255,255,' + (0.95 * a) + ')');
        ctx.fillStyle = lg;
        ctx.beginPath(); ctx.moveTo(-bw, topY); ctx.lineTo(bw, topY); ctx.lineTo(bw * 0.62, 0); ctx.lineTo(-bw * 0.62, 0); ctx.closePath(); ctx.fill();
        // outer glow beams
        const lg2 = ctx.createLinearGradient(0, topY, 0, 0);
        lg2.addColorStop(0, 'rgba(120,220,255,0)'); lg2.addColorStop(1, 'rgba(130,225,255,' + (0.45 * a) + ')');
        ctx.fillStyle = lg2;
        ctx.beginPath(); ctx.moveTo(-bw * 1.9, topY); ctx.lineTo(bw * 1.9, topY); ctx.lineTo(bw * 1.25, 0); ctx.lineTo(-bw * 1.25, 0); ctx.closePath(); ctx.fill();
        // ground burst
        const rr = f.r * (0.5 + 0.7 * easeOut(Math.min(1, hitT * 2.2)));
        ctx.globalAlpha = a;
        const rg = ctx.createRadialGradient(0, 0, 1, 0, 0, rr);
        rg.addColorStop(0, 'rgba(255,255,240,.95)'); rg.addColorStop(0.4, 'rgba(255,220,120,' + 0.6 * a + ')'); rg.addColorStop(1, 'rgba(255,200,100,0)');
        ctx.fillStyle = rg; ctx.beginPath(); ctx.ellipse(0, 0, rr, rr * 0.5, 0, 0, TAU); ctx.fill();
        // rays
        ctx.strokeStyle = 'rgba(255,240,190,' + 0.9 * a + ')'; ctx.lineWidth = 2.4 * K; ctx.lineCap = 'round';
        const nRays = 14;
        for (let i = 0; i < nRays; i++) {
          const an = i * TAU / nRays + 0.4;
          const l0 = rr * 0.55, l1 = rr * (1.05 + 0.25 * Math.sin(i * 3.1));
          ctx.beginPath(); ctx.moveTo(Math.cos(an) * l0, Math.sin(an) * l0 * 0.55); ctx.lineTo(Math.cos(an) * l1, Math.sin(an) * l1 * 0.55); ctx.stroke();
        }
        // core flash
        const fa = Math.max(0, 1 - hitT * 3.2);
        if (fa > 0) { const fg = ctx.createRadialGradient(0, -10, 1, 0, -10, f.r * 0.9); fg.addColorStop(0, 'rgba(255,255,255,' + 0.9 * fa + ')'); fg.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(0, -10, f.r * 0.9, 0, TAU); ctx.fill(); }
      }
    } else if (f.type === 'ring') {
      ctx.globalCompositeOperation = 'lighter'; ctx.translate(f.x, f.y); ctx.scale(1, 0.55);
      const r = f.r * easeOut(p) + 4;
      ctx.globalAlpha = (1 - p) * 0.95; ctx.strokeStyle = 'rgba(' + f.color + ',.95)'; ctx.lineWidth = (8 * (1 - p) + 2) * K;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
    } else if (f.type === 'burst') {
      ctx.globalCompositeOperation = 'lighter'; ctx.translate(f.x, f.y);
      const a = 1 - p, r = f.r * (0.4 + 0.75 * easeOut(p));
      const g = ctx.createRadialGradient(0, 0, 1, 0, 0, r);
      g.addColorStop(0, 'rgba(255,255,255,' + 0.85 * a + ')'); g.addColorStop(0.45, 'rgba(' + f.color + ',' + 0.6 * a + ')'); g.addColorStop(1, 'rgba(' + f.color + ',0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,250,235,' + 0.9 * a + ')'; ctx.lineWidth = 2.2 * K; ctx.lineCap = 'round';
      for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + 0.3; const l0 = r * 0.45, l1 = r * (1.0 + 0.18 * Math.sin(i * 2.3)); ctx.beginPath(); ctx.moveTo(Math.cos(an) * l0, Math.sin(an) * l0); ctx.lineTo(Math.cos(an) * l1, Math.sin(an) * l1); ctx.stroke(); }
    } else if (f.type === 'beam') {
      ctx.globalCompositeOperation = 'lighter'; ctx.translate(f.x, f.y);
      const a = Math.sin(Math.min(1, p) * Math.PI);
      const topY = -f.y - 10, w0 = f.r * (0.8 + 0.4 * Math.sin(p * Math.PI));
      const g = ctx.createLinearGradient(0, topY, 0, 0);
      g.addColorStop(0, 'rgba(' + f.color + ',0)'); g.addColorStop(1, 'rgba(' + f.color + ',' + 0.75 * a + ')');
      ctx.fillStyle = g; ctx.fillRect(-w0, topY, w0 * 2, -topY);
      ctx.fillStyle = 'rgba(255,255,255,' + 0.65 * a + ')'; ctx.fillRect(-w0 * 0.38, topY, w0 * 0.76, -topY);
      const rg = ctx.createRadialGradient(0, 0, 1, 0, 0, w0 * 2.6);
      rg.addColorStop(0, 'rgba(255,255,255,' + 0.7 * a + ')'); rg.addColorStop(1, 'rgba(' + f.color + ',0)');
      ctx.fillStyle = rg; ctx.beginPath(); ctx.ellipse(0, 0, w0 * 2.6, w0 * 1.2, 0, 0, TAU); ctx.fill();
    } else if (f.type === 'bossslash') {
      ctx.globalCompositeOperation = 'lighter'; ctx.translate(f.x, f.y); ctx.rotate(f.ang);
      const a = 1 - p, sweep = 2.4;
      ctx.lineCap = 'round';
      const r = f.r * (0.9 + 0.14 * easeOut(p));
      ctx.globalAlpha = a * 0.8; ctx.strokeStyle = 'rgba(255,90,130,.9)'; ctx.lineWidth = 20 * K * (1 - p * 0.4);
      ctx.beginPath(); ctx.arc(0, 0, r, -sweep / 2 + p * 0.3, sweep / 2); ctx.stroke();
      ctx.globalAlpha = a; ctx.strokeStyle = 'rgba(255,230,235,.95)'; ctx.lineWidth = 6 * K * (1 - p * 0.4);
      ctx.beginPath(); ctx.arc(0, 0, r, -sweep / 2 + 0.2 + p * 0.3, sweep / 2); ctx.stroke();
    }
    ctx.restore();
  }

  function drawFxPass(pass) {
    for (const f of G.fx) {
      if (pass === 'ground') groundFx(f);
    }
    if (pass === 'front') for (const f of G.fx) frontFx(f);
  }

  function drawProjs() {
    for (const p of G.projs) {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(150,235,255,.45)'; ctx.beginPath(); ctx.moveTo(-22 * (W / 390), 0); ctx.lineTo(0, -5 * (W / 390)); ctx.lineTo(4 * (W / 390), 0); ctx.lineTo(0, 5 * (W / 390)); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(240,252,255,.98)';
      ctx.beginPath(); ctx.moveTo(-8 * (W / 390), 0); ctx.lineTo(8 * (W / 390), -4 * (W / 390)); ctx.lineTo(14 * (W / 390), 0); ctx.lineTo(8 * (W / 390), 4 * (W / 390)); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }

  function drawFog() {
    if (!puffTex) return;
    const cw = G.bb.w / G.cols, ch = G.bb.h / G.rows;
    const base = Math.max(cw, ch) * 1.62;
    for (const c of G.cells) {
      if (c.fog <= 0.01) continue;
      const p = cellPx(c);
      const drift = Math.sin(G.t * 0.35 + c.ph) * 4 * (W / 390) + c.drift * 3;
      let clear = 1;
      if (G.mode === 'play' && G.hero) {
        const dh = dist(p.x, p.y, G.hero.x, G.hero.y - heroH() * 0.35);
        clear = clamp((dh - W * 0.10) / (W * 0.16), 0.12, 1);
      }
      const a = Math.pow(c.fog, 1.15) * 0.58 * clear;
      const s = base * (1 + 0.06 * Math.sin(G.t * 0.5 + c.ph));
      ctx.globalAlpha = a;
      ctx.drawImage(puffTex, p.x - s / 2 + drift, p.y - s / 2 + Math.cos(G.t * 0.3 + c.ph) * 3, s, s);
      ctx.globalAlpha = a * 0.6;
      ctx.drawImage(puffTex, p.x - s * 0.32 + drift * 1.4, p.y - s * 0.36, s * 0.72, s * 0.72);
    }
    ctx.globalAlpha = 1;
  }

  function drawAmbient() {
    // drifting sky clouds (additive wisps)
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const c of G.clouds) {
      ctx.globalAlpha = c.a; ctx.drawImage(puffTex, c.x, c.y, c.w, c.h);
    }
    // motes & petals
    for (const p of G.ambientParts) {
      if (p.type === 'mote') {
        ctx.globalAlpha = 0.35 + 0.3 * Math.sin(p.life * 3 + p.rot);
        ctx.fillStyle = p.color || '#fff8dc';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, TAU); ctx.fill();
      }
    }
    ctx.restore();
    for (const p of G.ambientParts) {
      if (p.type !== 'petal') continue;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = 0.75;
      ctx.fillStyle = p.color; ctx.beginPath(); ctx.ellipse(0, 0, p.size * 1.6, p.size * 0.75, 0, 0, TAU); ctx.fill(); ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  function drawFloats() {
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    for (const f of G.floats) {
      const st = FSTYLE[f.style] || FSTYLE.normal;
      const K = W / 390;
      const p = clamp(f.age / f.dur, 0, 1);
      const pop = p < 0.16 ? 1.45 - 0.45 * (p / 0.16) : 1;
      const alpha = p > 0.72 ? (1 - p) / 0.28 : 1;
      const size = st.size * K * pop;
      ctx.save(); ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.font = '900 ' + size.toFixed(1) + 'px ' + FONT;
      const tw = ctx.measureText(f.text).width;
      const fx = clamp(f.x, tw / 2 + 6, W - tw / 2 - 6);
      const fy0 = Math.max(f.y, H * 0.165);
      ctx.lineWidth = size * 0.30; ctx.strokeStyle = st.stroke;
      if (st.glow) { ctx.shadowColor = st.glow; ctx.shadowBlur = 10 * K; }
      ctx.strokeText(f.text, fx, fy0);
      ctx.shadowBlur = 0;
      ctx.fillStyle = st.fill;
      ctx.fillText(f.text, fx, fy0);
      ctx.restore();
    }
  }

  const BSTYLE = {
    wave: { c1: '#ffffff', c2: '#7fe4ff', stroke: 'rgba(8,32,64,.92)', glow: 'rgba(90,210,255,.9)' },
    boss: { c1: '#fff1d6', c2: '#ff6a8a', stroke: 'rgba(40,6,18,.95)', glow: 'rgba(255,90,120,.9)' },
    clear: { c1: '#fffbe6', c2: '#ffd05a', stroke: 'rgba(60,36,0,.95)', glow: 'rgba(255,210,110,.95)' },
    level: { c1: '#fffbe6', c2: '#ffd05a', stroke: 'rgba(60,36,0,.95)', glow: 'rgba(255,210,110,.9)' },
    combo: { c1: '#ffffff', c2: '#ffd05a', stroke: 'rgba(70,30,0,.95)', glow: 'rgba(255,200,90,.95)' },
    defeat: { c1: '#ffe2e2', c2: '#ff5b6e', stroke: 'rgba(40,4,10,.95)', glow: 'rgba(255,70,90,.85)' }
  };
  function drawBanners() {
    const K = W / 390;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    for (const b of G.banners) {
      const st = BSTYLE[b.style] || BSTYLE.wave;
      const p = clamp(b.age / b.dur, 0, 1);
      const pop = p < 0.14 ? 1.5 - 0.5 * easeOut(p / 0.14) : 1;
      const alpha = p > 0.74 ? clamp((1 - p) / 0.26, 0, 1) : Math.min(1, p * 8);
      const big = b.style === 'combo' ? 27 : (b.style === 'boss' ? 46 : 40);
      const size = big * K * pop;
      const y = H * (b.style === 'combo' ? 0.245 : 0.21);
      ctx.save(); ctx.globalAlpha = alpha;
      // glowing bar behind
      const bw = Math.min(W * 0.9, size * Math.max(4.2, b.text.length * 0.62 + 2.2));
      const lg = ctx.createLinearGradient(W / 2 - bw / 2, 0, W / 2 + bw / 2, 0);
      lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.18, 'rgba(255,255,255,.28)'); lg.addColorStop(0.82, 'rgba(255,255,255,.28)'); lg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = lg; ctx.fillRect(W / 2 - bw / 2, y - size * 0.62, bw, size * 1.24);
      const ln = ctx.createLinearGradient(W / 2 - bw / 2, 0, W / 2 + bw / 2, 0);
      ln.addColorStop(0, 'rgba(255,255,255,0)'); ln.addColorStop(0.5, 'rgba(255,255,255,.9)'); ln.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = ln; ctx.fillRect(W / 2 - bw / 2, y - size * 0.66, bw, 1.6 * K); ctx.fillRect(W / 2 - bw / 2, y + size * 0.64, bw, 1.6 * K);
      // text
      ctx.font = '900 ' + size.toFixed(1) + 'px ' + FONT;
      const grad = ctx.createLinearGradient(0, y - size * 0.5, 0, y + size * 0.5);
      grad.addColorStop(0, st.c1); grad.addColorStop(1, st.c2);
      ctx.shadowColor = st.glow; ctx.shadowBlur = 18 * K;
      ctx.lineWidth = size * 0.2; ctx.strokeStyle = st.stroke;
      ctx.strokeText(b.text, W / 2, y);
      ctx.shadowBlur = 0; ctx.fillStyle = grad; ctx.fillText(b.text, W / 2, y);
      if (b.sub) {
        const ss = 15 * K;
        ctx.font = '800 ' + ss.toFixed(1) + 'px ' + FONT;
        ctx.lineWidth = ss * 0.34; ctx.strokeStyle = st.stroke; ctx.strokeText(b.sub, W / 2, y + size * 0.82 + ss);
        ctx.fillStyle = '#fff'; ctx.fillText(b.sub, W / 2, y + size * 0.82 + ss);
      }
      ctx.restore();
    }
  }

  function drawOverlays() {
    if (G.hurtFlash > 0) {
      const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.22, W / 2, H / 2, H * 0.62);
      g.addColorStop(0, 'rgba(255,40,60,0)'); g.addColorStop(1, 'rgba(255,40,60,' + (0.5 * G.hurtFlash) + ')');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    if (G.goldFlash > 0) {
      const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.24, W / 2, H / 2, H * 0.64);
      g.addColorStop(0, 'rgba(255,220,120,0)'); g.addColorStop(1, 'rgba(255,220,120,' + (0.32 * G.goldFlash) + ')');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    if (G.flash > 0) { ctx.fillStyle = 'rgba(255,252,240,' + (0.35 * G.flash) + ')'; ctx.fillRect(0, 0, W, H); }
  }

  function drawTapMarker() {
    if (!G.tapFx) return;
    const p = G.tapFx.age / 0.45; if (p >= 1) { G.tapFx = null; return; }
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (1 - p) * 0.9;
    ctx.strokeStyle = 'rgba(190,245,255,.95)'; ctx.lineWidth = 2.2 * (W / 390);
    ctx.beginPath(); ctx.ellipse(G.tapFx.x, G.tapFx.y, 6 + p * 22 * (W / 390), (6 + p * 22 * (W / 390)) * 0.5, 0, 0, TAU); ctx.stroke();
    ctx.restore();
  }

  /* ------------------------------------------------------------------ *
   *  Title attract world drawing
   * ------------------------------------------------------------------ */
  function drawAttract() {
    drawBg();
    const e = ELL(); const K = W / 390;
    const t0 = G.t;
    // decorative slimes
    const spots = [{ x: e.cx - e.rx * 0.52, y: e.cy - e.ry * 0.28, key: 'slime_blue', s: 0.115, ph: 0 },
      { x: e.cx + e.rx * 0.58, y: e.cy + e.ry * 0.22, key: 'slime_ice', s: 0.15, ph: 1.8 },
      { x: e.cx + e.rx * 0.2, y: e.cy - e.ry * 0.5, key: 'slime_gold', s: 0.13, ph: 3.1 }];
    for (const sp of spots) {
      const img = assets[sp.key]; if (!img) continue;
      const w = W * sp.s, h = w * img.naturalHeight / img.naturalWidth;
      const hop = -Math.abs(Math.sin(t0 * 3.2 + sp.ph)) * h * 0.14;
      const sq = 1 + 0.06 * Math.sin(t0 * 6.4 + sp.ph);
      drawShadow(sp.x, sp.y + 2, w * 0.44, 0.24);
      ctx.save(); ctx.translate(sp.x, sp.y + hop); ctx.scale(1 / sq, sq); ctx.globalAlpha = 0.92; ctx.drawImage(img, -w / 2, -h, w, h); ctx.restore();
    }
    // chest & shrine
    const chImg = assets.chest, shImg = assets.shrine;
    if (chImg) { const w = W * 0.16, h = w * chImg.naturalHeight / chImg.naturalWidth; drawShadow(e.cx - e.rx * 0.42, e.cy - e.ry * 0.58 + 3, w * 0.48, 0.26); ctx.drawImage(chImg, e.cx - e.rx * 0.42 - w / 2, e.cy - e.ry * 0.58 - h, w, h); }
    if (shImg) { const w = W * 0.12, h = w * shImg.naturalHeight / shImg.naturalWidth; drawShadow(e.cx + e.rx * 0.66, e.cy - e.ry * 0.12 + 3, w * 0.55, 0.24); ctx.drawImage(shImg, e.cx + e.rx * 0.66 - w / 2, e.cy - e.ry * 0.12 - h, w, h); }
    // hero at center
    const img = assets['hero_' + state.hero];
    if (img) {
      const hh = heroH() * 0.94, w = hh * img.naturalWidth / img.naturalHeight;
      const hx = e.cx + 6 * K, hy = e.cy + e.ry * 0.34;
      drawShadow(hx, hy + 2, w * 0.34, 0.30);
      const br = Math.sin(t0 * 2.2) * 0.012;
      drawImageKey(img, hx, hy - Math.abs(Math.sin(t0 * 1.6)) * 2, hh, { anchor: 0.45, sx: 1 - br * 0.7, sy: 1 + br, rot: Math.sin(t0 * 1.2) * 0.012 });
    }
    // soft fog around edges (vignette-like)
    if (puffTex) {
      const spotsF = [[e.cx - e.rx * 0.9, e.cy - e.ry * 0.5, 0.7], [e.cx + e.rx * 0.95, e.cy - e.ry * 0.2, 0.65], [e.cx - e.rx * 0.75, e.cy + e.ry * 0.75, 0.6], [e.cx + e.rx * 0.55, e.cy + e.ry * 0.85, 0.55], [e.cx + e.rx * 0.05, e.cy - e.ry * 0.9, 0.5], [e.cx - e.rx * 0.15, e.cy + e.ry * 0.95, 0.5]];
      for (const f of spotsF) { const s = W * 0.44; ctx.globalAlpha = f[2] * (0.55 + 0.12 * Math.sin(t0 * 0.5 + f[0])); ctx.drawImage(puffTex, f[0] - s / 2 + Math.sin(t0 * 0.3 + f[1]) * 5, f[1] - s / 2, s, s); }
      ctx.globalAlpha = 1;
    }
    drawAmbient();
  }

  /* ------------------------------------------------------------------ *
   *  Main render
   * ------------------------------------------------------------------ */
  function render() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (G.mode === 'title') { drawAttract(); return; }
    const sh = G.shake > 0 ? G.shake : 0;
    const shx = sh ? (Math.random() - 0.5) * sh * 1.3 : 0, shy = sh ? (Math.random() - 0.5) * sh * 1.3 : 0;
    ctx.save();
    ctx.translate(shx, shy);
    drawBg();
    drawFxPass('ground');
    drawEntities();
    drawFog();
    drawFxPass('front');
    drawProjs();
    drawTapMarker();
    drawParticles();
    drawAmbient();
    drawFloats();
    drawBanners();
    ctx.restore();
    drawOverlays();
    drawMinimap();
  }

  function drawParticles() {
    const K = W / 390;
    for (const p of G.parts) {
      if (p.type === 'mote' || p.type === 'petal') continue;
      if (p.home && p.life < p.delay) { /* still flying out */ }
      const lp = clamp(p.life / p.maxLife, 0, 1);
      const a = p.home ? 1 : (1 - Math.max(0, (lp - 0.6) / 0.4));
      ctx.save();
      ctx.globalAlpha = clamp(a, 0, 1);
      if (p.type === 'dot') {
        ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1 - lp * 0.5), 0, TAU); ctx.fill();
      } else if (p.type === 'star') {
        ctx.globalCompositeOperation = 'lighter'; ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.color; const s = p.size * (1 - lp * 0.3);
        ctx.beginPath(); ctx.moveTo(0, -s * 1.5); ctx.quadraticCurveTo(s * 0.25, -s * 0.25, s * 1.5, 0); ctx.quadraticCurveTo(s * 0.25, s * 0.25, 0, s * 1.5); ctx.quadraticCurveTo(-s * 0.25, s * 0.25, -s * 1.5, 0); ctx.quadraticCurveTo(-s * 0.25, -s * 0.25, 0, -s * 1.5); ctx.fill();
      } else if (p.type === 'shard') {
        ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.moveTo(0, -p.size * 1.5); ctx.lineTo(p.size * 0.6, 0); ctx.lineTo(0, p.size * 1.5); ctx.lineTo(-p.size * 0.6, 0); ctx.closePath(); ctx.fill();
      } else if (p.type === 'snow') {
        ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, TAU); ctx.fill();
      } else if (p.type === 'mist') {
        if (puffTex) { ctx.globalAlpha = 0.42 * (1 - lp); ctx.drawImage(puffTex, p.x - p.size, p.y - p.size, p.size * 2, p.size * 2); }
      } else if (p.type === 'coin') {
        ctx.translate(p.x, p.y); ctx.rotate(p.rot * 0.4); ctx.scale(Math.cos(p.rot), 1);
        const r = p.size * 0.62;
        const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
        g.addColorStop(0, '#fff6c8'); g.addColorStop(0.6, '#ffcf4d'); g.addColorStop(1, '#c47a12');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#8a5608'; ctx.lineWidth = 1.2; ctx.stroke();
      } else if (p.type === 'gem') {
        ctx.translate(p.x, p.y); ctx.rotate(p.rot * 0.3);
        const s = p.size * 0.7;
        ctx.fillStyle = '#7fe4ff'; ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 0.8, -s * 0.2); ctx.lineTo(0, s); ctx.lineTo(-s * 0.8, -s * 0.2); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 0.35, -s * 0.3); ctx.lineTo(0, 0); ctx.lineTo(-s * 0.35, -s * 0.3); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
  }

  /* ------------------------------------------------------------------ *
   *  Minimap radar
   * ------------------------------------------------------------------ */
  const mm = el.minimap.getContext('2d');
  function drawMinimap() {
    const S = 74, C = S / 2;
    mm.setTransform(2, 0, 0, 2, 0, 0);
    mm.clearRect(0, 0, S, S);
    mm.save();
    mm.beginPath(); mm.arc(C, C, C - 1, 0, TAU); mm.clip();
    // base
    let g = mm.createRadialGradient(C, C * 0.8, 4, C, C, C);
    g.addColorStop(0, 'rgba(28,74,120,.94)'); g.addColorStop(1, 'rgba(8,26,52,.96)');
    mm.fillStyle = g; mm.fillRect(0, 0, S, S);
    const e = ELL();
    const kx = 22 / e.rx, ky = 21 / e.ry;
    const mx = (x) => C + (x - e.cx) * kx, my = (y) => C + 1 + (y - e.cy) * ky;
    // island cells
    const cw = (G.bb.w / G.cols) * kx, chh = (G.bb.h / G.rows) * ky;
    mm.save();
    try { mm.filter = 'blur(1.6px)'; } catch (e) {}
    for (const c of G.cells) {
      const p = cellPx(c);
      const cx0 = mx(p.x), cy0 = my(p.y);
      if (c.revealed) {
        mm.fillStyle = 'rgba(140,214,244,' + (0.80 - c.fog * 0.42) + ')';
        mm.beginPath(); mm.arc(cx0, cy0, Math.max(cw, chh) * 0.85, 0, TAU); mm.fill();
      } else if (c.fog > 0) {
        mm.fillStyle = 'rgba(68,116,160,.30)';
        mm.beginPath(); mm.arc(cx0, cy0, Math.max(cw, chh) * 0.6, 0, TAU); mm.fill();
      }
    }
    mm.restore();
    // sweep gradient
    const ang = (G.t * 1.1) % TAU;
    const sg = mm.createConicGradient ? null : null;
    mm.save(); mm.translate(C, C); mm.rotate(ang);
    const lg = mm.createLinearGradient(0, 0, 24, 0);
    lg.addColorStop(0, 'rgba(140,230,255,.30)'); lg.addColorStop(1, 'rgba(140,230,255,0)');
    mm.fillStyle = lg; mm.beginPath(); mm.moveTo(0, 0); mm.arc(0, 0, 26, -0.35, 0); mm.closePath(); mm.fill();
    mm.restore();
    // items
    if (G.shrine && G.shrine.visible && !G.shrine.used) { mm.fillStyle = '#7fe4ff'; mm.save(); mm.translate(mx(G.shrine.x), my(G.shrine.y)); mm.rotate(Math.PI / 4); mm.fillRect(-2, -2, 4, 4); mm.restore(); }
    if (G.chest && G.chest.visible && !G.chest.opened) { mm.fillStyle = '#ffd24a'; mm.fillRect(mx(G.chest.x) - 2.4, my(G.chest.y) - 2.4, 4.8, 4.8); }
    for (const en of G.enemies) {
      if (en.dead || !visibleNow(en)) continue;
      mm.fillStyle = enemyCfg(en.kind).rare ? '#ffd24a' : '#ff6b5e';
      mm.beginPath(); mm.arc(mx(en.x), my(en.y), enemyCfg(en.kind).rare ? 2.1 : 1.6, 0, TAU); mm.fill();
    }
    if (G.boss && !G.boss.dead && G.boss.visible) {
      mm.fillStyle = '#ff4d88'; mm.beginPath(); mm.arc(mx(G.boss.x), my(G.boss.y), 2.8 + 0.6 * Math.sin(G.t * 6), 0, TAU); mm.fill();
      mm.strokeStyle = 'rgba(255,150,180,.9)'; mm.lineWidth = 1; mm.beginPath(); mm.arc(mx(G.boss.x), my(G.boss.y), 4.8, 0, TAU); mm.stroke();
    }
    // hero arrow
    if (G.hero && G.hero.dead <= 0) {
      const hx = mx(G.hero.x), hy = my(G.hero.y);
      let a = G.hero.facing > 0 ? 0 : Math.PI;
      if (G.hero.moving) { const dt = autoTarget(); if (dt) a = Math.atan2((my(dt.y) - hy), (mx(dt.x) - hx)); }
      mm.save(); mm.translate(hx, hy); mm.rotate(a + Math.PI / 2);
      mm.shadowColor = 'rgba(120,230,255,.95)'; mm.shadowBlur = 6;
      mm.fillStyle = '#ffffff'; mm.beginPath(); mm.moveTo(0, -5); mm.lineTo(3.6, 3.6); mm.lineTo(0, 1.6); mm.lineTo(-3.6, 3.6); mm.closePath(); mm.fill();
      mm.restore();
    }
    // glass sheen
    g = mm.createLinearGradient(0, 0, 0, S); g.addColorStop(0, 'rgba(255,255,255,.22)'); g.addColorStop(0.45, 'rgba(255,255,255,0)');
    mm.fillStyle = g; mm.fillRect(0, 0, S, S);
    mm.restore();
    // rings
    mm.lineWidth = 2.2; mm.strokeStyle = 'rgba(255,255,255,.82)'; mm.beginPath(); mm.arc(C, C, C - 1.4, 0, TAU); mm.stroke();
    mm.lineWidth = 1; mm.strokeStyle = 'rgba(140,220,255,.55)'; mm.beginPath(); mm.arc(C, C, C - 5.5, 0, TAU); mm.stroke();
    // gold pin notch (top right)
    mm.save(); mm.translate(C + (C - 9) * Math.cos(-0.62), C + (C - 9) * Math.sin(-0.62)); mm.rotate(-0.62 + Math.PI / 2);
    mm.fillStyle = '#ffd36a'; mm.beginPath(); mm.moveTo(0, -4.2); mm.lineTo(3.4, 2.6); mm.lineTo(-3.4, 2.6); mm.closePath(); mm.fill(); mm.restore();
  }

  /* ------------------------------------------------------------------ *
   *  HUD sync (DOM)
   * ------------------------------------------------------------------ */
  const hudCache = { hp: -1, xp: -1, gold: -1, gems: -1, lv: -1, boss: -1, phase: '', title: '', obj: '', slots: [null, null, null, null], marks: '', bossOn: null };
  function syncHud() {
    const s = stats(); const h = G.hero; if (!h) return;
    // bars
    const hp = Math.max(0, Math.round((h.hp / s.maxHp) * 100));
    if (hp !== hudCache.hp) { hudCache.hp = hp; el.hpFill.style.width = hp + '%'; el.hpTxt.textContent = fmt(Math.max(0, h.hp)) + ' / ' + fmt(s.maxHp); el.hpTrack.classList.toggle('low', hp < 30); }
    const xn = xpNext(); const xp = Math.round((state.xp / xn) * 100);
    if (xp !== hudCache.xp) { hudCache.xp = xp; el.xpFill.style.width = clamp(xp, 0, 100) + '%'; }
    if (state.gold !== hudCache.gold) { hudCache.gold = state.gold; el.goldTxt.textContent = fmt(state.gold); }
    if (state.gems !== hudCache.gems) { hudCache.gems = state.gems; el.gemTxt.textContent = fmt(state.gems); }
    if (state.level !== hudCache.lv) { hudCache.lv = state.level; el.lvTxt.textContent = t('lv', { n: state.level }); el.heroNameTxt.textContent = heroName(); }
    // stage title / objective
    if (G.stageDirty) {
      G.stageDirty = false;
      const sp = stageParts(state.stageNum);
      const tt = t('stage', { a: sp.a, b: sp.b }) + ' · ' + t(regionCfg().nameKey);
      el.stageTitle.textContent = tt;
      fitText(el.stageTitle, 11.5, 8.5);
    }
    if (G.objDirty) {
      G.objDirty = false;
      let o = '';
      const rc = regionCfg();
      if (G.phase === 'waves') o = t(rc.objWaveKey, { w: Math.min(3, G.wave + 1) });
      else if (G.phase === 'chest') o = t('obj_chest');
      else if (G.phase === 'boss') o = t(rc.objBossKey);
      else if (G.phase === 'clear') o = t('obj_clear');
      el.objText.textContent = o;
      el.objective.classList.toggle('boss', G.phase === 'boss');
      fitText(el.objText, 10.8, 8.5, true);
    }
    // marks
    const mk = G.wavesCleared + '|' + G.phase + '|' + (G.chestOpen ? 1 : 0);
    if (mk !== hudCache.marks) {
      hudCache.marks = mk;
      for (let i = 0; i < 3; i++) el.marks[i].classList.toggle('done', i < G.wavesCleared);
      el.marks[3].classList.toggle('ready', G.phase === 'chest' && !G.chestOpen);
      el.marks[3].classList.toggle('done', G.chestOpen);
      let fill = (G.wavesCleared / 3) * 0.78 + (G.chestOpen ? 0.1 : 0) + (G.phase === 'clear' ? 0.12 : 0);
      el.progFill.style.width = Math.round(clamp(fill, 0, 1) * 100) + '%';
    }
    // boss bar
    const bossOn = !!(G.boss && !G.boss.dead && G.boss.visible && G.mode === 'play');
    if (bossOn !== hudCache.bossOn) { hudCache.bossOn = bossOn; el.bossBar.classList.toggle('hidden', !bossOn); if (bossOn) el.bossNameTxt.textContent = t(regionCfg().bossNameKey); }
    if (bossOn) {
      const bp = Math.max(0, Math.round((G.boss.hp / G.boss.maxHp) * 100));
      if (bp !== hudCache.boss) { hudCache.boss = bp; el.bossFill.style.width = bp + '%'; el.bossHpTxt.textContent = fmt(Math.max(0, G.boss.hp)) + ' / ' + fmt(G.boss.maxHp); }
    }
    // slots
    for (let slot = 0; slot < 4; slot++) {
      const sk = state.order[slot], se = slotEls[slot], cd = G.skills[sk].cd, maxcd = CFG.skills[sk].cd;
      const c = slotCache(slot);
      const ratio = clamp(cd / maxcd, 0, 1);
      const pTxt = Math.round(ratio * 100);
      if (c.p !== pTxt) { c.p = pTxt; c.el.style.setProperty('--p', pTxt + '%'); }
      const tTxt = cd > 0.05 ? (cd < 1 ? cd.toFixed(1) : Math.ceil(cd).toString()) : '';
      if (c.t !== tTxt) { c.t = tTxt; c.txt.textContent = tTxt; }
      const ready = cd <= 0 && (G.phase === 'waves' || G.phase === 'chest' || G.phase === 'boss');
      if (c.ready !== ready) { c.ready = ready; c.el.classList.toggle('ready', ready); }
      const next = ready && slot === G.comboStep;
      if (c.next !== next) { c.next = next; c.el.classList.toggle('next', next); }
    }
  }
  const slotCaches = [null, null, null, null];
  function slotCache(slot) {
    if (!slotCaches[slot]) {
      const se = slotEls[slot];
      slotCaches[slot] = { el: se, cd: se.querySelector('.cd'), txt: se.querySelector('.cdTxt'), p: -1, t: null, ready: null, next: null };
    }
    return slotCaches[slot];
  }
  function slotFlash(slot) {
    const se = slotEls[slot]; if (!se) return;
    se.classList.add('casting'); setTimeout(() => se.classList.remove('casting'), 130);
  }
  function fitText(node, basePx, minPx, noHost) {
    // shrink font until it fits its container width
    const parent = node.parentElement;
    const avail = (parent && parent.clientWidth) ? parent.clientWidth : 9999;
    let fs = basePx;
    node.style.fontSize = 'calc(' + fs + ' * var(--k))';
    let guard = 0;
    while (node.scrollWidth > avail + 1 && fs > minPx && guard++ < 20) { fs -= 0.5; node.style.fontSize = 'calc(' + fs + ' * var(--k))'; }
  }

  /* ------------------------------------------------------------------ *
   *  Slots / charms / drawer / modal DOM
   * ------------------------------------------------------------------ */
  function updateSlots() {
    for (let slot = 0; slot < 4; slot++) {
      const sk = state.order[slot], se = slotEls[slot];
      se.dataset.sk = sk;
      se.querySelector('.ico').innerHTML = ICONS[CFG.skills[sk].id];
      se.setAttribute('aria-label', t('sk' + (sk + 1) + '_name'));
      se.querySelector('.num').textContent = slot + 1;
      const c = slotCache(slot); c.p = -1; c.t = null; c.ready = null; c.next = null;
    }
    slotEls.forEach((se) => se.classList.remove('ready', 'next'));
  }
  function updateCharmsMini() {
    el.charmsMini.innerHTML = CFG.charmlist.map((c) => `<span class="charmMini ${hasCharm(c) ? 'on' : ''}" title="${t('charm_' + c)}">${ICONS[c === 'coin' ? 'coinCharm' : c]}</span>`).join('');
  }

  function renderDrawer() {
    const order = state.order;
    el.skillList.innerHTML = order.map((sk, idx) => {
      return `<div class="skRow" data-idx="${idx}">
        <span class="ord">${idx + 1}</span>
        <span class="skIco">${ICONS[CFG.skills[sk].id]}</span>
        <div class="skTxt"><div class="skName">${t('sk' + (sk + 1) + '_name')}</div><div class="skDesc">${t('sk' + (sk + 1) + '_desc')}</div></div>
        <div class="skArrows"><button data-move="-1" ${idx === 0 ? 'disabled' : ''} aria-label="up">▲</button><button data-move="1" ${idx === 3 ? 'disabled' : ''} aria-label="down">▼</button></div>
      </div>`;
    }).join('');
    el.charmGrid.innerHTML = CFG.charmlist.map((c) => {
      const on = hasCharm(c);
      return `<button class="charmCard ${on ? 'on' : ''}" data-charm="${c}"><span class="cIco">${ICONS[c === 'coin' ? 'coinCharm' : c]}</span><span><span class="cName">${t('charm_' + c)}</span><span class="cDesc" style="display:block">${t('charm_' + c + '_desc')}</span></span></button>`;
    }).join('');
    el.charmsCap.textContent = t('charms_cap', { n: state.charms.length });
    el.presetFarm.classList.toggle('active', state.preset === 'farm');
    el.presetBoss.classList.toggle('active', state.preset === 'boss');
  }

  function renderModal() {
    const s = stats();
    el.statRow.innerHTML = `<div class="statChip"><span>${t('stat_atk')}</span><b>${fmt(s.atk)}</b></div>
      <div class="statChip"><span>${t('stat_hp')}</span><b>${fmt(s.maxHp)}</b></div>
      <div class="statChip"><span>${t('stat_crit')}</span><b>${Math.round(s.crit * 100)}%</b></div>
      <div class="statChip"><span>${t('stat_skill')}</span><b>+${Math.round((s.skillMul - 1) * 100)}%</b></div>`;
    const keys = ['atk', 'hp', 'crit', 'skill'];
    const ic = { atk: 'sword', hp: 'heart', crit: 'crit', skill: 'book' };
    el.upList.innerHTML = keys.map((k) => {
      const cost = upCost(k), can = state.gold >= cost;
      return `<div class="upRow"><span class="uIco">${ICONS[ic[k]]}</span>
        <div class="uTxt"><div class="uName">${t('up_' + k)}<em>Lv.${state.up[k]}</em></div><div class="uDesc">${t('up_' + k + '_desc')}</div></div>
        <button class="buyBtn ${can ? '' : 'cant'}" data-up="${k}">${ICONS.coin}<span>${fmt(cost)}</span></button></div>`;
    }).join('');
  }

  /* ------------------------------------------------------------------ *
   *  Language
   * ------------------------------------------------------------------ */
  function applyLang() {
    document.documentElement.lang = { EN: 'en', KR: 'ko', JP: 'ja', ZH: 'zh-Hant' }[state.lang] || 'en';
    el.tagline.textContent = t('tagline');
    el.chooseLabel.textContent = t('chooseHero');
    el.startBtn.textContent = t('start');
    el.hNameF.textContent = t('hero_f_name'); el.hDescF.textContent = t('hero_f_desc');
    el.hNameM.textContent = t('hero_m_name'); el.hDescM.textContent = t('hero_m_desc');
    el.langBtnTxt.textContent = state.lang;
    el.skillsBtnTxt.textContent = t('skills_btn');
    el.autoBtn.querySelector('.tgLabel').textContent = t('auto');
    el.drawerTitle.textContent = t('drawer_title');
    el.drawerSub.textContent = t('drawer_sub');
    el.presetFarm.textContent = t('preset_farm'); el.presetBoss.textContent = t('preset_boss');
    el.charmsTitle.textContent = t('charms_title');
    el.modalTitle.textContent = t('paused');
    el.upTitle.textContent = t('upgrades');
    el.soundLabel.textContent = t('sound');
    el.langLabel.textContent = t('language');
    el.resumeBtn.textContent = t('resume');
    if (!resetConfirm) el.resetBtn.textContent = t('reset');
    if (el.regionLabel) el.regionLabel.textContent = t('region_label');
    updateSoundUI();
    updateRegionUI();
    document.querySelectorAll('[data-lang]').forEach((b) => b.classList.toggle('active', b.dataset.lang === state.lang));
    el.langSeg.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b.dataset.lang === state.lang));
    el.langSegModal.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b.dataset.lang === state.lang));
    el.langMenu.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b.dataset.lang === state.lang));
    el.cardF.classList.toggle('selected', state.hero === 'f');
    el.cardM.classList.toggle('selected', state.hero === 'm');
    hudCache.lv = -1; G.stageDirty = true; G.objDirty = true;
    updateSlots(); updateCharmsMini();
    if (!el.drawer.classList.contains('hidden')) renderDrawer();
    if (!el.modal.classList.contains('hidden')) renderModal();
    if (G.hero) { el.heroNameTxt.textContent = heroName(); el.lvTxt.textContent = t('lv', { n: state.level }); }
    if (G.mode === 'title') { el.hint.classList.remove('show'); }
    else if (!el.hint.classList.contains('hidden')) el.hint.textContent = t('hint');
  }

  function setLang(l) {
    if (I18N.LANGS.indexOf(l) < 0) return;
    state.lang = l; I18N.setLang(l);
    applyLang(); save();
  }

  /* ------------------------------------------------------------------ *
   *  Toast / hint
   * ------------------------------------------------------------------ */
  let toastTimer = 0;
  function toast(text, dur) {
    el.toast.textContent = text; el.toast.classList.remove('hidden');
    requestAnimationFrame(() => el.toast.classList.add('show'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.toast.classList.remove('show'); setTimeout(() => el.toast.classList.add('hidden'), 280); }, dur || 1700);
  }

  /* ------------------------------------------------------------------ *
   *  Title / start / reset
   * ------------------------------------------------------------------ */
  function showTitle() {
    G.mode = 'title';
    stage.classList.add('attract');
    el.title.classList.remove('hidden', 'closing');
    buildCells(true); // for minimap? not needed in title
    applyLang();
    updateMusic();
  }
  function startGame() {
    SFX.unlock(); sfx.boot();
    state.started = true;
    state.lastSeen = Date.now();
    el.title.classList.add('closing');
    setTimeout(() => el.title.classList.add('hidden'), 380);
    stage.classList.remove('attract');
    G.mode = 'play'; G.paused = false;
    setupStage(false);
    buildCells(false); // cells already built; keep
    // re-reveal hero area with the fresh grid
    G.stageDirty = true; G.objDirty = true;
    save();
    el.hint.textContent = t('hint'); el.hint.classList.remove('hidden');
    requestAnimationFrame(() => el.hint.classList.add('show'));
    setTimeout(() => el.hint.classList.remove('show'), 5200);
    setTimeout(() => el.hint.classList.add('hidden'), 5900);
    SFX.boot();
    updateMusic();
    updateRegionUI();
  }
  function selectHero(h) {
    state.hero = h; sfx.click();
    el.cardF.classList.toggle('selected', h === 'f');
    el.cardM.classList.toggle('selected', h === 'm');
    save();
  }

  /* ------------------------------------------------------------------ *
   *  Drawer
   * ------------------------------------------------------------------ */
  function openDrawer() { sfx.click(); renderDrawer(); el.drawer.classList.remove('hidden', 'closing'); }
  function closeDrawer() { el.drawer.classList.add('closing'); setTimeout(() => el.drawer.classList.add('hidden'), 200); sfx.click(); }
  function moveSkill(idx, dir) {
    const j = idx + dir; if (j < 0 || j >= state.order.length) return;
    const o = state.order; const tmp = o[idx]; o[idx] = o[j]; o[j] = tmp;
    state.preset = 'custom'; markDirty(); sfx.click();
    renderDrawer(); updateSlots(); save();
  }
  function toggleCharm(c) {
    const i = state.charms.indexOf(c);
    if (i >= 0) { state.charms.splice(i, 1); sfx.click(); }
    else if (state.charms.length >= CFG.charmCap) { toast(t('charms_full')); return; }
    else state.charms.push(c);
    state.preset = 'custom'; markDirty();
    renderDrawer(); updateCharmsMini(); save();
    if (G.hero) { const s = stats(); G.hero.hp = Math.min(G.hero.hp, s.maxHp); }
  }
  function setPreset(name) {
    const p = CFG.presets[name]; if (!p) return;
    state.preset = name; state.order = p.order.slice(); state.charms = p.charms.slice();
    sfx.click(); renderDrawer(); updateSlots(); updateCharmsMini(); save();
    toast(t(name === 'farm' ? 'preset_farm_toast' : 'preset_boss_toast'));
  }

  /* ------------------------------------------------------------------ *
   *  Modal (pause / upgrades)
   * ------------------------------------------------------------------ */
  let resetConfirm = false, resetTimer = 0;
  function openModal() {
    if (G.mode !== 'play') return;
    sfx.click(); G.paused = true; renderModal();
    el.modal.classList.remove('hidden');
  }
  function closeModal() {
    if (el.modal.classList.contains('hidden')) return;
    sfx.click(); G.paused = false; el.modal.classList.add('hidden');
    resetConfirm = false; el.resetBtn.classList.remove('confirm'); el.resetBtn.textContent = t('reset');
  }
  function tryBuy(key) {
    const cost = upCost(key);
    if (state.gold < cost) { toast(t('not_enough')); return; }
    const before = stats();
    state.gold -= cost; state.up[key]++; markDirty();
    const after = stats();
    if (key === 'hp' && G.hero) G.hero.hp = Math.min(after.maxHp, G.hero.hp + (after.maxHp - before.maxHp));
    sfx.levelUp(); G.goldFlash = 0.4;
    if (G.hero) {
      G.fx.push({ type: 'ring', x: G.hero.x, y: G.hero.y, age: 0, dur: 0.6, r: 70 * (W / 390), color: '255,214,110' });
      addFloat(t('up_' + key + '_desc'), G.hero.x, G.hero.y - heroH() * 1.0, 'gold', 1.2);
    }
    toast(t('upgraded', { name: t('up_' + key), lv: state.up[key] }));
    renderModal(); hudCache.hp = -1; save();
  }
  function toggleSound() {
    state.sound = !state.sound; SFX.setEnabled(state.sound); markDirty();
    updateSoundUI();
    if (state.sound) sfx.click();
    save();
  }
  function updateSoundUI() {
    el.soundTxt.textContent = state.sound ? t('on') : t('off');
    el.soundBtn.classList.toggle('on', state.sound);
    if (el.soundTopBtn) {
      el.soundTopBtn.classList.toggle('off', !state.sound);
      el.soundTopBtn.innerHTML = state.sound ? ICONS.sound : ICONS.soundOff;
      el.soundTopBtn.setAttribute('aria-label', t('sound') + ' ' + (state.sound ? t('on') : t('off')));
    }
  }
  function updateRegionUI() {
    const cur = regionId();
    for (const b of el.regionChips) {
      const r = Number(b.dataset.region) === 2 ? 2 : 1;
      b.classList.toggle('active', r === cur);
      b.setAttribute('aria-label', t(REGIONS[r].nameKey));
      b.title = t(REGIONS[r].nameKey);
    }
    if (el.regionSegR1) el.regionSegR1.textContent = t('region');
    if (el.regionSegR2) el.regionSegR2.textContent = t('region2');
    if (el.regionSegR1) el.regionSegR1.classList.toggle('active', cur === 1);
    if (el.regionSegR2) el.regionSegR2.classList.toggle('active', cur === 2);
  }
  function resetSave() {
    if (!resetConfirm) {
      resetConfirm = true; el.resetBtn.classList.add('confirm'); el.resetBtn.textContent = t('reset_confirm');
      clearTimeout(resetTimer); resetTimer = setTimeout(() => { resetConfirm = false; el.resetBtn.classList.remove('confirm'); el.resetBtn.textContent = t('reset'); }, 3000);
      return;
    }
    try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
    location.reload();
  }

  /* ------------------------------------------------------------------ *
   *  Canvas input (tap to move)
   * ------------------------------------------------------------------ */
  function canvasTap(clientX, clientY) {
    if (G.mode !== 'play' || G.paused || !G.hero || G.hero.dead > 0) return;
    const r = cv.getBoundingClientRect();
    const x = clientX - r.left, y = clientY - r.top;
    const h = G.hero;
    // tap on enemy/boss/chest/shrine → walk to it
    let tx = x, ty = y, stopAt = 0;
    const near = nearestEnemy(x, y, 40 * (W / 390));
    if (near) { tx = near.x; ty = near.y; stopAt = reachOf(near) - 8; }
    else if (G.chest && G.chest.visible && !G.chest.opened && dist(x, y, G.chest.x, G.chest.y) < 40 * (W / 390)) { tx = G.chest.x; ty = G.chest.y; stopAt = W * 0.07; }
    else if (G.shrine && G.shrine.visible && !G.shrine.used && dist(x, y, G.shrine.x, G.shrine.y) < 44 * (W / 390)) { tx = G.shrine.x; ty = G.shrine.y; stopAt = W * 0.07; }
    const cl = clampIsland(tx, ty, 0.95);
    if (!near && stopAt === 0) { G.tapFx = { x: cl.x, y: cl.y, age: 0 }; }
    h.manual = true; h.mtx = cl.x; h.mty = cl.y; h.manualT = 4.0;
  }

  /* ------------------------------------------------------------------ *
   *  Ambient init
   * ------------------------------------------------------------------ */
  function buildAmbient() {
    const K = W / 390;
    const r2 = regionId() === 2;
    const moteColor = r2 ? '#e6ffb4' : '#fff8dc';
    const petalColors = r2 ? ['rgba(158,214,104,.85)', 'rgba(214,240,150,.85)'] : ['rgba(255,214,228,.9)', 'rgba(255,246,214,.9)'];
    G.ambientParts = [];
    for (let i = 0; i < 22; i++) G.ambientParts.push({ type: 'mote', x: rand(0, W), y: rand(H * 0.1, H * 0.85), vx: rand(-10, 10) * K, vy: rand(-16, -4) * K, size: rand(1, 2.6) * K, color: moteColor, life: Math.random() * 5, rot: Math.random() * 6, vr: 0 });
    for (let i = 0; i < 7; i++) G.ambientParts.push({ type: 'petal', x: rand(0, W), y: rand(H * 0.15, H * 0.8), vx: rand(-26, -8) * K, vy: rand(12, 30) * K, size: rand(2.2, 3.8) * K, color: petalColors[i % 2], life: Math.random() * 5, rot: Math.random() * 6, vr: rand(-1.6, 1.6) });
    G.clouds = [];
    for (let i = 0; i < 5; i++) G.clouds.push({ x: rand(-W * 0.4, W), y: rand(H * 0.06, H * 0.30), w: rand(W * 0.5, W * 0.95), h: rand(H * 0.05, H * 0.10), vx: rand(3, 9) * K, a: rand(0.05, 0.11) });
  }

  /* ------------------------------------------------------------------ *
   *  Resize
   * ------------------------------------------------------------------ */
  function resize() {
    const r = stage.getBoundingClientRect();
    const oldW = W, oldH = H;
    W = Math.max(200, r.width); H = Math.max(300, r.height);
    stage.style.setProperty('--sw', W + 'px');
    DPR = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    if (G.hero && (oldW !== W || oldH !== H)) {
      const fx = W / oldW, fy = H / oldH;
      const sc = (o) => { if (o) { o.x *= fx; o.y *= fy; } };
      sc(G.hero); sc(G.chest); sc(G.shrine); sc(G.boss);
      for (const e of G.enemies) sc(e);
      for (const f of G.fx) sc(f);
      for (const f of G.floats) sc(f);
      for (const p of G.projs) sc(p);
    }
    G.bb = null;
    if (G.cells.length) { const e = ELL(); G.bb = { x: e.cx - e.rx, y: e.cy - e.ry, w: e.rx * 2, h: e.ry * 2 }; }
    buildAmbient();
    // pill targets in canvas CSS px
    const sr = stage.getBoundingClientRect();
    const gp = el.goldPill.getBoundingClientRect(), gmp = el.gemPill.getBoundingClientRect();
    pillTarget.gold = { x: gp.left + gp.width / 2 - sr.left, y: gp.top + gp.height / 2 - sr.top };
    pillTarget.gem = { x: gmp.left + gmp.width / 2 - sr.left, y: gmp.top + gmp.height / 2 - sr.top };
    hudCache.lv = -1; G.stageDirty = true; G.objDirty = true;
  }

  /* ------------------------------------------------------------------ *
   *  Main loop
   * ------------------------------------------------------------------ */
  let lastTs = 0;
  function loop(ts) {
    if (!lastTs) lastTs = ts;
    let dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    const sdt = dt * (state.speed || 1);
    G.t += sdt;
    if (G.mode === 'play') {
      if (!G.paused) {
        updatePlay(sdt);
        updateFx(sdt);
        updateParts(sdt);
        updateFloats(sdt);
        if (G.tapFx) G.tapFx.age += sdt;
      }
      updateCommon(dt);
      if (!G.paused) syncHud();
      saveTimer += dt;
      if (saveTimer > 1.5) { saveTimer = 0; if (saveDirty) save(); }
    } else {
      updateCommon(dt);
    }
    updateMusic();
    render();
    requestAnimationFrame(loop);
  }

  /* ------------------------------------------------------------------ *
   *  Wiring
   * ------------------------------------------------------------------ */
  function wire() {
    // icons
    el.pauseBtn.innerHTML = ICONS.pause; el.gearBtn.innerHTML = ICONS.gear;
    el.icoCoin.innerHTML = ICONS.coin; el.icoGem.innerHTML = ICONS.gem;
    el.marks[0].innerHTML = ICONS.skull; el.marks[1].innerHTML = ICONS.skull; el.marks[2].innerHTML = ICONS.skull; el.marks[3].innerHTML = ICONS.chestMini;

    // title
    el.cardF.addEventListener('click', () => selectHero('f'));
    el.cardM.addEventListener('click', () => selectHero('m'));
    el.startBtn.addEventListener('click', startGame);
    el.langSeg.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { sfx.click(); setLang(b.dataset.lang); }));
    el.langSegModal.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { sfx.click(); setLang(b.dataset.lang); }));

    // lang menu (top bar)
    el.langBtn.addEventListener('click', (e) => { e.stopPropagation(); sfx.click(); el.langMenu.classList.toggle('hidden'); });
    el.langMenu.querySelectorAll('button').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); setLang(b.dataset.lang); el.langMenu.classList.add('hidden'); }));
    stage.addEventListener('pointerdown', (e) => { if (el.langMenu.classList.contains('hidden')) return; const tg = e.target; if (tg && tg.closest && (tg.closest('#langMenu') || tg.closest('#langBtn'))) return; el.langMenu.classList.add('hidden'); }, true);

    // pause / gear
    el.pauseBtn.addEventListener('click', openModal);
    el.gearBtn.addEventListener('click', openModal);
    el.modalClose.addEventListener('click', closeModal);
    el.resumeBtn.addEventListener('click', closeModal);
    el.modal.addEventListener('click', (e) => { if (e.target === el.modal) closeModal(); });
    el.soundBtn.addEventListener('click', toggleSound);
    if (el.soundTopBtn) {
      el.soundTopBtn.innerHTML = ICONS.sound;
      el.soundTopBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleSound(); });
    }
    for (const b of el.regionChips) b.addEventListener('click', (e) => { e.stopPropagation(); setRegion(Number(b.dataset.region)); });
    if (el.regionSeg) el.regionSeg.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => setRegion(Number(b.dataset.region))));
    el.resetBtn.addEventListener('click', resetSave);
    el.upList.addEventListener('click', (e) => { const b = e.target.closest('.buyBtn'); if (b) tryBuy(b.dataset.up); });

    // dock
    el.autoBtn.addEventListener('click', () => { state.auto = !state.auto; sfx.click(); updateToggles(); markDirty(); if (state.auto && G.hero) G.hero.manual = false; });
    el.speedBtn.addEventListener('click', () => { state.speed = state.speed === 1 ? 2 : 1; sfx.click(); updateToggles(); markDirty(); });
    el.skillsBtn.addEventListener('click', openDrawer);

    // drawer
    el.drawerClose.addEventListener('click', closeDrawer);
    el.drawer.addEventListener('click', (e) => { if (e.target === el.drawer) closeDrawer(); });
    el.skillList.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-move]'); if (!b) return;
      const row = e.target.closest('.skRow'); if (!row) return;
      moveSkill(parseInt(row.dataset.idx, 10), parseInt(b.dataset.move, 10));
    });
    el.charmGrid.addEventListener('click', (e) => { const b = e.target.closest('.charmCard'); if (b) toggleCharm(b.dataset.charm); });
    el.presetFarm.addEventListener('click', () => setPreset('farm'));
    el.presetBoss.addEventListener('click', () => setPreset('boss'));

    // canvas taps
    cv.addEventListener('pointerdown', (e) => { e.preventDefault(); SFX.unlock(); canvasTap(e.clientX, e.clientY); });
    cv.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('pointerdown', () => SFX.unlock(), { once: true });

    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', () => setTimeout(resize, 120));
    document.addEventListener('visibilitychange', () => { if (document.hidden) save(); else { lastTs = 0; } });
    window.addEventListener('beforeunload', save);
    document.addEventListener('pagehide', save);
  }

  function updateToggles() {
    el.autoBtn.classList.toggle('on', !!state.auto);
    el.speedBtn.classList.toggle('on', state.speed === 2);
  }

  /* ------------------------------------------------------------------ *
   *  Init
   * ------------------------------------------------------------------ */
  function init() {
    const had = loadSave();
    if (!state.lang) state.lang = I18N.detectLang();
    I18N.setLang(state.lang);
    SFX.setEnabled(!!state.sound);

    wire();
    makePuffTex();
    applyLang();
    updateToggles();
    resize();

    const boot = () => {
      buildAmbient();
      resize();
      if (state.started) {
        // offline reward
        const elapsed = Math.max(0, (Date.now() - (state.lastSeen || Date.now())) / 1000);
        G.mode = 'play'; stage.classList.remove('attract'); el.title.classList.add('hidden');
        setupStage(false);
        G.banners.length = 0;
        if (elapsed > 120) {
          const off = Math.floor(Math.min(elapsed, 12 * 3600) * 0.4);
          if (off > 0) { state.gold += off; markDirty(); setTimeout(() => toast(t('offline', { gold: fmt(off) }), 3600), 500); }
        }
        G.phaseT = 0.4; G.pendingWave = 0; G.wave = 0; G.enemies.length = 0; G.wavesCleared = 0;
        G.phase = 'waves'; G.objDirty = true; G.stageDirty = true;
        // spawn first wave shortly after intro
        G.pendingWave = 0;
      } else {
        showTitle();
      }
      requestAnimationFrame(loop);
    };
    loadAssets().then(boot);
  }

  // debug / test hook
  window.__mist = { state, G, CFG, REGIONS, stats, startGame, selectHero, setLang, openModal, closeModal, openDrawer, closeDrawer, tryBuy, setPreset, moveSkill, toggleCharm, castSkill, autoTarget, nextStage, setupStage, setRegion, regionId, regionCfg, toggleSound, updateMusic, addFloat };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
