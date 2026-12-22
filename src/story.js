// The game's memory: coins, items and things that have happened
export const state = {
  coins: 10,
  flags: {},
  items: [],
};

const has = (s, item) => s.items.includes(item);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// The vending machine's bad moods
const poor = () => pick([
  'INSUFFICIENT COINS. HAVE YOU TRIED BEING RICHER?',
  'INSUFFICIENT COINS. JINGLE ALWAYS SEEMS TO HAVE COINS. SUSPICIOUSLY.',
]);
const refuses = () => Math.random() < 0.15;
const refusal = () => pick([
  '*BZZT* COIN REJECTED. IT LOOKED AT ME WRONG. TRY AGAIN.',
  'MACHINE IS ON A FOUR-SECOND BREAK. ...BREAK OVER. TRY AGAIN.',
  'I DO NOT FEEL LIKE IT RIGHT NOW. ASK AGAIN NICELY. OR JUST ASK AGAIN.',
]);
// Jump to the line the machine picked (or back to the shop screen)
// Mixing the pudding: add one ingredient, then check the order
const addMix = (s, item) => {
  s.flags.mix.push(item);
  if (s.flags.mix.length < 3) return 'mix';
  return s.flags.mix.join(',') === 'sugar,sprinkles,cherry' ? 'done' : 'boom';
};

const go = (s) => {
  const next = s.go || 'SHOP';
  s.go = null;
  return next;
};

