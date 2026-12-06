// inventory.js — the inventory strip: what Mara carries, which item is selected,
// and how each item is drawn. One job: the strip the player always sees at the bottom.

import { ITEM_DEFS, SLOT_SIZE, STRIP_H, STRIP_Y, VIEW_W } from './config.js';
import { state } from './world.js';

// Strip layout: a parchment bar along the bottom edge, the label at the left,
// slots after it, the selected item's name at the right end.
export const STRIP = {
  x: 16,
  y: STRIP_Y,
  w: VIEW_W - 32,
  h: STRIP_H,
  slotGap: 10,
  firstSlotX: 150,
};

export function slotRect(index) {
  return {
    x: STRIP.firstSlotX + index * (SLOT_SIZE + STRIP.slotGap),
    y: STRIP_Y + 8,
    w: SLOT_SIZE,
    h: SLOT_SIZE,
  };
}

export function slotCount() {
  return Math.max(4, state.inventory.length);
}

export function itemAtPoint(px, py) {
  for (let i = 0; i < state.inventory.length; i++) {
    const r = slotRect(i);
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return state.inventory[i];
  }
  return null;
}

// --- drawing -------------------------------------------------------------------

function drawLetterIcon(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.12);
  ctx.fillStyle = '#f7efda';
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 1.5;
  ctx.fillRect(-s * 0.32, -s * 0.4, s * 0.64, s * 0.8);
  ctx.strokeRect(-s * 0.32, -s * 0.4, s * 0.64, s * 0.8);
  ctx.strokeStyle = '#5a4630';
  ctx.beginPath();
  ctx.moveTo(-s * 0.2, -s * 0.18);
  ctx.lineTo(s * 0.2, -s * 0.18);
  ctx.moveTo(-s * 0.2, -s * 0.02);
  ctx.lineTo(s * 0.14, -s * 0.02);
  ctx.moveTo(-s * 0.2, s * 0.14);
  ctx.lineTo(s * 0.08, s * 0.14);
  ctx.stroke();
  ctx.fillStyle = '#a83c2e';
  ctx.beginPath();
  ctx.arc(s * 0.18, s * 0.26, s * 0.09, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawOilIcon(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#c9c2b2';
  ctx.strokeStyle = '#5a5248';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(-s * 0.3, -s * 0.18, s * 0.6, s * 0.5, s * 0.08);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(s * 0.1, -s * 0.18);
  ctx.lineTo(s * 0.28, -s * 0.38);
  ctx.lineTo(s * 0.38, -s * 0.38);
  ctx.lineTo(s * 0.3, -s * 0.12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#8a6420';
  ctx.fillRect(-s * 0.34, -s * 0.02, s * 0.08, s * 0.34);
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(-s * 0.05, s * 0.08, s * 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawKeyIcon(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.6);
  ctx.strokeStyle = '#d9a441';
  ctx.fillStyle = '#d9a441';
  ctx.lineWidth = s * 0.09;
  ctx.beginPath();
  ctx.arc(-s * 0.18, 0, s * 0.14, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-s * 0.05, 0);
  ctx.lineTo(s * 0.3, 0);
  ctx.moveTo(s * 0.18, 0);
  ctx.lineTo(s * 0.18, s * 0.12);
  ctx.moveTo(s * 0.28, 0);
  ctx.lineTo(s * 0.28, s * 0.12);
  ctx.stroke();
  ctx.restore();
}

function drawMatchesIcon(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#a83c2e';
  ctx.strokeStyle = '#5a1f16';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(-s * 0.32, -s * 0.22, s * 0.64, s * 0.44, s * 0.06);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#f7efda';
  ctx.lineWidth = s * 0.05;
  ctx.beginPath();
  ctx.moveTo(-s * 0.2, -s * 0.05);
  ctx.lineTo(s * 0.2, -s * 0.05);
  ctx.moveTo(-s * 0.2, s * 0.1);
  ctx.lineTo(s * 0.05, s * 0.1);
  ctx.stroke();
  ctx.fillStyle = '#e8d9b0';
  ctx.beginPath();
  ctx.arc(s * 0.22, -s * 0.28, s * 0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawItemIcon(ctx, id, x, y, size) {
  if (id === 'letter') drawLetterIcon(ctx, x, y, size);
  else if (id === 'oil') drawOilIcon(ctx, x, y, size);
  else if (id === 'key') drawKeyIcon(ctx, x, y, size);
  else if (id === 'matches') drawMatchesIcon(ctx, x, y, size);
}

// The strip itself: parchment bar, one slot per item, the selected item lifted
// and ringed in gold, the item's name written at the right end.
export function drawInventoryStrip(ctx) {
  const { x, y, w, h } = STRIP;
  ctx.save();
  ctx.fillStyle = 'rgba(30, 22, 18, 0.92)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);

  ctx.fillStyle = '#f2c14e';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('INVENTORY', x + 14, y + h / 2);

  for (let i = 0; i < slotCount(); i++) {
    const r = slotRect(i);
    const id = state.inventory[i];
    const selected = id && state.selectedItem === id;
    ctx.fillStyle = selected ? '#3a2c1c' : '#241a12';
    ctx.strokeStyle = selected ? '#f2c14e' : '#8a6a3a';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 6);
    ctx.fill();
    ctx.stroke();
    if (id) drawItemIcon(ctx, id, r.x + r.w / 2, r.y + r.h / 2, 30);
    if (selected) {
      ctx.fillStyle = '#f2c14e';
      ctx.font = 'bold 10px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('▼', r.x + r.w / 2, r.y - 6);
    }
  }

  const shown = state.selectedItem
    ? ITEM_DEFS[state.selectedItem]
    : state.inventory.length > 0
      ? ITEM_DEFS[state.inventory[state.inventory.length - 1]]
      : null;
  ctx.textAlign = 'right';
  ctx.fillStyle = '#e8d9b0';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText(
    shown ? `${shown.name} — ${shown.hint}` : 'Nothing carried yet.',
    x + w - 16,
    y + h / 2 + 12,
  );
  ctx.restore();
}
