/* ═══════════════════════════════════════════════════════════════
   VELDRIN KNIGHTS — Luxury Hero Detail Showcase helpers
   Shared by the Roster Hero Detail Modal (#modalHeroDetail) and the
   Codex Hero Info Modal (#modalCodexHero):
   • Left art showcase with 일러스트 ↔ SD 전신 views
       – yukihime : high-res illustration (yukihime.webp) ↔ SD cutout (char_06)
       – #01–#05  : full-bleed SD portrait (p_XX.webp) ↔ big SD cutout
       – others   : big SD cutout + graceful "고퀄 일러스트 준비 중" badge
   • Right panel: rarity crest / element / stars / level / name,
     compact 2×2 stat grid (HP · ATK · DEF · SPD, deterministic),
     Active Skill 1 & 2 cards (4-locale names + effects, cooldowns).
   ═══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const H = global.VeldrinHeroes;
  const I18n = global.VeldrinI18n;

  /* High-res illustrations that are approved and ready today.
     • char_01 농민 소년 : assets/heroes/illust_01_farmer.webp (720×960 · 3:4)
     • char_03 떠돌이 검사 / char_27 벚꽃 정령 / char_04 견습 무녀 /
       char_05 성인 닌자 / char_18 사슴 무녀 : UI 544 UR·SSR 5인 고퀄 일러스트
     • yukihime        : assets/heroes/yukihime.webp (512×409 · 1.25:1)
     Each hero record may also carry its own `illust` path (heroes_data.js). */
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

  /* ── art views ───────────────────────────────────────────────── */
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
  function fullSrc(id) {
    if (id === 'yukihime') return null; // her high-res illustration is the 'illust' view
    return H.fullPortraitSrc ? H.fullPortraitSrc(id) : null;
  }
  function defaultView(id) { return illustSrc(id) ? 'illust' : 'sd'; }

  function artHtml(id, view) {
    const h = H.getHero(id);
    if (!h) return '';
    const v = (view === 'illust' || view === 'sd') ? view : defaultView(id);
    let html = '';
    let soon = false;
    if (v === 'illust' && illustSrc(id)) {
      html = '<img class="sa-img sa-illust" src="' + esc(illustSrc(id)) + '" alt="" draggable="false" decoding="async">';
    } else if (v === 'illust' && fullSrc(id)) {
      html = '<img class="sa-img sa-fullbleed" src="' + esc(fullSrc(id)) + '" alt="" draggable="false" decoding="async">';
      soon = true;
    } else {
      html = '<img class="sa-img sa-sd" src="' + esc(sdSrc(id)) + '" alt="" draggable="false" decoding="async">';
      if (v === 'illust') soon = true;
    }
    if (soon) {
      html += '<span class="sa-soon-badge">' + esc(t('detailIllustSoon')) + '</span>';
    }
    return html;
  }

  /* ── stats (deterministic from power · element · stars · level) ── */
  function stats(hero) {
    const p = hero.power || 0;
    const spdMul = { wind: 1.18, fire: 1.05, water: 1.0, light: 0.96, dark: 0.98 }[hero.element] || 1;
    const rows = [
      { key: 'rosterStatHp', val: Math.round(p * 2.35), max: 70000 },
      { key: 'rosterStatAtk', val: Math.round(p * 0.52), max: 15000 },
      { key: 'rosterStatDef', val: Math.round(p * 0.315), max: 9500 },
      { key: 'rosterStatSpd', val: Math.round((96 + hero.stars * 5 + hero.level * 0.55) * spdMul), max: 200 }
    ];
    return rows.map(function (r) {
      return { label: t(r.key), val: r.val, pct: Math.max(10, Math.min(100, Math.round(r.val / r.max * 100))) };
    });
  }
  function statsHtml(hero) {
    return stats(hero).map(function (s) {
      return '<div class="sstat"><span class="sstat-k">' + esc(s.label) + '</span>' +
        '<span class="sstat-v">' + Number(s.val).toLocaleString('en-US') + '</span>' +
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
      out.push({
        slot: i + 1,
        name: name,
        desc: desc,
        cd: cd,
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
            '<span class="skill-cd">' + esc(s.cdText) + '</span>' +
          '</div>' +
          '<p class="skill-desc">' + esc(s.desc) + '</p>' +
        '</div>' +
      '</div>';
    }).join('');
  }

  /* ── toggle pills state ──────────────────────────────────────── */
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
    paintToggle: paintToggle
  };
})(window);
