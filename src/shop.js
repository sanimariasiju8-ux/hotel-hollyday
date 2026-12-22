import { state, stories } from './story.js';
import { openDialogue, special, updateCoins } from './dialogue.js';
import { sfx } from './audio.js';

// The machine, as a "character" for the dialogue box
export const MACHINE = { key: 'machine', name: 'Christmas Mistake Machine', file: '/machine.png' };

const FRIDGE = { key: 'fridgey', name: 'Fridgey', file: '/fridgey.png' };
const TERMINAL = { key: 'terminal', name: 'Supply Terminal', file: '/glitch.png' };

// Each shop: who reacts in the dialogue box, which story, the look, and what's for sale.
// "node" = which line in story.js plays when you buy it.
const SHOPS = {
  lobby: {
    npc: MACHINE,
    story: 'machine',
    theme: '',
    title: 'THE CHRISTMAS<br>MISTAKE MACHINE',
    talk: '💬 Talk to the machine',
    items: [
      { id: 'potato', node: 'potato', icon: '🥔', name: 'Talking Potato', price: 5, desc: 'Gives hints. And attitude.' },
      { id: 'chicken', node: 'chicken', icon: '🐔', name: 'Screaming Chicken', price: 5, desc: 'Do NOT buy near snowmen.' },
      { id: 'glitter', node: 'glitter', icon: '✨', name: 'Glitter Bomb', price: 5, desc: 'Festive. Messy. Regrettable.' },
      { id: 'reindeer', node: 'reindeer', icon: '🦌', name: 'Pocket Reindeer', price: 20, desc: 'Sniffs out hidden things. And you.', unique: true },
      { id: 'gift', node: 'present', icon: '🎁', name: 'Mystery Gift', price: 10, desc: 'Could be anything. Legally.' },
    ],
    greetings: [
      'WELCOME, VALUED CUSTOMER.',
      'ALL SALES ARE FINAL. ALL MISTAKES ARE YOURS.',
      'PLEASE SELECT A PRODUCT. OR A LIFE CHOICE.',
      'NOW 40% LESS HAUNTED.',
      'JINGLE, IF THAT IS YOU, I AM CALLING SECURITY.',
      'I SEE YOU. I ALWAYS SEE YOU. PLEASE BUY SOMETHING.',
    ],
    poor: [
      'INSUFFICIENT COINS. HAVE YOU TRIED BEING RICHER?',
      'INSUFFICIENT COINS. JINGLE ALWAYS SEEMS TO HAVE COINS. SUSPICIOUSLY.',
    ],
    owned: 'OUT OF STOCK. YOU ALREADY HAVE THE ONLY ONE. HE MISSES ME.',
  },
  fridge: {
    npc: FRIDGE,
    story: 'fridgey',
    theme: 'fridge',
    title: "FRIDGEY'S<br>FRIDGE OF CHAOS",
    talk: '💬 Talk to Fridgey',
    items: [
      { id: 'joke', node: 'joke', icon: '🧊', name: 'Frozen Joke', price: 5, desc: 'Guaranteed to crack something.' },
      { id: 'snowball', node: 'snowball', icon: '🌶️', name: 'Spicy Snowball', price: 5, desc: 'Hot. Cold. Thrown.' },
      { id: 'leftovers', node: 'leftovers', icon: '🥡', name: 'Mystery Leftovers', price: 5, desc: 'Best before: unknown.' },
      { id: 'gingerbread', node: 'gingerbread', icon: '🍪', name: 'Talking Gingerbread', price: 5, desc: 'Gives hints. Upsets Ginger.' },
      { id: 'disguise', node: 'disguise', icon: '🧝', name: 'Elf Disguise', price: 10, desc: 'Become staff. Regret it.', unique: true },
    ],
    greetings: [
      "Hey. Don't let the cold air out. Actually, do. I don't care.",
      "Welcome to the fridge. Everything is chill. Especially me.",
      'Today\'s special: whatever is growing in the back.',
      'Peppermint says I have no job. Yet here I am. Selling things. Working.',
    ],
    poor: [
      "You're broke. That's not cool. And I would know.",
      'No coins? Ask me for some. I might be in a generous temperature.',
    ],
    owned: "You already have one. I'm a fridge, not a factory.",
  },
  north: {
    npc: TERMINAL,
    story: 'supply',
    theme: 'ice',
    title: 'NORTH POLE<br>SUPPLY TERMINAL v0.9',
    talk: '💬 Talk to the terminal',
    items: [
      { id: 'restart', node: 'restart', icon: '🔄', name: 'Restart Button', price: 5, desc: 'Fixes everything. Changes nothing.' },
      { id: 'nose', node: 'nose', icon: '🔴', name: "Rudolph's Spare Nose", price: 5, desc: 'Glows. Annoys Captain Tinsel.' },
      { id: 'blizzard', node: 'blizzard', icon: '🌨️', name: 'Bottled Blizzard', price: 5, desc: 'Weather, but indoors.' },
      { id: 'globe', node: 'globe', icon: '🔮', name: 'Frozen Snow Globe', price: 10, desc: 'Freezes glitches. Handy here.', unique: true },
      { id: 'gift', node: 'gift', icon: '🎁', name: 'Mystery Gift', price: 10, desc: 'North Pole edition. Still a mystery.' },
    ],
    greetings: [
      'BOOTING... BOOTING... OKAY. WELCOME.',
      'SUPPLY TERMINAL ONLINE. 87% CONFIDENT.',
      'ERROR 404: GREETING NOT FOUND. HELLO ANYWAY.',
      'CAPTAIN TINSEL HAS MARKED THIS MACHINE AS SUSPICIOUS.',
    ],
    poor: [
      'INSUFFICIENT COINS. HAVE YOU TRIED RESTARTING YOUR WALLET?',
      'TRANSACTION FAILED. REASON: YOU ARE BROKE. ERROR.',
    ],
    owned: 'YOU ALREADY OWN THIS. DUPLICATE DETECTED. ERROR. ERROR.',
  },
};

