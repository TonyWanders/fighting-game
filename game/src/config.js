// config.js — every tuning number for Ember Clash lives here, one place.
// Canvas is a fixed 1280x720 stage; the page letterboxes it to the window.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 612; // top of the arena floor
export const ARENA_LEFT = 70;
export const ARENA_RIGHT = 1210;
export const GRAVITY = 0.85;
export const WALK_SPEED = 4.6;
export const JUMP_VELOCITY = -15.5;
export const ROUND_TIME = 60; // seconds
export const ROUNDS_TO_WIN = 2;
export const MAX_HP = 100;
export const MAX_METER = 100;
export const HITSTOP_LIGHT = 3; // frozen frames on a light hit
export const HITSTOP_HEAVY = 6; // frozen frames on a heavy / special hit
export const BLOCK_CHIP = 1; // damage that leaks through a block
export const METER_ON_HIT = 9;
export const METER_ON_BLOCK = 5;
export const METER_ON_TAKING_HIT = 6;

// Attack frames: startup / active / recovery, in 1/60s frames.
export const MOVES = {
  punch: { startup: 5, active: 3, recovery: 9, range: 78, damage: 6, knockback: 3.2, hitstun: 13, blockstun: 8, meter: 9, height: 'mid' },
  kick: { startup: 9, active: 4, recovery: 15, range: 108, damage: 10, knockback: 5.5, hitstun: 18, blockstun: 11, meter: 12, height: 'mid' },
  crouchPunch: { startup: 6, active: 3, recovery: 10, range: 70, damage: 5, knockback: 2.6, hitstun: 12, blockstun: 8, meter: 8, height: 'low' },
  special: { startup: 12, active: 6, recovery: 22, range: 130, damage: 18, knockback: 9, hitstun: 26, blockstun: 16, meter: -50, height: 'mid' },
};

export const COLOURS = {
  skyTop: '#2b1a4e',
  skyMid: '#7a2d5e',
  skyLow: '#e2603c',
  sun: '#ffd27a',
  mountainFar: '#4a2a63',
  mountainNear: '#33204a',
  floorTop: '#5c3a28',
  floor: '#3d2718',
  floorLine: '#7a5233',
  hudBack: 'rgba(10, 8, 20, 0.72)',
  gold: '#ffd27a',
  white: '#f5efe4',
};
