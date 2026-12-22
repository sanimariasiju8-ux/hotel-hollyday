# 🎄 Hotel Hollyday

**Check in. Get lost. Find Santa. Receive your Christmas gift.**

A funny, festive adventure game made in 72 hours for **Slop and Drop 2026**, the AI game-building challenge by the ACM Student Chapter, School of Computing, Amritapuri.

▶️ **Play it here:** https://hotel-hollyday.vercel.app/

---

##  The Story

On Christmas Eve, a rumour spreads: **Santa Claus is hiding somewhere inside Hotel Hollyday**, and anyone who finds him will receive a special Christmas gift.

But the elevators are locked, the staff are very strange, and every floor has its own problem to solve. Explore the hotel, talk to the staff, buy questionable items from the strange machines, and follow the clues all the way to Santa's secret room.

---

##  The Floors

| Floor | Mission | Who you'll meet |
|---|---|---|
| **1 · The Frozen Lobby** | Find the hidden key that unlocks the elevator | **Merry** (the receptionist who denies everything), **Frosty** (a snowman who is too hot) and **Jingle** (the bellboy, employee of the month for a suspiciously long time) |
| **2 · Santa's Kitchen** | Remake Santa's legendary Christmas pudding | **Chef Peppermint** (shouts a lot), **Ginger** (a cupcake terrified of being eaten) and **Fridgey** (a fridge that is "naturally chill") |
| **3 · The North Pole** | Unlock the golden door to Santa's secret room | **Glitch** (an elf who speaks in error messages) and **Captain Tinsel** (a bossy reindeer security officer who has never completed a mission) |

Then... Santa's secret room. 🎅

---

##  Features

- **Explore three painted 3D-style rooms** with a walking character, depth and shadows
- **Funny conversations** with choices
- - **A shop on every floor** (a vending machine, a talking fridge and a glitchy supply terminal) with five chaotic items each.
- ** Fun Puzzles:** a sniffing Pocket Reindeer, a pudding recipe where order matters, a reboot mini-game where the instructions keep changing, and a security test where *everything* is suspicious
- **Peppermint judges your dessert names** out loud. Boring names get roasted.
- **Characters argue with each other** in speech bubbles while you explore
- **Hidden clues on every floor** that lead to the final question: **WHO IS SANTA?**
- **Floor intro cards** and a **mission tracker**, so you always know what to do next
- **Music and sound effects**
- **Choose a floor** from the title screen to jump straight to any level

---

## 🎮 How to play

| Action | Key |
|---|---|
| Move | `W` `A` `S` `D` or arrow keys |
| Talk / use | `E` |
| Next line | `Space` or click |
| Pick a choice | `1`–`9` or click |
| Close a menu | `Esc` |

Click the ⚙️ button (bottom right) for music, sound and text speed settings.

---

##  Built with

- **Phaser 3** for the game world, movement and scenes
- **Vite** for development and building
- **JavaScript, HTML and CSS** for the dialogue box, menus and screens
- **Web Audio API** for the music and sound effects (no audio files)
- **Node.js + Express** 

###  How AI was used to make this game

Following the Slop and Drop rules, AI helped build the game:

- **Image generators** for the hotel, the rooms and every character
- **An AI assistant** for writing and debugging the code, and for brainstorming puzzles and jokes

---

##  Project structure

```
hotel-hollyday/
├── public/            # Backgrounds and character pictures
├── src/
│   ├── main.js        # Rooms, walking, walls, floors and the ending scene
│   ├── story.js       # All dialogue, choices, puzzles and game progress
│   ├── dialogue.js    # The chat box, coins, inventory and typing
│   ├── shop.js        # Vending machine screens
│   ├── glitchgame.js  # Glitch's reboot mini-game
│   ├── intro.js       # Floor intro cards and mission tracker
│   ├── title.js       # Title screen and floor select
│   ├── ending.js      # "You found Santa!" screen
│   ├── offline.js     # Written replies used when AI is off
│   ├── audio.js       # Music and sound effects
│   └── settings.js    # Settings menu
└── server/
    └── server.js      # Optional AI server 
```

---

##  Credits

Made by **Sani Maria** for **Slop and Drop 2026**.

Merry Christmas! 🎄
