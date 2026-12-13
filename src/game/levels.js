// levels.js — 25 unique, themed, long (75–110s) vertical Geometry Dash levels
// with 75 Secret Coins (3 per level), Coin Lock progression, Speed Portals, Jump Orbs,
// Gravity Portals, and all 7 Vehicle Modes (Cube, Ship, Wave, UFO, Ball, Robot, Spider).

import { SONGS } from './AudioManager.js';

function makeBuilder() {
  const objects = [];
  return {
    objects,
    block: (x, y, w = 1, h = 1) => objects.push({ type: 'block', x, y, w, h }),
    spike: (x, y = 0, n = 1) => {
      for (let i = 0; i < n; i++) objects.push({ type: 'spike', x: x + i, y });
    },
    small: (x, y = 0, n = 1) => {
      for (let i = 0; i < n; i++) objects.push({ type: 'smallSpike', x: x + i, y });
    },
    ceil: (x, y, n = 1) => {
      for (let i = 0; i < n; i++) objects.push({ type: 'ceilSpike', x: x + i, y });
    },
    pad: (x, y = 0) => objects.push({ type: 'pad', x, y }),
    highPad: (x, y = 0) => objects.push({ type: 'highPad', x, y }),
    orb: (x, y, color = 'yellow') => objects.push({ type: 'orb', x, y, color }),
    portal: (x, y, gravityDir = -1, h = 3.2) => objects.push({ type: 'portal', x, y, gravityDir, h }),
    mode: (x, y, mode = 'ship', h = 3.6) => objects.push({ type: 'modePortal', x, y, mode, h }),
    speed: (x, y, mult = 1, h = 3.6) => objects.push({ type: 'speedPortal', x, y, mult, h }),
    coin: (x, y, slot = 0) => objects.push({ type: 'coin', x, y, slot }),
  };
}

// ---- Reusable Fair & Vertical Section Modules (all return endX) -----------

function secWarmup(b, x, tier = 1, coinSlot = -1) {
  b.spike(x + 6, 0, tier >= 3 ? 2 : 1);
  b.block(x + 15, 0, 3, 1);
  b.block(x + 18, 0, 3, 2);
  b.spike(x + 26, 0, tier >= 2 ? 2 : 1);
  if (coinSlot >= 0) {
    // High optional platform for coin
    b.block(x + 22, 3.6, 4, 0.6);
    b.coin(x + 23.5, 4.7, coinSlot);
  }
  b.block(x + 34, 0, 4, 1);
  b.spike(x + 43, 0, tier >= 3 ? 3 : 2);
  return x + 52;
}

function secStairTower(b, x, tier = 1, coinSlot = -1) {
  // Ascending staircase -> high tower -> deep drop
  b.block(x + 4, 0, 4, 1);
  b.block(x + 8, 0, 4, 2);
  b.block(x + 12, 0, 4, 3);
  b.block(x + 16, 0, 6, 4);
  if (tier >= 2) b.spike(x + 18.5, 4, 1);
  b.block(x + 25, 4.5, 5, 0.8);
  if (coinSlot >= 0) b.coin(x + 27, 5.8, coinSlot);
  b.block(x + 33, 2.5, 5, 0.8);
  b.spike(x + 26, 0, 14); // floor pit under elevated platforms
  b.block(x + 42, 0, 5, 1);
  if (tier >= 3) b.spike(x + 44, 1, 1);
  return x + 54;
}

function secMultiTierPads(b, x, tier = 1, coinSlot = -1) {
  b.pad(x + 4, 0);
  b.spike(x + 5, 0, 5);
  b.block(x + 7, 3.4, 9, 0.7);
  if (tier >= 2) b.spike(x + 12, 4.1, 1);
  b.block(x + 18, 0, 3, 0.8); // safe landing pad platform
  b.highPad(x + 19, 0.8);
  b.spike(x + 21, 0, 7);
  b.block(x + 25, 5.4, 7, 0.7);
  if (coinSlot >= 0) b.coin(x + 28, 6.6, coinSlot);
  b.block(x + 35, 3.0, 5, 0.7);
  b.spike(x + 35, 0, 6);
  b.spike(x + 46, 0, tier >= 3 ? 3 : 2);
  return x + 56;
}

