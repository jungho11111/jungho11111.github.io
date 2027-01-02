/* ═══════════════════════════════════════════════════════════════
   VELDRIN KNIGHTS — 스킬 강화석 (Skill Stone) & Skill Enhancement
   • Field drop: Stage 1-1 Victory clear → NO guaranteed drop (base 0)
     10% chance → 1 or 2 스킬 강화석 (Skill Stone)
   • Skill 1 / Skill 2 per-hero enhancement +1 → +5 (no downgrade on fail)
       +1  1개  100%  위력 +8%   쿨 -0.2s
       +2  2개   80%  위력 +16%  쿨 -0.4s
       +3  3개   60%  위력 +25%  쿨 -0.6s
       +4  5개   40%  위력 +36%  쿨 -0.8s
       +5  8개   20%  위력 +50%  쿨 -1.0s
   • Persisted in localStorage (veldrin.skillstones.v1)
   • Live wiring: battle.js reads getDmgBonus() / getCdCut() so the
     bonus feeds skill damage/heal and cooldowns on the field.
   • Hero Detail Modal 「스킬 강화」 section (renderPanel / bindPanel)
   • ko / en / ja / tw — zero Korean in EN/JA/TW
   ═══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const STORE_KEY = 'veldrin.skillstones.v1';
  const MAX_LV = 5;
  const DROP_RATE = 0.10;                    // 10% — NO guaranteed drop
  const ICON = 'assets/ui/pack544/ico_skillstone.webp';

  /* level → { cost (stones required for the attempt), rate, dmg (+ratio), cd (seconds cut) } */
  const TABLE = [
    null,
    { cost: 1, rate: 1.00, dmg: 0.08, cd: 0.2 },
    { cost: 2, rate: 0.80, dmg: 0.16, cd: 0.4 },
    { cost: 3, rate: 0.60, dmg: 0.25, cd: 0.6 },
    { cost: 5, rate: 0.40, dmg: 0.36, cd: 0.8 },
    { cost: 8, rate: 0.20, dmg: 0.50, cd: 1.0 }
  ];

  let store = null;
  let bound = false;
  let panelHero = null;

  function $(id) { return document.getElementById(id); }
  function I18n() { return global.VeldrinI18n; }
  function lang() {
    const i = I18n();
    return (i && i.lang) || document.documentElement.dataset.lang || 'ko';
  }
  function t(key) { const i = I18n(); return i ? i.t(key) : key; }
  function fmt(tpl, vars) {
    return String(tpl).replace(/\{(\w+)\}/g, function (m, k) { return vars && vars[k] != null ? vars[k] : m; });
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function clampLv(v) { v = Math.floor(Number(v) || 0); return v < 0 ? 0 : (v > MAX_LV ? MAX_LV : v); }

  /* ── persistence ─────────────────────────────────────────────── */
  function defaultStore() { return { v: 1, stones: 0, lv: {} }; }

  function sanitize(raw) {
    const d = defaultStore();
    if (!raw || typeof raw !== 'object') return d;
    d.stones = Math.max(0, Math.floor(Number(raw.stones) || 0));
    if (raw.lv && typeof raw.lv === 'object') {
      Object.keys(raw.lv).forEach(function (id) {
        const arr = raw.lv[id];
        if (Array.isArray(arr)) d.lv[id] = [clampLv(arr[0]), clampLv(arr[1])];
      });
    }
    return d;
  }

  function load() {
    if (store) return store;
    let raw = null;
    try { raw = JSON.parse(global.localStorage.getItem(STORE_KEY) || 'null'); } catch (e) { raw = null; }
    store = sanitize(raw);
    return store;
  }

  function save() {
    try { global.localStorage.setItem(STORE_KEY, JSON.stringify(load())); } catch (e) { /* ignore */ }
  }

  function emit(name, detail) {
    try { document.dispatchEvent(new CustomEvent(name, { detail: detail || {} })); } catch (e) { /* ignore */ }
  }

  /* ── stones (currency-like material) ─────────────────────────── */
  function getStones() { return load().stones; }
  function setStones(n) {
    const s = load();
    s.stones = Math.max(0, Math.floor(Number(n) || 0));
    save();
    emit('veldrin:stones', { stones: s.stones });
    return s.stones;
  }
  function addStones(n) {
    const s = load();
    s.stones = Math.max(0, s.stones + Math.floor(Number(n) || 0));
    save();
    emit('veldrin:stones', { stones: s.stones, added: Math.floor(Number(n) || 0) });
    return s.stones;
  }

  /* ── drop rule: NO guaranteed drop · 10% → 1 or 2 stones ───────
     rateMul (optional) — shop drop-rate UP buff (2 = double the chance: 10% → 20%) */
  function rollDrop(rng, rateMul) {
    const r = typeof rng === 'function' ? rng : Math.random;
    const mul = Number(rateMul) > 0 ? Number(rateMul) : 1;
    const rate = Math.min(1, DROP_RATE * mul);
    if (!(r() < rate)) return 0;
    return (r() < 0.5) ? 1 : 2;
  }
  /* victory hook — rolls and stores the dropped stones (returns 0/1/2) */
  function grantVictoryDrop(rng, rateMul) {
    const n = rollDrop(rng, rateMul);
    if (n > 0) addStones(n);
    return n;
  }

  /* ── per-hero / per-slot levels & bonuses ────────────────────── */
  function getLv(heroId, slot) {
    const arr = load().lv[heroId];
    const s = slot === 2 ? 1 : 0;
    return arr ? clampLv(arr[s]) : 0;
  }
  function setLv(heroId, slot, lv) {
    const st = load();
    if (!st.lv[heroId]) st.lv[heroId] = [0, 0];
    st.lv[heroId][slot === 2 ? 1 : 0] = clampLv(lv);
    save();
    emit('veldrin:skills', { heroId: heroId, slot: slot === 2 ? 2 : 1, lv: clampLv(lv) });
    return st.lv[heroId][slot === 2 ? 1 : 0];
  }
  function getDmgBonus(heroId, slot) {
    const lv = getLv(heroId, slot);
    return lv > 0 ? TABLE[lv].dmg : 0;
  }
  function getCdCut(heroId, slot) {
    const lv = getLv(heroId, slot);
    return lv > 0 ? TABLE[lv].cd : 0;
  }
  function getBonus(heroId, slot) {
    const lv = getLv(heroId, slot);
    const cur = lv > 0 ? TABLE[lv] : { cost: 0, rate: 0, dmg: 0, cd: 0 };
    const next = lv < MAX_LV ? TABLE[lv + 1] : null;
    return { lv: lv, maxed: lv >= MAX_LV, dmg: cur.dmg, cd: cur.cd, next: next };
  }

  /* ── enhancement attempt (stones spent, NO downgrade on fail) ── */
  function tryEnhance(heroId, slot, rng) {
    const s = slot === 2 ? 2 : 1;
    const lv = getLv(heroId, s);
    if (lv >= MAX_LV) return { ok: false, reason: 'maxed', success: false, lv: lv, stones: getStones() };
    const next = TABLE[lv + 1];
    const owned = getStones();
    if (owned < next.cost) return { ok: false, reason: 'nostone', success: false, lv: lv, need: next.cost, stones: owned };
    const r = typeof rng === 'function' ? rng : Math.random;
    addStones(-next.cost);
    const success = r() < next.rate;
    if (success) setLv(heroId, s, lv + 1);
    const res = { ok: true, success: success, lv: getLv(heroId, s), cost: next.cost, rate: next.rate, stones: getStones(), slot: s, heroId: heroId };
    emit('veldrin:skillup', res);
    return res;
  }

  /* ── Hero Detail Modal · 「스킬 강화」 section ─────────────────── */
  function skillIconSrc(heroId, slot) {
    const SC = global.VeldrinShowcase;
    const H = global.VeldrinHeroes;
    const hero = H && H.getHero ? H.getHero(heroId) : null;
    try {
      if (SC && SC.skillIconSrc && hero) return SC.skillIconSrc(hero, slot);
    } catch (e) { /* ignore */ }
    return 'assets/ui/pack544/frames/skill_508.webp';
  }

  function effectText(dmg, cd) {
    return fmt(t('skillEnhanceEffect'), { d: Math.round(dmg * 100), c: cd.toFixed(1) });
  }

  function rowHtml(heroId, slot) {
    const lv = getLv(heroId, slot);
    const next = lv < MAX_LV ? TABLE[lv + 1] : null;
    const cur = lv > 0 ? TABLE[lv] : { dmg: 0, cd: 0 };
    const slotKey = slot === 1 ? 'detailSkill1' : 'detailSkill2';
    const lvTxt = '+' + lv;
    const need = next
      ? fmt(t('skillEnhanceNeed'), { n: next.cost, p: Math.round(next.rate * 100) })
      : t('skillEnhanceMax');
    const eff = next ? effectText(next.dmg, next.cd) : effectText(cur.dmg, cur.cd);
    const can = !!next && getStones() >= next.cost;
    return '<div class="dp-enh-row' + (lv >= MAX_LV ? ' is-max' : '') + '" data-slot="' + slot + '" data-lv="' + lv + '">' +
      '<span class="dp-enh-ico" aria-hidden="true"><img src="' + esc(skillIconSrc(heroId, slot)) + '" alt="" draggable="false" decoding="async"></span>' +
      '<span class="dp-enh-main">' +
        '<span class="dp-enh-l1">' +
          '<span class="dp-enh-slot">' + esc(t(slotKey)) + '</span>' +
          '<b class="dp-enh-lv">' + lvTxt + '</b>' +
          '<span class="dp-enh-need">' + esc(need) + '</span>' +
        '</span>' +
        '<span class="dp-enh-l2">' + esc(eff) + '</span>' +
      '</span>' +
      '<button class="dp-enh-btn' + (can ? '' : ' is-off') + '" type="button" data-enh-slot="' + slot + '"' +
        (next ? '' : ' disabled') + ' aria-label="' + esc(t('skillEnhanceBtn') + ' · ' + t(slotKey) + ' ' + lvTxt) + '">' +
        '<span>' + esc(next ? t('skillEnhanceBtn') : 'MAX') + '</span>' +
      '</button>' +
    '</div>';
  }

  function renderPanel(heroId) {
    panelHero = heroId || null;
    const body = $('heroDetailEnhanceBody');
    const cnt = $('heroDetailStoneCount');
    if (cnt) cnt.textContent = String(getStones());
    if (!body || !heroId) return;
    body.innerHTML = rowHtml(heroId, 1) + rowHtml(heroId, 2);
    const dev = $('heroDetailEnhanceDev');
    if (dev) dev.hidden = !isDev();
  }

  function isDev() {
    try {
      if (global.__VELDRIN_DEV__) return true;
      if (/(?:^|[?&])dev=1(?:&|$)/.test(global.location.search || '')) return true;
      if (global.localStorage && global.localStorage.getItem('veldrin.dev') === '1') return true;
    } catch (e) { /* ignore */ }
    return false;
  }

  function buzz(ms) {
    try {
      const st = global.__veldrin && global.__veldrin.state;
      if (st && st.haptics && typeof navigator.vibrate === 'function') navigator.vibrate(ms || 16);
    } catch (e) { /* ignore */ }
  }
  function sfx(kind) {
    try {
      const A = global.VeldrinAudio;
      if (!A) return;
      if (kind === 'ok') A.upgrade && A.upgrade();
      else if (kind === 'fail') A.blocked && A.blocked();
      else if (kind === 'click') A.click && A.click();
    } catch (e) { /* ignore */ }
  }
  function toast(msg) {
    try { if (global.__veldrin && typeof global.__veldrin.toast === 'function') global.__veldrin.toast(msg); } catch (e) { /* ignore */ }
  }

  function flashRow(row, ok) {
    if (!row) return;
    row.classList.remove('is-ok', 'is-fail');
    void row.offsetWidth;
    row.classList.add(ok ? 'is-ok' : 'is-fail');
    setTimeout(function () { if (row) row.classList.remove('is-ok', 'is-fail'); }, 720);
  }

  function onEnhanceClick(e) {
    const btn = e.target.closest ? e.target.closest('[data-enh-slot]') : null;
    if (!btn || !panelHero) return;
    e.preventDefault();
    e.stopPropagation();
    const slot = parseInt(btn.getAttribute('data-enh-slot'), 10);
    if (slot !== 1 && slot !== 2) return;
    const res = tryEnhance(panelHero, slot);
    const body = $('heroDetailEnhanceBody');
    const row = body ? body.querySelector('.dp-enh-row[data-slot="' + slot + '"]') : null;
    if (!res.ok) {
      if (res.reason === 'nostone') { toast(fmt(t('skillEnhanceNoStone'), { n: res.need })); sfx('fail'); buzz(18); flashRow(row, false); }
      else if (res.reason === 'maxed') { toast(t('skillEnhanceMaxed')); sfx('fail'); }
      return;
    }
    renderPanel(panelHero);
    const newRow = body ? body.querySelector('.dp-enh-row[data-slot="' + slot + '"]') : null;
    if (res.success) {
      toast(fmt(t('skillEnhanceSuccess'), { lv: res.lv }));
      sfx('ok'); buzz(26); flashRow(newRow, true);
    } else {
      toast(t('skillEnhanceFail'));
      sfx('fail'); buzz(20); flashRow(newRow, false);
    }
  }

  function onDevClick(e) {
    const chip = e.target.closest ? e.target.closest('[data-enh-dev]') : null;
    if (!chip) return;
    e.preventDefault();
    e.stopPropagation();
    const kind = chip.getAttribute('data-enh-dev');
    if (kind === 'stones') addStones(10);
    else if (kind === 'reset') { if (panelHero) { setLv(panelHero, 1, 0); setLv(panelHero, 2, 0); } }
    renderPanel(panelHero);
    sfx('click');
  }

  function bindPanel() {
    if (bound) return;
    bound = true;
    const host = $('heroDetailEnhance');
    if (host) host.addEventListener('click', onEnhanceClick);
    const dev = $('heroDetailEnhanceDev');
    if (dev) dev.addEventListener('click', onDevClick);
    document.addEventListener('veldrin:stones', function () { if (panelHero) renderPanel(panelHero); });
    document.addEventListener('veldrin:lang', function () { if (panelHero) renderPanel(panelHero); });
    // live refresh of any other UI showing the owned count (Bag card etc.)
    document.addEventListener('veldrin:stones', function () {
      const c = $('bagSkillStoneCard');
      if (c) c.textContent = String(getStones());
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindPanel);
  else bindPanel();

  /* ── QA / dev helper (no distortion of the real 10% drop rate) ── */
  global.__veldrinTest = {
    grantStones: function (n) { return addStones(n == null ? 10 : n); },
    getStones: getStones,
    setStones: setStones,
    setSkillLv: function (heroId, slot, lv) { return setLv(heroId, slot, lv); },
    getSkillLv: getLv,
    resetSkills: function () { store = defaultStore(); save(); emit('veldrin:stones', { stones: 0 }); if (panelHero) renderPanel(panelHero); return true; },
    rollDrop: rollDrop,
    rollDrop1000: function () {
      let hits = 0, ones = 0, twos = 0, total = 0;
      for (let i = 0; i < 1000; i++) {
        const n = rollDrop();
        if (n > 0) { hits++; total += n; if (n === 1) ones++; else twos++; }
      }
      return { rolls: 1000, hits: hits, rate: hits / 1000, ones: ones, twos: twos, total: total };
    },
    enhance: function (heroId, slot, forceSuccess) {
      const rng = forceSuccess === true ? function () { return 0; } : (forceSuccess === false ? function () { return 0.999; } : undefined);
      return tryEnhance(heroId, slot, rng);
    }
  };

  global.VeldrinSkillEnhance = {
    STORE_KEY: STORE_KEY,
    MAX_LV: MAX_LV,
    DROP_RATE: DROP_RATE,
    TABLE: TABLE,
    ICON: ICON,
    getStones: getStones,
    setStones: setStones,
    addStones: addStones,
    rollDrop: rollDrop,
    grantVictoryDrop: grantVictoryDrop,
    getLv: getLv,
    setLv: setLv,
    getDmgBonus: getDmgBonus,
    getCdCut: getCdCut,
    getBonus: getBonus,
    tryEnhance: tryEnhance,
    renderPanel: renderPanel,
    rowHtml: rowHtml,
    effectText: effectText
  };
})(window);