const pick = (list) => list[Math.floor(Math.random() * list.length)];

// ---------- Look of the vending machine screen ----------
const style = document.createElement('style');
style.textContent = `
#shop { position: fixed; inset: 0; z-index: 30; display: none;
  align-items: center; justify-content: center; background: rgba(0,0,0,.55); }
#shop.open { display: flex; }
.vm { position: relative; width: min(780px, 94vw); max-height: 94vh; overflow-y: auto;
  padding: 26px 22px 18px; border-radius: 26px;
  background: linear-gradient(160deg, #d8213a, #8b0a1f 70%);
  border: 6px solid #f3e7d0; box-shadow: 0 0 0 4px #d9a441, 0 20px 60px rgba(0,0,0,.6),
  inset 0 0 40px rgba(0,0,0,.35); font-family: Georgia, serif; color: #fff6e6;
  animation: vmIn .35s cubic-bezier(.2,1.4,.4,1); }
.vm.fridge { background: linear-gradient(160deg, #b9efe0, #6fc4ad 70%); color: #10352c;
  border-color: #f7fffd; box-shadow: 0 0 0 4px #9fd8ff, 0 20px 60px rgba(0,0,0,.6), inset 0 0 40px rgba(255,255,255,.4); }
.vm.fridge .vm-title { color: #f2fffb; text-shadow: 0 0 6px #7fe8ff, 0 0 16px #3fb7ff, 0 0 26px #ffffff; }
.vm.fridge .vm-screen { background: #0b2533; color: #9fe8ff; text-shadow: 0 0 6px #4fc8ff; }
.vm.fridge .vm-glass { border-color: #e8fbff; background: linear-gradient(180deg, rgba(255,255,255,.55), rgba(220,245,255,.25)); }
.vm.fridge .card { background: rgba(255,255,255,.55); color: #10352c; border-color: rgba(255,255,255,.9); }
.vm.fridge .card .code, .vm.fridge .card .price { color: #0f6f86; }
.vm.fridge .vm-coins { color: #10352c; }
.vm.fridge .vm-btn { color: #10352c; border-color: #10352c; background: rgba(255,255,255,.4); }
.vm.ice { background: linear-gradient(160deg, #2b3a55, #111a2e 70%); border-color: #cfe8ff;
  box-shadow: 0 0 0 4px #5fb4ff, 0 20px 60px rgba(0,0,0,.6), inset 0 0 40px rgba(0,0,0,.5); }
.vm.ice .vm-title { text-shadow: 0 0 6px #7fd4ff, 0 0 16px #2f8bff, 0 0 26px #b07cff; }
.vm.ice .vm-glass { border-color: #7fc8ff; }
.vm.ice .card .code, .vm.ice .card .price { color: #9fd8ff; }
@keyframes vmIn { from { transform: scale(.7) translateY(40px); opacity: 0; } }
.vm.shake { animation: vmShake .4s; }
@keyframes vmShake { 20%, 60% { transform: translateX(-8px) rotate(-1deg); } 40%, 80% { transform: translateX(8px) rotate(1deg); } }
.vm-title { text-align: center; font-size: 30px; font-weight: bold; letter-spacing: 3px; line-height: 1.1;
  color: #fff; text-shadow: 0 0 6px #ffd166, 0 0 16px #ff9f1c, 0 0 28px #ff4d6d;
  animation: neon 3s infinite; margin-bottom: 12px; }
@keyframes neon { 0%, 18%, 22%, 100% { opacity: 1; } 20% { opacity: .35; } }
.vm-screen { background: #071a0e; border: 3px solid #2b2b2b; border-radius: 10px; padding: 10px 14px;
  font: bold 17px 'Courier New', monospace; color: #7cff9b; text-shadow: 0 0 6px #2bff6a;
  min-height: 24px; margin-bottom: 14px; }
.vm-screen::after { content: '▌'; animation: blink 1s infinite; }
.vm-glass { display: grid; grid-template-columns: repeat(auto-fill, minmax(132px, 1fr)); gap: 12px;
  padding: 14px; border-radius: 14px; border: 4px solid #d9a441;
  background: linear-gradient(135deg, rgba(200,235,255,.28), rgba(255,255,255,.05) 60%), rgba(20,8,6,.55); }
.card { position: relative; display: flex; flex-direction: column; align-items: center;
  text-align: center; padding: 10px 8px 12px; border-radius: 12px;
  background: rgba(20,8,6,.6); border: 1px solid rgba(217,164,65,.45); transition: transform .15s; }
.card:hover { transform: translateY(-3px); }
.card .code { position: absolute; top: 6px; left: 8px; font: bold 12px 'Courier New', monospace; color: #ffd166; }
.card .icon { font-size: 52px; line-height: 1.2; transition: transform .2s; }
.card:hover .icon { transform: scale(1.15) rotate(-8deg); }
.card .icon.drop { animation: drop .65s ease-in forwards; }
@keyframes drop { 25% { transform: translateY(-10px); } 100% { transform: translateY(240px) rotate(30deg); opacity: 0; } }
.card .name { font-weight: bold; font-size: 16px; margin-top: 2px; }
.card .desc { font-size: 13px; opacity: .8; min-height: 34px; margin: 4px 0; }
.card .price { color: #ffd166; font-weight: bold; margin-bottom: 8px; }
.card .buy { margin-top: auto; font: bold 15px Georgia, serif; color: #3a1a10; background: #ffd166; border: none;
  border-radius: 999px; padding: 6px 18px; cursor: pointer; box-shadow: 0 3px 0 #b07a12; }
.card .buy:active { transform: translateY(2px); box-shadow: 0 1px 0 #b07a12; }
.card.cant .buy { background: #7a6a5a; color: #e8d8c8; box-shadow: 0 3px 0 #4a3a2a; }
.card.owned { opacity: .6; }
.card.owned .buy { background: #4caf50; color: #fff; box-shadow: none; cursor: default; }
.card.nope { animation: vmShake .35s; }
.vm-bottom { display: flex; gap: 10px; align-items: center; margin-top: 14px; flex-wrap: wrap; }
.vm-coins { flex: 1; font: bold 22px Georgia, serif; color: #ffe8a3; }
.vm-btn { font: 16px Georgia, serif; color: #fff6e6; cursor: pointer; padding: 8px 14px;
  border-radius: 10px; border: 1px solid #d9a441; background: rgba(0,0,0,.3); }
.vm-btn:hover { background: rgba(217,164,65,.3); }
.vm-tip { text-align: center; font-size: 13px; opacity: .7; margin-top: 8px; }
`;
document.head.appendChild(style);

