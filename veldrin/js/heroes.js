/* ═══════════════════════════════════════════════════════════════
   VELDRIN KNIGHTS — Step 0.6 Hero Registry & Lobby State
   • HERO_ROSTER : data-driven representative hero definitions
   • ART_SLOTS   : drop-in art override slots (1-line swap, no code change)
   • veldrin.lobby.v1 : teamSlots / nickname / resources / energy (localStorage)
   • setRepresentativeHero(heroId) → instant live swap (event-driven)
   ═══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const LOBBY_KEY = 'veldrin.lobby.v1';

  /* ── Drop-in art override slots ─────────────────────────────────
     ZERO extra AI images are generated for Step 0.6. The procedural
     CSS/SVG winter shrine + hero emblems below stand in until clean,
     UI-free art is dropped in. To swap in real art, just put the file
     under veldrin/assets/ and replace `null` with its path:

       ART_SLOTS.background   = 'assets/bg_lobby_winter.webp'
       ART_SLOTS.heroes.yukihime = 'assets/heroes/yukihime.webp'

     That single line is the whole swap — layout, badges, portrait,
     speech bubble and QC labels stay wired up automatically.        */
  const ART_SLOTS = {
    background: null,
    heroes: {
      yukihime: null,
      seolhwa: null,
      haru: null
    }
  };

  /* ── Hero roster ──────────────────────────────────────────────── */
  const HERO_ROSTER = {
    yukihime: {
      id: 'yukihime',
      slot: 1,
      rarity: 'SSR', stars: 7, element: 'water', level: 60, power: 28400,
      cardArtSrc: 'assets/icon-512.png',
      artMode: 'illustration',
      portraitSrc: 'assets/icon-192.png',
      lobbyArt: null,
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
      }
    },
    seolhwa: {
      id: 'seolhwa',
      slot: 2,
      rarity: 'SSR', stars: 6, element: 'water', level: 50, power: 24900,
      artMode: 'sd',
      portraitSrc: null,
      sdSprite: null,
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
      }
    },
    haru: {
      id: 'haru',
      slot: 3,
      rarity: 'SSR', stars: 6, element: 'fire', level: 48, power: 23100,
      artMode: 'sd',
      portraitSrc: null,
      sdSprite: null,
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
      }
    },

    /* ── Step 0.7 roster : 15 additional holders (element-tinted placeholder silhouettes,
       zero generated images). Each carries a real star-tier frame from
       assets/ui/frames/hero_card_Nstar.png. Real art drops in via ART_SLOTS.heroes[id]. ── */
    himura: {
      id: 'himura', rarity: 'SSR', stars: 6, element: 'fire', level: 57, power: 27300, seed: 2,
      artMode: 'illustration', portraitSrc: null,
      names: { ko: '홍염의 무희 · 히무라', en: 'Crimson Flame Dancer · Himura', ja: '紅焔の舞姫 · ヒムラ', tw: '紅焰舞姬 · 緋村' },
      short: { ko: '히무라', en: 'Himura', ja: 'ヒムラ', tw: '緋村' },
      lines: {
        ko: ['불꽃의 춤은 한순간도 눈을 뗄 수 없게 하지요.', '뜨거운 마음이라면 겨울도 두렵지 않아요.'],
        en: ['My flame dance never lets you look away, does it?', 'With a burning heart, even winter holds no fear.'],
        ja: ['炎の舞は一瞬たりとも目が離せませんよ。', '熱い心があれば冬も怖くありません。'],
        tw: ['火焰之舞讓人一刻也移不開視線呢。', '只要心是炙熱的，冬天也不可怕。']
      }
    },
    kaguya: {
      id: 'kaguya', rarity: 'SSR', stars: 6, element: 'dark', level: 55, power: 26800, seed: 1,
      artMode: 'illustration', portraitSrc: null,
      names: { ko: '월하의 공주 · 카구야', en: 'Moonlit Princess · Kaguya', ja: '月下の姫 · カグヤ', tw: '月下公主 · 輝夜' },
      short: { ko: '카구야', en: 'Kaguya', ja: 'カグヤ', tw: '輝夜' },
      lines: {
        ko: ['달빛 아래에서 길을 잃으셨나요? 제가 안내해 드릴게요.', '밤이 깊을수록 별은 더 밝아지는 법이죠.'],
        en: ['Have you lost your way beneath the moon? Let me guide you.', 'The deeper the night, the brighter the stars shine.'],
        ja: ['月明かりの下で道に迷われましたか？ご案内いたします。', '夜が深まるほど、星はより輝くものです。'],
        tw: ['在月光下迷路了嗎？讓我為您引路吧。', '夜色越深，星辰越發明亮。']
      }
    },
    mizuha: {
      id: 'mizuha', rarity: 'SSR', stars: 6, element: 'water', level: 50, power: 25200, seed: 3,
      artMode: 'illustration', portraitSrc: null,
      names: { ko: '빙랑의 현자 · 미즈하', en: 'Frostwave Sage · Mizuha', ja: '氷浪の賢者 · ミズハ', tw: '冰浪賢者 · 水羽' },
      short: { ko: '미즈하', en: 'Mizuha', ja: 'ミズハ', tw: '水羽' },
      lines: {
        ko: ['얼음 호수의 지혜는 차갑게 가라앉아 있지요.', '물의 흐름을 읽으면 길이 보입니다.'],
        en: ['The wisdom of the frozen lake settles deep and cold.', 'Read the flow of water, and the path reveals itself.'],
        ja: ['氷湖の知恵は静かに冷たく澱んでいます。', '水の流れを読めば、道が見えてきます。'],
        tw: ['冰湖的智慧靜靜地沉澱著。', '讀懂了水的流向，道路便會顯現。']
      }
    },
    tsukiyo: {
      id: 'tsukiyo', rarity: 'SR', stars: 5, element: 'light', level: 58, power: 21900, seed: 10,
      artMode: 'illustration', portraitSrc: null,
      names: { ko: '은월의 기도사 · 츠키요', en: 'Silver Moon Oracle · Tsukiyo', ja: '銀月の祈り手 · ツキヨ', tw: '銀月祈禱者 · 月夜' },
      short: { ko: '츠키요', en: 'Tsukiyo', ja: 'ツキヨ', tw: '月夜' },
      lines: {
        ko: ['달이 뜨면 제 힘이 가장 커진답니다.', '은빛 밤하늘 아래, 소원 하나쯤 빌어 보세요.'],
        en: ['When the moon rises, my power is at its peak.', 'Beneath the silver night sky, make a wish or two.'],
        ja: ['月が昇ると、私の力は最も強くなります。', '銀の夜空の下で、願い事をひとつしてみては。'],
        tw: ['月亮升起時，我的力量最為強大。', '在銀色夜空之下，不妨許個願吧。']
      }
    },
    shirasaki: {
      id: 'shirasaki', rarity: 'SR', stars: 5, element: 'light', level: 53, power: 20600, seed: 8,
      artMode: 'illustration', portraitSrc: null,
      names: { ko: '백설의 성기사 · 시라사키', en: 'Snowlight Paladin · Shirasaki', ja: '白雪の聖騎士 · シラサキ', tw: '白雪聖騎士 · 白咲' },
      short: { ko: '시라사키', en: 'Shirasaki', ja: 'シラサキ', tw: '白咲' },
      lines: {
        ko: ['백설처럼 맑은 검으로, 길을 열겠습니다.', '성기사의 맹세는 눈보다 순수하고 강철보다 단단합니다.'],
        en: ['With a blade pure as snow, I shall clear the way.', 'A paladin oath is purer than snow and stronger than steel.'],
        ja: ['白雪のように清い剣で、道を切り開きます。', '聖騎士の誓いは雪よりも純粋で、鋼よりも硬いのです。'],
        tw: ['以白雪般澄澈之劍，為您開闢道路。', '聖騎士的誓約比雪更純淨，比鋼更堅定。']
      }
    },
    sakura: {
      id: 'sakura', rarity: 'SR', stars: 5, element: 'wind', level: 52, power: 19800, seed: 4,
      artMode: 'illustration', portraitSrc: null,
      names: { ko: '봄바람의 치유사 · 사쿠라', en: 'Spring Breeze Healer · Sakura', ja: '春風の癒し手 · サクラ', tw: '春風治癒師 · 櫻' },
      short: { ko: '사쿠라', en: 'Sakura', ja: 'サクラ', tw: '櫻' },
      lines: {
        ko: ['봄바람을 불러 드릴게요. 상처가 스르르 나을 거예요.', '꽃잎이 흩날리는 날엔 왠지 좋은 일이 생기더라고요.'],
        en: ['Let me call a spring breeze — your wounds will melt away.', 'On days when petals drift, something good always finds me.'],
        ja: ['春風を呼びましょう。傷がすっと癒えますよ。', '花びらが舞う日は、なぜかいいことがありますね。'],
        tw: ['讓我喚來春風，傷口會慢慢癒合喔。', '花瓣紛飛的日子，總會有好事情發生呢。']
      }
    },
    kurone: {
      id: 'kurone', rarity: 'SR', stars: 5, element: 'dark', level: 48, power: 18200, seed: 5,
      artMode: 'illustration', portraitSrc: null,
      names: { ko: '흑장미의 그림자 · 쿠로네', en: 'Black Rose Shadow · Kurone', ja: '黒薔薇の影 · クロネ', tw: '黑薔薇之影 · 黑音' },
      short: { ko: '쿠로네', en: 'Kurone', ja: 'クロネ', tw: '黑音' },
      lines: {
        ko: ['장미는 아름답지만, 가시는 더 날카롭답니다.', '그림자 속에서도 당신의 빛은 보여요.'],
        en: ['Roses are lovely, but their thorns cut deeper.', 'Even in shadow, I can see your light.'],
        ja: ['薔薇は美しいけれど、棘はもっと鋭いのです。', '影の中でも、あなたの光は見えます。'],
        tw: ['薔薇雖美，荊棘卻更鋒利。', '即使在影子裡，我也看得見你的光。']
      }
    },
    aoi: {
      id: 'aoi', rarity: 'SR', stars: 5, element: 'water', level: 45, power: 17400, seed: 6,
      artMode: 'illustration', portraitSrc: null,
      names: { ko: '창파의 궁수 · 아오이', en: 'Azure Wave Archer · Aoi', ja: '蒼波の弓士 · アオイ', tw: '蒼波弓手 · 葵' },
      short: { ko: '아오이', en: 'Aoi', ja: 'アオイ', tw: '葵' },
      lines: {
        ko: ['파도처럼 흐르는 화살, 놓치지 않아요.', '물결이 길을 알려 줄게요. 따라오세요.'],
        en: ['My arrows flow like waves — I never miss.', 'The ripples will show the way. Follow me.'],
        ja: ['波のように流れる矢、外しはしません。', '波紋が道を教えてくれます。ついてきてください。'],
        tw: ['如波浪流動的箭，我絕不落空。', '漣漪會為我們指路，跟著我吧。']
      }
    },
    momo: {
      id: 'momo', rarity: 'SR', stars: 4, element: 'wind', level: 47, power: 16200, seed: 7,
      artMode: 'illustration', portraitSrc: null,
      names: { ko: '복숭아빛 요정 · 모모', en: 'Peach Blossom Sprite · Momo', ja: '桃色の妖精 · モモ', tw: '桃色妖精 · 桃桃' },
      short: { ko: '모모', en: 'Momo', ja: 'モモ', tw: '桃桃' },
      lines: {
        ko: ['복숭아 향기 솔솔~ 기분 좋아지는 주문이에요!', '작은 요정이라도 힘은 보탤 수 있답니다!'],
        en: ['Peachy scents drifting by~ a spell to lift your spirits!', 'Even a tiny sprite can lend a hand!'],
        ja: ['桃の香りふわり〜気分が上がるおまじないです！', '小さな妖精でもお力になれますよ！'],
        tw: ['桃花香氣飄呀飄～這是讓人心情變好的咒語！', '就算是小妖精也能幫上忙的！']
      }
    },
    midori: {
      id: 'midori', rarity: 'SR', stars: 4, element: 'wind', level: 40, power: 13500, seed: 9,
      artMode: 'illustration', portraitSrc: null,
      names: { ko: '숲의 순례자 · 미도리', en: 'Forest Pilgrim · Midori', ja: '森の巡礼者 · ミドリ', tw: '森林巡禮者 · 綠' },
      short: { ko: '미도리', en: 'Midori', ja: 'ミドリ', tw: '綠' },
      lines: {
        ko: ['숲의 이끼가 발밑을 부드럽게 감싸 줄 거예요.', '나무들의 속삭임이 오늘은 유난히 기쁘네요.'],
        en: ['The forest moss will cushion every step you take.', 'The trees whisper more joyfully than usual tonight.'],
        ja: ['森の苔が足元をやわらかく包んでくれますよ。', '木々のささやきが、今夜はひときわ嬉しそうです。'],
        tw: ['森林的苔蘚會溫柔地托住您的腳步。', '今晚樹木的低語格外喜悅呢。']
      }
    },
    kaede: {
      id: 'kaede', rarity: 'R', stars: 3, element: 'fire', level: 50, power: 11400, seed: 15,
      artMode: 'illustration', portraitSrc: null,
      names: { ko: '단풍의 궁수 · 카에데', en: 'Mapleleaf Archer · Kaede', ja: '紅葉の弓士 · カエデ', tw: '楓葉弓手 · 楓' },
      short: { ko: '카에데', en: 'Kaede', ja: 'カエデ', tw: '楓' },
      lines: {
        ko: ['단풍잎처럼 가벼운 화살, 바람을 타고 날아갑니다.', '붉게 물든 길이라면 저에게 맡겨 주세요.'],
        en: ['Arrows light as maple leaves ride the wind.', 'Leave the crimson-dyed path to me.'],
        ja: ['紅葉のように軽い矢は、風に乗って飛びます。', '赤く染まった道なら、私にお任せください。'],
        tw: ['如楓葉般輕盈的箭，乘風飛去。', '染紅的道路就交給我吧。']
      }
    },
    akane: {
      id: 'akane', rarity: 'R', stars: 3, element: 'fire', level: 46, power: 10600, seed: 12,
      artMode: 'illustration', portraitSrc: null,
      names: { ko: '주홍의 검객 · 아카네', en: 'Scarlet Swordswoman · Akane', ja: '朱殷の剣客 · アカネ', tw: '朱紅劍客 · 茜' },
      short: { ko: '아카네', en: 'Akane', ja: 'アカネ', tw: '茜' },
      lines: {
        ko: ['주홍빛 칼날, 눈보다 빠르게 베어 낼게요.', '불 앞에서 손을 녹이실래요? 금방 따뜻해질 거예요.'],
        en: ['My scarlet blade cuts faster than falling snow.', 'Warm your hands by my fire? It will heat up in no time.'],
        ja: ['朱殷の刃、雪よりも速く斬り裂きます。', '火の前で手を温めますか？すぐに暖かくなりますよ。'],
        tw: ['朱紅刀刃，比落雪更快斬出。', '要來火邊暖暖手嗎？馬上就會暖起來的。']
      }
    },
    yukino: {
      id: 'yukino', rarity: 'R', stars: 3, element: 'water', level: 42, power: 9800, seed: 11,
      artMode: 'illustration', portraitSrc: null,
      names: { ko: '설원의 견습 무녀 · 유키노', en: 'Snowfield Apprentice · Yukino', ja: '雪原の見習い巫女 · ユキノ', tw: '雪原見習巫女 · 雪乃' },
      short: { ko: '유키노', en: 'Yukino', ja: 'ユキノ', tw: '雪乃' },
      lines: {
        ko: ['아직 수행 중이지만… 열심히 도울게요!', '눈길은 미끄러워요, 제가 앞에서 살펴볼게요.'],
        en: ['I am still in training… but I will do my best to help!', 'The snow path is slippery — I will check the way ahead.'],
        ja: ['まだ修行中ですけど…一生懸命お手伝いします！', '雪道は滑りやすいので、私が前を確かめますね。'],
        tw: ['我還在修行中…但我會努力幫忙的！', '雪路很滑，讓我先去前面看看吧。']
      }
    },
    neko: {
      id: 'neko', rarity: 'R', stars: 3, element: 'dark', level: 41, power: 9200, seed: 14,
      artMode: 'illustration', portraitSrc: null,
      names: { ko: '달그림자 고양이 · 네코', en: 'Moonshadow Cat · Neko', ja: '月影の猫娘 · ネコ', tw: '月影貓娘 · 貓音' },
      short: { ko: '네코', en: 'Neko', ja: 'ネコ', tw: '貓音' },
      lines: {
        ko: ['냥… 달빛 아래에선 발소리도 들리지 않는다구요.', '고양이처럼 조용히, 그림자처럼 살며시 도와드릴게요.'],
        en: ['Meow… under the moonlight, not a single footstep is heard.', 'Quiet as a cat, soft as a shadow — I will help you along.'],
        ja: ['にゃ…月明かりの下では足音も立たないんですよ。', '猫のように静かに、影のようにそっとお手伝いします。'],
        tw: ['喵…月光下連腳步聲都聽不見呢。', '像貓一樣安靜、像影子一樣輕柔地幫助您。']
      }
    },
    nami: {
      id: 'nami', rarity: 'R', stars: 3, element: 'water', level: 39, power: 8900, seed: 13,
      artMode: 'illustration', portraitSrc: null,
      names: { ko: '파도소리 치유사 · 나미', en: 'Tidecaller Healer · Nami', ja: '波音の癒し手 · ナミ', tw: '浪聲治癒師 · 奈美' },
      short: { ko: '나미', en: 'Nami', ja: 'ナミ', tw: '奈美' },
      lines: {
        ko: ['파도 소리를 들으면 마음이 잔잔해져요.', '바다의 노래로 지친 마음을 달래 드릴게요.'],
        en: ['Listening to the waves always calms my heart.', 'Let the song of the sea soothe your weary heart.'],
        ja: ['波の音を聞くと、心が穏やかになります。', '海の歌で、疲れた心を癒してあげますね。'],
        tw: ['聽著浪聲，心就會平靜下來。', '讓我用大海的歌聲撫慰您疲憊的心吧。']
      }
    }
  };

  const ROSTER_IDS = [
    'yukihime', 'seolhwa', 'haru', 'himura', 'kaguya', 'mizuha',
    'tsukiyo', 'shirasaki', 'sakura', 'kurone', 'aoi', 'momo', 'midori',
    'kaede', 'akane', 'yukino', 'neko', 'nami'
  ];
  const DEFAULT_SLOTS = ['yukihime', 'seolhwa', 'haru', 'sakura', 'shirasaki'];
  const TEAM_SIZE = 5;
  const ROSTER_MAX = 24;
  const RARITY_RANK = { R: 1, SR: 2, SSR: 3 };
  const ELEMENTS = ['fire', 'water', 'wind', 'light', 'dark'];
  const ELEMENT_META = {
    fire:  { c1: '#ffd08a', c2: '#ff6a3d', c3: '#5a1520', deep: '#2a0d16', badge: '#ff7a45' },
    water: { c1: '#b9e9ff', c2: '#3f8bff', c3: '#122f6e', deep: '#0a1738', badge: '#4aa0ff' },
    wind:  { c1: '#c6f8cf', c2: '#34c79a', c3: '#0e4a46', deep: '#08201f', badge: '#3fd0a0' },
    light: { c1: '#fff5cf', c2: '#ffc94f', c3: '#7a4f14', deep: '#2a1d08', badge: '#ffcf5c' },
    dark:  { c1: '#e0cfff', c2: '#8a58ff', c3: '#2c1668', deep: '#150a34', badge: '#a074ff' }
  };

  /* ── helpers ──────────────────────────────────────────────────── */
  function pick(map, lang) {
    if (!map) return '';
    return map[lang] || map.en || map.ko || '';
  }
  function getHero(id) { return HERO_ROSTER[id] || null; }
  function displayName(id, lang) {
    const h = getHero(id);
    return h ? pick(h.names, lang) : '';
  }
  function shortName(id, lang) {
    const h = getHero(id);
    return h ? pick(h.short, lang) : '';
  }
  function bubbleLines(id, lang) {
    const h = getHero(id);
    if (!h || !h.lines) return [];
    return h.lines[lang] || h.lines.en || h.lines.ko || [];
  }
  function artSlot(id) {
    return (ART_SLOTS.heroes && ART_SLOTS.heroes[id]) || null;
  }
  function backgroundSlot() { return ART_SLOTS.background || null; }

  /* ── roster helpers (Step 0.7) ────────────────────────────────── */
  function elementOf(id) {
    const h = getHero(id);
    return (h && h.element) || 'light';
  }
  function elementMeta(element) {
    return ELEMENT_META[element] || ELEMENT_META.light;
  }
  function rarityOf(id) {
    const h = getHero(id);
    return (h && h.rarity) || 'R';
  }
  function rarityRank(rarity) { return RARITY_RANK[rarity] || 0; }
  function frameSrc(id) {
    const h = getHero(id);
    const stars = Math.max(1, Math.min(7, (h && h.stars) || 1));
    return 'assets/ui/frames/hero_card_' + stars + 'star.png';
  }
  function getOwnedIds() { return ROSTER_IDS.slice(); }
  function getRosterCounts() {
    const out = { all: ROSTER_IDS.length, SSR: 0, SR: 0, R: 0 };
    for (let i = 0; i < ROSTER_IDS.length; i++) {
      const r = rarityOf(ROSTER_IDS[i]);
      if (out[r] != null) out[r]++;
    }
    return out;
  }
  function getTeamSlotOf(heroId) {
    return state.teamSlots.indexOf(heroId); // -1 when not deployed, 0..4 otherwise
  }
  function getTeamPower() {
    let total = 0;
    for (let i = 0; i < state.teamSlots.length; i++) {
      const h = HERO_ROSTER[state.teamSlots[i]];
      if (h && typeof h.power === 'number') total += h.power;
    }
    return total;
  }

  /* ── persistent lobby state (veldrin.lobby.v1) ────────────────── */
  function defaultState() {
    return {
      v: 1,
      nickname: '',
      teamSlots: DEFAULT_SLOTS.slice(),
      gold: 12500,
      gems: 1200,
      energy: { value: 120, max: 120, updatedAt: Date.now(), regenMs: 60000 },
      stage: '1-1'
    };
  }

  function readRaw() {
    try { return JSON.parse(global.localStorage.getItem(LOBBY_KEY) || 'null'); }
    catch (e) { return null; }
  }

  function sanitize(raw) {
    const d = defaultState();
    if (!raw || typeof raw !== 'object') return d;
    if (typeof raw.nickname === 'string') {
      const n = raw.nickname.trim().slice(0, 12);
      if (n) d.nickname = n;
    }
    if (Array.isArray(raw.teamSlots)) {
      const slots = [];
      const used = {};
      for (let i = 0; i < TEAM_SIZE; i++) {
        const id = raw.teamSlots[i];
        if (typeof id === 'string' && HERO_ROSTER[id] && !used[id]) { slots[i] = id; used[id] = true; }
      }
      for (let i = 0; i < TEAM_SIZE; i++) {
        if (slots[i]) continue;
        let fillId = null;
        for (let k = 0; k < DEFAULT_SLOTS.length; k++) {
          if (!used[DEFAULT_SLOTS[k]]) { fillId = DEFAULT_SLOTS[k]; break; }
        }
        if (!fillId) {
          for (let k = 0; k < ROSTER_IDS.length; k++) {
            if (!used[ROSTER_IDS[k]]) { fillId = ROSTER_IDS[k]; break; }
          }
        }
        if (fillId) { slots[i] = fillId; used[fillId] = true; }
      }
      d.teamSlots = slots;
    }
    if (typeof raw.gold === 'number' && isFinite(raw.gold)) d.gold = Math.max(0, Math.round(raw.gold));
    if (typeof raw.gems === 'number' && isFinite(raw.gems)) d.gems = Math.max(0, Math.round(raw.gems));
    if (raw.energy && typeof raw.energy === 'object') {
      const max = (typeof raw.energy.max === 'number' && raw.energy.max > 0) ? Math.round(raw.energy.max) : 120;
      let val = (typeof raw.energy.value === 'number' && isFinite(raw.energy.value)) ? Math.round(raw.energy.value) : max;
      val = Math.max(0, Math.min(max, val));
      let regen = (typeof raw.energy.regenMs === 'number' && raw.energy.regenMs >= 1000) ? Math.round(raw.energy.regenMs) : 60000;
      let updated = (typeof raw.energy.updatedAt === 'number' && isFinite(raw.energy.updatedAt)) ? raw.energy.updatedAt : Date.now();
      if (updated > Date.now() + 5000) updated = Date.now();
      d.energy = { value: val, max: max, updatedAt: updated, regenMs: regen };
    }
    if (typeof raw.stage === 'string' && /^\d+-\d+$/.test(raw.stage)) d.stage = raw.stage;
    return d;
  }

  let state = sanitize(readRaw());

  function save() {
    try { global.localStorage.setItem(LOBBY_KEY, JSON.stringify(state)); } catch (e) { /* private mode */ }
  }
  save();

  /* ── events ───────────────────────────────────────────────────── */
  const listeners = [];
  function emit(type, detail) {
    const ev = Object.assign({ type: type }, detail || {});
    for (let i = 0; i < listeners.length; i++) {
      try { listeners[i](ev); } catch (e) { /* keep other listeners alive */ }
    }
  }
  function subscribe(fn) {
    if (typeof fn !== 'function') return function () {};
    listeners.push(fn);
    return function () {
      const i = listeners.indexOf(fn);
      if (i >= 0) listeners.splice(i, 1);
    };
  }

  /* ── representative hero (Slot 1) ─────────────────────────────── */
  function getTeamSlots() { return state.teamSlots.slice(); }
  function getRepresentativeHeroId() { return state.teamSlots[0]; }
  function getRepresentativeHero() { return HERO_ROSTER[state.teamSlots[0]] || HERO_ROSTER[ROSTER_IDS[0]]; }

  function setRepresentativeHero(heroId) {
    if (!HERO_ROSTER[heroId]) return false;
    const prev = state.teamSlots[0];
    if (prev === heroId) return false;
    state.teamSlots[0] = heroId;
    // keep the roster a permutation (swap the outgoing representative to the hero's own slot)
    const other = state.teamSlots.indexOf(heroId, 1);
    if (other > 0) state.teamSlots[other] = prev;
    save();
    emit('hero', { heroId: heroId, prev: prev, slot: 1, leaderChanged: true });
    return true;
  }

  function setSlot(index, heroId) {
    if (index === 0) return setRepresentativeHero(heroId);
    if (!HERO_ROSTER[heroId] || index < 0 || index >= state.teamSlots.length) return false;
    const prev = state.teamSlots[index];
    if (prev === heroId) return false;
    state.teamSlots[index] = heroId;
    const other = state.teamSlots.indexOf(heroId);
    if (other >= 0 && other !== index) state.teamSlots[other] = prev;
    save();
    emit('hero', { heroId: state.teamSlots[0], prev: prev, slot: index + 1, index: index, leaderChanged: index === 0, placed: heroId });
    return true;
  }

  /* ── nickname ─────────────────────────────────────────────────── */
  function getNickname() { return state.nickname; }
  function setNickname(name) {
    const n = String(name == null ? '' : name).trim().slice(0, 12);
    state.nickname = n;
    save();
    emit('nickname', { nickname: n });
    return n;
  }

  /* ── resources & energy ───────────────────────────────────────── */
  function getResources() {
    return { gold: state.gold, gems: state.gems, stage: state.stage };
  }

  // Bring the energy value up to date with elapsed regeneration.
  function tickEnergy(now) {
    now = now || Date.now();
    const e = state.energy;
    if (e.value >= e.max) { e.updatedAt = now; return { value: e.value, max: e.max, full: true, nextInMs: 0 }; }
    const elapsed = Math.max(0, now - e.updatedAt);
    const gained = Math.floor(elapsed / e.regenMs);
    if (gained > 0) {
      e.value = Math.min(e.max, e.value + gained);
      e.updatedAt = e.value >= e.max ? now : e.updatedAt + gained * e.regenMs;
      save();
    }
    const full = e.value >= e.max;
    const nextInMs = full ? 0 : Math.max(0, e.regenMs - (now - e.updatedAt));
    return { value: e.value, max: e.max, full: full, nextInMs: nextInMs };
  }

  function formatEnergyTimer(info) {
    if (info.full) return 'FULL';
    const total = Math.max(0, Math.ceil(info.nextInMs / 1000));
    const m = Math.floor(total / 60), s = total % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  /* ── Procedural hero art (used while ART_SLOTS.heroes[id] is null) ── */

  const ART_YUKIHIME = `
<svg class="hero-svg hero-svg-illustration" viewBox="0 0 320 400" role="img" aria-hidden="true" focusable="false">
  <defs>
    <radialGradient id="yk-halo" cx="50%" cy="45%" r="55%">
      <stop offset="0" stop-color="#eef6ff" stop-opacity=".92"/>
      <stop offset=".42" stop-color="#a6c9ff" stop-opacity=".42"/>
      <stop offset="1" stop-color="#4f7fe0" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="yk-hair" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset=".45" stop-color="#dbe8fb"/>
      <stop offset=".82" stop-color="#aac4ec"/>
      <stop offset="1" stop-color="#86a4de"/>
    </linearGradient>
    <linearGradient id="yk-hairShade" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#c3d7f5"/>
      <stop offset="1" stop-color="#8fa9dd"/>
    </linearGradient>
    <linearGradient id="yk-robe" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset=".55" stop-color="#e9eef9"/>
      <stop offset="1" stop-color="#c6d2ec"/>
    </linearGradient>
    <linearGradient id="yk-red" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#d23a57"/>
      <stop offset=".55" stop-color="#a8233f"/>
      <stop offset="1" stop-color="#761630"/>
    </linearGradient>
    <linearGradient id="yk-skin" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff6ee"/>
      <stop offset="1" stop-color="#f8dfd0"/>
    </linearGradient>
    <linearGradient id="yk-gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff3d0"/>
      <stop offset=".45" stop-color="#eccf83"/>
      <stop offset="1" stop-color="#b8862f"/>
    </linearGradient>
  </defs>

  <!-- moon-gate halo -->
  <circle cx="160" cy="180" r="160" fill="url(#yk-halo)"/>
  <circle cx="160" cy="180" r="128" fill="none" stroke="url(#yk-gold)" stroke-width="1.5" opacity=".8"/>
  <circle cx="160" cy="180" r="121" fill="none" stroke="#cfe4ff" stroke-width=".9" opacity=".5" stroke-dasharray="1.5 7"/>
  <g stroke="url(#yk-gold)" stroke-width="1.4" stroke-linecap="round" opacity=".85">
    <path d="M160 46v11M160 303v11M26 180h11M283 180h11"/>
    <path d="M66 86l7 7M247 267l7 7M254 86l-7 7M73 267l-7 7" opacity=".7"/>
  </g>
  <g fill="url(#yk-gold)" opacity=".9">
    <circle cx="160" cy="50" r="2.4"/><circle cx="160" cy="310" r="2.4"/>
    <circle cx="22" cy="180" r="2.4"/><circle cx="298" cy="180" r="2.4"/>
  </g>

  <!-- ground contact shadow -->
  <ellipse cx="160" cy="391" rx="112" ry="9" fill="#040a1e" opacity=".6"/>

  <!-- white fox tail (behind) -->
  <path d="M192 338 C236 340 274 314 288 272 C297 240 288 204 262 184 C274 210 270 242 248 266 C226 290 202 304 182 322 Z"
        fill="url(#yk-hair)" stroke="#7b9bd8" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M278 272 C290 240 280 210 262 194" fill="none" stroke="#9db8e6" stroke-width="2" opacity=".8" stroke-linecap="round"/>
  <path d="M262 252 C270 228 264 206 250 194" fill="none" stroke="#ffffff" stroke-width="1.8" opacity=".85" stroke-linecap="round"/>

  <!-- long silver hair (back) -->
  <path d="M160 110 C126 110 106 136 104 176 C102 226 92 288 76 348 C92 358 114 354 130 338 C136 312 140 288 144 262 L176 262 C180 288 184 312 190 338 C206 354 228 358 244 348 C228 288 218 226 216 176 C214 136 194 110 160 110 Z"
        fill="url(#yk-hair)" stroke="#7b9bd8" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M120 168 C114 226 104 292 94 342" fill="none" stroke="#93aede" stroke-width="1.4" opacity=".7" stroke-linecap="round"/>
  <path d="M200 168 C206 226 216 292 226 342" fill="none" stroke="#93aede" stroke-width="1.4" opacity=".7" stroke-linecap="round"/>
  <path d="M142 120 C128 150 126 200 132 240 M178 120 C192 150 194 200 188 240" fill="none" stroke="url(#yk-hairShade)" stroke-width="1.6" opacity=".6" stroke-linecap="round"/>

  <!-- fox ears -->
  <path d="M131 132 C122 110 118 88 120 72 C138 82 154 102 161 120 Z"
        fill="url(#yk-hair)" stroke="#7b9bd8" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M189 132 C198 110 202 88 200 72 C182 82 166 102 159 120 Z"
        fill="url(#yk-hair)" stroke="#7b9bd8" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M135 122 C129 106 127 92 128 82 C137 90 146 104 152 116 Z" fill="#f08fa6"/>
  <path d="M185 122 C191 106 193 92 192 82 C183 90 174 104 168 116 Z" fill="#f08fa6"/>
  <path d="M122 76 C124 68 128 64 134 62" fill="none" stroke="#e8c877" stroke-width="1.6" stroke-linecap="round"/>

  <!-- kimono body -->
  <path d="M136 190 C120 200 108 222 100 250 C92 278 78 312 58 346 C48 362 36 378 22 390 L298 390 C284 378 272 362 262 346 C242 312 228 278 220 250 C212 222 200 200 184 190 C176 202 168 208 160 208 C152 208 144 202 136 190 Z"
        fill="url(#yk-robe)" stroke="#7b9bd8" stroke-width="1.8" stroke-linejoin="round"/>
  <!-- sleeve shadow + crimson lining -->
  <path d="M126 214 C110 250 98 300 80 350" fill="none" stroke="#b4c4e4" stroke-width="2" opacity=".8" stroke-linecap="round"/>
  <path d="M194 214 C210 250 222 300 240 350" fill="none" stroke="#b4c4e4" stroke-width="2" opacity=".8" stroke-linecap="round"/>
  <path d="M96 268 C86 300 74 330 60 354" fill="none" stroke="#c73350" stroke-width="3.4" opacity=".85" stroke-linecap="round"/>
  <path d="M224 268 C234 300 246 330 260 354" fill="none" stroke="#c73350" stroke-width="3.4" opacity=".85" stroke-linecap="round"/>
  <!-- hem trim -->
  <path d="M30 384 C94 371 226 371 290 384" fill="none" stroke="#c73350" stroke-width="3.2" opacity=".85"/>
  <path d="M34 379 C96 367 224 367 286 379" fill="none" stroke="url(#yk-gold)" stroke-width="1.2" opacity=".85"/>
  <!-- snowflake pattern on skirt -->
  <g stroke="#9db8e6" stroke-width="1.1" stroke-linecap="round" opacity=".55">
    <path d="M84 352v10M80 355l8 4M88 355l-8 4"/>
    <path d="M236 352v10M232 355l8 4M240 355l-8 4"/>
  </g>

  <!-- crossed collar -->
  <path d="M145 196 L160 228 L175 196" fill="none" stroke="#a9bde0" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M149 198 L160 221 L171 198" fill="none" stroke="#c73350" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
  <!-- gold bell at collar -->
  <circle cx="160" cy="236" r="7" fill="url(#yk-gold)" stroke="#5a3d13" stroke-width="1"/>
  <path d="M156 234 h8 M160 233 v6" stroke="#7a5216" stroke-width="1.2" stroke-linecap="round"/>
  <circle cx="160" cy="243" r="2" fill="#c73350"/>

  <!-- crimson obi sash + gold cord -->
  <path d="M124 270 C142 261 178 261 196 270 L204 302 C184 313 136 313 116 302 Z"
        fill="url(#yk-red)" stroke="#6b1529" stroke-width="1.4"/>
  <path d="M124 272 C142 264 178 264 196 272" fill="none" stroke="url(#yk-gold)" stroke-width="2" opacity=".95"/>
  <path d="M120 298 C140 308 180 308 200 298" fill="none" stroke="url(#yk-gold)" stroke-width="1.6" opacity=".85"/>
  <path d="M160 270 V308" stroke="url(#yk-gold)" stroke-width="2.4"/>
  <circle cx="160" cy="288" r="8" fill="none" stroke="url(#yk-gold)" stroke-width="2.4"/>
  <circle cx="160" cy="288" r="3" fill="url(#yk-gold)"/>
  <path d="M150 294 C142 306 138 318 136 330 M170 294 C178 306 182 318 184 330" fill="none" stroke="url(#yk-gold)" stroke-width="1.8" stroke-linecap="round"/>
  <circle cx="136" cy="332" r="2.6" fill="#ffd9e6"/><circle cx="184" cy="332" r="2.6" fill="#ffd9e6"/>

  <!-- head -->
  <path d="M134 146 C134 124 146 118 160 118 C174 118 186 124 186 146 C187 166 176 182 160 182 C144 182 133 166 134 146 Z"
        fill="url(#yk-skin)" stroke="#d3a892" stroke-width="1.4"/>
  <!-- side locks -->
  <path d="M134 140 C127 170 126 206 134 238 C141 212 140 176 145 150 Z" fill="url(#yk-hair)" stroke="#7b9bd8" stroke-width="1.2"/>
  <path d="M186 140 C193 170 194 206 186 238 C179 212 180 176 175 150 Z" fill="url(#yk-hair)" stroke="#7b9bd8" stroke-width="1.2"/>
  <!-- bangs -->
  <path d="M132 150 C130 124 145 112 160 112 C175 112 190 124 188 150 C183 136 175 131 168 131 C164 141 158 146 151 146 C145 138 139 139 132 150 Z"
        fill="url(#yk-hair)" stroke="#7b9bd8" stroke-width="1.4" stroke-linejoin="round"/>
  <path d="M160 112 C158 122 158 130 160 138" fill="none" stroke="#9db8e6" stroke-width="1.2" opacity=".8" stroke-linecap="round"/>
  <!-- crimson eyes -->
  <path d="M141 158 q7 -5 13 0 q-3 7 -6.5 7 q-4 0 -6.5 -7 Z" fill="#c93852" stroke="#6b1c33" stroke-width="1.1"/>
  <path d="M166 158 q7 -5 13 0 q-3 7 -6.5 7 q-4 0 -6.5 -7 Z" fill="#c93852" stroke="#6b1c33" stroke-width="1.1"/>
  <circle cx="145.5" cy="158.5" r="2.4" fill="#ffffff"/><circle cx="171" cy="158.5" r="2.4" fill="#ffffff"/>
  <circle cx="150" cy="161" r="1.2" fill="#ffd3dc"/><circle cx="175.5" cy="161" r="1.2" fill="#ffd3dc"/>
  <path d="M140 151 q7 -3 14 -1 M166 150 q7 -2 14 1" fill="none" stroke="#93aede" stroke-width="1.3" stroke-linecap="round"/>
  <!-- forehead mark + blush + mouth -->
  <path d="M160 136 l2.4 4.4 -2.4 4.4 -2.4 -4.4 Z" fill="#c73350"/>
  <ellipse cx="140" cy="170" rx="6" ry="3.4" fill="#ff9d9d" opacity=".4"/>
  <ellipse cx="180" cy="170" rx="6" ry="3.4" fill="#ff9d9d" opacity=".4"/>
  <path d="M155 173 q5 4 10 0" fill="none" stroke="#b06262" stroke-width="1.5" stroke-linecap="round"/>

  <!-- kanzashi hair ornament -->
  <g>
    <path d="M186 122 L206 108" stroke="url(#yk-gold)" stroke-width="2" stroke-linecap="round"/>
    <circle cx="188" cy="120" r="6.4" fill="url(#yk-gold)" stroke="#5a3d13" stroke-width="0.9"/>
    <path d="M188 114 l1.8 3.4 3.6 1.2 -3.6 1.2 -1.8 3.4 -1.8 -3.4 -3.6 -1.2 3.6 -1.2 Z" fill="#c73350"/>
    <path d="M202 112 v22" stroke="url(#yk-gold)" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="202" cy="137" r="3" fill="#ffd9e6" stroke="#c73350" stroke-width="0.8"/>
    <path d="M204 128 l4 8 M200 128 l-4 8" stroke="#c73350" stroke-width="1.3" stroke-linecap="round" opacity=".85"/>
    <circle cx="127" cy="120" r="3.2" fill="url(#yk-gold)"/>
    <path d="M127 113 v-5 M121 120 h-5 M133 120 h5" stroke="url(#yk-gold)" stroke-width="1.2" stroke-linecap="round"/>
  </g>

  <!-- drifting snow sparkles -->
  <g fill="#eef6ff" opacity=".85">
    <path d="M58 128 l2.4 5.6 5.6 2.4 -5.6 2.4 -2.4 5.6 -2.4 -5.6 -5.6 -2.4 5.6 -2.4 Z"/>
    <path d="M262 118 l2 4.6 4.6 2 -4.6 2 -2 4.6 -2 -4.6 -4.6 -2 4.6 -2 Z" opacity=".8"/>
    <path d="M292 322 l1.8 4 4 1.8 -4 1.8 -1.8 4 -1.8 -4 -4 -1.8 4 -1.8 Z" opacity=".7"/>
  </g>
</svg>`;

  const ART_SEOLHWA = `
<svg class="hero-svg hero-svg-sd" viewBox="0 0 320 400" role="img" aria-hidden="true" focusable="false">
  <defs>
    <radialGradient id="sh-halo" cx="50%" cy="46%" r="55%">
      <stop offset="0" stop-color="#dff3ff" stop-opacity=".85"/>
      <stop offset=".45" stop-color="#7cb6ff" stop-opacity=".32"/>
      <stop offset="1" stop-color="#3b6fe0" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="sh-crest" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2e4f9e" stop-opacity=".55"/>
      <stop offset="1" stop-color="#0c1a44" stop-opacity=".55"/>
    </linearGradient>
    <linearGradient id="sh-gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff3d0"/>
      <stop offset=".45" stop-color="#eccf83"/>
      <stop offset="1" stop-color="#b8862f"/>
    </linearGradient>
    <linearGradient id="sh-armor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f4f9ff"/>
      <stop offset=".5" stop-color="#a9c9f0"/>
      <stop offset="1" stop-color="#6e97d8"/>
    </linearGradient>
    <linearGradient id="sh-helm" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#eef6ff"/>
      <stop offset=".55" stop-color="#b9d6f6"/>
      <stop offset="1" stop-color="#87aee6"/>
    </linearGradient>
    <linearGradient id="sh-blade" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset=".5" stop-color="#c4ecff"/>
      <stop offset="1" stop-color="#6fb9f0"/>
    </linearGradient>
    <radialGradient id="sh-gem" cx="35%" cy="30%" r="70%">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset=".5" stop-color="#8fe4ff"/>
      <stop offset="1" stop-color="#2f7fd6"/>
    </radialGradient>
  </defs>

  <!-- frost crest halo -->
  <circle cx="160" cy="190" r="156" fill="url(#sh-halo)"/>
  <path d="M160 26 L252 62 V196 C252 272 214 330 160 362 C106 330 68 272 68 196 V62 Z"
        fill="url(#sh-crest)" stroke="url(#sh-gold)" stroke-width="2.2"/>
  <path d="M160 40 L240 71 V196 C240 264 206 316 160 346 C114 316 80 264 80 196 V71 Z"
        fill="none" stroke="#cfe6ff" stroke-width="1" opacity=".55"/>
  <g stroke="#cfe6ff" stroke-width="1.2" opacity=".55" stroke-linecap="round">
    <path d="M160 60v18M151 64l18 10M169 64l-18 10"/>
  </g>
  <g stroke="url(#sh-gold)" stroke-width="1.4" stroke-linecap="round" opacity=".8">
    <path d="M160 22v10M94 48l6 8M226 48l-6 8"/>
  </g>

  <!-- ground contact shadow -->
  <ellipse cx="160" cy="389" rx="96" ry="9" fill="#040a1e" opacity=".6"/>

  <!-- snow cape behind -->
  <path d="M110 232 C86 278 74 326 68 370 L252 370 C246 326 234 278 210 232 Z"
        fill="#1a2c62" stroke="#9dc4ff" stroke-width="1.6" opacity=".92"/>
  <path d="M84 340 C120 352 200 352 236 340" fill="none" stroke="#cfe6ff" stroke-width="2" opacity=".55" stroke-linecap="round"/>

  <!-- boots -->
  <rect x="124" y="330" width="28" height="48" rx="12" fill="#dcebff" stroke="#16285c" stroke-width="2.4"/>
  <rect x="168" y="330" width="28" height="48" rx="12" fill="#dcebff" stroke="#16285c" stroke-width="2.4"/>
  <path d="M124 356 h28 M168 356 h28" stroke="url(#sh-gold)" stroke-width="3" stroke-linecap="round"/>
  <path d="M122 378 h32 M166 378 h32" stroke="#16285c" stroke-width="2.4" stroke-linecap="round"/>

  <!-- armored skirt (faulds) -->
  <path d="M112 284 L208 284 L224 336 C200 348 120 348 96 336 Z"
        fill="url(#sh-armor)" stroke="#16285c" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M128 288 L120 340 M160 288 V346 M192 288 L200 340" stroke="#16285c" stroke-width="1.4" opacity=".5"/>
  <path d="M100 322 C126 334 194 334 220 322" fill="none" stroke="url(#sh-gold)" stroke-width="2.4" opacity=".9"/>

  <!-- torso -->
  <path d="M118 224 C128 212 192 212 202 224 L208 292 C188 302 132 302 112 292 Z"
        fill="url(#sh-armor)" stroke="#16285c" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M118 290 C140 298 180 298 202 290" fill="none" stroke="url(#sh-gold)" stroke-width="4" stroke-linecap="round"/>
  <!-- chest snowflake -->
  <g stroke="url(#sh-gold)" stroke-width="2" stroke-linecap="round">
    <path d="M160 240v22M153 245l14 12M167 245l-14 12M151 251h18"/>
  </g>
  <circle cx="160" cy="251" r="2.6" fill="#8fe4ff"/>

  <!-- pauldrons -->
  <g stroke="#16285c" stroke-width="2.4">
    <circle cx="100" cy="236" r="24" fill="url(#sh-armor)"/>
    <circle cx="220" cy="236" r="24" fill="url(#sh-armor)"/>
  </g>
  <path d="M78 228 C88 210 112 210 122 228" fill="#f6fbff" stroke="#c2dcf8" stroke-width="2"/>
  <path d="M198 228 C208 210 232 210 242 228" fill="#f6fbff" stroke="#c2dcf8" stroke-width="2"/>
  <circle cx="100" cy="242" r="4" fill="url(#sh-gold)"/>
  <circle cx="220" cy="242" r="4" fill="url(#sh-gold)"/>

  <!-- left arm + round shield -->
  <path d="M84 254 C72 268 64 284 62 300" fill="none" stroke="#b9d6f6" stroke-width="12" stroke-linecap="round"/>
  <circle cx="62" cy="308" r="36" fill="#24428c" stroke="url(#sh-gold)" stroke-width="4"/>
  <circle cx="62" cy="308" r="27" fill="none" stroke="#bfe4ff" stroke-width="1.6" opacity=".7"/>
  <g stroke="#dff2ff" stroke-width="2.6" stroke-linecap="round">
    <path d="M62 288v40M46 298l32 20M78 298l-32 20M44 308h36"/>
  </g>
  <circle cx="62" cy="308" r="4.5" fill="#8fe4ff" stroke="#16285c" stroke-width="1.4"/>

  <!-- right arm + frost sword -->
  <path d="M236 254 C246 266 250 276 250 288" fill="none" stroke="#b9d6f6" stroke-width="12" stroke-linecap="round"/>
  <!-- blade -->
  <path d="M252 92 L268 130 L262 292 L240 292 L236 130 Z"
        fill="url(#sh-blade)" stroke="#16285c" stroke-width="2.6" stroke-linejoin="round"/>
  <path d="M252 104 L252 286" stroke="#ffffff" stroke-width="2.2" opacity=".85" stroke-linecap="round"/>
  <path d="M258 150 L258 250" stroke="#6fb9f0" stroke-width="1.2" opacity=".6"/>
  <!-- crossguard -->
  <rect x="224" y="286" width="56" height="13" rx="6" fill="url(#sh-gold)" stroke="#5a3d13" stroke-width="1.6"/>
  <circle cx="224" cy="292" r="6" fill="url(#sh-gold)" stroke="#5a3d13" stroke-width="1.4"/>
  <circle cx="280" cy="292" r="6" fill="url(#sh-gold)" stroke="#5a3d13" stroke-width="1.4"/>
  <!-- grip + pommel -->
  <rect x="246" y="299" width="13" height="36" rx="6" fill="#2a3f7a" stroke="#16285c" stroke-width="1.8"/>
  <circle cx="252.5" cy="342" r="8" fill="url(#sh-gold)" stroke="#5a3d13" stroke-width="1.6"/>
  <circle cx="252.5" cy="342" r="3.4" fill="url(#sh-gem)"/>
  <circle cx="248" cy="286" r="10" fill="#dcebff" stroke="#16285c" stroke-width="2.2"/>
  <!-- blade glint -->
  <path d="M252 78 l3.5 8 8 3.5 -8 3.5 -3.5 8 -3.5 -8 -8 -3.5 8 -3.5 Z" fill="#eef9ff" opacity=".9"/>

  <!-- fluffy fur collar -->
  <path d="M114 222 C118 204 140 196 160 196 C180 196 202 204 206 222 C190 236 130 236 114 222 Z"
        fill="#f8fcff" stroke="#bcd6f4" stroke-width="2"/>

  <!-- helmet crest / wing -->
  <path d="M96 158 C74 140 64 122 62 102 C82 112 96 126 106 144 Z"
        fill="url(#sh-armor)" stroke="#16285c" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M224 158 C246 140 256 122 258 102 C238 112 224 126 214 144 Z"
        fill="url(#sh-armor)" stroke="#16285c" stroke-width="2.4" stroke-linejoin="round"/>

  <!-- big chibi helmet head -->
  <path d="M160 104 C206 104 232 140 232 180 C232 216 202 240 160 240 C118 240 88 216 88 180 C88 140 114 104 160 104 Z"
        fill="url(#sh-helm)" stroke="#16285c" stroke-width="2.8"/>
  <!-- crest fin -->
  <path d="M160 104 C150 80 158 56 180 42 C178 64 184 80 198 88 C184 92 172 98 166 110 Z"
        fill="#a8dcff" stroke="#16285c" stroke-width="2.2" stroke-linejoin="round"/>
  <!-- gold brow band -->
  <path d="M94 152 C120 136 200 136 226 152" fill="none" stroke="url(#sh-gold)" stroke-width="4.5" stroke-linecap="round"/>
  <circle cx="160" cy="141" r="5" fill="url(#sh-gem)" stroke="#16285c" stroke-width="1.6"/>
  <!-- visor -->
  <path d="M102 168 C128 158 192 158 218 168 C216 188 198 200 160 200 C122 200 104 188 102 168 Z"
        fill="#0d1b44" stroke="#16285c" stroke-width="2.2"/>
  <ellipse cx="136" cy="177" rx="11" ry="5.6" fill="#c4f2ff"/>
  <ellipse cx="184" cy="177" rx="11" ry="5.6" fill="#c4f2ff"/>
  <ellipse cx="136" cy="177" rx="6" ry="3" fill="#ffffff"/>
  <ellipse cx="184" cy="177" rx="6" ry="3" fill="#ffffff"/>
  <!-- chin guard -->
  <path d="M114 196 C132 214 188 214 206 196 C202 224 184 238 160 238 C136 238 118 224 114 196 Z"
        fill="#d3e6fb" stroke="#16285c" stroke-width="2.4"/>
  <path d="M148 208 v18 M160 210 v18 M172 208 v18" stroke="#16285c" stroke-width="1.6" opacity=".55" stroke-linecap="round"/>
  <!-- cheek rivets -->
  <circle cx="108" cy="184" r="3.4" fill="url(#sh-gold)"/>
  <circle cx="212" cy="184" r="3.4" fill="url(#sh-gold)"/>

  <!-- frost sparkles -->
  <g fill="#eef9ff" opacity=".85">
    <path d="M42 96 l2.2 5 5 2.2 -5 2.2 -2.2 5 -2.2 -5 -5 -2.2 5 -2.2 Z"/>
    <path d="M282 210 l2 4.4 4.4 2 -4.4 2 -2 4.4 -2 -4.4 -4.4 -2 4.4 -2 Z" opacity=".8"/>
    <circle cx="290" cy="130" r="2.2" opacity=".7"/>
  </g>
</svg>`;

  const ART_HARU = `
<svg class="hero-svg hero-svg-sd" viewBox="0 0 320 400" role="img" aria-hidden="true" focusable="false">
  <defs>
    <radialGradient id="hr-halo" cx="50%" cy="46%" r="55%">
      <stop offset="0" stop-color="#ffe2b0" stop-opacity=".8"/>
      <stop offset=".46" stop-color="#ffb45c" stop-opacity=".26"/>
      <stop offset="1" stop-color="#4f7fe0" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="hr-ring" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffd58a"/>
      <stop offset=".5" stop-color="#ff9d3c"/>
      <stop offset="1" stop-color="#6fb9ff"/>
    </linearGradient>
    <linearGradient id="hr-amber" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffd08a"/>
      <stop offset=".55" stop-color="#f09a3e"/>
      <stop offset="1" stop-color="#c4651f"/>
    </linearGradient>
    <linearGradient id="hr-robe" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2c3d8c"/>
      <stop offset="1" stop-color="#131c4a"/>
    </linearGradient>
    <linearGradient id="hr-gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff3d0"/>
      <stop offset=".45" stop-color="#eccf83"/>
      <stop offset="1" stop-color="#b8862f"/>
    </linearGradient>
    <radialGradient id="hr-fire" cx="40%" cy="35%" r="70%">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset=".3" stop-color="#bfeaff"/>
      <stop offset=".68" stop-color="#5aa8ff"/>
      <stop offset="1" stop-color="#2a5bd6" stop-opacity=".2"/>
    </radialGradient>
    <radialGradient id="hr-fire-core" cx="50%" cy="55%" r="60%">
      <stop offset="0" stop-color="#fff6d8"/>
      <stop offset=".55" stop-color="#ffc45e"/>
      <stop offset="1" stop-color="#ff8c2e" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <!-- foxfire crest ring -->
  <circle cx="160" cy="192" r="156" fill="url(#hr-halo)"/>
  <circle cx="160" cy="192" r="126" fill="none" stroke="url(#hr-ring)" stroke-width="2" opacity=".8"/>
  <circle cx="160" cy="192" r="118" fill="none" stroke="#ffe3b6" stroke-width="1" opacity=".55" stroke-dasharray="2 8"/>
  <!-- floating foxfire wisps on ring -->
  <g opacity=".9">
    <path d="M62 132 C52 116 62 102 76 96 C74 110 82 118 90 124 C80 128 70 130 62 132 Z" fill="#9bd8ff" opacity=".85"/>
    <path d="M258 150 C270 136 270 120 260 108 C280 114 286 134 278 150 Z" fill="#ffd08a" opacity=".8"/>
    <circle cx="88" cy="230" r="3.4" fill="#bfeaff" opacity=".8"/>
    <circle cx="242" cy="246" r="3" fill="#ffe1a8" opacity=".8"/>
  </g>
  <g stroke="url(#hr-gold)" stroke-width="1.4" stroke-linecap="round" opacity=".85">
    <path d="M160 56v10M160 318v10M34 192h10M276 192h10"/>
  </g>

  <!-- ground contact shadow -->
  <ellipse cx="160" cy="389" rx="94" ry="9" fill="#040a1e" opacity=".6"/>

  <!-- fluffy fox tail -->
  <path d="M198 350 C242 352 280 326 292 288 C299 260 288 228 262 212 C277 240 270 270 248 290 C226 309 202 322 184 338 Z"
        fill="url(#hr-amber)" stroke="#5a2e0d" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M290 286 C297 266 292 242 278 228 C283 248 278 268 264 282 Z" fill="#fff6e6"/>
  <path d="M284 262 C288 244 282 228 270 218" fill="none" stroke="#fff1dc" stroke-width="1.6" opacity=".6" stroke-linecap="round"/>

  <!-- boots -->
  <rect x="126" y="342" width="28" height="40" rx="11" fill="#1b2758" stroke="#0d1538" stroke-width="2.4"/>
  <rect x="166" y="342" width="28" height="40" rx="11" fill="#1b2758" stroke="#0d1538" stroke-width="2.4"/>
  <path d="M126 360 h28 M166 360 h28" stroke="url(#hr-gold)" stroke-width="3" stroke-linecap="round"/>

  <!-- mage robe -->
  <path d="M124 234 C112 266 104 304 92 352 C120 368 200 368 228 352 C216 304 208 266 196 234 C182 222 138 222 124 234 Z"
        fill="url(#hr-robe)" stroke="#0d1538" stroke-width="2.6" stroke-linejoin="round"/>
  <!-- amber trim + pattern -->
  <path d="M98 344 C124 358 196 358 222 344" fill="none" stroke="url(#hr-amber)" stroke-width="6" stroke-linecap="round"/>
  <path d="M160 236 V358" stroke="url(#hr-gold)" stroke-width="2" opacity=".75"/>
  <g fill="#ffd58a" opacity=".85">
    <path d="M132 276 l3 6 6 3 -6 3 -3 6 -3 -6 -6 -3 6 -3 Z"/>
    <path d="M190 286 l2.6 5.2 5.2 2.6 -5.2 2.6 -2.6 5.2 -2.6 -5.2 -5.2 -2.6 5.2 -2.6 Z"/>
    <circle cx="124" cy="314" r="2.6"/><circle cx="200" cy="322" r="2.6"/>
  </g>

  <!-- left sleeve -->
  <path d="M132 246 C112 258 98 278 92 302 C104 308 118 306 126 298 C128 282 134 266 142 254 Z"
        fill="#26357c" stroke="#0d1538" stroke-width="2.2" stroke-linejoin="round"/>
  <circle cx="96" cy="306" r="10" fill="#ffe9cf" stroke="#6a3a14" stroke-width="2"/>
  <!-- right raised arm + sleeve -->
  <path d="M190 246 C212 242 226 230 234 216 C226 208 212 210 202 220 C198 232 192 240 182 246 Z"
        fill="#26357c" stroke="#0d1538" stroke-width="2.2" stroke-linejoin="round"/>
  <circle cx="236" cy="214" r="10" fill="#ffe9cf" stroke="#6a3a14" stroke-width="2"/>

  <!-- floating blue foxfire orb -->
  <circle cx="248" cy="176" r="42" fill="#8fd4ff" opacity=".22"/>
  <path d="M248 132 C262 148 274 160 270 180 C266 198 248 206 236 194 C226 184 228 166 238 154 C242 148 246 140 248 132 Z"
        fill="url(#hr-fire)" stroke="#dff4ff" stroke-width="1.6" opacity=".95"/>
  <path d="M248 156 C256 166 260 176 256 186 C252 194 242 194 238 186 C234 176 240 166 248 156 Z" fill="url(#hr-fire-core)"/>
  <circle cx="244" cy="172" r="4" fill="#ffffff" opacity=".9"/>
  <circle cx="264" cy="146" r="2.4" fill="#ffd58a" opacity=".9"/>
  <circle cx="228" cy="150" r="2" fill="#bfeaff" opacity=".85"/>

  <!-- fluffy fur collar -->
  <path d="M116 232 C120 214 140 206 160 206 C180 206 200 214 204 232 C190 246 130 246 116 232 Z"
        fill="#fff6e8" stroke="#e6b98a" stroke-width="2"/>

  <!-- fox ears -->
  <path d="M118 130 C106 98 104 72 108 54 C126 68 144 90 152 114 Z"
        fill="url(#hr-amber)" stroke="#5a2e0d" stroke-width="2.6" stroke-linejoin="round"/>
  <path d="M202 130 C214 98 216 72 212 54 C194 68 176 90 168 114 Z"
        fill="url(#hr-amber)" stroke="#5a2e0d" stroke-width="2.6" stroke-linejoin="round"/>
  <path d="M120 112 C114 92 114 78 116 68 C126 80 136 96 142 108 Z" fill="#fff1e0"/>
  <path d="M200 112 C206 92 206 78 204 68 C194 80 184 96 178 108 Z" fill="#fff1e0"/>
  <path d="M110 58 C112 50 116 46 122 44 C120 54 122 60 126 66 Z" fill="#2a2f66" opacity=".8"/>

  <!-- chibi head -->
  <circle cx="160" cy="170" r="56" fill="#ffe9cf" stroke="#6a3a14" stroke-width="2.6"/>
  <!-- hair bangs + side locks -->
  <path d="M105 166 C106 126 130 106 160 106 C190 106 214 126 215 166 C202 150 188 142 174 142 C168 152 160 157 151 157 C147 146 139 142 131 144 C119 148 111 156 105 166 Z"
        fill="url(#hr-amber)" stroke="#5a2e0d" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M106 168 C96 198 98 230 108 252 C118 234 116 200 122 176 Z"
        fill="url(#hr-amber)" stroke="#5a2e0d" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M214 168 C224 198 222 230 212 252 C202 234 204 200 198 176 Z"
        fill="url(#hr-amber)" stroke="#5a2e0d" stroke-width="2.2" stroke-linejoin="round"/>
  <!-- forehead mark -->
  <g stroke="url(#hr-gold)" stroke-width="1.8" stroke-linecap="round">
    <path d="M160 122 v10 M154 125 l12 4 M166 125 l-12 4"/>
  </g>
  <!-- big sparkly eyes -->
  <ellipse cx="138" cy="182" rx="10.5" ry="13.5" fill="#1b2758"/>
  <ellipse cx="182" cy="182" rx="10.5" ry="13.5" fill="#1b2758"/>
  <ellipse cx="138" cy="184" rx="7" ry="9.5" fill="#49b8ee"/>
  <ellipse cx="182" cy="184" rx="7" ry="9.5" fill="#49b8ee"/>
  <ellipse cx="138" cy="186" rx="3.6" ry="5" fill="#173158"/>
  <ellipse cx="182" cy="186" rx="3.6" ry="5" fill="#173158"/>
  <circle cx="134" cy="178" r="3.6" fill="#ffffff"/>
  <circle cx="178" cy="178" r="3.6" fill="#ffffff"/>
  <circle cx="142" cy="190" r="1.7" fill="#dff6ff"/>
  <circle cx="186" cy="190" r="1.7" fill="#dff6ff"/>
  <!-- brows + smile + blush -->
  <path d="M127 162 q9 -5 18 -1 M166 161 q9 -4 18 1" fill="none" stroke="#7a3f18" stroke-width="2" stroke-linecap="round" opacity=".75"/>
  <path d="M153 205 q7 6 14 0" fill="none" stroke="#8a4a1e" stroke-width="2.2" stroke-linecap="round"/>
  <ellipse cx="121" cy="198" rx="8" ry="4.6" fill="#ff9d8a" opacity=".5"/>
  <ellipse cx="199" cy="198" rx="8" ry="4.6" fill="#ff9d8a" opacity=".5"/>
  <!-- tiny fang -->
  <path d="M164 207 l2.4 3.6 2.4 -3.6 Z" fill="#ffffff" stroke="#8a4a1e" stroke-width="1"/>

  <!-- embers + snow -->
  <g fill="#ffe2a8" opacity=".85">
    <circle cx="46" cy="96" r="2.6"/><circle cx="286" cy="96" r="2.2"/>
    <path d="M290 300 l2 4.4 4.4 2 -4.4 2 -2 4.4 -2 -4.4 -4.4 -2 4.4 -2 Z" fill="#bfeaff" opacity=".85"/>
  </g>
</svg>`;

  const PORTRAIT_SEOLHWA = `
<svg class="portrait-svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="pts-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f55a8"/><stop offset="1" stop-color="#0c1840"/></linearGradient>
    <linearGradient id="pts-helm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f9ff"/><stop offset="1" stop-color="#8aafe4"/></linearGradient>
    <linearGradient id="pts-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3d0"/><stop offset="1" stop-color="#b8862f"/></linearGradient>
  </defs>
  <rect width="64" height="64" fill="url(#pts-bg)"/>
  <circle cx="32" cy="34" r="26" fill="none" stroke="#bfe4ff" stroke-width="1" opacity=".35"/>
  <path d="M32 14 C42 14 48 22 48 32 C48 40 42 46 32 46 C22 46 16 40 16 32 C16 22 22 14 32 14 Z" fill="url(#pts-helm)" stroke="#13234f" stroke-width="1.8"/>
  <path d="M32 14 C28 8 30 4 36 2 C35 8 37 12 41 14 Z" fill="#a8dcff" stroke="#13234f" stroke-width="1.4"/>
  <path d="M17 29 C24 25 40 25 47 29 L46 34 C40 31 24 31 18 34 Z" fill="#0d1b44"/>
  <ellipse cx="25" cy="31" rx="4" ry="2" fill="#c4f2ff"/><ellipse cx="39" cy="31" rx="4" ry="2" fill="#c4f2ff"/>
  <path d="M20 38 C26 44 38 44 44 38" fill="none" stroke="url(#pts-gold)" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M52 10 L56 16 L54 52 L50 52 L48 16 Z" fill="#c4ecff" stroke="#13234f" stroke-width="1.4"/>
</svg>`;

  const PORTRAIT_HARU = `
<svg class="portrait-svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="pth-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2e6e"/><stop offset="1" stop-color="#0f1638"/></linearGradient>
    <linearGradient id="pth-amber" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd08a"/><stop offset="1" stop-color="#d2742a"/></linearGradient>
    <radialGradient id="pth-fire" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#9bd8ff"/><stop offset="1" stop-color="#2a5bd6" stop-opacity=".2"/></radialGradient>
  </defs>
  <rect width="64" height="64" fill="url(#pth-bg)"/>
  <circle cx="32" cy="34" r="26" fill="none" stroke="#ffd58a" stroke-width="1" opacity=".35"/>
  <path d="M20 26 L16 10 L28 20 Z" fill="url(#pth-amber)" stroke="#5a2e0d" stroke-width="1.6"/>
  <path d="M44 26 L48 10 L36 20 Z" fill="url(#pth-amber)" stroke="#5a2e0d" stroke-width="1.6"/>
  <circle cx="32" cy="36" r="16" fill="#ffe9cf" stroke="#6a3a14" stroke-width="1.8"/>
  <path d="M16 34 C17 24 24 19 32 19 C40 19 47 24 48 34 C44 29 39 27 35 27 C33 31 29 32 26 30 C22 31 19 32 16 34 Z" fill="url(#pth-amber)" stroke="#5a2e0d" stroke-width="1.4"/>
  <ellipse cx="26" cy="38" rx="3" ry="4" fill="#1b2758"/><ellipse cx="38" cy="38" rx="3" ry="4" fill="#1b2758"/>
  <circle cx="25" cy="37" r="1.2" fill="#ffffff"/><circle cx="37" cy="37" r="1.2" fill="#ffffff"/>
  <path d="M29 44 q3 2.4 6 0" fill="none" stroke="#8a4a1e" stroke-width="1.4" stroke-linecap="round"/>
  <circle cx="54" cy="48" r="8" fill="url(#pth-fire)" stroke="#dff4ff" stroke-width="1"/>
  <circle cx="54" cy="49" r="3" fill="#ffd58a"/>
</svg>`;

  /* ── Element-tinted placeholder silhouettes (Step 0.7, zero new images) ──
     Every roster hero without dedicated art gets a deterministic, clean bust
     silhouette in its element palette: halo, hair variant (long / twin tails /
     bob / high ponytail from the hero's seed), circlet or ears, robe and
     floating element motif. The same SVG scales into the roster card, dock
     medallion, portrait avatar and lobby stage, so any hero can lead the lobby
     with zero broken images. Real art drops in through ART_SLOTS.heroes[id]. */
  const SIL_HAIR_BACK = [
    'M160 82 C110 82 88 118 92 168 C95 212 84 250 70 278 C104 280 128 262 136 236 L184 236 C192 262 216 280 250 278 C236 250 225 212 228 168 C232 118 210 82 160 82 Z',
    'M160 82 C114 82 90 116 94 160 C96 186 90 200 72 212 C66 242 78 272 104 278 C104 244 112 216 124 196 L196 196 C208 216 216 244 216 278 C242 272 254 242 248 212 C230 200 224 186 226 160 C230 116 206 82 160 82 Z',
    'M160 84 C120 84 96 112 100 154 C102 178 108 194 118 204 L202 204 C212 194 218 178 220 154 C224 112 200 84 160 84 Z',
    'M160 84 C120 84 96 112 100 152 C102 176 108 190 116 200 L204 200 C212 190 218 176 220 152 C224 112 200 84 160 84 Z'
  ];
  const SIL_PONY_TAIL = 'M198 96 C226 70 262 74 272 102 C252 110 234 134 222 168 C214 138 204 114 188 104 Z';
  const SIL_MOTIF = {
    fire: function (c1) { return '<g fill="' + c1 + '" opacity=".82"><circle cx="64" cy="122" r="3"/><circle cx="252" cy="98" r="2.4"/><path d="M160 28 C168 42 176 52 172 66 C168 78 154 78 150 66 C146 54 154 42 160 28 Z" opacity=".6"/></g>'; },
    water: function (c1) { return '<g fill="none" stroke="' + c1 + '" stroke-width="1.7" opacity=".62" stroke-linecap="round"><path d="M72 92 v22 M61 103 h22 M64 95 l16 16 M80 95 l-16 16"/></g><g fill="' + c1 + '" opacity=".8"><circle cx="252" cy="118" r="3"/><circle cx="264" cy="138" r="1.8"/></g>'; },
    wind: function (c1) { return '<g fill="none" stroke="' + c1 + '" stroke-width="2.1" opacity=".58" stroke-linecap="round"><path d="M50 118 h26 a8 8 0 1 0 -8 -8"/><path d="M244 88 h22 a7 7 0 1 1 -7 7"/><path d="M64 182 h20"/></g>'; },
    light: function (c1) { return '<g fill="' + c1 + '" opacity=".85"><path d="M60 96 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 Z"/><path d="M258 132 l2.4 5.6 5.6 2.4 -5.6 2.4 -2.4 5.6 -2.4 -5.6 -5.6 -2.4 5.6 -2.4 Z" opacity=".8"/></g>'; },
    dark: function (c1) { return '<g fill="' + c1 + '" opacity=".8"><path d="M72 106 a16 16 0 1 0 14 24 a12 12 0 1 1 -14 -24 Z"/><circle cx="250" cy="96" r="2.4"/><circle cx="262" cy="124" r="1.8"/><path d="M244 150 l2 4.6 4.6 2 -4.6 2 -2 4.6 -2 -4.6 -4.6 -2 4.6 -2 Z"/></g>'; }
  };

  function silhouetteSvg(hero, stage) {
    const m = ELEMENT_META[hero.element] || ELEMENT_META.light;
    const p = 'sl-' + hero.id + '-';
    const seed = hero.seed || 0;
    const hair = seed % 4;                 // 0 long · 1 twin tails · 2 bob · 3 high ponytail
    const halo = Math.floor(seed / 4) % 3; // 0 ring · 1 star burst · 2 crescent arc
    const acc = Math.floor(seed / 12) % 3; // 0 hair flower · 1 circlet · 2 fox ears
    const c1 = m.c1, c2 = m.c2, c3 = m.c3, deep = m.deep, badge = m.badge;

    const defs =
      '<radialGradient id="' + p + 'bg" cx="50%" cy="30%" r="86%">' +
        '<stop offset="0" stop-color="' + c1 + '"/>' +
        '<stop offset=".34" stop-color="' + c2 + '"/>' +
        '<stop offset=".74" stop-color="' + c3 + '"/>' +
        '<stop offset="1" stop-color="' + deep + '"/></radialGradient>' +
      '<radialGradient id="' + p + 'glow" cx="50%" cy="50%" r="50%">' +
        '<stop offset="0" stop-color="#ffffff" stop-opacity=".55"/>' +
        '<stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + p + 'hair" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="' + c1 + '"/><stop offset=".5" stop-color="' + c2 + '"/><stop offset="1" stop-color="' + c3 + '"/></linearGradient>' +
      '<linearGradient id="' + p + 'hairDk" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="' + c2 + '"/><stop offset="1" stop-color="' + deep + '"/></linearGradient>' +
      '<linearGradient id="' + p + 'face" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#fff9f0"/><stop offset=".7" stop-color="#fbe6d6"/><stop offset="1" stop-color="#f0cdb9"/></linearGradient>' +
      '<linearGradient id="' + p + 'robe" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="' + c3 + '"/><stop offset=".52" stop-color="' + deep + '"/>' +
        (stage ? '<stop offset="1" stop-color="' + deep + '" stop-opacity="0"/>' : '<stop offset="1" stop-color="' + deep + '"/>') + '</linearGradient>' +
      '<radialGradient id="' + p + 'iris" cx="38%" cy="30%" r="75%">' +
        '<stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="' + badge + '"/><stop offset="1" stop-color="' + c3 + '"/></radialGradient>' +
      '<linearGradient id="' + p + 'fade" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="' + deep + '" stop-opacity="0"/><stop offset="1" stop-color="' + deep + '" stop-opacity=".95"/></linearGradient>';

    let back = '';
    if (halo === 0) {
      back = '<circle cx="160" cy="168" r="112" fill="none" stroke="' + c1 + '" stroke-width="2.6" opacity=".7"/>' +
        '<circle cx="160" cy="168" r="124" fill="none" stroke="' + c1 + '" stroke-width="1.4" opacity=".45" stroke-dasharray="3 9"/>';
    } else if (halo === 1) {
      back = '<path d="M160 36 L190 130 L286 160 L190 190 L160 284 L130 190 L34 160 L130 130 Z" fill="' + c1 + '" opacity=".22"/>' +
        '<path d="M160 36 L190 130 L286 160 L190 190 L160 284 L130 190 L34 160 L130 130 Z" fill="none" stroke="' + c1 + '" stroke-width="1.8" opacity=".65"/>';
    } else {
      back = '<path d="M160 48 A122 122 0 1 1 62 226 A100 100 0 1 0 160 70 Z" fill="' + c1 + '" opacity=".2"/>' +
        '<circle cx="160" cy="168" r="118" fill="none" stroke="' + c1 + '" stroke-width="2" opacity=".5" stroke-dasharray="16 10"/>';
    }

    let hairBack = '<path d="' + SIL_HAIR_BACK[hair] + '" fill="url(#' + p + 'hairDk)"/>';
    if (hair === 3) hairBack += '<path d="' + SIL_PONY_TAIL + '" fill="url(#' + p + 'hairDk)"/>';

    let locks = '';
    if (hair === 0 || hair === 1) {
      locks = '<path d="M116 140 C104 176 102 216 110 250 C122 220 122 180 130 150 Z" fill="url(#' + p + 'hair)"/>' +
        '<path d="M204 140 C216 176 218 216 210 250 C198 220 198 180 190 150 Z" fill="url(#' + p + 'hair)"/>';
    } else if (hair === 2) {
      locks = '<path d="M108 140 C102 166 102 190 110 208 C118 192 120 168 122 148 Z" fill="url(#' + p + 'hair)"/>' +
        '<path d="M212 140 C218 166 218 190 210 208 C202 192 200 168 198 148 Z" fill="url(#' + p + 'hair)"/>';
    } else {
      locks = '<path d="M114 138 C106 162 106 188 114 210 C122 192 122 166 126 148 Z" fill="url(#' + p + 'hair)"/>' +
        '<path d="M206 138 C214 162 214 188 206 210 C198 192 198 166 194 148 Z" fill="url(#' + p + 'hair)"/>';
    }

    let accSvg = '';
    if (acc === 0) {
      accSvg = '<circle cx="196" cy="108" r="11" fill="' + c1 + '" stroke="' + deep + '" stroke-width="1.6" opacity=".96"/>' +
        '<path d="M196 101 l2.4 4.8 5 1.2 -4 3.6 .8 5.2 -4.2 -2.6 -4.2 2.6 .8 -5.2 -4 -3.6 5 -1.2 Z" fill="' + deep + '" opacity=".6"/>' +
        '<path d="M208 116 v24" stroke="' + c1 + '" stroke-width="2.4" opacity=".85" stroke-linecap="round"/>' +
        '<circle cx="208" cy="142" r="3.4" fill="' + c1 + '"/>';
    } else if (acc === 1) {
      accSvg = '<path d="M120 132 Q160 108 200 132" fill="none" stroke="' + c1 + '" stroke-width="5" stroke-linecap="round" opacity=".95"/>' +
        '<path d="M160 112 l8 12 -8 12 -8 -12 Z" fill="' + c1 + '" stroke="' + deep + '" stroke-width="1.4"/>' +
        '<circle cx="131" cy="127" r="4" fill="' + c1 + '"/><circle cx="189" cy="127" r="4" fill="' + c1 + '"/>';
    } else {
      accSvg = '<path d="M122 112 C110 92 106 72 108 54 C130 64 148 84 156 104 Z" fill="url(#' + p + 'hair)" stroke="' + c3 + '" stroke-width="2"/>' +
        '<path d="M198 112 C210 92 214 72 212 54 C190 64 172 84 164 104 Z" fill="url(#' + p + 'hair)" stroke="' + c3 + '" stroke-width="2"/>' +
        '<path d="M126 100 C120 86 118 74 120 64 C132 72 142 86 148 98 Z" fill="#ffe3e8" opacity=".8"/>' +
        '<path d="M194 100 C200 86 202 74 200 64 C188 72 178 86 172 98 Z" fill="#ffe3e8" opacity=".8"/>';
    }

    const motif = (SIL_MOTIF[hero.element] || SIL_MOTIF.light)(c1);

    const lash = '#1a1f3d';
    const eyes =
      // left eye
      '<path d="M128 156 q10 -7 21 0 q-3 12 -10.5 12 q-7.5 0 -10.5 -12 Z" fill="#fff7f2" stroke="' + lash + '" stroke-width="2"/>' +
      '<ellipse cx="138.5" cy="159.6" rx="5" ry="6.6" fill="url(#' + p + 'iris)"/>' +
      '<ellipse cx="138.5" cy="160" rx="2.1" ry="3.2" fill="' + deep + '" opacity=".85"/>' +
      '<circle cx="136.6" cy="156.6" r="2" fill="#ffffff"/>' +
      '<path d="M126 153 q11 -8 24 -1" fill="none" stroke="' + lash + '" stroke-width="3" stroke-linecap="round"/>' +
      // right eye
      '<path d="M171 156 q11 -7 21 0 q-3 12 -10.5 12 q-7.5 0 -10.5 -12 Z" fill="#fff7f2" stroke="' + lash + '" stroke-width="2"/>' +
      '<ellipse cx="181.5" cy="159.6" rx="5" ry="6.6" fill="url(#' + p + 'iris)"/>' +
      '<ellipse cx="181.5" cy="160" rx="2.1" ry="3.2" fill="' + deep + '" opacity=".85"/>' +
      '<circle cx="179.6" cy="156.6" r="2" fill="#ffffff"/>' +
      '<path d="M170 153 q10 -7 23 1" fill="none" stroke="' + lash + '" stroke-width="3" stroke-linecap="round"/>' +
      // brows · blush · smile
      '<path d="M128 144 q9 -4 18 -1 M174 143 q9 -3 18 1" fill="none" stroke="' + c3 + '" stroke-width="2.2" stroke-linecap="round" opacity=".7"/>' +
      '<ellipse cx="124" cy="174" rx="8" ry="4.2" fill="#ff9d9d" opacity=".38"/>' +
      '<ellipse cx="196" cy="174" rx="8" ry="4.2" fill="#ff9d9d" opacity=".38"/>' +
      '<path d="M153 183 q7 6 14 0" fill="none" stroke="#8a4a4a" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M163 187 l3 4 3 -4" fill="none" stroke="#8a4a4a" stroke-width="1.6" stroke-linecap="round" opacity="0"/>' +
      // forehead mark
      '<path d="M160 122 l4 7 -4 7 -4 -7 Z" fill="' + c1 + '" opacity=".9"/>';

    return '<svg class="hero-svg hero-sil" viewBox="0 0 320 400" preserveAspectRatio="xMidYMid slice" role="img" aria-hidden="true" focusable="false">' +
      '<defs>' + defs + '</defs>' +
      (stage ? '' : '<rect width="320" height="400" fill="url(#' + p + 'bg)"/>') +
      '<circle cx="160" cy="150" r="150" fill="url(#' + p + 'glow)"/>' +
      back + motif +
      // robe / shoulders
      '<path d="M160 224 C116 224 82 264 60 400 L260 400 C238 264 204 224 160 224 Z" fill="url(#' + p + 'robe)"/>' +
      '<path d="M160 258 V400" stroke="' + c1 + '" stroke-width="2.4" opacity=".3"/>' +
      '<path d="M108 400 C104 352 118 312 150 280 M212 400 C216 352 202 312 170 280" fill="none" stroke="' + c1 + '" stroke-width="2" opacity=".24"/>' +
      hairBack +
      // neck + shoulders mantle
      '<rect x="142" y="180" width="36" height="46" rx="13" fill="url(#' + p + 'face)"/>' +
      '<path d="M110 252 C128 230 192 230 210 252 C198 276 122 276 110 252 Z" fill="url(#' + p + 'hair)" opacity=".97"/>' +
      '<path d="M138 252 L160 286 L182 252" fill="none" stroke="' + c1 + '" stroke-width="3.4" stroke-linejoin="round"/>' +
      '<circle cx="160" cy="294" r="7" fill="' + c1 + '" stroke="' + deep + '" stroke-width="1.6"/>' +
      // face
      '<path d="M160 96 C190 96 208 120 208 152 C208 180 188 202 160 208 C132 202 112 180 112 152 C112 120 130 96 160 96 Z" fill="url(#' + p + 'face)"/>' +
      '<path d="M115 158 C112 124 130 98 160 96" fill="none" stroke="' + c1 + '" stroke-width="3" opacity=".55" stroke-linecap="round"/>' +
      locks +
      // bangs
      '<path d="M112 154 C110 112 134 88 160 88 C186 88 210 112 208 154 C200 134 188 122 176 124 C170 140 154 148 140 138 C130 132 120 140 112 154 Z" fill="url(#' + p + 'hair)"/>' +
      '<path d="M160 88 C158 100 158 112 162 122" fill="none" stroke="' + c1 + '" stroke-width="2" opacity=".55" stroke-linecap="round"/>' +
      eyes +
      accSvg +
      (stage
        ? '<ellipse cx="160" cy="394" rx="98" ry="10" fill="#040a1e" opacity=".5"/>'
        : '<rect x="0" y="332" width="320" height="68" fill="url(#' + p + 'fade)"/>') +
      '</svg>';
  }

  const ART_BY_ID = { yukihime: ART_YUKIHIME, seolhwa: ART_SEOLHWA, haru: ART_HARU };
  const PORTRAIT_BY_ID = { yukihime: '', seolhwa: PORTRAIT_SEOLHWA, haru: PORTRAIT_HARU };

  function artHtml(id) {
    if (ART_BY_ID[id]) return ART_BY_ID[id];
    const h = getHero(id);
    return h ? silhouetteSvg(h, true) : '';
  }

  /* Card art for the roster grid & dock: real icon art for Yukihime, existing
     illustrated art for Seolhwa / Haru, clean element silhouette otherwise. */
  function cardArtHtml(id) {
    const h = getHero(id);
    if (!h) return '';
    const override = artSlot(id);
    if (override) return '<img class="rc-art-img" src="' + override + '" alt="" draggable="false">';
    if (h.cardArtSrc) return '<img class="rc-art-img" src="' + h.cardArtSrc + '" alt="" draggable="false">';
    if (ART_BY_ID[id]) return ART_BY_ID[id].replace('<svg class="hero-svg', '<svg preserveAspectRatio="xMidYMid slice" class="hero-svg rc-svg hero-svg');
    return silhouetteSvg(h);
  }

  function portraitHtml(id) {
    const h = getHero(id);
    if (!h) return '';
    const override = artSlot(id);
    if (h.portraitSrc) {
      return '<img class="portrait-photo" src="' + h.portraitSrc + '" alt="" draggable="false">';
    }
    if (override) {
      return '<img class="portrait-photo" src="' + override + '" alt="" draggable="false">';
    }
    if (PORTRAIT_BY_ID[id]) return PORTRAIT_BY_ID[id];
    return silhouetteSvg(h);
  }

  function resetAll() {
    state = defaultState();
    save();
    emit('reset', {});
    return JSON.parse(JSON.stringify(state));
  }

  global.VeldrinHeroes = {
    STORAGE_KEY: LOBBY_KEY,
    ART_SLOTS: ART_SLOTS,
    HERO_ROSTER: HERO_ROSTER,
    ROSTER_IDS: ROSTER_IDS,
    TEAM_SIZE: TEAM_SIZE,
    ROSTER_MAX: ROSTER_MAX,
    ELEMENTS: ELEMENTS,
    ELEMENT_META: ELEMENT_META,
    getHero: getHero,
    displayName: displayName,
    shortName: shortName,
    bubbleLines: bubbleLines,
    artSlot: artSlot,
    backgroundSlot: backgroundSlot,
    elementOf: elementOf,
    elementMeta: elementMeta,
    rarityOf: rarityOf,
    rarityRank: rarityRank,
    frameSrc: frameSrc,
    getOwnedIds: getOwnedIds,
    getRosterCounts: getRosterCounts,
    getTeamSlotOf: getTeamSlotOf,
    getTeamPower: getTeamPower,
    silhouetteSvg: silhouetteSvg,
    artHtml: artHtml,
    cardArtHtml: cardArtHtml,
    portraitHtml: portraitHtml,
    getState: function () { return JSON.parse(JSON.stringify(state)); },
    getTeamSlots: getTeamSlots,
    getRepresentativeHeroId: getRepresentativeHeroId,
    getRepresentativeHero: getRepresentativeHero,
    setRepresentativeHero: setRepresentativeHero,
    setSlot: setSlot,
    getNickname: getNickname,
    setNickname: setNickname,
    getResources: getResources,
    tickEnergy: tickEnergy,
    formatEnergyTimer: formatEnergyTimer,
    resetAll: resetAll,
    subscribe: subscribe
  };
})(window);
