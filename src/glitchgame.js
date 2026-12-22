import { state, stories } from './story.js';
import { openDialogue, special } from './dialogue.js';
import { sfx } from './audio.js';

// Glitch's reboot game: press the colour he says... but he keeps changing his mind.
const GLITCH = { key: 'glitch', name: 'Glitch', file: '/glitch.png' };
const COLORS = [
  { id: 'RED', css: '#e53945' },
  { id: 'BLUE', css: '#3a86ff' },
  { id: 'GREEN', css: '#2ec27e' },
  { id: 'GOLD', css: '#f4b400' },
];
const ROUNDS = 3;

const style = document.createElement('style');
style.textContent = `
#glitchgame { position: fixed; inset: 0; z-index: 30; display: none; align-items: center;
  justify-content: center; background: rgba(0,10,20,.7); }
#glitchgame.open { display: flex; }
.gg { width: min(680px, 94vw); padding: 24px; border-radius: 20px; background: #06140d;
  border: 4px solid #2bff6a; box-shadow: 0 0 30px rgba(43,255,106,.35), inset 0 0 30px rgba(43,255,106,.12);
  font-family: 'Courier New', monospace; color: #7cff9b; text-align: center; animation: vmIn .3s; }
.gg h2 { margin: 0 0 6px; font-size: 26px; letter-spacing: 3px; text-shadow: 0 0 8px #2bff6a; }
.gg .round { opacity: .8; margin-bottom: 14px; }
.gg .say { display: flex; align-items: center; gap: 14px; text-align: left; min-height: 80px;
  background: rgba(43,255,106,.08); border-radius: 12px; padding: 10px 14px; margin-bottom: 18px; }
.gg .say img { width: 64px; height: 64px; object-fit: cover; object-position: top; border-radius: 10px; border: 2px solid #2bff6a; }
.gg .line { font: bold 22px 'Courier New', monospace; color: #e8fff0; }
.gg .line.err { color: #ff6b6b; animation: jitter .15s 4; }
@keyframes jitter { 50% { transform: translateX(4px) skewX(-6deg); } }
.gg .buttons { display: grid; grid-template-columns: repeat(2, 1fr); gap: 14px; }
.gg .buttons button { font: bold 24px 'Courier New', monospace; color: #fff; border: none; border-radius: 14px;
  padding: 22px 0; cursor: pointer; box-shadow: 0 5px 0 rgba(0,0,0,.45); transition: transform .08s; }
.gg .buttons button:active { transform: translateY(3px); box-shadow: 0 2px 0 rgba(0,0,0,.45); }
.gg .tip { margin-top: 12px; font-size: 13px; opacity: .7; }
`;
document.head.appendChild(style);

const wrap = document.createElement('div');
wrap.id = 'glitchgame';
wrap.innerHTML = `
  <div class="gg">
    <h2>CHRISTMAS SYSTEM REBOOT</h2>
    <div class="round" id="gg-round"></div>
    <div class="say"><img src="/glitch.png" alt=""><div class="line" id="gg-line"></div></div>
    <div class="buttons" id="gg-buttons"></div>
    <div class="tip">Press the colour Glitch says LAST · keys 1-4 · Esc to quit</div>
  </div>`;
document.body.appendChild(wrap);

const roundEl = wrap.querySelector('#gg-round');
const lineEl = wrap.querySelector('#gg-line');
const buttonsEl = wrap.querySelector('#gg-buttons');

let isOpen = false;
let round = 0;
let target = null;
let locked = false;
let timers = [];
let order = [...COLORS];

export const isGameOpen = () => isOpen;

const later = (ms, fn) => timers.push(setTimeout(fn, ms));
const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
const pickOther = (not) => COLORS.filter((c) => c.id !== not)[Math.floor(Math.random() * 3)].id;

function say(text, error = false) {
  lineEl.textContent = text;
  lineEl.className = `line${error ? ' err' : ''}`;
}

function drawButtons() {
  buttonsEl.innerHTML = order
    .map((c, i) => `<button data-c="${c.id}" style="background:${c.css}">${i + 1}. ${c.id}</button>`)
    .join('');
}

function nextRound() {
  clearTimers();
  locked = false;
  roundEl.textContent = `Reboot progress: ${round} / ${ROUNDS}`;
  // From round 2, the buttons glitch into new places
  if (round > 0) order = [...COLORS].sort(() => Math.random() - 0.5);
  drawButtons();

  target = COLORS[Math.floor(Math.random() * 4)].id;
  say(`Press ${target}!`);

  // Without the Frozen Snow Globe, Glitch changes his mind
  if (!state.items.includes('globe')) {
    if (Math.random() < 0.75) {
      later(900 + Math.random() * 700, () => {
        target = pickOther(target);
        sfx('error');
        say(`ERROR. ERROR. I meant ${target}!`, true);
        if (Math.random() < 0.4) {
          later(900 + Math.random() * 600, () => {
            target = pickOther(target);
            say(`Wait. No. ${target}. Definitely ${target}. Probably.`, true);
          });
        }
      });
    }
  }
}

function press(id) {
  if (!isOpen || locked) return;
  locked = true;
  clearTimers();
  if (id === target) {
    sfx('good');
    round += 1;
    if (round >= ROUNDS) {
      roundEl.textContent = `Reboot progress: ${ROUNDS} / ${ROUNDS}`;
      say('REBOOT COMPLETE! ...Everything is under control! For real this time!');
      later(1400, () => {
        closeGame();
        openDialogue(GLITCH, stories.glitch, 'rebootDone');
      });
    } else {
      say(['Correct! ...I think.', 'YES! The lights are blinking! Good blinking!'][round - 1]);
      later(1000, nextRound);
    }
  } else {
    sfx('error');
    say(`*fzzzt* WRONG! It was ${target}! Have you tried restarting the reindeer? From the start...`, true);
    round = 0;
    later(1700, nextRound);
  }
}

export function openGlitchGame() {
  isOpen = true;
  round = 0;
  order = [...COLORS];
  wrap.classList.add('open');
  nextRound();
}

function closeGame() {
  clearTimers();
  isOpen = false;
  wrap.classList.remove('open');
}

buttonsEl.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b) press(b.dataset.c);
});
window.addEventListener('keydown', (e) => {
  if (!isOpen) return;
  if (e.key === 'Escape') closeGame();
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= 4) press(order[n - 1].id);
});

special.GLITCH_GAME = openGlitchGame;