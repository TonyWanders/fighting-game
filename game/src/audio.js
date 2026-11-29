// audio.js — every sound is synthesized live with WebAudio. No audio files,
// no network, nothing to download. Music is a quiet bass-and-pluck loop
// that starts on the first user gesture (browsers forbid autoplay).

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.musicOn = true;
    this.musicTimer = null;
    this.step = 0;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
    this.startMusic();
  }

  _tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g);
    g.connect(this.master);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  _noise(dur, vol, lowpass) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = lowpass;
    const g = this.ctx.createGain();
    g.gain.value = vol;
    src.connect(f);
    f.connect(g);
    g.connect(this.master);
    src.start(t);
  }

  punch() { this._noise(0.09, 0.5, 900); this._tone(140, 0.1, 'sine', 0.5, 55); }
  kick() { this._noise(0.13, 0.55, 600); this._tone(100, 0.16, 'sine', 0.6, 40); }
  whiff() { this._noise(0.07, 0.18, 2400); }
  block() { this._tone(520, 0.08, 'square', 0.22, 380); this._noise(0.05, 0.25, 3000); }
  jump() { this._tone(280, 0.12, 'sine', 0.18, 560); }
  special() { this._tone(220, 0.3, 'sawtooth', 0.3, 880); this._noise(0.25, 0.3, 1800); }
  ko() { this._tone(90, 0.7, 'sine', 0.8, 30); this._noise(0.5, 0.6, 500); }
  round() { this._tone(440, 0.12, 'square', 0.25); setTimeout(() => this._tone(660, 0.18, 'square', 0.25), 120); }
  select() { this._tone(660, 0.07, 'triangle', 0.3, 880); }
  cheer() { this._noise(0.9, 0.25, 1200); }

  startMusic() {
    if (!this.ctx || this.musicTimer) return;
    // A slow minor groove: bass roots with a plucked fifth above, 112 bpm.
    const roots = [110, 110, 130.8, 98];
    this.musicTimer = setInterval(() => {
      if (!this.musicOn || !this.ctx) return;
      const root = roots[this.step % roots.length];
      this._tone(root, 0.5, 'triangle', 0.12);
      this._tone(root * 1.5, 0.22, 'sine', 0.07);
      if (this.step % 2 === 1) this._tone(root * 2, 0.15, 'sine', 0.05);
      this.step++;
    }, 535);
  }
}
