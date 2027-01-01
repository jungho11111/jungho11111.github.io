/* ═══════════════════════════════════════════════════════════════
   VELDRIN KNIGHTS — Step 0.8 Hero Codex (영웅 도감)
   • Full-viewport 51-hero codex opened from the Lobby 도감 button
   • Header: ← Lobby · 영웅 도감 · progress bar + 수집률 51 / 51 (100%)
   • Filters: 전체 (51) / UR (3) / SSR (4) / SR (15) / R (19) / N (10)
     + element chips (pack544 icons) + 보유 / 미보유 segmented toggle
   • 6-column scrollable grid of all 51 codex cards (#01–#51) with the
     5-tier rarity borders (N gray · R blue · SR purple · SSR gold · UR rainbow)
   • Owned cards show full bright art + Lv + 보유 pill; reserve heroes show
     a dark-tinted silhouette + ? + 미보유 while the tier border stays visible
   • Tapping a card opens the Codex Hero Info Modal (art / #No / rarity /
     element / role / 4-locale name·title·bio / base stat preview)
   ═══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const H = global.VeldrinHeroes;
  const I18n = global.VeldrinI18n;
  const Audio = global.VeldrinAudio;
  const SC = global.VeldrinShowcase;

  const EL_LABEL = { all: 'rosterElAll', fire: 'rosterElFire', water: 'rosterElWater', wind: 'rosterElWind', light: 'rosterElLight', dark: 'rosterElDark' };
  const ROLE_LABEL = {
    attacker: 'roleAttacker', tank: 'roleTank', healer: 'roleHealer', mage: 'roleMage',
    support: 'roleSupport', assassin: 'roleAssassin', archer: 'roleArcher'
  };
  const EL_ART = {
    fire: 'assets/ui/pack544/el_fire.webp',
    water: 'assets/ui/pack544/el_water.webp',
    wind: 'assets/ui/pack544/el_wind.webp',
    light: 'assets/ui/pack544/el_light.webp',
    dark: 'assets/ui/pack544/el_dark.webp'
  };
  const STAR_D = 'M12 2.4l2.9 6.2 6.8.8-5 4.6 1.3 6.8L12 17.5 6 20.8l1.3-6.8-5-4.6 6.8-.8z';
  const CHECK_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5.2 12.6 10 17.4 18.8 7" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  let isOpen = false;
  let bound = false;
  let els = {};
  let modalHeroId = null;
  let modalView = 'sd';      // 'illust' | 'sd' art view inside the codex modal
  let filters = { rarity: 'all', element: 'all', owned: 'all' };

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

  function elArt(element) { return EL_ART[element] || EL_ART.light; }
  function starsHtml(n) {
    let s = '';
    for (let i = 0; i < n; i++) s += '<svg class="st" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + STAR_D + '"/></svg>';
    return s;
  }

  /* ── filtering ───────────────────────────────────────────────── */
  function listIds() {
    const all = H.getAllIds();
    return all.filter(function (id) {
      const h = H.getHero(id);
      if (!h) return false;
      if (filters.rarity !== 'all' && h.rarity !== filters.rarity) return false;
      if (filters.element !== 'all' && h.element !== filters.element) return false;
      if (filters.owned === 'owned' && !h.owned) return false;
      if (filters.owned === 'locked' && h.owned) return false;
      return true;
    });
  }

  /* ── painting ────────────────────────────────────────────────── */
  function paintHeader() {
    const info = H.getCollectInfo();
    if (els.count) els.count.textContent = info.owned + ' / ' + info.total;
    if (els.bar) els.bar.style.width = info.pct + '%';
    if (els.pct) els.pct.textContent = '(' + info.pct + '%)';
    const c = H.getCodexCounts();
    if (els.tabs) {
      els.tabs.querySelectorAll('.ctab').forEach(function (btn) {
        const r = btn.getAttribute('data-rarity');
        const cnt = btn.querySelector('.ctab-count');
        if (cnt && c[r] != null) cnt.textContent = String(c[r]);
        btn.classList.toggle('is-active', r === filters.rarity);
        btn.setAttribute('aria-selected', r === filters.rarity ? 'true' : 'false');
      });
    }
    if (els.elChips) {
      els.elChips.querySelectorAll('.cel-chip').forEach(function (btn) {
        btn.classList.toggle('is-active', btn.getAttribute('data-element') === filters.element);
      });
    }
    if (els.ownedSeg) {
      els.ownedSeg.querySelectorAll('.cseg-btn').forEach(function (btn) {
        const on = btn.getAttribute('data-owned') === filters.owned;
        btn.classList.toggle('is-active', on);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
  }

  function cardHtml(h, eager) {
    const locked = !h.owned;
    const el = H.elementMeta(h.element);
    const name = H.shortName(h.id, lang());
    const no = H.codexNoText(h.id);
    const state = locked ? t('codexStateLocked') : t('codexStateOwned');
    const aria = fmt(t('codexCardAria'), { no: no, name: name, rarity: h.rarity, state: state });
    const cls = 'ccard' + (locked ? ' is-locked' : ' is-owned');
    return '<div class="' + cls + '" data-hero="' + h.id + '" data-rarity="' + h.rarity + '" data-element="' + h.element + '" data-owned="' + (locked ? 'false' : 'true') + '" data-codex-no="' + no + '" role="listitem">' +
      '<button class="ccard-btn" type="button" data-hero="' + h.id + '" aria-label="' + esc(aria) + '" title="' + esc(aria) + '">' +
        '<span class="cc-frame" aria-hidden="true"></span>' +
        '<span class="cc-art">' + H.cardArtHtml(h.id, { eager: !!eager }) + '<span class="cc-shade" aria-hidden="true"></span></span>' +
        '<span class="cc-no" aria-hidden="true">' + no + '</span>' +
        '<span class="cc-el" style="--el:' + el.badge + '" aria-hidden="true"><img class="cc-el-img" src="' + elArt(h.element) + '" alt="" draggable="false" decoding="async"></span>' +
        (locked
          ? '<span class="cc-lock" aria-hidden="true"><img class="cc-lock-img" src="assets/ui/pack544/ico_lock.webp" alt="" draggable="false"><span class="sr-only">?</span></span>'
          : '<span class="cc-own" aria-hidden="true">' + CHECK_SVG + '</span>') +
        '<span class="cc-band">' +
          '<span class="cc-name">' + esc(name) + '</span>' +
          '<span class="cc-state' + (locked ? ' is-locked' : '') + '">' + esc(locked ? state : ('Lv.' + h.level + ' · ' + state)) + '</span>' +
        '</span>' +
      '</button>' +
    '</div>';
  }

  function renderGrid() {
    const list = listIds();
    els.grid.innerHTML = list.map(function (id, i) { return cardHtml(H.getHero(id), i < 18); }).join('');
    if (els.empty) els.empty.hidden = list.length > 0;
    if (els.grid) els.grid.hidden = list.length === 0;
    els.main.scrollTop = 0;
  }

  function renderAll() {
    paintHeader();
    renderGrid();
  }

  /* ── codex hero info modal (luxury split showcase) ──────────── */
  function paintModalArt() {
    const hero = H.getHero(modalHeroId);
    if (!hero || !els.modalArt) return;
    const locked = !hero.owned;
    els.modalArt.innerHTML = SC.artHtml(modalHeroId, modalView);
    els.modalArt.setAttribute('data-rarity', hero.rarity);
    els.modalArt.setAttribute('data-hero', modalHeroId);
    els.modalArt.setAttribute('data-view', modalView);
    els.modalArt.classList.toggle('is-locked', locked);
    SC.paintToggle(els.modalToggle, modalView, modalHeroId);
  }

  function openHero(id, keepView) {
    const hero = H.getHero(id);
    if (!hero || !els.modal) return;
    if (id !== modalHeroId || !keepView) modalView = SC.defaultView(id);
    modalHeroId = id;
    const full = H.displayName(id, lang());
    const parts = full.split('·');
    const epithet = parts.length > 1 ? parts[0].trim() : '';
    const name = parts.length > 1 ? parts.slice(1).join('·').trim() : full;
    const elMeta = H.elementMeta(hero.element);
    const locked = !hero.owned;

    paintModalArt();
    els.modalNo.textContent = H.codexNoText(id) + (epithet ? ' · ' + epithet : '');
    els.modalRarity.textContent = hero.rarity;
    els.modalRarity.setAttribute('data-rarity', hero.rarity);
    if (els.modalTier) {
      els.modalTier.src = 'assets/ui/pack544/tier_' + String(hero.rarity).toLowerCase() + '.webp';
      els.modalTier.setAttribute('data-rarity', hero.rarity);
    }
    els.modalStars.innerHTML = starsHtml(hero.stars);
    els.modalEl.innerHTML = '<img class="detail-el-ico" src="' + elArt(hero.element) + '" alt="" draggable="false"><span>' + esc(t(EL_LABEL[hero.element] || 'rosterElLight')) + '</span>';
    els.modalEl.style.setProperty('--el', elMeta.badge);
    els.modalEl.setAttribute('data-element', hero.element);
    els.modalName.textContent = name;
    els.modalMeta.innerHTML =
      '<span class="dm-item"><em>' + esc(t('codexDetailNo')) + '</em><b>' + esc(H.codexNoText(id)) + '</b></span>' +
      '<span class="dm-item"><em>' + esc(t('codexDetailRole')) + '</em><b>' + esc(t(ROLE_LABEL[hero.role] || 'roleAttacker')) + '</b></span>' +
      '<span class="dm-item"><em>' + esc(t('rosterDetailElement')) + '</em><b>' + esc(t(EL_LABEL[hero.element] || 'rosterElLight')) + '</b></span>' +
      '<span class="dm-item"><em>' + esc(t('codexDetailStatus')) + '</em><b>' + esc(locked ? t('codexStateLocked') : t('codexStateOwned') + ' · Lv.' + hero.level) + '</b></span>';
    els.modalBio.textContent = H.bioOf(id, lang());
    els.modalStats.innerHTML = SC.statsHtml(hero);
    if (els.modalSkills) els.modalSkills.innerHTML = SC.skillsHtml(id);
    if (els.modalState) {
      els.modalState.hidden = !locked;
      els.modalState.textContent = locked ? t('codexDetailLockedNote') : '';
      els.modalState.classList.toggle('is-locked', locked);
    }
    if (els.modalTeamBtn) {
      els.modalTeamBtn.disabled = locked;
      els.modalTeamBtn.hidden = locked;
      els.modalTeamBtn.setAttribute('data-hero', id);
    }
    sfxClick();
    try {
      if (global.__veldrin && typeof global.__veldrin.showModal === 'function') global.__veldrin.showModal('modalCodexHero');
    } catch (e) { /* ignore */ }
  }

  /* ── open / close ────────────────────────────────────────────── */
  function open() {
    if (isOpen) return;
    if (!bound) init();
    isOpen = true;
    els.view.removeAttribute('inert');
    try { els.view.inert = false; } catch (e) { /* ignore */ }
    els.view.setAttribute('aria-hidden', 'false');
    renderAll();
    void els.view.offsetWidth;
    els.view.classList.add('is-open');
    if (els.lobbyFrame) {
      els.lobbyFrame.setAttribute('inert', '');
      try { els.lobbyFrame.inert = true; } catch (e) { /* ignore */ }
    }
    document.body.classList.add('codex-open');
    try { if (global.__veldrin && typeof global.__veldrin.syncMotion === 'function') global.__veldrin.syncMotion(); } catch (e) { /* ignore */ }
    setTimeout(function () {
      try { els.back.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
    }, 140);
  }

  function close(immediate) {
    if (!isOpen) return;
    isOpen = false;
    modalHeroId = null;
    try {
      if (global.__veldrin && global.__veldrin.modal === 'modalCodexHero' && typeof global.__veldrin.hideModal === 'function') global.__veldrin.hideModal('modalCodexHero');
    } catch (e) { /* ignore */ }
    els.view.classList.remove('is-open');
    els.view.setAttribute('aria-hidden', 'true');
    els.view.setAttribute('inert', '');
    try { els.view.inert = true; } catch (e) { /* ignore */ }
    if (els.lobbyFrame) {
      els.lobbyFrame.removeAttribute('inert');
      try { els.lobbyFrame.inert = false; } catch (e) { /* ignore */ }
    }
    document.body.classList.remove('codex-open');
    try { if (global.__veldrin && typeof global.__veldrin.syncMotion === 'function') global.__veldrin.syncMotion(); } catch (e) { /* ignore */ }
    if (!immediate) {
      try {
        const btn = $('btnCodex');
        if (btn) btn.focus({ preventScroll: true });
      } catch (e) { /* ignore */ }
    }
  }
  function toggle() { if (isOpen) close(); else open(); }

  /* ── bindings ────────────────────────────────────────────────── */
  function init() {
    if (bound) return;
    bound = true;
    els = {
      view: $('codexView'),
      lobbyFrame: $('lobbyFrame'),
      back: $('codexBack'),
      count: $('codexCount'),
      bar: $('codexBar'),
      pct: $('codexPct'),
      tabs: $('codexTabs'),
      elChips: $('codexElChips'),
      ownedSeg: $('codexOwnedSeg'),
      main: $('codexMain'),
      grid: $('codexGrid'),
      empty: $('codexEmpty'),
      modal: $('modalCodexHero'),
      modalArt: $('codexModalArt'),
      modalToggle: $('codexModalToggle'),
      modalNo: $('codexModalNo'),
      modalTier: $('codexModalTier'),
      modalRarity: $('codexModalRarity'),
      modalStars: $('codexModalStars'),
      modalEl: $('codexModalEl'),
      modalName: $('codexModalName'),
      modalMeta: $('codexModalMeta'),
      modalBio: $('codexModalBio'),
      modalStats: $('codexModalStats'),
      modalSkills: $('codexModalSkills'),
      modalState: $('codexModalState'),
      modalTeamBtn: $('codexModalTeamBtn')
    };
    if (!els.view) return;

    els.back.addEventListener('click', function () { sfxClick(); close(); });

    els.tabs.addEventListener('click', function (e) {
      const btn = e.target.closest ? e.target.closest('.ctab') : null;
      if (!btn) return;
      const v = btn.getAttribute('data-rarity');
      if (!v || filters.rarity === v) { sfxClick(); return; }
      sfxClick();
      filters.rarity = v;
      paintHeader();
      renderGrid();
    });

    els.elChips.addEventListener('click', function (e) {
      const btn = e.target.closest ? e.target.closest('.cel-chip') : null;
      if (!btn) return;
      const v = btn.getAttribute('data-element');
      if (!v || filters.element === v) { sfxClick(); return; }
      sfxClick();
      filters.element = v;
      paintHeader();
      renderGrid();
    });

    els.ownedSeg.addEventListener('click', function (e) {
      const btn = e.target.closest ? e.target.closest('.cseg-btn') : null;
      if (!btn) return;
      const v = btn.getAttribute('data-owned');
      if (!v || filters.owned === v) { sfxClick(); return; }
      sfxClick();
      filters.owned = v;
      paintHeader();
      renderGrid();
    });

    els.grid.addEventListener('click', function (e) {
      const card = e.target.closest ? e.target.closest('.ccard-btn') : null;
      if (!card) return;
      const id = card.getAttribute('data-hero');
      if (!id) return;
      openHero(id);
    });

    if (els.modal) {
      els.modal.addEventListener('click', function (e) {
        const closer = e.target.closest ? e.target.closest('[data-close], [data-close-scrim]') : null;
        if (!closer) return;
        sfxClick();
        try { if (global.__veldrin && typeof global.__veldrin.hideModal === 'function') global.__veldrin.hideModal('modalCodexHero'); } catch (err) { /* ignore */ }
      });
    }
    // 일러스트 ↔ SD 전신 toggle inside the codex modal
    if (els.modalToggle) {
      els.modalToggle.addEventListener('click', function (e) {
        const btn = e.target.closest ? e.target.closest('.art-toggle-btn') : null;
        if (!btn) return;
        const v = btn.getAttribute('data-view');
        if (!v || v === modalView) { sfxClick(); return; }
        sfxClick();
        modalView = v;
        paintModalArt();
      });
    }
    // 팀 편성 CTA → close codex & open the roster with this hero selected
    if (els.modalTeamBtn) {
      els.modalTeamBtn.addEventListener('click', function () {
        if (!modalHeroId) return;
        const id = modalHeroId;
        const hero = H.getHero(id);
        if (!hero || !hero.owned) return;
        sfxClick();
        try { if (global.__veldrin && typeof global.__veldrin.hideModal === 'function') global.__veldrin.hideModal('modalCodexHero'); } catch (err) { /* ignore */ }
        close(true);
        if (global.VeldrinRoster && typeof global.VeldrinRoster.openWithHero === 'function') global.VeldrinRoster.openWithHero(id);
      });
    }

    // Escape closes the codex (when no modal is stacked on top)
    document.addEventListener('keydown', function (e) {
      if (!isOpen) return;
      if (e.key === 'Escape' && !(global.__veldrin && global.__veldrin.modal)) {
        e.preventDefault();
        sfxClick();
        close();
      }
    });

    // language switched (Settings modal)
    document.addEventListener('veldrin:lang', function () {
      if (!isOpen) return;
      renderAll();
      if (modalHeroId && global.__veldrin && global.__veldrin.modal === 'modalCodexHero') openHero(modalHeroId, true);
    });

    renderAll();
  }

  global.VeldrinCodex = {
    init: init,
    open: open,
    close: close,
    toggle: toggle,
    get isOpen() { return isOpen; },
    get filters() { return Object.assign({}, filters); },
    setFilter: function (key, value) {
      if (!(key in filters)) return;
      filters[key] = value;
      if (bound) renderAll();
    },
    refresh: function () { if (bound) renderAll(); }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
