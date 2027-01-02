/* ═══════════════════════════════════════════════════════════════
   VELDRIN KNIGHTS — Open-Stage Hero Detail Showcase helpers
   Shared by the Roster Hero Detail Modal (#modalHeroDetail) and the
   Codex Hero Info Modal (#modalCodexHero) — STEP 0.14 open-stage layout:

   • LEFT OPEN STAGE (no box, no frame — hero stands free on the moonlit
     winter-shrine backdrop):
       – yukihime : approved full-body standing cutout
                    assets/heroes/standing/yukihime_v2.webp
       – char_01 / char_03 / char_04 / char_05 / char_18 / char_27 :
                    approved high-res illustration, feathered radial mask
                    into the shrine backdrop (no harsh square edge)
       – every other hero : crisp transparent SD cutout assets/heroes/sd/char_XX.webp
                    with soft grounded shadow + element-tinted glow
   • RIGHT PANEL (slim fixed ui_154 frame, identical size for every hero):
       rarity crest · name · stars · element chip · Lv · power ·
       2×2 stats · Skill 1 & 2 cards (ui_508–543 icons + cooldown pills) ·
       two-button action row (팀 편성 CTA + 닫기 ui_167)
   • Light drifting snow / foxfire motes / sakura petals layered on the stage.
   ═══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const H = global.VeldrinHeroes;
  const I18n = global.VeldrinI18n;

  /* Approved high-res illustrations (ready today).
     • char_01 Milo : assets/heroes/illust_01_farmer.webp (720×960 · 3:4)
     • char_03 Kael / char_04 Aoi / char_05 Raven /
       char_18 Elara / char_27 Serena : UI 544 UR·SSR art (900×719) */
  const ILUST = {
    char_01: 'assets/heroes/illust_01_farmer.webp',
    char_03: 'assets/heroes/illust_03_wandering_blade.webp',
    char_04: 'assets/heroes/illust_04_apprentice_miko.webp',
    char_05: 'assets/heroes/illust_05_master_ninja.webp',
    char_18: 'assets/heroes/illust_18_deer_miko.webp',
    char_27: 'assets/heroes/illust_27_sakura_spirit.webp',
    yukihime: 'assets/heroes/yukihime.webp'
  };

  /* UI 544 circular RPG skill icons (ui_508..ui_543) matched by role + element. */
  const SKILL_ICON_DIR = 'assets/ui/pack544/frames/skill_';
  const SKILL_ICON = {
    attacker: { s1: 508, s2: { fire: 525, water: 541, wind: 515, light: 522, dark: 532 } },
    tank:     { s1: 529, s2: { fire: 519, water: 517, wind: 521, light: 521, dark: 519 } },
    healer:   { s1: { water: 533, default: 510 }, s2: 534 },
    mage:     { s1: { fire: 525, water: 533, wind: 515, light: 522, dark: 532 }, s2: 537 },
    support:  { s1: 531, s2: 529 },
    assassin: { s1: 513, s2: 530 },
    archer:   { s1: 514, s2: 527 }
  };
  function pickSkillIcon(spec, el) {
    if (typeof spec === 'number') return spec;
    if (spec && typeof spec === 'object') return spec[el] || spec.default || 0;
    return 0;
  }
  function skillIconId(hero, slot) {
    const row = hero && SKILL_ICON[hero.role];
    if (!row) return 508;
    return pickSkillIcon(row['s' + slot], hero.element) || 508;
  }
  function skillIconSrc(hero, slot) { return SKILL_ICON_DIR + skillIconId(hero, slot) + '.webp'; }

  function t(key, lg) { return I18n ? I18n.t(key, lg) : key; }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function lang() { return (I18n && I18n.lang) || document.documentElement.dataset.lang || 'ko'; }

  /* ── art sources ─────────────────────────────────────────────── */
  function illustSrc(id) {
    const h = H.getHero(id);
    return (h && h.illust) || ILUST[id] || null;
  }
  function sdSrc(id) {
    const h = H.getHero(id);
    if (!h) return '';
    if (id === 'yukihime') return h.sdSprite || 'assets/heroes/sd/char_06.webp';
    return h.sdSprite || h.cardArtSrc || '';
  }
  function fullSrc(id) { return H.fullPortraitSrc ? H.fullPortraitSrc(id) : null; }
  function standingSrc(id) {
    if (H && typeof H.standingArt === 'function') return H.standingArt(id);
    return id === 'yukihime' ? 'assets/heroes/standing/yukihime_v2.webp' : null;
  }
  function defaultView(id) { return illustSrc(id) ? 'illust' : 'sd'; }

  /* Open-stage art decision:
       standing cutout (yukihime v2) → high-res illustration (feathered) → SD cutout */
  function stageArt(id) {
    const h = H.getHero(id);
    if (!h) return { kind: 'sd', src: '' };
    const stand = standingSrc(id);
    if (stand) return { kind: 'standing', src: stand };
    const il = illustSrc(id);
    if (il) return { kind: 'illust', src: il };
    return { kind: 'sd', src: sdSrc(id) };
  }
  function stageHtml(id) {
    const a = stageArt(id);
    if (!a.src) return '';
    return '<img class="ds-hero-img ds-hero-' + a.kind + '" src="' + esc(a.src) +
      '" alt="" draggable="false" decoding="async" fetchpriority="high">';
  }

  /* Legacy helpers kept for any external caller (art toggle removed in STEP 0.14). */
  function artHtml(id, view) {
    const h = H.getHero(id);
    if (!h) return '';
    const v = (view === 'illust' || view === 'sd') ? view : defaultView(id);
    if (v === 'illust' && illustSrc(id)) {
      return '<img class="sa-img sa-illust" src="' + esc(illustSrc(id)) + '" alt="" draggable="false" decoding="async">';
    }
    if (v === 'illust' && fullSrc(id)) {
      return '<img class="sa-img sa-fullbleed" src="' + esc(fullSrc(id)) + '" alt="" draggable="false" decoding="async">';
    }
    return '<img class="sa-img sa-sd" src="' + esc(sdSrc(id)) + '" alt="" draggable="false" decoding="async">';
  }
  function paintToggle(toggleEl, view, id) {
    if (!toggleEl) return;
    toggleEl.querySelectorAll('.art-toggle-btn').forEach(function (btn) {
      const on = btn.getAttribute('data-view') === view;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    toggleEl.setAttribute('data-view', view);
    toggleEl.setAttribute('data-hero', id || '');
  }

  /* ── paint the open stage (art + element tint) ───────────────── */
  function paintStage(artEl, id) {
    const hero = H.getHero(id);
    if (!hero || !artEl) return;
    const a = stageArt(id);
    const meta = H.elementMeta ? H.elementMeta(hero.element) : null;
    artEl.innerHTML = stageHtml(id);
    artEl.setAttribute('data-kind', a.kind);
    artEl.setAttribute('data-hero', id);
    artEl.setAttribute('data-element', hero.element);
    artEl.style.setProperty('--el', (meta && meta.badge) || '#ffcf5c');
    artEl.style.setProperty('--el2', (meta && meta.c2) || '#ffcf5c');
    const wrap = artEl.parentNode;
    if (wrap && wrap.classList && wrap.classList.contains('detail-wrap')) {
      wrap.setAttribute('data-kind', a.kind);
      wrap.style.setProperty('--el', (meta && meta.badge) || '#ffcf5c');
    }
  }

  /* ── weather: light drifting snow · foxfire motes · sakura petals ── */
  let weatherSeed = 20270102;
  function wrnd() {
    weatherSeed |= 0; weatherSeed = weatherSeed + 0x6D2B79F5 | 0;
    let tt = Math.imul(weatherSeed ^ weatherSeed >>> 15, 1 | weatherSeed);
    tt = tt + Math.imul(tt ^ tt >>> 7, 61 | tt) ^ tt;
    return ((tt ^ tt >>> 14) >>> 0) / 4294967296;
  }
  function mountWeather(el) {
    if (!el || el.getAttribute('data-mounted') === '1') return;
    el.setAttribute('data-mounted', '1');
    weatherSeed = 20270102;
    const parts = [];
    const D = function (v) { return 'calc(var(--d) * ' + v.toFixed(1) + 'px)'; };

    // tiny sharp snow (mostly over the open left stage)
    for (let i = 0; i < 26; i++) {
      let x = wrnd() * 100; if (x > 52 && wrnd() < 0.7) x = wrnd() * 52;
      const y = wrnd() * 96 - 8;
      const r = 0.7 + wrnd() * 1.0;
      const op = 0.26 + wrnd() * 0.5;
      const dur = (9 + wrnd() * 10).toFixed(1);
      const delay = (-wrnd() * 18).toFixed(1);
      const dx = -(18 + wrnd() * 46).toFixed(1);
      parts.push('<i class="wx-snow" style="left:' + x.toFixed(1) + '%;top:' + y.toFixed(1) + '%;width:' + D(r * 2) +
        ';height:' + D(r * 2) + ';opacity:' + op.toFixed(2) + ';--o0:' + op.toFixed(2) + ';--dx:' + dx + ';animation-duration:' + dur + 's;animation-delay:' + delay + 's"></i>');
    }
    // mid soft snow
    for (let i = 0; i < 8; i++) {
      let x = wrnd() * 100; if (x > 54 && wrnd() < 0.7) x = wrnd() * 54;
      const r = 1.6 + wrnd() * 1.2;
      const op = 0.2 + wrnd() * 0.32;
      const dur = (15 + wrnd() * 10).toFixed(1);
      const delay = (-wrnd() * 22).toFixed(1);
      const dx = -(26 + wrnd() * 56).toFixed(1);
      parts.push('<i class="wx-snow wx-soft" style="left:' + x.toFixed(1) + '%;top:' + (wrnd() * 94 - 8).toFixed(1) + '%;width:' + D(r * 2) +
        ';height:' + D(r * 2) + ';opacity:' + op.toFixed(2) + ';--o0:' + op.toFixed(2) + ';--dx:' + dx + ';filter:blur(' + D(0.7) + ');animation-duration:' + dur + 's;animation-delay:' + delay + 's"></i>');
    }
    // big bokeh flakes
    for (let i = 0; i < 4; i++) {
      const x = wrnd() * 52;
      const r = 3.4 + wrnd() * 2.4;
      const op = 0.07 + wrnd() * 0.09;
      const dur = (24 + wrnd() * 12).toFixed(1);
      const delay = (-wrnd() * 30).toFixed(1);
      const dx = -(30 + wrnd() * 44).toFixed(1);
      parts.push('<i class="wx-snow wx-bokeh" style="left:' + x.toFixed(1) + '%;top:' + (wrnd() * 88 - 6).toFixed(1) + '%;width:' + D(r * 2) +
        ';height:' + D(r * 2) + ';opacity:' + op.toFixed(2) + ';--o0:' + op.toFixed(2) + ';--dx:' + dx + ';filter:blur(' + D(2.2) + ');animation-duration:' + dur + 's;animation-delay:' + delay + 's"></i>');
    }
    // near-camera flakes drifting in front of the hero (depth)
    for (let i = 0; i < 5; i++) {
      const x = 2 + wrnd() * 48;
      const r = 2.0 + wrnd() * 2.2;
      const op = 0.2 + wrnd() * 0.28;
      const dur = (10 + wrnd() * 8).toFixed(1);
      const delay = (-wrnd() * 16).toFixed(1);
      const dx = -(34 + wrnd() * 54).toFixed(1);
      parts.push('<i class="wx-snow wx-front" style="left:' + x.toFixed(1) + '%;top:' + (wrnd() * 88 - 6).toFixed(1) + '%;width:' + D(r * 2) +
        ';height:' + D(r * 2) + ';opacity:' + op.toFixed(2) + ';--o0:' + op.toFixed(2) + ';--dx:' + dx + ';filter:blur(' + D(0.9) + ');animation-duration:' + dur + 's;animation-delay:' + delay + 's"></i>');
    }
    // foxfire / spirit motes (twinkle in place around the stage)
    const moteCols = ['rgba(176,236,255,0.95)', 'rgba(255,224,160,0.9)', 'rgba(186,214,255,0.9)'];
    for (let i = 0; i < 7; i++) {
      const x = 6 + wrnd() * 40;
      const y = 12 + wrnd() * 74;
      const r = 1.5 + wrnd() * 1.5;
      const col = moteCols[i % moteCols.length];
      const dur = (2.6 + wrnd() * 2.8).toFixed(1);
      const delay = (-wrnd() * 4).toFixed(1);
      parts.push('<i class="wx-mote" style="left:' + x.toFixed(1) + '%;top:' + y.toFixed(1) + '%;width:' + D(r * 2) +
        ';height:' + D(r * 2) + ';--mc:' + col + ';animation-duration:' + dur + 's;animation-delay:' + delay + 's"></i>');
    }
    // sakura petals drifting across the open stage
    for (let i = 0; i < 4; i++) {
      const x = 4 + wrnd() * 44;
      const y = 10 + wrnd() * 78;
      const w = 5.5 + wrnd() * 2.6;
      const op = 0.35 + wrnd() * 0.3;
      const dur = (13 + wrnd() * 9).toFixed(1);
      const delay = (-wrnd() * 20).toFixed(1);
      const dx = -(30 + wrnd() * 46).toFixed(1);
      const rot = Math.round(wrnd() * 360);
      parts.push('<i class="wx-petal" style="left:' + x.toFixed(1) + '%;top:' + y.toFixed(1) + '%;width:' + D(w) +
        ';height:' + D(w * 0.62) + ';opacity:' + op.toFixed(2) + ';--o0:' + op.toFixed(2) + ';--dx:' + dx + ';--rot:' + rot + 'deg;animation-duration:' + dur + 's;animation-delay:' + delay + 's"></i>');
    }
    el.innerHTML = parts.join('');
  }

  /* ── stats (deterministic from power · element · stars · level + 9-slot equipment) ── */
  function stats(hero) {
    const p = hero.power || 0;
    const spdMul = { wind: 1.18, fire: 1.05, water: 1.0, light: 0.96, dark: 0.98 }[hero.element] || 1;
    const gs = (H && typeof H.getHeroStats === 'function') ? H.getHeroStats(hero.id) : null;
    const hp = gs ? gs.hp : Math.round(p * 2.35);
    const atk = gs ? gs.atk : Math.round(p * 0.52);
    const def = gs ? gs.def : Math.round(p * 0.315);
    const rows = [
      { key: 'rosterStatHp', val: hp, bonus: gs ? gs.hpBonus : 0, max: 70000 },
      { key: 'rosterStatAtk', val: atk, bonus: gs ? gs.atkBonus : 0, max: 15000 },
      { key: 'rosterStatDef', val: def, bonus: gs ? gs.defBonus : 0, max: 9500 },
      { key: 'rosterStatSpd', val: Math.round((96 + hero.stars * 5 + hero.level * 0.55) * spdMul), bonus: 0, max: 200 }
    ];
    return rows.map(function (r) {
      return { label: t(r.key), val: r.val, bonus: r.bonus, pct: Math.max(10, Math.min(100, Math.round(r.val / r.max * 100))) };
    });
  }
  function statsHtml(hero) {
    return stats(hero).map(function (s) {
      const bonus = s.bonus > 0 ? '<i class="sstat-b">+' + Number(s.bonus).toLocaleString('en-US') + '</i>' : '';
      return '<div class="sstat"><span class="sstat-k">' + esc(s.label) + '</span>' +
        '<span class="sstat-v">' + Number(s.val).toLocaleString('en-US') + bonus + '</span>' +
        '<i class="sstat-bar" aria-hidden="true"><b style="width:' + s.pct + '%"></b></i></div>';
    }).join('');
  }

  /* ── active skills 1 & 2 ─────────────────────────────────────── */
  function skills(id, lg) {
    const hero = H.getHero(id);
    const data = global.VELDRIN_SKILL_DATA;
    const L = lg || lang();
    const out = [];
    if (!hero || !data) return out;
    const entry = data.names[id];
    const elWord = (data.elements[hero.element] && data.elements[hero.element][L]) || '';
    for (let i = 0; i < 2; i++) {
      const slot = 's' + (i + 1);
      let name = entry && entry.n && entry.n[L] ? entry.n[L][i] : '';
      if (!name && entry && entry.n) name = entry.n.en[i];
      let desc = '';
      const custom = data.custom[id] && data.custom[id][slot];
      if (custom) {
        desc = custom[L] || custom.en || '';
      } else {
        const tpl = data.desc[hero.role] && data.desc[hero.role][slot];
        if (tpl) desc = (tpl[L] || tpl.en || '').replace(/\{el\}/g, elWord);
      }
      const cd = entry && entry.cd ? entry.cd[i] : (i === 0 ? 3 : 6);
      let plus = 0;
      try { if (global.VeldrinSkillEnhance) plus = global.VeldrinSkillEnhance.getLv(id, i + 1) || 0; } catch (e) { plus = 0; }
      out.push({
        slot: i + 1,
        name: name,
        desc: desc,
        cd: cd,
        plus: plus,
        cdText: t('detailCooldown', L).replace('{n}', String(cd))
      });
    }
    return out;
  }
  function accentOf(hero) {
    const meta = H.elementMeta(hero.element);
    return (meta && meta.badge) || '#ffcf5c';
  }
  function skillsHtml(id, lg) {
    const hero = H.getHero(id);
    if (!hero) return '';
    const accent = accentOf(hero);
    return skills(id, lg).map(function (s) {
      const slotKey = s.slot === 1 ? 'detailSkill1' : 'detailSkill2';
      return '<div class="skill-card" data-slot="' + s.slot + '" style="--sk:' + accent + '">' +
        '<span class="skill-badge" aria-hidden="true"><img class="skill-ico" src="' + esc(skillIconSrc(hero, s.slot)) + '" alt="" draggable="false" decoding="async"></span>' +
        '<div class="skill-body">' +
          '<div class="skill-row">' +
            '<span class="skill-slot">' + esc(t(slotKey)) + '</span>' +
            '<b class="skill-name">' + esc(s.name) + '</b>' +
            (s.plus > 0 ? '<span class="skill-plus">+' + s.plus + '</span>' : '') +
            '<span class="skill-cd">' + esc(s.cdText) + '</span>' +
          '</div>' +
          '<p class="skill-desc">' + esc(s.desc) + '</p>' +
        '</div>' +
      '</div>';
    }).join('');
  }

  global.VeldrinShowcase = {
    artHtml: artHtml,
    stats: stats,
    statsHtml: statsHtml,
    skills: skills,
    skillsHtml: skillsHtml,
    skillIconId: skillIconId,
    skillIconSrc: skillIconSrc,
    ILUST: ILUST,
    defaultView: defaultView,
    illustSrc: illustSrc,
    fullSrc: fullSrc,
    sdSrc: sdSrc,
    standingSrc: standingSrc,
    stageArt: stageArt,
    stageHtml: stageHtml,
    paintStage: paintStage,
    mountWeather: mountWeather,
    paintToggle: paintToggle
  };
})(window);
