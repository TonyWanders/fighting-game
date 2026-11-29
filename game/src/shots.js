// shots.js — deterministic scene setups for the entry's screenshots.
// ?shot=menu | select | fight | ko&seed=N loads the game straight into a
// composed moment, so the screenshots are real renders of this code.

import { Fight } from './combat.js';

function idleIntent() {
  return { left: false, right: false, jump: false, block: false, punch: false, kick: false, special: false };
}

// Run a scripted exchange between two CPU-driven fighters until the scene
// looks like a real mid-fight moment, then freeze it there.
function scriptedFight(fight, seed) {
  const seq = [
    // [frames, p1 move, p2 move] — walk in, trade blows, one lands a kick.
    [40, 'right', 'left'],
    [1, 'punch', null],
    [18, null, null],
    [1, null, 'kick'],
    [20, null, null],
    [1, 'kick', null],
    [14, null, 'block'],
    [1, 'punch', null],
    [12, null, null],
    [1, null, 'punch'],
    [10, null, null],
  ];
  let s = seed;
  const next = () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
  for (const [frames, m1, m2] of seq) {
    for (let i = 0; i < frames; i++) {
      const i1 = idleIntent();
      const i2 = idleIntent();
      if (m1 === 'right') i1.right = true;
      if (m1 === 'left') i1.left = true;
      if (m1 === 'punch' && i === 0) i1.punch = true;
      if (m1 === 'kick' && i === 0) i1.kick = true;
      if (m1 === 'block') i1.block = true;
      if (m2 === 'right') i2.right = true;
      if (m2 === 'left') i2.left = true;
      if (m2 === 'punch' && i === 0) i2.punch = true;
      if (m2 === 'kick' && i === 0) i2.kick = true;
      if (m2 === 'block') i2.block = true;
      // Sprinkle a little jitter so the fighters do not stand perfectly still.
      if (next() < 0.06) i1.right = !i1.right;
      fight.step(i1, i2);
      if (fight.phase !== 'fight' && fight.phase !== 'intro') break;
    }
  }
  return fight;
}

export function setupShot(shot, seed) {
  if (shot === 'menu') return { screen: 'menu' };
  if (shot === 'select') return { screen: 'select', picks: { p1: 0, p2: 2, p1Locked: true, p2Locked: false } };
  if (shot === 'howto') return { screen: 'howto' };

  if (shot === 'fight') {
    const fight = new Fight('kira', 'bramm', seed);
    fight.startMatch();
    // Skip the intro.
    fight.phase = 'fight';
    fight.phaseT = 0;
    fight.announce = '';
    scriptedFight(fight, seed);
    // Compose the money shot: fighters close, one mid-kick, the other
    // reeling, health already dented, sparks in the air.
    fight.p1.x = 555;
    fight.p2.x = 668;
    fight.p1.facing = 1;
    fight.p2.facing = -1;
    fight.p1.hp = 62;
    fight.p2.hp = 45;
    fight.p1.meter = 64;
    fight.p2.meter = 38;
    fight.timer = 47;
    fight.p1.startAttack('kick');
    fight.p1.stateT = fight.p1.attack.startup + 1;
    fight.p2.state = 'hit';
    fight.p2.stateT = 2;
    fight.p2.stunFrames = 18;
    fight.spawnSparks(fight.p2.x - 20, fight.p2.y - 110, '#ffd21f', 18);
    fight.floaters.push({ x: fight.p2.x, y: fight.p2.y - 200, text: '-10', life: 40, colour: '#ffd21f' });
    return { screen: 'fight', fight };
  }

  if (shot === 'ko') {
    const fight = new Fight('zephyr', 'volt', seed);
    fight.startMatch();
    fight.phase = 'fight';
    fight.phaseT = 0;
    fight.announce = '';
    scriptedFight(fight, seed + 7);
    fight.p1.x = 540;
    fight.p2.x = 690;
    fight.p1.facing = 1;
    fight.p2.facing = -1;
    fight.p1.hp = 41;
    fight.p2.hp = 0;
    fight.p2.state = 'ko';
    fight.p2.stateT = 4;
    fight.p2.vy = -4;
    fight.p1.wins = 1;
    fight.p2.wins = 0;
    fight.round = 2;
    fight.timer = 32;
    fight.p1.meter = 82;
    fight.p1.state = 'win';
    fight.p1.stateT = 10;
    fight.phase = 'roundEnd';
    fight.phaseT = 40;
    fight.winner = fight.p1;
    fight.announce = 'K.O.!';
    fight.announceT = 12;
    fight.spawnSparks(fight.p2.x, fight.p2.y - 60, '#ff7a2f', 22);
    return { screen: 'fight', fight };
  }

  return { screen: 'menu' };
}
