// AudioManager.js — 25 distinct procedural Electronic / Chiptune / Dubstep / Synthwave songs
// + full SFX (jump, dash, 7 mode portals, speed portals, orbs, ball flip, spider teleport, coin, death, win).
// Zero external audio files — pure Web Audio API.

const A = 440;
const midi = (n) => A * Math.pow(2, (n - 69) / 12);

// Scale chord builder helper (4-chord progression from root MIDI & intervals)
const prog = (r1, iv1, r2, iv2, r3, iv3, r4, iv4) => [
  { root: r1, tones: iv1.map((x) => r1 + 24 + x) },
  { root: r2, tones: iv2.map((x) => r2 + 24 + x) },
  { root: r3, tones: iv3.map((x) => r3 + 24 + x) },
  { root: r4, tones: iv4.map((x) => r4 + 24 + x) },
];

const MAJ = [0, 4, 7, 12];
const MIN = [0, 3, 7, 12];
const PHR = [0, 1, 5, 7];
const SUS = [0, 2, 7, 12];

export const SONGS = [
  { id: 1, name: 'Stereo Pulse', bpm: 118, chords: prog(48, MAJ, 43, MAJ, 45, MIN, 41, MAJ), bassStyle: 'chiptune', leadWave: 'square', drumStyle: 'fourOnFloor', melody: [0, 1, 2, 3, 2, 1, 0, 2, 1, 2, 3, 2, 1, 0, 2, 3] },
  { id: 2, name: 'Solar Rays', bpm: 122, chords: prog(50, MAJ, 45, MAJ, 47, MIN, 43, MAJ), bassStyle: 'synthwave', leadWave: 'triangle', drumStyle: 'fourOnFloor', melody: [0, 2, 1, 3, 0, 2, 3, 1, 2, 3, 1, 0, 2, 1, 3, 2] },
  { id: 3, name: 'Neon Breeze', bpm: 126, chords: prog(45, MIN, 41, MAJ, 48, MAJ, 43, MAJ), bassStyle: 'synthwave', leadWave: 'sawtooth', drumStyle: 'electro', melody: [0, 1, 2, 1, 3, 2, 1, 0, 2, 3, 1, 2, 0, 3, 2, 1] },
  { id: 4, name: 'Cyber Skyline', bpm: 130, chords: prog(40, MIN, 48, MAJ, 43, MAJ, 47, MIN), bassStyle: 'trance', leadWave: 'sawtooth', drumStyle: 'fourOnFloor', melody: [0, 3, 2, 3, 1, 3, 2, 3, 0, 2, 1, 3, 2, 3, 1, 2] },
  { id: 5, name: 'Crimson Horizon', bpm: 134, chords: prog(41, MIN, 37, MAJ, 39, MAJ, 40, PHR), bassStyle: 'synthwave', leadWave: 'square', drumStyle: 'breakbeat', melody: [3, 2, 1, 0, 3, 1, 2, 0, 2, 1, 3, 2, 1, 0, 2, 1] },
  { id: 6, name: 'Clockwork Gears', bpm: 132, chords: prog(43, MIN, 48, MIN, 46, MAJ, 41, MAJ), bassStyle: 'chiptune', leadWave: 'square', drumStyle: 'electro', melody: [0, 2, 0, 3, 1, 2, 1, 3, 0, 1, 2, 3, 2, 1, 0, 2] },
  { id: 7, name: 'Acid Chemistry', bpm: 136, chords: prog(46, MIN, 44, MAJ, 42, MAJ, 41, PHR), bassStyle: 'acid', leadWave: 'sawtooth', drumStyle: 'fourOnFloor', melody: [0, 0, 2, 1, 3, 1, 2, 0, 1, 1, 3, 2, 0, 2, 1, 3] },
  { id: 8, name: 'Foundry Pistons', bpm: 138, chords: prog(45, SUS, 43, MIN, 41, MAJ, 40, PHR), bassStyle: 'wobble', leadWave: 'square', drumStyle: 'breakbeat', melody: [0, 1, 0, 2, 3, 2, 1, 0, 2, 0, 3, 1, 2, 3, 0, 1] },
  { id: 9, name: 'Glacier Dash', bpm: 140, chords: prog(52, MIN, 48, MAJ, 50, MAJ, 47, MIN), bassStyle: 'trance', leadWave: 'triangle', drumStyle: 'fourOnFloor', melody: [0, 2, 3, 2, 1, 2, 3, 1, 0, 3, 2, 1, 3, 2, 0, 2] },
  { id: 10, name: 'Pharaoh Gold', bpm: 128, chords: prog(42, PHR, 43, MAJ, 40, MIN, 42, PHR), bassStyle: 'synthwave', leadWave: 'sawtooth', drumStyle: 'electro', melody: [0, 1, 3, 1, 2, 1, 0, 1, 3, 2, 1, 0, 1, 2, 3, 2] },
  { id: 11, name: 'Magma Core', bpm: 142, chords: prog(38, MIN, 41, MAJ, 43, MIN, 40, PHR), bassStyle: 'wobble', leadWave: 'sawtooth', drumStyle: 'dubstep', melody: [0, 3, 1, 2, 0, 3, 2, 1, 2, 3, 0, 1, 3, 2, 1, 0] },
  { id: 12, name: 'Arachnid Byte', bpm: 144, chords: prog(44, MIN, 40, MAJ, 42, MIN, 39, PHR), bassStyle: 'chiptune', leadWave: 'square', drumStyle: 'breakbeat', melody: [3, 1, 2, 0, 3, 2, 1, 0, 1, 3, 0, 2, 3, 1, 2, 3] },
  { id: 13, name: 'Orbit Drift', bpm: 146, chords: prog(48, MAJ, 45, MIN, 41, SUS, 43, MAJ), bassStyle: 'trance', leadWave: 'triangle', drumStyle: 'fourOnFloor', melody: [0, 1, 2, 3, 1, 2, 3, 0, 2, 3, 0, 1, 3, 2, 1, 0] },
  { id: 14, name: 'Metro Surge', bpm: 148, chords: prog(43, MIN, 46, MAJ, 48, MIN, 45, MAJ), bassStyle: 'acid', leadWave: 'sawtooth', drumStyle: 'electro', melody: [0, 2, 1, 3, 2, 0, 3, 1, 0, 2, 3, 1, 2, 3, 1, 0] },
  { id: 15, name: 'Obsidian Fire', bpm: 150, chords: prog(39, PHR, 40, MAJ, 37, MIN, 39, PHR), bassStyle: 'wobble', leadWave: 'sawtooth', drumStyle: 'dubstep', melody: [0, 1, 0, 3, 2, 1, 2, 3, 0, 2, 1, 3, 3, 2, 1, 0] },
  { id: 16, name: 'Nebula Beat', bpm: 152, chords: prog(47, MIN, 43, MAJ, 45, MIN, 42, PHR), bassStyle: 'trance', leadWave: 'square', drumStyle: 'fourOnFloor', melody: [1, 2, 3, 2, 0, 2, 3, 1, 2, 3, 1, 0, 3, 2, 1, 2] },
  { id: 17, name: 'Emerald Echo', bpm: 154, chords: prog(41, MAJ, 45, MIN, 48, MAJ, 43, SUS), bassStyle: 'chiptune', leadWave: 'triangle', drumStyle: 'dnb', melody: [0, 2, 3, 1, 0, 3, 2, 1, 2, 0, 3, 1, 3, 2, 0, 1] },
  { id: 18, name: 'Iron Colossus', bpm: 155, chords: prog(36, MIN, 39, MAJ, 41, MIN, 38, PHR), bassStyle: 'wobble', leadWave: 'square', drumStyle: 'dubstep', melody: [0, 0, 3, 2, 1, 1, 3, 0, 2, 2, 1, 3, 0, 3, 2, 1] },
  { id: 19, name: 'Blood Citadel', bpm: 156, chords: prog(40, PHR, 41, MAJ, 38, MIN, 39, PHR), bassStyle: 'acid', leadWave: 'sawtooth', drumStyle: 'dnb', melody: [3, 2, 1, 3, 0, 2, 1, 3, 2, 3, 1, 0, 3, 1, 2, 0] },
  { id: 20, name: 'Eclipse Storm', bpm: 158, chords: prog(44, MIN, 47, MAJ, 42, MIN, 46, MAJ), bassStyle: 'trance', leadWave: 'sawtooth', drumStyle: 'electro', melody: [0, 3, 1, 3, 2, 3, 0, 3, 1, 2, 3, 2, 0, 1, 3, 2] },
  { id: 21, name: 'Abyssal Gaze', bpm: 160, chords: prog(37, PHR, 38, MAJ, 35, MIN, 37, PHR), bassStyle: 'wobble', leadWave: 'square', drumStyle: 'dubstep', melody: [0, 1, 3, 2, 0, 3, 1, 2, 3, 1, 0, 2, 1, 3, 2, 0] },
  { id: 22, name: 'Phantom Spire', bpm: 161, chords: prog(45, MIN, 43, MAJ, 41, PHR, 40, PHR), bassStyle: 'acid', leadWave: 'square', drumStyle: 'dnb', melody: [2, 3, 1, 0, 2, 3, 0, 1, 3, 2, 0, 1, 2, 0, 3, 1] },
  { id: 23, name: 'Hypernova', bpm: 162, chords: prog(48, MIN, 44, MAJ, 46, MAJ, 43, PHR), bassStyle: 'trance', leadWave: 'sawtooth', drumStyle: 'fourOnFloor', melody: [0, 2, 3, 2, 3, 1, 2, 3, 0, 3, 2, 1, 3, 2, 3, 0] },
  { id: 24, name: 'Inferno Engine', bpm: 164, chords: prog(38, PHR, 41, MIN, 39, MAJ, 38, PHR), bassStyle: 'wobble', leadWave: 'sawtooth', drumStyle: 'dnb', melody: [0, 3, 2, 0, 1, 3, 2, 1, 3, 2, 0, 3, 1, 2, 3, 0] },
  { id: 25, name: 'Geometry Legend', bpm: 165, chords: prog(45, MIN, 41, MAJ, 48, MAJ, 43, PHR), bassStyle: 'trance', leadWave: 'sawtooth', drumStyle: 'dnb', melody: [0, 1, 2, 3, 2, 3, 1, 2, 0, 3, 2, 1, 3, 2, 3, 1] },
];

