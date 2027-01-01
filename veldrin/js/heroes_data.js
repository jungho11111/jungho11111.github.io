/* ═══════════════════════════════════════════════════════════════
   VELDRIN KNIGHTS — Official 51-Hero Master Roster (real SD portraits)
   Codex order #01–#51 · 5 tiers: UR 3 · SSR 4 · SR 15 · R 19 · N 10
   5 elements · 7 roles · 18 owned starter roster / 33 reserve
   • Official Korean names + natural EN / JA / TW localisation
   • #06 여우귀 무녀 유키히메 = approved full illustration assets/heroes/yukihime.webp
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
    "level": 50,
    "power": 24200,
    "seed": 0,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_01.webp",
    "cardArt": "assets/heroes/sd/char_01.webp",
    "sdSprite": "assets/heroes/sd/char_01.webp",
    "illust": "assets/heroes/illust_01_farmer.webp",
    "names": {
      "ko": "농민 소년",
      "en": "Farmer Boy",
      "ja": "農家の少年",
      "tw": "農家少年"
    },
    "short": {
      "ko": "농민 소년",
      "en": "Farmer Boy",
      "ja": "農家の少年",
      "tw": "農家少年"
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
    "owned": false,
    "level": 1,
    "power": 19460,
    "seed": 1,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_02.webp",
    "cardArt": "assets/heroes/sd/char_02.webp",
    "sdSprite": "assets/heroes/sd/char_02.webp",
    "names": {
      "ko": "마을 소녀",
      "en": "Village Girl",
      "ja": "村の少女",
      "tw": "村莊少女"
    },
    "short": {
      "ko": "마을 소녀",
      "en": "Village Girl",
      "ja": "村の少女",
      "tw": "村莊少女"
    },
    "bio": {
      "ko": "꽃바구니를 든 마을의 꽃집 소녀. 지친 여행자에게 향기 가득한 꽃 한 다발을 건넨다.",
      "en": "The village florist with a basket of blossoms. She hands weary travelers a fragrant bouquet to lift their spirits.",
      "ja": "花籠を抱えた村の花屋の少女。疲れた旅人に香り豊かな花束を手渡す。",
      "tw": "提著花籃的村莊花店少女，會送疲憊的旅人一束芬芳的花。"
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
    "level": 58,
    "power": 27600,
    "seed": 2,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_03.webp",
    "cardArt": "assets/heroes/sd/char_03.webp",
    "sdSprite": "assets/heroes/sd/char_03.webp",
    "illust": "assets/heroes/illust_03_wandering_blade.webp",
    "names": {
      "ko": "떠돌이 검사",
      "en": "Wandering Swordsman",
      "ja": "流れの剣士",
      "tw": "流浪劍士"
    },
    "short": {
      "ko": "떠돌이 검사",
      "en": "Wandering Blade",
      "ja": "流れの剣士",
      "tw": "流浪劍士"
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
    "level": 55,
    "power": 26800,
    "seed": 3,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_04.webp",
    "cardArt": "assets/heroes/sd/char_04.webp",
    "sdSprite": "assets/heroes/sd/char_04.webp",
    "illust": "assets/heroes/illust_04_apprentice_miko.webp",
    "names": {
      "ko": "견습 무녀",
      "en": "Apprentice Miko",
      "ja": "見習い巫女",
      "tw": "見習巫女"
    },
    "short": {
      "ko": "견습 무녀",
      "en": "Apprentice Miko",
      "ja": "見習い巫女",
      "tw": "見習巫女"
    },
    "bio": {
      "ko": "신사의 견습 무녀. 부족한 실력이지만 정성이 담긴 기도로 아군의 상처를 감싼다.",
      "en": "An apprentice shrine maiden. Still learning, yet her heartfelt prayers gently mend her allies' wounds.",
      "ja": "神社の見習い巫女。未熟だが真心のこもった祈りで仲間の傷を包み癒やす。",
      "tw": "神社的見習巫女，雖尚不純熟，仍以誠心的祈禱包覆並治癒同伴的傷口。"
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
    "level": 54,
    "power": 26200,
    "seed": 4,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_05.webp",
    "cardArt": "assets/heroes/sd/char_05.webp",
    "sdSprite": "assets/heroes/sd/char_05.webp",
    "illust": "assets/heroes/illust_05_master_ninja.webp",
    "names": {
      "ko": "성인 닌자",
      "en": "Master Ninja",
      "ja": "熟練の忍",
      "tw": "資深忍者"
    },
    "short": {
      "ko": "성인 닌자",
      "en": "Master Ninja",
      "ja": "熟練の忍",
      "tw": "資深忍者"
    },
    "bio": {
      "ko": "그림자 속을 걷는 베테랑 닌자. 소리도 남기지 않고 표적의 숨통을 끊는다.",
      "en": "A veteran ninja who walks in shadow. He slips past every guard without a sound and ends the target in one breath.",
      "ja": "影の中を歩く熟練の忍。音も残さず標的に忍び寄り、息の根を止める。",
      "tw": "行走於暗影中的資深忍者，不留聲息地接近目標，一擊奪走呼吸。"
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
    "level": 60,
    "power": 28400,
    "seed": 5,
    "artMode": "illustration",
    "portrait": "assets/heroes/yukihime.webp",
    "cardArt": "assets/heroes/yukihime.webp",
    "sdSprite": "assets/heroes/sd/char_06.webp",
    "illust": "assets/heroes/yukihime.webp",
    "names": {
      "ko": "여우귀 무녀 유키히메",
      "en": "Yukihime the Fox-Eared Miko",
      "ja": "狐耳の巫女 ユキヒメ",
      "tw": "狐耳巫女 雪姬"
    },
    "short": {
      "ko": "여우귀 무녀 유키히메",
      "en": "Yukihime",
      "ja": "狐耳の巫女 ユキヒメ",
      "tw": "狐耳巫女 雪姬"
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
    "level": 49,
    "power": 23800,
    "seed": 6,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_07.webp",
    "cardArt": "assets/heroes/sd/char_07.webp",
    "sdSprite": "assets/heroes/sd/char_07.webp",
    "names": {
      "ko": "시바견 전사",
      "en": "Shiba Warrior",
      "ja": "柴犬の戦士",
      "tw": "柴犬戰士"
    },
    "short": {
      "ko": "시바견 전사",
      "en": "Shiba Warrior",
      "ja": "柴犬の戦士",
      "tw": "柴犬戰士"
    },
    "bio": {
      "ko": "충직한 시바견 전사. 주인이 어디에 있든 냄새를 따라 달려가 검을 뽑는다.",
      "en": "A loyal shiba warrior. Wherever his master may be, he catches the scent, dashes to their side, and draws his blade.",
      "ja": "忠実な柴犬の戦士。主がどこにいようと匂いを辿って駆けつけ、刀を抜く。",
      "tw": "忠誠的柴犬戰士，無論主人在何方，都會循著氣味奔去並拔劍相助。"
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
    "owned": false,
    "level": 1,
    "power": 17240,
    "seed": 7,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_08.webp",
    "cardArt": "assets/heroes/sd/char_08.webp",
    "sdSprite": "assets/heroes/sd/char_08.webp",
    "names": {
      "ko": "고양이 도둑",
      "en": "Cat Thief",
      "ja": "猫の怪盗",
      "tw": "貓咪盜賊"
    },
    "short": {
      "ko": "고양이 도둑",
      "en": "Cat Thief",
      "ja": "猫の怪盗",
      "tw": "貓咪盜賊"
    },
    "bio": {
      "ko": "살금살금 담을 넘는 고양이 도둑. 발소리 없는 발놀림으로 귀한 보물을 챙긴다.",
      "en": "A cat thief who slips over walls without a sound. Silent paws carry off precious treasures before anyone notices.",
      "ja": "音もなく塀を越える猫の盗賊。忍び足で貴重な宝を持ち去る。",
      "tw": "悄無聲息翻牆的貓咪盜賊，以無聲步伐帶走珍貴寶物。"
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
    "level": 48,
    "power": 23400,
    "seed": 8,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_09.webp",
    "cardArt": "assets/heroes/sd/char_09.webp",
    "sdSprite": "assets/heroes/sd/char_09.webp",
    "names": {
      "ko": "토끼 궁수",
      "en": "Rabbit Archer",
      "ja": "兎の弓兵",
      "tw": "兔子弓手"
    },
    "short": {
      "ko": "토끼 궁수",
      "en": "Rabbit Archer",
      "ja": "兎の弓兵",
      "tw": "兔子弓手"
    },
    "bio": {
      "ko": "긴 귀를 쫑긋 세운 토끼 궁수. 깃털처럼 가벼운 화살로 멀리 있는 적을 꿰뚫는다.",
      "en": "A rabbit archer with ears pricked high. Her feather-light arrows pierce distant foes with ease.",
      "ja": "耳をぴんと立てた兎の弓兵。羽のように軽い矢で遠くの敵を射抜く。",
      "tw": "豎起長耳的兔子弓手，以輕如羽毛的箭矢射穿遠處的敵人。"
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
    "level": 42,
    "power": 20600,
    "seed": 9,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_10.webp",
    "cardArt": "assets/heroes/sd/char_10.webp",
    "sdSprite": "assets/heroes/sd/char_10.webp",
    "names": {
      "ko": "너구리 상인",
      "en": "Tanuki Merchant",
      "ja": "狸の商人",
      "tw": "狸貓商人"
    },
    "short": {
      "ko": "너구리 상인",
      "en": "Tanuki Merchant",
      "ja": "狸の商人",
      "tw": "狸貓商人"
    },
    "bio": {
      "ko": "보따리에 온갖 물건을 실은 너구리 상인. 장사 수완으로 아군의 여비를 불려 준다.",
      "en": "A tanuki merchant with a pack full of wares. His shrewd bargaining swells his allies' travel funds.",
      "ja": "荷物にありとあらゆる品を積んだ狸の商人。商才で仲間の旅費を増やしてくれる。",
      "tw": "行囊裡裝滿貨物的狸貓商人，憑著做生意的手腕為同伴增加旅費。"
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
    "owned": false,
    "level": 1,
    "power": 16130,
    "seed": 10,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_11.webp",
    "cardArt": "assets/heroes/sd/char_11.webp",
    "sdSprite": "assets/heroes/sd/char_11.webp",
    "names": {
      "ko": "여우 새끼",
      "en": "Fox Cub",
      "ja": "子狐",
      "tw": "小狐狸"
    },
    "short": {
      "ko": "여우 새끼",
      "en": "Fox Cub",
      "ja": "子狐",
      "tw": "小狐狸"
    },
    "bio": {
      "ko": "꾀가 많은 아기 여우. 작은 입에서 뿜어내는 푸른 불꽃으로 어른을 놀라게 한다.",
      "en": "A clever little fox cub. The tiny blue flames he puffs out startle even grown warriors.",
      "ja": "いたずら好きな子狐。小さな口から吹く青い炎で大人も驚かせる。",
      "tw": "古靈精怪的小狐狸，從小小嘴裡吹出的藍焰令大人也吃驚。"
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
    "owned": false,
    "level": 1,
    "power": 19760,
    "seed": 11,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_12.webp",
    "cardArt": "assets/heroes/sd/char_12.webp",
    "sdSprite": "assets/heroes/sd/char_12.webp",
    "names": {
      "ko": "카파",
      "en": "Kappa",
      "ja": "河童",
      "tw": "河童"
    },
    "short": {
      "ko": "카파",
      "en": "Kappa",
      "ja": "河童",
      "tw": "河童"
    },
    "bio": {
      "ko": "연못에 사는 물의 요괴 카파. 머리 위 접시에 물이 마르지만 않으면 누구에게도 지지 않는다.",
      "en": "A kappa of the pond. As long as the dish on his head stays wet, no foe can push him back.",
      "ja": "沼に住む水の妖怪河童。頭の皿の水が乾かぬ限り、誰にも負けない。",
      "tw": "住在池塘的水妖河童，只要頭上的水盤不乾，就絕不會輸給任何人。"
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
    "owned": false,
    "level": 1,
    "power": 19390,
    "seed": 12,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_13.webp",
    "cardArt": "assets/heroes/sd/char_13.webp",
    "sdSprite": "assets/heroes/sd/char_13.webp",
    "names": {
      "ko": "작은 오니",
      "en": "Little Oni",
      "ja": "小鬼",
      "tw": "小鬼"
    },
    "short": {
      "ko": "작은 오니",
      "en": "Little Oni",
      "ja": "小鬼",
      "tw": "小鬼"
    },
    "bio": {
      "ko": "뿔이 자란 작은 오니. 장난기가 많지만 한 번 흥분하면 커다란 봉을 휘두른다.",
      "en": "A little oni with budding horns. Playful at heart, yet once riled he swings his great iron club.",
      "ja": "角が生え始めた小鬼。いたずら好きだが、一度熱くなると大きな金棒を振り回す。",
      "tw": "長出小角的紅鬼，平常愛惡作劇，一旦激動便會揮起大鐵棒。"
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
    "owned": false,
    "level": 1,
    "power": 15020,
    "seed": 13,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_14.webp",
    "cardArt": "assets/heroes/sd/char_14.webp",
    "sdSprite": "assets/heroes/sd/char_14.webp",
    "names": {
      "ko": "카라카사",
      "en": "Karakasa",
      "ja": "唐傘お化け",
      "tw": "唐傘妖怪"
    },
    "short": {
      "ko": "카라카사",
      "en": "Karakasa",
      "ja": "唐傘お化け",
      "tw": "唐傘妖怪"
    },
    "bio": {
      "ko": "버려진 우산이 깨어난 요괴. 기묘한 바람을 일으켜 적의 발을 묶는다.",
      "en": "A yokai born from an abandoned umbrella. He whips up eerie winds that snare his enemies' feet.",
      "ja": "捨てられた傘が目覚めた妖怪。奇妙な風を起こして敵の足を絡め取る。",
      "tw": "由被丟棄的傘甦醒而成的妖怪，掀起怪異的風絆住敵人雙腳。"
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
    "owned": false,
    "level": 1,
    "power": 14650,
    "seed": 14,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_15.webp",
    "cardArt": "assets/heroes/sd/char_15.webp",
    "sdSprite": "assets/heroes/sd/char_15.webp",
    "names": {
      "ko": "등불 요괴",
      "en": "Lantern Yokai",
      "ja": "提灯お化け",
      "tw": "燈籠妖怪"
    },
    "short": {
      "ko": "등불 요괴",
      "en": "Lantern Yokai",
      "ja": "提灯お化け",
      "tw": "燈籠妖怪"
    },
    "bio": {
      "ko": "빛을 잃지 않는 등불 요괴. 도깨비불을 잔뜩 머금어 어둠 속을 환하게 밝힌다.",
      "en": "A lantern yokai whose flame never dies. Full of spirit fire, he lights up the dark for his allies.",
      "ja": "消えない灯を宿した提灯お化け。鬼火をたっぷり蓄え、闇を明るく照らす。",
      "tw": "燈火永不熄滅的燈籠妖怪，蘊藏滿滿鬼火，照亮黑暗。"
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
    "owned": false,
    "level": 1,
    "power": 14280,
    "seed": 15,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_16.webp",
    "cardArt": "assets/heroes/sd/char_16.webp",
    "sdSprite": "assets/heroes/sd/char_16.webp",
    "names": {
      "ko": "타누키",
      "en": "Tanuki",
      "ja": "狸",
      "tw": "狸貓"
    },
    "short": {
      "ko": "타누키",
      "en": "Tanuki",
      "ja": "狸",
      "tw": "狸貓"
    },
    "bio": {
      "ko": "배가 볼록한 타누키. 도톰한 살갗으로 공격을 받아 내며 느긋하게 웃는다.",
      "en": "A round-bellied tanuki. He takes blows on his thick hide and just laughs it off.",
      "ja": "ぽっこりお腹の狸。分厚い体で攻撃を受け止め、のんびり笑う。",
      "tw": "挺著圓滾滾肚子的狸貓，以厚實身軀擋下攻擊，仍慢條斯理地笑。"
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
    "owned": false,
    "level": 1,
    "power": 13910,
    "seed": 16,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_17.webp",
    "cardArt": "assets/heroes/sd/char_17.webp",
    "sdSprite": "assets/heroes/sd/char_17.webp",
    "names": {
      "ko": "멧돼지 전사",
      "en": "Boar Warrior",
      "ja": "猪の戦士",
      "tw": "野豬戰士"
    },
    "short": {
      "ko": "멧돼지 전사",
      "en": "Boar Warrior",
      "ja": "猪の戦士",
      "tw": "野豬戰士"
    },
    "bio": {
      "ko": "앞만 보고 돌진하는 멧돼지 전사. 뿔처럼 뻗은 창으로 적진을 한 줄로 뚫는다.",
      "en": "A boar warrior who charges straight ahead. His tusk-like spear punches a clean line through the enemy ranks.",
      "ja": "ただ真っすぐ突き進む猪の戦士。牙のように伸びた槍で敵陣を一文字に貫く。",
      "tw": "只顧向前衝鋒的野豬戰士，以如獠牙般伸出的長槍貫穿敵陣。"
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
    "level": 52,
    "power": 25900,
    "seed": 17,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_18.webp",
    "cardArt": "assets/heroes/sd/char_18.webp",
    "sdSprite": "assets/heroes/sd/char_18.webp",
    "illust": "assets/heroes/illust_18_deer_miko.webp",
    "names": {
      "ko": "사슴 무녀",
      "en": "Deer Miko",
      "ja": "鹿の巫女",
      "tw": "鹿之巫女"
    },
    "short": {
      "ko": "사슴 무녀",
      "en": "Deer Miko",
      "ja": "鹿の巫女",
      "tw": "鹿之巫女"
    },
    "bio": {
      "ko": "뿔을 지닌 사슴 무녀. 종을 흔들어 숲의 축복을 불러내고 상처를 치유한다.",
      "en": "A deer miko crowned with antlers. With a ring of her bells she calls the forest's blessing to heal her allies.",
      "ja": "角を授かった鹿の巫女。鈴を鳴らして森の祝福を呼び、傷を癒やす。",
      "tw": "長著鹿角的鹿之巫女，搖響鈴鐺喚來森林的祝福並治癒傷痛。"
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
    "owned": false,
    "level": 1,
    "power": 17170,
    "seed": 18,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_19.webp",
    "cardArt": "assets/heroes/sd/char_19.webp",
    "sdSprite": "assets/heroes/sd/char_19.webp",
    "names": {
      "ko": "원숭이 무술가",
      "en": "Monkey Martial Artist",
      "ja": "猿の武術家",
      "tw": "猴子武術家"
    },
    "short": {
      "ko": "원숭이 무술가",
      "en": "Monkey Martial Artist",
      "ja": "猿の武術家",
      "tw": "猴子武術家"
    },
    "bio": {
      "ko": "산을 누비며 익힌 원숭이 무술가. 긴 막대기를 자유자재로 돌려 적을 떨쳐 낸다.",
      "en": "A monkey martial artist trained on the mountain peaks. He whirls his long staff with dazzling speed.",
      "ja": "山で腕を磨いた猿の武術家。長い棒を自在に操り敵を払いのける。",
      "tw": "在山巒間磨練武藝的猴子武術家，隨心所欲地旋轉長棍掃開敵人。"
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
    "owned": false,
    "level": 1,
    "power": 12800,
    "seed": 19,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_20.webp",
    "cardArt": "assets/heroes/sd/char_20.webp",
    "sdSprite": "assets/heroes/sd/char_20.webp",
    "names": {
      "ko": "두꺼비 승려",
      "en": "Toad Monk",
      "ja": "蛙の僧侶",
      "tw": "蟾蜍僧人"
    },
    "short": {
      "ko": "두꺼비 승려",
      "en": "Toad Monk",
      "ja": "蛙の僧侶",
      "tw": "蟾蜍僧人"
    },
    "bio": {
      "ko": "느긋한 두꺼비 승려. 묵직한 지팡이와 두꺼운 배로 동료를 지켜 낸다.",
      "en": "A serene toad monk. His heavy staff and sturdy belly shield his companions from harm.",
      "ja": "のんびり屋の蛙の僧侶。重たい杖と厚いお腹で仲間を守り抜く。",
      "tw": "悠閒的蟾蜍僧人，以沉重的錫杖和厚實的肚皮守護同伴。"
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
    "owned": false,
    "level": 1,
    "power": 12430,
    "seed": 20,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_21.webp",
    "cardArt": "assets/heroes/sd/char_21.webp",
    "sdSprite": "assets/heroes/sd/char_21.webp",
    "names": {
      "ko": "쥐 도둑",
      "en": "Mouse Thief",
      "ja": "鼠の盗賊",
      "tw": "老鼠小偷"
    },
    "short": {
      "ko": "쥐 도둑",
      "en": "Mouse Thief",
      "ja": "鼠の盗賊",
      "tw": "老鼠小偷"
    },
    "bio": {
      "ko": "좁은 틈도 숨숨 통과하는 쥐 도둑. 야들야들한 꼬리를 내밀어 열쇠를 훔쳐 온다.",
      "en": "A mouse thief small enough to squeeze through any crack. His nimble tail fishes out keys and secrets alike.",
      "ja": "狭い隙間も潜り抜ける鼠の盗賊。しなやかな尾で鍵を盗み出す。",
      "tw": "能鑽進任何縫隙的老鼠小偷，用靈活的尾巴偷出鑰匙。"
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
    "owned": false,
    "level": 1,
    "power": 20060,
    "seed": 21,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_22.webp",
    "cardArt": "assets/heroes/sd/char_22.webp",
    "sdSprite": "assets/heroes/sd/char_22.webp",
    "names": {
      "ko": "참새 궁수",
      "en": "Sparrow Archer",
      "ja": "雀の弓兵",
      "tw": "麻雀弓手"
    },
    "short": {
      "ko": "참새 궁수",
      "en": "Sparrow Archer",
      "ja": "雀の弓兵",
      "tw": "麻雀弓手"
    },
    "bio": {
      "ko": "나뭇가지 사이를 자유롭게 오가는 참새 궁수. 가볍게 날아올라 적의 급소를 노린다.",
      "en": "A sparrow archer who flits freely between branches. She leaps into the air and aims straight for her foe's weak point.",
      "ja": "枝の間を軽やかに飛び回る雀の弓兵。宙へ舞い上がり敵の急所を狙う。",
      "tw": "在枝椏間輕快飛躍的麻雀弓手，一躍而起瞄準敵人要害。"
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
    "owned": false,
    "level": 1,
    "power": 19690,
    "seed": 22,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_23.webp",
    "cardArt": "assets/heroes/sd/char_23.webp",
    "sdSprite": "assets/heroes/sd/char_23.webp",
    "names": {
      "ko": "부엉이 현자",
      "en": "Owl Sage",
      "ja": "梟の賢者",
      "tw": "貓頭鷹賢者"
    },
    "short": {
      "ko": "부엉이 현자",
      "en": "Owl Sage",
      "ja": "梟の賢者",
      "tw": "貓頭鷹賢者"
    },
    "bio": {
      "ko": "밤하늘의 지식을 모은 부엉이 현자. 지팡이 끝에 별빛을 불러 적의 기세를 꺾는다.",
      "en": "An owl sage who hoards the knowledge of the night sky. Starlight gathers at his staff to break his foes' spirit.",
      "ja": "夜空の知識を集めた梟の賢者。杖の先に星光を呼び、敵の勢いをくじく。",
      "tw": "蒐集夜空知識的貓頭鷹賢者，在杖尖喚來星光挫敗敵人氣勢。"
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
    "owned": false,
    "level": 1,
    "power": 19320,
    "seed": 23,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_24.webp",
    "cardArt": "assets/heroes/sd/char_24.webp",
    "sdSprite": "assets/heroes/sd/char_24.webp",
    "names": {
      "ko": "잉어 전사",
      "en": "Koi Warrior",
      "ja": "鯉の戦士",
      "tw": "鯉魚戰士"
    },
    "short": {
      "ko": "잉어 전사",
      "en": "Koi Warrior",
      "ja": "鯉の戦士",
      "tw": "鯉魚戰士"
    },
    "bio": {
      "ko": "물살을 가르며 뛰어오르는 잉어 전사. 유려한 창술로 강물처럼 적을 휘감는다.",
      "en": "A koi warrior who leaps straight up the current. His flowing spearmanship wraps around enemies like a river.",
      "ja": "流れを蹴って跳ねる鯉の戦士。流麗な槍さばきで川のように敵を包み込む。",
      "tw": "逆流躍起的鯉魚戰士，以流暢的槍法如河水般纏住敵人。"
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
    "level": 40,
    "power": 20100,
    "seed": 24,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_25.webp",
    "cardArt": "assets/heroes/sd/char_25.webp",
    "sdSprite": "assets/heroes/sd/char_25.webp",
    "names": {
      "ko": "문어 요리사",
      "en": "Octopus Chef",
      "ja": "蛸の料理人",
      "tw": "章魚廚師"
    },
    "short": {
      "ko": "문어 요리사",
      "en": "Octopus Chef",
      "ja": "蛸の料理人",
      "tw": "章魚廚師"
    },
    "bio": {
      "ko": "여덟 팔을 놀려 요리하는 문어 요리사. 뜨끈한 해물 요리로 아군의 기운을 북돋운다.",
      "en": "An octopus chef who cooks with all eight arms at once. His piping hot seafood dishes lift his allies' spirits.",
      "ja": "八本の腕で料理する蛸の料理人。熱々の海鮮料理で仲間の元気を引き出す。",
      "tw": "用八隻手腕料理的章魚廚師，以熱騰騰的海鮮料理提振同伴精神。"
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
    "owned": false,
    "level": 1,
    "power": 14580,
    "seed": 25,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_26.webp",
    "cardArt": "assets/heroes/sd/char_26.webp",
    "sdSprite": "assets/heroes/sd/char_26.webp",
    "names": {
      "ko": "게 무사",
      "en": "Crab Warrior",
      "ja": "蟹の武者",
      "tw": "螃蟹武士"
    },
    "short": {
      "ko": "게 무사",
      "en": "Crab Warrior",
      "ja": "蟹の武者",
      "tw": "螃蟹武士"
    },
    "bio": {
      "ko": "단단한 껍질을 두른 게 무사. 양쪽 집게로 적의 무기를 깔끔하게 꺾어 버린다.",
      "en": "A crab warrior clad in a hard shell. His twin pincers snap enemy weapons clean in two.",
      "ja": "硬い甲羅をまとった蟹の武者。両の鋏で敵の武器をへし折る。",
      "tw": "披著堅硬甲殼的螃蟹武士，用雙鉗俐落地折斷敵人的武器。"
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
    "level": 56,
    "power": 27100,
    "seed": 26,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_27.webp",
    "cardArt": "assets/heroes/sd/char_27.webp",
    "sdSprite": "assets/heroes/sd/char_27.webp",
    "illust": "assets/heroes/illust_27_sakura_spirit.webp",
    "names": {
      "ko": "벚꽃 정령",
      "en": "Cherry Blossom Spirit",
      "ja": "桜の精霊",
      "tw": "櫻花精靈"
    },
    "short": {
      "ko": "벚꽃 정령",
      "en": "Sakura Spirit",
      "ja": "桜の精霊",
      "tw": "櫻花精靈"
    },
    "bio": {
      "ko": "봄바람과 함께 피어나는 벚꽃 정령. 흩날리는 꽃잎이 적의 시야를 가리고 아군을 감싼다.",
      "en": "A cherry blossom spirit who blooms with the spring breeze. Her swirling petals blind foes and shelter allies.",
      "ja": "春風とともに咲く桜の精霊。舞い散る花びらで敵の視界を遮り、仲間を包む。",
      "tw": "隨春風綻放的櫻花精靈，紛飛的花瓣遮蔽敵人視線並庇護同伴。"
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
    "level": 47,
    "power": 23100,
    "seed": 27,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_28.webp",
    "cardArt": "assets/heroes/sd/char_28.webp",
    "sdSprite": "assets/heroes/sd/char_28.webp",
    "names": {
      "ko": "대나무 정령",
      "en": "Bamboo Spirit",
      "ja": "竹の精霊",
      "tw": "竹子精靈"
    },
    "short": {
      "ko": "대나무 정령",
      "en": "Bamboo Spirit",
      "ja": "竹の精霊",
      "tw": "竹子精靈"
    },
    "bio": {
      "ko": "대숲의 기운으로 태어난 대나무 정령. 싱그러운 바람을 불러 상처를 씻고 마음을 맑게 한다.",
      "en": "A bamboo spirit born from the breath of the bamboo grove. She calls a crisp breeze that cleanses wounds and calms the heart.",
      "ja": "竹薮の息吹から生まれた竹の精霊。爽やかな風を呼び、傷を洗い心を清める。",
      "tw": "由竹林氣息誕生的竹子精靈，喚來清爽微風洗淨傷口、澄澈心靈。"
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
    "owned": false,
    "level": 1,
    "power": 13470,
    "seed": 28,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_29.webp",
    "cardArt": "assets/heroes/sd/char_29.webp",
    "sdSprite": "assets/heroes/sd/char_29.webp",
    "names": {
      "ko": "돌 정령",
      "en": "Stone Spirit",
      "ja": "石の精霊",
      "tw": "石頭精靈"
    },
    "short": {
      "ko": "돌 정령",
      "en": "Stone Spirit",
      "ja": "石の精霊",
      "tw": "石頭精靈"
    },
    "bio": {
      "ko": "오랜 세월 이끼를 뒤집어쓴 돌 정령. 굳은 몸으로 길을 막아 아군을 지켜 낸다.",
      "en": "A stone spirit cloaked in moss after long ages. His unyielding body blocks the path to shield his allies.",
      "ja": "長い歳月を経て苔をまとった石の精霊。固い体で道を塞ぎ仲間を守る。",
      "tw": "歷經漫長歲月覆上青苔的石頭精靈，以堅硬身軀擋路守護同伴。"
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
    "level": 51,
    "power": 25600,
    "seed": 29,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_30.webp",
    "cardArt": "assets/heroes/sd/char_30.webp",
    "sdSprite": "assets/heroes/sd/char_30.webp",
    "names": {
      "ko": "불꽃 정령",
      "en": "Flame Spirit",
      "ja": "炎の精霊",
      "tw": "火焰精靈"
    },
    "short": {
      "ko": "불꽃 정령",
      "en": "Flame Spirit",
      "ja": "炎の精霊",
      "tw": "火焰精靈"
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
    "level": 46,
    "power": 22800,
    "seed": 30,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_31.webp",
    "cardArt": "assets/heroes/sd/char_31.webp",
    "sdSprite": "assets/heroes/sd/char_31.webp",
    "names": {
      "ko": "물방울 정령",
      "en": "Water Drop Spirit",
      "ja": "雫の精霊",
      "tw": "水珠精靈"
    },
    "short": {
      "ko": "물방울 정령",
      "en": "Water Drop Spirit",
      "ja": "雫の精霊",
      "tw": "水珠精靈"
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
    "owned": false,
    "level": 1,
    "power": 12360,
    "seed": 31,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_32.webp",
    "cardArt": "assets/heroes/sd/char_32.webp",
    "sdSprite": "assets/heroes/sd/char_32.webp",
    "names": {
      "ko": "대장장이 소년",
      "en": "Blacksmith Boy",
      "ja": "鍛冶屋の少年",
      "tw": "鐵匠少年"
    },
    "short": {
      "ko": "대장장이 소년",
      "en": "Blacksmith Boy",
      "ja": "鍛冶屋の少年",
      "tw": "鐵匠少年"
    },
    "bio": {
      "ko": "작은 대장간의 대장장이 소년. 벼려 낸 망치를 들고 불티처럼 빠르게 달려든다.",
      "en": "A blacksmith boy from a small forge. Hammer in hand, he charges in swift as a flying spark.",
      "ja": "小さな鍛冶屋の少年。打ち鍛えた槌を手に、火の粉のように素早く駆け込む。",
      "tw": "小鐵匠鋪裡的鐵匠少年，手握鍛打過的鐵鎚，如火星般迅捷衝上前。"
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
    "level": 45,
    "power": 22500,
    "seed": 32,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_33.webp",
    "cardArt": "assets/heroes/sd/char_33.webp",
    "sdSprite": "assets/heroes/sd/char_33.webp",
    "names": {
      "ko": "약초꾼 소녀",
      "en": "Herbalist Girl",
      "ja": "薬草採りの少女",
      "tw": "藥草少女"
    },
    "short": {
      "ko": "약초꾼 소녀",
      "en": "Herbalist Girl",
      "ja": "薬草採りの少女",
      "tw": "藥草少女"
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
    "owned": false,
    "level": 1,
    "power": 15620,
    "seed": 33,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_34.webp",
    "cardArt": "assets/heroes/sd/char_34.webp",
    "sdSprite": "assets/heroes/sd/char_34.webp",
    "names": {
      "ko": "어부 청년",
      "en": "Fisherman Youth",
      "ja": "漁師の青年",
      "tw": "漁夫青年"
    },
    "short": {
      "ko": "어부 청년",
      "en": "Fisherman Youth",
      "ja": "漁師の青年",
      "tw": "漁夫青年"
    },
    "bio": {
      "ko": "큰 물고기와 맞서며 자란 어부 청년. 물고기 창으로 파도처럼 밀려드는 적을 낚아챈다.",
      "en": "A fisherman youth raised wrestling giant fish. His fish spear hooks enemies the way waves sweep the shore.",
      "ja": "大物の魚と向き合って育った漁師の青年。魚槍で波のように押し寄せる敵を捉える。",
      "tw": "與大魚搏鬥長大的漁夫青年，以魚叉如浪潮般捕捉敵人。"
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
    "owned": false,
    "level": 1,
    "power": 11250,
    "seed": 34,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_35.webp",
    "cardArt": "assets/heroes/sd/char_35.webp",
    "sdSprite": "assets/heroes/sd/char_35.webp",
    "names": {
      "ko": "목수 노인",
      "en": "Old Carpenter",
      "ja": "大工の老人",
      "tw": "木匠老人"
    },
    "short": {
      "ko": "목수 노인",
      "en": "Old Carpenter",
      "ja": "大工の老人",
      "tw": "木匠老人"
    },
    "bio": {
      "ko": "평생 톱과 대패를 벗 삼은 목수 노인. 능숙한 손놀림으로 아군의 무기와 갑옷을 손봐 준다.",
      "en": "An old carpenter who has spent a lifetime with saw and plane. His deft hands patch up his allies' gear mid-battle.",
      "ja": "一生を鋸と鉋とともに過ごした大工の老人。巧みな手さばきで仲間の武具を直す。",
      "tw": "一生與鋸子、刨刀為伴的木匠老人，以靈巧雙手為同伴修整武器與防具。"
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
    "owned": false,
    "level": 1,
    "power": 14880,
    "seed": 35,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_36.webp",
    "cardArt": "assets/heroes/sd/char_36.webp",
    "sdSprite": "assets/heroes/sd/char_36.webp",
    "names": {
      "ko": "행상인",
      "en": "Peddler",
      "ja": "行商人",
      "tw": "行商"
    },
    "short": {
      "ko": "행상인",
      "en": "Peddler",
      "ja": "行商人",
      "tw": "行商"
    },
    "bio": {
      "ko": "온 마을을 돌며 물건을 파는 행상인. 지도와 물건을 나눠 주며 길을 안내한다.",
      "en": "A peddler who roams every village. He shares out maps and wares and shows his allies the way.",
      "ja": "あちこちの村を巡る行商人。地図と品物を分け与え、道を案内する。",
      "tw": "走遍各村的行商，分送地圖與貨品，為同伴指路。"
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
    "level": 36,
    "power": 18400,
    "seed": 36,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_37.webp",
    "cardArt": "assets/heroes/sd/char_37.webp",
    "sdSprite": "assets/heroes/sd/char_37.webp",
    "names": {
      "ko": "슬라임",
      "en": "Slime",
      "ja": "スライム",
      "tw": "史萊姆"
    },
    "short": {
      "ko": "슬라임",
      "en": "Slime",
      "ja": "スライム",
      "tw": "史萊姆"
    },
    "bio": {
      "ko": "말랑말랑한 물의 슬라임. 차가운 몸으로 공격을 미끄러뜨려 그냥 웃고 만다.",
      "en": "A bouncy water slime. Blows slide right off his chilly body, and he just beams with a happy grin.",
      "ja": "ぷるぷるの水のスライム。冷たい体で攻撃を滑らせ、にこにこ笑って受け流す。",
      "tw": "彈嫩的水屬性史萊姆，攻擊打在身上就像滑開一樣，只顧開心地笑。"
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
    "owned": false,
    "level": 1,
    "power": 14140,
    "seed": 37,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_38.webp",
    "cardArt": "assets/heroes/sd/char_38.webp",
    "sdSprite": "assets/heroes/sd/char_38.webp",
    "names": {
      "ko": "고블린",
      "en": "Goblin",
      "ja": "ゴブリン",
      "tw": "哥布林"
    },
    "short": {
      "ko": "고블린",
      "en": "Goblin",
      "ja": "ゴブリン",
      "tw": "哥布林"
    },
    "bio": {
      "ko": "투박한 돌망치를 든 고블린. 탐욕스럽지만 힘 하나는 제법인 전투꾼이다.",
      "en": "A goblin hefting a crude stone hammer. Greedy, sure, but a brawler with surprising strength.",
      "ja": "ぶっきらぼうな石槌を構えるゴブリン。欲深いが、力だけはなかなかの戦士だ。",
      "tw": "扛著粗糙石鎚的哥布林，雖貪心，力氣倒是不容小覷。"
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
    "owned": false,
    "level": 1,
    "power": 17770,
    "seed": 38,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_39.webp",
    "cardArt": "assets/heroes/sd/char_39.webp",
    "sdSprite": "assets/heroes/sd/char_39.webp",
    "names": {
      "ko": "해골 병사",
      "en": "Skeleton Soldier",
      "ja": "骸骨の兵士",
      "tw": "骷髏士兵"
    },
    "short": {
      "ko": "해골 병사",
      "en": "Skeleton Soldier",
      "ja": "骸骨の兵士",
      "tw": "骷髏士兵"
    },
    "bio": {
      "ko": "명령을 기다리는 해골 병사. 뼈만 남았어도 검을 놓지 않고 묵묵히 싸운다.",
      "en": "A skeleton soldier awaiting orders. Though only bones remain, he never drops his sword and fights on in silence.",
      "ja": "命令を待つ骸骨の兵士。骨だけになっても剣を離さず、黙々と戦う。",
      "tw": "靜候命令的骷髏士兵，即使只剩白骨也不放下劍，默默戰鬥。"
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
    "owned": false,
    "level": 1,
    "power": 13400,
    "seed": 39,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_40.webp",
    "cardArt": "assets/heroes/sd/char_40.webp",
    "sdSprite": "assets/heroes/sd/char_40.webp",
    "names": {
      "ko": "박쥐",
      "en": "Bat",
      "ja": "蝙蝠",
      "tw": "蝙蝠"
    },
    "short": {
      "ko": "박쥐",
      "en": "Bat",
      "ja": "蝙蝠",
      "tw": "蝙蝠"
    },
    "bio": {
      "ko": "동굴 속을 노니는 보랏빛 박쥐. 초음파로 사각지대를 읽으며 날카롭게 내려꽂는다.",
      "en": "A violet bat that darts through caves. It reads blind spots by echolocation and dives in with sharp fangs.",
      "ja": "洞窟を飛び回る紫の蝙蝠。超音波で死角を読み、鋭く急降下する。",
      "tw": "在洞窟中穿梭的紫色蝙蝠，以超音波掌握死角，銳利俯衝而下。"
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
    "owned": false,
    "level": 1,
    "power": 13030,
    "seed": 40,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_41.webp",
    "cardArt": "assets/heroes/sd/char_41.webp",
    "sdSprite": "assets/heroes/sd/char_41.webp",
    "names": {
      "ko": "거미",
      "en": "Spider",
      "ja": "蜘蛛",
      "tw": "蜘蛛"
    },
    "short": {
      "ko": "거미",
      "en": "Spider",
      "ja": "蜘蛛",
      "tw": "蜘蛛"
    },
    "bio": {
      "ko": "여덟 다리를 능숙하게 놀리는 거미. 끈적한 거미줄로 적을 묶고 틈을 노린다.",
      "en": "A spider that works all eight legs with ease. Sticky threads bind her prey before she strikes the opening.",
      "ja": "八本足を器用に動かす蜘蛛。粘つく糸で敵を縛り、隙を突く。",
      "tw": "靈活運用八足的蜘蛛，以黏絲纏住敵人再伺機出手。"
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
    "owned": false,
    "level": 1,
    "power": 8660,
    "seed": 41,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_42.webp",
    "cardArt": "assets/heroes/sd/char_42.webp",
    "sdSprite": "assets/heroes/sd/char_42.webp",
    "names": {
      "ko": "눈알 요괴",
      "en": "Eyeball Yokai",
      "ja": "目玉お化け",
      "tw": "眼球妖怪"
    },
    "short": {
      "ko": "눈알 요괴",
      "en": "Eyeball Yokai",
      "ja": "目玉お化け",
      "tw": "眼球妖怪"
    },
    "bio": {
      "ko": "빙글빙글 도는 눈알 요괴. 상대를 뚫어지게 바라보며 기를 빼앗는다.",
      "en": "An eyeball yokai that rolls about wildly. Staring unblinking, it drains the spirit right out of its foes.",
      "ja": "くるくる回る目玉お化け。じっと見つめて相手の気力を吸い取る。",
      "tw": "滴溜溜轉的眼球妖怪，目不轉睛地盯著人，吸走對方的氣力。"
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
    "owned": false,
    "level": 1,
    "power": 8290,
    "seed": 42,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_43.webp",
    "cardArt": "assets/heroes/sd/char_43.webp",
    "sdSprite": "assets/heroes/sd/char_43.webp",
    "names": {
      "ko": "벽 요괴",
      "en": "Wall Yokai",
      "ja": "壁お化け",
      "tw": "牆壁妖怪"
    },
    "short": {
      "ko": "벽 요괴",
      "en": "Wall Yokai",
      "ja": "壁お化け",
      "tw": "牆壁妖怪"
    },
    "bio": {
      "ko": "오래된 벽에서 깨어난 벽 요괴. 묵직한 벽면으로 적의 길을 막아 세운다.",
      "en": "A wall yokai awakened from an old plaster wall. Its heavy frame stands firm and blocks the enemy's path.",
      "ja": "古い壁から目覚めた壁お化け。重い壁面で敵の行く手を遮る。",
      "tw": "從古老牆壁甦醒的牆壁妖怪，以厚重牆面擋住敵人去路。"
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
    "owned": false,
    "level": 1,
    "power": 11920,
    "seed": 43,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_44.webp",
    "cardArt": "assets/heroes/sd/char_44.webp",
    "sdSprite": "assets/heroes/sd/char_44.webp",
    "names": {
      "ko": "짚신 요괴",
      "en": "Straw Sandal Yokai",
      "ja": "草鞋お化け",
      "tw": "草鞋妖怪"
    },
    "short": {
      "ko": "짚신 요괴",
      "en": "Straw Sandal Yokai",
      "ja": "草鞋お化け",
      "tw": "草鞋妖怪"
    },
    "bio": {
      "ko": "신발 한 짝이 깨어난 짚신 요괴. 날쌔게 달려가 필요한 곳에 쏙 나타난다.",
      "en": "A straw sandal yokai come to life. It dashes about so fast it pops up wherever it is needed most.",
      "ja": "片方の草鞋が目覚めた草鞋お化け。素早く駆け回り、必要な場所にひょっこり現れる。",
      "tw": "由一隻草鞋甦醒而成的草鞋妖怪，跑得飛快，總在需要的地方冒出來。"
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
    "owned": false,
    "level": 1,
    "power": 11550,
    "seed": 44,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_45.webp",
    "cardArt": "assets/heroes/sd/char_45.webp",
    "sdSprite": "assets/heroes/sd/char_45.webp",
    "names": {
      "ko": "거울 요괴",
      "en": "Mirror Yokai",
      "ja": "鏡お化け",
      "tw": "鏡子妖怪"
    },
    "short": {
      "ko": "거울 요괴",
      "en": "Mirror Yokai",
      "ja": "鏡お化け",
      "tw": "鏡子妖怪"
    },
    "bio": {
      "ko": "보는 이를 비추는 거울 요괴. 상대의 모습을 거울 속에 비춰 혼란을 일으킨다.",
      "en": "A mirror yokai who reflects whoever gazes into it. Catching a foe's image in her glass leaves them dazed.",
      "ja": "見る者を映す鏡お化け。相手の姿を鏡に映し、戸惑わせる。",
      "tw": "映照觀看者的鏡子妖怪，將對方身影映入鏡中使其困惑。"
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
    "owned": false,
    "level": 1,
    "power": 11180,
    "seed": 45,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_46.webp",
    "cardArt": "assets/heroes/sd/char_46.webp",
    "sdSprite": "assets/heroes/sd/char_46.webp",
    "names": {
      "ko": "북 요괴",
      "en": "Drum Yokai",
      "ja": "太鼓お化け",
      "tw": "鼓妖怪"
    },
    "short": {
      "ko": "북 요괴",
      "en": "Drum Yokai",
      "ja": "太鼓お化け",
      "tw": "鼓妖怪"
    },
    "bio": {
      "ko": "둥둥 울리는 북 요괴. 힘찬 북소리로 아군의 사기를 한껏 끌어올린다.",
      "en": "A drum yokai that booms with every beat. Its thunderous rhythm lifts his allies' fighting spirit sky-high.",
      "ja": "どんどん響く太鼓お化け。力強い太鼓の音で仲間の士気を大いに高める。",
      "tw": "咚咚作響的鼓妖怪，以有力的鼓聲大大提振同伴士氣。"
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
    "level": 39,
    "power": 19800,
    "seed": 46,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_47.webp",
    "cardArt": "assets/heroes/sd/char_47.webp",
    "sdSprite": "assets/heroes/sd/char_47.webp",
    "names": {
      "ko": "곰 전사",
      "en": "Bear Warrior",
      "ja": "熊の戦士",
      "tw": "熊戰士"
    },
    "short": {
      "ko": "곰 전사",
      "en": "Bear Warrior",
      "ja": "熊の戦士",
      "tw": "熊戰士"
    },
    "bio": {
      "ko": "묵직한 곰 전사. 커다란 몸집으로 앞장서서 아군을 가리고 묵직하게 내려친다.",
      "en": "A hefty bear warrior. His massive frame takes the front line, shielding his allies and crashing down hard.",
      "ja": "どっしり構えた熊の戦士。大きな体で先頭に立ち仲間をかばい、重く叩きつける。",
      "tw": "壯碩的熊戰士，以龐大身軀站在最前線掩護同伴，重重一擊。"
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
    "owned": false,
    "level": 1,
    "power": 14440,
    "seed": 47,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_48.webp",
    "cardArt": "assets/heroes/sd/char_48.webp",
    "sdSprite": "assets/heroes/sd/char_48.webp",
    "names": {
      "ko": "늑대 사냥꾼",
      "en": "Wolf Hunter",
      "ja": "狼の狩人",
      "tw": "狼獵人"
    },
    "short": {
      "ko": "늑대 사냥꾼",
      "en": "Wolf Hunter",
      "ja": "狼の狩人",
      "tw": "狼獵人"
    },
    "bio": {
      "ko": "달빛 아래 늑대와 함께 달리는 사냥꾼. 바람을 가로지르는 화살로 멀리서 적을 노린다.",
      "en": "A hunter who runs with wolves under the moonlight. His wind-splitting arrows strike from far away.",
      "ja": "月明かりの下、狼と駆ける狩人。風を切る矢で遠くから敵を狙う。",
      "tw": "在月光下與狼同奔的獵人，以破風之箭自遠處狙擊敵人。"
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
    "owned": false,
    "level": 1,
    "power": 10070,
    "seed": 48,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_49.webp",
    "cardArt": "assets/heroes/sd/char_49.webp",
    "sdSprite": "assets/heroes/sd/char_49.webp",
    "names": {
      "ko": "호랑이 무술가",
      "en": "Tiger Martial Artist",
      "ja": "虎の武術家",
      "tw": "老虎武術家"
    },
    "short": {
      "ko": "호랑이 무술가",
      "en": "Tiger Martial Artist",
      "ja": "虎の武術家",
      "tw": "老虎武術家"
    },
    "bio": {
      "ko": "호랑이의 발톱을 닮은 권법가. 묵직한 주먹과 민첩한 발놀림으로 상대를 몰아붙인다.",
      "en": "A tiger-like martial artist. Heavy fists and nimble footwork press his opponent relentlessly.",
      "ja": "虎の爪を思わせる拳法家。重い拳と素早い足さばきで相手を追い詰める。",
      "tw": "如虎爪般的拳法家，以沉重拳頭和敏捷步法逼退對手。"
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
    "level": 35,
    "power": 18100,
    "seed": 49,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_50.webp",
    "cardArt": "assets/heroes/sd/char_50.webp",
    "sdSprite": "assets/heroes/sd/char_50.webp",
    "names": {
      "ko": "판다 승려",
      "en": "Panda Monk",
      "ja": "パンダの僧侶",
      "tw": "熊貓僧人"
    },
    "short": {
      "ko": "판다 승려",
      "en": "Panda Monk",
      "ja": "パンダの僧侶",
      "tw": "熊貓僧人"
    },
    "bio": {
      "ko": "느긋한 판다 승려. 둥글둥글한 미소로 아군의 마음을 편안하게 하고 상처를 어루만진다.",
      "en": "A laid-back panda monk. His round smile puts allies at ease and soothes their pain.",
      "ja": "のんびりしたパンダの僧侶。丸い笑顔で仲間の心を和ませ、傷をいたわる。",
      "tw": "悠閒的熊貓僧人，以圓滾滾的笑容安撫同伴心情、照料傷口。"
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
    "owned": false,
    "level": 1,
    "power": 9330,
    "seed": 50,
    "artMode": "sd",
    "portrait": "assets/heroes/sd/char_51.webp",
    "cardArt": "assets/heroes/sd/char_51.webp",
    "sdSprite": "assets/heroes/sd/char_51.webp",
    "names": {
      "ko": "코끼리 상인",
      "en": "Elephant Merchant",
      "ja": "象の商人",
      "tw": "大象商人"
    },
    "short": {
      "ko": "코끼리 상인",
      "en": "Elephant Merchant",
      "ja": "象の商人",
      "tw": "大象商人"
    },
    "bio": {
      "ko": "큰 등짐을 진 코끼리 상인. 코끼리 특유의 힘과 넉넉한 마음으로 짐을 나눠 든다.",
      "en": "An elephant merchant hauling a great pack. His mighty trunk and generous heart carry more than his share of the load.",
      "ja": "大きな荷を背負う象の商人。象の力と広い心で、仲間の荷物まで持ち上げる。",
      "tw": "背著大行囊的大象商人，以大象的力量與寬厚心胸替同伴分擔負重。"
    }
  }
];

  global.VELDRIN_HERO_DATA = HEROES;
})(window);
