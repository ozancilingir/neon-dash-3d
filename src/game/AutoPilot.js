// AutoPilot.js — deterministic solver for all 7 modes (Cube, Ship, Wave, UFO, Ball, Robot, Spider),
// Jump Orbs, Gravity Portals, and Speed Portals.

import { PlayerBody } from './Player.js';
import { FIXED_DT, SPEED_MULTS } from './constants.js';
import { overlaps } from './Physics.js';

const VEHICLE_CHUNK = 16; // 66 ms chunk in continuous flight/hop modes (Ship, Wave, UFO)

function stateKey(k, s) {
  if (s.mode === 'cube' || s.mode === 'robot' || s.mode === 'ball' || s.mode === 'spider') {
    return `${k}|${s.mode}|${s.y.toFixed(2)}|${s.vy.toFixed(1)}|${s.gravityDir}|${s.speedMult}|${s.grounded ? 1 : 0}|${s.lastPad}|${s.lastPortal}|${s.lastModePortal}|${s.lastOrb}`;
  }
  return `${k}|${s.mode}|${Math.round(s.y * 4)}|${Math.round(s.vy)}|${s.gravityDir}|${s.speedMult}|${s.lastPortal}|${s.lastModePortal}`;
}

export class AutoPilot {
  constructor(level, { maxSeconds = 600 } = {}) {
    this.level = level;
    this.body = new PlayerBody();
    this.memo = new Map();
    this.maxSteps = Math.ceil(maxSeconds / FIXED_DT);
    this.maxX = 0;
  }

  /** True if player is currently overlapping an unconsumed Jump Orb. */
  _nearOrb(b) {
    const cands = this.level.query(b.x - 0.8, b.x + 0.8);
    const L = b.x - 0.5;
    const R = b.x + 0.5;
    const B = b.y;
    const T = b.y + 1.0;
    for (let i = 0; i < cands.length; i++) {
      const c = cands[i];
      if (c.kind === 'orb' && c.index > b.lastOrb && overlaps(L, R, B, T, c)) {
        return true;
      }
    }
    return false;
  }

  _canDecide(b) {
    if (b.mode === 'ship' || b.mode === 'wave' || b.mode === 'ufo') return true;
    if (b.mode === 'ball' || b.mode === 'spider') return b.canFlipSurface() || this._nearOrb(b);
    return b.canJump() || this._nearOrb(b);
  }

  /** Advance from a decision state applying `action` until the next decision point. */
  advance(state, k, action) {
    const b = this.body;
    b.restore(state);

    if (b.mode === 'ship' || b.mode === 'wave' || b.mode === 'ufo') {
      const startMode = b.mode;
      for (let i = 0; i < VEHICLE_CHUNK; i++) {
        const tap = b.mode === 'ufo' && action && i === 0;
        const held = b.mode !== 'ufo' && action;
        b.step(held, this.level, FIXED_DT, false, tap);
        k++;
        if (b.dead) {
          if (b.x > this.maxX) this.maxX = b.x;
          return { status: 'dead', k, x: b.x };
        }
        if (b.won) return { status: 'won', k };
        if (b.mode !== startMode) break;
      }
      if (this._canDecide(b)) return { status: 'decision', k, state: b.snapshot() };
    } else if (b.mode === 'robot' && action) {
      // Hold for ~0.30s (72 steps) so Robot clears tall towers
      const startMode = b.mode;
      for (let i = 0; i < 72; i++) {
        b.step(true, this.level, FIXED_DT, false, i === 0);
        k++;
        if (b.dead) {
          if (b.x > this.maxX) this.maxX = b.x;
          return { status: 'dead', k, x: b.x };
        }
        if (b.won) return { status: 'won', k };
        if (b.mode !== startMode || b.grounded) break;
      }
      if (this._canDecide(b)) return { status: 'decision', k, state: b.snapshot() };
    } else {
      b.step(action, this.level, FIXED_DT, false, action);
      k++;
    }

    for (;;) {
      if (b.dead) {
        if (b.x > this.maxX) this.maxX = b.x;
        return { status: 'dead', k, x: b.x };
      }
      if (b.won) return { status: 'won', k };
      if (this._canDecide(b)) return { status: 'decision', k, state: b.snapshot() };
      if (k >= this.maxSteps) return { status: 'dead', k, x: b.x };
      b.step(false, this.level, FIXED_DT, false, false);
      k++;
    }
  }

