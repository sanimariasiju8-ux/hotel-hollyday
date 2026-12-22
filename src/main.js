import Phaser from 'phaser';
import { openDialogue, isDialogueOpen, updateCoins } from './dialogue.js';
import { stories, state } from './story.js';
import { openShop, isShopOpen } from './shop.js';
import { isGameOpen } from './glitchgame.js';
import { showEnding } from './ending.js';
import { showIntro, isIntroOpen, setQuest } from './intro.js';
import { showTitle } from './title.js';
import { sfx } from './audio.js';
import { isSettingsOpen } from './settings.js';

// Is a menu, chat box, intro card or mini-game open right now?
const busy = () => isDialogueOpen() || isShopOpen() || isGameOpen() || isIntroOpen() || isSettingsOpen();
const has = (item) => state.items.includes(item);

// Make the game fill the whole browser window
document.body.style.margin = '0';
document.body.style.background = '#000';
const app = document.getElementById('app');
app.style.width = '100vw';
app.style.height = '100vh';

// true = show the invisible walls as red boxes (only for checking)
const SHOW_WALLS = false;

// How big the characters look
const PLAYER_SIZE = 0.38;


// =====================================================================
// Everything every room has: background, walls, characters, walking,
// the "E ..." label, speech bubbles and pressing E.
// =====================================================================
class RoomScene extends Phaser.Scene {
  constructor(key, room) {
    super(key);
    this.room = room;
  }

  preload() {
    const r = this.room;
    this.load.image(r.bg, `/${r.bg}.png`);
    this.load.image('player-front', '/player-front.png');
    this.load.image('player-back', '/player-back.png');
    r.npcs.forEach((n) => this.load.image(n.key, n.file));
  }

  create() {
    const r = this.room;
    this.leaving = false;
    this.cameras.main.fadeIn(700);

    // Background picture
    this.add.image(0, 0, r.bg).setOrigin(0).setDisplaySize(1344, 756);

    // Invisible walls
    this.walls = this.physics.add.staticGroup();
    this.addWall = (x, y, w, h) => {
      const wall = this.add.rectangle(x, y, w, h, 0xff0000, SHOW_WALLS ? 0.35 : 0);
      this.physics.add.existing(wall, true);
      this.walls.add(wall);
    };
    r.walls.forEach((w) => this.addWall(...w));

    // Characters
    this.npcs = r.npcs.map((n) => {
      const d = this.depthAt(n.y);
      const s = d * PLAYER_SIZE * (n.size || 1);
      this.add.ellipse(n.x, n.y - 4, 80 * d, 22 * d, 0x000000, 0.3).setDepth(n.y - 1);
      const sprite = this.add.image(n.x, n.y, n.key).setOrigin(0.5, 1).setScale(s).setDepth(n.y);
      if (n.flip) sprite.setFlipX(true);
      this.tweens.add({
        targets: sprite, scaleY: s * 1.03, duration: 900 + Math.random() * 400,
        yoyo: true, repeat: -1, ease: 'Sine.inOut',
      });
      this.addWall(n.x, n.y - 12, 70 * d, 24 * d);
      return { ...n, sprite };
    });

    // Everything you can press E on
    this.targets = [...this.npcs, ...r.spots.map((s) => ({ ...s }))];

    // Player
    this.shadow = this.add.ellipse(0, 0, 80, 22, 0x000000, 0.3);
    this.player = this.physics.add.sprite(r.start.x, r.start.y, 'player-back');
    this.player.setOrigin(0.5, 1);
    this.player.body.setSize(110, 50);
    this.player.body.setOffset(40, 345);
    this.player.setCollideWorldBounds(true);
    this.physics.add.collider(this.player, this.walls);

    // "E ..." label
    this.prompt = this.add.text(0, 0, '', {
      fontFamily: 'Georgia', fontSize: '22px', color: '#ffe8a3',
      backgroundColor: '#1a0f0acc', padding: { x: 12, y: 6 },
    }).setOrigin(0.5, 1).setDepth(10000).setVisible(false);

    // Speech bubble (for characters chatting by themselves)
    this.bubble = this.add.text(0, 0, '', {
      fontFamily: 'Georgia', fontSize: '19px', color: '#3a1a10',
      backgroundColor: '#fff6e6', padding: { x: 12, y: 8 },
      wordWrap: { width: 320 }, align: 'center',
    }).setOrigin(0.5, 1).setDepth(10001).setVisible(false);

    // Golden glow in front of the exit elevator
    const ex = r.spots.find((s) => s.key === 'elevator');
    this.exitGlow = this.add.ellipse(ex.x, ex.y - 4, 130, 36, 0xffd166, 0.6).setDepth(1).setVisible(false);
    this.tweens.add({ targets: this.exitGlow, alpha: 0.15, duration: 700, yoyo: true, repeat: -1 });

    this.walkTime = 0;
    this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,E');
    this.setup();

    // Floor intro card, then the mission tracker
    setQuest('');
    this.time.delayedCall(800, () => showIntro(r.intro, this.npcs, () => setQuest(r.quest())));
  }

