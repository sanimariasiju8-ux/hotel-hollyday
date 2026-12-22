import { state } from './story.js';
import { updateCoins } from './dialogue.js';

// The opening title screen: "HOTEL HOLLYDAY", Check In, and a floor menu

const style = document.createElement('style');
style.textContent = `
#title { position: fixed; inset: 0; z-index: 36; display: none; flex-direction: column; align-items: center;
  justify-content: center; font-family: Georgia, serif; color: #fff6e6; text-align: center;
  background: linear-gradient(180deg, rgba(10,8,30,.15) 0%, rgba(10,8,30,.05) 45%, rgba(10,4,6,.75) 100%); }
#title.open { display: flex; animation: tIn 1.2s; }
@keyframes tIn { from { opacity: 0; } }
#title h1 { margin: 0; font-size: clamp(46px, 8vw, 96px); letter-spacing: 4px; color: #ffe08a;
  text-shadow: 0 0 12px #ff9f1c, 0 0 32px #ff4d6d, 0 6px 0 #7a1020; animation: glow 3s infinite; }
@keyframes glow { 50% { text-shadow: 0 0 20px #ffd166, 0 0 48px #ff4d6d, 0 6px 0 #7a1020; } }
#title .tag { font-size: clamp(16px, 2.2vw, 22px); font-style: italic; margin: 6px 0 26px;
  text-shadow: 0 2px 8px #000; }
#title .start { font: bold 26px Georgia, serif; color: #3a1a10; background: #ffd166; border: none; border-radius: 999px;
  padding: 14px 44px; cursor: pointer; box-shadow: 0 6px 0 #b07a12, 0 0 30px rgba(255,209,102,.6);
  animation: bob 1.6s infinite; }
@keyframes bob { 50% { transform: translateY(-4px); } }
#title .start:active { transform: translateY(3px); box-shadow: 0 2px 0 #b07a12; }
#title .floors-btn { margin-top: 16px; font: 17px Georgia, serif; color: #fff6e6; background: rgba(26,15,10,.7);
  border: 1px solid #d9a441; border-radius: 999px; padding: 8px 22px; cursor: pointer; }
#title .floors { display: none; gap: 14px; margin-top: 18px; flex-wrap: wrap; justify-content: center; }
#title .floors.show { display: flex; animation: tIn .4s; }
#title .floor { width: 190px; border-radius: 14px; overflow: hidden; cursor: pointer; background: rgba(26,15,10,.9);
  border: 2px solid #d9a441; transition: transform .15s; }
#title .floor:hover { transform: translateY(-4px) scale(1.03); }
#title .floor img { width: 100%; height: 106px; object-fit: cover; display: block; }
#title .floor div { padding: 8px; font-size: 15px; }
#title .floor small { display: block; opacity: .75; font-size: 12px; }
#title .how { margin-top: 18px; font-size: 14px; opacity: .85; text-shadow: 0 2px 6px #000; }
#title .credits { position: absolute; bottom: 12px; font-size: 13px; opacity: .7; }
`;
document.head.appendChild(style);

const el = document.createElement('div');
el.id = 'title';
el.innerHTML = `
  <h1>HOTEL HOLLYDAY</h1>
  <div class="tag">Check in. Get lost. Find Santa. Receive your Christmas gift.</div>
  <button class="start" id="t-start">🛎️ Check In</button>
  <button class="floors-btn" id="t-floors">Choose a floor</button>
  <div class="floors" id="t-list">
    <div class="floor" data-go="Lobby"><img src="/lobby.png" alt=""><div>Floor 1<small>The Frozen Lobby</small></div></div>
    <div class="floor" data-go="Kitchen"><img src="/kitchen.png" alt=""><div>Floor 2<small>Santa's Kitchen</small></div></div>
    <div class="floor" data-go="NorthPole"><img src="/northpole.png" alt=""><div>Floor 3<small>The North Pole</small></div></div>
  </div>
  <div class="how">Move: W A S D or arrow keys · Talk / use: E · Next line: Space · Press Enter to check in</div>
  <div class="credits">Made by Sani Maria for Slop and Drop 2026 · Built with the help of AI</div>`;
document.body.appendChild(el);

let open = false;
let onPick = null;
export const isTitleOpen = () => open;

// Jumping to a later floor: give the player what they'd have by then
function prepare(sceneKey) {
  const f = state.flags;
  if (sceneKey === 'Kitchen' || sceneKey === 'NorthPole') {
    Object.assign(f, {
      met_merry: true, met_frosty: true, met_jingle: true, jingleCoins: true, spiritJoke: true,
      foundKey: true, clue1: true, elevatorOpen: true,
    });
    state.items = ['reindeer'];
    state.coins = 25;
  }
  if (sceneKey === 'NorthPole') {
    Object.assign(f, {
      met_peppermint: true, met_ginger: true, met_fridgey: true, nameDone: true, gingerTrust: true,
      readPage: true, gaveCherry: true, fridgeOpen: true, puddingDone: true, northOpen: true, clue2: true,
      kitchenCoins: true,
    });
    state.items = ['reindeer', 'page', 'pudding'];
  }
  updateCoins();
}

function go(sceneKey) {
  if (!open) return;
  open = false;
  el.classList.remove('open');
  document.getElementById('hud').style.display = '';
  prepare(sceneKey);
  if (onPick) onPick(sceneKey);
}

export function showTitle(pick) {
  onPick = pick;
  open = true;
  document.getElementById('hud').style.display = 'none';
  el.classList.add('open');
}

el.querySelector('#t-start').onclick = () => go('Lobby');
el.querySelector('#t-floors').onclick = () => el.querySelector('#t-list').classList.toggle('show');
el.querySelectorAll('.floor').forEach((card) => { card.onclick = () => go(card.dataset.go); });
window.addEventListener('keydown', (e) => {
  if (open && e.key === 'Enter') go('Lobby');
});