function secOrbChain(b, x, tier = 1, coinSlot = -1) {
  // Aerial Jump Orb chain over spike pit
  b.block(x + 4, 0, 4, 1.4);
  b.spike(x + 8, 0, 26);
  b.orb(x + 11, 2.4, 'yellow');
  b.orb(x + 17, 2.8, tier >= 2 ? 'pink' : 'yellow');
  b.block(x + 21, 2.4, 4, 0.6);
  if (coinSlot >= 0) b.coin(x + 22.5, 3.6, coinSlot);
  b.orb(x + 28, 2.8, 'yellow');
  b.block(x + 34, 0, 5, 1.2);
  if (tier >= 3) b.spike(x + 44, 0, 2);
  return x + 52;
}

function secBlueOrbFlip(b, x, tier = 1, coinSlot = -1) {
  // Blue orb flips gravity onto overhead ceiling track, then returns down
  b.block(x + 4, 0, 4, 1.4);
  b.orb(x + 11, 2.4, 'blue');
  b.block(x + 15, 6.2, 22, 0.8); // overhead ceiling slab (clean entry clearance)
  if (coinSlot >= 0) b.coin(x + 25, 4.4, coinSlot);
  b.portal(x + 35, 2.4, 1, 4.2); // flip back to normal gravity
  b.spike(x + 47, 0, 1);
  return x + 56;
}

function secShip(b, x, tier = 1, coinSlot = -1) {
  b.mode(x + 2, 0, 'ship', 9.0);
  const gap = tier >= 3 ? 3.4 : 4.0;
  b.block(x + 14, 0, 3, 2.4);
  b.block(x + 26, 9.0 - 2.6, 3, 2.6);
  b.block(x + 38, 0, 3, 2.8);
  if (coinSlot >= 0) b.coin(x + 39, 3.5, coinSlot);
  b.block(x + 50, 9.0 - (2.8 + (4.0 - gap)), 3, 2.8);
  b.block(x + 62, 0, 3, 2.3);
  b.mode(x + 74, 0, 'cube', 9.0);
  return x + 84;
}

function secWave(b, x, tier = 1, coinSlot = -1) {
  b.mode(x + 2, 0, 'wave', 9.0);
  b.block(x + 14, 0, 3, 2.2);
  b.block(x + 26, 6.6, 3, 2.4);
  b.block(x + 38, 0, 3, 2.4);
  if (coinSlot >= 0) b.coin(x + 44, 4.5, coinSlot);
  b.block(x + 50, 6.4, 3, 2.6);
  if (tier >= 2) b.block(x + 62, 0, 3, 2.0);
  b.mode(x + 74, 0, 'cube', 9.0);
  return x + 84;
}

function secUFO(b, x, tier = 1, coinSlot = -1) {
  b.mode(x + 2, 0, 'ufo', 9.0);
  b.block(x + 15, 0, 3, 2.6);
  b.block(x + 28, 6.0, 3, 3.0);
  if (coinSlot >= 0) b.coin(x + 34, 4.5, coinSlot);
  b.block(x + 41, 0, 3, 2.8);
  b.block(x + 54, 6.2, 3, 2.8);
  if (tier >= 3) b.block(x + 66, 0, 3, 2.4);
  b.mode(x + 76, 0, 'cube', 9.0);
  return x + 86;
}

function secBall(b, x, tier = 1, coinSlot = -1) {
  b.mode(x + 2, 0, 'ball', 9.0);
  // Wide alternating floor/ceiling spikes forcing gravity flips
  b.spike(x + 14, 0, 3);
  b.ceil(x + 28, 9.0, 3);
  if (coinSlot >= 0) b.coin(x + 35, 4.5, coinSlot);
  b.spike(x + 42, 0, 3);
  b.ceil(x + 56, 9.0, 3);
  if (tier >= 3) b.spike(x + 68, 0, 2);
  b.portal(x + 74, 0, 1, 9.0);
  b.mode(x + 78, 0, 'cube', 9.0);
  return x + 88;
}