  // Smaller at the back of the room, bigger at the front.
  // Each room sets: [top of floor y, bottom y, size at top, size at bottom]
  depthAt(y) {
    const [y0, y1, s0, s1] = this.room.depth;
    return s0 + ((y - y0) / (y1 - y0)) * (s1 - s0);
  }

  // Extra things for a specific room (filled in below)
  setup() {}
  tick() {}
  special() { return false; }

  // A floating message, like "+15 coins"
  toast(text) {
    const t = this.add.text(672, 120, text, {
      fontFamily: 'Georgia', fontSize: '30px', color: '#ffd166',
      stroke: '#3a1a10', strokeThickness: 6,
    }).setOrigin(0.5).setDepth(20000);
    this.tweens.add({ targets: t, y: 70, alpha: 0, delay: 1600, duration: 900, onComplete: () => t.destroy() });
  }

  // A character says something in a bubble (no dialogue box)
  say(key, text) {
    const n = this.npcs.find((c) => c.key === key);
    if (!n) return;
    this.bubble.setText(text).setPosition(n.x, n.y - n.sprite.displayHeight - 12).setVisible(true);
  }

  // Characters argue by themselves every now and then
  startBanter(conversations, gap = 20000) {
    const play = () => {
      if (this.leaving) return;
      if (busy()) {
        this.time.delayedCall(3000, play);
        return;
      }
      const lines = Phaser.Utils.Array.GetRandom(conversations);
      let i = 0;
      const next = () => {
        if (this.leaving) return;
        if (i >= lines.length || busy()) {
          this.bubble.setVisible(false);
          this.time.delayedCall(gap, play);
          return;
        }
        const [who, text] = lines[i++];
        this.say(who, text);
        this.time.delayedCall(1800 + text.length * 45, next);
      };
      next();
    };
    this.time.delayedCall(4000, play);
  }

  interact(target) {
    if (this.special(target)) return;
    if (target.key === 'elevator' && state.flags[this.room.exitFlag]) {
      this.goTo(this.room.next);
      return;
    }
    if (target.shop) {
      openShop(target.shop);
      return;
    }
    openDialogue(target, stories[target.story || target.key]);
  }

  goTo(sceneKey) {
    sfx('door');
    this.leaving = true;
    this.player.setVelocity(0, 0);
    this.prompt.setVisible(false);
    this.bubble.setVisible(false);
    this.cameras.main.fadeOut(900, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(sceneKey));
  }

