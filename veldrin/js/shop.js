/* ═══════════════════════════════════════════════════════════════
   VELDRIN KNIGHTS — STEP 0.37 SHOP3 (올인원 꿀템 개편 · 일반 소환권 판매 전면 제거)

   • 소환권(영웅·장비·유물) 판매 0건 — 뽑기 화면에서 바로 소환하므로 상점에서 제거.
     (기존 저장분 ticket_hero/gear/relic/sr 은 gacha.js/equip.js 소비 로직 그대로 유지)
   • 💎 젬 상점 (전 품목 limit: null 무제한 · 젬 결제 / 버프 물약은 광고 보기)
       버프·편의   경험치 2배 물약(1h) · 골드 2배 물약(1h) · 드랍률 UP 주문서(1h)
                   → 3종 모두 **보상형 광고 보기 (+1시간)** 결제 (2초 체험 광고 · 완료 즉시 +1시간 누적 · 횟수 제한 없음)
                   가방 슬롯 확장권(+10칸) — 젬 결제
       성장·재화   골드 주머니 小/中/大 · 장비 강화석 ×30/×100 · 스킬 강화석 ×30/×100
                   각성 정수(불꽃 정령의 정수 ×10) · 에너지 포션 +80
   • 🪙 골드 상점 (전 품목 일일·주간 한정 · 골드 결제)
       젬 주머니 ×100 (100,000 골드 → 100 젬 · 기본 일일 2회 + 광고 3회 = 하루 최대 5회)
       에너지 +40/+60 · 장비 강화석 ×15 · 스킬 강화석 ×15/×30 · 각성 정수 ×10
       (버프 물약은 골드로 팔지 않는다 — 상점 전체에서 '버프 물약 = 광고 보기' 규칙 유지)
   • 한정·특가
       초보 한정판 (초보 모험가 스타터 팩 = SR 확정권 1 + 실용 성장템) · 스페셜 · 마일리지
   • 버프: veldrin.shop.v1.buffs = { xp2x: endMs, gold2x: endMs, dropUp: endMs } (구매 즉시 +시간 누적)
       getBuffs() → 남은 ms. battle.js 가 gold2x(승리 골드 ×2)·dropUp(강화석 드롭률 ×2)에 실제 적용.
   • 가방 확장: VeldrinEquip.addBagSlots(+10) → 가방 용량 48 → 최대 +100칸(148) 영속.
   • CURRENCY: 무료 + 보상형 광고 기반 — 현금 결제(₩/$) 없음.
   • localStorage veldrin.shop.v1 · ko/en/ja/tw 4개 국어
   ═══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const H = global.VeldrinHeroes;
  const I18n = global.VeldrinI18n;
  const Audio = global.VeldrinAudio;
  const SE = global.VeldrinSkillEnhance;
  const EQ = global.VeldrinEquip;

  const STORE_KEY = 'veldrin.shop.v1';
  const RESET_HOUR = 5;                    // daily reset 05:00 local (매일 05:00 갱신)
  const MILEAGE_RATE = 0.10;               // 젬 결제 10% 마일리지 적립
  const AD_SECONDS = 2;                    // 광고 시뮬레이션 길이 (웹 체험 · SDK 미연결)
  const BAG_STEP = 10;                     // 가방 확장권 1장 = +10칸
  const BAG_MAX_BONUS = 100;               // 확장 상한 = 기본 48 + 최대 100 = 148칸

  /* ── asset paths (pack544 + live UI only) ────────────────────── */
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
    equipstone: A + 'equip/eq_468.webp',
    elFire: A + 'el_fire.webp',
    buffXp: A + 'equip/eq_440.webp',
    buffGold: A + 'ico_gold.webp',
    buffDrop: A + 'equip/eq_470.webp',
    eq485: A + 'equip/eq_485.webp',
    frame: A + 'frames/frame150.webp',
    portraitYukihime: 'assets/heroes/portraits/p_06.webp',
    portraitBlade: 'assets/heroes/portraits/p_03.webp',
    heroYukihime: 'assets/heroes/yukihime.webp'
  };

  /* ── timed buffs (veldrin.shop.v1.buffs[kind] = endMs) ────────── */
  const BUFFS = {
    xp2x:   { kind: 'xp2x',   labelKey: 'shopBuffXp2x',   icon: ICON.buffXp },
    gold2x: { kind: 'gold2x', labelKey: 'shopBuffGold2x', icon: ICON.buffGold },
    dropUp: { kind: 'dropUp', labelKey: 'shopBuffDropUp', icon: ICON.buffDrop }
  };
  const BUFF_GRANT = { buff_xp2x_ms: 'xp2x', buff_gold2x_ms: 'gold2x', buff_dropup_ms: 'dropUp' };

  /* ── left rail — grouped: 젬 상점(무제한) / 골드 상점(한정) / 한정·특가 ── */
  const GROUPS = [
    { id: 'gem',     icon: ICON.gem,  titleKey: 'shopGroupGem',     noteKey: 'shopGroupGemNote' },
    { id: 'gold',    icon: ICON.gold, titleKey: 'shopGroupGold',    noteKey: 'shopGroupGoldNote' },
    { id: 'limited', icon: ICON.bag,  titleKey: 'shopGroupLimited', noteKey: 'shopGroupLimitedNote' }
  ];

  const TABS = [
    { id: 'gem_buff',   group: 'gem',     icon: ICON.buffXp,   label: 'shopTabGemBuff' },
    { id: 'gem_goods',  group: 'gem',     icon: ICON.gem,      label: 'shopTabGemGoods' },
    { id: 'gold',       group: 'gold',    icon: ICON.gold,     label: 'shopTabGoldGoods' },
    { id: 'starter',    group: 'limited', icon: ICON.bag,      label: 'shopTabStarter' },
    { id: 'special',    group: 'limited', icon: ICON.friend,   label: 'shopTabSpecial' },
    { id: 'mileage',    group: 'limited', icon: ICON.ranking,  label: 'shopTabMileage' }
  ];

  const SUBS = {
    gem_buff:  'shopSubGemBuff',
    gem_goods: 'shopSubGemGoods',
    gold:      'shopSubGold',
    starter:   'shopSubStarter',
    special:   'shopSubSpecial',
    mileage:   'shopSubMileage'
  };

  const LIM_DAY = ((2 * 24 + 14) * 3600 + 32 * 60) * 1000;        // 2일 14:32:00

  /* ── product catalogue ───────────────────────────────────────────
     price.cur : gold | gem | mile | free | ad(광고 보기 — 버프 물약 3종 전용)
     limit     : null → 구매 제한 없음(무제한, 젬 상점) | number → 구매 한도
     period    : daily(05:00) | weekly(월 05:00) | limited(ends[id]) | none
     adExtra   : 광고 시청으로 추가 오픈되는 구매 횟수 (일일, 05:00 리셋)
     once      : true → 1회 한정 (period none)
     buff      : 'xp2x' | 'gold2x' | 'dropUp' → 구매 즉시 endMs 누적 (카드에 남은 시간 표시)
     bag       : true → 가방 슬롯 확장권 (+10칸, 최대 +100칸)
     grant     : gold · gems · energy · skillstones · essence_fire · equip_stone ·
                 ticket_sr · cosmetic_* · buff_*_ms · bag_slots
                 (ticket_hero / ticket_gear / ticket_relic 판매 상품 없음)
     ─────────────────────────────────────────────────────────────── */
  const PRODUCTS = [
    /* ══ 💎 젬 상점 · 버프·편의 (gem · 무제한 / 버프 물약 3종은 광고 보기) ══ */
    {
      id: 'buff_xp2x_1h', tab: 'gem_buff', qty: '1H', buff: 'xp2x',
      nameKey: 'shopP_buff_xp2x_1h_n', descKey: 'shopP_buff_xp2x_1h_d',
      icon: ICON.buffXp, badge: 'new', price: { cur: 'ad', n: 0 },
      limit: null, period: 'none', timeFmt: 'none', grant: { buff_xp2x_ms: 3600000 }
    },
    {
      id: 'buff_gold2x_1h', tab: 'gem_buff', qty: '1H', buff: 'gold2x',
      nameKey: 'shopP_buff_gold2x_1h_n', descKey: 'shopP_buff_gold2x_1h_d',
      icon: ICON.buffGold, price: { cur: 'ad', n: 0 },
      limit: null, period: 'none', timeFmt: 'none', grant: { buff_gold2x_ms: 3600000 }
    },
    {
      id: 'buff_dropup_1h', tab: 'gem_buff', qty: '1H', buff: 'dropUp',
      nameKey: 'shopP_buff_dropup_1h_n', descKey: 'shopP_buff_dropup_1h_d',
      icon: ICON.buffDrop, price: { cur: 'ad', n: 0 },
      limit: null, period: 'none', timeFmt: 'none', grant: { buff_dropup_ms: 3600000 }
    },
    {
      id: 'bag_slot_10', tab: 'gem_buff', qty: '+10', bag: true,
      nameKey: 'shopP_bag_slot_10_n', descKey: 'shopP_bag_slot_10_d',
      icon: ICON.bag, price: { cur: 'gem', n: 400 },
      limit: null, period: 'none', timeFmt: 'none', grant: { bag_slots: BAG_STEP }
    },

    /* ══ 💎 젬 상점 · 성장·재화 (gem · 무제한) ══ */
    {
      id: 'gold_pouch_s', tab: 'gem_goods', qty: '×20K',
      nameKey: 'shopP_gold_pouch_s_n', descKey: 'shopP_gold_pouch_s_d',
      icon: ICON.gold, price: { cur: 'gem', n: 150 },
      limit: null, period: 'none', timeFmt: 'none', grant: { gold: 20000 }
    },
    {
      id: 'gold_pouch_m', tab: 'gem_goods', qty: '×60K',
      nameKey: 'shopP_gold_pouch_m_n', descKey: 'shopP_gold_pouch_m_d',
      icon: ICON.gold, badge: 'best', price: { cur: 'gem', n: 400 },
      limit: null, period: 'none', timeFmt: 'none', grant: { gold: 60000 }
    },
    {
      id: 'gold_pouch_l', tab: 'gem_goods', qty: '×200K',
      nameKey: 'shopP_gold_pouch_l_n', descKey: 'shopP_gold_pouch_l_d',
      icon: ICON.gold, badge: 'hot', price: { cur: 'gem', n: 1100 },
      limit: null, period: 'none', timeFmt: 'none', grant: { gold: 200000 }
    },
    {
      id: 'equipstone_30', tab: 'gem_goods', qty: '×30',
      nameKey: 'shopP_equipstone_30_n', descKey: 'shopP_equipstone_30_d',
      icon: ICON.equipstone, price: { cur: 'gem', n: 300 },
      limit: null, period: 'none', timeFmt: 'none', grant: { equip_stone: 30 }
    },
    {
      id: 'equipstone_100', tab: 'gem_goods', qty: '×100',
      nameKey: 'shopP_equipstone_100_n', descKey: 'shopP_equipstone_100_d',
      icon: ICON.equipstone, badge: 'best', price: { cur: 'gem', n: 900 },
      limit: null, period: 'none', timeFmt: 'none', grant: { equip_stone: 100 }
    },
    {
      id: 'skillstone_30', tab: 'gem_goods', qty: '×30',
      nameKey: 'shopP_skillstone_30_n', descKey: 'shopP_skillstone_30_d',
      icon: ICON.skillstone, price: { cur: 'gem', n: 300 },
      limit: null, period: 'none', timeFmt: 'none', grant: { skillstones: 30 }
    },
    {
      id: 'skillstone_100', tab: 'gem_goods', qty: '×100',
      nameKey: 'shopP_skillstone_100_n', descKey: 'shopP_skillstone_100_d',
      icon: ICON.skillstone, badge: 'best', price: { cur: 'gem', n: 900 },
      limit: null, period: 'none', timeFmt: 'none', grant: { skillstones: 100 }
    },
    {
      id: 'gem_essence_fire_10', tab: 'gem_goods', qty: '×10',
      nameKey: 'shopP_gem_essence_fire_10_n', descKey: 'shopP_gem_essence_fire_10_d',
      icon: ICON.elFire, price: { cur: 'gem', n: 300 },
      limit: null, period: 'none', timeFmt: 'none', grant: { essence_fire: 10 }
    },
    {
      id: 'energy_refill_80', tab: 'gem_goods', qty: '+80',
      nameKey: 'shopP_energy_refill_80_n', descKey: 'shopP_energy_refill_80_d',
      icon: ICON.energy, price: { cur: 'gem', n: 120 },
      limit: null, period: 'none', timeFmt: 'none', grant: { energy: 80 }
    },

    /* ══ 🪙 골드 상점 (gold · 전 품목 일일/주간 구매 제한) ══ */
    /* 핵심 — 골드 → 젬 환전: 기본 일일 2회 + 광고 보기 3회 (하루 최대 5회 = 500,000 골드 → 500 젬) */
    {
      id: 'gem_pouch_100', tab: 'gold', featured: true, exchange: true, qty: '×100',
      nameKey: 'shopP_gem_pouch_100_n', descKey: 'shopP_gem_pouch_100_d',
      icon: ICON.gem, badge: 'best', price: { cur: 'gold', n: 100000 },
      limit: 2, period: 'daily', timeFmt: 'hms', adExtra: 3, grant: { gems: 100 }
    },
    {
      id: 'energy_potion_40', tab: 'gold', qty: '+40',
      nameKey: 'shopP_energy_potion_40_n', descKey: 'shopP_energy_potion_40_d',
      icon: ICON.energy, price: { cur: 'gold', n: 3000 },
      limit: 3, period: 'daily', timeFmt: 'hms', grant: { energy: 40 }
    },
    {
      id: 'daily_energy_pack', tab: 'gold', qty: '+60',
      nameKey: 'shopP_daily_energy_pack_n', descKey: 'shopP_daily_energy_pack_d',
      icon: ICON.energy, badge: 'hot', price: { cur: 'gold', n: 4000 },
      limit: 2, period: 'daily', timeFmt: 'hms', grant: { energy: 60 }
    },
    {
      id: 'equipstone_gold_15', tab: 'gold', qty: '×15',
      nameKey: 'shopP_equipstone_gold_15_n', descKey: 'shopP_equipstone_gold_15_d',
      icon: ICON.equipstone, price: { cur: 'gold', n: 5000 },
      limit: 2, period: 'daily', timeFmt: 'hms', grant: { equip_stone: 15 }
    },
    {
      id: 'stone_gold_15', tab: 'gold', qty: '×15',
      nameKey: 'shopP_stone_gold_15_n', descKey: 'shopP_stone_gold_15_d',
      icon: ICON.skillstone, price: { cur: 'gold', n: 6000 },
      limit: 2, period: 'daily', timeFmt: 'hms', grant: { skillstones: 15 }
    },
    {
      id: 'stone_gold_30', tab: 'gold', qty: '×30',
      nameKey: 'shopP_stone_gold_30_n', descKey: 'shopP_stone_gold_30_d',
      icon: ICON.skillstone, badge: 'best', price: { cur: 'gold', n: 11000 },
      limit: 2, period: 'weekly', timeFmt: 'weekly', grant: { skillstones: 30 }
    },
    {
      id: 'essence_fire_10', tab: 'gold', qty: '×10',
      nameKey: 'shopP_essence_fire_10_n', descKey: 'shopP_essence_fire_10_d',
      icon: ICON.elFire, price: { cur: 'gold', n: 12000 },
      limit: 2, period: 'daily', timeFmt: 'hms', grant: { essence_fire: 10 }
    },

    /* ══ 🎁 한정·특가 · 초보 한정판 (starter) — 배너 + 5장 ══ */
    {
      id: 'starter_adventurer', tab: 'starter', featured: true,
      nameKey: 'shopP_starter_adventurer_n', descKey: 'shopP_starter_adventurer_d',
      art: ICON.heroYukihime, price: { cur: 'gem', n: 1200 }, oldPrice: 3600,
      limit: 1, period: 'none', once: true, timeFmt: 'none',
      ribbon: 'limited', plaque: 'best',
      grant: { ticket_sr: 1, gold: 50000, energy: 60, equip_stone: 30, buff_xp2x_ms: 3600000 }
    },
    {
      id: 'starter_growth', tab: 'starter',
      nameKey: 'shopP_starter_growth_n', descKey: 'shopP_starter_growth_d',
      icon: ICON.equipstone, badge: 'best', price: { cur: 'gem', n: 900 },
      limit: 1, period: 'none', once: true, timeFmt: 'none',
      grant: { gold: 30000, skillstones: 40, equip_stone: 20 }
    },
    {
      id: 'starter_first_expedition', tab: 'starter',
      nameKey: 'shopP_starter_first_expedition_n', descKey: 'shopP_starter_first_expedition_d',
      icon: ICON.quest, badge: 'hot', price: { cur: 'gem', n: 300 },
      limit: 1, period: 'none', once: true, timeFmt: 'none',
      grant: { gold: 20000, energy: 40, equip_stone: 10, skillstones: 10 }
    },
    {
      id: 'daily_free_supply', tab: 'starter',
      nameKey: 'shopP_daily_free_supply_n', descKey: 'shopP_daily_free_supply_d',
      icon: ICON.attend, badge: 'best', price: { cur: 'free', n: 0 },
      limit: 1, period: 'daily', timeFmt: 'hms',
      grant: { gold: 10000, skillstones: 5, energy: 20 }
    },
    {
      id: 'starter_awaken_pack', tab: 'starter',
      nameKey: 'shopP_starter_awaken_pack_n', descKey: 'shopP_starter_awaken_pack_d',
      icon: ICON.elFire, badge: 'new', price: { cur: 'gold', n: 8000 },
      limit: 1, period: 'none', once: true, timeFmt: 'none',
      grant: { essence_fire: 20, skillstones: 10 }
    },
    {
      id: 'starter_gear_box', tab: 'starter',
      nameKey: 'shopP_starter_gear_box_n', descKey: 'shopP_starter_gear_box_d',
      icon: ICON.bag, badge: 'best', price: { cur: 'gold', n: 7000 },
      limit: 1, period: 'daily', timeFmt: 'hms',
      grant: { equip_stone: 20, skillstones: 15 }
    },

    /* ══ 🎁 한정·특가 · 스페셜 (special) ══ */
    {
      id: 'special_pickup_pack', tab: 'special',
      nameKey: 'shopP_special_pickup_pack_n', descKey: 'shopP_special_pickup_pack_d',
      icon: ICON.portraitYukihime, badge: 'best', price: { cur: 'gem', n: 4900 },
      limit: 1, period: 'limited', limitedMs: LIM_DAY, timeFmt: 'dhm',
      grant: { ticket_sr: 1, gems: 1500, skillstones: 50, essence_fire: 20, gold: 100000 }
    },
    {
      id: 'special_luck_pack', tab: 'special',
      nameKey: 'shopP_special_luck_pack_n', descKey: 'shopP_special_luck_pack_d',
      icon: ICON.buffDrop, badge: 'best', price: { cur: 'gold', n: 18000 },
      limit: 1, period: 'weekly', timeFmt: 'weekly',
      grant: { essence_fire: 30, skillstones: 20, buff_dropup_ms: 3600000 }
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

    /* ══ 🎁 한정·특가 · 마일리지 (mileage) — 젬 결제 10% 적립 ══ */
    {
      id: 'mile_skillstone', tab: 'mileage', qty: '×20',
      nameKey: 'shopP_mile_skillstone_n', descKey: 'shopP_mile_skillstone_d',
      icon: ICON.skillstone, price: { cur: 'mile', n: 300 },
      limit: 2, period: 'weekly', timeFmt: 'weekly', grant: { skillstones: 20 }
    },
    {
      id: 'mile_buff', tab: 'mileage', qty: '1H', buff: 'xp2x',
      nameKey: 'shopP_mile_buff_n', descKey: 'shopP_mile_buff_d',
      icon: ICON.buffXp, price: { cur: 'mile', n: 500 },
      limit: 1, period: 'weekly', timeFmt: 'weekly', grant: { buff_xp2x_ms: 3600000 }
    },
    {
      id: 'mile_essence', tab: 'mileage', qty: '×10',
      nameKey: 'shopP_mile_essence_n', descKey: 'shopP_mile_essence_d',
      icon: ICON.elFire, price: { cur: 'mile', n: 400 },
      limit: 1, period: 'weekly', timeFmt: 'weekly', grant: { essence_fire: 10 }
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
  let tab = 'gem_buff';
  let tickTimer = 0;
  let els = {};
  let adTimer = 0;
  let adTick = 0;
  let adProduct = null;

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
  /* adKey : 오늘의 일일 키('dYYYY-MM-DD', 05:00 리셋) · adExtraUsed : 오늘 광고로 추가 오픈한 횟수 (0~3)
     buffs : { xp2x: endMs, gold2x: endMs, dropUp: endMs } — 만료 시각(ms) 누적 저장 */
  function defaultState() { return { v: 1, counts: {}, inv: {}, mileage: 0, ends: {}, adKey: '', adExtraUsed: 0, buffs: {} }; }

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
    if (typeof raw.adKey === 'string') d.adKey = raw.adKey;
    if (typeof raw.adExtraUsed === 'number' && isFinite(raw.adExtraUsed)) d.adExtraUsed = Math.max(0, Math.floor(raw.adExtraUsed));
    if (raw.buffs && typeof raw.buffs === 'object') {
      Object.keys(raw.buffs).forEach(function (k) {
        if (!BUFFS[k]) return;
        const n = Number(raw.buffs[k]);
        if (isFinite(n) && n > 0) d.buffs[k] = Math.floor(n);
      });
    }
    return d;
  }

  function save() {
    try { global.localStorage.setItem(STORE_KEY, JSON.stringify(st)); } catch (e) { /* private mode */ }
  }

  function dayKey(now) { return 'd' + localYmd(now - RESET_HOUR * 3600000); }

  function pruneBuffs(now) {
    if (!st.buffs) { st.buffs = {}; return; }
    let dirty = false;
    Object.keys(st.buffs).forEach(function (k) {
      if (!BUFFS[k] || !(st.buffs[k] > now)) { delete st.buffs[k]; dirty = true; }
    });
    if (dirty) save();
  }

  function ensureEnds(now) {
    let dirty = false;
    PRODUCTS.forEach(function (p) {
      if (p.period === 'limited' && !st.ends[p.id]) {
        st.ends[p.id] = now + (p.limitedMs || LIM_DAY);
        dirty = true;
      }
    });
    /* 광고 추가 오픈(adExtraUsed)은 일일 05:00 리셋 — 날짜 키가 바뀌면 0으로 */
    const dk = dayKey(now);
    if (st.adKey !== dk) { st.adKey = dk; st.adExtraUsed = 0; dirty = true; }
    if (dirty) save();
    pruneBuffs(now);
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

  /* ── tickets (legacy save support — no ticket products are sold any more) ── */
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

  /* ── timed buffs ──────────────────────────────────────────────── */
  function addBuff(kind, ms) {
    ensureState();
    if (!BUFFS[kind]) return 0;
    ms = Math.max(0, Math.floor(Number(ms) || 0));
    if (!ms) return 0;
    const now = Date.now();
    const cur = (st.buffs[kind] && st.buffs[kind] > now) ? st.buffs[kind] : now;
    st.buffs[kind] = cur + ms;
    save();
    return st.buffs[kind];
  }
  /* 남은 ms (없으면 0) */
  function getBuffs() {
    ensureState();
    const now = Date.now();
    const out = {};
    Object.keys(BUFFS).forEach(function (k) {
      const e = st.buffs[k] || 0;
      out[k] = e > now ? (e - now) : 0;
    });
    return out;
  }
  /* 만료 시각(ms) — 활성 버프만 */
  function getBuffEnds() {
    ensureState();
    const now = Date.now();
    const out = {};
    Object.keys(BUFFS).forEach(function (k) {
      const e = st.buffs[k] || 0;
      if (e > now) out[k] = e;
    });
    return out;
  }
  function buffEndOf(kind) {
    ensureState();
    const e = st.buffs[kind] || 0;
    return e > Date.now() ? e : 0;
  }

  /* ── bag capacity (VeldrinEquip) ──────────────────────────────── */
  function bagBonus() { return (EQ && typeof EQ.getBagBonus === 'function') ? EQ.getBagBonus() : 0; }
  function bagCap() { return (EQ && typeof EQ.getCapacity === 'function') ? EQ.getCapacity() : 48; }
  function bagMax() { return (EQ && EQ.BAG_MAX_BONUS != null) ? EQ.BAG_MAX_BONUS : BAG_MAX_BONUS; }
  function bagAtCap() { return bagBonus() + BAG_STEP > bagMax(); }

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
    if (p.period === 'daily') return dayKey(now);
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

  /* ── limits · 광고 추가 오픈 ──────────────────────────────────── */
  function isUnlimited(p) { return p.limit == null; }
  function adUsed(now) {
    ensureState();
    if (st.adKey !== dayKey(now)) return 0;
    return Math.max(0, Math.floor(st.adExtraUsed || 0));
  }
  /* 오늘 허용된 총 구매 횟수 = 기본 한도 + 광고로 오픈한 횟수 (최대 기본 + adExtra) */
  function allowedCount(p, now) {
    if (isUnlimited(p)) return null;
    let lim = p.limit;
    if (p.adExtra) lim += Math.min(p.adExtra, adUsed(now));
    return lim;
  }
  function isDone(p, now) {
    if (isUnlimited(p)) return false;
    return ownedCount(p, now) >= allowedCount(p, now);
  }
  /* 광고 버튼 노출 조건: 기본+오픈 한도를 다 채웠고, 아직 광고 3회를 다 안 봤을 때 */
  function canWatchAd(p, now) {
    if (!p.adExtra || isUnlimited(p)) return false;
    return isDone(p, now) && adUsed(now) < p.adExtra;
  }

  /* ── purchase ─────────────────────────────────────────────────── */
  const DIRECT_GRANT = { gold: 1, gems: 1, energy: 1, skillstones: 1, buff_xp2x_ms: 1, buff_gold2x_ms: 1, buff_dropup_ms: 1, bag_slots: 1 };
  function applyGrant(g) {
    if (!g) return;
    if (g.gold) H.addGold(g.gold);
    if (g.gems) H.addGems(g.gems);
    if (g.energy && typeof H.addEnergy === 'function') H.addEnergy(g.energy);
    if (g.skillstones && SE && typeof SE.addStones === 'function') SE.addStones(g.skillstones);
    Object.keys(BUFF_GRANT).forEach(function (gk) { if (g[gk]) addBuff(BUFF_GRANT[gk], g[gk]); });
    if (g.bag_slots && EQ && typeof EQ.addBagSlots === 'function') EQ.addBagSlots(g.bag_slots);
    Object.keys(g).forEach(function (k) {
      if (DIRECT_GRANT[k]) return;
      st.inv[k] = (st.inv[k] || 0) + g[k];
    });
  }

  function buy(id) {
    const p = BY_ID[id];
    if (!p) return { ok: false, reason: 'missing' };
    if (adTimer) return { ok: false, reason: 'ad' };
    const now = Date.now();
    ensureEnds(now);
    if (isSoldOut(p, now)) { sfxBlocked(); toast(t('shopSoldOut')); return { ok: false, reason: 'ended' }; }
    if (p.bag && bagAtCap()) { sfxBlocked(); toast(t('shopBagCapMax', { max: bagMax() })); return { ok: false, reason: 'bagcap' }; }
    if (!isUnlimited(p) && ownedCount(p, now) >= allowedCount(p, now)) {
      sfxBlocked();
      if (canWatchAd(p, now)) return { ok: false, reason: 'needAd' };
      return { ok: false, reason: 'limit' };
    }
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
    } else if (cur === 'ad') {
      /* 버프 물약 3종 — 광고 보기 전용 (상점 버튼이 startAd로 흐른다) */
      return { ok: false, reason: 'needAd' };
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
    if (p.bag) {
      toast(t('shopBagExpanded', { n: p.grant.bag_slots, cap: bagCap() }));
    } else if (p.buff) {
      toast(t('shopBuffToast', { name: name, t: fmtRemain(buffEndOf(p.buff) - Date.now(), 'hms') }));
    } else {
      toast(earned > 0 ? t('shopBuyDoneMile', { name: name, n: fmtNum(earned) }) : t('shopBuyDone', { name: name }));
    }
    paintAll();
    const detail = { id: id, count: before + 1, earned: earned };
    if (p.buff) { detail.buff = p.buff; detail.buffEnd = buffEndOf(p.buff); }
    if (p.bag) { detail.bagCapacity = bagCap(); detail.bagBonus = bagBonus(); }
    try { document.dispatchEvent(new CustomEvent('veldrin:shop', { detail: detail })); } catch (e) { /* ignore */ }
    return Object.assign({ ok: true }, detail);
  }

  /* ── 광고 시뮬레이션 (웹 라이브는 광고 SDK 미연결 → 2초 체험 후 보상 지급) ──
     · gem_pouch_100 : 광고 보기 → 오늘 +1회 구매 오픈 (adExtraUsed)
     · 버프 물약 3종  : 광고 보기 → 버프 +1시간 즉시 누적 (획수 제한 없음) */
  function isAdBuff(p) { return !!(p && p.price && p.price.cur === 'ad'); }
  function startAd(id) {
    const p = BY_ID[id];
    if (!p || adTimer) return { ok: false, reason: 'ad' };
    const now = Date.now();
    ensureEnds(now);
    if (isAdBuff(p)) {
      if (isSoldOut(p, now)) { sfxBlocked(); return { ok: false, reason: 'ended' }; }
    } else {
      if (!p.adExtra) return { ok: false, reason: 'ad' };
      if (!canWatchAd(p, now)) { sfxBlocked(); return { ok: false, reason: 'limit' }; }
    }
    if (!els.ad) return { ok: false, reason: 'dom' };
    adProduct = id;
    els.adTitle.textContent = t('shopAdWatching');
    els.adSub.textContent = t('shopAdWait', { n: AD_SECONDS });
    els.adBar.style.transition = 'none';
    els.adBar.style.width = '0%';
    void els.adBar.offsetWidth;
    els.adBar.style.transition = 'width ' + AD_SECONDS + 's linear';
    els.adBar.style.width = '100%';
    els.ad.hidden = false;
    sfxClick();
    let left = AD_SECONDS;
    adTick = setInterval(function () {
      left -= 1;
      if (left > 0 && els.adSub) els.adSub.textContent = t('shopAdWait', { n: left });
    }, 1000);
    adTimer = setTimeout(finishAd, AD_SECONDS * 1000);
    return { ok: true, id: id, adBuff: isAdBuff(p) };
  }
  function finishAd() {
    clearTimeout(adTimer); clearInterval(adTick); adTimer = 0; adTick = 0;
    const id = adProduct; adProduct = null;
    if (els.ad) els.ad.hidden = true;
    if (!id) return;
    const p = BY_ID[id];
    const now = Date.now();
    ensureEnds(now);
    /* 광고 보기 버프 물약 → +1시간 (또는 상품 grant 분량) 즉시 누적 */
    if (isAdBuff(p)) {
      applyGrant(p.grant);
      save();
      sfxUpgrade();
      const name = t(p.nameKey);
      toast(t('shopBuffToast', { name: name, t: fmtRemain(buffEndOf(p.buff) - Date.now(), 'hms') }));
      paintAll();
      try {
        document.dispatchEvent(new CustomEvent('veldrin:shop', { detail: { id: id, ad: id, buff: p.buff, buffEnd: buffEndOf(p.buff) } }));
      } catch (e) { /* ignore */ }
      return;
    }
    const cap = p && p.adExtra ? p.adExtra : 0;
    if (st.adExtraUsed < cap) st.adExtraUsed += 1;
    save();
    sfxUpgrade();
    toast(t('shopAdToast'));
    paintAll();
    try {
      document.dispatchEvent(new CustomEvent('veldrin:shop', { detail: { ad: id, adExtraUsed: st.adExtraUsed } }));
    } catch (e) { /* ignore */ }
  }
  function cancelAd() {
    clearTimeout(adTimer); clearInterval(adTick); adTimer = 0; adTick = 0; adProduct = null;
    if (els.ad) els.ad.hidden = true;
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
    if (els.sub) {
      const key = SUBS[tab] || 'shopSub';
      els.sub.textContent = t(key);
    }
  }

  function paintCats() {
    if (!els.cats) return;
    let html = '';
    GROUPS.forEach(function (g) {
      const tabs = TABS.filter(function (tb) { return tb.group === g.id; });
      html += '<div class="shop-grp is-' + g.id + '">' +
        '<p class="grp-t"><img src="' + g.icon + '" alt="" draggable="false" decoding="async">' + esc(t(g.titleKey)) + '</p>' +
        '<p class="grp-b">' + esc(t(g.noteKey)) + '</p>' +
      '</div>';
      html += tabs.map(function (tb) {
        const on = tb.id === tab;
        return '<button class="shop-cat is-' + g.id + (on ? ' is-active' : '') + '" type="button" role="tab" data-shop-tab="' + tb.id + '" aria-selected="' + (on ? 'true' : 'false') + '">' +
          '<img src="' + tb.icon + '" alt="" draggable="false" decoding="async">' +
          '<span>' + esc(t(tb.label)) + '</span><i>' + tabCount(tb.id) + '</i></button>';
      }).join('');
    });
    els.cats.innerHTML = html;
  }

  /* active timed-buff chips (상점 상단 배지 · 남은 시간 카운트다운은 tick()이 갱신) */
  function paintBuffs() {
    if (!els.buffs) return;
    const now = Date.now();
    const active = [];
    Object.keys(BUFFS).forEach(function (k) {
      const e = (st.buffs && st.buffs[k]) || 0;
      if (e > now) active.push({ kind: k, end: e });
    });
    if (!active.length) { els.buffs.hidden = true; els.buffs.innerHTML = ''; return; }
    els.buffs.hidden = false;
    els.buffs.innerHTML = active.map(function (b) {
      const d = BUFFS[b.kind];
      return '<span class="shop-buff-chip is-' + b.kind + '">' +
        '<img src="' + d.icon + '" alt="" draggable="false" decoding="async">' +
        '<b>' + esc(t(d.labelKey)) + '</b>' +
        '<i data-cd="' + b.end + '" data-fmt="hms">' + esc(fmtRemain(b.end - now, 'hms')) + '</i>' +
      '</span>';
    }).join('');
  }

  function paintRailNote() {
    if (!els.railNote) return;
    let lines;
    if (tab === 'mileage') {
      lines = [t('shopMileageHeld', { n: fmtNum(st.mileage) }), t('shopMileageRate')];
    } else if (tab === 'gem_buff') {
      lines = [t('shopRailBuff1'), t('shopRailBuff2')];
    } else if (tab === 'gem_goods') {
      lines = [t('shopUnlimited'), t('shopMileageRate')];
    } else if (tab === 'gold') {
      lines = [t('shopRailGold1'), t('shopRailGold2')];
    } else if (tab === 'starter') {
      lines = [t('shopOnceOnly'), t('shopRailNote1')];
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
    if (p.buff && p.price && p.price.cur === 'ad') {
      const end = (st.buffs && st.buffs[p.buff]) || 0;
      if (end > now) return '<span class="c-unlim c-active">' + esc(t('shopBuffRemain')) + ' <b data-cd="' + end + '" data-fmt="hms">' + esc(fmtRemain(end - now, 'hms')) + '</b></span>';
      return '<span class="c-unlim">' + esc(t('shopAdBuffLimit')) + '</span>';
    }
    if (p.bag) {
      return '<span class="c-unlim">' + esc(t('shopBagLine', { cap: bagCap(), bonus: bagBonus(), max: bagMax() })) + '</span>';
    }
    if (isUnlimited(p)) return '<span class="c-unlim">' + esc(t('shopUnlimited')) + '</span>';
    let tail;
    if (p.period === 'none') tail = esc(t(p.once ? 'shopOnceOnly' : 'shopAlways'));
    else if (p.timeFmt === 'today') tail = esc(t('shopTodayOnly'));
    else if (p.timeFmt === 'weekly') tail = esc(t('shopWeeklyOnly'));
    else tail = esc(t('shopTimeLeft')) + ' ' + countdownHtml(p, now);
    return esc(t('shopBought')) + ' <span>' + owned + '/' + allowedCount(p, now) + '</span><i>·</i>' + tail;
  }

  function buyButtonHtml(p, now) {
    if (p.bag && bagAtCap()) {
      return '<button class="shop-price-btn is-done" type="button" disabled>' + esc(t('shopBagDone')) + '</button>';
    }
    const owned = ownedCount(p, now);
    const sold = isSoldOut(p, now);
    const done = isDone(p, now);
    const cur = p.price.cur;
    const curLabel = cur === 'gold' ? t('lobbyGold') : (cur === 'gem' ? t('lobbyGems') : (cur === 'mile' ? t('shopMileageLabel') : t('shopFree')));
    const curIco = cur === 'gold' ? ICON.gold : (cur === 'gem' ? ICON.gem : (cur === 'mile' ? ICON.ranking : ICON.attend));
    const curCls = cur === 'gem' ? ' ruby' : (cur === 'mile' ? ' mile' : (cur === 'free' ? ' free' : ''));
    if (sold) return '<button class="shop-price-btn is-done" type="button" disabled>' + esc(t('shopEnded')) + '</button>';
    if (cur === 'ad') {
      /* 버프 물약 3종 — 보상형 광고 보기 (+1시간) · 횟수 제한 없음 */
      const lbl = t('shopAdBuffBtn');
      return '<button class="shop-price-btn is-ad" type="button" data-shop-ad="' + p.id + '" aria-label="' + esc(t(p.nameKey) + ' ' + lbl) + '">' +
        '<span>' + esc(lbl) + '</span></button>';
    }
    if (done) {
      if (canWatchAd(p, now)) {
        const left = p.adExtra - adUsed(now);
        return '<button class="shop-price-btn is-ad" type="button" data-shop-ad="' + p.id + '" aria-label="' + esc(t('shopAdAria')) + '">' + esc(t('shopAdBtn', { n: left, max: p.adExtra })) + '</button>';
      }
      return '<button class="shop-price-btn is-done" type="button" disabled>' + esc(t(p.adExtra ? 'shopDailyDone' : 'shopDone')) + '</button>';
    }
    if (cur === 'free') {
      return '<button class="shop-price-btn free" type="button" data-shop-buy="' + p.id + '" aria-label="' + esc(t(p.nameKey) + ' ' + t('shopFree')) + '">' +
        '<img src="' + curIco + '" alt="" draggable="false" decoding="async"><span>' + esc(curLabel) + '</span></button>';
    }
    return '<button class="shop-price-btn' + curCls + '" type="button" data-shop-buy="' + p.id + '" aria-label="' + esc(t(p.nameKey) + ' ' + fmtNum(p.price.n) + ' ' + curLabel) + '">' +
      '<img src="' + curIco + '" alt="" draggable="false" decoding="async"><span>' + esc(curLabel) + '</span>' + fmtNum(p.price.n) + '</button>';
  }

  function cardHtml(p) {
    const now = Date.now();
    const owned = ownedCount(p, now);
    const cls = 'shop-card' + (isUnlimited(p) ? ' is-unlim' : ' is-lim');
    return '<article class="' + cls + '" data-product="' + p.id + '">' +
      '<div class="c-top">' +
        '<div class="slot"><img class="fr" src="' + ICON.frame + '" alt="" draggable="false" decoding="async"><img class="ic" src="' + esc(p.icon) + '" alt="" draggable="false" decoding="async">' + (p.qty ? '<span class="qty">' + esc(p.qty) + '</span>' : '') + '</div>' +
        '<div class="c-mid">' +
          '<div class="c-topline"><span class="c-name">' + esc(t(p.nameKey)) + '</span>' + badgeHtml(p) + '</div>' +
          '<p class="c-sub">' + esc(t(p.descKey)) + '</p>' +
          '<p class="c-lim">' + limHtml(p, owned, now) + '</p>' +
        '</div>' +
      '</div>' + buyButtonHtml(p, now) +
    '</article>';
  }

  /* 초보 한정판 배너 (기존) */
  function paintStarterBanner(p) {
    if (!els.banner) return;
    const now = Date.now();
    const owned = ownedCount(p, now);
    const sold = isSoldOut(p, now);
    const done = isDone(p, now);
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

  /* 🪙 골드 상점 — 골드 → 젬 환전 배너: 기본 일일 2회 + 광고 보기 3회 (하루 최대 5회) */
  function paintExchangeBanner(p) {
    if (!els.banner) return;
    const now = Date.now();
    const owned = ownedCount(p, now);
    const allow = allowedCount(p, now);
    const ad = adUsed(now);
    const done = isDone(p, now);
    const baseShown = Math.min(owned, p.limit);
    let cta;
    if (!done) {
      cta = '<button class="shop-cta" type="button" data-shop-buy="' + p.id + '">' + esc(t('shopBuyBtn')) + '</button>';
    } else if (canWatchAd(p, now)) {
      const left = p.adExtra - ad;
      cta = '<button class="shop-cta is-ad" type="button" data-shop-ad="' + p.id + '" aria-label="' + esc(t('shopAdAria')) + '">' + esc(t('shopAdBtn', { n: left, max: p.adExtra })) + '</button>';
    } else {
      cta = '<button class="shop-cta is-done" type="button" disabled>' + esc(t('shopDailyDone')) + '</button>';
    }
    const counts = esc(t('shopBaseLine', { a: baseShown, b: p.limit })) + ' <i>·</i> ' + esc(t('shopAdLine', { n: ad, max: p.adExtra }));
    els.banner.innerHTML =
      '<div class="b-art"><img src="' + ICON.gem + '" alt="" draggable="false" decoding="async"></div>' +
      '<div class="b-info">' +
        '<div class="b-badges">' +
          '<span class="ribbon">' + esc(t('shopGroupGold')) + '</span>' +
          '<span class="plaque">' + esc(t('shopBadgeExchange')) + '</span>' +
          '<span class="timer"><img src="' + ICON.attend + '" alt="" draggable="false" decoding="async">' + esc(t('shopTimeLeft')) + ' ' + countdownHtml(p, now) + '</span>' +
        '</div>' +
        '<h2 class="b-title shop-gold-txt">' + esc(t(p.nameKey)) + '</h2>' +
        '<p class="b-desc">' + esc(t('shopExchangeDesc')) + '</p>' +
      '</div>' +
      '<div class="b-buy">' +
        '<div class="b-lim">' + counts + '</div>' +
        '<div class="b-price"><img src="' + ICON.gold + '" alt="" draggable="false" decoding="async">' + fmtNum(p.price.n) + '</div>' +
        cta +
      '</div>';
    els.banner.setAttribute('data-owned', String(owned));
    els.banner.setAttribute('data-allow', String(allow));
  }

  function bannerFor() {
    if (tab === 'starter') return BY_ID.starter_adventurer;
    if (tab === 'gold') return BY_ID.gem_pouch_100;
    return null;
  }

  function paintBand() {
    if (!els.band) return;
    const tb = TABS.filter(function (x) { return x.id === tab; })[0];
    let cls = '', titleKey = '', badgeKey = '', noteKey = '';
    if (tb && tb.group === 'gem') {
      cls = 'is-gem'; titleKey = 'shopGroupGem'; badgeKey = 'shopGroupGemBadge'; noteKey = (tab === 'gem_buff') ? 'shopBandBuffNote' : 'shopBandGemNote';
    } else if (tab === 'special' || tab === 'mileage') {
      cls = 'is-limited'; titleKey = 'shopGroupLimited'; badgeKey = 'shopBandLimitedBadge'; noteKey = 'shopBandLimitedNote';
    }
    if (!cls) { els.band.hidden = true; els.band.innerHTML = ''; return; }
    els.band.hidden = false;
    els.band.className = 'shop-band ' + cls;
    const ico = cls === 'is-gem' ? ICON.gem : ICON.bag;
    els.band.innerHTML = '<img class="sb-ic" src="' + ico + '" alt="" draggable="false" decoding="async">' +
      '<b class="sb-title">' + esc(t(titleKey)) + '</b>' +
      '<span class="sb-badge">' + esc(t(badgeKey)) + '</span>' +
      '<span class="sb-note">' + esc(t(noteKey)) + '</span>';
  }

  function paintMain() {
    paintBuffs();
    const bp = bannerFor();
    if (els.banner) {
      els.banner.hidden = !bp;
      els.banner.classList.toggle('is-exchange', !!(bp && bp.exchange));
      if (bp) paintBanner(bp);
    }
    paintBand();
    if (!els.grid) return;
    const list = PRODUCTS.filter(function (p) { return p.tab === tab && !p.featured; });
    els.grid.innerHTML = list.map(cardHtml).join('');
    els.grid.classList.toggle('is-dense', list.length > 6);
    els.grid.classList.toggle('is-gold', tab === 'gold');
    els.grid.scrollTop = 0;
  }

  function paintBanner(p) {
    if (!p) return;
    if (p.exchange) paintExchangeBanner(p); else paintStarterBanner(p);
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
      cancelAd();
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
    tab = TABS.some(function (tb) { return tb.id === whichTab; }) ? whichTab : 'gem_buff';
    isOpen = true;
    paintAll();
    showModal('modalShop');
    startTick();
  }
  function close(silent) {
    if (!isOpen) return;
    cancelAd();
    isOpen = false;
    stopTick();
    hideModal('modalShop');
    if (!silent) sfxBack();
  }
  function setTab(id) {
    if (!TABS.some(function (tb) { return tb.id === id; })) return;
    if (adTimer) return;
    tab = id;
    paintAll();
  }

  function bind() {
    if (bound) return;
    bound = true;
    els.modal.addEventListener('click', function (e) {
      const tgt = e.target;
      if (!tgt || !tgt.closest) return;
      if (adTimer) return;                        // 광고 재생 중에는 다른 조작 잠금
      const buyBtn = tgt.closest('[data-shop-buy]');
      if (buyBtn) { sfxClick(); buy(buyBtn.getAttribute('data-shop-buy')); return; }
      const adBtn = tgt.closest('[data-shop-ad]');
      if (adBtn) { startAd(adBtn.getAttribute('data-shop-ad')); return; }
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
        if (adTimer) { cancelAd(); return; }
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
      buffs: $('shopBuffs'),
      band: $('shopBand'), banner: $('shopBanner'), grid: $('shopGrid'),
      sub: $('shopSub'),
      ad: $('shopAd'), adTitle: $('shopAdTitle'), adSub: $('shopAdSub'), adBar: $('shopAdBar'),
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
    AD_SECONDS: AD_SECONDS,
    BAG_STEP: BAG_STEP,
    BAG_MAX_BONUS: BAG_MAX_BONUS,
    BUFFS: BUFFS,
    GROUPS: GROUPS,
    TABS: TABS,
    PRODUCTS: PRODUCTS,
    open: open,
    close: close,
    init: init,
    setTab: setTab,
    buy: buy,
    startAd: startAd,
    paintAll: paintAll,
    refresh: function () { if (isOpen) paintAll(); },
    getTicket: getTicket,
    useTicket: useTicket,
    getBuffs: getBuffs,
    getBuffEnds: getBuffEnds,
    addBuff: addBuff,
    get tab() { return tab; },
    get isOpen() { return isOpen; },
    get isAdPlaying() { return !!adTimer; },
    getMileage: function () { return st.mileage; },
    getInventory: function () { return Object.assign({}, st.inv); },
    getPurchased: function (id) { const p = BY_ID[id]; return p ? ownedCount(p, Date.now()) : 0; },
    getAllowed: function (id) { const p = BY_ID[id]; return p ? allowedCount(p, Date.now()) : null; },
    getAdUsed: function () { ensureState(); ensureEnds(Date.now()); return adUsed(Date.now()); },
    getState: function () { return JSON.parse(JSON.stringify(st)); },
    _fmtRemain: fmtRemain
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(window);