function secRobot(b, x, tier = 1, coinSlot = -1) {
  b.mode(x + 2, 0, 'robot', 9.0);
  // Variable-height tower jumps ideal for Robot hold-to-jump-higher
  b.block(x + 14, 0, 4, 1.4);
  b.block(x + 22, 0, 4, 2.4);
  if (coinSlot >= 0) b.coin(x + 23.5, 3.6, coinSlot);
  b.block(x + 31, 0, 4, 1.4);
  b.spike(x + 41, 0, tier >= 2 ? 2 : 1);
  b.block(x + 52, 0, 4, 1.6);
  b.mode(x + 62, 0, 'cube', 9.0);
  return x + 72;
}

function secSpider(b, x, tier = 1, coinSlot = -1) {
  b.mode(x + 2, 0, 'spider', 9.0);
  // Instant floor/ceiling teleports
  b.spike(x + 15, 0, 3);
  b.ceil(x + 28, 9.0, 3);
  if (coinSlot >= 0) b.coin(x + 34, 4.5, coinSlot);
  b.spike(x + 42, 0, 3);
  b.ceil(x + 56, 9.0, 3);
  if (tier >= 3) b.spike(x + 68, 0, 2);
  b.portal(x + 74, 0, 1, 9.0);
  b.mode(x + 78, 0, 'cube', 9.0);
  return x + 88;
}

function secGravity(b, x, tier = 1, coinSlot = -1) {
  b.portal(x + 4, 0, -1, 9.0);
  b.ceil(x + 18, 9.0, 2);
  b.ceil(x + 30, 9.0, tier >= 2 ? 2 : 1);
  if (coinSlot >= 0) b.coin(x + 36, 7.2, coinSlot);
  b.ceil(x + 44, 9.0, 2);
  b.portal(x + 56, 0, 1, 9.0);
  return x + 68;
}

function secFinaleRush(b, x, tier = 1) {
  b.spike(x + 6, 0, tier >= 2 ? 2 : 1);
  b.block(x + 14, 0, 3, 1.2);
  b.block(x + 20, 0, 3, 2.4);
  b.spike(x + 28, 0, tier >= 3 ? 3 : 2);
  b.pad(x + 36, 0);
  b.spike(x + 37, 0, 5);
  b.spike(x + 48, 0, 2);
  return x + 64;
}

const SECTION_BUILDERS = {
  warmup: secWarmup,
  stairs: secStairTower,
  pads: secMultiTierPads,
  orbs: secOrbChain,
  blueOrb: secBlueOrbFlip,
  ship: secShip,
  wave: secWave,
  ufo: secUFO,
  ball: secBall,
  robot: secRobot,
  spider: secSpider,
  gravity: secGravity,
  finale: secFinaleRush,
};

// ---- 25 Distinct Level Metadata + Theme Definitions -----------------------

