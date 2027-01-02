/* ═══════════════════════════════════════════════════════════════
   VELDRIN KNIGHTS — STEP 0.18 EQUIPMENT (장비 8 + 유물 1 = 9 SLOTS)

   • 9 equip slots per hero:
       weapon · helm · chest · arms · boots · ring1 · ring2 · neck · relic
   • Item pool built from UI 544 icons already shipped (assets/ui/pack544/equip)
     — ZERO new AI image generation.
   • Live stat bonuses (ATK / DEF / HP → Combat Power) feed Hero Detail,
     Roster, Formation and Lobby through VeldrinHeroes.getHeroPower().
   • Gear Summon (Gems):  1회 200 / 10회 1,800  (UR 0.5 / SSR 4.5 / SR 20 / R 35 / N 40%)
   • Relic Summon (Gold): 1회 1,000 / 10회 9,000  (UR 0.5 / SSR 4.5 / SR 20 / R 35 / N 40%)
   • Gold Market (100% free Gold pricing, no price caps, no gems, no 1:1 gifting)
   • Hero trade (Gold): SSR · UR hero spare copies only (SR and below locked)
   • Persistence: localStorage veldrin.equip.v1
   ═══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const H = global.VeldrinHeroes;
  const I18n = global.VeldrinI18n;

  const STORE_KEY = 'veldrin.equip.v1';
  const CAPACITY = 48;
  const BAG_MAX_BONUS = 100;          // 가방 확장권(+10칸) 상한 — 기본 48 + 최대 100 = 148칸
  const RARITIES = ['UR', 'SSR', 'SR', 'R', 'N'];
  const RANK = { N: 1, R: 2, SR: 3, SSR: 4, UR: 5 };
  const RELIC_COST = { 1: 1000, 10: 9000 };
  const RELIC_RATES = { UR: 0.005, SSR: 0.045, SR: 0.20, R: 0.35, N: 0.40 };
  const GEAR_COST = { 1: 200, 10: 1800 };
  const GEAR_RATES = { UR: 0.005, SSR: 0.045, SR: 0.20, R: 0.35, N: 0.40 };
  const GOLD_REFILL = 10000;
  const HERO_TRADE_RARITIES = ['SSR', 'UR'];
  /* seeded NPC hero offers (Gold) — SSR · UR only. Deterministic ids so
     re-opening never duplicates them; removed listings stay removed. */
  const HERO_MARKET_SEED = [
    { id: 'hnpc_aoi',  heroId: 'char_04',  price: 16000 },
    { id: 'hnpc_ignis', heroId: 'char_30', price: 19000 },
    { id: 'hnpc_raven', heroId: 'char_05', price: 22000 },
    { id: 'hnpc_elara', heroId: 'char_18', price: 24000 },
    { id: 'hnpc_kael', heroId: 'char_03',  price: 88000 },
    { id: 'hnpc_serena', heroId: 'char_27', price: 96000 }
  ];

  /* ── slot metadata ───────────────────────────────────────────── */
  const SLOTS = ['weapon', 'helm', 'chest', 'arms', 'boots', 'ring1', 'ring2', 'neck', 'relic'];
  const SLOT_META = {
    weapon: { part: 'weapon', label: 'equipSlotWeapon', tile: 'equipTileWeapon' },
    helm:   { part: 'helm',   label: 'equipSlotHelm',   tile: 'equipTileHelm' },
    chest:  { part: 'chest',  label: 'equipSlotChest',  tile: 'equipTileChest' },
    arms:   { part: 'arms',   label: 'equipSlotArms',   tile: 'equipTileArms' },
    boots:  { part: 'boots',  label: 'equipSlotBoots',  tile: 'equipTileBoots' },
    ring1:  { part: 'ring',   label: 'equipSlotRing1',  tile: 'equipTileRing1' },
    ring2:  { part: 'ring',   label: 'equipSlotRing2',  tile: 'equipTileRing2' },
    neck:   { part: 'neck',   label: 'equipSlotNeck',   tile: 'equipTileNeck' },
    relic:  { part: 'relic',  label: 'equipSlotRelic',  tile: 'equipTileRelic' }
  };
  const PART_GROUP = {
    weapon: 'weapon', helm: 'armor', chest: 'armor', arms: 'armor', boots: 'armor',
    ring: 'accessory', neck: 'accessory', relic: 'relic'
  };
  const PART_LABEL = {
    weapon: 'equipSlotWeapon', helm: 'equipSlotHelm', chest: 'equipSlotChest',
    arms: 'equipSlotArms', boots: 'equipSlotBoots', ring: 'equipSlotRing1',
    neck: 'equipSlotNeck', relic: 'equipSlotRelic'
  };

  /* ── stat tables by part group + rarity ──────────────────────── */
  const STAT_TABLE = {
    weapon: {
      N: { atk: 30, def: 4, hp: 40 }, R: { atk: 65, def: 8, hp: 80 },
      SR: { atk: 120, def: 14, hp: 150 }, SSR: { atk: 200, def: 22, hp: 240 },
      UR: { atk: 320, def: 34, hp: 380 }
    },
    armor: {
      N: { atk: 4, def: 22, hp: 90 }, R: { atk: 8, def: 45, hp: 180 },
      SR: { atk: 14, def: 80, hp: 320 }, SSR: { atk: 22, def: 130, hp: 520 },
      UR: { atk: 34, def: 210, hp: 820 }
    },
    accessory: {
      N: { atk: 12, def: 8, hp: 60 }, R: { atk: 26, def: 18, hp: 120 },
      SR: { atk: 48, def: 32, hp: 220 }, SSR: { atk: 80, def: 52, hp: 360 },
      UR: { atk: 128, def: 84, hp: 560 }
    },
    relic: {
      N: { atk: 20, def: 10, hp: 100 }, R: { atk: 40, def: 22, hp: 200 },
      SR: { atk: 75, def: 40, hp: 360 }, SSR: { atk: 125, def: 68, hp: 580 },
      UR: { atk: 200, def: 110, hp: 900 }
    }
  };

  /* ── item templates (icon = reused UI 544 asset) ─────────────── */
  const ICON = 'assets/ui/pack544/equip/eq_';
  function gearTpl(part, rarity, iconNo, ko, en, ja, tw) {
    return { type: 'gear', part: part, rarity: rarity, icon: ICON + iconNo + '.webp',
      name: { ko: ko, en: en, ja: ja, tw: tw } };
  }
  function relicTpl(rarity, iconNo, ko, en, ja, tw) {
    return { type: 'relic', part: 'relic', rarity: rarity, icon: ICON + iconNo + '.webp',
      name: { ko: ko, en: en, ja: ja, tw: tw } };
  }

  const GEAR_TPL = {
    weapon: {
      N: gearTpl('weapon', 'N', 193, '낡은 철검', 'Rusty Iron Blade', '錆びた鉄剣', '生鏽鐵劍'),
      R: [
        gearTpl('weapon', 'R', 193, '푸른 강철검', 'Azure Steel Sword', '蒼鋼の剣', '蒼鋼劍'),
        gearTpl('weapon', 'R', 197, '바람의 단검', 'Gale Dagger', '風の短剣', '疾風短劍'),
        gearTpl('weapon', 'R', 199, '산호 창', 'Coral Spear', '珊瑚の槍', '珊瑚長槍')
      ],
      SR: [
        gearTpl('weapon', 'SR', 193, '월광의 장검', 'Moonlight Greatsword', '月光の大剣', '月光大劍'),
        gearTpl('weapon', 'SR', 198, '화염의 도끼', 'Flame Axe', '炎の斧', '烈焰戰斧'),
        gearTpl('weapon', 'SR', 196, '성자의 지팡이', 'Sage Staff', '聖者の杖', '賢者法杖')
      ],
      SSR: [
        gearTpl('weapon', 'SSR', 193, '성광의 성검', 'Sacred Dawnblade', '聖光の聖剣', '聖光聖劍'),
        gearTpl('weapon', 'SSR', 195, '폭풍의 장궁', 'Storm Longbow', '嵐の長弓', '風暴長弓')
      ],
      UR: [ gearTpl('weapon', 'UR', 193, '용맥의 왕검', 'Dragonvein Kingsblade', '竜脈の王剣', '龍脈王劍') ]
    },
    helm: {
      N: gearTpl('helm', 'N', 204, '가죽 모자', 'Leather Cap', '革帽子', '皮革帽'),
      R: [ gearTpl('helm', 'R', 204, '견고한 투구', 'Sturdy Helm', '頑丈な兜', '堅固頭盔') ],
      SR: [ gearTpl('helm', 'SR', 204, '성기사의 투구', 'Holy Knight Helm', '聖騎士の兜', '聖騎士頭盔') ],
      SSR: [ gearTpl('helm', 'SSR', 204, '용기사의 투구', 'Dragon Knight Helm', '竜騎士の兜', '龍騎士頭盔') ],
      UR: [ gearTpl('helm', 'UR', 204, '천상의 왕관', 'Celestial Crown', '天上の王冠', '天界王冠') ]
    },
    chest: {
      N: gearTpl('chest', 'N', 203, '천 옷', 'Cloth Tunic', '布の服', '布衣'),
      R: [ gearTpl('chest', 'R', 203, '강철 흉갑', 'Steel Cuirass', '鋼の胸甲', '鋼鐵胸甲') ],
      SR: [ gearTpl('chest', 'SR', 203, '성기사의 흉갑', 'Holy Knight Plate', '聖騎士の鎧', '聖騎士鎧甲') ],
      SSR: [ gearTpl('chest', 'SSR', 203, '용린 갑옷', 'Dragon Scale Armor', '竜鱗の鎧', '龍鱗鎧甲') ],
      UR: [ gearTpl('chest', 'UR', 203, '황금 성갑', 'Golden Aegis', '黄金の聖鎧', '黃金聖鎧') ]
    },
    arms: {
      N: gearTpl('arms', 'N', 205, '가죽 장갑', 'Leather Gloves', '革手袋', '皮革手套'),
      R: [ gearTpl('arms', 'R', 205, '강철 건틀릿', 'Steel Gauntlets', '鋼の籠手', '鋼鐵護手') ],
      SR: [ gearTpl('arms', 'SR', 205, '성기사의 장갑', 'Holy Knight Gauntlets', '聖騎士の籠手', '聖騎士護手') ],
      SSR: [ gearTpl('arms', 'SSR', 205, '용의 발톱', 'Dragon Talons', '竜の鉤爪', '龍之利爪') ],
      UR: [ gearTpl('arms', 'UR', 205, '천상의 장갑', 'Celestial Gauntlets', '天上の籠手', '天界護手') ]
    },
    boots: {
      N: gearTpl('boots', 'N', 206, '여행자 부츠', 'Traveler Boots', '旅人のブーツ', '旅人靴'),
      R: [ gearTpl('boots', 'R', 206, '질풍의 부츠', 'Gale Boots', '疾風のブーツ', '疾風靴') ],
      SR: [ gearTpl('boots', 'SR', 206, '성기사의 부츠', 'Holy Knight Sabatons', '聖騎士のブーツ', '聖騎士戰靴') ],
      SSR: [ gearTpl('boots', 'SSR', 206, '용족의 장화', 'Dragonkin Boots', '竜族の長靴', '龍族長靴') ],
      UR: [ gearTpl('boots', 'UR', 206, '천상의 부츠', 'Celestial Greaves', '天上のブーツ', '天界戰靴') ]
    },
    ring: {
      N: gearTpl('ring', 'N', 207, '구리 반지', 'Copper Ring', '銅の指輪', '銅戒指'),
      R: [ gearTpl('ring', 'R', 207, '여명의 반지', 'Dawn Ring', '暁の指輪', '黎明戒指') ],
      SR: [ gearTpl('ring', 'SR', 207, '현자의 반지', 'Sage Ring', '賢者の指輪', '賢者戒指') ],
      SSR: [ gearTpl('ring', 'SSR', 207, '성휘의 반지', 'Radiance Ring', '聖輝の指輪', '聖輝戒指') ],
      UR: [ gearTpl('ring', 'UR', 207, '영원의 반지', 'Eternal Ring', '永遠の指輪', '永恆戒指') ]
    },
    neck: {
      N: gearTpl('neck', 'N', 208, '뼈 목걸이', 'Bone Necklace', '骨の首飾り', '骨項鍊'),
      R: [ gearTpl('neck', 'R', 208, '수호의 목걸이', 'Guardian Necklace', '守護の首飾り', '守護項鍊') ],
      SR: [ gearTpl('neck', 'SR', 208, '별빛 목걸이', 'Starlight Necklace', '星光の首飾り', '星光項鍊') ],
      SSR: [ gearTpl('neck', 'SSR', 208, '성역의 목걸이', 'Sanctuary Necklace', '聖域の首飾り', '聖域項鍊') ],
      UR: [ gearTpl('neck', 'UR', 208, '천상의 목걸이', 'Celestial Necklace', '天上の首飾り', '天界項鍊') ]
    }
  };

  const RELIC_POOL = {
    UR: [
      relicTpl('UR', 485, '태초의 별', 'Primordial Star', '原初の星', '原初之星'),
      relicTpl('UR', 470, '용신의 심장', 'Dragonheart Core', '竜神の心臓', '龍神之心')
    ],
    SSR: [
      relicTpl('SSR', 440, '월광의 성배', 'Moonlit Chalice', '月光の聖杯', '月光聖杯'),
      relicTpl('SSR', 466, '폭풍의 눈', 'Eye of the Storm', '嵐の目', '風暴之眼'),
      relicTpl('SSR', 471, '불멸의 룬', 'Immortal Rune', '不滅のルーン', '不朽符文')
    ],
    SR: [
      relicTpl('SR', 468, '불꽃의 심장', 'Ember Heart', '焔の心臓', '烈焰之心'),
      relicTpl('SR', 230, '서리의 결정', 'Frost Crystal', '霜の結晶', '霜之結晶'),
      relicTpl('SR', 467, '바람의 수정', 'Wind Crystal', '風の水晶', '風之水晶'),
      relicTpl('SR', 483, '대지의 인장', 'Earth Sigil', '大地の刻印', '大地印記'),
      relicTpl('SR', 473, '여명의 보주', 'Dawn Orb', '暁の宝珠', '黎明寶珠')
    ],
    R: [
      relicTpl('R', 214, '빛나는 수정', 'Radiant Crystal', '光る水晶', '閃耀水晶'),
      relicTpl('R', 439, '별의 파편', 'Star Shard', '星のかけら', '星辰碎片'),
      relicTpl('R', 469, '나비의 보주', 'Butterfly Orb', '蝶の宝珠', '蝶之寶珠'),
      relicTpl('R', 201, '고대의 마도서', 'Ancient Grimoire', '古代の魔導書', '古代魔導書'),
      relicTpl('R', 118, '작은 태양석', 'Sunstone', '小さな太陽石', '小太陽石'),
      relicTpl('R', 127, '수호의 부적', 'Ward Charm', '守護のお守り', '守護護符')
    ],
    N: [
      relicTpl('N', 230, '빛나는 조약돌', 'Glimmer Pebble', '光る小石', '閃光小石'),
      relicTpl('N', 475, '은빛 파편', 'Silver Shard', '銀のかけら', '銀色碎片'),
      relicTpl('N', 483, '이끼 낀 돌', 'Mossy Stone', '苔むした石', '青苔石'),
      relicTpl('N', 443, '고대의 룬 조각', 'Ancient Rune Chip', '古代ルーンの欠片', '古代符文碎片'),
      relicTpl('N', 446, '푸른 마법진', 'Azure Sigil', '蒼の魔法陣', '蒼藍法陣'),
      relicTpl('N', 139, '천사의 깃털', 'Angel Feather', '天使の羽根', '天使羽毛')
    ]
  };

  /* ── gear pool (장비 소환) — every weapon/armor/accessory template
     grouped by rarity so a gem gear pull can roll a full set ─────── */
  const GEAR_POOL = (function () {
    const out = { UR: [], SSR: [], SR: [], R: [], N: [] };
    ['weapon', 'helm', 'chest', 'arms', 'boots', 'ring', 'neck'].forEach(function (part) {
      const byR = GEAR_TPL[part] || {};
      RARITIES.forEach(function (r) {
        const v = byR[r];
        if (!v) return;
        (Array.isArray(v) ? v : [v]).forEach(function (tpl) { out[r].push(tpl); });
      });
    });
    return out;
  })();

  const STARTER = [
    ['weapon', 'R', 193, '푸른 강철검', 'Azure Steel Sword', '蒼鋼の剣', '蒼鋼劍'],
    ['weapon', 'N', 193, '낡은 철검', 'Rusty Iron Blade', '錆びた鉄剣', '生鏽鐵劍'],
    ['helm', 'N', 204, '가죽 모자', 'Leather Cap', '革帽子', '皮革帽'],
    ['chest', 'N', 203, '천 옷', 'Cloth Tunic', '布の服', '布衣'],
    ['boots', 'N', 206, '여행자 부츠', 'Traveler Boots', '旅人のブーツ', '旅人靴'],
    ['ring', 'R', 207, '여명의 반지', 'Dawn Ring', '暁の指輪', '黎明戒指'],
    ['neck', 'N', 208, '뼈 목걸이', 'Bone Necklace', '骨の首飾り', '骨項鍊'],
    ['relic', 'R', 214, '빛나는 수정', 'Radiant Crystal', '光る水晶', '閃耀水晶']
  ];

  const MARKET_SEED = [
    ['weapon', 'SR', 193, '월광의 장검', 'Moonlight Greatsword', '月光の大剣', '月光大劍', 3800],
    ['helm', 'SSR', 204, '용기사의 투구', 'Dragon Knight Helm', '竜騎士の兜', '龍騎士頭盔', 4200],
    ['chest', 'SR', 203, '성기사의 흉갑', 'Holy Knight Plate', '聖騎士の鎧', '聖騎士鎧甲', 3200],
    ['arms', 'R', 205, '강철 건틀릿', 'Steel Gauntlets', '鋼の籠手', '鋼鐵護手', 950],
    ['boots', 'R', 206, '질풍의 부츠', 'Gale Boots', '疾風のブーツ', '疾風靴', 900],
    ['ring', 'SR', 207, '현자의 반지', 'Sage Ring', '賢者の指輪', '賢者戒指', 2400],
    ['neck', 'R', 208, '수호의 목걸이', 'Guardian Necklace', '守護の首飾り', '守護項鍊', 1100],
    ['weapon', 'R', 197, '바람의 단검', 'Gale Dagger', '風の短剣', '疾風短劍', 1200],
    ['relic', 'SR', 468, '불꽃의 심장', 'Ember Heart', '焔の心臓', '烈焰之心', 2600]
  ];

  /* ── helpers ─────────────────────────────────────────────────── */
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
  function pick(map, lg) {
    if (!map) return '';
    const L = lg || lang();
    return map[L] || map.en || map.ko || '';
  }
  function randomUid() {
    return 'it_' + Date.now().toString(36) + '_' + Math.floor(Math.random() * 1e9).toString(36);
  }
  function powerOf(atk, def, hp) { return Math.round(atk * 2 + def * 2 + hp * 0.5); }

  function makeItem(tpl) {
    const grp = PART_GROUP[tpl.part] || 'weapon';
    const st = STAT_TABLE[grp][tpl.rarity] || STAT_TABLE[grp].N;
    return {
      uid: randomUid(),
      type: tpl.type || (tpl.part === 'relic' ? 'relic' : 'gear'),
      part: tpl.part,
      slot: null,
      rarity: tpl.rarity,
      name: { ko: tpl.name.ko, en: tpl.name.en, ja: tpl.name.ja, tw: tpl.name.tw },
      icon: tpl.icon,
      atk: st.atk, def: st.def, hp: st.hp,
      power: powerOf(st.atk, st.def, st.hp),
      tradeable: true,
      equippedBy: null
    };
  }

  function starterItem(spec) {
    return makeItem(gearTpl(spec[0], spec[1], spec[2], spec[3], spec[4], spec[5], spec[6]));
  }

  function heroTradable(heroId) {
    return !!(H && typeof H.getHero === 'function' && H.getHero(heroId) && HERO_TRADE_RARITIES.indexOf(H.rarityOf(heroId)) >= 0);
  }
  function heroListingRecord(heroId, price, extra) {
    return Object.assign({ id: 'h_' + Date.now().toString(36) + '_' + Math.floor(Math.random() * 1e6).toString(36), price: Math.max(1, Math.round(Number(price) || 1)), t: Date.now(), heroId: heroId, rarity: H.rarityOf(heroId), npc: false }, extra || {});
  }
  function seedHeroMarket() {
    const out = [];
    HERO_MARKET_SEED.forEach(function (s, i) {
      if (!heroTradable(s.heroId)) return;
      out.push({ id: s.id, price: s.price, npc: true, heroId: s.heroId, rarity: H.rarityOf(s.heroId), t: Date.now() - (HERO_MARKET_SEED.length - i) * 600000 });
    });
    return out;
  }
  function cleanHeroListing(l, fallbackId) {
    if (!l || typeof l !== 'object') return null;
    if (!heroTradable(l.heroId)) return null;
    return {
      id: typeof l.id === 'string' ? l.id : fallbackId,
      price: Math.max(1, Math.round(Number(l.price) || 1)),
      t: Number(l.t) || Date.now(),
      heroId: l.heroId,
      rarity: H.rarityOf(l.heroId),
      npc: !!l.npc
    };
  }

  function seedState() {
    const st = { v: 1, bagBonus: 0, inv: [], market: [], listings: [], history: [], gearHistory: [], heroMarket: seedHeroMarket(), heroListings: [] };
    STARTER.forEach(function (sp) { st.inv.push(starterItem(sp)); });
    MARKET_SEED.forEach(function (sp, i) {
      const item = starterItem(sp.slice(0, 7));
      st.market.push({ id: 'npc_' + i + '_' + Math.floor(Math.random() * 1e6).toString(36), price: sp[7], npc: true, item: item });
    });
    return st;
  }

  function cleanItem(raw) {
    if (!raw || typeof raw !== 'object') return null;
    if (!SLOT_META[raw.part] && !PART_GROUP[raw.part]) {
      if (raw.part !== 'ring') return null;
    }
    const rarity = RARITIES.indexOf(raw.rarity) >= 0 ? raw.rarity : 'N';
    const name = raw.name && typeof raw.name === 'object' ? raw.name : { ko: 'Item', en: 'Item', ja: 'アイテム', tw: '道具' };
    return {
      uid: typeof raw.uid === 'string' ? raw.uid : randomUid(),
      type: raw.type === 'relic' || raw.part === 'relic' ? 'relic' : 'gear',
      part: raw.part,
      slot: SLOT_META[raw.slot] ? raw.slot : null,
      rarity: rarity,
      name: { ko: name.ko || name.en || 'Item', en: name.en || name.ko || 'Item', ja: name.ja || name.en || '', tw: name.tw || name.en || '' },
      icon: typeof raw.icon === 'string' ? raw.icon : (ICON + '214.webp'),
      atk: Math.max(0, Math.round(Number(raw.atk) || 0)),
      def: Math.max(0, Math.round(Number(raw.def) || 0)),
      hp: Math.max(0, Math.round(Number(raw.hp) || 0)),
      power: typeof raw.power === 'number' ? Math.max(0, Math.round(raw.power)) : powerOf(Number(raw.atk) || 0, Number(raw.def) || 0, Number(raw.hp) || 0),
      tradeable: true,
      equippedBy: (typeof raw.equippedBy === 'string' && H && H.getHero) ? (H.getHero(raw.equippedBy) ? raw.equippedBy : null) : null
    };
  }

  function sanitize(raw) {
    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.inv)) return seedState();
    const st = { v: 1, bagBonus: 0, inv: [], market: [], listings: [], history: [], gearHistory: [], heroMarket: [], heroListings: [] };
    if (typeof raw.bagBonus === 'number' && isFinite(raw.bagBonus)) {
      st.bagBonus = Math.min(BAG_MAX_BONUS, Math.max(0, Math.floor(raw.bagBonus)));
    }
    const seen = {};
    raw.inv.forEach(function (it) {
      const c = cleanItem(it);
      if (c && !seen[c.uid]) { seen[c.uid] = true; st.inv.push(c); }
    });
    if (Array.isArray(raw.market)) {
      raw.market.forEach(function (l, i) {
        if (!l || typeof l !== 'object') return;
        const c = cleanItem(l.item);
        const price = Math.max(1, Math.round(Number(l.price) || 1));
        if (c) st.market.push({ id: typeof l.id === 'string' ? l.id : ('npc_' + i), price: price, npc: true, item: c });
      });
    }
    if (Array.isArray(raw.listings)) {
      raw.listings.forEach(function (l, i) {
        if (!l || typeof l !== 'object') return;
        const c = cleanItem(l.item);
        if (!c) return;
        c.equippedBy = null; c.slot = null;
        st.listings.push({ id: typeof l.id === 'string' ? l.id : ('my_' + i), price: Math.max(1, Math.round(Number(l.price) || 1)), t: Number(l.t) || Date.now(), item: c });
      });
    }
    ['history', 'gearHistory'].forEach(function (hk) {
      if (!Array.isArray(raw[hk])) return;
      raw[hk].slice(0, 100).forEach(function (h) {
        if (!h || typeof h !== 'object') return;
        st[hk].push({
          t: Number(h.t) || Date.now(), rarity: RARITIES.indexOf(h.rarity) >= 0 ? h.rarity : 'N',
          icon: typeof h.icon === 'string' ? h.icon : '', name: h.name && typeof h.name === 'object' ? h.name : null
        });
      });
    });
    if (Array.isArray(raw.heroMarket)) {
      const seen = {};
      raw.heroMarket.forEach(function (l, i) {
        const c = cleanHeroListing(l, 'hnpc_' + i);
        if (c && !seen[c.id]) { seen[c.id] = true; st.heroMarket.push(c); }
      });
    } else {
      st.heroMarket = seedHeroMarket();
    }
    if (Array.isArray(raw.heroListings)) {
      raw.heroListings.forEach(function (l, i) {
        const c = cleanHeroListing(l, 'hmy_' + i);
        if (c) { c.npc = false; st.heroListings.push(c); }
      });
    }
    return st;
  }

  let state = sanitize(null);
  let loaded = false;
  function load() {
    if (loaded) return;
    loaded = true;
    let raw = null;
    try { raw = JSON.parse(global.localStorage.getItem(STORE_KEY) || 'null'); } catch (e) { raw = null; }
    state = sanitize(raw);
    save();
  }
  function save() {
    try { global.localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }
  function emit() {
    if (H && typeof H.notifyEquip === 'function') H.notifyEquip();
  }

  /* ── queries ─────────────────────────────────────────────────── */
  /* 가방 용량 = 기본 48 + 확장 보너스(가방 슬롯 확장권 +10칸 · 최대 +100칸 · veldrin.equip.v1 영속) */
  function getBagBonus() { load(); return Math.max(0, Math.floor(Number(state.bagBonus) || 0)); }
  function getCapacity() { return CAPACITY + getBagBonus(); }
  function addBagSlots(n) {
    load();
    n = Math.floor(Number(n) || 0);
    if (n <= 0) return { ok: false, reason: 'n', bonus: getBagBonus(), capacity: getCapacity() };
    const before = getBagBonus();
    const next = Math.min(BAG_MAX_BONUS, before + n);
    const added = next - before;
    if (added <= 0) return { ok: false, reason: 'cap', bonus: before, capacity: CAPACITY + before };
    state.bagBonus = next;
    save(); emit();
    return { ok: true, added: added, bonus: next, capacity: CAPACITY + next };
  }
  function getInventory() { load(); return state.inv.slice(); }
  function getItem(uid) { load(); for (let i = 0; i < state.inv.length; i++) if (state.inv[i].uid === uid) return state.inv[i]; return null; }
  function getEquippedByHero(heroId) {
    load();
    const out = {};
    SLOTS.forEach(function (s) { out[s] = null; });
    state.inv.forEach(function (it) { if (it.equippedBy === heroId && it.slot && out[it.slot] !== undefined) out[it.slot] = it; });
    return out;
  }
  function getSlotItem(heroId, slot) {
    load();
    for (let i = 0; i < state.inv.length; i++) {
      const it = state.inv[i];
      if (it.equippedBy === heroId && it.slot === slot) return it;
    }
    return null;
  }
  function getHeroStats(heroId) {
    load();
    let atk = 0, def = 0, hp = 0, power = 0;
    state.inv.forEach(function (it) {
      if (it.equippedBy === heroId) { atk += it.atk; def += it.def; hp += it.hp; power += it.power; }
    });
    return { atk: atk, def: def, hp: hp, power: power };
  }
  function fitsSlot(item, slot) {
    const m = SLOT_META[slot];
    return !!(item && m && item.part === m.part);
  }
  function slotsForPart(part) {
    const out = [];
    SLOTS.forEach(function (s) { if (SLOT_META[s].part === part) out.push(s); });
    return out;
  }
  function itemName(item, lg) { return pick(item && item.name, lg); }
  function slotLabel(slot, lg) { return t((SLOT_META[slot] && SLOT_META[slot].label) || 'equipSlotWeapon'); }
  function partLabel(part) { return t(PART_LABEL[part] || 'equipSlotWeapon'); }
  function rarityRank(r) { return RANK[r] || 0; }

  /* ── equip / unequip ─────────────────────────────────────────── */
  function equip(uid, heroId, slot) {
    load();
    const item = getItem(uid);
    if (!item || !H.getHero(heroId) || !fitsSlot(item, slot)) return { ok: false };
    // free the slot currently on this hero
    const occ = getSlotItem(heroId, slot);
    if (occ && occ.uid !== item.uid) { occ.equippedBy = null; occ.slot = null; }
    // if the item was on another hero/slot, it is simply moved (one item = one place)
    item.equippedBy = heroId;
    item.slot = slot;
    save(); emit();
    return { ok: true, item: item };
  }
  function unequip(uid) {
    load();
    const item = getItem(uid);
    if (!item || !item.equippedBy) return { ok: false };
    item.equippedBy = null; item.slot = null;
    save(); emit();
    return { ok: true, item: item };
  }
  function quickEquip(uid) {
    load();
    const item = getItem(uid);
    if (!item) return { ok: false };
    const heroId = H.getRepresentativeHeroId();
    if (!heroId) return { ok: false };
    const cands = slotsForPart(item.part);
    let slot = null;
    for (let i = 0; i < cands.length; i++) { if (!getSlotItem(heroId, cands[i])) { slot = cands[i]; break; } }
    if (!slot) slot = cands[0];
    return equip(uid, heroId, slot);
  }

  /* ── relic summon (Gold) ─────────────────────────────────────── */
  function rollRelicRarity() {
    const r = Math.random();
    let acc = 0;
    for (let i = 0; i < RARITIES.length; i++) {
      const k = RARITIES[i];
      acc += RELIC_RATES[k];
      if (r < acc) return k;
    }
    return 'N';
  }
  function rollRelicSRPlus() {
    const tot = RELIC_RATES.UR + RELIC_RATES.SSR + RELIC_RATES.SR;
    const r = Math.random() * tot;
    if (r < RELIC_RATES.UR) return 'UR';
    if (r < RELIC_RATES.UR + RELIC_RATES.SSR) return 'SSR';
    return 'SR';
  }
  function pickRelicTemplate(rarity) {
    const arr = RELIC_POOL[rarity] || RELIC_POOL.N;
    return arr[Math.floor(Math.random() * arr.length) % arr.length];
  }
  function payTicketsOr(kind, count, fallback) {
    const S = global.VeldrinShop;
    if (S && typeof S.getTicket === 'function' && typeof S.useTicket === 'function' && S.getTicket(kind) >= count) {
      if (S.useTicket(kind, count)) return kind;
    }
    return fallback() ? 'currency' : null;
  }
  function pullRelics(count) {
    load();
    count = (count === 10) ? 10 : 1;
    const cost = RELIC_COST[count];
    const paid = payTicketsOr('ticket_relic', count, function () { return H.spendGold(cost); });
    if (!paid) return { ok: false, reason: 'gold', cost: cost, gold: H.getResources().gold };
    const results = [];
    let sawSRPlus = false;
    for (let i = 0; i < count; i++) {
      let rarity;
      if (count === 10 && i === 9 && !sawSRPlus) rarity = rollRelicSRPlus();
      else rarity = rollRelicRarity();
      if (RANK[rarity] >= RANK.SR) sawSRPlus = true;
      const item = makeItem(pickRelicTemplate(rarity));
      state.inv.push(item);
      results.push(item);
      state.history.unshift({ t: Date.now(), rarity: rarity, icon: item.icon, name: item.name });
    }
    if (state.history.length > 100) state.history.length = 100;
    save(); emit();
    return { ok: true, count: count, cost: cost, results: results, gold: H.getResources().gold };
  }
  function getRelicHistory() { load(); return state.history.slice(); }
  /* ── gear summon (Gems · 1회 200 / 10회 1,800) ─────────────────── */
  function pullGear(count) {
    load();
    count = (count === 10) ? 10 : 1;
    const cost = GEAR_COST[count];
    const paid = payTicketsOr('ticket_gear', count, function () { return H.spendGems(cost); });
    if (!paid) return { ok: false, reason: 'gems', cost: cost, gems: H.getResources().gems };
    const results = [];
    let sawSRPlus = false;
    for (let i = 0; i < count; i++) {
      let rarity;
      if (count === 10 && i === 9 && !sawSRPlus) rarity = rollSRPlusFrom(GEAR_RATES);
      else rarity = rollRarityFrom(GEAR_RATES);
      if (RANK[rarity] >= RANK.SR) sawSRPlus = true;
      const pool = GEAR_POOL[rarity] && GEAR_POOL[rarity].length ? GEAR_POOL[rarity] : GEAR_POOL.N;
      const tpl = pool[Math.floor(Math.random() * pool.length) % pool.length];
      const item = makeItem(tpl);
      state.inv.push(item);
      results.push(item);
      state.gearHistory.unshift({ t: Date.now(), rarity: rarity, icon: item.icon, name: item.name });
    }
    if (state.gearHistory.length > 100) state.gearHistory.length = 100;
    save(); emit();
    return { ok: true, count: count, cost: cost, results: results, gems: H.getResources().gems, paidVia: paid };
  }
  function getGearHistory() { load(); return state.gearHistory.slice(); }
  function rollRarityFrom(rates) {
    const r = Math.random();
    let acc = 0;
    for (let i = 0; i < RARITIES.length; i++) {
      const k = RARITIES[i];
      acc += rates[k];
      if (r < acc) return k;
    }
    return 'N';
  }
  function rollSRPlusFrom(rates) {
    const tot = rates.UR + rates.SSR + rates.SR;
    const r = Math.random() * tot;
    if (r < rates.UR) return 'UR';
    if (r < rates.UR + rates.SSR) return 'SSR';
    return 'SR';
  }
  function refillGold() {
    H.addGold(GOLD_REFILL);
    return H.getResources().gold;
  }

  /* ── gold market ─────────────────────────────────────────────── */
  function getMarket() { load(); return state.market.slice(); }
  function getListings() { load(); return state.listings.slice(); }
  function buyListing(id) {
    load();
    const idx = state.market.findIndex(function (l) { return l.id === id; });
    if (idx < 0) return { ok: false, reason: 'missing' };
    const listing = state.market[idx];
    if (!H.spendGold(listing.price)) return { ok: false, reason: 'gold', price: listing.price };
    state.market.splice(idx, 1);
    const item = listing.item;
    item.uid = randomUid();
    item.equippedBy = null; item.slot = null;
    state.inv.push(item);
    save(); emit();
    return { ok: true, item: item, price: listing.price };
  }
  function listItem(uid, price) {
    load();
    price = Math.floor(Number(price));
    if (!isFinite(price) || price < 1) return { ok: false, reason: 'price' };
    const idx = state.inv.findIndex(function (it) { return it.uid === uid; });
    if (idx < 0) return { ok: false, reason: 'missing' };
    const item = state.inv[idx];
    if (item.equippedBy) return { ok: false, reason: 'equipped' };
    state.inv.splice(idx, 1);
    const listing = { id: 'my_' + Date.now().toString(36) + '_' + Math.floor(Math.random() * 1e6).toString(36), price: price, t: Date.now(), item: item };
    state.listings.push(listing);
    save(); emit();
    return { ok: true, listing: listing };
  }
  function cancelListing(id) {
    load();
    const idx = state.listings.findIndex(function (l) { return l.id === id; });
    if (idx < 0) return { ok: false };
    const listing = state.listings.splice(idx, 1)[0];
    const item = listing.item;
    item.equippedBy = null; item.slot = null;
    state.inv.push(item);
    save(); emit();
    return { ok: true, item: item };
  }

  /* ── hero trade (Gold · SSR/UR spare copies only) ─────────────── */
  function heroCopies(heroId) {
    const G = global.VeldrinGacha;
    return (G && typeof G.getCopies === 'function') ? G.getCopies(heroId) : 1;
  }
  function heroSpares(heroId) { return Math.max(0, heroCopies(heroId) - 1); }
  function getHeroMarket() { load(); return state.heroMarket.slice(); }
  function getHeroListings() { load(); return state.heroListings.slice(); }
  function buyHeroListing(id) {
    load();
    const idx = state.heroMarket.findIndex(function (l) { return l.id === id; });
    if (idx < 0) return { ok: false, reason: 'missing' };
    const listing = state.heroMarket[idx];
    if (!heroTradable(listing.heroId)) return { ok: false, reason: 'rarity' };
    if (!H.spendGold(listing.price)) return { ok: false, reason: 'gold', price: listing.price };
    const G = global.VeldrinGacha;
    if (!G || typeof G.addCopies !== 'function') { H.addGold(listing.price); return { ok: false, reason: 'wallet' }; }
    state.heroMarket.splice(idx, 1);
    G.addCopies(listing.heroId, 1);
    save(); emit();
    return { ok: true, heroId: listing.heroId, price: listing.price, copies: G.getCopies(listing.heroId) };
  }
  function listHero(heroId, price) {
    load();
    price = Math.floor(Number(price));
    if (!isFinite(price) || price < 1) return { ok: false, reason: 'price' };
    if (!heroTradable(heroId)) return { ok: false, reason: 'rarity' };
    const G = global.VeldrinGacha;
    if (!G || typeof G.spendSpare !== 'function') return { ok: false, reason: 'wallet' };
    if (heroSpares(heroId) < 1) return { ok: false, reason: 'spare' };
    if (!G.spendSpare(heroId, 1)) return { ok: false, reason: 'spare' };
    const listing = heroListingRecord(heroId, price);
    state.heroListings.push(listing);
    save(); emit();
    return { ok: true, listing: listing };
  }
  function cancelHeroListing(id) {
    load();
    const idx = state.heroListings.findIndex(function (l) { return l.id === id; });
    if (idx < 0) return { ok: false };
    const listing = state.heroListings.splice(idx, 1)[0];
    const G = global.VeldrinGacha;
    if (G && typeof G.addCopies === 'function') G.addCopies(listing.heroId, 1);
    save(); emit();
    return { ok: true, heroId: listing.heroId };
  }
  function reset() {
    try { global.localStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ }
    loaded = true;
    state = seedState();
    save(); emit();
  }

  /* ── shared HTML helpers ─────────────────────────────────────── */
  function statRowHtml(item) {
    return '<span class="eqstat"><em>' + esc(t('rosterStatAtk')) + '</em><b>+' + fmtNum(item.atk) + '</b></span>' +
      '<span class="eqstat"><em>' + esc(t('rosterStatDef')) + '</em><b>+' + fmtNum(item.def) + '</b></span>' +
      '<span class="eqstat"><em>' + esc(t('rosterStatHp')) + '</em><b>+' + fmtNum(item.hp) + '</b></span>';
  }
  function bigIconHtml(item) {
    return '<span class="eqicon eq-r-' + String(item.rarity).toLowerCase() + '">' +
      '<img src="' + esc(item.icon) + '" alt="" draggable="false" decoding="async">' +
      '<img class="eqicon-tier" src="assets/ui/pack544/tier_' + String(item.rarity).toLowerCase() + '.webp" alt="" draggable="false">' +
    '</span>';
  }

  /* ── reset hook (data reset clears gear + market too) ────────── */
  if (H && typeof H.subscribe === 'function') {
    H.subscribe(function (ev) { if (ev.type === 'reset') reset(); });
  }

  global.VeldrinEquip = {
    STORE_KEY: STORE_KEY,
    CAPACITY: CAPACITY,
    BAG_MAX_BONUS: BAG_MAX_BONUS,
    getCapacity: getCapacity,
    getBagBonus: getBagBonus,
    addBagSlots: addBagSlots,
    SLOTS: SLOTS,
    SLOT_META: SLOT_META,
    RELIC_COST: RELIC_COST,
    RELIC_RATES: RELIC_RATES,
    RELIC_POOL: RELIC_POOL,
    GEAR_COST: GEAR_COST,
    GEAR_RATES: GEAR_RATES,
    GEAR_POOL: GEAR_POOL,
    HERO_TRADE_RARITIES: HERO_TRADE_RARITIES,
    GOLD_REFILL: GOLD_REFILL,
    load: load,
    getInventory: getInventory,
    getItem: getItem,
    getEquippedByHero: getEquippedByHero,
    getSlotItem: getSlotItem,
    getHeroStats: getHeroStats,
    fitsSlot: fitsSlot,
    slotsForPart: slotsForPart,
    equip: equip,
    unequip: unequip,
    quickEquip: quickEquip,
    itemName: itemName,
    slotLabel: slotLabel,
    partLabel: partLabel,
    rarityRank: rarityRank,
    pullRelics: pullRelics,
    getRelicHistory: getRelicHistory,
    pullGear: pullGear,
    getGearHistory: getGearHistory,
    refillGold: refillGold,
    getMarket: getMarket,
    getListings: getListings,
    buyListing: buyListing,
    listItem: listItem,
    cancelListing: cancelListing,
    heroTradable: heroTradable,
    heroCopies: heroCopies,
    heroSpares: heroSpares,
    getHeroMarket: getHeroMarket,
    getHeroListings: getHeroListings,
    buyHeroListing: buyHeroListing,
    listHero: listHero,
    cancelHeroListing: cancelHeroListing,
    statRowHtml: statRowHtml,
    bigIconHtml: bigIconHtml,
    fmtNum: fmtNum,
    esc: esc,
    reset: reset
  };
})(window);
