/* ═══════════════════════════════════════════════════════════════
   VELDRIN KNIGHTS — Step 0.7 Hero Roster & Team Formation
   • Full-viewport roster screen opened from the Lobby 영웅 / HERO card
   • Rarity tabs (전체 · SSR · SR · R), element / equipped / sort groups, reset
   • Live name search across the current locale + sort & direction toggle
   • Hero cards framed by the official rarity frames
     (assets/ui/frames/hero_card_1star.png ~ hero_card_7star.png)
   • Click a hero → click Team Slot 1~5 to assign / swap (never duplicates)
   • Slot I (Leader) is live-synced to the Winter Lobby centre hero + avatar
   • Persistence: localStorage veldrin.roster.v1 (filters · sort · favorites)
   ═══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const H = global.VeldrinHeroes;
  const I18n = global.VeldrinI18n;
  const Audio = global.VeldrinAudio;
  const SC = global.VeldrinShowcase;
  const STORE_KEY = 'veldrin.roster.v2';
  const STORE_KEY_V1 = 'veldrin.roster.v1';
  const SLOT_LABEL = ['1', '2', '3', '4', '5'];
  const SORT_KEYS = ['rarity', 'level', 'name', 'power'];
  const SORT_LABEL = { rarity: 'rosterSortRarity', level: 'rosterSortLevel', name: 'rosterSortName', power: 'rosterSortPower' };
  const EL_LABEL = { all: 'rosterElAll', fire: 'rosterElFire', water: 'rosterElWater', wind: 'rosterElWind', light: 'rosterElLight', dark: 'rosterElDark' };
  const EQ_LABEL = { all: 'rosterEqAll', in: 'rosterEqIn', out: 'rosterEqOut' };
  const ROLE_LABEL = {
    attacker: 'roleAttacker', tank: 'roleTank', healer: 'roleHealer', mage: 'roleMage',
    support: 'roleSupport', assassin: 'roleAssassin', archer: 'roleArcher'
  };
  const LOCALE_TAG = { ko: 'ko', en: 'en', ja: 'ja', tw: 'zh-Hant' };

  const STAR_D = 'M12 2.4l2.9 6.2 6.8.8-5 4.6 1.3 6.8L12 17.5 6 20.8l1.3-6.8-5-4.6 6.8-.8z';
  const CROWN_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3.2 8.2 7.8 12 12 5l4.2 7 4.6-3.8-1.6 10.2H4.8z" fill="currentColor"/></svg>';
  const EL_ART = {
    fire: 'assets/ui/pack544/el_fire.webp',
    water: 'assets/ui/pack544/el_water.webp',
    wind: 'assets/ui/pack544/el_wind.webp',
    light: 'assets/ui/pack544/el_light.webp',
    dark: 'assets/ui/pack544/el_dark.webp'
  };
  function elArt(element) { return EL_ART[element] || EL_ART.light; }

  let isOpen = false;
  let bound = false;
  let els = {};
  let selectedHero = null;   // hero id highlighted in the grid
  let armedSlot = -1;        // slot index waiting for a hero pick
  let openGroup = '';        // accordion: '' | 'element' | 'equipped' | 'sort'
  let localChange = false;   // true while we call VeldrinHeroes.setSlot ourselves
  let teamMode = false;      // dock 팀 편성 CTA: highlights the assignment flow
  let detailHeroId = null;   // hero shown in the 상세 정보 modal
  let activeTab = 'list';    // 'list' (보유 목록) | 'fusion' (합성)
  let state = loadState();
  saveState();

  function $(id) { return document.getElementById(id); }
  function lang() { return (I18n && I18n.lang) || document.documentElement.dataset.lang || 'ko'; }
  function t(key) { return I18n ? I18n.t(key) : key; }
  function fmt(tpl, vars) {
    return String(tpl).replace(/\{(\w+)\}/g, function (m, k) { return vars && vars[k] != null ? vars[k] : m; });
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function buzz(ms) {
    try {
      const st = global.__veldrin && global.__veldrin.state;
      if (st && st.haptics && typeof navigator.vibrate === 'function') navigator.vibrate(ms || 16);
    } catch (e) { /* ignore */ }
  }
  function sfxClick() { try { Audio.click(); } catch (e) { /* ignore */ } buzz(16); }
  function sfxSelect() { try { Audio.select(); } catch (e) { /* ignore */ } buzz(14); }
  function sfxConfirm() { try { Audio.confirm(); } catch (e) { /* ignore */ } buzz(20); }
  function sfxBack() { try { Audio.back(); } catch (e) { /* ignore */ } buzz(14); }
  function sfxUpgrade() { try { Audio.upgrade(); } catch (e) { /* ignore */ } buzz(24); }
  function sfxChime() { try { Audio.chime(); } catch (e) { /* ignore */ } buzz(20); }
  function toast(msg) {
    try { if (global.__veldrin && typeof global.__veldrin.toast === 'function') global.__veldrin.toast(msg); } catch (e) { /* ignore */ }
  }

  /* ── persisted filter / sort / favorite state ─────────────────── */
  function defaultState() {
    return { v: 1, rarity: 'all', element: 'all', equipped: 'all', sortBy: 'rarity', sortDir: 'desc', favorites: [], search: '' };
  }
  function loadState() {
    const d = defaultState();
    let raw = null;
    let legacy = false;
    try { raw = JSON.parse(global.localStorage.getItem(STORE_KEY) || 'null'); } catch (e) { raw = null; }
    if (!raw || typeof raw !== 'object') {
      // v2 migration: keep favorites only; reset filters so returning players
      // immediately see the full 51 / 51 roster at Lv.1.
      legacy = true;
      try { raw = JSON.parse(global.localStorage.getItem(STORE_KEY_V1) || 'null'); } catch (e) { raw = null; }
    }
    if (!raw || typeof raw !== 'object') return d;
    if (!legacy) {
      if (['all'].concat(H.RARITY_ORDER).indexOf(raw.rarity) >= 0) d.rarity = raw.rarity;
      if (['all'].concat(H.ELEMENTS).indexOf(raw.element) >= 0) d.element = raw.element;
      if (['all', 'in', 'out'].indexOf(raw.equipped) >= 0) d.equipped = raw.equipped;
      if (SORT_KEYS.indexOf(raw.sortBy) >= 0) d.sortBy = raw.sortBy;
      if (raw.sortDir === 'asc' || raw.sortDir === 'desc') d.sortDir = raw.sortDir;
    }
    if (Array.isArray(raw.favorites)) {
      const seen = {};
      for (let i = 0; i < raw.favorites.length; i++) {
        const id = raw.favorites[i];
        if (H.getHero(id) && !seen[id]) { seen[id] = true; d.favorites.push(id); }
      }
    }
    return d;
  }
  function saveState() {
    try {
      global.localStorage.setItem(STORE_KEY, JSON.stringify({
        v: 2, rarity: state.rarity, element: state.element, equipped: state.equipped,
        sortBy: state.sortBy, sortDir: state.sortDir, favorites: state.favorites
      }));
    } catch (e) { /* private mode */ }
  }
  function isFavorite(id) { return state.favorites.indexOf(id) >= 0; }

  /* ── filtering & sorting ──────────────────────────────────────── */
  function teamMap() {
    const map = {};
    H.getTeamSlots().forEach(function (id) { if (id) map[id] = true; });
    return map;
  }
  function matchesSearch(h, q) {
    if (!q) return true;
    const needle = q.toLowerCase();
    const names = [h.id, H.shortName(h.id, lang()), H.displayName(h.id, lang())];
    if (h.short) Object.keys(h.short).forEach(function (k) { names.push(h.short[k]); });
    if (h.names) Object.keys(h.names).forEach(function (k) { names.push(h.names[k]); });
    for (let i = 0; i < names.length; i++) {
      if (names[i] && String(names[i]).toLowerCase().indexOf(needle) >= 0) return true;
    }
    return false;
  }
  function collator() {
    try { return new Intl.Collator(LOCALE_TAG[lang()] || 'en', { numeric: true, sensitivity: 'base' }); }
    catch (e) { return { compare: function (a, b) { return String(a) < String(b) ? -1 : (String(a) > String(b) ? 1 : 0); } }; }
  }
  function filteredSorted() {
    const q = (state.search || '').trim();
    const team = teamMap();
    const list = H.getOwnedIds().filter(function (id) {
      const h = H.getHero(id);
      if (!h) return false;
      if (state.rarity !== 'all' && h.rarity !== state.rarity) return false;
      if (state.element !== 'all' && h.element !== state.element) return false;
      if (state.equipped === 'in' && !team[id]) return false;
      if (state.equipped === 'out' && team[id]) return false;
      return matchesSearch(h, q);
    });
    const dir = state.sortDir === 'asc' ? 1 : -1;
    const order = {};
    H.getOwnedIds().forEach(function (id, i) { order[id] = i; });
    const cmp = state.sortBy === 'name' ? collator() : null;
    list.sort(function (a, b) {
      const ha = H.getHero(a), hb = H.getHero(b);
      let d = 0;
      if (state.sortBy === 'rarity') {
        d = H.rarityRank(ha.rarity) - H.rarityRank(hb.rarity);
        if (d === 0) d = ha.stars - hb.stars;
        if (d === 0) d = ha.power - hb.power;
      } else if (state.sortBy === 'level') {
        d = ha.level - hb.level;
        if (d === 0) d = ha.power - hb.power;
      } else if (state.sortBy === 'power') {
        d = H.getHeroPower(a) - H.getHeroPower(b);
      } else if (state.sortBy === 'name') {
        d = cmp.compare(H.shortName(a, lang()), H.shortName(b, lang()));
      }
      d = d * dir;
      if (d === 0) d = order[a] - order[b];
      return d;
    });
    return list;
  }

  /* ── painting ─────────────────────────────────────────────────── */
  function paintResources() {
    const r = H.getResources();
    if (els.gold) els.gold.textContent = Number(r.gold).toLocaleString('en-US');
    if (els.gems) els.gems.textContent = Number(r.gems).toLocaleString('en-US');
  }
  function paintCounts() {
    const c = H.getRosterCounts();
    if (els.countAll) els.countAll.textContent = String(c.all);
    H.RARITY_ORDER.forEach(function (r) {
      const el = els['count' + r];
      if (el) el.textContent = String(c[r] || 0);
    });
    // 51 owned / 51 total in the full 51-hero codex
    const txt = c.all + ' / ' + H.TOTAL_HEROES;
    if (els.owned) els.owned.textContent = txt;
    if (els.count) els.count.textContent = txt;
  }
  function paintRail() {
    els.view.querySelectorAll('.rail-tab').forEach(function (btn) {
      const on = btn.getAttribute('data-rarity') === state.rarity;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    document.querySelectorAll('#railElementOpts .opt-chip').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-element') === state.element);
    });
    document.querySelectorAll('#railEquippedOpts .opt-chip').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-equipped') === state.equipped);
    });
    document.querySelectorAll('#railSortOpts .opt-chip').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-sort') === state.sortBy);
    });
    els.railElementVal.textContent = t(EL_LABEL[state.element] || 'rosterElAll');
    els.railEquippedVal.textContent = t(EQ_LABEL[state.equipped] || 'rosterEqAll');
    els.railSortVal.textContent = t(SORT_LABEL[state.sortBy] || 'rosterSortRarity');
    els.sortSelect.value = state.sortBy;
    els.dir.setAttribute('data-dir', state.sortDir);
    const dirKey = state.sortDir === 'asc' ? 'rosterSortAsc' : 'rosterSortDesc';
    els.dir.setAttribute('aria-label', t(dirKey));
    els.dir.setAttribute('title', t(dirKey));
    ['element', 'equipped', 'sort'].forEach(function (g) {
      const key = g.charAt(0).toUpperCase() + g.slice(1);
      const btn = els['rail' + key + 'Btn'];
      const opts = els['rail' + key + 'Opts'];
      const open = openGroup === g;
      btn.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      opts.hidden = !open;
    });
  }
  function starsHtml(n) {
    let s = '';
    for (let i = 0; i < n; i++) s += '<svg class="st" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + STAR_D + '"/></svg>';
    return s;
  }
  function cardHtml(h, eager) {
    const inSlot = H.getTeamSlotOf(h.id);
    const el = H.elementMeta(h.element);
    const name = H.shortName(h.id, lang());
    const fav = isFavorite(h.id);
    const cls = 'rcard' + (inSlot >= 0 ? ' is-team' : '') + (selectedHero === h.id ? ' is-selected' : '') + (fav ? ' is-fav' : '');
    const aria = fmt(t('rosterCardAria'), { name: name, rarity: h.rarity, level: h.level });
    const copies = (global.VeldrinGacha && typeof global.VeldrinGacha.getCopies === 'function') ? global.VeldrinGacha.getCopies(h.id) : 1;
    return '<div class="' + cls + '" data-hero="' + h.id + '" data-stars="' + h.stars + '" data-rarity="' + h.rarity + '" data-element="' + h.element + '" data-owned="true" role="listitem">' +
      '<button class="rcard-btn" type="button" data-hero="' + h.id + '" aria-pressed="' + (selectedHero === h.id ? 'true' : 'false') + '" aria-label="' + esc(aria) + '" title="' + esc(aria) + '">' +
        '<span class="rc-frame" aria-hidden="true"></span>' +
        '<span class="rc-art">' + H.cardArtHtml(h.id, { eager: !!eager }) + '<span class="rc-shade" aria-hidden="true"></span></span>' +
        '<span class="rc-stars" aria-hidden="true">' + starsHtml(h.stars) + '</span>' +
        '<span class="rc-el el-' + h.element + '" style="--el:' + el.badge + '" aria-hidden="true"><img class="rc-el-img" src="' + elArt(h.element) + '" alt="" draggable="false" decoding="async"></span>' +
        (copies > 1 ? '<span class="rc-copy" aria-hidden="true">×' + copies + '</span>' : '') +
        (inSlot >= 0
          ? '<span class="rc-team' + (inSlot === 0 ? ' is-leader' : '') + '" aria-hidden="true">' + (inSlot === 0 ? CROWN_SVG : '') + '<b>' + SLOT_LABEL[inSlot] + '</b></span>'
          : '') +
        '<span class="rc-band">' +
          '<span class="rc-lv">Lv.' + h.level + '</span>' +
          '<span class="rc-name">' + esc(name) + '</span>' +
        '</span>' +
      '</button>' +
      '<button class="rc-fav' + (fav ? ' is-on' : '') + '" type="button" data-fav="' + h.id + '" aria-pressed="' + (fav ? 'true' : 'false') + '" aria-label="' + esc(t('rosterFav')) + '" title="' + esc(t('rosterFav')) + '">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + STAR_D + '"/></svg>' +
      '</button>' +
    '</div>';
  }
  function renderGrid() {
    const list = filteredSorted();
    els.grid.classList.toggle('is-picking', armedSlot >= 0);
    els.grid.innerHTML = list.map(function (id, i) { return cardHtml(H.getHero(id), i < 18); }).join('');
    els.empty.hidden = list.length > 0;
    els.grid.hidden = list.length === 0;
  }
  function slotHtml(index, heroId) {
    const hero = H.getHero(heroId);
    if (!hero) return '';
    const name = H.shortName(heroId, lang());
    const leader = index === 0;
    const cls = 'dock-slot' + (leader ? ' is-leader' : '') + (armedSlot === index ? ' is-target' : '') + (selectedHero ? ' is-ready' : '');
    const ariaLabel = (leader ? t('rosterLeader') + ' · ' : '') + name + ' · Lv.' + hero.level;
    return '<button class="' + cls + '" type="button" data-slot="' + index + '" data-rarity="' + hero.rarity + '" aria-label="' + esc(ariaLabel) + '" title="' + esc(name + ' · Lv.' + hero.level) + '">' +
      '<span class="ds-medal">' +
        '<span class="ds-art">' + H.fullPortraitHtml(heroId) + '</span>' +
        (leader ? '<span class="ds-crown" aria-hidden="true">' + CROWN_SVG + '</span>' : '') +
      '</span>' +
      '<span class="ds-name">' + esc(name) + '</span>' +
    '</button>';
  }
  function renderDock() {
    const slots = H.getTeamSlots();
    let html = '';
    for (let i = 0; i < H.TEAM_SIZE; i++) html += slotHtml(i, slots[i]);
    els.dockSlots.innerHTML = html;
    els.dockPower.textContent = Number(H.getTeamPower()).toLocaleString('en-US');
    paintHint();
  }
  function paintHint() {
    // bottom-left hint sentence was retired in the clean dock pass
    if (!els.dockHint) return;
    let key = 'rosterSelectHint';
    if (selectedHero) key = 'rosterAssignHint';
    else if (armedSlot >= 0) key = 'rosterPickHint';
    else if (teamMode) key = 'rosterTeamModeHint';
    els.dockHint.textContent = t(key);
    els.dockHint.classList.toggle('is-active', key !== 'rosterSelectHint');
  }
  function paintTeamMode() {
    if (els.view) els.view.classList.toggle('is-team-mode', teamMode);
    if (els.teamBtn) els.teamBtn.setAttribute('aria-pressed', teamMode ? 'true' : 'false');
  }
  function renderAll() {
    paintResources();
    paintCounts();
    paintRail();
    paintTeamMode();
    renderGrid();
    renderDock();
  }

  /* ── 상세 정보: STEP 0.14 open-stage winter-shrine detail screen ─────
     Left  : hero stands FREE on the moonlit shrine backdrop (yukihime v2
             standing cutout · approved illustrations feathered into the night ·
             other heroes transparent SD cutout + element glow)
     Right : slim FIXED-SIZE ui_154 panel — crest · name · stars · element ·
             Lv · power · 2×2 stats · Skill 1 & 2 · 팀 편성 + 닫기 */
  function openHeroDetail(heroId) {
    const hero = H.getHero(heroId);
    if (!hero || !els.detailModal) return;
    detailHeroId = heroId;
    const name = H.displayName(heroId, lang());
    const elMeta = H.elementMeta(hero.element);
    SC.paintStage(els.detailArt, heroId);
    SC.mountWeather($('heroDetailWeather'));
    if (els.detailPanel) els.detailPanel.setAttribute('data-rarity', hero.rarity);
    if (els.detailTier) {
      els.detailTier.src = 'assets/ui/pack544/tier_' + String(hero.rarity).toLowerCase() + '.webp';
      els.detailTier.setAttribute('data-rarity', hero.rarity);
      els.detailTier.alt = '';
    }
    els.detailStars.innerHTML = starsHtml(hero.stars);
    els.detailEl.innerHTML = '<img class="dp-el-ico" src="' + elArt(hero.element) + '" alt="" draggable="false"><span>' + esc(t(EL_LABEL[hero.element] || 'rosterElLight')) + '</span>';
    els.detailEl.style.setProperty('--el', elMeta.badge);
    els.detailEl.setAttribute('data-element', hero.element);
    els.detailName.textContent = name;
    if (els.detailCopies) {
      const copies = (global.VeldrinGacha && typeof global.VeldrinGacha.getCopies === 'function') ? global.VeldrinGacha.getCopies(heroId) : 1;
      if (copies > 1) {
        els.detailCopies.hidden = false;
        els.detailCopies.textContent = fmt(t('gachaCopies'), { n: copies });
      } else {
        els.detailCopies.hidden = true;
        els.detailCopies.textContent = '';
      }
    }
    if (els.detailLevel) els.detailLevel.textContent = String(hero.level);
    if (els.detailPower) els.detailPower.textContent = Number(H.getHeroPower ? H.getHeroPower(heroId) : hero.power).toLocaleString('en-US');
    els.detailStats.innerHTML = SC.statsHtml(hero);
    if (els.detailSkills) els.detailSkills.innerHTML = SC.skillsHtml(heroId);
    fitSkillText(els.detailSkills);
    try { if (global.VeldrinSkillEnhance && global.VeldrinSkillEnhance.renderPanel) global.VeldrinSkillEnhance.renderPanel(heroId); } catch (e) { /* ignore */ }
    const scr = $('heroDetailScroll');
    if (scr) scr.scrollTop = 0;
    closeEquipPick();
    renderDetailEquip(heroId);
    sfxSelect();
    try {
      if (global.__veldrin && typeof global.__veldrin.showModal === 'function') global.__veldrin.showModal('modalHeroDetail');
    } catch (e) { /* ignore */ }
  }
  /* Fixed-height panel guard: long locale descriptions shrink one step so they
     always fit the 2-line skill card inside the identical 338du panel. */
  function fitSkillText(host) {
    if (!host) return;
    host.classList.remove('is-tight', 'is-tighter');
    const cards = host.querySelectorAll('.skill-desc');
    let max = 0;
    cards.forEach(function (d) { max = Math.max(max, d.scrollHeight - d.clientHeight); });
    if (max > 1) {
      host.classList.add('is-tight');
      host.querySelectorAll('.skill-desc').forEach(function (d) { max = Math.max(max, d.scrollHeight - d.clientHeight); });
      if (max > 1) host.classList.add('is-tighter');
    }
  }
  function refreshHeroDetail() {
    if (!detailHeroId || !els.detailModal) return;
    if (global.__veldrin && global.__veldrin.modal === 'modalHeroDetail') openHeroDetail(detailHeroId, true);
  }

  /* ── 9-slot equipment mini-grid inside Hero Detail (STEP 0.18) ──
     Tap any slot → picker lists fitting unequipped items from the Bag;
     equip / swap / unequip updates stats, power, Roster, Formation & Lobby live. */
  let pickSlot = null;
  function renderDetailEquip(heroId) {
    const E = global.VeldrinEquip;
    if (!els.equipGrid || !E) return;
    const eq = E.getEquippedByHero(heroId);
    const bonus = E.getHeroStats(heroId);
    let html = '';
    E.SLOTS.forEach(function (slot) {
      const it = eq[slot];
      const meta = E.SLOT_META[slot];
      const label = t(meta.tile);
      if (it) {
        const nm = E.itemName(it, lang());
        html += '<button class="de-slot is-filled" type="button" data-eqslot="' + slot + '" data-rarity="' + it.rarity + '" aria-label="' + esc(label + ' · ' + nm) + '" title="' + esc(nm) + '">' +
          '<img class="de-ico" src="' + esc(it.icon) + '" alt="" draggable="false" decoding="async">' +
          '<span class="de-slot-lbl">' + esc(label) + '</span>' +
        '</button>';
      } else {
        html += '<button class="de-slot is-empty" type="button" data-eqslot="' + slot + '" aria-label="' + esc(label) + '" title="' + esc(label) + '">' +
          '<span class="de-plus" aria-hidden="true">+</span>' +
          '<span class="de-slot-lbl">' + esc(label) + '</span>' +
        '</button>';
      }
    });
    els.equipGrid.innerHTML = html;
    if (els.equipPower) {
      els.equipPower.textContent = bonus.power > 0
        ? fmt(t('equipPowerBonus'), { n: Number(bonus.power).toLocaleString('en-US') }) : '';
    }
  }
  function closeEquipPick() {
    pickSlot = null;
    if (els.equipPick) els.equipPick.hidden = true;
  }
  function openEquipPick(slot) {
    const E = global.VeldrinEquip;
    if (!detailHeroId || !E || !els.equipPick) return;
    pickSlot = slot;
    const cur = E.getSlotItem(detailHeroId, slot);
    const meta = E.SLOT_META[slot];
    if (els.equipPickTitle) els.equipPickTitle.textContent = t('equipPickTitle') + ' · ' + t(meta.label);
    const inv = E.getInventory().filter(function (it) { return !it.equippedBy && E.fitsSlot(it, slot); });
    inv.sort(function (a, b) { return E.rarityRank(b.rarity) - E.rarityRank(a.rarity) || b.power - a.power; });
    let html = '';
    if (cur) {
      html += '<div class="ep-cur" data-rarity="' + cur.rarity + '">' +
        '<img class="ep-ico" src="' + esc(cur.icon) + '" alt="" draggable="false" decoding="async">' +
        '<span class="ep-info"><b>' + esc(E.itemName(cur, lang())) + '</b><span class="ep-stats">' + E.statRowHtml(cur) + '</span></span>' +
        '<button class="ep-unequip" type="button" data-eq-unequip="' + esc(cur.uid) + '">' + esc(t('equipBtnUnequip')) + '</button>' +
      '</div>';
    }
    if (!inv.length) {
      html += '<p class="ep-empty">' + esc(t('equipPickEmpty')) + '</p>';
    } else {
      html += inv.map(function (it) {
        return '<button class="ep-item" type="button" data-eq-equip="' + esc(it.uid) + '" data-rarity="' + it.rarity + '">' +
          '<img class="ep-ico" src="' + esc(it.icon) + '" alt="" draggable="false" decoding="async">' +
          '<span class="ep-info"><b>' + esc(E.itemName(it, lang())) + '</b><span class="ep-stats">' + E.statRowHtml(it) + '</span></span>' +
          '<span class="ep-go">' + esc(t('equipBtnEquip')) + '</span>' +
        '</button>';
      }).join('');
    }
    els.equipPickList.innerHTML = html;
    els.equipPick.hidden = false;
    sfxSelect();
  }
  function onEquipPickClick(e) {
    const E = global.VeldrinEquip;
    if (!E) return;
    const uneq = e.target.closest ? e.target.closest('[data-eq-unequip]') : null;
    if (uneq) {
      const uid = uneq.getAttribute('data-eq-unequip');
      const item = E.getItem(uid);
      const res = E.unequip(uid);
      closeEquipPick();
      if (res.ok && item) { sfxConfirm(); toast(fmt(t('equipUnequipDone'), { name: E.itemName(item, lang()) })); }
      return;
    }
    const eqb = e.target.closest ? e.target.closest('[data-eq-equip]') : null;
    if (eqb && detailHeroId && pickSlot) {
      const uid = eqb.getAttribute('data-eq-equip');
      const item = E.getItem(uid);
      const res = E.equip(uid, detailHeroId, pickSlot);
      if (res.ok && item) { closeEquipPick(); sfxConfirm(); toast(fmt(t('equipEquipDone'), { name: E.itemName(item, lang()) })); }
    }
  }
  function updateI18nFields() {
    if (els.search) {
      els.search.placeholder = t('rosterSearchPlaceholder');
      els.search.setAttribute('aria-label', t('rosterSearchAria'));
    }
    if (els.dockSlots) els.dockSlots.setAttribute('aria-label', t('rosterCurrentTeam'));
  }

  /* ── assignment flow ──────────────────────────────────────────── */
  function assign(heroId, slotIndex) {
    const hero = H.getHero(heroId);
    if (!hero) return;
    localChange = true;
    const changed = H.setSlot(slotIndex, heroId);
    localChange = false;
    if (!changed) {
      sfxClick();
      toast(t('rosterSameHero'));
      selectedHero = null; armedSlot = -1;
      renderGrid(); renderDock();
      return;
    }
    const name = H.shortName(heroId, lang());
    sfxConfirm();
    toast(fmt(t(slotIndex === 0 ? 'rosterLeaderPlaced' : 'rosterPlaced'), { name: name, slot: SLOT_LABEL[slotIndex] }));
    selectedHero = null; armedSlot = -1;
    renderAll();
  }
  function onHeroPick(id) {
    if (!H.getHero(id)) return;
    if (armedSlot >= 0) { assign(id, armedSlot); return; }
    sfxSelect();
    selectedHero = (selectedHero === id) ? null : id;
    renderGrid(); renderDock();
  }
  function onSlotClick(index) {
    if (index < 0 || index >= H.TEAM_SIZE) return;
    if (selectedHero) { assign(selectedHero, index); return; }
    sfxSelect();
    armedSlot = (armedSlot === index) ? -1 : index;
    renderGrid(); renderDock();
  }

  /* ── 자동 편성: top 5 highest-power heroes (live equip bonus included) →
     balanced Back 1 · Mid 2 · Front 2 formation, Lobby slot 1 + Roster +
     Formation + Combat Power updated live. */
  function autoFormation() {
    const ids = H.getOwnedIds();
    if (!ids.length) return;
    const order = {};
    ids.forEach(function (id, i) { order[id] = i; });
    const ranked = ids.slice().sort(function (a, b) {
      const pa = H.getHeroPower(a), pb = H.getHeroPower(b);
      if (pb !== pa) return pb - pa;
      const ha = H.getHero(a), hb = H.getHero(b);
      const rd = H.rarityRank(hb.rarity) - H.rarityRank(ha.rarity);
      if (rd !== 0) return rd;
      return order[a] - order[b];
    });
    const top = ranked.slice(0, H.TEAM_SIZE);
    localChange = true;
    try {
      for (let i = 0; i < top.length; i++) H.setSlot(i, top[i]);
    } finally { localChange = false; }
    if (global.VeldrinFormation && typeof global.VeldrinFormation.autoArrange === 'function') {
      try { global.VeldrinFormation.autoArrange(); } catch (e) { /* ignore */ }
    }
    selectedHero = null; armedSlot = -1; teamMode = false;
    renderAll();
    sfxConfirm();
    toast(t('rosterAutoFormationDone'));
  }
  function toggleFav(btn) {
    const id = btn.getAttribute('data-fav');
    if (!H.getHero(id)) return;
    const i = state.favorites.indexOf(id);
    let on;
    if (i >= 0) { state.favorites.splice(i, 1); on = false; } else { state.favorites.push(id); on = true; }
    saveState();
    btn.classList.toggle('is-on', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    const card = btn.parentNode;
    if (card) card.classList.toggle('is-fav', on);
    toast(t(on ? 'rosterFavOn' : 'rosterFavOff'));
  }
  function resetFilters() {
    state.rarity = 'all'; state.element = 'all'; state.equipped = 'all';
    state.sortBy = 'rarity'; state.sortDir = 'desc'; state.search = '';
    openGroup = '';
    if (els.search) els.search.value = '';
    saveState();
    renderAll();
    toast(t('rosterResetDone'));
  }

  /* ── Hero screen tabs: 보유 목록 | 합성 ─────────────────────── */
  function setTab(tab) {
    const next = (tab === 'fusion') ? 'fusion' : 'list';
    activeTab = next;
    if (els.view) els.view.classList.toggle('is-fusion', next === 'fusion');
    if (els.tabList) {
      els.tabList.classList.toggle('is-active', next === 'list');
      els.tabList.setAttribute('aria-selected', next === 'list' ? 'true' : 'false');
    }
    if (els.tabFusion) {
      els.tabFusion.classList.toggle('is-active', next === 'fusion');
      els.tabFusion.setAttribute('aria-selected', next === 'fusion' ? 'true' : 'false');
    }
    if (next === 'fusion') {
      if (global.VeldrinFusion && typeof global.VeldrinFusion.repaint === 'function') global.VeldrinFusion.repaint();
    } else {
      renderAll();
    }
  }

  /* ── open / close ─────────────────────────────────────────────── */
  function open() {
    if (isOpen) return;
    if (!bound) init();
    isOpen = true;
    selectedHero = null; armedSlot = -1; openGroup = ''; teamMode = false; detailHeroId = null;
    setTab('list');
    renderAll();
    els.view.removeAttribute('inert');
    try { els.view.inert = false; } catch (e) { /* ignore */ }
    els.view.setAttribute('aria-hidden', 'false');
    void els.view.offsetWidth;
    els.view.classList.add('is-open');
    if (els.lobbyFrame) {
      els.lobbyFrame.setAttribute('inert', '');
      try { els.lobbyFrame.inert = true; } catch (e) { /* ignore */ }
    }
    document.body.classList.add('roster-open');
    try { if (global.__veldrin && typeof global.__veldrin.syncMotion === 'function') global.__veldrin.syncMotion(); } catch (e) { /* ignore */ }
    setTimeout(function () {
      try { els.back.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
    }, 140);
  }
  function el(e) { return e; }
  function el(e) { return e; }
  function close(immediate) {
    if (!isOpen) return;
    isOpen = false;
    selectedHero = null; armedSlot = -1; teamMode = false; detailHeroId = null;
    if (els.view) els.view.classList.remove('is-fusion');
    activeTab = 'list';
    try {
      if (global.__veldrin && global.__veldrin.modal === 'modalHeroDetail' && typeof global.__veldrin.hideModal === 'function') global.__veldrin.hideModal('modalHeroDetail');
    } catch (e) { /* ignore */ }
    els.view.classList.remove('is-open');
    els.view.classList.remove('is-team-mode');
    els.view.setAttribute('aria-hidden', 'true');
    els.view.setAttribute('inert', '');
    try { els.view.inert = true; } catch (e) { /* ignore */ }
    if (els.lobbyFrame) {
      els.lobbyFrame.removeAttribute('inert');
      try { els.lobbyFrame.inert = false; } catch (e) { /* ignore */ }
    }
    document.body.classList.remove('roster-open');
    try { if (global.__veldrin && typeof global.__veldrin.syncMotion === 'function') global.__veldrin.syncMotion(); } catch (e) { /* ignore */ }
    if (!immediate) {
      try {
        const nav = $('navHeroes');
        if (nav) nav.focus({ preventScroll: true });
      } catch (e) { /* ignore */ }
    }
  }
  function toggle() { if (isOpen) close(); else open(); }

  /* ── bindings ─────────────────────────────────────────────────── */
  function init() {
    if (bound) return;
    bound = true;
    els = {
      view: $('rosterView'),
      lobbyFrame: $('lobbyFrame'),
      back: $('rosterBack'),
      search: $('rosterSearch'),
      sortSelect: $('rosterSort'),
      dir: $('rosterDir'),
      owned: $('rosterOwned'),
      count: $('rosterCount'),
      gold: $('rosterGold'),
      gems: $('rosterGems'),
      countAll: $('countAll'), countUR: $('countUR'), countSSR: $('countSSR'), countSR: $('countSR'), countR: $('countR'), countN: $('countN'),
      railElementBtn: $('railElementBtn'), railElementOpts: $('railElementOpts'), railElementVal: $('railElementVal'),
      railEquippedBtn: $('railEquippedBtn'), railEquippedOpts: $('railEquippedOpts'), railEquippedVal: $('railEquippedVal'),
      railSortBtn: $('railSortBtn'), railSortOpts: $('railSortOpts'), railSortVal: $('railSortVal'),
      reset: $('rosterReset'),
      grid: $('rosterGrid'),
      empty: $('rosterEmpty'),
      dockSlots: $('dockSlots'),
      dockPower: $('dockPower'),
      dockHint: $('dockHint'),
      battleBtn: $('rosterBattleBtn'),
      autoBtn: $('rosterAutoBtn'),
      detailBtn: $('rosterDetailBtn'),
      detailModal: $('modalHeroDetail'),
      detailPanel: $('heroDetailPanel'),
      detailArt: $('heroDetailArt'),
      detailTier: $('heroDetailTier'),
      detailStars: $('heroDetailStars'),
      detailEl: $('heroDetailEl'),
      detailName: $('heroDetailName'),
      detailCopies: $('heroDetailCopies'),
      detailLevel: $('heroDetailLevel'),
      detailPower: $('heroDetailPower'),
      detailStats: $('heroDetailStats'),
      detailSkills: $('heroDetailSkills'),
      detailTeamBtn: $('heroDetailTeamBtn'),
      equipGrid: $('heroDetailEquipGrid'),
      equipPower: $('heroDetailEquipPower'),
      equipPick: $('heroDetailEquipPick'),
      equipPickTitle: $('heroDetailEquipPickTitle'),
      equipPickList: $('heroDetailEquipPickList'),
      equipPickClose: $('heroDetailEquipPickClose'),
      tabList: $('rosterTabList'),
      tabFusion: $('rosterTabFusion')
    };
    if (!els.view) return;

    updateI18nFields();

    els.back.addEventListener('click', function () { sfxBack(); close(); });

    // Hero screen tabs — 보유 목록 | 합성 (Hero Fusion panel)
    if (els.tabList) els.tabList.addEventListener('click', function () { if (activeTab === 'list') { sfxClick(); return; } sfxClick(); setTab('list'); });
    if (els.tabFusion) els.tabFusion.addEventListener('click', function () { if (activeTab === 'fusion') { sfxClick(); return; } sfxClick(); setTab('fusion'); });
    // live skill-enhance updates → refresh the +Lv chip on the detail skill cards
    function refreshDetailSkillCards() {
      if (!detailHeroId) return;
      const host = $('heroDetailSkills');
      if (host) { host.innerHTML = SC.skillsHtml(detailHeroId); fitSkillText(host); }
    }
    document.addEventListener('veldrin:skillup', refreshDetailSkillCards);
    document.addEventListener('veldrin:skills', refreshDetailSkillCards);
    // live copy updates (fusion / summon) → refresh roster card ×N badges
    document.addEventListener('veldrin:copies', function () {
      if (!bound || !els.grid) return;
      renderGrid();
    });

    // rarity tabs
    els.view.querySelectorAll('.rail-tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const v = btn.getAttribute('data-rarity');
        if (state.rarity === v) { sfxClick(); return; }
        sfxClick();
        state.rarity = v;
        saveState();
        renderAll();
      });
    });

    // accordion groups
    function bindGroup(name) {
      const btn = els['rail' + name + 'Btn'];
      const opts = els['rail' + name + 'Opts'];
      btn.addEventListener('click', function () {
        sfxClick();
        const g = name.toLowerCase();
        openGroup = (openGroup === g) ? '' : g;
        paintRail();
      });
      opts.addEventListener('click', function (e) {
        const chip = e.target.closest ? e.target.closest('.opt-chip') : null;
        if (!chip) return;
        sfxClick();
        if (chip.hasAttribute('data-element')) state.element = chip.getAttribute('data-element');
        else if (chip.hasAttribute('data-equipped')) state.equipped = chip.getAttribute('data-equipped');
        else if (chip.hasAttribute('data-sort')) state.sortBy = chip.getAttribute('data-sort');
        openGroup = '';
        saveState();
        renderAll();
      });
    }
    bindGroup('Element');
    bindGroup('Equipped');
    bindGroup('Sort');

    els.reset.addEventListener('click', function () { sfxClick(); resetFilters(); });

    // search
    els.search.addEventListener('input', function () {
      state.search = els.search.value || '';
      renderGrid();
    });

    // top sort select + direction toggle
    els.sortSelect.addEventListener('change', function () {
      if (SORT_KEYS.indexOf(els.sortSelect.value) < 0) return;
      sfxClick();
      state.sortBy = els.sortSelect.value;
      saveState();
      renderAll();
    });
    els.dir.addEventListener('click', function () {
      sfxClick();
      state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
      saveState();
      renderAll();
    });

    // grid: hero pick + favorite toggle (delegation)
    els.grid.addEventListener('click', function (e) {
      const fav = e.target.closest ? e.target.closest('.rc-fav') : null;
      if (fav) { e.stopPropagation(); sfxClick(); toggleFav(fav); return; }
      const card = e.target.closest ? e.target.closest('.rcard-btn') : null;
      if (!card) return;
      onHeroPick(card.getAttribute('data-hero'));
    });

    // dock slots (delegation)
    els.dockSlots.addEventListener('click', function (e) {
      const slot = e.target.closest ? e.target.closest('.dock-slot') : null;
      if (!slot) return;
      onSlotClick(parseInt(slot.getAttribute('data-slot'), 10));
    });

    // dock split pair (left 전투 대형 · right 자동 편성)
    if (els.battleBtn) {
      els.battleBtn.addEventListener('click', function () {
        sfxClick();
        if (global.VeldrinFormation && typeof global.VeldrinFormation.open === 'function') global.VeldrinFormation.open();
      });
    }
    if (els.autoBtn) {
      els.autoBtn.addEventListener('click', function () {
        autoFormation();
      });
    }

    // dock 상세 정보 → clean hero detail modal (selected hero, else the leader)
    if (els.detailBtn) {
      els.detailBtn.addEventListener('click', function () {
        const slots = H.getTeamSlots();
        const id = selectedHero || slots[0] || H.getOwnedIds()[0];
        if (!id) return;
        openHeroDetail(id);
      });
    }
    if (els.detailModal) {
      els.detailModal.addEventListener('click', function (e) {
        const closer = e.target.closest ? e.target.closest('[data-close], [data-close-scrim]') : null;
        if (!closer) return;
        sfxBack();
        try { if (global.__veldrin && typeof global.__veldrin.hideModal === 'function') global.__veldrin.hideModal('modalHeroDetail'); } catch (err) { /* ignore */ }
      });
    }
    if (els.equipGrid) {
      els.equipGrid.addEventListener('click', function (e) {
        const slot = e.target.closest ? e.target.closest('[data-eqslot]') : null;
        if (!slot) return;
        openEquipPick(slot.getAttribute('data-eqslot'));
      });
    }
    if (els.equipPickList) els.equipPickList.addEventListener('click', onEquipPickClick);
    if (els.equipPickClose) els.equipPickClose.addEventListener('click', function () { sfxBack(); closeEquipPick(); });
    // 팀 편성 CTA inside the detail modal → close modal, select hero, enter team edit mode
    if (els.detailTeamBtn) {
      els.detailTeamBtn.addEventListener('click', function () {
        if (!detailHeroId) return;
        const id = detailHeroId;
        sfxConfirm();
        try { if (global.__veldrin && typeof global.__veldrin.hideModal === 'function') global.__veldrin.hideModal('modalHeroDetail'); } catch (err) { /* ignore */ }
        selectedHero = id;
        armedSlot = -1;
        teamMode = true;
        renderAll();
        toast(t('rosterTeamModeOn'));
      });
    }

    // Escape closes the roster (when no modal is stacked on top)
    document.addEventListener('keydown', function (e) {
      if (!isOpen) return;
      if (e.key === 'Escape' && !(global.__veldrin && global.__veldrin.modal)) {
        e.preventDefault();
        sfxBack();
        close();
      }
    });

    // hero registry events (external swaps, resets)
    H.subscribe(function (ev) {
      if (localChange) return;
      if (ev.type === 'hero' || ev.type === 'reset' || ev.type === 'resources') {
        renderAll();
      } else if (ev.type === 'formation') {
        if (els.dockPower) els.dockPower.textContent = Number(H.getTeamPower()).toLocaleString('en-US');
      } else if (ev.type === 'equip') {
        renderAll();
        refreshHeroDetail();
      }
    });

    // language switched (Settings modal)
    document.addEventListener('veldrin:lang', function () {
      updateI18nFields();
      renderAll();
      refreshHeroDetail();
      if (activeTab === 'fusion' && global.VeldrinFusion && typeof global.VeldrinFusion.repaint === 'function') global.VeldrinFusion.repaint();
    });

    renderAll();
  }

  global.VeldrinRoster = {
    init: init,
    open: open,
    close: close,
    toggle: toggle,
    get isOpen() { return isOpen; },
    openWithHero: function (heroId) {
      if (!H.getHero(heroId)) return;
      if (!isOpen) open();
      if (!bound) init();
      selectedHero = heroId; armedSlot = -1; teamMode = true;
      renderAll();
      toast(t('rosterTeamModeOn'));
    },
    refresh: function () { if (bound) renderAll(); }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
