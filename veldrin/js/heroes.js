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
    }
  };

  const ROSTER_IDS = ['yukihime', 'seolhwa', 'haru'];
  const DEFAULT_SLOTS = ['yukihime', 'seolhwa', 'haru'];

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
      const slots = DEFAULT_SLOTS.slice();
      for (let i = 0; i < slots.length; i++) {
        if (typeof raw.teamSlots[i] === 'string' && HERO_ROSTER[raw.teamSlots[i]]) slots[i] = raw.teamSlots[i];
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
    emit('hero', { heroId: heroId, prev: prev, slot: 1 });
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
    emit('hero', { heroId: state.teamSlots[0], prev: state.teamSlots[0], slot: index });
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

  const ART_BY_ID = { yukihime: ART_YUKIHIME, seolhwa: ART_SEOLHWA, haru: ART_HARU };
  const PORTRAIT_BY_ID = { yukihime: '', seolhwa: PORTRAIT_SEOLHWA, haru: PORTRAIT_HARU };

  function artHtml(id) {
    return ART_BY_ID[id] || '';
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
    return PORTRAIT_BY_ID[id] || '';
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
    getHero: getHero,
    displayName: displayName,
    shortName: shortName,
    bubbleLines: bubbleLines,
    artSlot: artSlot,
    backgroundSlot: backgroundSlot,
    artHtml: artHtml,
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
