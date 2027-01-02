/* ═══════════════════════════════════════════════════════════════
   VELDRIN KNIGHTS — STEP 0.17 LOBBY EXTRAS
   • 가방 (Bag) modal: currency strip + 장비(8) · 유물(1) · 재료 · 재화 tabs
   • Menu (≡) sheets: 공지사항 · 쿠폰 입력 · 고객센터(UID 복사) ·
     확률 정보(opens the Gacha Rates modal) · 이용약관 · 개인정보처리방침
   • Coupon VELDRIN2027 → +1,000 gems once, persisted in localStorage
   ═══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const H = global.VeldrinHeroes;
  const I18n = global.VeldrinI18n;
  const Audio = global.VeldrinAudio;

  const COUPON_KEY = 'veldrin.coupons.v1';
  const COUPON_CODES = { VELDRIN2027: 1000 };

  const SHEETS = {
    notice:  { title: 'menuNotice',  sub: 'sheetNoticeSub' },
    coupon:  { title: 'menuCoupon',  sub: 'sheetCouponSub' },
    support: { title: 'menuSupport', sub: 'sheetSupportSub' },
    terms:   { title: 'menuTerms',   sub: 'sheetTermsSub' },
    privacy: { title: 'menuPrivacy', sub: 'sheetPrivacySub' }
  };

  /* empty-slot plans — gear 8 (weapon 1 · armor 4 · accessory 3) + relic 1 */
  const GEAR_SLOTS = [
    { kind: 'weapon', label: 'bagSlotWeapon' },
    { kind: 'armor', label: 'bagSlotArmor' },
    { kind: 'armor', label: 'bagSlotArmor' },
    { kind: 'armor', label: 'bagSlotArmor' },
    { kind: 'armor', label: 'bagSlotArmor' },
    { kind: 'accessory', label: 'bagSlotAccessory' },
    { kind: 'accessory', label: 'bagSlotAccessory' },
    { kind: 'accessory', label: 'bagSlotAccessory' }
  ];
  const MAT_SLOTS = 8;

  const SLOT_ICONS = {
    weapon: '<svg viewBox="0 0 24 24" focusable="false"><path d="M19.4 4.6 20 7.4l-9 9-2.4-2.4 9-9zM8 12.4l3.6 3.6M6.4 15.4l2.2 2.2-4 1.8z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    armor: '<svg viewBox="0 0 24 24" focusable="false"><path d="M12 3.2 18.8 5.6v6.2c0 4.2-2.7 7.2-6.8 9.2-4.1-2-6.8-5-6.8-9.2V5.6z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    accessory: '<svg viewBox="0 0 24 24" focusable="false"><circle cx="12" cy="13.4" r="5.2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M9 8.4 7.4 4.6M15 8.4l1.6-3.8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M9.8 13.2l1.6 1.8 2.8-3.2" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    relic: '<svg viewBox="0 0 24 24" focusable="false"><path d="M12 3.2 15 8.6l6 .9-4.4 4.2 1 6-5.6-2.9-5.6 2.9 1-6L3 9.5l6-.9z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><circle cx="12" cy="12" r="2.1" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>',
    mat: '<svg viewBox="0 0 24 24" focusable="false"><path d="M12 4.4 19.4 9 12 13.6 4.6 9z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M4.6 13.4 12 18l7.4-4.6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  let bound = false;
  let els = {};
  let bagTab = 'gear';
  let sheetKind = null;
  let couponResultKey = '';
  let bagTimer = 0;

  function $(id) { return document.getElementById(id); }
  function lang() { return (I18n && I18n.lang) || document.documentElement.dataset.lang || 'ko'; }
  function t(key) { return I18n ? I18n.t(key) : key; }
  function buzz(ms) {
    try {
      const st = global.__veldrin && global.__veldrin.state;
      if (st && st.haptics && typeof navigator.vibrate === 'function') navigator.vibrate(ms || 16);
    } catch (e) { /* ignore */ }
  }
  function sfxClick() { try { Audio.click(); } catch (e) { /* ignore */ } buzz(16); }
  function sfxChime() { try { Audio.chime(); } catch (e) { /* ignore */ } buzz(20); }
  function toast(msg) {
    try { if (global.__veldrin && typeof global.__veldrin.toast === 'function') global.__veldrin.toast(msg); } catch (e) { /* ignore */ }
  }
  function openModal(id) { if (global.__veldrin && global.__veldrin.showModal) global.__veldrin.showModal(id); }
  function closeModal(id) { if (global.__veldrin && global.__veldrin.hideModal) global.__veldrin.hideModal(id); }
  function fmtNum(n) { return Number(n || 0).toLocaleString('en-US'); }

  /* ── bag ──────────────────────────────────────────────────────── */
  function buildSlotHtml(slot) {
    return '<div class="bag-slot is-empty" data-kind="' + slot.kind + '">' +
      '<span class="bag-slot-ico" aria-hidden="true">' + (SLOT_ICONS[slot.kind] || SLOT_ICONS.mat) + '</span>' +
      (slot.label ? '<span class="bag-slot-label">' + t(slot.label) + '</span>' : '') +
    '</div>';
  }

  function buildBagSlots() {
    if (els.gearGrid && !els.gearGrid.childNodes.length) {
      els.gearGrid.innerHTML = GEAR_SLOTS.map(buildSlotHtml).join('');
    }
    if (els.relicGrid && !els.relicGrid.childNodes.length) {
      els.relicGrid.innerHTML = buildSlotHtml({ kind: 'relic', label: 'bagSlotRelic' });
    }
    if (els.matsGrid && !els.matsGrid.childNodes.length) {
      let html = '';
      for (let i = 0; i < MAT_SLOTS; i++) html += buildSlotHtml({ kind: 'mat', label: '' });
      els.matsGrid.innerHTML = html;
    }
  }

  function paintBagSlotsLang() {
    if (els.gearGrid) {
      els.gearGrid.querySelectorAll('.bag-slot').forEach(function (el, i) {
        const lbl = el.querySelector('.bag-slot-label');
        if (lbl && GEAR_SLOTS[i]) lbl.textContent = t(GEAR_SLOTS[i].label);
      });
    }
    if (els.relicGrid) {
      const lbl = els.relicGrid.querySelector('.bag-slot-label');
      if (lbl) lbl.textContent = t('bagSlotRelic');
    }
  }

  function paintBag() {
    if (!H) return;
    const r = H.getResources();
    const info = H.tickEnergy();
    const gold = fmtNum(r.gold), gems = fmtNum(r.gems);
    const energy = info.value + '/' + info.max;
    const timer = H.formatEnergyTimer(info);
    if (els.bagGold) els.bagGold.textContent = gold;
    if (els.bagGems) els.bagGems.textContent = gems;
    if (els.bagEnergy) els.bagEnergy.textContent = energy;
    if (els.bagGoldCard) els.bagGoldCard.textContent = gold;
    if (els.bagGemsCard) els.bagGemsCard.textContent = gems;
    if (els.bagEnergyCard) els.bagEnergyCard.textContent = energy;
    if (els.bagEnergyTimer) els.bagEnergyTimer.textContent = timer;
  }

  function setBagTab(tab) {
    bagTab = tab;
    if (els.bagTabs) {
      els.bagTabs.querySelectorAll('.bag-tab').forEach(function (b) {
        const on = b.getAttribute('data-bag-tab') === tab;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
    }
    if (els.bagPanes) {
      els.bagPanes.forEach(function (p) {
        const on = p.getAttribute('data-bag-pane') === tab;
        p.classList.toggle('is-active', on);
        p.hidden = !on;
      });
    }
    paintBag();
  }

  function openBag() {
    if (!bound) init();
    setBagTab('gear');
    paintBag();
    openModal('modalBag');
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
    if (ok) { sfxChime(); toast(msg); }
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
      if (ok) { sfxChime(); toast(t('supportCopied')); }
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
        if (ev.type === 'resources' || ev.type === 'formation' || ev.type === 'hero') paintBag();
        else if (ev.type === 'reset') {
          couponResultKey = '';
          if (els.couponResult) els.couponResult.textContent = '';
          try { global.localStorage.removeItem(COUPON_KEY); } catch (e) { /* ignore */ }
          paintBag();
          if (sheetKind) paintSheet();
        }
      });
    }

    document.addEventListener('veldrin:lang', function () {
      paintBagSlotsLang();
      if (bodyModal('modalBag')) paintBag();
      if (sheetKind && bodyModal('modalMenuSheet')) paintSheet();
    });

    // keep the bag's energy readout live while it is open
    clearInterval(bagTimer);
    bagTimer = setInterval(function () {
      if (document.hidden) return;
      if (bodyModal('modalBag')) paintBag();
    }, 1000);
  }

  function bodyModal(id) {
    return !!(global.__veldrin && global.__veldrin.modal === id);
  }

  function init() {
    els = {
      btnBag: $('btnBag'),
      bagTabs: $('bagTabs'),
      bagPanes: Array.prototype.slice.call(document.querySelectorAll('#modalBag .bag-pane')),
      gearGrid: $('bagGearGrid'),
      relicGrid: $('bagRelicGrid'),
      matsGrid: $('bagMatsGrid'),
      bagGold: $('bagGold'), bagGems: $('bagGems'), bagEnergy: $('bagEnergy'),
      bagGoldCard: $('bagGoldCard'), bagGemsCard: $('bagGemsCard'), bagEnergyCard: $('bagEnergyCard'), bagEnergyTimer: $('bagEnergyTimer'),
      sheetTitle: $('menuSheetTitle'), sheetSub: $('menuSheetSub'),
      sheetSections: $('menuSheetBody'),
      sheetBody: $('menuSheetBody'),
      couponInput: $('couponInput'), couponApplyBtn: $('couponApplyBtn'), couponResult: $('couponResult'),
      supportUid: $('supportUid'), supportCopyBtn: $('supportCopyBtn')
    };
    buildBagSlots();
    paintBag();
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
    uid: uid
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