  update(time, delta) {
    if (this.leaving) return;

    // While talking or shopping, the player stands still
    if (busy()) {
      this.player.setVelocity(0, 0);
      this.player.setAngle(0);
      this.prompt.setVisible(false);
      this.bubble.setVisible(false);
      Phaser.Input.Keyboard.JustDown(this.keys.E); // forget E presses made while talking
      return;
    }

    this.exitGlow.setVisible(!!state.flags[this.room.exitFlag]);
    if (!isIntroOpen()) setQuest(this.room.quest());
    this.tick();

    const speed = 220;
    const k = this.keys;
    let vx = 0;
    let vy = 0;
    if (k.A.isDown || k.LEFT.isDown) vx = -speed;
    if (k.D.isDown || k.RIGHT.isDown) vx = speed;
    if (k.W.isDown || k.UP.isDown) vy = -speed;
    if (k.S.isDown || k.DOWN.isDown) vy = speed;

    this.player.setVelocity(vx, vy);
    const moving = vx !== 0 || vy !== 0;
    if (moving) this.player.body.velocity.normalize().scale(speed);

    if (vy < 0) this.player.setTexture('player-back');
    if (vy > 0) this.player.setTexture('player-front');
    if (vx !== 0) this.player.setFlipX(vx < 0);

    const depth = this.depthAt(this.player.y);
    const s = depth * PLAYER_SIZE;
    if (moving) {
      this.walkTime += delta;
      const wobble = Math.sin(this.walkTime * 0.018);
      this.player.setAngle(wobble * 4);
      this.player.setScale(s, s * (1 + Math.abs(wobble) * 0.04));
    } else {
      this.player.setAngle(0);
      this.player.setScale(s);
    }

    this.player.setDepth(this.player.y);
    this.shadow.setPosition(this.player.x, this.player.y - 4).setScale(depth);
    this.shadow.setDepth(this.player.y - 1);

    // Closest thing you can use
    let nearest = null;
    let best = 120;
    for (const t of this.targets) {
      const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, t.x, t.y);
      if (dist < best) {
        best = dist;
        nearest = t;
      }
    }

    if (nearest) {
      const topY = nearest.sprite ? nearest.y - nearest.sprite.displayHeight - 14 : nearest.y - 70;
      const label = nearest.sprite ? `E  Talk to ${nearest.name}` : nearest.label;
      this.prompt.setText(label).setPosition(nearest.x, topY).setVisible(true);
      // Hide a bubble that would overlap the label
      if (this.bubble.visible && Math.abs(this.bubble.y - topY) < 40 && Math.abs(this.bubble.x - nearest.x) < 60) {
        this.prompt.setVisible(false);
      }
    } else {
      this.prompt.setVisible(false);
    }

    if (nearest && Phaser.Input.Keyboard.JustDown(k.E)) {
      this.bubble.setVisible(false);
      this.interact(nearest);
    }
  }
}

// =====================================================================
// TITLE SCREEN: the hotel from outside, with falling snow
// =====================================================================
class Title extends Phaser.Scene {
  constructor() {
    super('Title');
  }

  preload() {
    this.load.image('title', '/title.png');
  }

