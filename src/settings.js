import { initAudio, setMusicOn, setMusicVolume, setSfxOn, sfx } from './audio.js';

// Player settings (remembered in this browser when possible)
export const settings = { musicOn: true, musicVolume: 0.5, sfxOn: true, textSpeed: 'normal' };
try {
  Object.assign(settings, JSON.parse(localStorage.getItem('hollyday-settings') || '{}'));
} catch { /* storage not available: use defaults */ }
initAudio(settings);

function save() {
  try {
    localStorage.setItem('hollyday-settings', JSON.stringify(settings));
  } catch { /* ignore */ }
}

// Milliseconds per letter in the dialogue box
export const textDelay = () => ({ slow: 35, normal: 18, fast: 6 }[settings.textSpeed] || 18);

const style = document.createElement('style');
style.textContent = `
#gear { position: fixed; bottom: 18px; right: 18px; z-index: 45; width: 46px; height: 46px; border-radius: 50%;
  border: 2px solid #d9a441; background: rgba(26,15,10,.85); color: #ffe8a3; font-size: 22px; cursor: pointer;
  box-shadow: 0 4px 14px rgba(0,0,0,.4); transition: transform .3s; }
#gear:hover { transform: rotate(60deg); }
#settings { position: fixed; inset: 0; z-index: 50; display: none; align-items: center; justify-content: center;
  background: rgba(0,0,0,.55); font-family: Georgia, serif; color: #fff6e6; }
#settings.open { display: flex; }
.sp { width: min(420px, 92vw); padding: 22px 24px; border-radius: 18px; background: rgba(26,10,8,.97);
  border: 3px solid #d9a441; box-shadow: 0 20px 60px rgba(0,0,0,.6); animation: spIn .25s; }
@keyframes spIn { from { transform: scale(.9); opacity: 0; } }
.sp h2 { margin: 0 0 14px; text-align: center; color: #ffd166; }
.sp .row { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin: 12px 0; font-size: 17px; }
.sp input[type=range] { width: 150px; accent-color: #ffd166; }
.sp .toggle { min-width: 78px; font: bold 15px Georgia, serif; border-radius: 999px; padding: 6px 12px; cursor: pointer;
  border: 1px solid #d9a441; background: rgba(255,255,255,.06); color: #fff6e6; }
.sp .toggle.on { background: #ffd166; color: #3a1a10; }
.sp .speeds { display: flex; gap: 6px; }
.sp .speeds button { font: 14px Georgia, serif; border-radius: 999px; padding: 5px 10px; cursor: pointer;
  border: 1px solid #d9a441; background: rgba(255,255,255,.06); color: #fff6e6; }
.sp .speeds button.on { background: #ffd166; color: #3a1a10; }
.sp .actions { display: flex; gap: 10px; justify-content: center; margin-top: 18px; }
.sp .actions button { font: bold 16px Georgia, serif; border-radius: 999px; padding: 8px 18px; cursor: pointer; border: none; }
.sp .restart { background: #7a2a1e; color: #fff6e6; }
.sp .close { background: #ffd166; color: #3a1a10; }
`;
document.head.appendChild(style);

const gear = document.createElement('button');
gear.id = 'gear';
gear.title = 'Settings';
gear.textContent = '⚙️';
document.body.appendChild(gear);

const panel = document.createElement('div');
panel.id = 'settings';
panel.innerHTML = `
  <div class="sp">
    <h2>⚙️ Settings</h2>
    <div class="row"><span>🎵 Music</span><button class="toggle" id="s-music"></button></div>
    <div class="row"><span>🔊 Music volume</span><input type="range" id="s-vol" min="0" max="1" step="0.05"></div>
    <div class="row"><span>🔔 Sound effects</span><button class="toggle" id="s-sfx"></button></div>
    <div class="row"><span>💬 Text speed</span>
      <div class="speeds" id="s-speed">
        <button data-s="slow">Slow</button><button data-s="normal">Normal</button><button data-s="fast">Fast</button>
      </div>
    </div>
    <div class="actions">
      <button class="restart" id="s-restart">↺ Restart game</button>
      <button class="close" id="s-close">Close</button>
    </div>
  </div>`;
document.body.appendChild(panel);

const musicBtn = panel.querySelector('#s-music');
const sfxBtn = panel.querySelector('#s-sfx');
const vol = panel.querySelector('#s-vol');
const speeds = panel.querySelector('#s-speed');

let open = false;
export const isSettingsOpen = () => open;

function render() {
  musicBtn.textContent = settings.musicOn ? 'ON' : 'OFF';
  musicBtn.classList.toggle('on', settings.musicOn);
  sfxBtn.textContent = settings.sfxOn ? 'ON' : 'OFF';
  sfxBtn.classList.toggle('on', settings.sfxOn);
  vol.value = settings.musicVolume;
  speeds.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.s === settings.textSpeed));
}

function openSettings() {
  open = true;
  render();
  panel.classList.add('open');
  sfx('click');
}

function closeSettings() {
  open = false;
  panel.classList.remove('open');
  save();
}

gear.onclick = () => (open ? closeSettings() : openSettings());
panel.querySelector('#s-close').onclick = closeSettings;
panel.addEventListener('click', (e) => { if (e.target === panel) closeSettings(); });
musicBtn.onclick = () => {
  settings.musicOn = !settings.musicOn;
  setMusicOn(settings.musicOn);
  render();
  save();
};
sfxBtn.onclick = () => {
  settings.sfxOn = !settings.sfxOn;
  setSfxOn(settings.sfxOn);
  render();
  sfx('click');
  save();
};
vol.oninput = () => {
  settings.musicVolume = Number(vol.value);
  setMusicVolume(settings.musicVolume);
};
speeds.onclick = (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  settings.textSpeed = b.dataset.s;
  render();
  sfx('click');
  save();
};
panel.querySelector('#s-restart').onclick = () => {
  save();
  window.location.reload();
};
window.addEventListener('keydown', (e) => {
  if (open && e.key === 'Escape') closeSettings();
});