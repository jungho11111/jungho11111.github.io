/* ═══════════════════════════════════════════════════════════════
   VELDRIN KNIGHTS — Step 0.6 Winter Lobby Controller
   • Builds the procedural winter scene (stars · flagstones)
   • Wires the HUD, hero stage, hero formation modal, menu drawer, notices
   • Real-time representative hero swap (Slot 1) via VeldrinHeroes events
   • Energy live recovery timer, editable persisted nickname
   ═══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const H = global.VeldrinHeroes;
  const I18n = global.VeldrinI18n;
  const Audio = global.VeldrinAudio;
  const LobbyFX = global.VeldrinLobbyFX;

  let entered = false;
  let bubbleIdx = 0;
  let bubbleSlot = 0;
  let queuedRender = null;
  let energyTimer = 0;
  let currentNoticeKey = null;
  let els = {};
  let bound = false;

  function $(id) { return document.getElementById(id); }
  function lang() {
    return (I18n && I18n.lang) || document.documentElement.dataset.lang || 'ko';
  }
  function t(key) { return I18n ? I18n.t(key) : key; }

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
  function toast(msg) {
    try { if (global.__veldrin && typeof global.__veldrin.toast === 'function') global.__veldrin.toast(msg); } catch (e) { /* ignore */ }
  }
  function openModal(id) { if (global.__veldrin && global.__veldrin.showModal) global.__veldrin.showModal(id); }
  function closeModal(id) { if (global.__veldrin && global.__veldrin.hideModal) global.__veldrin.hideModal(id); }
  function retrigger(el, cls) {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    setTimeout(function () { el.classList.remove(cls); }, 700);
  }

  /* ── procedural scene details ─────────────────────────────────── */
  function buildStars() {
    const g = document.querySelector('#lobbyStars');
    if (!g || g.childNodes.length) return;
    let html = '';
    let seed = 20270101;
    function rnd() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
    for (let i = 0; i < 92; i++) {
      const x = (rnd() * 1280).toFixed(1);
      const y = (rnd() * 330).toFixed(1);
      const r = (0.7 + rnd() * 1.5).toFixed(2);
      const o = (0.3 + rnd() * 0.65).toFixed(2);
      const dur = (2.6 + rnd() * 4.5).toFixed(2);
      const dl = (-rnd() * 8).toFixed(2);
      html += '<circle class="lob-star" cx="' + x + '" cy="' + y + '" r="' + r +
        '" fill="#e8f2ff" opacity="' + o + '" style="animation-duration:' + dur + 's;animation-delay:' + dl + 's"/>';
    }
    // a few brighter cross sparkles
    for (let i = 0; i < 7; i++) {
      const x = (rnd() * 1200 + 40).toFixed(1);
      const y = (rnd() * 260 + 20).toFixed(1);
      html += '<path class="lob-sparkle" d="M' + x + ' ' + y + ' l2.4 5.6 5.6 2.4 -5.6 2.4 -2.4 5.6 -2.4 -5.6 -5.6 -2.4 5.6 -2.4 Z" fill="#f2f8ff" opacity="0.85"/>';
    }
    g.innerHTML = html;
  }

  function buildPathStones() {
    const g = document.querySelector('#lobbyPathStones');
    if (!g || g.childNodes.length) return;
    let html = '';
    const rows = 9;
    for (let i = 0; i < rows; i++) {
      const t0 = i / (rows - 1);
      const y = 718 - t0 * 226;
      const cx = 690 + t0 * 180;
      const halfW = 152 * (1 - t0) + 46 * t0;
      const rowH = 27 * (1 - t0) + 11 * t0;
      const n = t0 < 0.3 ? 3 : (t0 < 0.7 ? 2 : 1);
      const gap = 7 * (1 - t0) + 3 * t0;
      const sw = (halfW * 2 - gap * (n - 1)) / n;
      for (let k = 0; k < n; k++) {
        const x0 = cx - halfW + k * (sw + gap);
        const inset = 4 * (1 - t0) + 1;
        const yTop = y - rowH;
        html += '<path class="lob-stone" d="M' + (x0 + inset).toFixed(1) + ' ' + yTop.toFixed(1) +
          ' L' + (x0 + sw - inset).toFixed(1) + ' ' + yTop.toFixed(1) +
          ' L' + (x0 + sw).toFixed(1) + ' ' + y.toFixed(1) +
          ' L' + x0.toFixed(1) + ' ' + y.toFixed(1) + ' Z"/>';
      }
    }
    g.innerHTML = html;
  }

  function applyBackgroundSlot() {
    const bg = H.backgroundSlot();
    if (!bg) return;
    // resolve against the document base so the CSS var's url() works from stylesheet-relative context
    const abs = new URL(bg, document.baseURI).href;
    els.lobbyLayer.style.setProperty('--lobby-slot-img', 'url("' + abs + '")');
    els.lobbyLayer.classList.add('has-art-bg');
  }

  /* ── resources / energy / nickname ────────────────────────────── */
  function paintResources() {
    const r = H.getResources();
    els.resGold.textContent = Number(r.gold).toLocaleString('en-US');
    els.resGems.textContent = Number(r.gems).toLocaleString('en-US');
    paintPower();
    paintEnergy();
  }

  function paintPower() {
    if (!els.lobbyPower) return;
    const p = H.getTeamPower ? H.getTeamPower() : 0;
    els.lobbyPower.textContent = Number(p).toLocaleString('en-US');
  }

  function paintEnergy() {
    const info = H.tickEnergy();
    els.resEnergy.textContent = info.value + '/' + info.max;
    els.resEnergyTimer.textContent = H.formatEnergyTimer(info);
    els.resEnergyTimer.classList.toggle('is-full', !!info.full);
  }

  function paintNickname() {
    const nick = H.getNickname();
    els.nickText.textContent = nick || t('lobbyNicknameDefault');
    if (els.nickInput) els.nickInput.placeholder = t('lobbyRenamePlaceholder');
  }

  function startRename() {
    els.nickViewRow.hidden = true;
    els.nickEditRow.hidden = false;
    els.nickInput.value = H.getNickname() || t('lobbyNicknameDefault');
    setTimeout(function () {
      try { els.nickInput.focus(); els.nickInput.select(); } catch (e) { /* ignore */ }
    }, 20);
  }
  function endRename() {
    els.nickEditRow.hidden = true;
    els.nickViewRow.hidden = false;
  }
  function commitRename() {
    const raw = String(els.nickInput.value || '').trim();
    if (raw.length < 1 || raw.length > 12) {
      els.nickInput.classList.remove('shake');
      void els.nickInput.offsetWidth;
      els.nickInput.classList.add('shake');
      toast(t('lobbyRenameInvalid'));
      try { Audio.blocked(); } catch (e) { /* ignore */ }
      return;
    }
    H.setNickname(raw);
    paintNickname();
    endRename();
    sfxClick();
    toast(t('lobbyRenameDone'));
  }

  /* ── speech bubble & 5-hero V stage ───────────────────────────── */
  function teamSlots() {
    try { return (H && H.getTeamSlots) ? H.getTeamSlots() : []; } catch (e) { return []; }
  }

  function formationGrid() {
    try {
      if (global.VeldrinFormation && typeof global.VeldrinFormation.getGrid === 'function') return global.VeldrinFormation.getGrid();
    } catch (e) { /* ignore */ }
    return null;
  }

  /* Guaranteed non-empty Lobby lines — used only when a hero has no usable
     line for the active language, so tapping any of the 5 heroes always speaks. */
  const FALLBACK_LINES = {
    ko: ['무엇을 도와드릴까요?', '오늘도 함께해요!'],
    en: ['How can I help you today?', "Let's fight together today!"],
    ja: ['何かお手伝いしましょうか？', '今日も一緒に頑張りましょう！'],
    tw: ['有什麼需要我幫忙的嗎？', '今天也一起加油吧！']
  };

  function normalizeLines(list) {
    if (!Array.isArray(list)) return [];
    const out = [];
    for (let i = 0; i < list.length; i++) {
      const s = (typeof list[i] === 'string') ? list[i].trim() : '';
      if (s) out.push(s);
    }
    return out;
  }

  function linesFor(heroId, lg) {
    let lines = (heroId && H.bubbleLines) ? normalizeLines(H.bubbleLines(heroId, lg)) : [];
    if (!lines.length && heroId && H.bubbleLines) lines = normalizeLines(H.bubbleLines(heroId, 'ko'));
    if (!lines.length) lines = normalizeLines(FALLBACK_LINES[lg] || FALLBACK_LINES.en);
    return lines;
  }

  function showBubble(idx, animate, slotIdx) {
    const slots = teamSlots();
    let sIdx = (slotIdx == null) ? 0 : slotIdx;
    if (sIdx < 0 || sIdx >= slots.length) sIdx = 0;
    const lg = lang();
    let heroId = slots[sIdx] || (H.getRepresentativeHero() || {}).id || '';
    let lines = linesFor(heroId, lg);
    if (!lines.length && sIdx !== 0) {
      sIdx = 0;
      heroId = slots[0] || heroId;
      lines = linesFor(heroId, lg);
    }
    bubbleSlot = sIdx;
    if (!lines.length) { els.heroBubble.hidden = true; return; }
    els.heroBubble.hidden = false;
    bubbleIdx = ((idx % lines.length) + lines.length) % lines.length;
    els.heroBubbleText.textContent = lines[bubbleIdx];
    els.heroBubble.setAttribute('data-hero', heroId);
    els.heroBubble.setAttribute('data-slot', String(sIdx));
    els.heroBubble.setAttribute('data-line', String(bubbleIdx));
    if (animate) retrigger(els.heroBubble, 'is-pop');
  }

  function renderMate(m, slotIdx, slots, animate) {
    if (!m || !m.btn || !m.art) return;
    const id = slots[slotIdx];
    const hero = id ? H.getHero(id) : null;
    if (!hero) {
      m.btn.hidden = true;
      m.btn.setAttribute('data-hero', '');
      m.art.innerHTML = '';
      return;
    }
    m.btn.hidden = false;
    const standing = H.standingArt ? H.standingArt(id) : null;
    const slotPath = H.artSlot(id);
    if (slotPath) {
      m.art.innerHTML = '<img class="hero-svg hero-art-photo hero-art-standing" data-rarity="' + hero.rarity + '" src="' + slotPath + '" alt="" draggable="false" decoding="async">';
    } else {
      m.art.innerHTML = H.artHtml(id);
    }
    const name = H.displayName(id, lang());
    m.btn.setAttribute('data-hero', id);
    m.btn.setAttribute('data-rarity', hero.rarity || 'N');
    m.btn.setAttribute('data-standing', standing ? 'true' : 'false');
    m.btn.setAttribute('aria-label', name + ' — ' + t('lobbyTapHint'));
    m.btn.setAttribute('title', name);
    if (animate) retrigger(m.art, 'is-swap');
  }

  function renderHero(opts) {
    opts = opts || {};
    const hero = H.getRepresentativeHero();
    const id = hero.id;
    const slots = teamSlots();
    const slotPath = H.artSlot(id);
    const standing = H.standingArt ? H.standingArt(id) : null;

    // top-left portrait (follows Slot 1 leader)
    els.portraitInner.innerHTML = H.portraitHtml(id);
    els.portrait.setAttribute('data-hero', id);

    // center front — Slot 1 leader always drives the lobby figure
    if (slotPath) {
      els.heroArt.innerHTML = '';
      els.heroArtImg.hidden = false;
      els.heroArtImg.src = slotPath;
      els.heroArtImg.alt = H.displayName(id, lang());
    } else {
      els.heroArtImg.hidden = true;
      els.heroArtImg.removeAttribute('src');
      els.heroArtImg.alt = '';
      els.heroArt.innerHTML = H.artHtml(id);
    }
    els.heroStage.setAttribute('data-hero', id);
    els.heroStage.setAttribute('data-rarity', hero.rarity || 'N');
    els.heroStage.setAttribute('data-art-mode', hero.artMode);
    els.heroStage.setAttribute('data-standing', standing ? 'true' : 'false');
    els.heroStage.setAttribute('aria-label', H.displayName(id, lang()) + ' — ' + t('lobbyTapHint'));
    // approved full-body standing cutouts stand free — hide the placeholder slot chips
    if (els.heroArea) els.heroArea.classList.toggle('has-standing', !!standing);

    // inner pair (team[1], team[2]) + outer pair (team[3], team[4]) complete the V
    if (els.mates) {
      els.mates.forEach(function (m, i) { renderMate(m, i + 1, slots, !!opts.animate); });
    }
    // live 전투 대형 snapshot (grid signature + each figure's 0 back / 1 mid / 2 front column)
    const grid = formationGrid();
    if (els.heroArea) els.heroArea.setAttribute('data-formation', grid ? grid.map(function (v) { return v || '-'; }).join(',') : '');
    if (grid) {
      const colOf = function (hid) { const k = grid.indexOf(hid); return k >= 0 ? (k % 3) : -1; };
      els.heroStage.setAttribute('data-formation-col', String(colOf(id)));
      if (els.mates) els.mates.forEach(function (m, i) { if (m && m.btn) m.btn.setAttribute('data-formation-col', String(colOf(slots[i + 1]))); });
    }

    // art-mode badges + slot note
    if (standing) {
      els.artSlotChip.textContent = t('lobbyIllustrationSlot');
      els.sdChip.hidden = true;
      els.heroSlotNote.textContent = t('lobbyIllustrationWait');
    } else {
      els.artSlotChip.textContent = hero.artMode === 'sd' ? t('lobbySdSlot') : t('lobbyIllustrationSlot');
      els.sdChip.hidden = hero.artMode !== 'sd';
      els.sdChip.textContent = t('lobbySdBadge');
      els.heroSlotNote.textContent = hero.artMode === 'sd' ? t('lobbySdWait') : t('lobbyIllustrationWait');
    }

    if (opts.animate) {
      retrigger(els.heroArt, 'is-swap');
      retrigger(els.portraitInner, 'is-swap');
    }
    if (opts.resetBubble !== false) {
      bubbleSlot = 0;
      showBubble(0, !!opts.animate, 0);
    } else if (!els.heroBubble.hidden) {
      showBubble(bubbleIdx, false, bubbleSlot);
    }
    updateHeroModalState();
  }

  function tapFigure(slotIdx) {
    const slots = teamSlots();
    const id = slots[slotIdx] || slots[0];
    if (!id || !H.getHero(id)) return;
    const isLeader = slotIdx === 0 || !els.mates;
    const btn = isLeader ? els.heroStage : els.mates[slotIdx - 1].btn;
    if (!btn) return;
    retrigger(btn, 'is-bounce');
    const nextIdx = (bubbleSlot === slotIdx) ? bubbleIdx + 1 : 0;
    showBubble(nextIdx, true, slotIdx);
    sfxSelect();
    try {
      if (LobbyFX) {
        const r = btn.getBoundingClientRect();
        LobbyFX.burst(r.left + r.width * 0.5, r.top + r.height * 0.42, isLeader ? 26 : 16);
      }
    } catch (e) { /* ignore */ }
  }
  function tapHero() { tapFigure(0); }

  /* coalesce rapid registry events (5 slot writes + formation in one tap) into one render */
  function queueLobbyRender(opts) {
    if (!queuedRender) queuedRender = { animate: false, resetBubble: false, _scheduled: true };
    if (opts && opts.animate) queuedRender.animate = true;
    if (opts && opts.resetBubble) queuedRender.resetBubble = true;
    if (queuedRender._queued) return;
    queuedRender._queued = true;
    Promise.resolve().then(function () {
      const o = queuedRender;
      queuedRender = null;
      if (o) renderHero(o);
    });
  }

  /* ── hero formation modal (Slot 1 switcher) ───────────────────── */
  function buildHeroCards() {
    const wrap = els.heroCards;
    if (!wrap) return;
    let html = '';
    H.ROSTER_IDS.forEach(function (id) {
      const hero = H.getHero(id);
      const isSd = hero.artMode === 'sd';
      const artLabel = isSd ? t('lobbySdSlot') : t('lobbyIllustrationSlot');
      html +=
        '<button class="hero-card" type="button" data-hero="' + id + '" role="option" aria-selected="false">' +
          '<span class="hero-card-thumb" data-art-mode="' + hero.artMode + '">' + H.portraitHtml(id, { lazy: true }) + '</span>' +
          '<span class="hero-card-info">' +
            '<span class="hero-card-name">' + escapeHtml(H.displayName(id, lang())) + '</span>' +
            '<span class="hero-card-tags">' +
              '<span class="tag tag-art">' + escapeHtml(artLabel) + '</span>' +
              (isSd ? '<span class="tag tag-sd">' + escapeHtml(t('lobbySdBadge')) + '</span>' : '') +
            '</span>' +
          '</span>' +
          '<span class="hero-card-check" aria-hidden="true">' +
            '<svg viewBox="0 0 18 18" focusable="false"><circle cx="9" cy="9" r="8" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M5.2 9.4 7.9 12l4.9-5.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
          '</span>' +
        '</button>';
    });
    wrap.innerHTML = html;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function updateHeroModalState() {
    const cur = H.getRepresentativeHeroId();
    if (els.heroModalCurrent) els.heroModalCurrent.textContent = H.displayName(cur, lang());
    if (!els.heroCards) return;
    els.heroCards.querySelectorAll('.hero-card').forEach(function (card) {
      const on = card.getAttribute('data-hero') === cur;
      card.classList.toggle('is-active', on);
      card.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }

  function openHeroModal() {
    updateHeroModalState();
    openModal('modalHeroes');
  }

  function onHeroCardClick(e) {
    const card = e.target.closest ? e.target.closest('.hero-card') : null;
    if (!card) return;
    const id = card.getAttribute('data-hero');
    if (!id || !H.getHero(id)) return;
    if (id === H.getRepresentativeHeroId()) {
      sfxClick();
      return;
    }
    const changed = H.setRepresentativeHero(id);
    if (changed) {
      sfxConfirm();
      toast(t('lobbyHeroPlaced'));
    }
  }

  /* ── generic clean notice modal ───────────────────────────────── */
  const NOTICE_ICONS = {
    star: '<svg viewBox="0 0 24 24" focusable="false"><path d="M12 3.4l2.5 5.6 6.1.7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6L3.4 9.7l6.1-.7z" fill="none" stroke="url(#goldStroke2)" stroke-width="1.4" stroke-linejoin="round"/></svg>',
    shop: '<svg viewBox="0 0 24 24" focusable="false"><path d="M4.4 8.8 5.8 4.6h12.4l1.4 4.2M5.8 9v10.4h12.4V9M4.4 8.8c1.4 1.8 3.1 1.8 4.6 0 1.4 1.8 3.1 1.8 4.6 0 1.4 1.8 3.1 1.8 4.6 0 1.4 1.8 3 1.8 4.4 0" fill="none" stroke="url(#goldStroke2)" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M10.6 14.2h2.8v5.2h-2.8z" fill="none" stroke="url(#goldStroke2)" stroke-width="1.3"/></svg>',
    guild: '<svg viewBox="0 0 24 24" focusable="false"><path d="M12 3.2 18.6 5.4v6.2c0 4-2.6 7-6.6 9-4-2-6.6-5-6.6-9V5.4z" fill="none" stroke="url(#goldStroke2)" stroke-width="1.4" stroke-linejoin="round"/><path d="M9.4 9.6 11 8l1.8 1.8L14.6 8l1 2.4c0 2-1.2 3.9-3.6 5.4-2.4-1.5-3.6-3.4-3.6-5.4z" fill="none" stroke="url(#goldStroke2)" stroke-width="1.2" stroke-linejoin="round"/></svg>',
    gift: '<svg viewBox="0 0 24 24" focusable="false"><rect x="4" y="9.4" width="16" height="10.4" rx="1.8" fill="none" stroke="url(#goldStroke2)" stroke-width="1.4"/><path d="M3.4 9.4h17.2M12 9.4v10.4M12 9.4c-1.4-2.8-5.4-3.6-5.4-1.2 0 1.2 1.8 1.2 5.4 1.2zm0 0c1.4-2.8 5.4-3.6 5.4-1.2 0 1.2-1.8 1.2-5.4 1.2z" fill="none" stroke="url(#goldStroke2)" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    scroll: '<svg viewBox="0 0 24 24" focusable="false"><path d="M7 4.6h10.4l2.2 2.2v13.4H7z" fill="none" stroke="url(#goldStroke2)" stroke-width="1.4" stroke-linejoin="round"/><path d="M17.2 4.6v2.4h2.4M9.6 10h6.8M9.6 13h6.8M9.6 16h4.4" fill="none" stroke="url(#goldStroke2)" stroke-width="1.3" stroke-linecap="round"/></svg>',
    users: '<svg viewBox="0 0 24 24" focusable="false"><circle cx="9.4" cy="8.6" r="3.2" fill="none" stroke="url(#goldStroke2)" stroke-width="1.4"/><path d="M3.4 19.4c.7-3.4 3-5.4 6-5.4s5.3 2 6 5.4" fill="none" stroke="url(#goldStroke2)" stroke-width="1.4" stroke-linecap="round"/><circle cx="16.8" cy="9.8" r="2.5" fill="none" stroke="url(#goldStroke2)" stroke-width="1.2"/><path d="M16.4 14.8c2.4.1 4.1 1.8 4.7 4.4" fill="none" stroke="url(#goldStroke2)" stroke-width="1.2" stroke-linecap="round"/></svg>',
    book: '<svg viewBox="0 0 24 24" focusable="false"><path d="M12 6.6C10.4 5.1 8 4.6 4.4 5v13c3.6-.4 6 .1 7.6 1.6 1.6-1.5 4-2 7.6-1.6V5C16 4.6 13.6 5.1 12 6.6zM12 6.6v13" fill="none" stroke="url(#goldStroke2)" stroke-width="1.4" stroke-linejoin="round"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" focusable="false"><path d="M8 4.6h8v4.2a4 4 0 0 1-8 0zM8 5.6H4.8v1.8c0 1.8 1.4 3 3.2 3.2M16 5.6h3.2v1.8c0 1.8-1.4 3-3.2 3.2M12 12.8v4M8.4 19.8h7.2M10 16.8h4l.6 3H9.4z" fill="none" stroke="url(#goldStroke2)" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    chat: '<svg viewBox="0 0 24 24" focusable="false"><path d="M4 6.6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7.6L6.6 20v-3.4H6a2 2 0 0 1-2-2z" fill="none" stroke="url(#goldStroke2)" stroke-width="1.4" stroke-linejoin="round"/><path d="M8 9.2h8M8 12.2h5.4" fill="none" stroke="url(#goldStroke2)" stroke-width="1.3" stroke-linecap="round"/></svg>',
    mail: '<svg viewBox="0 0 24 24" focusable="false"><rect x="3.4" y="5.6" width="17.2" height="12.8" rx="2.2" fill="none" stroke="url(#goldStroke2)" stroke-width="1.4"/><path d="M4.2 6.8 12 13l7.8-6.2" fill="none" stroke="url(#goldStroke2)" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    sword: '<svg viewBox="0 0 24 24" focusable="false"><path d="M19.4 4.6 20 7.4l-9 9-2.4-2.4 9-9zM8 12.4l3.6 3.6M6.4 15.4l2.2 2.2-4 1.8z" fill="none" stroke="url(#goldStroke2)" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    coin: '<svg viewBox="0 0 24 24" focusable="false"><circle cx="12" cy="12" r="8.6" fill="none" stroke="url(#goldStroke2)" stroke-width="1.4"/><circle cx="12" cy="12" r="5.6" fill="none" stroke="url(#goldStroke2)" stroke-width="1"/><path d="M12 8.2l1.3 2.7 2.9.4-2.1 2 .5 2.9-2.6-1.4-2.6 1.4.5-2.9-2.1-2 2.9-.4z" fill="none" stroke="url(#goldStroke2)" stroke-width="1.1" stroke-linejoin="round"/></svg>'
  };

  const NOTICES = {
    summon:     { title: 'lobbyNavSummon', body: 'lobbyBodySummon',     chip: 'lobbyStep07Chip', icon: 'star' },
    shop:       { title: 'lobbyNavShop',   body: 'lobbyBodyShop',       icon: 'shop' },
    guild:      { title: 'lobbyNavGuild',  body: 'lobbyBodyGuild',      icon: 'guild' },
    attendance: { title: 'lobbyAttendance', body: 'lobbyBodyAttendance', icon: 'gift' },
    mission:    { title: 'lobbyMission',   body: 'lobbyBodyMission',    icon: 'scroll' },
    friend:     { title: 'lobbyFriends',   body: 'lobbyBodyFriends',    icon: 'users' },
    codex:      { title: 'lobbyCodex',     body: 'lobbyBodyCodex',      icon: 'book' },
    ranking:    { title: 'lobbyRanking',   body: 'lobbyBodyRanking',    icon: 'trophy' },
    chat:       { title: 'lobbyChat',      body: 'lobbyBodyChat',       icon: 'chat' },
    mail:       { title: 'lobbyMail',      body: 'lobbyBodyMail',       icon: 'mail' },
    adventure:  { title: 'lobbyAdventure', body: 'lobbyBodyAdventure',  chip: 'lobbyStep07Chip', icon: 'sword' },
    resource:   { title: 'lobbyAdd',       body: 'lobbyBodyResource',   icon: 'coin' }
  };

  function paintNotice(key) {
    const cfg = NOTICES[key];
    if (!cfg) return;
    currentNoticeKey = key;
    els.lobbyNoticeIcon.innerHTML = NOTICE_ICONS[cfg.icon] || NOTICE_ICONS.star;
    els.lobbyNoticeChip.textContent = t(cfg.chip || 'lobbyPreparingChip');
    els.lobbyNoticeTitle.textContent = t(cfg.title);
    els.lobbyNoticeBody.textContent = t(cfg.body);
  }

  function openNotice(key) {
    if (!NOTICES[key]) return;
    paintNotice(key);
    openModal('modalLobbyNotice');
  }

  /* ── language refresh ─────────────────────────────────────────── */
  function updateLang() {
    paintNickname();
    paintResources();
    if (els.nickEditRow && !els.nickEditRow.hidden) els.nickInput.placeholder = t('lobbyRenamePlaceholder');
    buildHeroCards();
    renderHero({ resetBubble: false });
    showBubble(bubbleIdx, false, bubbleSlot);
    if (currentNoticeKey) paintNotice(currentNoticeKey);
  }

  /* ── bindings ─────────────────────────────────────────────────── */
  function bind() {
    if (bound) return;
    bound = true;

    // hero tap (click + keyboard)
    els.heroStage.addEventListener('click', tapHero);
    els.heroStage.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        tapHero();
      }
    });
    // V-formation teammates — tap any of the 5 heroes for that hero's line + select SFX
    (els.mates || []).forEach(function (m, i) {
      if (!m || !m.btn) return;
      m.btn.addEventListener('click', function () { tapFigure(i + 1); });
    });

    // nickname
    els.btnNickEdit.addEventListener('click', function (e) {
      e.stopPropagation();
      sfxClick();
      startRename();
    });
    els.btnNickSave.addEventListener('click', commitRename);
    els.btnNickCancel.addEventListener('click', function () { sfxBack(); endRename(); });
    els.nickInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); commitRename(); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); endRename(); }
    });
    els.nickInput.addEventListener('blur', function () {
      // clicking the save check keeps the editor open until its click runs
      setTimeout(function () {
        if (!els.nickEditRow.hidden && document.activeElement !== els.nickInput &&
            document.activeElement !== els.btnNickSave && document.activeElement !== els.btnNickCancel) {
          endRename();
        }
      }, 120);
    });

    // left cards — 영웅 opens the Step 0.7 full-viewport Hero Roster
    els.navHeroes.addEventListener('click', function () {
      sfxClick();
      if (global.VeldrinRoster && typeof global.VeldrinRoster.open === 'function') global.VeldrinRoster.open();
      else openHeroModal();
    });
    els.navSummon.addEventListener('click', function () {
      sfxClick();
      if (global.VeldrinGacha && typeof global.VeldrinGacha.open === 'function') global.VeldrinGacha.open();
      else openNotice('summon');
    });
    els.navShop.addEventListener('click', function () {
      sfxClick();
      if (global.VeldrinShop && typeof global.VeldrinShop.open === 'function') global.VeldrinShop.open('gem_summon');
      else if (global.VeldrinMarket && typeof global.VeldrinMarket.open === 'function') global.VeldrinMarket.open('buy');
      else openNotice('shop');
    });
    els.navGuild.addEventListener('click', function () { sfxClick(); openNotice('guild'); });

    // bottom-left circles
    els.btnAttendance.addEventListener('click', function () { sfxClick(); openNotice('attendance'); });
    els.btnMission.addEventListener('click', function () { sfxClick(); openNotice('mission'); });
    els.btnFriend.addEventListener('click', function () { sfxClick(); openNotice('friend'); });
    // 도감 → Step 0.8 full-viewport 51-hero Hero Codex
    els.btnCodex.addEventListener('click', function () {
      sfxClick();
      if (global.VeldrinCodex && typeof global.VeldrinCodex.open === 'function') global.VeldrinCodex.open();
      else openNotice('codex');
    });

    // battle formation entry (bottom-left 대형 medal)
    if (els.btnFormation) {
      els.btnFormation.addEventListener('click', function () {
        sfxClick();
        if (global.VeldrinFormation && typeof global.VeldrinFormation.open === 'function') global.VeldrinFormation.open();
      });
    }

    // bottom-right circles
    els.btnRanking.addEventListener('click', function () { sfxClick(); openNotice('ranking'); });
    els.btnChat.addEventListener('click', function () {
      sfxClick();
      if (global.VeldrinChat && typeof global.VeldrinChat.open === 'function') global.VeldrinChat.open('all');
      else openNotice('chat');
    });

    // adventure — Step 0.24: STAGE 1-1 real-time 5-hero combat
    els.btnAdventure.addEventListener('click', function () {
      sfxClick();
      if (global.VeldrinBattle && typeof global.VeldrinBattle.open === 'function') global.VeldrinBattle.open();
      else openNotice('adventure');
    });

    // top-right
    els.lobbyBtnMail.addEventListener('click', function () { sfxClick(); openNotice('mail'); });
    els.lobbyBtnSettings.addEventListener('click', function () { sfxClick(); openModal('modalSettings'); });
    els.lobbyBtnMenu.addEventListener('click', function () { sfxClick(); openModal('modalMenu'); });

    // resources +
    document.querySelectorAll('.res-add').forEach(function (btn) {
      btn.addEventListener('click', function () { sfxClick(); openNotice('resource'); });
    });

    // hero modal cards (event delegation)
    els.heroCards.addEventListener('click', onHeroCardClick);

    // menu drawer actions
    els.menuBtnSettings.addEventListener('click', function () {
      sfxClick();
      closeModal('modalMenu');
      setTimeout(function () { openModal('modalSettings'); }, 210);
    });
    els.menuBtnTitle.addEventListener('click', function () {
      sfxClick();
      closeModal('modalMenu');
      leaveToTitle(220);
    });

    // settings modal back-to-title (visible only while in lobby)
    els.btnSettingsBackTitle.addEventListener('click', function () {
      sfxClick();
      closeModal('modalSettings');
      leaveToTitle(230);
    });

    // hero registry events → live swap everywhere
    H.subscribe(function (ev) {
      if (ev.type === 'hero') {
        // ANY team slot (team[0..4]) change → the 5-hero V formation immediately re-syncs
        queueLobbyRender({ animate: true, resetBubble: true });
      } else if (ev.type === 'resources') {
        paintResources();
      } else if (ev.type === 'formation') {
        paintPower();
        // 전투 대형 changed → re-sync the standing 5-hero V in the Lobby too
        queueLobbyRender({ animate: true, resetBubble: false });
      } else if (ev.type === 'equip') {
        paintPower();
      } else if (ev.type === 'nickname') {
        paintNickname();
      } else if (ev.type === 'reset') {
        paintNickname();
        paintResources();
        paintPower();
        buildHeroCards();
        renderHero({ animate: false });
      }
    });

    // language change
    document.addEventListener('veldrin:lang', updateLang);
  }

  function leaveToTitle(delay) {
    setTimeout(function () {
      if (global.__veldrin && typeof global.__veldrin.leaveLobby === 'function') global.__veldrin.leaveLobby();
    }, delay || 0);
  }

  /* ── lifecycle (called by app.js) ─────────────────────────────── */
  function enter() {
    if (!bound) init();
    entered = true;
    paintResources();
    paintNickname();
    buildHeroCards();
    renderHero({ animate: false });
    if (global.VeldrinRoster && typeof global.VeldrinRoster.refresh === 'function') global.VeldrinRoster.refresh();
    if (global.VeldrinGacha && typeof global.VeldrinGacha.refresh === 'function') global.VeldrinGacha.refresh();
    try { if (LobbyFX) LobbyFX.start(); } catch (e) { /* ignore */ }
    clearInterval(energyTimer);
    energyTimer = setInterval(function () {
      if (!entered || document.hidden) return;
      // Skip DOM work while the lobby is covered by Roster / Codex / a modal
      if (document.body.classList.contains('roster-open') || document.body.classList.contains('codex-open') || document.body.classList.contains('gacha-open')) return;
      if (global.__veldrin && global.__veldrin.modal) return;
      paintEnergy();
    }, 1000);
  }

  function leave() {
    entered = false;
    if (global.VeldrinFormation && global.VeldrinFormation.isOpen && typeof global.VeldrinFormation.close === 'function') global.VeldrinFormation.close(true);
    if (global.VeldrinRoster && typeof global.VeldrinRoster.close === 'function') global.VeldrinRoster.close(true);
    if (global.VeldrinGacha && global.VeldrinGacha.isOpen && typeof global.VeldrinGacha.close === 'function') global.VeldrinGacha.close(true);
    if (global.VeldrinShop && global.VeldrinShop.isOpen && typeof global.VeldrinShop.close === 'function') global.VeldrinShop.close(true);
    clearInterval(energyTimer);
    energyTimer = 0;
    try { if (LobbyFX) LobbyFX.stop(); } catch (e) { /* ignore */ }
  }

  function init() {
    els = {
      stage: $('stage'),
      lobbyLayer: $('lobbyLayer'),
      lobbyFrame: $('lobbyFrame'),
      lobbyScene: $('lobbyScene'),
      lobbyFxCanvas: $('lobbyFxCanvas'),
      heroArea: $('heroArea'),
      heroStage: $('heroStage'),
      heroArt: $('heroArt'),
      heroArtImg: $('heroArtImg'),
      mates: [1, 2, 3, 4].map(function (n) {
        return { btn: $('heroMate' + n), art: $('heroArt' + n) };
      }).filter(function (m) { return !!(m.btn && m.art); }),
      artSlotChip: $('artSlotChip'),
      sdChip: $('sdChip'),
      heroSlotNote: $('heroSlotNote'),
      heroBubble: $('heroBubble'),
      heroBubbleText: $('heroBubbleText'),
      heroBubbleHint: $('heroBubbleHint'),
      portrait: $('portrait'),
      portraitInner: $('portraitInner'),
      nickViewRow: $('nickViewRow'),
      nickText: $('nickText'),
      nickEditRow: $('nickEditRow'),
      nickInput: $('nickInput'),
      btnNickEdit: $('btnNickEdit'),
      btnNickSave: $('btnNickSave'),
      btnNickCancel: $('btnNickCancel'),
      resGold: $('resGold'),
      resGems: $('resGems'),
      resEnergy: $('resEnergy'),
      resEnergyTimer: $('resEnergyTimer'),
      lobbyBtnMail: $('lobbyBtnMail'),
      lobbyBtnSettings: $('lobbyBtnSettings'),
      lobbyBtnMenu: $('lobbyBtnMenu'),
      navHeroes: $('navHeroes'),
      navSummon: $('navSummon'),
      navShop: $('navShop'),
      navGuild: $('navGuild'),
      btnAttendance: $('btnAttendance'),
      btnMission: $('btnMission'),
      btnFriend: $('btnFriend'),
      btnCodex: $('btnCodex'),
      btnFormation: $('btnFormation'),
      lobbyPower: $('lobbyPower'),
      btnRanking: $('btnRanking'),
      btnChat: $('btnChat'),
      btnAdventure: $('btnAdventure'),
      heroCards: $('heroCards'),
      heroModalCurrent: $('heroModalCurrent'),
      lobbyNoticeIcon: $('lobbyNoticeIcon'),
      lobbyNoticeChip: $('lobbyNoticeChip'),
      lobbyNoticeTitle: $('lobbyNoticeTitle'),
      lobbyNoticeBody: $('lobbyNoticeBody'),
      menuBtnSettings: $('menuBtnSettings'),
      menuBtnTitle: $('menuBtnTitle'),
      btnSettingsBackTitle: $('btnSettingsBackTitle')
    };

    if (!H.backgroundSlot()) {
      buildStars();
      buildPathStones();
    }
    applyBackgroundSlot();
    try { if (LobbyFX) LobbyFX.attach(els.lobbyFxCanvas); } catch (e) { /* ignore */ }

    paintNickname();
    paintResources();
    buildHeroCards();
    renderHero({ animate: false });
    bind();
  }

  global.VeldrinLobby = {
    init: init,
    enter: enter,
    leave: leave,
    updateLang: updateLang,
    renderHero: renderHero,
    tapHero: tapHero,
    openHeroModal: openHeroModal,
    openNotice: openNotice,
    get entered() { return entered; }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
