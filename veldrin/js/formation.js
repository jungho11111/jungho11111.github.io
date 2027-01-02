/* ═══════════════════════════════════════════════════════════════
   VELDRIN KNIGHTS — Step 0.16 Battle Formation (전투 대형)
   • Free 3×3 grid placement: col 0 = 후열(Back) · col 1 = 중열(Mid) · col 2 = 전열(Front)
   • 5 team heroes freely placed — tap hero → tap tile, or tap tile → tap tile
   • Formation Upgrade (대형 강화): ATK / DEF / HP Lv.1 → Lv.20 (+3% each level, Gold)
   • Live Team Combat Power = base sum × formation multiplier (Roster / Lobby / here)
   • Persistence: localStorage veldrin.formation.v1
   • Full ko / en / ja / tw localisation · zero backdrop-filter
   ═══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const H = global.VeldrinHeroes;
  const I18n = global.VeldrinI18n;
  const Audio = global.VeldrinAudio;
  const STORE_KEY = 'veldrin.formation.v1';
  const MAX_LV = 20;
  const PER_LV = 3;          // +3% per level on each track
  const COST_STEP = 500;     // Gold = 500 × current Lv
  const TRACKS = ['atk', 'def', 'hp'];
  const TRACK_KEY = { atk: 'formationAtk', def: 'formationDef', hp: 'formationHp' };
  const COL_KEY = ['formationColBack', 'formationColMid', 'formationColFront'];
  // default placement for slots 0..4 (row*3 + col): back 1 (유키히메), mid 2, front 2
  const DEFAULT_POS = [3, 2, 8, 1, 7];
  // 자동 편성 balanced 3×3 layout: Back 1 (center, leader) · Mid 2 (top/bottom) · Front 2 (top/bottom)
  const AUTO_POS = [3, 2, 8, 1, 7];

  let bound = false;
  let isOpen = false;
  let els = {};
  let selectedHero = null;
  let selectedTile = -1;
  let localBusy = false;
  let state = loadState();

  function $(id) { return document.getElementById(id); }
  function lang() { return (I18n && I18n.lang) || document.documentElement.dataset.lang || 'ko'; }
  function t(key) { return I18n ? I18n.t(key) : key; }
  function fmt(tpl, vars) {
    return String(tpl).replace(/\{(\w+)\}/g, function (m, k) { return vars && vars[k] != null ? vars[k] : m; });
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function buzz(ms) {
    try {
      const st = global.__veldrin && global.__veldrin.state;
      if (st && st.haptics && typeof navigator.vibrate === 'function') navigator.vibrate(ms || 16);
    } catch (e) { /* ignore */ }
  }
  function sfxClick() { try { Audio.click(); } catch (e) { /* ignore */ } buzz(16); }
  function sfxSelect() { try { Audio.select(); } catch (e) { /* ignore */ } buzz(14); }
  function sfxConfirm() { try { Audio.confirm(); } catch (e) { /* ignore */ } buzz(20); }
  function sfxBack() { try { Audio.back(); } catch (e) { /* ignore */ } buzz(14); }
  function sfxUpgrade() { try { Audio.upgrade(); } catch (e) { /* ignore */ } buzz(24); }
  function sfxChime() { try { Audio.chime(); } catch (e) { /* ignore */ } buzz(20); }

  /* ── 자동 편성: rewrite the 3×3 grid from the current team with a
     balanced Back 1 · Mid 2 · Front 2 layout (team order = power order). */
  function autoArrange() {
    const slots = H.getTeamSlots();
    const grid = new Array(9).fill(null);
    const used = {};
    for (let s = 0; s < slots.length; s++) {
      const id = slots[s];
      if (!id || !H.getHero(id) || used[id]) continue;
      let target = AUTO_POS[s];
      if (target == null || grid[target] != null) target = grid.indexOf(null);
      if (target < 0) break;
      grid[target] = id; used[id] = true;
    }
    state.grid = grid;
    saveState();
    selectedHero = null; selectedTile = -1;
    if (isOpen) renderAll();
    H.notifyFormation();
    return grid.slice();
  }
  function toast(msg) {
    try { if (global.__veldrin && typeof global.__veldrin.toast === 'function') global.__veldrin.toast(msg); } catch (e) { /* ignore */ }
  }

  /* ── state ────────────────────────────────────────────────────── */
  function teamHeroes() {
    return H.getTeamSlots().filter(function (id) { return !!H.getHero(id); });
  }
  function defaultLevels() { return { atk: 1, def: 1, hp: 1 }; }
  function clampLevel(n) {
    n = Math.round(Number(n) || 1);
    return Math.max(1, Math.min(MAX_LV, n));
  }
  function normalize(raw) {
    const team = teamHeroes();
    const grid = new Array(9).fill(null);
    const used = {};
    if (raw && Array.isArray(raw.grid)) {
      for (let i = 0; i < 9; i++) {
        const id = raw.grid[i];
        if (typeof id === 'string' && team.indexOf(id) >= 0 && !used[id]) {
          grid[i] = id; used[id] = true;
        }
      }
    }
    // place any team hero missing from the grid (default slots first, then first free)
    const slots = H.getTeamSlots();
    for (let s = 0; s < slots.length; s++) {
      const id = slots[s];
      if (!id || !H.getHero(id) || used[id]) continue;
      let target = DEFAULT_POS[s];
      if (target == null || grid[target]) {
        target = grid.indexOf(null);
        if (target < 0) break;
      }
      grid[target] = id; used[id] = true;
    }
    const lv = defaultLevels();
    if (raw && raw.levels && typeof raw.levels === 'object') {
      TRACKS.forEach(function (k) { lv[k] = clampLevel(raw.levels[k]); });
    }
    return { v: 1, grid: grid, levels: lv };
  }
  function defaultState() { return normalize(null); }
  function loadState() {
    let raw = null;
    try { raw = JSON.parse(global.localStorage.getItem(STORE_KEY) || 'null'); } catch (e) { raw = null; }
    return normalize(raw);
  }
  function saveState() {
    try {
      global.localStorage.setItem(STORE_KEY, JSON.stringify({ v: 1, grid: state.grid, levels: state.levels }));
    } catch (e) { /* private mode */ }
  }
  function syncWithTeam() {
    const next = normalize(state);
    state.grid = next.grid;
    state.levels = next.levels;
    saveState();
  }

  /* ── upgrade maths ────────────────────────────────────────────── */
  function bonusPct(track) { return (clampLevel(state.levels[track]) - 1) * PER_LV; }
  function costFor(level) { return COST_STEP * clampLevel(level); }
  function powerMultiplier() {
    const total = bonusPct('atk') + bonusPct('def') + bonusPct('hp');
    return 1 + total / 300; // average of the three track bonuses
  }
  function powerBonusPct() { return Math.round((powerMultiplier() - 1) * 1000) / 10; }

  /* ── painting ─────────────────────────────────────────────────── */
  function colLabel(col) { return t(COL_KEY[col] || COL_KEY[0]); }
  function tilePosText(index) {
    const row = Math.floor(index / 3), col = index % 3;
    return colLabel(col) + ' ' + (row + 1);
  }
  function crestSrc(hero) {
    return 'assets/ui/pack544/tier_' + String(hero.rarity || 'N').toLowerCase() + '.webp';
  }
  function portraitImg(id, cls) {
    const src = (H.fullPortraitSrc && H.fullPortraitSrc(id)) || (H.getHero(id) || {}).cardArtSrc || '';
    if (!src) return '';
    return '<img class="' + cls + '" src="' + esc(src) + '" alt="" draggable="false" decoding="async">';
  }
  function heroName(id) { return H.shortName(id, lang()); }

  function renderTiles() {
    if (!els.grid) return;
    let html = '';
    for (let i = 0; i < 9; i++) {
      const row = Math.floor(i / 3), col = i % 3;
      const heroId = state.grid[i];
      const hero = heroId ? H.getHero(heroId) : null;
      const selected = selectedTile === i;
      const canDrop = !!selectedHero && heroId !== selectedHero;
      if (hero) {
        const name = heroName(heroId);
        const aria = fmt(t('formationTileAria'), { col: colLabel(col), row: row + 1, name: name });
        html += '<button class="form-tile is-filled col-' + col + (selected ? ' is-selected' : '') + (canDrop ? ' is-target' : '') + (selectedHero === heroId ? ' is-picked' : '') + '"' +
          ' type="button" role="gridcell" data-index="' + i + '" data-hero="' + esc(heroId) + '" data-col="' + col + '" data-row="' + row + '"' +
          ' data-rarity="' + hero.rarity + '" aria-label="' + esc(aria) + '" aria-pressed="' + (selected ? 'true' : 'false') + '">' +
          '<span class="ft-art">' + portraitImg(heroId, 'ft-img') + '<img class="ft-crest" src="' + crestSrc(hero) + '" alt="" draggable="false" decoding="async"></span>' +
          '<span class="ft-info"><b class="ft-name">' + esc(name) + '</b><span class="ft-badge">' + esc(colLabel(col)) + '</span></span>' +
        '</button>';
      } else {
        const aria = fmt(t('formationTileEmptyAria'), { col: colLabel(col), row: row + 1 });
        html += '<button class="form-tile is-empty col-' + col + (canDrop ? ' is-target' : '') + '"' +
          ' type="button" role="gridcell" data-index="' + i + '" data-col="' + col + '" data-row="' + row + '"' +
          ' aria-label="' + esc(aria) + '" aria-pressed="false">' +
          '<span class="ft-plus" aria-hidden="true">+</span>' +
          '<span class="ft-empty-col" aria-hidden="true">' + esc(colLabel(col)) + '</span>' +
        '</button>';
      }
    }
    els.grid.innerHTML = html;
  }
  function renderHeroes() {
    if (!els.heroes) return;
    const slots = H.getTeamSlots();
    let html = '';
    slots.forEach(function (id) {
      const hero = H.getHero(id);
      if (!hero) return;
      const pos = state.grid.indexOf(id);
      const col = pos >= 0 ? pos % 3 : -1;
      const posText = col >= 0 ? colLabel(col) : '—';
      const name = heroName(id);
      const aria = fmt(t('formationHeroAria'), { name: name, pos: posText });
      html += '<button class="form-hero' + (selectedHero === id ? ' is-selected' : '') + (pos < 0 ? ' is-bench' : '') + '" type="button" data-hero="' + esc(id) + '"' +
          ' data-rarity="' + hero.rarity + '" aria-label="' + esc(aria) + '" aria-pressed="' + (selectedHero === id ? 'true' : 'false') + '">' +
          '<span class="fh-art">' + portraitImg(id, 'fh-img') + '<img class="fh-crest" src="' + crestSrc(hero) + '" alt="" draggable="false" decoding="async"></span>' +
          '<span class="fh-info"><b class="fh-name">' + esc(name) + '</b><span class="fh-badge">' + esc(posText) + '</span></span>' +
        '</button>';
    });
    els.heroes.innerHTML = html;
  }
  function renderUpgrades() {
    const gold = H.getResources().gold;
    if (els.gold) els.gold.textContent = Number(gold).toLocaleString('en-US');
    const powerText = Number(H.getTeamPower()).toLocaleString('en-US');
    if (els.power) els.power.textContent = powerText;
    if (els.powerMini) els.powerMini.textContent = powerText;
    if (els.powerMult) els.powerMult.textContent = '+' + powerBonusPct() + '%';
    TRACKS.forEach(function (track) {
      const level = clampLevel(state.levels[track]);
      const cur = bonusPct(track);
      const maxed = level >= MAX_LV;
      const cost = costFor(level);
      const affordable = gold >= cost;
      const row = els.tracks[track];
      if (!row) return;
      row.classList.toggle('is-max', maxed);
      row.classList.toggle('is-locked', !maxed && !affordable);
      const lvEl = row.querySelector('.up-lv');
      const bonusEl = row.querySelector('.up-bonus');
      const btn = row.querySelector('.up-btn');
      const costEl = row.querySelector('.up-cost');
      if (lvEl) lvEl.textContent = fmt(t('formationLv'), { n: level });
      if (bonusEl) {
        bonusEl.textContent = maxed
          ? fmt(t('formationBonusMax'), { a: cur })
          : fmt(t('formationBonusArrow'), { a: '+' + cur + '%', b: '+' + (cur + PER_LV) + '%' });
      }
      if (btn) {
        btn.disabled = maxed;
        btn.setAttribute('aria-label', t(TRACK_KEY[track]) + ' ' + t('formationUpgrade'));
      }
      const labelEl = btn ? btn.querySelector('.up-btn-label') : null;
      if (labelEl) labelEl.textContent = maxed ? t('formationMax') : t('formationUpgrade');
      if (costEl) {
        costEl.hidden = maxed;
        costEl.textContent = maxed ? '' : String(cost);
      }
    });
  }
  function renderAll() {
    renderTiles();
    renderHeroes();
    renderUpgrades();
    if (els.hint) els.hint.textContent = t('formationSelectHint');
    if (els.backLabel) {
      const rosterOpen = !!(global.VeldrinRoster && global.VeldrinRoster.isOpen);
      els.backLabel.textContent = t(rosterOpen ? 'formationBackRoster' : 'rosterBack');
    }
  }

  /* ── placement interactions ───────────────────────────────────── */
  function placeHero(heroId, targetIdx) {
    if (!heroId || targetIdx < 0 || targetIdx > 8) return;
    const curIdx = state.grid.indexOf(heroId);
    if (curIdx === targetIdx) {
      selectedHero = null; selectedTile = -1;
      sfxClick(); renderAll(); return;
    }
    const occupant = state.grid[targetIdx];
    if (curIdx >= 0) state.grid[curIdx] = occupant || null;
    state.grid[targetIdx] = heroId;
    saveState();
    H.notifyFormation();
    selectedHero = null; selectedTile = -1;
    sfxConfirm();
    const name = heroName(heroId);
    toast(fmt(t(occupant ? 'formationSwapped' : 'formationPlaced'), { name: name, pos: tilePosText(targetIdx) }));
    renderAll();
  }
  function swapTiles(a, b) {
    if (a < 0 || b < 0 || a > 8 || b > 8 || a === b) return;
    const ha = state.grid[a], hb = state.grid[b];
    if (!ha && !hb) { selectedTile = -1; sfxClick(); renderAll(); return; }
    state.grid[a] = hb || null;
    state.grid[b] = ha || null;
    saveState();
    H.notifyFormation();
    selectedTile = -1;
    sfxConfirm();
    const moved = hb || ha;
    toast(fmt(t('formationPlaced'), { name: heroName(moved), pos: tilePosText(hb ? a : b) }));
    renderAll();
  }
  function onTileClick(index) {
    if (selectedHero) { placeHero(selectedHero, index); return; }
    if (selectedTile >= 0) {
      if (selectedTile === index) { selectedTile = -1; sfxClick(); renderAll(); return; }
      swapTiles(selectedTile, index);
      return;
    }
    if (!state.grid[index]) { sfxClick(); return; }
    selectedTile = index;
    sfxSelect();
    renderAll();
  }
  function onHeroClick(id) {
    if (!H.getHero(id)) return;
    sfxSelect();
    selectedHero = (selectedHero === id) ? null : id;
    selectedTile = -1;
    renderAll();
  }

  /* ── upgrade interactions ─────────────────────────────────────── */
  function upgradeTrack(track) {
    if (TRACKS.indexOf(track) < 0) return;
    const cur = clampLevel(state.levels[track]);
    if (cur >= MAX_LV) { sfxClick(); toast(t('formationMaxed')); return; }
    const cost = costFor(cur);
    if (H.getResources().gold < cost) { sfxClick(); toast(t('formationNoGold')); return; }
    localBusy = true;
    const paid = H.spendGold(cost);
    if (!paid) { localBusy = false; toast(t('formationNoGold')); return; }
    state.levels[track] = cur + 1;
    saveState();
    localBusy = false;
    H.notifyFormation();
    sfxUpgrade();
    toast(fmt(t('formationUpgraded'), { stat: t(TRACK_KEY[track]), lv: cur + 1, pct: cur * PER_LV }));
    renderAll();
  }

  /* ── open / close ─────────────────────────────────────────────── */
  function open() {
    if (!bound) init();
    if (isOpen) return;
    isOpen = true;
    selectedHero = null; selectedTile = -1;
    syncWithTeam();
    renderAll();
    if (!els.view) return;
    els.view.removeAttribute('inert');
    try { els.view.inert = false; } catch (e) { /* ignore */ }
    els.view.setAttribute('aria-hidden', 'false');
    void els.view.offsetWidth;
    els.view.classList.add('is-open');
    const rosterOpen = !!(global.VeldrinRoster && global.VeldrinRoster.isOpen);
    if (rosterOpen) {
      const rv = $('rosterView');
      if (rv) { rv.setAttribute('inert', ''); try { rv.inert = true; } catch (e) { /* ignore */ } }
    } else if (els.lobbyFrame) {
      els.lobbyFrame.setAttribute('inert', '');
      try { els.lobbyFrame.inert = true; } catch (e) { /* ignore */ }
    }
    document.body.classList.add('formation-open');
    try { if (global.__veldrin && typeof global.__veldrin.syncMotion === 'function') global.__veldrin.syncMotion(); } catch (e) { /* ignore */ }
    setTimeout(function () {
      try { if (els.back) els.back.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
    }, 140);
  }
  function close(immediate) {
    if (!isOpen) return;
    isOpen = false;
    selectedHero = null; selectedTile = -1;
    if (els.view) {
      els.view.classList.remove('is-open');
      els.view.setAttribute('aria-hidden', 'true');
      els.view.setAttribute('inert', '');
      try { els.view.inert = true; } catch (e) { /* ignore */ }
    }
    const rosterOpen = !!(global.VeldrinRoster && global.VeldrinRoster.isOpen);
    if (rosterOpen) {
      const rv = $('rosterView');
      if (rv) { rv.removeAttribute('inert'); try { rv.inert = false; } catch (e) { /* ignore */ } }
    } else if (els.lobbyFrame) {
      els.lobbyFrame.removeAttribute('inert');
      try { els.lobbyFrame.inert = false; } catch (e) { /* ignore */ }
    }
    document.body.classList.remove('formation-open');
    try { if (global.__veldrin && typeof global.__veldrin.syncMotion === 'function') global.__veldrin.syncMotion(); } catch (e) { /* ignore */ }
    if (!immediate) {
      try {
        const nav = rosterOpen ? $('rosterBattleBtn') : $('btnFormation');
        if (nav) nav.focus({ preventScroll: true });
      } catch (e) { /* ignore */ }
    }
  }
  function toggle() { if (isOpen) close(); else open(); }

  /* ── init ─────────────────────────────────────────────────────── */
  function init() {
    if (bound) return;
    bound = true;
    els = {
      view: $('formationView'),
      lobbyFrame: $('lobbyFrame'),
      back: $('formationBack'),
      backLabel: $('formationBackLabel'),
      gold: $('formationGold'),
      goldAdd: $('formationGoldAdd'),
      power: $('formationPower'),
      powerMini: $('formationPowerMini'),
      powerMult: $('formationPowerMult'),
      grid: $('formationGrid'),
      heroes: $('formationHeroes'),
      hint: $('formationHint'),
      upgrade: $('formationUpgrade'),
      tracks: {
        atk: document.querySelector('.up-track[data-track="atk"]'),
        def: document.querySelector('.up-track[data-track="def"]'),
        hp: document.querySelector('.up-track[data-track="hp"]')
      }
    };
    if (!els.view) return;

    if (els.back) els.back.addEventListener('click', function () { sfxBack(); close(); });
    if (els.grid) els.grid.addEventListener('click', function (e) {
      const tile = e.target.closest ? e.target.closest('.form-tile') : null;
      if (!tile) return;
      onTileClick(parseInt(tile.getAttribute('data-index'), 10));
    });
    if (els.heroes) els.heroes.addEventListener('click', function (e) {
      const hero = e.target.closest ? e.target.closest('.form-hero') : null;
      if (!hero) return;
      onHeroClick(hero.getAttribute('data-hero'));
    });
    if (els.upgrade) els.upgrade.addEventListener('click', function (e) {
      const btn = e.target.closest ? e.target.closest('.up-btn') : null;
      if (!btn || btn.disabled) return;
      upgradeTrack(btn.getAttribute('data-up'));
    });
    if (els.goldAdd) els.goldAdd.addEventListener('click', function () {
      sfxClick();
      H.addGold(10000);
      toast(t('formationRefillDone'));
      renderAll();
    });

    document.addEventListener('keydown', function (e) {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        sfxBack();
        close();
      }
    });

    H.subscribe(function (ev) {
      if (ev.type === 'hero') {
        if (isOpen) { syncWithTeam(); renderAll(); }
      } else if (ev.type === 'resources') {
        if (isOpen && !localBusy) renderAll();
      } else if (ev.type === 'formation') {
        if (isOpen) renderUpgrades();
      } else if (ev.type === 'equip') {
        if (isOpen) renderUpgrades();
      } else if (ev.type === 'reset') {
        state = defaultState();
        saveState();
        if (isOpen) renderAll();
      }
    });

    document.addEventListener('veldrin:lang', function () {
      if (isOpen) renderAll();
    });

    renderAll();
  }

  global.VeldrinFormation = {
    STORE_KEY: STORE_KEY,
    MAX_LV: MAX_LV,
    PER_LV: PER_LV,
    init: init,
    open: open,
    close: close,
    toggle: toggle,
    refresh: function () { if (bound) { syncWithTeam(); renderAll(); } },
    get isOpen() { return isOpen; },
    getState: function () { return JSON.parse(JSON.stringify(state)); },
    getGrid: function () { return state.grid.slice(); },
    getLevels: function () { return Object.assign({}, state.levels); },
    bonusPct: bonusPct,
    bonus: bonusPct,
    costFor: costFor,
    powerMultiplier: powerMultiplier,
    powerBonusPct: powerBonusPct,
    placeHero: placeHero,
    swapTiles: swapTiles,
    autoArrange: autoArrange
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
