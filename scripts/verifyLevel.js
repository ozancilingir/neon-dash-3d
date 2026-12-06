// Headless verifier for all 25 levels in src/game/levels.js.
// Usage: npm run verify-level

import { LEVELS } from '../src/game/levels.js';
import { LevelData } from '../src/game/LevelManager.js';
import { AutoPilot, estimateDuration } from '../src/game/AutoPilot.js';

let allOk = true;
let totalCoins = 0;
const tStart = performance.now();

for (const def of LEVELS) {
  const level = new LevelData(def);
  const t0 = performance.now();
  const pilot = new AutoPilot(level);
  const res = pilot.solve();
  const dur = estimateDuration(def);
  const coins = def.objects.filter((o) => o.type === 'coin').length;
  totalCoins += coins;

  const modes = new Set(['cube']);
  for (const o of def.objects) {
    if (o.type === 'modePortal') modes.add(o.mode);
  }

  if (!res.win || coins !== 3 || dur < 70) {
    console.log(
      `❌ [${def.id}] ${def.name} — win=${res.win} dur=${dur.toFixed(1)}s coins=${coins} furthest=${res.maxX.toFixed(1)}/${level.endX}`,
    );
    allOk = false;
  } else {
    const lockTxt = def.unlockCoins ? `🔒${String(def.unlockCoins).padStart(2)}` : '   ';
    console.log(
      `✅ [${String(def.id).padStart(2)}] ${def.name.padEnd(16)} | ${def.difficulty.padEnd(6)} ${String(def.stars).padStart(2)}★ | ${def.bpm} BPM | ${dur.toFixed(1).padStart(5)}s | ${coins}🪙 | ${lockTxt} | ${[...modes].join(',')} (${(performance.now() - t0).toFixed(0)} ms)`,
    );
  }
}

// Verify Level 25 has ALL 7 modes
const l25Modes = new Set(['cube', ...LEVELS[24].objects.filter((o) => o.type === 'modePortal').map((o) => o.mode)]);
const expectedModes = ['cube', 'ship', 'ball', 'ufo', 'wave', 'robot', 'spider'];
const missing25 = expectedModes.filter((m) => !l25Modes.has(m));
if (missing25.length) {
  console.log(`❌ Level 25 missing modes: ${missing25.join(', ')}`);
  allOk = false;
}

console.log(`\nChecked ${LEVELS.length} levels, ${totalCoins} total Secret Coins, in ${(performance.now() - tStart).toFixed(0)} ms.`);
if (!allOk) process.exit(1);
