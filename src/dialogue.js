import { state, stories } from './story.js';
import { offlineChat, offlineHint, offlineJudge } from './offline.js';
import { sfx } from './audio.js';
import { textDelay } from './settings.js';

// true = use the AI server when it is available.
// false = never use AI (the game uses its own written replies everywhere).
const USE_AI = false;
let aiDown = false; // set automatically if the AI server stops answering

// Call the AI server, give up after 10 seconds
async function callServer(path, body) {
  if (!USE_AI || aiDown) return null;
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 10000);
    const res = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
    clearTimeout(t);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data.ok === false) return null; // AI had a hiccup: use written replies this time
    return data;
  } catch (err) {
    aiDown = true; // server not reachable: stop trying, use written replies
    console.warn('AI not available, using written replies:', err.message);
    return null;
  }
}

// Pictures for small things (drawn from emoji)
const emojiPic = (e) => `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 118"><text x="50" y="80" font-size="68" text-anchor="middle">${e}</text></svg>`,
)}`;

// Who looks like what in the dialogue box
const PORTRAITS = {
  You: '/player-front.png',
  Merry: '/receptionist.png',
  Frosty: '/snowman.png',
  Jingle: '/bellboy.png',
  'Talking Potato': emojiPic('🥔'),
  'Chef Peppermint': '/peppermint.png',
  Ginger: '/ginger.png',
  Fridgey: '/fridgey.png',
  'Talking Gingerbread': emojiPic('🍪'),
  Glitch: '/glitch.png',
  'Captain Tinsel': '/tinsel.png',
  Santa: '/santa.png',
};

const POTATO = { key: 'potato', name: 'Talking Potato', file: emojiPic('🥔') };

// ---------- Look of the coin counter and dialogue box ----------
const style = document.createElement('style');
style.textContent = `
#hud { position: fixed; top: 18px; right: 22px; z-index: 20; padding: 8px 18px;
  border-radius: 999px; background: rgba(26,15,10,.85); border: 2px solid #d9a441;
  color: #ffe8a3; font: bold 24px Georgia, serif; box-shadow: 0 4px 14px rgba(0,0,0,.4); }
#hud.pop { animation: pop .4s ease; }
@keyframes pop { 50% { transform: scale(1.25); } }
.item { margin-left: 10px; font-size: 22px; }
.item.clickable { cursor: pointer; display: inline-block; animation: wiggle 2s infinite; }
@keyframes wiggle { 0%, 90%, 100% { transform: rotate(0); } 94% { transform: rotate(-15deg); } 97% { transform: rotate(15deg); } }
.coin { display: inline-block; width: 22px; height: 22px; border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, #fff3b0, #f2b632 55%, #b07a12);
  border: 2px solid #8a5a0a; vertical-align: -3px; margin-right: 8px; }
#dialogue { position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%); z-index: 20;
  width: min(900px, 94vw); display: none; gap: 18px; align-items: flex-start;
  padding: 18px 22px; border-radius: 18px; background: rgba(26,15,10,.93);
  border: 2px solid #d9a441; box-shadow: 0 10px 30px rgba(0,0,0,.5);
  color: #fff6e6; font: 20px/1.45 Georgia, serif; }
#dialogue.open { display: flex; animation: rise .25s ease-out; }
@keyframes rise { from { opacity: 0; transform: translate(-50%, 20px); }
                  to { opacity: 1; transform: translate(-50%, 0); } }
#dlg-portrait { width: 110px; height: 130px; object-fit: cover; object-position: top;
  border-radius: 12px; border: 2px solid #d9a441; flex-shrink: 0;
  background: radial-gradient(circle at 50% 30%, #7a2a1e, #2a120c); }
#dlg-body { flex: 1; min-width: 0; }
#dlg-name { color: #ffd166; font-weight: bold; font-size: 22px; margin-bottom: 4px; }
#dlg-text { min-height: 58px; }
#dlg-choices { display: flex; flex-direction: column; gap: 6px; margin-top: 10px; }
#dlg-choices button { text-align: left; font: 18px Georgia, serif; color: #fff6e6; cursor: pointer;
  background: rgba(255,255,255,.06); border: 1px solid rgba(217,164,65,.5);
  border-radius: 10px; padding: 7px 12px; }
#dlg-choices button:hover { background: rgba(217,164,65,.25); }
#dlg-chat { display: flex; gap: 8px; }
#dlg-chat input { flex: 1; min-width: 0; font: 18px Georgia, serif; color: #fff6e6;
  padding: 8px 12px; border-radius: 10px; border: 1px solid #d9a441;
  background: rgba(255,255,255,.08); outline: none; }
