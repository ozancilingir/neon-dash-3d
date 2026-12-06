// Physics.js — precise AABB collision with forgiving hitboxes for all 7 modes:
// Cube, Ship, Wave, UFO, Ball, Robot, Spider + Orbs, Speed Portals & Secret Coins.
// Pure logic (no Three.js) so it can also run headless in Node.

import {
  PLAYER_SIZE,
  WAVE_SIZE,
  CEILING_Y,
  LAND_TOLERANCE,
  SOLID_KILL_INSET_X,
  SOLID_KILL_INSET_Y,
  HAZARD_PLAYER_INSET,
  CEILING_GRACE,
  PAD_VELOCITY,
  ORB_YELLOW_VY,
  ORB_PINK_VY,
  ORB_BLUE_KICK,
  COYOTE_TIME,
} from './constants.js';

const HALF = PLAYER_SIZE / 2;
const WAVE_INSET = (PLAYER_SIZE - WAVE_SIZE) / 2;
const EPS = 1e-9;

export function isCorridorMode(mode) {
  return mode === 'ship' || mode === 'wave' || mode === 'ufo' || mode === 'ball' || mode === 'spider';
}

/** Strict AABB overlap test (touching edges do not count). */
export function overlaps(minX, maxX, minY, maxY, c) {
  return maxX > c.minX + EPS && minX < c.maxX - EPS && maxY > c.minY + EPS && minY < c.maxY - EPS;
}

// ---- Hitbox factories (used by LevelManager when building colliders) -----

export function spikeHitbox(x, y, { small = false, flipped = false, rot = 0 } = {}) {
  const halfW = small ? 0.12 : 0.15;
  const h = small ? 0.22 : 0.45;
  const cx = x + 0.5;
  const cy = y + 0.5;
  if (rot === 90) return { minX: x, maxX: x + h, minY: cy - halfW, maxY: cy + halfW };
  if (rot === 270) return { minX: x + 1 - h, maxX: x + 1, minY: cy - halfW, maxY: cy + halfW };
  if (flipped || rot === 180) return { minX: cx - halfW, maxX: cx + halfW, minY: y - h, maxY: y };
  return { minX: cx - halfW, maxX: cx + halfW, minY: y, maxY: y + h };
}

export function padHitbox(x, y) {
  return { minX: x + 0.1, maxX: x + 0.9, minY: y, maxY: y + 0.3 };
}

export function portalHitbox(x, y, h = 3.0) {
  return { minX: x + 0.15, maxX: x + 0.85, minY: y, maxY: y + h };
}

export function orbHitbox(x, y) {
  return {
    minX: x - 0.18,
    maxX: x + 1.18,
    minY: y - 0.18,
    maxY: y + 1.18,
    cx: x + 0.5,
    cy: y + 0.5,
  };
}

export function coinHitbox(x, y) {
  return {
    minX: x - 0.1,
    maxX: x + 1.1,
    minY: y - 0.1,
    maxY: y + 1.1,
    cx: x + 0.5,
    cy: y + 0.5,
  };
}

/**
 * Checks if player is overlapping an unconsumed Jump Orb and activates it if `wantOrb` is true.
 */
export function tryActivateOrb(body, level, wantOrb) {
  if (!wantOrb || body.dead || body.won) return false;
  const candidates = level.query(body.x - HALF - 0.25, body.x + HALF + 0.25);
  const L = body.x - HALF;
  const R = body.x + HALF;
  const B = body.y;
  const T = body.y + PLAYER_SIZE;

  for (let i = 0; i < candidates.length; i++) {
    const c = candidates[i];
    if (c.kind !== 'orb' || c.index <= body.lastOrb) continue;
    if (overlaps(L, R, B, T, c)) {
      body.lastOrb = c.index;
      body.dashTime = 0;
      body.grounded = false;
      body.coyote = 0;
      body.buffer = 0;
      body.orbUsed = c.color;
      body.orbPos = { x: c.cx, y: c.cy };
      if (c.color === 'pink') {
        body.vy = body.gravityDir * ORB_PINK_VY;
      } else if (c.color === 'blue') {
        body.gravityDir *= -1;
        body.vy = -body.gravityDir * ORB_BLUE_KICK;
      } else {
        body.vy = body.gravityDir * ORB_YELLOW_VY;
      }
      return true;
    }
  }
  return false;
}