const LEVEL_SPECS = [
  {
    id: 1, name: 'Stereo Start', subtitle: 'Classic jumping and staircases',
    difficulty: 'easy', stars: 1, speed: 10.0,
    sections: ['warmup', 'stairs', 'pads', 'warmup', 'stairs', 'pads', 'warmup', 'stairs', 'pads', 'warmup', 'stairs', 'pads', 'finale'],
    coins: [1, 4, 9],
    theme: { bgType: 'geometric', bgTop: '#0b2b8a', bgBottom: '#1a68e8', bgShape: '#3d95ff', ground: '#0a2068', blockFill: '#1144bb', blockInner: '#09277a', spikeFill: '#0b163d', accent: '#38d8ff', cardBg: 'linear-gradient(135deg, #0d36a8, #1c78f2)' },
  },
  {
    id: 2, name: 'Solar Track', subtitle: 'Jump pads and Ship flight',
    difficulty: 'easy', stars: 2, speed: 10.2,
    sections: ['warmup', 'pads', 'ship', 'stairs', 'pads', 'ship', 'stairs', 'pads', 'warmup', 'ship', 'stairs', 'finale'],
    coins: [2, 5, 9],
    theme: { bgType: 'pyramids', bgTop: '#9c3a00', bgBottom: '#f58b0a', bgShape: '#ffcf33', ground: '#702700', blockFill: '#d45d00', blockInner: '#8a3400', spikeFill: '#3b1200', accent: '#ffe14d', cardBg: 'linear-gradient(135deg, #c24b00, #f5a60a)' },
  },
  {
    id: 3, name: 'Neon Grove', subtitle: 'Orb rings and multi-tier paths',
    difficulty: 'normal', stars: 3, speed: 10.4,
    sections: ['warmup', 'orbs', 'stairs', 'ufo', 'pads', 'orbs', 'stairs', 'ship', 'orbs', 'pads', 'stairs', 'finale'],
    coins: [1, 5, 8],
    theme: { bgType: 'geometric', bgTop: '#044f48', bgBottom: '#0fc79b', bgShape: '#59ffd4', ground: '#033832', blockFill: '#0b8f74', blockInner: '#054f40', spikeFill: '#04241e', accent: '#66ffe0', cardBg: 'linear-gradient(135deg, #066e63, #12cfa3)' },
  },
  {
    id: 4, name: 'Cyber Drift', subtitle: 'Cyberpunk skyline and Wave',
    difficulty: 'hard', stars: 4, speed: 10.6,
    sections: ['warmup', 'wave', 'stairs', 'orbs', 'ship', 'wave', 'pads', 'stairs', 'wave', 'orbs', 'finale'],
    coins: [1, 5, 9],
    theme: { bgType: 'cybercity', bgTop: '#4a0870', bgBottom: '#c9189a', bgShape: '#ff66d9', ground: '#32054f', blockFill: '#7c12a8', blockInner: '#470766', spikeFill: '#240333', accent: '#ff4fd8', cardBg: 'linear-gradient(135deg, #640c96, #db21a8)' },
  },
  {
    id: 5, name: 'Crimson Flip', subtitle: 'Gravity portals and UFO',
    difficulty: 'hard', stars: 5, speed: 10.6,
    sections: ['warmup', 'gravity', 'ufo', 'stairs', 'blueOrb', 'gravity', 'ufo', 'pads', 'gravity', 'orbs', 'finale'],
    coins: [1, 4, 8],
    theme: { bgType: 'volcano', bgTop: '#4a0410', bgBottom: '#b8112d', bgShape: '#ff4766', ground: '#33030b', blockFill: '#8f0d22', blockInner: '#4d0511', spikeFill: '#240207', accent: '#ff4d6d', cardBg: 'linear-gradient(135deg, #6b0818, #d91c3c)' },
  },
  {
    id: 6, name: 'Clockwork Run', subtitle: 'Ball Mode and rotating giant gears',
    difficulty: 'hard', stars: 5, speed: 10.6,
    sections: ['warmup', 'ball', 'stairs', 'ship', 'ball', 'orbs', 'pads', 'ball', 'stairs', 'ship', 'finale'],
    coins: [1, 4, 7],
    theme: { bgType: 'factory', bgTop: '#33220a', bgBottom: '#9e6919', bgShape: '#ffbd4a', ground: '#241806', blockFill: '#734a10', blockInner: '#3d2606', spikeFill: '#1f1203', accent: '#ffd066', cardBg: 'linear-gradient(135deg, #4f350c, #b87b1d)' },
  },
  {
    id: 7, name: 'Acid Core', subtitle: 'Crystal cavern and sharp Wave',
    difficulty: 'hard', stars: 6, speed: 10.8,
    sections: ['warmup', 'wave', 'orbs', 'stairs', 'wave', 'ship', 'pads', 'wave', 'orbs', 'stairs', 'finale'],
    coins: [1, 4, 7],
    theme: { bgType: 'crystals', bgTop: '#042612', bgBottom: '#0e7a2b', bgShape: '#33ff66', ground: '#031c0d', blockFill: '#0e6624', blockInner: '#063612', spikeFill: '#07170a', accent: '#4dff79', cardBg: 'linear-gradient(135deg, #06421a, #15a83c)' },
  },
  {
    id: 8, name: 'Sky Foundry', subtitle: 'High towers with Robot Mode',
    difficulty: 'hard', stars: 6, speed: 10.8,
    sections: ['warmup', 'robot', 'stairs', 'ufo', 'robot', 'pads', 'orbs', 'robot', 'ship', 'stairs', 'finale'],
    coins: [1, 4, 7],
    theme: { bgType: 'factory', bgTop: '#1c2b3d', bgBottom: '#4e749c', bgShape: '#9ad0ff', ground: '#121d2b', blockFill: '#324d6e', blockInner: '#1a2b40', spikeFill: '#0e1722', accent: '#7ec8ff', cardBg: 'linear-gradient(135deg, #24374f, #5e8ec2)' },
  },
  {
    id: 9, name: 'Frostbyte', subtitle: 'Icy speed portals and Ship',
    difficulty: 'hard', stars: 7, speed: 11.0,
    sections: ['warmup', 'ship', 'stairs', 'wave', 'orbs', 'ship', 'pads', 'ufo', 'stairs', 'wave', 'finale'],
    speeds: [[1, 2], [4, 1], [6, 2], [9, 1]],
    coins: [1, 5, 9],
    theme: { bgType: 'crystals', bgTop: '#07466b', bgBottom: '#33b8e8', bgShape: '#c4f4ff', ground: '#05314d', blockFill: '#1282b8', blockInner: '#084f75', spikeFill: '#052236', accent: '#88f3ff', cardBg: 'linear-gradient(135deg, #0b699e, #4fd2f5)' },
  },
  {
    id: 10, name: "Pharaoh's Vault", subtitle: 'UFO and Orbs in ancient pyramids',
    difficulty: 'hard', stars: 7, speed: 11.0,
    sections: ['warmup', 'ufo', 'orbs', 'stairs', 'ball', 'ufo', 'blueOrb', 'pads', 'ufo', 'stairs', 'finale'],
    coins: [2, 5, 8],
    theme: { bgType: 'pyramids', bgTop: '#4a3204', bgBottom: '#c99316', bgShape: '#ffe875', ground: '#332203', blockFill: '#966b0a', blockInner: '#4f3704', spikeFill: '#241802', accent: '#ffe14d', cardBg: 'linear-gradient(135deg, #6e4c06, #dba21a)' },
  },
  {
    id: 11, name: 'Magma Rush', subtitle: 'Volcanic Ship and gravity flips',
    difficulty: 'harder', stars: 8, speed: 11.2,
    sections: ['warmup', 'ship', 'gravity', 'stairs', 'ball', 'ship', 'orbs', 'gravity', 'ufo', 'pads', 'finale'],
    speeds: [[1, 2], [5, 1]],
    coins: [1, 5, 8],
    theme: { bgType: 'volcano', bgTop: '#241c1a', bgBottom: '#c94108', bgShape: '#ff7b29', ground: '#1a1311', blockFill: '#453530', blockInner: '#261d1a', spikeFill: '#1a0a04', accent: '#ff6e1a', cardBg: 'linear-gradient(135deg, #332520, #e04d0b)' },
  },
  {
    id: 12, name: 'Arachnid Lab', subtitle: 'Instant teleport with Spider Mode',
    difficulty: 'harder', stars: 8, speed: 11.2,
    sections: ['warmup', 'spider', 'stairs', 'robot', 'spider', 'orbs', 'ship', 'spider', 'pads', 'stairs', 'finale'],
    coins: [1, 4, 7],
    theme: { bgType: 'factory', bgTop: '#260842', bgBottom: '#6f18b5', bgShape: '#cc7dff', ground: '#1a052e', blockFill: '#4f1282', blockInner: '#290747', spikeFill: '#140324', accent: '#c866ff', cardBg: 'linear-gradient(135deg, #380b61, #8a24db)' },
  },
  {
    id: 13, name: 'Starlight Orbit', subtitle: 'Wave and Ball among planets',
    difficulty: 'harder', stars: 8, speed: 11.2,
    sections: ['warmup', 'wave', 'ball', 'orbs', 'ship', 'wave', 'ball', 'stairs', 'ufo', 'orbs', 'finale'],
    speeds: [[2, 2], [5, 3], [8, 1]],
    coins: [1, 5, 8],
    theme: { bgType: 'space', bgTop: '#060c38', bgBottom: '#1c3ea8', bgShape: '#7aaeff', ground: '#040826', blockFill: '#142a73', blockInner: '#0a1642', spikeFill: '#050a1f', accent: '#5cd6ff', cardBg: 'linear-gradient(135deg, #0b165e, #2454d6)' },
  },
  {
    id: 14, name: 'Metro Overdrive', subtitle: '2x fast Robot in the cyber city',
    difficulty: 'harder', stars: 9, speed: 11.4,
    sections: ['warmup', 'robot', 'orbs', 'wave', 'robot', 'ship', 'pads', 'robot', 'ball', 'stairs', 'finale'],
    speeds: [[1, 2], [4, 0.5], [7, 2]],
    coins: [1, 4, 7],
    theme: { bgType: 'cybercity', bgTop: '#072a45', bgBottom: '#0f8fa6', bgShape: '#33ffe6', ground: '#041b2e', blockFill: '#0d6078', blockInner: '#063342', spikeFill: '#03151c', accent: '#00f5d4', cardBg: 'linear-gradient(135deg, #0a4263, #13b5cf)' },
  },
  {
    id: 15, name: 'Obsidian Core', subtitle: 'Locked level — Unlocks with 10 Coins',
    difficulty: 'insane', stars: 9, speed: 11.5, unlockCoins: 10,
    sections: ['warmup', 'ball', 'spider', 'ship', 'orbs', 'wave', 'robot', 'gravity', 'ufo', 'stairs', 'finale'],
    speeds: [[2, 2], [5, 3], [8, 1]],
    coins: [1, 5, 8],
    theme: { bgType: 'volcano', bgTop: '#1c0606', bgBottom: '#8a140e', bgShape: '#ff4824', ground: '#120303', blockFill: '#4d0d0a', blockInner: '#260504', spikeFill: '#140202', accent: '#ff5233', cardBg: 'linear-gradient(135deg, #2e0707, #ad1d14)' },
  },
  {
    id: 16, name: 'Nebula Pulse', subtitle: 'UFO and Spider in deep space',
    difficulty: 'insane', stars: 9, speed: 11.6,
    sections: ['warmup', 'ufo', 'spider', 'orbs', 'wave', 'ufo', 'spider', 'blueOrb', 'ship', 'pads', 'finale'],
    speeds: [[1, 2], [4, 3], [8, 1]],
    coins: [1, 4, 8],
    theme: { bgType: 'space', bgTop: '#160530', bgBottom: '#0a5c78', bgShape: '#2ee6ff', ground: '#0e0321', blockFill: '#290d59', blockInner: '#150630', spikeFill: '#0b031a', accent: '#00f0ff', cardBg: 'linear-gradient(135deg, #250954, #0d7a9e)' },
  },
  {
    id: 17, name: 'Emerald Cavern', subtitle: 'Ball and Wave in crystal tunnels',
    difficulty: 'insane', stars: 10, speed: 11.6,
    sections: ['warmup', 'wave', 'ball', 'stairs', 'wave', 'orbs', 'ball', 'ship', 'robot', 'pads', 'finale'],
    speeds: [[1, 2], [4, 3], [7, 2]],
    coins: [1, 4, 8],
    theme: { bgType: 'crystals', bgTop: '#033622', bgBottom: '#09a86b', bgShape: '#6effc2', ground: '#022416', blockFill: '#08754a', blockInner: '#034027', spikeFill: '#021a10', accent: '#4dffb8', cardBg: 'linear-gradient(135deg, #055233, #0ec981)' },
  },
  {
    id: 18, name: 'Iron Titan', subtitle: 'Locked level — Unlocks with 18 Coins',
    difficulty: 'insane', stars: 10, speed: 11.8, unlockCoins: 18,
    sections: ['warmup', 'robot', 'ball', 'ship', 'spider', 'orbs', 'wave', 'ufo', 'gravity', 'stairs', 'finale'],
    speeds: [[1, 2], [3, 3], [6, 2], [8, 3]],
    coins: [1, 4, 8],
    theme: { bgType: 'factory', bgTop: '#1c1d21', bgBottom: '#596170', bgShape: '#c4cfde', ground: '#121317', blockFill: '#3b414d', blockInner: '#1e2129', spikeFill: '#0d0e12', accent: '#ffd04d', cardBg: 'linear-gradient(135deg, #292c33, #6d778a)' },
  },
  {
    id: 19, name: 'Blood Citadel', subtitle: 'Multi-mode under Demon eyes',
    difficulty: 'demon', stars: 10, speed: 11.8,
    sections: ['warmup', 'spider', 'wave', 'orbs', 'ship', 'ball', 'ufo', 'robot', 'blueOrb', 'spider', 'finale'],
    speeds: [[1, 2], [4, 3], [7, 2], [9, 3]],
    coins: [1, 4, 9],
    theme: { bgType: 'demon', bgTop: '#2b030c', bgBottom: '#8c0824', bgShape: '#ff2b55', ground: '#1a0107', blockFill: '#540617', blockInner: '#2b020b', spikeFill: '#140105', accent: '#ff335c', cardBg: 'linear-gradient(135deg, #420412, #b30e32)' },
  },
  {
    id: 20, name: 'Solar Eclipse', subtitle: 'High-speed Ship and Wave',
    difficulty: 'demon', stars: 11, speed: 12.0,
    sections: ['warmup', 'ship', 'wave', 'ship', 'orbs', 'wave', 'ufo', 'ball', 'ship', 'wave', 'finale'],
    speeds: [[1, 2], [3, 3], [6, 2], [8, 3]],
    coins: [1, 5, 8],
    theme: { bgType: 'space', bgTop: '#141108', bgBottom: '#8c6508', bgShape: '#ffd233', ground: '#0d0a04', blockFill: '#2b220a', blockInner: '#171204', spikeFill: '#120d03', accent: '#ffd53d', cardBg: 'linear-gradient(135deg, #211a08, #b8840b)' },
  },
  {
    id: 21, name: 'Abyssal Eye', subtitle: 'Locked Demon — Unlocks with 28 Coins',
    difficulty: 'demon', stars: 12, speed: 12.0, unlockCoins: 28,
    sections: ['warmup', 'ball', 'wave', 'spider', 'orbs', 'ship', 'robot', 'gravity', 'wave', 'spider', 'finale'],
    speeds: [[1, 2], [3, 3], [6, 0.5], [7, 3]],
    coins: [1, 4, 9],
    theme: { bgType: 'demon', bgTop: '#160329', bgBottom: '#5e0a8a', bgShape: '#e042ff', ground: '#0d011a', blockFill: '#3b0757', blockInner: '#1d032b', spikeFill: '#0e0117', accent: '#ea66ff', cardBg: 'linear-gradient(135deg, #280547, #7a0fb3)' },
  },
  {
    id: 22, name: 'Phantom Spire', subtitle: 'Spider and Orbs in ancient spires',
    difficulty: 'demon', stars: 12, speed: 12.2,
    sections: ['warmup', 'spider', 'orbs', 'robot', 'blueOrb', 'spider', 'wave', 'ufo', 'stairs', 'spider', 'finale'],
    speeds: [[1, 2], [5, 3], [8, 2]],
    coins: [1, 5, 9],
    theme: { bgType: 'pyramids', bgTop: '#1e1033', bgBottom: '#7833a8', bgShape: '#d28aff', ground: '#130921', blockFill: '#471e66', blockInner: '#250e36', spikeFill: '#12061c', accent: '#df99ff', cardBg: 'linear-gradient(135deg, #321652, #9140cc)' },
  },
  {
    id: 23, name: 'Hypernova', subtitle: 'Locked Demon — Unlocks with 38 Coins',
    difficulty: 'demon', stars: 13, speed: 12.2, unlockCoins: 38,
    sections: ['warmup', 'wave', 'ufo', 'ship', 'ball', 'orbs', 'spider', 'wave', 'robot', 'ship', 'finale'],
    speeds: [[1, 2], [2, 3], [5, 2], [7, 3]],
    coins: [1, 5, 9],
    theme: { bgType: 'space', bgTop: '#051f3b', bgBottom: '#c9189a', bgShape: '#4df5ff', ground: '#031224', blockFill: '#1d326e', blockInner: '#0d193b', spikeFill: '#070c1f', accent: '#38f2ff', cardBg: 'linear-gradient(135deg, #0b3361, #db21a8)' },
  },
  {
    id: 24, name: 'Inferno Machine', subtitle: 'Locked Demon — Unlocks with 48 Coins',
    difficulty: 'demon', stars: 14, speed: 12.4, unlockCoins: 48,
    sections: ['warmup', 'ship', 'ball', 'spider', 'robot', 'orbs', 'wave', 'gravity', 'ufo', 'spider', 'finale'],
    speeds: [[1, 2], [3, 3], [6, 2], [8, 3]],
    coins: [1, 5, 9],
    theme: { bgType: 'volcano', bgTop: '#240502', bgBottom: '#d9380b', bgShape: '#ff9524', ground: '#170301', blockFill: '#661505', blockInner: '#330902', spikeFill: '#1a0401', accent: '#ff881a', cardBg: 'linear-gradient(135deg, #420b03, #eb4613)' },
  },
  {
    id: 25, name: 'Geometry Legend', subtitle: 'FINALE — All 7 Modes! (55 Coins)',
    difficulty: 'demon', stars: 15, speed: 12.2, unlockCoins: 55,
    // Epic Finale containing ALL 7 modes (Cube, Ship, Ball, UFO, Wave, Robot, Spider),
    // all 4 Speed Portals (0.5x, 1x, 2x, 3x), Gravity Portals, and Jump Orbs!
    sections: [
      'warmup', 'orbs', 'ship', 'ball', 'ufo', 'wave', 'robot', 'spider', 'blueOrb', 'gravity', 'stairs', 'ship', 'wave', 'finale',
    ],
    speeds: [[1, 2], [3, 0.5], [5, 3], [7, 2], [11, 3], [13, 1]],
    coins: [1, 5, 11],
    theme: { bgType: 'demon', rainbow: true, bgTop: '#260859', bgBottom: '#087a9e', bgShape: '#ff4fd8', ground: '#160538', blockFill: '#24104f', blockInner: '#12062b', spikeFill: '#0e041f', accent: '#00ffaa', cardBg: 'linear-gradient(135deg, #ff1e7a, #7b2cff, #00d2ff)' },
  },
];

