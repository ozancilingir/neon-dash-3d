// main.js — entry point, full arcade UI navigation, 4 vehicle modes, Practice Mode checkpoints,
// Level Editor + Playtest, and fixed-timestep game loop.

import './style.css';
import { SceneManager } from './game/SceneManager.js';
import { Player } from './game/Player.js';
import { LevelManager } from './game/LevelManager.js';
import { Input } from './game/Input.js';
import { Effects } from './game/Effects.js';
import { HUD } from './game/HUD.js';
import { AudioManager } from './game/AudioManager.js';
import { AutoPilot } from './game/AutoPilot.js';
import { LEVELS } from './game/levels.js';
import { isCorridorMode } from './game/Physics.js';
import { loadIconKit, saveIconKit } from './game/IconKit.js';
import { t, getLang, setLang } from './game/i18n.js';
import {
  LevelEditor,
  loadCustomLevels,
  saveCustomLevels,
  createBlankLevel,
  encodeLevelBase64,
  decodeLevelBase64,
} from './game/LevelEditor.js';
import {
  FIXED_DT,
  MAX_FRAME_TIME,
  DEATH_RESTART_DELAY,
  BLOCKS_PER_BEAT,
} from './game/constants.js';

const params = new URLSearchParams(location.search);
const PROG_KEY = 'nd3d-progress-v2';
const STATS_KEY = 'nd3d-stats-v2';
const COINS_KEY = 'nd3d-coins-v1';

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJSON(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore
  }
}

