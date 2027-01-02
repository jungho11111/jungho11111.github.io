/* ═══════════════════════════════════════════════════════════════
   VELDRIN KNIGHTS — STEP 0.22 LOBBY MINI CHAT + CHAT DRAWER
   • Mini chat bar above the bottom-right 채팅 button: slim dark navy
     box (NO backdrop-filter), 3 latest lines with channel tags.
     Tapping it (or the 채팅 button) opens the chat drawer.
   • Chat drawer (#modalChat): All · Guild · System tabs,
     real input + send, message stored locally (veldrin.chat.v1),
     mini bar updates live. 4 languages (ko/en/ja/tw).
   ═══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const H = global.VeldrinHeroes;
  const I18n = global.VeldrinI18n;
  const Audio = global.VeldrinAudio;

  const KEY = 'veldrin.chat.v1';
  const MAX_LEN = 80;
  const MINI_ROWS = 3;
  const TABS = ['all', 'guild', 'system'];

  /* Seed feed — localized via i18n keys; 'who' uses the hero's localized short name. */
  const SEEDS = [
    { ch: 'system', key: 'chatSeedAttendance', t: -6 },
    { ch: 'all', who: 'char_07', key: 'chatSeedWalk', t: -5 },
    { ch: 'guild', key: 'chatSeedGuildRaid', t: -4 },
    { ch: 'all', who: 'char_04', key: 'chatSeedSummonRun', t: -3 },
    { ch: 'guild', key: 'chatSeedGuildWelcome', t: -2 },
    { ch: 'all', who: 'char_03', key: 'chatSeedClear', t: -1 },
    { ch: 'system', key: 'chatSeedSummon', t: 0 }
  ];

  let tab = 'all';
  let msgs = [];   /* user-sent messages: { ch:'all'|'guild', text, t } */
  let els = {};
  let bound = false;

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
  function sfxConfirm() { try { Audio.confirm(); } catch (e) { /* ignore */ } buzz(20); }
  function sfxBlocked() { try { Audio.blocked(); } catch (e) { /* ignore */ } buzz(22); }
  function toast(msg) {
    try { if (global.__veldrin && typeof global.__veldrin.toast === 'function') global.__veldrin.toast(msg); } catch (e) { /* ignore */ }
  }
  function isOpen() { const m = $('modalChat'); return !!m && !m.hidden; }

  /* ── landscape soft-keyboard fit (visualViewport) ───────────
     Android Chrome keeps the layout viewport at full height when the soft
     keyboard opens and simply covers the bottom. Resize #modalChat to the
     VISUAL viewport so the input + 전송 button stay above the keyboard.
     With no keyboard (desktop / normal mobile) this resets to CSS. */
  let vvRaf = 0;
  let vvTimer = 0;
  function resetViewport() {
    const layer = $('modalChat');
    if (!layer) return;
    layer.classList.remove('is-vv');
    layer.style.position = ''; layer.style.top = ''; layer.style.left = '';
    layer.style.right = ''; layer.style.bottom = '';
    layer.style.width = ''; layer.style.height = '';
  }
  function applyViewport() {
    const layer = $('modalChat');
    if (!layer) return;
    if (!isOpen()) { resetViewport(); return; }
    const vv = global.visualViewport;
    if (!vv) return;
    const lw = global.innerWidth || 0, lh = global.innerHeight || 0;
    const vw = Math.round(vv.width), vh = Math.round(vv.height);
    const ox = Math.round(vv.offsetLeft || 0), oy = Math.round(vv.offsetTop || 0);
    const shrunk = (lh - vh > 48) || (lw - vw > 48);
    if (!shrunk) { resetViewport(); return; }
    layer.classList.add('is-vv');
    layer.style.position = 'absolute';
    layer.style.top = oy + 'px';
    layer.style.left = ox + 'px';
    layer.style.right = 'auto';
    layer.style.bottom = 'auto';
    layer.style.width = vw + 'px';
    layer.style.height = vh + 'px';
    scrollLog();
  }
  function scheduleViewport(delay) {
    if (vvRaf) cancelAnimationFrame(vvRaf);
    if (global.requestAnimationFrame) vvRaf = global.requestAnimationFrame(function () { vvRaf = 0; applyViewport(); });
    clearTimeout(vvTimer);
    vvTimer = setTimeout(applyViewport, delay || 120);
  }
  function tagLabel(ch) {
    if (ch === 'guild') return t('chatTabGuild');
    if (ch === 'system') return t('chatTabSystem');
    return t('chatTabAll');
  }

  /* ── local persistence ─────────────────────────────────────── */
  function load() {
    msgs = [];
    try {
      const raw = global.localStorage.getItem(KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      const list = parsed && Array.isArray(parsed.msgs) ? parsed.msgs : [];
      list.forEach(function (m) {
        if (!m || (m.ch !== 'all' && m.ch !== 'guild')) return;
        const text = typeof m.text === 'string' ? m.text.trim().slice(0, MAX_LEN) : '';
        if (!text) return;
        msgs.push({ ch: m.ch, text: text, t: Number(m.t) || 0 });
      });
    } catch (e) { msgs = []; }
  }
  function persist() {
    try { global.localStorage.setItem(KEY, JSON.stringify({ v: 1, msgs: msgs })); } catch (e) { /* ignore */ }
  }

  /* ── feed (seeds localized + stored user messages) ────────── */
  function fullFeed() {
    const lg = lang();
    const out = SEEDS.map(function (s, i) {
      return {
        key: 's' + i,
        ch: s.ch,
        who: s.who ? (H && H.shortName ? H.shortName(s.who, lg) : '') : '',
        text: t(s.key),
        own: false
      };
    });
    msgs.forEach(function (m, i) {
      out.push({ key: 'u' + i, ch: m.ch, who: t('chatYou'), text: m.text, own: true });
    });
    return out;
  }

  /* ── renderers (textContent only — user text is never parsed as HTML) ── */
  function renderMini() {
    if (!els.miniLines) return;
    const feed = fullFeed().slice(-MINI_ROWS);
    els.miniLines.textContent = '';
    feed.forEach(function (m) {
      const row = document.createElement('span');
      row.className = 'mini-chat-line';
      row.setAttribute('data-ch', m.ch);
      const tag = document.createElement('b');
      tag.className = 'mc-tag';
      tag.textContent = tagLabel(m.ch);
      const txt = document.createElement('span');
      txt.className = 'mc-text';
      txt.textContent = m.own || !m.who ? m.text : (m.who + ': ' + m.text);
      row.appendChild(tag);
      row.appendChild(txt);
      els.miniLines.appendChild(row);
    });
  }

  function renderLog() {
    if (!els.log) return;
    /* '전체' = every channel (전체·길드·시스템); 길드/시스템 tabs filter to one channel. */
    const rows = fullFeed().filter(function (m) { return tab === 'all' || m.ch === tab; });
    els.log.textContent = '';
    if (!rows.length) {
      const empty = document.createElement('div');
      empty.className = 'chat-empty';
      empty.textContent = t('chatEmpty');
      els.log.appendChild(empty);
      return;
    }
    rows.forEach(function (m) {
      const item = document.createElement('div');
      item.className = 'chat-msg' + (m.own ? ' is-own' : '');
      item.setAttribute('data-ch', m.ch);
      item.setAttribute('data-own', m.own ? '1' : '0');

      const meta = document.createElement('div');
      meta.className = 'chat-msg-meta';
      const tag = document.createElement('span');
      tag.className = 'chat-msg-tag';
      tag.textContent = tagLabel(m.ch);
      meta.appendChild(tag);
      if (m.who) {
        const nm = document.createElement('span');
        nm.className = 'chat-msg-name';
        nm.textContent = m.who;
        meta.appendChild(nm);
      }
      item.appendChild(meta);

      const body = document.createElement('div');
      body.className = 'chat-msg-text';
      body.textContent = m.text;
      item.appendChild(body);
      els.log.appendChild(item);
    });
  }

  function scrollLog() {
    if (els.log) els.log.scrollTop = els.log.scrollHeight;
  }

  function syncTabs() {
    if (!els.tabs) return;
    els.tabs.querySelectorAll('.chat-tab').forEach(function (b) {
      const on = b.getAttribute('data-chat-tab') === tab;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }

  function syncForm() {
    if (!els.input) return;
    const sys = tab === 'system';
    els.input.disabled = sys;
    if (els.send) els.send.disabled = sys;
    if (els.form) els.form.classList.toggle('is-disabled', sys);
    els.input.placeholder = t('chatPlaceholder');
    els.input.setAttribute('aria-label', t('chatInputAria'));
  }

  /* ── actions ───────────────────────────────────────────────── */
  function setTab(next) {
    if (TABS.indexOf(next) < 0) return;
    tab = next;
    syncTabs();
    syncForm();
    renderLog();
    scrollLog();
  }

  function send() {
    if (tab === 'system') return;
    const raw = String(els.input.value || '').trim();
    if (!raw) { sfxBlocked(); return; }
    if (raw.length > MAX_LEN) { sfxBlocked(); toast(t('chatTooLong')); return; }
    msgs.push({ ch: tab, text: raw, t: Date.now() });
    if (msgs.length > 60) msgs = msgs.slice(-60);
    persist();
    els.input.value = '';
    renderLog();
    scrollLog();
    renderMini();
    sfxConfirm();
    toast(t('chatSent'));
  }

  function open(tabStart) {
    if (tabStart && TABS.indexOf(tabStart) >= 0) tab = tabStart;
    syncTabs();
    syncForm();
    renderLog();
    scrollLog();
    if (global.__veldrin && global.__veldrin.showModal) global.__veldrin.showModal('modalChat');
    scheduleViewport(0);
    setTimeout(function () {
      if (tab !== 'system' && els.input) {
        try { els.input.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
      }
      applyViewport();
      scrollLog();
    }, 90);
  }

  function close() {
    if (global.__veldrin && global.__veldrin.hideModal) global.__veldrin.hideModal('modalChat');
    setTimeout(resetViewport, 260);
  }

  /* ── bindings ──────────────────────────────────────────────── */
  function bind() {
    if (bound) return;
    bound = true;

    if (els.miniChat) {
      els.miniChat.addEventListener('click', function () { sfxClick(); open('all'); });
    }
    if (els.tabs) {
      els.tabs.addEventListener('click', function (e) {
        const b = e.target.closest ? e.target.closest('.chat-tab') : null;
        if (!b) return;
        sfxClick();
        setTab(b.getAttribute('data-chat-tab'));
      });
    }
    if (els.form) {
      els.form.addEventListener('submit', function (e) {
        e.preventDefault();
        send();
      });
    }
    if (H && typeof H.subscribe === 'function') {
      H.subscribe(function (ev) {
        if (ev && ev.type === 'reset') {
          msgs = [];
          try { global.localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
          renderMini();
          if (isOpen()) renderLog();
        }
      });
    }
    document.addEventListener('veldrin:lang', function () {
      syncForm();
      renderMini();
      scrollLog();
    });
    /* keyboard / viewport listeners */
    if (global.visualViewport) {
      global.visualViewport.addEventListener('resize', function () { scheduleViewport(140); });
      global.visualViewport.addEventListener('scroll', function () { scheduleViewport(60); });
    }
    global.addEventListener('resize', function () { scheduleViewport(140); });
    global.addEventListener('orientationchange', function () { setTimeout(applyViewport, 80); });
    const layer = $('modalChat');
    if (layer) {
      layer.addEventListener('focusin', function () {
        if (document.activeElement === els.input) setTimeout(applyViewport, 240);
      });
      layer.addEventListener('focusout', function () { setTimeout(applyViewport, 240); });
    }
  }

  function init() {
    els = {
      miniChat: $('lobbyMiniChat'),
      miniLines: $('miniChatLines'),
      tabs: $('chatTabs'),
      log: $('chatLog'),
      form: $('chatForm'),
      input: $('chatInput'),
      send: $('chatSend')
    };
    load();
    bind();
    syncTabs();
    syncForm();
    renderMini();
  }

  global.VeldrinChat = {
    init: init,
    open: open,
    close: close,
    setTab: setTab,
    send: send,
    getTab: function () { return tab; },
    getMessages: function () { return fullFeed(); },
    getStored: function () { return msgs.slice(); },
    applyViewport: applyViewport
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