function buildLevelFromSpec(spec) {
  const b = makeBuilder();
  const tier = spec.id <= 3 ? 1 : spec.id <= 10 ? 2 : 3;
  const speedMap = new Map(spec.speeds || []);
  const coinSet = new Set(spec.coins || [1, 4, 7]);
  let coinSlot = 0;
  let x = 10;

  for (let i = 0; i < spec.sections.length; i++) {
    const secName = spec.sections[i];
    if (speedMap.has(i)) {
      b.speed(x, 0, speedMap.get(i), 9.0);
      x += 4;
    }
    const fn = SECTION_BUILDERS[secName] || secWarmup;
    const slot = coinSet.has(i) ? coinSlot++ : -1;
    x = fn(b, x, tier, slot);
  }

  // Ensure every level is at least ~78–105 seconds long (add vertical finale extensions if needed)
  const targetMinSec = spec.id === 25 ? 96 : 78;
  const estSec = () => {
    let m = 1, px = 0, sec = 0;
    const sps = b.objects.filter((o) => o.type === 'speedPortal').sort((a, c) => a.x - c.x);
    for (const s of sps) {
      sec += (s.x - px) / (spec.speed * ({ 0.5: 0.72, 1: 1, 2: 1.28, 3: 1.54 }[m] || 1));
      px = s.x;
      m = s.mult;
    }
    return sec + (x + 12 - px) / (spec.speed * ({ 0.5: 0.72, 1: 1, 2: 1.28, 3: 1.54 }[m] || 1));
  };
  const extCycle = ['stairs', 'pads', 'ship', 'wave', 'ufo', 'orbs'];
  let extIdx = 0;
  while (estSec() < targetMinSec && extIdx < 12) {
    const secName = extCycle[(spec.id + extIdx) % extCycle.length];
    x = SECTION_BUILDERS[secName](b, x, tier, -1);
    extIdx++;
  }
  x = secFinaleRush(b, x, tier);

  // Ensure exactly 3 coins per level
  while (coinSlot < 3) {
    b.coin(x - 12 - coinSlot * 6, 3.2, coinSlot);
    coinSlot++;
  }

  const song = SONGS[(spec.id - 1) % SONGS.length];
  return {
    id: spec.id,
    name: spec.name,
    subtitle: spec.subtitle,
    subtitleKey: `levelSub.${spec.id}`,
    difficulty: spec.difficulty,
    stars: spec.stars,
    unlockCoins: spec.unlockCoins || 0,
    songIndex: spec.id - 1,
    bpm: song.bpm,
    speed: spec.speed,
    length: x + 12,
    theme: spec.theme,
    objects: b.objects,
  };
}

export const LEVELS = LEVEL_SPECS.map(buildLevelFromSpec);

export default LEVELS;