class Game {
  constructor() {
    const container = document.getElementById('app');
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, (Number(params.get('level')) || 1) - 1));
    this.activeLevelDef = LEVELS[this.levelIndex];
    this.isCustomRun = false;
    this.isPlaytesting = false;
    this.playtestStartX = 0;
    this.playtestReturnDef = null;

    this.practiceMode = false;
    this.checkpoints = [];

    this.progressMap = loadJSON(PROG_KEY, {});
    this.coinsMap = loadJSON(COINS_KEY, {});
    this.stats = loadJSON(STATS_KEY, { attempts: 0, jumps: 0 });
    this.iconKit = loadIconKit();

    this.sceneManager = new SceneManager(container);
    const scene = this.sceneManager.scene;

    this.sceneManager.setTheme(this.activeLevelDef.theme, true);
    this.level = new LevelManager(scene, this.activeLevelDef);
    this.effects = new Effects(scene);
    this.player = new Player(scene, this.effects);
    this.player.applyIconKit(this.iconKit);
    this.hud = new HUD(scene);
    document.documentElement.lang = getLang();
    this.hud.applyLanguage();
    this.audio = new AudioManager();
    this.input = new Input(document);

    this.editor = new LevelEditor({
      sceneManager: this.sceneManager,
      levelManager: this.level,
      onPlaytest: (levelDef, startX) => this.startPlaytest(levelDef, startX),
      onExit: () => this.openMyLevels(),
    });

    this.state = 'menu';
    this.attempts = 1;
    this.runJumps = 0;
    this.sessionJumps = 0;
    this.stepIndex = 0;
    this.accumulator = 0;
    this.time = 0;
    this.stateTime = 0;
    this.deathTimer = 0;
    this.menuScrollX = 0;

    this.autoplay = params.has('autoplay');
    this.autoJumps = new Set();
    this.autoTaps = new Set();

    // Keyboard & UI hooks
    this.input.on('pause', () => this.onEscape());
    this.input.on('mute', () => {
      if (this.state !== 'editor') this.toggleMute();
    });
    this.input.on('restart', () => {
      if (this.state === 'playing' || this.state === 'dead') {
        if (this.isPlaytesting) this.returnToEditor();
        else this.restartFullRun();
      }
    });
    this.input.on('checkpoint', () => {
      if (this.state === 'playing' && this.practiceMode) this.placeCheckpoint();
    });
    this.input.on('removeCheckpoint', () => {
      if (this.state === 'playing' && this.practiceMode) this.removeCheckpoint();
    });
    this.input.on('navLeft', () => {
      if (this.state === 'levelSelect') this.shiftLevel(-1);
    });
    this.input.on('navRight', () => {
      if (this.state === 'levelSelect') this.shiftLevel(1);
    });

    this.hud.el.mute.addEventListener('click', () => this.toggleMute());
    this.hud.el.pauseBtn.addEventListener('click', () => {
      if (this.isPlaytesting) this.returnToEditor();
      else if (this.state === 'playing' || this.state === 'paused') this.togglePause();
    });
    this.hud.el.cpAddBtn.addEventListener('click', () => {
      if (this.state === 'playing' && this.practiceMode) this.placeCheckpoint();
    });
    this.hud.el.cpDelBtn.addEventListener('click', () => {
      if (this.state === 'playing' && this.practiceMode) this.removeCheckpoint();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.state === 'playing' && !this.isPlaytesting) this.togglePause();
    });

    this.hud.setMuted(this.audio.muted);
    this.sceneManager.snapCamera(0, 0);

    if (this.autoplay) {
      this.startLevel(this.levelIndex, false);
    } else {
      this.openMainMenu();
    }

    this.fpsFrames = 0;
    this.fpsTime = 0;
    this.last = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }

  get totalCoins() {
    let sum = 0;
    for (const lvl of LEVELS) {
      const mask = this.coinsMap[lvl.id] || 0;
      if (mask & 1) sum++;
      if (mask & 2) sum++;
      if (mask & 4) sum++;
    }
    return sum;
  }

  get currentLevel() {
    return this.activeLevelDef;
  }

  // ---- Navigation / Screens -----------------------------------------------

  setState(s) {
    this.state = s;
    this.stateTime = 0;
  }

  toggleMute() {
    this.audio.unlock();
    const muted = this.audio.toggleMute();
    this.hud.setMuted(muted);
    if (this.state === 'stats') this.openStats();
  }

  onEscape() {
    if (this.isPlaytesting && (this.state === 'playing' || this.state === 'dead' || this.state === 'complete')) {
      this.returnToEditor();
      return;
    }
    if (this.state === 'editor') {
      this.editor.saveToStorage();
      this.openMyLevels();
      return;
    }
    if (this.state === 'playing' || this.state === 'paused') {
      this.togglePause();
    } else if (
      this.state === 'levelSelect' ||
      this.state === 'iconKit' ||
      this.state === 'stats' ||
      this.state === 'myLevels'
    ) {
      this.openMainMenu();
    }
  }

  openMainMenu() {
    this.editor.close();
    this.isPlaytesting = false;
    this.isCustomRun = false;
    this.audio.stopMusic();
    this.hud.setHudVisible(false);
    this.sceneManager.setCeilingVisible(false);
    this.player.group.visible = false;
    this.effects.clearTrail();
    this.effects.clearDeath();
    this.setState('menu');
    this.hud.showMainMenu({
      iconKit: this.iconKit,
      onPlay: () => this.openLevelSelect(),
      onIconKit: () => this.openIconKit(),
      onCreate: () => this.openMyLevels(),
      onStats: () => this.openStats(),
    });
  }

  openLevelSelect() {
    this.editor.close();
    this.isPlaytesting = false;
    this.isCustomRun = false;
    this.audio.stopMusic();
    this.hud.setHudVisible(false);
    this.sceneManager.setCeilingVisible(false);
    this.player.group.visible = false;
    this.setState('levelSelect');
    const lvl = LEVELS[this.levelIndex];
    this.activeLevelDef = lvl;
    this.sceneManager.setTheme(lvl.theme);
    if (this.level.data.id !== lvl.id) this.level.loadLevel(lvl);
    this.hud.showLevelSelect({
      levels: LEVELS,
      index: this.levelIndex,
      progressMap: this.progressMap,
      coinsMap: this.coinsMap,
      totalCoins: this.totalCoins,
      onPrev: () => this.shiftLevel(-1),
      onNext: () => this.shiftLevel(1),
      onSelectIndex: (i) => {
        this.levelIndex = i;
        this.openLevelSelect();
      },
      onStart: (practice) => this.startLevel(this.levelIndex, practice),
      onBack: () => this.openMainMenu(),
    });
  }

  shiftLevel(delta) {
    this.levelIndex = (this.levelIndex + delta + LEVELS.length) % LEVELS.length;
    this.openLevelSelect();
  }

  openIconKit() {
    this.setState('iconKit');
    this.hud.showIconKit({
      kit: this.iconKit,
      onChange: (nextKit) => {
        this.iconKit = nextKit;
        saveIconKit(nextKit);
        this.player.applyIconKit(nextKit);
        this.openIconKit();
      },
      onBack: () => this.openMainMenu(),
    });
  }

  openStats() {
    this.setState('stats');
    const completed = LEVELS.filter((l) => (this.progressMap[l.id]?.normal || 0) >= 1).length;
    this.hud.showStats({
      stats: {
        completed,
        totalLevels: LEVELS.length,
        attempts: this.stats.attempts,
        jumps: this.stats.jumps,
      },
      muted: this.audio.muted,
      onToggleMute: () => this.toggleMute(),
      onChangeLang: (code) => {
        setLang(code);
        this.hud.applyLanguage();
        this.openStats();
      },
      onResetProgress: () => {
        this.progressMap = {};
        this.coinsMap = {};
        this.stats = { attempts: 0, jumps: 0 };
        saveJSON(PROG_KEY, this.progressMap);
        saveJSON(COINS_KEY, this.coinsMap);
        saveJSON(STATS_KEY, this.stats);
        this.openStats();
      },
      onBack: () => this.openMainMenu(),
    });
  }

  // ---- My Levels & Editor -------------------------------------------------

  openMyLevels() {
    this.editor.close();
    this.isPlaytesting = false;
    this.audio.stopMusic();
    this.hud.setHudVisible(false);
    this.sceneManager.setCeilingVisible(false);
    this.player.group.visible = false;
    this.setState('myLevels');

    const customLevels = loadCustomLevels();
    this.hud.showMyLevels({
      levels: customLevels,
      onCreateNew: () => {
        const lvl = createBlankLevel(t('myLevels.defaultName', { n: customLevels.length + 1 }));
        customLevels.unshift(lvl);
        saveCustomLevels(customLevels);
        this.openEditor(lvl);
      },
      onImport: () => {
        const code = window.prompt(t('myLevels.importPrompt'));
        if (!code) return;
        try {
          const decoded = decodeLevelBase64(code);
          customLevels.unshift(decoded);
          saveCustomLevels(customLevels);
          this.openMyLevels();
        } catch {
          window.alert(t('myLevels.importError'));
        }
      },
      onPlay: (i) => this.startCustomLevel(customLevels[i]),
      onEdit: (i) => this.openEditor(customLevels[i]),
      onExport: async (i) => {
        const code = encodeLevelBase64(customLevels[i]);
        try {
          await navigator.clipboard.writeText(code);
          window.alert(t('myLevels.exportAlert', { name: customLevels[i].name }));
        } catch {
          window.prompt(t('myLevels.exportPrompt'), code);
        }
      },
      onDelete: (i) => {
        customLevels.splice(i, 1);
        saveCustomLevels(customLevels);
        this.openMyLevels();
      },
      onBack: () => this.openMainMenu(),
    });
  }

  openEditor(levelDef, preserveCamera = false) {
    this.audio.stopMusic();
    this.hud.hideOverlay();
    this.hud.setHudVisible(false);
    this.player.group.visible = false;
    this.effects.clearTrail();
    this.effects.clearDeath();
    this.activeLevelDef = levelDef;
    this.isPlaytesting = false;
    this.setState('editor');
    this.editor.open(levelDef, preserveCamera);
  }

  startPlaytest(levelDef, startX = 0) {
    this.playtestReturnDef = levelDef;
    this.playtestStartX = startX;
    this.isPlaytesting = true;
    this.isCustomRun = true;
    this.editor.close();
    this._launchLevelDef(levelDef, false, startX);
  }

  returnToEditor() {
    this.audio.stopMusic();
    this.hud.hideOverlay();
    this.hud.setHudVisible(false);
    this.isPlaytesting = false;
    if (this.playtestReturnDef) {
      this.openEditor(this.playtestReturnDef, true);
    } else {
      this.openMyLevels();
    }
  }

  // ---- Gameplay Flow ------------------------------------------------------

  startLevel(index, practiceMode = false) {
    this.levelIndex = index;
    this.isCustomRun = false;
    this.isPlaytesting = false;
    this._launchLevelDef(LEVELS[index], practiceMode, 0);
  }

  startCustomLevel(levelDef) {
    this.isCustomRun = true;
    this.isPlaytesting = false;
    this._launchLevelDef(levelDef, false, 0);
  }

  _launchLevelDef(lvl, practiceMode = false, startX = 0) {
    this.audio.unlock();
    this.activeLevelDef = lvl;
    this.practiceMode = practiceMode;
    this.checkpoints = [];

    this.sceneManager.setTheme(lvl.theme, true);
    const savedMask = this.isCustomRun ? 0 : (this.coinsMap[lvl.id] || 0);
    this.level.loadLevel(lvl, savedMask);

    if (this.autoplay) {
      const sol = new AutoPilot(this.level.data).solve();
      this.autoJumps = sol.jumpSteps;
      this.autoTaps = sol.tapSteps || new Set();
      console.info(`[autoplay] Level ${lvl.id} "${lvl.name}": win=${sol.win}, ${sol.jumpSteps.size} steps`);
    }

    this.attempts = 1;
    this.sessionJumps = 0;
    this.hud.hideOverlay();
    this.hud.setHudVisible(true);
    this.hud.setMode(this.practiceMode);
    this.hud.setVehicleMode('cube', 1);
    this.hud.setHudCoins(this.isCustomRun ? 0 : (this.coinsMap[lvl.id] || 0));
    this.hud.setCheckpointCount(0);
    this._syncHudBest();
    this.input.blockUntilRelease();
    this.resetRun(startX);
  }

  _syncHudBest() {
    const prog = this.progressMap[this.currentLevel.id] || { normal: 0, practice: 0 };
    this.hud.setBest(this.practiceMode ? prog.practice : prog.normal);
  }

  resetRun(startX = 0) {
    this.player.reset(startX);
    this.level.reset();
    this.effects.clearDeath();
    this.stepIndex = 0;
    this.accumulator = 0;
    this.runJumps = 0;
    this.hud.setAttempt(this.attempts);
    this.hud.setProgress(startX / this.level.endX);
    this.sceneManager.setCeilingVisible(false);
    this.sceneManager.setCorridorMode(false);
    this.sceneManager.snapCamera(startX, 0);
    this.audio.startMusic(this.currentLevel.songIndex ?? 0, this.currentLevel.bpm);
    this.setState('playing');
  }

  restartFullRun() {
    this.checkpoints = [];
    this.level.clearCheckpoints();
    this.hud.setCheckpointCount(0);
    this.attempts++;
    this._bumpStatAttempt();
    this.resetRun(0);
  }

  restartAttempt() {
    if (this.isPlaytesting) {
      this.attempts++;
      this.resetRun(this.playtestStartX);
      return;
    }
    this.attempts++;
    this._bumpStatAttempt();
    if (this.practiceMode && this.checkpoints.length > 0) {
      this.respawnAtCheckpoint();
    } else {
      this.resetRun(0);
    }
  }

  // ---- Practice Mode Checkpoints ------------------------------------------

  placeCheckpoint() {
    const b = this.player.body;
    if (b.dead || b.won) return;
    this.checkpoints.push({
      body: b.snapshot(),
      stepIndex: this.stepIndex,
      rotation: this.player.rotation,
    });
    this.level.addCheckpointMesh(b.x, b.y);
    this.hud.setCheckpointCount(this.checkpoints.length);
    this.audio.playCheckpoint();
    this.effects.burst(b.x, b.y + 0.5, 0x33ff66, 12, 3.8, 0);
  }

  removeCheckpoint() {
    if (!this.checkpoints.length) return;
    this.checkpoints.pop();
    this.level.popCheckpointMesh();
    this.hud.setCheckpointCount(this.checkpoints.length);
  }

  respawnAtCheckpoint() {
    const cp = this.checkpoints[this.checkpoints.length - 1];
    this.player.body.restore(cp.body);
    this.player.rotation = cp.rotation;
    this.player.prevRotation = cp.rotation;
    this.player.stretch = 0;
    this.player.group.visible = true;
    this.effects.clearTrail();
    this.effects.clearDeath();
    this.stepIndex = cp.stepIndex;
    this.accumulator = 0;
    this.hud.setAttempt(this.attempts);
    this.hud.setProgress(cp.body.x / this.level.endX);
    this.sceneManager.snapCamera(cp.body.x, cp.body.y);
    this.audio.startMusic(this.currentLevel.songIndex ?? 0, this.currentLevel.bpm);
    this.setState('playing');
  }

  // ---- Outcomes -----------------------------------------------------------

  _bumpStatAttempt() {
    this.stats.attempts++;
    saveJSON(STATS_KEY, this.stats);
  }

  _updateBest(p) {
    if (this.isPlaytesting) return;
    p = Math.min(1, Math.max(0, p));
    const id = this.currentLevel.id;
    const entry = this.progressMap[id] || { normal: 0, practice: 0 };
    const key = this.practiceMode ? 'practice' : 'normal';
    if (p > entry[key]) {
      entry[key] = p;
      this.progressMap[id] = entry;
      saveJSON(PROG_KEY, this.progressMap);
      this.hud.setBest(p);
    }
  }

  die() {
    this.setState('dead');
    this.deathTimer = this.isPlaytesting ? 0.25 : DEATH_RESTART_DELAY;
    this.player.explode();
    this.sceneManager.shake(0.35);
    this.hud.flash('rgba(255, 50, 90, 0.35)');
    this.audio.stopMusic();
    this.audio.playDeath();
    this._updateBest(this.player.body.x / this.level.endX);
  }

  complete() {
    if (this.isPlaytesting) {
      this.audio.stopMusic();
      this.audio.playWin();
      this.returnToEditor();
      return;
    }
    this.setState('complete');
    this._updateBest(1);
    this.hud.setProgress(1);
    this.audio.stopMusic();
    this.audio.playWin();
    this.hud.flash('rgba(110, 255, 160, 0.38)');
    const b = this.player.body;
    for (let i = 0; i < 3; i++) this.effects.celebrate(b.x + 2 + i * 2, b.y + 3 + i);
    const hasNext = !this.isCustomRun && this.levelIndex + 1 < LEVELS.length;
    this.hud.showComplete({
      level: this.currentLevel,
      isPractice: this.practiceMode,
      attempts: this.attempts,
      jumps: this.sessionJumps,
      timeSec: this.stepIndex * FIXED_DT,
      hasNext,
      onNext: () => this.startLevel(this.levelIndex + 1, false),
      onReplay: () =>
        this.isCustomRun
          ? this.startCustomLevel(this.currentLevel)
          : this.startLevel(this.levelIndex, this.practiceMode),
      onLevelSelect: () => (this.isCustomRun ? this.openMyLevels() : this.openLevelSelect()),
    });
    console.info(`[game] Level ${this.currentLevel.id} complete in ${this.attempts} attempt(s)`);
  }

  togglePause() {
    if (this.state === 'playing') {
      this.setState('paused');
      this.audio.pause();
      this.hud.showPause({
        levelName: this.currentLevel.name,
        isPractice: this.practiceMode,
        onResume: () => this.togglePause(),
        onRestart: () => {
          this.hud.hideOverlay();
          this.input.blockUntilRelease();
          this.restartFullRun();
        },
        onToggleMode: () => this._launchLevelDef(this.currentLevel, !this.practiceMode, 0),
        onLevelSelect: () => (this.isCustomRun ? this.openMyLevels() : this.openLevelSelect()),
        onMainMenu: () => this.openMainMenu(),
      });
    } else if (this.state === 'paused') {
      this.hud.hideOverlay();
      this.audio.resume();
      this.input.blockUntilRelease();
      this.setState('playing');
    }
  }

  // ---- Fixed-Timestep Loop ------------------------------------------------

  loop(now) {
    requestAnimationFrame((t) => this.loop(t));
    const frame = Math.min((now - this.last) / 1000, MAX_FRAME_TIME);
    this.last = now;
    this.time += frame;
    this.stateTime += frame;

    const presses = this.input.consumePresses();
    const dashPresses = this.input.consumeDashPresses();

    switch (this.state) {
      case 'menu':
      case 'levelSelect':
      case 'iconKit':
      case 'stats':
      case 'myLevels':
        this.menuScrollX = (this.menuScrollX + frame * 3.8) % Math.max(40, this.level.endX - 24);
        break;
      case 'editor':
        this.editor.update(frame);
        break;
      case 'dead':
        this.deathTimer -= frame;
        if (this.deathTimer <= 0 || presses) this.restartAttempt();
        break;
      case 'playing': {
        if (presses && !this.autoplay) this.player.body.queueJump();
        if (dashPresses && !this.autoplay) this.player.body.queueDash();
        this.accumulator += frame;
        while (this.accumulator >= FIXED_DT && this.state === 'playing') {
          this.fixedStep();
          this.accumulator -= FIXED_DT;
        }
        break;
      }
      default:
        break;
    }

    this.render(frame);
  }

  fixedStep() {
    const held = this.autoplay ? this.autoJumps.has(this.stepIndex) : this.input.held;
    const tap = this.autoplay ? this.autoTaps.has(this.stepIndex) : false;
    const body = this.player.body;
    body.step(held, this.level, FIXED_DT, false, tap);
    this.player.fixedUpdate(FIXED_DT);
    this.stepIndex++;
    if (body.jumped) {
      this.runJumps++;
      this.sessionJumps++;
      this.stats.jumps++;
      this.audio.playJump(body.gravityDir);
    }
    if (body.ufoHopped) {
      this.sessionJumps++;
      this.stats.jumps++;
      this.audio.playUfoHop(body.gravityDir);
    }
    if (body.dashed) {
      this.audio.playDash();
      this.sceneManager.shake(0.16);
      this.hud.flash('rgba(255, 68, 238, 0.22)');
    }
    if (body.padded) {
      this.level.flashPad(body.lastPad);
      this.audio.playPad();
    }
    if (body.portaled) {
      this.level.flashPortal(body.lastPortal);
      this.audio.playPortal(body.gravityDir);
      this.sceneManager.shake(0.18);
      this.hud.flash(body.gravityDir === -1 ? 'rgba(255, 185, 30, 0.24)' : 'rgba(0, 210, 255, 0.24)');
    }
    if (body.modeChanged) {
      this.level.flashModePortal(body.lastModePortal);
      this.audio.playModePortal(body.mode);
      this.sceneManager.shake(0.16);
    }
    if (body.speedChanged) {
      this.level.flashSpeedPortal(body.lastSpeedPortal);
      this.audio.playSpeedPortal(body.speedMult);
      this.audio.setSpeedMult(body.speedMult);
      this.sceneManager.shake(0.12);
    }
    if (body.orbUsed) {
      this.level.flashOrb(body.lastOrb);
      this.audio.playOrb(body.orbUsed);
    }
    if (body.ballFlipped) {
      this.audio.playBallFlip();
    }
    if (body.spiderTeleported) {
      this.audio.playSpiderTeleport();
      this.sceneManager.shake(0.14);
    }
    if (body.coinCollected >= 0) {
      this.level.collectCoinMesh(body.coinCollected);
      this.audio.playCoin();
      this.hud.flash('rgba(255, 225, 40, 0.3)');
      if (!this.isCustomRun && !this.isPlaytesting) {
        const id = this.currentLevel.id;
        const prevMask = this.coinsMap[id] || 0;
        const nextMask = prevMask | (1 << body.coinCollected);
        this.coinsMap[id] = nextMask;
        saveJSON(COINS_KEY, this.coinsMap);
        this.hud.setHudCoins(nextMask);
      }
    }
    if (body.dead) {
      saveJSON(STATS_KEY, this.stats);
      this.die();
    } else if (body.won) {
      saveJSON(STATS_KEY, this.stats);
      this.complete();
    }
  }

  render(frame) {
    const inMenu =
      this.state === 'menu' ||
      this.state === 'levelSelect' ||
      this.state === 'iconKit' ||
      this.state === 'stats' ||
      this.state === 'myLevels';

    let focusX = this.menuScrollX;
    let focusY = 0.5;
    if (this.state === 'editor') {
      focusX = this.editor.camX;
      focusY = this.editor.camY;
    } else if (!inMenu) {
      const alpha = this.state === 'playing' ? this.accumulator / FIXED_DT : 1;
      const pos = this.player.sync(alpha);
      focusX = pos.x;
      focusY = pos.y;
      const b = this.player.body;
      if (this.state === 'playing') {
        this.hud.setProgress(Math.min(1, pos.x / this.level.endX));
      }
      this.hud.setDash(b.dashEnergy, b.dashTime > 0, b.canDash());
      this.hud.setVehicleMode(b.mode, b.speedMult);
      const corridor = isCorridorMode(b.mode) || b.gravityDir === -1;
      this.sceneManager.setCeilingVisible(corridor);
      this.sceneManager.setCorridorMode(corridor);
    }

    const bpm = this.currentLevel.bpm || 150;
    const beat = inMenu || this.state === 'editor' ? this.time * (bpm / 60) : focusX / BLOCKS_PER_BEAT;
    const beatPulse = Math.pow(1 - (beat - Math.floor(beat)), 3);

    this.effects.update(frame);
    this.level.update(this.time, frame, beatPulse);
    this.sceneManager.update(this.time, frame, focusX, focusY, beatPulse);
    this.sceneManager.render();

    this.fpsFrames++;
    this.fpsTime += frame;
    if (this.fpsTime >= 0.5) {
      this.hud.setFps(Math.round(this.fpsFrames / this.fpsTime));
      this.fpsFrames = 0;
      this.fpsTime = 0;
    }
  }
}

window.game = new Game();