// All the conversations. "next" says which line comes after.
// A choice with "if" only shows up when that is true.
export const stories = {
  merry: {
    start: { text: "Oh, wonderful. Another person looking for Santa. That's only the 47th person today.", next: 'hub' },
    hub: {
      text: (s) => s.flags.elevatorOpen
        ? 'The elevator is open. Please stop looking at me like that.'
        : 'How may I pretend to help you today?',
      choices: [
        { label: "Show her Santa's golden key", next: 'key', if: (s) => has(s, 'key') && !s.flags.elevatorOpen },
        { label: 'Where can I find Santa?', next: 'santa' },
        { label: "What's wrong with this hotel?", next: 'wrong' },
        { label: 'Can I have a room?', next: 'room' },
        { label: 'Did anyone act strange when Santa vanished?', next: 'strange' },
        { label: "You don't look very busy.", next: 'busy' },
      ],
    },
    santa: { text: "If I knew that, I'd be on vacation.", next: 'santa2' },
    santa2: {
      text: "...Though, strictly off the record, he was last seen near the kitchen elevator. Which is locked. You'd need Santa's own key. Completely normal.",
      action: (s) => { s.flags.merryClue = true; },
      next: 'hub',
    },
    wrong: { text: 'Nothing! Everything is perfectly normal. Please ignore the screaming from the kitchen.', next: 'hub' },
    room: { text: 'Of course! We provide excellent customer service. Results may vary.', next: 'hub' },
    strange: {
      text: 'Strange? No. Although Jingle took a very long lunch break at the exact moment Santa disappeared. And came back with a suspiciously jolly laugh. Completely normal.',
      next: 'hub',
    },
    busy: { text: "I'm sorry? I'm managing 27 disasters simultaneously. Would you like to be disaster number 28?", next: 'hub' },
    key: { text: "Is that... Santa's golden key? I mean, what key? I see no key.", next: 'key2' },
    key2: { speaker: 'You', text: "You're literally staring at it.", next: 'key3' },
    key3: {
      text: '...Fine. *unlocks the elevator* The elevator to Santa\'s Kitchen is now open. This never happened. Enjoy your memorable stay. Whether you like it or not.',
      action: (s) => {
        s.flags.elevatorOpen = true;
        s.items = s.items.filter((i) => i !== 'key');
      },
      next: 'END',
    },
  },

  frosty: {
    start: { text: "He promised me a vacation in the North Pole. Instead, I'm stuck in a hotel lobby. WITHOUT AIR CONDITIONING!", next: 'you1' },
    you1: { speaker: 'You', text: "You're literally made of snow.", next: 'feel' },
    feel: { text: 'AND? I HAVE FEELINGS!', next: 'hub' },
    hub: {
      text: (s) => (s.flags.frostyHatless
        ? 'My HAT. My beautiful HAT. Do NOT look at me.'
        : "What do you want? Make it quick. I'm melting emotionally."),
      choices: [
        { label: 'Can you help me find Santa?', next: 'hat' },
        { label: 'Where did you last see Santa?', next: 'last' },
        { label: 'Why are you so grumpy?', next: 'grumpy' },
      ],
    },
    hat: {
      text: 'Maybe. But first, answer me this. Do you think my hat looks fashionable?',
      choices: [
        { label: 'Absolutely stylish.', next: 'stylish' },
        { label: 'It looks like a flower pot.', next: 'pot' },
      ],
    },
    stylish: {
      text: 'FINALLY. Someone with taste. Fine... I saw Santa carrying a mysterious golden key. Then he sneezed near the tree and the key just... vanished. Into the presents. Probably.',
      action: (s) => { s.flags.frostyClue = true; },
      next: 'hub',
    },
    pot: { text: 'FLOWER POT?! I AM A FASHION ICON!', next: 'hub' },
    last: { text: "Somewhere. Sometime. Wearing red. ...Like Jingle's uniform, now that I think about it. No. Forget I said that. That's all you get for free.", next: 'hub' },
    grumpy: { text: 'Someone lit a fireplace on Floor 2 this morning. I can still feel it. In my SOUL.', next: 'hub' },
  },

  jingle: {
    start: { text: 'Need help? Absolutely! Follow me!', next: 'bump' },
    bump: { text: '*runs straight into a wall* ...Okay. Slight change of direction.', next: 'hub' },
    hub: {
      text: "Jingle, Santa's most trusted employee, at your service!",
      choices: [
        { label: 'Are you sure you work here?', next: 'work' },
        { label: 'Show me the way to Santa.', next: 'way' },
        { label: "What's that machine?", next: (s) => (s.flags.jingleCoins ? 'm6' : 'm1') },
        { label: 'Why are you carrying three suitcases?', next: 'suitcases' },
        { label: 'Have you ever met Santa?', next: 'met' },
        { label: "I'm out of coins.", next: 'broke', if: (s) => s.flags.jingleCoins && s.coins < 20 && !has(s, 'reindeer') },
      ],
    },
    work: { text: "I've been employee of the month for six months!", next: 'you2' },
    you2: { speaker: 'You', text: "That's impressive.", next: 'photo' },
    photo: { text: 'Yes! They keep forgetting to change the photograph.', next: 'hub' },
    way: { text: "Santa? Easy. He's... *checks hand* ...I wrote it on my hand. It washed off.", next: 'hub' },
    m1: { text: 'Behold! The most advanced machine in Hotel Hollyday!', next: 'm2' },
    m2: { speaker: 'You', text: "It's a vending machine.", next: 'm3' },
    m3: { text: 'Exactly. Advanced vending.', next: 'm4' },
    m4: { speaker: 'You', text: 'What does it sell?', next: 'm5' },
    m5: { text: 'Mostly things. Sometimes consequences.', next: 'm6' },
    m6: {
      text: (s) => s.flags.jingleCoins
        ? "Already gave you coins! ...Which I definitely didn't take from the machine."
        : "Here, take 15 coins to try it. Don't ask where I got them. Oh, and the Pocket Reindeer is great at finding hidden stuff.",
      action: (s) => {
        if (!s.flags.jingleCoins) { s.flags.jingleCoins = true; s.coins += 15; }
      },
      next: 'hub',
    },
    broke: {
      text: "*pulls 10 coins out of his sock* Here. Don't tell the machine. It has trust issues.",
      action: (s) => { s.coins += 10; },
      next: 'hub',
    },
    met: {
      text: 'Met him? Ho ho ho— I mean, HA HA HA. Every time I look in the mirror! ...Because it is a very festive mirror. Next question!',
      next: 'hub',
    },
    suitcases: { text: "These? One is yours, probably. One is a guest's. One might be a goat's. I lost them somewhere safe!", next: 'hub' },
  },

  machine: {
    back: 'SHOP', // where 'Back' in free chat goes
    start: { text: 'WELCOME, VALUED CUSTOMER. *BZZZT* ALL SALES ARE FINAL. ALL MISTAKES ARE YOURS.', next: 'SHOP' },
    // ----- Talking Potato -----
    potato: {
      text: (s) => {
        if (s.coins < 5) return poor();
        if (refuses()) return refusal();
        s.coins -= 5;
        if (!has(s, 'potato')) s.items.push('potato');
        s.go = 'potatoTalk';
        return '*CLUNK* TALKING POTATO DISPENSED. IT HAS OPINIONS. CLICK IT IN YOUR BAG TO HEAR MORE OF THEM.';
      },
      next: go,
    },
    potatoTalk: {
      speaker: 'Talking Potato',
      ai: 'potato',
      message: 'You were just bought from a vending machine. Introduce yourself rudely and give me a weird hint about where the elevator key is hidden.',
      next: 'SHOP',
    },

    // ----- Screaming Chicken -----
    chicken: {
      text: (s) => {
        if (s.coins < 5) return poor();
        if (refuses()) return refusal();
        s.coins -= 5;
        if (Math.random() < 0.2) {
          if (!has(s, 'potato')) s.items.push('potato');
          return '*CLUNK* ...THAT IS A POTATO. NOT A CHICKEN. CLOSE ENOUGH. NO REFUNDS.';
        }
        s.go = s.flags.hatCoin ? 'chickenAgain' : 'chicken1';
        return '*CLUNK* SCREAMING CHICKEN DISPENSED. *BAWK*... AAAAAAAAAAAAAAAAAAH!!!';
      },
      next: go,
    },
    chicken1: { speaker: 'Frosty', text: 'WHAT WAS THAT?! IS IT A FIREPLACE?! IS IT A FIRE-CHICKEN?!', next: 'chicken2' },
    chicken2: {
      speaker: 'You',
      text: '*Frosty jumps so hard his hat flies off. A shiny coin rolls out from under it. You pick it up.* (+5 coins)',
      action: (s) => {
        s.flags.hatCoin = true;
        s.flags.frostyHatless = true;
        s.coins += 5;
      },
      next: 'SHOP',
    },
    chickenAgain: { speaker: 'Frosty', text: 'STOP. DOING. THAT. There is nothing left under my hat except TRAUMA.', next: 'SHOP' },

    // ----- Glitter Bomb -----
    glitter: {
      text: (s) => {
        if (s.flags.glitterActive) return 'ONE DISASTER AT A TIME. PLEASE FINISH CLEANING YOUR PREVIOUS DISASTER.';
        if (s.coins < 5) return poor();
        if (refuses()) return refusal();
        s.coins -= 5;
        s.go = 'glitter1';
        return '*CLUNK* GLITTER BOMB DISPENSED. *FWOOMP* ...IT HAS BEEN DEPLOYED. ON RECEPTION. OOPS.';
      },
      next: go,
    },
    glitter1: { speaker: 'Merry', text: '...Who. Did. This.', next: 'glitter2' },
    glitter2: {
      speaker: 'Merry',
      text: 'Here is a toothbrush. Clean it. All of it. With this. There are three piles. I counted. Twice.',
      action: (s) => {
        s.flags.glitterActive = true;
        s.flags.glitterLeft = 3;
      },
      next: 'END',
    },

    // ----- Pocket Reindeer -----
    reindeer: {
      text: (s) => {
        if (has(s, 'reindeer')) return 'OUT OF STOCK. YOU ALREADY HAVE THE ONLY ONE. HE MISSES ME.';
        if (s.coins < 20) return poor();
        if (!s.flags.spiritJoke) {
          s.flags.spiritJoke = true;
          s.go = 'rd1';
          return 'INSUFFICIENT CHRISTMAS SPIRIT.';
        }
        s.coins -= 20;
        s.items.push('reindeer');
        return '*CLUNK* POCKET REINDEER DISPENSED. HE SNIFFS OUT HIDDEN THINGS. HE ALSO SNIFFS YOU. CONSTANTLY.';
      },
      next: go,
    },
    rd1: { speaker: 'You', text: 'What?', next: 'rd2' },
    rd2: { text: 'PLEASE INSERT 3 COINS.', next: 'rd3' },
    rd3: { speaker: 'Jingle', text: '*from across the lobby* Told you. Very advanced.', next: 'rd4' },
    rd4: {
      text: (s) => {
        s.coins -= 20;
        s.items.push('reindeer');
        return '*TAKES 20 COINS ANYWAY* *CLUNK* POCKET REINDEER DISPENSED. HE SNIFFS OUT HIDDEN THINGS. HE ALSO SNIFFS YOU. CONSTANTLY.';
      },
      next: 'SHOP',
    },

    // ----- Mystery Gift -----
    present: {
      text: (s) => {
        if (s.coins < 10) return poor();
        if (refuses()) return refusal();
        s.coins -= 10;
        const r = Math.random();
        if (r < 0.4) {
          s.coins += 25;
          return '*CLUNK* IT CONTAINS... 25 COINS?! THIS WAS A MISTAKE. MY MISTAKE.';
        }
        if (r < 0.7) {
          if (!has(s, 'sock')) s.items.push('sock');
          return '*CLUNK* IT CONTAINS A SINGLE SOCK. FESTIVE. USELESS. NON-REFUNDABLE.';
        }
        return '*CLUNK* IT CONTAINS COAL. THE MACHINE HAS JUDGED YOU.';
      },
      next: 'SHOP',
    },
  },

  tree: {
    start: {
      text: (s) => {
        if (s.flags.foundKey) return 'Just presents now. Your Pocket Reindeer is napping in one of them.';
        if (!has(s, 'reindeer')) return 'A very tall, very sparkly tree. There are HUNDREDS of presents under it. Searching them by hand would take until next Christmas. If only you had a good nose...';
        return "*Your Pocket Reindeer dives into the presents* ...sniff... SNIFF! He pops out holding a shiny GOLDEN KEY (and 5 coins). A tiny tag on the key is engraved: 'I deliver to every door. Usually the wrong one.'";
      },
      action: (s) => {
        if (has(s, 'reindeer') && !s.flags.foundKey) {
          s.flags.foundKey = true;
          s.flags.clue1 = true;
          s.items.push('key');
          s.coins += 5;
        }
      },
      next: 'END',
    },
  },

  elevator: {
    start: {
      text: "LOCKED. A tiny sign says: 'Elevator access through reception only. Reception will deny everything.'",
      next: 'END',
    },
  },

  // Cleaning the glitter
  scrub: {
    start: {
      speaker: 'You',
      text: (s) => `*scrub scrub scrub* ...${s.flags.glitterLeft} more to go. Your arm hurts. The toothbrush is judging you.`,
      next: 'END',
    },
  },
  glitterDone: {
    start: {
      text: '...Acceptable. Here are 10 coins. For your trouble. Not as an apology.',
      action: (s) => {
        s.coins += 10;
        s.flags.glitterActive = false;
      },
      next: 'END',
    },
  },

  // Clicking the potato in your bag
  potatoChat: {
    start: {
      ai: 'potato',
      message: (s) => (s.flags.elevatorOpen
        ? 'The player already unlocked the elevator. Roast them a little and wish them luck finding Santa.'
        : 'Give me another weird hint about where the elevator key is hidden. Roast me a little.'),
      next: 'END',
    },
  },
  // ===================================================================
  // FLOOR 2: SANTA'S KITCHEN
  // ===================================================================

  peppermint: {
    start: { speaker: 'You', text: 'Excuse me, can you tell me where Santa is?', next: 'p1' },
    p1: {
      text: 'SANTA? Santa left me with a kitchen full of chaos and NO RECIPE. Are you here to help, or to stand there like a raw potato?',
      next: 'hub',
    },
    hub: {
      text: (s) => {
        if (s.flags.northOpen) return 'The elevator is open. GO. Before I cry again.';
        if (has(s, 'pudding')) return '...What is that smell? Is that... is that PUDDING?';
        if (s.flags.nameDone) return 'Why are you still here? The recipe will not find ITSELF.';
        return 'SPEAK. Quickly. My soufflé is watching.';
      },
      choices: [
        { label: "Here's the Christmas pudding!", next: 'taste', if: (s) => has(s, 'pudding') && !s.flags.northOpen },
        { label: "What's your kitchen problem?", next: (s) => (s.flags.nameDone ? 'problemDone' : 'problem') },
        { label: 'I am an excellent cook.', next: 'cook' },
        { label: 'Can I see Santa\'s recipe?', next: 'recipe' },
      ],
    },
    cook: { text: 'Wonderful! Can you make a sandwich?', next: 'cook2' },
    cook2: { speaker: 'You', text: 'Sure.', next: 'cook3' },
    cook3: { text: 'WITHOUT BREAD.', next: 'hub' },
    recipe: {
      text: (s) => (s.flags.nameDone
        ? 'The recipe was TORN. Ginger ate part of it, the rest blew away near the oven. Find the pieces, find the ingredients, make the pudding!'
        : 'HA! Help me first. Nothing is free in this kitchen. Except insults.'),
      next: 'hub',
    },
    problem: {
      text: "I must invent Santa's new Christmas dessert, but I have... *whispers* ...CREATIVE BLOCK. Give it a NAME. A name worthy of ME.",
      next: 'judge',
    },
    judge: {
      judge: 'dessert',
      placeholder: 'Type a name for the dessert…',
      pass: 'judgePass',
    },
    judgePass: {
      text: 'Take my legendary FROST SUGAR. Now go. Find the rest of the recipe. Ginger knows something. He always knows something. He is just too scared to say it.',
      action: (s) => {
        if (!s.flags.nameDone) {
          s.flags.nameDone = true;
          s.items.push('sugar');
          s.coins += 10;
        }
      },
      next: 'hub',
    },
    problemDone: { text: 'You already cured my creative block. I am a GENIUS again. Thanks to me.', next: 'hub' },
    taste: { text: '*takes one bite* ...', next: 'taste2' },
    taste2: { text: "*a single tear rolls down his cheek* It's PERFECT. Just like Santa's. ...Fine. Before he vanished, Santa left me this mysterious delivery note.", next: 'note' },
    note: {
      speaker: 'You',
      text: "*You read the note:* 'Gone to the North Pole floor. Bring the pudding. Tell NO ONE. Especially Peppermint. - S' ...Scribbled in the corner: 'I carry more bags than anyone should.'",
      action: (s) => { s.flags.clue2 = true; },
      next: 'note2',
    },
    note2: { text: 'HE SAID WHAT?!', next: 'note3' },
    note3: {
      speaker: 'You',
      text: '*DING!* The elevator to the North Pole floor slides open, glowing.',
      action: (s) => { s.flags.northOpen = true; },
      next: 'END',
    },
  },

  ginger: {
    start: { text: "*hides behind a mixing bowl* AAAH! Please don't eat me! I'm mostly air and anxiety!", next: 'g1' },
    g1: { speaker: 'You', text: "Aren't you a dessert?", next: 'g2' },
    g2: { text: "THAT'S EXACTLY THE PROBLEM!", next: 'hub' },
    hub: {
      text: (s) => (s.flags.gingerTrust
        ? '*peeks out* ...You again. You still promise not to eat me, right?'
        : 'Maybe I know about Santa. But first, promise you won\'t eat me.'),
      choices: [
        { label: 'I found the recipe page!', next: 'page', if: (s) => has(s, 'page') && !s.flags.gaveCherry },
        { label: 'I promise.', next: 'promise', if: (s) => !s.flags.gingerTrust },
        { label: 'You look delicious.', next: 'delicious' },
        { label: "Do you know about Santa's recipe?", next: (s) => (s.flags.gingerTrust ? 'recipe' : 'notYet') },
        { label: 'Why are you hiding?', next: 'hiding' },
      ],
    },
    promise: {
      text: 'Okay... okay. I trust you. Mostly. Seventy percent.',
      action: (s) => { s.flags.gingerTrust = true; },
      next: 'recipe',
    },
    recipe: {
      text: "I ate a tiny piece of Santa's recipe. By accident! It was on a plate! I remember three symbols: a snowflake ❄️, a sparkle ✨ and a cherry 🍒. The rest of the page blew over near the OVEN. I am NOT going near the oven. I've seen what it does.",
      next: 'hub',
    },
    notYet: { text: 'Promise first! I have trust issues. And frosting issues.', next: 'hub' },
    delicious: { text: '*SCREAMS* *rolls under the counter and stays there for a while*', next: 'hub' },
    hiding: { text: "I have a family! Well... I HAD a family. They were all cookies. Santa ate them. Then the bellboy said 'ho ho' and winked at me. I have been hiding ever since.", next: 'hub' },
    page: { text: 'You went near the OVEN? For a recipe? For ME? *sniff*', next: 'page2' },
    page2: {
      text: "The recipe needs a Christmas Cherry. ...I have one. On my head. Take it. It grows back. ...I think.",
      action: (s) => {
        s.flags.gaveCherry = true;
        s.items.push('cherry');
      },
      next: 'page3',
    },
    page3: { speaker: 'You', text: '*Ginger bravely hands you his cherry. He looks very exposed.*', next: 'hub' },
  },

  fridgey: {
    start: { speaker: 'You', text: 'Do you know where Santa is?', next: 'f1' },
    f1: { text: 'Inside the fridge.', next: 'f2' },
    f2: { speaker: 'You', text: 'WHAT?!', next: 'f3' },
    f3: { text: "Just kidding. I haven't had visitors in hours. I'm bored.", next: 'hub' },
    hub: {
      text: "What's up? Besides my electricity bill.",
      choices: [
        { label: 'Open the fridge.', next: 'SHOP_FRIDGE' },
        { label: 'Tell me about Santa.', next: 'santa' },
        { label: "What's inside you?", next: 'inside' },
        { label: 'Why are you so rude?', next: 'rude' },
        { label: "I'm broke.", next: 'broke', if: (s) => s.coins < 5 && !has(s, 'sprinkles') },
      ],
    },
    santa: { text: 'He came in for a midnight snack, read a recipe, panicked, and left a note with Peppermint. Red sleeves. Smelled like luggage. Did not even close my door. Rude.', next: 'hub' },
    inside: { text: "Leftovers. Regrets. A secret compartment I'm definitely not telling you about. ...Oops.", next: 'hub' },
    rude: { text: "I'm not rude. I'm just naturally chill.", next: 'hub' },
    broke: { text: '*a coin rolls out of the ice tray* Take five. Leave me alone.', action: (s) => { s.coins += 5; }, next: 'hub' },

    // ----- Fridge items -----
    joke: {
      speaker: 'You',
      text: (s) => (s.flags.fridgeOpen
        ? '*You read another frozen joke out loud.*'
        : "*You read the frozen joke out loud:* 'Why did the snowman call his dog Frost? Because Frost BITES!'"),
      next: (s) => (s.flags.fridgeOpen ? 'jokeAgain' : 'joke2'),
    },
    joke2: { text: 'HAHAHAHAHA— *CLICK* ...Oh no. My secret compartment.', next: 'joke3' },
    joke3: {
      speaker: 'You',
      text: '*Something glitters inside: a jar of STAR SPRINKLES!*',
      action: (s) => {
        s.flags.fridgeOpen = true;
        if (!has(s, 'sprinkles')) s.items.push('sprinkles');
      },
      next: 'SHOP_FRIDGE',
    },
    jokeAgain: { text: "*wheezes* STOP. I'M GOING TO DEFROST.", next: 'SHOP_FRIDGE' },

    snowball: { speaker: 'You', text: '*You throw the Spicy Snowball. It is somehow spicy AND cold. It hits Peppermint.*', next: 'snow2' },
    snow2: { speaker: 'Chef Peppermint', text: 'WHO THREW THAT?!', next: 'snow3' },
    snow3: { speaker: 'Ginger', text: "NOT ME! I DON'T EVEN HAVE PROPER ARMS!", next: 'snow4' },
    snow4: {
      speaker: 'You',
      text: '*5 coins fall out of Peppermint\'s hat. You pick them up. Nobody saw. Probably.*',
      action: (s) => { s.coins += 5; },
      next: 'SHOP_FRIDGE',
    },

    leftovers: {
      speaker: 'You',
      text: (s) => {
        const r = Math.random();
        if (r < 0.35) {
          s.coins += 12;
          return "*It's a sandwich WITHOUT BREAD. Just the filling. Somehow there are 12 coins in it.*";
        }
        if (r < 0.7) return '*It is glowing soup. You drink it. You burp a small rainbow. Ginger screams.*';
        if (!has(s, 'fish')) s.items.push('fish');
        return '*It is a fish. It is wearing a tiny Santa hat. It does not explain itself.*';
      },
      next: 'SHOP_FRIDGE',
    },

    gingerbread: { speaker: 'Ginger', text: "WAIT. You're SELLING GINGERBREAD?! THEY'RE MY COUSINS!", next: 'gb2' },
    gb2: {
      speaker: 'Talking Gingerbread',
      ai: 'gingerbread',
      message: (s) => `Give me one helpful, funny hint for the kitchen. What I already have: ${s.items.join(', ') || 'nothing'}. Peppermint's name problem solved: ${!!s.flags.nameDone}. Recipe page found: ${has(s, 'page')}. Pudding made: ${has(s, 'pudding')}.`,
      next: 'SHOP_FRIDGE',
    },

    disguise: { speaker: 'Chef Peppermint', text: "NEW STAFF?! FINALLY! Chop the onions! Polish the spoons! Alphabetise the sprinkles!", next: 'dis2' },
    dis2: {
      speaker: 'Chef Peppermint',
      text: "And remember: Santa ALWAYS puts the cherry in first. That is why his puddings EXPLODE. The cherry goes on TOP. Obviously.",
      action: (s) => { if (!has(s, 'disguise')) s.items.push('disguise'); },
      next: 'SHOP_FRIDGE',
    },
  },

  oven: {
    start: {
      speaker: 'You',
      text: (s) => {
        if (has(s, 'page') || s.flags.gaveCherry) return '*The oven is still hot. Your Pocket Reindeer refuses to go near it again.*';
        if (!has(s, 'reindeer')) return "*It's VERY hot. There are crumbs and paper scraps everywhere. You'd need a good nose to find anything in here.*";
        return '*Your Pocket Reindeer jumps out, sniffs around the hot oven... and comes back with a torn, slightly toasted RECIPE PAGE!*';
      },
      action: (s) => {
        if (has(s, 'reindeer') && !has(s, 'page') && !s.flags.gaveCherry) s.items.push('page');
      },
      next: (s) => (has(s, 'page') && !s.flags.readPage ? 'read' : 'END'),
    },
    read: {
      speaker: 'You',
      text: "*The page is smudged:* 'First, the COLD one. The SPARKLE goes in the middle. The CHERRY on top, obviously. - Santa'",
      action: (s) => { s.flags.readPage = true; },
      next: 'END',
    },
  },

  bowl: {
    start: {
      speaker: 'You',
      text: (s) => {
        if (s.flags.puddingDone) return '*The bowl is empty. It still smells amazing.*';
        const need = [['sugar', '❄️ Frost Sugar'], ['sprinkles', '✨ Star Sprinkles'], ['cherry', '🍒 Christmas Cherry']];
        const missing = need.filter(([id]) => !has(s, id)).map(([, name]) => name);
        if (missing.length) return `*Santa's giant mixing bowl. You still need: ${missing.join(', ')}.*`;
        s.flags.mix = [];
        return '*You have all three ingredients! Time to make the pudding.*';
      },
      next: (s) => (!s.flags.puddingDone && ['sugar', 'sprinkles', 'cherry'].every((i) => has(s, i)) ? 'mix' : 'END'),
    },
    mix: {
      speaker: 'You',
      text: (s) => `Which ingredient goes in ${['first', 'second', 'last'][s.flags.mix.length]}?`,
      noChat: true,
      choices: [
        { label: '❄️ Frost Sugar', if: (s) => !s.flags.mix.includes('sugar'), next: (s) => addMix(s, 'sugar') },
        { label: '✨ Star Sprinkles', if: (s) => !s.flags.mix.includes('sprinkles'), next: (s) => addMix(s, 'sprinkles') },
        { label: '🍒 Christmas Cherry', if: (s) => !s.flags.mix.includes('cherry'), next: (s) => addMix(s, 'cherry') },
      ],
    },
    boom: { speaker: 'You', text: '*The bowl wobbles... rumbles... BOOM! Flour EVERYWHERE.*', next: 'boom2' },
    boom2: {
      speaker: 'Chef Peppermint',
      text: "MY KITCHEN!!! That is the WRONG ORDER! Even Santa isn't THAT bad! ...Okay, he is. TRY AGAIN!",
      action: (s) => { s.flags.mix = []; },
      next: 'END',
    },
    done: {
      speaker: 'You',
      text: '*The pudding begins to GLOW. Somewhere, a tiny elf choir sings. You made Santa\'s legendary Christmas pudding!*',
      action: (s) => {
        s.flags.puddingDone = true;
        s.items = s.items.filter((i) => !['sugar', 'sprinkles', 'cherry'].includes(i));
        s.items.push('pudding');
      },
      next: 'END',
    },
  },

  kitchenElevator: {
    start: {
      speaker: 'You',
      text: "*LOCKED. A sticky note says: 'North Pole floor. Staff and pudding only.'*",
      next: 'END',
    },
  },
  // ===================================================================
  // FLOOR 3: THE NORTH POLE
  // ===================================================================

  glitch: {
    start: { text: 'Everything is under control! ERROR. Everything is under control!', next: 'hub' },
    hub: {
      text: (s) => (s.flags.systemOn
        ? 'System online! ...I think. Please do not touch anything. Including me.'
        : 'Please wait... my brain is buffering.'),
      choices: [
        { label: 'Can I help reboot the system?', next: 'reboot', if: (s) => !s.flags.systemOn },
        { label: "What's wrong with the system?", next: 'sys' },
        { label: "What's the password?", next: 'pw' },
        { label: 'Have you tried restarting yourself?', next: 'self' },
      ],
    },
    sys: {
      text: 'The Christmas system crashed. I restarted it. Then I restarted the restart. Then I restarted the reindeer. Nothing works. ERROR.',
      next: 'hub',
    },
    pw: {
      text: "The password? I forgot it. I FORGOT IT. I forgot it. All I remember is... it's not really a password. It's a QUESTION. About Santa.",
      next: 'hub',
    },
    self: { text: '...*whirr* ...*click* ...Hello! Who are you? Have we met? Everything is under control!', next: 'hub' },
    reboot: {
      text: (s) => (has(s, 'globe')
        ? "YES! Press the buttons I say. Oh, you have a Frozen Snow Globe! It freezes my glitches. My instructions won't change. Probably."
        : 'YES! Press the buttons I say. But my instructions might... change. Slightly. Constantly. Sorry in advance.'),
      next: 'GLITCH_GAME',
    },
    rebootDone: {
      text: 'SYSTEM ONLINE! I did it! ...WE did it. Mostly you. The keypad on the golden door is awake now! It asks a question. I forgot which. ERROR.',
      action: (s) => { s.flags.systemOn = true; },
      next: 'hub',
    },
  },

  tinsel: {
    start: { text: 'HALT! Please address me as Captain.', next: 't1' },
    t1: { speaker: 'You', text: '...Captain?', next: 't2' },
    t2: {
      text: "Captain Tinsel. Greatest Christmas security officer of the North Pole. I don't follow orders. Orders follow me.",
      next: 'hub',
    },
    hub: {
      text: (s) => (s.flags.tinselPassed
        ? 'At ease, cadet. Thanks to me, the North Pole is safe. Mostly thanks to me.'
        : 'State your business, civilian.'),
      choices: [
        { label: 'Can I take the security test?', next: 'test', if: (s) => !s.flags.tinselPassed },
        { label: 'Do you know the password?', next: 'pw' },
        { label: 'What do you think of Rudolph?', next: 'rudolph' },
        { label: 'Have you ever completed a mission?', next: 'mission' },
      ],
    },
    pw: {
      text: (s) => {
        s.flags.tinselPw = ((s.flags.tinselPw || 0) + 1) % 3;
        return [
          'Of course I know it. It is... PASSWORD123. ...No? Then it was changed. By a criminal.',
          "It's RUDOLPH-IS-OVERRATED. ...It isn't? Well, it SHOULD be.",
          "It is 'Captain Tinsel is great'. Definitely. One hundred percent. I would bet my cape. ...Not the cape.",
        ][s.flags.tinselPw];
      },
      next: 'hub',
    },
    rudolph: { text: 'OVERRATED. A red nose? I have a CAPE. And a WHISTLE. *tweet*', next: 'hub' },
    mission: { text: "I was born for greatness. Unfortunately, greatness hasn't arrived yet. Last week I found Santa's sleigh parked in the hotel LUGGAGE room. Very suspicious. Nobody believed me.", next: 'hub' },
    test: {
      text: "A TEST? Yes. Among these presents, ONE is truly suspicious. Find it. I have labelled them all SUSPICIOUS. For efficiency.",
      next: 'pick',
    },
    pick: {
      text: 'Which present is truly suspicious, cadet?',
      noChat: true,
      choices: [
        { label: "🎁 A square present. Label: 'SUSPICIOUSLY SQUARE'", next: 'w1' },
        { label: "🎁 A ticking present. Label: 'SUSPICIOUS (also rhythmic)'", next: 'w2' },
        { label: "🎁 A tag says 'To: Santa. From: Jingle. DO NOT OPEN.'", next: 'right' },
        { label: "🦌 Captain Tinsel himself. Label: 'SUSPICIOUS (self-assessed)'", next: 'w3' },
        { label: "🎁 A present whispering 'I am not Glitch'", next: 'w4' },
      ],
    },
    w1: { text: 'CORRECT! ...Wait, no. It is socks. Suspicious socks, but socks. TRY AGAIN.', next: 'pick' },
    w2: { text: "It's a clock. For Santa. Because he is ALWAYS late. ...Still suspicious. But no.", next: 'pick' },
    w3: { text: 'How DARE— ...actually, fair. I have been acting very suspicious. But no. TRY AGAIN.', next: 'pick' },
    w4: { text: '...Glitch. Get out of the box.', next: 'w4b' },
    w4b: { speaker: 'Glitch', text: 'ERROR. I am a present. ERROR. I am a present.', next: 'pick' },
    right: { text: 'I KNEW IT. I knew it all along. (He did not.) Open it, cadet!', next: 'right2' },
    right2: {
      speaker: 'You',
      text: "*Inside is a small card:* 'I have been employee of the month for a very, very long time.'",
      action: (s) => {
        s.flags.tinselPassed = true;
        s.flags.clue3 = true;
        s.coins += 10;
      },
      next: 'right3',
    },
    right3: { text: 'A riddle! Riddle me THAT, cadet. ...I cannot. Please do not tell anyone. Here, 10 coins. For your silence.', next: 'hub' },
  },

  door: {
    start: {
      speaker: 'You',
      text: (s) => (s.flags.systemOn
        ? '*The keypad on the golden door blinks:* WHO IS SANTA?'
        : "*The keypad is dark. A sticky note says: 'SYSTEM OFFLINE. Ask Glitch. Do NOT ask Glitch.'*"),
      next: (s) => (s.flags.systemOn ? 'clues' : 'END'),
    },
    clues: {
      speaker: 'You',
      text: (s) => {
        const c = [
          s.flags.clue1 ? "'I deliver to every door. Usually the wrong one.'" : '??? (from the lobby)',
          s.flags.clue2 ? "'I carry more bags than anyone should.'" : '??? (from the kitchen)',
          s.flags.clue3 ? "'I have been employee of the month for a very, very long time.'" : '??? (Captain Tinsel has it)',
        ];
        return `*Your clues:* 1. ${c[0]} 2. ${c[1]} 3. ${c[2]}`;
      },
      next: 'ask',
    },
    ask: {
      ask: true,
      answer: 'jingle',
      placeholder: 'Type a name…',
      pass: 'open',
    },
    open: {
      speaker: 'You',
      text: '*ACCESS GRANTED.* The golden door rumbles... clicks... and swings open. Warm firelight spills out.',
      action: (s) => { s.flags.santaOpen = true; },
      next: 'END',
    },
  },

  // Extra help when the player keeps guessing wrong
  doorHints: [
    ['Glitch', "HINT LOADED: Who did you meet in the lobby who carries bags... and knows everyone's coins? ERROR. Too helpful?"],
    ['Glitch', "BIG HINT: His name rhymes with 'single'. ...And 'mingle'. And 'tingle'. Please wait, my brain is buffering."],
  ],

  // The keypad's answers to wrong names: [who says it, what they say]
  wrongNames: {
    tinsel: ['Captain Tinsel', 'FINALLY, someone recognises greatness! ...But no. I am far too busy to be Santa.'],
    merry: ['Glitch', "ERROR. Merry can't even find the reception desk. ERROR."],
    frosty: ['Glitch', 'ERROR. Santa does not melt near fireplaces. Santa USES fireplaces.'],
    glitch: ['Glitch', 'Me? ME? ...Please wait, my brain is buffering... No. I would remember that. Probably.'],
    peppermint: ['Glitch', 'ERROR. Santa is jolly. Peppermint has never been jolly. Not once.'],
    ginger: ['Glitch', 'ERROR. Santa eats cookies. Ginger IS a cookie. Conflict detected.'],
    fridgey: ['Glitch', 'ERROR. Santa does not live in a fridge. ...Have you checked, though?'],
    rudolph: ['Captain Tinsel', 'RUDOLPH?! Overrated AND wrong.'],
    potato: ['Glitch', 'ERROR. The potato is many things. Santa is not one of them.'],
    santa: ['Glitch', "ERROR. Yes, Santa is Santa. But WHO is he really? Check your clues."],
    default: ['Glitch', 'ACCESS DENIED. ERROR. Wrong. ERROR. Wrong. Read the clues again!'],
  },

  ending: {
    start: {
      speaker: 'You',
      text: '*The room is warm and quiet. A fire crackles. Three suitcases sit in the corner... and a bellboy uniform hangs on the coat stand.*',
      next: 'e2',
    },
    e2: { speaker: 'You', text: '...Hello? Santa?', next: 'END' },
    jingle1: { speaker: 'Jingle', text: 'Took you long enough.', next: 'jingle2' },
    jingle2: { speaker: 'You', text: 'JINGLE?!', next: 'jingle3' },
    jingle3: {
      speaker: 'Jingle',
      text: "Your luggage is missing! ...Just kidding. I know exactly where it is. I always did.",
      next: 'END',
    },
    santa1: { speaker: 'Santa', text: 'HO HO HO! Surprised?', next: 'santa2' },
    santa2: {
      speaker: 'Santa',
      text: 'Best way to find someone with real Christmas spirit? Hide, and see who keeps looking.',
      next: 'santa3',
    },
    santa3: {
      speaker: 'Santa',
      text: "You survived Merry's customer service, fixed a kitchen, and rebooted the North Pole. That deserves a gift.",
      next: 'END',
    },
  },

  // Supply terminal on the North Pole floor
  supply: {
    back: 'SHOP_NORTH',
    restart: { speaker: 'You', text: '*You press the Restart Button. Everything restarts. Nothing changes.*', next: 'restart2' },
    restart2: { speaker: 'Glitch', text: 'SEE? WORKS PERFECTLY. I love that button.', next: 'SHOP_NORTH' },
    nose: { speaker: 'You', text: "*Rudolph's Spare Nose glows bright red in your hand.*", next: 'nose2' },
    nose2: { speaker: 'Captain Tinsel', text: 'PUT THAT AWAY. OVERRATED! I can SEE it glowing. It is MOCKING me.', next: 'SHOP_NORTH' },
    blizzard: {
      speaker: 'You',
      text: '*You open the Bottled Blizzard. It snows indoors. Mostly on Glitch.*',
      action: (s) => { s.flags.snowBurst = Date.now(); },
      next: 'blizzard2',
    },
    blizzard2: { speaker: 'Glitch', text: 'ERROR: weather.exe has stopped responding. ...It is very pretty though.', next: 'SHOP_NORTH' },
    globe: { speaker: 'You', text: '*You shake the Frozen Snow Globe. Time freezes for three seconds. Captain Tinsel is frozen mid-salute.*', next: 'globe2' },
    globe2: {
      speaker: 'Glitch',
      text: 'Ooh! That freezes glitches! If you hold it, my instructions will stop changing. Mostly.',
      action: (s) => { if (!has(s, 'globe')) s.items.push('globe'); },
      next: 'SHOP_NORTH',
    },
    gift: {
      speaker: 'You',
      text: (s) => {
        const r = Math.random();
        if (has(s, 'sock') && !has(s, 'socks') && r < 0.5) {
          s.items = s.items.filter((i) => i !== 'sock');
          s.items.push('socks');
          return "*It's... the OTHER sock! Your pair is complete. You feel whole.*";
        }
        if (r < 0.5) {
          s.coins += 25;
          return '*25 coins! The terminal beeps angrily.*';
        }
        return '*It is coal. Even the North Pole has judged you.*';
      },
      next: 'SHOP_NORTH',
    },
  },
};