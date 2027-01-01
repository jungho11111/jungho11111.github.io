/* =====================================================================
   묵금록 · INK & GOLD — persistent state (localStorage)
   ===================================================================== */
'use strict';

const Save = (() => {
  const KEY = 'sevenk_mukgeum_save_v1';

  function defaults() {
    return {
      gold: 1284500, rubies: 3420, keys: 12, honor: 12800,
      equip: { seraph: 0, frost: 0, dragon: 0, sword: 0, reaper: 0 },
      stageCleared: 0,
      wins: 0, raids: 0, ultsUsed: 0,
      quest: { cleared: 0, raid: 0, ults: 0, claimed: { q1: false, q2: false, q3: false } },
      guildDay: '', eventDays: 3, eventDay: '',
      purchases: {},
      summons: 0,
      lang: null, sound: true
    };
  }

  let data = defaults();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const p = JSON.parse(raw);
        data = Object.assign(defaults(), p);
        data.equip = Object.assign(defaults().equip, p.equip || {});
        data.quest = Object.assign(defaults().quest, p.quest || {});
        data.quest.claimed = Object.assign({ q1: false, q2: false, q3: false }, (p.quest && p.quest.claimed) || {});
        data.purchases = Object.assign({}, p.purchases || {});
      }
    } catch (e) { data = defaults(); }
    return data;
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* private mode */ }
  }

  function reset() {
    const lang = data.lang, sound = data.sound;
    data = defaults();
    data.lang = lang; data.sound = sound;
    save();
    return data;
  }

  function fmt(n) {
    return Math.round(n).toLocaleString('en-US');
  }

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }

  function heroStats(h) {
    const lv = (data.equip && data.equip[h.id]) || 0;
    const m = 1 + lv * 0.06;
    return { atk: Math.round(h.stats.atk * m), hp: Math.round(h.stats.hp * m), def: Math.round(h.stats.def * m), spd: h.stats.spd, crit: h.stats.crit, eq: lv };
  }

  function combatPower() {
    let p = 0;
    for (const h of HEROES) { const s = heroStats(h); p += s.atk * 3 + s.hp * 0.6 + s.def * 4 + s.spd * 30; }
    return Math.round(p);
  }

  return {
    get data() { return data; },
    load, save, reset, fmt, todayKey, heroStats, combatPower
  };
})();
