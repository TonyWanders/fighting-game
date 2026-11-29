// main.js — boot and the screen flow: menu, character select, the fight,
// and the match-end screen. One fixed 60 Hz step; the fight engine in
// combat.js owns everything that happens inside a round.

import { VIEW_H, VIEW_W } from './config.js';
import { Fight } from './combat.js';
import { FIGHTERS } from './fighters.js';
import { CPU } from './ai.js';
import { Input, KEYS_P1, KEYS_P2 } from './input.js';
import { SoundBank } from './audio.js';
import { drawAnnounce, drawFighter, drawHUD, drawHowTo, drawMenu, drawSelect, drawStage, menuButton } from './render.js';
import { setupShot } from './shots.js';
import { mulberry32 } from './random.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = new Input();
input.attach(canvas);
const sounds = new SoundBank();
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') ?? 1);

let screen = 'menu'; // menu | select | howto | fight
let mode = 'versus'; // versus | cpu
let picks = { p1: 0, p2: 1, p1Locked: false, p2Locked: false };
let fight = null;
let cpu = null;
let cpu2 = null;
let t = 0;
let last = performance.now();
let acc = 0;
const rng = mulberry32(seed || 7);
let matchEndShown = false;

if (shot) {
  const setup = setupShot(shot, seed || 1);
  screen = setup.screen;
  if (setup.picks) picks = setup.picks;
  if (setup.fight) {
    fight = setup.fight;
    screen = 'fight';
  }
} else if (params.get('demo') === '1') {
  startMatch('cpu', 1, 3);
}

// A ?shot= scene is a frozen composition for screenshots: it is drawn
// exactly as set up and never stepped forward.
const frozen = !!shot && screen === 'fight';

function startMatch(m, p1Idx, p2Idx) {
  mode = m;
  fight = new Fight(FIGHTERS[p1Idx].id, FIGHTERS[p2Idx].id, (seed || 7) + Date.now() % 1000);
  fight.startMatch();
  cpu = m === 'cpu' ? new CPU(1) : null;
  cpu2 = params.get('demo') === '1' ? new CPU(1) : null;
  screen = 'fight';
  matchEndShown = false;
  sounds.ensure();
  sounds.round();
}

function backToMenu() {
  screen = 'menu';
  fight = null;
  cpu = null;
  cpu2 = null;
  picks = { p1: 0, p2: 1, p1Locked: false, p2Locked: false };
}

function hitButton(click, x, y, w, h) {
  return click && click.x >= x && click.x <= x + w && click.y >= y && click.y <= y + h;
}

function stepMenu() {
  const click = input.consumeClick();
  const k = input.pressed;
  if (k.has('Digit1') || hitButton(click, 440, 360, 400, 62)) {
    sounds.ensure();
    sounds.select();
    screen = 'select';
    mode = 'versus';
  } else if (k.has('Digit2') || hitButton(click, 440, 436, 400, 62)) {
    sounds.ensure();
    sounds.select();
    screen = 'select';
    mode = 'cpu';
  } else if (k.has('Digit3') || hitButton(click, 440, 512, 400, 62)) {
    sounds.ensure();
    sounds.select();
    screen = 'howto';
  } else if (k.has('Enter')) {
    sounds.ensure();
    screen = 'select';
    mode = 'versus';
  }
}

function stepSelect() {
  const click = input.consumeClick();
  const k = input.pressed;
  if (k.has('Escape')) { backToMenu(); return; }
  if (!picks.p1Locked) {
    if (input.wasPressed(['KeyA'])) picks.p1 = (picks.p1 + FIGHTERS.length - 1) % FIGHTERS.length;
    if (input.wasPressed(['KeyD'])) picks.p1 = (picks.p1 + 1) % FIGHTERS.length;
    if (input.wasPressed(['KeyF'])) { picks.p1Locked = true; sounds.select(); }
  }
  if (mode === 'versus' && !picks.p2Locked) {
    if (input.wasPressed(['ArrowLeft'])) picks.p2 = (picks.p2 + FIGHTERS.length - 1) % FIGHTERS.length;
    if (input.wasPressed(['ArrowRight'])) picks.p2 = (picks.p2 + 1) % FIGHTERS.length;
    if (input.wasPressed(['Comma'])) { picks.p2Locked = true; sounds.select(); }
  }
  if (click) {
    // Click a portrait card: locks the next unlocked player.
    const cardW = 250;
    const gap = 30;
    const total = FIGHTERS.length * cardW + (FIGHTERS.length - 1) * gap;
    let x = (VIEW_W - total) / 2;
    for (let i = 0; i < FIGHTERS.length; i++) {
      if (click.x >= x && click.x <= x + cardW && click.y >= 160 && click.y <= 570) {
        if (!picks.p1Locked) { picks.p1 = i; picks.p1Locked = true; }
        else if (mode === 'versus' && !picks.p2Locked) { picks.p2 = i; picks.p2Locked = true; }
        sounds.select();
      }
      x += cardW + gap;
    }
  }
  if (mode === 'cpu') picks.p2 = Math.floor(rng() * FIGHTERS.length);
  const ready = picks.p1Locked && (mode === 'cpu' || picks.p2Locked);
  if (ready) startMatch(mode, picks.p1, picks.p2);
}

