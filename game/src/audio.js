// Emberfall Duel — tiny synthesized sound effects (WebAudio, no audio files, no network).

let ctx = null;
function audio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, slideTo = null, delay = 0) {
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  draw: () => tone(620, 0.09, 'triangle', 0.05, 880),
  play: () => { tone(220, 0.14, 'triangle', 0.1, 330); tone(440, 0.1, 'sine', 0.05, null, 0.05); },
  spell: () => tone(880, 0.28, 'sine', 0.07, 220),
  attack: () => tone(160, 0.16, 'sawtooth', 0.06, 70),
  hurt: () => tone(110, 0.2, 'square', 0.05, 60),
  death: () => tone(320, 0.35, 'triangle', 0.07, 60),
  turn: () => tone(523, 0.12, 'triangle', 0.06, 784),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.32, 'triangle', 0.09, null, i * 0.13)),
  loss: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.36, 'triangle', 0.09, null, i * 0.16)),
};
