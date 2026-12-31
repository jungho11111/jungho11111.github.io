// PROJECT MONTAG — procedural WebAudio SFX (no external audio files)
// AudioContext is created lazily on the first user gesture (unlock()).
export class SFX {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.enabled = true;
    this.noiseBuf = null;
  }

  get ready() { return !!this.ctx; }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try { this.ctx = new AC(); } catch (e) { return; }
      this.master = this.ctx.createGain();
      this.master.gain.value = this.enabled ? 0.5 : 0;
      this.master.connect(this.ctx.destination);
      const len = Math.floor(this.ctx.sampleRate * 1.0);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.noiseBuf = buf;
    } else if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setEnabled(v) {
    this.enabled = !!v;
    if (this.master) this.master.gain.value = this.enabled ? 0.5 : 0;
  }

  _tone({ freq = 440, to = null, dur = 0.12, type = 'sine', vol = 0.3, delay = 0, attack = 0.005 }) {
    if (!this.ctx || !this.enabled) return;
    const t0 = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(Math.max(20, freq), t0);
    if (to != null) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(this.master);
    o.start(t0); o.stop(t0 + dur + 0.02);
  }

  _noise({ dur = 0.12, type = 'bandpass', freq = 1200, to = null, q = 1.0, vol = 0.25, delay = 0 }) {
    if (!this.ctx || !this.enabled || !this.noiseBuf) return;
    const t0 = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;
    const f = this.ctx.createBiquadFilter();
    f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(freq, t0);
    if (to != null) f.frequency.exponentialRampToValueAtTime(Math.max(20, to), t0 + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(this.master);
    src.start(t0); src.stop(t0 + dur + 0.03);
  }

  play(name, opt = {}) {
    if (!this.ctx || !this.enabled) return;
    const vol = opt.vol == null ? 1 : opt.vol;
    switch (name) {
      case 'click':
        this._tone({ freq: 660, to: 880, dur: 0.06, type: 'triangle', vol: 0.18 * vol });
        break;
      case 'uiBack':
        this._tone({ freq: 520, to: 360, dur: 0.08, type: 'triangle', vol: 0.16 * vol });
        break;
      case 'swing':
        this._noise({ dur: 0.14, type: 'bandpass', freq: 2200, to: 500, q: 1.4, vol: 0.28 * vol });
        break;
      case 'hit':
        this._tone({ freq: 170, to: 55, dur: 0.12, type: 'sine', vol: 0.5 * vol });
        this._noise({ dur: 0.06, type: 'highpass', freq: 2600, q: 0.7, vol: 0.22 * vol });
        break;
      case 'crit':
        this._tone({ freq: 220, to: 60, dur: 0.16, type: 'square', vol: 0.3 * vol });
        this._tone({ freq: 1320, to: 1760, dur: 0.18, type: 'triangle', vol: 0.2 * vol });
        this._noise({ dur: 0.05, type: 'highpass', freq: 3200, q: 0.8, vol: 0.25 * vol });
        break;
      case 'arrow':
        this._noise({ dur: 0.09, type: 'highpass', freq: 3600, q: 0.8, vol: 0.2 * vol });
        this._tone({ freq: 900, to: 1500, dur: 0.07, type: 'triangle', vol: 0.1 * vol });
        break;
      case 'fire':
        this._noise({ dur: 0.35, type: 'lowpass', freq: 380, to: 1400, q: 0.8, vol: 0.4 * vol });
        this._tone({ freq: 130, to: 48, dur: 0.3, type: 'sawtooth', vol: 0.2 * vol });
        break;
      case 'frost':
        this._tone({ freq: 1480, to: 2350, dur: 0.28, type: 'triangle', vol: 0.18 * vol });
        this._tone({ freq: 990, to: 1480, dur: 0.3, type: 'sine', vol: 0.16 * vol, delay: 0.03 });
        this._noise({ dur: 0.3, type: 'highpass', freq: 4200, q: 0.6, vol: 0.16 * vol });
        break;
      case 'dash':
        this._noise({ dur: 0.2, type: 'bandpass', freq: 500, to: 2600, q: 1.1, vol: 0.32 * vol });
        break;
      case 'whirl':
        this._noise({ dur: 0.34, type: 'bandpass', freq: 900, to: 1800, q: 0.9, vol: 0.3 * vol });
        this._noise({ dur: 0.34, type: 'bandpass', freq: 1500, to: 700, q: 0.9, vol: 0.24 * vol, delay: 0.2 });
        break;
      case 'tag':
        [523, 659, 784, 1046].forEach((f, i) => this._tone({ freq: f, to: f * 1.02, dur: 0.12, type: 'triangle', vol: 0.22 * vol, delay: i * 0.055 }));
        this._noise({ dur: 0.25, type: 'highpass', freq: 3200, q: 0.7, vol: 0.14 * vol });
        break;
      case 'tagCombo':
        [659, 830, 988, 1318, 1568].forEach((f, i) => this._tone({ freq: f, dur: 0.15, type: 'triangle', vol: 0.24 * vol, delay: i * 0.05 }));
        break;
      case 'justDodge':
        this._tone({ freq: 1046, to: 1568, dur: 0.22, type: 'triangle', vol: 0.24 * vol });
        this._tone({ freq: 1568, to: 2093, dur: 0.26, type: 'sine', vol: 0.18 * vol, delay: 0.07 });
        break;
      case 'dodge':
        this._noise({ dur: 0.14, type: 'bandpass', freq: 700, to: 1600, q: 1.2, vol: 0.2 * vol });
        break;
      case 'telegraph':
        this._tone({ freq: 74, to: 56, dur: 0.34, type: 'sawtooth', vol: 0.22 * vol });
        break;
      case 'slam':
        this._tone({ freq: 95, to: 30, dur: 0.55, type: 'sine', vol: 0.6 * vol });
        this._noise({ dur: 0.4, type: 'lowpass', freq: 260, to: 80, q: 0.7, vol: 0.45 * vol });
        break;
      case 'groggy':
        [880, 660, 440, 330].forEach((f, i) => this._tone({ freq: f, to: f * 0.94, dur: 0.16, type: 'triangle', vol: 0.22 * vol, delay: i * 0.07 }));
        break;
      case 'bossDown':
        this._tone({ freq: 180, to: 40, dur: 0.9, type: 'sawtooth', vol: 0.3 * vol });
        this._noise({ dur: 0.8, type: 'lowpass', freq: 500, to: 60, q: 0.6, vol: 0.4 * vol });
        break;
      case 'heroDown':
        this._tone({ freq: 340, to: 120, dur: 0.4, type: 'triangle', vol: 0.26 * vol });
        break;
      case 'victory':
        [523, 659, 784, 1046, 1318].forEach((f, i) => this._tone({ freq: f, dur: 0.26, type: 'triangle', vol: 0.24 * vol, delay: i * 0.09 }));
        break;
      case 'defeat':
        [392, 330, 262, 196].forEach((f, i) => this._tone({ freq: f, dur: 0.34, type: 'triangle', vol: 0.24 * vol, delay: i * 0.16 }));
        break;
      case 'heal':
        this._tone({ freq: 740, to: 1100, dur: 0.22, type: 'sine', vol: 0.16 * vol });
        break;
      case 'wave':
        this._tone({ freq: 392, dur: 0.18, type: 'triangle', vol: 0.2 * vol });
        this._tone({ freq: 587, dur: 0.24, type: 'triangle', vol: 0.2 * vol, delay: 0.12 });
        break;
      default:
        break;
    }
  }
}
