import { state } from './story.js';
import { sfx } from './audio.js';

// The final "You found Santa!" screen with the gift
const style = document.createElement('style');
style.textContent = `
#ending { position: fixed; inset: 0; z-index: 40; display: none; align-items: center; justify-content: center;
  background: radial-gradient(circle at 50% 40%, rgba(120,20,30,.85), rgba(10,5,10,.95)); overflow: hidden;
  font-family: Georgia, serif; color: #fff6e6; text-align: center; }
#ending.open { display: flex; animation: fadeIn 1.2s; }
@keyframes fadeIn { from { opacity: 0; } }
#ending .flake { position: absolute; top: -20px; color: #fff; opacity: .8; animation: fall linear infinite; }
@keyframes fall { to { transform: translateY(110vh) rotate(360deg); } }
#ending .panel { position: relative; max-width: 640px; padding: 20px; }
#ending h1 { font-size: 56px; margin: 0; color: #ffd166;
  text-shadow: 0 0 10px #ff9f1c, 0 0 30px #ff4d6d; }
#ending .sub { font-size: 24px; margin: 8px 0 22px; }
#ending .gift { font-size: 120px; cursor: pointer; display: inline-block; animation: wobble 1.4s infinite;
  user-select: none; }
@keyframes wobble { 0%, 100% { transform: rotate(0); } 25% { transform: rotate(-8deg) scale(1.05); } 75% { transform: rotate(8deg) scale(1.05); } }
#ending .gift.opened { animation: pop .5s forwards; }
@keyframes pop { 60% { transform: scale(1.4); } 100% { transform: scale(0); opacity: 0; } }
#ending .hint { opacity: .75; font-size: 16px; }
#ending .reveal { display: none; animation: fadeIn .8s; }
#ending .ticket { margin: 10px auto 18px; padding: 18px 22px; max-width: 480px; border-radius: 16px;
  background: linear-gradient(135deg, #ffe08a, #f4b400); color: #3a1a10; border: 3px dashed #8a5a0a;
  box-shadow: 0 10px 30px rgba(0,0,0,.5); font-size: 20px; }
#ending .ticket b { font-size: 26px; display: block; margin-bottom: 6px; }
#ending .merry { font-size: 40px; color: #ffd166; margin: 6px 0; }
#ending .stats { opacity: .85; font-size: 16px; margin: 10px 0 16px; }
#ending button { font: bold 18px Georgia, serif; color: #3a1a10; background: #ffd166; border: none;
  border-radius: 999px; padding: 10px 26px; cursor: pointer; box-shadow: 0 4px 0 #b07a12; }
#ending .credits { margin-top: 18px; font-size: 14px; opacity: .7; }
`;
document.head.appendChild(style);

const el = document.createElement('div');
el.id = 'ending';
el.innerHTML = `
  <div class="panel">
    <h1>You found Santa!</h1>
    <div class="sub">Your Christmas gift awaits.</div>
    <div class="gift" id="end-gift">🎁</div>
    <div class="hint" id="end-hint">Click the present to open it</div>
    <div class="reveal" id="end-reveal">
      <div class="ticket">
        <b>🎟️ THE GOLDEN TICKET</b>
        A lifetime stay at Hotel Hollyday.<br>
        <i>Whether you like it or not.</i>
      </div>
      <div class="merry">Merry Christmas!</div>
      <div class="stats" id="end-stats"></div>
      <button id="end-again">Check in again</button>
      <div class="credits">HOTEL HOLLYDAY · Made by Sani Maria for Slop and Drop 2026<br>Check in. Get lost. Find Santa. Receive your Christmas gift.</div>
    </div>
  </div>`;
document.body.appendChild(el);

// Falling snow
for (let i = 0; i < 40; i++) {
  const f = document.createElement('div');
  f.className = 'flake';
  f.textContent = '❄';
  f.style.left = `${Math.random() * 100}%`;
  f.style.fontSize = `${10 + Math.random() * 18}px`;
  f.style.animationDuration = `${6 + Math.random() * 8}s`;
  f.style.animationDelay = `${-Math.random() * 10}s`;
  el.appendChild(f);
}

el.querySelector('#end-gift').onclick = (e) => {
  e.target.classList.add('opened');
  sfx('sparkle');
  el.querySelector('#end-hint').style.display = 'none';
  setTimeout(() => {
    e.target.style.display = 'none';
    el.querySelector('#end-reveal').style.display = 'block';
  }, 500);
};
el.querySelector('#end-again').onclick = () => window.location.reload();

export function showEnding() {
  const items = state.items.length;
  const chicken = state.flags.hatCoin ? ' · Frosty still wants his hat back' : '';
  el.querySelector('#end-stats').textContent = `Coins left: ${state.coins} · Items collected: ${items}${chicken}`;
  el.classList.add('open');
}