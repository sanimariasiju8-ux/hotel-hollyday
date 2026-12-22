// Floor intro cards ("getting to know them") and the mission tracker

const style = document.createElement('style');
style.textContent = `
#intro { position: fixed; inset: 0; z-index: 35; display: none; align-items: center; justify-content: center;
  background: rgba(10,4,6,.72); font-family: Georgia, serif; color: #fff6e6; }
#intro.open { display: flex; }
.ic { width: min(820px, 94vw); max-height: 94vh; overflow-y: auto; padding: 26px 28px 22px; border-radius: 22px;
  background: linear-gradient(160deg, rgba(60,18,14,.97), rgba(26,10,8,.97)); border: 3px solid #d9a441;
  box-shadow: 0 20px 60px rgba(0,0,0,.6); animation: icIn .45s cubic-bezier(.2,1.3,.4,1); }
@keyframes icIn { from { transform: translateY(30px) scale(.94); opacity: 0; } }
.ic .floor { color: #d9a441; letter-spacing: 4px; font-size: 15px; text-align: center; }
.ic h1 { margin: 2px 0 6px; text-align: center; font-size: 40px; color: #ffd166;
  text-shadow: 0 0 10px rgba(255,159,28,.6); }
.ic .story { text-align: center; font-style: italic; opacity: .9; margin-bottom: 16px; font-size: 18px; }
.ic .mission { display: flex; gap: 10px; align-items: center; justify-content: center; margin: 0 auto 18px;
  padding: 10px 16px; border-radius: 12px; background: rgba(255,209,102,.12); border: 1px solid rgba(217,164,65,.6);
  font-size: 19px; max-width: 600px; }
.ic .mission b { color: #ffd166; }
.ic .cast { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 12px; margin-bottom: 16px; }
.ic .who { display: flex; gap: 12px; align-items: center; padding: 10px; border-radius: 14px;
  background: rgba(255,255,255,.05); border: 1px solid rgba(217,164,65,.3); }
.ic .who img { width: 62px; height: 72px; object-fit: cover; object-position: top; border-radius: 10px;
  border: 2px solid #d9a441; background: radial-gradient(circle at 50% 30%, #7a2a1e, #2a120c); flex-shrink: 0; }
.ic .who .name { font-weight: bold; color: #ffd166; font-size: 17px; }
.ic .who .about { font-size: 14px; opacity: .9; line-height: 1.35; }
.ic .note { padding: 9px 14px; border-radius: 10px; margin-bottom: 8px; font-size: 15px; line-height: 1.4; }
.ic .note.warn { background: rgba(255,107,107,.14); border-left: 4px solid #ff6b6b; }
.ic .note.tip { background: rgba(124,255,155,.09); border-left: 4px solid #7cff9b; }
.ic .controls { text-align: center; font-size: 14px; opacity: .7; margin: 12px 0 14px; }
.ic .go { display: block; margin: 0 auto; font: bold 19px Georgia, serif; color: #3a1a10; background: #ffd166;
  border: none; border-radius: 999px; padding: 11px 34px; cursor: pointer; box-shadow: 0 4px 0 #b07a12; }
.ic .go:active { transform: translateY(2px); box-shadow: 0 2px 0 #b07a12; }

#quest { position: fixed; top: 18px; left: 22px; z-index: 20; display: none; max-width: min(420px, 60vw);
  padding: 9px 16px; border-radius: 14px; background: rgba(26,15,10,.85); border: 2px solid #d9a441;
  font: 17px Georgia, serif; color: #fff6e6; box-shadow: 0 4px 14px rgba(0,0,0,.4); }
#quest .label { color: #d9a441; font-size: 12px; letter-spacing: 2px; }
#quest.flash { animation: qflash 1s; }
@keyframes qflash { 30% { transform: scale(1.06); background: rgba(217,164,65,.6); } }
`;
document.head.appendChild(style);

// ---------- Intro card ----------
const intro = document.createElement('div');
intro.id = 'intro';
document.body.appendChild(intro);

let introOpen = false;
let afterIntro = null;

export const isIntroOpen = () => introOpen;

export function showIntro(info, npcs, onDone) {
  const cast = info.cast
    .map((c) => {
      const npc = npcs.find((n) => n.key === c.key);
      return `
        <div class="who">
          <img src="${npc ? npc.file : ''}" alt="">
          <div><div class="name">${npc ? npc.name : c.key}</div><div class="about">${c.about}</div></div>
        </div>`;
    })
    .join('');
  intro.innerHTML = `
    <div class="ic">
      <div class="floor">${info.floor}</div>
      <h1>${info.title}</h1>
      <div class="story">${info.story}</div>
      <div class="mission">🎯 <span><b>Your mission:</b> ${info.mission}</span></div>
      <div class="cast">${cast}</div>
      ${info.warning ? `<div class="note warn">⚠️ ${info.warning}</div>` : ''}
      ${info.tip ? `<div class="note tip">💡 ${info.tip}</div>` : ''}
      <div class="controls">Move: W A S D or arrow keys · Talk / use: E · Next line: Space · Choose: 1-9</div>
      <button class="go" id="intro-go">${info.button || "Let's go!"}</button>
    </div>`;
  introOpen = true;
  afterIntro = onDone;
  intro.classList.add('open');
  intro.querySelector('#intro-go').onclick = closeIntro;
}

function closeIntro() {
  if (!introOpen) return;
  introOpen = false;
  intro.classList.remove('open');
  if (afterIntro) afterIntro();
}

window.addEventListener('keydown', (e) => {
  if (introOpen && (e.key === 'Enter' || e.code === 'Space')) {
    e.preventDefault();
    closeIntro();
  }
});

// ---------- Mission tracker (top left) ----------
const quest = document.createElement('div');
quest.id = 'quest';
document.body.appendChild(quest);
let lastQuest = '';

export function setQuest(text) {
  if (text === lastQuest) return;
  const changed = lastQuest !== '';
  lastQuest = text;
  quest.innerHTML = `<div class="label">CURRENT MISSION</div>🎯 ${text}`;
  quest.style.display = text ? 'block' : 'none';
  if (changed) {
    quest.classList.remove('flash');
    void quest.offsetWidth;
    quest.classList.add('flash');
  }
}