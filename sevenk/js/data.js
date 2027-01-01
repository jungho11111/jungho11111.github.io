/* =====================================================================
   묵금록 · INK & GOLD — data (heroes, enemies, stages, 4-language i18n)
   ===================================================================== */
'use strict';

const LANGS = ['en', 'ko', 'ja', 'zh'];

const HEROES = [
  {
    id: 'seraph', faction: 'celestial', row: 'front', stars: 6, level: 30, startGauge: 70,
    accent: '#ff7a3c', ult: 'storm', cutin: 'assets/img/cutin_seraph.webp',
    img: 'assets/img/hero_seraph.webp', portrait: 'assets/img/hero_seraph_portrait.webp',
    stats: { atk: 4120, hp: 38600, def: 520, spd: 102, crit: 18 },
    normal: { mult: 1.0 }, ultCfg: { type: 'all', mult: 3.4, hits: 3 }
  },
  {
    id: 'frost', faction: 'celestial', row: 'back', stars: 6, level: 30, startGauge: 60,
    accent: '#7fd8ff', ult: 'ice', cutin: null,
    img: 'assets/img/hero_frost.webp', portrait: 'assets/img/hero_frost_portrait.webp',
    stats: { atk: 4380, hp: 30200, def: 380, spd: 108, crit: 22 },
    normal: { mult: 1.0 }, ultCfg: { type: 'all', mult: 2.9, hits: 2 }
  },
  {
    id: 'sword', faction: 'dragonvein', row: 'back', stars: 6, level: 30, startGauge: 100,
    accent: '#ffd257', ult: 'swordrain', cutin: 'assets/img/cutin_sword.webp',
    img: 'assets/img/hero_sword.webp', portrait: 'assets/img/hero_sword_portrait.webp',
    stats: { atk: 5420, hp: 33400, def: 420, spd: 118, crit: 30 },
    normal: { mult: 1.1 }, ultCfg: { type: 'all', mult: 3.2, hits: 5 }
  },
  {
    id: 'dragon', faction: 'dragonvein', row: 'front', stars: 6, level: 30, startGauge: 55,
    accent: '#ff5a36', ult: 'fire', cutin: null,
    img: 'assets/img/hero_dragon.webp', portrait: 'assets/img/hero_dragon_portrait.webp',
    stats: { atk: 3960, hp: 41800, def: 610, spd: 96, crit: 15 },
    normal: { mult: 1.0 }, ultCfg: { type: 'single', mult: 5.0, hits: 4 }
  },
  {
    id: 'reaper', faction: 'abyss', row: 'back', stars: 6, level: 30, startGauge: 50,
    accent: '#b07aff', ult: 'scythe', cutin: null,
    img: 'assets/img/hero_reaper.webp', portrait: 'assets/img/hero_reaper_portrait.webp',
    stats: { atk: 4660, hp: 29800, def: 360, spd: 112, crit: 24 },
    normal: { mult: 1.0 }, ultCfg: { type: 'all', mult: 2.4, hits: 2 }
  }
];
const HERO_BY_ID = Object.fromEntries(HEROES.map(h => [h.id, h]));

/* lobby line-up order (left -> right) */
const LOBBY_ORDER = ['seraph', 'frost', 'sword', 'dragon', 'reaper'];

/* battle formation positions (left %, bottom %, height % of 1280x720 field) */
const HERO_POS = {
  reaper: { left: 0.6, bottom: 12, h: 26, z: 3 },
  frost: { left: 10.5, bottom: 16, h: 27, z: 3 },
  sword: { left: 21.3, bottom: 13, h: 28, z: 4 },
  seraph: { left: 31.4, bottom: 2, h: 31, z: 6 },
  dragon: { left: 44.8, bottom: 5, h: 30, z: 5 }
};
const ENEMY_POS = {
  guardL: { left: 57.4, bottom: 5, h: 25, z: 5 },
  guardR: { left: 63.4, bottom: 15, h: 24, z: 6 },
  mob1: { left: 60.0, bottom: 8, h: 26, z: 5 },
  mob2: { left: 71.0, bottom: 19, h: 26, z: 4 },
  mob3: { left: 82.5, bottom: 7, h: 28, z: 5 },
  arena1: { left: 59.5, bottom: 8, h: 29, z: 5 },
  arena2: { left: 71.5, bottom: 18, h: 28, z: 4 },
  arena3: { left: 82.8, bottom: 6, h: 30, z: 5 },
  boss: { left: 70.4, bottom: 3, h: 54, z: 3 }
};

