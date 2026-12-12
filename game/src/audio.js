// Tiny WebAudio cues, synthesised in code. No audio files, no network.
let ctx = null;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type = "sine", gain = 0.08, slideTo = null) {
  const ac = ensureCtx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

export const sfx = {
  card: () => tone(620, 0.09, "triangle", 0.06, 880),
  hit: () => tone(180, 0.14, "square", 0.05, 90),
  block: () => tone(320, 0.12, "sine", 0.07, 240),
  hurt: () => tone(420, 0.18, "sawtooth", 0.05, 210),
  win: () => { tone(523, 0.16); setTimeout(() => tone(659, 0.16), 120); setTimeout(() => tone(784, 0.24), 240); },
  lose: () => tone(392, 0.4, "triangle", 0.07, 196),
  click: () => tone(760, 0.05, "triangle", 0.04),
  splash: () => tone(900, 0.2, "sine", 0.05, 300),
};
