// Music and sound effects, all made with code (no audio files needed).
// The music is "Jingle Bells" (1857, free to use by anyone).

let ctx = null;
let master = null;
let musicGain = null;
let sfxGain = null;
let musicBuffer = null;
let musicSource = null;

const prefs = { musicOn: true, musicVolume: 0.5, sfxOn: true };

function setup() {
  if (ctx) return;
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain();
  master.connect(ctx.destination);
  musicGain = ctx.createGain();
  musicGain.gain.value = prefs.musicVolume * 0.35;
  musicGain.connect(master);
  sfxGain = ctx.createGain();
  sfxGain.gain.value = 0.5;
  sfxGain.connect(master);
}

// ---------- Build the Jingle Bells loop once ----------
const N = {
  C3: 130.81, F3: 174.61, G3: 196.0,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99,
};
// [note, beats]
const MELODY = [
  ['E5', 1], ['E5', 1], ['E5', 2], ['E5', 1], ['E5', 1], ['E5', 2],
  ['E5', 1], ['G5', 1], ['C5', 1.5], ['D5', 0.5], ['E5', 4],
  ['F5', 1], ['F5', 1], ['F5', 1.5], ['F5', 0.5], ['F5', 1], ['E5', 1], ['E5', 1], ['E5', 0.5], ['E5', 0.5],
  ['E5', 1], ['D5', 1], ['D5', 1], ['E5', 1], ['D5', 2], ['G5', 2],
  ['E5', 1], ['E5', 1], ['E5', 2], ['E5', 1], ['E5', 1], ['E5', 2],
  ['E5', 1], ['G5', 1], ['C5', 1.5], ['D5', 0.5], ['E5', 4],
  ['F5', 1], ['F5', 1], ['F5', 1.5], ['F5', 0.5], ['F5', 1], ['E5', 1], ['E5', 1], ['E5', 0.5], ['E5', 0.5],
  ['G5', 1], ['G5', 1], ['F5', 1], ['D5', 1], ['C5', 4],
];
const BASS = ['C3', 'C3', 'C3', 'C3', 'F3', 'C3', 'G3', 'G3', 'C3', 'C3', 'C3', 'C3', 'F3', 'C3', 'G3', 'C3'];
const BEAT = 0.3; // seconds per beat

function bell(c, t, freq, vol, length = 0.9) {
  [[1, 1], [2.01, 0.35], [3.98, 0.12]].forEach(([mult, amt]) => {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'sine';
    o.frequency.value = freq * mult;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol * amt, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + length);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + length + 0.05);
  });
}

function pluck(c, t, freq, vol, length) {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = 'triangle';
  o.frequency.value = freq;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + length);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + length + 0.05);
}

function sleighBells(c, t, vol, noise) {
  const src = c.createBufferSource();
  src.buffer = noise;
  const hp = c.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 7000;
  const g = c.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
  src.connect(hp).connect(g).connect(c.destination);
  src.start(t);
  src.stop(t + 0.15);
}

async function buildMusic() {
  const beats = MELODY.reduce((sum, [, b]) => sum + b, 0); // 64 beats
  const length = beats * BEAT;
  const rate = 44100;
  const c = new OfflineAudioContext(1, Math.ceil(length * rate), rate);

  const noise = c.createBuffer(1, rate * 0.2, rate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

  let t = 0;
  MELODY.forEach(([note, b]) => {
    bell(c, t, N[note], 0.22, Math.min(1.2, b * BEAT + 0.4));
    t += b * BEAT;
  });
  BASS.forEach((note, bar) => {
    const t0 = bar * 4 * BEAT;
    pluck(c, t0, N[note], 0.18, 2 * BEAT);
    pluck(c, t0 + 2 * BEAT, N[note] * 1.5, 0.12, 2 * BEAT);
  });
  for (let b = 0; b < beats * 2; b++) {
    sleighBells(c, b * BEAT / 2, b % 2 === 0 ? 0.08 : 0.04, noise);
  }
  return c.startRendering();
}

export async function startMusic() {
  setup();
  if (ctx.state === 'suspended') await ctx.resume();
  if (!prefs.musicOn || musicSource) return;
  if (!musicBuffer) musicBuffer = await buildMusic();
  if (!prefs.musicOn || musicSource) return;
  musicSource = ctx.createBufferSource();
  musicSource.buffer = musicBuffer;
  musicSource.loop = true;
  musicSource.connect(musicGain);
  musicSource.start();
}

function stopMusic() {
  if (musicSource) {
    musicSource.stop();
    musicSource = null;
  }
}

export function setMusicOn(on) {
  prefs.musicOn = on;
  if (on) startMusic();
  else stopMusic();
}

export function setMusicVolume(v) {
  prefs.musicVolume = v;
  if (musicGain) musicGain.gain.value = v * 0.35;
}

export function setSfxOn(on) {
  prefs.sfxOn = on;
}

// ---------- Sound effects ----------
function tone(freq, start, length, type = 'sine', vol = 0.3, slideTo = null) {
  const t = ctx.currentTime + start;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + length);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + length);
  o.connect(g).connect(sfxGain);
  o.start(t);
  o.stop(t + length + 0.05);
}

const SOUNDS = {
  click: () => tone(880, 0, 0.06, 'triangle', 0.15),
  coin: () => { tone(988, 0, 0.08, 'square', 0.12); tone(1319, 0.08, 0.25, 'square', 0.12); },
  spend: () => tone(660, 0, 0.12, 'triangle', 0.15, 440),
  buy: () => { tone(180, 0, 0.12, 'square', 0.2, 90); tone(120, 0.12, 0.18, 'square', 0.2, 60); tone(1200, 0.32, 0.2, 'sine', 0.15); },
  error: () => { tone(160, 0, 0.18, 'sawtooth', 0.15); tone(120, 0.18, 0.25, 'sawtooth', 0.15); },
  good: () => { tone(660, 0, 0.1, 'sine', 0.2); tone(880, 0.1, 0.1, 'sine', 0.2); tone(1320, 0.2, 0.3, 'sine', 0.2); },
  door: () => { tone(220, 0, 0.6, 'sine', 0.2, 440); tone(1760, 0.5, 0.5, 'sine', 0.12); },
  sparkle: () => { [1319, 1568, 1976, 2637, 3136].forEach((f, i) => tone(f, i * 0.07, 0.4, 'sine', 0.12)); },
  item: () => { tone(784, 0, 0.12, 'sine', 0.2); tone(1047, 0.12, 0.12, 'sine', 0.2); tone(1568, 0.24, 0.4, 'sine', 0.2); },
};

export function sfx(name) {
  if (!prefs.sfxOn || !SOUNDS[name]) return;
  setup();
  if (ctx.state === 'suspended') ctx.resume();
  SOUNDS[name]();
}

// Browsers only allow sound after the player clicks or presses a key
const unlock = () => {
  startMusic();
  window.removeEventListener('pointerdown', unlock);
  window.removeEventListener('keydown', unlock);
};
window.addEventListener('pointerdown', unlock);
window.addEventListener('keydown', unlock);

export function initAudio(saved) {
  Object.assign(prefs, saved);
}