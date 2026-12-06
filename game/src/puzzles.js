// puzzles.js — the story puzzles: what happens when Mara looks at, uses, or combines
// things. One job: the rules. Nothing here draws; it only changes state and speaks.
// The chain is deliberately story-shaped, never combine-everything-with-everything:
//   letter (read) -> Finn trusts Mara -> brass key -> sea chest -> matches
//   oil can -> lantern -> matches -> lit lamp -> the ending.

import { flag, giveItem, hasItem, queueSay, say, setFlag, state, takeItem, toast } from './world.js';
import { finnReacts, readChart, readLetter, talkToFinn } from './dialogue.js';
import { playSound } from './audio.js';

// --- examining a hotspot -------------------------------------------------------

export function examineHotspot(id) {
  if (id === 'lantern') {
    if (flag('lanternLit')) {
      say('Mara', 'The lamp burns steady and gold. The ships will see us tonight.');
    } else if (flag('lanternOiled')) {
      say('Mara', 'The wick is oiled and waiting. It needs only a flame — and the matches are in the sea chest.');
    } else {
      say('Mara', 'The brass lantern is dry as bone. No oil, no light — and the ships are out there in the dark.');
    }
  } else if (id === 'chart') {
    readChart();
  } else if (id === 'chest') {
    if (flag('chestOpen')) {
      say('Mara', "Father's sea chest, open at last. The matches were inside, just like his letter said.");
    } else {
      say('Mara', "Locked tight. The keyhole is shaped like a little gull — and I don't have the key.");
    }
  }
}

// --- using an inventory item on a hotspot ----------------------------------------

export function useItemOnHotspot(itemId, hotspotId) {
  if (hotspotId === 'lantern') {
    if (itemId === 'oil') return useOilOnLantern();
    if (itemId === 'matches') return useMatchesOnLantern();
    if (itemId === 'key') return say('Mara', 'The lantern has no keyhole — it needs oil, then a flame.');
    return say('Mara', "That won't light the lamp.");
  }
  if (hotspotId === 'chest') {
    if (itemId === 'key') return useKeyOnChest();
    if (itemId === 'oil') return say('Mara', 'Oil on a locked chest? No — the lock needs a key.');
    if (itemId === 'matches') return say('Mara', 'I could burn the chest down, I suppose. Father would haunt me.');
    return say('Mara', "That won't open the chest.");
  }
  if (hotspotId === 'chart') {
    return say('Mara', 'The chart only wants to be read — it is already doing its job.');
  }
  return false;
}

function useOilOnLantern() {
  if (flag('lanternLit')) return say('Mara', 'She is already burning. No more oil needed.');
  if (flag('lanternOiled')) return say('Mara', 'The lantern is already oiled. Now it needs a flame.');
  setFlag('lanternOiled');
  takeItem('oil');
  playSound('pour');
  queueSay('Mara', 'Oil in, wick soaked. She smells like a working lighthouse again.');
  finnReacts('oiled');
  toast('The lantern is oiled — it needs a flame.', 3);
  return true;
}

function useMatchesOnLantern() {
  if (flag('lanternLit')) return say('Mara', 'She is already burning bright.');
  if (!flag('lanternOiled')) {
    return say('Mara', 'Strike a match now and the dry wick would only smoke. Oil first — the can is in my pack.');
  }
  setFlag('lanternLit');
  state.spark = { x: 366, y: 396, until: state.time + 1.4 };
  playSound('strike');
  setTimeout(() => playSound('chime'), 500);
  queueSay('Mara', 'There she is… there she is! Light, at last!');
  queueSay('Finn', 'Look at her burn, Mara. Your father would be proud.');
  setTimeout(() => {
    state.phase = 'ending';
    setFlag('endingShown');
    playSound('chime');
  }, 2600);
  return true;
}

function useKeyOnChest() {
  if (flag('chestOpen')) return say('Mara', 'Already open — the matches were inside.');
  if (!hasItem('key')) return say('Mara', "I don't have the key. Finn was keeping it — I should talk to him.");
  setFlag('chestOpen');
  setFlag('matchesFound');
  giveItem('matches');
  playSound('unlock');
  queueSay('Mara', 'The key turns — and there they are. A box of matches, dry as tinder, and a second note in Father\'s hand.');
  finnReacts('chest');
  toast('Found: matches! Now light the lantern.', 3);
  return true;
}

// --- clicking Finn, or an inventory item by itself -------------------------------

export function clickFinn() {
  talkToFinn();
  if (flag('keyGiven') && !hasItem('key') && !flag('chestOpen')) {
    giveItem('key');
    toast('Finn gave you the brass key.', 3);
  }
  return true;
}

export function useItemAlone(itemId) {
  if (itemId === 'letter') {
    readLetter();
    return true;
  }
  if (itemId === 'oil') {
    say('Mara', 'Lamp oil, half a can. Enough for one good lighting — if the wick is dry, this is the answer.');
    return true;
  }
  if (itemId === 'key') {
    say('Mara', "Father's brass key. It fits the sea chest, and only the sea chest — Finn said so.");
    return true;
  }
  if (itemId === 'matches') {
    say('Mara', 'Dry matches. One strike, one flame — best saved for the lantern.');
    return true;
  }
  return false;
}

// --- the ending ------------------------------------------------------------------

export function endingTitle() {
  return 'The beam turns.';
}

export function endingText() {
  return 'Somewhere out at sea, a ship turns toward home. The lamp is lit, the letter is kept, and Mara is the keeper now.';
}
