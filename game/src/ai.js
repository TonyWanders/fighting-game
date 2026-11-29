// ai.js — a readable CPU opponent. It closes distance, pokes when in range,
// blocks sometimes after taking a hit, jumps over low attacks, and spends
// meter on its special when it has it. Difficulty scales its reaction time.

export class CPU {
  constructor(difficulty = 1) {
    // difficulty 0 = easy, 1 = normal, 2 = hard
    this.difficulty = difficulty;
    this.thinkEvery = difficulty === 0 ? 14 : difficulty === 1 ? 8 : 5;
    this.tick = 0;
    this.plan = { left: false, right: false, jump: false, block: false, punch: false, kick: false, special: false };
    this.aggression = difficulty === 0 ? 0.35 : difficulty === 1 ? 0.6 : 0.8;
  }

  decide(me, foe, rng) {
    this.tick++;
    if (this.tick % this.thinkEvery !== 0) return this.plan;
    const p = { left: false, right: false, jump: false, block: false, punch: false, kick: false, special: false };
    const dist = Math.abs(foe.x - me.x);
    const dirToFoe = foe.x > me.x ? 1 : -1;
    const foeAttacking = foe.state === 'punch' || foe.state === 'kick' || foe.state === 'special';

    if (me.state === 'hit' || me.state === 'blockstun' || me.state === 'ko') return this.plan;

    // Block a likely incoming hit some of the time.
    if (foeAttacking && dist < 170 && rng() < 0.35 + this.difficulty * 0.15) {
      p.block = true;
      this.plan = p;
      return p;
    }
    // Jump in sometimes from mid range.
    if (dist > 260 && rng() < 0.12 * this.aggression) p.jump = true;
    if (dist > 120) {
      if (dirToFoe > 0) p.right = true;
      else p.left = true;
    } else {
      // In range: pick a move.
      const roll = rng();
      if (me.meter >= 50 && rng() < 0.25) p.special = true;
      else if (roll < 0.45) p.punch = true;
      else if (roll < 0.8) p.kick = true;
      else if (rng() < 0.5) p.block = true;
      // Back off a little after attacking sometimes.
      if (rng() < 0.2) {
        if (dirToFoe > 0) p.left = true;
        else p.right = true;
      }
    }
    // Crouch-block under pressure when hurt.
    if (me.hp < 30 && foeAttacking && rng() < 0.4) p.block = true;
    this.plan = p;
    return p;
  }
}