const ENEMY_DEFS = {
  guard: { img: 'assets/img/mob_shadow.webp', hp: 21000, atk: 1250, def: 160, spd: 100, crit: 5, scale: 1 },
  boss: { img: 'assets/img/boss_dragon.webp', hp: 430000, atk: 2350, def: 100, spd: 104, crit: 10, scale: 1 },
  shade: { img: 'assets/img/mob_shadow.webp', hp: 52000, atk: 3100, def: 220, spd: 106, crit: 12, scale: 1.05 }
};

const STAGES = [
  { id: 1, key: 's1', foes: [{ def: 'guard', pos: 'mob1' }, { def: 'guard', pos: 'mob2' }], gold: 4200, ruby: 30, honor: 60 },
  { id: 2, key: 's2', foes: [{ def: 'guard', pos: 'mob1' }, { def: 'guard', pos: 'mob2' }, { def: 'guard', pos: 'mob3' }], gold: 6800, ruby: 45, honor: 90 },
  { id: 3, key: 's3', foes: [{ def: 'guard', pos: 'mob1' }, { def: 'guard', pos: 'mob2' }, { def: 'guard', pos: 'mob3' }], gold: 9600, ruby: 70, honor: 140, elite: true }
];

const SUMMON_POOL = [
  { r: 'SSR', ko: '흑룡의 심장', en: 'Heart of the Black Dragon', ja: '黒龍の心臓', zh: '黑龙之心' },
  { r: 'SSR', ko: '만검귀종 검편', en: 'Ten-Thousand Blade Shard', ja: '万剣帰宗の剣片', zh: '万剑归宗剑片' },
  { r: 'SR', ko: '금박 부적', en: 'Gold-Leaf Talisman', ja: '金箔の護符', zh: '金箔符咒' },
  { r: 'SR', ko: '서리 왕관 조각', en: 'Frost Crown Shard', ja: '霜の王冠のかけら', zh: '霜冠碎片' },
  { r: 'SR', ko: '적염 용린', en: 'Crimson Wyrm Scale', ja: '赤炎龍鱗', zh: '赤炎龙鳞' },
  { r: 'R', ko: '묵룡의 비늘', en: 'Ink Dragon Scale', ja: '墨龍の鱗', zh: '墨龙鳞片' },
  { r: 'R', ko: '흑철 검편', en: 'Black Iron Blade Piece', ja: '黒鉄の剣片', zh: '黑铁剑片' },
  { r: 'R', ko: '황천의 재', en: 'Nether Ash', ja: '黄泉の灰', zh: '黄泉之灰' }
];

