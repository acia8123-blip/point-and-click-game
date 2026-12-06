// main.js — the entry point: boot the canvas, run the loop, wire the modules together.
// One job: start the game and keep it ticking. All the work lives in the other files.

import { VIEW_H, VIEW_W } from './config.js';
import { state } from './world.js';
import { drawGame } from './render.js';
import { bindInput, updateMovement } from './input.js';
import { stageShotFromQuery } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  // The game always draws at 1280x720 and the browser scales it to the window.
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = VIEW_W * dpr;
  canvas.height = VIEW_H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

fitCanvas();
window.addEventListener('resize', fitCanvas);
bindInput(canvas);

const staged = stageShotFromQuery();
if (!staged) {
  // A normal visit starts on the title screen.
  state.phase = 'intro';
}

// A read-only handle for play-testing in the browser console; the game never
// writes to it and it changes nothing about how the game plays.
window.__lighthouse = state;

let last = performance.now();

function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  // In a staged shot the clock is frozen so the frame never changes under the camera.
  if (!state.shotMode) state.time += dt;
  updateMovement(dt);
  drawGame(ctx);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