/**
 * Spider Mode instant vertical teleport to the nearest opposing floor/ceiling/block surface.
 */
export function spiderTeleport(body, level) {
  const y0 = body.y + HALF;
  body.gravityDir *= -1;
  const g = body.gravityDir;
  const candidates = level.query(body.x - 0.44, body.x + 0.44);
  const L = body.x - 0.42;
  const R = body.x + 0.42;

  if (g === -1) {
    // Teleporting UP to nearest block underside or CEILING_Y
    let targetY = CEILING_Y;
    for (let i = 0; i < candidates.length; i++) {
      const c = candidates[i];
      if (c.kind !== 'solid') continue;
      if (R > c.minX + EPS && L < c.maxX - EPS && c.minY >= body.y + PLAYER_SIZE - 0.08) {
        if (c.minY < targetY) targetY = c.minY;
      }
    }
    body.y = targetY - PLAYER_SIZE;
  } else {
    // Teleporting DOWN to nearest block top or floor 0
    let targetY = 0;
    for (let i = 0; i < candidates.length; i++) {
      const c = candidates[i];
      if (c.kind !== 'solid') continue;
      if (R > c.minX + EPS && L < c.maxX - EPS && c.maxY <= body.y + 0.08) {
        if (c.maxY > targetY) targetY = c.maxY;
      }
    }
    body.y = targetY;
  }

  body.vy = 0;
  body.grounded = true;
  body.surfaceSlide = true;
  body.coyote = COYOTE_TIME;
  body.buffer = 0;
  body.spiderTeleported = { x: body.x, y0, y1: body.y + HALF };
}

/**
 * Resolves the player body against floor, corridor ceiling, solids, hazards, pads, portals & coins.
 */