// ---------- Build the vending machine screen ----------
const shop = document.createElement('div');
shop.id = 'shop';
shop.innerHTML = `
  <div class="vm">
    <div class="vm-title" id="vm-title"></div>
    <div class="vm-screen" id="vm-screen"></div>
    <div class="vm-glass" id="vm-items"></div>
    <div class="vm-bottom">
      <div class="vm-coins" id="vm-coins"></div>
      <button class="vm-btn" id="vm-talk"></button>
      <button class="vm-btn" id="vm-close">✕ Walk away</button>
    </div>
    <div class="vm-tip">Press 1-5 to buy · Esc to walk away</div>
  </div>`;
document.body.appendChild(shop);

const vm = shop.querySelector('.vm');
const screenEl = shop.querySelector('#vm-screen');
const itemsEl = shop.querySelector('#vm-items');
const coinsEl = shop.querySelector('#vm-coins');
const titleEl = shop.querySelector('#vm-title');
const talkEl = shop.querySelector('#vm-talk');

let cfg = SHOPS.lobby; // the shop that's open right now

let isOpen = false;
let busy = false;
let screenTimer = null;

export const isShopOpen = () => isOpen;

// Green LED text types out
function sayOnScreen(text) {
  clearInterval(screenTimer);
  let i = 0;
  screenEl.textContent = '';
  screenTimer = setInterval(() => {
    i++;
    screenEl.textContent = text.slice(0, i);
    if (i >= text.length) clearInterval(screenTimer);
  }, 25);
}