/* ============================ i18n ============================ */
const I18N = {
  ko: {
    cp: '전투력', raidSub: '재앙의 흑룡 · 월드 보스', arenaSub: '투기장', advSub: '모험', back: '로비',
    server: '· 묵금 서버',
    mHero: 'HERO', mEquip: 'EQUIP', mGuild: 'GUILD', mSummon: 'SUMMON', mQuest: 'QUEST', mShop: 'SHOP', mEvent: 'EVENT',
    codexTitle: '영웅 도감', tabAll: '전체', tabCelestial: '천상', tabDragonvein: '용맥', tabAbyss: '심연',
    locked: '미보유', owned: '보유', lv: 'Lv.',
    statAtk: '공격', statHp: '생명', statDef: '방어', statSpd: '속도', statCrit: '치명',
    tagPassive: 'PASSIVE', tagActive: 'ACTIVE', tagUlt: 'ULTIMATE',
    roleFront: '전열', roleBack: '후열',
    facCelestial: '천상의 군단', facDragonvein: '용맥', facAbyss: '심연',
    equipTitle: '장비 강화', equipSub: 'EQUIP ENHANCE', equipLv: '강화', enhance: '강화', maxLv: '최대 강화', cost: '비용',
    equipBonus: '스탯 +6% / 단계',
    summonTitle: '성유물 소환', summonSub: 'SUMMON', summon1: '1회 소환', summon10: '10회 소환', summonKey: '열쇠 소환',
    summonRes: '소환 결과',
    guildTitle: '묵금회', guildSub: 'GUILD', guildDesc: '길드원 24/30 · 오늘의 길드 출석', guildClaim: '출석 보상 받기', guildClaimed: '출석 완료',
    questTitle: '일일 퀘스트', questSub: 'QUEST', questClaim: '보상 받기', questDone: '받음',
    q1: '모험 1회 클리어', q2: '레이드 참가', q3: '궁극기 5회 사용',
    shopTitle: '상점', shopSub: 'SHOP', shopDesc: '강화 재료와 소환 열쇠를 골드로 교환', buy: '구매', sold: '구매 완료',
    eventTitle: '출석 이벤트', eventSub: 'EVENT', eventDesc: '7일 연속 출석 시 황금 소환 10회 지급!', eventDay: '출석 일수', eventClaim: '출석 체크', eventClaimed: '오늘 출석 완료',
    advTitle: '모험 선택', advSub: 'ADVENTURE', advEnter: '입장', advCleared: 'CLEAR', advFoes: '적',
    s1: '수묵 성문', s1d: '잊힌 성문을 지키는 암흑 호위 무사 2기.',
    s2: '금박 회랑', s2d: '황금 부조가 빛나는 회랑, 암흑 무사 3기 출몰.',
    s3: '옥좌의 그림자', s3d: '옥좌를 지키는 정예 암흑 무사 3기.',
    settingsTitle: '설정', settingsSub: 'SETTINGS', language: '언어', sound: '사운드', resetSave: '저장 데이터 초기화', resetHint: '골드·루비·강화·스테이지 진행도가 초기화됩니다', resetDone: '저장 데이터를 초기화했습니다', close: '닫기',
    stageWord: 'STAGE', roundWord: 'ROUND', victory: 'VICTORY', defeat: 'DEFEAT', rewardGold: '골드', rewardRuby: '루비', rewardHonor: '명예',
    nextStage: '다음 스테이지', retry: '재도전', toLobby: '로비로', queueLabel: 'SKILL QUEUE',
    bossWord: 'WORLD BOSS', arenaWord: 'ARENA', raidWord: 'RAID',
    noGold: '골드가 부족합니다', noRuby: '루비가 부족합니다', noKey: '열쇠가 부족합니다', maxed: '이미 최대 강화입니다',
    enhanced: '강화 성공!', ulReady: '궁극기 준비 완료!', pickSpeed: '전투 속도', paused: '일시정지',
    tapUltTip: '초상화를 눌러 궁극기를 예약하세요', crit: 'CRIT!', enGuard: '암흑 호위 무사', enBoss: '재앙의 흑룡', enShade: '투기장의 그림자',
    bossSkill: '재앙의 숨결', victorySub: '전장을 정복했습니다', defeatSub: '영웅들이 쓰러졌습니다',
    settingsSoundOn: '켜짐', settingsSoundOff: '꺼짐', power: '전투력', ultNotReady: '궁극기 게이지가 아직 부족합니다'
  },
  en: {
    cp: 'Combat Power', raidSub: 'Calamity Black Dragon · World Boss', arenaSub: 'Arena', advSub: 'Adventure', back: 'Lobby',
    server: '· Mukgeum Server',
    mHero: 'HERO', mEquip: 'EQUIP', mGuild: 'GUILD', mSummon: 'SUMMON', mQuest: 'QUEST', mShop: 'SHOP', mEvent: 'EVENT',
    codexTitle: 'Hero Codex', tabAll: 'All', tabCelestial: 'Celestial', tabDragonvein: 'Dragonvein', tabAbyss: 'Abyss',
    locked: 'Not Owned', owned: 'Owned', lv: 'Lv.',
    statAtk: 'ATK', statHp: 'HP', statDef: 'DEF', statSpd: 'SPD', statCrit: 'CRIT',
    tagPassive: 'PASSIVE', tagActive: 'ACTIVE', tagUlt: 'ULTIMATE',
    roleFront: 'Front', roleBack: 'Back',
    facCelestial: 'Celestial Legion', facDragonvein: 'Dragonvein', facAbyss: 'Abyss',
    equipTitle: 'Equipment Enhance', equipSub: 'EQUIP ENHANCE', equipLv: 'Enhance', enhance: 'Enhance', maxLv: 'MAX', cost: 'Cost',
    equipBonus: 'Stats +6% per level',
    summonTitle: 'Relic Summon', summonSub: 'SUMMON', summon1: 'Summon ×1', summon10: 'Summon ×10', summonKey: 'Key Summon',
    summonRes: 'Summon Results',
    guildTitle: 'Mukgeum Guild', guildSub: 'GUILD', guildDesc: 'Members 24/30 · Daily guild check-in', guildClaim: 'Claim Check-in', guildClaimed: 'Checked in',
    questTitle: 'Daily Quests', questSub: 'QUEST', questClaim: 'Claim', questDone: 'Claimed',
    q1: 'Clear Adventure once', q2: 'Join a Raid', q3: 'Use ultimates 5 times',
    shopTitle: 'Shop', shopSub: 'SHOP', shopDesc: 'Trade gold for enhance materials and summon keys', buy: 'Buy', sold: 'Sold',
    eventTitle: 'Attendance Event', eventSub: 'EVENT', eventDesc: '7-day attendance grants a Golden Summon ×10!', eventDay: 'Days attended', eventClaim: 'Check In', eventClaimed: 'Checked in today',
    advTitle: 'Select Adventure', advSub: 'ADVENTURE', advEnter: 'Enter', advCleared: 'CLEAR', advFoes: 'Foes',
    s1: 'Ink-Wash Gate', s1d: 'Two Shadow Guards hold the forgotten gate.',
    s2: 'Gold-Leaf Cloister', s2d: 'Three Shadow Guards roam the gilded corridor.',
    s3: 'Shadow of the Throne', s3d: 'Elite Shadow Guards guard the silent throne.',
    settingsTitle: 'Settings', settingsSub: 'SETTINGS', language: 'Language', sound: 'Sound', resetSave: 'Reset Save Data', resetHint: 'Gold, rubies, enhancements and stage progress will be reset', resetDone: 'Save data reset', close: 'Close',
    stageWord: 'STAGE', roundWord: 'ROUND', victory: 'VICTORY', defeat: 'DEFEAT', rewardGold: 'Gold', rewardRuby: 'Rubies', rewardHonor: 'Honor',
    nextStage: 'Next Stage', retry: 'Retry', toLobby: 'Lobby', queueLabel: 'SKILL QUEUE',
    bossWord: 'WORLD BOSS', arenaWord: 'ARENA', raidWord: 'RAID',
    noGold: 'Not enough gold', noRuby: 'Not enough rubies', noKey: 'Not enough keys', maxed: 'Already at max enhancement',
    enhanced: 'Enhance success!', ulReady: 'Ultimate ready!', pickSpeed: 'Battle Speed', paused: 'Paused',
    tapUltTip: 'Tap a portrait to queue an ultimate', crit: 'CRIT!', enGuard: 'Shadow Guard', enBoss: 'Calamity Black Dragon', enShade: 'Arena Shade',
    bossSkill: 'Calamity Breath', victorySub: 'The battlefield is yours', defeatSub: 'The heroes have fallen',
    settingsSoundOn: 'On', settingsSoundOff: 'Off', power: 'Combat Power', ultNotReady: 'Ultimate gauge is not full yet'
  },
  ja: {
    cp: '戦闘力', raidSub: '災厄の黒龍・ワールドボス', arenaSub: '闘技場', advSub: '冒険', back: 'ロビー',
    server: '・墨金サーバー',
    mHero: 'HERO', mEquip: 'EQUIP', mGuild: 'GUILD', mSummon: 'SUMMON', mQuest: 'QUEST', mShop: 'SHOP', mEvent: 'EVENT',
    codexTitle: '英雄図鑑', tabAll: '全体', tabCelestial: '天上', tabDragonvein: '竜脈', tabAbyss: '深淵',
    locked: '未所持', owned: '所持', lv: 'Lv.',
    statAtk: '攻撃', statHp: '生命', statDef: '防御', statSpd: '速度', statCrit: '会心',
    tagPassive: 'PASSIVE', tagActive: 'ACTIVE', tagUlt: 'ULTIMATE',
    roleFront: '前衛', roleBack: '後衛',
    facCelestial: '天上の軍団', facDragonvein: '竜脈', facAbyss: '深淵',
    equipTitle: '装備強化', equipSub: 'EQUIP ENHANCE', equipLv: '強化', enhance: '強化', maxLv: '最大強化', cost: '費用',
    equipBonus: 'ステータス +6% / 段階',
    summonTitle: '聖遺物召喚', summonSub: 'SUMMON', summon1: '1回召喚', summon10: '10回召喚', summonKey: '鍵召喚',
    summonRes: '召喚結果',
    guildTitle: '墨金会', guildSub: 'GUILD', guildDesc: 'ギルドメンバー 24/30・本日のギルド出席', guildClaim: '出席報酬を受け取る', guildClaimed: '出席完了',
    questTitle: 'デイリークエスト', questSub: 'QUEST', questClaim: '報酬受取', questDone: '受取済',
    q1: '冒険を1回クリア', q2: 'レイドに参加', q3: '必殺技を5回使用',
    shopTitle: 'ショップ', shopSub: 'SHOP', shopDesc: '強化素材と召喚の鍵をゴールドで交換', buy: '購入', sold: '購入済',
    eventTitle: '出席イベント', eventSub: 'EVENT', eventDesc: '7日連続出席で黄金召喚10回を進呈！', eventDay: '出席日数', eventClaim: '出席チェック', eventClaimed: '本日出席済み',
    advTitle: '冒険選択', advSub: 'ADVENTURE', advEnter: '入場', advCleared: 'CLEAR', advFoes: '敵',
    s1: '水墨の城門', s1d: '忘れられた城門を守る暗黒護衛武士2体。',
    s2: '金箔の回廊', s2d: '金の浮彫が輝く回廊、暗黒武士3体が出現。',
    s3: '玉座の影', s3d: '玉座を守る精鋭暗黒武士3体。',
    settingsTitle: '設定', settingsSub: 'SETTINGS', language: '言語', sound: 'サウンド', resetSave: 'セーブデータ初期化', resetHint: 'ゴールド・ルビー・強化・ステージ進行度が初期化されます', resetDone: 'セーブデータを初期化しました', close: '閉じる',
    stageWord: 'STAGE', roundWord: 'ROUND', victory: 'VICTORY', defeat: 'DEFEAT', rewardGold: 'ゴールド', rewardRuby: 'ルビー', rewardHonor: '名誉',
    nextStage: '次のステージ', retry: '再挑戦', toLobby: 'ロビーへ', queueLabel: 'SKILL QUEUE',
    bossWord: 'WORLD BOSS', arenaWord: 'ARENA', raidWord: 'RAID',
    noGold: 'ゴールドが不足しています', noRuby: 'ルビーが不足しています', noKey: '鍵が不足しています', maxed: 'すでに最大強化です',
    enhanced: '強化成功！', ulReady: '必殺技準備完了！', pickSpeed: '戦闘速度', paused: '一時停止',
    tapUltTip: '肖像をタップして必殺技を予約', crit: 'CRIT!', enGuard: '暗黒護衛武士', enBoss: '災厄の黒龍', enShade: '闘技場の影',
    bossSkill: '災厄の吐息', victorySub: '戦場を制圧しました', defeatSub: '英雄たちは倒れました',
    settingsSoundOn: 'オン', settingsSoundOff: 'オフ', power: '戦闘力', ultNotReady: '必殺ゲージがまだ足りません'
  },
  zh: {
    cp: '战斗力', raidSub: '灾厄黑龙 · 世界首领', arenaSub: '竞技场', advSub: '冒险', back: '大厅',
    server: '· 墨金服务器',
    mHero: 'HERO', mEquip: 'EQUIP', mGuild: 'GUILD', mSummon: 'SUMMON', mQuest: 'QUEST', mShop: 'SHOP', mEvent: 'EVENT',
    codexTitle: '英雄图鉴', tabAll: '全部', tabCelestial: '天上', tabDragonvein: '龙脉', tabAbyss: '深渊',
    locked: '未拥有', owned: '已拥有', lv: 'Lv.',
    statAtk: '攻击', statHp: '生命', statDef: '防御', statSpd: '速度', statCrit: '暴击',
    tagPassive: 'PASSIVE', tagActive: 'ACTIVE', tagUlt: 'ULTIMATE',
    roleFront: '前排', roleBack: '后排',
    facCelestial: '天上军团', facDragonvein: '龙脉', facAbyss: '深渊',
    equipTitle: '装备强化', equipSub: 'EQUIP ENHANCE', equipLv: '强化', enhance: '强化', maxLv: '最大强化', cost: '费用',
    equipBonus: '属性 +6% / 阶段',
    summonTitle: '圣遗物召唤', summonSub: 'SUMMON', summon1: '召唤 ×1', summon10: '召唤 ×10', summonKey: '钥匙召唤',
    summonRes: '召唤结果',
    guildTitle: '墨金会', guildSub: 'GUILD', guildDesc: '公会成员 24/30 · 今日公会签到', guildClaim: '领取签到奖励', guildClaimed: '已签到',
    questTitle: '每日任务', questSub: 'QUEST', questClaim: '领取奖励', questDone: '已领取',
    q1: '通关冒险 1 次', q2: '参加首领战', q3: '使用必杀技 5 次',
    shopTitle: '商店', shopSub: 'SHOP', shopDesc: '用金币兑换强化材料与召唤钥匙', buy: '购买', sold: '已购买',
    eventTitle: '签到活动', eventSub: 'EVENT', eventDesc: '连续签到 7 天赠送黄金召唤 ×10！', eventDay: '签到天数', eventClaim: '每日签到', eventClaimed: '今日已签到',
    advTitle: '选择冒险', advSub: 'ADVENTURE', advEnter: '进入', advCleared: 'CLEAR', advFoes: '敌人',
    s1: '水墨城门', s1d: '守卫遗忘城门的暗黑护卫武士 2 名。',
    s2: '金箔回廊', s2d: '金雕闪耀的回廊，暗黑武士 3 名出没。',
    s3: '王座之影', s3d: '守卫王座的精锐暗黑武士 3 名。',
    settingsTitle: '设置', settingsSub: 'SETTINGS', language: '语言', sound: '音效', resetSave: '重置存档', resetHint: '金币、红宝石、强化与关卡进度将被重置', resetDone: '存档已重置', close: '关闭',
    stageWord: 'STAGE', roundWord: 'ROUND', victory: 'VICTORY', defeat: 'DEFEAT', rewardGold: '金币', rewardRuby: '红宝石', rewardHonor: '荣誉',
    nextStage: '下一关', retry: '再次挑战', toLobby: '返回大厅', queueLabel: 'SKILL QUEUE',
    bossWord: 'WORLD BOSS', arenaWord: 'ARENA', raidWord: 'RAID',
    noGold: '金币不足', noRuby: '红宝石不足', noKey: '钥匙不足', maxed: '已达最大强化',
    enhanced: '强化成功！', ulReady: '必杀技已就绪！', pickSpeed: '战斗速度', paused: '暂停',
    tapUltTip: '点击头像预约必杀技', crit: 'CRIT!', enGuard: '暗黑护卫武士', enBoss: '灾厄黑龙', enShade: '竞技场之影',
    bossSkill: '灾厄吐息', victorySub: '已征服战场', defeatSub: '英雄们倒下了',
    settingsSoundOn: '开', settingsSoundOff: '关', power: '战斗力', ultNotReady: '必杀能量尚未充满'
  }
};

