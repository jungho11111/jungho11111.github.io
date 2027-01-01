/* =====================================================================
   묵금록 · INK & GOLD — procedural WebAudio SFX (no assets)
   ===================================================================== */
'use strict';

const SFX = (() => {
  let ctx = null, master = null, noiseBuf = null;
  let enabled = true;

  function ensure() {
    if (ctx) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.55;
      master.connect(ctx.destination);
      const len = ctx.sampleRate * 1.2;
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      return true;
    } catch (e) { ctx = null; return false; }
  }

  function unlock() {
    if (!ensure()) return;
    if (ctx.state === 'suspended') ctx.resume();
  }

  function ok() { return enabled && ctx && ctx.state === 'running'; }

  function tone(freq, dur, opt = {}) {
    if (!ok()) return;
    const t0 = ctx.currentTime + (opt.delay || 0);
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = opt.type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    if (opt.to) o.frequency.exponentialRampToValueAtTime(Math.max(20, opt.to), t0 + dur);
    const v = opt.vol == null ? 0.2 : opt.vol;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(v, t0 + (opt.atk || 0.008));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    let node = o;
    if (opt.lp) {
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = opt.lp;
      o.connect(f); node = f;
    }
    node.connect(g); g.connect(master);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }

  function noise(dur, opt = {}) {
    if (!ok()) return;
    const t0 = ctx.currentTime + (opt.delay || 0);
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = opt.type || 'bandpass';
    f.frequency.setValueAtTime(opt.freq || 1200, t0);
    if (opt.to) f.frequency.exponentialRampToValueAtTime(Math.max(40, opt.to), t0 + dur);
    f.Q.value = opt.q || 0.9;
    const g = ctx.createGain();
    const v = opt.vol == null ? 0.25 : opt.vol;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(v, t0 + (opt.atk || 0.012));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t0, Math.random() * 0.5); src.stop(t0 + dur + 0.05);
  }

  const api = {
    unlock,
    setEnabled(v) { enabled = !!v; },
    isEnabled() { return enabled; },
    click() { tone(880, 0.06, { type: 'triangle', to: 520, vol: 0.12 }); noise(0.03, { freq: 3000, vol: 0.05 }); },
    open() { tone(420, 0.14, { type: 'triangle', to: 980, vol: 0.12 }); noise(0.16, { freq: 600, to: 3200, vol: 0.1 }); },
    close() { tone(700, 0.12, { type: 'triangle', to: 300, vol: 0.1 }); },
    deny() { tone(180, 0.16, { type: 'square', to: 120, vol: 0.08, lp: 900 }); },
    slash() { noise(0.16, { freq: 2600, to: 380, vol: 0.3, q: 1.2 }); tone(220, 0.1, { type: 'triangle', to: 70, vol: 0.16 }); },
    hit() { noise(0.09, { freq: 1500, to: 400, vol: 0.22 }); tone(140, 0.09, { type: 'sine', to: 60, vol: 0.18 }); },
    crit() {
      noise(0.14, { freq: 3400, to: 900, vol: 0.3, q: 1.5 });
      tone(1760, 0.22, { type: 'triangle', to: 880, vol: 0.16 });
      tone(120, 0.2, { type: 'sine', to: 50, vol: 0.24 });
    },
    ice() {
      [1320, 1760, 2090, 2640, 3136].forEach((f, i) => tone(f, 0.3, { type: 'sine', vol: 0.1, delay: i * 0.05 }));
      noise(0.4, { freq: 5200, to: 1400, vol: 0.16, type: 'highpass' });
    },
    fire() {
      noise(0.5, { freq: 240, to: 1300, vol: 0.34, type: 'lowpass', q: 0.6 });
      tone(90, 0.4, { type: 'sawtooth', to: 60, vol: 0.14, lp: 700 });
    },
    lightning() {
      noise(0.09, { freq: 4200, vol: 0.4, q: 0.6 });
      noise(0.5, { freq: 180, to: 60, vol: 0.36, type: 'lowpass' });
      tone(70, 0.5, { type: 'sawtooth', to: 40, vol: 0.16, lp: 300 });
    },
    scythe() {
      noise(0.4, { freq: 500, to: 160, vol: 0.3, type: 'bandpass', q: 2.2 });
      tone(160, 0.45, { type: 'sawtooth', to: 70, vol: 0.12, lp: 600 });
    },
    swordRain() {
      tone(1568, 0.5, { type: 'triangle', vol: 0.1 });
      tone(2093, 0.5, { type: 'triangle', vol: 0.08, delay: 0.03 });
      for (let i = 0; i < 5; i++) {
        noise(0.2, { freq: 3200 - i * 300, to: 500, vol: 0.22, delay: i * 0.09 });
        tone(2600 - i * 160, 0.2, { type: 'sine', to: 1200, vol: 0.08, delay: i * 0.09 });
      }
    },
    ult() {
      const t = 0;
      [220, 277.2, 329.6, 440].forEach((f, i) => {
        tone(f, 0.5, { type: 'sawtooth', vol: 0.1, lp: 2400, delay: t + i * 0.02 });
        tone(f * 2, 0.45, { type: 'triangle', vol: 0.06, delay: t + i * 0.02 });
      });
      noise(0.55, { freq: 900, to: 5200, vol: 0.16, type: 'bandpass', q: 0.7 });
      tone(110, 0.6, { type: 'sine', to: 55, vol: 0.2 });
    },
    enhance() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, { type: 'triangle', vol: 0.12, delay: i * 0.06 }));
      noise(0.3, { freq: 4200, to: 6800, vol: 0.06, type: 'highpass', delay: 0.05 });
    },
    summon() {
      [392, 523, 659, 784, 988].forEach((f, i) => tone(f, 0.35, { type: 'sine', vol: 0.1, delay: i * 0.05 }));
      noise(0.6, { freq: 2400, to: 6400, vol: 0.08, type: 'bandpass', q: 0.6 });
    },
    victory() {
      const seq = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      seq.forEach((f, i) => { tone(f, 0.5, { type: 'triangle', vol: 0.16, delay: i * 0.11 }); tone(f / 2, 0.5, { type: 'sawtooth', vol: 0.05, lp: 1600, delay: i * 0.11 }); });
      noise(0.8, { freq: 5000, vol: 0.06, type: 'highpass', delay: 0.1 });
    },
    defeat() {
      [392, 349.2, 293.7, 220].forEach((f, i) => tone(f, 0.55, { type: 'sawtooth', vol: 0.1, lp: 900, delay: i * 0.16 }));
    },
    whoosh() { noise(0.22, { freq: 700, to: 2600, vol: 0.16, q: 0.8 }); }
  };
  return api;
})();
