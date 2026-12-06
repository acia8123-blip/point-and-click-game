// dialogue.js — every spoken line in the game, and Finn's memory of what Mara did.
// One job: decide what the characters say. Finn's lines change with the flags, so he
// remembers the letter, the chart, the oil and the chest — he never repeats his first hello.

import { flag, queueSay, say, setFlag } from './world.js';

// Mara's opening line, spoken when the intro is dismissed.
export function openingLine() {
  say('Mara', "The tide turns at dusk. Father's letter says: light the lamp, or the ships won't find the shore.");
}

// Reading the folded letter from the inventory. This is the story's key beat:
// only after Mara reads it will Finn trust her with the chest key.
export function readLetter() {
  if (flag('letterRead')) {
    say('Mara', '"Light the lamp before the tide turns, and mind the chest — the matches are inside." — Father');
    return;
  }
  setFlag('letterRead');
  queueSay('Mara', '"My dear Mara — light the lamp before the tide turns, and mind the chest. The matches are inside. Love, Father."');
  queueSay('Mara', 'The matches are inside the sea chest. But the chest is locked… and Finn is sitting right there.');
}

// The tide chart nailed to the cottage wall.
export function readChart() {
  if (flag('chartRead')) {
    say('Mara', 'High tide at dusk, marked in Father\'s hand: "LIGHT THE LAMP."');
    return;
  }
  setFlag('chartRead');
  say('Mara', 'High tide at dusk — and in Father\'s hand, underlined twice: "LIGHT THE LAMP."');
}

// Talking to Finn. Each branch is gated on the story flags, so the conversation
// moves forward instead of looping: greeting, then the letter, then the key,
// then the oil, then the chest, then the lighting.
export function talkToFinn() {
  if (!flag('finnMet')) {
    setFlag('finnMet');
    queueSay('Finn', "You're the keeper's girl. Mara, isn't it? He talked about you every dusk.");
    queueSay('Mara', "He left me this letter. It says to light the lamp — but the lantern is dry, and the chest is locked.");
    if (flag('letterRead')) {
      setFlag('keyGiven');
      queueSay('Finn', "Ah — you read it. Then you know more than most. Here: his key. I kept it for the day you'd come.");
    } else {
      queueSay('Finn', "A letter, eh? Read it first, girl. Your father wrote it for a reason — then come back to me.");
    }
    return;
  }

  if (!flag('letterRead')) {
    say('Finn', "Read your father's letter first, Mara. Then we'll talk about keys.");
    return;
  }

  if (!flag('keyGiven')) {
    setFlag('keyGiven');
    queueSay('Finn', "There. His brass key — it fits the sea chest, and only the sea chest. The matches are inside, just like he wrote.");
    queueSay('Mara', 'Thank you, Finn. I\'ll light her up before the tide turns.');
    return;
  }

  if (flag('chestOpen') && !flag('lanternLit')) {
    say('Finn', "You found his matches, I see. Strike one, girl. The lamp won't light itself.");
    return;
  }

  if (flag('lanternLit')) {
    say('Finn', 'Look at her burn, Mara. Your father would be proud. The ships will see us tonight.');
    return;
  }

  if (flag('lanternOiled')) {
    say('Finn', 'I can smell the oil from here. Now all she needs is a flame — and the matches are in that chest.');
    return;
  }

  if (flag('chartRead')) {
    say('Finn', "You read the chart too. Good. High tide at dusk — same as your father always said. Oil her up, then find a flame.");
    return;
  }

  say('Finn', 'The lamp\'s been dry for weeks, Mara. But the oil can\'s in your hand — pour it in, and we\'ll find a flame after.');
}

// Finn's one-liners when Mara does something in front of him.
export function finnReacts(event) {
  if (event === 'oiled') {
    say('Finn', 'That\'s the smell of a working lighthouse. Now — a flame.');
  } else if (event === 'chest') {
    say('Finn', 'There they are. Dry as tinder, just like he left them.');
  }
}
