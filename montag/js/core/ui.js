// PROJECT MONTAG — DOM HUD layer
import * as THREE from 'three';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

export class UI {
  constructor(i18n) {
    this.i = i18n;
    this.cam = null;
    this._v = new THREE.Vector3();
    this.el = {
      loading: $('#loading'), loadBar: $('#loadBar'), loadText: $('#loadText'),
      title: $('#title'), hud: $('#hud'), party: $('#party'),
      stageLabel: $('#stageLabel'), waveLabel: $('#waveLabel'),
      bossBox: $('#bossBox'), bossName: $('#bossName'), bossState: $('#bossState'),
      bossHpFill: $('#bossHpFill'), bossGroggyFill: $('#bossGroggyFill'),
      comboBox: $('#comboBox'), comboNum: $('#comboNum'), buffBar: $('#buffBar'),
      joystick: $('#joystick'), joyBase: $('#joyBase'), joyKnob: $('#joyKnob'),
      actionPad: $('#actionPad'),
      btnAuto: $('#btnAuto'), btnSpeed: $('#btnSpeed'), btnSound: $('#btnSound'), btnPause: $('#btnPause'),
      btnSkill1: $('#btnSkill1'), btnSkill2: $('#btnSkill2'), btnDodge: $('#btnDodge'), btnTag: $('#btnTag'), btnAttack: $('#btnAttack'),
      banner: $('#banner'), bannerText: $('#bannerText'), bannerSub: $('#bannerSub'),
      floaters: $('#floaters'), toast: $('#toast'),
      pauseModal: $('#pauseModal'), resultModal: $('#resultModal'),
      resultTitle: $('#resultTitle'), resultEmblem: $('#resultEmblem'), resultStats: $('#resultStats'),
      btnNext: $('#btnNext'), btnRetry: $('#btnRetry'), btnResultTitle: $('#btnResultTitle'),
    };
    this.cards = [];
    this._bannerTimer = null;
    this._toastTimer = null;
    this._comboHideTimer = null;
    this._lastCombo = 0;
    this._buffSig = '';
    this._bossSig = '';
    this._cdCache = new Map();
  }

  setCamera(cam) { this.cam = cam; }

  setLoading(p, text) {
    this.el.loadBar.style.width = Math.round(p * 100) + '%';
    if (text) this.el.loadText.textContent = text;
  }
  hideLoading() {
    this.el.loading.classList.add('fade');
    setTimeout(() => this.el.loading.classList.add('hidden'), 520);
  }

  showTitle(v) { this.el.title.classList.toggle('hidden', !v); }
  showHud(v) { this.el.hud.classList.toggle('hidden', !v); }

  buildParty(heroDefs, portraits) {
    this.el.party.innerHTML = '';
    this.cards = heroDefs.map((h, idx) => {
      const card = document.createElement('div');
      card.className = 'hero-card waiting';
      card.dataset.idx = String(idx);
      card.innerHTML = `
        <div class="hc-tagready"></div>
        <div class="portrait-frame"><img class="portrait" alt="${h.id}"></div>
        <div class="hc-info">
          <div class="hc-top"><span class="hc-name">${this.i.t('hero.' + h.id)}</span><span class="hc-key">${idx + 1}</span></div>
          <div class="hp-track"><div class="hp-fill"></div></div>
        </div>
        <div class="hc-cd"></div>`;
      const img = card.querySelector('img.portrait');
      if (portraits && portraits[idx]) img.src = portraits[idx];
      this.el.party.appendChild(card);
      return {
        root: card,
        name: card.querySelector('.hc-name'),
        hp: card.querySelector('.hp-fill'),
        cd: card.querySelector('.hc-cd'),
        img,
      };
    });
    this.refreshPartyLabels();
  }

  refreshPartyLabels() {
    this.cards.forEach((c, idx) => {
      c.name.textContent = this.i.t('hero.' + ['knight', 'mage', 'ranger'][idx]);
    });
  }

