// world.js — the whole game state in one place, and the small helpers that read it.
// One job: know what is true right now (flags, inventory, where Mara is, what is said).

import { FINN, MARA_START } from './config.js';

// Fresh state for a new playthrough. Mara starts with her father's letter and the oil can;
// the brass key and the matches are earned through the story, never found by guessing.
export function newGameState() {
  return {
    phase: 'intro', // intro | play | ending
    time: 0, // seconds since boot, drives waves, gull and the beam sweep
    seed: 1,
    mara: { x: MARA_START.x, y: MARA_START.y, targetX: MARA_START.x, facing: 1, walking: false, bob: 0 },
    finn: { x: FINN.x, y: FINN.y },
    gull: { x: 520, y: 130 },
    inventory: ['letter', 'oil'],
    selectedItem: null, // the id of the inventory item held ready to use, or null
    flags: {
      letterRead: false,
      chartRead: false,
      lanternOiled: false,
      lanternLit: false,
      chestOpen: false,
      keyGiven: false,
      matchesFound: false,
      finnMet: false,
      endingShown: false,
    },
    dialogue: null, // { speaker, text, onDone } while a line is on screen
    dialogueQueue: [],
    toast: null, // short one-line narration at the top of the scene
    toastUntil: 0,
    soundOn: true,
    shotMode: null, // set by shots.js when ?shot= is staging a screenshot
    spark: null, // a match-flame spark shown while lighting the lantern
    beamAngle: -0.5,
  };
}

export const state = newGameState();

// --- inventory ---------------------------------------------------------------

export function hasItem(id) {
  return state.inventory.includes(id);
}

export function giveItem(id) {
  if (!hasItem(id)) state.inventory.push(id);
}

export function takeItem(id) {
  state.inventory = state.inventory.filter((item) => item !== id);
  if (state.selectedItem === id) state.selectedItem = null;
}

// --- flags -------------------------------------------------------------------

export function flag(name) {
  return !!state.flags[name];
}

export function setFlag(name) {
  state.flags[name] = true;
}

// --- dialogue ----------------------------------------------------------------

export function say(speaker, text, onDone) {
  state.dialogue = { speaker, text, onDone: onDone || null };
}

export function queueSay(speaker, text, onDone) {
  state.dialogueQueue.push({ speaker, text, onDone: onDone || null });
  if (!state.dialogue) advanceDialogue();
}

export function advanceDialogue() {
  if (state.dialogue && state.dialogue.onDone) {
    const done = state.dialogue.onDone;
    state.dialogue.onDone = null;
    done();
  }
  state.dialogue = state.dialogueQueue.shift() || null;
}

export function talking() {
  return state.dialogue !== null;
}

// --- narration toast -----------------------------------------------------------

export function toast(text, seconds) {
  state.toast = text;
  state.toastUntil = state.time + (seconds || 3);
}

// --- movement ------------------------------------------------------------------

export function walkMaraTo(x, done) {
  state.mara.targetX = Math.max(40, Math.min(1240, x));
  state.mara.walkDone = done || null;
}

export function maraArrived() {
  return Math.abs(state.mara.x - state.mara.targetX) < 3;
}
