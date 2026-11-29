// render.js — everything the player sees, drawn on one canvas with plain
// 2D calls. The stage is an ember-lit isle arena at dusk; the fighters are
// original vector figures with distinct silhouettes, drawn from their pose.

import { COLOURS, GROUND_Y, VIEW_H, VIEW_W } from './config.js';
import { FIGHTERS } from './fighters.js';
import { mulberry32 } from './random.js';

const rng = mulberry32(20261129);
const EMBERS = Array.from({ length: 60 }, () => ({
  x: rng() * VIEW_W,
  y: rng() * VIEW_H,
  s: 1 + rng() * 2.5,
  v: 0.2 + rng() * 0.6,
  drift: (rng() - 0.5) * 0.4,
  a: 0.3 + rng() * 0.6,
}));

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function limb(ctx, x1, y1, x2, y2, w, colour) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function drawStage(ctx, t) {
  // Dusk sky.
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, COLOURS.skyTop);
  sky.addColorStop(0.55, COLOURS.skyMid);
  sky.addColorStop(0.85, COLOURS.skyLow);
  sky.addColorStop(1, '#3d2718');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Low sun.
  ctx.fillStyle = COLOURS.sun;
  ctx.beginPath();
  ctx.arc(640, 470, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 210, 122, 0.25)';
  ctx.beginPath();
  ctx.arc(640, 470, 92, 0, Math.PI * 2);
  ctx.fill();

  // Mountains, two parallax ridges.
  ctx.fillStyle = COLOURS.mountainFar;
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.lineTo(180, 330);
  ctx.lineTo(340, 500);
  ctx.lineTo(520, 360);
  ctx.lineTo(700, 510);
  ctx.lineTo(880, 340);
  ctx.lineTo(1060, 500);
  ctx.lineTo(1280, 380);
  ctx.lineTo(1280, 620);
  ctx.lineTo(0, 620);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLOURS.mountainNear;
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.lineTo(140, 430);
  ctx.lineTo(300, 550);
  ctx.lineTo(470, 450);
  ctx.lineTo(660, 560);
  ctx.lineTo(840, 440);
  ctx.lineTo(1020, 555);
  ctx.lineTo(1180, 460);
  ctx.lineTo(1280, 540);
  ctx.lineTo(1280, 620);
  ctx.lineTo(0, 620);
  ctx.closePath();
  ctx.fill();

  // Arena floor.
  ctx.fillStyle = COLOURS.floorTop;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 14);
  ctx.fillStyle = COLOURS.floor;
  ctx.fillRect(0, GROUND_Y + 14, VIEW_W, VIEW_H - GROUND_Y - 14);
  ctx.strokeStyle = COLOURS.floorLine;
  ctx.lineWidth = 2;
  for (let x = 60; x < VIEW_W; x += 170) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y + 14);
    ctx.lineTo(x - 30, VIEW_H);
    ctx.stroke();
  }
  // Cracks.
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.moveTo(300, GROUND_Y + 20);
  ctx.lineTo(330, 660);
  ctx.lineTo(310, 700);
  ctx.moveTo(950, GROUND_Y + 20);
  ctx.lineTo(920, 665);
  ctx.lineTo(945, 705);
  ctx.stroke();

  drawTorch(ctx, 60, GROUND_Y, t, 0);
  drawTorch(ctx, 1220, GROUND_Y, t, 2);

  // Drifting embers.
  for (const e of EMBERS) {
    e.y -= e.v;
    e.x += e.drift + Math.sin((t + e.y) * 0.01) * 0.3;
    if (e.y < -10) {
      e.y = VIEW_H + 10;
      e.x = rng() * VIEW_W;
    }
    ctx.globalAlpha = e.a * (0.6 + 0.4 * Math.sin(t * 0.08 + e.x));
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawTorch(ctx, x, y, t, phase) {
  ctx.fillStyle = '#2c1c10';
  ctx.fillRect(x - 5, y - 64, 10, 64);
  ctx.fillStyle = '#6b4a26';
  ctx.fillRect(x - 9, y - 72, 18, 10);
  const flick = Math.sin(t * 0.3 + phase) * 4;
  ctx.fillStyle = '#ff9a2f';
  ctx.beginPath();
  ctx.moveTo(x, y - 108 + flick);
  ctx.quadraticCurveTo(x + 14, y - 84, x, y - 70);
  ctx.quadraticCurveTo(x - 14, y - 84, x, y - 108 + flick);
  ctx.fill();
  ctx.fillStyle = '#ffd27a';
  ctx.beginPath();
  ctx.moveTo(x, y - 96 + flick);
  ctx.quadraticCurveTo(x + 7, y - 80, x, y - 72);
  ctx.quadraticCurveTo(x - 7, y - 80, x, y - 96 + flick);
  ctx.fill();
  const glow = ctx.createRadialGradient(x, y - 88, 4, x, y - 88, 70);
  glow.addColorStop(0, 'rgba(255, 160, 60, 0.28)');
  glow.addColorStop(1, 'rgba(255, 160, 60, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y - 88, 70, 0, Math.PI * 2);
  ctx.fill();
}

// ---- Fighters ----

function attackExtend(f) {
  if (!f.isAttacking || !f.attack) return 0;
  const a = f.attack;
  const p = f.stateT;
  if (p < a.startup) return (p / a.startup) * 0.35;
  if (p < a.startup + a.active) return 1;
  const r = (p - a.startup - a.active) / a.recovery;
  return Math.max(0, 1 - r);
}

export function drawFighter(ctx, f, t) {
  const c = f.char;
  const h = c.height;
  const scale = h / 168;
  const bob = f.state === 'idle' ? Math.sin(t * 0.08 + f.slot * 2) * 2 : 0;
  const lean = f.state === 'hit' ? -0.22 * f.facing : f.state === 'walk' ? 0.08 * f.facing : 0;
  const ext = attackExtend(f);

  ctx.save();
  ctx.translate(f.x, f.y);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 4, c.width * 0.85, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  if (f.state === 'ko') {
    ctx.rotate(-Math.PI / 2 * f.facing * 0.94);
    ctx.translate(0, 6);
  }
  ctx.scale(f.facing, 1);
  ctx.rotate(lean);

  const hipY = -h * 0.52 + bob;
  const shoulderY = -h * 0.86 + bob;
  const headY = -h * 0.96 + bob;
  const headR = h * 0.085;
  const legLen = h * 0.5;
  const crouch = f.state === 'block' || f.state === 'crouchPunch' ? 0.12 : 0;
  const crouchDrop = crouch * h;

  // Special aura.
  if (f.state === 'special') {
    const glow = ctx.createRadialGradient(0, -h / 2, 4, 0, -h / 2, h * 0.75);
    glow.addColorStop(0, c.accent + '55');
    glow.addColorStop(1, c.accent + '00');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -h / 2, h * 0.75, 0, Math.PI * 2);
    ctx.fill();
  }

  // Back leg / front leg.
  const walkSwing = f.state === 'walk' ? Math.sin(f.walkPhase) * 14 * scale : 0;
  const jumpTuck = f.grounded ? 0 : 16 * scale;
  limb(ctx, 0, hipY, -12 * scale + walkSwing, -jumpTuck, 13 * scale, c.dark);
  limb(ctx, 0, hipY, 14 * scale - walkSwing, -6 - jumpTuck, 13 * scale, c.colour);

  // Kick extension replaces the front leg.
  if (f.state === 'kick') {
    limb(ctx, 0, hipY, 30 * scale + ext * 52 * scale, -h * 0.42, 14 * scale, c.colour);
  }

  // Torso.
  const torsoW = c.width * (c.style === 'bulky' ? 1.15 : 0.9);
  ctx.fillStyle = c.colour;
  rr(ctx, -torsoW / 2, shoulderY + crouchDrop, torsoW, hipY - shoulderY + 6, 10 * scale);
  ctx.fill();
  // Belt / sash.
  ctx.fillStyle = c.accent;
  ctx.fillRect(-torsoW / 2, hipY - 8 + crouchDrop, torsoW, 7 * scale);
  // Chest emblem.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.arc(2, shoulderY + 16 * scale + crouchDrop, 5 * scale, 0, Math.PI * 2);
  ctx.fill();

  // Head.
  ctx.fillStyle = c.skin;
  ctx.beginPath();
  ctx.arc(4 * scale, headY, headR, 0, Math.PI * 2);
  ctx.fill();
  // Hair / headgear per fighter.
  ctx.fillStyle = c.dark;
  if (c.hair === 'ponytail') {
    ctx.beginPath();
    ctx.arc(0, headY - headR * 0.5, headR * 0.95, Math.PI * 0.9, Math.PI * 2.05);
    ctx.fill();
    limb(ctx, -6 * scale, headY - headR, -20 * scale, headY + headR * 1.6 + Math.sin(t * 0.1) * 4, 6 * scale, c.dark);
  } else if (c.hair === 'horns') {
    ctx.beginPath();
    ctx.moveTo(-headR * 0.7, headY - headR * 0.4);
    ctx.lineTo(-headR * 1.7, headY - headR * 1.7);
    ctx.lineTo(-headR * 0.1, headY - headR * 0.9);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(headR * 0.7, headY - headR * 0.4);
    ctx.lineTo(headR * 1.7, headY - headR * 1.7);
    ctx.lineTo(headR * 0.1, headY - headR * 0.9);
    ctx.closePath();
    ctx.fill();
  } else if (c.hair === 'scarf') {
    ctx.fillStyle = c.accent;
    ctx.fillRect(-headR, headY - headR * 1.15, headR * 2.1, headR * 0.7);
    limb(ctx, -headR * 0.8, headY - headR * 0.4, -headR * 2.2, headY + headR * 0.6 + Math.sin(t * 0.12) * 5, 5 * scale, c.accent);
  } else if (c.hair === 'spikes') {
    for (let i = 0; i < 3; i++) {
      const sx = -headR * 0.7 + i * headR * 0.7;
      ctx.beginPath();
      ctx.moveTo(sx - 4, headY - headR * 0.5);
      ctx.lineTo(sx, headY - headR * 1.9);
      ctx.lineTo(sx + 5, headY - headR * 0.5);
      ctx.closePath();
      ctx.fill();
    }
  }
  // Eye.
  ctx.fillStyle = '#1c1420';
  ctx.beginPath();
  ctx.arc(9 * scale, headY - 1, 2.2 * scale, 0, Math.PI * 2);
  ctx.fill();

  // Arms.
  const guardY = shoulderY + 14 * scale + crouchDrop;
  if (f.state === 'block') {
    limb(ctx, 0, shoulderY, 20 * scale, guardY + 6, 11 * scale, c.skin);
    limb(ctx, 0, shoulderY, 16 * scale, guardY + 18, 11 * scale, c.dark);
  } else if (f.state === 'punch' || f.state === 'crouchPunch') {
    const punchY = f.state === 'crouchPunch' ? hipY - 6 : guardY;
    limb(ctx, 0, shoulderY, 26 * scale + ext * 44 * scale, punchY, 11 * scale, c.skin);
    limb(ctx, 0, shoulderY + 6, -8 * scale, guardY + 14, 10 * scale, c.dark);
    if (ext > 0.6) {
      ctx.fillStyle = c.accent;
      ctx.beginPath();
      ctx.arc(28 * scale + ext * 44 * scale, punchY, 8 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (f.state === 'special') {
    limb(ctx, 0, shoulderY, 30 * scale + ext * 46 * scale, guardY, 12 * scale, c.accent);
    limb(ctx, 0, shoulderY + 6, -10 * scale, guardY + 14, 10 * scale, c.dark);
  } else if (f.state === 'win') {
    limb(ctx, 0, shoulderY, 16 * scale, shoulderY - 34 * scale, 11 * scale, c.skin);
    limb(ctx, 0, shoulderY, -14 * scale, guardY + 10, 10 * scale, c.dark);
  } else {
    const swing = f.state === 'walk' ? Math.sin(f.walkPhase) * 6 : Math.sin(t * 0.08 + f.slot) * 2;
    limb(ctx, 0, shoulderY, 14 * scale, guardY + 10 + swing, 11 * scale, c.skin);
    limb(ctx, 0, shoulderY + 4, -6 * scale, guardY + 16 - swing, 10 * scale, c.dark);
  }

  ctx.restore();
}

// ---- HUD ----

function healthBar(ctx, x, y, w, hp, flip, name, colour) {
  ctx.save();
  ctx.fillStyle = COLOURS.hudBack;
  rr(ctx, x - 6, y - 6, w + 12, 34, 8);
  ctx.fill();
  ctx.fillStyle = '#3a0d12';
  rr(ctx, x, y, w, 16, 4);
  ctx.fill();
  const frac = Math.max(0, hp / 100);
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#ffe14d');
  grad.addColorStop(0.6, '#ffb347');
  grad.addColorStop(1, '#ff5a3c');
  ctx.fillStyle = grad;
  if (flip) {
    rr(ctx, x + w * (1 - frac), y, w * frac, 16, 4);
  } else {
    rr(ctx, x, y, w * frac, 16, 4);
  }
  ctx.fill();
  ctx.fillStyle = COLOURS.white;
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.textAlign = flip ? 'right' : 'left';
  ctx.fillText(name, flip ? x + w : x, y + 30);
  ctx.restore();
}

export function drawHUD(ctx, fight) {
  const { p1, p2 } = fight;
  healthBar(ctx, 60, 26, 470, p1.hp, false, p1.char.name, p1.char.colour);
  healthBar(ctx, 750, 26, 470, p2.hp, true, p2.char.name, p2.char.colour);

  // Timer.
  ctx.fillStyle = COLOURS.hudBack;
  ctx.beginPath();
  ctx.arc(640, 44, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLOURS.gold;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = COLOURS.white;
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(Math.ceil(fight.timer)), 640, 46);
  ctx.textBaseline = 'alphabetic';

  // Round pips.
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = i < p1.wins ? COLOURS.gold : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(96 + i * 26, 74, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i < p2.wins ? COLOURS.gold : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(1184 - i * 26, 74, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(245,239,228,0.85)';
  ctx.font = '13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`ROUND ${fight.round}`, 60, 100);
  ctx.textAlign = 'right';
  ctx.fillText('FIRST TO 2 ROUNDS', 1220, 100);
  ctx.textAlign = 'center';

  drawMeter(ctx, 60, 668, p1.meter, p1.char.colour, false);
  drawMeter(ctx, 750, 668, p2.meter, p2.char.colour, true);

  // Floating damage text.
  ctx.font = 'bold 22px system-ui, sans-serif';
  for (const fl of fight.floaters) {
    ctx.globalAlpha = Math.min(1, fl.life / 20);
    ctx.fillStyle = fl.colour;
    ctx.fillText(fl.text, fl.x, fl.y);
  }
  ctx.globalAlpha = 1;

  // Hit sparks.
  for (const s of fight.sparks) {
    ctx.globalAlpha = Math.max(0, s.life / s.max);
    ctx.fillStyle = s.colour;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawMeter(ctx, x, y, meter, colour, flip) {
  const w = 470;
  ctx.fillStyle = COLOURS.hudBack;
  rr(ctx, x - 6, y - 6, w + 12, 24, 8);
  ctx.fill();
  ctx.fillStyle = '#241a30';
  rr(ctx, x, y, w, 12, 6);
  ctx.fill();
  const frac = meter / 100;
  ctx.fillStyle = frac >= 0.5 ? colour : '#8a7a5a';
  if (flip) rr(ctx, x + w * (1 - frac), y, w * frac, 12, 6);
  else rr(ctx, x, y, w * frac, 12, 6);
  ctx.fill();
  ctx.fillStyle = COLOURS.white;
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = flip ? 'right' : 'left';
  ctx.fillText(meter >= 50 ? 'SPECIAL READY' : 'SPECIAL', flip ? x + w : x, y + 26);
  ctx.textAlign = 'center';
}

export function drawAnnounce(ctx, text, sub, t) {
  if (!text) return;
  const pulse = 1 + Math.sin(t * 0.15) * 0.03;
  ctx.save();
  ctx.translate(640, 300);
  ctx.scale(pulse, pulse);
  ctx.font = '900 84px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(20, 8, 20, 0.85)';
  ctx.strokeText(text, 0, 0);
  const grad = ctx.createLinearGradient(0, -60, 0, 20);
  grad.addColorStop(0, '#fff3a0');
  grad.addColorStop(0.5, '#ffd21f');
  grad.addColorStop(1, '#ff7a2f');
  ctx.fillStyle = grad;
  ctx.fillText(text, 0, 0);
  if (sub) {
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(20, 8, 20, 0.85)';
    ctx.strokeText(sub, 0, 48);
    ctx.fillStyle = COLOURS.white;
    ctx.fillText(sub, 0, 48);
  }
  ctx.restore();
}

// ---- Screens ----

export function drawMenu(ctx, t) {
  drawStage(ctx, t);
  ctx.fillStyle = 'rgba(12, 6, 24, 0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.font = '900 110px system-ui, sans-serif';
  ctx.lineWidth = 12;
  ctx.strokeStyle = 'rgba(20, 8, 20, 0.9)';
  ctx.strokeText('EMBER CLASH', 640, 220);
  const grad = ctx.createLinearGradient(0, 130, 0, 230);
  grad.addColorStop(0, '#fff3a0');
  grad.addColorStop(0.5, '#ffb347');
  grad.addColorStop(1, '#ff5a2f');
  ctx.fillStyle = grad;
  ctx.fillText('EMBER CLASH', 640, 220);
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillStyle = COLOURS.white;
  ctx.fillText('A two-player fighting game on one keyboard', 640, 268);
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(245,239,228,0.9)';
  ctx.fillText('Two fighters. One arena. First to two rounds takes the isles.', 640, 300);

  menuButton(ctx, 440, 360, 400, 62, '2 PLAYERS — SAME KEYBOARD', true);
  menuButton(ctx, 440, 436, 400, 62, 'VS CPU — PRACTICE DUEL', false);
  menuButton(ctx, 440, 512, 400, 62, 'HOW TO PLAY', false);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(245,239,228,0.75)';
  ctx.fillText('Click a button, or press 1 / 2 / 3.  M toggles music.', 640, 612);
  ctx.fillText('Player 1: A D move · W jump · S block · F punch · G kick · H special', 640, 640);
  ctx.fillText('Player 2: Arrow keys · , punch · . kick · / special', 640, 664);
}

export function menuButton(ctx, x, y, w, h, label, hot) {
  const pulse = hot ? 0.5 + 0.5 * Math.sin(Date.now() / 300) : 0;
  ctx.fillStyle = hot ? `rgba(255, 122, 47, ${0.85 + pulse * 0.15})` : 'rgba(20, 12, 34, 0.85)';
  rr(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = hot ? '#ffd27a' : 'rgba(245,239,228,0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + 7);
}

export function drawSelect(ctx, picks, t) {
  drawStage(ctx, t);
  ctx.fillStyle = 'rgba(12, 6, 24, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.font = '900 52px system-ui, sans-serif';
  ctx.fillStyle = COLOURS.white;
  ctx.fillText('CHOOSE YOUR FIGHTER', 640, 96);
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(245,239,228,0.85)';
  ctx.fillText('Player 1 picks with A / D + F   ·   Player 2 picks with ← / → + ,   ·   click a portrait to pick', 640, 128);

  const cardW = 250;
  const gap = 30;
  const total = FIGHTERS.length * cardW + (FIGHTERS.length - 1) * gap;
  let x = (VIEW_W - total) / 2;
  FIGHTERS.forEach((f, i) => {
    const y = 160;
    const p1Here = picks.p1 === i;
    const p2Here = picks.p2 === i;
    const locked = (picks.p1Locked && p1Here) || (picks.p2Locked && p2Here);
    ctx.fillStyle = 'rgba(16, 10, 30, 0.85)';
    rr(ctx, x, y, cardW, 410, 14);
    ctx.fill();
    ctx.strokeStyle = p1Here || p2Here ? f.colour : 'rgba(245,239,228,0.25)';
    ctx.lineWidth = p1Here && p2Here ? 5 : 3;
    ctx.stroke();
    // Portrait: the fighter idle, drawn in the band below the name.
    ctx.save();
    ctx.translate(x + cardW / 2, 472);
    ctx.scale(0.92, 0.92);
    drawFighterPortrait(ctx, f, t);
    ctx.restore();
    ctx.fillStyle = f.colour;
    ctx.font = '900 34px system-ui, sans-serif';
    ctx.fillText(f.name, x + cardW / 2, y + 72);
    ctx.fillStyle = COLOURS.white;
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillText(f.title, x + cardW / 2, y + 100);
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(245,239,228,0.85)';
    wrapText(ctx, f.specialBlurb, x + 18, y + 330, cardW - 36, 20);
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillStyle = f.accent;
    ctx.fillText(`SPECIAL: ${f.specialName}`, x + cardW / 2, y + 368);
    if (p1Here) {
      ctx.fillStyle = '#ff7a2f';
      rr(ctx, x + 12, y + 12, 44, 30, 6);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 16px system-ui, sans-serif';
      ctx.fillText('P1', x + 34, y + 33);
    }
    if (p2Here) {
      ctx.fillStyle = '#2fd4c4';
      rr(ctx, x + cardW - 56, y + 12, 44, 30, 6);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 16px system-ui, sans-serif';
      ctx.fillText('P2', x + cardW - 34, y + 33);
    }
    if (locked) {
      ctx.fillStyle = 'rgba(255, 210, 122, 0.95)';
      ctx.fillRect(x + 3, y + 382, cardW - 6, 25);
      ctx.fillStyle = '#1c1420';
      ctx.font = '900 17px system-ui, sans-serif';
      ctx.fillText('LOCKED IN', x + cardW / 2, y + 400);
    }
    x += cardW + gap;
  });
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(245,239,228,0.8)';
  ctx.fillText('Fast, heavy, long reach or lightning quick — every match-up plays differently.', 640, 600);
}

function drawFighterPortrait(ctx, f, t) {
  // A still idle pose, reused from the in-fight drawing.
  const ghost = {
    char: f, slot: 0, x: 0, y: 0, facing: 1, state: 'idle', stateT: 0,
    attack: null, walkPhase: 0, grounded: true, isAttacking: false,
  };
  drawFighter(ctx, ghost, t);
}

function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x + maxW / 2, yy);
      line = w;
      yy += lineH;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x + maxW / 2, yy);
}

export function drawHowTo(ctx) {
  ctx.fillStyle = 'rgba(8, 5, 18, 0.92)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLOURS.white;
  ctx.font = '900 48px system-ui, sans-serif';
  ctx.fillText('HOW TO PLAY', 640, 110);
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillStyle = COLOURS.gold;
  ctx.fillText('PLAYER 1', 340, 180);
  ctx.fillText('PLAYER 2', 940, 180);
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillStyle = COLOURS.white;
  const p1 = ['A / D — move', 'W — jump', 'S — block (hold back works too)', 'F — punch (fast, short)', 'G — kick (slow, long)', 'H — special (needs half a meter)'];
  const p2 = ['← / → — move', '↑ — jump', '↓ — block (hold back works too)', ', — punch (fast, short)', '. — kick (slow, long)', '/ — special (needs half a meter)'];
  p1.forEach((l, i) => ctx.fillText(l, 340, 220 + i * 36));
  p2.forEach((l, i) => ctx.fillText(l, 940, 220 + i * 36));
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(245,239,228,0.9)';
  ctx.fillText('Win a round by emptying the other fighter’s health bar — or by having more health when the timer ends.', 640, 480);
  ctx.fillText('Blocking stops most damage (1 chip). Hits build your special meter. First to 2 rounds wins the match.', 640, 516);
  ctx.fillText('Mouse: click the menu buttons and fighter portraits.  M toggles music.  Esc returns to the menu.', 640, 552);
  menuButton(ctx, 490, 596, 300, 56, 'BACK', true);
}
