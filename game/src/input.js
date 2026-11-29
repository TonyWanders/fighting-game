// input.js — keyboard and mouse, one shared object the whole game reads.
// Player 1: A/D move, W jump, S block, F punch, G kick, H special.
// Player 2: Arrow keys move/jump/block, comma punch, period kick, slash special.
// Mouse: click buttons on menus and fighter portraits; Enter starts a match.

export const KEYS_P1 = {
  left: ['KeyA'],
  right: ['KeyD'],
  jump: ['KeyW'],
  block: ['KeyS'],
  punch: ['KeyF'],
  kick: ['KeyG'],
  special: ['KeyH'],
};

export const KEYS_P2 = {
  left: ['ArrowLeft'],
  right: ['ArrowRight'],
  jump: ['ArrowUp'],
  block: ['ArrowDown'],
  punch: ['Comma'],
  kick: ['Period'],
  special: ['Slash'],
};

export class Input {
  constructor() {
    this.down = new Set();
    this.pressed = new Set(); // edge-triggered, cleared once per frame
    this.mouse = { x: 0, y: 0, clicked: false, clickedX: 0, clickedY: 0 };
    this.anyKey = false;
    this._onKeyDown = (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
      if (!this.down.has(e.code)) this.pressed.add(e.code);
      this.down.add(e.code);
      this.anyKey = true;
    };
    this._onKeyUp = (e) => this.down.delete(e.code);
    this._onMouseMove = (e) => {
      const r = e.target.getBoundingClientRect();
      this.mouse.x = (e.clientX - r.left) * (1280 / r.width);
      this.mouse.y = (e.clientY - r.top) * (720 / r.height);
    };
    this._onMouseDown = (e) => {
      const r = e.target.getBoundingClientRect();
      this.mouse.x = (e.clientX - r.left) * (1280 / r.width);
      this.mouse.y = (e.clientY - r.top) * (720 / r.height);
      this.mouse.clicked = true;
      this.mouse.clickedX = this.mouse.x;
      this.mouse.clickedY = this.mouse.y;
    };
    this._onBlur = () => {
      this.down.clear();
      this.pressed.clear();
    };
  }

  attach(canvas) {
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onBlur);
    canvas.addEventListener('mousemove', this._onMouseMove);
    canvas.addEventListener('mousedown', this._onMouseDown);
  }

  held(codes) {
    return codes.some((c) => this.down.has(c));
  }

  wasPressed(codes) {
    return codes.some((c) => this.pressed.has(c));
  }

  // Poll one frame of intent for a player: {left, right, jump, block, punch, kick, special}
  player(keys) {
    return {
      left: this.held(keys.left),
      right: this.held(keys.right),
      jump: this.wasPressed(keys.jump),
      block: this.held(keys.block),
      punch: this.wasPressed(keys.punch),
      kick: this.wasPressed(keys.kick),
      special: this.wasPressed(keys.special),
    };
  }

  consumeClick() {
    if (!this.mouse.clicked) return null;
    this.mouse.clicked = false;
    return { x: this.mouse.clickedX, y: this.mouse.clickedY };
  }

  endFrame() {
    this.pressed.clear();
    this.mouse.clicked = false;
    this.anyKey = false;
  }
}
