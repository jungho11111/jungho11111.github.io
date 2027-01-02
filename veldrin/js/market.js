/* ═══════════════════════════════════════════════════════════════
   VELDRIN KNIGHTS — STEP 0.29 GOLD MARKET (정석 리스트형)
   • 100% free Gold pricing — no price caps, no gems, no 1:1 gifting
   • Buy tab  (구매)      : ① 정석 리스트형
        좌측 분류 레일 (전체 · 영웅 · 무기 · 방어구 · 장신구 · 유물 + 카운트)
        상단 검색 · 정렬(최저가순/최신순/등급순) · 등급 필터(전체/UR/SSR/SR/R/N)
        가로 리스트 행 = 아이콘 + 이름·등급·부위·전투력 | 옵션(ATK/DEF/HP) | 가격 + 구매
        ✕ 판매자 열/표시 없음 (시안 ①에서 삭제)
   • Sell tab (판매 등록) : 장비·유물(미장착) 또는 SSR·UR 영웅 여유 사본
        → type ANY Gold price → list
   • Mine tab (내 거래)   : my active listings (row list) → cancel (escrow returned)
   • Hero trade: SSR · UR only (Gold). SR · R · N heroes are locked.
   ═══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const E = global.VeldrinEquip;
  const H = global.VeldrinHeroes;
  const I18n = global.VeldrinI18n;
  const Audio = global.VeldrinAudio;

  /* part → category rail group (matches equip.js PART_GROUP) */
  const GROUPS = ['all', 'hero', 'weapon', 'armor', 'accessory', 'relic'];
  const GROUP_OF = {
    weapon: 'weapon',
    helm: 'armor', chest: 'armor', arms: 'armor', boots: 'armor',
    ring: 'accessory', neck: 'accessory',
    relic: 'relic'
  };
  const GROUP_LABEL = {
    all: 'marketCatAll', hero: 'marketCatHero', weapon: 'marketCatWeapon', armor: 'marketCatArmor',
    accessory: 'marketCatAccessory', relic: 'marketCatRelic'
  };
  const ELEMENT_KEY = { fire: 'rosterElFire', water: 'rosterElWater', wind: 'rosterElWind', light: 'rosterElLight', dark: 'rosterElDark' };
  const ROLE_KEY = { attacker: 'roleAttacker', tank: 'roleTank', healer: 'roleHealer', mage: 'roleMage', support: 'roleSupport', assassin: 'roleAssassin', archer: 'roleArcher' };

  let bound = false;
  let isOpen = false;
  let els = {};
  let tab = 'buy';               // buy | sell | mine
  let pickedUid = null;
  let pickedHero = null;         // heroId chosen in the hero sell grid
  let sellKind = 'gear';         // gear | hero
  let resultKey = '';
  let resultVars = null;

  /* buy-list filter / sort state (reset on every open) */
  let partFilter = 'all';
  let rarityFilter = 'all';
  let sortMode = 'price';        // price | new | rarity
  let query = '';

  function $(id) { return document.getElementById(id); }
  function lang() { return (I18n && I18n.lang) || document.documentElement.dataset.lang || 'ko'; }
  function t(key, vars) {
    let s = I18n ? I18n.t(key) : key;
    if (vars) s = String(s).replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; });
    return s;
  }
  function esc(s) { return E.esc(s); }
  function fmtNum(n) { return E.fmtNum(n); }
  function bz(ms) {
    try {
      const st = global.__veldrin && global.__veldrin.state;
      if (st && st.haptics && typeof navigator.vibrate === 'function') navigator.vibrate(ms || 16);
    } catch (e) { /* ignore */ }
  }
  function sfxClick() { try { Audio.click(); } catch (e) { /* ignore */ } bz(16); }
  function sfxSelect() { try { Audio.select(); } catch (e) { /* ignore */ } bz(14); }
  function sfxConfirm() { try { Audio.confirm(); } catch (e) { /* ignore */ } bz(20); }
  function sfxBack() { try { Audio.back(); } catch (e) { /* ignore */ } bz(14); }
  function sfxBlocked() { try { Audio.blocked(); } catch (e) { /* ignore */ } bz(24); }
  function toast(msg) {
    try { if (global.__veldrin && typeof global.__veldrin.toast === 'function') global.__veldrin.toast(msg); } catch (e) { /* ignore */ }
  }
  function showModal(id) { if (global.__veldrin && global.__veldrin.showModal) global.__veldrin.showModal(id); }
  function hideModal(id) { if (global.__veldrin && global.__veldrin.hideModal) global.__veldrin.hideModal(id); }
  function partOf(item) { return (item && item.part) || 'weapon'; }
  function groupOf(item) { return GROUP_OF[partOf(item)] || 'weapon'; }
  function tierIcon(rarity) { return 'assets/ui/pack544/tier_' + String(rarity || 'n').toLowerCase() + '.webp'; }
  function partText(item) { return E.partLabel(partOf(item)); }

  /* ── hero trade helpers (SSR · UR only) ──────────────────────── */
  function heroTradable(id) { return E.heroTradable ? E.heroTradable(id) : false; }
  function heroArt(id) { const h = H.getHero(id); return (h && (h.cardArtSrc || h.portraitSrc)) || ''; }
  function heroMetaHtml(id) {
    const el = H.elementOf(id), role = H.roleOf(id);
    return '<span class="mkt-hero-chip">' + esc(t(ELEMENT_KEY[el] || 'rosterElLight')) + '</span>' +
      '<span class="mkt-hero-chip">' + esc(t(ROLE_KEY[role] || 'roleAttacker')) + '</span>';
  }
  function heroIdHtml(heroId) {
    const nm = H.displayName(heroId, lang());
    const rarity = H.rarityOf(heroId);
    return '<span class="mkt-icon mkt-icon-hero"><img src="' + esc(heroArt(heroId)) + '" alt="" draggable="false" decoding="async">' +
        '<img class="mkt-icon-tier" src="' + tierIcon(rarity) + '" alt="" draggable="false"></span>' +
      '<div class="mkt-row-id">' +
        '<b class="mkt-name">' + esc(nm) + '</b>' +
        '<span class="mkt-sub"><i class="mkt-rar">' + esc(rarity) + '</i>' +
          '<em class="mkt-part">' + esc(t('marketCatHero')) + '</em>' +
          '<em class="mkt-sep" aria-hidden="true">·</em>' +
          '<span class="mkt-pw">' + esc(t('equipTradeable')) + '</span>' +
        '</span>' +
      '</div>' +
      '<div class="mkt-row-stats">' + heroMetaHtml(heroId) + '</div>';
  }
  function heroBuyRowHtml(entry) {
    const l = entry.l;
    return '<article class="mkt-row mkt-row-hero" data-rarity="' + esc(l.rarity) + '" data-hero-listing="' + esc(l.id) + '" data-group="hero">' +
      heroIdHtml(l.heroId) +
      '<div class="mkt-row-buy">' +
        '<span class="mkt-price"><img src="assets/ui/pack544/ico_gold.webp" alt="" draggable="false" decoding="async"><b>' + fmtNum(l.price) + '</b></span>' +
        '<button class="mkt-buy" type="button" data-buy-hero="' + esc(l.id) + '"><span>' + esc(t('marketBuyBtn')) + '</span></button>' +
      '</div>' +
    '</article>';
  }

  /* ── staged item row (shared shape by buy list + my listings) ── */
  function itemIdHtml(it) {
    const nm = E.itemName(it, lang());
    return '<span class="mkt-icon"><img src="' + esc(it.icon) + '" alt="" draggable="false" decoding="async">' +
        '<img class="mkt-icon-tier" src="' + tierIcon(it.rarity) + '" alt="" draggable="false"></span>' +
      '<div class="mkt-row-id">' +
        '<b class="mkt-name">' + esc(nm) + '</b>' +
        '<span class="mkt-sub"><i class="mkt-rar">' + esc(it.rarity) + '</i>' +
          '<em class="mkt-part">' + esc(partText(it)) + '</em>' +
          '<em class="mkt-sep" aria-hidden="true">·</em>' +
          '<span class="mkt-pw">' + esc(t('rosterPower')) + ' +' + fmtNum(it.power) + '</span>' +
        '</span>' +
      '</div>' +
      '<div class="mkt-row-stats">' + E.statRowHtml(it) + '</div>';
  }

  function buyRowHtml(entry) {
    const l = entry.l;
    const it = l.item;
    return '<article class="mkt-row" data-rarity="' + esc(it.rarity) + '" data-listing="' + esc(l.id) + '" data-group="' + groupOf(it) + '">' +
      itemIdHtml(it) +
      '<div class="mkt-row-buy">' +
        '<span class="mkt-price"><img src="assets/ui/pack544/ico_gold.webp" alt="" draggable="false" decoding="async"><b>' + fmtNum(l.price) + '</b></span>' +
        '<button class="mkt-buy" type="button" data-buy="' + esc(l.id) + '"><span>' + esc(t('marketBuyBtn')) + '</span></button>' +
      '</div>' +
    '</article>';
  }

  /* ── buy filters (gear/relic items + SSR·UR hero listings) ───── */
  function norm(s) { return String(s == null ? '' : s).toLowerCase().replace(/\s+/g, ' ').trim(); }
  function entryRarity(e) { return e.kind === 'hero' ? e.l.rarity : e.l.item.rarity; }
  function entryGroup(e) { return e.kind === 'hero' ? 'hero' : groupOf(e.l.item); }
  function searchBlob(e) {
    if (e.kind === 'hero') {
      const h = H.getHero(e.l.heroId) || {};
      const names = h.names ? [h.names.ko, h.names.en, h.names.ja, h.names.tw].join(' ') : '';
      const el = H.elementOf(e.l.heroId), role = H.roleOf(e.l.heroId);
      return norm(names + ' ' + e.l.rarity + ' ' + t('marketCatHero') + ' ' + t(ELEMENT_KEY[el] || '') + ' ' + t(ROLE_KEY[role] || '') + ' ' + e.l.heroId);
    }
    const it = e.l.item;
    const names = it.name ? [it.name.ko, it.name.en, it.name.ja, it.name.tw].join(' ') : '';
    return norm(names + ' ' + it.rarity + ' ' + partText(it) + ' ' + partOf(it));
  }
  function matchesBase(e) {
    if (rarityFilter !== 'all' && entryRarity(e) !== rarityFilter) return false;
    if (query && searchBlob(e).indexOf(query) < 0) return false;
    return true;
  }
  function sortEntries(list) {
    const arr = list.slice();
    if (sortMode === 'price') {
      arr.sort(function (a, b) {
        return a.l.price - b.l.price || E.rarityRank(entryRarity(b)) - E.rarityRank(entryRarity(a)) || b.i - a.i;
      });
    } else if (sortMode === 'new') {
      arr.sort(function (a, b) { return ((b.l.t || 0) - (a.l.t || 0)) || (b.i - a.i); });
    } else {
      arr.sort(function (a, b) {
        return E.rarityRank(entryRarity(b)) - E.rarityRank(entryRarity(a)) || a.l.price - b.l.price || b.i - a.i;
      });
    }
    return arr;
  }

  function paintCats(counts) {
    if (!els.cats) return;
    els.cats.innerHTML = GROUPS.map(function (g) {
      const on = partFilter === g;
      return '<button class="mkt-cat' + (on ? ' is-active' : '') + '" type="button" data-part="' + g + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
        '<span>' + esc(t(GROUP_LABEL[g])) + '</span><i>' + (counts[g] || 0) + '</i></button>';
    }).join('');
  }

  function paintBuy() {
    const rawGear = E.getMarket();
    const rawHero = E.getHeroMarket ? E.getHeroMarket() : [];
    const base = [];
    const counts = { all: 0, hero: 0, weapon: 0, armor: 0, accessory: 0, relic: 0 };
    rawGear.forEach(function (l, i) {
      const e = { kind: 'item', l: l, i: i };
      if (!matchesBase(e)) return;
      base.push(e);
      counts.all++;
      counts[groupOf(l.item)]++;
    });
    rawHero.forEach(function (l, i) {
      const e = { kind: 'hero', l: l, i: i };
      if (!matchesBase(e)) return;
      base.push(e);
      counts.all++;
      counts.hero++;
    });
    paintCats(counts);

    const list = sortEntries(base.filter(function (en) { return partFilter === 'all' || entryGroup(en) === partFilter; }));
    if (els.buyList) els.buyList.innerHTML = list.map(function (en) { return en.kind === 'hero' ? heroBuyRowHtml(en) : buyRowHtml(en); }).join('');
    if (els.buyEmpty) {
      els.buyEmpty.hidden = list.length > 0;
      els.buyEmpty.textContent = t((rawGear.length + rawHero.length) ? 'marketNoMatch' : 'marketEmpty');
    }
    if (els.buyList) els.buyList.hidden = list.length === 0;
    if (els.buyCount) els.buyCount.textContent = String(rawGear.length + rawHero.length);
    if (els.tradeNote) {
      let gear = 0, relic = 0, hero = rawHero.length;
      rawGear.forEach(function (l) { if (groupOf(l.item) === 'relic') relic++; else gear++; });
      els.tradeNote.textContent = t('marketTradableNote', { gear: gear, relic: relic, hero: hero });
    }
  }

  /* ── sell tab ────────────────────────────────────────────────── */
  function sellSlotHtml(it) {
    const nm = E.itemName(it, lang());
    return '<button class="mkt-pick-slot' + (pickedUid === it.uid ? ' is-picked' : '') + '" type="button" data-pick="' + esc(it.uid) + '" data-rarity="' + it.rarity + '" aria-label="' + esc(nm) + '" title="' + esc(nm) + '">' +
      '<img src="' + esc(it.icon) + '" alt="" draggable="false" decoding="async">' +
      '<span class="mkt-pick-rar">' + it.rarity + '</span>' +
    '</button>';
  }
  function heroSellSlotHtml(heroId) {
    const nm = H.displayName(heroId, lang());
    const rarity = H.rarityOf(heroId);
    const spares = E.heroSpares ? E.heroSpares(heroId) : 0;
    return '<button class="mkt-pick-slot is-hero' + (pickedHero === heroId ? ' is-picked' : '') + (spares < 1 ? ' is-empty' : '') + '" type="button" data-pick-hero="' + esc(heroId) + '" data-rarity="' + esc(rarity) + '" aria-label="' + esc(nm) + '" title="' + esc(nm) + '">' +
      '<img src="' + esc(heroArt(heroId)) + '" alt="" draggable="false" decoding="async">' +
      '<span class="mkt-pick-rar">' + esc(rarity) + '</span>' +
      (spares > 0 ? '<span class="mkt-pick-spare">×' + spares + '</span>' : '') +
    '</button>';
  }
  function heroSellList() {
    const out = [];
    H.getAllIds().forEach(function (id) { if (heroTradable(id)) out.push(id); });
    return out;
  }
  function paintSellKind() {
    if (els.sellKindBar) {
      els.sellKindBar.querySelectorAll('.mkt-kind').forEach(function (b) {
        const on = b.getAttribute('data-sellkind') === sellKind;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    if (els.heroLock) els.heroLock.hidden = sellKind !== 'hero';
  }
  function paintSellPickGrid() {
    paintSellKind();
    if (sellKind === 'hero') {
      const list = heroSellList();
      if (pickedHero && list.indexOf(pickedHero) < 0) pickedHero = null;
      if (els.sellItems) els.sellItems.innerHTML = list.map(heroSellSlotHtml).join('');
      return;
    }
    const inv = E.getInventory().filter(function (it) { return !it.equippedBy; });
    if (pickedUid && !inv.some(function (it) { return it.uid === pickedUid; })) pickedUid = null;
    if (els.sellItems) els.sellItems.innerHTML = inv.map(sellSlotHtml).join('');
  }
  function paintSellPicked() {
    if (!els.sellPick) return;
    if (sellKind === 'hero') {
      const id = pickedHero;
      const copies = id && E.heroCopies ? E.heroCopies(id) : 0;
      const spares = id && E.heroSpares ? E.heroSpares(id) : 0;
      const canList = !!(id && spares >= 1);
      if (els.listBtn) els.listBtn.disabled = !canList;
      if (els.priceInput) els.priceInput.disabled = !canList;
      if (!id) {
        els.sellPick.innerHTML = '<p class="mkt-hint">' + esc(t('marketHeroPickItem')) + '</p>';
        return;
      }
      const nm = H.displayName(id, lang());
      const rarity = H.rarityOf(id);
      els.sellPick.innerHTML =
        '<div class="mkt-picked-row">' +
          '<span class="mkt-icon mkt-icon-hero"><img src="' + esc(heroArt(id)) + '" alt="" draggable="false" decoding="async">' +
            '<img class="mkt-icon-tier" src="' + tierIcon(rarity) + '" alt="" draggable="false"></span>' +
          '<div class="mkt-picked-info">' +
            '<b class="mkt-name">' + esc(nm) + '</b>' +
            '<span class="mkt-sub"><i class="mkt-rar">' + esc(rarity) + '</i><em class="mkt-part">' + esc(t('marketCatHero')) + '</em>' +
              '<em class="mkt-sep" aria-hidden="true">·</em><span class="mkt-pw">' + esc(t('marketHeroCopiesInfo', { n: copies, s: spares })) + '</span></span>' +
            '<span class="mkt-picked-stats">' + heroMetaHtml(id) + '</span>' +
            (canList ? '' : '<p class="mkt-hint mkt-hint-warn">' + esc(t('marketHeroNoSpare', { n: copies })) + '</p>') +
          '</div>' +
        '</div>';
      return;
    }
    const it = pickedUid ? E.getInventory().filter(function (x) { return x.uid === pickedUid; })[0] : null;
    if (els.listBtn) els.listBtn.disabled = !it;
    if (els.priceInput) els.priceInput.disabled = !it;
    if (!it) {
      els.sellPick.innerHTML = '<p class="mkt-hint">' + esc(t('marketPickItem')) + '</p>';
      return;
    }
    els.sellPick.innerHTML =
      '<div class="mkt-picked-row">' +
        '<span class="mkt-icon"><img src="' + esc(it.icon) + '" alt="" draggable="false" decoding="async">' +
          '<img class="mkt-icon-tier" src="' + tierIcon(it.rarity) + '" alt="" draggable="false"></span>' +
        '<div class="mkt-picked-info">' +
          '<b class="mkt-name">' + esc(E.itemName(it, lang())) + '</b>' +
          '<span class="mkt-sub"><i class="mkt-rar">' + it.rarity + '</i><em class="mkt-part">' + esc(partText(it)) + '</em></span>' +
          '<span class="mkt-picked-stats">' + E.statRowHtml(it) + '</span>' +
        '</div>' +
      '</div>';
  }

  /* ── mine tab (내 거래) ──────────────────────────────────────── */
  function myRowHtml(l) {
    const it = l.item;
    return '<article class="mkt-row mkt-row-mine" data-rarity="' + esc(it.rarity) + '">' +
      itemIdHtml(it) +
      '<div class="mkt-row-buy">' +
        '<span class="mkt-price"><img src="assets/ui/pack544/ico_gold.webp" alt="" draggable="false" decoding="async"><b>' + fmtNum(l.price) + '</b></span>' +
        '<button class="mkt-cancel" type="button" data-cancel="' + esc(l.id) + '">' + esc(t('marketCancelBtn')) + '</button>' +
      '</div>' +
    '</article>';
  }
  function myHeroRowHtml(l) {
    return '<article class="mkt-row mkt-row-mine mkt-row-hero" data-rarity="' + esc(l.rarity) + '" data-hero-listing="' + esc(l.id) + '">' +
      heroIdHtml(l.heroId) +
      '<div class="mkt-row-buy">' +
        '<span class="mkt-price"><img src="assets/ui/pack544/ico_gold.webp" alt="" draggable="false" decoding="async"><b>' + fmtNum(l.price) + '</b></span>' +
        '<button class="mkt-cancel" type="button" data-cancel-hero="' + esc(l.id) + '">' + esc(t('marketCancelBtn')) + '</button>' +
      '</div>' +
    '</article>';
  }
  function paintMyListings() {
    if (!els.myList) return;
    const gear = E.getListings().map(function (l) { return { kind: 'item', l: l }; });
    const hero = (E.getHeroListings ? E.getHeroListings() : []).map(function (l) { return { kind: 'hero', l: l }; });
    const list = gear.concat(hero).sort(function (a, b) { return (b.l.t || 0) - (a.l.t || 0); });
    els.myList.innerHTML = list.map(function (e) { return e.kind === 'hero' ? myHeroRowHtml(e.l) : myRowHtml(e.l); }).join('');
    els.myList.hidden = list.length === 0;
    if (els.mineEmpty) els.mineEmpty.hidden = list.length > 0;
    if (els.sellCount) els.sellCount.textContent = String(list.length);
  }

  function paintGold() {
    const g = fmtNum(H.getResources().gold);
    if (els.gold) els.gold.textContent = g;
  }
  function paintStatic() {
    if (els.priceInput) {
      els.priceInput.placeholder = t('marketPricePlaceholder');
      els.priceInput.setAttribute('aria-label', t('marketPriceLabel'));
    }
    if (els.search) els.search.placeholder = t('marketSearchPlaceholder');
    if (els.raritySel && els.raritySel.options.length) els.raritySel.options[0].textContent = t('marketGradeAll');
    if (els.sellCap) els.sellCap.textContent = t(sellKind === 'hero' ? 'marketHeroPickItem' : 'marketPickItem');
  }
  function paintResult() {
    if (!els.result) return;
    els.result.textContent = resultKey ? t(resultKey, resultVars) : '';
    els.result.classList.remove('is-ok', 'is-err');
    if (resultKey) els.result.classList.add(resultKey === 'marketListInvalid' || resultKey === 'marketNoGold' || resultKey === 'marketHeroRarityLocked' || resultKey === 'marketHeroNoSpare' ? 'is-err' : 'is-ok');
  }
  function paintSorts() {
    if (!els.sorts) return;
    els.sorts.querySelectorAll('.mkt-sort').forEach(function (b) {
      const on = b.getAttribute('data-sort') === sortMode;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  function paintTabs() {
    if (els.tabs) {
      els.tabs.querySelectorAll('.market-tab').forEach(function (b) {
        const on = b.getAttribute('data-mtab') === tab;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
    }
    document.querySelectorAll('#modalMarket .market-pane').forEach(function (p) {
      const on = p.getAttribute('data-mpane') === tab;
      p.classList.toggle('is-active', on);
      p.hidden = !on;
    });
  }
  function paintAll() {
    paintStatic();
    paintGold();
    paintTabs();
    paintSorts();
    paintBuy();
    paintSellPickGrid();
    paintSellPicked();
    paintMyListings();
    paintResult();
  }

  /* ── actions ─────────────────────────────────────────────────── */
  function normTab(next) {
    if (next === 'sell') return 'sell';
    if (next === 'mine' || next === 'my') return 'mine';
    return 'buy';
  }
  function setTab(next) { tab = normTab(next); paintTabs(); }
  function setPart(p) { if (GROUPS.indexOf(p) < 0) return; partFilter = p; paintBuy(); }
  function setSort(m) { if (['price', 'new', 'rarity'].indexOf(m) < 0) return; sortMode = m; paintSorts(); paintBuy(); }
  function setRarity(r) { rarityFilter = r || 'all'; paintBuy(); }
  function setQuery(q) { query = norm(q); paintBuy(); }
  function setSellKind(k) {
    sellKind = k === 'hero' ? 'hero' : 'gear';
    resultKey = ''; resultVars = null;
    paintStatic(); paintSellPickGrid(); paintSellPicked(); paintResult();
  }

  function buy(id) {
    const res = E.buyListing(id);
    if (!res.ok) {
      resultKey = res.reason === 'gold' ? 'marketNoGold' : '';
      resultVars = null;
      sfxBlocked();
      if (resultKey) toast(t(resultKey));
      paintResult();
      return;
    }
    sfxConfirm();
    resultKey = 'marketBuyDone'; resultVars = { name: E.itemName(res.item, lang()) };
    toast(t(resultKey, resultVars));
    paintAll();
  }
  function buyHero(id) {
    const res = E.buyHeroListing(id);
    if (!res.ok) {
      resultKey = res.reason === 'gold' ? 'marketNoGold' : (res.reason === 'rarity' ? 'marketHeroRarityLocked' : '');
      resultVars = null;
      sfxBlocked();
      if (resultKey) toast(t(resultKey));
      paintResult();
      return;
    }
    sfxConfirm();
    resultKey = 'marketHeroBuyDone'; resultVars = { name: H.displayName(res.heroId, lang()), n: fmtNum(res.price) };
    toast(t(resultKey, resultVars));
    paintAll();
  }
  function doList() {
    const raw = els.priceInput ? els.priceInput.value : '';
    const price = Math.floor(Number(raw));
    if (!isFinite(price) || price < 1 || String(raw).trim() === '') {
      resultKey = 'marketListInvalid'; resultVars = null; sfxBlocked(); paintResult(); return;
    }
    if (sellKind === 'hero') {
      if (!pickedHero) { sfxBlocked(); return; }
      const res = E.listHero(pickedHero, price);
      if (!res.ok) {
        resultKey = res.reason === 'price' ? 'marketListInvalid' : (res.reason === 'rarity' ? 'marketHeroRarityLocked' : (res.reason === 'spare' ? 'marketHeroNoSpare' : ''));
        resultVars = res.reason === 'spare' ? { n: E.heroCopies(pickedHero) } : null;
        sfxBlocked(); paintResult(); return;
      }
      const nm = H.displayName(pickedHero, lang());
      pickedHero = null;
      if (els.priceInput) els.priceInput.value = '';
      sfxConfirm();
      resultKey = 'marketHeroListDone'; resultVars = { name: nm, n: fmtNum(price) };
      toast(t(resultKey, resultVars));
      paintAll();
      return;
    }
    if (!pickedUid) { sfxBlocked(); return; }
    const res = E.listItem(pickedUid, price);
    if (!res.ok) {
      resultKey = res.reason === 'price' ? 'marketListInvalid' : '';
      resultVars = null; sfxBlocked(); paintResult(); return;
    }
    const nm = E.itemName(res.listing.item, lang());
    pickedUid = null;
    if (els.priceInput) els.priceInput.value = '';
    sfxConfirm();
    resultKey = 'marketListDone'; resultVars = { name: nm, n: fmtNum(price) };
    toast(t(resultKey, resultVars));
    paintAll();
  }
  function cancel(id) {
    const res = E.cancelListing(id);
    if (!res.ok) return;
    sfxBack();
    resultKey = 'marketRemoved'; resultVars = null;
    toast(t(resultKey));
    paintAll();
  }
  function cancelHero(id) {
    const res = E.cancelHeroListing(id);
    if (!res.ok) return;
    sfxBack();
    resultKey = 'marketHeroCanceled'; resultVars = null;
    toast(t(resultKey));
    paintAll();
  }
  function refill() {
    E.refillGold();
    sfxConfirm();
    toast(t('gachaRelicRefillDone'));
    paintGold();
  }

  /* ── open / close ────────────────────────────────────────────── */
  function open(whichTab, preselectUid) {
    if (!bound) init();
    isOpen = true;
    tab = normTab(whichTab);
    pickedUid = preselectUid || null;
    pickedHero = null;
    sellKind = 'gear';
    resultKey = ''; resultVars = null;
    /* reset buy filters every time the market opens */
    partFilter = 'all'; rarityFilter = 'all'; sortMode = 'price'; query = '';
    if (els.priceInput) els.priceInput.value = '';
    if (els.search) els.search.value = '';
    if (els.raritySel) els.raritySel.value = 'all';
    paintAll();
    showModal('modalMarket');
  }
  function close() { isOpen = false; hideModal('modalMarket'); }

  function bind() {
    if (bound) return;
    bound = true;
    if (els.goldAdd) els.goldAdd.addEventListener('click', function () { sfxClick(); refill(); });
    if (els.tabs) els.tabs.addEventListener('click', function (e) {
      const b = e.target.closest ? e.target.closest('.market-tab') : null;
      if (!b) return;
      sfxClick();
      setTab(b.getAttribute('data-mtab'));
    });
    if (els.cats) els.cats.addEventListener('click', function (e) {
      const b = e.target.closest ? e.target.closest('.mkt-cat') : null;
      if (!b) return;
      sfxSelect();
      setPart(b.getAttribute('data-part'));
    });
    if (els.sorts) els.sorts.addEventListener('click', function (e) {
      const b = e.target.closest ? e.target.closest('.mkt-sort') : null;
      if (!b) return;
      sfxSelect();
      setSort(b.getAttribute('data-sort'));
    });
    if (els.raritySel) els.raritySel.addEventListener('change', function () {
      sfxSelect();
      setRarity(els.raritySel.value);
    });
    if (els.search) els.search.addEventListener('input', function () { setQuery(els.search.value); });
    if (els.buyList) els.buyList.addEventListener('click', function (e) {
      const bh = e.target.closest ? e.target.closest('[data-buy-hero]') : null;
      if (bh) { sfxClick(); buyHero(bh.getAttribute('data-buy-hero')); return; }
      const b = e.target.closest ? e.target.closest('[data-buy]') : null;
      if (!b) return;
      sfxClick();
      buy(b.getAttribute('data-buy'));
    });
    if (els.sellKindBar) els.sellKindBar.addEventListener('click', function (e) {
      const b = e.target.closest ? e.target.closest('[data-sellkind]') : null;
      if (!b) return;
      sfxSelect();
      setSellKind(b.getAttribute('data-sellkind'));
    });
    if (els.sellItems) els.sellItems.addEventListener('click', function (e) {
      const bh = e.target.closest ? e.target.closest('[data-pick-hero]') : null;
      if (bh) {
        sfxSelect();
        pickedHero = bh.getAttribute('data-pick-hero');
        resultKey = ''; resultVars = null;
        paintSellPickGrid(); paintSellPicked(); paintResult();
        if (els.priceInput && !els.priceInput.disabled) { try { els.priceInput.focus({ preventScroll: true }); } catch (err) { /* ignore */ } }
        return;
      }
      const b = e.target.closest ? e.target.closest('[data-pick]') : null;
      if (!b) return;
      sfxSelect();
      pickedUid = b.getAttribute('data-pick');
      resultKey = ''; resultVars = null;
      paintSellPickGrid(); paintSellPicked(); paintResult();
      if (els.priceInput) { try { els.priceInput.focus({ preventScroll: true }); } catch (err) { /* ignore */ } }
    });
    if (els.listBtn) els.listBtn.addEventListener('click', function () { sfxClick(); doList(); });
    if (els.priceInput) els.priceInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); doList(); }
    });
    if (els.myList) els.myList.addEventListener('click', function (e) {
      const ch = e.target.closest ? e.target.closest('[data-cancel-hero]') : null;
      if (ch) { cancelHero(ch.getAttribute('data-cancel-hero')); return; }
      const b = e.target.closest ? e.target.closest('[data-cancel]') : null;
      if (!b) return;
      cancel(b.getAttribute('data-cancel'));
    });
    if (H && typeof H.subscribe === 'function') {
      H.subscribe(function (ev) {
        if (ev.type === 'resources' || ev.type === 'equip' || ev.type === 'reset') {
          if (isOpen) paintAll(); else paintGold();
        }
      });
    }
    document.addEventListener('veldrin:lang', function () {
      if (isOpen) paintAll();
    });
    document.addEventListener('veldrin:copies', function () {
      if (isOpen && tab === 'sell' && sellKind === 'hero') { paintSellPickGrid(); paintSellPicked(); }
    });
  }

  function init() {
    els = {
      gold: $('marketGold'), goldAdd: $('marketGoldAdd'),
      tabs: $('marketTabs'), buyCount: $('marketBuyCount'), sellCount: $('marketSellCount'),
      cats: $('marketCats'), tradeNote: $('marketTradeNote'),
      search: $('marketSearchInput'), sorts: $('marketSorts'), raritySel: $('marketRaritySel'),
      buyList: $('marketBuyList'), buyEmpty: $('marketBuyEmpty'),
      sellKindBar: $('marketSellKind'), sellCap: $('marketSellCap'), heroLock: $('marketHeroLock'),
      sellItems: $('marketSellItems'), sellPick: $('marketSellPick'),
      priceInput: $('marketPriceInput'), listBtn: $('marketListBtn'), result: $('marketResult'),
      myList: $('marketMyList'), mineEmpty: $('marketMineEmpty')
    };
    bind();
    paintGold();
  }

  global.VeldrinMarket = {
    open: open,
    close: close,
    init: init,
    setTab: setTab,
    setPart: setPart,
    setSort: setSort,
    setRarity: setRarity,
    setQuery: setQuery,
    setSellKind: setSellKind,
    paintAll: paintAll,
    get isOpen() { return isOpen; },
    get filters() { return { tab: tab, part: partFilter, rarity: rarityFilter, sort: sortMode, query: query, sellKind: sellKind }; },
    get visibleIds() {
      if (!els.buyList) return [];
      return Array.prototype.map.call(els.buyList.querySelectorAll('[data-listing]'), function (el) { return el.getAttribute('data-listing'); });
    },
    get visibleHeroIds() {
      if (!els.buyList) return [];
      return Array.prototype.map.call(els.buyList.querySelectorAll('[data-hero-listing]'), function (el) { return el.getAttribute('data-hero-listing'); });
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(window);
