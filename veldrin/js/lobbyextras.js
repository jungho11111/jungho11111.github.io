/* ═══════════════════════════════════════════════════════════════
   VELDRIN KNIGHTS — STEP 0.18 LOBBY EXTRAS
   • 가방 (Bag) — ② 3단 장착 통합형 (full-screen inventory)
       LEFT  34% : team hero (5 only, ‹ › switch) standing art + 9 equip slots
       MID   40% : filter tabs (전체·장비·유물·재료·재화) + 보유 N / 48 +
                   4×4 square bag grid (48 capacity, scroll, 거래/E badges)
       RIGHT 26% : live stat comparison (현재 → 장착 후 ATK/DEF/HP · 전투력) +
                   장착하기 / 해제 + 거래소 등록
   • Menu (≡) sheets: 공지사항 · 쿠폰 입력 · 고객센터(UID 복사) ·
     확률 정보 · 이용약관 · 개인정보처리방침
   • Coupon VELDRIN2027 → +1,000 gems once, persisted in localStorage
   ═══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const H = global.VeldrinHeroes;
  const I18n = global.VeldrinI18n;
  const Audio = global.VeldrinAudio;

  const COUPON_KEY = 'veldrin.coupons.v1';
  const COUPON_CODES = { VELDRIN2027: 1000 };
  const PART_ICON = {
    weapon: 'assets/ui/pack544/equip/eq_193.webp',
    helm: 'assets/ui/pack544/equip/eq_204.webp',
    chest: 'assets/ui/pack544/equip/eq_203.webp',
    arms: 'assets/ui/pack544/equip/eq_205.webp',
    boots: 'assets/ui/pack544/equip/eq_206.webp',
    ring: 'assets/ui/pack544/equip/eq_207.webp',
    neck: 'assets/ui/pack544/equip/eq_208.webp',
    relic: 'assets/ui/pack544/equip/eq_214.webp'
  };

  const SHEETS = {
    notice:  { title: 'menuNotice',  sub: 'sheetNoticeSub' },
    coupon:  { title: 'menuCoupon',  sub: 'sheetCouponSub' },
    support: { title: 'menuSupport', sub: 'sheetSupportSub' },
    terms:   { title: 'menuTerms',   sub: 'sheetTermsSub' },
    privacy: { title: 'menuPrivacy', sub: 'sheetPrivacySub' }
  };

  let bound = false;
  let els = {};
  let bagTab = 'all';
  let selectedUid = null;
  let bagHeroId = null;
  let sheetKind = null;
  let couponResultKey = '';
  let bagTimer = 0;

  function $(id) { return document.getElementById(id); }
  function E() { return global.VeldrinEquip; }
  function lang() { return (I18n && I18n.lang) || document.documentElement.dataset.lang || 'ko'; }
  function t(key, vars) {
    let s = I18n ? I18n.t(key) : key;
    if (vars) s = String(s).replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; });
    return s;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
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
  function sfxChime() { try { Audio.chime(); } catch (e) { /* ignore */ } buzz(20); }
  function sfxBlocked() { try { Audio.blocked(); } catch (e) { /* ignore */ } buzz(24); }
  function toast(msg) {
    try { if (global.__veldrin && typeof global.__veldrin.toast === 'function') global.__veldrin.toast(msg); } catch (e) { /* ignore */ }
  }
  function openModal(id) { if (global.__veldrin && global.__veldrin.showModal) global.__veldrin.showModal(id); }
  function closeModal(id) { if (global.__veldrin && global.__veldrin.hideModal) global.__veldrin.hideModal(id); }
  function fmtNum(n) { return Number(n || 0).toLocaleString('en-US'); }
  function bodyModal(id) { return !!(global.__veldrin && global.__veldrin.modal === id); }

  /* ── bag helpers ─────────────────────────────────────────────── */
  function teamHeroes() {
    const seen = {};
    const out = [];
    H.getTeamSlots().forEach(function (id) {
      if (id && H.getHero(id) && !seen[id]) { seen[id] = true; out.push(id); }
    });
    if (!out.length) out.push(H.getRepresentativeHeroId());
    return out;
  }
  function ensureHero() {
    const team = teamHeroes();
    if (!bagHeroId || team.indexOf(bagHeroId) < 0) bagHeroId = team[0];
    return bagHeroId;
  }
  function pickEquipSlot(item, heroId) {
    const eq = E();
    if (!eq || !item) return null;
    const parts = eq.slotsForPart(item.part);
    for (let i = 0; i < parts.length; i++) if (!eq.getSlotItem(heroId, parts[i])) return parts[i];
    return parts[0] || null;
  }
  function signed(n) {
    const v = Math.round(Number(n) || 0);
    return (v > 0 ? '+' : '') + fmtNum(v);
  }
  function deltaCls(n) { return n > 0 ? 'up' : (n < 0 ? 'down' : 'zero'); }

  /* ── bag painting ────────────────────────────────────────────── */
  function paintResources() {
    const r = H.getResources();
    const info = H.tickEnergy();
    const gold = fmtNum(r.gold), gems = fmtNum(r.gems);
    const energy = info.value + '/' + info.max;
    const timer = H.formatEnergyTimer(info);
    if (els.bagGold) els.bagGold.textContent = gold;
    if (els.bagGems) els.bagGems.textContent = gems;
    if (els.bagGoldCard) els.bagGoldCard.textContent = gold;
    if (els.bagGemsCard) els.bagGemsCard.textContent = gems;
    if (els.bagEnergyCard) els.bagEnergyCard.textContent = energy;
    if (els.bagEnergyTimer) els.bagEnergyTimer.textContent = timer;
    const stoneCard = $('bagSkillStoneCard');
    if (stoneCard) {
      const SE = global.VeldrinSkillEnhance;
      stoneCard.textContent = SE ? String(SE.getStones()) : '0';
    }
  }

  function filteredItems() {
    const eq = E();
    if (!eq) return [];
    const inv = eq.getInventory();
    if (bagTab === 'gear') return inv.filter(function (it) { return it.type === 'gear'; });
    if (bagTab === 'relic') return inv.filter(function (it) { return it.type === 'relic'; });
    if (bagTab === 'mats' || bagTab === 'currency') return [];
    return inv;
  }

  function heroSlotHtml(slot, item) {
    const eq = E();
    const label = t(eq.SLOT_META[slot].label);
    const meta = eq.SLOT_META[slot];
    if (item) {
      const nm = eq.itemName(item, lang());
      return '<button class="eqblk" type="button" data-bag-slot="' + slot + '" data-rarity="' + item.rarity + '" aria-label="' + esc(label + ' · ' + nm + ' · ' + item.rarity) + '" title="' + esc(nm) + '">' +
        '<span class="slot eq t-' + String(item.rarity).toLowerCase() + '">' +
          '<img class="ico" src="' + esc(item.icon) + '" alt="" draggable="false" decoding="async">' +
        '</span>' +
        '<span class="eqlab">' + esc(label) + '</span>' +
      '</button>';
    }
    const ph = PART_ICON[meta.part] || PART_ICON.weapon;
    return '<button class="eqblk is-empty" type="button" data-bag-slot="' + slot + '" aria-label="' + esc(label) + '" title="' + esc(label) + '">' +
      '<span class="slot eq empty">' +
        '<img class="ph" src="' + ph + '" alt="" draggable="false" decoding="async">' +
        '<i class="dot" aria-hidden="true"></i>' +
      '</span>' +
      '<span class="eqlab">' + esc(label) + '</span>' +
    '</button>';
  }

  function renderHeroPanel() {
    const eq = E();
    if (!eq || !els.heroSlots) return;
    const id = ensureHero();
    const hero = H.getHero(id);
    if (!hero) return;
    if (els.heroTier) {
      els.heroTier.src = 'assets/ui/pack544/tier_' + String(hero.rarity).toLowerCase() + '.webp';
      els.heroTier.setAttribute('data-rarity', hero.rarity);
    }
    if (els.heroName) els.heroName.textContent = H.shortName(id, lang());
    if (els.heroEl) els.heroEl.src = 'assets/ui/pack544/el_' + hero.element + '.webp';
    if (els.heroLv) els.heroLv.textContent = 'Lv.' + hero.level;
    if (els.heroPower) els.heroPower.textContent = fmtNum(H.getHeroPower ? H.getHeroPower(id) : hero.power);
    if (els.heroChar) {
      const art = (H.standingArt && H.standingArt(id)) || hero.illust || hero.cardArtSrc || hero.portraitSrc || '';
      els.heroChar.src = art;
      els.heroChar.setAttribute('data-hero', id);
      els.heroChar.setAttribute('data-rarity', hero.rarity);
    }
    const equipped = eq.getEquippedByHero(id);
    let html = '';
    eq.SLOTS.forEach(function (slot) { html += heroSlotHtml(slot, equipped[slot]); });
    els.heroSlots.innerHTML = html;
    const team = teamHeroes();
    if (els.heroPrev) els.heroPrev.disabled = team.length < 2;
    if (els.heroNext) els.heroNext.disabled = team.length < 2;
  }

  function cellHtml(it) {
    const eq = E();
    const nm = eq.itemName(it, lang());
    const eqd = !!it.equippedBy;
    return '<button class="slot bag-cell t-' + String(it.rarity).toLowerCase() + (selectedUid === it.uid ? ' sel' : '') + '" type="button" role="listitem" data-uid="' + esc(it.uid) + '" data-rarity="' + it.rarity + '" aria-label="' + esc(nm + ' · ' + it.rarity + ' · ' + eq.partLabel(it.part)) + '" title="' + esc(nm) + '">' +
      '<img class="ico" src="' + esc(it.icon) + '" alt="" draggable="false" decoding="async">' +
      (eqd ? '<span class="bd bd-e" aria-hidden="true">E</span>' : '') +
      '<span class="bd bd-trade">' + esc(t('equipTradeBadge')) + '</span>' +
    '</button>';
  }
  function emptyCellHtml() { return '<span class="slot empty bag-cell-empty" aria-hidden="true"><i class="dot"></i></span>'; }

  function renderBagGrid() {
    const eq = E();
    if (!els.bagGrid || !eq) return;
    const list = filteredItems();
    if (selectedUid && !list.some(function (it) { return it.uid === selectedUid; })) selectedUid = null;
    let html = '';
    const cap = Math.max((typeof eq.getCapacity === 'function') ? eq.getCapacity() : eq.CAPACITY, list.length);
    for (let i = 0; i < cap; i++) {
      html += i < list.length ? cellHtml(list[i]) : emptyCellHtml();
    }
    els.bagGrid.innerHTML = html;
    if (els.bagMatsNote) els.bagMatsNote.hidden = bagTab !== 'mats';
  }

  function compareModel() {
    const eq = E();
    if (!eq) return null;
    const heroId = ensureHero();
    const it = selectedUid ? eq.getItem(selectedUid) : null;
    if (!it) return null;
    const st = H.getHeroStats ? H.getHeroStats(heroId) : { hp: 0, atk: 0, def: 0, power: 0 };
    const equippedHere = it.equippedBy === heroId;
    let action, targetSlot, curItem;
    if (equippedHere) {
      action = 'unequip';
      targetSlot = it.slot;
      curItem = it;
    } else {
      action = 'equip';
      targetSlot = pickEquipSlot(it, heroId);
      curItem = targetSlot ? eq.getSlotItem(heroId, targetSlot) : null;
      if (curItem && curItem.uid === it.uid) curItem = null;
    }
    let dAtk, dDef, dHp, dPower;
    if (action === 'unequip') {
      dAtk = -it.atk; dDef = -it.def; dHp = -it.hp; dPower = -(it.power || 0) - 0;
      // power delta uses hero power before/after: H.getHeroPower includes item.power
      dPower = -it.power;
    } else {
      dAtk = it.atk - (curItem ? curItem.atk : 0);
      dDef = it.def - (curItem ? curItem.def : 0);
      dHp = it.hp - (curItem ? curItem.hp : 0);
      dPower = it.power - (curItem ? curItem.power : 0);
    }
    return {
      heroId: heroId, item: it, action: action, targetSlot: targetSlot, curItem: curItem,
      before: { atk: st.atk, def: st.def, hp: st.hp, power: st.power },
      after: { atk: st.atk + dAtk, def: st.def + dDef, hp: st.hp + dHp, power: st.power + dPower },
      delta: { atk: dAtk, def: dDef, hp: dHp, power: dPower }
    };
  }

  function cmpRowHtml(key, label, before, after, delta) {
    return '<div class="cmp-row">' +
      '<div class="cmp-rl"><span>' + esc(label) + '</span><em class="' + deltaCls(delta) + '">' + signed(delta) + '</em></div>' +
      '<div class="cmp-rv"><span class="was">' + fmtNum(before) + '</span><i>→</i><b>' + fmtNum(after) + '</b></div>' +
    '</div>';
  }

  function renderCompare() {
    const eq = E();
    if (!els.cmpBody || !eq) return;
    const m = compareModel();
    if (!m) {
      els.cmpBody.innerHTML = '<div class="bd-empty">' +
        '<span class="bd-empty-ico" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M12 3.4 20 8v8l-8 4.6L4 16V8z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M4 8l8 4.6L20 8M12 12.6v8" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg></span>' +
        '<p>' + esc(t('equipSelectHint')) + '</p>' +
      '</div>';
      return;
    }
    const it = m.item;
    const nm = eq.itemName(it, lang());
    const slotTxt = eq.partLabel(it.part);
    const cur = m.curItem;
    let note;
    if (m.action === 'unequip') note = t('bagCompareUnequip', { name: '<b>' + esc(nm) + '</b>' });
    else if (cur) note = t('bagCompareNoteSwap', { name: '<b>' + esc(eq.itemName(cur, lang())) + '</b>' });
    else note = t('bagCompareNoteEmpty');
    const curHtml = cur
      ? '<img src="' + esc(cur.icon) + '" alt="" draggable="false" decoding="async"><b>' + esc(eq.itemName(cur, lang())) + '</b><i>' + cur.rarity + '</i>'
      : '<span class="cmp-none">' + esc(t('bagCompareNone')) + '</span>';
    const actionLabel = m.action === 'equip' ? t('equipBtnEquip') : t('equipBtnUnequip');
    const tradeDisabled = it.equippedBy ? ' disabled' : '';
    els.cmpBody.innerHTML =
      '<div class="cmp-head">' +
        '<div class="slot cmp-tile t-' + String(it.rarity).toLowerCase() + '">' +
          '<img class="ico" src="' + esc(it.icon) + '" alt="" draggable="false" decoding="async">' +
          '<img class="tem" src="assets/ui/pack544/tier_' + String(it.rarity).toLowerCase() + '.webp" alt="" draggable="false">' +
        '</div>' +
        '<div class="cmp-ht">' +
          '<div class="cmp-name">' + esc(nm) + '</div>' +
          '<div class="cmp-sub">' + it.rarity + ' · ' + esc(slotTxt) + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="cmp-cur">' +
        '<span class="cmp-lab">' + esc(t('bagCompareLabel')) + '</span>' +
        '<div class="cmp-cur-in">' + curHtml + '</div>' +
      '</div>' +
      '<div class="cmp-table">' +
        cmpRowHtml('atk', t('rosterStatAtk'), m.before.atk, m.after.atk, m.delta.atk) +
        cmpRowHtml('def', t('rosterStatDef'), m.before.def, m.after.def, m.delta.def) +
        cmpRowHtml('hp', t('rosterStatHp'), m.before.hp, m.after.hp, m.delta.hp) +
      '</div>' +
      '<div class="cmp-pw">' +
        '<span>' + esc(t('rosterPower')) + '</span>' +
        '<div class="cmp-pw-v"><span class="was">' + fmtNum(m.before.power) + '</span><i>→</i><b>' + fmtNum(m.after.power) + '</b><em class="' + deltaCls(m.delta.power) + '">' + signed(m.delta.power) + '</em></div>' +
      '</div>' +
      '<div class="cmp-note">' + note + '</div>' +
      '<div class="cmp-actions">' +
        '<button class="cmp-cta cta" type="button" data-bag-action="' + m.action + '" data-uid="' + esc(it.uid) + '"><span>' + esc(actionLabel) + '</span></button>' +
        '<button class="cmp-trade btn167" type="button" data-bag-action="sell" data-uid="' + esc(it.uid) + '"' + tradeDisabled + '><span>' + esc(t('bagListBtn')) + '</span></button>' +
      '</div>';
  }

  function paintBag() {
    if (!H) return;
    paintResources();
    const eq = E();
    if (!eq) return;
    const inv = eq.getInventory();
    if (els.bagCount) els.bagCount.textContent = t('bagOwnedCount', { n: inv.length, m: (typeof eq.getCapacity === 'function') ? eq.getCapacity() : eq.CAPACITY });
    if (els.bagTabs) {
      els.bagTabs.querySelectorAll('.bag-tab').forEach(function (b) {
        const on = b.getAttribute('data-bag-tab') === bagTab;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
    }
    const curPane = bagTab === 'currency';
    if (els.bagGridWrap) els.bagGridWrap.hidden = curPane;
    if (els.bagCurrencyPane) els.bagCurrencyPane.hidden = !curPane;
    renderHeroPanel();
    if (!curPane) renderBagGrid();
    renderCompare();
  }

  function setBagTab(tab) {
    bagTab = tab;
    paintBag();
  }

  function openBag() {
    if (!bound) init();
    bagTab = 'all';
    bagHeroId = H.getRepresentativeHeroId();
    selectedUid = null;
    const eq = E();
    if (eq) {
      const inv = eq.getInventory();
      if (inv.length) {
        // prefer an unequipped item so the compare panel shows a meaningful preview
        const free = inv.filter(function (it) { return !it.equippedBy; });
        selectedUid = (free[0] || inv[0]).uid;
      }
    }
    paintBag();
    openModal('modalBag');
  }

  function cycleHero(dir) {
    const team = teamHeroes();
    if (team.length < 2) return;
    const cur = ensureHero();
    let i = team.indexOf(cur);
    i = (i + (dir > 0 ? 1 : -1) + team.length) % team.length;
    bagHeroId = team[i];
    sfxSelect();
    paintBag();
  }

  function onBagGridClick(e) {
    const cell = e.target.closest ? e.target.closest('.bag-cell[data-uid]') : null;
    if (!cell) return;
    sfxSelect();
    selectedUid = cell.getAttribute('data-uid');
    paintBag();
  }

  function onHeroSlotClick(e) {
    const b = e.target.closest ? e.target.closest('[data-bag-slot]') : null;
    if (!b) return;
    const eq = E();
    if (!eq) return;
    const slot = b.getAttribute('data-bag-slot');
    const it = eq.getSlotItem(ensureHero(), slot);
    if (!it) { sfxBlocked(); return; }
    sfxSelect();
    selectedUid = it.uid;
    if (bagTab === 'relic' && it.type !== 'relic') bagTab = 'all';
    if (bagTab === 'gear' && it.type !== 'gear') bagTab = 'all';
    paintBag();
  }

  function onBagActionClick(e) {
    const btn = e.target.closest ? e.target.closest('[data-bag-action]') : null;
    if (!btn) return;
    e.stopPropagation();
    const eq = E();
    if (!eq) return;
    const action = btn.getAttribute('data-bag-action');
    const uid = btn.getAttribute('data-uid');
    const item = eq.getItem(uid);
    if (!item) return;
    const heroId = ensureHero();
    if (action === 'equip') {
      const slot = pickEquipSlot(item, heroId);
      if (!slot) { sfxBlocked(); return; }
      const res = eq.equip(uid, heroId, slot);
      if (res.ok) {
        sfxConfirm();
        toast(t('equipEquipDone', { name: eq.itemName(item, lang()) + ' → ' + H.shortName(heroId, lang()) }));
      } else sfxBlocked();
      paintBag();
    } else if (action === 'unequip') {
      const res = eq.unequip(uid);
      if (res.ok) { sfxConfirm(); toast(t('equipUnequipDone', { name: eq.itemName(item, lang()) })); }
      paintBag();
    } else if (action === 'sell') {
      if (item.equippedBy) { sfxBlocked(); return; }
      sfxClick();
      const sellUid = uid;
      closeModal('modalBag');
      setTimeout(function () {
        if (global.VeldrinMarket && typeof global.VeldrinMarket.open === 'function') global.VeldrinMarket.open('sell', sellUid);
      }, 80);
    }
  }

  function openMarketFromBag() {
    sfxClick();
    closeModal('modalBag');
    setTimeout(function () {
      if (global.VeldrinMarket && typeof global.VeldrinMarket.open === 'function') global.VeldrinMarket.open('buy');
    }, 80);
  }

  /* ── menu sheets ──────────────────────────────────────────────── */
  function uid() {
    try {
      if (global.__veldrin && global.__veldrin.guest && global.__veldrin.guest.id) return global.__veldrin.guest.id;
      const raw = JSON.parse(global.localStorage.getItem('veldrin.guest.v1') || 'null');
      if (raw && raw.id) return raw.id;
    } catch (e) { /* ignore */ }
    return 'guest-local';
  }

  function paintSheet() {
    const cfg = SHEETS[sheetKind];
    if (!cfg) return;
    if (els.sheetTitle) els.sheetTitle.textContent = t(cfg.title);
    if (els.sheetSub) els.sheetSub.textContent = t(cfg.sub);
    if (els.sheetSections) {
      els.sheetSections.querySelectorAll('.ms-section').forEach(function (s) {
        s.hidden = s.getAttribute('data-sheet') !== sheetKind;
      });
    }
    if (els.couponInput) els.couponInput.placeholder = t('couponPlaceholder');
    if (couponResultKey && els.couponResult) els.couponResult.textContent = t(couponResultKey);
    if (els.supportUid) els.supportUid.textContent = uid();
    if (els.sheetBody) els.sheetBody.scrollTop = 0;
  }

  function openSheet(kind) {
    if (!SHEETS[kind]) return;
    sheetKind = kind;
    if (kind === 'coupon' && els.couponResult && !couponResultKey) els.couponResult.textContent = '';
    paintSheet();
    openModal('modalMenuSheet');
  }

  /* ── coupon ───────────────────────────────────────────────────── */
  function readCoupons() {
    try {
      const raw = JSON.parse(global.localStorage.getItem(COUPON_KEY) || 'null');
      if (raw && Array.isArray(raw.redeemed)) return raw;
    } catch (e) { /* ignore */ }
    return { v: 1, redeemed: [] };
  }
  function saveCoupons(obj) {
    try { global.localStorage.setItem(COUPON_KEY, JSON.stringify(obj)); } catch (e) { /* ignore */ }
  }

  function applyCoupon() {
    const input = els.couponInput;
    const code = String((input && input.value) || '').trim().toUpperCase();
    if (!code) { couponResultKey = 'couponEmpty'; return couponFeedback(false); }
    if (!Object.prototype.hasOwnProperty.call(COUPON_CODES, code)) {
      couponResultKey = 'couponInvalid'; return couponFeedback(false);
    }
    const store = readCoupons();
    if (store.redeemed.indexOf(code) >= 0) {
      couponResultKey = 'couponAlready'; return couponFeedback(false);
    }
    store.redeemed.push(code);
    saveCoupons(store);
    const gems = COUPON_CODES[code];
    if (H && typeof H.addGems === 'function') H.addGems(gems);
    couponResultKey = 'couponSuccess';
    if (input) input.value = '';
    paintBag();
    couponFeedback(true);
  }

  function couponFeedback(ok) {
    const msg = t(couponResultKey);
    if (els.couponResult) {
      els.couponResult.textContent = msg;
      els.couponResult.classList.toggle('is-ok', !!ok);
      els.couponResult.classList.toggle('is-err', !ok);
    }
    if (ok) { sfxConfirm(); toast(msg); }
    else { try { Audio.blocked(); } catch (e) { /* ignore */ } buzz(24); }
  }

  /* ── UID copy ─────────────────────────────────────────────────── */
  function copyText(text) {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
      }
    } catch (e) { /* ignore */ }
    return Promise.resolve(legacyCopy(text));
  }
  function legacyCopy(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      ta.style.top = '0';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      const ok = document.execCommand && document.execCommand('copy');
      document.body.removeChild(ta);
      return !!ok;
    } catch (e) { return false; }
  }
  function copyUid() {
    const id = uid();
    copyText(id).then(function (ok) {
      if (ok) { sfxConfirm(); toast(t('supportCopied')); }
      else { try { Audio.blocked(); } catch (e) { /* ignore */ } toast(t('supportCopyFail')); }
    });
  }

  function openRatesFromMenu() {
    closeModal('modalMenu');
    setTimeout(function () {
      if (global.VeldrinGacha && typeof global.VeldrinGacha.openRates === 'function') global.VeldrinGacha.openRates();
    }, 190);
  }

  /* ── bindings ─────────────────────────────────────────────────── */
  function bind() {
    if (bound) return;
    bound = true;

    if (els.btnBag) els.btnBag.addEventListener('click', function () { sfxClick(); openBag(); });
    if (els.bagTabs) {
      els.bagTabs.addEventListener('click', function (e) {
        const tab = e.target.closest ? e.target.closest('.bag-tab') : null;
        if (!tab) return;
        sfxClick();
        setBagTab(tab.getAttribute('data-bag-tab'));
      });
    }
    if (els.bagGrid) els.bagGrid.addEventListener('click', onBagGridClick);
    if (els.heroSlots) els.heroSlots.addEventListener('click', onHeroSlotClick);
    if (els.cmpBody) els.cmpBody.addEventListener('click', onBagActionClick);
    if (els.bagMarketBtn) els.bagMarketBtn.addEventListener('click', openMarketFromBag);
    if (els.heroPrev) els.heroPrev.addEventListener('click', function () { cycleHero(-1); });
    if (els.heroNext) els.heroNext.addEventListener('click', function () { cycleHero(1); });

    const menuMap = {
      menuBtnNotice: function () { openSheet('notice'); },
      menuBtnCoupon: function () { openSheet('coupon'); },
      menuBtnSupport: function () { openSheet('support'); },
      menuBtnTerms: function () { openSheet('terms'); },
      menuBtnPrivacy: function () { openSheet('privacy'); },
      menuBtnRates: openRatesFromMenu
    };
    Object.keys(menuMap).forEach(function (id) {
      const btn = $(id);
      if (!btn) return;
      btn.addEventListener('click', function () {
        sfxClick();
        closeModal('modalMenu');
        setTimeout(menuMap[id], 60);
      });
    });

    if (els.couponApplyBtn) els.couponApplyBtn.addEventListener('click', function () { sfxClick(); applyCoupon(); });
    if (els.couponInput) els.couponInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); applyCoupon(); }
    });
    if (els.supportCopyBtn) els.supportCopyBtn.addEventListener('click', function () { sfxClick(); copyUid(); });

    if (H && typeof H.subscribe === 'function') {
      H.subscribe(function (ev) {
        if (ev.type === 'resources' || ev.type === 'formation' || ev.type === 'hero' || ev.type === 'equip') {
          if (bodyModal('modalBag')) paintBag();
        } else if (ev.type === 'reset') {
          couponResultKey = '';
          if (els.couponResult) els.couponResult.textContent = '';
          try { global.localStorage.removeItem(COUPON_KEY); } catch (e) { /* ignore */ }
          selectedUid = null;
          bagHeroId = null;
          if (bodyModal('modalBag')) paintBag();
          if (sheetKind) paintSheet();
        }
      });
    }

    document.addEventListener('veldrin:stones', function () {
      const stoneCard = $('bagSkillStoneCard');
      if (stoneCard) {
        const SE = global.VeldrinSkillEnhance;
        stoneCard.textContent = SE ? String(SE.getStones()) : '0';
      }
    });
    document.addEventListener('veldrin:lang', function () {
      if (bodyModal('modalBag')) paintBag();
      if (sheetKind && bodyModal('modalMenuSheet')) paintSheet();
    });

    clearInterval(bagTimer);
    bagTimer = setInterval(function () {
      if (document.hidden) return;
      if (bodyModal('modalBag')) paintResources();
    }, 1000);
  }

  function init() {
    els = {
      btnBag: $('btnBag'),
      bagTabs: $('bagTabs'),
      bagGrid: $('bagGrid'),
      bagGridWrap: $('bagGridWrap'),
      bagMatsNote: $('bagMatsNote'),
      bagCurrencyPane: $('bagCurrencyPane'),
      bagCount: $('bagCount'),
      bagMarketBtn: $('bagMarketBtn'),
      bagGold: $('bagGold'), bagGems: $('bagGems'),
      bagGoldCard: $('bagGoldCard'), bagGemsCard: $('bagGemsCard'), bagEnergyCard: $('bagEnergyCard'), bagEnergyTimer: $('bagEnergyTimer'),
      heroTier: $('bagHeroTier'), heroName: $('bagHeroName'), heroEl: $('bagHeroEl'),
      heroLv: $('bagHeroLv'), heroPower: $('bagHeroPower'), heroChar: $('bagHeroChar'),
      heroSlots: $('bagHeroSlots'), heroPrev: $('bagHeroPrev'), heroNext: $('bagHeroNext'),
      cmpBody: $('bagCmpBody'),
      sheetTitle: $('menuSheetTitle'), sheetSub: $('menuSheetSub'),
      sheetSections: $('menuSheetBody'),
      sheetBody: $('menuSheetBody'),
      couponInput: $('couponInput'), couponApplyBtn: $('couponApplyBtn'), couponResult: $('couponResult'),
      supportUid: $('supportUid'), supportCopyBtn: $('supportCopyBtn')
    };
    paintResources();
    bind();
  }

  global.VeldrinLobbyExtras = {
    init: init,
    openBag: openBag,
    setBagTab: setBagTab,
    openSheet: openSheet,
    applyCoupon: applyCoupon,
    copyUid: copyUid,
    paintBag: paintBag,
    uid: uid,
    getBagHero: function () { return ensureHero(); },
    cycleHero: cycleHero
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