/* hero localized copy */
const HERO_TEXT = {
  seraph: {
    ko: { name: '칠흑 천사 · 대검', title: '무너진 성역의 마지막 심판', quote: '성역은 이미 무너졌다. 남은 건 심판뿐.', pn: '부서진 성광', pd: '아군 전체의 치명타 피해 +12%', an: '홍염 참격', ad: '전방의 적에게 적염 대검으로 180% 피해', un: '칠흑의 심판', ud: '모든 적에게 적염 뇌격 340% 피해를 3회 입힌다' },
    en: { name: 'Ebon Seraph Greatsword', title: 'Last Verdict of a Fallen Sanctuary', quote: 'The sanctuary has already fallen. Only judgment remains.', pn: 'Shattered Halo', pd: '+12% critical damage for all allies', an: 'Crimson Cleave', ad: 'Deals 180% damage to the front enemy with the crimson greatsword', un: 'Ebon Judgment', ud: 'Strikes all enemies with crimson lightning for 340% damage, 3 times' },
    ja: { name: '漆黒の天使・大剣', title: '崩れし聖域の最後の審判', quote: '聖域はすでに崩れた。残るは審判のみ。', pn: '砕けた聖光', pd: '味方全体の会心ダメージ+12%', an: '紅焔斬撃', ad: '前衛の敵に赤焔の大剣で180%ダメージ', un: '漆黒の審判', ud: '全敵に赤焔の雷撃340%を3回与える' },
    zh: { name: '漆黑天使·巨剑', title: '崩塌圣域的最后审判', quote: '圣域早已崩塌，剩下的只有审判。', pn: '破碎圣光', pd: '全体友军暴击伤害 +12%', an: '红焰斩击', ad: '以赤焰巨剑对前方敌人造成 180% 伤害', un: '漆黑审判', ud: '以赤焰雷击对全体敌人造成 3 次 340% 伤害' }
  },
  frost: {
    ko: { name: '빙결의 여제', title: '서리 왕관을 쓴 얼음 군주', quote: '그대의 숨결마저 얼어붙게 하리라.', pn: '서리 왕관', pd: '공격 시 25% 확률로 적을 빙결', an: '빙결 일섬', ad: '단일 적에게 서리 대검으로 200% 피해', un: '절대영도', ud: '모든 적을 얼려 290% 얼음 피해를 2회 입힌다' },
    en: { name: 'Frost Empress', title: 'Ice Sovereign of the Frozen Crown', quote: 'Even your breath shall turn to frost.', pn: 'Frozen Crown', pd: '25% chance to freeze the target on attack', an: 'Glacial Flash', ad: 'Deals 200% damage to one enemy with the frostblade', un: 'Absolute Zero', ud: 'Freezes all enemies, dealing 290% ice damage twice' },
    ja: { name: '氷結の女帝', title: '霜の冠を戴く氷の君主', quote: '其方の息吹さえ凍らせてくれよう。', pn: '霜の王冠', pd: '攻撃時25%で敵を氷結', an: '氷結一閃', ad: '単体の敵に霜の大剣で200%ダメージ', un: '絶対零度', ud: '全敵を凍らせ290%の氷ダメージを2回与える' },
    zh: { name: '冰结女帝', title: '头戴霜冠的寒冰君主', quote: '连你的呼吸也将冻结。', pn: '霜之王冠', pd: '攻击时有 25% 概率冰冻目标', an: '冰结一闪', ad: '以霜之巨剑对单体敌人造成 200% 伤害', un: '绝对零度', ud: '冻结全体敌人，造成 2 次 290% 冰霜伤害' }
  },
  dragon: {
    ko: { name: '적염 용창 장군', title: '쌍룡을 어깨에 얹은 화염의 창병', quote: '두 마리 용이 내 창끝에서 울부짖는다.', pn: '쌍룡의 포효', pd: '전투 시작 시 공격력 +15%', an: '적염 창격', ad: '전열의 적에게 용두 화염창으로 185% 피해', un: '용왕 강림', ud: '거대한 화염룡으로 단일 적에게 500% 피해를 4회 입힌다' },
    en: { name: 'Crimson Wyrm General', title: 'Flame Lancer Bearing Twin Dragons', quote: 'Two dragons roar from the tip of my spear.', pn: 'Twin Dragon Roar', pd: 'ATK +15% at the start of battle', an: 'Crimson Thrust', ad: 'Deals 185% damage to the front enemy with the dragon-head spear', un: "Wyrm King's Descent", ud: 'Summons a great flame dragon, dealing 500% damage 4 times to one enemy' },
    ja: { name: '赤炎龍槍将軍', title: '双龍を肩に宿す炎の槍将', quote: '二頭の龍が我が槍先で咆哮する。', pn: '双龍の咆哮', pd: '戦闘開始時、攻撃力+15%', an: '赤炎槍撃', ad: '前衛の敵に龍頭の炎槍で185%ダメージ', un: '龍王降臨', ud: '巨大な炎龍で単体の敵に500%ダメージを4回与える' },
    zh: { name: '赤炎龙枪将军', title: '肩负双龙的烈焰枪将', quote: '双龙在我的枪尖咆哮。', pn: '双龙咆哮', pd: '战斗开始时攻击力 +15%', an: '赤炎枪击', ad: '以龙首火枪对前排敌人造成 185% 伤害', un: '龙王降临', ud: '召唤巨大火龙，对单体敌人造成 4 次 500% 伤害' }
  },
  sword: {
    ko: { name: '황금 동양 검선 · 백운', title: '다섯 자루 영검을 거느린 검선', quote: '오검귀종 — 만 가지 검을 한 몸에 모으리라.', pn: '오검 공명', pd: '아군 공격마다 영검 게이지 +6', an: '금광 검기', ad: '황금 검기로 단일 적에게 210% 피해', un: '만검귀종', ud: '하늘에서 황금 영검 다섯 자루가 쏟아져 모든 적에게 135% 피해를 5회 입힌다' },
    en: { name: 'Baiyun, Golden Sword Immortal', title: 'Sword Immortal of Five Spirit Blades', quote: 'Ten Thousand Blades Return — every sword shall answer my call.', pn: 'Five-Blade Resonance', pd: 'Blade gauge +6 on every ally attack', an: 'Golden Sword Qi', ad: 'Deals 210% damage to one enemy with golden sword qi', un: 'Ten Thousand Blades Return', ud: 'Five golden spirit blades rain from the heavens, dealing 135% damage 5 times to all enemies' },
    ja: { name: '黄金の東方剣仙・白雲', title: '五振りの霊剣を従える剣仙', quote: '万剣帰宗――万の剣、我が一振りに帰す。', pn: '五剣共鳴', pd: '味方の攻撃ごとに霊剣ゲージ+6', an: '金光剣気', ad: '黄金の剣気で単体の敵に210%ダメージ', un: '万剣帰宗', ud: '天より黄金の霊剣五振りが降り注ぎ、全敵に135%ダメージを5回与える' },
    zh: { name: '黄金东方剑仙·白云', title: '御使五柄灵剑的剑仙', quote: '万剑归宗——万剑皆归吾身。', pn: '五剑共鸣', pd: '友军每次攻击时灵剑能量 +6', an: '金光剑气', ad: '以黄金剑气对单体敌人造成 210% 伤害', un: '万剑归宗', ud: '天降五柄黄金灵剑，对全体敌人造成 5 次 135% 伤害' }
  },
  reaper: {
    ko: { name: '심연의 사신 마도사', title: '붉은 부적과 황천의 낫을 든 사도', quote: '명부의 장부에 그대의 이름을 적어 두었다.', pn: '저주의 부적', pd: '적 처치 시 궁극기 게이지 +20', an: '혼령 수확', ad: '보라빛 낫으로 단일 적에게 190% 피해', un: '황천의 낫', ud: '거대한 황천의 낫이 모든 적을 베어 240% 피해를 2회 입힌다' },
    en: { name: 'Abyssal Reaper Mage', title: 'Apostle of the Crimson Talisman and Nether Scythe', quote: 'Your name is already written in the ledger of the dead.', pn: 'Curse Talisman', pd: 'Ultimate gauge +20 on enemy kill', an: 'Soul Harvest', ad: 'Deals 190% damage to one enemy with the violet scythe', un: "Nether Reaper's Scythe", ud: 'A colossal scythe sweeps all enemies for 240% damage twice' },
    ja: { name: '深淵の死神魔導士', title: '赤き護符と冥府の鎌を操る使徒', quote: '冥府の帳面に其方の名を記しておいた。', pn: '呪いの護符', pd: '敵撃破時、必殺ゲージ+20', an: '魂の収穫', ad: '紫の鎌で単体の敵に190%ダメージ', un: '黄泉の鎌', ud: '巨大な黄泉の鎌が全敵を刈り240%ダメージを2回与える' },
    zh: { name: '深渊死神魔导士', title: '手持赤符与冥河巨镰的使徒', quote: '生死簿上早已写下你的名字。', pn: '诅咒符咒', pd: '击杀敌人时必杀能量 +20', an: '灵魂收割', ad: '以紫镰对单体敌人造成 190% 伤害', un: '黄泉之镰', ud: '巨大黄泉镰刀横扫全体敌人，造成 2 次 240% 伤害' }
  }
};

/* summon pool localized names */
const SUMMON_NAMES = {
  ko: ['흑룡의 심장', '만검귀종 검편', '금박 부적', '서리 왕관 조각', '적염 용린', '묵룡의 비늘', '흑철 검편', '황천의 재'],
  en: ['Heart of the Black Dragon', 'Ten-Thousand Blade Shard', 'Gold-Leaf Talisman', 'Frost Crown Shard', 'Crimson Wyrm Scale', 'Ink Dragon Scale', 'Black Iron Blade Piece', 'Nether Ash'],
  ja: ['黒龍の心臓', '万剣帰宗の剣片', '金箔の護符', '霜の王冠のかけら', '赤炎龍鱗', '墨龍の鱗', '黒鉄の剣片', '黄泉の灰'],
  zh: ['黑龙之心', '万剑归宗剑片', '金箔符咒', '霜冠碎片', '赤炎龙鳞', '墨龙鳞片', '黑铁剑片', '黄泉之灰']
};

/* locked codex silhouette slot */
const LOCKED_SLOTS = [
  { faction: 'abyss', stars: 5 }
];
