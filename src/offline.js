// Written replies used when the AI is not available (or not used at all).
// The game is fully playable with these alone.

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const has = (s, item) => s.items.includes(item);

// ---------- Free chat: each character's own replies ----------
const CHAT = {
  merry: [
    'Welcome to Hotel Hollyday! We guarantee a memorable stay. Whether you like it or not.',
    "Our thinking department is closed. Please hold. Forever.",
    "I'm sorry, I didn't understand that. But I will smile as if I did.",
    "That is an excellent question. I will forward it to the manager. We don't have a manager.",
    'Everything in this hotel is perfectly normal. Please ignore the snowman sobbing behind you.',
  ],
  frosty: [
    "I'm too overheated to think right now. Ask me again when I've cooled down.",
    "Please don't stand so close. I'm emotionally cold, not just physically.",
    'Do you know what it is like to be a snowman in a heated lobby? It is TRAGIC.',
    'I would answer, but I am busy being fashionable.',
    'Is it hot in here or is it just my entire existence?',
  ],
  jingle: [
    "Your luggage is missing! But don't worry, I lost it somewhere safe!",
    "Santa's most trusted employee, at your service! ...Ho ho— I mean, hello!",
    'I know a secret passage for that! It is... somewhere. Behind something.',
    "Coins? What coins? I have never seen a coin in my life. *jingles loudly*",
    'Employee of the month! For a very, very long time.',
  ],
  machine: [
    'INPUT NOT RECOGNISED. PLEASE INSERT COINS OR REGRET.',
    'I AM A VENDING MACHINE. I DO NOT DO FEELINGS. I DO SNACKS AND CONSEQUENCES.',
    '*BZZT* QUESTION REJECTED. IT LOOKED AT ME WRONG.',
    'JINGLE, IF THAT IS YOU, I AM CALLING SECURITY.',
    'PROCESSING... PROCESSING... NO.',
  ],
  peppermint: [
    'WHAT?! Speak up! I cannot hear you over the sound of my own GENIUS.',
    'That is the WORST thing anyone has said in my kitchen. And Ginger once sneezed in the soup.',
    'Can you make a sandwich? WITHOUT BREAD? No? Then stop talking.',
    'I do not have time for this. My soufflé is watching.',
    'Interesting. WRONG, but interesting.',
  ],
  ginger: [
    "Please don't eat me! I'm mostly air and anxiety!",
    "I have a family! Well... I HAD a family. They were all cookies.",
    '*hides behind a mixing bowl* ...Is it safe? Are you hungry?',
    "I don't know anything! Except a few recipe symbols. And your snack schedule.",
    'You look friendly. That is exactly what the last person who ate a muffin looked like.',
  ],
  fridgey: [
    "I'm not rude. I'm just naturally chill.",
    'Cool story. Literally. I keep it at four degrees.',
    'I would help, but that sounds like a job. I avoid those.',
    "What's inside me? Leftovers. Regrets. And a secret I'm definitely not telling you about. Oops.",
    "Peppermint says I have no job. And yet, I'm the coolest employee here.",
  ],
  glitch: [
    'ERROR 503: brain unavailable. Have you tried restarting the reindeer?',
    'Please wait... my brain is buffering. Please wait... my brain is buffering.',
    'Everything is under control! ERROR. Everything is under control!',
    'I tried to answer, but I restarted myself by accident. Hello! Who are you?',
    'Have you tried turning it off and on again? I have. Twice. On a reindeer.',
  ],
  tinsel: [
    "Please address me as Captain.",
    "I don't follow orders. Orders follow me.",
    'I was born for greatness. Unfortunately, greatness has not arrived yet.',
    'SUSPICIOUS. Everything you just said is SUSPICIOUS. Including the commas.',
    'Rudolph would never say that. Rudolph is OVERRATED.',
  ],
  terminal: [
    'ERROR 404: ANSWER NOT FOUND. HELLO ANYWAY.',
    'BOOTING... BOOTING... I FORGOT WHAT YOU ASKED.',
    'CAPTAIN TINSEL HAS MARKED YOUR QUESTION AS SUSPICIOUS.',
    'PLEASE SELECT A PRODUCT. TALKING IS NOT A PRODUCT.',
    'LOADING SARCASM... 100%. WOW. GREAT QUESTION.',
  ],
};

export function offlineChat(npcKey) {
  return pick(CHAT[npcKey] || CHAT.glitch);
}

