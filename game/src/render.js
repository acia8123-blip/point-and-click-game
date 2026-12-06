// render.js — every pixel of the game, painted in code. One job: draw the scene
// from the state. No decisions here about what happens next, only what it looks like.

import {
  DIALOGUE, FINN, GROUND_Y, HORIZON_Y, HOTSPOTS, LIGHTHOUSE, PALETTE,
  SHORE_TOP_Y, VIEW_H, VIEW_W, seededRandom,
} from './config.js';
import { state } from './world.js';
import { drawInventoryStrip } from './inventory.js';

// Seeded decoration so the painted texture is identical on every run.
const stars = [];
{
  const rnd = seededRandom(7);
  for (let i = 0; i < 70; i++) stars.push({ x: rnd() * VIEW_W, y: rnd() * 200, r: 0.6 + rnd() * 1.4 });
}
const tufts = [];
{
  const rnd = seededRandom(21);
  for (let i = 0; i < 46; i++) tufts.push({ x: 20 + rnd() * 1240, y: 540 + rnd() * 96, h: 6 + rnd() * 10 });
}
const waves = [];
{
  const rnd = seededRandom(33);
  for (let i = 0; i < 26; i++) waves.push({ x: rnd() * VIEW_W, y: 436 + rnd() * 76, len: 40 + rnd() * 90, speed: 0.4 + rnd() * 0.8 });
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

// --- sky, sun, sea --------------------------------------------------------------

function drawSky(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, HORIZON_Y);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, HORIZON_Y + 2);
  // Early stars, twinkling.
  for (const s of stars) {
    ctx.fillStyle = `rgba(255, 244, 214, ${0.35 + 0.3 * Math.sin(state.time * 1.5 + s.x)})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  // The low sun, half sunk, and its road of light on the water.
  const sunX = 470, sunY = 402;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 150);
  glow.addColorStop(0, 'rgba(255, 217, 138, 0.9)');
  glow.addColorStop(0.4, 'rgba(255, 157, 92, 0.45)');
  glow.addColorStop(1, 'rgba(255, 157, 92, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 150, sunY - 150, 300, 300);
  ctx.fillStyle = PALETTE.sunCore;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
  ctx.fill();
  // Sun road on the sea.
  ctx.fillStyle = 'rgba(255, 190, 110, 0.28)';
  for (let i = 0; i < 5; i++) {
    const w = 60 + i * 46;
    ctx.fillRect(sunX - w / 2, 436 + i * 16, w, 5);
  }
}

function drawSea(ctx) {
  const g = ctx.createLinearGradient(0, HORIZON_Y, 0, SHORE_TOP_Y + 10);
  g.addColorStop(0, PALETTE.seaLight);
  g.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, HORIZON_Y, VIEW_W, SHORE_TOP_Y - HORIZON_Y + 12);
  ctx.strokeStyle = 'rgba(191, 227, 216, 0.5)';
  ctx.lineWidth = 2;
  for (const w of waves) {
    const x = (w.x + state.time * 12 * w.speed) % (VIEW_W + 120) - 60;
    ctx.beginPath();
    ctx.moveTo(x, w.y);
    ctx.quadraticCurveTo(x + w.len / 2, w.y - 4, x + w.len, w.y);
    ctx.stroke();
  }
}

// --- land, cottage, lighthouse -----------------------------------------------------

function drawShore(ctx) {
  const g = ctx.createLinearGradient(0, SHORE_TOP_Y, 0, VIEW_H);
  g.addColorStop(0, PALETTE.sand);
  g.addColorStop(1, PALETTE.sandDark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, SHORE_TOP_Y);
  ctx.quadraticCurveTo(640, SHORE_TOP_Y - 14, VIEW_W, SHORE_TOP_Y + 6);
  ctx.lineTo(VIEW_W, VIEW_H);
  ctx.lineTo(0, VIEW_H);
  ctx.closePath();
  ctx.fill();
  // The worn path from the cottage door to the jetty.
  ctx.fillStyle = 'rgba(232, 211, 160, 0.55)';
  ctx.beginPath();
  ctx.ellipse(560, 600, 330, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  // Grass tufts and shells.
  ctx.strokeStyle = PALETTE.grassDark;
  ctx.lineWidth = 2;
  for (const t of tufts) {
    ctx.beginPath();
    ctx.moveTo(t.x, t.y);
    ctx.lineTo(t.x - 3, t.y - t.h);
    ctx.moveTo(t.x + 2, t.y);
    ctx.lineTo(t.x + 3, t.y - t.h - 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#e8d9b0';
  for (const [sx, sy] of [[180, 620], [980, 612], [1120, 628], [60, 560]]) {
    ctx.beginPath();
    ctx.ellipse(sx, sy, 7, 4, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHeadland(ctx) {
  // The grassy rise the cottage and the lighthouse stand on.
  ctx.fillStyle = PALETTE.grass;
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.quadraticCurveTo(180, 440, 380, 468);
  ctx.lineTo(380, 520);
  ctx.lineTo(0, 520);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.grassDark;
  ctx.beginPath();
  ctx.moveTo(0, 486);
  ctx.quadraticCurveTo(200, 462, 380, 484);
  ctx.lineTo(380, 520);
  ctx.lineTo(0, 520);
  ctx.closePath();
  ctx.fill();
  // Rocks at the lighthouse foot.
  ctx.fillStyle = PALETTE.rock;
  ctx.beginPath();
  ctx.ellipse(1060, 442, 90, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.rockDark;
  ctx.beginPath();
  ctx.ellipse(1000, 448, 46, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(1130, 450, 40, 12, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawCottage(ctx) {
  const x = 84, y = 318, w = 216, h = 152;
  // Walls and roof.
  ctx.fillStyle = PALETTE.cottageWall;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = PALETTE.cottageRoof;
  ctx.beginPath();
  ctx.moveTo(x - 18, y);
  ctx.lineTo(x + w / 2, y - 64);
  ctx.lineTo(x + w + 18, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.cottageTrim;
  ctx.fillRect(x - 18, y - 4, w + 36, 8);
  // Chimney with slow smoke.
  ctx.fillStyle = PALETTE.rockDark;
  ctx.fillRect(x + w - 52, y - 84, 26, 34);
  for (let i = 0; i < 3; i++) {
    const t = ((state.time * 0.25 + i / 3) % 1);
    ctx.fillStyle = `rgba(230, 225, 215, ${0.5 * (1 - t)})`;
    ctx.beginPath();
    ctx.arc(x + w - 39 + t * 18, y - 92 - t * 46, 6 + t * 9, 0, Math.PI * 2);
    ctx.fill();
  }
  // Door and glowing window.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x + 26, y + 78, 52, 74);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(x + 68, y + 116, 4, 0, Math.PI * 2);
  ctx.fill();
  const winGlow = state.flags.lanternLit ? 'rgba(255, 214, 130, 0.95)' : 'rgba(255, 205, 120, 0.75)';
  ctx.fillStyle = winGlow;
  ctx.fillRect(x + 128, y + 34, 56, 48);
  ctx.strokeStyle = PALETTE.cottageTrim;
  ctx.lineWidth = 4;
  ctx.strokeRect(x + 128, y + 34, 56, 48);
  ctx.beginPath();
  ctx.moveTo(x + 156, y + 34);
  ctx.lineTo(x + 156, y + 82);
  ctx.moveTo(x + 128, y + 58);
  ctx.lineTo(x + 184, y + 58);
  ctx.stroke();
  // The tide chart, nailed to the wall — hotspot 2.
  ctx.save();
  ctx.translate(200, 368);
  ctx.rotate(-0.03);
  ctx.fillStyle = PALETTE.parchment;
  ctx.strokeStyle = PALETTE.parchmentEdge;
  ctx.lineWidth = 2;
  ctx.fillRect(-52, -46, 104, 92);
  ctx.strokeRect(-52, -46, 104, 92);
  ctx.strokeStyle = '#2e5a7a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-40, 18);
  for (let i = 0; i <= 8; i++) ctx.lineTo(-40 + i * 10, 18 + Math.sin(i * 1.4) * 8);
  ctx.stroke();
  ctx.strokeStyle = '#a83c2e';
  ctx.beginPath();
  ctx.moveTo(-40, -30);
  ctx.lineTo(40, -30);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('TIDE', 0, -34 + 22);
  ctx.font = '9px Georgia, serif';
  ctx.fillText('dusk — high', 0, 34);
  ctx.restore();
}

function drawLighthouse(ctx) {
  const { x, y, w, h } = LIGHTHOUSE;
  const lit = state.flags.lanternLit;
  // Tower: white with two red bands, tapering.
  ctx.fillStyle = PALETTE.lighthouseWhite;
  ctx.beginPath();
  ctx.moveTo(x - w / 2 + 8, y + h);
  ctx.lineTo(x - w / 2 + 20, y + 40);
  ctx.lineTo(x + w / 2 - 20, y + 40);
  ctx.lineTo(x + w / 2 - 8, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.lighthouseRed;
  ctx.fillRect(x - w / 2 + 13, y + 120, w - 26, 34);
  ctx.fillRect(x - w / 2 + 10, y + 210, w - 20, 30);
  // Gallery and lamp room.
  ctx.fillStyle = '#3a2c22';
  ctx.fillRect(x - w / 2 + 12, y + 22, w - 24, 20);
  ctx.fillStyle = lit ? '#ffe9a8' : '#5a5248';
  ctx.fillRect(x - w / 2 + 20, y - 6, w - 40, 28);
  ctx.fillStyle = '#2e2620';
  ctx.beginPath();
  ctx.moveTo(x - w / 2 + 14, y - 6);
  ctx.lineTo(x, y - 26);
  ctx.lineTo(x + w / 2 - 14, y - 6);
  ctx.closePath();
  ctx.fill();
  if (lit) {
    // The sweeping beam: a slow golden wedge across the dusk.
    const angle = -0.5 + Math.sin(state.time * 0.35) * 0.55;
    const lx = x, ly = y + 8;
    const beamLen = 900;
    const bx = lx + Math.cos(angle) * beamLen;
    const by = ly + Math.sin(angle) * beamLen;
    const spread = 0.16;
    const g = ctx.createLinearGradient(lx, ly, bx, by);
    g.addColorStop(0, 'rgba(255, 226, 150, 0.55)');
    g.addColorStop(1, 'rgba(255, 226, 150, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(bx + Math.cos(angle + spread) * beamLen * 0.12, by + Math.sin(angle + spread) * beamLen * 0.12);
    ctx.lineTo(bx + Math.cos(angle - spread) * beamLen * 0.12, by + Math.sin(angle - spread) * beamLen * 0.12);
    ctx.closePath();
    ctx.fill();
    const glow = ctx.createRadialGradient(lx, ly, 4, lx, ly, 90);
    glow.addColorStop(0, 'rgba(255, 233, 168, 0.9)');
    glow.addColorStop(1, 'rgba(255, 233, 168, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 90, ly - 90, 180, 180);
  }
}

function drawJetty(ctx) {
  // Wooden planks running from the shore out over the water.
  ctx.fillStyle = PALETTE.wood;
  ctx.beginPath();
  ctx.moveTo(520, 522);
  ctx.lineTo(660, 470);
  ctx.lineTo(780, 470);
  ctx.lineTo(700, 522);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    const x1 = 520 + (660 - 520) * t, y1 = 522 + (470 - 522) * t;
    const x2 = 700 + (780 - 700) * t, y2 = 522 + (470 - 522) * t;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(648, 448, 10, 30);
  ctx.fillRect(772, 448, 10, 30);
}

// --- hotspots: lantern, chest ----------------------------------------------------

function drawLanternPost(ctx) {
  const hs = HOTSPOTS.lantern;
  // Post and crossbar beside the cottage path.
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(hs.x + 48, hs.y + 148);
  ctx.lineTo(hs.x + 48, hs.y + 30);
  ctx.stroke();
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(hs.x + 18, hs.y + 34);
  ctx.lineTo(hs.x + 78, hs.y + 34);
  ctx.stroke();
  // The brass lantern hangs from the crossbar.
  const cx = hs.x + 48, cy = hs.y + 66;
  ctx.strokeStyle = '#5a5248';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, hs.y + 34);
  ctx.lineTo(cx, cy - 26);
  ctx.stroke();
  const lit = state.flags.lanternLit;
  const oiled = state.flags.lanternOiled;
  if (lit) {
    const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 110);
    glow.addColorStop(0, 'rgba(255, 220, 140, 0.9)');
    glow.addColorStop(1, 'rgba(255, 220, 140, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 110, cy - 110, 220, 220);
  } else if (oiled) {
    // Oiled but unlit: a warm amber shimmer says "ready for a flame".
    const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 60);
    glow.addColorStop(0, 'rgba(255, 200, 110, 0.45)');
    glow.addColorStop(1, 'rgba(255, 200, 110, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 60, cy - 60, 120, 120);
  }
  // The brass lantern itself, drawn big so it reads at a glance.
  ctx.fillStyle = lit ? '#ffe9a8' : oiled ? '#f0c96a' : '#c9a86a';
  ctx.beginPath();
  ctx.moveTo(cx - 22, cy - 30);
  ctx.lineTo(cx + 22, cy - 30);
  ctx.lineTo(cx + 17, cy + 30);
  ctx.lineTo(cx - 17, cy + 30);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  ctx.stroke();
  // Vertical ribs and the cap and base.
  ctx.beginPath();
  ctx.moveTo(cx, cy - 30);
  ctx.lineTo(cx, cy + 30);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(cx - 27, cy - 38, 54, 10);
  ctx.fillRect(cx - 19, cy + 30, 38, 8);
  // Match spark while lighting.
  if (state.spark && state.time < state.spark.until) {
    const s = state.spark;
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.arc(s.x + Math.sin(state.time * 30) * 3, s.y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff2c0';
    ctx.beginPath();
    ctx.arc(s.x, s.y, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawChest(ctx) {
  const hs = HOTSPOTS.chest;
  const open = state.flags.chestOpen;
  const x = hs.x, y = hs.y + 34, w = 128, h = 58;
  if (open) {
    const glow = ctx.createRadialGradient(x + w / 2, y, 4, x + w / 2, y, 80);
    glow.addColorStop(0, 'rgba(255, 220, 140, 0.7)');
    glow.addColorStop(1, 'rgba(255, 220, 140, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 20, y - 90, w + 40, 160);
  }
  // Body.
  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 6);
  ctx.fill();
  ctx.strokeStyle = '#3a2412';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Brass bands.
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(x + 14, y, 10, h);
  ctx.fillRect(x + w - 24, y, 10, h);
  // Lid: closed, or swung open.
  if (open) {
    ctx.fillStyle = '#7a5233';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 6, y - 44);
    ctx.lineTo(x + 30, y - 52);
    ctx.lineTo(x + 40, y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#3a2412';
    ctx.stroke();
    // The matches, glowing inside.
    ctx.fillStyle = '#f7efda';
    ctx.fillRect(x + 46, y + 8, 34, 22);
    ctx.fillStyle = '#a83c2e';
    ctx.fillRect(x + 46, y + 8, 34, 8);
  } else {
    ctx.fillStyle = '#7a5233';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y - 30, x + w, y);
    ctx.lineTo(x + w, y + 6);
    ctx.lineTo(x, y + 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#3a2412';
    ctx.stroke();
    // The little gull-shaped lock.
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 16, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2412';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 16, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

// --- characters ------------------------------------------------------------------

function drawFinn(ctx) {
  const { x, y } = state.finn;
  const bob = Math.sin(state.time * 1.2) * 1.5;
  // Sitting on the jetty end, legs dangling, white beard, blue coat, flat cap.
  ctx.fillStyle = PALETTE.finnCoat;
  ctx.beginPath();
  ctx.moveTo(x - 26, y + 52);
  ctx.quadraticCurveTo(x - 34, y + 6, x - 12, y);
  ctx.lineTo(x + 12, y);
  ctx.quadraticCurveTo(x + 34, y + 6, x + 26, y + 52);
  ctx.closePath();
  ctx.fill();
  // Dangling legs.
  ctx.fillStyle = '#2a2a30';
  ctx.fillRect(x - 20, y + 48, 12, 30);
  ctx.fillRect(x + 8, y + 48, 12, 30);
  // Beard and face.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(x, y - 16, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.finnBeard;
  ctx.beginPath();
  ctx.moveTo(x - 13, y - 10);
  ctx.quadraticCurveTo(x - 14, y + 16, x, y + 18 + bob * 0.3);
  ctx.quadraticCurveTo(x + 14, y + 16, x + 13, y - 10);
  ctx.closePath();
  ctx.fill();
  // Cap.
  ctx.fillStyle = '#33414f';
  ctx.beginPath();
  ctx.arc(x, y - 24, 15, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 16, y - 26, 32, 5);
  // A fishing rod leaning beside him.
  ctx.strokeStyle = '#5a4630';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 34, y + 44);
  ctx.lineTo(x + 52, y - 40);
  ctx.stroke();
}

function drawGull(ctx) {
  const t = state.time * 0.25;
  const x = 420 + Math.sin(t) * 260;
  const y = 118 + Math.sin(t * 2.3) * 34;
  const flap = Math.sin(state.time * 6) * 10;
  ctx.strokeStyle = '#f4f0e4';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 18, y - flap);
  ctx.quadraticCurveTo(x - 6, y + 4, x, y);
  ctx.quadraticCurveTo(x + 6, y + 4, x + 18, y - flap);
  ctx.stroke();
}

function drawMara(ctx) {
  const m = state.mara;
  const bob = m.walking ? Math.abs(Math.sin(state.time * 9)) * 3 : Math.sin(state.time * 2) * 1;
  const x = m.x, feetY = m.y;
  const topY = feetY - 92 + bob;
  // Red cloak — her silhouette, readable at a glance.
  ctx.fillStyle = PALETTE.maraCloak;
  ctx.beginPath();
  ctx.moveTo(x - 20, feetY - 6);
  ctx.quadraticCurveTo(x - 24, topY + 34, x - 11, topY + 22);
  ctx.lineTo(x + 11, topY + 22);
  ctx.quadraticCurveTo(x + 24, topY + 34, x + 20, feetY - 6);
  ctx.closePath();
  ctx.fill();
  // Cloak hem and clasp.
  ctx.fillStyle = '#8a2a20';
  ctx.fillRect(x - 20, feetY - 12, 40, 6);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(x, topY + 26, 4, 0, Math.PI * 2);
  ctx.fill();
  // Head, hair, face.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(x, topY + 10, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.maraHair;
  ctx.beginPath();
  ctx.arc(x, topY + 6, 12, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  ctx.fillRect(x - 12, topY + 4, 5, 22);
  ctx.fillRect(x + 7, topY + 4, 5, 22);
  // Walking feet.
  ctx.fillStyle = '#3a2417';
  const step = m.walking ? Math.sin(state.time * 9) * 7 : 0;
  ctx.beginPath();
  ctx.ellipse(x - 7 + step, feetY - 3, 6, 4, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 7 - step, feetY - 3, 6, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Her shadow on the sand.
  ctx.fillStyle = 'rgba(40, 26, 12, 0.25)';
  ctx.beginPath();
  ctx.ellipse(x, feetY + 2, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
}

// --- hotspot glow, dialogue, UI -----------------------------------------------------

function drawHotspotGlow(ctx) {
  const pulse = 0.4 + 0.25 * Math.sin(state.time * 2.2);
  for (const [i, hs] of Object.values(HOTSPOTS).entries()) {
    const cx = hs.x + hs.w / 2, cy = hs.y + hs.h / 2;
    ctx.strokeStyle = `rgba(242, 193, 78, ${pulse})`;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.ellipse(cx, cy, hs.w / 2 + 8, hs.h / 2 + 8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // A sparkle that says "usable".
    const sx = cx + Math.sin(state.time * 1.4 + i * 2) * (hs.w / 2);
    ctx.fillStyle = `rgba(255, 233, 168, ${0.5 + 0.4 * Math.sin(state.time * 3 + i)})`;
    ctx.beginPath();
    ctx.arc(sx, hs.y - 6, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHoverLabel(ctx) {
  const hover = state.hover;
  if (!hover || !state.mouse) return;
  const text = hover.label;
  ctx.save();
  ctx.font = 'bold 15px Georgia, serif';
  const w = ctx.measureText(text).width + 22;
  let x = state.mouse.x + 16;
  let y = state.mouse.y - 34;
  if (x + w > VIEW_W - 8) x = state.mouse.x - w - 12;
  if (y < 8) y = state.mouse.y + 20;
  ctx.fillStyle = 'rgba(24, 18, 28, 0.92)';
  roundRectPath(ctx, x, y, w, 28, 7);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + 11, y + 15);
  ctx.restore();
}

function drawCursor(ctx) {
  const m = state.mouse;
  if (!m || state.shotMode) return;
  ctx.save();
  ctx.strokeStyle = '#f2c14e';
  ctx.fillStyle = state.hover ? '#f2c14e' : 'rgba(242, 193, 78, 0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(m.x, m.y, state.hover ? 11 : 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(m.x, m.y, 2.5, 0, Math.PI * 2);
  ctx.fill();
  if (state.hover) {
    ctx.beginPath();
    ctx.moveTo(m.x, m.y - 11);
    ctx.lineTo(m.x, m.y - 17);
    ctx.stroke();
  }
  ctx.restore();
}

function drawDialogueBox(ctx) {
  const d = state.dialogue;
  if (!d) return;
  const { x, y, w, h } = DIALOGUE;
  ctx.save();
  ctx.fillStyle = PALETTE.uiDark;
  roundRectPath(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.parchmentEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Speaker tag.
  ctx.fillStyle = d.speaker === 'Finn' ? '#9ec7e8' : '#f2c14e';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(d.speaker, x + 22, y + 14);
  // Wrapped line.
  ctx.fillStyle = '#f4e8c8';
  ctx.font = '19px Georgia, serif';
  const words = d.text.split(' ');
  const lines = [];
  let line = '';
  const maxW = w - 44;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  lines.slice(0, 3).forEach((ln, i) => ctx.fillText(ln, x + 22, y + 42 + i * 26));
  // Continue hint.
  ctx.fillStyle = '#c9a86a';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('click to continue ▸', x + w - 18, y + h - 22);
  ctx.restore();
}

function drawToast(ctx) {
  if (!state.toast || state.time > state.toastUntil) return;
  ctx.save();
  ctx.font = 'italic 17px Georgia, serif';
  const w = ctx.measureText(state.toast).width + 36;
  ctx.fillStyle = 'rgba(24, 18, 28, 0.85)';
  roundRectPath(ctx, (VIEW_W - w) / 2, 18, w, 34, 9);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.toast, VIEW_W / 2, 36);
  ctx.restore();
}

function drawSoundToggle(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(24, 18, 28, 0.8)';
  ctx.beginPath();
  ctx.arc(VIEW_W - 34, 34, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.soundOn ? '♪' : '✕', VIEW_W - 34, 35);
  ctx.restore();
}

function drawIntro(ctx) {
  ctx.save();
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, 'rgba(43, 58, 107, 0.88)');
  g.addColorStop(1, 'rgba(24, 18, 28, 0.94)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f2c14e';
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('A tiny point-and-click tale', VIEW_W / 2, 190);
  ctx.fillStyle = '#f4e8c8';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText("The Lighthouse Keeper's", VIEW_W / 2, 260);
  ctx.fillText('Last Letter', VIEW_W / 2, 326);
  ctx.fillStyle = '#c9a86a';
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Dusk is falling. The tide is turning. Light the lamp before the ships are lost.', VIEW_W / 2, 388);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('Click to begin — click to walk, click things to use them', VIEW_W / 2, 470);
  ctx.fillStyle = '#9ec7e8';
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillText('M to mute · 1–4 to pick an inventory item · Esc to close a conversation', VIEW_W / 2, 510);
  ctx.restore();
}

function drawEnding(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(24, 18, 28, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const g = ctx.createLinearGradient(0, 200, 0, 500);
  g.addColorStop(0, 'rgba(244, 232, 200, 0.96)');
  g.addColorStop(1, 'rgba(232, 211, 160, 0.94)');
  ctx.fillStyle = g;
  roundRectPath(ctx, 190, 210, 900, 260, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#5a2e1a';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('The beam turns.', VIEW_W / 2, 292);
  ctx.fillStyle = '#3a2417';
  ctx.font = '21px Georgia, serif';
  const words = 'Somewhere out at sea, a ship turns toward home. The lamp is lit, the letter is kept, and Mara is the keeper now.'.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > 800 && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  lines.forEach((ln, i) => ctx.fillText(ln, VIEW_W / 2, 344 + i * 30));
  ctx.fillStyle = '#a83c2e';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('— The End —', VIEW_W / 2, 344 + lines.length * 30 + 18);
  ctx.fillStyle = '#5a4630';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText('Click to play again', VIEW_W / 2, 440);
  ctx.restore();
}

function drawVignette(ctx) {
  const g = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.45, VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.95);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(10, 6, 18, 0.35)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

// --- the frame -------------------------------------------------------------------

export function drawGame(ctx) {
  drawSky(ctx);
  drawSea(ctx);
  drawHeadland(ctx);
  drawCottage(ctx);
  drawLighthouse(ctx);
  drawJetty(ctx);
  drawChest(ctx);
  drawLanternPost(ctx);
  drawFinn(ctx);
  drawGull(ctx);
  drawMara(ctx);
  drawHotspotGlow(ctx);
  drawVignette(ctx);
  drawToast(ctx);
  drawDialogueBox(ctx);
  drawInventoryStrip(ctx);
  drawSoundToggle(ctx);
  if (state.phase === 'intro') drawIntro(ctx);
  if (state.phase === 'ending') drawEnding(ctx);
  drawHoverLabel(ctx);
  drawCursor(ctx);
}
