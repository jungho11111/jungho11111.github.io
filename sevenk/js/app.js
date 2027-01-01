/* =====================================================================
   묵금록 · INK & GOLD — app shell: lobby, codex, panels, i18n, settings
   ===================================================================== */
'use strict';

const App = (() => {
  const $ = (s) => document.querySelector(s);
  const byId = (id) => document.getElementById(id);
  const fmt = (n) => Save.fmt(n);

  let lang = 'ko';
  let screen = 'lobby';
  let selectedHero = 'sword';
  let codexFilter = 'all';
  let bubbleTimer = null;
  let modalKind = null;
  let resetArmed = false;
  let lastSummon = null;

  const t = (k) => (I18N[lang] && I18N[lang][k]) || I18N.en[k] || k;
  const htx = (id) => (HERO_TEXT[id][lang] || HERO_TEXT[id].ko);
  const FAC_TAB = { celestial: 'tabCelestial', dragonvein: 'tabDragonvein', abyss: 'tabAbyss' };
  const facLabel = (f) => t(FAC_TAB[f] || 'tabAll');

  const LOBBY_POS = [13.5, 31.2, 50, 68.8, 86.5];

  /* ---------------- helpers ---------------- */
  function detectLang() {
    const l = (navigator.language || 'en').toLowerCase();
    if (l.startsWith('ko')) return 'ko';
    if (l.startsWith('ja')) return 'ja';
    if (l.startsWith('zh')) return 'zh';
    return 'en';
  }

  function toast(msg) {
    const el = byId('toast');
    el.textContent = msg;
    el.classList.add('on');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('on'), 1900);
  }

  function onCurrency() {
    const d = Save.data;
    byId('curKeys').textContent = fmt(d.keys);
    byId('curGold').textContent = fmt(d.gold);
    byId('curRubies').textContent = fmt(d.rubies);
    byId('curHonor').textContent = fmt(d.honor);
    byId('cpVal').textContent = fmt(Save.combatPower());
  }

  function setScreen(name) {
    screen = name;
    for (const id of ['lobby', 'codex', 'battle']) {
      byId(id).classList.toggle('active', id === name);
    }
    if (name === 'lobby') Ambient.start(); else Ambient.stop();
    if (name === 'battle') { /* battle manages its own scene */ }
  }

  /* ---------------- i18n ---------------- */
  function applyStaticI18n() {
    document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : lang;
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.getAttribute('data-i18n');
      el.textContent = t(k);
    });
    byId('pServer').textContent = t('server');
    byId('langSel').value = lang;
  }

  function setLang(l) {
    lang = l;
    Save.data.lang = l; Save.save();
    applyStaticI18n();
    renderLobby();
    if (screen === 'codex') renderCodex();
    if (modalKind) openModal(modalKind, true);
    if (Battle.state && screen === 'battle') {
      // update enemy name labels + party names in current battle lightly
      const B = Battle.state;
      if (B.boss) byId('bossName').textContent = t('enBoss');
      byId('stageName').textContent = B.mode === 'adventure' ? t(B.cfg.stage.key) : B.mode === 'raid' ? t('enBoss') : t('arenaWord');
    }
  }

  /* ---------------- lobby ---------------- */
  function renderLobby() {
    const stage = byId('lobbyStage');
    stage.innerHTML = '';
    LOBBY_ORDER.forEach((id, i) => {
      const h = HERO_BY_ID[id];
      const tx = htx(id);
      const slot = document.createElement('div');
      slot.className = 'hero-slot' + (selectedHero === id ? ' selected' : '');
      slot.dataset.id = id;
      slot.style.left = LOBBY_POS[i] + '%';
      slot.style.zIndex = id === 'sword' ? 6 : h.row === 'front' ? 5 : 3 + i % 2;
      slot.innerHTML = `
        <div class="hero-aura"></div>
        <div class="hero-figure"><img src="${h.img}" alt="${tx.name}" draggable="false"></div>
        <div class="hero-plate">
          <div class="hero-stars">${'★'.repeat(h.stars)}</div>
          <div class="hero-name">${tx.name} <em>Lv.${h.level}</em></div>
        </div>`;
      slot.addEventListener('click', () => selectHero(id));
      stage.appendChild(slot);
    });
    renderMenu();
    onCurrency();
  }

  function selectHero(id) {
    selectedHero = id;
    SFX.click();
    document.querySelectorAll('.hero-slot').forEach(s => s.classList.toggle('selected', s.dataset.id === id));
    clearTimeout(bubbleTimer);
    document.querySelectorAll('.hero-bubble').forEach(b => b.remove());
    const slot = document.querySelector(`.hero-slot[data-id="${id}"]`);
    if (!slot) return;
    const tx = htx(id);
    const bub = document.createElement('div');
    bub.className = 'hero-bubble';
    bub.innerHTML = `<div class="q">“${tx.quote}”</div><div class="s">ULTIMATE ▸ <b>${tx.un}</b></div>`;
    slot.appendChild(bub);
    bubbleTimer = setTimeout(() => bub.remove(), 4200);
  }

  const MENU = [
    { id: 'hero', icon: 'm-hero', key: 'mHero' },
    { id: 'equip', icon: 'm-equip', key: 'mEquip' },
    { id: 'guild', icon: 'm-guild', key: 'mGuild' },
    { id: 'summon', icon: 'm-summon', key: 'mSummon' },
    { id: 'quest', icon: 'm-quest', key: 'mQuest' },
    { id: 'shop', icon: 'm-shop', key: 'mShop' },
    { id: 'event', icon: 'm-event', key: 'mEvent' }
  ];

  function renderMenu() {
    const bar = byId('menuBar');
    bar.innerHTML = '';
    for (const m of MENU) {
      const b = document.createElement('button');
      b.className = 'menu-btn' + (['hero', 'equip', 'summon'].includes(m.id) ? ' hot' : '');
      b.dataset.menu = m.id;
      b.innerHTML = `<svg><use href="#${m.icon}"/></svg><span>${t(m.key)}</span>`;
      b.onclick = () => onMenu(m.id);
      bar.appendChild(b);
    }
  }

  function onMenu(id) {
    SFX.click();
    if (id === 'hero') return openCodex();
    openModal(id);
  }

  /* ---------------- codex ---------------- */
  function openCodex() {
    SFX.open();
    setScreen('codex');
    renderCodex();
  }

  function renderCodex() {
    const tabs = byId('codexTabs');
    const tabDefs = [['all', 'tabAll'], ['celestial', 'tabCelestial'], ['dragonvein', 'tabDragonvein'], ['abyss', 'tabAbyss']];
    tabs.innerHTML = '';
    for (const [id, key] of tabDefs) {
      const b = document.createElement('button');
      b.className = 'tab-btn' + (codexFilter === id ? ' on' : '');
      b.textContent = t(key);
      b.onclick = () => { codexFilter = id; SFX.click(); renderCodex(); };
      tabs.appendChild(b);
    }
    const grid = byId('codexGrid');
    grid.innerHTML = '';
    const list = HEROES.filter(h => codexFilter === 'all' || h.faction === codexFilter);
    for (const h of list) {
      const tx = htx(h.id);
      const st = Save.heroStats(h);
      const c = document.createElement('div');
      c.className = 'codex-card' + (selectedHero === h.id ? ' sel' : '');
      c.dataset.id = h.id;
      c.innerHTML = `
        <div class="cc-art"><img src="${h.portrait}" alt="" draggable="false"></div>
        <div class="cc-fade"></div>
        <span class="cc-chip">${facLabel(h.faction)}</span>
        <div class="cc-info">
          <div class="cc-stars">${'★'.repeat(h.stars)}</div>
          <div class="cc-name">${tx.name}</div>
          <div class="cc-sub">Lv.${h.level}${st.eq ? ' +' + st.eq : ''} · ${t(h.row === 'front' ? 'roleFront' : 'roleBack')}</div>
        </div>`;
      c.onclick = () => { selectedHero = h.id; SFX.click(); renderCodex(); };
      grid.appendChild(c);
    }
    // locked silhouette slots
    const locks = LOCKED_SLOTS.filter(l => codexFilter === 'all' || l.faction === codexFilter);
    for (const l of locks) {
      const c = document.createElement('div');
      c.className = 'codex-card locked';
      c.innerHTML = `
        <div class="cc-art"><img src="assets/img/mob_shadow.webp" alt="" draggable="false"></div>
        <div class="cc-fade"></div>
        <div class="cc-q">?</div>
        <div class="cc-info"><div class="cc-stars">${'★'.repeat(l.stars)}</div><div class="cc-name">${t('locked')}</div><div class="cc-sub">???</div></div>`;
      grid.appendChild(c);
    }
    renderDetail();
  }

  function renderDetail() {
    const h = HERO_BY_ID[selectedHero] || HEROES[2];
    const tx = htx(h.id);
    const st = Save.heroStats(h);
    const el = byId('codexDetail');
    el.innerHTML = `
      <div class="cd-portrait">
        <img src="${h.img}" alt="${tx.name}">
        <span class="cd-lv">Lv.${h.level}${st.eq ? ' +' + st.eq : ''}</span>
      </div>
      <div class="cd-info">
        <div class="cd-name-row">
          <span class="cd-name gold-text">${tx.name}</span>
          <span class="cd-fac">${facLabel(h.faction)} · ${t(h.row === 'front' ? 'roleFront' : 'roleBack')}</span>
        </div>
        <div class="cd-title">${tx.title}</div>
        <div class="cd-stars">${'★'.repeat(h.stars)}</div>
        <div class="cd-stats">
          <div class="cd-stat"><small>${t('statAtk')}</small><b>${fmt(st.atk)}</b></div>
          <div class="cd-stat"><small>${t('statHp')}</small><b>${fmt(st.hp)}</b></div>
          <div class="cd-stat"><small>${t('statDef')}</small><b>${fmt(st.def)}</b></div>
          <div class="cd-stat"><small>${t('statSpd')}</small><b>${st.spd}</b></div>
          <div class="cd-stat"><small>${t('statCrit')}</small><b>${st.crit}%</b></div>
        </div>
        <div class="cd-skills">
          <div class="cd-skill"><span class="tag">${t('tagPassive')}</span><div class="tx"><b>${tx.pn}</b><small>${tx.pd}</small></div></div>
          <div class="cd-skill"><span class="tag">${t('tagActive')}</span><div class="tx"><b>${tx.an}</b><small>${tx.ad}</small></div></div>
          <div class="cd-skill ult"><span class="tag">${t('tagUlt')}</span><div class="tx"><b>${tx.un}</b><small>${tx.ud}</small></div></div>
        </div>
        <div class="cd-quote">“${tx.quote}”</div>
      </div>`;
  }

  /* ---------------- modal framework ---------------- */
  function openModal(kind, silent) {
    modalKind = kind;
    resetArmed = false;
    if (!silent) SFX.open();
    const body = byId('modalBody');
    const m = byId('modal');
    body.innerHTML = '';
    const build = {
      equip: buildEquip,
      summon: buildSummon,
      guild: buildGuild,
      quest: buildQuest,
      shop: buildShop,
      event: buildEvent,
      settings: buildSettings,
      adventure: buildAdventure
    }[kind];
    if (build) build(body);
    m.classList.remove('hidden');
  }

  function closeModal() {
    byId('modal').classList.add('hidden');
    modalKind = null;
  }

  function head(titleKey, subKey) {
    return `<h2 class="gold-text">${t(titleKey)}</h2><p class="m-sub">${t(subKey)}</p>`;
  }

  /* --- EQUIP --- */
  function buildEquip(body) {
    const d = Save.data;
    let html = head('equipTitle', 'equipSub') + `<div class="modal-body"><div class="eq-list">`;
    HEROES.forEach(h => {
      const tx = htx(h.id);
      const lv = d.equip[h.id] || 0;
      const st = Save.heroStats(h);
      const maxed = lv >= 10;
      const cost = 1200 * (lv + 1) * (lv + 1);
      html += `<div class="eq-row">
        <img src="${h.portrait}" alt="">
        <div class="nm"><b>${tx.name}</b><small>${t('statAtk')} ${fmt(st.atk)} · ${t('equipBonus')}</small></div>
        <span class="lv">Lv.${h.level} ${maxed ? '<i style="color:#ffd257">MAX</i>' : '+' + lv}</span>
        <span class="cost">${maxed ? t('maxLv') : fmt(cost) + ' G'}</span>
        <button class="gold-btn" data-eq="${h.id}" ${maxed ? 'disabled' : ''}>${maxed ? t('maxLv') : t('enhance')}</button>
      </div>`;
    });
    html += `</div></div>`;
    body.innerHTML = html;
    body.querySelectorAll('[data-eq]').forEach(b => {
      b.onclick = () => {
        const id = b.dataset.eq;
        const lv = d.equip[id] || 0;
        if (lv >= 10) return;
        const cost = 1200 * (lv + 1) * (lv + 1);
        if (d.gold < cost) { SFX.deny(); toast(t('noGold')); return; }
        d.gold -= cost; d.equip[id] = lv + 1; Save.save();
        SFX.enhance(); toast(t('enhanced'));
        onCurrency();
        buildEquip(body);
      };
    });
  }

  /* --- SUMMON --- */
  function buildSummon(body) {
    const d = Save.data;
    body.innerHTML = `
      ${head('summonTitle', 'summonSub')}
      <div class="modal-body">
        <div class="sum-stage">
          <div class="sum-circle"><svg><use href="#m-summon"/></svg></div>
          <div class="sum-actions">
            <button class="sum-btn" data-sum="1"><span>${t('summon1')}</span><small>◆ 300</small></button>
            <button class="sum-btn p10" data-sum="10"><span>${t('summon10')}</span><small>◆ 2,700</small></button>
            <button class="sum-btn" data-sum="key"><span>${t('summonKey')}</span><small>🔑 5 Keys</small></button>
          </div>
        </div>
        <div id="sumResult"></div>
      </div>`;
    body.querySelectorAll('[data-sum]').forEach(b => {
      b.onclick = () => doSummon(body, b.dataset.sum);
    });
    if (lastSummon) renderSummonResult(body);
  }

  function pickSummonItem() {
    const r = Math.random();
    let rarity = r < 0.08 ? 'SSR' : r < 0.40 ? 'SR' : 'R';
    const pool = SUMMON_POOL.map((it, i) => ({ r: it.r, i })).filter(x => x.r === rarity);
    return pool[Math.floor(Math.random() * pool.length)].i;
  }

  function doSummon(body, mode) {
    const d = Save.data;
    let n = mode === '10' ? 10 : 1;
    if (mode === '10') { if (d.rubies < 2700) { SFX.deny(); toast(t('noRuby')); return; } d.rubies -= 2700; }
    else if (mode === '1') { if (d.rubies < 300) { SFX.deny(); toast(t('noRuby')); return; } d.rubies -= 300; }
    else { if (d.keys < 5) { SFX.deny(); toast(t('noKey')); return; } d.keys -= 5; n = 1; }
    const items = [];
    for (let k = 0; k < n; k++) {
      const idx = pickSummonItem();
      items.push(idx);
      d.purchases[idx] = (d.purchases[idx] || 0) + 1;
    }
    d.summons += n;
    Save.save();
    lastSummon = items;
    SFX.summon();
    onCurrency();
    renderSummonResult(body);
  }

  function renderSummonResult(body) {
    const host = body.querySelector('#sumResult');
    if (!host || !lastSummon) return;
    const names = SUMMON_NAMES[lang] || SUMMON_NAMES.en;
    let html = `<div class="sum-result">`;
    lastSummon.forEach((idx, k) => {
      const it = SUMMON_POOL[idx];
      html += `<div class="sum-item ${it.r}" style="animation-delay:${k * 45}ms"><span class="r">${it.r}</span><b>${names[idx]}</b></div>`;
    });
    html += `</div>`;
    host.innerHTML = html;
  }

  /* --- GUILD --- */
  function buildGuild(body) {
    const d = Save.data;
    const done = d.guildDay === Save.todayKey();
    body.innerHTML = `${head('guildTitle', 'guildSub')}
      <div class="modal-body"><div class="info-rows">
        <div class="info-row"><span class="ico">🏯</span><div class="tx"><b>${t('guildTitle')}</b><small>${t('guildDesc')}</small></div>
          ${done ? `<span class="claim-tag">${t('guildClaimed')}</span>` : `<button class="gold-btn" id="guildClaim">${t('guildClaim')}</button>`}</div>
        <div class="info-row done"><span class="ico">⚔</span><div class="tx"><b>RAID</b><small>${t('enBoss')}</small></div><span class="claim-tag">+${d.raids}</span></div>
        <div class="info-row done"><span class="ico">✦</span><div class="tx"><b>${t('power')}</b><small>${t('server')}</small></div><span class="claim-tag">${fmt(Save.combatPower())}</span></div>
      </div></div>`;
    const b = body.querySelector('#guildClaim');
    if (b) b.onclick = () => {
      d.guildDay = Save.todayKey(); d.honor += 500; Save.save(); SFX.enhance(); toast('+500 ' + t('rewardHonor'));
      onCurrency(); buildGuild(body);
    };
  }

  /* --- QUEST --- */
  function buildQuest(body) {
    const d = Save.data;
    const qs = [
      { id: 'q1', cur: d.quest.cleared, need: 1, rw: '+5,000 G' },
      { id: 'q2', cur: d.quest.raid, need: 1, rw: '+100 ◆' },
      { id: 'q3', cur: d.quest.ults, need: 5, rw: '+300 ♜' }
    ];
    let html = head('questTitle', 'questSub') + `<div class="modal-body"><div class="info-rows">`;
    for (const q of qs) {
      const claimed = d.quest.claimed[q.id];
      const can = q.cur >= q.need && !claimed;
      html += `<div class="info-row${claimed ? ' done' : ''}"><span class="ico">${can ? '📜' : claimed ? '✔' : '🕯'}</span>
        <div class="tx"><b>${t(q.id)}</b><small>${Math.min(q.cur, q.need)} / ${q.need} · ${q.rw}</small></div>
        ${claimed ? `<span class="claim-tag">${t('questDone')}</span>` : `<button class="gold-btn" data-quest="${q.id}" ${can ? '' : 'disabled'}>${t('questClaim')}</button>`}</div>`;
    }
    html += `</div></div>`;
    body.innerHTML = html;
    body.querySelectorAll('[data-quest]').forEach(b => {
      b.onclick = () => {
        const id = b.dataset.quest;
        if (d.quest.claimed[id]) return;
        if (id === 'q1') d.gold += 5000;
        if (id === 'q2') d.rubies += 100;
        if (id === 'q3') d.honor += 300;
        d.quest.claimed[id] = true;
        Save.save(); SFX.enhance(); onCurrency(); buildQuest(body);
      };
    });
  }

  /* --- SHOP --- */
  function buildShop(body) {
    const d = Save.data;
    const items = [
      { id: 'key10', name: 'Keys ×10', cost: 50000, give: () => { d.keys += 10; } },
      { id: 'honor500', name: (lang === 'ko' ? '명예 ×500' : lang === 'ja' ? '名誉 ×500' : lang === 'zh' ? '荣誉 ×500' : 'Honor ×500'), cost: 20000, give: () => { d.honor += 500; } }
    ];
    let html = head('shopTitle', 'shopSub') + `<p class="result-sub" style="margin:-.3rem 0 .6rem">${t('shopDesc')}</p><div class="modal-body"><div class="info-rows">`;
    for (const it of items) {
      const bought = d.purchases[it.id] || 0;
      html += `<div class="info-row"><span class="ico">🪙</span><div class="tx"><b>${it.name}</b><small>${fmt(it.cost)} G · ×${bought}</small></div>
        <button class="gold-btn" data-shop="${it.id}">${t('buy')}</button></div>`;
    }
    html += `</div></div>`;
    body.innerHTML = html;
    body.querySelectorAll('[data-shop]').forEach(b => {
      b.onclick = () => {
        const it = items.find(x => x.id === b.dataset.shop);
        if (d.gold < it.cost) { SFX.deny(); toast(t('noGold')); return; }
        d.gold -= it.cost; it.give(); d.purchases[it.id] = (d.purchases[it.id] || 0) + 1;
        Save.save(); SFX.enhance(); onCurrency(); buildShop(body);
      };
    });
  }

  /* --- EVENT --- */
  function buildEvent(body) {
    const d = Save.data;
    const done = d.eventDay === Save.todayKey();
    let track = '';
    for (let i = 1; i <= 7; i++) track += `<span style="font-size:1.3rem;filter:${i <= d.eventDays ? 'none' : 'grayscale(1) brightness(.5)'}">${i <= d.eventDays ? '🎁' : '⬜'}</span>`;
    body.innerHTML = `${head('eventTitle', 'eventSub')}
      <div class="modal-body"><div class="info-rows">
        <div class="info-row" style="flex-direction:column;align-items:flex-start;gap:.35rem">
          <b style="font-family:var(--serif);color:#ffeec2">${t('eventDesc')}</b>
          <div style="display:flex;gap:.35rem;align-items:center;justify-content:space-between;width:100%"><span>${track}</span><small style="color:#bfa878">${t('eventDay')} ${d.eventDays}/7</small></div>
          ${done ? `<span class="claim-tag">${t('eventClaimed')}</span>` : `<button class="gold-btn" id="eventClaim">${t('eventClaim')}</button>`}
        </div>
      </div></div>`;
    const b = body.querySelector('#eventClaim');
    if (b) b.onclick = () => {
      d.eventDay = Save.todayKey(); d.eventDays = Math.min(7, d.eventDays + 1); d.rubies += 100;
      if (d.eventDays >= 7) d.keys += 10;
      Save.save(); SFX.enhance(); toast('+100 ◆'); onCurrency(); buildEvent(body);
    };
  }

  /* --- SETTINGS --- */
  function buildSettings(body) {
    const langs = [['en', 'English'], ['ko', '한국어'], ['ja', '日本語'], ['zh', '繁體中文']];
    body.innerHTML = `${head('settingsTitle', 'settingsSub')}
      <div class="modal-body"><div class="set-rows">
        <div class="set-row"><div>${t('language')}<small>${langs.find(l => l[0] === lang)[1]}</small></div>
          <div style="display:flex;gap:.3rem">${langs.map(([id, nm]) => `<button class="tab-btn${id === lang ? ' on' : ''}" data-lang="${id}">${nm}</button>`).join('')}</div></div>
        <div class="set-row"><div>${t('sound')}<small>${Save.data.sound ? t('settingsSoundOn') : t('settingsSoundOff')}</small></div>
          <button class="gold-btn ${Save.data.sound ? '' : 'dark'}" id="setSound">${Save.data.sound ? t('settingsSoundOn') : t('settingsSoundOff')}</button></div>
        <div class="set-row"><div>${t('resetSave')}<small>${t('resetHint')}</small></div>
          <button class="gold-btn dark" id="setReset">${resetArmed ? '⚠ ' + t('resetSave') : t('resetSave')}</button></div>
      </div></div>
      <div class="panel-foot"><button class="gold-btn" id="setClose">${t('close')}</button></div>`;
    body.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => { setLang(b.dataset.lang); SFX.click(); });
    body.querySelector('#setSound').onclick = () => { toggleSound(); buildSettings(body); };
    body.querySelector('#setClose').onclick = () => { SFX.close(); closeModal(); };
    body.querySelector('#setReset').onclick = () => {
      if (!resetArmed) { resetArmed = true; buildSettings(body); return; }
      Save.reset(); resetArmed = false;
      SFX.deny(); toast(t('resetDone'));
      onCurrency(); renderLobby(); buildSettings(body);
    };
  }

  /* --- ADVENTURE SELECT --- */
  function buildAdventure(body) {
    const d = Save.data;
    let html = head('advTitle', 'advSub') + `<div class="modal-body"><div class="adv-grid">`;
    for (const s of STAGES) {
      const cleared = d.stageCleared >= s.id;
      html += `<div class="adv-card">
        <div class="adv-bg"></div>
        <div class="num gold-text">${String(s.id).padStart(2, '0')}</div>
        <div class="a-name">${t(s.key)}</div>
        <div class="a-desc">${t(s.key + 'd')}</div>
        <div class="a-foe">${t('advFoes')} · ${t('enGuard')} ×${s.foes.length}</div>
        ${cleared ? `<span class="clear-stamp">${t('advCleared')}</span>` : ''}
        <div class="a-act"><button class="gold-btn" data-stage="${s.id}">${t('advEnter')}</button></div>
      </div>`;
    }
    html += `</div></div>`;
    body.innerHTML = html;
    body.querySelectorAll('[data-stage]').forEach(b => {
      b.onclick = () => {
        const st = STAGES.find(x => x.id === Number(b.dataset.stage));
        startBattle({ mode: 'adventure', stage: st });
      };
    });
  }

  /* ---------------- battle entry ---------------- */
  function startBattle(cfg) {
    closeModal();
    SFX.open();
    setScreen('battle');
    Battle.start(cfg);
  }

  function goLobby() {
    Battle.stop();
    closeModal();
    setScreen('lobby');
    onCurrency();
    renderMenu();
  }

  /* ---------------- sound & settings ---------------- */
  function updateSoundIcon() {
    const on = Save.data.sound;
    byId('btnSound').innerHTML = `<svg><use href="#${on ? 'ic-sound' : 'ic-mute'}"/></svg>`;
    byId('btnSound').classList.toggle('off', !on);
  }
  function toggleSound() {
    Save.data.sound = !Save.data.sound;
    SFX.setEnabled(Save.data.sound);
    Save.save(); updateSoundIcon();
    if (Save.data.sound) SFX.click();
  }

  /* ---------------- parallax ---------------- */
  function initParallax() {
    let tx = 0, ty = 0, cx = 0, cy = 0, t0 = performance.now();
    window.addEventListener('pointermove', (e) => {
      tx = (e.clientX / window.innerWidth) * 2 - 1;
      ty = (e.clientY / window.innerHeight) * 2 - 1;
    }, { passive: true });
    function frame(now) {
      cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06;
      const drift = Math.sin((now - t0) / 4200) * 0.22;
      const lobby = byId('lobby');
      lobby.style.setProperty('--px', (cx * 1 + drift).toFixed(3) + 'rem');
      lobby.style.setProperty('--py', (cy * 1).toFixed(3) + 'rem');
      const battle = byId('camera');
      battle.style.setProperty('--mx', (cx + drift * 0.6).toFixed(3));
      battle.style.setProperty('--my', (cy).toFixed(3));
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ---------------- init ---------------- */
  function init() {
    Save.load();
    lang = Save.data.lang || detectLang();
    SFX.setEnabled(Save.data.sound);
    updateSoundIcon();
    applyStaticI18n();
    renderLobby();
    setScreen('lobby');
    initParallax();

    byId('langSel').onchange = (e) => { setLang(e.target.value); SFX.click(); };
    byId('btnSound').onclick = () => { SFX.unlock(); toggleSound(); };
    byId('btnSettings').onclick = () => { SFX.unlock(); SFX.click(); openModal('settings'); };
    byId('raidBtn').onclick = () => {
      SFX.unlock();
      startBattle({
        mode: 'raid',
        foes: [{ def: 'guard', pos: 'guardL' }, { def: 'guard', pos: 'guardR' }, { def: 'boss', pos: 'boss' }]
      });
    };
    byId('arenaBtn').onclick = () => {
      SFX.unlock();
      startBattle({
        mode: 'arena',
        foes: [{ def: 'shade', pos: 'arena1' }, { def: 'shade', pos: 'arena2' }, { def: 'shade', pos: 'arena3' }]
      });
    };
    byId('advBtn').onclick = () => { SFX.unlock(); openModal('adventure'); };
    byId('codexBack').onclick = () => { SFX.close(); setScreen('lobby'); renderLobby(); };
    byId('modalClose').onclick = () => { SFX.close(); closeModal(); };
    byId('modal').addEventListener('click', (e) => { if (e.target.id === 'modal') closeModal(); });

    Battle.bindHud();

    // unlock audio on first gesture
    const unlock = () => { SFX.unlock(); window.removeEventListener('pointerdown', unlock); };
    window.addEventListener('pointerdown', unlock);

    window.t = t;
  }

  return {
    init, t, lang: () => lang, toast, onCurrency, startBattle, goLobby, openModal,
    setScreen, setLang, selectHero, renderLobby, renderCodex, openCodex, closeModal
  };
})();

window.App = App;
window.addEventListener('DOMContentLoaded', () => App.init());