// ---------- Hints that follow your progress ----------
const HINTS = {
  potato: (s) => {
    if (s.flags.elevatorOpen) {
      return pick([
        "You found the key AND opened the elevator. I'm almost impressed. Almost. Go find Santa, you overgrown fry.",
        'Why are you still talking to a potato? The elevator is OPEN. Go!',
      ]);
    }
    if (has(s, 'key')) return 'You have a golden key and you are talking to a POTATO? Show it to the receptionist who pretends everything is normal.';
    if (has(s, 'reindeer')) return 'Your new reindeer has a better nose than you. Let him sniff somewhere sparkly... where gifts sleep under green branches.';
    if (!s.flags.jingleCoins) return 'You are poor. I can tell. Talk to the bellboy. He always has coins. Suspiciously many.';
    return 'Have you checked somewhere people usually forget to look? Like... under things? And something in that machine has antlers and a better nose than you.';
  },
  gingerbread: (s) => {
    if (s.flags.northOpen) return 'The elevator is open! Go! And never come back for my cousins!';
    if (has(s, 'pudding')) return 'You made the pudding! Take it to the shouty chef. He cries when he is happy. It is terrifying.';
    if (has(s, 'sugar') && has(s, 'sprinkles') && has(s, 'cherry')) {
      return 'You have everything! Mix it at the bowl. Cold first, sparkly in the middle, cherry on top. Like a fancy hat.';
    }
    if (!s.flags.nameDone) return 'Peppermint needs a dessert name. Be dramatic! Be festive! Do NOT say "cake". He will scream.';
    if (!s.flags.gingerTrust) return 'Ginger knows the recipe symbols, but he only trusts people who PROMISE not to eat him.';
    if (!has(s, 'page') && !s.flags.gaveCherry) return 'The torn recipe page is near the hot oven. Your Pocket Reindeer has a great nose. Just saying.';
    if (!s.flags.gaveCherry) return 'Show Ginger the recipe page. He has something on his head you need. Poor guy.';
    if (!has(s, 'sprinkles')) return 'Fridgey has a secret compartment. It pops open when he laughs. Try a Frozen Joke!';
    return 'Collect the three ingredients: Frost Sugar, Star Sprinkles and a Christmas Cherry.';
  },
};

export function offlineHint(npcKey, state) {
  const h = HINTS[npcKey];
  return h ? h(state) : offlineChat(npcKey);
}

// ---------- Peppermint judges your dessert name (no AI needed) ----------
const FESTIVE = [
  'christmas', 'xmas', 'santa', 'jingle', 'snow', 'frost', 'merry', 'holly', 'jolly', 'peppermint', 'candy',
  'ginger', 'pudding', 'cocoa', 'chocolate', 'reindeer', 'elf', 'star', 'sparkle', 'magic', 'miracle', 'winter',
  'ice', 'icy', 'north', 'pole', 'sleigh', 'bell', 'tinsel', 'cinnamon', 'caramel', 'cream', 'mistletoe', 'cookie',
  'deluxe', 'supreme', 'legendary', 'royal', 'golden', 'glitter', 'blizzard', 'avalanche', 'explosion', 'volcano',
  'galaxy', 'dream', 'cloud', 'cherry', 'sugar', 'plum', 'fudge', 'berry', 'cake', 'pie', 'tart', 'surprise',
];
const BORING = ['cake', 'pudding', 'dessert', 'food', 'sweet', 'nice', 'good', 'test', 'idk', 'nothing', 'asdf'];

export function offlineJudge(answer) {
  const text = answer.toLowerCase();
  const words = text.split(/[^a-z]+/).filter(Boolean);
  const festive = words.filter((w) => FESTIVE.some((f) => w.includes(f))).length;

  let score = 3;
  if (words.length >= 2) score += 2;
  if (words.length >= 3) score += 1;
  score += Math.min(festive, 3);
  if (/!|\?/.test(answer)) score += 1;
  if (words.length === 1 && BORING.includes(words[0])) score = 2;
  if (words.length === 0) score = 1;
  score = Math.max(1, Math.min(10, score));

  const name = answer.length > 40 ? `${answer.slice(0, 40)}…` : answer;
  let reply;
  if (score >= 9) {
    reply = pick([
      `"${name}"?! *drops spoon* MAGNIFICENT. A MASTERPIECE. ${score} out of 10. I may cry. I am crying.`,
      `"${name}"... *slow clap* FINALLY, someone with TASTE. ${score} out of 10!`,
    ]);
  } else if (score >= 7) {
    reply = pick([
      `"${name}". Hmm. HMM. ...Acceptable. ${score} out of 10. Do not let it go to your head.`,
      `"${name}"! Not bad. Not GENIUS like me, but not bad. ${score} out of 10.`,
    ]);
  } else if (score >= 4) {
    reply = pick([
      `"${name}"? That sounds like something Fridgey would name. ${score} out of 10. MORE DRAMA! TRY AGAIN!`,
      `"${name}". It is... fine. FINE is not a flavour! ${score} out of 10. AGAIN!`,
    ]);
  } else {
    reply = pick([
      `"${name}"?! DISGUSTING. ${score} out of 10. Make it FESTIVE! Make it DRAMATIC! TRY AGAIN!`,
      `"${name}". I have heard better names from a potato. ${score} out of 10. NEXT!`,
    ]);
  }
  return { pass: score >= 7, score, reply };
}