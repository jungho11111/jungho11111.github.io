/* ═══════════════════════════════════════════════════════════════
   VELDRIN KNIGHTS — Active Skill 1 & 2 data for all 51 heroes
   • Every hero has two archetype-matched active skills with a
     4-locale name (ko / en / ja / tw) and cooldown.
   • Effect descriptions are composed from role templates + element
     words; the six featured heroes carry hand-written 4-locale
     descriptions. ZERO Korean text leaks into en / ja / tw.
   ═══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  var EL = {
    fire:  { ko: '불',   en: 'Flame', ja: '炎',   tw: '火焰' },
    water: { ko: '물',   en: 'Water', ja: '水',   tw: '水' },
    wind:  { ko: '바람', en: 'Wind',  ja: '風',   tw: '風' },
    light: { ko: '빛',   en: 'Light', ja: '光',   tw: '光' },
    dark:  { ko: '어둠', en: 'Dark',  ja: '闇',   tw: '暗' }
  };

  var DESC = {
    attacker: {
      s1: {
        ko: '{el} 기운을 칼날에 실어 적 하나를 강하게 벤다. 공격력 180%의 {el} 피해.',
        en: 'Channels {el} energy into the blade and strikes one foe for 180% ATK as {el} damage.',
        ja: '{el}の力を刃に宿し、敵1体を強く斬る。攻撃力180%の{el}ダメージ。',
        tw: '將{el}之力注入刃中，對單一敵人造成攻擊力180%的{el}傷害。'
      },
      s2: {
        ko: '힘을 모아 {el}의 파동을 방출해 넓은 범위의 적에게 큰 피해를 준다. 공격력 260%의 {el} 피해.',
        en: 'Gathers power and releases a wave of {el}, dealing 260% ATK as {el} damage to enemies in a wide area.',
        ja: '力を溜めて{el}の波動を放ち、広範囲の敵に大ダメージを与える。攻撃力260%の{el}ダメージ。',
        tw: '凝聚力量釋放{el}波動，對廣範圍敵人造成攻擊力260%的{el}傷害。'
      }
    },
    tank: {
      s1: {
        ko: '몸을 낮추고 앞으로 나서 적의 시선을 끈다. 잠시 받는 피해 30% 감소.',
        en: 'Steps forward and draws enemy attention, reducing damage taken by 30% for a short time.',
        ja: '身を低くして前に出て敵の注意を引きつける。しばらく受けるダメージを30%軽減。',
        tw: '壓低身軀挺身而出吸引敵人注意，短時間內所受傷害減少30%。'
      },
      s2: {
        ko: '{el} 기운으로 단단한 방벽을 세워 아군을 지킨다. 아군 전체 받는 피해 15% 감소.',
        en: 'Raises a sturdy barrier of {el} to shield the team, reducing damage taken by all allies by 15%.',
        ja: '{el}の力で堅固な障壁を築き味方を守る。味方全体の受けるダメージを15%軽減。',
        tw: '以{el}之力立起堅固屏障守護友方，全體友方所受傷害減少15%。'
      }
    },
    healer: {
      s1: {
        ko: '상처 입은 아군 하나를 정성껏 돌본다. 최대 체력의 20% 회복.',
        en: 'Gently tends to one wounded ally, restoring 20% of their max HP.',
        ja: '傷ついた味方1体を丁寧に手当てする。最大HPの20%回復。',
        tw: '細心照料一名受傷友方，回復其最大生命20%。'
      },
      s2: {
        ko: '{el}의 온기를 퍼뜨려 아군 전체를 회복한다. 최대 체력의 12% 회복.',
        en: 'Spreads the warmth of {el} to heal all allies for 12% of their max HP.',
        ja: '{el}のぬくもりを広げ、味方全体のHPを最大HPの12%回復する。',
        tw: '散播{el}的溫暖回復全體友方，回復最大生命12%。'
      }
    },
    mage: {
      s1: {
        ko: '{el} 마력을 폭발시켜 적 전체를 휩쓴다. 공격력 150%의 {el} 피해.',
        en: 'Detonates {el} mana across the field, dealing 150% ATK as {el} damage to all foes.',
        ja: '{el}の魔力を爆発させ敵全体を薙ぎ払う。攻撃力150%の{el}ダメージ。',
        tw: '引爆{el}魔力席捲全體敵人，造成攻擊力150%的{el}傷害。'
      },
      s2: {
        ko: '거대한 {el} 마법진을 그려 적진에 큰 피해를 퍼붓는다. 공격력 290%의 {el} 피해.',
        en: 'Draws a grand {el} magic circle and unleashes 290% ATK as {el} damage on the enemy front.',
        ja: '巨大な{el}の魔法陣を描き、敵陣に大ダメージを与える。攻撃力290%の{el}ダメージ。',
        tw: '繪出巨大的{el}魔法陣，對敵陣造成攻擊力290%的{el}傷害。'
      }
    },
    support: {
      s1: {
        ko: '아군에게 {el}의 가호를 나눠 준다. 공격력 25% 증가, 2턴 지속.',
        en: 'Shares the blessing of {el} with allies, raising ATK by 25% for 2 turns.',
        ja: '味方に{el}の加護を分け与える。攻撃力25%アップ、2ターン持続。',
        tw: '將{el}的庇佑分給友方，攻擊力提升25%，持續2回合。'
      },
      s2: {
        ko: '전장의 흐름을 바꾸는 지휘로 아군 전체의 행동 준비를 앞당긴다. 행동 게이지 20% 회복.',
        en: 'Turns the tide with a rallying call, filling the action gauges of all allies by 20%.',
        ja: '戦況を変える采配で味方全体の行動準備を早める。行動ゲージ20%回復。',
        tw: '以扭轉戰局的指揮加快全體友方行動準備，行動計量回復20%。'
      }
    },
    assassin: {
      s1: {
        ko: '빈틈을 노려 치명적인 일격을 꽂는다. 공격력 200%의 {el} 피해, 치명타 확률 증가.',
        en: 'Exploits an opening for a deadly strike, dealing 200% ATK as {el} damage with boosted crit chance.',
        ja: '隙を突いて致命的な一撃を放つ。攻撃力200%の{el}ダメージ、会心率上昇。',
        tw: '瞄準破綻刺出致命一擊，造成攻擊力200%的{el}傷害並提升暴擊率。'
      },
      s2: {
        ko: '그림자에 몸을 숨긴 뒤 적의 급소를 노린다. 공격력 270%의 {el} 피해.',
        en: 'Melts into the shadows before going for the throat, dealing 270% ATK as {el} damage.',
        ja: '影に身を隠してから敵の急所を狙う。攻撃力270%の{el}ダメージ。',
        tw: '隱入暗影後直取敵人要害，造成攻擊力270%的{el}傷害。'
      }
    },
    archer: {
      s1: {
        ko: '바람을 가르는 정확한 사격으로 적 하나를 꿰뚫는다. 공격력 175%의 {el} 피해.',
        en: 'Looses a precise shot that pierces one foe for 175% ATK as {el} damage.',
        ja: '風を切る正確な射撃で敵1体を貫く。攻撃力175%の{el}ダメージ。',
        tw: '以破風的精準射擊貫穿單一敵人，造成攻擊力175%的{el}傷害。'
      },
      s2: {
        ko: '화살을 연달아 퍼부어 여러 적을 노린다. 공격력 90%의 {el} 피해 3회.',
        en: 'Looses a rapid volley at several foes, dealing 3 hits of 90% ATK as {el} damage.',
        ja: '矢を立て続けに放ち複数の敵を狙う。攻撃力90%の{el}ダメージ×3回。',
        tw: '連續射出箭矢攻擊多名敵人，造成3次攻擊力90%的{el}傷害。'
      }
    }
  };

  var NAMES = {
    char_01: { cd: [15, 27], n: { ko: ['들판의 일격', '풍작 내려찍기'], en: ['Field Strike', 'Harvest Smash'], ja: ['畑の一撃', '豊作叩き落とし'], tw: ['田野一擊', '豐收重擊'] } },
    char_02: { cd: [17, 28], n: { ko: ['마을의 축복', '햇살의 노래'], en: ['Village Blessing', 'Sunlight Song'], ja: ['村の祝福', '陽だまりの歌'], tw: ['村莊祝福', '陽光之歌'] } },
    char_03: { cd: [15, 27], n: { ko: ['바람 가르기', '유랑 오의·천풍'], en: ['Wind Cleave', 'Wandering Art: Sky Gale'], ja: ['風切り', '流浪の奥義・天風'], tw: ['風斬', '流浪奧義・天風'] } },
    char_04: { cd: [17, 29], n: { ko: ['방울 정화', '신궁의 가호'], en: ['Bell Purification', 'Shrine Blessing'], ja: ['鈴の祓い', '神宮の加護'], tw: ['鈴音淨化', '神宮庇佑'] } },
    char_05: { cd: [15, 27], n: { ko: ['그림자 일도', '무음 참격'], en: ['Shadow Blade', 'Silent Slash'], ja: ['影一閃', '無音の斬撃'], tw: ['影之一閃', '無聲斬擊'] } },
    yukihime: { cd: [17, 30], n: { ko: ['여우불 연무', '빙설 구미호 강림'], en: ['Foxfire Dance', 'Frost Nine-Tails Descends'], ja: ['狐火の演舞', '氷雪の九尾降臨'], tw: ['狐火演舞', '冰雪九尾降臨'] } },
    char_07: { cd: [16, 28], n: { ko: ['시바 돌진', '충견의 일격'], en: ['Shiba Rush', 'Loyal Fang Strike'], ja: ['柴犬突進', '忠犬の牙撃'], tw: ['柴犬突進', '忠犬牙擊'] } },
    char_08: { cd: [15, 27], n: { ko: ['살금 발톱', '달빛 소매치기'], en: ['Prowling Claw', 'Moonlit Swipe'], ja: ['忍び爪', '月光スリ'], tw: ['潛行貓爪', '月光扒手'] } },
    char_09: { cd: [13, 25], n: { ko: ['폴짝 화살', '당근 연사'], en: ['Hopshot', 'Carrot Volley'], ja: ['跳ね矢', '人参連射'], tw: ['跳躍箭', '胡蘿蔔連射'] } },
    char_10: { cd: [17, 26], n: { ko: ['덤 정찰', '항아리 행상'], en: ['Bargain Scout', 'Jar Peddling'], ja: ['値引き偵察', '壺の旅商'], tw: ['議價偵察', '陶罐旅商'] } },
    char_11: { cd: [18, 30], n: { ko: ['아기 여우불', '꼬리 불꽃'], en: ['Baby Foxfire', 'Tail Blaze'], ja: ['仔狐火', '尻尾の炎'], tw: ['幼狐火', '尾巴火焰'] } },
    char_12: { cd: [17, 26], n: { ko: ['등껍질 방패', '강물 휘감기'], en: ['Shell Guard', 'River Coil'], ja: ['甲羅の盾', '川巻き'], tw: ['龜甲盾', '河水纏繞'] } },
    char_13: { cd: [16, 27], n: { ko: ['쇠몽둥이', '오니의 함성'], en: ['Iron Club', 'Oni Roar'], ja: ['金棒振り', '鬼の叫び'], tw: ['鐵棒揮擊', '鬼之咆哮'] } },
    char_14: { cd: [18, 31], n: { ko: ['우산 베기', '습기 장막'], en: ['Umbrella Slash', 'Damp Curtain'], ja: ['傘斬り', '湿気の幕'], tw: ['唐傘斬', '濕氣帷幕'] } },
    char_15: { cd: [19, 31], n: { ko: ['도깨비불', '등불 폭발'], en: ['Will-o-Wisp', 'Lantern Burst'], ja: ['鬼火', '提灯爆発'], tw: ['鬼火', '燈籠爆裂'] } },
    char_16: { cd: [17, 27], n: { ko: ['배 통통', '변신 수호'], en: ['Belly Bounce', 'Shapeshift Guard'], ja: ['腹鼓', '化け狸の守り'], tw: ['肚皮彈跳', '變身守護'] } },
    char_17: { cd: [16, 28], n: { ko: ['돌진 엄니', '산불 들이받기'], en: ['Charging Tusks', 'Wildfire Ram'], ja: ['突進の牙', '山火の突撃'], tw: ['衝鋒獠牙', '山火猛撞'] } },
    char_18: { cd: [18, 29], n: { ko: ['뿔의 축복', '숲의 생명'], en: ['Antler Blessing', 'Forest Vitality'], ja: ['角の祝福', '森の生命'], tw: ['鹿角祝福', '森林生命'] } },
    char_19: { cd: [15, 27], n: { ko: ['연속 권법', '구름 봉술'], en: ['Rapid Fist', 'Cloud Staff'], ja: ['連続拳法', '雲の棒術'], tw: ['連環拳法', '雲棒術'] } },
    char_20: { cd: [18, 27], n: { ko: ['묵언 호흡', '연못 만다라'], en: ['Silent Breath', 'Pond Mandala'], ja: ['黙想の呼吸', '池の曼荼羅'], tw: ['靜默吐納', '池塘曼荼羅'] } },
    char_21: { cd: [15, 28], n: { ko: ['갉아먹기', '쥐구멍 잠행'], en: ['Gnaw', 'Rat Hole Stealth'], ja: ['かじりつき', '鼠穴潜行'], tw: ['啃咬', '鼠洞潛行'] } },
    char_22: { cd: [13, 26], n: { ko: ['짹짹 화살', '떼 지어 쏘기'], en: ['Chirp Arrow', 'Flock Volley'], ja: ['ちゅん箭', '群れ撃ち'], tw: ['啾啾箭', '群雀齊射'] } },
    char_23: { cd: [17, 31], n: { ko: ['지혜의 눈', '달빛 마도서'], en: ['Eye of Wisdom', 'Moonlit Grimoire'], ja: ['知恵の眼', '月光の魔導書'], tw: ['智慧之眼', '月光魔典'] } },
    char_24: { cd: [15, 28], n: { ko: ['물보라 창', '폭포 승천'], en: ['Splash Spear', 'Waterfall Ascension'], ja: ['水しぶきの槍', '滝登り'], tw: ['水花長槍', '瀑布躍升'] } },
    char_25: { cd: [17, 27], n: { ko: ['여덟 손 칼질', '지글지글 냄비'], en: ['Eight-Arm Slicing', 'Sizzling Pot'], ja: ['八本包丁', 'ぐつぐつ鍋'], tw: ['八手刀工', '滋滋熱鍋'] } },
    char_26: { cd: [18, 26], n: { ko: ['집게 막기', '단단한 껍질'], en: ['Claw Parry', 'Hard Shell'], ja: ['鋏受け', '硬い甲羅'], tw: ['蟹鉗格擋', '堅硬蟹殼'] } },
    char_27: { cd: [17, 31], n: { ko: ['꽃잎 폭풍', '만개 오의'], en: ['Petal Storm', 'Full Bloom Art'], ja: ['花びらの嵐', '満開の奥義'], tw: ['花瓣風暴', '盛開奧義'] } },
    char_28: { cd: [16, 28], n: { ko: ['대나무 치유', '대숲 바람'], en: ['Bamboo Healing', 'Bamboo Grove Breeze'], ja: ['竹の癒し', '竹林の風'], tw: ['竹之治癒', '竹林之風'] } },
    char_29: { cd: [17, 27], n: { ko: ['암석 갑옷', '대지의 포옹'], en: ['Stone Armor', 'Earth Embrace'], ja: ['岩石の鎧', '大地の抱擁'], tw: ['岩石鎧甲', '大地擁抱'] } },
    char_30: { cd: [18, 30], n: { ko: ['작열 화염', '홍련 폭발'], en: ['Scorching Flame', 'Crimson Lotus Burst'], ja: ['灼熱の炎', '紅蓮爆発'], tw: ['灼熱火焰', '紅蓮爆裂'] } },
    char_31: { cd: [17, 29], n: { ko: ['맑은 물방울', '샘물 세례'], en: ['Clear Droplet', 'Spring Baptism'], ja: ['澄んだ雫', '泉の洗礼'], tw: ['清澈水珠', '泉水洗禮'] } },
    char_32: { cd: [16, 27], n: { ko: ['담금질 망치', '불똥 폭격'], en: ['Tempered Hammer', 'Spark Barrage'], ja: ['焼き入れ槌', '火の粉爆撃'], tw: ['淬火鐵鎚', '火星轟炸'] } },
    char_33: { cd: [16, 29], n: { ko: ['약초 붕대', '봄나물 향기'], en: ['Herbal Bandage', 'Spring Herb Aroma'], ja: ['薬草包帯', '若草の香り'], tw: ['藥草繃帶', '春草芬芳'] } },
    char_34: { cd: [15, 27], n: { ko: ['작살 던지기', '큰물망'], en: ['Harpoon Throw', 'Great Net Toss'], ja: ['銛投げ', '大網投げ'], tw: ['魚叉投擲', '大網拋擲'] } },
    char_35: { cd: [18, 27], n: { ko: ['대패 손질', '튼튼한 들보'], en: ['Plane Stroke', 'Sturdy Beam'], ja: ['鉋がけ', '丈夫な梁'], tw: ['刨刀修整', '堅固橫樑'] } },
    char_36: { cd: [17, 26], n: { ko: ['골동품 감정', '유랑 수레'], en: ['Antique Appraisal', 'Wandering Cart'], ja: ['骨董品の目利き', '旅の荷車'], tw: ['古董鑑定', '旅商貨車'] } },
    char_37: { cd: [18, 27], n: { ko: ['말랑 몸통', '끈적 덮치기'], en: ['Squishy Body', 'Sticky Smother'], ja: ['ぷるぷる体', 'ねばつき覆い'], tw: ['軟綿身軀', '黏稠覆蓋'] } },
    char_38: { cd: [16, 28], n: { ko: ['몽둥이 약탈', '약탈 무리'], en: ['Club Raid', 'Raiding Pack'], ja: ['棍棒略奪', '略奪の群れ'], tw: ['棍棒掠奪', '掠奪群襲'] } },
    char_39: { cd: [16, 28], n: { ko: ['녹슨 뼈칼', '뼈 부대'], en: ['Rusty Bone Blade', 'Bone Battalion'], ja: ['錆びた骨刀', '骨の部隊'], tw: ['生鏽骨刀', '骨骸部隊'] } },
    char_40: { cd: [16, 28], n: { ko: ['초음파 소용돌이', '핏빛 한입'], en: ['Sonar Swirl', 'Blood Bite'], ja: ['超音波渦', '血の一噛み'], tw: ['超音波漩渦', '血染一咬'] } },
    char_41: { cd: [15, 27], n: { ko: ['끈끈한 실줄', '독니 습격'], en: ['Sticky Silk', 'Venom Fang Raid'], ja: ['粘つく糸', '毒牙の襲撃'], tw: ['黏稠蛛絲', '毒牙突襲'] } },
    char_42: { cd: [19, 30], n: { ko: ['빤히 응시', '혼란의 눈빛'], en: ['Piercing Gaze', 'Bewildering Glare'], ja: ['じっと見つめ', '混乱の眼差し'], tw: ['緊緊凝視', '混亂目光'] } },
    char_43: { cd: [18, 27], n: { ko: ['벽 밀치기', '미끄러운 벽면'], en: ['Wall Slam', 'Slippery Wall'], ja: ['壁押し', 'ぬるぬるの壁'], tw: ['牆壁推擠', '滑溜牆面'] } },
    char_44: { cd: [18, 26], n: { ko: ['짚신 걷어차기', '밤길 인도'], en: ['Sandal Kick', 'Night Path Guide'], ja: ['草鞋蹴り', '夜道の案内'], tw: ['草鞋踢擊', '夜路引導'] } },
    char_45: { cd: [19, 31], n: { ko: ['비춤 광선', '또 다른 나'], en: ['Reflection Beam', 'Other Self'], ja: ['映し光線', 'もう一人の自分'], tw: ['映照光線', '另一個自己'] } },
    char_46: { cd: [17, 27], n: { ko: ['둥둥 북소리', '축제 북가락'], en: ['Booming Drum', 'Festival Beat'], ja: ['ドンドン太鼓', '祭りの鼓動'], tw: ['咚咚鼓聲', '祭典鼓韻'] } },
    char_47: { cd: [17, 26], n: { ko: ['곰발바닥', '포효 수호'], en: ['Bear Swipe', 'Roaring Guard'], ja: ['熊の一撃', '咆哮の守り'], tw: ['熊掌揮擊', '咆哮守護'] } },
    char_48: { cd: [14, 26], n: { ko: ['이빨 화살', '늑대 떼 사냥'], en: ['Fang Arrow', 'Wolf Pack Hunt'], ja: ['牙の矢', '狼群狩り'], tw: ['獠牙箭', '狼群狩獵'] } },
    char_49: { cd: [15, 27], n: { ko: ['호권 일격', '맹호 강림'], en: ['Tiger Fist', 'Fierce Tiger Descends'], ja: ['虎拳一撃', '猛虎降臨'], tw: ['虎拳一擊', '猛虎降臨'] } },
    char_50: { cd: [18, 30], n: { ko: ['대나무 차 한 잔', '판다 합장'], en: ['Bamboo Tea', 'Panda Prayer'], ja: ['竹茶一杯', 'パンダ合掌'], tw: ['竹茶一杯', '熊貓合十'] } },
    char_51: { cd: [17, 27], n: { ko: ['코 풍선', '우직한 등짐'], en: ['Trunk Gust', 'Steadfast Pack'], ja: ['鼻風', 'どっしり荷'], tw: ['象鼻吹風', '沉穩重負'] } }
  };

  /* Hand-written 4-locale descriptions for the 6 featured portrait heroes. */
  var CUSTOM = {
    char_01: {
      s1: {
        ko: '단단한 걸음으로 파고들어 호미 끝을 적 하나에게 내리친다. 공격력 185%의 바람 피해.',
        en: 'Charges in with field-hardened footing and brings his hoe down on one foe for 185% ATK as Wind damage.',
        ja: '畑仕込みの踏み込みで敵1体に鋤先を振り下ろす。攻撃力185%の風ダメージ。',
        tw: '以農田鍛鍊的步伐逼近，用鋤頭劈向單一敵人，造成攻擊力185%的風屬性傷害。'
      },
      s2: {
        ko: '온 힘을 모아 곡괭이를 내려찍어 주변 적들을 쓰러뜨린다. 공격력 260%의 바람 피해, 확률적으로 기절.',
        en: 'Puts his whole weight behind a mighty swing that knocks down nearby foes for 260% ATK as Wind damage, with a chance to stun.',
        ja: '全体重を乗せて振り下ろし、周囲の敵をなぎ倒す。攻撃力260%の風ダメージ、確率で気絶。',
        tw: '傾盡全力揮下農具，擊倒周圍敵人，造成攻擊力260%的風屬性傷害，機率使其暈眩。'
      }
    },
    char_02: {
      s1: {
        ko: '마을 사람들을 지켜온 따뜻한 기도로 아군 하나의 체력을 회복한다. 최대 체력의 22% 회복.',
        en: 'Warm prayers that have guarded her village restore one ally for 22% of their max HP.',
        ja: '村を見守ってきた温かな祈りで味方1体のHPを最大HPの22%回復する。',
        tw: '以守護村莊的溫暖祈禱，回復一名友方相當於最大生命22%的生命。'
      },
      s2: {
        ko: '흥겨운 노래로 아군 전체의 체력을 회복하고 빛의 가호를 더한다. 최대 체력의 14% 회복.',
        en: 'A cheerful song heals all allies for 14% of their max HP and grants a Light blessing.',
        ja: '陽気な歌で味方全体のHPを最大HPの14%回復し、光の加護を付与する。',
        tw: '以輕快的歌聲回復全體友方相當於最大生命14%的生命，並附加光之庇佑。'
      }
    },
    char_03: {
      s1: {
        ko: '칼바람처럼 빠르게 베고 지나간다. 공격력 190%의 바람 피해.',
        en: 'Slices past like a blade of wind for 190% ATK as Wind damage.',
        ja: '風のように駆け抜けて斬りつける。攻撃力190%の風ダメージ。',
        tw: '如勁風般掠過並斬擊，造成攻擊力190%的風屬性傷害。'
      },
      s2: {
        ko: '수년간 떠돌며 갈고닦은 오의로 회오리바람을 일으킨다. 공격력 280%의 바람 피해.',
        en: 'Unleashes the secret technique honed over years of wandering, raising a whirlwind for 280% ATK as Wind damage.',
        ja: '長年の流浪で磨いた奥義で旋風を巻き起こす。攻撃力280%の風ダメージ。',
        tw: '施展多年流浪磨練的奧義掀起旋風，造成攻擊力280%的風屬性傷害。'
      }
    },
    char_04: {
      s1: {
        ko: '신성한 방울을 흔들어 사악한 기운을 씻어낸다. 아군 하나의 체력을 20% 회복하고 약화 효과를 제거.',
        en: 'Rings her sacred bell to wash away evil, healing one ally for 20% of their max HP and cleansing debuffs.',
        ja: '神聖な鈴を鳴らして邪気を祓う。味方1体のHPを20%回復し、弱体効果を解除。',
        tw: '搖響神聖鈴鐺滌淨邪氣，回復一名友方20%生命並解除弱化效果。'
      },
      s2: {
        ko: '무녀의 기도로 아군 전체를 감싸 15% 회복하고 받는 피해를 잠시 줄인다.',
        en: 'Her miko prayer wraps all allies, healing 15% of max HP and briefly reducing damage taken.',
        ja: '巫女の祈りで味方全体を包み、15%回復して受けるダメージをしばらく軽減する。',
        tw: '以巫女祈禱包覆全體友方，回復15%生命並短暫減少所受傷害。'
      }
    },
    char_05: {
      s1: {
        ko: '그림자 속에서 단 한 번의 일격을 꽂는다. 공격력 210%의 어둠 피해.',
        en: 'Darts out of the shadows for a single lethal cut, dealing 210% ATK as Dark damage.',
        ja: '影から一閃を繰り出す。攻撃力210%の闇ダメージ。',
        tw: '自暗影中刺出致命一擊，造成攻擊力210%的暗屬性傷害。'
      },
      s2: {
        ko: '소리도 없이 적의 급소를 노려 연속 참격을 가한다. 공격력 150%의 어둠 피해 2회.',
        en: 'Silently strikes a foe twice at its vitals, dealing 150% ATK as Dark damage per hit.',
        ja: '音もなく急所を狙い連続斬撃を加える。攻撃力150%の闇ダメージ×2回。',
        tw: '悄無聲息地連斬要害兩次，每次造成攻擊力150%的暗屬性傷害。'
      }
    },
    yukihime: {
      s1: {
        ko: '도깨비불을 춤추듯 흩뿌려 적 전체를 태운다. 공격력 130%의 불 피해, 2턴 화상.',
        en: 'Scatters foxfire like dancing petals, burning all foes for 130% ATK as Flame damage with a 2-turn burn.',
        ja: '狐火を舞うように散らし、敵全体を焼く。攻撃力130%の炎ダメージ、2ターン火傷。',
        tw: '如舞般撒出狐火灼燒全體敵人，造成攻擊力130%的火焰傷害並附加2回合灼傷。'
      },
      s2: {
        ko: '빙설의 구미호를 불러내 큰 불길과 냉기를 함께 퍼붓는다. 공격력 300%의 불 피해.',
        en: 'Summons the nine-tailed spirit of frost and flame, unleashing 300% ATK as Flame damage on all foes.',
        ja: '氷雪の九尾を召喚し、炎と冷気を轟かせる。攻撃力300%の炎ダメージ。',
        tw: '召喚冰雪九尾，席捲烈焰與寒霜，對全體敵人造成攻擊力300%的火焰傷害。'
      }
    }
  };

  global.VELDRIN_SKILL_DATA = { elements: EL, desc: DESC, names: NAMES, custom: CUSTOM };
})(window);