function render() {
  coinsEl.innerHTML = `<span class="coin"></span>${state.coins} coins`;
  itemsEl.innerHTML = cfg.items.map((it, i) => {
    const owned = it.unique && state.items.includes(it.id);
    const cant = !owned && state.coins < it.price;
    return `
      <div class="card ${owned ? 'owned' : ''} ${cant ? 'cant' : ''}" data-i="${i}">
        <div class="code">A${i + 1}</div>
        <div class="icon">${it.icon}</div>
        <div class="name">${it.name}</div>
        <div class="desc">${it.desc}</div>
        <div class="price">${it.price} coins</div>
        <button class="buy" data-i="${i}">${owned ? 'OWNED' : 'BUY'}</button>
      </div>`;
  }).join('');
}

export function openShop(id = 'lobby') {
  cfg = SHOPS[id];
  isOpen = true;
  busy = false;
  vm.className = `vm ${cfg.theme}`;
  titleEl.innerHTML = cfg.title;
  talkEl.textContent = cfg.talk;
  const tip = shop.querySelector('.vm-tip');
  tip.textContent = `Press 1-${cfg.items.length} to buy · Esc to walk away`;
  let line = pick(cfg.greetings);
  // Sometimes the machine is randomly nice
  if (Math.random() < 0.12 && (state.flags.kindness || 0) < 3) {
    state.flags.kindness = (state.flags.kindness || 0) + 1;
    state.coins += 1;
    updateCoins();
    line = 'RANDOM ACT OF KINDNESS DETECTED. HAVE A COIN. DO NOT GET USED TO IT.';
  }
  render();
  shop.classList.add('open');
  sayOnScreen(line);
}

function closeShop() {
  isOpen = false;
  clearInterval(screenTimer);
  shop.classList.remove('open');
}

function buy(i) {
  if (busy) return;
  const it = cfg.items[i];
  const card = itemsEl.querySelector(`.card[data-i="${i}"]`);
  const owned = it.unique && state.items.includes(it.id);

  if (owned) {
    sayOnScreen(cfg.owned);
    return;
  }
  if (state.coins < it.price) {
    card.classList.remove('nope');
    void card.offsetWidth;
    card.classList.add('nope');
    vm.classList.remove('shake');
    void vm.offsetWidth;
    vm.classList.add('shake');
    sfx('error');
    sayOnScreen(pick(cfg.poor));
    return;
  }

  // Item drops, then the machine (and friends) react in the dialogue box
  busy = true;
  card.querySelector('.icon').classList.add('drop');
  sfx('buy');
  sayOnScreen('*WHIRR* *CLUNK*');
  setTimeout(() => {
    closeShop();
    // Fridge items cost coins here; lobby items pay inside the story
    if (cfg.theme) state.coins -= it.price;
    updateCoins();
    openDialogue(cfg.npc, stories[cfg.story], it.node);
  }, 700);
}

itemsEl.addEventListener('click', (e) => {
  const b = e.target.closest('.buy');
  if (b) buy(Number(b.dataset.i));
});
shop.querySelector('#vm-close').onclick = closeShop;
talkEl.onclick = () => {
  closeShop();
  openDialogue(cfg.npc, stories[cfg.story], 'ai');
};
shop.addEventListener('click', (e) => {
  if (e.target === shop) closeShop(); // click outside the machine
});
window.addEventListener('keydown', (e) => {
  if (!isOpen) return;
  if (e.key === 'Escape') closeShop();
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= cfg.items.length) buy(n - 1);
});

// After a purchase conversation, come back to the machine screen
special.SHOP = () => openShop('lobby');
special.SHOP_FRIDGE = () => openShop('fridge');
special.SHOP_NORTH = () => openShop('north');