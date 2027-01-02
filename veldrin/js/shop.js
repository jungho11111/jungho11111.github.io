/* ═══════════════════════════════════════════════════════════════
   VELDRIN KNIGHTS — STEP 0.34 SHOP (초보 한정판 · 초반 필수템 중심)
   • 확정 시안 downloads/veldrin_shop_opt1_classic.png (915×412) 그대로
       헤더: ← 로비 · VELDRIN SHOP / 상점 · 골드/젬/에너지 pill · X
       좌측 카테고리 레일 6탭
         초보 한정판 · 소환권 · 장비·강화 · 골드·에너지 · 스페셜 · 마일리지
       우측 3열 카드 그리드 · 상단 배너(초보 모험가 스타터 팩)
   • CURRENCY: 무료 + 보상형 광고 기반 — 현금 결제(₩/$) 없음.
       가격은 젬 / 골드 / 무료(0) / 마일리지만 사용.
   • REAL purchase logic
       gold  → VeldrinHeroes.addGold/spendGold (로비·가챠·거래소와 같은 지갑)
       gem   → VeldrinHeroes.addGems/spendGems  (한국어 명칭 젬 — i18n 기준)
       energy→ VeldrinHeroes.addEnergy (에너지 충전)
       skillstones → VeldrinSkillEnhance.addStones (스킬 강화 재료)
       ticket_hero · ticket_gear · ticket_relic · ticket_ssr · ticket_ur →
         veldrin.shop.v1 인벤토리에 저장되고 소환 화면에서 자동 소비
       cosmetic_* · essence_fire → veldrin.shop.v1 영속 인벤토리
       mileage → 젬 결제액의 10% 적립, 마일리지 탭에서 사용
     한도(1회 한정 · 일일 05:00 · 주간 월요일 05:00 · 한정 기간)는 실제 시각으로
     계산·리셋되고, 한도 도달 시 「구매 완료」 비활성, 재화 부족 시 차단+토스트.
   • localStorage veldrin.shop.v1 · ko/en/ja/tw 4개 국어
   ═══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const H = global.VeldrinHeroes;
  const I18n = global.VeldrinI18n;
  const Audio = global.VeldrinAudio;
  const SE = global.VeldrinSkillEnhance;

  const STORE_KEY = 'veldrin.shop.v1';
  const RESET_HOUR = 5;                    // daily reset 05:00 local (매일 05:00 갱신)
  const MILEAGE_RATE = 0.10;               // 젬 결제 10% 마일리지 적립

  /* ── asset paths (pack544 + live UI) ─────────────────────────── */
  const A = 'assets/ui/pack544/';
  const ICON = {
    gold: A + 'ico_gold.webp',
    gem: A + 'ico_gem.webp',
    energy: 'assets/ui/ico_energy.webp',
    bag: A + 'ico_bag.webp',
    attend: A + 'ico_attendance.webp',
    quest: A + 'ico_quest.webp',
    friend: A + 'ico_friend.webp',
    ranking: A + 'ico_ranking.webp',
    skillstone: A + 'ico_skillstone.webp',
    elFire: A + 'el_fire.webp',
    tierUr: A + 'tier_ur.webp',
    tierSsr: A + 'tier_ssr.webp',
    eq193: A + 'equip/eq_193.webp',
    eq485: A + 'equip/eq_485.webp',
    frame: A + 'frames/frame150.webp',
    portraitYukihime: 'assets/heroes/portraits/p_06.webp',
    portraitBlade: 'assets/heroes/portraits/p_03.webp',
    heroYukihime: 'assets/heroes/yukihime.webp'
  };

  /* ── category rail (6 tabs · early-game focused) ─────────────── */
  const TABS = [
    { id: 'starter', icon: ICON.bag,        label: 'shopTabStarter' },
    { id: 'ticket',  icon: ICON.quest,      label: 'shopTabTicket' },
    { id: 'gear',    icon: ICON.skillstone, label: 'shopTabGear' },
    { id: 'gold',    icon: ICON.gold,       label: 'shopTabGold' },
    { id: 'special', icon: ICON.friend,     label: 'shopTabSpecial' },
    { id: 'mileage', icon: ICON.ranking,    label: 'shopTabMileage' }
  ];

  const LIM_DAY = ((2 * 24 + 14) * 3600 + 32 * 60) * 1000;        // 2일 14:32:00

  /* ── product catalogue (초보 한정판 · 초반 필수템) ────────────────
     price.cur : gold | gem | mile | free
     period    : daily(05:00) | weekly(월 05:00) | limited(ends[id]) | none
     once      : true → 1회 한정 (period none)
     grant     : gold · gems · energy · skillstones · ticket_hero ·
                 ticket_gear · ticket_relic · ticket_ssr · ticket_ur ·
                 essence_fire · cosmetic_*
     ─────────────────────────────────────────────────────────────── */
  const PRODUCTS = [
    /* ══ 초보 한정판 (starter) — 배너 + 6장 ══ */
    {
      id: 'starter_adventurer', tab: 'starter', featured: true,
      nameKey: 'shopP_starter_adventurer_n', descKey: 'shopP_starter_adventurer_d',
      art: ICON.heroYukihime, price: { cur: 'gem', n: 1200 }, oldPrice: 3600,
      limit: 1, period: 'none', once: true, timeFmt: 'none',
      ribbon: 'limited', plaque: 'best',
      grant: { ticket_ssr: 1, ticket_hero: 10, gold: 50000, energy: 60, skillstones: 30 }
    },
    {
      id: 'starter_growth', tab: 'starter',
      nameKey: 'shopP_starter_growth_n', descKey: 'shopP_starter_growth_d',
      icon: ICON.bag, badge: 'best', price: { cur: 'gem', n: 900 },
      limit: 1, period: 'none', once: true, timeFmt: 'none',
      grant: { ticket_gear: 10, skillstones: 40, gold: 30000 }
    },
    {
      id: 'starter_first_expedition', tab: 'starter',
      nameKey: 'shopP_starter_first_expedition_n', descKey: 'shopP_starter_first_expedition_d',
      icon: ICON.quest, badge: 'hot', price: { cur: 'gem', n: 300 },
      limit: 1, period: 'none', once: true, timeFmt: 'none',
      grant: { ticket_hero: 5, gold: 20000, energy: 40 }
    },
    {
      id: 'daily_free_supply', tab: 'starter',
      nameKey: 'shopP_daily_free_supply_n', descKey: 'shopP_daily_free_supply_d',
      icon: ICON.attend, badge: 'best', price: { cur: 'free', n: 0 },
      limit: 1, period: 'daily', timeFmt: 'hms',
      grant: { gold: 10000, skillstones: 5, energy: 20 }
    },
    {
      id: 'starter_relic_gift', tab: 'starter',
      nameKey: 'shopP_starter_relic_gift_n', descKey: 'shopP_starter_relic_gift_d',
      icon: ICON.eq485, badge: 'new', price: { cur: 'gold', n: 8000 },
      limit: 1, period: 'none', once: true, timeFmt: 'none',
      grant: { ticket_relic: 10 }
    },
    {
      id: 'daily_energy_pack', tab: 'starter',
      nameKey: 'shopP_daily_energy_pack_n', descKey: 'shopP_daily_energy_pack_d',
      icon: ICON.energy, badge: 'hot', price: { cur: 'gold', n: 4000 },
      limit: 2, period: 'daily', timeFmt: 'hms',
      grant: { energy: 60 }
    },
    {
      id: 'beginner_stone_pack', tab: 'starter',
      nameKey: 'shopP_beginner_stone_pack_n', descKey: 'shopP_beginner_stone_pack_d',
      icon: ICON.skillstone, price: { cur: 'gold', n: 6000 },
      limit: 1, period: 'daily', timeFmt: 'hms',
      grant: { skillstones: 15 }
    },

    /* ══ 소환권 (ticket) ══ */
    {
      id: 'ticket_hero_1', tab: 'ticket', qty: '×1',
      nameKey: 'shopP_ticket_hero_1_n', descKey: 'shopP_ticket_hero_1_d',
      icon: ICON.quest, price: { cur: 'gem', n: 200 },
      limit: 5, period: 'daily', timeFmt: 'hms', grant: { ticket_hero: 1 }
    },
    {
      id: 'ticket_hero_10', tab: 'ticket', qty: '×10',
      nameKey: 'shopP_ticket_hero_10_n', descKey: 'shopP_ticket_hero_10_d',
      icon: ICON.quest, badge: 'best', price: { cur: 'gem', n: 1800 },
      limit: 2, period: 'daily', timeFmt: 'hms', grant: { ticket_hero: 10 }
    },
    {
      id: 'ticket_ssr_1', tab: 'ticket', qty: '×1',
      nameKey: 'shopP_ticket_ssr_1_n', descKey: 'shopP_ticket_ssr_1_d',
      icon: ICON.tierSsr, badge: 'hot', price: { cur: 'gem', n: 2400 },
      limit: 1, period: 'weekly', timeFmt: 'weekly', grant: { ticket_ssr: 1 }
    },
    {
      id: 'ticket_gear_1', tab: 'ticket', qty: '×1',
      nameKey: 'shopP_ticket_gear_1_n', descKey: 'shopP_ticket_gear_1_d',
      icon: ICON.eq193, price: { cur: 'gem', n: 200 },
      limit: 5, period: 'daily', timeFmt: 'hms', grant: { ticket_gear: 1 }
    },
    {
      id: 'ticket_gear_10', tab: 'ticket', qty: '×10',
      nameKey: 'shopP_ticket_gear_10_n', descKey: 'shopP_ticket_gear_10_d',
      icon: ICON.eq193, badge: 'best', price: { cur: 'gem', n: 1800 },
      limit: 2, period: 'daily', timeFmt: 'hms', grant: { ticket_gear: 10 }
    },
    {
      id: 'ticket_relic_5', tab: 'ticket', qty: '×5',
      nameKey: 'shopP_ticket_relic_5_n', descKey: 'shopP_ticket_relic_5_d',
      icon: ICON.eq485, price: { cur: 'gold', n: 4500 },
      limit: 3, period: 'weekly', timeFmt: 'weekly', grant: { ticket_relic: 5 }
    },
    {
      id: 'ticket_relic_10', tab: 'ticket', qty: '×10',
      nameKey: 'shopP_ticket_relic_10_n', descKey: 'shopP_ticket_relic_10_d',
      icon: ICON.eq485, badge: 'best', price: { cur: 'gold', n: 9000 },
      limit: 2, period: 'weekly', timeFmt: 'weekly', grant: { ticket_relic: 10 }
    },

    /* ══ 장비·강화 (gear) ══ */
    {
      id: 'skillstone_30', tab: 'gear', qty: '×30',
      nameKey: 'shopP_skillstone_30_n', descKey: 'shopP_skillstone_30_d',
      icon: ICON.skillstone, badge: 'hot', price: { cur: 'gem', n: 300 },
      limit: 2, period: 'daily', timeFmt: 'hms', grant: { skillstones: 30 }
    },
    {
      id: 'skillstone_100', tab: 'gear', qty: '×100',
      nameKey: 'shopP_skillstone_100_n', descKey: 'shopP_skillstone_100_d',
      icon: ICON.skillstone, badge: 'best', price: { cur: 'gem', n: 900 },
      limit: 1, period: 'weekly', timeFmt: 'weekly', grant: { skillstones: 100 }
    },
    {
      id: 'gear_ticket_5', tab: 'gear', qty: '×5',
      nameKey: 'shopP_gear_ticket_5_n', descKey: 'shopP_gear_ticket_5_d',
      icon: ICON.eq193, badge: 'new', price: { cur: 'gem', n: 950 },
      limit: 1, period: 'daily', timeFmt: 'hms', grant: { ticket_gear: 5 }
    },
    {
      id: 'stone_gold_10', tab: 'gear', qty: '×10',
      nameKey: 'shopP_stone_gold_10_n', descKey: 'shopP_stone_gold_10_d',
      icon: ICON.skillstone, price: { cur: 'gold', n: 5500 },
      limit: 3, period: 'daily', timeFmt: 'hms', grant: { skillstones: 10 }
    },
    {
      id: 'essence_fire_10', tab: 'gear', qty: '×10',
      nameKey: 'shopP_essence_fire_10_n', descKey: 'shopP_essence_fire_10_d',
      icon: ICON.elFire, price: { cur: 'gold', n: 12000 },
      limit: 2, period: 'daily', timeFmt: 'hms', grant: { essence_fire: 10 }
    },
    {
      id: 'starter_gear_box', tab: 'gear',
      nameKey: 'shopP_starter_gear_box_n', descKey: 'shopP_starter_gear_box_d',
      icon: ICON.bag, badge: 'best', price: { cur: 'gold', n: 7000 },
      limit: 1, period: 'daily', timeFmt: 'hms', grant: { ticket_gear: 5, skillstones: 15 }
    },

    /* ══ 골드·에너지 (gold) ══ */
    {
      id: 'gold_pouch_s', tab: 'gold', qty: '×20K',
      nameKey: 'shopP_gold_pouch_s_n', descKey: 'shopP_gold_pouch_s_d',
      icon: ICON.gold, price: { cur: 'gem', n: 150 },
      limit: 3, period: 'daily', timeFmt: 'hms', grant: { gold: 20000 }
    },
    {
      id: 'gold_pouch_m', tab: 'gold', qty: '×60K',
      nameKey: 'shopP_gold_pouch_m_n', descKey: 'shopP_gold_pouch_m_d',
      icon: ICON.gold, badge: 'best', price: { cur: 'gem', n: 400 },
      limit: 2, period: 'daily', timeFmt: 'hms', grant: { gold: 60000 }
    },
    {
      id: 'gold_pouch_l', tab: 'gold', qty: '×200K',
      nameKey: 'shopP_gold_pouch_l_n', descKey: 'shopP_gold_pouch_l_d',
      icon: ICON.gold, badge: 'hot', price: { cur: 'gem', n: 1100 },
      limit: 1, period: 'daily', timeFmt: 'hms', grant: { gold: 200000 }
    },
    {
      id: 'energy_potion_40', tab: 'gold', qty: '+40',
      nameKey: 'shopP_energy_potion_40_n', descKey: 'shopP_energy_potion_40_d',
      icon: ICON.energy, price: { cur: 'gold', n: 8000 },
      limit: 2, period: 'daily', timeFmt: 'hms', grant: { energy: 40 }
    },
    {
      id: 'energy_refill_80', tab: 'gold', qty: '+80',
      nameKey: 'shopP_energy_refill_80_n', descKey: 'shopP_energy_refill_80_d',
      icon: ICON.energy, badge: 'hot', price: { cur: 'gem', n: 120 },
      limit: 2, period: 'daily', timeFmt: 'hms', grant: { energy: 80 }
    },
    {
      id: 'gem_pouch_300', tab: 'gold', qty: '×300',
      nameKey: 'shopP_gem_pouch_300_n', descKey: 'shopP_gem_pouch_300_d',
      icon: ICON.gem, price: { cur: 'gold', n: 60000 },
      limit: 2, period: 'daily', timeFmt: 'hms', grant: { gems: 300 }
    },

    /* ══ 스페셜 (special) ══ */
    {
      id: 'special_ur_ticket', tab: 'special',
      nameKey: 'shopP_special_ur_ticket_n', descKey: 'shopP_special_ur_ticket_d',
      icon: ICON.tierUr, badge: 'ur', price: { cur: 'gem', n: 9800 },
      limit: 1, period: 'none', once: true, timeFmt: 'none', grant: { ticket_ur: 1 }
    },
    {
      id: 'special_pickup_pack', tab: 'special',
      nameKey: 'shopP_special_pickup_pack_n', descKey: 'shopP_special_pickup_pack_d',
      icon: ICON.portraitYukihime, badge: 'best', price: { cur: 'gem', n: 4900 },
      limit: 1, period: 'limited', limitedMs: LIM_DAY, timeFmt: 'dhm',
      grant: { ticket_ur: 1, gems: 1500, skillstones: 50, gold: 100000 }
    },
    {
      id: 'special_relic_pack', tab: 'special',
      nameKey: 'shopP_special_relic_pack_n', descKey: 'shopP_special_relic_pack_d',
      icon: ICON.eq485, badge: 'best', price: { cur: 'gold', n: 18000 },
      limit: 1, period: 'weekly', timeFmt: 'weekly', grant: { ticket_relic: 20, skillstones: 20 }
    },
    {
      id: 'special_costume_yukihime', tab: 'special',
      nameKey: 'shopP_special_costume_yukihime_n', descKey: 'shopP_special_costume_yukihime_d',
      icon: ICON.portraitYukihime, price: { cur: 'gem', n: 1200 },
      limit: 1, period: 'none', once: true, timeFmt: 'none', grant: { cosmetic_yukihime: 1 }
    },
    {
      id: 'special_costume_blade', tab: 'special',
      nameKey: 'shopP_special_costume_blade_n', descKey: 'shopP_special_costume_blade_d',
      icon: ICON.portraitBlade, price: { cur: 'gem', n: 1200 },
      limit: 1, period: 'none', once: true, timeFmt: 'none', grant: { cosmetic_blade: 1 }
    },

    /* ══ 마일리지 (mileage) — 젬 결제 10% 적립 ══ */
    {
      id: 'mile_skillstone', tab: 'mileage', qty: '×20',
      nameKey: 'shopP_mile_skillstone_n', descKey: 'shopP_mile_skillstone_d',
      icon: ICON.skillstone, price: { cur: 'mile', n: 300 },
      limit: 2, period: 'weekly', timeFmt: 'weekly', grant: { skillstones: 20 }
    },
    {
      id: 'mile_ticket', tab: 'mileage', qty: '×1',
      nameKey: 'shopP_mile_ticket_n', descKey: 'shopP_mile_ticket_d',
      icon: ICON.quest, badge: 'best', price: { cur: 'mile', n: 500 },
      limit: 1, period: 'weekly', timeFmt: 'weekly', grant: { ticket_hero: 1 }
    },
    {
      id: 'mile_gold', tab: 'mileage', qty: '×30K',
      nameKey: 'shopP_mile_gold_n', descKey: 'shopP_mile_gold_d',
      icon: ICON.gold, price: { cur: 'mile', n: 400 },
      limit: 1, period: 'weekly', timeFmt: 'weekly', grant: { gold: 30000 }
    }
  ];

  const BY_ID = {};
  PRODUCTS.forEach(function (p) { BY_ID[p.id] = p; });

  let st = null;                 // veldrin.shop.v1 state
  let bound = false;
  let isOpen = false;
  let tab = 'starter';
  let tickTimer = 0;
  let els = {};

  /* ── helpers ──────────────────────────────────────────────────── */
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
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function buzz(ms) {
    try {
      const s = global.__veldrin && global.__veldrin.state;
      if (s && s.haptics && typeof navigator.vibrate === 'function') navigator.vibrate(ms || 16);
    } catch (e) { /* ignore */ }
  }
  function sfxClick() { try { Audio.click(); } catch (e) { /* ignore */ } buzz(16); }
  function sfxSelect() { try { Audio.select(); } catch (e) { /* ignore */ } buzz(14); }
  function sfxConfirm() { try { Audio.confirm(); } catch (e) { /* ignore */ } buzz(20); }
  function sfxUpgrade() { try { Audio.upgrade(); } catch (e) { /* ignore */ } buzz(22); }
  function sfxBack() { try { Audio.back(); } catch (e) { /* ignore */ } buzz(14); }
  function sfxBlocked() { try { Audio.blocked(); } catch (e) { /* ignore */ } buzz(26); }
  function toast(msg) {
    try { if (global.__veldrin && typeof global.__veldrin.toast === 'function') global.__veldrin.toast(msg); } catch (e) { /* ignore */ }
  }
  function showModal(id) { if (global.__veldrin && global.__veldrin.showModal) global.__veldrin.showModal(id); }
  function hideModal(id) { if (global.__veldrin && global.__veldrin.hideModal) global.__veldrin.hideModal(id); }

  /* ── persistence (veldrin.shop.v1) ────────────────────────────── */
  function defaultState() { return { v: 1, counts: {}, inv: {}, mileage: 0, ends: {} }; }

  function sanitize(raw) {
    const d = defaultState();
    if (!raw || typeof raw !== 'object') return d;
    if (raw.counts && typeof raw.counts === 'object') {
      Object.keys(raw.counts).forEach(function (k) {
        const c = raw.counts[k];
        if (c && typeof c === 'object' && typeof c.n === 'number' && isFinite(c.n) && c.n > 0) {
          d.counts[k] = { key: String(c.key || ''), n: Math.floor(c.n) };
        }
      });
    }
    if (raw.inv && typeof raw.inv === 'object') {
      Object.keys(raw.inv).forEach(function (k) {
        const n = Number(raw.inv[k]);
        if (isFinite(n) && n > 0) d.inv[k] = Math.floor(n);
      });
    }
    if (typeof raw.mileage === 'number' && isFinite(raw.mileage)) d.mileage = Math.max(0, Math.floor(raw.mileage));
    if (raw.ends && typeof raw.ends === 'object') {
      Object.keys(raw.ends).forEach(function (k) {
        const n = Number(raw.ends[k]);
        if (isFinite(n) && n > 0) d.ends[k] = Math.floor(n);
      });
    }
    return d;
  }

  function save() {
    try { global.localStorage.setItem(STORE_KEY, JSON.stringify(st)); } catch (e) { /* private mode */ }
  }

  function ensureEnds(now) {
    let dirty = false;
    PRODUCTS.forEach(function (p) {
      if (p.period === 'limited' && !st.ends[p.id]) {
        st.ends[p.id] = now + (p.limitedMs || LIM_DAY);
        dirty = true;
      }
    });
    if (dirty) save();
  }

  function load() {
    let raw = null;
    try { raw = JSON.parse(global.localStorage.getItem(STORE_KEY) || 'null'); } catch (e) { raw = null; }
    st = sanitize(raw);
    ensureEnds(Date.now());
    return st;
  }

  function resetShop() {
    st = defaultState();
    try { global.localStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ }
    ensureEnds(Date.now());
    save();
    if (isOpen) paintAll();
  }

  /* ── tickets (summon screen consumes these first) ─────────────── */
  function ensureState() { if (!st) load(); }
  function getTicket(key) {
    ensureState();
    const n = Number(st.inv && st.inv[key]);
    return (isFinite(n) && n > 0) ? Math.floor(n) : 0;
  }
  function useTicket(key, n) {
    ensureState();
    n = Math.max(1, Math.floor(Number(n) || 1));
    if (getTicket(key) < n) return false;
    st.inv[key] = st.inv[key] - n;
    if (st.inv[key] <= 0) delete st.inv[key];
    save();
    try { document.dispatchEvent(new CustomEvent('veldrin:shop', { detail: { ticket: key, used: n } })); } catch (e) { /* ignore */ }
    return true;
  }

  /* ── time / period maths ──────────────────────────────────────── */
  function localYmd(ts) {
    const d = new Date(ts);
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function nextDailyReset(now) {
    const d = new Date(now);
    const r = new Date(d.getFullYear(), d.getMonth(), d.getDate(), RESET_HOUR, 0, 0, 0);
    if (r.getTime() <= now) r.setDate(r.getDate() + 1);
    return r.getTime();
  }
  function nextWeeklyReset(now) {
    const d = new Date(now);
    const r = new Date(d.getFullYear(), d.getMonth(), d.getDate(), RESET_HOUR, 0, 0, 0);
    let diff = (1 - r.getDay() + 7) % 7;           // days to Monday (05:00)
    if (diff === 0 && r.getTime() <= now) diff = 7;
    r.setDate(r.getDate() + diff);
    return r.getTime();
  }
  function periodKey(p, now) {
    if (p.period === 'daily') return 'd' + localYmd(now - RESET_HOUR * 3600000);
    if (p.period === 'weekly') {
      const sh = new Date(now - RESET_HOUR * 3600000);
      const diff = (sh.getDay() + 6) % 7;          // Monday = 0
      const mon = new Date(sh.getFullYear(), sh.getMonth(), sh.getDate() - diff);
      return 'w' + localYmd(mon.getTime());
    }
    if (p.period === 'limited') return 'lim:' + (st.ends[p.id] || 0);
    return 'all';
  }
  function deadlineOf(p, now) {
    if (p.period === 'limited') return st.ends[p.id] || now;
    if (p.period === 'daily') return nextDailyReset(now);
    if (p.period === 'weekly') return nextWeeklyReset(now);
    return 0;
  }
  function fmtRemain(ms, fmt) {
    ms = Math.max(0, ms);
    const total = Math.ceil(ms / 1000);
    const d = Math.floor(total / 86400);
    const h = Math.floor((total % 86400) / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    if (fmt === 'dhm') return d > 0 ? (d + t('shopDayUnit') + ' ' + pad2(h) + ':' + pad2(m)) : (pad2(h) + ':' + pad2(m));
    if (fmt === 'dhms') return d > 0 ? (d + t('shopDayUnit') + ' ' + pad2(h) + ':' + pad2(m) + ':' + pad2(s)) : (pad2(h) + ':' + pad2(m) + ':' + pad2(s));
    return pad2(h) + ':' + pad2(m) + ':' + pad2(s);
  }
  function ownedCount(p, now) {
    const rec = st.counts[p.id];
    if (!rec || rec.key !== periodKey(p, now)) return 0;
    return rec.n || 0;
  }
  function isSoldOut(p, now) {
    return p.period === 'limited' && now >= (st.ends[p.id] || 0);
  }
  function inv(k) { return st.inv[k] || 0; }

  /* ── purchase ─────────────────────────────────────────────────── */
  function applyGrant(g) {
    if (!g) return;
    if (g.gold) H.addGold(g.gold);
    if (g.gems) H.addGems(g.gems);
    if (g.energy && typeof H.addEnergy === 'function') H.addEnergy(g.energy);
    if (g.skillstones && SE && typeof SE.addStones === 'function') SE.addStones(g.skillstones);
    Object.keys(g).forEach(function (k) {
      if (k === 'gold' || k === 'gems' || k === 'energy' || k === 'skillstones') return;
      st.inv[k] = (st.inv[k] || 0) + g[k];
    });
  }

  function buy(id) {
    const p = BY_ID[id];
    if (!p) return { ok: false, reason: 'missing' };
    const now = Date.now();
    ensureEnds(now);
    if (isSoldOut(p, now)) { sfxBlocked(); toast(t('shopSoldOut')); return { ok: false, reason: 'ended' }; }
    if (ownedCount(p, now) >= p.limit) { sfxBlocked(); return { ok: false, reason: 'limit' }; }
    /* pure-energy refills are blocked when energy is already full; a pack
       that bundles other rewards still completes (energy is capped) */
    if (p.grant && p.grant.energy && Object.keys(p.grant).every(function (k) { return k === 'energy'; })) {
      const e = H.tickEnergy();
      if (e.value >= e.max) { sfxBlocked(); toast(t('shopEnergyFull')); return { ok: false, reason: 'energy' }; }
    }
    const cur = p.price.cur;
    if (cur === 'gold') {
      if (!H.spendGold(p.price.n)) { sfxBlocked(); toast(t('shopNoGold')); return { ok: false, reason: 'gold' }; }
    } else if (cur === 'gem') {
      if (!H.spendGems(p.price.n)) { sfxBlocked(); toast(t('shopNoGems')); return { ok: false, reason: 'gem' }; }
    } else if (cur === 'mile') {
      if (st.mileage < p.price.n) { sfxBlocked(); toast(t('shopNoMileage')); return { ok: false, reason: 'mile' }; }
      st.mileage -= p.price.n;
    }
    /* cur === 'free' → nothing to deduct */
    applyGrant(p.grant);
    let earned = 0;
    if (cur === 'gem') {
      earned = Math.floor(p.price.n * MILEAGE_RATE);
      if (earned > 0) st.mileage += earned;
    }
    const key = periodKey(p, now);
    const rec = st.counts[p.id];
    const before = (rec && rec.key === key) ? (rec.n || 0) : 0;
    st.counts[p.id] = { key: key, n: before + 1 };
    save();

    if (p.featured || p.oldPrice) sfxUpgrade(); else sfxConfirm();
    const name = t(p.nameKey);
    toast(earned > 0 ? t('shopBuyDoneMile', { name: name, n: fmtNum(earned) }) : t('shopBuyDone', { name: name }));
    paintAll();
    try {
      document.dispatchEvent(new CustomEvent('veldrin:shop', { detail: { id: id, count: before + 1, earned: earned } }));
    } catch (e) { /* ignore */ }
    return { ok: true, id: id, count: before + 1, earned: earned };
  }

  /* ── rendering ────────────────────────────────────────────────── */
  function tabCount(id) {
    let n = 0;
    for (let i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].tab === id && !PRODUCTS[i].featured) n++;
    return n;
  }

  function paintHeader() {
    if (!els.gold) return;
    const r = H.getResources();
    const e = H.tickEnergy();
    els.gold.textContent = fmtNum(r.gold);
    els.gems.textContent = fmtNum(r.gems);
    els.energy.textContent = e.value + '/' + e.max;
  }

  function paintCats() {
    if (!els.cats) return;
    els.cats.innerHTML = TABS.map(function (tb) {
      const on = tb.id === tab;
      return '<button class="shop-cat' + (on ? ' is-active' : '') + '" type="button" role="tab" data-shop-tab="' + tb.id + '" aria-selected="' + (on ? 'true' : 'false') + '">' +
        '<img src="' + tb.icon + '" alt="" draggable="false" decoding="async">' +
        '<span>' + esc(t(tb.label)) + '</span><i>' + tabCount(tb.id) + '</i></button>';
    }).join('');
  }

  function paintRailNote() {
    if (!els.railNote) return;
    let lines;
    if (tab === 'mileage') {
      lines = [t('shopMileageHeld', { n: fmtNum(st.mileage) }), t('shopMileageRate')];
    } else if (tab === 'ticket') {
      lines = [
        t('shopInvHero', { n: fmtNum(inv('ticket_hero')) }),
        t('shopInvGear', { n: fmtNum(inv('ticket_gear')) }),
        t('shopInvRelic', { n: fmtNum(inv('ticket_relic')) }),
        t('shopInvSsr', { n: fmtNum(inv('ticket_ssr')) }),
        t('shopInvUr', { n: fmtNum(inv('ticket_ur')) })
      ];
    } else {
      lines = [t('shopRailNote1'), t('shopRailNote2')];
    }
    els.railNote.innerHTML = lines.map(function (l) { return '<p>' + esc(l) + '</p>'; }).join('');
  }

  function badgeHtml(p) {
    if (!p.badge) return '';
    const map = { best: ['tag-best', 'BEST'], hot: ['tag-hot', 'HOT'], new: ['tag-new', t('shopBadgeNew')], ur: ['tag-ur', t('shopBadgeLimited')] };
    const m = map[p.badge];
    if (!m) return '';
    return '<span class="shop-tag ' + m[0] + '">' + esc(m[1]) + '</span>';
  }

  function countdownHtml(p, now) {
    const dl = deadlineOf(p, now);
    return '<span data-cd="' + dl + '" data-fmt="' + p.timeFmt + '">' + esc(fmtRemain(dl - now, p.timeFmt)) + '</span>';
  }

  function limHtml(p, owned, now) {
    let tail;
    if (p.period === 'none') tail = esc(t(p.once ? 'shopOnceOnly' : 'shopAlways'));
    else if (p.timeFmt === 'today') tail = esc(t('shopTodayOnly'));
    else if (p.timeFmt === 'weekly') tail = esc(t('shopWeeklyOnly'));
    else tail = esc(t('shopTimeLeft')) + ' ' + countdownHtml(p, now);
    return esc(t('shopBought')) + ' <span>' + owned + '/' + p.limit + '</span><i>·</i>' + tail;
  }

  function cardHtml(p) {
    const now = Date.now();
    const owned = ownedCount(p, now);
    const sold = isSoldOut(p, now);
    const done = owned >= p.limit;
    const cur = p.price.cur;
    const curLabel = cur === 'gold' ? t('lobbyGold') : (cur === 'gem' ? t('lobbyGems') : (cur === 'mile' ? t('shopMileageLabel') : t('shopFree')));
    const curIco = cur === 'gold' ? ICON.gold : (cur === 'gem' ? ICON.gem : (cur === 'mile' ? ICON.ranking : ICON.attend));
    const curCls = cur === 'gem' ? ' ruby' : (cur === 'mile' ? ' mile' : (cur === 'free' ? ' free' : ''));
    let btn;
    if (done || sold) {
      btn = '<button class="shop-price-btn is-done" type="button" disabled>' + esc(t(done ? 'shopDone' : 'shopEnded')) + '</button>';
    } else if (cur === 'free') {
      btn = '<button class="shop-price-btn free" type="button" data-shop-buy="' + p.id + '" aria-label="' + esc(t(p.nameKey) + ' ' + t('shopFree')) + '">' +
        '<img src="' + curIco + '" alt="" draggable="false" decoding="async"><span>' + esc(curLabel) + '</span></button>';
    } else {
      btn = '<button class="shop-price-btn' + curCls + '" type="button" data-shop-buy="' + p.id + '" aria-label="' + esc(t(p.nameKey) + ' ' + fmtNum(p.price.n) + ' ' + curLabel) + '">' +
        '<img src="' + curIco + '" alt="" draggable="false" decoding="async"><span>' + esc(curLabel) + '</span>' + fmtNum(p.price.n) + '</button>';
    }
    return '<article class="shop-card" data-product="' + p.id + '">' +
      '<div class="c-top">' +
        '<div class="slot"><img class="fr" src="' + ICON.frame + '" alt="" draggable="false" decoding="async"><img class="ic" src="' + esc(p.icon) + '" alt="" draggable="false" decoding="async">' + (p.qty ? '<span class="qty">' + esc(p.qty) + '</span>' : '') + '</div>' +
        '<div class="c-mid">' +
          '<div class="c-topline"><span class="c-name">' + esc(t(p.nameKey)) + '</span>' + badgeHtml(p) + '</div>' +
          '<p class="c-sub">' + esc(t(p.descKey)) + '</p>' +
          '<p class="c-lim">' + limHtml(p, owned, now) + '</p>' +
        '</div>' +
      '</div>' + btn +
    '</article>';
  }

  function paintBanner() {
    const p = BY_ID.starter_adventurer;
    if (!p || !els.banner) return;
    const now = Date.now();
    const owned = ownedCount(p, now);
    const sold = isSoldOut(p, now);
    const done = owned >= p.limit;
    const off = Math.round((1 - p.price.n / p.oldPrice) * 100);
    const cta = (done || sold)
      ? '<button class="shop-cta is-done" type="button" disabled>' + esc(t(done ? 'shopDone' : 'shopEnded')) + '</button>'
      : '<button class="shop-cta" type="button" data-shop-buy="' + p.id + '">' + esc(t('shopBuyBtn')) + '</button>';
    const dl = deadlineOf(p, now);
    const timer = dl > 0
      ? '<span class="timer"><img src="' + ICON.attend + '" alt="" draggable="false" decoding="async">' + esc(t('shopTimeLeft')) + ' ' + countdownHtml(p, now) + '</span>'
      : '<span class="timer"><img src="' + ICON.attend + '" alt="" draggable="false" decoding="async">' + esc(t('shopOnceOnly')) + '</span>';
    els.banner.innerHTML =
      '<div class="b-art"><img src="' + esc(p.art) + '" alt="" draggable="false" decoding="async"></div>' +
      '<div class="b-info">' +
        '<div class="b-badges">' +
          '<span class="ribbon">' + esc(t('shopBadgeLimited')) + '</span>' +
          '<span class="plaque">BEST</span>' +
          timer +
        '</div>' +
        '<h2 class="b-title shop-gold-txt">' + esc(t(p.nameKey)) + '</h2>' +
        '<p class="b-desc">' + esc(t(p.descKey)) + '</p>' +
      '</div>' +
      '<div class="b-buy">' +
        '<div class="b-old"><s>' + esc(t('lobbyGems')) + ' ' + fmtNum(p.oldPrice) + '</s><span class="off">-' + off + '%</span></div>' +
        '<div class="b-price"><img src="' + ICON.gem + '" alt="" draggable="false" decoding="async">' + fmtNum(p.price.n) + '</div>' +
        cta +
      '</div>';
  }

  function paintMain() {
    const showBanner = tab === 'starter';
    if (els.banner) els.banner.hidden = !showBanner;
    if (showBanner) paintBanner();
    if (!els.grid) return;
    const list = PRODUCTS.filter(function (p) { return p.tab === tab && !p.featured; });
    els.grid.innerHTML = list.map(cardHtml).join('');
    els.grid.classList.toggle('is-rows-3', list.length > 6);
  }

  function paintAll() {
    paintHeader();
    paintCats();
    paintRailNote();
    paintMain();
  }

  /* ── live countdown / energy tick (1s while open) ─────────────── */
  function stopTick() { if (tickTimer) { clearInterval(tickTimer); tickTimer = 0; } }
  function startTick() {
    stopTick();
    tickTimer = setInterval(tick, 1000);
  }
  function tick() {
    if (!isOpen || !els.modal) { stopTick(); return; }
    if (els.modal.hidden || !els.modal.classList.contains('is-open')) {
      /* closed from outside (e.g. ESC handled elsewhere) */
      isOpen = false; stopTick(); return;
    }
    paintHeader();
    const now = Date.now();
    const nodes = els.modal.querySelectorAll('[data-cd]');
    let expired = false;
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const rem = Number(n.getAttribute('data-cd')) - now;
      if (rem <= 0) { expired = true; break; }
      n.textContent = fmtRemain(rem, n.getAttribute('data-fmt'));
    }
    if (expired) paintAll();
  }

  /* ── open / close ─────────────────────────────────────────────── */
  function open(whichTab) {
    if (!bound) init();
    ensureEnds(Date.now());
    tab = TABS.some(function (tb) { return tb.id === whichTab; }) ? whichTab : 'starter';
    isOpen = true;
    paintAll();
    showModal('modalShop');
    startTick();
  }
  function close(silent) {
    if (!isOpen) return;
    isOpen = false;
    stopTick();
    hideModal('modalShop');
    if (!silent) sfxBack();
  }
  function setTab(id) {
    if (!TABS.some(function (tb) { return tb.id === id; })) return;
    tab = id;
    paintAll();
  }

  function bind() {
    if (bound) return;
    bound = true;
    els.modal.addEventListener('click', function (e) {
      const tgt = e.target;
      if (!tgt || !tgt.closest) return;
      const buyBtn = tgt.closest('[data-shop-buy]');
      if (buyBtn) { sfxClick(); buy(buyBtn.getAttribute('data-shop-buy')); return; }
      const closeBtn = tgt.closest('[data-shop-close]');
      if (closeBtn) { close(); return; }
      const tabBtn = tgt.closest('[data-shop-tab]');
      if (tabBtn) {
        const id = tabBtn.getAttribute('data-shop-tab');
        if (id && id !== tab) { sfxSelect(); tab = id; paintAll(); }
      }
    });
    document.addEventListener('veldrin:lang', function () { if (isOpen) paintAll(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen) {
        e.preventDefault();
        e.stopImmediatePropagation();
        close();
      }
    }, true);
    if (H && typeof H.subscribe === 'function') {
      H.subscribe(function (ev) {
        if (ev.type === 'resources') { if (isOpen) paintHeader(); }
        else if (ev.type === 'reset') { resetShop(); }
      });
    }
  }

  function init() {
    els = {
      modal: $('modalShop'), panel: $('shopPanel'),
      cats: $('shopCats'), railNote: $('shopRailNote'),
      banner: $('shopBanner'), grid: $('shopGrid'),
      gold: $('shopGold'), gems: $('shopGems'), energy: $('shopEnergy')
    };
    load();
    bind();
    paintHeader();
  }

  global.VeldrinShop = {
    STORE_KEY: STORE_KEY,
    RESET_HOUR: RESET_HOUR,
    MILEAGE_RATE: MILEAGE_RATE,
    TABS: TABS,
    PRODUCTS: PRODUCTS,
    open: open,
    close: close,
    init: init,
    setTab: setTab,
    buy: buy,
    paintAll: paintAll,
    refresh: function () { if (isOpen) paintAll(); },
    getTicket: getTicket,
    useTicket: useTicket,
    get tab() { return tab; },
    get isOpen() { return isOpen; },
    getMileage: function () { return st.mileage; },
    getInventory: function () { return Object.assign({}, st.inv); },
    getPurchased: function (id) { const p = BY_ID[id]; return p ? ownedCount(p, Date.now()) : 0; },
    getState: function () { return JSON.parse(JSON.stringify(st)); },
    _fmtRemain: fmtRemain
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(window);