  /** st: array of 3 {hpPct, active, ko, tagCd, tagReady, heroId} */
  updateParty(st, activeIdx, tagCd) {
    for (let i = 0; i < st.length; i++) {
      const s = st[i];
      const c = this.cards[i];
      if (!c) continue;
      const cls = c.root.classList;
      const isActive = i === activeIdx;
      cls.toggle('active', isActive && !s.ko);
      cls.toggle('ko', !!s.ko);
      cls.toggle('waiting', !isActive && !s.ko);
      cls.toggle('ready', !isActive && !s.ko && tagCd <= 0);
      cls.toggle('cooling', !isActive && !s.ko && tagCd > 0);
      const pct = Math.max(0, Math.min(100, s.hpPct * 100));
      c.hp.style.width = pct.toFixed(1) + '%';
      c.hp.classList.toggle('low', s.hpPct < 0.3);
      const cdTxt = tagCd > 0 ? tagCd.toFixed(1) + 's' : '';
      if (c.cd.textContent !== cdTxt) c.cd.textContent = cdTxt;
    }
  }

  setStage(stageNum, waveLabel) {
    const t = `${this.i.t('hud.stage')} ${stageNum}`;
    if (this.el.stageLabel.textContent !== t) this.el.stageLabel.textContent = t;
    if (this.el.waveLabel.textContent !== waveLabel) this.el.waveLabel.textContent = waveLabel;
  }

  setBoss(visible, d = {}) {
    this.el.bossBox.classList.toggle('hidden', !visible);
    if (!visible) { this._bossSig = ''; return; }
    const sig = `${d.name}|${Math.round((d.hpPct || 0) * 1000)}|${Math.round((d.groggyPct || 0) * 100)}|${d.state || ''}|${d.groggy ? 1 : 0}`;
    if (sig === this._bossSig) return;
    this._bossSig = sig;
    this.el.bossName.textContent = d.name || '';
    this.el.bossHpFill.style.width = Math.max(0, Math.min(100, (d.hpPct || 0) * 100)).toFixed(1) + '%';
    this.el.bossGroggyFill.style.width = Math.max(0, Math.min(100, (d.groggyPct || 0) * 100)).toFixed(1) + '%';
    this.el.bossState.textContent = d.state || '';
    this.el.bossBox.classList.toggle('groggy', !!d.groggy);
  }

  setSys({ auto, speed, sound }) {
    if (auto != null) this.el.btnAuto.classList.toggle('on', !!auto);
    if (speed != null) this.el.btnSpeed.classList.toggle('on', !!speed);
    if (sound != null) this.el.btnSound.classList.toggle('on', !!sound);
  }

  /** cooldown overlay for a button: ratio 0..1 remaining */
  setCooldown(btn, ratio, text) {
    ratio = Math.max(0, Math.min(1, ratio));
    const r = Math.round(ratio * 100);
    const prev = this._cdCache.get(btn);
    if (prev && prev.r === r && prev.t === text) return;
    this._cdCache.set(btn, { r, t: text });
    btn.style.setProperty('--p', String(r));
    btn.classList.toggle('cooling', ratio > 0.001);
    const num = btn.querySelector('.cd-num');
    if (num) num.textContent = text || '';
  }

  setSkillLabels(heroDef) {
    const s1 = this.i.t('skill.' + heroDef.skills[0]);
    const s2 = this.i.t('skill.' + heroDef.skills[1]);
    this.el.btnSkill1.querySelector('.act-name').textContent = s1;
    this.el.btnSkill2.querySelector('.act-name').textContent = s2;
  }

  // ── floating damage numbers ─────────────────────────────────────────
  project(x, y, z) {
    if (!this.cam) return null;
    this._v.set(x, y, z).project(this.cam);
    const w = window.innerWidth, h = window.innerHeight;
    return { x: (this._v.x * 0.5 + 0.5) * w, y: (-this._v.y * 0.5 + 0.5) * h, behind: this._v.z > 1 };
  }

