/* ═══════════════════════════════════════════════════════════════
   VELDRIN KNIGHTS — STEP 0.18 GOLD MARKET (골드 거래소 MVP)
   • 100% free Gold pricing — no price caps, no gems, no 1:1 gifting
   • Buy tab   : seeded NPC listings of gear 8 types + relic 1 type
   • Sell tab  : pick any unequipped gear/relic → type ANY Gold price → list / cancel
   • Heroes and gem-summoned units are never tradable
   ═══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const E = global.VeldrinEquip;
  const H = global.VeldrinHeroes;
  const I18n = global.VeldrinI18n;
  const Audio = global.VeldrinAudio;

  let bound = false;
  let isOpen = false;
  let els = {};
  let tab = 'buy';
  let pickedUid = null;
  let resultKey = '';
  let resultVars = null;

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
  function sfxChime() { try { Audio.chime(); } catch (e) { /* ignore */ } bz(20); }
  function sfxBlocked() { try { Audio.blocked(); } catch (e) { /* ignore */ } bz(24); }
  function toast(msg) {
    try { if (global.__veldrin && typeof global.__veldrin.toast === 'function') global.__veldrin.toast(msg); } catch (e) { /* ignore */ }
  }
  function showModal(id) { if (global.__veldrin && global.__veldrin.showModal) global.__veldrin.showModal(id); }
  function hideModal(id) { if (global.__veldrin && global.__veldrin.hideModal) global.__veldrin.hideModal(id); }

  /* ── buy tab ─────────────────────────────────────────────────── */
  function buyCardHtml(l) {
    const it = l.item;
    const nm = E.itemName(it, lang());
    const slotTxt = E.slotLabel(it.part === 'ring' ? 'ring1' : (it.part === 'relic' ? 'relic' : it.part));
    return '<article class="mkt-card" data-rarity="' + it.rarity + '" data-listing="' + esc(l.id) + '">' +
      '<div class="mkt-card-top">' +
        '<span class="mkt-icon"><img src="' + esc(it.icon) + '" alt="" draggable="false" decoding="async">' +
          '<img class="mkt-icon-tier" src="assets/ui/pack544/tier_' + String(it.rarity).toLowerCase() + '.webp" alt="" draggable="false"></span>' +
        '<div class="mkt-card-info">' +
          '<b class="mkt-name">' + esc(nm) + '</b>' +
          '<span class="mkt-sub"><i class="mkt-rar">' + it.rarity + '</i><span>' + esc(slotTxt) + '</span><i class="mkt-tag">' + esc(t('equipTradeable')) + '</i></span>' +
        '</div>' +
      '</div>' +
      '<div class="mkt-stats">' + E.statRowHtml(it) + '<span class="eqstat eqstat-pw"><em>' + esc(t('rosterPower')) + '</em><b>+' + fmtNum(it.power) + '</b></span></div>' +
      '<div class="mkt-bot">' +
        '<span class="mkt-price"><img src="assets/ui/pack544/ico_gold.webp" alt="" draggable="false" decoding="async"><b>' + fmtNum(l.price) + '</b></span>' +
        '<button class="mkt-buy" type="button" data-buy="' + esc(l.id) + '"><span>' + esc(t('marketBuyBtn')) + '</span></button>' +
      '</div>' +
    '</article>';
  }
  function paintBuy() {
    const list = E.getMarket().slice().sort(function (a, b) { return E.rarityRank(b.item.rarity) - E.rarityRank(a.item.rarity) || a.price - b.price; });
    if (els.buyGrid) els.buyGrid.innerHTML = list.map(buyCardHtml).join('');
    if (els.buyEmpty) els.buyEmpty.hidden = list.length > 0;
    if (els.buyGrid) els.buyGrid.hidden = list.length === 0;
    if (els.buyCount) els.buyCount.textContent = String(list.length);
  }

  /* ── sell tab ────────────────────────────────────────────────── */
  function sellSlotHtml(it) {
    const nm = E.itemName(it, lang());
    return '<button class="mkt-pick-slot' + (pickedUid === it.uid ? ' is-picked' : '') + '" type="button" data-pick="' + esc(it.uid) + '" data-rarity="' + it.rarity + '" aria-label="' + esc(nm) + '" title="' + esc(nm) + '">' +
      '<img src="' + esc(it.icon) + '" alt="" draggable="false" decoding="async">' +
      '<span class="mkt-pick-rar">' + it.rarity + '</span>' +
    '</button>';
  }
  function paintSellPickGrid() {
    const inv = E.getInventory().filter(function (it) { return !it.equippedBy; });
    if (pickedUid && !inv.some(function (it) { return it.uid === pickedUid; })) pickedUid = null;
    if (els.sellItems) els.sellItems.innerHTML = inv.map(sellSlotHtml).join('');
  }
  function paintSellPicked() {
    if (!els.sellPick) return;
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
          '<img class="mkt-icon-tier" src="assets/ui/pack544/tier_' + String(it.rarity).toLowerCase() + '.webp" alt="" draggable="false"></span>' +
        '<div class="mkt-picked-info">' +
          '<b class="mkt-name">' + esc(E.itemName(it, lang())) + '</b>' +
          '<span class="mkt-sub"><i class="mkt-rar">' + it.rarity + '</i><span>' + esc(E.partLabel(it.part)) + '</span></span>' +
          '<span class="mkt-picked-stats">' + E.statRowHtml(it) + '</span>' +
        '</div>' +
      '</div>';
  }
  function paintMyListings() {
    if (!els.myList) return;
    const list = E.getListings().slice().sort(function (a, b) { return (b.t || 0) - (a.t || 0); });
    if (!list.length) {
      els.myList.innerHTML = '<p class="mkt-hint">' + esc(t('marketMyEmpty')) + '</p>';
    } else {
      els.myList.innerHTML = list.map(function (l) {
        const it = l.item;
        return '<div class="mkt-my-row" data-rarity="' + it.rarity + '">' +
          '<span class="mkt-my-ico"><img src="' + esc(it.icon) + '" alt="" draggable="false" decoding="async"></span>' +
          '<b class="mkt-my-name">' + esc(E.itemName(it, lang())) + '</b>' +
          '<span class="mkt-my-price"><img src="assets/ui/pack544/ico_gold.webp" alt="" draggable="false" decoding="async">' + fmtNum(l.price) + '</span>' +
          '<button class="mkt-cancel" type="button" data-cancel="' + esc(l.id) + '">' + esc(t('marketCancelBtn')) + '</button>' +
        '</div>';
      }).join('');
    }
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
  }
  function paintResult() {
    if (!els.result) return;
    els.result.textContent = resultKey ? t(resultKey, resultVars) : '';
    els.result.classList.remove('is-ok', 'is-err');
    if (resultKey) els.result.classList.add(resultKey === 'marketListInvalid' || resultKey === 'marketNoGold' ? 'is-err' : 'is-ok');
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
    paintBuy();
    paintSellPickGrid();
    paintSellPicked();
    paintMyListings();
    paintResult();
  }

  /* ── actions ─────────────────────────────────────────────────── */
  function setTab(next) { tab = next === 'sell' ? 'sell' : 'buy'; paintTabs(); }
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
  function doList() {
    if (!pickedUid) { sfxBlocked(); return; }
    const raw = els.priceInput ? els.priceInput.value : '';
    const price = Math.floor(Number(raw));
    if (!isFinite(price) || price < 1 || String(raw).trim() === '') {
      resultKey = 'marketListInvalid'; resultVars = null; sfxBlocked(); paintResult(); return;
    }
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
    tab = whichTab === 'sell' ? 'sell' : 'buy';
    pickedUid = preselectUid || null;
    resultKey = ''; resultVars = null;
    if (els.priceInput) els.priceInput.value = '';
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
    if (els.buyGrid) els.buyGrid.addEventListener('click', function (e) {
      const b = e.target.closest ? e.target.closest('[data-buy]') : null;
      if (!b) return;
      sfxClick();
      buy(b.getAttribute('data-buy'));
    });
    if (els.sellItems) els.sellItems.addEventListener('click', function (e) {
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
  }

  function init() {
    els = {
      gold: $('marketGold'), goldAdd: $('marketGoldAdd'),
      tabs: $('marketTabs'), buyGrid: $('marketBuyGrid'), buyEmpty: $('marketBuyEmpty'),
      buyCount: $('marketBuyCount'), sellCount: $('marketSellCount'),
      sellItems: $('marketSellItems'), sellPick: $('marketSellPick'),
      priceInput: $('marketPriceInput'), listBtn: $('marketListBtn'), result: $('marketResult'),
      myList: $('marketMyList')
    };
    bind();
    paintGold();
  }

  global.VeldrinMarket = {
    open: open,
    close: close,
    init: init,
    setTab: setTab,
    paintAll: paintAll,
    get isOpen() { return isOpen; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(window);
