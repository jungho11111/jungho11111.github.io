/* ═══════════════════════════════════════════════════════════════
   VELDRIN KNIGHTS — STEP 0.15 HERO SUMMON (영웅 소환 · GACHA)
   • 4 banners: 픽업 소환 (yukihime UP) · 일반 소환 (all 51) · 장비 소환 (Gems) · 유물 소환 (Gold)
   • Exact locked rates (hero banners): UR 0.05% · SSR 1% · SR 5% · R 35% · N 58.95%
     (gear / relic banners unchanged: UR 0.5% · SSR 4.5% · SR 20% · R 35% · N 40%)
   • 10-pull SR+ guarantee · hard pity 100 (separate per banner)
       pickup   → 100th pull = yukihime 100%  (natural UR: 50% yukihime / 50% char_03·char_27)
       standard → 100th pull = random UR among yukihime · char_03 · char_27
   • Duplicate copies (×N) stack in localStorage veldrin.gacha.v1
   • Costs: hero 1회 200 / 10회 1,800 GEMS · gear 1회 200 / 10회 1,800 GEMS
            relic 1회 1,000 / 10회 9,000 GOLD · starter gems 18,000 · +1,800 test refill
   • Shop summon tickets are consumed first (hero/gear/relic · SR 확정권 = SR 100% 확정)
     · legacy SSR/UR 확정권 tickets already in a save are still honoured (no longer sold)
   • Cinematic pull: rotating magic circle + rarity beam → UR/SSR reveal splash →
     3D rotateY flip result grid (1 big card · 5×2 cards)
   ═══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const H = global.VeldrinHeroes;
  const I18n = global.VeldrinI18n;
  const Audio = global.VeldrinAudio;

  const STORE_KEY = 'veldrin.gacha.v1';
  const COST = { 1: 200, 10: 1800 };
  const GEAR_COST = { 1: 200, 10: 1800 };
  const RELIC_COST = { 1: 1000, 10: 9000 };
  const RELIC_RATES = { UR: 0.005, SSR: 0.045, SR: 0.20, R: 0.35, N: 0.40 };
  const GEAR_RATES = { UR: 0.005, SSR: 0.045, SR: 0.20, R: 0.35, N: 0.40 };
  const TICKET_ICO = {
    ticket_hero: 'assets/ui/pack544/ico_quest.webp',
    ticket_gear: 'assets/ui/pack544/equip/eq_193.webp',
    ticket_relic: 'assets/ui/pack544/equip/eq_485.webp',
    ticket_ssr: 'assets/ui/pack544/tier_ssr.webp',
    ticket_ur: 'assets/ui/pack544/tier_ur.webp',
    ticket_sr: 'assets/ui/pack544/tier_sr.webp'
  };
  const REFILL = 1800;
  const RATES = { UR: 0.0005, SSR: 0.01, SR: 0.05, R: 0.35, N: 0.5895 };
  const RARITY_ORDER = ['UR', 'SSR', 'SR', 'R', 'N'];
  const RANK = { N: 1, R: 2, SR: 3, SSR: 4, UR: 5 };
  const PITY_MAX = 100;
  const HISTORY_MAX = 100;
  const PICKUP_HERO = 'yukihime';
  const PICKUP_OFF = ['char_03', 'char_27'];
  const UR_POOL = ['yukihime', 'char_03', 'char_27'];
  const BANNERS = {
    pickup: { key: 'pickup', urPool: UR_POOL, featured: PICKUP_HERO },
    standard: { key: 'standard', urPool: UR_POOL, featured: null },
    gear: { key: 'gear', gear: true },
    relic: { key: 'relic', relic: true }
  };
  const EL_ART = {
    fire: 'assets/ui/pack544/el_fire.webp',
    water: 'assets/ui/pack544/el_water.webp',
    wind: 'assets/ui/pack544/el_wind.webp',
    light: 'assets/ui/pack544/el_light.webp',
    dark: 'assets/ui/pack544/el_dark.webp'
  };
  const SEQ_STYLE = {
    UR: { main: '#ffe6fb', glow: 'rgba(212,140,255,0.62)', core: 'rgba(255,246,255,0.98)', rgb: [255, 110, 190], rgb2: [140, 130, 255] },
    SSR: { main: '#ffe6a0', glow: 'rgba(255,196,80,0.65)', core: 'rgba(255,250,225,0.98)', rgb: [255, 204, 90], rgb2: [255, 150, 40] },
    SR: { main: '#e0c6ff', glow: 'rgba(150,100,255,0.62)', core: 'rgba(246,236,255,0.98)', rgb: [190, 140, 255], rgb2: [110, 60, 230] },
    R: { main: '#bfe0ff', glow: 'rgba(80,150,255,0.6)', core: 'rgba(235,246,255,0.98)', rgb: [120, 185, 255], rgb2: [40, 100, 230] },
    N: { main: '#e3e8f2', glow: 'rgba(190,200,220,0.5)', core: 'rgba(250,252,255,0.96)', rgb: [200, 208, 225], rgb2: [120, 130, 155] }
  };

  /* ── rarity pools built from the 51-hero master roster ────────── */
  const POOLS = { UR: [], SSR: [], SR: [], R: [], N: [] };
  H.getAllIds().forEach(function (id) {
    const h = H.getHero(id);
    if (h && POOLS[h.rarity]) POOLS[h.rarity].push(id);
  });

  let rng = Math.random;
  let st = null;
  let active = 'pickup';
  let isOpen = false;
  let bound = false;
  let els = {};
  let seq = null;
  let timers = [];
  let splashSeed = 20270102;

  /* ── tiny helpers ─────────────────────────────────────────────── */
  function $(id) { return document.getElementById(id); }
  function lang() { return (I18n && I18n.lang) || document.documentElement.dataset.lang || 'ko'; }
  function t(key, vars) {
    let s = I18n ? I18n.t(key) : key;
    if (vars) s = String(s).replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; });
    return s;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmtNum(n) { return Number(n || 0).toLocaleString('en-US'); }
  function buzz(ms) {
    try {
      const s = global.__veldrin && global.__veldrin.state;
      if (s && s.haptics && typeof navigator.vibrate === 'function') navigator.vibrate(ms || 16);
    } catch (e) { /* ignore */ }
  }
  function sfxClick() { try { Audio.click(); } catch (e) { /* ignore */ } buzz(16); }
  function sfxSelect() { try { Audio.select(); } catch (e) { /* ignore */ } buzz(14); }
  function sfxConfirm() { try { Audio.confirm(); } catch (e) { /* ignore */ } buzz(20); }
  function sfxBack() { try { Audio.back(); } catch (e) { /* ignore */ } buzz(14); }
  function sfxChime() { try { Audio.chime(); } catch (e) { /* ignore */ } buzz(20); }
  function toast(msg) {
    try { if (global.__veldrin && typeof global.__veldrin.toast === 'function') global.__veldrin.toast(msg); } catch (e) { /* ignore */ }
  }
  function addTimer(fn, ms) { const id = setTimeout(fn, ms); timers.push(id); return id; }
  function clearTimers() { while (timers.length) { clearTimeout(timers.pop()); } }

  /* ── persistence (veldrin.gacha.v1) ───────────────────────────── */
  function baseCopies() {
    const c = {};
    H.getAllIds().forEach(function (id) { c[id] = 1; });
    return c;
  }
  function defaultState() {
    return { v: 1, copies: baseCopies(), totalPulls: 0, history: [], pity: { pickup: 0, standard: 0 } };
  }
  function cleanEntry(e) {
    if (!e || typeof e !== 'object') return null;
    if (!H.getHero(e.heroId)) return null;
    const rarity = RARITY_ORDER.indexOf(e.rarity) >= 0 ? e.rarity : H.rarityOf(e.heroId);
    const banner = BANNERS[e.banner] ? e.banner : 'pickup';
    const ts = (typeof e.t === 'number' && isFinite(e.t)) ? e.t : Date.now();
    const copies = (typeof e.copies === 'number' && isFinite(e.copies) && e.copies >= 1) ? Math.floor(e.copies) : 1;
    return { t: ts, banner: banner, rarity: rarity, heroId: e.heroId, pity: !!e.pity, copies: copies };
  }
  function loadState() {
    const d = defaultState();
    let raw = null;
    try { raw = JSON.parse(global.localStorage.getItem(STORE_KEY) || 'null'); } catch (e) { raw = null; }
    if (!raw || typeof raw !== 'object') return d;
    if (raw.copies && typeof raw.copies === 'object') {
      H.getAllIds().forEach(function (id) {
        const n = raw.copies[id];
        if (typeof n === 'number' && isFinite(n) && n >= 1) d.copies[id] = Math.floor(n);
      });
    }
    if (typeof raw.totalPulls === 'number' && isFinite(raw.totalPulls) && raw.totalPulls >= 0) d.totalPulls = Math.floor(raw.totalPulls);
    if (raw.pity && typeof raw.pity === 'object') {
      ['pickup', 'standard'].forEach(function (k) {
        const n = raw.pity[k];
        if (typeof n === 'number' && isFinite(n) && n >= 0) d.pity[k] = Math.min(PITY_MAX - 1, Math.floor(n));
      });
    }
    if (Array.isArray(raw.history)) {
      const out = [];
      for (let i = 0; i < raw.history.length && out.length < HISTORY_MAX; i++) {
        const c = cleanEntry(raw.history[i]);
        if (c) out.push(c);
      }
      d.history = out;
    }
    return d;
  }
  function saveState() {
    try { global.localStorage.setItem(STORE_KEY, JSON.stringify(st)); } catch (e) { /* private mode */ }
  }

  /* ── live copy wallet (shared by Summon · Roster · Detail · Fusion) ──
     Every hero keeps 1 base copy; copies above 1 are spares (여유 ×(N-1))
     that Hero Fusion consumes. Mutations persist to veldrin.gacha.v1 and
     broadcast a document event so every screen repaints immediately. */
  function getCopies(id) { return (st && st.copies[id]) || 1; }
  function getSpares(id) { return Math.max(0, getCopies(id) - 1); }
  function emitCopies(heroId, delta, action) {
    try {
      document.dispatchEvent(new CustomEvent('veldrin:copies', {
        detail: { heroId: heroId || null, delta: delta || 0, action: action || 'update' }
      }));
    } catch (e) { /* old browser */ }
  }
  function addCopies(id, n) {
    n = Math.round(Number(n) || 0);
    if (!st || !H.getHero(id) || !n) return getCopies(id);
    st.copies[id] = Math.max(1, (st.copies[id] || 1) + n);
    saveState();
    emitCopies(id, n, 'add');
    return st.copies[id];
  }
  function spendSpare(id, n) {
    n = Math.round(Number(n) || 0);
    if (n <= 0) return true;
    if (!st || !H.getHero(id)) return false;
    const cur = st.copies[id] || 1;
    if (cur - 1 < n) return false;
    st.copies[id] = cur - n;
    saveState();
    emitCopies(id, -n, 'spend');
    return true;
  }

  /* ── rates helpers ────────────────────────────────────────────── */
  function ratesSum() {
    let s = 0;
    for (let i = 0; i < RARITY_ORDER.length; i++) s += RATES[RARITY_ORDER[i]];
    return s;
  }
  function fmtRatePct(v) { return (v * 100).toFixed(2) + '%'; }
  function fmtRate(v) {
    let s = (v * 100).toFixed(4);
    s = s.replace(/0+$/, '');
    const dot = s.indexOf('.');
    if (dot >= 0 && s.length - dot - 1 < 2) s = s.padEnd(dot + 3, '0');
    return s + '%';
  }
  function heroRate(bannerKey, id, rarity) {
    if (rarity === 'UR') {
      if (bannerKey === 'pickup') return RATES.UR * (id === PICKUP_HERO ? 0.5 : 0.25);
      return RATES.UR / POOLS.UR.length;
    }
    return RATES[rarity] / POOLS[rarity].length;
  }
  function heroRates(bannerKey) {
    const b = BANNERS[bannerKey] ? bannerKey : 'pickup';
    const out = [];
    RARITY_ORDER.forEach(function (r) {
      POOLS[r].forEach(function (id) { out.push({ id: id, rarity: r, rate: heroRate(b, id, r) }); });
    });
    return out;
  }

  /* ── summon cost (shop tickets take priority over currency) ───── */
  function shopTicket(kind) {
    const S = global.VeldrinShop;
    return (S && typeof S.getTicket === 'function') ? S.getTicket(kind) : 0;
  }
  function costFor(bannerKey, count) {
    count = (count === 10) ? 10 : 1;
    if (bannerKey === 'relic') {
      if (shopTicket('ticket_relic') >= count) return { cur: 'ticket_relic', n: count };
      return { cur: 'gold', n: RELIC_COST[count] };
    }
    if (bannerKey === 'gear') {
      if (shopTicket('ticket_gear') >= count) return { cur: 'ticket_gear', n: count };
      return { cur: 'gem', n: GEAR_COST[count] };
    }
    if (count === 1) {
      if (shopTicket('ticket_ur') >= 1) return { cur: 'ticket_ur', n: 1 };
      if (shopTicket('ticket_ssr') >= 1) return { cur: 'ticket_ssr', n: 1 };
      if (shopTicket('ticket_sr') >= 1) return { cur: 'ticket_sr', n: 1 };
    }
    if (shopTicket('ticket_hero') >= count) return { cur: 'ticket_hero', n: count };
    return { cur: 'gem', n: COST[count] };
  }
  function canPayCost(c) {
    if (!c) return false;
    if (c.cur === 'gem') return H.getResources().gems >= c.n;
    if (c.cur === 'gold') return H.getResources().gold >= c.n;
    return shopTicket(c.cur) >= c.n;
  }
  function payCost(c) {
    if (!canPayCost(c)) return false;
    if (c.cur === 'gem') return H.spendGems(c.n);
    if (c.cur === 'gold') return H.spendGold(c.n);
    const S = global.VeldrinShop;
    return !!(S && typeof S.useTicket === 'function' && S.useTicket(c.cur, c.n));
  }
  function costIcon(cur) {
    if (cur === 'gold') return 'assets/ui/pack544/ico_gold.webp';
    if (TICKET_ICO[cur]) return TICKET_ICO[cur];
    return 'assets/ui/pack544/ico_gem.webp';
  }

  /* ── the locked draw logic ────────────────────────────────────── */
  function pickOne(arr) { return arr[Math.floor(rng() * arr.length) % arr.length]; }
  function rollRarity() {
    const r = rng();
    let acc = 0;
    for (let i = 0; i < RARITY_ORDER.length; i++) {
      acc += RATES[RARITY_ORDER[i]];
      if (r < acc) return RARITY_ORDER[i];
    }
    return 'N';
  }
  /* 10-pull guarantee: SR/SSR/UR preserving their relative rate ratio */
  function rollSRPlus() {
    const tot = RATES.UR + RATES.SSR + RATES.SR;
    const r = rng() * tot;
    if (r < RATES.UR) return 'UR';
    if (r < RATES.UR + RATES.SSR) return 'SSR';
    return 'SR';
  }
  function drawOne(bannerKey, forceSRPlus, forceSSR, forceUR, forceSRExact) {
    const b = BANNERS[bannerKey];
    const pityBefore = st.pity[bannerKey];
    const isPity = (pityBefore + 1) >= PITY_MAX;
    const guaranteed = isPity || forceUR || forceSSR || forceSRExact;
    let rarity, heroId;
    if (isPity || forceUR) {
      rarity = 'UR';
      heroId = bannerKey === 'pickup' ? PICKUP_HERO : pickOne(b.urPool);
    } else if (forceSRExact) {
      /* SR 확정 소환권 — exactly one SR hero (hard pity above still wins) */
      rarity = 'SR';
      heroId = pickOne(POOLS.SR);
    } else if (forceSSR) {
      rarity = (rng() < RATES.UR / (RATES.UR + RATES.SSR)) ? 'UR' : 'SSR';
      if (rarity === 'UR') heroId = bannerKey === 'pickup' ? ((rng() < 0.5) ? PICKUP_HERO : pickOne(PICKUP_OFF)) : pickOne(b.urPool);
      else heroId = pickOne(POOLS.SSR);
    } else {
      rarity = forceSRPlus ? rollSRPlus() : rollRarity();
      if (rarity === 'UR') {
        if (bannerKey === 'pickup') heroId = (rng() < 0.5) ? PICKUP_HERO : pickOne(PICKUP_OFF);
        else heroId = pickOne(b.urPool);
      } else {
        heroId = pickOne(POOLS[rarity]);
      }
    }
    const resets = bannerKey === 'pickup' ? (heroId === PICKUP_HERO) : (rarity === 'UR');
    st.pity[bannerKey] = resets ? 0 : Math.min(PITY_MAX - 1, pityBefore + 1);
    st.copies[heroId] = (st.copies[heroId] || 1) + 1;
    const entry = { t: Date.now(), banner: bannerKey, rarity: rarity, heroId: heroId, pity: isPity, copies: st.copies[heroId] };
    st.history.unshift(entry);
    if (st.history.length > HISTORY_MAX) st.history.length = HISTORY_MAX;
    return entry;
  }

  /* Logic-only pull: spends Gems (or a shop ticket), draws, persists. No visuals. */
  function pull(count, bannerKey) {
    bannerKey = BANNERS[bannerKey] ? bannerKey : active;
    if (bannerKey === 'relic' || bannerKey === 'gear') return { ok: false, reason: 'banner' };
    count = (count === 10) ? 10 : 1;
    const cost = costFor(bannerKey, count);
    if (!payCost(cost)) {
      return { ok: false, reason: cost.cur === 'gem' ? 'gems' : 'ticket', cost: cost.n, cur: cost.cur, gems: H.getResources().gems };
    }
    const results = [];
    let sawSRPlus = false;
    for (let i = 0; i < count; i++) {
      const forceSR = (count === 10 && i === 9 && !sawSRPlus);
      const r = drawOne(bannerKey, forceSR, (cost.cur === 'ticket_ssr' && i === 0), (cost.cur === 'ticket_ur' && i === 0), (cost.cur === 'ticket_sr' && i === 0));
      if (RANK[r.rarity] >= RANK.SR) sawSRPlus = true;
      results.push(r);
    }
    st.totalPulls += count;
    saveState();
    return {
      ok: true, count: count, banner: bannerKey, cost: cost.n, cur: cost.cur, results: results,
      gems: H.getResources().gems, pity: st.pity[bannerKey]
    };
  }

  /* ── painting: gems · pity · banner tabs ──────────────────────── */
  function paintGems() {
    if (!els.gems) return;
    const r = H.getResources();
    const gems = r.gems, gold = r.gold;
    els.gems.textContent = fmtNum(gems);
    if (els.relicGold) els.relicGold.textContent = fmtNum(gold);
    if (els.pull1) els.pull1.classList.toggle('is-short', !canPayCost(costFor(active, 1)));
    if (els.pull10) els.pull10.classList.toggle('is-short', !canPayCost(costFor(active, 10)));
  }
  function paintPity() {
    ['pickup', 'standard'].forEach(function (k) {
      const e = els.pity && els.pity[k];
      if (!e || !e.num) return;
      const p = st.pity[k] || 0;
      e.num.textContent = String(p);
      e.left.textContent = t('gachaPityLeft', { n: Math.max(0, PITY_MAX - p) });
      const pct = Math.max(0, Math.min(100, p / PITY_MAX * 100));
      e.fill.style.width = pct + '%';
      e.mark.style.left = pct + '%';
      e.gauge.setAttribute('aria-valuenow', String(p));
    });
  }
  function paintBanner() {
    if (els.tabPickup) {
      const on = active === 'pickup';
      els.tabPickup.classList.toggle('is-active', on);
      els.tabPickup.setAttribute('aria-selected', on ? 'true' : 'false');
    }
    if (els.tabStandard) {
      const on = active === 'standard';
      els.tabStandard.classList.toggle('is-active', on);
      els.tabStandard.setAttribute('aria-selected', on ? 'true' : 'false');
    }
    if (els.tabEquip) {
      const on = active === 'gear';
      els.tabEquip.classList.toggle('is-active', on);
      els.tabEquip.setAttribute('aria-selected', on ? 'true' : 'false');
    }
    if (els.tabGear) {
      const on = active === 'relic';
      els.tabGear.classList.toggle('is-active', on);
      els.tabGear.setAttribute('aria-selected', on ? 'true' : 'false');
    }
    if (els.showPickup) els.showPickup.classList.toggle('is-active', active === 'pickup');
    if (els.showStandard) els.showStandard.classList.toggle('is-active', active === 'standard');
    if (els.showEquip) els.showEquip.classList.toggle('is-active', active === 'gear');
    if (els.showRelic) els.showRelic.classList.toggle('is-active', active === 'relic');
  }
  function fitText(el, maxPx, minPx) {
    if (!el || !el.clientWidth) return;
    let s = maxPx;
    el.style.fontSize = 'calc(var(--d) * ' + s + 'px)';
    let guard = 0;
    while (el.scrollWidth > el.clientWidth + 0.5 && s > minPx && guard < 70) {
      s -= 0.5;
      el.style.fontSize = 'calc(var(--d) * ' + s + 'px)';
      guard++;
    }
  }
  function paintTitles() {
    fitText(els.pickupName, 37, 20);
    fitText(els.standardName, 37, 20);
    fitText(els.splashName, 36, 20);
    if (els.tabPickup) fitText(els.tabPickup.querySelector('.gb-name'), 17, 9.5);
    if (els.tabStandard) fitText(els.tabStandard.querySelector('.gb-name'), 17, 9.5);
    if (els.tabEquip) fitText(els.tabEquip.querySelector('.gb-name'), 15, 9.5);
    if (els.tabGear) fitText(els.tabGear.querySelector('.gb-name'), 15, 9.5);
  }
  function paintCopyLine() {
    if (els.pickupName) els.pickupName.textContent = H.displayName(PICKUP_HERO, lang());
    if (els.pickupLine) els.pickupLine.textContent = t('gachaPickupLine');
  }
  function paintTrio() {
    if (!els.trio) return;
    els.trio.innerHTML = UR_POOL.map(function (id) {
      const h = H.getHero(id);
      if (!h) return '';
      const art = h.illust || H.fullPortraitSrc(id) || '';
      return '<div class="gs-urcard" data-hero="' + id + '">' +
        '<img class="gs-urcard-art" src="' + esc(art) + '" alt="" draggable="false" decoding="async">' +
        '<span class="gs-urcard-frame" aria-hidden="true"></span>' +
        '<img class="gs-urcard-tier" src="assets/ui/pack544/tier_ur.webp" alt="" draggable="false">' +
        '<span class="gs-urcard-band"><b class="gs-urcard-name">' + esc(H.shortName(id, lang())) + '</b></span>' +
      '</div>';
    }).join('');
  }
  function paintCosts() {
    const c1 = costFor(active, 1);
    const c10 = costFor(active, 10);
    if (els.cost1) els.cost1.textContent = fmtNum(c1.n);
    if (els.cost10) els.cost10.textContent = fmtNum(c10.n);
    if (els.costIco1) els.costIco1.src = costIcon(c1.cur);
    if (els.costIco10) els.costIco10.src = costIcon(c10.cur);
    if (els.bottom) {
      els.bottom.classList.toggle('is-relic', c1.cur === 'gold');
      els.bottom.classList.toggle('is-gear', active === 'gear');
    }
    if (els.noteText) els.noteText.textContent = t(active === 'relic' ? 'gachaRelicNote' : (active === 'gear' ? 'gachaEquipNote' : 'gachaNote'));
    if (els.ratesBtn) els.ratesBtn.querySelector('span').textContent = t('gachaRates');
  }
  function paintAll() {
    paintCopyLine();
    paintTrio();
    paintCosts();
    paintBanner();
    paintPity();
    paintGems();
    paintTitles();
  }

  /* ── ambient petals & foxfire sparks (built once) ─────────────── */
  function buildAmbient() {
    if (!els.petals || els.petals.childNodes.length) return;
    let seed = 20270102;
    function rnd() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
    let html = '';
    for (let i = 0; i < 18; i++) {
      const x = (rnd() * 100).toFixed(1);
      const dur = (6.5 + rnd() * 7).toFixed(1);
      const dl = (-rnd() * 12).toFixed(1);
      const s = (3 + rnd() * 4.5).toFixed(1);
      const r = (rnd() * 360).toFixed(0);
      const o = (0.3 + rnd() * 0.55).toFixed(2);
      html += '<i class="gpetal" style="--x:' + x + '%;--dur:' + dur + 's;--dl:' + dl + 's;--s:' + s + 'px;--r:' + r + 'deg;--o:' + o + '"></i>';
    }
    els.petals.innerHTML = html;
    [els.sparks, els.sparksStd].forEach(function (host) {
      if (!host) return;
      let h = '';
      for (let i = 0; i < 11; i++) {
        const x = (rnd() * 100).toFixed(1);
        const y = (rnd() * 100).toFixed(1);
        const dur = (2.2 + rnd() * 3.4).toFixed(1);
        const dl = (-rnd() * 4.5).toFixed(1);
        const s = (2.2 + rnd() * 3.4).toFixed(1);
        h += '<i class="gspark" style="--x:' + x + '%;--y:' + y + '%;--dur:' + dur + 's;--dl:' + dl + 's;--s:' + s + 'px"></i>';
      }
      host.innerHTML = h;
    });
  }

  /* ── open / close ─────────────────────────────────────────────── */
  function open() {
    if (isOpen) return;
    if (!bound) init();
    isOpen = true;
    active = 'pickup';
    els.view.removeAttribute('inert');
    try { els.view.inert = false; } catch (e) { /* ignore */ }
    els.view.setAttribute('aria-hidden', 'false');
    void els.view.offsetWidth;
    els.view.classList.add('is-open');
    if (els.lobbyFrame) {
      els.lobbyFrame.setAttribute('inert', '');
      try { els.lobbyFrame.inert = true; } catch (e) { /* ignore */ }
    }
    document.body.classList.add('gacha-open');
    buildAmbient();
    paintAll();
    try { if (global.__veldrin && typeof global.__veldrin.syncMotion === 'function') global.__veldrin.syncMotion(); } catch (e) { /* ignore */ }
    addTimer(function () { try { els.back.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }, 160);
  }
  function close(immediate) {
    if (!isOpen) return;
    endSequence();
    try {
      const m = global.__veldrin && global.__veldrin.modal;
      if (m === 'modalGachaRates' || m === 'modalGachaHistory') global.__veldrin.hideModal(m);
    } catch (e) { /* ignore */ }
    isOpen = false;
    els.view.classList.remove('is-open');
    els.view.setAttribute('aria-hidden', 'true');
    els.view.setAttribute('inert', '');
    try { els.view.inert = true; } catch (e) { /* ignore */ }
    if (els.lobbyFrame) {
      els.lobbyFrame.removeAttribute('inert');
      try { els.lobbyFrame.inert = false; } catch (e) { /* ignore */ }
    }
    document.body.classList.remove('gacha-open');
    try { if (global.__veldrin && typeof global.__veldrin.syncMotion === 'function') global.__veldrin.syncMotion(); } catch (e) { /* ignore */ }
    paintGems();
    if (!immediate) {
      try { const nav = $('navSummon'); if (nav) nav.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
    }
  }
  function toggle() { if (isOpen) close(); else open(); }

  function setBanner(key) {
    if (!BANNERS[key] || active === key) return;
    active = key;
    paintBanner();
    paintTitles();
    paintCosts();
    paintGems();
  }

  /* ── toast shake on short gems ────────────────────────────────── */
  function shakeAction(count) {
    const btn = count === 10 ? els.pull10 : els.pull1;
    if (!btn) return;
    btn.classList.remove('is-shake');
    void btn.offsetWidth;
    btn.classList.add('is-shake');
    setTimeout(function () { btn.classList.remove('is-shake'); }, 460);
  }

  /* ── pull sequence helpers ────────────────────────────────────── */
  function highestRarity(results) {
    let best = 'N';
    for (let i = 0; i < results.length; i++) if (RANK[results[i].rarity] > RANK[best]) best = results[i].rarity;
    return best;
  }
  function bannerName(key) { return t(key === 'relic' ? 'gachaRelic' : (key === 'gear' ? 'gachaEquip' : (key === 'standard' ? 'gachaStandard' : 'gachaPickup'))); }
  function starsHtml(n) {
    const D = 'M12 2.4l2.9 6.2 6.8.8-5 4.6 1.3 6.8L12 17.5 6 20.8l1.3-6.8-5-4.6 6.8-.8z';
    let s = '';
    for (let i = 0; i < n; i++) s += '<svg class="st" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + D + '"/></svg>';
    return s;
  }
  function stageDu() {
    try {
      const r = els.stage.getBoundingClientRect();
      const du = r.width / 915;
      if (du > 0.05) return du;
    } catch (e) { /* ignore */ }
    return 1;
  }

  function startPull(count) {
    if (!isOpen || seq) return;
    count = (count === 10) ? 10 : 1;
    if (active === 'relic' || active === 'gear') { startItemPull(active, count); return; }
    const cost = costFor(active, count);
    if (!canPayCost(cost)) {
      try { Audio.blocked(); } catch (e) { /* ignore */ }
      buzz(30);
      toast(t(cost.cur === 'gem' ? 'gachaNoGems' : 'gachaNoTicket'));
      shakeAction(count);
      return;
    }
    const res = pull(count, active);
    if (!res.ok) {
      toast(t(res.reason === 'gems' ? 'gachaNoGems' : 'gachaNoTicket'));
      shakeAction(count);
      return;
    }
    paintGems();
    paintPity();
    beginSequence(res);
  }

  function beginSequence(res) {
    clearTimers();
    cancelBeam();
    const highest = highestRarity(res.results);
    const style = SEQ_STYLE[highest] || SEQ_STYLE.N;
    seq = {
      res: res, count: res.count, banner: res.banner, results: res.results,
      phase: 'beam', highest: highest,
      splashes: res.results.filter(function (r) { return RANK[r.rarity] >= RANK.SSR; }),
      splashIdx: 0, raf: 0, beamStart: 0,
      beamDur: res.count === 10 ? 2100 : 1500, flipCount: 0
    };
    els.seq.hidden = false;
    els.seq.classList.remove('phase-splash', 'phase-result');
    els.seq.classList.add('phase-beam');
    els.seq.style.setProperty('--seq-main', style.main);
    els.seq.style.setProperty('--seq-glow', style.glow);
    els.seq.style.setProperty('--seq-core', style.core);
    els.seq.style.setProperty('--beam-dur', seq.beamDur + 'ms');
    els.seq.setAttribute('data-rarity', highest);
    els.seq.setAttribute('data-phase', 'beam');
    els.beamRarity.textContent = highest;
    els.beamRarity.setAttribute('data-rarity', highest);
    els.beamMeta.hidden = false;
    els.beamMeta.setAttribute('data-rarity', highest);
    els.splash.hidden = true;
    els.result.hidden = true;
    els.skip.hidden = false;
    els.skip.disabled = false;
    // restart CSS beam animations
    els.beamLine.style.animation = 'none';
    void els.beamLine.offsetWidth;
    els.beamLine.style.animation = '';
    els.beamGlow.style.animation = 'none';
    void els.beamGlow.offsetWidth;
    els.beamGlow.style.animation = '';
    try { if (Audio.summon) Audio.summon(highest); } catch (e) { /* ignore */ }
    buzz(highest === 'UR' ? 44 : 22);
    startBeam();
    seq.beamTimer = addTimer(function () { if (seq && seq.phase === 'beam') afterBeam(); }, seq.beamDur);
  }

  /* ── canvas: rotating magic circle → radiant vertical beam ────── */
  function sizeCanvas() {
    const c = els.canvas;
    const dpr = Math.min(global.devicePixelRatio || 1, 2);
    const w = Math.max(1, global.innerWidth || 915), h = Math.max(1, global.innerHeight || 412);
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
    }
    c.style.width = w + 'px';
    c.style.height = h + 'px';
    return { cw: w, ch: h, dpr: dpr };
  }
  function cancelBeam() {
    if (seq && seq.raf) { try { global.cancelAnimationFrame(seq.raf); } catch (e) { /* ignore */ } seq.raf = 0; }
    clearBeamCanvas();
  }
  function clearBeamCanvas() {
    try {
      const c = els.canvas;
      const ctx = c.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, c.width, c.height);
    } catch (e) { /* ignore */ }
  }
  function startBeam() {
    const dims = sizeCanvas();
    if (seq) { seq.cw = dims.cw; seq.ch = dims.ch; seq.dpr = dims.dpr; seq.beamStart = 0; }
    const step = function (ts) {
      if (!seq || seq.phase !== 'beam') return;
      if (!seq.beamStart) seq.beamStart = ts;
      const p = Math.max(0, Math.min(1, (ts - seq.beamStart) / seq.beamDur));
      try { drawBeamFrame(p); } catch (e) { /* never break the sequence */ }
      if (seq && seq.phase === 'beam') seq.raf = global.requestAnimationFrame(step);
    };
    seq.raf = global.requestAnimationFrame(step);
  }
  function drawMagicCircle(ctx, cx, cy, du, spin, cfg, alpha, scale) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.scale(1, 0.9);
    const R = 120 * du * scale;
    const c1 = cfg.rgb[0] + ',' + cfg.rgb[1] + ',' + cfg.rgb[2];
    ctx.strokeStyle = 'rgba(' + c1 + ',0.78)';
    ctx.lineWidth = 1.7 * du;
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 1 * du;
    ctx.strokeStyle = 'rgba(' + c1 + ',0.42)';
    ctx.beginPath(); ctx.arc(0, 0, R * 1.08, 0, Math.PI * 2); ctx.stroke();
    // rotating rune ticks
    ctx.save();
    ctx.rotate(spin * 1.7);
    for (let i = 0; i < 36; i++) {
      const a = i / 36 * Math.PI * 2;
      const major = i % 3 === 0;
      const r1 = R * 0.84, r2 = R * (major ? 0.99 : 0.93);
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
      ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
      ctx.lineWidth = (major ? 2 : 1.1) * du;
      ctx.strokeStyle = 'rgba(' + c1 + ',' + (major ? 0.85 : 0.5) + ')';
      ctx.stroke();
    }
    ctx.restore();
    // counter-rotating dashed inner ring
    ctx.save();
    ctx.rotate(-spin * 2.3);
    ctx.setLineDash([6 * du, 9 * du]);
    ctx.lineWidth = 1.5 * du;
    ctx.strokeStyle = 'rgba(' + c1 + ',0.7)';
    ctx.beginPath(); ctx.arc(0, 0, R * 0.72, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    // hexagram (two triangles)
    ctx.save();
    ctx.rotate(spin * 0.9);
    ctx.lineWidth = 1.3 * du;
    ctx.strokeStyle = 'rgba(' + c1 + ',0.62)';
    for (let k = 0; k < 2; k++) {
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = k * Math.PI / 3 + i * 2 * Math.PI / 3;
        const x = Math.cos(a) * R * 0.66, y = Math.sin(a) * R * 0.66;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath(); ctx.stroke();
    }
    ctx.restore();
    // center sigil glow
    const cg = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 0.48);
    cg.addColorStop(0, 'rgba(255,255,255,0.62)');
    cg.addColorStop(0.45, 'rgba(' + c1 + ',0.4)');
    cg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.arc(0, 0, R * 0.48, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function drawBeamFrame(p) {
    const c = els.canvas;
    const ctx = c.getContext('2d');
    if (!ctx || !seq) return;
    const dpr = seq.dpr || 1, cw = seq.cw || 915, ch = seq.ch || 412;
    const cfg = SEQ_STYLE[seq.highest] || SEQ_STYLE.N;
    const cx = cw / 2, cy = ch / 2;
    const du = stageDu();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, cw, ch);
    const chargeEnd = 0.52;
    if (p < chargeEnd) {
      const tt = p / chargeEnd;
      const alpha = Math.min(1, 0.25 + tt * 1.15);
      drawMagicCircle(ctx, cx, cy, du, tt * 2.2, cfg, alpha, 1 - tt * 0.16);
      // converging motes
      const c1 = cfg.rgb[0] + ',' + cfg.rgb[1] + ',' + cfg.rgb[2];
      ctx.fillStyle = 'rgb(' + c1 + ')';
      for (let i = 0; i < 42; i++) {
        const a = i * 2.399 + tt * 0.7;
        const rr = (1 - tt) * (156 + (i % 6) * 32) * du + 14 * du;
        const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr * 0.9;
        ctx.globalAlpha = Math.min(1, tt * 1.3) * (0.45 + 0.4 * Math.abs(Math.sin(i * 1.7 + tt * 8)));
        ctx.beginPath(); ctx.arc(x, y, (1.2 + (i % 3) * 0.7) * du, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else {
      const b = (p - chargeEnd) / (1 - chargeEnd);
      const grow = Math.min(1, b / 0.16);
      const fade = b < 0.7 ? 1 : Math.max(0, (1 - b) / 0.3);
      const c1 = cfg.rgb[0] + ',' + cfg.rgb[1] + ',' + cfg.rgb[2];
      const c2 = cfg.rgb2[0] + ',' + cfg.rgb2[1] + ',' + cfg.rgb2[2];
      ctx.globalCompositeOperation = 'lighter';
      // expanding magic circle
      drawMagicCircle(ctx, cx, cy, du, 2.2 + b * 1.4, cfg, (1 - Math.min(1, b / 0.6)) * 0.85, 1 + grow * 0.55);
      // vertical rarity beam
      const halfW = (14 + 94 * grow) * du * (0.4 + 0.6 * fade);
      const grad = ctx.createLinearGradient(cx - halfW, 0, cx + halfW, 0);
      if (seq.highest === 'UR') {
        grad.addColorStop(0, 'rgba(255,90,180,0)');
        grad.addColorStop(0.14, 'rgba(255,110,170,0.55)');
        grad.addColorStop(0.3, 'rgba(255,206,90,0.7)');
        grad.addColorStop(0.44, 'rgba(120,235,170,0.7)');
        grad.addColorStop(0.56, 'rgba(110,210,255,0.75)');
        grad.addColorStop(0.7, 'rgba(160,140,255,0.7)');
        grad.addColorStop(0.86, 'rgba(255,130,220,0.55)');
        grad.addColorStop(1, 'rgba(200,110,255,0)');
      } else {
        grad.addColorStop(0, 'rgba(' + c1 + ',0)');
        grad.addColorStop(0.22, 'rgba(' + c1 + ',0.55)');
        grad.addColorStop(0.5, 'rgba(' + c2 + ',0.85)');
        grad.addColorStop(0.78, 'rgba(' + c1 + ',0.55)');
        grad.addColorStop(1, 'rgba(' + c1 + ',0)');
      }
      ctx.globalAlpha = 0.55 + 0.45 * fade;
      ctx.fillStyle = grad;
      ctx.fillRect(cx - halfW, 0, halfW * 2, ch);
      // bright core
      const coreW = Math.max(2 * du, halfW * 0.16);
      const cg = ctx.createLinearGradient(cx - coreW, 0, cx + coreW, 0);
      cg.addColorStop(0, 'rgba(255,255,255,0)');
      cg.addColorStop(0.5, cfg.core);
      cg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.globalAlpha = 0.9 * fade;
      ctx.fillStyle = cg;
      ctx.fillRect(cx - coreW, 0, coreW * 2, ch);
      // center burst glow
      const rg = ctx.createRadialGradient(cx, cy, 0, cx, cy, (120 + 150 * grow) * du);
      rg.addColorStop(0, cfg.core);
      rg.addColorStop(0.35, cfg.glow);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.85 * fade;
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.arc(cx, cy, (120 + 150 * grow) * du, 0, Math.PI * 2); ctx.fill();
      // radial rays
      ctx.lineWidth = 1.6 * du;
      for (let i = 0; i < 30; i++) {
        const a = i * 0.2094 + b * 2.2;
        const k = 0.55 + 0.45 * (((i * 7) % 5) / 5);
        const r0 = (92 + 210 * grow) * du * k;
        const r1 = r0 + (18 + 40 * grow) * du;
        ctx.strokeStyle = 'rgba(' + c1 + ',' + (0.55 * fade) + ')';
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 * 0.9);
        ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1 * 0.9);
        ctx.stroke();
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    }
  }

  function afterBeam() {
    if (!seq) return;
    cancelBeam();
    els.beamMeta.hidden = true;
    els.seq.classList.remove('phase-beam');
    if (seq.splashes.length) {
      seq.phase = 'splash';
      seq.splashIdx = 0;
      els.seq.classList.add('phase-splash');
      els.seq.setAttribute('data-phase', 'splash');
      showSplash(seq.splashes[0]);
    } else {
      showResult();
    }
  }

  /* ── UR / SSR dramatic reveal splash ──────────────────────────── */
  function splashArt(heroId) {
    const hero = H.getHero(heroId);
    // Every UR / SSR reveal uses the transparent full-body standing cutout
    // (STANDING_ART / getHeroStandingArt in js/heroes.js — live for all 51/51).
    const st = H.standingArt ? H.standingArt(heroId) : null;
    if (st) return { kind: 'standing', src: st };
    if (hero && hero.illust) return { kind: 'illust', src: hero.illust };
    return { kind: 'card', src: (H.fullPortraitSrc && H.fullPortraitSrc(heroId)) || (hero && hero.cardArtSrc) || '' };
  }
  function buildSplashParts() {
    if (!els.splashParts) return;
    const du = stageDu();
    let html = '';
    for (let i = 0; i < 26; i++) {
      splashSeed = (splashSeed * 1664525 + 1013904223) % 4294967296;
      const r1 = splashSeed / 4294967296;
      splashSeed = (splashSeed * 1664525 + 1013904223) % 4294967296;
      const r2 = splashSeed / 4294967296;
      const ang = r1 * Math.PI * 2;
      const dist = (70 + r2 * 170) * du;
      const dx = (Math.cos(ang) * dist).toFixed(0);
      const dy = (Math.sin(ang) * dist * 0.92).toFixed(0);
      const dur = (1.4 + r2 * 1.6).toFixed(2);
      const dl = (-r1 * 2.2).toFixed(2);
      html += '<i class="gsp-part" style="--dx:' + dx + 'px;--dy:' + dy + 'px;--dur:' + dur + 's;--dl:' + dl + 's"></i>';
    }
    els.splashParts.innerHTML = html;
  }
  function showSplash(entry) {
    seq.phase = 'splash';
    seq.activeSplash = entry;
    cancelBeam();
    els.beamMeta.hidden = true;
    els.result.hidden = true;
    els.splash.hidden = false;
    els.skip.hidden = false;
    els.skip.disabled = false;
    const hero = H.getHero(entry.heroId);
    const style = SEQ_STYLE[entry.rarity] || SEQ_STYLE.SSR;
    els.seq.style.setProperty('--seq-main', style.main);
    els.seq.style.setProperty('--seq-glow', style.glow);
    els.seq.style.setProperty('--seq-core', style.core);
    els.seq.setAttribute('data-rarity', entry.rarity);
    els.splash.setAttribute('data-rarity', entry.rarity);
    els.splash.setAttribute('data-hero', entry.heroId);
    const art = splashArt(entry.heroId);
    els.splashArt.setAttribute('data-kind', art.kind);
    els.splashArt.setAttribute('data-hero', entry.heroId);
    els.splashArt.innerHTML = '<img class="gsp-img" src="' + esc(art.src) + '" alt="" draggable="false" decoding="async">';
    els.splashTier.src = 'assets/ui/pack544/tier_' + entry.rarity.toLowerCase() + '.webp';
    els.splashTier.setAttribute('data-rarity', entry.rarity);
    els.splashKicker.textContent = bannerName(entry.banner).toUpperCase() + ' · ' + entry.rarity + (entry.pity ? ' · ' + t('gachaHistoryPity') : '');
    els.splashName.textContent = H.displayName(entry.heroId, lang());
    els.splashName.setAttribute('data-rarity', entry.rarity);
    els.splashStars.innerHTML = starsHtml(hero ? hero.stars : 5);
    els.splashCopies.textContent = t('gachaCopies', { n: entry.copies });
    els.splashArtData = art;
    buildSplashParts();
    fitText(els.splashName, 36, 20);
    els.splash.classList.remove('is-in');
    void els.splash.offsetWidth;
    els.splash.classList.add('is-in');
    try { if (Audio.reveal) Audio.reveal(entry.rarity); } catch (e) { /* ignore */ }
    buzz(entry.rarity === 'UR' ? 46 : 26);
  }
  function advanceSplash() {
    if (!seq || seq.phase !== 'splash') return;
    sfxClick();
    seq.splashIdx++;
    if (seq.splashIdx < seq.splashes.length) {
      showSplash(seq.splashes[seq.splashIdx]);
    } else {
      showResult();
    }
  }

  /* ── 3D flip result grid ──────────────────────────────────────── */
  /* ── GEAR SUMMON (Gems) / RELIC SUMMON (Gold) ───────────────────
     Gear  : 1회 200 / 10회 1,800 GEMS  → VeldrinEquip.pullGear()
     Relic : 1회 1,000 / 10회 9,000 GOLD → VeldrinEquip.pullRelics()
     Both land straight in Bag and are tradeable later in the Gold Market. */
  function itemNoCashToast(bannerKey, cost) {
    if (bannerKey === 'relic') return t(cost.cur === 'gold' ? 'gachaRelicNoGold' : 'gachaNoTicket');
    return t(cost.cur === 'gem' ? 'gachaNoGems' : 'gachaNoTicket');
  }
  function startItemPull(bannerKey, count) {
    if (!isOpen || seq) return;
    count = (count === 10) ? 10 : 1;
    bannerKey = bannerKey === 'relic' ? 'relic' : 'gear';
    const E = global.VeldrinEquip;
    if (!E || typeof E.pullRelics !== 'function' || typeof E.pullGear !== 'function') return;
    const cost = costFor(bannerKey, count);
    if (!canPayCost(cost)) {
      try { Audio.blocked(); } catch (e) { /* ignore */ }
      buzz(30);
      toast(itemNoCashToast(bannerKey, cost));
      shakeAction(count);
      return;
    }
    const res = bannerKey === 'relic' ? E.pullRelics(count) : E.pullGear(count);
    if (!res || !res.ok) {
      toast(itemNoCashToast(bannerKey, cost));
      shakeAction(count);
      return;
    }
    paintGems();
    paintPity();
    paintCosts();
    beginRelicSequence(res, bannerKey);
  }
  function startRelicPull(count) { startItemPull('relic', count); }
  function startGearPull(count) { startItemPull('gear', count); }
  function relicCardHtml(it, i) {
    const E = global.VeldrinEquip;
    const nm = E && E.itemName ? E.itemName(it, lang()) : ((it.name && (it.name[lang()] || it.name.en)) || '');
    return '<div class="grcard grcard-relic" data-rarity="' + it.rarity + '" data-idx="' + i + '" style="--i:' + i + '">' +
      '<div class="grcard-in">' +
        '<div class="grcard-back" aria-hidden="true"><span class="grcb-crest"></span></div>' +
        '<div class="grcard-front">' +
          '<span class="grc-relic-glow" aria-hidden="true"></span>' +
          '<img class="grc-relic-art" src="' + esc(it.icon) + '" alt="" draggable="false" decoding="async">' +
          '<img class="grc-tier" src="assets/ui/pack544/tier_' + it.rarity.toLowerCase() + '.webp" alt="" draggable="false">' +
          '<span class="grc-relic-tag">' + esc(t('equipTradeable')) + '</span>' +
          '<span class="grc-relic-stats">' + esc(t('rosterStatAtk')) + ' +' + it.atk + ' · ' + esc(t('rosterStatDef')) + ' +' + it.def + ' · ' + esc(t('rosterStatHp')) + ' +' + it.hp + '</span>' +
          '<span class="grc-name">' + esc(nm) + '</span>' +
        '</div>' +
      '</div>' +
    '</div>';
  }
  function showRelicResult() {
    if (!seq) return;
    els.beamMeta.hidden = true;
    els.splash.hidden = true;
    els.result.hidden = false;
    els.skip.hidden = true;
    els.seq.classList.remove('phase-beam', 'phase-splash');
    els.seq.classList.add('phase-result');
    els.seq.setAttribute('data-phase', 'result');
    els.resultSub.textContent = t('gachaResultSub', { banner: bannerName(seq.banner), n: seq.count });
    els.grid.className = 'gres-grid gr-relic-grid' + (seq.count === 1 ? ' is-single' : '');
    els.grid.innerHTML = seq.results.map(relicCardHtml).join('');
    els.againLabel.textContent = t(seq.count === 10 ? 'gachaAgain10' : 'gachaAgain1');
    const cards = els.grid.querySelectorAll('.grcard');
    const step = seq.count === 1 ? 0 : 80;
    for (let i = 0; i < cards.length; i++) {
      (function (card, idx) {
        addTimer(function () {
          if (!seq || seq.phase !== 'result') return;
          card.classList.add('is-flipped');
          try { if (Audio.cardFlip) Audio.cardFlip(); } catch (e) { /* ignore */ }
        }, 120 + idx * step);
      })(cards[i], i);
    }
    seq.flipCount = cards.length;
    try { if (Audio.reveal) Audio.reveal(highestRarity(seq.results)); } catch (e) { /* ignore */ }
    buzz(seq.count === 10 ? 24 : 18);
  }
  function beginRelicSequence(res, bannerKey) {
    clearTimers();
    cancelBeam();
    const highest = highestRarity(res.results);
    const style = SEQ_STYLE[highest] || SEQ_STYLE.N;
    seq = {
      relic: true, item: true, res: res, count: res.count, banner: bannerKey || 'relic', results: res.results,
      phase: 'result', highest: highest, splashes: [], splashIdx: 0, raf: 0, flipCount: 0
    };
    els.seq.hidden = false;
    els.seq.classList.remove('phase-beam', 'phase-splash');
    els.seq.style.setProperty('--seq-main', style.main);
    els.seq.style.setProperty('--seq-glow', style.glow);
    els.seq.style.setProperty('--seq-core', style.core);
    els.seq.setAttribute('data-rarity', highest);
    els.seq.setAttribute('data-phase', 'result');
    els.beamMeta.hidden = true;
    els.skip.hidden = true;
    showRelicResult();
  }
  function resultCardHtml(r, i) {
    if (r && r.icon && r.name) return relicCardHtml(r, i);
    const hero = H.getHero(r.heroId);
    const art = (H.fullPortraitSrc && H.fullPortraitSrc(r.heroId)) || (hero && hero.cardArtSrc) || '';
    const elArt = EL_ART[hero ? hero.element : 'light'] || EL_ART.light;
    const stars = starsHtml(hero ? hero.stars : 1);
    return '<div class="grcard" data-rarity="' + r.rarity + '" data-hero="' + esc(r.heroId) + '" data-idx="' + i + '" data-copies="' + r.copies + '" style="--i:' + i + '">' +
      '<div class="grcard-in">' +
        '<div class="grcard-back" aria-hidden="true"><span class="grcb-crest"></span></div>' +
        '<div class="grcard-front">' +
          '<img class="grc-art" src="' + esc(art) + '" alt="" draggable="false" decoding="async">' +
          '<span class="grc-shade" aria-hidden="true"></span>' +
          '<img class="grc-tier" src="assets/ui/pack544/tier_' + r.rarity.toLowerCase() + '.webp" alt="" draggable="false">' +
          '<span class="grc-el" aria-hidden="true"><img src="' + elArt + '" alt="" draggable="false"></span>' +
          '<span class="grc-copies" aria-label="' + esc(t('gachaCopies', { n: r.copies })) + '">×' + r.copies + '</span>' +
          '<span class="grc-stars" aria-hidden="true">' + stars + '</span>' +
          '<span class="grc-name">' + esc(H.shortName(r.heroId, lang())) + '</span>' +
          (r.pity ? '<span class="grc-pity">' + esc(t('gachaHistoryPity')) + '</span>' : '') +
        '</div>' +
      '</div>' +
    '</div>';
  }
  function showResult() {
    if (!seq) return;
    seq.phase = 'result';
    cancelBeam();
    els.beamMeta.hidden = true;
    els.splash.hidden = true;
    els.result.hidden = false;
    els.skip.hidden = true;
    els.seq.classList.remove('phase-beam', 'phase-splash');
    els.seq.classList.add('phase-result');
    els.seq.setAttribute('data-phase', 'result');
    els.seq.setAttribute('data-rarity', highestRarity(seq.results));
    els.resultSub.textContent = t('gachaResultSub', { banner: bannerName(seq.banner), n: seq.count });
    els.grid.className = 'gres-grid' + (seq.count === 1 ? ' is-single' : '');
    els.grid.innerHTML = seq.results.map(resultCardHtml).join('');
    els.againLabel.textContent = t(seq.count === 10 ? 'gachaAgain10' : 'gachaAgain1');
    const cards = els.grid.querySelectorAll('.grcard');
    const step = seq.count === 1 ? 0 : 105;
    for (let i = 0; i < cards.length; i++) {
      (function (card, idx) {
        addTimer(function () {
          if (!seq || seq.phase !== 'result') return;
          card.classList.add('is-flipped');
          try { if (Audio.cardFlip) Audio.cardFlip(); } catch (e) { /* ignore */ }
        }, 180 + idx * step);
      })(cards[i], i);
    }
    seq.flipCount = cards.length;
    try { if (Audio.reveal) Audio.reveal(highestRarity(seq.results)); } catch (e) { /* ignore */ }
    buzz(seq.count === 10 ? 24 : 18);
  }

  function endSequence() {
    clearTimers();
    if (seq && seq.raf) { try { global.cancelAnimationFrame(seq.raf); } catch (e) { /* ignore */ } }
    seq = null;
    if (!els.seq) return;
    els.seq.hidden = true;
    els.seq.classList.remove('phase-beam', 'phase-splash', 'phase-result');
    els.seq.removeAttribute('data-phase');
    els.splash.hidden = true;
    els.result.hidden = true;
    els.beamMeta.hidden = true;
    els.skip.hidden = true;
    els.grid.innerHTML = '';
    clearBeamCanvas();
  }
  function onSkip() {
    if (!seq) return;
    sfxClick();
    if (seq.phase === 'beam') {
      clearTimers();
      afterBeam();
    } else if (seq.phase === 'splash') {
      advanceSplash();
    }
  }
  function onAgain() {
    if (!seq || seq.phase !== 'result') return;
    const count = seq.count;
    const item = !!seq.item;
    const banner = seq.banner;
    sfxClick();
    endSequence();
    if (item) { startItemPull(banner, count); return; }
    startPull(count);
  }
  function onConfirm() {
    if (!seq) return;
    sfxConfirm();
    endSequence();
    paintAll();
  }
  function refreshSeqTexts() {
    if (!seq) return;
    if (seq.item) {
      if (seq.phase === 'result') showRelicResult();
      return;
    }
    if (seq.phase === 'splash' && seq.activeSplash) {
      const entry = seq.activeSplash;
      els.splashKicker.textContent = bannerName(entry.banner).toUpperCase() + ' · ' + entry.rarity + (entry.pity ? ' · ' + t('gachaHistoryPity') : '');
      els.splashName.textContent = H.displayName(entry.heroId, lang());
      els.splashCopies.textContent = t('gachaCopies', { n: entry.copies });
      fitText(els.splashName, 36, 20);
    } else if (seq.phase === 'result') {
      els.resultSub.textContent = t('gachaResultSub', { banner: bannerName(seq.banner), n: seq.count });
      els.againLabel.textContent = t(seq.count === 10 ? 'gachaAgain10' : 'gachaAgain1');
      els.grid.innerHTML = seq.results.map(resultCardHtml).join('');
      const cards = els.grid.querySelectorAll('.grcard');
      for (let i = 0; i < cards.length; i++) cards[i].classList.add('is-flipped');
    }
  }

  /* ── rates modal (확률표) ──────────────────────────────────────── */
  function openRates() {
    sfxClick();
    paintRates();
    try { if (global.__veldrin && typeof global.__veldrin.showModal === 'function') global.__veldrin.showModal('modalGachaRates'); } catch (e) { /* ignore */ }
  }
  function paintRates() {
    if (!els.ratesSub) return;
    const banner = active;
    if (banner === 'relic' || banner === 'gear') {
      const E = global.VeldrinEquip;
      const isGear = banner === 'gear';
      const rates = isGear ? GEAR_RATES : RELIC_RATES;
      const poolAll = (isGear ? (E && E.GEAR_POOL) : (E && E.RELIC_POOL)) || {};
      els.ratesSub.textContent = t(isGear ? 'gachaEquipRatesTitle' : 'gachaRelicRatesTitle');
      els.ratesTotal.textContent = '100.00%';
      els.ratesList.innerHTML = RARITY_ORDER.map(function (r) {
        const maxRate = rates.N;
        const w = Math.max(6, Math.round(Math.sqrt(rates[r] / maxRate) * 100));
        return '<li class="gr-rate-row" data-rarity="' + r + '">' +
          '<img class="gr-rate-tier" src="assets/ui/pack544/tier_' + r.toLowerCase() + '.webp" alt="" draggable="false">' +
          '<span class="gr-rate-name">' + r + '</span>' +
          '<span class="gr-rate-bar"><i style="width:' + w + '%"></i></span>' +
          '<b class="gr-rate-pct">' + fmtRatePct(rates[r]) + '</b>' +
        '</li>';
      }).join('');
      els.ratesPity.textContent = t(isGear ? 'gachaEquipRatesNote' : 'gachaRelicRatesNote');
      els.ratesPickupNote.hidden = true;
      els.ratesPickupNote.textContent = '';
      let html = '';
      let count = 0;
      RARITY_ORDER.forEach(function (r) {
        const pool = poolAll[r] || [];
        count += pool.length;
        html += '<div class="gr-group" data-rarity="' + r + '"><div class="gr-group-head"><span class="gr-group-name">' + r + '</span><span class="gr-group-rate">' + fmtRatePct(rates[r]) + '</span></div>';
        pool.forEach(function (tpl) {
          const per = pool.length ? rates[r] / pool.length : 0;
          const nm = E && E.itemName ? E.itemName({ name: tpl.name }, lang()) : (tpl.name.en || tpl.name.ko || '');
          html += '<div class="gr-hero-row" data-hero="' + esc(nm) + '"><span class="gr-hero-name">' + esc(nm) + '</span><b class="gr-hero-pct">' + fmtRate(per) + '</b></div>';
        });
        html += '</div>';
      });
      els.ratesHeroes.innerHTML = html;
      els.ratesHeroes.scrollTop = 0;
      if (els.ratesCount) els.ratesCount.textContent = String(count);
      return;
    }
    els.ratesSub.textContent = t(banner === 'pickup' ? 'gachaRatesPickupSub' : 'gachaRatesStandardSub');
    els.ratesTotal.textContent = (Math.round(ratesSum() * 10000) / 100).toFixed(2) + '%';
    els.ratesList.innerHTML = RARITY_ORDER.map(function (r) {
      const maxRate = RATES.N;
      const w = Math.max(6, Math.round(Math.sqrt(RATES[r] / maxRate) * 100));
      return '<li class="gr-rate-row" data-rarity="' + r + '">' +
        '<img class="gr-rate-tier" src="assets/ui/pack544/tier_' + r.toLowerCase() + '.webp" alt="" draggable="false">' +
        '<span class="gr-rate-name">' + r + '</span>' +
        '<span class="gr-rate-bar"><i style="width:' + w + '%"></i></span>' +
        '<b class="gr-rate-pct">' + fmtRatePct(RATES[r]) + '</b>' +
      '</li>';
    }).join('');
    els.ratesPity.textContent = t(banner === 'pickup' ? 'gachaRatesPityPickup' : 'gachaRatesPityStandard');
    if (banner === 'pickup') {
      els.ratesPickupNote.hidden = false;
      els.ratesPickupNote.textContent = t('gachaRatesPickupNote');
    } else {
      els.ratesPickupNote.hidden = true;
      els.ratesPickupNote.textContent = '';
    }
    let html = '';
    RARITY_ORDER.forEach(function (r) {
      html += '<div class="gr-group" data-rarity="' + r + '">' +
        '<div class="gr-group-head"><span class="gr-group-name">' + r + '</span><span class="gr-group-rate">' + fmtRatePct(RATES[r]) + '</span></div>';
      POOLS[r].forEach(function (id) {
        html += '<div class="gr-hero-row" data-hero="' + esc(id) + '"><span class="gr-hero-name">' + esc(H.shortName(id, lang())) + '</span><b class="gr-hero-pct">' + fmtRate(heroRate(banner, id, r)) + '</b></div>';
      });
      html += '</div>';
    });
    els.ratesHeroes.innerHTML = html;
    els.ratesHeroes.scrollTop = 0;
    if (els.ratesCount) els.ratesCount.textContent = String(H.getAllIds().length);
  }

  /* ── history modal (소환 기록) ────────────────────────────────── */
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function fmtTime(ts) {
    const d = new Date(ts);
    return pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }
  function openHistory() {
    sfxClick();
    paintHistory();
    try { if (global.__veldrin && typeof global.__veldrin.showModal === 'function') global.__veldrin.showModal('modalGachaHistory'); } catch (e) { /* ignore */ }
  }
  function paintHistory() {
    if (!els.histList) return;
    const itemBanner = active === 'relic' ? 'relic' : (active === 'gear' ? 'gear' : null);
    if (itemBanner) {
      const E = global.VeldrinEquip;
      const hist = ((itemBanner === 'gear' ? E && E.getGearHistory && E.getGearHistory() : E && E.getRelicHistory && E.getRelicHistory()) || []);
      els.histTotal.textContent = t('gachaHistoryTotal', { n: hist.length });
      els.histRecent.textContent = t('gachaHistoryRecent', { n: hist.length });
      const empty = hist.length === 0;
      els.histEmpty.hidden = !empty;
      els.histList.hidden = empty;
      els.histList.innerHTML = hist.map(function (h) {
        const nm = E && E.itemName ? E.itemName(h, lang()) : ((h.name && (h.name[lang()] || h.name.en)) || '');
        return '<li class="gh-row" data-rarity="' + h.rarity + '">' +
          '<span class="gh-rar">' + h.rarity + '</span>' +
          '<span class="gh-hero"><b>' + esc(nm) + '</b></span>' +
          '<span class="gh-banner">' + esc(bannerName(itemBanner)) + '</span>' +
          '<time class="gh-time">' + esc(fmtTime(h.t)) + '</time>' +
        '</li>';
      }).join('');
      els.histList.scrollTop = 0;
      return;
    }
    els.histTotal.textContent = t('gachaHistoryTotal', { n: st.totalPulls });
    els.histRecent.textContent = t('gachaHistoryRecent', { n: st.history.length });
    const empty = st.history.length === 0;
    els.histEmpty.hidden = !empty;
    els.histList.hidden = empty;
    els.histList.innerHTML = st.history.map(function (e) {
      return '<li class="gh-row" data-rarity="' + e.rarity + '" data-hero="' + esc(e.heroId) + '">' +
        '<span class="gh-rar">' + e.rarity + '</span>' +
        '<span class="gh-hero"><b>' + esc(H.shortName(e.heroId, lang())) + '</b></span>' +
        '<span class="gh-banner">' + esc(bannerName(e.banner)) + '</span>' +
        '<time class="gh-time">' + esc(fmtTime(e.t)) + '</time>' +
      '</li>';
    }).join('');
    els.histList.scrollTop = 0;
  }

  /* ── test refill (+1,800 gems) ────────────────────────────────── */
  function refill() {
    H.addGems(REFILL);
    paintGems();
    sfxConfirm();
    toast(t('gachaRefillDone'));
  }

  /* ── bindings ─────────────────────────────────────────────────── */
  function bind() {
    if (bound) return;
    bound = true;

    els.back.addEventListener('click', function () { sfxBack(); close(); });
    els.ratesBtn.addEventListener('click', openRates);
    els.historyBtn.addEventListener('click', openHistory);
    els.refill.addEventListener('click', refill);

    els.tabPickup.addEventListener('click', function () { sfxSelect(); setBanner('pickup'); });
    els.tabStandard.addEventListener('click', function () { sfxSelect(); setBanner('standard'); });
    if (els.tabEquip) els.tabEquip.addEventListener('click', function () { sfxSelect(); setBanner('gear'); });
    els.tabGear.addEventListener('click', function () { sfxSelect(); setBanner('relic'); });
    if (els.relicGoldAdd) els.relicGoldAdd.addEventListener('click', function () {
      sfxClick();
      if (global.VeldrinEquip && typeof global.VeldrinEquip.refillGold === 'function') global.VeldrinEquip.refillGold();
      paintGems();
      sfxConfirm();
      toast(t('gachaRelicRefillDone'));
    });

    els.pull1.addEventListener('click', function () { startPull(1); });
    els.pull10.addEventListener('click', function () { startPull(10); });

    els.skip.addEventListener('click', onSkip);
    els.splash.addEventListener('click', function () { advanceSplash(); });
    els.again.addEventListener('click', onAgain);
    els.confirm.addEventListener('click', onConfirm);

    document.addEventListener('keydown', function (e) {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        const modalOpen = !!(global.__veldrin && global.__veldrin.modal);
        if (modalOpen) return; // app.js closes the modal
        e.preventDefault();
        if (seq) onSkip(); else { sfxBack(); close(); }
      } else if ((e.key === 'Enter' || e.key === ' ') && seq && document.activeElement === els.splash) {
        e.preventDefault();
        advanceSplash();
      }
    });

    global.addEventListener('resize', function () {
      if (!isOpen) return;
      paintTitles();
      if (seq && seq.phase === 'beam') sizeCanvas();
    });

    // language switched → repaint every dynamic string + open modal
    document.addEventListener('veldrin:lang', function () {
      if (!bound) return;
      paintAll();
      try {
        const m = global.__veldrin && global.__veldrin.modal;
        if (m === 'modalGachaRates') paintRates();
        else if (m === 'modalGachaHistory') paintHistory();
      } catch (e) { /* ignore */ }
      refreshSeqTexts();
    });

    // hero registry events (resources = gem balance changed, reset = cleared)
    H.subscribe(function (ev) {
      if (ev.type === 'resources') { paintGems(); paintCosts(); }
      else if (ev.type === 'reset') { st = loadState(); if (isOpen) paintAll(); }
    });
    // shop tickets changed (buy / use) → repaint costs so ticket icons show
    document.addEventListener('veldrin:shop', function () {
      if (isOpen && !seq) { paintCosts(); paintGems(); }
    });
  }

  /* ── init / reset ─────────────────────────────────────────────── */
  function init() {
    if (bound) return;
    els = {
      view: $('gachaView'), stage: $('gachaStage'), lobbyFrame: $('lobbyFrame'),
      back: $('gachaBack'), ratesBtn: $('gachaRatesBtn'), historyBtn: $('gachaHistoryBtn'),
      gems: $('gachaGems'), refill: $('gachaRefill'), gemsPill: $('gachaGemsPill'),
      tabPickup: $('gachaTabPickup'), tabStandard: $('gachaTabStandard'), tabEquip: $('gachaTabEquip'), tabGear: $('gachaTabGear'),
      showPickup: $('gachaShowPickup'), showStandard: $('gachaShowStandard'), showEquip: $('gachaShowEquip'), showRelic: $('gachaShowRelic'),
      relicGold: $('gachaRelicGold'), relicGoldAdd: $('gachaRelicGoldAdd'),
      bottom: document.querySelector('.gacha-bottom'), noteText: $('gachaNoteText'),
      costIco1: $('gachaCostIco1'), costIco10: $('gachaCostIco10'),
      pickupName: $('gachaPickupName'), pickupLine: $('gachaPickupLine'), standardName: $('gachaStandardName'),
      pull1: $('gachaPull1'), pull10: $('gachaPull10'), cost1: $('gachaCost1'), cost10: $('gachaCost10'),
      petals: $('gachaPetals'), sparks: $('gachaSparks'), sparksStd: $('gachaSparksStd'), trio: $('gachaTrio'),
      pity: {
        pickup: { num: $('gachaPickupPity'), left: $('gachaPickupLeft'), fill: $('gachaPickupFill'), mark: $('gachaPickupMark'), gauge: $('gachaPickupGauge') },
        standard: { num: $('gachaStandardPity'), left: $('gachaStandardLeft'), fill: $('gachaStandardFill'), mark: $('gachaStandardMark'), gauge: $('gachaStandardGauge') }
      },
      seq: $('gachaSeq'), canvas: $('gachaBeamCanvas'), beamGlow: $('gseqBeamGlow'), beamLine: $('gseqBeamLine'),
      beamMeta: $('gseqBeamMeta'), beamRarity: $('gseqBeamRarity'), seqStage: $('gseqStage'),
      splash: $('gseqSplash'), splashParts: $('gseqSplashParts'), splashArt: $('gseqSplashArt'),
      splashTier: $('gseqSplashTier'), splashKicker: $('gseqSplashKicker'), splashName: $('gseqSplashName'),
      splashStars: $('gseqSplashStars'), splashCopies: $('gseqSplashCopies'), splashTap: $('gseqSplashTap'),
      result: $('gseqResult'), resultSub: $('gseqResultSub'), grid: $('gseqResultGrid'),
      again: $('gseqAgain'), againLabel: $('gseqAgainLabel'), confirm: $('gseqConfirm'), skip: $('gseqSkip'),
      // rates modal
      ratesSub: $('gachaRatesSub'), ratesTotal: $('gachaRatesTotal'), ratesList: $('gachaRatesList'),
      ratesPity: $('gachaRatesPityNote'), ratesPickupNote: $('gachaRatesPickupNote'),
      ratesHeroes: $('gachaRatesHeroes'), ratesCount: $('gachaRatesCount'),
      // history modal
      histTotal: $('gachaHistoryTotal'), histRecent: $('gachaHistoryRecent'),
      histEmpty: $('gachaHistoryEmpty'), histList: $('gachaHistoryList')
    };
    if (!els.view) return;
    st = loadState();
    saveState();
    bind();
    paintCopyLine();
    paintTrio();
    paintCosts();
    paintBanner();
  }

  function reset() {
    st = defaultState();
    saveState();
    endSequence();
    paintAll();
    emitCopies(null, 0, 'reset');
  }

  function refresh() {
    if (!bound) init();
    if (!els.view) return;
    paintGems();
    paintPity();
    paintCosts();
  }

  global.VeldrinGacha = {
    STORE_KEY: STORE_KEY,
    RATES: RATES,
    COST: COST,
    GEAR_COST: GEAR_COST,
    RELIC_COST: RELIC_COST,
    RELIC_RATES: RELIC_RATES,
    GEAR_RATES: GEAR_RATES,
    startRelicPull: startRelicPull,
    startGearPull: startGearPull,
    costFor: costFor,
    canPayCost: canPayCost,
    REFILL: REFILL,
    PITY_MAX: PITY_MAX,
    REFILL_AMOUNT: REFILL,
    open: open,
    close: close,
    toggle: toggle,
    refresh: refresh,
    reset: reset,
    setBanner: setBanner,
    get isOpen() { return isOpen; },
    get activeBanner() { return active; },
    get sequence() { return seq ? seq.phase : null; },
    getState: function () { return JSON.parse(JSON.stringify(st)); },
    getCopies: getCopies,
    getSpares: getSpares,
    addCopies: addCopies,
    spendSpare: spendSpare,
    getPity: function (k) { return (st && st.pity[k === 'standard' ? 'standard' : 'pickup']) || 0; },
    getGems: function () { return H.getResources().gems; },
    rates: function () { return Object.assign({}, RATES); },
    ratesSum: function () { return ratesSum(); },
    heroRates: heroRates,
    heroRate: heroRate,
    fmtRate: fmtRate,
    pull: pull,
    startPull: startPull,
    refill: refill,
    skip: onSkip,
    advanceSplash: advanceSplash,
    again: onAgain,
    confirmResult: onConfirm,
    openRates: openRates,
    openHistory: openHistory,
    setRng: function (fn) { rng = (typeof fn === 'function') ? fn : Math.random; },
    paintAll: paintAll
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