  create() {
    setQuest('');
    const bg = this.add.image(672, 378, 'title').setDisplaySize(1344, 756);
    // Slow, gentle zoom towards the hotel
    this.tweens.add({ targets: bg, scale: bg.scale * 1.06, duration: 20000, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

    // Falling snow
    for (let i = 0; i < 90; i++) {
      const flake = this.add.circle(Math.random() * 1344, Math.random() * 756, 1.5 + Math.random() * 2.5, 0xffffff, 0.85);
      this.tweens.add({
        targets: flake, y: 780, x: flake.x + (Math.random() * 80 - 40),
        duration: 5000 + Math.random() * 6000, repeat: -1, delay: -Math.random() * 6000,
        onRepeat: () => { flake.x = Math.random() * 1344; flake.y = -10; },
      });
    }

    this.cameras.main.fadeIn(1000);
    showTitle((sceneKey) => {
      this.cameras.main.fadeOut(800, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(sceneKey));
    });
  }
}

// =====================================================================
// FLOOR 1: THE FROZEN LOBBY
// =====================================================================
const LOBBY = {
  bg: 'lobby',
  depth: [300, 756, 0.6, 1.2],
  intro: {
    floor: 'FLOOR 1',
    title: 'The Frozen Lobby',
    story: 'Rumour says Santa is hiding somewhere in this hotel. The elevator is locked. The staff are... unusual.',
    mission: 'Find the hidden key that unlocks the elevator.',
    cast: [
      { key: 'merry', about: 'Receptionist. Extremely professional. Has no idea what is going on. Allegedly.' },
      { key: 'frosty', about: 'Snowman. Too hot. Too dramatic. Too stylish (according to Frosty).' },
      { key: 'jingle', about: 'Bellboy. Employee of the month. For a suspiciously long time.' },
    ],
    warning: 'The vending machine sells chaos. Some items help you. Some just cause problems. Choose wisely... or don\'t.',
    tip: "Pick 'Say something else…' in any conversation to type anything you like. The characters answer with AI.",
    button: 'Check in',
  },
  quest: () => {
    const f = state.flags;
    if (f.elevatorOpen) return 'Take the elevator to Floor 2 (the golden glow)';
    if (has('key')) return "Show Santa's golden key to Merry";
    if (has('reindeer')) return 'Search under the Christmas tree';
    if (f.jingleCoins) return 'Buy the Pocket Reindeer from the vending machine';
    if (f.met_merry || f.met_frosty || f.met_jingle) return 'Ask Jingle about the vending machine';
    return 'Talk to the hotel staff (walk up and press E)';
  },
  start: { x: 750, y: 600 },
  exitFlag: 'elevatorOpen',
  next: 'Kitchen',
  walls: [
    [672, 150, 1344, 300],  // back wall and reception desk
    [235, 378, 470, 756],   // staircase and sofas on the left
    [505, 390, 70, 180],    // bottom of the stairs
    [970, 390, 220, 180],   // Christmas tree and presents
    [1215, 490, 170, 180],  // vending machine
    [1217, 200, 254, 400],  // windows on the right
    [1322, 578, 44, 356],   // right edge
    [1022, 723, 644, 66],   // front railing (bottom)
    [1172, 655, 344, 70],   // front railing (right part)
  ],
  npcs: [
    { key: 'merry', file: '/receptionist.png', name: 'Merry', x: 620, y: 335 },
    { key: 'frosty', file: '/snowman.png', name: 'Frosty', x: 545, y: 610 },
    { key: 'jingle', file: '/bellboy.png', name: 'Jingle', x: 880, y: 630 },
  ],
  spots: [
    { key: 'machine', shop: 'lobby', x: 1110, y: 560, label: 'E  Use the vending machine' },
    { key: 'tree', file: '/tree.png', name: 'Christmas Tree', x: 960, y: 505, label: 'E  Search under the tree' },
    { key: 'elevator', file: '/elevator.png', name: 'Elevator', x: 770, y: 322, label: 'E  Take the elevator' },
  ],
};

// The lobby staff chatting by themselves (with hidden clues about Jingle)
const LOBBY_BANTER = [
  [
    ['frosty', 'Jingle. Why is there a long white beard hair on your collar?'],
    ['jingle', "...Snow! It's snow. From you. You're shedding."],
    ['frosty', 'I do NOT shed. I am a FASHION ICON.'],
  ],
  [
    ['merry', "Jingle, you delivered room 12's luggage down the CHIMNEY again."],
    ['jingle', 'Force of habit!'],
    ['merry', '...What habit?'],
    ['jingle', 'No habit! Carry on! Ho ho— I mean, bye!'],
  ],
  [
    ['merry', 'Welcome to Hotel Hollyday! We guarantee a memorable stay.'],
    ['frosty', 'Whether you like it or not.'],
    ['merry', "Frosty. That's MY line."],
  ],
];

class Lobby extends RoomScene {
  constructor() {
    super('Lobby', LOBBY);
  }

  setup() {
    this.glitterPiles = null;
    this.startBanter(LOBBY_BANTER, 24000);
  }

  tick() {
    if (state.flags.glitterActive && !this.glitterPiles) this.spawnGlitter();
  }

  special(target) {
    if (target.key === 'glitter') {
      this.scrubGlitter(target);
      return true;
    }
    return false;
  }

  // Three sparkly glitter piles near reception
  spawnGlitter() {
    const spots = [{ x: 690, y: 385 }, { x: 830, y: 372 }, { x: 610, y: 465 }];
    const colors = [0xffd166, 0xff7eb6, 0x9be7ff, 0xffffff, 0xc89bff];
    this.glitterPiles = spots.map((p) => {
      const pile = this.add.container(p.x, p.y).setDepth(p.y - 2);
      for (let i = 0; i < 26; i++) {
        const angle = Math.random() * Math.PI * 2;
        const r = Math.random();
        const dot = this.add.circle(
          Math.cos(angle) * r * 42, Math.sin(angle) * r * 14,
          1.5 + Math.random() * 2.5, Phaser.Utils.Array.GetRandom(colors),
        );
        this.tweens.add({
          targets: dot, alpha: 0.2, duration: 300 + Math.random() * 500,
          yoyo: true, repeat: -1, delay: Math.random() * 500,
        });
        pile.add(dot);
      }
      const target = { key: 'glitter', label: 'E  Scrub the glitter', x: p.x, y: p.y, pile };
      this.targets.push(target);
      return target;
    });
  }

  scrubGlitter(target) {
    target.pile.destroy();
    this.targets = this.targets.filter((t) => t !== target);
    state.flags.glitterLeft -= 1;
    if (state.flags.glitterLeft <= 0) {
      this.glitterPiles = null;
      const merry = this.npcs.find((n) => n.key === 'merry');
      openDialogue(merry, stories.glitterDone);
    } else {
      openDialogue({ key: 'scrub', name: 'You', file: '/player-front.png' }, stories.scrub);
    }
  }
}

// =====================================================================
// FLOOR 2: SANTA'S KITCHEN
// =====================================================================
const KITCHEN = {
  bg: 'kitchen',
  depth: [360, 756, 0.85, 1.1],
  intro: {
    floor: 'FLOOR 2',
    title: "Santa's Kitchen",
    story: 'Loud. Messy. Smells like cinnamon and panic. Santa\'s secret pudding recipe has gone missing.',
    mission: "Remake Santa's legendary Christmas pudding.",
    cast: [
      { key: 'peppermint', about: 'Head chef. Shouts. A lot. Thinks he is the greatest chef in the North Pole.' },
      { key: 'ginger', about: 'A very nervous cupcake. Terrified of being eaten. Please be gentle.' },
      { key: 'fridgey', about: 'A fridge. "Naturally chill." Has no job. Sells things anyway.' },
    ],
    warning: 'Chef Peppermint will JUDGE your ideas, out loud. Be creative. Boring answers get roasted.',
    tip: 'Items you bought in the lobby still work here. Your Pocket Reindeer has a good nose...',
  },
  quest: () => {
    const f = state.flags;
    if (f.northOpen) return 'Take the elevator to the North Pole';
    if (has('pudding')) return 'Bring the pudding to Chef Peppermint';
    if (has('sugar') && has('sprinkles') && has('cherry')) return 'Mix the pudding at the bowl (order matters!)';
    if (!f.nameDone) return 'Help Chef Peppermint with his kitchen problem';
    if (!f.gingerTrust) return 'Ask Ginger about the recipe (promise not to eat him)';
    if (!has('page') && !f.gaveCherry) return 'Find the torn recipe page near the oven';
    if (!f.gaveCherry) return 'Show Ginger the recipe page';
    if (!has('sprinkles')) return "Make Fridgey laugh (try something from his fridge)";
    return 'Collect all three ingredients';
  },
  start: { x: 672, y: 700 },
  exitFlag: 'northOpen',
  next: 'NorthPole',
  walls: [
    [672, 180, 1344, 360],  // back wall
    [575, 372, 500, 30],    // back counters
    [165, 480, 330, 240],   // brick oven
    [110, 678, 220, 156],   // table bottom left
    [1197, 490, 294, 260],  // counter and barrels on the right
    [1242, 688, 204, 136],  // pie rack bottom right
    [672, 750, 1344, 12],   // bottom edge
  ],
  npcs: [
    { key: 'peppermint', file: '/peppermint.png', name: 'Chef Peppermint', x: 470, y: 480 },
    { key: 'ginger', file: '/ginger.png', name: 'Ginger', x: 780, y: 610, size: 0.8 },
    { key: 'fridgey', file: '/fridgey.png', name: 'Fridgey', x: 1000, y: 545, size: 1.15 },
  ],
  spots: [
    { key: 'oven', name: 'The Oven', file: '/player-front.png', x: 345, y: 450, label: 'E  Search near the oven' },
    { key: 'bowl', name: 'Mixing Bowl', file: '/player-front.png', x: 672, y: 410, label: 'E  Use the mixing bowl' },
    { key: 'elevator', story: 'kitchenElevator', name: 'Elevator', file: '/player-front.png', x: 975, y: 385, label: 'E  Take the elevator' },
  ],
};

// The kitchen staff arguing by themselves
const KITCHEN_BANTER = [
  [
    ['peppermint', 'WHO TOOK MY CINNAMON?'],
    ['ginger', "I didn't!"],
    ['peppermint', 'THEN WHY DO YOU SMELL LIKE CINNAMON?'],
    ['ginger', "I'M A GINGER CUPCAKE! IT'S MY NATURAL SCENT!"],
    ['fridgey', "Can everyone argue more quietly? I'm trying to freeze."],
    ['peppermint', "YOU DON'T EVEN HAVE A JOB!"],
    ['fridgey', "And yet I'm the coolest employee here."],
  ],
  [
    ['peppermint', 'GINGER! Stand still, I need to check if you are fully baked.'],
    ['ginger', 'NEVER!'],
    ['fridgey', 'Bold of you to run. You have no knees.'],
  ],
  [
    ['peppermint', 'The last delivery came to the WRONG KITCHEN. AGAIN.'],
    ['ginger', 'Maybe Jingle delivered it?'],
    ['fridgey', 'Jingle delivers everything to the wrong place. Just like a certain someone on Christmas Eve.'],
    ['peppermint', 'What is THAT supposed to mean?'],
    ['fridgey', "Nothing. I'm a fridge. I just keep things cool."],
  ],
  [
    ['fridgey', 'Fun fact: I have been open for six hours. Emotionally.'],
    ['peppermint', 'CLOSE YOUR DOOR, FRIDGEY. THE BUTTER IS SWEATING.'],
    ['fridgey', 'The butter is fine. The butter is chill. Like me.'],
  ],
];

class Kitchen extends RoomScene {
  constructor() {
    super('Kitchen', KITCHEN);
  }

  setup() {
    // Make sure the player can afford at least something here
    if (!state.flags.kitchenCoins) {
      state.flags.kitchenCoins = true;
      if (state.coins < 15) {
        state.coins += 15;
        updateCoins();
        this.time.delayedCall(900, () => this.toast('+15 coins found in the elevator carpet!'));
      }
    }
    this.startBanter(KITCHEN_BANTER);
  }
}

// =====================================================================
// FLOOR 3: THE NORTH POLE
// =====================================================================
const NORTHPOLE = {
  bg: 'northpole',
  depth: [380, 756, 0.8, 1.1],
  intro: {
    floor: 'FLOOR 3',
    title: 'The North Pole',
    story: "Santa's high-tech control room. The tech is... not okay. Behind the golden door is Santa's secret room.",
    mission: 'Unlock the golden door to Santa\'s secret room.',
    cast: [
      { key: 'glitch', about: 'Elf technician. Speaks in error messages. Fixes everything by restarting it.' },
      { key: 'tinsel', about: 'Reindeer. "Greatest security officer." Has never completed a mission.' },
    ],
    warning: 'The golden door does not want a password. It asks a QUESTION. Think back to the clues from every floor.',
    tip: 'Glitch keeps changing his instructions. The supply terminal might sell something that helps.',
  },
  quest: () => {
    const f = state.flags;
    if (f.santaOpen) return "Enter Santa's secret room";
    if (!f.systemOn) return 'Help Glitch reboot the Christmas system';
    if (!f.tinselPassed) return "Pass Captain Tinsel's security test";
    return 'Answer the golden door: WHO IS SANTA?';
  },
  start: { x: 640, y: 700 },
  exitFlag: 'santaOpen',
  next: 'SantaRoom',
  walls: [
    [672, 190, 1344, 380],  // back wall, consoles and the golden door
    [130, 430, 260, 100],   // consoles on the left
    [140, 618, 280, 276],   // consoles bottom left
    [352, 552, 180, 110],   // drafting desk
    [1150, 420, 400, 80],   // servers and crates on the right
    [1150, 510, 380, 100],  // conveyor belt
    [1120, 660, 448, 200],  // presents and crates bottom right
    [672, 750, 1344, 12],   // bottom edge
  ],
  npcs: [
    { key: 'glitch', file: '/glitch.png', name: 'Glitch', x: 500, y: 455 },
    { key: 'tinsel', file: '/tinsel.png', name: 'Captain Tinsel', x: 840, y: 610 },
  ],
  spots: [
    { key: 'supply', shop: 'north', x: 650, y: 398, label: 'E  Use the supply terminal' },
    { key: 'elevator', story: 'door', name: 'Golden Door', file: '/player-front.png', x: 860, y: 398, label: 'E  Use the golden door' },
  ],
};

const NORTH_BANTER = [
  [
    ['tinsel', 'GLITCH! Report!'],
    ['glitch', 'Everything is under control! ERROR. Everything is under control!'],
    ['tinsel', 'Excellent. Carry on.'],
  ],
  [
    ['glitch', 'Have you tried restarting the reindeer?'],
    ['tinsel', 'I AM the reindeer.'],
    ['glitch', '...Have you tried restarting yourself?'],
  ],
  [
    ['glitch', 'Santa logged in from the LOBBY this morning. Username: bellboy_01.'],
    ['tinsel', 'SUSPICIOUS.'],
    ['glitch', 'ERROR. Everything is suspicious to you.'],
    ['tinsel', 'Correct. That is called SECURITY.'],
  ],
  [
    ['tinsel', 'Rudolph gets a SONG. Where is MY song?'],
    ['glitch', 'Please wait... my brain is buffering.'],
    ['tinsel', 'That is NOT a song.'],
  ],
];

class NorthPole extends RoomScene {
  constructor() {
    super('NorthPole', NORTHPOLE);
  }

  setup() {
    if (!state.flags.northCoins) {
      state.flags.northCoins = true;
      if (state.coins < 15) {
        state.coins += 15;
        updateCoins();
        this.time.delayedCall(900, () => this.toast('+15 coins found in a frozen sock!'));
      }
    }
    this.lastSnow = 0;
    this.startBanter(NORTH_BANTER);
  }

  // Bottled Blizzard: indoor snow
  tick() {
    if (state.flags.snowBurst && state.flags.snowBurst !== this.lastSnow) {
      this.lastSnow = state.flags.snowBurst;
      for (let i = 0; i < 120; i++) {
        const flake = this.add.circle(Math.random() * 1344, -20 - Math.random() * 300, 2 + Math.random() * 3, 0xffffff, 0.9)
          .setDepth(15000);
        this.tweens.add({
          targets: flake, y: 800, x: flake.x + (Math.random() * 120 - 60),
          duration: 2500 + Math.random() * 2500, onComplete: () => flake.destroy(),
        });
      }
    }
  }
}

// =====================================================================
// THE ENDING: SANTA'S SECRET ROOM
// =====================================================================
const endSize = (y) => (0.8 + ((y - 400) / 356) * 0.3) * PLAYER_SIZE;

class SantaRoom extends Phaser.Scene {
  constructor() {
    super('SantaRoom');
  }

  preload() {
    this.load.image('santaroom', '/santaroom.png');
    this.load.image('player-back', '/player-back.png');
    this.load.image('jingle', '/bellboy.png');
    this.load.image('santa', '/santa.png'); // optional: if missing, Jingle stays Jingle
  }

  create() {
    setQuest('');
    this.cameras.main.fadeIn(1200);
    this.add.image(0, 0, 'santaroom').setOrigin(0).setDisplaySize(1344, 756);

    this.add.ellipse(520, 526, 80, 22, 0x000000, 0.3);
    this.add.image(520, 530, 'player-back').setOrigin(0.5, 1).setScale(endSize(530));

    this.jingleShadow = this.add.ellipse(880, 416, 70, 20, 0x000000, 0.3).setAlpha(0);
    this.jingle = this.add.image(880, 420, 'jingle').setOrigin(0.5, 1).setScale(endSize(420)).setAlpha(0);

    // Scene 1: the empty room
    this.time.delayedCall(1400, () => {
      const you = { key: 'ending', name: 'You', file: '/player-front.png' };
      openDialogue(you, stories.ending, 'start', () => this.jingleWalksIn());
    });
  }

  // Scene 2: Jingle walks in through the door
  jingleWalksIn() {
    const to = { x: 720, y: 520 };
    this.tweens.add({ targets: [this.jingle, this.jingleShadow], alpha: 1, duration: 400 });
    this.tweens.add({ targets: this.jingle, angle: { from: -4, to: 4 }, duration: 160, yoyo: true, repeat: 6 });
    this.tweens.add({
      targets: this.jingle, x: to.x, y: to.y, scale: endSize(to.y), duration: 2200, ease: 'Sine.inOut',
      onUpdate: () => this.jingleShadow.setPosition(this.jingle.x, this.jingle.y - 4),
      onComplete: () => {
        this.jingle.setAngle(0);
        const jingle = { key: 'jingle', name: 'Jingle', file: '/bellboy.png' };
        openDialogue(jingle, stories.ending, 'jingle1', () => this.transform());
      },
    });
  }

  // Scene 3: sparkles... and Jingle becomes Santa
  transform() {
    const colors = [0xffd166, 0xffffff, 0xff7eb6, 0x9be7ff];
    for (let i = 0; i < 60; i++) {
      const p = this.add.circle(this.jingle.x, this.jingle.y - 80, 3 + Math.random() * 4, Phaser.Utils.Array.GetRandom(colors));
      const a = Math.random() * Math.PI * 2;
      const r = 60 + Math.random() * 120;
      this.tweens.add({
        targets: p, x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r, alpha: 0,
        duration: 900 + Math.random() * 600, onComplete: () => p.destroy(),
      });
    }
    this.cameras.main.flash(500, 255, 240, 200);
    sfx('sparkle');
    const s = this.jingle.scaleX;
    this.tweens.add({
      targets: this.jingle, scaleX: 0, duration: 250,
      onComplete: () => {
        if (this.textures.exists('santa')) this.jingle.setTexture('santa');
        this.tweens.add({
          targets: this.jingle, scaleX: s, duration: 250,
          onComplete: () => {
            const santa = { key: 'santa', name: 'Santa', file: '/santa.png' };
            this.time.delayedCall(500, () => openDialogue(santa, stories.ending, 'santa1', () => {
              this.time.delayedCall(600, showEnding);
            }));
          },
        });
      },
    });
  }
}

new Phaser.Game({
  type: Phaser.AUTO,
  width: 1344,
  height: 756,
  parent: 'app',
  backgroundColor: '#000000',
  physics: { default: 'arcade' },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [Title, Lobby, Kitchen, NorthPole, SantaRoom],
});