// input.js — mouse and keyboard, and the custom cursor that says what answers back.
// One job: turn a click into the game's next step. Mara walks to a hotspot first,
// then uses it; an inventory item selected first is used on what she clicks next.

import { FINN, HOTSPOTS, HOTSPOT_STAND, VIEW_H, VIEW_W } from './config.js';
import { advanceDialogue, flag, state, talking, walkMaraTo } from './world.js';
import { clickFinn, examineHotspot, useItemAlone, useItemOnHotspot } from './puzzles.js';
import { playSound, toggleSound } from './audio.js';
import { itemAtPoint } from './inventory.js';
import { openingLine } from './dialogue.js';

let canvas = null;
let scale = 1;
let offsetX = 0;
let offsetY = 0;

export function bindInput(canvasEl) {
  canvas = canvasEl;
  resize();
  window.addEventListener('resize', resize);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('keydown', onKeyDown);
}

// The canvas fills the window while keeping the game's 1280x720 frame.
function resize() {
  const s = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  scale = s;
  offsetX = (window.innerWidth - VIEW_W * s) / 2;
  offsetY = (window.innerHeight - VIEW_H * s) / 2;
}

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / (rect.width / VIEW_W),
    y: (event.clientY - rect.top) / (rect.height / VIEW_H),
  };
}

function hotspotAt(px, py) {
  for (const hs of Object.values(HOTSPOTS)) {
    if (px >= hs.x && px <= hs.x + hs.w && py >= hs.y && py <= hs.y + hs.h) return hs;
  }
  return null;
}

function finnAt(px, py) {
  return px >= FINN.x - 34 && px <= FINN.x + 40 && py >= FINN.y - 34 && py <= FINN.y + 84;
}

function soundButtonAt(px, py) {
  const dx = px - (VIEW_W - 34), dy = py - 34;
  return dx * dx + dy * dy <= 20 * 20;
}

function onPointerMove(event) {
  const p = toGameCoords(event);
  state.mouse = p;
  updateHover(p);
}

function updateHover(p) {
  if (state.phase !== 'play' || talking()) {
    state.hover = null;
    return;
  }
  const hs = hotspotAt(p.x, p.y);
  if (hs) {
    const verb = state.selectedItem ? `Use ${itemName(state.selectedItem)} on` : hs.verb;
    state.hover = { kind: 'hotspot', id: hs.id, label: `${verb} ${hs.label}` };
    return;
  }
  if (finnAt(p.x, p.y)) {
    state.hover = { kind: 'finn', label: 'Talk to Finn' };
    return;
  }
  const item = itemAtPoint(p.x, p.y);
  if (item) {
    state.hover = { kind: 'item', id: item, label: `Pick up ${itemName(item)}` };
    return;
  }
  if (soundButtonAt(p.x, p.y)) {
    state.hover = { kind: 'sound', label: state.soundOn ? 'Mute the sound' : 'Turn the sound on' };
    return;
  }
  state.hover = null;
}

function itemName(id) {
  return { letter: 'the letter', oil: 'the oil can', key: 'the brass key', matches: 'the matches' }[id] || id;
}

// After Mara walks somewhere, run the queued action once she arrives.
let pendingAction = null;

function afterWalk(action) {
  pendingAction = action;
}

function onPointerDown(event) {
  const p = toGameCoords(event);
  state.mouse = p;
  playSound('click');

  if (state.phase === 'intro') {
    state.phase = 'play';
    openingLine();
    return;
  }
  if (state.phase === 'ending') {
    location.reload();
    return;
  }
  if (talking()) {
    advanceDialogue();
    return;
  }
  if (soundButtonAt(p.x, p.y)) {
    toggleSound();
    return;
  }

  const item = itemAtPoint(p.x, p.y);
  if (item) {
    if (state.selectedItem === item) {
      state.selectedItem = null;
      useItemAlone(item);
    } else {
      state.selectedItem = item;
      playSound('pickup');
    }
    return;
  }

  const hs = hotspotAt(p.x, p.y);
  if (hs) {
    const stand = HOTSPOT_STAND[hs.id];
    const itemId = state.selectedItem;
    walkMaraTo(stand.x);
    afterWalk(() => {
      if (itemId) {
        useItemOnHotspot(itemId, hs.id);
        state.selectedItem = null;
      } else {
        examineHotspot(hs.id);
      }
    });
    return;
  }

  if (finnAt(p.x, p.y)) {
    walkMaraTo(state.finn.x - 90);
    afterWalk(() => clickFinn());
    return;
  }

  // An empty click is a walk order: Mara goes there, the held item is put away,
  // and any action queued for a hotspot she was walking to is cancelled.
  state.selectedItem = null;
  pendingAction = null;
  walkMaraTo(p.x);
}

// Walk Mara each frame; when she arrives, run whatever was queued.
export function updateMovement(dt) {
  const m = state.mara;
  const dx = m.targetX - m.x;
  if (Math.abs(dx) > 3) {
    m.walking = true;
    m.facing = dx > 0 ? 1 : -1;
    const step = 170 * dt * Math.sign(dx);
    m.x += Math.abs(step) > Math.abs(dx) ? dx : step;
    if (Math.random() < dt * 2) playSound('step');
  } else {
    m.walking = false;
    m.x = m.targetX;
    if (pendingAction) {
      const action = pendingAction;
      pendingAction = null;
      action();
    }
  }
}

function onKeyDown(event) {
  if (event.key === 'Escape' && talking()) {
    advanceDialogue();
    return;
  }
  if (event.key === 'm' || event.key === 'M') {
    toggleSound();
    return;
  }
  if (state.phase === 'intro' && (event.key === 'Enter' || event.key === ' ')) {
    state.phase = 'play';
    openingLine();
    return;
  }
  if (state.phase === 'ending' && (event.key === 'Enter' || event.key === ' ')) {
    location.reload();
    return;
  }
  const n = Number.parseInt(event.key, 10);
  if (n >= 1 && n <= 4 && state.inventory[n - 1]) {
    const id = state.inventory[n - 1];
    state.selectedItem = state.selectedItem === id ? null : id;
    playSound('pickup');
  }
}

// Exposed for shots.js: click a staged spot without a real pointer.
export function stageClickAt(px, py) {
  state.mouse = { x: px, y: py };
  updateHover({ x: px, y: py });
}
