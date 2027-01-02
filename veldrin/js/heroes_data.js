/* ═══════════════════════════════════════════════════════════════
   VELDRIN KNIGHTS — Official 51-Hero Master Roster (real SD portraits)
   Codex order #01–#51 · 5 tiers: UR 3 · SSR 4 · SR 15 · R 19 · N 10
   5 elements · 7 roles · ALL 51 heroes owned (51/51) · all Lv.1 balanced stats
   • Official Korean names + natural EN / JA / TW localisation
   • #06 유키히메 · 여우귀 무녀 = approved full illustration assets/heroes/yukihime.webp
     (SD cutout kept as sdSprite), every other hero = real SD cutout
     assets/heroes/sd/char_XX.webp (ZERO silhouette placeholders)
   ═══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const HEROES = [
  {
    "id": "char_01",
    "code": "char_01",
    "codexNo": 1,
    "rarity": "SR",
    "stars": 5,
    "element": "wind",
    "role": "attacker",
    "owned": true,
    "level": 1,
    "power": 1080,
    "seed": 0,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_01.webp",
    "cardArt": "assets/heroes/sd/char_01.webp",
    "sdSprite": "assets/heroes/sd/char_01.webp",
    "illust": "assets/heroes/illust_01_farmer.webp",
    "names": {
      "ko": "밀로 · 들녘 소년",
      "en": "Milo · Meadow Boy",
      "ja": "ミロ · 麦畑の少年",
      "tw": "米洛 · 麥田少年"
    },
    "short": {
      "ko": "밀로",
      "en": "Milo",
      "ja": "ミロ",
      "tw": "米洛"
    },
    "bio": {
      "ko": "밀밭을 지키며 자란 씩씩한 소년. 낫 대신 나뭇가지 창을 들고 마을의 들녘을 누빈다.",
      "en": "A spirited boy raised guarding the wheat fields. He patrols the village meadows with a wooden spear instead of a scythe.",
      "ja": "麦畑を見守って育った元気な少年。鎌の代わりに木の槍を手に、村の野原を駆け回る。",
      "tw": "在麥田邊長大的精神少年，不拿鐮刀而舉木槍，巡守村莊的田野。"
    },
    "lines": {
      "ko": [
        "이 밭은 내가 지킬 거야!",
        "오늘도 좋은 수확이 있을 것 같아."
      ],
      "en": [
        "I'm going to protect these fields!",
        "Looks like a good harvest today too."
      ],
      "ja": [
        "この畑は僕が守る！",
        "今日もいい収穫がありそうだ。"
      ],
      "tw": [
        "這片田就由我來守護！",
        "今天好像也會有好收成。"
      ]
    },
    "epithet": {
      "ko": "들녘 소년",
      "en": "Meadow Boy",
      "ja": "麦畑の少年",
      "tw": "麥田少年"
    }
  },
  {
    "id": "char_02",
    "code": "char_02",
    "codexNo": 2,
    "rarity": "SR",
    "stars": 5,
    "element": "light",
    "role": "healer",
    "owned": true,
    "level": 1,
    "power": 1000,
    "seed": 1,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_02.webp",
    "cardArt": "assets/heroes/sd/char_02.webp",
    "sdSprite": "assets/heroes/sd/char_02.webp",
    "names": {
      "ko": "리라 · 꽃집 소녀",
      "en": "Lira · Flower Girl",
      "ja": "リラ · 花屋の少女",
      "tw": "莉拉 · 花店少女"
    },
    "short": {
      "ko": "리라",
      "en": "Lira",
      "ja": "リラ",
      "tw": "莉拉"
    },
    "bio": {
      "ko": "꽃바구니를 든 마을의 꽃집 소녀. 지친 여행자에게 향기 가득한 꽃 한 다발을 건넨다.",
      "en": "The village florist with a basket of blossoms. She hands weary travelers a fragrant bouquet to lift their spirits.",
      "ja": "花籠を抱えた村の花屋の少女。疲れた旅人に香り豊かな花束を手渡す。",
      "tw": "提著花籃的村莊花店少女，會送疲憊的旅人一束芬芳的花。"
    },
    "lines": {
      "ko": [
        "꽃 한 송이 받아 가세요. 기운이 날 거예요.",
        "오늘 막 핀 꽃은 향기가 달라요."
      ],
      "en": [
        "Here, take a flower. It'll lift your spirits.",
        "Today's fresh blooms smell extra sweet."
      ],
      "ja": [
        "お花を一本どうぞ。元気が出ますよ。",
        "今日咲いたばかりの花は香りが違います。"
      ],
      "tw": [
        "送你一朵花吧，會有精神的。",
        "今天剛開的花，香氣特別不同。"
      ]
    },
    "epithet": {
      "ko": "꽃집 소녀",
      "en": "Flower Girl",
      "ja": "花屋の少女",
      "tw": "花店少女"
    }
  },
  {
    "id": "char_03",
    "code": "char_03",
    "codexNo": 3,
    "rarity": "UR",
    "stars": 7,
    "element": "wind",
    "role": "attacker",
    "owned": true,
    "level": 1,
    "power": 2120,
    "seed": 2,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_03.webp",
    "cardArt": "assets/heroes/sd/char_03.webp",
    "sdSprite": "assets/heroes/sd/char_03.webp",
    "illust": "assets/heroes/illust_03_wandering_blade.webp",
    "names": {
      "ko": "카엘 · 유랑 검사",
      "en": "Kael · Drifting Blade",
      "ja": "ケイル · 流浪の剣士",
      "tw": "凱爾 · 漂泊劍士"
    },
    "short": {
      "ko": "카엘",
      "en": "Kael",
      "ja": "ケイル",
      "tw": "凱爾"
    },
    "bio": {
      "ko": "정처 없이 떠도는 무사. 바람처럼 나타나 검 한 번으로 재앙의 씨앗을 베어 낸다.",
      "en": "A masterless swordsman who drifts from town to town. He appears like the wind and cuts down calamity with a single stroke.",
      "ja": "あてもなく旅する浪人。風のように現れ、一閃で災いの種を断ち切る。",
      "tw": "居無定所的浪人劍客，如風般現身，以一閃斬斷災厄之根。"
    },
    "lines": {
      "ko": [
        "검끝에 바람이 머물면, 베어야 할 것이 보이지요.",
        "정처 없는 길이라도 함께라면 나쁘지 않네요."
      ],
      "en": [
        "When the wind settles on my blade, I see what must be cut.",
        "Even a road with no destination is not so bad together."
      ],
      "ja": [
        "刃先に風が宿れば、斬るべきものが見えてくる。",
        "あてのない旅も、共になら悪くない。"
      ],
      "tw": [
        "當風停於劍尖，該斬之物便清晰可見。",
        "即使前路無定，有你在旁也不壞。"
      ]
    },
    "epithet": {
      "ko": "유랑 검사",
      "en": "Drifting Blade",
      "ja": "流浪の剣士",
      "tw": "漂泊劍士"
    }
  },
  {
    "id": "char_04",
    "code": "char_04",
    "codexNo": 4,
    "rarity": "SSR",
    "stars": 6,
    "element": "light",
    "role": "healer",
    "owned": true,
    "level": 1,
    "power": 1380,
    "seed": 3,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_04.webp",
    "cardArt": "assets/heroes/sd/char_04.webp",
    "sdSprite": "assets/heroes/sd/char_04.webp",
    "illust": "assets/heroes/illust_04_apprentice_miko.webp",
    "names": {
      "ko": "아오이 · 수련 무녀",
      "en": "Aoi · Shrine Novice",
      "ja": "アオイ · 修練の巫女",
      "tw": "葵 · 修練巫女"
    },
    "short": {
      "ko": "아오이",
      "en": "Aoi",
      "ja": "アオイ",
      "tw": "葵"
    },
    "bio": {
      "ko": "신사의 수련 무녀 아오이. 아직 배우는 몸이지만 정성 어린 기도로 아군의 상처를 감싼다.",
      "en": "Aoi, a shrine novice still in training. Her heartfelt prayers gently mend her allies' wounds.",
      "ja": "神社で修行する巫女アオイ。未熟ながらも真心のこもった祈りで仲間の傷を包み癒やす。",
      "tw": "在神社修練的巫女葵，雖尚在學習，仍以誠心的祈禱包覆並治癒同伴的傷口。"
    },
    "lines": {
      "ko": [
        "아직 배우는 중이지만… 정성껏 기도해 볼게요!",
        "부적을 잘 그렸는지 봐 주세요."
      ],
      "en": [
        "I'm still learning, but… I'll pray with all my heart!",
        "Would you look at the talisman I drew?"
      ],
      "ja": [
        "まだ勉強中ですけど…心を込めてお祈りします！",
        "お札、上手に描けていますか？"
      ],
      "tw": [
        "雖然還在學習…但我會用心祈禱的！",
        "幫我看看這張符畫得好不好？"
      ]
    },
    "epithet": {
      "ko": "수련 무녀",
      "en": "Shrine Novice",
      "ja": "修練の巫女",
      "tw": "修練巫女"
    }
  },
  {
    "id": "char_05",
    "code": "char_05",
    "codexNo": 5,
    "rarity": "SSR",
    "stars": 6,
    "element": "dark",
    "role": "assassin",
    "owned": true,
    "level": 1,
    "power": 1520,
    "seed": 4,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_05.webp",
    "cardArt": "assets/heroes/sd/char_05.webp",
    "sdSprite": "assets/heroes/sd/char_05.webp",
    "illust": "assets/heroes/illust_05_master_ninja.webp",
    "names": {
      "ko": "레이븐 · 그림자 닌자",
      "en": "Raven · Shadow Ninja",
      "ja": "レイヴン · 影の忍",
      "tw": "雷文 · 暗影忍者"
    },
    "short": {
      "ko": "레이븐",
      "en": "Raven",
      "ja": "レイヴン",
      "tw": "雷文"
    },
    "bio": {
      "ko": "그림자 속을 걷는 베테랑 닌자 레이븐. 소리도 남기지 않고 표적의 숨통을 끊는다.",
      "en": "Raven, a veteran ninja who walks in shadow. He slips past every guard without a sound and ends the target in one breath.",
      "ja": "影を渡る忍レイヴン。音も残さず標的に忍び寄り、息の根を止める。",
      "tw": "行走於暗影中的老練忍者雷文，不留聲息地接近目標，一擊奪走呼吸。"
    },
    "lines": {
      "ko": [
        "소리 없는 발걸음이 제 자랑이지요.",
        "그림자 속에 있으면 마음이 편안합니다."
      ],
      "en": [
        "Silent steps are my pride.",
        "In the shadows, my mind is at ease."
      ],
      "ja": [
        "音のない足取りが自慢です。",
        "影の中にいると心が落ち着く。"
      ],
      "tw": [
        "無聲的腳步是我的驕傲。",
        "待在暗影之中，心反而平靜。"
      ]
    },
    "epithet": {
      "ko": "그림자 닌자",
      "en": "Shadow Ninja",
      "ja": "影の忍",
      "tw": "暗影忍者"
    }
  },
  {
    "id": "yukihime",
    "code": "char_06",
    "codexNo": 6,
    "rarity": "UR",
    "stars": 7,
    "element": "fire",
    "role": "mage",
    "owned": true,
    "level": 1,
    "power": 2150,
    "seed": 5,
    "artMode": "illustration",
    "portrait": "assets/heroes/yukihime.webp",
    "cardArt": "assets/heroes/yukihime.webp",
    "sdSprite": "assets/heroes/sd/char_06.webp",
    "illust": "assets/heroes/yukihime.webp",
    "names": {
      "ko": "유키히메 · 여우귀 무녀",
      "en": "Yukihime · Fox-Eared Miko",
      "ja": "ユキヒメ · 狐耳の巫女",
      "tw": "雪姬 · 狐耳巫女"
    },
    "short": {
      "ko": "유키히메",
      "en": "Yukihime",
      "ja": "ユキヒメ",
      "tw": "雪姬"
    },
    "bio": {
      "ko": "여우의 귀를 지닌 신사의 무녀. 하얀 여우불을 불러 겨울 밤의 사악함을 태워 버린다.",
      "en": "Fox-eared miko of the winter shrine. She summons pale foxfire to burn away the malice of the winter night.",
      "ja": "狐の耳を持つ神社の巫女。白い狐火を呼び、冬の夜の邪気を焼き払う。",
      "tw": "擁有狐耳的冬季神社巫女，召喚白色狐火燒盡冬夜的邪惡。"
    },
    "lines": {
      "ko": [
        "눈이 내려요… 오늘 신사는 유난히 조용하네요.",
        "여우불이 길을 밝혀 주고 있어요. 따라오실래요?"
      ],
      "en": [
        "Snow is falling… the shrine is unusually quiet tonight.",
        "The foxfire is lighting the path. Will you follow me?"
      ],
      "ja": [
        "雪が降っています…今夜の神社はひときわ静かですね。",
        "狐火が道を照らしています。ついて来られますか？"
      ],
      "tw": [
        "下雪了呢…今晚的神社格外安靜。",
        "狐火正照亮著道路，要一起來嗎？"
      ]
    },
    "epithet": {
      "ko": "여우귀 무녀",
      "en": "Fox-Eared Miko",
      "ja": "狐耳の巫女",
      "tw": "狐耳巫女"
    }
  },
  {
    "id": "char_07",
    "code": "char_07",
    "codexNo": 7,
    "rarity": "SR",
    "stars": 5,
    "element": "wind",
    "role": "attacker",
    "owned": true,
    "level": 1,
    "power": 1100,
    "seed": 6,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_07.webp",
    "cardArt": "assets/heroes/sd/char_07.webp",
    "sdSprite": "assets/heroes/sd/char_07.webp",
    "names": {
      "ko": "렉스 · 시바 기사",
      "en": "Rex · Shiba Knight",
      "ja": "レックス · 柴犬の騎士",
      "tw": "雷克斯 · 柴犬騎士"
    },
    "short": {
      "ko": "렉스",
      "en": "Rex",
      "ja": "レックス",
      "tw": "雷克斯"
    },
    "bio": {
      "ko": "충직한 시바 기사 렉스. 주인이 어디에 있든 냄새를 따라 달려가 검을 뽑는다.",
      "en": "Rex, a loyal shiba knight. Wherever his master may be, he catches the scent, dashes to their side, and draws his blade.",
      "ja": "忠実な柴犬の騎士レックス。主がどこにいようと匂いを辿って駆けつけ、刀を抜く。",
      "tw": "忠誠的柴犬騎士雷克斯，無論主人在何方，都會循著氣味奔去並拔劍相助。"
    },
    "lines": {
      "ko": [
        "주인님 냄새가 나는 쪽으로 간다!",
        "멍! …아니, 출전 준비 완료다."
      ],
      "en": [
        "I go where my master's scent leads!",
        "Woof! …I mean, ready for battle."
      ],
      "ja": [
        "ご主人の匂いがする方へ行く！",
        "ワン！…いや、出陣準備完了だ。"
      ],
      "tw": [
        "主人氣味的方向，就是我要去的地方！",
        "汪！…不對，是出戰準備完成。"
      ]
    },
    "epithet": {
      "ko": "시바 기사",
      "en": "Shiba Knight",
      "ja": "柴犬の騎士",
      "tw": "柴犬騎士"
    }
  },
  {
    "id": "char_08",
    "code": "char_08",
    "codexNo": 8,
    "rarity": "SR",
    "stars": 5,
    "element": "dark",
    "role": "assassin",
    "owned": true,
    "level": 1,
    "power": 1130,
    "seed": 7,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_08.webp",
    "cardArt": "assets/heroes/sd/char_08.webp",
    "sdSprite": "assets/heroes/sd/char_08.webp",
    "names": {
      "ko": "닉스 · 고양이 도적",
      "en": "Nyx · Cat Burglar",
      "ja": "ニックス · 猫の義賊",
      "tw": "妮克斯 · 貓咪怪盜"
    },
    "short": {
      "ko": "닉스",
      "en": "Nyx",
      "ja": "ニックス",
      "tw": "妮克斯"
    },
    "bio": {
      "ko": "살금살금 담을 넘는 고양이 도적 닉스. 발소리 없는 발놀림으로 귀한 보물을 챙긴다.",
      "en": "Nyx, a cat burglar who slips over walls without a sound. Silent paws carry off precious treasures before anyone notices.",
      "ja": "音もなく塀を越える猫の義賊ニックス。忍び足で貴重な宝を持ち去る。",
      "tw": "悄無聲息翻牆的貓咪怪盜妮克斯，以無聲步伐帶走珍貴寶物。"
    },
    "lines": {
      "ko": [
        "살금… 아무도 못 봤죠? 좋은 것 좀 챙겼어요.",
        "고양이 앞에선 자물쇠도 항복이죠."
      ],
      "en": [
        "Shh… nobody saw that, right? Nice loot, though.",
        "Even locks surrender to a cat."
      ],
      "ja": [
        "しーっ…誰も見てませんよね？いい物、頂きました。",
        "猫の前では鍵もお手上げです。"
      ],
      "tw": [
        "噓…沒人看到吧？撈到好東西了。",
        "在貓面前，鎖也得投降。"
      ]
    },
    "epithet": {
      "ko": "고양이 도적",
      "en": "Cat Burglar",
      "ja": "猫の義賊",
      "tw": "貓咪怪盜"
    }
  },
  {
    "id": "char_09",
    "code": "char_09",
    "codexNo": 9,
    "rarity": "SR",
    "stars": 5,
    "element": "wind",
    "role": "archer",
    "owned": true,
    "level": 1,
    "power": 1040,
    "seed": 8,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_09.webp",
    "cardArt": "assets/heroes/sd/char_09.webp",
    "sdSprite": "assets/heroes/sd/char_09.webp",
    "names": {
      "ko": "피오나 · 달빛 궁수",
      "en": "Fiona · Moonlit Archer",
      "ja": "フィオナ · 月光の弓兵",
      "tw": "菲歐娜 · 月兔弓手"
    },
    "short": {
      "ko": "피오나",
      "en": "Fiona",
      "ja": "フィオナ",
      "tw": "菲歐娜"
    },
    "bio": {
      "ko": "긴 귀를 쫑긋 세운 달빛 궁수 피오나. 깃털처럼 가벼운 화살로 멀리 있는 적을 꿰뚫는다.",
      "en": "Fiona, a moonlit archer with ears pricked high. Her feather-light arrows pierce distant foes with ease.",
      "ja": "耳をぴんと立てた月光の弓兵フィオナ。羽のように軽い矢で遠くの敵を射抜く。",
      "tw": "豎起長耳的月兔弓手菲歐娜，以輕如羽毛的箭矢射穿遠處的敵人。"
    },
    "lines": {
      "ko": [
        "귀가 떨리면 바람이 바뀐다는 뜻이에요.",
        "한 발로도 충분해요."
      ],
      "en": [
        "When my ears twitch, the wind is shifting.",
        "One arrow is enough."
      ],
      "ja": [
        "耳がぴくっとしたら、風向きが変わる合図です。",
        "一矢で十分です。"
      ],
      "tw": [
        "耳朵一抖，就代表風向變了。",
        "一箭就足夠了。"
      ]
    },
    "epithet": {
      "ko": "달빛 궁수",
      "en": "Moonlit Archer",
      "ja": "月光の弓兵",
      "tw": "月兔弓手"
    }
  },
  {
    "id": "char_10",
    "code": "char_10",
    "codexNo": 10,
    "rarity": "R",
    "stars": 4,
    "element": "wind",
    "role": "support",
    "owned": true,
    "level": 1,
    "power": 700,
    "seed": 9,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_10.webp",
    "cardArt": "assets/heroes/sd/char_10.webp",
    "sdSprite": "assets/heroes/sd/char_10.webp",
    "names": {
      "ko": "로빈 · 안개 행상",
      "en": "Robin · Mist Trader",
      "ja": "ロビン · 霧の商人",
      "tw": "羅賓 · 霧中旅商"
    },
    "short": {
      "ko": "로빈",
      "en": "Robin",
      "ja": "ロビン",
      "tw": "羅賓"
    },
    "bio": {
      "ko": "보따리에 온갖 물건을 실은 너구리 행상 로빈. 장사 수완으로 아군의 여비를 불려 준다.",
      "en": "Robin, a tanuki trader with a pack full of wares. His shrewd bargaining swells his allies' travel funds.",
      "ja": "荷物にありとあらゆる品を積んだ狸の旅商人ロビン。商才で仲間の旅費を増やしてくれる。",
      "tw": "行囊裡裝滿貨物的狸妖旅商羅賓，憑著做生意的手腕為同伴增加旅費。"
    },
    "lines": {
      "ko": [
        "흥정은 내가 제일이지요!",
        "좋은 물건, 공정한 가격!"
      ],
      "en": [
        "Bargaining? No one beats me!",
        "Good wares, fair prices!"
      ],
      "ja": [
        "値切り交渉なら任せてください！",
        "いい品を、公正な値段で！"
      ],
      "tw": [
        "講價我最在行！",
        "好貨，公道價！"
      ]
    },
    "epithet": {
      "ko": "안개 행상",
      "en": "Mist Trader",
      "ja": "霧の商人",
      "tw": "霧中旅商"
    }
  },
  {
    "id": "char_11",
    "code": "char_11",
    "codexNo": 11,
    "rarity": "R",
    "stars": 4,
    "element": "fire",
    "role": "mage",
    "owned": true,
    "level": 1,
    "power": 820,
    "seed": 10,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_11.webp",
    "cardArt": "assets/heroes/sd/char_11.webp",
    "sdSprite": "assets/heroes/sd/char_11.webp",
    "names": {
      "ko": "코코 · 아기 여우",
      "en": "Koko · Little Fox",
      "ja": "ココ · 仔狐",
      "tw": "可可 · 幼狐"
    },
    "short": {
      "ko": "코코",
      "en": "Koko",
      "ja": "ココ",
      "tw": "可可"
    },
    "bio": {
      "ko": "꾀가 많은 아기 여우 코코. 작은 입에서 뿜어내는 푸른 불꽃으로 어른을 놀라게 한다.",
      "en": "Koko, a clever little fox. The tiny blue flames she puffs out startle even grown warriors.",
      "ja": "いたずら好きな仔狐ココ。小さな口から吹く青い炎で大人も驚かせる。",
      "tw": "古靈精怪的幼狐可可，從小小嘴裡吹出的藍焰令大人也吃驚。"
    },
    "lines": {
      "ko": [
        "후우… 내 파란 불꽃, 어때? 놀랐지?",
        "응큼한 꾀는 내가 제일 잘해!"
      ],
      "en": [
        "Fwoosh… my blue flame! Surprised?",
        "Being a clever little fox is my specialty!"
      ],
      "ja": [
        "ふーっ…青い炎、びっくりしたでしょ？",
        "ずる賢いのは得意中の得意だよ！"
      ],
      "tw": [
        "呼…我的藍色火焰，嚇到了吧？",
        "機靈狡黠可是小狐狸的專長！"
      ]
    },
    "epithet": {
      "ko": "아기 여우",
      "en": "Little Fox",
      "ja": "仔狐",
      "tw": "幼狐"
    }
  },
  {
    "id": "char_12",
    "code": "char_12",
    "codexNo": 12,
    "rarity": "SR",
    "stars": 5,
    "element": "water",
    "role": "tank",
    "owned": true,
    "level": 1,
    "power": 1010,
    "seed": 11,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_12.webp",
    "cardArt": "assets/heroes/sd/char_12.webp",
    "sdSprite": "assets/heroes/sd/char_12.webp",
    "names": {
      "ko": "카와 · 강의 요괴",
      "en": "Kawa · River Yokai",
      "ja": "カワ · 河の妖怪",
      "tw": "卡瓦 · 河川妖怪"
    },
    "short": {
      "ko": "카와",
      "en": "Kawa",
      "ja": "カワ",
      "tw": "卡瓦"
    },
    "bio": {
      "ko": "연못에 사는 물의 요괴 카와. 머리 위 접시에 물이 마르지만 않으면 누구에게도 지지 않는다.",
      "en": "Kawa, a water yokai of the pond. As long as the dish on his head stays wet, no foe can push him back.",
      "ja": "沼に住む水の妖怪カワ。頭の皿の水が乾かぬ限り、誰にも負けない。",
      "tw": "住在池塘的水妖卡瓦，只要頭上的水盤不乾，就絕不會輸給任何人。"
    },
    "lines": {
      "ko": [
        "머리 위 접시에 물을 좀 채워 주세요.",
        "물이 가득하면 누구에게도 안 져요!"
      ],
      "en": [
        "Careful now, my head-dish is full to the brim.",
        "Keep the water filled, and I fear nothing."
      ],
      "ja": [
        "頭の皿の水、こぼさないようにそっとね。",
        "水が満ちてさえいれば、負けはしません。"
      ],
      "tw": [
        "小心別灑了我頭上的水盤啊。",
        "只要水不乾，我誰都不怕！"
      ]
    },
    "epithet": {
      "ko": "강의 요괴",
      "en": "River Yokai",
      "ja": "河の妖怪",
      "tw": "河川妖怪"
    }
  },
  {
    "id": "char_13",
    "code": "char_13",
    "codexNo": 13,
    "rarity": "SR",
    "stars": 5,
    "element": "fire",
    "role": "attacker",
    "owned": true,
    "level": 1,
    "power": 1120,
    "seed": 12,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_13.webp",
    "cardArt": "assets/heroes/sd/char_13.webp",
    "sdSprite": "assets/heroes/sd/char_13.webp",
    "names": {
      "ko": "아카 · 붉은 오니",
      "en": "Aka · Red Oni",
      "ja": "アカ · 赤鬼",
      "tw": "阿卡 · 赤鬼"
    },
    "short": {
      "ko": "아카",
      "en": "Aka",
      "ja": "アカ",
      "tw": "阿卡"
    },
    "bio": {
      "ko": "뿔이 자란 붉은 오니 아카. 장난기가 많지만 한 번 흥분하면 커다란 봉을 휘두른다.",
      "en": "Aka, a red oni with budding horns. Playful at heart, yet once riled he swings his great iron club.",
      "ja": "角が生え始めた赤鬼アカ。いたずら好きだが、一度熱くなると大きな金棒を振り回す。",
      "tw": "長出小角的紅鬼阿卡，平常愛惡作劇，一旦激動便會揮起大鐵棒。"
    },
    "lines": {
      "ko": [
        "히히, 뿔 좀 만져 볼래? 간지러워!",
        "한 번 흥분하면 큰 봉이 나간다!"
      ],
      "en": [
        "Heh, wanna touch my horns? They tickle!",
        "Once I'm riled, the big club comes out!"
      ],
      "ja": [
        "へへ、角を触ってみる？くすぐったいぞ！",
        "一度燃えたら金棒のお出ましだ！"
      ],
      "tw": [
        "嘿嘿，想摸摸我的角嗎？好癢！",
        "我一激動，大鐵棒就要上場了！"
      ]
    },
    "epithet": {
      "ko": "붉은 오니",
      "en": "Red Oni",
      "ja": "赤鬼",
      "tw": "赤鬼"
    }
  },
  {
    "id": "char_14",
    "code": "char_14",
    "codexNo": 14,
    "rarity": "R",
    "stars": 4,
    "element": "dark",
    "role": "mage",
    "owned": true,
    "level": 1,
    "power": 820,
    "seed": 13,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_14.webp",
    "cardArt": "assets/heroes/sd/char_14.webp",
    "sdSprite": "assets/heroes/sd/char_14.webp",
    "names": {
      "ko": "카라카 · 우산 요괴",
      "en": "Karaka · Umbrella Spirit",
      "ja": "カラカ · 傘の妖怪",
      "tw": "卡拉卡 · 傘妖"
    },
    "short": {
      "ko": "카라카",
      "en": "Karaka",
      "ja": "カラカ",
      "tw": "卡拉卡"
    },
    "bio": {
      "ko": "버려진 우산이 깨어난 요괴. 기묘한 바람을 일으켜 적의 발을 묶는다.",
      "en": "A yokai born from an abandoned umbrella. He whips up eerie winds that snare his enemies' feet.",
      "ja": "捨てられた傘が目覚めた妖怪。奇妙な風を起こして敵の足を絡め取る。",
      "tw": "由被丟棄的傘甦醒而成的妖怪，掀起怪異的風絆住敵人雙腳。"
    },
    "lines": {
      "ko": [
        "우산 좀 펴 드릴까요? 비는 안 오지만요.",
        "휘잉… 기묘한 바람이 발목을 잡지요."
      ],
      "en": [
        "Shall I open my umbrella? No rain, though.",
        "Whoosh… eerie winds will trip your foes."
      ],
      "ja": [
        "傘を差しましょうか？雨なんて降ってませんけど。",
        "ひゅう…奇妙な風が足元を絡め取ります。"
      ],
      "tw": [
        "要我替你撐傘嗎？雖然沒下雨。",
        "呼…怪風會纏住你的腳喔。"
      ]
    },
    "epithet": {
      "ko": "우산 요괴",
      "en": "Umbrella Spirit",
      "ja": "傘の妖怪",
      "tw": "傘妖"
    }
  },
  {
    "id": "char_15",
    "code": "char_15",
    "codexNo": 15,
    "rarity": "R",
    "stars": 4,
    "element": "fire",
    "role": "mage",
    "owned": true,
    "level": 1,
    "power": 790,
    "seed": 14,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_15.webp",
    "cardArt": "assets/heroes/sd/char_15.webp",
    "sdSprite": "assets/heroes/sd/char_15.webp",
    "names": {
      "ko": "루미 · 등불 정령",
      "en": "Lumi · Lantern Spirit",
      "ja": "ルミ · 提灯の精霊",
      "tw": "露米 · 燈籠精靈"
    },
    "short": {
      "ko": "루미",
      "en": "Lumi",
      "ja": "ルミ",
      "tw": "露米"
    },
    "bio": {
      "ko": "빛을 잃지 않는 등불 정령 루미. 도깨비불을 잔뜩 머금어 어둠 속을 환하게 밝힌다.",
      "en": "Lumi, a lantern spirit whose flame never dies. Full of spirit fire, he lights up the dark for his allies.",
      "ja": "消えない灯を宿した提灯の精霊ルミ。鬼火をたっぷり蓄え、闇を明るく照らす。",
      "tw": "燈火永不熄滅的燈籠精靈露米，蘊藏滿滿鬼火，照亮黑暗。"
    },
    "lines": {
      "ko": [
        "어둠이 무섭다면 이 등불을 보세요.",
        "도깨비불 가득! 밤도 낮처럼 환해요."
      ],
      "en": [
        "Afraid of the dark? Just look at my lantern.",
        "Full of spirit fire! Night shines bright as day."
      ],
      "ja": [
        "暗闇が怖いなら、この灯りを見てください。",
        "鬼火いっぱい！夜も昼のように明るいですよ。"
      ],
      "tw": [
        "怕黑的話，就看看這盞燈吧。",
        "滿滿鬼火！夜晚也亮如白晝。"
      ]
    },
    "epithet": {
      "ko": "등불 정령",
      "en": "Lantern Spirit",
      "ja": "提灯の精霊",
      "tw": "燈籠精靈"
    }
  },
  {
    "id": "char_16",
    "code": "char_16",
    "codexNo": 16,
    "rarity": "R",
    "stars": 4,
    "element": "wind",
    "role": "tank",
    "owned": true,
    "level": 1,
    "power": 750,
    "seed": 15,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_16.webp",
    "cardArt": "assets/heroes/sd/char_16.webp",
    "sdSprite": "assets/heroes/sd/char_16.webp",
    "names": {
      "ko": "폰포 · 너구리 요괴",
      "en": "Ponpo · Round Trickster",
      "ja": "ポンポ · 狸の妖怪",
      "tw": "彭波 · 蓬尾狸妖"
    },
    "short": {
      "ko": "폰포",
      "en": "Ponpo",
      "ja": "ポンポ",
      "tw": "彭波"
    },
    "bio": {
      "ko": "배가 볼록한 너구리 요괴 폰포. 도톰한 살갗으로 공격을 받아 내며 느긋하게 웃는다.",
      "en": "Ponpo, a round-bellied tanuki spirit. He takes blows on his thick hide and just laughs it off.",
      "ja": "ぽっこりお腹の狸の妖怪ポンポ。分厚い体で攻撃を受け止め、のんびり笑う。",
      "tw": "挺著圓滾滾肚子的蓬尾狸妖彭波，以厚實身軀擋下攻擊，仍慢條斯理地笑。"
    },
    "lines": {
      "ko": [
        "볼록한 배 좀 만져 보실래요? 도톰하죠.",
        "느긋하게 사는 게 최고라니까요."
      ],
      "en": [
        "Wanna poke my round belly? Nice and thick, huh.",
        "Taking it slow is the best way to live."
      ],
      "ja": [
        "ぽっこりお腹、触ってみます？分厚いですよ。",
        "のんびり生きるのが一番ですよ。"
      ],
      "tw": [
        "要不要摸摸我圓圓的肚子？很厚實喔。",
        "慢條斯理過日子最棒了。"
      ]
    },
    "epithet": {
      "ko": "너구리 요괴",
      "en": "Round Trickster",
      "ja": "狸の妖怪",
      "tw": "蓬尾狸妖"
    }
  },
  {
    "id": "char_17",
    "code": "char_17",
    "codexNo": 17,
    "rarity": "R",
    "stars": 4,
    "element": "fire",
    "role": "attacker",
    "owned": true,
    "level": 1,
    "power": 770,
    "seed": 16,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_17.webp",
    "cardArt": "assets/heroes/sd/char_17.webp",
    "sdSprite": "assets/heroes/sd/char_17.webp",
    "names": {
      "ko": "브루스 · 엄니 전사",
      "en": "Brus · Tusker",
      "ja": "ブルース · 牙の戦士",
      "tw": "布魯斯 · 獠牙戰士"
    },
    "short": {
      "ko": "브루스",
      "en": "Brus",
      "ja": "ブルース",
      "tw": "布魯斯"
    },
    "bio": {
      "ko": "앞만 보고 돌진하는 엄니 전사 브루스. 뿔처럼 뻗은 창으로 적진을 한 줄로 뚫는다.",
      "en": "Brus, a tusker who charges straight ahead. His tusk-like spear punches a clean line through the enemy ranks.",
      "ja": "ただ真っすぐ突き進む牙の戦士ブルース。牙のように伸びた槍で敵陣を一文字に貫く。",
      "tw": "只顧向前衝鋒的獠牙戰士布魯斯，以如獠牙般伸出的長槍貫穿敵陣。"
    },
    "lines": {
      "ko": [
        "앞만 보고 간다! 내 창을 따라와!",
        "뚫고, 돌진, 끝! 간단하잖아?"
      ],
      "en": [
        "I charge straight ahead! Follow my spear!",
        "Pierce, charge, done! Simple, right?"
      ],
      "ja": [
        "前だけ見て進む！俺の槍について来い！",
        "貫いて、突進、終わり！簡単だろう？"
      ],
      "tw": [
        "我只顧往前衝！跟上我的槍！",
        "貫穿、衝鋒、結束！很簡單吧？"
      ]
    },
    "epithet": {
      "ko": "엄니 전사",
      "en": "Tusker",
      "ja": "牙の戦士",
      "tw": "獠牙戰士"
    }
  },
  {
    "id": "char_18",
    "code": "char_18",
    "codexNo": 18,
    "rarity": "SSR",
    "stars": 6,
    "element": "light",
    "role": "healer",
    "owned": true,
    "level": 1,
    "power": 1390,
    "seed": 17,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_18.webp",
    "cardArt": "assets/heroes/sd/char_18.webp",
    "sdSprite": "assets/heroes/sd/char_18.webp",
    "illust": "assets/heroes/illust_18_deer_miko.webp",
    "names": {
      "ko": "엘라라 · 숲의 무녀",
      "en": "Elara · Forest Miko",
      "ja": "エララ · 森の巫女",
      "tw": "艾拉菈 · 森林巫女"
    },
    "short": {
      "ko": "엘라라",
      "en": "Elara",
      "ja": "エララ",
      "tw": "艾拉菈"
    },
    "bio": {
      "ko": "뿔을 지닌 숲의 무녀 엘라라. 종을 흔들어 숲의 축복을 불러내고 상처를 치유한다.",
      "en": "Elara, a forest miko crowned with antlers. With a ring of her bells she calls the forest's blessing to heal her allies.",
      "ja": "角を授かった森の巫女エララ。鈴を鳴らして森の祝福を呼び、傷を癒やす。",
      "tw": "長著鹿角的森林巫女艾拉菈，搖響鈴鐺喚來森林的祝福並治癒傷痛。"
    },
    "lines": {
      "ko": [
        "숲의 종소리가 들리나요? 축복을 드릴게요.",
        "사슴의 뿔은 숲이 내린 선물이에요."
      ],
      "en": [
        "Do you hear the forest bells? Let me give you a blessing.",
        "These antlers are a gift from the forest."
      ],
      "ja": [
        "森の鐘の音が聞こえますか？祝福を授けましょう。",
        "鹿の角は森からの贈り物なのです。"
      ],
      "tw": [
        "聽見森林的鈴聲了嗎？讓我為你祝福。",
        "鹿角是森林賜予的禮物。"
      ]
    },
    "epithet": {
      "ko": "숲의 무녀",
      "en": "Forest Miko",
      "ja": "森の巫女",
      "tw": "森林巫女"
    }
  },
  {
    "id": "char_19",
    "code": "char_19",
    "codexNo": 19,
    "rarity": "SR",
    "stars": 5,
    "element": "wind",
    "role": "attacker",
    "owned": true,
    "level": 1,
    "power": 1130,
    "seed": 18,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_19.webp",
    "cardArt": "assets/heroes/sd/char_19.webp",
    "sdSprite": "assets/heroes/sd/char_19.webp",
    "names": {
      "ko": "바론 · 원숭이 권법가",
      "en": "Baron · Monkey Fist",
      "ja": "バロン · 猿の拳士",
      "tw": "巴隆 · 猴拳武者"
    },
    "short": {
      "ko": "바론",
      "en": "Baron",
      "ja": "バロン",
      "tw": "巴隆"
    },
    "bio": {
      "ko": "산을 누비며 익힌 원숭이 권법가 바론. 긴 막대기를 자유자재로 돌려 적을 떨쳐 낸다.",
      "en": "Baron, a monkey fist trained on the mountain peaks. He whirls his long staff with dazzling speed.",
      "ja": "山で腕を磨いた猿の拳士バロン。長い棒を自在に操り敵を払いのける。",
      "tw": "在山巒間磨練武藝的猴拳武者巴隆，隨心所欲地旋轉長棍掃開敵人。"
    },
    "lines": {
      "ko": [
        "산에서 갈고닦은 원숭이 권법, 보시겠어요?",
        "긴 막대기 하나쯤이야 자유자재로!"
      ],
      "en": [
        "Care to see the monkey fist I honed on the peaks?",
        "A long staff? I spin it with ease!"
      ],
      "ja": [
        "山で磨いた猿の拳法、見てみますか？",
        "長い棒のひとつ、自由自在ですよ。"
      ],
      "tw": [
        "想見識我在山裡練成的猴拳嗎？",
        "一根長棍，我耍得隨心所欲！"
      ]
    },
    "epithet": {
      "ko": "원숭이 권법가",
      "en": "Monkey Fist",
      "ja": "猿の拳士",
      "tw": "猴拳武者"
    }
  },
  {
    "id": "char_20",
    "code": "char_20",
    "codexNo": 20,
    "rarity": "R",
    "stars": 4,
    "element": "water",
    "role": "tank",
    "owned": true,
    "level": 1,
    "power": 720,
    "seed": 19,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_20.webp",
    "cardArt": "assets/heroes/sd/char_20.webp",
    "sdSprite": "assets/heroes/sd/char_20.webp",
    "names": {
      "ko": "도리 · 연못 승려",
      "en": "Dori · Pond Monk",
      "ja": "ドリ · 池の僧侶",
      "tw": "多利 · 池畔僧人"
    },
    "short": {
      "ko": "도리",
      "en": "Dori",
      "ja": "ドリ",
      "tw": "多利"
    },
    "bio": {
      "ko": "느긋한 연못 승려 도리. 묵직한 지팡이와 두꺼운 배로 동료를 지켜 낸다.",
      "en": "Dori, a serene pond monk. His heavy staff and sturdy belly shield his companions from harm.",
      "ja": "のんびり屋の池の僧侶ドリ。重たい杖と厚いお腹で仲間を守り抜く。",
      "tw": "悠閒的池畔僧人達利，以沉重的錫杖和厚實的肚皮守護同伴。"
    },
    "lines": {
      "ko": [
        "내 배는 정말 든든하답니다. 쿵, 해 보세요.",
        "느긋하게… 숨 고르고, 지팡이 짚고."
      ],
      "en": [
        "My belly's a fine shield. Go on, give it a knock.",
        "Slowly now… breathe, and lean on the staff."
      ],
      "ja": [
        "このお腹は丈夫ですよ。叩いてみます？",
        "のんびり…息を整えて、杖をついて。"
      ],
      "tw": [
        "我的肚皮可結實了，敲敲看？",
        "慢慢來…調勻呼吸，拄好錫杖。"
      ]
    },
    "epithet": {
      "ko": "연못 승려",
      "en": "Pond Monk",
      "ja": "池の僧侶",
      "tw": "池畔僧人"
    }
  },
  {
    "id": "char_21",
    "code": "char_21",
    "codexNo": 21,
    "rarity": "R",
    "stars": 4,
    "element": "dark",
    "role": "assassin",
    "owned": true,
    "level": 1,
    "power": 800,
    "seed": 20,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_21.webp",
    "cardArt": "assets/heroes/sd/char_21.webp",
    "sdSprite": "assets/heroes/sd/char_21.webp",
    "names": {
      "ko": "피핀 · 굴 속 도둑",
      "en": "Pippin · Burrow Thief",
      "ja": "ピピン · 穴ぐら泥棒",
      "tw": "皮平 · 地洞小偷"
    },
    "short": {
      "ko": "피핀",
      "en": "Pippin",
      "ja": "ピピン",
      "tw": "皮平"
    },
    "bio": {
      "ko": "좁은 틈도 스스럼없이 통과하는 굴 속 도둑 피핀. 야들야들한 꼬리를 내밀어 열쇠를 훔쳐 온다.",
      "en": "Pippin, a burrow thief small enough to squeeze through any crack. His nimble tail fishes out keys and secrets alike.",
      "ja": "狭い隙間も潜り抜ける穴ぐら泥棒ピピン。しなやかな尾で鍵を盗み出す。",
      "tw": "能鑽進任何縫隙的地洞小偷皮平，用靈活的尾巴偷出鑰匙。"
    },
    "lines": {
      "ko": [
        "좁은 틈도 거뜬해요. 열쇠는 제 꼬리가 챙기죠.",
        "이리저리 쏙쏙! 못 들어갈 곳이 없어요."
      ],
      "en": [
        "Tight cracks are easy for me. My tail fetches the keys.",
        "Squeeze in, slip out! No place I can't enter."
      ],
      "ja": [
        "狭い隙間もへっちゃら。鍵はしっぽが頂きます。",
        "するり、すとん！入れない所はありませんよ。"
      ],
      "tw": [
        "再窄的縫我也鑽得過。鑰匙交給尾巴。",
        "鑽進鑽出！沒有我去不了的地方。"
      ]
    },
    "epithet": {
      "ko": "굴 속 도둑",
      "en": "Burrow Thief",
      "ja": "穴ぐら泥棒",
      "tw": "地洞小偷"
    }
  },
  {
    "id": "char_22",
    "code": "char_22",
    "codexNo": 22,
    "rarity": "SR",
    "stars": 5,
    "element": "wind",
    "role": "archer",
    "owned": true,
    "level": 1,
    "power": 1110,
    "seed": 21,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_22.webp",
    "cardArt": "assets/heroes/sd/char_22.webp",
    "sdSprite": "assets/heroes/sd/char_22.webp",
    "names": {
      "ko": "에어로 · 바람 궁수",
      "en": "Aero · Gale Archer",
      "ja": "エアロ · 風の弓兵",
      "tw": "艾洛 · 疾風弓手"
    },
    "short": {
      "ko": "에어로",
      "en": "Aero",
      "ja": "エアロ",
      "tw": "艾洛"
    },
    "bio": {
      "ko": "나뭇가지 사이를 자유롭게 오가는 바람 궁수 에어로. 가볍게 날아올라 적의 급소를 노린다.",
      "en": "Aero, a gale archer who flits freely between branches. She leaps into the air and aims straight for her foe's weak point.",
      "ja": "枝の間を軽やかに飛び回る風の弓兵エアロ。宙へ舞い上がり敵の急所を狙う。",
      "tw": "在枝椏間輕快飛躍的疾風弓手艾洛，一躍而起瞄準敵人要害。"
    },
    "lines": {
      "ko": [
        "나뭇가지 사이로 바람처럼 날아오를게요.",
        "바람을 읽으면 급소가 보인답니다."
      ],
      "en": [
        "I'll leap through the boughs like the wind.",
        "Read the wind, and the weak point shows."
      ],
      "ja": [
        "枝の間を風のように駆け抜けますね。",
        "風を読めば、急所が見えてきます。"
      ],
      "tw": [
        "我會如風般躍過枝椏。",
        "讀懂風向，就能看見要害。"
      ]
    },
    "epithet": {
      "ko": "바람 궁수",
      "en": "Gale Archer",
      "ja": "風の弓兵",
      "tw": "疾風弓手"
    }
  },
  {
    "id": "char_23",
    "code": "char_23",
    "codexNo": 23,
    "rarity": "SR",
    "stars": 5,
    "element": "light",
    "role": "mage",
    "owned": true,
    "level": 1,
    "power": 1100,
    "seed": 22,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_23.webp",
    "cardArt": "assets/heroes/sd/char_23.webp",
    "sdSprite": "assets/heroes/sd/char_23.webp",
    "names": {
      "ko": "올리버 · 밤의 현자",
      "en": "Oliver · Night Sage",
      "ja": "オリバー · 夜の賢者",
      "tw": "奧利佛 · 夜之賢者"
    },
    "short": {
      "ko": "올리버",
      "en": "Oliver",
      "ja": "オリバー",
      "tw": "奧利佛"
    },
    "bio": {
      "ko": "밤하늘의 지식을 모은 밤의 현자 올리버. 지팡이 끝에 별빛을 불러 적의 기세를 꺾는다.",
      "en": "Oliver, a night sage who hoards the knowledge of the night sky. Starlight gathers at his staff to break his foes' spirit.",
      "ja": "夜空の知識を集めた夜の賢者オリバー。杖の先に星光を呼び、敵の勢いをくじく。",
      "tw": "蒐集夜空知識的夜之賢者奧利佛，在杖尖喚來星光挫敗敵人氣勢。"
    },
    "lines": {
      "ko": [
        "밤하늘엔 답이 다 적혀 있답니다.",
        "별빛을 모아 지팡이 끝에 담았지요."
      ],
      "en": [
        "Every answer is written across the night sky.",
        "I gathered starlight at the tip of my staff."
      ],
      "ja": [
        "夜空には答えが全部書いてあるのですよ。",
        "星光を集めて、杖の先に灯しました。"
      ],
      "tw": [
        "所有答案都寫在夜空裡。",
        "我把星光都聚在杖尖了。"
      ]
    },
    "epithet": {
      "ko": "밤의 현자",
      "en": "Night Sage",
      "ja": "夜の賢者",
      "tw": "夜之賢者"
    }
  },
  {
    "id": "char_24",
    "code": "char_24",
    "codexNo": 24,
    "rarity": "SR",
    "stars": 5,
    "element": "water",
    "role": "attacker",
    "owned": true,
    "level": 1,
    "power": 1120,
    "seed": 23,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_24.webp",
    "cardArt": "assets/heroes/sd/char_24.webp",
    "sdSprite": "assets/heroes/sd/char_24.webp",
    "names": {
      "ko": "카이 · 물결 전사",
      "en": "Kai · Tide Warrior",
      "ja": "カイ · 波の戦士",
      "tw": "凱 · 浪濤戰士"
    },
    "short": {
      "ko": "카이",
      "en": "Kai",
      "ja": "カイ",
      "tw": "凱"
    },
    "bio": {
      "ko": "물살을 가르며 뛰어오르는 물결 전사 카이. 유려한 창술로 강물처럼 적을 휘감는다.",
      "en": "Kai, a tide warrior who leaps straight up the current. His flowing spearmanship wraps around enemies like a river.",
      "ja": "流れを蹴って跳ねる波の戦士カイ。流麗な槍さばきで川のように敵を包み込む。",
      "tw": "逆流躍起的浪濤戰士凱，以流暢的槍法如河水般纏住敵人。"
    },
    "lines": {
      "ko": [
        "물살을 가르는 창술, 한번 보시겠어요?",
        "강물처럼 휘감아 흐르는 수를 쓰죠."
      ],
      "en": [
        "Care to watch my spearmanship cut the current?",
        "My moves flow and wrap like a river."
      ],
      "ja": [
        "流れを裂く槍さばき、ご覧に入れましょうか。",
        "川のように絡みつく流れの技を使います。"
      ],
      "tw": [
        "想看看我破浪的槍法嗎？",
        "我的招式像河水般纏繞。"
      ]
    },
    "epithet": {
      "ko": "물결 전사",
      "en": "Tide Warrior",
      "ja": "波の戦士",
      "tw": "浪濤戰士"
    }
  },
  {
    "id": "char_25",
    "code": "char_25",
    "codexNo": 25,
    "rarity": "R",
    "stars": 4,
    "element": "fire",
    "role": "support",
    "owned": true,
    "level": 1,
    "power": 670,
    "seed": 24,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_25.webp",
    "cardArt": "assets/heroes/sd/char_25.webp",
    "sdSprite": "assets/heroes/sd/char_25.webp",
    "names": {
      "ko": "옥타 · 심해 요리사",
      "en": "Octa · Deep-Sea Chef",
      "ja": "オクタ · 深海の料理人",
      "tw": "奧克塔 · 深海廚師"
    },
    "short": {
      "ko": "옥타",
      "en": "Octa",
      "ja": "オクタ",
      "tw": "奧克塔"
    },
    "bio": {
      "ko": "여덟 팔을 놀려 요리하는 심해 요리사 옥타. 뜨끈한 해물 요리로 아군의 기운을 북돋운다.",
      "en": "Octa, a deep-sea chef who cooks with all eight arms at once. His piping hot seafood dishes lift his allies' spirits.",
      "ja": "八本の腕で料理する深海の料理人オクタ。熱々の海鮮料理で仲間の元気を引き出す。",
      "tw": "用八隻手腕料理的深海廚師奧克塔，以熱騰騰的海鮮料理提振同伴精神。"
    },
    "lines": {
      "ko": [
        "팔이 여덟이라 요리도 여덟 배 빠르죠!",
        "한 입 드셔 보시겠어요?"
      ],
      "en": [
        "Eight arms means I cook eight times faster!",
        "Care to have a taste?"
      ],
      "ja": [
        "腕が八本だから、料理も八倍早いですよ！",
        "一口いかがですか？"
      ],
      "tw": [
        "有八隻手，做菜也快八倍！",
        "要不要嚐一口？"
      ]
    },
    "epithet": {
      "ko": "심해 요리사",
      "en": "Deep-Sea Chef",
      "ja": "深海の料理人",
      "tw": "深海廚師"
    }
  },
  {
    "id": "char_26",
    "code": "char_26",
    "codexNo": 26,
    "rarity": "R",
    "stars": 4,
    "element": "water",
    "role": "tank",
    "owned": true,
    "level": 1,
    "power": 740,
    "seed": 25,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_26.webp",
    "cardArt": "assets/heroes/sd/char_26.webp",
    "sdSprite": "assets/heroes/sd/char_26.webp",
    "names": {
      "ko": "클로우 · 집게 기사",
      "en": "Claw · Pincer Knight",
      "ja": "クロウ · 鋏の武者",
      "tw": "克勞 · 鉗甲武士"
    },
    "short": {
      "ko": "클로우",
      "en": "Claw",
      "ja": "クロウ",
      "tw": "克勞"
    },
    "bio": {
      "ko": "단단한 껍질을 두른 집게 기사 클로우. 양쪽 집게로 적의 무기를 깔끔하게 꺾어 버린다.",
      "en": "Claw, a pincer knight clad in a hard shell. His twin pincers snap enemy weapons clean in two.",
      "ja": "硬い甲羅をまとった鋏の武者クロウ。両の鋏で敵の武器をへし折る。",
      "tw": "披著堅硬甲殼的鉗甲武士克勞，用雙鉗俐落地折斷敵人的武器。"
    },
    "lines": {
      "ko": [
        "단단한 껍질이 제 갑옷이지요.",
        "집게로 무기를 깔끔하게 꺾어 드립니다."
      ],
      "en": [
        "This hard shell is my armor.",
        "My pincers snap weapons clean in two."
      ],
      "ja": [
        "この硬い殻が私の鎧です。",
        "鋏で武器をきれいにへし折って差し上げます。"
      ],
      "tw": [
        "堅硬的甲殼就是我的鎧甲。",
        "我會用雙鉗俐落折斷敵人的武器。"
      ]
    },
    "epithet": {
      "ko": "집게 기사",
      "en": "Pincer Knight",
      "ja": "鋏の武者",
      "tw": "鉗甲武士"
    }
  },
  {
    "id": "char_27",
    "code": "char_27",
    "codexNo": 27,
    "rarity": "UR",
    "stars": 7,
    "element": "light",
    "role": "mage",
    "owned": true,
    "level": 1,
    "power": 2120,
    "seed": 26,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_27.webp",
    "cardArt": "assets/heroes/sd/char_27.webp",
    "sdSprite": "assets/heroes/sd/char_27.webp",
    "illust": "assets/heroes/illust_27_sakura_spirit.webp",
    "names": {
      "ko": "세레나 · 벚꽃 정령",
      "en": "Serena · Blossom Spirit",
      "ja": "セレナ · 紅桜の妖精",
      "tw": "瑟蕾娜 · 緋櫻精靈"
    },
    "short": {
      "ko": "세레나",
      "en": "Serena",
      "ja": "セレナ",
      "tw": "瑟蕾娜"
    },
    "bio": {
      "ko": "봄바람과 함께 피어나는 세레나. 흩날리는 꽃잎이 적의 시야를 가리고 아군을 감싼다.",
      "en": "Serena, a blossom spirit who blooms with the spring breeze. Her swirling petals blind foes and shelter allies.",
      "ja": "春風とともに咲く精霊セレナ。舞い散る花びらで敵の視界を遮り、仲間を包む。",
      "tw": "隨春風綻放的精靈瑟蕾娜，紛飛的花瓣遮蔽敵人視線並庇護同伴。"
    },
    "lines": {
      "ko": [
        "꽃잎이 흩날리면 봄이 왔다는 거예요.",
        "짧게 피는 꽃일수록 더욱 반짝인답니다."
      ],
      "en": [
        "When the petals dance, you know spring has come.",
        "The shorter a blossom blooms, the brighter it shines."
      ],
      "ja": [
        "花びらが舞えば春が来た証です。",
        "短く咲く花ほど、より一層輝くのですよ。"
      ],
      "tw": [
        "花瓣紛飛時，就是春天來了。",
        "越是短暫綻放的花，越顯得耀眼。"
      ]
    },
    "epithet": {
      "ko": "벚꽃 정령",
      "en": "Blossom Spirit",
      "ja": "紅桜の妖精",
      "tw": "緋櫻精靈"
    }
  },
  {
    "id": "char_28",
    "code": "char_28",
    "codexNo": 28,
    "rarity": "SR",
    "stars": 5,
    "element": "wind",
    "role": "healer",
    "owned": true,
    "level": 1,
    "power": 970,
    "seed": 27,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_28.webp",
    "cardArt": "assets/heroes/sd/char_28.webp",
    "sdSprite": "assets/heroes/sd/char_28.webp",
    "names": {
      "ko": "시온 · 대숲 정령",
      "en": "Sion · Bamboo Warden",
      "ja": "シオン · 竹林の精霊",
      "tw": "西恩 · 竹林精靈"
    },
    "short": {
      "ko": "시온",
      "en": "Sion",
      "ja": "シオン",
      "tw": "西恩"
    },
    "bio": {
      "ko": "대숲의 기운으로 태어난 대숲 정령 시온. 싱그러운 바람을 불러 상처를 씻고 마음을 맑게 한다.",
      "en": "Sion, a bamboo warden born from the breath of the grove. He calls a crisp breeze that cleanses wounds and calms the heart.",
      "ja": "竹薮の息吹から生まれた竹林の精霊シオン。爽やかな風を呼び、傷を洗い心を清める。",
      "tw": "由竹林氣息誕生的竹林精靈西恩，喚來清爽微風洗淨傷口、澄澈心靈。"
    },
    "lines": {
      "ko": [
        "대숲 바람이 참 맑죠?",
        "이 아이는 대나무 속에 사는 작은 친구예요."
      ],
      "en": [
        "The breeze in the bamboo grove is so clear, isn't it?",
        "This little one is my friend who lives in the bamboo."
      ],
      "ja": [
        "竹林の風、とても澄んでいますね。",
        "この子は竹の中に住む小さな友達です。"
      ],
      "tw": [
        "竹林裡的風很清爽吧？",
        "這小傢伙是住在竹子裡的小小朋友。"
      ]
    },
    "epithet": {
      "ko": "대숲 정령",
      "en": "Bamboo Warden",
      "ja": "竹林の精霊",
      "tw": "竹林精靈"
    }
  },
  {
    "id": "char_29",
    "code": "char_29",
    "codexNo": 29,
    "rarity": "R",
    "stars": 4,
    "element": "wind",
    "role": "tank",
    "owned": true,
    "level": 1,
    "power": 740,
    "seed": 28,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_29.webp",
    "cardArt": "assets/heroes/sd/char_29.webp",
    "sdSprite": "assets/heroes/sd/char_29.webp",
    "names": {
      "ko": "테라 · 바위 정령",
      "en": "Terra · Stone Warden",
      "ja": "テラ · 岩の精霊",
      "tw": "泰拉 · 岩石精靈"
    },
    "short": {
      "ko": "테라",
      "en": "Terra",
      "ja": "テラ",
      "tw": "泰拉"
    },
    "bio": {
      "ko": "오랜 세월 이끼를 뒤집어쓴 바위 정령 테라. 굳은 몸으로 길을 막아 아군을 지켜 낸다.",
      "en": "Terra, a stone warden cloaked in moss after long ages. His unyielding body blocks the path to shield his allies.",
      "ja": "長い歳月を経て苔をまとった岩の精霊テラ。固い体で道を塞ぎ仲間を守る。",
      "tw": "歷經漫長歲月覆上青苔的岩石精靈泰拉，以堅硬身軀擋路守護同伴。"
    },
    "lines": {
      "ko": [
        "수백 년을 여기 서 있었지요… 이끼가 좀 꼈네요.",
        "이 길은 못 지나갑니다. 내가 버티는 한."
      ],
      "en": [
        "Stood here for centuries… got a bit mossy.",
        "No one passes this path while I stand."
      ],
      "ja": [
        "何百年も立ち続け…苔が生えました。",
        "この道は通しません。私が立つ限り。"
      ],
      "tw": [
        "在這兒站了幾百年…都長青苔了。",
        "有我在，這條路誰也別想過。"
      ]
    },
    "epithet": {
      "ko": "바위 정령",
      "en": "Stone Warden",
      "ja": "岩の精霊",
      "tw": "岩石精靈"
    }
  },
  {
    "id": "char_30",
    "code": "char_30",
    "codexNo": 30,
    "rarity": "SSR",
    "stars": 6,
    "element": "fire",
    "role": "mage",
    "owned": true,
    "level": 1,
    "power": 1550,
    "seed": 29,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_30.webp",
    "cardArt": "assets/heroes/sd/char_30.webp",
    "sdSprite": "assets/heroes/sd/char_30.webp",
    "names": {
      "ko": "이그니스 · 불의 정령",
      "en": "Ignis · Pyre Spirit",
      "ja": "イグニス · 焔の精霊",
      "tw": "伊格尼斯 · 烈焰精靈"
    },
    "short": {
      "ko": "이그니스",
      "en": "Ignis",
      "ja": "イグニス",
      "tw": "伊格尼斯"
    },
    "bio": {
      "ko": "이글거리는 불꽃에서 태어난 정령. 붉은 불길을 휘둘러 전장을 단숨에 후끈 달군다.",
      "en": "A spirit born from roaring flame. She sweeps crimson fire across the field and sets the whole battle ablaze.",
      "ja": "燃え盛る炎から生まれた精霊。紅い炎を振り回し、戦場を一気に熱く染める。",
      "tw": "由熊熊烈焰誕生的精靈，揮灑赤紅火焰，瞬間將戰場燒得滾燙。"
    },
    "lines": {
      "ko": [
        "불꽃아, 더 환하게 타올라!",
        "차가운 밤일수록 불은 더 따뜻하지요."
      ],
      "en": [
        "Flames, burn brighter!",
        "The colder the night, the warmer the fire feels."
      ],
      "ja": [
        "炎よ、もっと明るく燃え上がれ！",
        "冷たい夜ほど、火は温かく感じるもの。"
      ],
      "tw": [
        "火焰啊，燒得更旺些！",
        "越是寒冷的夜，火就越顯溫暖。"
      ]
    },
    "epithet": {
      "ko": "불의 정령",
      "en": "Pyre Spirit",
      "ja": "焔の精霊",
      "tw": "烈焰精靈"
    }
  },
  {
    "id": "char_31",
    "code": "char_31",
    "codexNo": 31,
    "rarity": "SR",
    "stars": 5,
    "element": "water",
    "role": "healer",
    "owned": true,
    "level": 1,
    "power": 970,
    "seed": 30,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_31.webp",
    "cardArt": "assets/heroes/sd/char_31.webp",
    "sdSprite": "assets/heroes/sd/char_31.webp",
    "names": {
      "ko": "리나 · 이슬 정령",
      "en": "Rina · Dewdrop Spirit",
      "ja": "リナ · 露の精霊",
      "tw": "莉娜 · 露珠精靈"
    },
    "short": {
      "ko": "리나",
      "en": "Rina",
      "ja": "リナ",
      "tw": "莉娜"
    },
    "bio": {
      "ko": "맑은 물방울에서 태어난 정령. 보드라운 물의 장막으로 아군의 상처를 감싼다.",
      "en": "A spirit born from a clear drop of water. A soft veil of dew wraps her allies and mends their wounds.",
      "ja": "澄んだ雫から生まれた精霊。柔らかな水の帳で仲間の傷を包み込む。",
      "tw": "由清澈水珠誕生的精靈，以柔軟的水幕包覆並治癒同伴的傷口。"
    },
    "lines": {
      "ko": [
        "물방울 하나가 강이 되기도 해요.",
        "보글보글… 기분 좋은 소리죠?"
      ],
      "en": [
        "A single drop can become a river.",
        "Bubble, bubble… a soothing sound, isn't it?"
      ],
      "ja": [
        "一滴の雫が川にもなるんですよ。",
        "ぷくぷく…心地いい音でしょう？"
      ],
      "tw": [
        "一滴水珠也能成為大江。",
        "咕嘟咕嘟…很舒服的聲音吧？"
      ]
    },
    "epithet": {
      "ko": "이슬 정령",
      "en": "Dewdrop Spirit",
      "ja": "露の精霊",
      "tw": "露珠精靈"
    }
  },
  {
    "id": "char_32",
    "code": "char_32",
    "codexNo": 32,
    "rarity": "R",
    "stars": 4,
    "element": "fire",
    "role": "attacker",
    "owned": true,
    "level": 1,
    "power": 800,
    "seed": 31,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_32.webp",
    "cardArt": "assets/heroes/sd/char_32.webp",
    "sdSprite": "assets/heroes/sd/char_32.webp",
    "names": {
      "ko": "핀 · 불꽃 대장장이",
      "en": "Finn · Spark Smith",
      "ja": "フィン · 炎の鍛冶師",
      "tw": "芬恩 · 火花鐵匠"
    },
    "short": {
      "ko": "핀",
      "en": "Finn",
      "ja": "フィン",
      "tw": "芬恩"
    },
    "bio": {
      "ko": "작은 대장간의 불꽃 대장장이 핀. 벼려 낸 망치를 들고 불티처럼 빠르게 달려든다.",
      "en": "Finn, a spark smith from a small forge. Hammer in hand, he charges in swift as a flying spark.",
      "ja": "小さな鍛冶屋の炎の鍛冶師フィン。打ち鍛えた槌を手に、火の粉のように素早く駆け込む。",
      "tw": "小鐵匠鋪裡的火花鐵匠芬恩，手握鍛打過的鐵鎚，如火星般迅捷衝上前。"
    },
    "lines": {
      "ko": [
        "쇠를 두드리던 망치, 적에게도 씁니다!",
        "불티처럼 빠르게 달려붙지요!"
      ],
      "en": [
        "The hammer that forged blades now swings at foes!",
        "I dash in swift as a flying spark!"
      ],
      "ja": [
        "鉄を打った槌、敵にも振るいますよ！",
        "火の粉のように素早く駆け込みます！"
      ],
      "tw": [
        "打鐵的鎚子，拿來敲敵人也行！",
        "我會像火星一樣迅捷衝上前！"
      ]
    },
    "epithet": {
      "ko": "불꽃 대장장이",
      "en": "Spark Smith",
      "ja": "炎の鍛冶師",
      "tw": "火花鐵匠"
    }
  },
  {
    "id": "char_33",
    "code": "char_33",
    "codexNo": 33,
    "rarity": "SR",
    "stars": 5,
    "element": "wind",
    "role": "healer",
    "owned": true,
    "level": 1,
    "power": 1030,
    "seed": 32,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_33.webp",
    "cardArt": "assets/heroes/sd/char_33.webp",
    "sdSprite": "assets/heroes/sd/char_33.webp",
    "names": {
      "ko": "클로버 · 약초 소녀",
      "en": "Clover · Herb Gatherer",
      "ja": "クローバー · 薬草の少女",
      "tw": "克蘿薇 · 藥草採集者"
    },
    "short": {
      "ko": "클로버",
      "en": "Clover",
      "ja": "クローバー",
      "tw": "克蘿薇"
    },
    "bio": {
      "ko": "산과 들의 약초를 꿰고 있는 소녀. 직접 달인 약초로 아군의 상처를 말끔히 낫게 한다.",
      "en": "A girl who knows every herb of the hills and fields. Her home-brewed remedies heal her allies' wounds clean away.",
      "ja": "山野の薬草に詳しい少女。自ら煎じた薬草で仲間の傷をすっかり癒やす。",
      "tw": "熟知山野藥草的少女，以親手熬煮的藥草治癒同伴的傷口。"
    },
    "lines": {
      "ko": [
        "이 약초는 상처에 아주 좋아요.",
        "산에 가면 더 좋은 약초가 있어요."
      ],
      "en": [
        "This herb is wonderful for wounds.",
        "There are even better herbs up the mountain."
      ],
      "ja": [
        "この薬草は傷にとっても効きますよ。",
        "山へ行けばもっといい薬草があります。"
      ],
      "tw": [
        "這種藥草對傷口很有效。",
        "上山的話還有更好的藥草。"
      ]
    },
    "epithet": {
      "ko": "약초 소녀",
      "en": "Herb Gatherer",
      "ja": "薬草の少女",
      "tw": "藥草採集者"
    }
  },
  {
    "id": "char_34",
    "code": "char_34",
    "codexNo": 34,
    "rarity": "R",
    "stars": 4,
    "element": "water",
    "role": "attacker",
    "owned": true,
    "level": 1,
    "power": 780,
    "seed": 33,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_34.webp",
    "cardArt": "assets/heroes/sd/char_34.webp",
    "sdSprite": "assets/heroes/sd/char_34.webp",
    "names": {
      "ko": "노아 · 바다 어부",
      "en": "Noah · Sea Angler",
      "ja": "ノア · 海の漁師",
      "tw": "諾亞 · 大海漁夫"
    },
    "short": {
      "ko": "노아",
      "en": "Noah",
      "ja": "ノア",
      "tw": "諾亞"
    },
    "bio": {
      "ko": "큰 물고기와 맞서며 자란 바다 어부 노아. 물고기 창으로 파도처럼 밀려드는 적을 낚아챈다.",
      "en": "Noah, a sea angler raised wrestling giant fish. His fish spear hooks enemies the way waves sweep the shore.",
      "ja": "大物の魚と向き合って育った海の漁師ノア。魚槍で波のように押し寄せる敵を捉える。",
      "tw": "與大魚搏鬥長大的大海漁夫諾亞，以魚叉如浪潮般捕捉敵人。"
    },
    "lines": {
      "ko": [
        "큰 물고기랑 씨름해 본 솜씨, 보여 드리죠.",
        "파도처럼 밀려와도 다 낚아챕니다!"
      ],
      "en": [
        "I've wrestled giant fish. Let me show you how.",
        "Waves of foes? I'll hook them all."
      ],
      "ja": [
        "大物と格闘した腕前、お見せしましょう。",
        "波のように押し寄せても、みんな釣り上げます。"
      ],
      "tw": [
        "我和大魚搏鬥過，讓你瞧瞧。",
        "敵人如浪湧來，我也全釣起來。"
      ]
    },
    "epithet": {
      "ko": "바다 어부",
      "en": "Sea Angler",
      "ja": "海の漁師",
      "tw": "大海漁夫"
    }
  },
  {
    "id": "char_35",
    "code": "char_35",
    "codexNo": 35,
    "rarity": "N",
    "stars": 3,
    "element": "wind",
    "role": "support",
    "owned": true,
    "level": 1,
    "power": 490,
    "seed": 34,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_35.webp",
    "cardArt": "assets/heroes/sd/char_35.webp",
    "sdSprite": "assets/heroes/sd/char_35.webp",
    "names": {
      "ko": "아서 · 명장 목수",
      "en": "Arthur · Master Carpenter",
      "ja": "アーサー · 名匠大工",
      "tw": "亞瑟 · 名匠木工"
    },
    "short": {
      "ko": "아서",
      "en": "Arthur",
      "ja": "アーサー",
      "tw": "亞瑟"
    },
    "bio": {
      "ko": "평생 톱과 대패를 벗 삼은 명장 목수 아서. 능숙한 손놀림으로 아군의 무기와 갑옷을 손봐 준다.",
      "en": "Arthur, a master carpenter who has spent a lifetime with saw and plane. His deft hands patch up his allies' gear mid-battle.",
      "ja": "一生を鋸と鉋とともに過ごした名匠大工アーサー。巧みな手さばきで仲間の武具を直す。",
      "tw": "一生與鋸子、刨刀為伴的名匠木工亞瑟，以靈巧雙手為同伴修整武器與防具。"
    },
    "lines": {
      "ko": [
        "무기나 갑옷, 좀 손봐 드릴까요? 금방이에요.",
        "평생 톱과 대패만 만져 왔답니다."
      ],
      "en": [
        "Your gear needs a touch-up? Give me a moment.",
        "A lifetime with saw and plane, that's me."
      ],
      "ja": [
        "武具の手入れですか？すぐ直しますよ。",
        "一生、鋸と鉋とともに生きてきました。"
      ],
      "tw": [
        "武器或防具要修一下嗎？馬上好。",
        "我這輩子都與鋸子和刨刀為伴。"
      ]
    },
    "epithet": {
      "ko": "명장 목수",
      "en": "Master Carpenter",
      "ja": "名匠大工",
      "tw": "名匠木工"
    }
  },
  {
    "id": "char_36",
    "code": "char_36",
    "codexNo": 36,
    "rarity": "R",
    "stars": 4,
    "element": "wind",
    "role": "support",
    "owned": true,
    "level": 1,
    "power": 680,
    "seed": 35,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_36.webp",
    "cardArt": "assets/heroes/sd/char_36.webp",
    "sdSprite": "assets/heroes/sd/char_36.webp",
    "names": {
      "ko": "마르코 · 유랑 장사꾼",
      "en": "Marco · Wandering Trader",
      "ja": "マルコ · 旅の商人",
      "tw": "馬可 · 旅商"
    },
    "short": {
      "ko": "마르코",
      "en": "Marco",
      "ja": "マルコ",
      "tw": "馬可"
    },
    "bio": {
      "ko": "온 마을을 돌며 물건을 파는 유랑 장사꾼 마르코. 지도와 물건을 나눠 주며 길을 안내한다.",
      "en": "Marco, a wandering trader who roams every village. He shares out maps and wares and shows his allies the way.",
      "ja": "あちこちの村を巡る旅の商人マルコ。地図と品物を分け与え、道を案内する。",
      "tw": "走遍各村的旅商馬可，分送地圖與貨品，為同伴指路。"
    },
    "lines": {
      "ko": [
        "지도 한 장 드릴까요? 길은 제가 잘 알아요.",
        "이 물건, 다른 마을에선 못 구하는 거예요."
      ],
      "en": [
        "Want a map? I know these roads by heart.",
        "You won't find goods like these elsewhere."
      ],
      "ja": [
        "地図を一枚いかがですか？道なら任せてください。",
        "この品、よその村では手に入りませんよ。"
      ],
      "tw": [
        "要一張地圖嗎？路我最熟了。",
        "這貨別村可買不到喔。"
      ]
    },
    "epithet": {
      "ko": "유랑 장사꾼",
      "en": "Wandering Trader",
      "ja": "旅の商人",
      "tw": "旅商"
    }
  },
  {
    "id": "char_37",
    "code": "char_37",
    "codexNo": 37,
    "rarity": "N",
    "stars": 3,
    "element": "water",
    "role": "tank",
    "owned": true,
    "level": 1,
    "power": 520,
    "seed": 36,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_37.webp",
    "cardArt": "assets/heroes/sd/char_37.webp",
    "sdSprite": "assets/heroes/sd/char_37.webp",
    "names": {
      "ko": "젤리 · 말랑 정령",
      "en": "Jelli · Jiggly Spirit",
      "ja": "ジェリ · ぷるぷる精霊",
      "tw": "潔莉 · 軟Q精靈"
    },
    "short": {
      "ko": "젤리",
      "en": "Jelli",
      "ja": "ジェリ",
      "tw": "潔莉"
    },
    "bio": {
      "ko": "말랑말랑한 물의 정령 젤리. 차가운 몸으로 공격을 미끄러뜨려 그냥 웃고 만다.",
      "en": "Jelli, a bouncy water spirit. Blows slide right off his chilly body, and he just beams with a happy grin.",
      "ja": "ぷるぷるの水の精霊ジェリ。冷たい体で攻撃を滑らせ、にこにこ笑って受け流す。",
      "tw": "彈嫩的水屬性精靈潔莉，攻擊打在身上就像滑開一樣，只顧開心地笑。"
    },
    "lines": {
      "ko": [
        "말랑말랑… 어디든 흘러갈 수 있어요.",
        "쳐도 슬퍼하지 않아요!"
      ],
      "en": [
        "Squish, squish… I can ooze anywhere.",
        "Hit me all you like, I won't be sad!"
      ],
      "ja": [
        "ぷるぷる…どこへでも流れていけますよ。",
        "叩かれてもへこたれません！"
      ],
      "tw": [
        "軟綿綿…哪裡都能流過去。",
        "被打了也不會難過！"
      ]
    },
    "epithet": {
      "ko": "말랑 정령",
      "en": "Jiggly Spirit",
      "ja": "ぷるぷる精霊",
      "tw": "軟Q精靈"
    }
  },
  {
    "id": "char_38",
    "code": "char_38",
    "codexNo": 38,
    "rarity": "R",
    "stars": 4,
    "element": "dark",
    "role": "attacker",
    "owned": true,
    "level": 1,
    "power": 810,
    "seed": 37,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_38.webp",
    "cardArt": "assets/heroes/sd/char_38.webp",
    "sdSprite": "assets/heroes/sd/char_38.webp",
    "names": {
      "ko": "그릭 · 동굴 도깨비",
      "en": "Grik · Cave Imp",
      "ja": "グリク · 洞窟の妖",
      "tw": "格里克 · 洞穴小妖"
    },
    "short": {
      "ko": "그릭",
      "en": "Grik",
      "ja": "グリク",
      "tw": "格里克"
    },
    "bio": {
      "ko": "투박한 돌망치를 든 동굴 도깨비 그릭. 탐욕스럽지만 힘 하나는 제법인 전투꾼이다.",
      "en": "Grik, a cave imp hefting a crude stone hammer. Greedy, sure, but a brawler with surprising strength.",
      "ja": "ぶっきらぼうな石槌を構える洞窟の妖グリク。欲深いが、力だけはなかなかの戦士だ。",
      "tw": "扛著粗糙石鎚的洞穴小妖格里克，雖貪心，力氣倒是不容小覷。"
    },
    "lines": {
      "ko": [
        "크크… 이 반짝이는 거, 내 거다!",
        "돌망치 한 방이면 충분해. 으라차!"
      ],
      "en": [
        "Heh heh… shiny things. Mine!",
        "One swing of my stone hammer is plenty!"
      ],
      "ja": [
        "くくっ…この光り物、俺のだ！",
        "石槌の一撃で十分だ。くらいなさい！"
      ],
      "tw": [
        "嘿嘿…這閃亮的東西是我的！",
        "石鎚一揮就夠了，看招！"
      ]
    },
    "epithet": {
      "ko": "동굴 도깨비",
      "en": "Cave Imp",
      "ja": "洞窟の妖",
      "tw": "洞穴小妖"
    }
  },
  {
    "id": "char_39",
    "code": "char_39",
    "codexNo": 39,
    "rarity": "SR",
    "stars": 5,
    "element": "dark",
    "role": "attacker",
    "owned": true,
    "level": 1,
    "power": 1090,
    "seed": 38,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_39.webp",
    "cardArt": "assets/heroes/sd/char_39.webp",
    "sdSprite": "assets/heroes/sd/char_39.webp",
    "names": {
      "ko": "모르트 · 뼈의 병사",
      "en": "Mort · Bone Knight",
      "ja": "モルト · 骸の騎士",
      "tw": "莫特 · 骸骨騎士"
    },
    "short": {
      "ko": "모르트",
      "en": "Mort",
      "ja": "モルト",
      "tw": "莫特"
    },
    "bio": {
      "ko": "명령을 기다리는 뼈의 병사 모르트. 뼈만 남았어도 검을 놓지 않고 묵묵히 싸운다.",
      "en": "Mort, a bone knight awaiting orders. Though only bones remain, he never drops his sword and fights on in silence.",
      "ja": "命令を待つ骸の騎士モルト。骨だけになっても剣を離さず、黙々と戦う。",
      "tw": "靜候命令的骸骨騎士莫特，即使只剩白骨也不放下劍，默默戰鬥。"
    },
    "lines": {
      "ko": [
        "달그락… 명령을 내려 주십시오.",
        "뼈만 남아도 충성은 그대로입니다."
      ],
      "en": [
        "Rattle, rattle… awaiting your orders.",
        "Bare bones, but my loyalty runs bone-deep."
      ],
      "ja": [
        "カラカラ…ご命令をどうぞ。",
        "骨だけになっても忠誠は骨の髄まで。"
      ],
      "tw": [
        "喀啦喀啦…請下令吧。",
        "就算只剩骨頭，忠誠也是刻骨銘心。"
      ]
    },
    "epithet": {
      "ko": "뼈의 병사",
      "en": "Bone Knight",
      "ja": "骸の騎士",
      "tw": "骸骨騎士"
    }
  },
  {
    "id": "char_40",
    "code": "char_40",
    "codexNo": 40,
    "rarity": "R",
    "stars": 4,
    "element": "dark",
    "role": "assassin",
    "owned": true,
    "level": 1,
    "power": 800,
    "seed": 39,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_40.webp",
    "cardArt": "assets/heroes/sd/char_40.webp",
    "sdSprite": "assets/heroes/sd/char_40.webp",
    "names": {
      "ko": "베스 · 밤의 날개",
      "en": "Vess · Night Wing",
      "ja": "ヴェス · 夜の翼",
      "tw": "薇絲 · 夜翼妖"
    },
    "short": {
      "ko": "베스",
      "en": "Vess",
      "ja": "ヴェス",
      "tw": "薇絲"
    },
    "bio": {
      "ko": "동굴 속을 노니는 보랏빛 밤의 날개 베스. 초음파로 사각지대를 읽으며 날카롭게 내려꽂는다.",
      "en": "Vess, a violet night wing that darts through caves. She reads blind spots by echolocation and dives in with sharp fangs.",
      "ja": "洞窟を飛び回る紫の夜の翼ヴェス。超音波で死角を読み、鋭く急降下する。",
      "tw": "在洞窟中穿梭的紫色夜翼妖薇絲，以超音波掌握死角，銳利俯衝而下。"
    },
    "lines": {
      "ko": [
        "삐이이… 소리로 다 보여요. 사각지대까지.",
        "어둠 속에선 내가 제일 빠르지요."
      ],
      "en": [
        "Screee… I see it all by sound. Even blind spots.",
        "In the dark, no one dives faster than me."
      ],
      "ja": [
        "きぃん…音で全部わかるわ。死角までね。",
        "闇の中じゃ、誰より速く急降下できるわ。"
      ],
      "tw": [
        "唧…光聽聲音，連死角都看得見。",
        "在黑暗裡，我俯衝得最快。"
      ]
    },
    "epithet": {
      "ko": "밤의 날개",
      "en": "Night Wing",
      "ja": "夜の翼",
      "tw": "夜翼妖"
    }
  },
  {
    "id": "char_41",
    "code": "char_41",
    "codexNo": 41,
    "rarity": "R",
    "stars": 4,
    "element": "dark",
    "role": "assassin",
    "owned": true,
    "level": 1,
    "power": 820,
    "seed": 40,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_41.webp",
    "cardArt": "assets/heroes/sd/char_41.webp",
    "sdSprite": "assets/heroes/sd/char_41.webp",
    "names": {
      "ko": "실크 · 실타래 요괴",
      "en": "Silk · Silk Weaver",
      "ja": "シルク · 糸紡ぎの妖",
      "tw": "希爾克 · 織絲妖"
    },
    "short": {
      "ko": "실크",
      "en": "Silk",
      "ja": "シルク",
      "tw": "希爾克"
    },
    "bio": {
      "ko": "여덟 다리를 능숙하게 놀리는 실타래 요괴 실크. 끈적한 실로 적을 묶고 틈을 노린다.",
      "en": "Silk, a silk weaver who works all eight legs with ease. Sticky threads bind her prey before she strikes the opening.",
      "ja": "八本足を器用に動かす糸紡ぎの妖シルク。粘つく糸で敵を縛り、隙を突く。",
      "tw": "靈活運用八足的織絲妖希爾克，以黏絲纏住敵人再伺機出手。"
    },
    "lines": {
      "ko": [
        "실 한 가닥만 걸리면… 벗어날 수 없어요.",
        "여덟 다리로 살랑살랑 엮어 드리죠."
      ],
      "en": [
        "Catch one thread, and there's no escape.",
        "All eight legs weave a pretty little trap."
      ],
      "ja": [
        "糸が一本絡まったら…もう逃げられませんよ。",
        "八本足で、器用にくるんであげます。"
      ],
      "tw": [
        "只要沾上一根絲…就逃不掉了唷。",
        "八隻腳一起，把你牢牢纏住。"
      ]
    },
    "epithet": {
      "ko": "실타래 요괴",
      "en": "Silk Weaver",
      "ja": "糸紡ぎの妖",
      "tw": "織絲妖"
    }
  },
  {
    "id": "char_42",
    "code": "char_42",
    "codexNo": 42,
    "rarity": "N",
    "stars": 3,
    "element": "dark",
    "role": "mage",
    "owned": true,
    "level": 1,
    "power": 550,
    "seed": 41,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_42.webp",
    "cardArt": "assets/heroes/sd/char_42.webp",
    "sdSprite": "assets/heroes/sd/char_42.webp",
    "names": {
      "ko": "오큘 · 천리안 요괴",
      "en": "Ocul · All-Seeing Orb",
      "ja": "オキュル · 千里眼の妖",
      "tw": "歐克爾 · 千里眼妖"
    },
    "short": {
      "ko": "오큘",
      "en": "Ocul",
      "ja": "オキュル",
      "tw": "歐克爾"
    },
    "bio": {
      "ko": "빙글빙글 도는 천리안 요괴 오큘. 상대를 뚫어지게 바라보며 기를 빼앗는다.",
      "en": "Ocul, an all-seeing orb that rolls about wildly. Staring unblinking, it drains the spirit right out of its foes.",
      "ja": "くるくる回る千里眼の妖オキュル。じっと見つめて相手の気力を吸い取る。",
      "tw": "滴溜溜轉的千里眼妖歐克爾，目不轉睛地盯著人，吸走對方的氣力。"
    },
    "lines": {
      "ko": [
        "빙글빙글… 널 뚫어지게 보고 있단다.",
        "그렇게 멍하니 있으면 기운 다 빨려!"
      ],
      "en": [
        "Roll, roll… I'm staring right through you.",
        "Dawdle too long and I'll drain you dry!"
      ],
      "ja": [
        "くるくる…じっと見つめていますよ。",
        "ぼんやりしてると、気力が抜けちゃいますよ。"
      ],
      "tw": [
        "轉呀轉…我正盯著你看呢。",
        "再發呆，力氣就要被我吸光囉！"
      ]
    },
    "epithet": {
      "ko": "천리안 요괴",
      "en": "All-Seeing Orb",
      "ja": "千里眼の妖",
      "tw": "千里眼妖"
    }
  },
  {
    "id": "char_43",
    "code": "char_43",
    "codexNo": 43,
    "rarity": "N",
    "stars": 3,
    "element": "dark",
    "role": "tank",
    "owned": true,
    "level": 1,
    "power": 530,
    "seed": 42,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_43.webp",
    "cardArt": "assets/heroes/sd/char_43.webp",
    "sdSprite": "assets/heroes/sd/char_43.webp",
    "names": {
      "ko": "브릭 · 성벽 수호자",
      "en": "Brick · Wall Warden",
      "ja": "ブリック · 壁の番人",
      "tw": "布里克 · 城牆守衛"
    },
    "short": {
      "ko": "브릭",
      "en": "Brick",
      "ja": "ブリック",
      "tw": "布里克"
    },
    "bio": {
      "ko": "오래된 벽에서 깨어난 성벽 수호자 브릭. 묵직한 벽면으로 적의 길을 막아 세운다.",
      "en": "Brick, a wall warden awakened from an old plaster wall. Its heavy frame stands firm and blocks the enemy's path.",
      "ja": "古い壁から目覚めた壁の番人ブリック。重い壁面で敵の行く手を遮る。",
      "tw": "從古老牆壁甦醒的城牆守衛布里克，以厚重牆面擋住敵人去路。"
    },
    "lines": {
      "ko": [
        "이 벽은 몇 백 년을 버텨 왔지요.",
        "묵직하게… 길을 막아 드립니다."
      ],
      "en": [
        "This wall has stood for centuries.",
        "Heavy and steady… I'll block the way."
      ],
      "ja": [
        "この壁は何百年も立ってきたのです。",
        "どっしりと…道を塞ぎますよ。"
      ],
      "tw": [
        "這面牆已守了幾百年。",
        "沉沉穩穩地…擋住去路。"
      ]
    },
    "epithet": {
      "ko": "성벽 수호자",
      "en": "Wall Warden",
      "ja": "壁の番人",
      "tw": "城牆守衛"
    }
  },
  {
    "id": "char_44",
    "code": "char_44",
    "codexNo": 44,
    "rarity": "N",
    "stars": 3,
    "element": "wind",
    "role": "support",
    "owned": true,
    "level": 1,
    "power": 470,
    "seed": 43,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_44.webp",
    "cardArt": "assets/heroes/sd/char_44.webp",
    "sdSprite": "assets/heroes/sd/char_44.webp",
    "names": {
      "ko": "타비 · 길 위의 짚신",
      "en": "Tabi · Roadside Sandal",
      "ja": "タビ · 道の草鞋",
      "tw": "塔比 · 路邊草鞋"
    },
    "short": {
      "ko": "타비",
      "en": "Tabi",
      "ja": "タビ",
      "tw": "塔比"
    },
    "bio": {
      "ko": "신발 한 짝이 깨어난 길 위의 짚신 타비. 날쌔게 달려가 필요한 곳에 쏙 나타난다.",
      "en": "Tabi, a roadside sandal come to life. It dashes about so fast it pops up wherever it is needed most.",
      "ja": "片方の草鞋が目覚めた道の草鞋タビ。素早く駆け回り、必要な場所にひょっこり現れる。",
      "tw": "由一隻草鞋甦醒而成的路邊草鞋塔比，跑得飛快，總在需要的地方冒出來。"
    },
    "lines": {
      "ko": [
        "짝 잃은 짚신이지만… 필요한 곳엔 딱 나타나요!",
        "사알짝… 발소리도 안 들리죠?"
      ],
      "en": [
        "One sandal alone, but I pop up where I'm needed!",
        "Whoosh… did you even hear me coming?"
      ],
      "ja": [
        "片方きりの草鞋ですが、必要な所に登場！",
        "さっと駆けて、ひょっこり現れます。"
      ],
      "tw": [
        "一隻草鞋也能跑！需要時就冒出來。",
        "唰地跑過，聽不見腳步聲吧？"
      ]
    },
    "epithet": {
      "ko": "길 위의 짚신",
      "en": "Roadside Sandal",
      "ja": "道の草鞋",
      "tw": "路邊草鞋"
    }
  },
  {
    "id": "char_45",
    "code": "char_45",
    "codexNo": 45,
    "rarity": "N",
    "stars": 3,
    "element": "light",
    "role": "mage",
    "owned": true,
    "level": 1,
    "power": 560,
    "seed": 44,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_45.webp",
    "cardArt": "assets/heroes/sd/char_45.webp",
    "sdSprite": "assets/heroes/sd/char_45.webp",
    "names": {
      "ko": "미라 · 비추는 거울",
      "en": "Mira · Mirror Spirit",
      "ja": "ミラ · 映し鏡の精",
      "tw": "米拉 · 鏡影精靈"
    },
    "short": {
      "ko": "미라",
      "en": "Mira",
      "ja": "ミラ",
      "tw": "米拉"
    },
    "bio": {
      "ko": "보는 이를 비추는 거울 정령 미라. 상대의 모습을 거울 속에 비춰 혼란을 일으킨다.",
      "en": "Mira, a mirror spirit who reflects whoever gazes into her. Catching a foe's image in her glass leaves them dazed.",
      "ja": "見る者を映す映し鏡の精ミラ。相手の姿を鏡に映し、戸惑わせる。",
      "tw": "映照觀看者的鏡影精靈米拉，將對方身影映入鏡中使其困惑。"
    },
    "lines": {
      "ko": [
        "거울 좀 들여다보실래요? …어머, 놀랐나요?",
        "비치는 건 모습만이 아니랍니다."
      ],
      "en": [
        "Care to look into my mirror? …Oh, startled you?",
        "What I reflect is more than your face."
      ],
      "ja": [
        "鏡を覗いてみますか？…あら、驚きました？",
        "映すのは姿だけではありませんよ。"
      ],
      "tw": [
        "要照照我的鏡子嗎？…哎呀，嚇到了？",
        "我映出的可不只是模樣。"
      ]
    },
    "epithet": {
      "ko": "비추는 거울",
      "en": "Mirror Spirit",
      "ja": "映し鏡の精",
      "tw": "鏡影精靈"
    }
  },
  {
    "id": "char_46",
    "code": "char_46",
    "codexNo": 46,
    "rarity": "N",
    "stars": 3,
    "element": "fire",
    "role": "support",
    "owned": true,
    "level": 1,
    "power": 500,
    "seed": 45,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_46.webp",
    "cardArt": "assets/heroes/sd/char_46.webp",
    "sdSprite": "assets/heroes/sd/char_46.webp",
    "names": {
      "ko": "타이코 · 울리는 북",
      "en": "Taiko · Thunder Drum",
      "ja": "タイコ · 鳴り響く太鼓",
      "tw": "泰可 · 雷鳴之鼓"
    },
    "short": {
      "ko": "타이코",
      "en": "Taiko",
      "ja": "タイコ",
      "tw": "泰可"
    },
    "bio": {
      "ko": "둥둥 울리는 북 정령 타이코. 힘찬 북소리로 아군의 사기를 한껏 끌어올린다.",
      "en": "Taiko, a thunder drum that booms with every beat. Its thunderous rhythm lifts his allies' fighting spirit sky-high.",
      "ja": "どんどん響く太鼓の精タイコ。力強い太鼓の音で仲間の士気を大いに高める。",
      "tw": "咚咚作響的雷鳴之鼓泰可，以有力的鼓聲大大提振同伴士氣。"
    },
    "lines": {
      "ko": [
        "둥둥! 이 북소리, 가슴이 두근거리죠?",
        "힘찬 장단으로 사기를 확 올려 드립니다!"
      ],
      "en": [
        "Boom, boom! Feel that beat in your chest?",
        "My rhythm will lift your spirits sky-high!"
      ],
      "ja": [
        "どんどん！この太鼓、胸が高鳴るでしょう？",
        "力強い調べで士気をぐっと高めます！"
      ],
      "tw": [
        "咚咚！這鼓聲讓人心跳加速吧？",
        "有力的節奏，把士氣拉得高高的！"
      ]
    },
    "epithet": {
      "ko": "울리는 북",
      "en": "Thunder Drum",
      "ja": "鳴り響く太鼓",
      "tw": "雷鳴之鼓"
    }
  },
  {
    "id": "char_47",
    "code": "char_47",
    "codexNo": 47,
    "rarity": "R",
    "stars": 4,
    "element": "fire",
    "role": "tank",
    "owned": true,
    "level": 1,
    "power": 720,
    "seed": 46,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_47.webp",
    "cardArt": "assets/heroes/sd/char_47.webp",
    "sdSprite": "assets/heroes/sd/char_47.webp",
    "names": {
      "ko": "비욘 · 강골 곰",
      "en": "Bjorn · Might Bear",
      "ja": "ビョルン · 剛力の熊",
      "tw": "比約恩 · 巨力熊武者"
    },
    "short": {
      "ko": "비욘",
      "en": "Bjorn",
      "ja": "ビョルン",
      "tw": "比約恩"
    },
    "bio": {
      "ko": "묵직한 강골 곰 비욘. 커다란 몸집으로 앞장서서 아군을 가리고 묵직하게 내려친다.",
      "en": "Bjorn, a might bear. His massive frame takes the front line, shielding his allies and crashing down hard.",
      "ja": "どっしり構えた剛力の熊ビョルン。大きな体で先頭に立ち仲間をかばい、重く叩きつける。",
      "tw": "壯碩的巨力熊武者比約恩，以龐大身軀站在最前線掩護同伴，重重一擊。"
    },
    "lines": {
      "ko": [
        "내 몸 뒤에 숨어요. 내가 막아 줄게요.",
        "큰 힘도 쓰임새가 있지요."
      ],
      "en": [
        "Stay behind me. I'll hold them off.",
        "Great strength has its uses."
      ],
      "ja": [
        "俺の後ろにいて。守ってやるから。",
        "大きな力にも使い道があるものだ。"
      ],
      "tw": [
        "躲在我身後，我來擋住他們。",
        "再大的力氣也有用武之地。"
      ]
    },
    "epithet": {
      "ko": "강골 곰",
      "en": "Might Bear",
      "ja": "剛力の熊",
      "tw": "巨力熊武者"
    }
  },
  {
    "id": "char_48",
    "code": "char_48",
    "codexNo": 48,
    "rarity": "R",
    "stars": 4,
    "element": "wind",
    "role": "archer",
    "owned": true,
    "level": 1,
    "power": 770,
    "seed": 47,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_48.webp",
    "cardArt": "assets/heroes/sd/char_48.webp",
    "sdSprite": "assets/heroes/sd/char_48.webp",
    "names": {
      "ko": "울프 · 달빛 사냥꾼",
      "en": "Ulf · Moonlit Hunter",
      "ja": "ウルフ · 月影の狩人",
      "tw": "烏爾夫 · 月影獵人"
    },
    "short": {
      "ko": "울프",
      "en": "Ulf",
      "ja": "ウルフ",
      "tw": "烏爾夫"
    },
    "bio": {
      "ko": "달빛 아래 늑대와 함께 달리는 사냥꾼. 바람을 가로지르는 화살로 멀리서 적을 노린다.",
      "en": "A hunter who runs with wolves under the moonlight. His wind-splitting arrows strike from far away.",
      "ja": "月明かりの下、狼と駆ける狩人。風を切る矢で遠くから敵を狙う。",
      "tw": "在月光下與狼同奔的獵人，以破風之箭自遠處狙擊敵人。"
    },
    "lines": {
      "ko": [
        "달빛이 좋군요. 사냥하기 딱 좋은 밤이에요.",
        "늑대가 바람을 읽고, 내 화살이 뒤따르죠."
      ],
      "en": [
        "Fine moonlight. A perfect night for a hunt.",
        "My wolves read the wind; my arrows follow."
      ],
      "ja": [
        "いい月夜だ。狩りにちょうどいい夜だな。",
        "狼が風を読み、俺の矢が後に続く。"
      ],
      "tw": [
        "月色真好，正是打獵的好夜晚。",
        "狼群讀風，我的箭隨後而至。"
      ]
    },
    "epithet": {
      "ko": "달빛 사냥꾼",
      "en": "Moonlit Hunter",
      "ja": "月影の狩人",
      "tw": "月影獵人"
    }
  },
  {
    "id": "char_49",
    "code": "char_49",
    "codexNo": 49,
    "rarity": "N",
    "stars": 3,
    "element": "fire",
    "role": "attacker",
    "owned": true,
    "level": 1,
    "power": 570,
    "seed": 48,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_49.webp",
    "cardArt": "assets/heroes/sd/char_49.webp",
    "sdSprite": "assets/heroes/sd/char_49.webp",
    "names": {
      "ko": "라온 · 호랑이 권법가",
      "en": "Raon · Tiger Fist",
      "ja": "ラオン · 虎の拳士",
      "tw": "拉翁 · 虎拳武者"
    },
    "short": {
      "ko": "라온",
      "en": "Raon",
      "ja": "ラオン",
      "tw": "拉翁"
    },
    "bio": {
      "ko": "호랑이의 발톱을 닮은 권법가. 묵직한 주먹과 민첩한 발놀림으로 상대를 몰아붙인다.",
      "en": "A tiger-like martial artist. Heavy fists and nimble footwork press his opponent relentlessly.",
      "ja": "虎の爪を思わせる拳法家。重い拳と素早い足さばきで相手を追い詰める。",
      "tw": "如虎爪般的拳法家，以沉重拳頭和敏捷步法逼退對手。"
    },
    "lines": {
      "ko": [
        "한 번 물면 놓지 않는 호랑이 주먹이지.",
        "발놀림이 빠르다구? 호랑이에게 배웠어."
      ],
      "en": [
        "Tiger fists that bite and never let go.",
        "Quick on my feet? I learned from a tiger."
      ],
      "ja": [
        "噛みついたら離さない虎の拳だ。",
        "足が速い？虎から教わったのさ。"
      ],
      "tw": [
        "一旦咬住就不放的虎之拳。",
        "腳步快？這可是跟老虎學的。"
      ]
    },
    "epithet": {
      "ko": "호랑이 권법가",
      "en": "Tiger Fist",
      "ja": "虎の拳士",
      "tw": "虎拳武者"
    }
  },
  {
    "id": "char_50",
    "code": "char_50",
    "codexNo": 50,
    "rarity": "N",
    "stars": 3,
    "element": "light",
    "role": "healer",
    "owned": true,
    "level": 1,
    "power": 490,
    "seed": 49,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_50.webp",
    "cardArt": "assets/heroes/sd/char_50.webp",
    "sdSprite": "assets/heroes/sd/char_50.webp",
    "names": {
      "ko": "바오 · 대나무 승려",
      "en": "Bao · Bamboo Monk",
      "ja": "バオ · 竹の僧侶",
      "tw": "巴奧 · 竹林僧人"
    },
    "short": {
      "ko": "바오",
      "en": "Bao",
      "ja": "バオ",
      "tw": "巴奧"
    },
    "bio": {
      "ko": "느긋한 대나무 승려 바오. 둥글둥글한 미소로 아군의 마음을 편안하게 하고 상처를 어루만진다.",
      "en": "Bao, a laid-back bamboo monk. His round smile puts allies at ease and soothes their pain.",
      "ja": "のんびりした竹の僧侶バオ。丸い笑顔で仲間の心を和ませ、傷をいたわる。",
      "tw": "悠閒的竹林僧人巴奧，以圓滾滾的笑容安撫同伴心情、照料傷口。"
    },
    "lines": {
      "ko": [
        "천천히 해도 괜찮아요. 숨을 고르세요.",
        "대나무 죽순 차 한 잔 어떠세요?"
      ],
      "en": [
        "It's fine to take it slow. Catch your breath.",
        "How about a cup of bamboo shoot tea?"
      ],
      "ja": [
        "ゆっくりで大丈夫。息を整えてください。",
        "たけのこ茶はいかがですか？"
      ],
      "tw": [
        "慢慢來也沒關係，先喘口氣吧。",
        "要來一杯竹筍茶嗎？"
      ]
    },
    "epithet": {
      "ko": "대나무 승려",
      "en": "Bamboo Monk",
      "ja": "竹の僧侶",
      "tw": "竹林僧人"
    }
  },
  {
    "id": "char_51",
    "code": "char_51",
    "codexNo": 51,
    "rarity": "N",
    "stars": 3,
    "element": "light",
    "role": "tank",
    "owned": true,
    "level": 1,
    "power": 520,
    "seed": 50,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_51.webp",
    "cardArt": "assets/heroes/sd/char_51.webp",
    "sdSprite": "assets/heroes/sd/char_51.webp",
    "names": {
      "ko": "탄고 · 대지의 상단주",
      "en": "Tango · Caravan Master",
      "ja": "タンゴ · 隊商の主",
      "tw": "坦戈 · 商隊首領"
    },
    "short": {
      "ko": "탄고",
      "en": "Tango",
      "ja": "タンゴ",
      "tw": "坦戈"
    },
    "bio": {
      "ko": "큰 등짐을 진 대지의 상단주 탄고. 코끼리 특유의 힘과 넉넉한 마음으로 짐을 나눠 든다.",
      "en": "Tango, a caravan master hauling a great pack. His mighty trunk and generous heart carry more than his share of the load.",
      "ja": "大きな荷を背負う隊商の主タンゴ。象の力と広い心で、仲間の荷物まで持ち上げる。",
      "tw": "背著大行囊的商隊首領坦戈，以大象的力量與寬厚心胸替同伴分擔負重。"
    },
    "lines": {
      "ko": [
        "짐이 좀 무겁죠? 나눠 들면 괜찮아요.",
        "코끼리 등짐만큼 마음도 넉넉하답니다."
      ],
      "en": [
        "Heavy load? Share it with me, it's fine.",
        "My heart's as big as an elephant's pack."
      ],
      "ja": [
        "荷物が重い？分けて持てば大丈夫ですよ。",
        "象の背に負う荷ほど、心にも余裕があります。"
      ],
      "tw": [
        "行李重嗎？分我一點就沒問題。",
        "我的心和象背的行囊一樣寬大。"
      ]
    },
    "epithet": {
      "ko": "대지의 상단주",
      "en": "Caravan Master",
      "ja": "隊商の主",
      "tw": "商隊首領"
    }
  }
];

  global.VELDRIN_HERO_DATA = HEROES;
})(window);
