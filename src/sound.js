// Short envelopes instead of decoded audio loops. No audio graph until a gesture.
const cues = {
  sync: [880, 1319, 1760], tap: [570, 740], start: [392, 494, 587, 784], place: [330, 555],
  no: [175, 130], arrival: [660, 880], miss: [290, 230, 160],
  run: [262, 392, 523], finish: [523, 659, 784, 1047], rest: [440, 554, 659],
  focus: [523, 784, 1047, 1319], split: [900, 450, 900],
  clear: [523, 659, 784, 1047, 784, 988, 1175, 1568], lose: [494, 440, 392, 330, 294, 247]
};
let ctx, timer, beat = 0;
export function unlock() {
  try {
    ctx ||= new AudioContext();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  } catch { /* Audio is optional. */ }
}

function note(freq, time, length, level, wave) {
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = wave;
  osc.frequency.value = freq;
  osc.connect(gain).connect(ctx.destination);
  gain.gain.setValueAtTime(0, time);
  gain.gain.linearRampToValueAtTime(level, time + .008);
  gain.gain.exponentialRampToValueAtTime(.0001, time + length);
  osc.start(time);
  osc.stop(time + length + .01);
}

export function sound(key) {
  if (!ctx || !cues[key] || document.hidden) return;
  const step = key === 'tap' ? .028 : key === 'clear' || key === 'lose' ? .13 : .068;
  cues[key].forEach((f, i) => note(f, ctx.currentTime + i * step, step * 2, .045, 'square'));
}

// An original arpeggio. Only schedule one beat ahead.
export function music(on) {
  if (!on || !ctx) { clearInterval(timer); timer = 0; return; }
  if (timer) return;
  const chords = [[130.81, 329.63, 392, 493.88], [110, 261.63, 329.63, 392],
    [87.31, 220, 261.63, 329.63], [98, 246.94, 293.66, 440]];
  timer = setInterval(() => {
    const chord = chords[Math.floor(beat / 8) % 4];
    if (beat % 4 === 0) note(chord[0], ctx.currentTime, 1, .075, 'sine');
    const i = [1,2,3,2,1,3,2,0,1,3,2,3,2,1,3,0][beat % 16];
    if (i) note(chord[i] * (beat % 7 === 0 ? 2 : 1), ctx.currentTime, .55, .038, 'triangle');
    beat++;
  }, 260);
}
