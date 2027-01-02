/* ═══════════════════════════════════════════════════════════════
   VELDRIN KNIGHTS — STEP 0.17 HERO FUSION (영웅 합성)
   • Lives inside #rosterView as the second tab (보유 목록 | 합성)
   • Pick 4 spare copies (copies ×N → 여유 ×(N-1)) of the SAME rarity
   • Locked rates (쪼 님 confirmed):
       N ×4   → R    20%
       R ×4   → SR   10%
       SR ×4  → SSR   5%
       SSR ×4 → UR    1%
   • Success : +1 copy of a random hero of the next rarity
     Failure : +1 copy of a random hero of the SAME rarity (returned)
   • Every mutation goes through VeldrinGacha (veldrin.gacha.v1) and
     broadcasts veldrin:copies so Roster · Detail · Summon repaint live.
   ═══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const H = global.VeldrinHeroes;
  const I18n = global.VeldrinI18n;
  const Audio = global.VeldrinAudio;
  const SC = global.VeldrinShowcase;

  const FUSE = {
    N:   { next: 'R',   rate: 0.20 },
    R:   { next: 'SR',  rate: 0.10 },
    SR:  { next: 'SSR', rate: 0.05 },
    SSR: { next: 'UR',  rate: 0.01 }
  };
  const FUSE_RARITIES = ['N', 'R', 'SR', 'SSR'];
  const SLOT_COUNT = 4;
  /* ── Fusion Pity (천장) — 2027-01-02 confirmed ─────────────────
     SR ×4 (5%)  : 30 attempts → SSR 100% guaranteed
     SSR ×4 (1%) : 10 attempts → UR 100% guaranteed
     Natural success or guaranteed hit resets the counter to 0.
     Persisted in localStorage veldrin.fusion.pity.v1            */
  const PITY_KEY = 'veldrin.fusion.pity.v1';
  const PITY_MAX = { SR: 30, SSR: 10 };

  let bound = false;
  let els = {};
  let rarity = 'N';
  let selected = [];        // hero ids in slot order (max 4)
  let rng = Math.random;
  let lastResult = null;
  let pity = loadPity();

  function defaultPity() { return { v: 1, SR: 0, SSR: 0 }; }
  function loadPity() {
    const d = defaultPity();
    try {
      const raw = JSON.parse(global.localStorage.getItem(PITY_KEY) || 'null');
      if (raw && typeof raw === 'object') {
        d.SR = Math.max(0, Math.min(PITY_MAX.SR - 1, Math.round(Number(raw.SR) || 0)));
        d.SSR = Math.max(0, Math.min(PITY_MAX.SSR - 1, Math.round(Number(raw.SSR) || 0)));
      }
    } catch (e) { /* ignore */ }
    return d;
  }
  function savePity() {
    try { global.localStorage.setItem(PITY_KEY, JSON.stringify(pity)); } catch (e) { /* ignore */ }
  }
  function getPity(r) {
    const k = r || rarity;
    if (!PITY_MAX[k]) return { count: 0, max: 0 };
    return { count: pity[k] || 0, max: PITY_MAX[k] };
  }

  function $(id) { return document.getElementById(id); }
  function G() { return global.VeldrinGacha; }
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
  function sfxUpgrade() { try { Audio.upgrade(); } catch (e) { /* ignore */ } buzz(24); }
  function sfxChime() { try { Audio.chime(); } catch (e) { /* ignore */ } buzz(20); }
  function sfxBlocked() { try { Audio.blocked(); } catch (e) { /* ignore */ } buzz(26); }
  function toast(msg) {
    try { if (global.__veldrin && typeof global.__veldrin.toast === 'function') global.__veldrin.toast(msg); } catch (e) { /* ignore */ }
  }
  function openModal(id) { if (global.__veldrin && global.__veldrin.showModal) global.__veldrin.showModal(id); }

  /* ── data helpers ─────────────────────────────────────────────── */
  function copiesOf(id) {
    const g = G();
    return (g && typeof g.getCopies === 'function') ? g.getCopies(id) : 1;
  }
  function sparesOf(id) { return Math.max(0, copiesOf(id) - 1); }
  function selectedCount(id) {
    let n = 0;
    for (let i = 0; i < selected.length; i++) if (selected[i] === id) n++;
    return n;
  }
  function remainingSpares(id) { return Math.max(0, sparesOf(id) - selectedCount(id)); }
  function poolOf(r) {
    return H.getAllIds().filter(function (id) {
      const h = H.getHero(id);
      return h && h.rarity === r;
    });
  }
  function pickOne(arr) {
    if (!arr.length) return null;
    return arr[Math.floor(rng() * arr.length) % arr.length];
  }
  function ratePct(r) { return Math.round(FUSE[r].rate * 100); }

  /* ── painting ─────────────────────────────────────────────────── */
  function paintSlots() {
    if (!els.slots) return;
    let html = '';
    for (let i = 0; i < SLOT_COUNT; i++) {
      const id = selected[i];
      if (id) {
        const h = H.getHero(id);
        html += '<button class="fusion-slot is-filled" type="button" data-slot="' + i + '" data-hero="' + esc(id) + '" data-rarity="' + h.rarity + '" aria-label="' + esc(H.shortName(id, lang())) + '">' +
          '<span class="fus-art">' + H.fullPortraitHtml(id) + '</span>' +
          '<span class="fus-name">' + esc(H.shortName(id, lang())) + '</span>' +
          '<span class="fus-remove" aria-hidden="true">×</span>' +
        '</button>';
      } else {
        html += '<span class="fusion-slot is-empty" data-slot="' + i + '" aria-hidden="true">' +
          '<span class="fus-plus">+</span>' +
        '</span>';
      }
    }
    els.slots.innerHTML = html;
  }

  function paintPool() {
    if (!els.pool) return;
    const ids = poolOf(rarity);
    els.pool.innerHTML = ids.map(function (id) {
      const h = H.getHero(id);
      const copies = copiesOf(id);
      const remain = remainingSpares(id);
      const ready = remain > 0 && selected.length < SLOT_COUNT;
      const picked = selectedCount(id);
      const cls = 'fcard' + (ready ? ' is-ready' : '') + (remain <= 0 ? ' is-empty' : '') + (picked > 0 ? ' is-picked' : '');
      const spareLabel = remain > 0 ? t('fusionSpare', { n: remain }) : t('fusionNoSpare');
      return '<button class="' + cls + '" type="button" role="listitem" data-hero="' + esc(id) + '" data-rarity="' + h.rarity + '" aria-pressed="' + (picked > 0 ? 'true' : 'false') + '" aria-label="' + esc(H.shortName(id, lang()) + ' · ' + spareLabel) + '">' +
        '<span class="fcard-art">' + H.cardArtHtml(id, { eager: ids.length <= 20 }) + '</span>' +
        '<span class="fcard-shade" aria-hidden="true"></span>' +
        '<img class="fcard-tier" src="assets/ui/pack544/tier_' + String(h.rarity).toLowerCase() + '.webp" alt="" draggable="false" decoding="async">' +
        (picked > 0 ? '<span class="fcard-picked" aria-hidden="true">' + picked + '</span>' : '') +
        '<span class="fcard-copy" aria-hidden="true">×' + copies + '</span>' +
        '<span class="fcard-band">' +
          '<span class="fcard-name">' + esc(H.shortName(id, lang())) + '</span>' +
          '<span class="fcard-spare">' + esc(spareLabel) + '</span>' +
        '</span>' +
      '</button>';
    }).join('');
  }

  function paintReadout() {
    const cfg = FUSE[rarity];
    if (els.target) els.target.textContent = t('fusionTarget', { from: rarity, to: cfg.next });
    if (els.rateVal) els.rateVal.textContent = ratePct(rarity) + '%';
    if (els.progress) {
      const pct = Math.round(selected.length / SLOT_COUNT * 100);
      const fill = els.progress.querySelector('i');
      if (fill) fill.style.width = pct + '%';
    }
    if (els.selectedLabel) els.selectedLabel.textContent = t('fusionSelected', { n: selected.length });
    if (els.btn) els.btn.disabled = selected.length !== SLOT_COUNT;
    paintPity();
  }

  function paintPity() {
    if (!els.pityBox) return;
    const max = PITY_MAX[rarity] || 0;
    if (!max) { els.pityBox.hidden = true; return; }
    els.pityBox.hidden = false;
    const count = Math.min(max, pity[rarity] || 0);
    els.pityBox.setAttribute('data-rarity', rarity);
    if (els.pityCount) els.pityCount.textContent = count + '/' + max;
    if (els.pityLeft) els.pityLeft.textContent = t('fusionPityLeft', { n: Math.max(0, max - count) });
    if (els.pityFill) els.pityFill.style.width = Math.round(count / max * 100) + '%';
    if (els.pityBar) {
      els.pityBar.setAttribute('aria-valuemax', String(max));
      els.pityBar.setAttribute('aria-valuenow', String(count));
    }
  }

  function paintTabs() {
    if (!els.tabs) return;
    els.tabs.querySelectorAll('.fp-tab').forEach(function (b) {
      const on = b.getAttribute('data-frarity') === rarity;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if (els.poolPanel) els.poolPanel.setAttribute('data-rarity', rarity);
  }

  function repaint() {
    paintTabs();
    paintSlots();
    paintPool();
    paintReadout();
  }

  /* ── actions ──────────────────────────────────────────────────── */
  function setRarity(r) {
    if (!FUSE[r] || r === rarity) return;
    rarity = r;
    selected = [];
    repaint();
  }

  function selectHero(id) {
    const h = H.getHero(id);
    if (!h || h.rarity !== rarity) return false;
    if (selected.length >= SLOT_COUNT) {
      sfxBlocked();
      toast(t('fusionFull'));
      return false;
    }
    if (remainingSpares(id) < 1) {
      sfxBlocked();
      toast(t('fusionNoSpareToast'));
      return false;
    }
    selected.push(id);
    sfxSelect();
    repaint();
    return true;
  }

  function removeSlot(idx) {
    if (idx < 0 || idx >= selected.length) return;
    selected.splice(idx, 1);
    sfxBack();
    repaint();
  }

  /* Test helper ONLY inside the Fusion screen: +4 copies for every hero of the
     currently selected rarity so duplicates can be tried immediately. */
  function testDupe() {
    const g = G();
    if (!g || typeof g.addCopies !== 'function') return;
    const ids = poolOf(rarity);
    ids.forEach(function (id) { g.addCopies(id, 4); });
    sfxConfirm();
    toast(t('fusionTestDupeDone'));
    repaint();
  }

  function validSelection() {
    if (selected.length !== SLOT_COUNT) return false;
    const need = {};
    for (let i = 0; i < selected.length; i++) {
      const id = selected[i];
      const h = H.getHero(id);
      if (!h || h.rarity !== rarity) return false;
      need[id] = (need[id] || 0) + 1;
    }
    const keys = Object.keys(need);
    for (let i = 0; i < keys.length; i++) {
      if (sparesOf(keys[i]) < need[keys[i]]) return false;
    }
    return true;
  }

  function fuse() {
    if (!validSelection()) {
      sfxBlocked();
      toast(t('fusionNeedFour'));
      return null;
    }
    const g = G();
    if (!g || typeof g.spendSpare !== 'function' || typeof g.addCopies !== 'function') return null;
    const cfg = FUSE[rarity];
    const usedRarity = rarity;
    // consume 1 spare copy from each selected hero (base copy is never touched)
    for (let i = 0; i < selected.length; i++) g.spendSpare(selected[i], 1);
    const rolled = rng();
    let success = rolled < cfg.rate;
    let pityHit = false;
    let pityBefore = 0;
    const cap = PITY_MAX[usedRarity];
    if (cap) {
      pityBefore = pity[usedRarity] || 0;
      const next = Math.min(cap, pityBefore + 1);
      if (next >= cap) {
        success = true; pityHit = true; pity[usedRarity] = 0;
      } else if (success) {
        pity[usedRarity] = 0;
      } else {
        pity[usedRarity] = next;
      }
      savePity();
    }
    const targetRarity = success ? cfg.next : usedRarity;
    const targetPool = poolOf(targetRarity);
    const targetId = pickOne(targetPool);
    if (targetId) g.addCopies(targetId, 1);
    lastResult = {
      success: success, from: usedRarity, to: targetRarity,
      rate: cfg.rate, rolled: rolled, heroId: targetId,
      pityHit: pityHit, pityBefore: pityBefore, pityCap: cap || 0
    };
    selected = [];
    repaint();
    if (success) sfxUpgrade(); else sfxBlocked();
    paintResult(lastResult);
    openModal('modalFusionResult');
    return lastResult;
  }

  function paintResult(res) {
    const modal = $('modalFusionResult');
    if (!modal || !res || !res.heroId) return;
    const hero = H.getHero(res.heroId);
    const name = H.shortName(res.heroId, lang());
    modal.setAttribute('data-success', res.success ? 'true' : 'false');
    modal.setAttribute('data-hero', res.heroId);
    modal.setAttribute('data-rarity', res.to);
    const chip = $('fusionResultChip');
    if (chip) {
      chip.textContent = t(res.success ? 'fusionSuccessChip' : 'fusionFailChip');
      chip.classList.toggle('is-fail', !res.success);
    }
    const kicker = $('fusionResultKicker');
    if (kicker) kicker.textContent = t('fusionResultKicker');
    const tier = $('fusionResultTier');
    if (tier) {
      tier.src = 'assets/ui/pack544/tier_' + String(res.to).toLowerCase() + '.webp';
      tier.setAttribute('data-rarity', res.to);
    }
    const nameEl = $('fusionResultName');
    if (nameEl) nameEl.textContent = name;
    const note = $('fusionResultNote');
    if (note) {
      note.textContent = t(res.success ? 'fusionResultSuccessNote' : 'fusionResultFailNote', { rarity: res.to });
    }
    const rateEl = $('fusionResultRate');
    if (rateEl) {
      rateEl.textContent = res.pityHit
        ? t('fusionPityResult', { rarity: res.to })
        : t('fusionRateLine', { pct: Math.round(res.rate * 100) });
    }
    const art = $('fusionResultArt');
    if (art && SC && typeof SC.paintStage === 'function') {
      SC.paintStage(art, res.heroId);
      art.setAttribute('data-rarity', res.to);
    }
    void hero;
  }

  /* ── bindings ─────────────────────────────────────────────────── */
  function bind() {
    if (bound) return;
    bound = true;

    if (els.slots) {
      els.slots.addEventListener('click', function (e) {
        const slot = e.target.closest ? e.target.closest('.fusion-slot.is-filled') : null;
        if (!slot) return;
        removeSlot(parseInt(slot.getAttribute('data-slot'), 10));
      });
    }
    if (els.pool) {
      els.pool.addEventListener('click', function (e) {
        const card = e.target.closest ? e.target.closest('.fcard') : null;
        if (!card) return;
        selectHero(card.getAttribute('data-hero'));
      });
    }
    if (els.tabs) {
      els.tabs.addEventListener('click', function (e) {
        const tab = e.target.closest ? e.target.closest('.fp-tab') : null;
        if (!tab) return;
        sfxClick();
        setRarity(tab.getAttribute('data-frarity'));
      });
    }
    if (els.btn) els.btn.addEventListener('click', function () { if (!els.btn.disabled) fuse(); });
    if (els.dupe) els.dupe.addEventListener('click', testDupe);

    // live copy updates from Summon / Fusion / reset → repaint picker & slots
    document.addEventListener('veldrin:copies', function () {
      if (!bound) return;
      // drop any selected slot that no longer has a spare
      selected = selected.filter(function (id) { return sparesOf(id) > 0; });
      repaint();
    });
    document.addEventListener('veldrin:lang', function () {
      if (!bound) return;
      repaint();
      if (lastResult && global.__veldrin && global.__veldrin.modal === 'modalFusionResult') paintResult(lastResult);
    });
    if (H && typeof H.subscribe === 'function') {
      H.subscribe(function (ev) {
        if (ev.type === 'reset') { pity = defaultPity(); savePity(); repaint(); }
      });
    }
  }

  function init() {
    els = {
      view: $('fusionView'),
      slots: $('fusionSlots'),
      pool: $('fusionPool'),
      poolPanel: document.querySelector('.fusion-pool-panel'),
      tabs: $('fusionRarityTabs'),
      target: $('fusionTarget'),
      rateVal: $('fusionRateVal'),
      progress: $('fusionProgress'),
      selectedLabel: $('fusionSelectedLabel'),
      btn: $('fusionBtn'),
      dupe: $('fusionDupeBtn'),
      pityBox: $('fusionPity'),
      pityCount: $('fusionPityCount'),
      pityLeft: $('fusionPityLeft'),
      pityBar: $('fusionPityBar'),
      pityFill: $('fusionPityFill')
    };
    if (!els.view) return;
    bind();
    repaint();
  }

  global.VeldrinFusion = {
    RATES: FUSE,
    RARITIES: FUSE_RARITIES.slice(),
    init: init,
    repaint: repaint,
    setRarity: setRarity,
    select: selectHero,
    removeSlot: removeSlot,
    testDupe: testDupe,
    fuse: fuse,
    setRng: function (fn) { rng = (typeof fn === 'function') ? fn : Math.random; },
    getRarity: function () { return rarity; },
    getSelected: function () { return selected.slice(); },
    getPity: getPity,
    getPityAll: function () { return { SR: pity.SR, SSR: pity.SSR }; },
    setPity: function (r, n) {
      if (!PITY_MAX[r]) return;
      pity[r] = Math.max(0, Math.min(PITY_MAX[r] - 1, Math.round(Number(n) || 0)));
      savePity();
      repaint();
    },
    getLastResult: function () { return lastResult ? Object.assign({}, lastResult) : null; }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