  search(state, k) {
    const rootKey = stateKey(k, state);
    const rootKnown = this.memo.get(rootKey);
    if (rootKnown === false) return { win: false, frames: [] };
    if (rootKnown) {
      const path = this._followMemo(state, k);
      if (path) return { win: true, frames: path };
    }
    const stack = [{ state, k, key: rootKey, next: 0, choice: false }];
    let visited = 0;
    while (stack.length && visited < 300000) {
      visited++;
      const f = stack[stack.length - 1];
      if (f.next >= 2) {
        this.memo.set(f.key, false);
        stack.pop();
        continue;
      }
      let action;
      const m = f.state.mode;
      if (m === 'ship' || m === 'wave' || m === 'ufo') {
        const wantUp = f.state.y < 4.0;
        const firstAct = f.state.gravityDir === 1 ? wantUp : !wantUp;
        action = f.next === 0 ? firstAct : !firstAct;
      } else {
        action = f.next === 1;
      }
      f.next++;
      const r = this.advance(f.state, f.k, action);
      if (r.status === 'dead') continue;
      f.choice = action;
      if (r.status === 'won') {
        this._markWin(stack);
        return { win: true, frames: stack };
      }
      const key = stateKey(r.k, r.state);
      const known = this.memo.get(key);
      if (known === false) continue;
      if (known) {
        const rest = this._followMemo(r.state, r.k);
        if (rest) {
          this._markWin(stack);
          return { win: true, frames: stack.concat(rest) };
        }
      }
      stack.push({ state: r.state, k: r.k, key, next: 0, choice: false });
    }
    return { win: false, frames: [] };
  }

  _markWin(frames) {
    for (const fr of frames) this.memo.set(fr.key, fr.choice ? 'J' : 'N');
  }

  _followMemo(state, k) {
    const frames = [];
    for (let guard = 0; guard < 120000; guard++) {
      const key = stateKey(k, state);
      const entry = this.memo.get(key);
      if (!entry) return null;
      const action = entry === 'J';
      frames.push({ state, k, key, next: 2, choice: action });
      const r = this.advance(state, k, action);
      if (r.status === 'won') return frames;
      if (r.status === 'dead') return null;
      state = r.state;
      k = r.k;
    }
    return null;
  }

  solve() {
    this.body.reset(0);
    const start = this.body.snapshot();
    const res = this.search(start, 0);
    const jumpSteps = new Set();
    const tapSteps = new Set();
    let totalTime = 0;
    for (let idx = 0; idx < res.frames.length; idx++) {
      const f = res.frames[idx];
      if (!f.choice) continue;
      const nextK = idx + 1 < res.frames.length ? res.frames[idx + 1].k : this.maxSteps;
      const m = f.state.mode;
      if (m === 'cube' || m === 'ball' || m === 'spider') {
        jumpSteps.add(f.k);
        tapSteps.add(f.k);
      } else if (m === 'robot') {
        tapSteps.add(f.k);
        const endK = Math.min(nextK, f.k + 72);
        for (let stepK = f.k; stepK < endK; stepK++) jumpSteps.add(stepK);
      } else if (m === 'ufo') {
        tapSteps.add(f.k);
      } else {
        const endK = Math.min(nextK, f.k + VEHICLE_CHUNK);
        for (let stepK = f.k; stepK < endK; stepK++) jumpSteps.add(stepK);
      }
    }
    if (res.win && res.frames.length) {
      const last = res.frames[res.frames.length - 1];
      totalTime = last.k * FIXED_DT;
    }
    return { win: res.win, jumpSteps, tapSteps, frames: res.frames, maxX: this.maxX, approxSec: totalTime };
  }
}

export function estimateDuration(def) {
  let mult = 1;
  let prevX = 0;
  let sec = 0;
  const speeds = def.objects
    .filter((o) => o.type === 'speedPortal')
    .sort((a, b) => a.x - b.x);
  for (const s of speeds) {
    sec += (s.x - prevX) / (def.speed * (SPEED_MULTS[mult] || 1));
    prevX = s.x;
    mult = s.mult;
  }
  sec += (def.length - prevX) / (def.speed * (SPEED_MULTS[mult] || 1));
  return sec;
}
