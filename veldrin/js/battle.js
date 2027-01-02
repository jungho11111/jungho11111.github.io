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

  const STAGE_NO = '1-1';
  const REWARD = { gold: 800, gems: 50 };
  const MAX_WAVES = 3;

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

  /* Layout in % of the battlefield (feet anchor) — 12.5% column pitch,
     rows pushed below the 46hu HUD so top-row name/HP never touches the HUD tools. */
  const ALLY_X = [12.5, 25, 37.5];
  const ENEMY_X = [87.5, 75, 62.5];
  const ROW_Y  = [49, 65.5, 82];
  const ROW_SC = [0.9, 0.97, 1.04];
  const DEFAULT_GRID_POS = [3, 2, 8, 1, 7];
  const DASH_GAP = 11;          // % in front of target where melee stops
  const GHOST_T = [0.16, 0.38, 0.60, 0.82];

  /* Action timing (seconds at 1×) */
  const FRAME_ATK    = [2, 3, 4];
  const FRAME_SKILL1 = [5, 6, 7, 8];
  const FRAME_SKILL2 = [9, 10, 11, 12];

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
  let fieldBox = { top: 46, height: 272, width: 915 };
  let hitstopT = 0;
  const projectiles = [];

  let phase = 'idle';           // idle | intro | combat | transition | result
  let waveIndex = 0;
  let speed = 1;
  let auto = false;
  let selectedIdx = 0;
  let allies = [];
  let enemies = [];
  let bossUnit = null;
  let uidSeq = 0;

  let introT = 0;
  let transitionT = 0;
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
    return [4, 7];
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
  /* unit chest point in viewport px (uses live x% / y%, no layout reads) */
  function chestOf(u) {
    const bw = fieldBox.width, bh = fieldBox.height;
    const x = (u.curX / 100) * bw;
    const y = fieldBox.top + (u.curY / 100) * bh - 116 * buVal * 0.52 * u.scale;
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

  /* ── skill bar (5 hero mini-portraits + Skill 1 / Skill 2) ──── */
  function chipPortrait(id) {
    let src = '';
    try { src = (H.fullPortraitSrc && H.fullPortraitSrc(id)) || ''; } catch (e) { src = ''; }
    if (!src) { const h = H.getHero(id); src = (h && (h.portraitSrc || h.cardArtSrc || h.sdSprite)) || (H.standingArt && H.standingArt(id)) || ''; }
    return src;
  }

  function buildRosterChips() {
    if (!els.roster) return;
    let html = '';
    allies.forEach(function (u, i) {
      const port = chipPortrait(u.heroId);
      html += '<button class="bhero" type="button" data-idx="' + i + '" aria-pressed="false">' +
        '<img class="bhero-art" src="' + esc(port) + '" alt="" draggable="false" decoding="async">' +
        '<span class="bhero-shade" aria-hidden="true"></span>' +
        '<span class="bhero-hp" aria-hidden="true"><span class="bhero-hp-fill"></span></span>' +
        '<span class="bhero-name">' + esc(u.name) + '</span>' +
      '</button>';
    });
    els.roster.innerHTML = html;
    const btns = els.roster.querySelectorAll('.bhero');
    allies.forEach(function (u, i) {
      const b = btns[i];
      if (!b) return;
      u.chipEl = b;
      u.chipFillEl = b.querySelector('.bhero-hp-fill');
      u.chipNameEl = b.querySelector('.bhero-name');
      u._lastHpPct = -1;
    });
  }

  function paintSkillBar(force) {
    allies.forEach(function (u, i) {
      if (!u.chipEl) return;
      const sel = i === selectedIdx;
      if (u._selState !== sel) { u._selState = sel; u.chipEl.classList.toggle('is-selected', sel); u.chipEl.setAttribute('aria-pressed', sel ? 'true' : 'false'); }
      if (u._deadState !== u.dead) { u._deadState = u.dead; u.chipEl.classList.toggle('is-dead', u.dead); }
      const pct = u.dead ? 0 : Math.max(0, Math.min(100, Math.round((u.hp / u.maxHp) * 100)));
      if (u._lastHpPct !== pct) { u._lastHpPct = pct; u.chipFillEl.style.width = pct + '%'; }
    });
    const u = allies[selectedIdx];
    if (!u) return;
    const dead = !!u.dead;
    [1, 2].forEach(function (slot) {
      const btn = slot === 1 ? els.skill1 : els.skill2;
      const cdEl = slot === 1 ? els.skill1Cd : els.skill2Cd;
      const sweep = slot === 1 ? els.skill1Sweep : els.skill2Sweep;
      if (!btn) return;
      const cd = u.cd[slot - 1];
      const max = u.cdMax[slot - 1] || 1;
      const frac = clamp(cd / max, 0, 1);
      const txt = cd > 0.05 ? String(Math.ceil(cd)) : '';
      const key = u.heroId + '|' + txt + '|' + dead + '|' + frac.toFixed(2);
      if (!force && btn._key === key) return;
      btn._key = key;
      cdEl.textContent = txt;
      sweep.style.setProperty('--cdp', frac.toFixed(3));
      btn.classList.toggle('is-ready', !dead && cd <= 0.05);
      btn.classList.toggle('is-cooling', !dead && cd > 0.05);
      btn.classList.toggle('is-disabled', dead);
      btn.disabled = dead;
    });
  }

  function paintSelectedSkills() {
    const u = allies[selectedIdx];
    if (!u) return;
    const names = skillNames(u.heroId);
    const lg = lang();
    [1, 2].forEach(function (slot) {
      const ico = slot === 1 ? els.skill1Ico : els.skill2Ico;
      const nameEl = slot === 1 ? els.skill1Name : els.skill2Name;
      const btn = slot === 1 ? els.skill1 : els.skill2;
      if (ico) ico.src = skillIcon(u.heroId, slot);
      if (nameEl) nameEl.textContent = names[slot - 1];
      if (btn) {
        btn.setAttribute('aria-label', names[slot - 1]);
        btn.setAttribute('title', names[slot - 1]);
        btn._key = '';
      }
    });
    // selected hero aria on chips
    allies.forEach(function (a, i) {
      if (a.chipEl) a.chipEl.setAttribute('aria-label', fmt(t('battleSelectHero'), { name: heroName(a.heroId) }));
      if (a.chipNameEl) a.chipNameEl.textContent = heroName(a.heroId);
    });
    paintSkillBar(true);
  }

  function selectHero(idx, silent) {
    if (!allies[idx] || allies[idx].dead) return;
    selectedIdx = idx;
    paintSelectedSkills();
    if (!silent) { sfxSelect(); }
  }

  /* ── HUD ────────────────────────────────────────────────────── */
  function updateHud() {
    if (els.speedText) els.speedText.textContent = speed + '×';
    if (els.speed) els.speed.classList.toggle('is-on', speed === 2);
    if (els.autoText) els.autoText.textContent = auto ? t('battleAuto') : t('battleManual');
    if (els.auto) { els.auto.classList.toggle('is-on', auto); els.auto.setAttribute('aria-pressed', auto ? 'true' : 'false'); }
    if (els.stageNo) els.stageNo.textContent = STAGE_NO;
    if (els.waveLabel) els.waveLabel.textContent = fmt(t('battleWave'), { n: waveIndex + 1, max: MAX_WAVES });
    if (els.waveDots) {
      const dots = els.waveDots.children;
      for (let i = 0; i < dots.length; i++) {
        dots[i].classList.toggle('is-on', i === waveIndex);
        dots[i].classList.toggle('is-cleared', i < waveIndex);
      }
    }
    if (bossUnit && els.bossName) els.bossName.textContent = heroName(bossUnit.heroId);
  }

  function showBanner(text, isBoss) {
    if (!els.banner) return;
    els.bannerText.textContent = text;
    els.banner.classList.toggle('is-boss', !!isBoss);
    els.banner.classList.remove('is-show');
    void els.banner.offsetWidth;
    els.banner.classList.add('is-show');
  }

  function showSkillBanner(u) {
    if (!els.skillBanner) return;
    const names = skillNames(u.heroId);
    els.skillBannerHero.textContent = heroName(u.heroId);
    els.skillBannerName.textContent = names[1];
    els.skillBanner.classList.remove('is-show');
    void els.skillBanner.offsetWidth;
    els.skillBanner.classList.add('is-show');
    els.view.classList.add('is-cinematic');
    later(function () { els.view.classList.remove('is-cinematic'); }, 720);
    later(function () { els.skillBanner.classList.remove('is-show'); }, 1220);
  }

  /* ── unit creation ──────────────────────────────────────────── */
  function slotPos(side, slotIndex) {
    const row = Math.floor(slotIndex / 3);
    const col = slotIndex % 3;
    const x = side === 'ally' ? ALLY_X[col] : ENEMY_X[col];
    return { x: x, y: ROW_Y[row], scale: ROW_SC[row], row: row, col: col };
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
    const scale = pos.scale * (o.scale || 1);
    const u = {
      uid: uid, side: o.side, heroId: o.heroId, name: o.name || heroName(o.heroId),
      element: o.element || (H.elementOf ? H.elementOf(o.heroId) : 'light'),
      role: o.role || (H.roleOf ? H.roleOf(o.heroId) : 'attacker'),
      isBoss: !!o.boss, useSheet: useSheet, artSrc: artSrc,
      maxHp: o.maxHp, hp: o.maxHp, atk: o.atk, def: o.def,
      interval: o.interval || 1.2, atkTimer: o.atkTimer != null ? o.atkTimer : 1.0,
      cd: [0, 0], cdMax: o.cdMax || [4, 7],
      slot: o.slot, row: pos.row, col: pos.col,
      x: pos.x, y: pos.y, homeX: pos.x, homeY: pos.y, curX: pos.x, curY: pos.y, scale: scale,
      dead: false, act: null, state: 'idle', frame: -1,
      phase: Math.random() * Math.PI * 2, spawn: o.side === 'enemy' ? 0 : 1,
      hurtT: 0, recoilT: 0, recoilDur: 0.22, recoilDir: 0, _zi: -1, _selState: null, _deadState: null, _lastHpPct: -1,
      el: null, bodyEl: null, spriteEl: null, hpFillEl: null, nameEl: null
    };
    const wrap = document.createElement('div');
    wrap.innerHTML =
      '<div class="unit ' + (u.side === 'enemy' ? 'enemy' : 'ally') + (u.isBoss ? ' boss' : '') + '">' +
        '<span class="unit-aura" aria-hidden="true"></span>' +
        '<span class="unit-shadow" aria-hidden="true"></span>' +
        '<div class="unit-body">' +
          '<div class="unit-sprite ' + (useSheet ? 'is-sheet' : 'is-standing') + '">' +
            (useSheet ? '' : '<img src="' + esc(artSrc) + '" alt="" draggable="false" decoding="async">') +
          '</div>' +
        '</div>' +
        '<div class="unit-info">' +
          '<span class="unit-name">' + esc(u.name) + '</span>' +
          '<span class="unit-hp"><span class="unit-hp-fill"></span></span>' +
        '</div>' +
      '</div>';
    u.el = wrap.firstElementChild;
    u.bodyEl = u.el.querySelector('.unit-body');
    u.spriteEl = u.el.querySelector('.unit-sprite');
    u.hpFillEl = u.el.querySelector('.unit-hp-fill');
    u.nameEl = u.el.querySelector('.unit-name');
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
        element: (h && h.element) || 'light', role: role,
        slot: slotOf[id] != null ? slotOf[id] : (DEFAULT_GRID_POS[s] != null ? DEFAULT_GRID_POS[s] : s),
        maxHp: maxHp, atk: atk, def: def,
        interval: ROLE_INTERVAL[role] || 1.1,
        atkTimer: 0.45 + s * 0.16,
        cdMax: skillCds(id),
        useSheet: useSheet
      });
      u.cd = [0, 0];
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
        scale: e.boss ? (e.scale || 1.22) : 0.88 * (e.scale || 1),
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
    const es = u.side === 'enemy' ? 1.12 : 1;
    if (type === 'atk') {
      if (ranged) return { dur: 0.60 * es, hitAt: 0.24 * es, outAt: 0, backAt: 0.40 * es };
      return { dur: 0.82 * es, hitAt: 0.30 * es, outAt: 0.26 * es, backAt: 0.50 * es };
    }
    if (type === 'skill1') {
      if (ranged) return { dur: 0.95, hitAt: 0.30, outAt: 0, backAt: 0.58 };
      return { dur: 1.08, hitAt: 0.38, outAt: 0.32, backAt: 0.68 };
    }
    if (ranged) return { dur: 1.32, hitAt: 0.44, outAt: 0, backAt: 0.92 };
    return { dur: 1.44, hitAt: 0.44, outAt: 0.36, backAt: 0.92 };
  }

  function beginAct(u, type, opts) {
    if (!u || (u.dead && type !== 'die')) return;
    opts = opts || {};
    const dir = u.side === 'ally' ? 1 : -1;
    const d = {
      type: type, t: 0, dir: dir, target: opts.target || null, slot: opts.slot || 0,
      hits: [], releases: [], ranged: false, dash: false,
      destX: u.homeX, destY: u.homeY, outAt: 0, backAt: 0, hitAt: -1, dur: 0.5, ghost: 0
    };
    if (type === 'atk' || type === 'skill1' || type === 'skill2') {
      const ranged = isRangedUnit(u);
      const plan = actionPlan(u, type, ranged);
      d.dur = plan.dur; d.hitAt = plan.hitAt; d.outAt = plan.outAt; d.backAt = plan.backAt;
      d.ranged = ranged;
      if (ranged) {
        buildRangedAction(u, d, type);
      } else {
        d.dash = true;
        computeDashDest(u, d, type);
        buildMeleeHits(u, d, type);
      }
    } else if (type === 'hurt') { d.dur = 0.26; }
    else if (type === 'die') { d.dur = 0.95; }
    else { d.dur = 0.5; }
    u.act = d;
    u.state = type;
  }

  function computeDashDest(u, d, type) {
    if (type === 'skill2') {
      const list = aliveEnemies();
      if (list.length > 1) {
        let sx = 0, sy = 0;
        list.forEach(function (e) { sx += e.x; sy += e.y; });
        const cx = sx / list.length, cy = sy / list.length;
        d.destX = clamp(cx - d.dir * 15, 4, 96);
        d.destY = clamp(cy, 22, 90);
        return;
      }
    }
    let tgt = d.target && !d.target.dead ? d.target : pickTarget(u);
    if (!tgt) { d.dash = false; return; }
    d.target = tgt;
    d.destX = clamp(tgt.x - d.dir * DASH_GAP, 4, 96);
    d.destY = clamp(tgt.y, 22, 90);
  }

  function buildMeleeHits(u, d, type) {
    if (type === 'atk') {
      d.hits.push({ at: d.hitAt, kind: 'atk', target: d.target });
    } else if (type === 'skill1') {
      const sp = specOf(u, 1);
      d.hits.push({ at: d.hitAt, kind: 'skill1', target: d.target, mult: sp.mult || 1.5, healLow: sp.healLow || 0 });
    } else {
      const sp = specOf(u, 2);
      const list = aliveEnemies();
      if (!list.length) {
        if (d.target) d.hits.push({ at: d.hitAt, kind: 'skill2', target: d.target, mult: sp.mult || 2, final: true });
      } else {
        list.forEach(function (tgt, i) {
          d.hits.push({ at: d.hitAt + i * 0.075, kind: 'skill2', target: tgt, mult: sp.mult || 2, final: i === list.length - 1 });
        });
      }
      if (sp.healLow) d.hits.push({ at: d.hitAt, kind: 'healLow', pct: sp.healLow });
    }
  }

  function buildRangedAction(u, d, type) {
    if (type === 'atk') {
      d.releases.push({ at: d.hitAt, kind: 'atk', target: d.target });
      return;
    }
    const sp = specOf(u, d.slot);
    if (type === 'skill1') {
      if (sp.targets === 'one') {
        d.releases.push({ at: d.hitAt, kind: 'skill1', target: d.target, mult: sp.mult, crit: true, size: 1.22 });
      } else if (sp.targets === 'all') {
        aliveEnemies().forEach(function (e, i) {
          d.releases.push({ at: d.hitAt + i * 0.08, kind: 'skill1', target: e, mult: sp.mult, crit: true, size: 1.15 });
        });
      } else if (sp.targets === 'lowest') {
        d.hits.push({ at: d.hitAt, kind: 'healOne', pct: sp.heal });
      }
      if (sp.healLow) d.hits.push({ at: d.hitAt, kind: 'healLow', pct: sp.healLow });
    } else {
      if (sp.targets === 'all') {
        aliveEnemies().forEach(function (e, i) {
          d.releases.push({ at: d.hitAt + i * 0.085, kind: 'skill2', target: e, mult: sp.mult, crit: true, size: 1.55 });
        });
      } else if (sp.targets === 'allAllies') {
        d.hits.push({ at: d.hitAt, kind: 'healAll', pct: sp.heal });
      } else if (sp.targets === 'lowest') {
        d.hits.push({ at: d.hitAt, kind: 'healOne', pct: sp.heal });
      }
    }
  }

  function startNormalAttack(u) {
    const tgt = pickTarget(u);
    if (!tgt) { u.atkTimer = 0.4; return; }
    u.atkTimer = u.interval * (0.9 + Math.random() * 0.2);
    beginAct(u, 'atk', { target: tgt });
  }

  function castSkill(u, slot) {
    if (!u || u.dead || phase !== 'combat') return false;
    if (u.act && (u.act.type === 'skill1' || u.act.type === 'skill2' || u.act.type === 'die')) return false;
    if (u.cd[slot - 1] > 0.05) return false;
    if (!aliveEnemies().length) return false;
    u.cd[slot - 1] = u.cdMax[slot - 1];
    beginAct(u, slot === 2 ? 'skill2' : 'skill1', { slot: slot, target: pickTarget(u) });
    if (slot === 2) showSkillBanner(u);
    else castGlow(u, elementColors(u.element), 0.8);
    const btn = slot === 1 ? els.skill1 : els.skill2;
    if (btn) { btn.classList.remove('is-cast'); void btn.offsetWidth; btn.classList.add('is-cast'); }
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
    const speed = (rel.kind === 'atk' ? 680 : 780) * buVal;
    const dur = clamp(dist / Math.max(1, speed), 0.14, 0.52);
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
    const raw = src.atk * mult * (0.92 + Math.random() * 0.16);
    const mit = 500 / (500 + tgt.def);
    const dmg = Math.max(1, Math.round(raw * mit));
    dealDamage(tgt, dmg, crit, col, src.side === 'ally' ? 1 : -1);
    burstAt(tgt, col, crit || kind === 'skill');
  }

  function hitAlly(src, tgt, mult, col) {
    if (!tgt || tgt.dead) return;
    const raw = src.atk * mult * (0.9 + Math.random() * 0.2);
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
    if (tgt.side === 'ally') {
      if (!tgt.act && tgt.hp > 0) beginAct(tgt, 'hurt', {});
    }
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

  function killUnit(u) {
    if (!u || u.dead) return;
    u.dead = true;
    u.hp = 0;
    updateUnitHp(u);
    if (u.act && u.act.type === 'die') return;
    beginAct(u, 'die', {});
    if (u === bossUnit) screenShake(9, 0.5);
    if (u.side === 'ally') {
      if (allies[selectedIdx] === u) {
        const next = allies.findIndex(function (a) { return !a.dead; });
        if (next >= 0) { selectedIdx = next; paintSelectedSkills(); } else { paintSkillBar(true); }
      } else {
        paintSkillBar(true);
      }
      if (!aliveAllies().length) onDefeat();
    } else {
      if (!aliveEnemies().length) onWaveCleared();
    }
  }

  /* ── wave flow ──────────────────────────────────────────────── */
  function startWave(n) {
    waveIndex = n;
    buildWaveEnemies(n);
    updateHud();
    phase = 'intro';
    introT = 0.95;
    if (n === MAX_WAVES - 1) showBanner(t('battleBossAppear'), true);
    else showBanner('WAVE ' + (n + 1), false);
  }

  function onWaveCleared() {
    if (phase !== 'combat') return;
    if (waveIndex < MAX_WAVES - 1) {
      phase = 'transition';
      transitionT = 0.85;
      showBanner(fmt(t('battleWaveClear'), { n: waveIndex + 1 }), false);
      sfxSelect();
    } else {
      endBattle(true);
    }
  }

  function onDefeat() {
    if (phase === 'result') return;
    endBattle(false);
  }

  function endBattle(victory) {
    if (phase === 'result') return;
    phase = 'result';
    result = { victory: !!victory };
    pendingResult = { victory: !!victory };
    resultDelayT = victory ? 1.05 : 0.9;
    els.view.classList.remove('is-cinematic');
    if (victory) {
      if (!rewardsGiven) {
        rewardsGiven = true;
        try { H.addGold(REWARD.gold); } catch (e) { /* ignore */ }
        try { H.addGems(REWARD.gems); } catch (e) { /* ignore */ }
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
    if (els.rewardGoldText) els.rewardGoldText.textContent = '+' + REWARD.gold;
    if (els.rewardGemText) els.rewardGemText.textContent = '+' + REWARD.gems;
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
    result = null; pendingResult = null; rewardsGiven = false;
    phase = 'idle'; waveIndex = 0; selectedIdx = 0;
    speed = 1; auto = false;
    hideResult();
    els.view.classList.remove('is-cinematic');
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
    buildRosterChips();
    selectHero(0, true);
    updateHud();
    paintSelectedSkills();
    startWave(0);
  }

  function restart() {
    sfxConfirm();
    boot();
  }

  /* ── timers tick ────────────────────────────────────────────── */
  function tick(sdt, dt) {
    if (phase === 'intro') {
      introT -= dt;
      if (introT <= 0) {
        phase = 'combat';
        enemies.forEach(function (e, i) { e.atkTimer = 1.0 + i * 0.3; });
        allies.forEach(function (a, i) { if (!a.act) a.atkTimer = Math.max(a.atkTimer, 0.35 + i * 0.15); });
      }
      return;
    }
    if (phase === 'transition') {
      transitionT -= dt;
      if (transitionT <= 0) startWave(waveIndex + 1);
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

    const hasEnemies = aliveEnemies().length > 0;
    for (let i = 0; i < allies.length; i++) {
      const a = allies[i];
      if (a.dead) continue;
      if (a.act && (a.act.type === 'skill1' || a.act.type === 'skill2' || a.act.type === 'die')) continue;
      if (auto && hasEnemies) {
        if (a.cd[1] <= 0.05) { if (castSkill(a, 2)) continue; }
        if (a.cd[0] <= 0.05) { if (castSkill(a, 1)) continue; }
      }
      if (a.act) continue;
      a.atkTimer -= sdt;
      if (a.atkTimer <= 0) startNormalAttack(a);
    }
    for (let j = 0; j < enemies.length; j++) {
      const e = enemies[j];
      if (e.dead || e.act) continue;
      e.atkTimer -= sdt;
      if (e.atkTimer <= 0) startNormalAttack(e);
    }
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
      const d = u.act;
      if (!d) continue;
      d.t += sdt;
      if (d.type === 'die') {
        if (d.t >= d.dur) { u.act = null; u.el.classList.remove('is-dead'); u.el.classList.add('is-gone'); }
        continue;
      }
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
      if (d.t >= d.dur) {
        u.act = null;
        u.state = 'idle';
      }
    }
  }

  /* ── per-frame visuals ──────────────────────────────────────── */
  function spawnGhost(u, cx, cy) {
    if (!u || !u.spriteEl || !u.el || !u.el.parentNode) return;
    const ghost = document.createElement('div');
    ghost.className = 'unit-ghost ' + u.side;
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
    setTimeout(function () { if (ghost.parentNode) ghost.parentNode.removeChild(ghost); }, 420);
  }

  function paintUnit(u, dt) {
    let x = 0, y = 0, rot = 0, sc = u.scale, sy = u.scale;
    const useSheet = u.useSheet;
    // idle breathing (stopped once fallen)
    const br = u.dead ? 0 : Math.sin(T * 2.2 + u.phase);
    y += br * buVal * (useSheet ? 0.55 : 1.4);
    sy *= 1 + br * 0.006;
    // enemy spawn intro
    if (u.spawn < 1) {
      u.spawn = Math.min(1, u.spawn + dt / 0.4);
      const sp = easeOut(u.spawn);
      sc *= 0.68 + 0.32 * sp;
      sy *= 0.68 + 0.32 * sp;
      u.el.style.opacity = sp.toFixed(2);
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
      // settled fallen pose after the faint animation finished
      if (useSheet) {
        setFrame(u, 15);
        y += buVal * 3;
      } else {
        rot += 78;
        y += buVal * 6;
        x += buVal * 8;
      }
      u.curX = u.homeX; u.curY = u.homeY;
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
        x += (curX - u.homeX) / 100 * fieldBox.width;
        y += (curY - u.homeY) / 100 * fieldBox.height;
        // afterimage trail on the way out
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
      } else if (d.type === 'hurt') {
        const k = 1 - p;
        x += Math.sin(d.t * 58) * buVal * 4.2 * k;
        rot += Math.sin(d.t * 62) * 5 * k * d.dir;
        if (!useSheet) { sy *= 1 - 0.04 * k; }
      } else if (d.type === 'die') {
        const fade = easeOut(p);
        if (useSheet) {
          y += buVal * 3 * fade;
        } else {
          rot += d.dir * 78 * fade;
          y += buVal * 6 * fade;
          x += d.dir * buVal * 8 * fade;
        }
      }
    }
    u.curX = curX; u.curY = curY;
    // dynamic z-order synced to live Y (attacking dasher +4 so it never clips under target)
    const zi = Math.round(curY * 10) + ((d && d.dash) ? 4 : 0);
    if (u._zi !== zi) { u._zi = zi; u.el.style.zIndex = String(zi); }
    u.bodyEl.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0) rotate(' + rot.toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ',' + sy.toFixed(3) + ')';

    // sprite frame
    if (useSheet) {
      let f = 0;
      if (d) {
        const p = clamp(d.t / d.dur, 0, 1);
        if (d.type === 'atk') f = p < 0.34 ? FRAME_ATK[0] : (p < 0.68 ? FRAME_ATK[1] : FRAME_ATK[2]);
        else if (d.type === 'skill1') f = p < 0.24 ? FRAME_SKILL1[0] : (p < 0.5 ? FRAME_SKILL1[1] : (p < 0.78 ? FRAME_SKILL1[2] : FRAME_SKILL1[3]));
        else if (d.type === 'skill2') f = p < 0.22 ? FRAME_SKILL2[0] : (p < 0.5 ? FRAME_SKILL2[1] : (p < 0.82 ? FRAME_SKILL2[2] : FRAME_SKILL2[3]));
        else if (d.type === 'hurt') f = 13;
        else if (d.type === 'die') f = p < 0.32 ? 14 : 15;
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
      const p = clamp(o.t / o.dur, 0, 1);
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
      }
    }
    fxCtx.restore();
    fxCtx.save();
    drawProjectiles();
    fxCtx.restore();
  }

  /* ── damage popups (DOM) ────────────────────────────────────── */
  function popup(u, text, kind) {
    if (!els.popups || !u.bodyEl) return;
    const fr = els.field.getBoundingClientRect();
    const r = u.bodyEl.getBoundingClientRect();
    const x = r.left + r.width / 2 - fr.left + (Math.random() * 18 - 9) * buVal * 0.5;
    const y = r.top + r.height * 0.24 - fr.top + (Math.random() * 8 - 4) * buVal * 0.5;
    const el = document.createElement('span');
    el.className = 'dmg-pop' + (kind === 'crit' ? ' is-crit' : kind === 'heal' ? ' is-heal' : kind === 'hurt' ? ' is-hurt' : '');
    el.textContent = text;
    el.style.left = x + 'px';
    el.style.top = y + 'px';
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
    let sdt = dt * (phase === 'combat' ? speed : 1);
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
      if (fxList[i].t >= fxList[i].dur) fxList.splice(i, 1);
    }
    drawFx();

    // skill bar cooldown paint (~15 fps)
    barPaintT += dt;
    if (barPaintT >= 0.066) { barPaintT = 0; paintSkillBar(false); }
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

  /* ── manual cast from the skill buttons ─────────────────────── */
  function tryCastSelected(slot) {
    if (phase !== 'combat') return;
    const u = allies[selectedIdx];
    if (!u || u.dead) return;
    if (u.cd[slot - 1] > 0.05) { sfxClick(); return; }
    if (u.act && (u.act.type === 'skill1' || u.act.type === 'skill2' || u.act.type === 'die')) { sfxClick(); return; }
    const ok = castSkill(u, slot);
    if (ok) { sfxSelect(); }
  }

  /* ── language refresh ───────────────────────────────────────── */
  function refreshLang() {
    allies.concat(enemies).forEach(function (u) {
      u.name = heroName(u.heroId);
      if (u.nameEl) u.nameEl.textContent = u.name;
    });
    updateHud();
    paintSelectedSkills();
    if (result && els.result && !els.result.hidden) {
      showResult(result.victory);
    }
  }

  /* ── open / close ───────────────────────────────────────────── */
  function open() {
    if (isOpen) return;
    if (!bound) init();
    isOpen = true;
    token++;
    T = 0;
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
    els.view.classList.remove('is-open', 'is-cinematic');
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
      waveDots: $('battleWaveDots'),
      bossbar: $('battleBossBar'),
      bossName: $('battleBossName'),
      bossFill: $('battleBossFill'),
      speed: $('battleSpeed'),
      speedText: $('battleSpeedText'),
      auto: $('battleAuto'),
      autoText: $('battleAutoText'),
      banner: $('battleBanner'),
      bannerText: $('battleBannerText'),
      skillBanner: $('battleSkillBanner'),
      skillBannerHero: $('battleSkillBannerHero'),
      skillBannerName: $('battleSkillBannerName'),
      roster: $('battleRoster'),
      skill1: $('battleSkill1'),
      skill2: $('battleSkill2'),
      skill1Ico: $('battleSkill1Ico'),
      skill2Ico: $('battleSkill2Ico'),
      skill1Name: $('battleSkill1Name'),
      skill2Name: $('battleSkill2Name'),
      skill1Cd: $('battleSkill1Cd'),
      skill2Cd: $('battleSkill2Cd'),
      skill1Sweep: $('battleSkill1Sweep'),
      skill2Sweep: $('battleSkill2Sweep'),
      result: $('battleResult'),
      resultKicker: $('battleResultKicker'),
      resultTitle: $('battleResultTitle'),
      rewardGoldText: $('battleRewardGoldText'),
      rewardGemText: $('battleRewardGemText'),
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
      paintSkillBar(true);
    });
    if (els.skill1) els.skill1.addEventListener('click', function () { tryCastSelected(1); paintSkillBar(true); });
    if (els.skill2) els.skill2.addEventListener('click', function () { tryCastSelected(2); paintSkillBar(true); });
    if (els.roster) els.roster.addEventListener('click', function (e) {
      const b = e.target.closest ? e.target.closest('.bhero') : null;
      if (!b) return;
      const idx = parseInt(b.getAttribute('data-idx'), 10);
      if (!isNaN(idx)) selectHero(idx, false);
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
    get isOpen() { return isOpen; },
    getState: function () {
      function snap(u) {
        return {
          id: u.heroId, name: u.name, side: u.side, boss: !!u.isBoss, sheet: !!u.useSheet, ranged: isRangedUnit(u),
          hp: Math.round(u.hp), maxHp: u.maxHp, atk: u.atk, def: u.def,
          dead: !!u.dead, act: u.act ? u.act.type : null,
          cd: [Number(u.cd[0].toFixed(2)), Number(u.cd[1].toFixed(2))],
          slot: u.slot, row: u.row, col: u.col,
          x: Number(u.curX.toFixed(2)), y: Number(u.curY.toFixed(2)),
          homeX: u.homeX, homeY: u.homeY, role: u.role, element: u.element,
          dash: !!(u.act && u.act.dash), destX: u.act && u.act.dash ? u.act.destX : null,
          actT: u.act ? Number(u.act.t.toFixed(3)) : null, hitAt: u.act ? u.act.hitAt : null
        };
      }
      return {
        open: isOpen, phase: phase, wave: waveIndex + 1, maxWave: MAX_WAVES,
        speed: speed, auto: auto, selected: selectedIdx,
        result: result ? { victory: result.victory } : null,
        rewardsGiven: rewardsGiven,
        hitstop: Number(hitstopT.toFixed(3)),
        projectiles: projectiles.map(function (o) {
          return { style: o.style, kind: o.kind, crit: !!o.crit, t: Number(o.t.toFixed(3)), dur: Number(o.dur.toFixed(3)), size: o.size,
            x0: Math.round(o.x0), y0: Math.round(o.y0), x1: Math.round(o.x1), y1: Math.round(o.y1) };
        }),
        allies: allies.map(snap),
        enemies: enemies.map(snap),
        skills: (function () {
          const u = allies[selectedIdx];
          if (!u) return null;
          const n = skillNames(u.heroId);
          return { hero: u.heroId, names: n, cds: u.cdMax.slice(), remain: [Number(u.cd[0].toFixed(2)), Number(u.cd[1].toFixed(2))] };
        })()
      };
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
