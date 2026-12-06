// shots.js — screenshot staging: ?shot=<name>&seed=… puts the game into a fixed,
// fully-played frame and raises window.__shotReady when it is final.
// One job: make each screenshot a real render of the game's own code, staged, never faked.

import { HOTSPOTS } from './config.js';
import { giveItem, queueSay, say, setFlag, state, takeItem, toast } from './world.js';

// Every shot the game can stage, in the order shots.json lists them.
export const SHOT_NAMES = ['cover', 'dialogue', 'puzzle', 'ending'];

function setMara(x, y) {
  state.mara.x = x;
  state.mara.y = y;
  state.mara.targetX = x;
  state.mara.walking = false;
}

function stageCover() {
  // The cover must show everything at once: the painted scene, Mara, Finn, all three
  // hotspots glowing, a dialogue line on screen, and the inventory strip with objects.
  state.phase = 'play';
  setMara(950, 596);
  state.finn.x = 740;
  giveItem('key');
  state.dialogue = null;
  state.dialogueQueue = [];
  say('Finn', "The lamp's been dry for weeks, Mara. But the oil can's in your hand — pour it in.");
  // Hover the lantern so the cursor label names what answers back.
  state.mouse = { x: HOTSPOTS.lantern.x + 40, y: HOTSPOTS.lantern.y + 60 };
  state.hover = { kind: 'hotspot', id: 'lantern', label: 'Look at Brass lantern' };
}

function stageDialogue() {
  // A real conversation: Mara stands on the shore by the chest while Finn, on the
  // jetty, tells her about the key — the box stays clear of both of them.
  state.phase = 'play';
  setMara(950, 596);
  state.finn.x = 740;
  setFlag('letterRead');
  state.dialogue = null;
  state.dialogueQueue = [];
  say('Finn', "Ah — you read it. Then you know more than most. Here: his key. I kept it for the day you'd come.");
  state.mouse = { x: 760, y: 470 };
}

function stagePuzzle() {
  // The middle of a puzzle: the lantern oiled and glowing amber, the matches selected,
  // the flame about to strike — no dialogue box, so Mara and the lantern stay in view.
  state.phase = 'play';
  setMara(430, 596);
  state.finn.x = 740;
  setFlag('lanternOiled');
  giveItem('key');
  giveItem('matches');
  state.selectedItem = 'matches';
  state.spark = { x: 366, y: 396, until: state.time + 3600 };
  state.dialogue = null;
  state.dialogueQueue = [];
  toast('The lantern is oiled — strike a match!', 3600);
  state.mouse = { x: HOTSPOTS.lantern.x + 40, y: HOTSPOTS.lantern.y + 60 };
  state.hover = { kind: 'hotspot', id: 'lantern', label: 'Use the matches on Brass lantern' };
}

function stageEnding() {
  // The solved state: chest open, lamp lit, beam sweeping, the ending on screen.
  state.phase = 'ending';
  setMara(950, 596);
  state.finn.x = 740;
  setFlag('lanternOiled');
  setFlag('lanternLit');
  setFlag('chestOpen');
  setFlag('matchesFound');
  giveItem('key');
  giveItem('matches');
  takeItem('oil');
  state.dialogue = null;
  state.dialogueQueue = [];
  state.mouse = null;
}

// Read the query once at boot. Returns true when a shot was staged.
export function stageShotFromQuery() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seed = Number.parseInt(params.get('seed') || '1', 10);
  state.seed = Number.isFinite(seed) ? seed : 1;
  if (!shot || !SHOT_NAMES.includes(shot)) return false;
  state.shotMode = shot;
  // A fixed clock so waves, sparkles and the beam never differ between takes.
  state.time = shot === 'ending' ? 4.2 : 2.6;
  if (shot === 'cover') stageCover();
  else if (shot === 'dialogue') stageDialogue();
  else if (shot === 'puzzle') stagePuzzle();
  else if (shot === 'ending') stageEnding();
  // One frame, then the screenshot tool may take it.
  requestAnimationFrame(() => {
    window.__shotReady = true;
  });
  return true;
}