export class AudioManager {
  constructor() {
    this.ctx = null;
    this.muted = localStorage.getItem('nd3d-muted') === '1';
    this.timer = null;
    this.baseBpm = 140;
    this.speedMult = 1;
    this.song = SONGS[0];
  }

  unlock() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.52;
      const comp = this.ctx.createDynamicsCompressor();
      this.master.connect(comp).connect(this.ctx.destination);
      const len = this.ctx.sampleRate;
      this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    localStorage.setItem('nd3d-muted', this.muted ? '1' : '0');
    if (this.master) this.master.gain.setTargetAtTime(this.muted ? 0 : 0.52, this.ctx.currentTime, 0.02);
    return this.muted;
  }

  setSpeedMult(mult) {
    this.speedMult = Number(mult) || 1;
    this._updateSixteenth();
  }

  _updateSixteenth() {
    const scale = 0.85 + 0.15 * this.speedMult;
    this.sixteenth = 60 / (this.baseBpm * scale) / 4;
  }

  startMusic(songIndex = 0, bpmOverride = null) {
    if (!this.ctx) return;
    this.stopMusic();
    this.song = SONGS[((songIndex % SONGS.length) + SONGS.length) % SONGS.length];
    this.baseBpm = bpmOverride || this.song.bpm;
    this.speedMult = 1;
    this._updateSixteenth();

    this.bus = this.ctx.createGain();
    this.bus.gain.value = 1;
    this.bus.connect(this.master);
    this.step16 = 0;
    this.nextTime = this.ctx.currentTime + 0.03;

    const tick = () => {
      while (this.nextTime < this.ctx.currentTime + 0.12) {
        this._schedule(this.step16, this.nextTime);
        this.step16++;
        this.nextTime += this.sixteenth;
      }
    };
    tick();
    this.timer = setInterval(tick, 25);
  }

  stopMusic() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    if (this.bus) {
      const bus = this.bus;
      bus.gain.setTargetAtTime(0, this.ctx.currentTime, 0.015);
      setTimeout(() => bus.disconnect(), 300);
      this.bus = null;
    }
  }

  pause() {
    if (this.ctx && this.ctx.state === 'running') this.ctx.suspend();
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  // ---- Song-Specific Procedural Sequencer ---------------------------------

  _schedule(s, t) {
    const song = this.song;
    const bar = Math.floor(s / 16);
    const inBar = s % 16;
    const chord = song.chords[bar % 4];
    const section = Math.floor(bar / 4);

    // Drum groove
    if (song.drumStyle === 'dubstep') {
      if (inBar === 0 || inBar === 10) this._kick(t);
      if (inBar === 8) this._snare(t);
      if (inBar % 2 === 1) this._hat(t, 0.09);
    } else if (song.drumStyle === 'dnb') {
      if (inBar === 0 || inBar === 10) this._kick(t);
      if (inBar === 4 || inBar === 12) this._snare(t);
      if (inBar % 2 === 0 || section >= 1) this._hat(t, 0.07);
    } else if (song.drumStyle === 'breakbeat') {
      if (inBar === 0 || inBar === 6 || inBar === 10) this._kick(t);
      if (inBar === 4 || inBar === 12) this._snare(t);
      if (inBar % 2 === 1) this._hat(t, 0.09);
    } else if (song.drumStyle === 'electro') {
      if (inBar % 4 === 0) this._kick(t);
      if (inBar === 4 || inBar === 12) this._snare(t);
      if (inBar % 2 === 1) this._hat(t, 0.1);
    } else {
      // fourOnFloor
      if (inBar % 4 === 0) this._kick(t);
      if (inBar === 4 || inBar === 12) this._snare(t);
      if (inBar % 2 === 1 || section >= 2) this._hat(t, inBar % 2 === 1 ? 0.11 : 0.05);
    }

    // Bassline
    if (song.bassStyle === 'wobble') {
      if (inBar % 4 === 0) this._bass(midi(chord.root), t, 'sawtooth', 1400, 0.24);
    } else if (song.bassStyle === 'acid') {
      if (inBar % 2 === 0) this._bass(midi(chord.root + (inBar % 6 === 0 ? 12 : 0)), t, 'sawtooth', 1800, 0.14);
    } else if (song.bassStyle === 'chiptune') {
      if (inBar % 2 === 0) this._bass(midi(chord.root + (inBar % 4 === 2 ? 12 : 0)), t, 'square', 1100, 0.13);
    } else {
      if (inBar % 2 === 0) this._bass(midi(chord.root + (inBar % 4 === 2 ? 12 : 0)), t, 'sawtooth', 900, 0.16);
    }

    // Lead / Arp melody
    if (bar >= 1) {
      const idx = song.melody[inBar] % chord.tones.length;
      const oct = section % 2 === 1 ? 12 : 0;
      this._arp(midi(chord.tones[idx] + oct), t, song.leadWave, section >= 1 ? 0.055 : 0.04);
    }

    if (inBar === 0 && bar >= 2) this._pad(chord, t);
  }

  _kick(t) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.frequency.setValueAtTime(160, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    g.gain.setValueAtTime(0.88, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
    o.connect(g).connect(this.bus);
    o.start(t);
    o.stop(t + 0.28);
  }

  _noise(t, dur, type, freq, vol, dest = this.bus || this.master) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    const f = this.ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f).connect(g).connect(dest);
    src.start(t, Math.random() * 0.5);
    src.stop(t + dur + 0.02);
  }

  _snare(t) {
    this._noise(t, 0.17, 'bandpass', 1800, 0.42);
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(220, t);
    g.gain.setValueAtTime(0.24, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    o.connect(g).connect(this.bus);
    o.start(t);
    o.stop(t + 0.12);
  }

  _hat(t, vol) {
    this._noise(t, 0.04, 'highpass', 8000, vol);
  }

  _bass(freq, t, wave = 'sawtooth', cutoff = 900, dur = 0.16) {
    const o = this.ctx.createOscillator();
    const f = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    o.type = wave;
    o.frequency.value = freq;
    f.type = 'lowpass';
    f.frequency.setValueAtTime(cutoff, t);
    f.frequency.exponentialRampToValueAtTime(160, t + dur);
    g.gain.setValueAtTime(0.3, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur + 0.02);
    o.connect(f).connect(g).connect(this.bus);
    o.start(t);
    o.stop(t + dur + 0.04);
  }

  _arp(freq, t, wave = 'square', vol = 0.05) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = wave;
    o.frequency.value = freq;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 3200;
    o.connect(f).connect(g).connect(this.bus);
    o.start(t);
    o.stop(t + 0.1);
  }

  _pad(chord, t) {
    const dur = this.sixteenth * 16;
    for (const n of chord.tones.slice(0, 3)) {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.value = midi(n - 12);
      o.detune.value = (Math.random() - 0.5) * 14;
      const f = this.ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 1200;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.032, t + 0.2);
      g.gain.linearRampToValueAtTime(0.0001, t + dur);
      o.connect(f).connect(g).connect(this.bus);
      o.start(t);
      o.stop(t + dur + 0.05);
    }
  }

  // ---- Sound Effects (SFX) ------------------------------------------------

  playJump(gravityDir = 1) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(gravityDir === 1 ? 240 : 520, t);
    o.frequency.exponentialRampToValueAtTime(gravityDir === 1 ? 580 : 220, t + 0.09);
    g.gain.setValueAtTime(0.18, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + 0.11);
  }

  playDash() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._noise(t, 0.2, 'bandpass', 2400, 0.42, this.master);
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(920, t);
    o.frequency.exponentialRampToValueAtTime(190, t + 0.18);
    g.gain.setValueAtTime(0.24, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + 0.21);
  }

  playPortal(gravityDir = -1) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const notes = gravityDir === -1 ? [64, 69, 76, 83] : [81, 76, 69, 64];
    notes.forEach((n, i) => {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sine';
      const st = t + i * 0.03;
      o.frequency.setValueAtTime(midi(n), st);
      o.frequency.exponentialRampToValueAtTime(midi(n + (gravityDir === -1 ? 2 : -2)), st + 0.16);
      g.gain.setValueAtTime(0.16, st);
      g.gain.exponentialRampToValueAtTime(0.001, st + 0.18);
      o.connect(g).connect(this.master);
      o.start(st);
      o.stop(st + 0.2);
    });
  }

  playModePortal(mode = 'cube') {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const map = {
      cube: [60, 67, 72],
      ship: [64, 71, 76, 83],
      wave: [72, 79, 84, 91],
      ufo: [67, 74, 79, 86],
      ball: [57, 64, 69, 76],
      robot: [62, 69, 74, 81],
      spider: [59, 66, 71, 78, 83],
    };
    const notes = map[mode] || map.cube;
    notes.forEach((n, i) => {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = mode === 'wave' || mode === 'spider' ? 'sawtooth' : 'triangle';
      const st = t + i * 0.026;
      o.frequency.setValueAtTime(midi(n), st);
      o.frequency.exponentialRampToValueAtTime(midi(n + 3), st + 0.14);
      g.gain.setValueAtTime(0.15, st);
      g.gain.exponentialRampToValueAtTime(0.001, st + 0.17);
      o.connect(g).connect(this.master);
      o.start(st);
      o.stop(st + 0.19);
    });
  }

  playSpeedPortal(mult = 1) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sawtooth';
    const f0 = mult < 1 ? 520 : 280;
    const f1 = mult < 1 ? 210 : 420 + mult * 180;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + 0.16);
    g.gain.setValueAtTime(0.18, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + 0.19);
  }

  playOrb(color = 'yellow') {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine';
    const base = color === 'pink' ? 440 : color === 'blue' ? 330 : 380;
    o.frequency.setValueAtTime(base, t);
    o.frequency.exponentialRampToValueAtTime(base * 2.1, t + 0.11);
    g.gain.setValueAtTime(0.22, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + 0.14);
  }

  playBallFlip() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(360, t);
    o.frequency.exponentialRampToValueAtTime(170, t + 0.08);
    g.gain.setValueAtTime(0.2, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + 0.1);
  }

  playSpiderTeleport() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._noise(t, 0.08, 'highpass', 3200, 0.28, this.master);
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'square';
    o.frequency.setValueAtTime(880, t);
    o.frequency.exponentialRampToValueAtTime(260, t + 0.07);
    g.gain.setValueAtTime(0.18, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + 0.09);
  }

  playCoin() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [76, 83, 88].forEach((n, i) => {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'triangle';
      const st = t + i * 0.045;
      o.frequency.value = midi(n);
      g.gain.setValueAtTime(0.22, st);
      g.gain.exponentialRampToValueAtTime(0.001, st + 0.24);
      o.connect(g).connect(this.master);
      o.start(st);
      o.stop(st + 0.26);
    });
  }

  playUfoHop(gravityDir = 1) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(gravityDir === 1 ? 320 : 540, t);
    o.frequency.exponentialRampToValueAtTime(gravityDir === 1 ? 660 : 280, t + 0.08);
    g.gain.setValueAtTime(0.2, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + 0.1);
  }

  playPad() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(300, t);
    o.frequency.exponentialRampToValueAtTime(960, t + 0.15);
    g.gain.setValueAtTime(0.22, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + 0.19);
  }

  playCheckpoint() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [72, 79].forEach((n, i) => {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sine';
      const st = t + i * 0.045;
      o.frequency.value = midi(n);
      g.gain.setValueAtTime(0.18, st);
      g.gain.exponentialRampToValueAtTime(0.001, st + 0.16);
      o.connect(g).connect(this.master);
      o.start(st);
      o.stop(st + 0.18);
    });
  }

  playDeath() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._noise(t, 0.35, 'lowpass', 1400, 0.7, this.master);
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'square';
    o.frequency.setValueAtTime(300, t);
    o.frequency.exponentialRampToValueAtTime(40, t + 0.3);
    g.gain.setValueAtTime(0.25, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + 0.35);
  }

  playWin() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [69, 73, 76, 81, 85, 88].forEach((n, i) => {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'triangle';
      o.frequency.value = midi(n);
      const st = t + i * 0.08;
      g.gain.setValueAtTime(0.0001, st);
      g.gain.linearRampToValueAtTime(0.2, st + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, st + 0.6);
      o.connect(g).connect(this.master);
      o.start(st);
      o.stop(st + 0.65);
    });
  }
}