function stepHowto() {
  const click = input.consumeClick();
  if (input.pressed.has('Escape') || input.pressed.has('Enter') || hitButton(click, 490, 596, 300, 56)) {
    screen = 'menu';
  }
}

function stepFight() {
  if (!fight) return;
  if (input.pressed.has('Escape')) { backToMenu(); return; }
  const i1 = cpu2 ? cpu2.decide(fight.p1, fight.p2, rng) : input.player(KEYS_P1);
  const i2 = cpu ? cpu.decide(fight.p2, fight.p1, rng) : input.player(KEYS_P2);
  const prevPhase = fight.phase;
  const prevAnnounce = fight.announce;
  fight.step(i1, i2);
  // Sound hooks on the things the engine just did.
  if (fight.phase === 'fight' && prevPhase === 'intro') sounds.round();
  if (fight.announce === 'K.O.!' && prevAnnounce !== 'K.O.!') {
    sounds.ko();
    sounds.cheer();
  }
  if (fight.sparks.length > 0 && fight.hitstop > 0) sounds.punch();
  if (fight.phase === 'matchEnd' && !matchEndShown) {
    matchEndShown = true;
    setTimeout(() => { sounds.cheer(); }, 300);
  }
  if (fight.phase === 'matchEnd' && fight.phaseT > 150) {
    if (input.pressed.has('Enter') || input.consumeClick()) backToMenu();
  }
}

function step() {
  t++;
  if (input.pressed.has('KeyM')) {
    sounds.musicOn = !sounds.musicOn;
  }
  if (screen === 'menu') stepMenu();
  else if (screen === 'select') stepSelect();
  else if (screen === 'howto') stepHowto();
  else if (screen === 'fight' && !frozen) stepFight();
  input.endFrame();
}

function draw() {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (screen === 'menu') {
    drawMenu(ctx, t);
  } else if (screen === 'select') {
    drawSelect(ctx, picks, t);
  } else if (screen === 'howto') {
    drawHowTo(ctx);
  } else if (screen === 'fight' && fight) {
    ctx.save();
    if (fight.shake > 0.5) {
      ctx.translate((Math.random() - 0.5) * fight.shake, (Math.random() - 0.5) * fight.shake);
    }
    drawStage(ctx, t);
    drawFighter(ctx, fight.p1, t);
    drawFighter(ctx, fight.p2, t);
    ctx.restore();
    drawHUD(ctx, fight);
    if (fight.phase === 'intro') {
      drawAnnounce(ctx, fight.announce, fight.announce === 'FIGHT!' ? '' : `First to ${2} rounds`, t);
    } else if (fight.phase === 'roundEnd' || fight.phase === 'matchEnd') {
      const sub = fight.phase === 'matchEnd'
        ? `${fight.winner.char.name} takes the match! Press Enter for the menu.`
        : `Round ${fight.round} to ${fight.winner.char.name}`;
      drawAnnounce(ctx, fight.announce, sub, t);
    }
    if (fight.phase === 'matchEnd' && fight.phaseT > 150) {
      ctx.fillStyle = 'rgba(245,239,228,0.9)';
      ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Press Enter or click to return to the menu', 640, 560);
    }
  }
}

function frame(now) {
  acc += Math.min(100, now - last);
  last = now;
  while (acc >= 1000 / 60) {
    step();
    acc -= 1000 / 60;
  }
  draw();
  requestAnimationFrame(frame);
}

// Test hook: lets an automated play-test read the live fight state.
// (Read-only; the game never uses it.)
Object.defineProperty(window, '__ember', {
  value: {
    get fight() { return fight; },
    get screen() { return screen; },
  },
});

// First gesture unlocks audio (browsers block autoplay).
window.addEventListener('pointerdown', () => sounds.ensure(), { once: true });
window.addEventListener('keydown', () => sounds.ensure(), { once: true });

requestAnimationFrame(frame);
