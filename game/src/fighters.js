// fighters.js — the four original fighters of Ember Clash. Each one has a
// distinct silhouette, palette, reach, speed and special move, so the
// match-up changes with the pick. Nothing here copies a commercial game.

export const FIGHTERS = [
  {
    id: 'kira',
    name: 'KIRA',
    title: 'Ember Dancer',
    colour: '#ff7a2f',
    dark: '#c24a12',
    skin: '#f2b28a',
    accent: '#ffd27a',
    height: 184, // standing body height in px
    width: 50,
    speed: 1.18,
    power: 1.0,
    reach: 1.0,
    jump: 1.05,
    style: 'slim',
    hair: 'ponytail',
    specialName: 'Ember Rush',
    specialBlurb: 'A blazing dash punch. Costs half a meter.',
    taunt: 'Catch me if you can.',
  },
  {
    id: 'bramm',
    name: 'BRAMM',
    title: 'Stone of the Isles',
    colour: '#8fa3b8',
    dark: '#54657a',
    skin: '#a8b8c8',
    accent: '#e8d27a',
    height: 214,
    width: 72,
    speed: 0.78,
    power: 1.45,
    reach: 1.12,
    jump: 0.85,
    style: 'bulky',
    hair: 'horns',
    specialName: 'Quake Slam',
    specialBlurb: 'An overhead slam that shakes the arena.',
    taunt: 'The mountain does not move.',
  },
  {
    id: 'zephyr',
    name: 'ZEPHYR',
    title: 'Wind of the Peaks',
    colour: '#2fd4c4',
    dark: '#0f7a70',
    skin: '#e8c9a0',
    accent: '#bff5ec',
    height: 204,
    width: 46,
    speed: 1.05,
    power: 0.9,
    reach: 1.35,
    jump: 1.2,
    style: 'tall',
    hair: 'scarf',
    specialName: 'Gale Sweep',
    specialBlurb: 'A long spinning kick on a gust of wind.',
    taunt: 'You cannot hit the wind.',
  },
  {
    id: 'volt',
    name: 'VOLT',
    title: 'Spark of the Storm',
    colour: '#ffd21f',
    dark: '#b8930a',
    skin: '#8a6a3a',
    accent: '#fff3a0',
    height: 164,
    width: 48,
    speed: 1.32,
    power: 0.85,
    reach: 0.9,
    jump: 1.15,
    style: 'small',
    hair: 'spikes',
    specialName: 'Storm Lunge',
    specialBlurb: 'A crackling lunge that crosses the arena.',
    taunt: 'Too slow. Again.',
  },
];

export function fighterById(id) {
  return FIGHTERS.find((f) => f.id === id) ?? FIGHTERS[0];
}

// Per-move multipliers so each fighter feels different in the same buttons.
export function moveStats(fighter, moveKey) {
  const base = {
    punch: { damage: 6, range: 78, startup: 5 },
    kick: { damage: 10, range: 108, startup: 9 },
    crouchPunch: { damage: 5, range: 70, startup: 6 },
    special: { damage: 18, range: 130, startup: 12 },
  }[moveKey];
  return {
    damage: Math.round(base.damage * fighter.power),
    range: Math.round(base.range * fighter.reach),
    startup: Math.max(3, Math.round(base.startup / fighter.speed)),
  };
}
