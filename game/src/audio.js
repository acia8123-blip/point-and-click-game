// audio.js — tiny WebAudio bleeps, no sound files. One job: make the game answer
// at once when Mara walks, picks something up, or solves a step.

import { state } from './world.js';

let audioCtx = null;

function ctx() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function beep(freq, dur, type, gain, when) {
  if (!state.soundOn) return;
  const ac = ctx();
  if (!ac) return;
  const t = ac.currentTime + (when || 0);
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain || 0.08, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g);
  g.connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

// Named sounds the rest of the game calls. Each is one or two short notes.
export function playSound(name) {
  if (!state.soundOn) return;
  if (name === 'click') beep(660, 0.07, 'triangle', 0.05);
  else if (name === 'step') beep(220, 0.05, 'sine', 0.03);
  else if (name === 'pickup') { beep(520, 0.08, 'triangle', 0.06); beep(780, 0.1, 'triangle', 0.06, 0.07); }
  else if (name === 'pour') { beep(300, 0.3, 'sine', 0.04); beep(240, 0.35, 'sine', 0.04, 0.15); }
  else if (name === 'unlock') { beep(440, 0.07, 'square', 0.04); beep(660, 0.09, 'square', 0.04, 0.08); }
  else if (name === 'strike') { beep(1200, 0.05, 'sawtooth', 0.05); beep(1800, 0.12, 'sawtooth', 0.04, 0.06); }
  else if (name === 'chime') { beep(523, 0.4, 'sine', 0.07); beep(659, 0.4, 'sine', 0.06, 0.12); beep(784, 0.6, 'sine', 0.07, 0.24); }
  else if (name === 'gull') { beep(900, 0.12, 'sine', 0.03); beep(700, 0.14, 'sine', 0.03, 0.1); }
}

export function toggleSound() {
  state.soundOn = !state.soundOn;
  return state.soundOn;
}
