/* ═══════════════════════════════════════════════════════════════
   VELDRIN KNIGHTS — 51-Hero Master Roster (5 tiers: UR · SSR · SR · R · N)
   Codex order #01–#51 · 5 elements · 7 roles · 18 owned / 33 reserve
   • Pure Japanese fantasy naming (no Chinese xianxia naming)
   • 3 approved portraits live in assets/heroes/ (yukihime · himura · kaguya);
     the 48 reserve heroes use the tier-framed silhouette emblem
     generated procedurally in js/heroes.js (zero broken images)
   ═══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const HEROES = [
    {
      id: 'yukihime', codexNo: 1, rarity: 'UR', stars: 7, element: 'water', role: 'mage',
      owned: true, level: 60, power: 28400, seed: 0, artMode: 'illustration',
      portrait: 'assets/heroes/yukihime.webp', cardArt: 'assets/heroes/yukihime.webp',
      names: {
        ko: '백면의 무녀 · 유키히메',
        en: 'White-Masked Maiden · Yukihime',
        ja: '白面の巫女 · ユキヒメ',
        tw: '白面巫女 · 雪姬'
      },
      short: { ko: '유키히메', en: 'Yukihime', ja: 'ユキヒメ', tw: '雪姬' },
      lines: {
        ko: [
          '눈이 내려요… 오늘 신사는 유난히 조용하네요.',
          '여우불이 길을 밝혀 주고 있어요. 따라오실래요?',
          '겨울 밤의 달빛은 조금 슬프고, 또 아름답지요.',
          '발밑이 미끄러워요… 조심하세요, 모험가님.'
        ],
        en: [
          'Snow is falling… the shrine is unusually quiet tonight.',
          'The foxfire is lighting the path. Will you follow me?',
          'Winter moonlight is a little sad, and beautiful all the same.',
          'The stones are slippery… please watch your step, adventurer.'
        ],
        ja: [
          '雪が降っています…今夜の神社はひときわ静かですね。',
          '狐火が道を照らしています。ついて来られますか？',
          '冬の月明かりは少し切なくて、でも美しいのです。',
          '足元が滑りやすいです…お気をつけください、冒険者様。'
        ],
        tw: [
          '下雪了呢…今晚的神社格外安靜。',
          '狐火正照亮著道路，要一起來嗎？',
          '冬夜的月光有些寂寞，卻也格外美麗。',
          '腳下很滑…請小心步伐，冒險者。'
        ]
      },
      bio: { ko: '겨울 신사의 백면 무녀. 눈과 여우불을 다스려 전장을 얼어붙은 달빛으로 물들인다.', en: 'White-masked miko of the winter shrine. She commands snow and foxfire to bathe the field in frozen moonlight.', ja: '冬の神社の白面の巫女。雪と狐火を操り、戦場を凍てつく月光で染め上げる。', tw: '冬季神社的白面巫女，操縱雪與狐火，將戰場染上冰封月光。' },
      lines: {
        ko: [
          '눈이 내려요… 오늘 신사는 유난히 조용하네요.',
          '여우불이 길을 밝혀 주고 있어요. 따라오실래요?',
          '겨울 밤의 달빛은 조금 슬프고, 또 아름답지요.',
          '발밑이 미끄러워요… 조심하세요, 모험가님.'
        ],
        en: [
          'Snow is falling… the shrine is unusually quiet tonight.',
          'The foxfire is lighting the path. Will you follow me?',
          'Winter moonlight is a little sad, and beautiful all the same.',
          'The stones are slippery… please watch your step, adventurer.'
        ],
        ja: [
          '雪が降っています…今夜の神社はひときわ静かですね。',
          '狐火が道を照らしています。ついて来られますか？',
          '冬の月明かりは少し切なくて、でも美しいのです。',
          '足元が滑りやすいです…お気をつけください、冒険者様。'
        ],
        tw: [
          '下雪了呢…今晚的神社格外安靜。',
          '狐火正照亮著道路，要一起來嗎？',
          '冬夜的月光有些寂寞，卻也格外美麗。',
          '腳下很滑…請小心步伐，冒險者。'
        ]
      }
    },
    {
      id: 'mikage', codexNo: 2, rarity: 'UR', stars: 7, element: 'light', role: 'healer',
      owned: false, level: 1, power: 27600, seed: 16, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '광휘의 성녀 · 미카게', en: 'Radiance Saint · Mikage', ja: '光輝の聖女 · ミカゲ', tw: '光輝聖女 · 御影' },
      short: { ko: '미카게', en: 'Mikage', ja: 'ミカゲ', tw: '御影' },
      bio: { ko: '빛을 품은 성녀. 성스러운 광휘로 어둠을 씻고 넘어진 아군을 다시 일으킨다.', en: 'A saint who carries the light. Her holy radiance washes away darkness and raises fallen allies.', ja: '光を宿す聖女。聖なる輝きで闇を洗い流し、倒れた仲間を再び立たせる。', tw: '心懷光芒的聖女，以神聖光輝洗淨黑暗，扶起倒下的同伴。' }
    },
    {
      id: 'tsukuyomi', codexNo: 3, rarity: 'UR', stars: 7, element: 'dark', role: 'mage',
      owned: false, level: 1, power: 27900, seed: 17, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '월식의 마도사 · 츠쿠요미', en: 'Eclipse Archmage · Tsukuyomi', ja: '月蝕の魔導士 · ツクヨミ', tw: '月蝕魔導士 · 月讀' },
      short: { ko: '츠쿠요미', en: 'Tsukuyomi', ja: 'ツクヨミ', tw: '月讀' },
      bio: { ko: '월식의 밤에 깨어나는 대마도사. 어둠을 접어 밤하늘을 통째로 무기로 삼는다.', en: 'An archmage who wakes on the night of an eclipse. She folds the dark and turns the whole night sky into a weapon.', ja: '月蝕の夜に目覚める大魔導士。闇を畳み、夜空ごと武器に変える。', tw: '在月蝕之夜甦醒的大魔導士，折疊黑暗，將整片夜空化為武器。' }
    },
    {
      id: 'himura', codexNo: 4, rarity: 'SSR', stars: 6, element: 'fire', role: 'attacker',
      owned: true, level: 57, power: 27300, seed: 2, artMode: 'illustration',
      portrait: 'assets/heroes/himura.webp', cardArt: 'assets/heroes/himura.webp',
      names: { ko: '홍염의 무희 · 히무라', en: 'Crimson Flame Dancer · Himura', ja: '紅焔の舞姫 · ヒムラ', tw: '紅焰舞姬 · 緋村' },
      short: { ko: '히무라', en: 'Himura', ja: 'ヒムラ', tw: '緋村' },
      lines: {
        ko: ['불꽃의 춤은 한순간도 눈을 뗄 수 없게 하지요.', '뜨거운 마음이라면 겨울도 두렵지 않아요.'],
        en: ['My flame dance never lets you look away, does it?', 'With a burning heart, even winter holds no fear.'],
        ja: ['炎の舞は一瞬たりとも目が離せませんよ。', '熱い心があれば冬も怖くありません。'],
        tw: ['火焰之舞讓人一刻也移不開視線呢。', '只要心是炙熱的，冬天也不可怕。']
      },
      short: { ko: '히무라', en: 'Himura', ja: 'ヒムラ', tw: '緋村' },
      lines: {
        ko: ['불꽃의 춤은 한순간도 눈을 뗄 수 없게 하지요.', '뜨거운 마음이라면 겨울도 두렵지 않아요.'],
        en: ['My flame dance never lets you look away, does it?', 'With a burning heart, even winter holds no fear.'],
        ja: ['炎の舞は一瞬たりとも目が離せませんよ。', '熱い心があれば冬も怖くありません。'],
        tw: ['火焰之舞讓人一刻也移不開視線呢。', '只要心是炙熱的，冬天也不可怕。']
      },
      bio: { ko: '홍염의 무희. 불꽃의 춤으로 적진을 휩쓸고 전황을 단숨에 뒤집는다.', en: 'Crimson flame dancer. Her blazing dance sweeps the enemy line and turns a battle in a breath.', ja: '紅焔の舞姫。炎の舞で敵陣を薙ぎ払い、戦況を一息に覆す。', tw: '紅焰舞姬，以火焰之舞橫掃敵陣，一息之間逆轉戰局。' },
      lines: {
        ko: ['불꽃의 춤은 한순간도 눈을 뗄 수 없게 하지요.', '뜨거운 마음이라면 겨울도 두렵지 않아요.'],
        en: ['My flame dance never lets you look away, does it?', 'With a burning heart, even winter holds no fear.'],
        ja: ['炎の舞は一瞬たりとも目が離せませんよ。', '熱い心があれば冬も怖くありません。'],
        tw: ['火焰之舞讓人一刻也移不開視線呢。', '只要心是炙熱的，冬天也不可怕。']
      }
    },
    {
      id: 'kaguya', codexNo: 5, rarity: 'SSR', stars: 6, element: 'dark', role: 'mage',
      owned: true, level: 55, power: 26800, seed: 1, artMode: 'illustration',
      portrait: 'assets/heroes/kaguya.webp', cardArt: 'assets/heroes/kaguya.webp',
      names: { ko: '월하의 공주 · 카구야', en: 'Moonlit Princess · Kaguya', ja: '月下の姫 · カグヤ', tw: '月下公主 · 輝夜' },
      short: { ko: '카구야', en: 'Kaguya', ja: 'カグヤ', tw: '輝夜' },
      lines: {
        ko: ['달빛 아래에서 길을 잃으셨나요? 제가 안내해 드릴게요.', '밤이 깊을수록 별은 더 밝아지는 법이죠.'],
        en: ['Have you lost your way beneath the moon? Let me guide you.', 'The deeper the night, the brighter the stars shine.'],
        ja: ['月明かりの下で道に迷われましたか？ご案内いたします。', '夜が深まるほど、星はより輝くものです。'],
        tw: ['在月光下迷路了嗎？讓我為您引路吧。', '夜色越深，星辰越發明亮。']
      },
      short: { ko: '카구야', en: 'Kaguya', ja: 'カグヤ', tw: '輝夜' },
      lines: {
        ko: ['달빛 아래에서 길을 잃으셨나요? 제가 안내해 드릴게요.', '밤이 깊을수록 별은 더 밝아지는 법이죠.'],
        en: ['Have you lost your way beneath the moon? Let me guide you.', 'The deeper the night, the brighter the stars shine.'],
        ja: ['月明かりの下で道に迷われましたか？ご案内いたします。', '夜が深まるほど、星はより輝くものです。'],
        tw: ['在月光下迷路了嗎？讓我為您引路吧。', '夜色越深，星辰越發明亮。']
      },
      bio: { ko: '월하의 공주. 달빛을 엮어 어둠을 부리고 밤하늘의 별을 무기로 삼는다.', en: 'Moonlit princess. She weaves moonlight into dark arts and wields the stars as weapons.', ja: '月下の姫。月光を編んで闇を操り、夜空の星を武器に変える。', tw: '月下公主，編織月光操縱黑暗，以夜空星辰為武器。' },
      lines: {
        ko: ['달빛 아래에서 길을 잃으셨나요? 제가 안내해 드릴게요.', '밤이 깊을수록 별은 더 밝아지는 법이죠.'],
        en: ['Have you lost your way beneath the moon? Let me guide you.', 'The deeper the night, the brighter the stars shine.'],
        ja: ['月明かりの下で道に迷われましたか？ご案内いたします。', '夜が深まるほど、星はより輝くものです。'],
        tw: ['在月光下迷路了嗎？讓我為您引路吧。', '夜色越深，星辰越發明亮。']
      }
    },
    {
      id: 'seolhwa', codexNo: 6, rarity: 'SSR', stars: 6, element: 'water', role: 'tank',
      owned: true, level: 50, power: 24900, seed: 0, artMode: 'sd',
      portrait: null, cardArt: null,
      names: {
        ko: '설화의 검사 · 설화',
        en: 'Snowblade Knight · Seolhwa',
        ja: '雪華の剣士 · 雪華',
        tw: '雪華劍士 · 雪華'
      },
      short: { ko: '설화', en: 'Seolhwa', ja: '雪華', tw: '雪華' },
      lines: {
        ko: [
          '설화의 검은 눈보다 차갑지 않습니다. 겨울의 길을 열어 드리죠.',
          '얼어붙은 길도 걱정 마세요. 제 검이 앞장섭니다.',
          '눈꽃이 검끝에 내려앉네요… 나쁘지 않은 밤입니다.',
          '대표 영웅이라니… 기대에 어긋나지 않게 해야겠군요.'
        ],
        en: [
          'My blade is no colder than the snow. I will open the winter path.',
          'Leave the frozen road to me — my sword takes the lead.',
          'A snowflake has settled on my blade… not a bad night.',
          'Representative hero… I must not fall short of that trust.'
        ],
        ja: [
          '雪華の剣は雪よりも冷たくはありません。冬の道を切り開きましょう。',
          '凍てつく道もご心配なく。この剣が先導します。',
          '剣先に雪花が舞い降りました…悪くない夜です。',
          '代表英雄とは…その期待を裏切らぬようにせねば。'
        ],
        tw: [
          '雪華之劍不比雪更冷。我會為您開闢冬季的道路。',
          '結冰的道路也不必擔心，我的劍會領頭前行。',
          '雪花落在劍尖上了…今晚還不錯。',
          '代表英雄嗎…我必須不負這份期待。'
        ]
      },
      bio: { ko: '눈보라 속에서도 흔들리지 않는 설화의 검사. 검끝에 서리를 맺어 적의 발을 묶는다.', en: 'A snowblade knight unwavering even in a blizzard. Frost gathers on her blade to bind her foes.', ja: '吹雪の中でも揺るがない雪華の剣士。刃先に霜を結ばせ、敵の足を止める。', tw: '在暴風雪中依然堅定的雪華劍士，以劍尖結霜封住敵人步伐。' },
      lines: {
        ko: [
          '설화의 검은 눈보다 차갑지 않습니다. 겨울의 길을 열어 드리죠.',
          '얼어붙은 길도 걱정 마세요. 제 검이 앞장섭니다.',
          '눈꽃이 검끝에 내려앉네요… 나쁘지 않은 밤입니다.',
          '대표 영웅이라니… 기대에 어긋나지 않게 해야겠군요.'
        ],
        en: [
          'My blade is no colder than the snow. I will open the winter path.',
          'Leave the frozen road to me — my sword takes the lead.',
          'A snowflake has settled on my blade… not a bad night.',
          'Representative hero… I must not fall short of that trust.'
        ],
        ja: [
          '雪華の剣は雪よりも冷たくはありません。冬の道を切り開きましょう。',
          '凍てつく道もご心配なく。この剣が先導します。',
          '剣先に雪花が舞い降りました…悪くない夜です。',
          '代表英雄とは…その期待を裏切らぬようにせねば。'
        ],
        tw: [
          '雪華之劍不比雪更冷。我會為您開闢冬季的道路。',
          '結冰的道路也不必擔心，我的劍會領頭前行。',
          '雪花落在劍尖上了…今晚還不錯。',
          '代表英雄嗎…我必須不負這份期待。'
        ]
      }
    },
    {
      id: 'haru', codexNo: 7, rarity: 'SSR', stars: 6, element: 'fire', role: 'mage',
      owned: true, level: 48, power: 23100, seed: 0, artMode: 'sd',
      portrait: null, cardArt: null,
      names: {
        ko: '여우불 술사 · 하루',
        en: 'Foxfire Mage · Haru',
        ja: '狐火の術士 · ハル',
        tw: '狐火術士 · 小春'
      },
      short: { ko: '하루', en: 'Haru', ja: 'ハル', tw: '小春' },
      lines: {
        ko: [
          '여우불은 따뜻해요! 손 녹이시게요, 어때요?',
          '겨울 숲의 불씨는 하루에게 맡겨 주세요!',
          '달빛에 털이 반짝반짝! 츄라이 츄라이~',
          '모험 가는 거죠? 여우불로 길 밝혀 드릴게요!'
        ],
        en: [
          'Foxfire is warm! Shall we take the chill off your hands?',
          'Leave the embers of the winter forest to Haru!',
          'My fur sparkles in the moonlight! Let us go, let us go~',
          'We are off on an adventure, right? I will light the way with foxfire!'
        ],
        ja: [
          '狐火はあったかいよ！手を温めていく？',
          '冬の森の火種はハルにおまかせ！',
          '月明かりで毛並みがきらきら！レッツゴー〜',
          '冒険に行くんだよね？狐火で道を照らすよ！'
        ],
        tw: [
          '狐火很暖和喔！要不要暖暖手呢？',
          '冬季森林的火種就交給小春吧！',
          '月光下毛髮閃閃發亮！出發出發～',
          '要去冒險對吧？我用狐火為您照亮道路！'
        ]
      },
      bio: { ko: '여우불을 부르는 술사. 따뜻한 불꽃으로 아군을 감싸고 어둠을 밝힌다.', en: 'A mage who summons foxfire. Her warm flames shelter allies and light the dark.', ja: '狐火を呼ぶ術士。温かな炎で仲間を包み、闇を照らす。', tw: '召喚狐火的術士，以溫暖火焰包覆同伴、照亮黑暗。' },
      lines: {
        ko: [
          '여우불은 따뜻해요! 손 녹이시게요, 어때요?',
          '겨울 숲의 불씨는 하루에게 맡겨 주세요!',
          '달빛에 털이 반짝반짝! 츄라이 츄라이~',
          '모험 가는 거죠? 여우불로 길 밝혀 드릴게요!'
        ],
        en: [
          'Foxfire is warm! Shall we take the chill off your hands?',
          'Leave the embers of the winter forest to Haru!',
          'My fur sparkles in the moonlight! Let us go, let us go~',
          'We are off on an adventure, right? I will light the way with foxfire!'
        ],
        ja: [
          '狐火はあったかいよ！手を温めていく？',
          '冬の森の火種はハルにおまかせ！',
          '月明かりで毛並みがきらきら！レッツゴー〜',
          '冒険に行くんだよね？狐火で道を照らすよ！'
        ],
        tw: [
          '狐火很暖和喔！要不要暖暖手呢？',
          '冬季森林的火種就交給小春吧！',
          '月光下毛髮閃閃發亮！出發出發～',
          '要去冒險對吧？我用狐火為您照亮道路！'
        ]
      }
    },
    {
      id: 'kazaha', codexNo: 8, rarity: 'SSR', stars: 6, element: 'wind', role: 'attacker',
      owned: false, level: 1, power: 25000, seed: 18, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '질풍의 검성 · 카자하', en: 'Gale Sword Saint · Kazaha', ja: '疾風の剣聖 · カザハ', tw: '疾風劍聖 · 風羽' },
      short: { ko: '카자하', en: 'Kazaha', ja: 'カザハ', tw: '風羽' },
      bio: { ko: '바람을 베는 검성. 폭풍의 발걸음으로 적의 진형을 한 번에 흩어 놓는다.', en: 'A sword saint who cuts the wind. Her storm-borne steps scatter an enemy formation in one pass.', ja: '風を斬る剣聖。嵐の足取りで敵陣を一息に散らす。', tw: '斬風劍聖，以暴風般的步伐一舉吹散敵陣。' }
    },
    {
      id: 'akari', codexNo: 9, rarity: 'SSR', stars: 6, element: 'light', role: 'tank',
      owned: false, level: 1, power: 24400, seed: 19, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '성휘의 기사단장 · 아카리', en: 'Luminary Commander · Akari', ja: '聖輝の騎士団長 · アカリ', tw: '聖輝騎士團長 · 燈' },
      short: { ko: '아카리', en: 'Akari', ja: 'アカリ', tw: '燈' },
      bio: { ko: '성휘 기사단을 이끄는 단장. 방패에 깃든 빛으로 아군을 향한 모든 공격을 막아선다.', en: 'Commander of the Luminary Knights. The light in her shield stands against every blow aimed at her allies.', ja: '聖輝騎士団を率いる団長。盾に宿る光で仲間へ向かう攻撃をすべて受け止める。', tw: '率領聖輝騎士團的團長，以盾中光芒擋下所有迎向同伴的攻擊。' }
    },
    {
      id: 'shione', codexNo: 10, rarity: 'SSR', stars: 6, element: 'water', role: 'attacker',
      owned: false, level: 1, power: 24000, seed: 20, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '빙해의 창기사 · 시오네', en: 'Frostsea Lancer · Shione', ja: '氷海の槍姫 · シオネ', tw: '冰海槍姬 · 汐音' },
      short: { ko: '시오네', en: 'Shione', ja: 'シオネ', tw: '汐音' },
      bio: { ko: '얼어붙은 바다를 달리는 창기사. 파도처럼 밀려드는 창끝이 적을 얼려 세운다.', en: 'A lancer who rides the frozen sea. Her tide-like spear thrusts freeze foes in place.', ja: '凍てつく海を駆ける槍騎士。波のように押し寄せる穂先が敵を凍てつかせる。', tw: '奔馳於冰封之海的槍騎士，如浪湧來的槍尖將敵人凍結。' }
    },
    {
      id: 'kuroha', codexNo: 11, rarity: 'SSR', stars: 6, element: 'dark', role: 'assassin',
      owned: false, level: 1, power: 24700, seed: 21, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '암야의 처형인 · 쿠로하', en: 'Nightfall Executioner · Kuroha', ja: '闇夜の処刑人 · クロハ', tw: '暗夜處刑人 · 黑羽' },
      short: { ko: '쿠로하', en: 'Kuroha', ja: 'クロハ', tw: '黑羽' },
      bio: { ko: '소리도 빛도 없이 찾아드는 처형인. 검은 깃털이 떨어지는 순간 그림자가 목을 노린다.', en: 'An executioner who arrives without sound or light. The moment a black feather falls, her shadow goes for the throat.', ja: '音も光もなく訪れる処刑人。黒い羽が落ちる瞬間、影が首を狙う。', tw: '無聲無光而至的處刑人，黑羽墜落之時，影子便直取咽喉。' }
    },
    {
      id: 'mizuha', codexNo: 12, rarity: 'SR', stars: 5, element: 'water', role: 'mage',
      owned: true, level: 50, power: 25200, seed: 3, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '빙랑의 현자 · 미즈하', en: 'Frostwave Sage · Mizuha', ja: '氷浪の賢者 · ミズハ', tw: '冰浪賢者 · 水羽' },
      short: { ko: '미즈하', en: 'Mizuha', ja: 'ミズハ', tw: '水羽' },
      lines: {
        ko: ['얼음 호수의 지혜는 차갑게 가라앉아 있지요.', '물의 흐름을 읽으면 길이 보입니다.'],
        en: ['The wisdom of the frozen lake settles deep and cold.', 'Read the flow of water, and the path reveals itself.'],
        ja: ['氷湖の知恵は静かに冷たく澱んでいます。', '水の流れを読めば、道が見えてきます。'],
        tw: ['冰湖的智慧靜靜地沉澱著。', '讀懂了水的流向，道路便會顯現。']
      },
      short: { ko: '미즈하', en: 'Mizuha', ja: 'ミズハ', tw: '水羽' },
      lines: {
        ko: ['얼음 호수의 지혜는 차갑게 가라앉아 있지요.', '물의 흐름을 읽으면 길이 보입니다.'],
        en: ['The wisdom of the frozen lake settles deep and cold.', 'Read the flow of water, and the path reveals itself.'],
        ja: ['氷湖の知恵は静かに冷たく澱んでいます。', '水の流れを読めば、道が見えてきます。'],
        tw: ['冰湖的智慧靜靜地沉澱著。', '讀懂了水的流向，道路便會顯現。']
      },
      bio: { ko: '얼음 호수의 현자. 차가운 물의 지혜로 길을 읽고 아군을 이끈다.', en: 'Sage of the frozen lake. She reads the path through cold water-wisdom and guides her allies.', ja: '氷湖の賢者。冷たい水の知恵で道を読み、仲間を導く。', tw: '冰湖的賢者，以冰冷之水的智慧讀路並引導同伴。' },
      lines: {
        ko: ['얼음 호수의 지혜는 차갑게 가라앉아 있지요.', '물의 흐름을 읽으면 길이 보입니다.'],
        en: ['The wisdom of the frozen lake settles deep and cold.', 'Read the flow of water, and the path reveals itself.'],
        ja: ['氷湖の知恵は静かに冷たく澱んでいます。', '水の流れを読めば、道が見えてきます。'],
        tw: ['冰湖的智慧靜靜地沉澱著。', '讀懂了水的流向，道路便會顯現。']
      }
    },
    {
      id: 'tsukiyo', codexNo: 13, rarity: 'SR', stars: 5, element: 'light', role: 'healer',
      owned: true, level: 58, power: 21900, seed: 10, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '은월의 기도사 · 츠키요', en: 'Silver Moon Oracle · Tsukiyo', ja: '銀月の祈り手 · ツキヨ', tw: '銀月祈禱者 · 月夜' },
      short: { ko: '츠키요', en: 'Tsukiyo', ja: 'ツキヨ', tw: '月夜' },
      lines: {
        ko: ['달이 뜨면 제 힘이 가장 커진답니다.', '은빛 밤하늘 아래, 소원 하나쯤 빌어 보세요.'],
        en: ['When the moon rises, my power is at its peak.', 'Beneath the silver night sky, make a wish or two.'],
        ja: ['月が昇ると、私の力は最も強くなります。', '銀の夜空の下で、願い事をひとつしてみては。'],
        tw: ['月亮升起時，我的力量最為強大。', '在銀色夜空之下，不妨許個願吧。']
      },
      short: { ko: '츠키요', en: 'Tsukiyo', ja: 'ツキヨ', tw: '月夜' },
      lines: {
        ko: ['달이 뜨면 제 힘이 가장 커진답니다.', '은빛 밤하늘 아래, 소원 하나쯤 빌어 보세요.'],
        en: ['When the moon rises, my power is at its peak.', 'Beneath the silver night sky, make a wish or two.'],
        ja: ['月が昇ると、私の力は最も強くなります。', '銀の夜空の下で、願い事をひとつしてみては。'],
        tw: ['月亮升起時，我的力量最為強大。', '在銀色夜空之下，不妨許個願吧。']
      },
      bio: { ko: '은월의 기도사. 달이 뜨면 기도가 힘을 얻어 아군의 상처를 씻는다.', en: 'Silver-moon oracle. When the moon rises her prayers gain power and wash away her allies’ wounds.', ja: '銀月の祈り手。月が昇ると祈りは力を増し、仲間の傷を癒す。', tw: '銀月祈禱者，月升之時祈禱獲得力量，洗去同伴的傷痛。' },
      lines: {
        ko: ['달이 뜨면 제 힘이 가장 커진답니다.', '은빛 밤하늘 아래, 소원 하나쯤 빌어 보세요.'],
        en: ['When the moon rises, my power is at its peak.', 'Beneath the silver night sky, make a wish or two.'],
        ja: ['月が昇ると、私の力は最も強くなります。', '銀の夜空の下で、願い事をひとつしてみては。'],
        tw: ['月亮升起時，我的力量最為強大。', '在銀色夜空之下，不妨許個願吧。']
      }
    },
    {
      id: 'shirasaki', codexNo: 14, rarity: 'SR', stars: 5, element: 'light', role: 'tank',
      owned: true, level: 53, power: 20600, seed: 8, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '백설의 성기사 · 시라사키', en: 'Snowlight Paladin · Shirasaki', ja: '白雪の聖騎士 · シラサキ', tw: '白雪聖騎士 · 白咲' },
      short: { ko: '시라사키', en: 'Shirasaki', ja: 'シラサキ', tw: '白咲' },
      lines: {
        ko: ['백설처럼 맑은 검으로, 길을 열겠습니다.', '성기사의 맹세는 눈보다 순수하고 강철보다 단단합니다.'],
        en: ['With a blade pure as snow, I shall clear the way.', 'A paladin oath is purer than snow and stronger than steel.'],
        ja: ['白雪のように清い剣で、道を切り開きます。', '聖騎士の誓いは雪よりも純粋で、鋼よりも硬いのです。'],
        tw: ['以白雪般澄澈之劍，為您開闢道路。', '聖騎士的誓約比雪更純淨，比鋼更堅定。']
      },
      short: { ko: '시라사키', en: 'Shirasaki', ja: 'シラサキ', tw: '白咲' },
      lines: {
        ko: ['백설처럼 맑은 검으로, 길을 열겠습니다.', '성기사의 맹세는 눈보다 순수하고 강철보다 단단합니다.'],
        en: ['With a blade pure as snow, I shall clear the way.', 'A paladin oath is purer than snow and stronger than steel.'],
        ja: ['白雪のように清い剣で、道を切り開きます。', '聖騎士の誓いは雪よりも純粋で、鋼よりも硬いのです。'],
        tw: ['以白雪般澄澈之劍，為您開闢道路。', '聖騎士的誓約比雪更純淨，比鋼更堅定。']
      },
      bio: { ko: '백설의 성기사. 눈보다 순수한 검으로 맹세를 지키고 전열을 지킨다.', en: 'Snowlight paladin. She guards the front line and keeps her oath with a blade purer than snow.', ja: '白雪の聖騎士。雪より清い剣で誓いを守り、前線を支える。', tw: '白雪聖騎士，以比雪更純淨之劍守護誓約與前線。' },
      lines: {
        ko: ['백설처럼 맑은 검으로, 길을 열겠습니다.', '성기사의 맹세는 눈보다 순수하고 강철보다 단단합니다.'],
        en: ['With a blade pure as snow, I shall clear the way.', 'A paladin oath is purer than snow and stronger than steel.'],
        ja: ['白雪のように清い剣で、道を切り開きます。', '聖騎士の誓いは雪よりも純粋で、鋼よりも硬いのです。'],
        tw: ['以白雪般澄澈之劍，為您開闢道路。', '聖騎士的誓約比雪更純淨，比鋼更堅定。']
      }
    },
    {
      id: 'sakura', codexNo: 15, rarity: 'SR', stars: 5, element: 'wind', role: 'healer',
      owned: true, level: 52, power: 19800, seed: 4, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '봄바람의 치유사 · 사쿠라', en: 'Spring Breeze Healer · Sakura', ja: '春風の癒し手 · サクラ', tw: '春風治癒師 · 櫻' },
      short: { ko: '사쿠라', en: 'Sakura', ja: 'サクラ', tw: '櫻' },
      lines: {
        ko: ['봄바람을 불러 드릴게요. 상처가 스르르 나을 거예요.', '꽃잎이 흩날리는 날엔 왠지 좋은 일이 생기더라고요.'],
        en: ['Let me call a spring breeze — your wounds will melt away.', 'On days when petals drift, something good always finds me.'],
        ja: ['春風を呼びましょう。傷がすっと癒えますよ。', '花びらが舞う日は、なぜかいいことがありますね。'],
        tw: ['讓我喚來春風，傷口會慢慢癒合喔。', '花瓣紛飛的日子，總會有好事情發生呢。']
      },
      short: { ko: '사쿠라', en: 'Sakura', ja: 'サクラ', tw: '櫻' },
      lines: {
        ko: ['봄바람을 불러 드릴게요. 상처가 스르르 나을 거예요.', '꽃잎이 흩날리는 날엔 왠지 좋은 일이 생기더라고요.'],
        en: ['Let me call a spring breeze — your wounds will melt away.', 'On days when petals drift, something good always finds me.'],
        ja: ['春風を呼びましょう。傷がすっと癒えますよ。', '花びらが舞う日は、なぜかいいことがありますね。'],
        tw: ['讓我喚來春風，傷口會慢慢癒合喔。', '花瓣紛飛的日子，總會有好事情發生呢。']
      },
      bio: { ko: '봄바람의 치유사. 꽃잎처럼 가벼운 바람으로 상처를 감싸 준다.', en: 'Spring-breeze healer. Her petal-light wind wraps around wounds and eases them.', ja: '春風の癒し手。花びらのように軽い風で傷を包み込む。', tw: '春風治癒師，以如花瓣般輕盈的風包覆傷口。' },
      lines: {
        ko: ['봄바람을 불러 드릴게요. 상처가 스르르 나을 거예요.', '꽃잎이 흩날리는 날엔 왠지 좋은 일이 생기더라고요.'],
        en: ['Let me call a spring breeze — your wounds will melt away.', 'On days when petals drift, something good always finds me.'],
        ja: ['春風を呼びましょう。傷がすっと癒えますよ。', '花びらが舞う日は、なぜかいいことがありますね。'],
        tw: ['讓我喚來春風，傷口會慢慢癒合喔。', '花瓣紛飛的日子，總會有好事情發生呢。']
      }
    },
    {
      id: 'kurone', codexNo: 16, rarity: 'SR', stars: 5, element: 'dark', role: 'assassin',
      owned: true, level: 48, power: 18200, seed: 5, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '흑장미의 그림자 · 쿠로네', en: 'Black Rose Shadow · Kurone', ja: '黒薔薇の影 · クロネ', tw: '黑薔薇之影 · 黑音' },
      short: { ko: '쿠로네', en: 'Kurone', ja: 'クロネ', tw: '黑音' },
      lines: {
        ko: ['장미는 아름답지만, 가시는 더 날카롭답니다.', '그림자 속에서도 당신의 빛은 보여요.'],
        en: ['Roses are lovely, but their thorns cut deeper.', 'Even in shadow, I can see your light.'],
        ja: ['薔薇は美しいけれど、棘はもっと鋭いのです。', '影の中でも、あなたの光は見えます。'],
        tw: ['薔薇雖美，荊棘卻更鋒利。', '即使在影子裡，我也看得見你的光。']
      },
      short: { ko: '쿠로네', en: 'Kurone', ja: 'クロネ', tw: '黑音' },
      lines: {
        ko: ['장미는 아름답지만, 가시는 더 날카롭답니다.', '그림자 속에서도 당신의 빛은 보여요.'],
        en: ['Roses are lovely, but their thorns cut deeper.', 'Even in shadow, I can see your light.'],
        ja: ['薔薇は美しいけれど、棘はもっと鋭いのです。', '影の中でも、あなたの光は見えます。'],
        tw: ['薔薇雖美，荊棘卻更鋒利。', '即使在影子裡，我也看得見你的光。']
      },
      bio: { ko: '흑장미의 그림자. 가시처럼 날카롭게 급소를 노리는 암살자.', en: 'Shadow of the black rose. An assassin whose thorns strike for the vital point.', ja: '黒薔薇の影。棘のように鋭く急所を狙う暗殺者。', tw: '黑薔薇之影，如荊棘般銳利瞄準要害的暗殺者。' },
      lines: {
        ko: ['장미는 아름답지만, 가시는 더 날카롭답니다.', '그림자 속에서도 당신의 빛은 보여요.'],
        en: ['Roses are lovely, but their thorns cut deeper.', 'Even in shadow, I can see your light.'],
        ja: ['薔薇は美しいけれど、棘はもっと鋭いのです。', '影の中でも、あなたの光は見えます。'],
        tw: ['薔薇雖美，荊棘卻更鋒利。', '即使在影子裡，我也看得見你的光。']
      }
    },
    {
      id: 'aoi', codexNo: 17, rarity: 'SR', stars: 5, element: 'water', role: 'archer',
      owned: true, level: 45, power: 17400, seed: 6, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '창파의 궁수 · 아오이', en: 'Azure Wave Archer · Aoi', ja: '蒼波の弓士 · アオイ', tw: '蒼波弓手 · 葵' },
      short: { ko: '아오이', en: 'Aoi', ja: 'アオイ', tw: '葵' },
      lines: {
        ko: ['파도처럼 흐르는 화살, 놓치지 않아요.', '물결이 길을 알려 줄게요. 따라오세요.'],
        en: ['My arrows flow like waves — I never miss.', 'The ripples will show the way. Follow me.'],
        ja: ['波のように流れる矢、外しはしません。', '波紋が道を教えてくれます。ついてきてください。'],
        tw: ['如波浪流動的箭，我絕不落空。', '漣漪會為我們指路，跟著我吧。']
      },
      short: { ko: '아오이', en: 'Aoi', ja: 'アオイ', tw: '葵' },
      lines: {
        ko: ['파도처럼 흐르는 화살, 놓치지 않아요.', '물결이 길을 알려 줄게요. 따라오세요.'],
        en: ['My arrows flow like waves — I never miss.', 'The ripples will show the way. Follow me.'],
        ja: ['波のように流れる矢、外しはしません。', '波紋が道を教えてくれます。ついてきてください。'],
        tw: ['如波浪流動的箭，我絕不落空。', '漣漪會為我們指路，跟著我吧。']
      },
      bio: { ko: '창파의 궁수. 파도처럼 흐르는 화살로 결코 표적을 놓치지 않는다.', en: 'Azure-wave archer. Her arrows flow like waves and never miss their mark.', ja: '蒼波の弓士。波のように流れる矢は的を外さない。', tw: '蒼波弓手，如波浪流動的箭矢從不落空。' },
      lines: {
        ko: ['파도처럼 흐르는 화살, 놓치지 않아요.', '물결이 길을 알려 줄게요. 따라오세요.'],
        en: ['My arrows flow like waves — I never miss.', 'The ripples will show the way. Follow me.'],
        ja: ['波のように流れる矢、外しはしません。', '波紋が道を教えてくれます。ついてきてください。'],
        tw: ['如波浪流動的箭，我絕不落空。', '漣漪會為我們指路，跟著我吧。']
      }
    },
    {
      id: 'momo', codexNo: 18, rarity: 'SR', stars: 4, element: 'wind', role: 'support',
      owned: true, level: 47, power: 16200, seed: 7, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '복숭아빛 요정 · 모모', en: 'Peach Blossom Sprite · Momo', ja: '桃色の妖精 · モモ', tw: '桃色妖精 · 桃桃' },
      short: { ko: '모모', en: 'Momo', ja: 'モモ', tw: '桃桃' },
      lines: {
        ko: ['복숭아 향기 솔솔~ 기분 좋아지는 주문이에요!', '작은 요정이라도 힘은 보탤 수 있답니다!'],
        en: ['Peachy scents drifting by~ a spell to lift your spirits!', 'Even a tiny sprite can lend a hand!'],
        ja: ['桃の香りふわり〜気分が上がるおまじないです！', '小さな妖精でもお力になれますよ！'],
        tw: ['桃花香氣飄呀飄～這是讓人心情變好的咒語！', '就算是小妖精也能幫上忙的！']
      },
      short: { ko: '모모', en: 'Momo', ja: 'モモ', tw: '桃桃' },
      lines: {
        ko: ['복숭아 향기 솔솔~ 기분 좋아지는 주문이에요!', '작은 요정이라도 힘은 보탤 수 있답니다!'],
        en: ['Peachy scents drifting by~ a spell to lift your spirits!', 'Even a tiny sprite can lend a hand!'],
        ja: ['桃の香りふわり〜気分が上がるおまじないです！', '小さな妖精でもお力になれますよ！'],
        tw: ['桃花香氣飄呀飄～這是讓人心情變好的咒語！', '就算是小妖精也能幫上忙的！']
      },
      bio: { ko: '복숭아빛 요정. 작은 몸집으로 아군의 기운을 북돋는 주문을 건다.', en: 'Peach-blossom sprite. A tiny fairy who casts spells to lift her allies’ spirits.', ja: '桃色の妖精。小さな体で仲間の気を高めるまじないをかける。', tw: '桃色妖精，以小小身軀為同伴施下鼓舞的咒語。' },
      lines: {
        ko: ['복숭아 향기 솔솔~ 기분 좋아지는 주문이에요!', '작은 요정이라도 힘은 보탤 수 있답니다!'],
        en: ['Peachy scents drifting by~ a spell to lift your spirits!', 'Even a tiny sprite can lend a hand!'],
        ja: ['桃の香りふわり〜気分が上がるおまじないです！', '小さな妖精でもお力になれますよ！'],
        tw: ['桃花香氣飄呀飄～這是讓人心情變好的咒語！', '就算是小妖精也能幫上忙的！']
      }
    },
    {
      id: 'midori', codexNo: 19, rarity: 'SR', stars: 4, element: 'wind', role: 'support',
      owned: true, level: 40, power: 13500, seed: 9, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '숲의 순례자 · 미도리', en: 'Forest Pilgrim · Midori', ja: '森の巡礼者 · ミドリ', tw: '森林巡禮者 · 綠' },
      short: { ko: '미도리', en: 'Midori', ja: 'ミドリ', tw: '綠' },
      lines: {
        ko: ['숲의 이끼가 발밑을 부드럽게 감싸 줄 거예요.', '나무들의 속삭임이 오늘은 유난히 기쁘네요.'],
        en: ['The forest moss will cushion every step you take.', 'The trees whisper more joyfully than usual tonight.'],
        ja: ['森の苔が足元をやわらかく包んでくれますよ。', '木々のささやきが、今夜はひときわ嬉しそうです。'],
        tw: ['森林的苔蘚會溫柔地托住您的腳步。', '今晚樹木的低語格外喜悅呢。']
      },
      short: { ko: '미도리', en: 'Midori', ja: 'ミドリ', tw: '綠' },
      lines: {
        ko: ['숲의 이끼가 발밑을 부드럽게 감싸 줄 거예요.', '나무들의 속삭임이 오늘은 유난히 기쁘네요.'],
        en: ['The forest moss will cushion every step you take.', 'The trees whisper more joyfully than usual tonight.'],
        ja: ['森の苔が足元をやわらかく包んでくれますよ。', '木々のささやきが、今夜はひときわ嬉しそうです。'],
        tw: ['森林的苔蘚會溫柔地托住您的腳步。', '今晚樹木的低語格外喜悅呢。']
      },
      bio: { ko: '숲의 순례자. 나무들의 속삭임을 듣고 아군에게 길과 치유를 나눠 준다.', en: 'Forest pilgrim. She listens to the whispers of trees and shares their healing with allies.', ja: '森の巡礼者。木々のささやきを聞き、仲間に癒しを分け与える。', tw: '森林巡禮者，聆聽樹木的低語並與同伴分享療癒。' },
      lines: {
        ko: ['숲의 이끼가 발밑을 부드럽게 감싸 줄 거예요.', '나무들의 속삭임이 오늘은 유난히 기쁘네요.'],
        en: ['The forest moss will cushion every step you take.', 'The trees whisper more joyfully than usual tonight.'],
        ja: ['森の苔が足元をやわらかく包んでくれますよ。', '木々のささやきが、今夜はひときわ嬉しそうです。'],
        tw: ['森林的苔蘚會溫柔地托住您的腳步。', '今晚樹木的低語格外喜悅呢。']
      }
    },
    {
      id: 'homura', codexNo: 20, rarity: 'SR', stars: 5, element: 'fire', role: 'attacker',
      owned: false, level: 1, power: 20800, seed: 22, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '화륜의 무승 · 호무라', en: 'Flame Wheel Monk · Homura', ja: '火輪の武僧 · ホムラ', tw: '火輪武僧 · 焰' },
      short: { ko: '호무라', en: 'Homura', ja: 'ホムラ', tw: '焰' },
      bio: { ko: '불바퀴를 돌리며 싸우는 무승. 주먹이 닿는 곳마다 불꽃이 피어오른다.', en: 'A warrior monk who fights spinning a wheel of fire. Flames bloom wherever his fists land.', ja: '火の輪を回しながら戦う武僧。拳の届くところに炎が咲く。', tw: '轉動火輪而戰的武僧，拳頭所及之處皆綻放火焰。' }
    },
    {
      id: 'fuuka', codexNo: 21, rarity: 'SR', stars: 5, element: 'wind', role: 'support',
      owned: false, level: 1, power: 18600, seed: 23, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '바람꽃의 음유시인 · 후우카', en: 'Windflower Bard · Fuuka', ja: '風花の吟遊詩人 · フウカ', tw: '風花吟遊詩人 · 風花' },
      short: { ko: '후우카', en: 'Fuuka', ja: 'フウカ', tw: '風花' },
      bio: { ko: '바람꽃처럼 떠도는 음유시인. 노랫소리로 아군의 발걸음을 가볍게 만든다.', en: 'A wandering bard like a windflower. Her song makes her allies’ steps light.', ja: '風花のように漂う吟遊詩人。歌声で仲間の足取りを軽くする。', tw: '如風花般漂泊的吟遊詩人，以歌聲使同伴步伐輕盈。' }
    },
    {
      id: 'minamo', codexNo: 22, rarity: 'SR', stars: 5, element: 'water', role: 'mage',
      owned: false, level: 1, power: 20200, seed: 24, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '호반의 정령사 · 미나모', en: 'Lakeside Spirit Caller · Minamo', ja: '湖畔の精霊使い · ミナモ', tw: '湖畔精靈使 · 水面' },
      short: { ko: '미나모', en: 'Minamo', ja: 'ミナモ', tw: '水面' },
      bio: { ko: '호숫가의 정령을 부르는 소환사. 물의 정령이 잔물결로 적을 휘감는다.', en: 'A caller of lakeside spirits. Her water spirits coil around foes in ripples.', ja: '湖の精霊を呼ぶ使い手。水の精霊がさざ波となって敵を絡め取る。', tw: '呼喚湖畔精靈的召喚師，水精靈化為漣漪纏住敵人。' }
    },
    {
      id: 'asahi', codexNo: 23, rarity: 'SR', stars: 5, element: 'light', role: 'attacker',
      owned: false, level: 1, power: 19600, seed: 25, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '여명의 창기사 · 아사히', en: 'Dawn Lancer · Asahi', ja: '黎明の槍騎士 · アサヒ', tw: '黎明槍騎士 · 朝陽' },
      short: { ko: '아사히', en: 'Asahi', ja: 'アサヒ', tw: '朝陽' },
      bio: { ko: '동이 트는 순간 가장 강해지는 창기사. 첫 햇살을 창끝에 담아 내리친다.', en: 'A lancer strongest at daybreak. She strikes with the first ray of dawn on her spear tip.', ja: '夜明けの瞬間に最も強くなる槍騎士。初日の光を穂先に宿して振り下ろす。', tw: '在破曉瞬間最強的槍騎士，將第一道晨光凝於槍尖揮落。' }
    },
    {
      id: 'kaede', codexNo: 24, rarity: 'R', stars: 3, element: 'fire', role: 'archer',
      owned: true, level: 50, power: 11400, seed: 15, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '단풍의 궁수 · 카에데', en: 'Mapleleaf Archer · Kaede', ja: '紅葉の弓士 · カエデ', tw: '楓葉弓手 · 楓' },
      short: { ko: '카에데', en: 'Kaede', ja: 'カエデ', tw: '楓' },
      lines: {
        ko: ['단풍잎처럼 가벼운 화살, 바람을 타고 날아갑니다.', '붉게 물든 길이라면 저에게 맡겨 주세요.'],
        en: ['Arrows light as maple leaves ride the wind.', 'Leave the crimson-dyed path to me.'],
        ja: ['紅葉のように軽い矢は、風に乗って飛びます。', '赤く染まった道なら、私にお任せください。'],
        tw: ['如楓葉般輕盈的箭，乘風飛去。', '染紅的道路就交給我吧。']
      },
      short: { ko: '카에데', en: 'Kaede', ja: 'カエデ', tw: '楓' },
      lines: {
        ko: ['단풍잎처럼 가벼운 화살, 바람을 타고 날아갑니다.', '붉게 물든 길이라면 저에게 맡겨 주세요.'],
        en: ['Arrows light as maple leaves ride the wind.', 'Leave the crimson-dyed path to me.'],
        ja: ['紅葉のように軽い矢は、風に乗って飛びます。', '赤く染まった道なら、私にお任せください。'],
        tw: ['如楓葉般輕盈的箭，乘風飛去。', '染紅的道路就交給我吧。']
      },
      bio: { ko: '단풍의 궁수. 붉게 물든 화살을 바람에 실어 멀리 날려 보낸다.', en: 'Mapleleaf archer. She sends scarlet arrows riding the wind across the field.', ja: '紅葉の弓士。赤く染まった矢を風に乗せ、遠くへ放つ。', tw: '楓葉弓手，讓染紅的箭乘風飛向遠方。' },
      lines: {
        ko: ['단풍잎처럼 가벼운 화살, 바람을 타고 날아갑니다.', '붉게 물든 길이라면 저에게 맡겨 주세요.'],
        en: ['Arrows light as maple leaves ride the wind.', 'Leave the crimson-dyed path to me.'],
        ja: ['紅葉のように軽い矢は、風に乗って飛びます。', '赤く染まった道なら、私にお任せください。'],
        tw: ['如楓葉般輕盈的箭，乘風飛去。', '染紅的道路就交給我吧。']
      }
    },
    {
      id: 'akane', codexNo: 25, rarity: 'R', stars: 3, element: 'fire', role: 'attacker',
      owned: true, level: 46, power: 10600, seed: 12, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '주홍의 검객 · 아카네', en: 'Scarlet Swordswoman · Akane', ja: '朱殷の剣客 · アカネ', tw: '朱紅劍客 · 茜' },
      short: { ko: '아카네', en: 'Akane', ja: 'アカネ', tw: '茜' },
      lines: {
        ko: ['주홍빛 칼날, 눈보다 빠르게 베어 낼게요.', '불 앞에서 손을 녹이실래요? 금방 따뜻해질 거예요.'],
        en: ['My scarlet blade cuts faster than falling snow.', 'Warm your hands by my fire? It will heat up in no time.'],
        ja: ['朱殷の刃、雪よりも速く斬り裂きます。', '火の前で手を温めますか？すぐに暖かくなりますよ。'],
        tw: ['朱紅刀刃，比落雪更快斬出。', '要來火邊暖暖手嗎？馬上就會暖起來的。']
      },
      short: { ko: '아카네', en: 'Akane', ja: 'アカネ', tw: '茜' },
      lines: {
        ko: ['주홍빛 칼날, 눈보다 빠르게 베어 낼게요.', '불 앞에서 손을 녹이실래요? 금방 따뜻해질 거예요.'],
        en: ['My scarlet blade cuts faster than falling snow.', 'Warm your hands by my fire? It will heat up in no time.'],
        ja: ['朱殷の刃、雪よりも速く斬り裂きます。', '火の前で手を温めますか？すぐに暖かくなりますよ。'],
        tw: ['朱紅刀刃，比落雪更快斬出。', '要來火邊暖暖手嗎？馬上就會暖起來的。']
      },
      bio: { ko: '주홍의 검객. 눈보다 빠른 칼로 앞장서서 길을 열어젖힌다.', en: 'Scarlet swordswoman. Her blade, faster than falling snow, cuts a path ahead.', ja: '朱殷の剣客。雪よりも速い刃で先陣を切り開く。', tw: '朱紅劍客，以比落雪更快的刀刃在前方開路。' },
      lines: {
        ko: ['주홍빛 칼날, 눈보다 빠르게 베어 낼게요.', '불 앞에서 손을 녹이실래요? 금방 따뜻해질 거예요.'],
        en: ['My scarlet blade cuts faster than falling snow.', 'Warm your hands by my fire? It will heat up in no time.'],
        ja: ['朱殷の刃、雪よりも速く斬り裂きます。', '火の前で手を温めますか？すぐに暖かくなりますよ。'],
        tw: ['朱紅刀刃，比落雪更快斬出。', '要來火邊暖暖手嗎？馬上就會暖起來的。']
      }
    },
    {
      id: 'tsubaki', codexNo: 26, rarity: 'R', stars: 3, element: 'fire', role: 'attacker',
      owned: false, level: 1, power: 12200, seed: 26, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '동백의 검사 · 츠바키', en: 'Camellia Swordswoman · Tsubaki', ja: '椿の剣士 · ツバキ', tw: '椿劍士 · 椿' },
      short: { ko: '츠바키', en: 'Tsubaki', ja: 'ツバキ', tw: '椿' },
      bio: { ko: '겨울 동백처럼 칼끝이 붉은 검사. 물러서지 않는 일격으로 길을 지킨다.', en: 'A swordswoman whose blade is red as a winter camellia. One unyielding strike holds the line.', ja: '冬椿のように刃先の赤い剣士。退かぬ一撃で道を守る。', tw: '如冬椿般刀尖泛紅的劍士，以一擊不退守護道路。' }
    },
    {
      id: 'nagisa', codexNo: 27, rarity: 'R', stars: 3, element: 'water', role: 'attacker',
      owned: false, level: 1, power: 11800, seed: 27, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '조수의 창수 · 나기사', en: 'Tide Spearman · Nagisa', ja: '潮の槍士 · ナギサ', tw: '潮汐槍士 · 渚' },
      short: { ko: '나기사', en: 'Nagisa', ja: 'ナギサ', tw: '渚' },
      bio: { ko: '밀물 때마다 창을 고쳐 잡는 창수. 파도처럼 밀고 당기며 틈을 노린다.', en: 'A spearman who resets his grip with every rising tide. He pushes and pulls like a wave, hunting for an opening.', ja: '満ち潮ごとに槍を持ち直す槍士。波のように押し引きして隙を狙う。', tw: '每逢漲潮便重整槍勢的槍士，如浪般進退尋找破綻。' }
    },
    {
      id: 'hayate', codexNo: 28, rarity: 'R', stars: 3, element: 'wind', role: 'archer',
      owned: false, level: 1, power: 11200, seed: 28, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '질풍의 척후병 · 하야테', en: 'Gale Scout · Hayate', ja: '疾風の斥候 · ハヤテ', tw: '疾風斥候 · 疾風' },
      short: { ko: '하야테', en: 'Hayate', ja: 'ハヤテ', tw: '疾風' },
      bio: { ko: '바람보다 먼저 적진을 살피는 척후병. 돌아오는 화살은 언제나 정확하다.', en: 'A scout who reads the enemy before the wind arrives. Her returning arrow always finds its mark.', ja: '風より先に敵陣を探る斥候。返す矢はいつも正確だ。', tw: '比風更早偵察敵陣的斥候，回射之箭從不失準。' }
    },
    {
      id: 'hiyori', codexNo: 29, rarity: 'R', stars: 3, element: 'light', role: 'tank',
      owned: false, level: 1, power: 10800, seed: 29, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '햇살의 소녀기사 · 히요리', en: 'Sunny Squire · Hiyori', ja: '陽だまりの従騎士 · ヒヨリ', tw: '暖陽見習騎士 · 日和' },
      short: { ko: '히요리', en: 'Hiyori', ja: 'ヒヨリ', tw: '日和' },
      bio: { ko: '햇살이 드는 창가에서 갑옷을 닦는 소녀기사. 작은 방패로도 앞장을 지킨다.', en: 'A young squire who polishes her armor by the sunny window. Even her small shield holds the front.', ja: '陽だまりの窓辺で鎧を磨く従騎士。小さな盾でも前線を支える。', tw: '在暖陽窗邊擦拭鎧甲的年少騎士，以小盾也能守住前線。' }
    },
    {
      id: 'shizuku', codexNo: 30, rarity: 'R', stars: 3, element: 'dark', role: 'assassin',
      owned: false, level: 1, power: 10500, seed: 30, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '어스름의 닌자 · 시즈쿠', en: 'Dusk Shinobi · Shizuku', ja: '黄昏の忍び · シズク', tw: '黃昏忍者 · 雫' },
      short: { ko: '시즈쿠', en: 'Shizuku', ja: 'シズク', tw: '雫' },
      bio: { ko: '해 질 무렵부터 움직이는 닌자. 그림자에 몸을 녹여 소리 없이 다가간다.', en: 'A shinobi who moves from dusk onward. She melts into the shadows and closes in without a sound.', ja: '夕暮れから動き出す忍び。影に身を溶かし、音もなく近づく。', tw: '自黃昏起行動的忍者，融入影子無聲接近。' }
    },
    {
      id: 'towa', codexNo: 31, rarity: 'R', stars: 3, element: 'fire', role: 'archer',
      owned: false, level: 1, power: 10200, seed: 31, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '불씨의 매사냥꾼 · 토와', en: 'Ember Falconer · Towa', ja: '火種の鷹匠 · トワ', tw: '火種馴鷹人 · 常葉' },
      short: { ko: '토와', en: 'Towa', ja: 'トワ', tw: '常葉' },
      bio: { ko: '불씨를 물고 날아드는 매와 함께 싸우는 사냥꾼. 매가 먼저 적의 시선을 끌어낸다.', en: 'A hunter who fights alongside a hawk that carries living embers. The hawk draws the enemy’s eye first.', ja: '火種をくわえて舞う鷹と共に戦う狩人。鷹がまず敵の視線を誘う。', tw: '與啣著火種飛翔的鷹並肩作戰的獵人，鷹會先引開敵人視線。' }
    },
    {
      id: 'mizuki', codexNo: 32, rarity: 'R', stars: 3, element: 'water', role: 'healer',
      owned: false, level: 1, power: 9900, seed: 32, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '빗물의 약사 · 미즈키', en: 'Rainwater Apothecary · Mizuki', ja: '雨雫の薬師 · ミズキ', tw: '雨滴藥師 · 瑞希' },
      short: { ko: '미즈키', en: 'Mizuki', ja: 'ミズキ', tw: '瑞希' },
      bio: { ko: '비 온 뒤의 약초를 달여 아군의 상처를 씻어 주는 약사.', en: 'An apothecary who brews rain-washed herbs to cleanse her allies’ wounds.', ja: '雨上がりの薬草を煎じて仲間の傷を洗う薬師。', tw: '以雨後藥草煎藥為同伴洗淨傷口的藥師。' }
    },
    {
      id: 'kanae', codexNo: 33, rarity: 'R', stars: 3, element: 'wind', role: 'healer',
      owned: false, level: 1, power: 9600, seed: 33, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '바람의 무녀 · 카나에', en: 'Breeze Shrine Maiden · Kanae', ja: '風の巫女 · カナエ', tw: '風之巫女 · 佳苗' },
      short: { ko: '카나에', en: 'Kanae', ja: 'カナエ', tw: '佳苗' },
      bio: { ko: '바람을 불러 재앙을 멀리 보내는 마을의 무녀. 그 춤은 상처를 가볍게 한다.', en: 'A village miko who calls the breeze to drive off misfortune. Her dance makes wounds feel lighter.', ja: '風を呼び災いを遠ざける村の巫女。その舞は傷を軽くする。', tw: '呼風驅災的村中巫女，其舞能使傷口輕盈。' }
    },
    {
      id: 'sumire', codexNo: 34, rarity: 'R', stars: 3, element: 'light', role: 'support',
      owned: false, level: 1, power: 9400, seed: 34, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '금빛의 기도사 · 스미레', en: 'Golden Oracle · Sumire', ja: '金の祈り手 · スミレ', tw: '金色祈禱者 · 菫' },
      short: { ko: '스미레', en: 'Sumire', ja: 'スミレ', tw: '菫' },
      bio: { ko: '황혼의 들판에서 금빛 기도를 올리는 기도사. 작은 축복이 오래도록 남는다.', en: 'An oracle who offers golden prayers in the twilight fields. Her small blessings linger long.', ja: '夕暮れの野で金の祈りを捧げる祈り手。小さな祝福が長く残る。', tw: '在黃昏原野獻上金色祈禱的祈禱者，小小祝福長久留存。' }
    },
    {
      id: 'mayu', codexNo: 35, rarity: 'R', stars: 3, element: 'dark', role: 'assassin',
      owned: false, level: 1, power: 9200, seed: 35, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '그림자 도적 · 마유', en: 'Shadow Thief · Mayu', ja: '影の盗賊 · マユ', tw: '影之盜賊 · 繭' },
      short: { ko: '마유', en: 'Mayu', ja: 'マユ', tw: '繭' },
      bio: { ko: '발자국조차 남기지 않는 도적. 남의 물건보다 소문을 훔치는 쪽이 특기다.', en: 'A thief who leaves not even a footprint. Stealing rumors suits her better than stealing goods.', ja: '足跡すら残さない盗賊。品物より噂を盗む方が得意だ。', tw: '連足跡都不留下的盜賊，比起物品更擅長偷走傳聞。' }
    },
    {
      id: 'satsuki', codexNo: 36, rarity: 'R', stars: 3, element: 'wind', role: 'attacker',
      owned: false, level: 1, power: 11500, seed: 36, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '초여름의 검사 · 사츠키', en: 'Early Summer Blade · Satsuki', ja: '皐月の剣士 · サツキ', tw: '皐月劍士 · 皋月' },
      short: { ko: '사츠키', en: 'Satsuki', ja: 'サツキ', tw: '皋月' },
      bio: { ko: '초여름 바람을 닮은 검사. 가벼운 발놀림으로 상대의 허를 찌른다.', en: 'A swordswoman like an early summer breeze. Her light footwork finds the opening in any guard.', ja: '初夏の風を思わせる剣士。軽やかな足さばきで虚を突く。', tw: '如初夏微風的劍士，以輕盈步伐直取空隙。' }
    },
    {
      id: 'kanna', codexNo: 37, rarity: 'R', stars: 3, element: 'dark', role: 'mage',
      owned: false, level: 1, power: 8900, seed: 37, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '저주를 푸는 무녀 · 칸나', en: 'Cursebreaker Miko · Kanna', ja: '呪を解く巫女 · カンナ', tw: '解咒巫女 · 神無' },
      short: { ko: '칸나', en: 'Kanna', ja: 'カンナ', tw: '神無' },
      bio: { ko: '남의 저주를 대신 짊어지는 무녀. 그 눈동자는 늘 깊은 밤처럼 가라앉아 있다.', en: 'A miko who carries others’ curses in their stead. Her eyes are always as still as deep night.', ja: '他人の呪いを代わりに背負う巫女。その瞳はいつも深い夜のように沈んでいる。', tw: '替人背負詛咒的巫女，眼眸總如深夜般沉靜。' }
    },
    {
      id: 'yukino', codexNo: 38, rarity: 'N', stars: 2, element: 'water', role: 'healer',
      owned: true, level: 42, power: 9800, seed: 11, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '설원의 견습 무녀 · 유키노', en: 'Snowfield Apprentice · Yukino', ja: '雪原の見習い巫女 · ユキノ', tw: '雪原見習巫女 · 雪乃' },
      short: { ko: '유키노', en: 'Yukino', ja: 'ユキノ', tw: '雪乃' },
      lines: {
        ko: ['아직 수행 중이지만… 열심히 도울게요!', '눈길은 미끄러워요, 제가 앞에서 살펴볼게요.'],
        en: ['I am still in training… but I will do my best to help!', 'The snow path is slippery — I will check the way ahead.'],
        ja: ['まだ修行中ですけど…一生懸命お手伝いします！', '雪道は滑りやすいので、私が前を確かめますね。'],
        tw: ['我還在修行中…但我會努力幫忙的！', '雪路很滑，讓我先去前面看看吧。']
      },
      short: { ko: '유키노', en: 'Yukino', ja: 'ユキノ', tw: '雪乃' },
      lines: {
        ko: ['아직 수행 중이지만… 열심히 도울게요!', '눈길은 미끄러워요, 제가 앞에서 살펴볼게요.'],
        en: ['I am still in training… but I will do my best to help!', 'The snow path is slippery — I will check the way ahead.'],
        ja: ['まだ修行中ですけど…一生懸命お手伝いします！', '雪道は滑りやすいので、私が前を確かめますね。'],
        tw: ['我還在修行中…但我會努力幫忙的！', '雪路很滑，讓我先去前面看看吧。']
      },
      bio: { ko: '설원의 견습 무녀. 아직 배우는 몸이지만 누구보다 성실히 길을 살핀다.', en: 'Snowfield apprentice miko. Still in training, yet she watches the road more diligently than anyone.', ja: '雪原の見習い巫女。まだ修行中だが、誰よりも真面目に道を見守る。', tw: '雪原見習巫女，雖仍在修行，卻比任何人都認真看路。' },
      lines: {
        ko: ['아직 수행 중이지만… 열심히 도울게요!', '눈길은 미끄러워요, 제가 앞에서 살펴볼게요.'],
        en: ['I am still in training… but I will do my best to help!', 'The snow path is slippery — I will check the way ahead.'],
        ja: ['まだ修行中ですけど…一生懸命お手伝いします！', '雪道は滑りやすいので、私が前を確かめますね。'],
        tw: ['我還在修行中…但我會努力幫忙的！', '雪路很滑，讓我先去前面看看吧。']
      }
    },
    {
      id: 'neko', codexNo: 39, rarity: 'N', stars: 2, element: 'dark', role: 'assassin',
      owned: true, level: 41, power: 9200, seed: 14, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '달그림자 고양이 · 네코', en: 'Moonshadow Cat · Neko', ja: '月影の猫娘 · ネコ', tw: '月影貓娘 · 貓音' },
      short: { ko: '네코', en: 'Neko', ja: 'ネコ', tw: '貓音' },
      lines: {
        ko: ['냥… 달빛 아래에선 발소리도 들리지 않는다구요.', '고양이처럼 조용히, 그림자처럼 살며시 도와드릴게요.'],
        en: ['Meow… under the moonlight, not a single footstep is heard.', 'Quiet as a cat, soft as a shadow — I will help you along.'],
        ja: ['にゃ…月明かりの下では足音も立たないんですよ。', '猫のように静かに、影のようにそっとお手伝いします。'],
        tw: ['喵…月光下連腳步聲都聽不見呢。', '像貓一樣安靜、像影子一樣輕柔地幫助您。']
      },
      short: { ko: '네코', en: 'Neko', ja: 'ネコ', tw: '貓音' },
      lines: {
        ko: ['냥… 달빛 아래에선 발소리도 들리지 않는다구요.', '고양이처럼 조용히, 그림자처럼 살며시 도와드릴게요.'],
        en: ['Meow… under the moonlight, not a single footstep is heard.', 'Quiet as a cat, soft as a shadow — I will help you along.'],
        ja: ['にゃ…月明かりの下では足音も立たないんですよ。', '猫のように静かに、影のようにそっとお手伝いします。'],
        tw: ['喵…月光下連腳步聲都聽不見呢。', '像貓一樣安靜、像影子一樣輕柔地幫助您。']
      },
      bio: { ko: '달그림자 고양이. 발소리 없이 그림자처럼 다가가 아군을 돕는다.', en: 'Moonshadow cat. She pads in without a sound, soft as a shadow, to help her allies.', ja: '月影の猫娘。足音も立てず影のように近づき、仲間を助ける。', tw: '月影貓娘，無聲無息如影子般靠近，幫助同伴。' },
      lines: {
        ko: ['냥… 달빛 아래에선 발소리도 들리지 않는다구요.', '고양이처럼 조용히, 그림자처럼 살며시 도와드릴게요.'],
        en: ['Meow… under the moonlight, not a single footstep is heard.', 'Quiet as a cat, soft as a shadow — I will help you along.'],
        ja: ['にゃ…月明かりの下では足音も立たないんですよ。', '猫のように静かに、影のようにそっとお手伝いします。'],
        tw: ['喵…月光下連腳步聲都聽不見呢。', '像貓一樣安靜、像影子一樣輕柔地幫助您。']
      }
    },
    {
      id: 'nami', codexNo: 40, rarity: 'N', stars: 2, element: 'water', role: 'healer',
      owned: true, level: 39, power: 8900, seed: 13, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '파도소리 치유사 · 나미', en: 'Tidecaller Healer · Nami', ja: '波音の癒し手 · ナミ', tw: '浪聲治癒師 · 奈美' },
      short: { ko: '나미', en: 'Nami', ja: 'ナミ', tw: '奈美' },
      lines: {
        ko: ['파도 소리를 들으면 마음이 잔잔해져요.', '바다의 노래로 지친 마음을 달래 드릴게요.'],
        en: ['Listening to the waves always calms my heart.', 'Let the song of the sea soothe your weary heart.'],
        ja: ['波の音を聞くと、心が穏やかになります。', '海の歌で、疲れた心を癒してあげますね。'],
        tw: ['聽著浪聲，心就會平靜下來。', '讓我用大海的歌聲撫慰您疲憊的心吧。']
      },
      short: { ko: '나미', en: 'Nami', ja: 'ナミ', tw: '奈美' },
      lines: {
        ko: ['파도 소리를 들으면 마음이 잔잔해져요.', '바다의 노래로 지친 마음을 달래 드릴게요.'],
        en: ['Listening to the waves always calms my heart.', 'Let the song of the sea soothe your weary heart.'],
        ja: ['波の音を聞くと、心が穏やかになります。', '海の歌で、疲れた心を癒してあげますね。'],
        tw: ['聽著浪聲，心就會平靜下來。', '讓我用大海的歌聲撫慰您疲憊的心吧。']
      },
      bio: { ko: '파도소리 치유사. 바다의 노래로 지친 마음과 상처를 잔잔히 달랜다.', en: 'Tidecaller healer. She soothes weary hearts and wounds with the song of the sea.', ja: '波音の癒し手。海の歌で疲れた心と傷を穏やかに癒す。', tw: '浪聲治癒師，以大海之歌輕柔撫慰疲憊的心與傷口。' },
      lines: {
        ko: ['파도 소리를 들으면 마음이 잔잔해져요.', '바다의 노래로 지친 마음을 달래 드릴게요.'],
        en: ['Listening to the waves always calms my heart.', 'Let the song of the sea soothe your weary heart.'],
        ja: ['波の音を聞くと、心が穏やかになります。', '海の歌で、疲れた心を癒してあげますね。'],
        tw: ['聽著浪聲，心就會平靜下來。', '讓我用大海的歌聲撫慰您疲憊的心吧。']
      }
    },
    {
      id: 'kohana', codexNo: 41, rarity: 'N', stars: 2, element: 'fire', role: 'support',
      owned: false, level: 1, power: 5200, seed: 38, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '마을 빵집 소녀 · 코하나', en: 'Village Baker Girl · Kohana', ja: '村のパン屋の娘 · コハナ', tw: '村裡麵包店女孩 · 小花' },
      short: { ko: '코하나', en: 'Kohana', ja: 'コハナ', tw: '小花' },
      bio: { ko: '신사 앞 빵집의 소녀. 갓 구운 빵 냄새로 지친 모험가들의 기운을 돋운다.', en: 'The girl from the bakery by the shrine. The smell of fresh bread lifts weary adventurers’ spirits.', ja: '神社前のパン屋の娘。焼きたての匂いで疲れた冒険者の元気を引き出す。', tw: '神社前麵包店的女兒，剛出爐的麵包香能提振疲憊冒險者的精神。' }
    },
    {
      id: 'minase', codexNo: 42, rarity: 'N', stars: 2, element: 'water', role: 'support',
      owned: false, level: 1, power: 4900, seed: 39, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '우물 지기의 아들 · 미나세', en: 'Well Keeper’s Son · Minase', ja: '井戸守の少年 · ミナセ', tw: '井守少年 · 水瀨' },
      short: { ko: '미나세', en: 'Minase', ja: 'ミナセ', tw: '水瀨' },
      bio: { ko: '마을 우물을 지키는 소년. 맑은 물을 길어 와 모두의 갈증을 달랜다.', en: 'A boy who keeps the village well. He draws clear water to quench everyone’s thirst.', ja: '村の井戸を守る少年。澄んだ水を汲んで皆の渇きを癒す。', tw: '守護村中水井的少年，汲來清澈之水為眾人解渴。' }
    },
    {
      id: 'fuki', codexNo: 43, rarity: 'N', stars: 2, element: 'wind', role: 'attacker',
      owned: false, level: 1, power: 4600, seed: 40, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '신사 마당 청소부 · 후키', en: 'Shrine Grounds Sweeper · Fuki', ja: '神社の庭師見習い · フキ', tw: '神社庭院見習 · 吹' },
      short: { ko: '후키', en: 'Fuki', ja: 'フキ', tw: '吹' },
      bio: { ko: '새벽마다 신사 마당을 쓸어 모으는 아이. 낙엽을 몰아내는 솜씨는 제법이다.', en: 'A child who sweeps the shrine grounds at dawn. Their knack for driving out fallen leaves is something to see.', ja: '夜明けごとに神社の庭を掃く子。落ち葉を追い払う腕前はなかなかだ。', tw: '每晨打掃神社庭院的孩童，掃落葉的身手相當了得。' }
    },
    {
      id: 'hina', codexNo: 44, rarity: 'N', stars: 2, element: 'light', role: 'support',
      owned: false, level: 1, power: 4400, seed: 41, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '제등 행렬의 소녀 · 히나', en: 'Lantern Parade Girl · Hina', ja: '灯籠行列の少女 · ヒナ', tw: '提燈遊行少女 · 雛' },
      short: { ko: '히나', en: 'Hina', ja: 'ヒナ', tw: '雛' },
      bio: { ko: '축제의 제등 행렬을 앞장서는 소녀. 등불 하나로 어둔 길을 환하게 밝힌다.', en: 'The girl who leads the festival lantern parade. One small flame lights a dark road bright.', ja: '祭りの灯籠行列の先頭を行く少女。ひとつの灯りで暗い道を明るく照らす。', tw: '走在祭典提燈遊行前方的少女，以一盞燈照亮幽暗道路。' }
    },
    {
      id: 'yoi', codexNo: 45, rarity: 'N', stars: 2, element: 'dark', role: 'support',
      owned: false, level: 1, power: 4200, seed: 42, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '밤시장 상인 · 요이', en: 'Night Market Merchant · Yoi', ja: '夜市場の商人 · ヨイ', tw: '夜市商人 · 宵' },
      short: { ko: '요이', en: 'Yoi', ja: 'ヨイ', tw: '宵' },
      bio: { ko: '밤시장을 떠도는 상인. 시세를 읽는 눈은 대단하지만 정작 싸움은 서툴다.', en: 'A merchant who wanders the night market. His eye for prices is sharp, though he is clumsy in a fight.', ja: '夜市場を渡り歩く商人。相場を見る目は確かだが、戦いは苦手だ。', tw: '遊走夜市的商人，看行情的眼光銳利，打起架來卻笨拙。' }
    },
    {
      id: 'komachi', codexNo: 46, rarity: 'N', stars: 2, element: 'fire', role: 'healer',
      owned: false, level: 1, power: 4100, seed: 43, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '여관 일손 · 코마치', en: 'Inn Helper · Komachi', ja: '宿屋の手伝い · コマチ', tw: '旅店幫手 · 小町' },
      short: { ko: '코마치', en: 'Komachi', ja: 'コマチ', tw: '小町' },
      bio: { ko: '역참 여관의 일손. 따뜻한 국물 한 그릇으로 지친 몸을 녹여 준다.', en: 'A hand at the post-town inn. A warm bowl of soup thaws a weary traveler right through.', ja: '宿場の宿屋の手伝い。温かい汁物一杯で疲れた体を温める。', tw: '驛站旅店的幫手，一碗熱湯便能暖透疲憊身軀。' }
    },
    {
      id: 'chiyo', codexNo: 47, rarity: 'N', stars: 2, element: 'water', role: 'attacker',
      owned: false, level: 1, power: 4000, seed: 44, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '강가의 뱃사공 · 치요', en: 'Riverside Ferryman · Chiyo', ja: '川辺の渡し守 · チヨ', tw: '河畔船夫 · 千代' },
      short: { ko: '치요', en: 'Chiyo', ja: 'チヨ', tw: '千代' },
      bio: { ko: '강나루를 오가는 뱃사공. 물살을 읽는 노질이 여간 능숙하지 않다.', en: 'A ferryman on the river crossing. His oar reads the current better than most.', ja: '川の渡し場を行き来する船頭。流れを読む櫂さばきは並ではない。', tw: '往返河渡的船夫，讀水划槳的本事可不一般。' }
    },
    {
      id: 'yuzu', codexNo: 48, rarity: 'N', stars: 2, element: 'wind', role: 'support',
      owned: false, level: 1, power: 3900, seed: 45, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '산길의 행상인 · 유즈', en: 'Mountain Peddler · Yuzu', ja: '山道の行商人 · ユズ', tw: '山路行商 · 柚' },
      short: { ko: '유즈', en: 'Yuzu', ja: 'ユズ', tw: '柚' },
      bio: { ko: '산길을 오르는 행상인. 등짐에는 늘 누군가를 위한 약초가 들어 있다.', en: 'A peddler who climbs the mountain paths. There is always an herb for someone in her pack.', ja: '山道を登る行商人。背負い籠にはいつも誰かのための薬草が入っている。', tw: '登山路的行商，背簍裡總裝著為某人準備的藥草。' }
    },
    {
      id: 'kotori', codexNo: 49, rarity: 'N', stars: 2, element: 'light', role: 'archer',
      owned: false, level: 1, power: 3800, seed: 46, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '마을 전령 · 코토리', en: 'Village Courier · Kotori', ja: '村の伝令使い · コトリ', tw: '村莊傳令 · 小鳥' },
      short: { ko: '코토리', en: 'Kotori', ja: 'コトリ', tw: '小鳥' },
      bio: { ko: '마을 소식을 전하는 전령. 빠른 발과 정확한 활솜씨를 함께 갖췄다.', en: 'A courier who carries village news. Quick of foot and true of aim.', ja: '村の知らせを運ぶ伝令使い。足の速さと弓の正確さを併せ持つ。', tw: '傳遞村莊消息的傳令，腳程飛快、箭術精準。' }
    },
    {
      id: 'kuma', codexNo: 50, rarity: 'N', stars: 2, element: 'dark', role: 'tank',
      owned: false, level: 1, power: 3600, seed: 47, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '산채 요리사 · 쿠마', en: 'Mountain Cook · Kuma', ja: '山の料理人 · クマ', tw: '山林廚師 · 熊' },
      short: { ko: '쿠마', en: 'Kuma', ja: 'クマ', tw: '熊' },
      bio: { ko: '산장에서 국을 끓이는 요리사. 웬만한 공격에는 끄떡도 하지 않는다.', en: 'A cook who ladles stew at the mountain lodge. Ordinary blows barely make him flinch.', ja: '山小屋で鍋を振るう料理人。並の攻撃ではびくともしない。', tw: '在山屋煮湯的廚師，尋常攻擊動搖不了他。' }
    },
    {
      id: 'shion', codexNo: 51, rarity: 'N', stars: 2, element: 'wind', role: 'attacker',
      owned: false, level: 1, power: 3500, seed: 48, artMode: 'illustration',
      portrait: null, cardArt: null,
      names: { ko: '떠돌이 신동 · 시온', en: 'Wandering Prodigy · Shion', ja: '旅の神童 · シオン', tw: '旅之神童 · 詩音' },
      short: { ko: '시온', en: 'Shion', ja: 'シオン', tw: '詩音' },
      bio: { ko: '신사에서 신사로 떠도는 소년. 검을 쥐면 어른도 놀랄 만큼 날카롭다.', en: 'A boy who wanders from shrine to shrine. Put a blade in his hand and even adults are startled.', ja: '神社から神社へ旅する少年。剣を握れば大人も驚くほど鋭い。', tw: '自神社漂流至神社的少年，握起刀來鋒利得令大人也吃驚。' }
    }
  ];

  global.VELDRIN_HERO_DATA = HEROES;
})(window);
