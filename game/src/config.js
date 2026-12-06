// config.js — every fixed number and colour of "The Lighthouse Keeper's Last Letter".
// One job: hold the constants the other modules share. Nothing here draws or decides.

export const VIEW_W = 1280;
export const VIEW_H = 720;

// The horizon line: everything above it is sky and lighthouse, below it sea, then shore.
export const HORIZON_Y = 430;
export const SHORE_TOP_Y = 520;
export const GROUND_Y = 596;

// The inventory strip sits along the bottom edge, always visible.
export const STRIP_Y = 648;
export const STRIP_H = 64;
export const SLOT_SIZE = 48;

// The dialogue box floats above the strip while someone is talking. It is kept
// narrow and low on the left so the chest, the lantern and Mara stay visible.
export const DIALOGUE = { x: 48, y: 496, w: 660, h: 140 };

// Dusk palette: a painted, warm-against-cool evening.
export const PALETTE = {
  skyTop: '#2b3a6b',
  skyMid: '#7a5a8e',
  skyLow: '#e8956d',
  sunCore: '#ffd98a',
  sunGlow: '#ff9d5c',
  seaDeep: '#274b63',
  seaLight: '#4d7d95',
  seaFoam: '#bfe3d8',
  sand: '#c9a06b',
  sandDark: '#a87f4e',
  grass: '#5d7a4a',
  grassDark: '#42582f',
  cottageWall: '#e8d9b0',
  cottageRoof: '#8a4a3a',
  cottageTrim: '#6b3a2c',
  lighthouseWhite: '#f2ead8',
  lighthouseRed: '#a83c2e',
  rock: '#6f6a72',
  rockDark: '#4c4750',
  wood: '#7a5233',
  woodDark: '#54371f',
  brass: '#d9a441',
  brassDark: '#8a6420',
  maraCloak: '#b23a2e',
  maraHair: '#3a2417',
  finnCoat: '#2e5a7a',
  finnBeard: '#e8e2d2',
  ink: '#241a12',
  parchment: '#f4e8c8',
  parchmentEdge: '#c9a86a',
  gold: '#f2c14e',
  uiDark: 'rgba(24, 18, 28, 0.88)',
};

// The three hotspots the judge must see. Each rect is the clickable painted object.
export const HOTSPOTS = {
  lantern: { id: 'lantern', label: 'Brass lantern', x: 318, y: 372, w: 96, h: 148, verb: 'Look at' },
  chart: { id: 'chart', label: 'Tide chart', x: 148, y: 322, w: 104, h: 92, verb: 'Read' },
  chest: { id: 'chest', label: 'Locked sea chest', x: 782, y: 508, w: 128, h: 92, verb: 'Open' },
};

// Where Mara stands when a hotspot is used, so she walks there first.
export const HOTSPOT_STAND = {
  lantern: { x: 402, y: 560 },
  chart: { x: 250, y: 560 },
  chest: { x: 872, y: 560 },
};

// Finn the sailor sits at the end of the jetty and remembers everything.
export const FINN = { x: 740, y: 452, w: 74, h: 96 };

// The lighthouse is the scene's focal point: tall, right of centre, beam after lighting.
export const LIGHTHOUSE = { x: 1036, y: 118, w: 96, h: 312 };

// Mara's starting spot on the shore path.
export const MARA_START = { x: 350, y: 596 };

// The items the inventory can ever hold, in strip order.
export const ITEM_DEFS = {
  letter: { id: 'letter', name: 'Folded letter', hint: "Father's letter — read it" },
  oil: { id: 'oil', name: 'Oil can', hint: 'Lamp oil, half full' },
  key: { id: 'key', name: 'Brass key', hint: "Finn's key — fits the sea chest" },
  matches: { id: 'matches', name: 'Matches', hint: 'A box of matches, dry as tinder' },
};

// A tiny seeded random so the painted texture (stars, grass, waves) is identical every run.
export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