  floater(x, y, z, text, cls = 'dmg') {
    const p = this.project(x, y, z);
    if (!p || p.behind) return;
    const d = document.createElement('div');
    d.className = 'floater ' + cls;
    d.textContent = text;
    d.style.left = (p.x + (Math.random() - 0.5) * 26).toFixed(0) + 'px';
    d.style.top = (p.y + (Math.random() - 0.5) * 10).toFixed(0) + 'px';
    this.el.floaters.appendChild(d);
    setTimeout(() => d.remove(), 820);
  }

  clearFloaters() { this.el.floaters.innerHTML = ''; }

  combo(n) {
    if (n <= 1) {
      if (this.el.comboBox.classList.contains('show')) {
        clearTimeout(this._comboHideTimer);
        this._comboHideTimer = setTimeout(() => this.el.comboBox.classList.remove('show'), 1400);
      }
      this._lastCombo = 0;
      return;
    }
    this.el.comboNum.textContent = String(n);
    this.el.comboBox.classList.add('show');
    if (n !== this._lastCombo) {
      this.el.comboBox.classList.remove('bump');
      void this.el.comboBox.offsetWidth;
      this.el.comboBox.classList.add('bump');
      this._lastCombo = n;
    }
    clearTimeout(this._comboHideTimer);
    this._comboHideTimer = setTimeout(() => this.el.comboBox.classList.remove('show'), 2200);
  }

  buffs(list) {
    const sig = list.map(b => b.key + ':' + Math.ceil(b.t)).join(',');
    if (sig === this._buffSig) return;
    this._buffSig = sig;
    this.el.buffBar.innerHTML = list.map(b => `<div class="buff-chip ${b.cls || ''}"><i>${b.icon || '▲'}</i><span>${b.label}</span>${b.t != null ? `<em>${Math.ceil(b.t)}s</em>` : ''}</div>`).join('');
  }

  banner(text, sub = '', cls = '', dur = 1300) {
    const b = this.el.banner;
    clearTimeout(this._bannerTimer);
    b.className = cls;
    this.el.bannerText.textContent = text;
    this.el.bannerSub.textContent = sub || '';
    // restart CSS animation
    this.el.bannerText.style.animation = 'none';
    this.el.bannerSub.style.animation = 'none';
    void this.el.bannerText.offsetWidth;
    this.el.bannerText.style.animation = '';
    this.el.bannerSub.style.animation = '';
    this._bannerTimer = setTimeout(() => {
      b.classList.add('out');
      this._bannerTimer = setTimeout(() => { b.classList.add('hidden'); b.classList.remove('out'); }, 340);
    }, dur);
  }

  hideBanner() { clearTimeout(this._bannerTimer); this.el.banner.classList.add('hidden'); }

  toast(text, dur = 1400) {
    clearTimeout(this._toastTimer);
    this.el.toast.textContent = text;
    this.el.toast.classList.remove('hidden');
    this._toastTimer = setTimeout(() => this.el.toast.classList.add('hidden'), dur);
  }

  showPause(v) { this.el.pauseModal.classList.toggle('hidden', !v); }

  showResult({ clear, stats }) {
    const m = this.el.resultModal;
    m.classList.remove('hidden');
    this.el.resultTitle.textContent = this.i.t(clear ? 'msg.stageClear' : 'msg.gameOver');
    this.el.resultTitle.style.color = clear ? '' : '#ff8d7d';
    this.el.resultEmblem.textContent = clear ? '★' : '☠';
    this.el.resultEmblem.style.color = clear ? '' : '#ff6b5d';
    this.el.btnNext.classList.toggle('hidden', !clear);
    this.el.btnRetry.classList.toggle('hidden', !!clear);
    this.el.resultStats.innerHTML = `
      <div class="stat"><b>${stats.time}</b><span>${this.i.t('stat.time')}</span></div>
      <div class="stat"><b>${stats.combo}</b><span>${this.i.t('stat.combo')}</span></div>
      <div class="stat"><b>${stats.tags}</b><span>${this.i.t('stat.tag')}</span></div>
      <div class="stat"><b>${stats.groggy}</b><span>${this.i.t('stat.groggy')}</span></div>`;
  }
  hideResult() { this.el.resultModal.classList.add('hidden'); }
}