#dlg-chat button { text-align: center; }
#dlg-hint { display: none; text-align: right; color: #d9a441; font-size: 15px;
  margin-top: 6px; animation: blink 1.2s infinite; }
.thinking { color: #d9a441; font-style: italic; animation: blink 1.2s infinite; }
@keyframes blink { 50% { opacity: .35; } }
`;
document.head.appendChild(style);

// ---------- Coin counter ----------
const hud = document.createElement('div');
hud.id = 'hud';
document.body.appendChild(hud);

export function updateCoins() {
  const old = hud.dataset.coins;
  hud.dataset.coins = String(state.coins);
  if (old !== undefined) {
    if (state.coins > Number(old)) sfx('coin');
    else if (state.coins < Number(old)) sfx('spend');
  }
  const icons = {
    reindeer: '🦌', cane: '🍬', sock: '🧦', key: '🔑', potato: '🥔',
    sugar: '❄️', sprinkles: '✨', cherry: '🍒', page: '📜', pudding: '🍮', fish: '🐟', disguise: '🧝',
    globe: '🔮', socks: '🧦🧦',
  };
  const names = {
    reindeer: 'Pocket Reindeer',
    cane: 'Suspicious Candy Cane',
    sock: 'A single sock',
    key: "Santa's golden key",
    potato: 'Talking Potato (click to talk)',
    sugar: 'Frost Sugar',
    sprinkles: 'Star Sprinkles',
    cherry: 'Christmas Cherry',
    page: "Santa's torn recipe page",
    pudding: "Santa's Christmas pudding",
    fish: 'A fish in a Santa hat',
    disguise: 'Elf Disguise',
    globe: 'Frozen Snow Globe (stops glitches)',
    socks: 'A matching pair of socks!',
  };
  const items = state.items
    .map((i) => `<span class="item${i === 'potato' ? ' clickable' : ''}" data-item="${i}" title="${names[i]}">${icons[i]}</span>`)
    .join('');
  hud.innerHTML = `<span class="coin"></span>${state.coins}${items}`;
  if (hud.dataset.items !== undefined && state.items.length > Number(hud.dataset.items)) sfx('item');
  hud.dataset.items = String(state.items.length);
  if (old !== undefined && old !== hud.dataset.coins) {
    hud.classList.remove('pop');
    void hud.offsetWidth; // restart the pop animation
    hud.classList.add('pop');
  }
}
updateCoins();

// Click the potato in your bag to hear its opinions
hud.addEventListener('click', (e) => {
  if (e.target.dataset.item === 'potato' && !current) openDialogue(POTATO, stories.potatoChat);
});

// Ask the AI server for a character's reply
// (if the AI isn't available, the character's own written lines are used)
async function askAI(npcKey, message, history = [], hint = false) {
  const data = await callServer('/api/chat', { npc: npcKey, message, history });
  if (data && data.reply) return data.reply.replace(/\s*\n+\s*/g, ' ');
  return hint ? offlineHint(npcKey, state) : offlineChat(npcKey);
}

// ---------- Dialogue box ----------
const box = document.createElement('div');
box.id = 'dialogue';
box.innerHTML = `
  <img id="dlg-portrait" alt="">
  <div id="dlg-body">
    <div id="dlg-name"></div>
    <div id="dlg-text"></div>
    <div id="dlg-choices"></div>
    <div id="dlg-hint">Click or press Space ▸</div>
  </div>`;
document.body.appendChild(box);

const portrait = box.querySelector('#dlg-portrait');
// If a picture is missing (like Santa), show Jingle instead
portrait.onerror = () => {
  if (!portrait.src.endsWith('/bellboy.png')) portrait.src = '/bellboy.png';
};
const nameEl = box.querySelector('#dlg-name');
const textEl = box.querySelector('#dlg-text');
const choicesEl = box.querySelector('#dlg-choices');
const hintEl = box.querySelector('#dlg-hint');

let current = null;
let timer = null;
let fullText = '';
let afterTyping = null;
let nextNode = null;
const histories = {}; // what each character remembers from free chat

export const isDialogueOpen = () => current !== null;

// Special places a conversation can jump to (like the shop screen)
export const special = {};

export function openDialogue(npc, tree, startId, onClose) {
  current = { npc, tree, onClose };
  box.classList.add('open');
  // First time: full intro. After that: skip straight to the questions.
  const metKey = `met_${npc.key}`;
  const first = startId || (state.flags[metKey] && tree.hub ? 'hub' : 'start');
  state.flags[metKey] = true;
  show(first);
}

function close() {
  clearInterval(timer);
  const after = current && current.onClose;
  current = null;
  box.classList.remove('open');
  if (after) after();
}

function setSpeaker(speaker) {
  nameEl.textContent = speaker;
  portrait.src = speaker === current.npc.name ? current.npc.file : (PORTRAITS[speaker] || current.npc.file);
}

// "next" can be a name, or a function that picks one
const resolve = (next) => (typeof next === 'function' ? next(state) : next) || 'END';

function waitForNext(node) {
  nextNode = resolve(node.next);
  hintEl.style.display = 'block';
}

function show(id) {
  if (id === 'END') return close();
  if (special[id]) {
    close();
    special[id]();
    return;
  }

  choicesEl.innerHTML = '';
  hintEl.style.display = 'none';
  nextNode = null;

  // Free chat with AI
  if (id === 'ai') {
    setSpeaker(current.npc.name);
    typeText(`(${current.npc.name} is listening. Say anything!)`, showChat);
    return;
  }

  const node = current.tree[id];

  // A line written live by the AI
  if (node.ai) {
    const npc = current.npc;
    setSpeaker(node.speaker || npc.name);
    textEl.textContent = '';
    choicesEl.innerHTML = `<div class="thinking">${nameEl.textContent} is thinking…</div>`;
    const message = typeof node.message === 'function' ? node.message(state) : node.message;
    askAI(node.ai, message, [], true).then((reply) => {
      if (!current || current.npc !== npc) return;
      choicesEl.innerHTML = '';
      typeText(reply, () => waitForNext(node));
    });
    return;
  }

  // The player types an answer that the game checks itself
  if (node.ask) {
    showAsk(node);
    return;
  }

  // The player types something and the AI judges it
  if (node.judge) {
    showJudge(node);
    return;
  }

  const text = typeof node.text === 'function' ? node.text(state) : node.text;
  if (node.action) node.action(state);
  updateCoins();
  setSpeaker(node.speaker || current.npc.name);

  typeText(text, () => {
    if (node.choices) {
      const list = [
        ...node.choices.filter((c) => !c.if || c.if(state)),
        ...(node.noChat ? [] : [{ label: 'Say something else…', next: 'ai' }]),
        { label: 'Goodbye', next: 'END' },
      ];
      list.forEach((c, i) => {
        const b = document.createElement('button');
        b.textContent = `${i + 1}. ${c.label}`;
        b.onclick = (e) => { e.stopPropagation(); sfx('click'); show(resolve(c.next)); };
        choicesEl.appendChild(b);
      });
    } else {
      waitForNext(node);
    }
  });
}

// The player types an answer; the game checks it (no AI needed)
function showAsk(node) {
  const npc = current.npc;
  choicesEl.innerHTML = `
    <div id="dlg-chat">
      <input id="dlg-input" maxlength="40" autocomplete="off" placeholder="${node.placeholder || 'Type your answer…'}">
      <button id="dlg-send">Enter</button>
      <button id="dlg-back">Back</button>
    </div>`;
  const input = choicesEl.querySelector('#dlg-input');
  input.focus();
  input.onclick = (e) => e.stopPropagation();
  const send = () => {
    const raw = input.value.trim();
    if (!raw) return;
    const guess = raw.toLowerCase().replace(/[^a-z]/g, '');
    if (guess.includes(node.answer)) {
      show(node.pass);
      return;
    }
    const wrong = stories.wrongNames;
    const key = Object.keys(wrong).find((k) => k !== 'default' && guess.includes(k)) || 'default';
    const [who, line] = wrong[key];
    state.flags.wrongGuesses = (state.flags.wrongGuesses || 0) + 1;
    const n = state.flags.wrongGuesses;
    const hint = n === 2 ? stories.doorHints[0] : n >= 4 ? stories.doorHints[1] : null;
    choicesEl.innerHTML = '';
    setSpeaker(who);
    typeText(line, () => {
      if (!hint) return showAsk(node);
      setSpeaker(hint[0]);
      typeText(hint[1], () => showAsk(node));
    });
  };
  input.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Enter') send();
  });
  choicesEl.querySelector('#dlg-send').onclick = (e) => { e.stopPropagation(); send(); };
  choicesEl.querySelector('#dlg-back').onclick = (e) => { e.stopPropagation(); close(); };
  void npc;
}

// The player types an answer, the AI scores it, the game decides
function showJudge(node) {
  const npc = current.npc;
  setSpeaker(npc.name);
  if (!textEl.textContent) textEl.textContent = '...Well? I am WAITING.';
  choicesEl.innerHTML = `
    <div id="dlg-chat">
      <input id="dlg-input" maxlength="120" autocomplete="off" placeholder="${node.placeholder || 'Type your answer…'}">
      <button id="dlg-send">Send</button>
      <button id="dlg-back">Back</button>
    </div>`;
  const input = choicesEl.querySelector('#dlg-input');
  input.focus();
  input.onclick = (e) => e.stopPropagation();
  const send = async () => {
    const answer = input.value.trim();
    if (!answer) return;
    setSpeaker('You');
    textEl.textContent = `"${answer}"`;
    choicesEl.innerHTML = `<div class="thinking">${npc.name} is judging you…</div>`;
    // AI judges if available; otherwise the game scores it itself
    const result = (await callServer('/api/judge', { task: node.judge, answer })) || offlineJudge(answer);
    if (!current || current.npc !== npc) return;
    choicesEl.innerHTML = '';
    setSpeaker(npc.name);
    typeText(result.reply, () => {
      if (result.pass) {
        nextNode = node.pass;
        hintEl.style.display = 'block';
      } else {
        showJudge(node);
      }
    });
  };
  input.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Enter') send();
  });
  choicesEl.querySelector('#dlg-send').onclick = (e) => { e.stopPropagation(); send(); };
  choicesEl.querySelector('#dlg-back').onclick = (e) => { e.stopPropagation(); show('hub'); };
}

// The typing box for free chat
function showChat() {
  if (!current) return;
  choicesEl.innerHTML = `
    <div id="dlg-chat">
      <input id="dlg-input" maxlength="200" autocomplete="off"
             placeholder="Type anything to ${current.npc.name}…">
      <button id="dlg-send">Send</button>
      <button id="dlg-back">Back</button>
    </div>`;
  const input = choicesEl.querySelector('#dlg-input');
  input.focus();
  input.onclick = (e) => e.stopPropagation();
  // Keys typed here don't move the player or skip lines
  input.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Enter') sendChat(input.value);
  });
  choicesEl.querySelector('#dlg-send').onclick = (e) => {
    e.stopPropagation();
    sendChat(input.value);
  };
  choicesEl.querySelector('#dlg-back').onclick = (e) => {
    e.stopPropagation();
    show(current.tree.back || 'hub');
  };
}

async function sendChat(raw) {
  const message = raw.trim();
  if (!message || !current) return;
  const npc = current.npc;

  // Show what the player said, then "thinking…"
  setSpeaker('You');
  textEl.textContent = message;
  choicesEl.innerHTML = `<div class="thinking">${npc.name} is thinking…</div>`;

  const history = (histories[npc.key] ||= []);
  const reply = await askAI(npc.key, message, history);
  history.push(
    { role: 'user', parts: [{ text: message }] },
    { role: 'model', parts: [{ text: reply }] },
  );

  if (!current || current.npc !== npc) return; // player left mid-chat
  choicesEl.innerHTML = '';
  setSpeaker(npc.name);
  typeText(reply, showChat);
}

// Letters appear one by one
function typeText(text, done) {
  clearInterval(timer);
  fullText = text;
  afterTyping = done;
  let i = 0;
  textEl.textContent = '';
  timer = setInterval(() => {
    i++;
    textEl.textContent = text.slice(0, i);
    if (i >= text.length) finishTyping();
  }, textDelay());
}

function finishTyping() {
  if (!afterTyping) return;
  clearInterval(timer);
  textEl.textContent = fullText;
  const done = afterTyping;
  afterTyping = null;
  done();
}

// Click / Space / Enter = skip typing or go to the next line
function advance() {
  if (!current) return;
  if (afterTyping) return finishTyping();
  if (nextNode) show(nextNode);
}

box.addEventListener('click', advance);
window.addEventListener('keydown', (e) => {
  if (!current) return;
  if (e.code === 'Space' || e.code === 'Enter') {
    e.preventDefault();
    advance();
  }
  const n = parseInt(e.key, 10);
  if (n >= 1) {
    const btn = choicesEl.children[n - 1];
    if (btn && btn.tagName === 'BUTTON') btn.click();
  }
});