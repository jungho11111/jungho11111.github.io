/* =====================================================================
   묵금록 · INK & GOLD — 2.5D battle engine (5-hero formation vs enemies)
   ===================================================================== */
'use strict';

const Battle = (() => {
  const $ = (s) => document.querySelector(s);
  const byId = (id) => document.getElementById(id);
  const fmt = (n) => Save.fmt(n);
  const rnd = (a, b) => a + Math.random() * (b - a);

  let token = 0;
  let B = null;
  let bound = false;

  const T = (k) => (window.t ? window.t(k) : k);
  const heroName = (h) => (HERO_TEXT[h.id][App.lang()] || HERO_TEXT[h.id].ko).name;

  /* ---------------- timing ---------------- */
  function wait(ms, real) {
    const my = B.my;
    return new Promise((res) => {
      let remain = ms, prev = performance.now();
      function step(now) {
        if (my !== token || !B) return res();
        const dt = now - prev; prev = now;
        let f = 0;
        if (!B.paused && B.running) {
          f = real ? 1 : B.speed;
          if (now < B.hitstopUntil && !real) f = 0;
        }
        remain -= dt * f;
        if (remain <= 0) res(); else requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  /* ---------------- DOM builders ---------------- */
  function makeUnitEl(u, pos, side) {
    const d = document.createElement('div');
    d.className = 'unit ' + side;
    d.dataset.uid = u.uid;
    d.style.left = pos.left + '%';
    d.style.bottom = pos.bottom + '%';
    d.style.height = pos.h + '%';
    d.style.zIndex = pos.z || 2;
    d.style.marginLeft = (-pos.w / 2 || 0) + '%';
    d.innerHTML = `<div class="u-glow"></div><div class="u-shadow"></div>
      <img src="${u.img}" alt="" draggable="false">
      <div class="u-bar"><span class="nm">${u.name}</span><div class="track"><i class="fill"></i></div>${side === 'hero' ? '<div class="gp"><i></i></div>' : ''}</div>`;
    u.el = d;
    return d;
  }

  function unitCenter(u) {
    const r = u.el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height * 0.52 };
  }

  /* ---------------- start ---------------- */
  function start(cfg) {
    token++;
    cancel();
    VFX.clear();
    const my = token;

    B = {
      my, cfg, mode: cfg.mode, units: [], round: 0, over: false,
      speed: 1, auto: false, paused: false, queue: [], hitstopUntil: 0,
      running: true, bossTurns: 0, started: performance.now()
    };

    const field = byId('enemyGroup');
    field.innerHTML = '';
    byId('heroGroup').innerHTML = '';

    // heroes
    for (const h of HEROES) {
      const st = Save.heroStats(h);
      const u = {
        uid: 'h_' + h.id, side: 'hero', key: h.id, def: h, name: heroName(h),
        img: h.img, maxHp: st.hp, hp: st.hp,
        atk: Math.round(st.atk * (h.id === 'dragon' ? 1.15 : 1)), def_: st.def, spd: st.spd, crit: st.crit,
        gauge: h.startGauge, alive: true
      };
      const el = makeUnitEl(u, HERO_POS[h.id], 'hero');
      byId('heroGroup').appendChild(el);
      B.units.push(u);
    }

    // enemies
    let bossUnit = null;
    const foes = cfg.foes || (cfg.stage && cfg.stage.foes) || [];
    foes.forEach((f, i) => {
      const d = ENEMY_DEFS[f.def];
      const elite = cfg.mode === 'adventure' && cfg.stage && cfg.stage.elite ? 1.35 : 1;
      const u = {
        uid: 'e_' + i, side: 'enemy', key: f.def, def: d,
        name: f.def === 'boss' ? T('enBoss') : f.def === 'shade' ? T('enShade') : T('enGuard'),
        img: d.img, maxHp: Math.round(d.hp * (f.def === 'boss' ? 1 : elite)), hp: Math.round(d.hp * (f.def === 'boss' ? 1 : elite)),
        atk: Math.round(d.atk * (f.def === 'boss' ? 1 : 1) * (f.def !== 'boss' ? elite : 1)), def_: d.def, spd: d.spd, crit: d.crit,
        gauge: 0, alive: true, isBoss: f.def === 'boss', posName: f.pos
      };
      if (f.def === 'boss') {
        const pos = Object.assign({}, ENEMY_POS.boss);
        u.el = makeUnitEl(u, pos, 'enemy');
        byId('enemyGroup').appendChild(u.el);
        bossUnit = u;
      } else {
        u.el = makeUnitEl(u, ENEMY_POS[f.pos] || ENEMY_POS.mob1, 'enemy');
        byId('enemyGroup').appendChild(u.el);
      }
      if (d.scale && d.scale !== 1) u.el.style.height = (parseFloat(u.el.style.height) * d.scale) + '%';
      B.units.push(u);
    });
    B.boss = bossUnit;

    // HUD
    byId('battle').classList.remove('paused');
    byId('btnSpeed').classList.toggle('on', false);
    byId('btnAuto').classList.toggle('on', false);
    byId('btnSpeed').querySelector('b').textContent = '1X';
    byId('btnPause').querySelector('b').textContent = '❚❚';
    byId('result').classList.add('hidden');
    byId('cutin').className = 'cutin';
    byId('bossHp').classList.toggle('hidden', !bossUnit);
    if (bossUnit) { byId('bossName').textContent = bossUnit.name; }
    const stageLabel = cfg.mode === 'raid' ? 'RAID' : cfg.mode === 'arena' ? 'ARENA' : 'STAGE ' + cfg.stage.id;
    byId('stageLabel').textContent = stageLabel;
    byId('stageName').textContent = cfg.mode === 'adventure' ? T(cfg.stage.key) : cfg.mode === 'raid' ? T('enBoss') : T('arenaWord');
    byId('roundLabel').textContent = 'ROUND 0';
    cameraReset();
    renderParty();
    renderQueue();
    refreshAllBars();

    run(my);
  }

  function cancel() { /* placeholder for symmetry */ }

  /* ---------------- camera ---------------- */
  const cam = () => byId('camera');
  let zoomT = 0;
  function cameraReset() { cam().style.setProperty('--zoom', 1); cam().style.setProperty('--camx', '0px'); cam().style.setProperty('--camy', '0px'); }
  function zoomTo(z) { cam().style.setProperty('--zoom', z); cam().style.setProperty('--camx', (z > 1 ? -10 : 0) + 'px'); cam().style.setProperty('--camy', (z > 1 ? -4 : 0) + 'px'); }
  function shake(power = 10, ms = 300) {
    const c = cam(); c.classList.add('impact');
    const t0 = performance.now();
    function step(now) {
      const p = 1 - (now - t0) / ms;
      if (p <= 0 || !B || B.paused) { c.style.setProperty('--camx', '0px'); c.style.setProperty('--camy', '0px'); c.classList.remove('impact'); return; }
      c.style.setProperty('--camx', (rnd(-power, power) * p) + 'px');
      c.style.setProperty('--camy', (rnd(-power, power) * p) + 'px');
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  function flash(intensity = 1, color) {
    const f = byId('shotFlash');
    if (color) f.style.background = color;
    f.style.setProperty('--fl', Math.max(0.2, Math.min(1, intensity)));
    f.classList.remove('on'); void f.offsetWidth; f.classList.add('on');
  }
  function hitstop(ms) { if (B) B.hitstopUntil = performance.now() + ms; }

  /* ---------------- HUD ---------------- */
  function renderParty() {
    const wrap = byId('party'); wrap.innerHTML = '';
    for (const h of HEROES) {
      const u = B.units.find(x => x.key === h.id && x.side === 'hero');
      const c = document.createElement('div');
      c.className = 'p-card'; c.dataset.key = h.id;
      c.innerHTML = `<img src="${h.portrait}" alt="" draggable="false"><div class="p-hp"><i></i></div><div class="p-gp"><i></i></div><div class="p-act"></div>`;
      c.onclick = () => toggleQueue(h.id);
      wrap.appendChild(c);
      u.card = c;
    }
  }

  function updatePartyCards() {
    if (!B) return;
    for (const u of B.units) {
      if (u.side !== 'hero' || !u.card) continue;
      u.card.classList.toggle('dead', !u.alive);
      u.card.classList.toggle('ready', u.alive && u.gauge >= 100);
      u.card.classList.toggle('queued', B.queue.includes(u.key));
      u.card.querySelector('.p-hp i').style.width = Math.max(0, u.hp / u.maxHp * 100) + '%';
      u.card.querySelector('.p-gp i').style.width = (u.gauge) + '%';
    }
  }

  function setActing(key) {
    if (!B) return;
    for (const u of B.units) {
      if (u.side !== 'hero' || !u.card) continue;
      u.card.classList.toggle('acting', u.key === key);
      u.el.classList.toggle('acting', u.key === key && u.alive);
    }
  }

  function renderQueue() {
    const wrap = byId('queueSlots'); wrap.innerHTML = '';
    for (let i = 0; i < 3; i++) {
      const key = B && B.queue[i];
      const d = document.createElement('div');
      d.className = 'q-slot' + (key ? ' full' : '');
      if (key) {
        const h = HERO_BY_ID[key];
        const tx = HERO_TEXT[key][App.lang()] || HERO_TEXT[key].ko;
        d.innerHTML = `<span class="q-idx">${i + 1}</span><img src="${h.portrait}" alt=""><span class="q-skill">${tx.un}</span>`;
        d.onclick = () => toggleQueue(key);
      } else {
        d.innerHTML = `<span class="q-idx">${i + 1}</span>`;
      }
      wrap.appendChild(d);
    }
  }

  function toggleQueue(key) {
    if (!B || B.over) return;
    const u = B.units.find(x => x.side === 'hero' && x.key === key);
    if (!u || !u.alive) return;
    const idx = B.queue.indexOf(key);
    if (idx >= 0) { B.queue.splice(idx, 1); SFX.click(); renderQueue(); updatePartyCards(); return; }
    if (u.gauge < 100) { SFX.deny(); App.toast(T('ultNotReady')); return; }
    if (B.queue.length >= 3) { SFX.deny(); return; }
    B.queue.push(key); SFX.click(); renderQueue(); updatePartyCards();
  }

  function refreshAllBars() {
    if (!B) return;
    for (const u of B.units) updateUnitBar(u);
    if (B.boss) byId('bossFill').style.width = Math.max(0, B.boss.hp / B.boss.maxHp * 100) + '%';
    updatePartyCards();
  }

  function updateUnitBar(u) {
    if (!u.el) return;
    const f = u.el.querySelector('.fill'); if (f) f.style.width = Math.max(0, u.hp / u.maxHp * 100) + '%';
    const g = u.el.querySelector('.gp i'); if (g) g.style.width = u.gauge + '%';
    if (u.side === 'hero') u.el.classList.toggle('ult-ready', u.alive && u.gauge >= 100);
    if (u.isBoss) byId('bossFill').style.width = Math.max(0, u.hp / u.maxHp * 100) + '%';
  }

  /* ---------------- combat helpers ---------------- */
  const aliveHeroes = () => B.units.filter(u => u.side === 'hero' && u.alive);
  const aliveEnemies = () => B.units.filter(u => u.side === 'enemy' && u.alive);

  function pickHeroTargets(e) {
    const hs = aliveHeroes();
    const front = hs.filter(u => u.def.row === 'front');
    if (front.length && Math.random() < 0.75) return front[Math.floor(Math.random() * front.length)];
    return hs[Math.floor(Math.random() * hs.length)];
  }

  const POP_SLOTS = [[-86, 2], [-32, -28], [26, -60], [84, -92], [-58, -118], [48, -146], [-4, -84], [66, -22]];
  let popSeq = 0;

  function applyDamage(att, tgt, mult, o = {}) {
    if (!tgt.alive) return 0;
    const raw = att.atk * mult * (1000 / (1000 + tgt.def_));
    const crit = o.crit != null ? o.crit : (Math.random() * 100 < att.crit);
    const dmg = Math.max(1, Math.round(raw * (crit ? 1.75 : 1) * rnd(0.92, 1.08)));
    tgt.hp = Math.max(0, tgt.hp - dmg);
    const p = unitCenter(tgt);
    const slot = POP_SLOTS[(popSeq++) % POP_SLOTS.length];
    VFX.text(p.x, p.y - 20, fmt(dmg), {
      crit, size: crit ? 34 : 26, dx: slot[0], dy: slot[1],
      color: tgt.side === 'hero' ? '#ff9a8a' : (crit ? undefined : '#fff3d0')
    });
    tgt.el.classList.remove('hit'); void tgt.el.offsetWidth; tgt.el.classList.add('hit');
    setTimeout(() => { if (tgt.el) tgt.el.classList.remove('hit'); }, 240);
    if (crit) SFX.crit();
    updateUnitBar(tgt);
    if (tgt.hp <= 0) killUnit(tgt, att);
    else if (tgt.side === 'hero') { tgt.gauge = Math.min(100, tgt.gauge + 9); updatePartyCards(); updateUnitBar(tgt); }
    return dmg;
  }

  function killUnit(u, by) {
    if (!u.alive) return;
    u.alive = false;
    u.el.classList.remove('ult-ready', 'acting');
    u.el.classList.add('dying');
    const p = unitCenter(u);
    VFX.inkSplash(p.x, p.y, { count: 16, speed: 340, size: 1.4 });
    VFX.ring(p.x, p.y, { color: 'rgba(20,14,10,.9)', r0: 10, rv: 520, life: 0.5, width: 8 });
    if (u.side === 'enemy') {
      if (by && by.side === 'hero' && by.key === 'reaper') { by.gauge = Math.min(100, by.gauge + 20); updateUnitBar(by); }
      setTimeout(() => { if (u.el && u.el.parentNode) u.el.style.visibility = 'hidden'; }, 320);
    }
    updatePartyCards();
    if (u.side === 'hero') { if (u.card) u.card.classList.add('dead'); }
  }

  /* ---------------- hero actions ---------------- */
  async function act(u, my) {
    if (u.side === 'hero') {
      setActing(u.key);
      await wait(110);
      if (my !== token || B.over) return;
      const useUlt = u.gauge >= 100 && (B.auto || B.queue.includes(u.key));
      if (useUlt) await heroUlt(u, my);
      else await heroAttack(u, my);
      setActing(null);
      if (B.queue.includes(u.key) && u.gauge < 100) { B.queue = B.queue.filter(k => k !== u.key); renderQueue(); }
      if (u.alive) { updateUnitBar(u); updatePartyCards(); }
    } else {
      await enemyAct(u, my);
    }
  }

  async function heroAttack(u, my) {
    const targets = aliveEnemies();
    if (!targets.length) return;
    const tgt = targets[0];
    SFX.whoosh();
    // dash toward target
    const a = unitCenter(u), b = unitCenter(tgt);
    const dx = (b.x - a.x) * 0.62, dy = (b.y - a.y) * 0.42;
    u.el.style.transition = 'transform .24s cubic-bezier(.3,.9,.4,1)';
    u.el.style.transform = `translate(${dx}px, ${dy}px)`;
    await wait(210);
    if (my !== token || B.over) return;
    SFX.slash();
    VFX.slash(b.x, b.y, { ang: rnd(-2.4, -1.4), rad: 86, width: 9, color: u.def.accent });
    VFX.burst(b.x, b.y, { color: u.def.accent, count: 12, speed: 320 });
    applyDamage(u, tgt, u.def.normal.mult);
    await wait(190);
    u.el.style.transition = 'transform .24s cubic-bezier(.3,.9,.4,1)';
    u.el.style.transform = '';
    await wait(190);
    u.gauge = Math.min(100, u.gauge + 35);
    // sword passive: +6 gauge to sword on every ally attack
    const sw = B.units.find(x => x.key === 'sword' && x.side === 'hero');
    if (sw && sw.alive && sw !== u) sw.gauge = Math.min(100, sw.gauge + 6);
    updateUnitBar(u); updatePartyCards();
    if (sw && sw.alive && sw !== u) updateUnitBar(sw);
    if (u.gauge >= 100) { /* ready */ }
  }

  async function showCutin(u, my) {
    const ci = byId('cutin');
    const tx = HERO_TEXT[u.key][App.lang()] || HERO_TEXT[u.key].ko;
    byId('cutinArt').style.backgroundImage = `url(${u.def.cutin})`;
    byId('cutinSkill').textContent = tx.un;
    byId('cutinHero').textContent = tx.name;
    ci.className = 'cutin on';
    SFX.ult();
    await wait(180, true); flash(1, '#ffe9b8');
    await wait(950, true);
    ci.classList.add('out');
    await wait(270, true);
    ci.className = 'cutin';
  }

  async function heroUlt(u, my) {
    // consume
    B.queue = B.queue.filter(k => k !== u.key);
    renderQueue();
    u.gauge = 0;
    updateUnitBar(u); updatePartyCards();
    // stats for quest
    Save.data.quest.ults++;
    SFX.whoosh();
    zoomTo(1.08);
    const cfg = u.def.ultCfg;
    let targets;
    if (cfg.type === 'all') targets = aliveEnemies();
    else {
      const es = aliveEnemies();
      const boss = es.find(e => e.isBoss);
      targets = [boss || es[0]];
    }
    targets = targets.filter(Boolean);
    if (!targets.length) return;

    if (u.def.cutin) await showCutin(u, my);
    else { SFX.ult(); await wait(260); }
    if (my !== token || B.over) return;

    const hits = cfg.hits, mult = cfg.mult;
    const kind = u.def.ult;

    if (kind === 'swordrain') {
      SFX.swordRain();
      await wait(160);
      // schedule falling blades aligned with hits
      for (let h = 0; h < hits; h++) {
        for (const tg of targets) {
          const p = unitCenter(tg);
          VFX.blade(p.x + rnd(-50, 50), -120, p.y - 8, {
            delay: h * 150 + rnd(0, 60), len: 170 * VFX.k, speed: 3000,
            onLand: () => {
              VFX.burst(p.x, p.y - 10, { color: '#ffd257', count: 16, speed: 380, gravity: 260 });
              VFX.ring(p.x, p.y, { color: '#fff0b8', r0: 8, rv: 900, life: 0.32, width: 4 });
              VFX.slash(p.x, p.y - 30 * VFX.k, { ang: rnd(-2.2, -0.6), rad: 70, width: 7, color: '#ffe9a8', life: 0.22 });
              VFX.inkSplash(p.x, p.y, { count: 4, speed: 200, size: 0.8 });
            }
          });
        }
      }
      for (let h = 0; h < hits; h++) {
        await wait(150);
        if (my !== token || B.over) break;
        if (h === 0) { flash(0.85, '#ffe9b8'); shake(12, 380); hitstop(90); }
        else if (h === 2) shake(8, 240);
        for (const tg of targets) applyDamage(u, tg, mult, { crit: h === hits - 1 ? true : (Math.random() * 100 < u.crit) });
      }
    } else if (kind === 'storm') {
      SFX.lightning();
      await wait(200);
      flash(0.8, '#ffd8c8');
      for (let h = 0; h < hits; h++) {
        if (my !== token || B.over) break;
        for (const tg of targets) {
          const p = unitCenter(tg);
          VFX.lightning(p.x + rnd(-30, 30), -20, p.x, p.y, { color: '#ff5a3a', width: 6, life: 0.34, jag: 26 });
          VFX.lightning(p.x + rnd(-30, 30), -20, p.x, p.y, { color: '#ffd0a0', width: 2.4, life: 0.3, jag: 34 });
          VFX.burst(p.x, p.y, { color: '#ff7a4a', count: 16, speed: 420 });
          VFX.flame(p.x, p.y, { color: '#ff6a3a', count: 14, speed: 300 });
          VFX.ring(p.x, p.y, { color: '#ff8a5a', r0: 8, rv: 820, life: 0.34, width: 4 });
        }
        if (h === 0) { shake(11, 340); hitstop(80); }
        SFX.lightning();
        await wait(230);
        for (const tg of targets) applyDamage(u, tg, mult, { crit: h === hits - 1 ? true : (Math.random() * 100 < u.crit) });
        await wait(120);
      }
    } else if (kind === 'ice') {
      SFX.ice(); flash(0.75, '#d8f2ff');
      for (let h = 0; h < hits; h++) {
        if (my !== token || B.over) break;
        for (const tg of targets) {
          const p = unitCenter(tg);
          VFX.shardBurst(p.x, p.y, { color: '#c8f0ff', count: 16, speed: 460 });
          VFX.ring(p.x, p.y, { color: '#bfeaff', r0: 8, rv: 900, life: 0.4, width: 5 });
          VFX.slash(p.x, p.y - 20 * VFX.k, { ang: rnd(-2.4, -0.8), rad: 80, width: 8, color: '#9fe4ff', life: 0.26 });
          VFX.embers(p.x, p.y, { color: '#dff6ff', count: 12, spread: 40 });
        }
        if (h === 0) { shake(8, 280); }
        await wait(210);
        for (const tg of targets) applyDamage(u, tg, mult, { crit: h === hits - 1 ? true : (Math.random() * 100 < u.crit) });
      }
    } else if (kind === 'fire') {
      SFX.fire(); flash(0.8, '#ffd2a8');
      const tg = targets[0];
      for (let h = 0; h < hits; h++) {
        if (my !== token || B.over) break;
        if (tg.alive) {
          const p = unitCenter(tg);
          VFX.slash(p.x, p.y - 30 * VFX.k, { ang: rnd(-2.4, -0.9), rad: 110, width: 14, color: '#ff7a3c', life: 0.3 });
          VFX.flame(p.x, p.y, { color: '#ff8a3c', count: 24, speed: 420 });
          VFX.burst(p.x, p.y, { color: '#ffd257', count: 12, speed: 400 });
          VFX.ring(p.x, p.y, { color: '#ff9a4a', r0: 8, rv: 820, life: 0.34, width: 5 });
          if (h === 0) { shake(10, 320); hitstop(70); }
          applyDamage(u, tg, mult, { crit: h === hits - 1 ? true : (Math.random() * 100 < u.crit) });
        }
        await wait(200);
      }
    } else if (kind === 'scythe') {
      SFX.scythe();
      await wait(160);
      for (let h = 0; h < hits; h++) {
        if (my !== token || B.over) break;
        for (const tg of targets) {
          const p = unitCenter(tg);
          VFX.slash(p.x, p.y - 20 * VFX.k, { ang: h ? 2.3 : -2.3, rad: 130, sweep: 2.6, width: 12, color: '#b07aff', life: 0.36, flip: !!h });
          VFX.inkSplash(p.x, p.y, { count: 10, speed: 340, size: 1.3 });
          VFX.ring(p.x, p.y, { color: '#b07aff', r0: 8, rv: 760, life: 0.4, width: 4 });
        }
        if (h === 0) shake(9, 300);
        await wait(230);
        for (const tg of targets) applyDamage(u, tg, mult, { crit: h === hits - 1 ? true : (Math.random() * 100 < u.crit) });
      }
    }
    zoomTo(1);
    if (my === token) { refreshAllBars(); }
  }

  /* ---------------- enemy actions ---------------- */
  async function enemyAct(e, my) {
    if (!e.alive || B.over) return;
    e.el.classList.add('acting');
    await wait(140);
    if (my !== token || B.over) return;
    if (e.isBoss) {
      B.bossTurns++;
      if (B.bossTurns % 3 === 0) {
        // AoE breath
        SFX.fire(); SFX.lightning();
        flash(0.7, '#ffc8b0'); shake(12, 420);
        const src = unitCenter(e);
        for (const h of aliveHeroes()) {
          const p = unitCenter(h);
          VFX.lightning(src.x, src.y, p.x, p.y, { color: '#ff5a3a', width: 5, life: 0.4, jag: 30 });
          VFX.flame(p.x, p.y, { color: '#ff8a4a', count: 18, speed: 320 });
          VFX.burst(p.x, p.y, { color: '#ffb060', count: 10, speed: 300 });
        }
        await wait(220);
        for (const h of aliveHeroes()) applyDamage(e, h, 1.15);
        await wait(260);
        e.el.classList.remove('acting');
        return;
      }
    }
    const tgt = pickHeroTargets(e);
    if (!tgt) { e.el.classList.remove('acting'); return; }
    const a = unitCenter(e), b = unitCenter(tgt);
    const dx = (b.x - a.x) * 0.45, dy = (b.y - a.y) * 0.35;
    e.el.style.transition = 'transform .22s cubic-bezier(.3,.9,.4,1)';
    e.el.style.transform = `translate(${dx}px, ${dy}px)`;
    await wait(190);
    if (my !== token || B.over) return;
    SFX.slash();
    VFX.slash(b.x, b.y, { ang: rnd(-1.4, -0.4), rad: 70, width: 8, color: e.isBoss ? '#ff5a3a' : '#c06aff' });
    VFX.inkSplash(b.x, b.y, { count: 6, speed: 240 });
    applyDamage(e, tgt, 1.0);
    await wait(180);
    e.el.style.transform = '';
    await wait(170);
    e.el.classList.remove('acting');
  }

  /* ---------------- main loop ---------------- */
  async function run(my) {
    await wait(520);
    while (my === token && B && !B.over) {
      B.round++;
      byId('roundLabel').textContent = 'ROUND ' + B.round;
      const order = B.units.filter(u => u.alive).sort((a, b) => b.spd - a.spd + rnd(-2, 2));
      for (const u of order) {
        if (my !== token || B.over) break;
        if (!u.alive) continue;
        await act(u, my);
        if (B.over) break;
        const win = B.units.every(x => x.side !== 'enemy' || !x.alive);
        const lose = B.units.every(x => x.side !== 'hero' || !x.alive);
        if (win) return finish(true, my);
        if (lose) return finish(false, my);
      }
      if (B.round > 60) return finish(false, my);
    }
  }

  function finish(win, my) {
    if (!B || B.over) return;
    B.over = true; B.running = false;
    zoomTo(1);
    const d = Save.data;
    const mode = B.mode; const cfg = B.cfg;
    let gold = 0, ruby = 0, honor = 0;
    if (mode === 'adventure') { const s = cfg.stage; gold = s.gold; ruby = s.ruby; honor = s.honor; }
    else if (mode === 'raid') { gold = 25000; ruby = 150; honor = 300; }
    else { gold = 12000; ruby = 80; honor = 200; }
    if (!win) { gold = Math.round(gold * 0.15); ruby = 0; honor = Math.round(honor * 0.2); }
    d.gold += gold; d.rubies += ruby; d.honor += honor;
    if (win) {
      d.wins++;
      if (mode === 'raid') d.raids++;
      if (mode === 'arena') d.raids++;
      if (mode === 'adventure') {
        d.quest.cleared++;
        if (cfg.stage.id > d.stageCleared) d.stageCleared = cfg.stage.id;
      }
      if (mode === 'raid') d.quest.raid++;
      Save.save();
    } else { Save.save(); }

    setTimeout(() => {
      if (my !== token) return;
      const res = byId('result');
      const title = byId('resultTitle');
      title.textContent = win ? T('victory') : T('defeat');
      title.classList.toggle('lose', !win);
      byId('resultSub').textContent = win ? T('victorySub') : T('defeatSub');
      byId('resultRewards').innerHTML =
        `<div class="rw"><svg><use href="#ic-gold"/></svg><b>+${fmt(gold)}</b></div>` +
        `<div class="rw"><svg><use href="#ic-ruby"/></svg><b>+${fmt(ruby)}</b></div>` +
        `<div class="rw"><svg><use href="#ic-honor"/></svg><b>+${fmt(honor)}</b></div>`;
      const btns = byId('resultBtns'); btns.innerHTML = '';
      const addBtn = (label, cls, fn) => {
        const b = document.createElement('button');
        b.className = 'gold-btn ' + (cls || ''); b.textContent = label;
        b.onclick = () => { SFX.click(); fn(); };
        btns.appendChild(b);
      };
      if (win && mode === 'adventure' && cfg.stage.id < STAGES.length) {
        addBtn(T('nextStage'), '', () => App.startBattle({ mode: 'adventure', stage: STAGES[cfg.stage.id], })); // next stage (index+1)
      }
      addBtn(T('retry'), win ? 'dark' : '', () => App.startBattle(Object.assign({}, cfg)));
      addBtn(T('toLobby'), 'dark', () => App.goLobby());
      res.classList.remove('hidden');
      if (win) SFX.victory(); else SFX.defeat();
      App.onCurrency();
    }, 420);
  }

  /* ---------------- HUD controls ---------------- */
  function bindHud() {
    if (bound) return; bound = true;
    byId('btnSpeed').onclick = () => {
      if (!B || B.over) return;
      B.speed = B.speed === 1 ? 2 : 1;
      byId('btnSpeed').querySelector('b').textContent = B.speed + 'X';
      byId('btnSpeed').classList.toggle('on', B.speed === 2);
      SFX.click();
    };
    byId('btnAuto').onclick = () => {
      if (!B || B.over) return;
      B.auto = !B.auto;
      byId('btnAuto').classList.toggle('on', B.auto);
      SFX.click();
    };
    byId('btnPause').onclick = () => {
      if (!B || B.over) return;
      B.paused = !B.paused;
      byId('battle').classList.toggle('paused', B.paused);
      byId('btnPause').querySelector('b').textContent = B.paused ? '▶' : '❚❚';
      SFX.click();
    };
    byId('btnExit').onclick = () => {
      SFX.close();
      App.goLobby();
    };
  }

  function stop() {
    token++;
    if (B) { B.running = false; B.over = true; }
    VFX.clear();
    byId('result').classList.add('hidden');
    byId('cutin').className = 'cutin';
    byId('battle').classList.remove('paused');
  }

  return { start, stop, bindHud, get state() { return B; }, toggleQueue };
})();
