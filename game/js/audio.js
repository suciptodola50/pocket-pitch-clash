// audio.js - tiny WebAudio sounds made from code, with mute
const Sound = (() => {
  let ctx = null;
  let muted = false;
  function ensure() {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; } }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, vol, slide) {
    if (muted) return;
    const ac = ensure(); if (!ac) return;
    const o = ac.createOscillator(); const g = ac.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, ac.currentTime);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, ac.currentTime + dur);
    g.gain.setValueAtTime(vol || 0.12, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + dur);
  }
  function noise(dur, vol) {
    if (muted) return;
    const ac = ensure(); if (!ac) return;
    const len = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource(); src.buffer = buf;
    const g = ac.createGain(); g.gain.value = vol;
    src.connect(g); g.connect(ac.destination); src.start();
  }
  return {
    get muted() { return muted; },
    toggleMute() { muted = !muted; return muted; },
    setMuted(v) { muted = !!v; },
    kick() { tone(140, 0.09, 'square', 0.10, 70); },
    whistle() { tone(2200, 0.28, 'sine', 0.14, 2400); setTimeout(() => tone(2200, 0.18, 'sine', 0.10), 120); },
    cheer() { noise(0.9, 0.20); tone(523, 0.35, 'triangle', 0.08); setTimeout(() => tone(659, 0.4, 'triangle', 0.08), 140); },
    ooh() { tone(320, 0.35, 'sawtooth', 0.06, 180); },
    click() { tone(700, 0.06, 'sine', 0.08); },
  };
})();