export function resolveCollisions(body, level) {
  let grounded = false;
  let surfaceSlide = false;
  const g = body.gravityDir;
  const isWave = body.mode === 'wave';

  // World floor (y = 0)
  if (body.y <= 0) {
    body.y = 0;
    if (body.vy < 0) body.vy = 0;
    surfaceSlide = true;
    if (g === 1) grounded = true;
  }

  // World ceiling (y = CEILING_Y) — active for corridor modes or inverted gravity
  if (isCorridorMode(body.mode) || g === -1) {
    if (body.y + PLAYER_SIZE >= CEILING_Y) {
      body.y = CEILING_Y - PLAYER_SIZE;
      if (body.vy > 0) body.vy = 0;
      surfaceSlide = true;
      if (g === -1) grounded = true;
    }
  }

  const candidates = level.query(body.x - HALF - 0.5, body.x + HALF + 0.5);
  const extraInset = isWave ? WAVE_INSET : 0;

  // ---- Solids ----
  for (let i = 0; i < candidates.length; i++) {
    const c = candidates[i];
    if (c.kind !== 'solid') continue;

    const L = body.x - HALF + extraInset;
    const R = body.x + HALF - extraInset;
    const B = body.y + extraInset;
    const T = body.y + PLAYER_SIZE - extraInset;
    if (!overlaps(L, R, B, T, c)) continue;

    const topTol = LAND_TOLERANCE + extraInset;
    const botTol = (body.mode !== 'cube' && body.mode !== 'robot' ? LAND_TOLERANCE : CEILING_GRACE) + extraInset;

    if (g === 1) {
      if (B >= c.maxY - topTol) {
        if (body.vy <= 0) {
          body.y = c.maxY - extraInset;
          body.vy = 0;
          grounded = true;
          surfaceSlide = true;
        }
        continue;
      }
      if (body.vy >= 0 && T <= c.minY + botTol) {
        body.y = c.minY - PLAYER_SIZE + extraInset;
        body.vy = 0;
        surfaceSlide = true;
        continue;
      }
    } else {
      if (T <= c.minY + topTol) {
        if (body.vy >= 0) {
          body.y = c.minY - PLAYER_SIZE + extraInset;
          body.vy = 0;
          grounded = true;
          surfaceSlide = true;
        }
        continue;
      }
      if (body.vy <= 0 && B >= c.maxY - botTol) {
        body.y = c.maxY - extraInset;
        body.vy = 0;
        surfaceSlide = true;
        continue;
      }
    }

    const kx = SOLID_KILL_INSET_X + extraInset * 0.5;
    const ky = SOLID_KILL_INSET_Y + extraInset * 0.5;
    if (overlaps(L + kx, R - kx, B + ky, T - ky, c)) {
      body.dead = true;
      body.grounded = grounded;
      body.surfaceSlide = surfaceSlide;
      return;
    }
  }

  // ---- Hazards ----
  const hInset = HAZARD_PLAYER_INSET + extraInset;
  const hL = body.x - HALF + hInset;
  const hR = body.x + HALF - hInset;
  const hB = body.y + hInset;
  const hT = body.y + PLAYER_SIZE - hInset;
  for (let i = 0; i < candidates.length; i++) {
    const c = candidates[i];
    if (c.kind === 'hazard' && overlaps(hL, hR, hB, hT, c)) {
      body.dead = true;
      body.grounded = grounded;
      body.surfaceSlide = surfaceSlide;
      return;
    }
  }

  // ---- Pads ----
  const L = body.x - HALF;
  const R = body.x + HALF;
  for (let i = 0; i < candidates.length; i++) {
    const c = candidates[i];
    if (c.kind !== 'pad' || c.index <= body.lastPad) continue;
    if (overlaps(L, R, body.y, body.y + PLAYER_SIZE, c)) {
      body.vy = g * (c.velocity || PAD_VELOCITY);
      body.dashTime = 0;
      body.lastPad = c.index;
      body.padded = true;
      grounded = false;
    }
  }

  // ---- Gravity Portals ----
  for (let i = 0; i < candidates.length; i++) {
    const c = candidates[i];
    if (c.kind !== 'portal' || c.index <= body.lastPortal) continue;
    if (overlaps(L, R, body.y, body.y + PLAYER_SIZE, c)) {
      body.lastPortal = c.index;
      if (body.gravityDir !== c.gravityDir) {
        body.gravityDir = c.gravityDir;
        body.vy *= 0.25;
        body.dashTime = 0;
        body.portaled = true;
        grounded = false;
      }
    }
  }

  // ---- Vehicle Mode Portals (Cube / Ship / Wave / UFO / Ball / Robot / Spider) ----
  for (let i = 0; i < candidates.length; i++) {
    const c = candidates[i];
    if (c.kind !== 'modePortal' || c.index <= body.lastModePortal) continue;
    if (overlaps(L, R, body.y, body.y + PLAYER_SIZE, c)) {
      body.lastModePortal = c.index;
      if (body.mode !== c.mode) {
        body.mode = c.mode;
        body.vy *= 0.35;
        body.dashTime = 0;
        body.robotBoost = 0;
        body.modeChanged = true;
      }
    }
  }

  // ---- Speed Portals (0.5x / 1x / 2x / 3x) ----
  for (let i = 0; i < candidates.length; i++) {
    const c = candidates[i];
    if (c.kind !== 'speedPortal' || c.index <= body.lastSpeedPortal) continue;
    if (overlaps(L, R, body.y, body.y + PLAYER_SIZE, c)) {
      body.lastSpeedPortal = c.index;
      if (body.speedMult !== c.mult) {
        body.speedMult = c.mult;
        body.speedChanged = true;
      }
    }
  }

  // ---- Secret Coins ----
  for (let i = 0; i < candidates.length; i++) {
    const c = candidates[i];
    if (c.kind !== 'coin') continue;
    const bit = 1 << c.slot;
    if (body.coinsMask & bit) continue;
    if (overlaps(L, R, body.y, body.y + PLAYER_SIZE, c)) {
      body.coinsMask |= bit;
      body.coinCollected = c.slot;
      body.coinPos = { x: c.cx, y: c.cy };
    }
  }

  body.grounded = grounded;
  body.surfaceSlide = surfaceSlide;
}
