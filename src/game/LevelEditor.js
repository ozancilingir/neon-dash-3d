// LevelEditor.js — Grid-based 3D Geometry Dash Level Editor with snap-to-grid placement,
// categories (Blocks, Spikes, Pads, Portals), rotate, eraser, undo/redo, pan/zoom/timeline,
// theme/BPM settings, instant Playtest, and Base64 Export/Import.

import * as THREE from 'three';
import { LEVELS } from './levels.js';
import { SONGS } from './AudioManager.js';
import { BG_TYPES } from './SceneManager.js';
import { CEILING_Y } from './constants.js';

const STORAGE_KEY = 'nd3d-custom-levels';

export const EDITOR_CATEGORIES = [
  {
    id: 'blocks',
    label: 'Bloklar',
    items: [
      { id: 'block1', label: 'Standart', spec: { type: 'block', w: 1, h: 1 }, color: '#2b6ef2' },
      { id: 'blockHalf', label: 'Yarım', spec: { type: 'block', w: 1, h: 0.5 }, color: '#4f96ff' },
      { id: 'platform', label: 'Platform', spec: { type: 'block', w: 3, h: 0.5 }, color: '#1fb5e8' },
      { id: 'pillar', label: 'Sütun', spec: { type: 'block', w: 1, h: 2 }, color: '#1d4eb8' },
    ],
  },
  {
    id: 'spikes',
    label: 'Dikenler',
    items: [
      { id: 'spike', label: 'Normal', spec: { type: 'spike' }, color: '#ff3355' },
      { id: 'smallSpike', label: 'Küçük', spec: { type: 'smallSpike' }, color: '#ff6b4a' },
      { id: 'ceilSpike', label: 'Ters', spec: { type: 'ceilSpike' }, color: '#d91e85' },
    ],
  },
  {
    id: 'pads',
    label: 'Pedler & Orb',
    items: [
      { id: 'pad', label: 'Normal Ped', spec: { type: 'pad' }, color: '#ffe122' },
      { id: 'highPad', label: 'Yüksek Ped', spec: { type: 'highPad' }, color: '#ff44cc' },
      { id: 'orbY', label: 'Sarı Orb', spec: { type: 'orb', color: 'yellow' }, color: '#ffe122' },
      { id: 'orbP', label: 'Pembe Orb', spec: { type: 'orb', color: 'pink' }, color: '#ff44cc' },
      { id: 'orbB', label: 'Mavi Orb', spec: { type: 'orb', color: 'blue' }, color: '#22ccff' },
      { id: 'coin', label: 'Gizli Yıldız', spec: { type: 'coin' }, color: '#ffcc11' },
    ],
  },
  {
    id: 'portals',
    label: 'Portallar',
    items: [
      { id: 'pCube', label: 'Cube', spec: { type: 'modePortal', mode: 'cube', h: 3.4 }, color: '#33ee44' },
      { id: 'pShip', label: 'Ship', spec: { type: 'modePortal', mode: 'ship', h: 3.4 }, color: '#ff33cc' },
      { id: 'pWave', label: 'Wave', spec: { type: 'modePortal', mode: 'wave', h: 3.4 }, color: '#00eeff' },
      { id: 'pUfo', label: 'UFO', spec: { type: 'modePortal', mode: 'ufo', h: 3.4 }, color: '#ffaa11' },
      { id: 'pBall', label: 'Ball', spec: { type: 'modePortal', mode: 'ball', h: 3.4 }, color: '#ff2233' },
      { id: 'pRobot', label: 'Robot', spec: { type: 'modePortal', mode: 'robot', h: 3.4 }, color: '#e6f0ff' },
      { id: 'pSpider', label: 'Spider', spec: { type: 'modePortal', mode: 'spider', h: 3.4 }, color: '#aa33ff' },
      { id: 'pGravUp', label: 'Yerç. Ters', spec: { type: 'portal', gravityDir: -1, h: 3.2 }, color: '#ffbb00' },
      { id: 'pGravDn', label: 'Yerç. Düz', spec: { type: 'portal', gravityDir: 1, h: 3.2 }, color: '#00ccff' },
    ],
  },
  {
    id: 'speed',
    label: 'Hız',
    items: [
      { id: 'sp05', label: '0.5x Yavaş', spec: { type: 'speedPortal', mult: 0.5, h: 3.4 }, color: '#ff8811' },
      { id: 'sp1', label: '1x Normal', spec: { type: 'speedPortal', mult: 1, h: 3.4 }, color: '#18b8ff' },
      { id: 'sp2', label: '2x Hızlı', spec: { type: 'speedPortal', mult: 2, h: 3.4 }, color: '#33ee44' },
      { id: 'sp3', label: '3x Çok Hızlı', spec: { type: 'speedPortal', mult: 3, h: 3.4 }, color: '#ff33cc' },
    ],
  },
];

// ---- Custom Level Storage & Base64 Export/Import --------------------------

export function loadCustomLevels() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function saveCustomLevels(levels) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(levels));
  } catch {
    // ignore
  }
}

export function createBlankLevel(name = 'Yeni Bölüm') {
  const baseTheme = LEVELS[0].theme;
  return {
    id: `custom-${Date.now()}`,
    name,
    subtitle: 'Özel Bölüm',
    difficulty: 'normal',
    stars: 3,
    bpm: 148,
    speed: 10.4,
    length: 160,
    themeIndex: 0,
    theme: { ...baseTheme },
    objects: [
      { type: 'block', x: 14, y: 0, w: 2, h: 1 },
      { type: 'spike', x: 20, y: 0 },
    ],
  };
}

export function encodeLevelBase64(level) {
  const json = JSON.stringify(level);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

export function decodeLevelBase64(code) {
  const cleaned = code.trim();
  const bin = atob(cleaned);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const json = new TextDecoder().decode(bytes);
  const parsed = JSON.parse(json);
  if (!parsed || typeof parsed.name !== 'string' || !Array.isArray(parsed.objects)) {
    throw new Error('Geçersiz bölüm formatı');
  }
  const themeIdx = Number.isInteger(parsed.themeIndex) ? parsed.themeIndex : 0;
  return {
    id: `custom-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    name: parsed.name.slice(0, 32),
    subtitle: 'İçe Aktarılan Bölüm',
    difficulty: parsed.difficulty || 'normal',
    stars: parsed.stars || 3,
    bpm: Math.max(90, Math.min(220, Number(parsed.bpm) || 148)),
    speed: Number(parsed.speed) || 10.4,
    length: Math.max(60, Math.min(600, Number(parsed.length) || 160)),
    themeIndex: themeIdx,
    theme: parsed.theme || { ...LEVELS[themeIdx % LEVELS.length].theme },
    objects: parsed.objects,
  };
}

// ---- Live 3D Level Editor Controller --------------------------------------

export class LevelEditor {
  constructor({ sceneManager, levelManager, onPlaytest, onExit }) {
    this.sceneManager = sceneManager;
    this.levelManager = levelManager;
    this.onPlaytest = onPlaytest;
    this.onExit = onExit;

    this.active = false;
    this.level = null;
    this.categoryId = 'blocks';
    this.selectedItem = EDITOR_CATEGORIES[0].items[0];
    this.eraser = false;
    this.rotation = 0; // 0, 90, 180, 270

    this.camX = 12;
    this.camY = 3.8;
    this.camZ = 19;
    this.panKeys = new Set();
    this.spaceDown = false;
    this.draggingPan = false;
    this.lastMouse = { x: 0, y: 0 };

    this.undoStack = [];
    this.redoStack = [];

    this.raycaster = new THREE.Raycaster();
    this.planeZ0 = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    this.mouseNDC = new THREE.Vector2();
    this.hoverCell = { x: 0, y: 0, valid: false };

    this._build3DHelpers();
    this._bindEvents();
  }

  _build3DHelpers() {
    this.helperGroup = new THREE.Group();
    this.helperGroup.visible = false;
    this.sceneManager.scene.add(this.helperGroup);

    // Ghost snap-to-grid preview box
    const ghostGeo = new THREE.BoxGeometry(1, 1, 1);
    this.ghostMat = new THREE.MeshBasicMaterial({
      color: 0x38e8ff,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    this.ghost = new THREE.Mesh(ghostGeo, this.ghostMat);
    this.ghost.add(
      new THREE.LineSegments(
        new THREE.EdgesGeometry(ghostGeo),
        new THREE.LineBasicMaterial({ color: 0xffffff }),
      ),
    );
    this.helperGroup.add(this.ghost);
    this.gridLines = null;
  }

  _rebuildGrid() {
    if (this.gridLines) {
      this.helperGroup.remove(this.gridLines);
      this.gridLines.geometry.dispose();
      this.gridLines.material.dispose();
    }
    const len = this.level ? this.level.length : 160;
    const h = CEILING_Y;
    const pts = [];
    for (let x = 0; x <= len; x++) {
      pts.push(x, 0, 0.04, x, h, 0.04);
    }
    for (let y = 0; y <= h; y++) {
      pts.push(0, y, 0.04, len, y, 0.04);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    this.gridLines = new THREE.LineSegments(
      geo,
      new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.2 }),
    );
    this.helperGroup.add(this.gridLines);
  }

  open(levelDef, preserveCamera = false) {
    this.level = JSON.parse(JSON.stringify(levelDef));
    if (!preserveCamera) {
      this.camX = 12;
      this.camY = 3.8;
      this.camZ = 19;
      this.undoStack = [];
      this.redoStack = [];
    }
    this.active = true;
    this.helperGroup.visible = true;
    this._rebuildGrid();
    this.sceneManager.setTheme(this.level.theme, true);
    this.sceneManager.setCeilingVisible(true);
    this.sceneManager.setEditorView(true, this.camX, this.camY, this.camZ);
    this.levelManager.loadLevel(this.level);
    this._mountUI();
  }

  close() {
    this.active = false;
    this.helperGroup.visible = false;
    this.sceneManager.setEditorView(false);
    this.sceneManager.setCeilingVisible(false);
    this.panKeys.clear();
    this.spaceDown = false;
    this.draggingPan = false;
    this._unmountUI();
  }

  // ---- History & Persistence ----------------------------------------------

  _pushHistory() {
    this.undoStack.push(JSON.stringify(this.level.objects));
    if (this.undoStack.length > 60) this.undoStack.shift();
    this.redoStack.length = 0;
  }

  undo() {
    if (!this.undoStack.length) return;
    this.redoStack.push(JSON.stringify(this.level.objects));
    this.level.objects = JSON.parse(this.undoStack.pop());
    this._syncLevel();
  }

  redo() {
    if (!this.redoStack.length) return;
    this.undoStack.push(JSON.stringify(this.level.objects));
    this.level.objects = JSON.parse(this.redoStack.pop());
    this._syncLevel();
  }

  saveToStorage() {
    const all = loadCustomLevels();
    const idx = all.findIndex((l) => l.id === this.level.id);
    const copy = JSON.parse(JSON.stringify(this.level));
    if (idx >= 0) all[idx] = copy;
    else all.unshift(copy);
    saveCustomLevels(all);
    this._toast('Bölüm kaydedildi!');
  }

  _syncLevel() {
    this.levelManager.loadLevel(this.level);
    const countEl = document.getElementById('ed-obj-count');
    if (countEl) countEl.textContent = `${this.level.objects.length} nesne`;
  }

  // ---- Placement & Eraser -------------------------------------------------

  _makePlacedObject(gx, gy) {
    const spec = { ...this.selectedItem.spec };
    if (spec.type === 'block') {
      let w = spec.w || 1;
      let h = spec.h || 1;
      if (this.rotation === 90 || this.rotation === 270) {
        [w, h] = [h, w];
      }
      return { type: 'block', x: gx, y: gy, w, h };
    }
    if (spec.type === 'spike' || spec.type === 'smallSpike') {
      const obj = { type: spec.type, x: gx, y: gy };
      if (this.rotation) obj.rot = this.rotation;
      return obj;
    }
    if (spec.type === 'ceilSpike') {
      return { type: 'ceilSpike', x: gx, y: gy + 1 };
    }
    if (spec.type === 'pad' || spec.type === 'highPad') {
      return { type: spec.type, x: gx, y: gy };
    }
    if (spec.type === 'portal') {
      return { type: 'portal', x: gx, y: gy, gravityDir: spec.gravityDir, h: spec.h || 3.0 };
    }
    if (spec.type === 'modePortal') {
      return { type: 'modePortal', x: gx, y: gy, mode: spec.mode, h: spec.h || 3.2 };
    }
    return { ...spec, x: gx, y: gy };
  }

  placeAt(gx, gy) {
    if (gx < 2 || gx >= this.level.length - 2 || gy < 0 || gy >= CEILING_Y) return;
    this._pushHistory();
    // Replace any existing object anchored at the exact same cell
    this.level.objects = this.level.objects.filter((o) => {
      const oy = o.type === 'ceilSpike' ? o.y - 1 : o.y;
      return !(Math.floor(o.x) === gx && Math.floor(oy) === gy);
    });
    this.level.objects.push(this._makePlacedObject(gx, gy));
    this._syncLevel();
  }

  eraseAt(gx, gy) {
    const before = this.level.objects.length;
    const next = this.level.objects.filter((o) => {
      const w = o.w || 1;
      const h = o.h || 1;
      const oy = o.type === 'ceilSpike' ? o.y - 1 : o.y;
      return !(gx >= Math.floor(o.x) && gx < Math.ceil(o.x + w) && gy >= Math.floor(oy) && gy < Math.ceil(oy + h));
    });
    if (next.length !== before) {
      this._pushHistory();
      this.level.objects = next;
      this._syncLevel();
    }
  }

  rotateSelected() {
    this.rotation = (this.rotation + 90) % 360;
    const rotEl = document.getElementById('ed-rot-val');
    if (rotEl) rotEl.textContent = `${this.rotation}°`;
  }

  // ---- Input & Update -----------------------------------------------------

  _screenToGrid(clientX, clientY) {
    const rect = this.sceneManager.renderer.domElement.getBoundingClientRect();
    this.mouseNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.mouseNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.mouseNDC, this.sceneManager.camera);
    const hit = new THREE.Vector3();
    if (!this.raycaster.ray.intersectPlane(this.planeZ0, hit)) return null;
    return { x: Math.floor(hit.x), y: Math.floor(hit.y) };
  }

  _bindEvents() {
    window.addEventListener('keydown', (e) => {
      if (!this.active) return;
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA')) {
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.code === 'KeyZ') {
        e.preventDefault();
        this.undo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.code === 'KeyY') {
        e.preventDefault();
        this.redo();
        return;
      }
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.panKeys.add('left');
      else if (e.code === 'KeyD' || e.code === 'ArrowRight') this.panKeys.add('right');
      else if (e.code === 'KeyW' || e.code === 'ArrowUp') this.panKeys.add('up');
      else if (e.code === 'KeyS' || e.code === 'ArrowDown') this.panKeys.add('down');
      else if (e.code === 'Space') {
        e.preventDefault();
        this.spaceDown = true;
      } else if (e.code === 'KeyR' && !e.repeat) {
        this.rotateSelected();
      } else if (e.code === 'KeyE' && !e.repeat) {
        this.eraser = !this.eraser;
        this._refreshToolbar();
      }
    });

    window.addEventListener('keyup', (e) => {
      if (!this.active) return;
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.panKeys.delete('left');
      else if (e.code === 'KeyD' || e.code === 'ArrowRight') this.panKeys.delete('right');
      else if (e.code === 'KeyW' || e.code === 'ArrowUp') this.panKeys.delete('up');
      else if (e.code === 'KeyS' || e.code === 'ArrowDown') this.panKeys.delete('down');
      else if (e.code === 'Space') this.spaceDown = false;
    });

    const canvas = this.sceneManager.renderer.domElement;
    canvas.addEventListener('pointerdown', (e) => {
      if (!this.active) return;
      if (e.button === 1 || (e.button === 0 && this.spaceDown)) {
        e.preventDefault();
        this.draggingPan = true;
        this.lastMouse = { x: e.clientX, y: e.clientY };
        return;
      }
      const cell = this._screenToGrid(e.clientX, e.clientY);
      if (!cell) return;
      if (e.button === 2 || this.eraser) {
        this.eraseAt(cell.x, cell.y);
      } else if (e.button === 0) {
        this.placeAt(cell.x, cell.y);
      }
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.active) return;
      if (this.draggingPan) {
        const dx = e.clientX - this.lastMouse.x;
        const dy = e.clientY - this.lastMouse.y;
        this.lastMouse = { x: e.clientX, y: e.clientY };
        const scale = this.camZ * 0.0022;
        this.camX = Math.max(0, Math.min(this.level.length, this.camX - dx * scale));
        this.camY = Math.max(1, Math.min(CEILING_Y + 2, this.camY + dy * scale));
        this._syncTimeline();
        return;
      }
      const cell = this._screenToGrid(e.clientX, e.clientY);
      if (cell) {
        this.hoverCell = { x: cell.x, y: cell.y, valid: cell.x >= 2 && cell.x < this.level.length - 2 && cell.y >= 0 && cell.y < CEILING_Y };
      }
    });

    window.addEventListener('pointerup', () => {
      this.draggingPan = false;
    });

    canvas.addEventListener(
      'wheel',
      (e) => {
        if (!this.active) return;
        e.preventDefault();
        this.camZ = Math.max(10, Math.min(34, this.camZ + e.deltaY * 0.012));
      },
      { passive: false },
    );
  }

  _syncTimeline() {
    const slider = document.getElementById('ed-timeline');
    const lbl = document.getElementById('ed-pos-lbl');
    if (slider) slider.value = String(Math.round(this.camX));
    if (lbl) lbl.textContent = `X: ${Math.round(this.camX)}`;
  }

  update(dt) {
    if (!this.active) return;
    const panSpeed = 22 * dt;
    if (this.panKeys.has('left')) this.camX = Math.max(0, this.camX - panSpeed);
    if (this.panKeys.has('right')) this.camX = Math.min(this.level.length, this.camX + panSpeed);
    if (this.panKeys.has('up')) this.camY = Math.min(CEILING_Y + 2, this.camY + panSpeed * 0.6);
    if (this.panKeys.has('down')) this.camY = Math.max(1, this.camY - panSpeed * 0.6);
    if (this.panKeys.size) this._syncTimeline();

    this.sceneManager.setEditorView(true, this.camX, this.camY, this.camZ);

    // Update ghost preview
    if (this.hoverCell.valid) {
      this.ghost.visible = true;
      const spec = this.selectedItem.spec;
      let w = spec.w || 1;
      let h = spec.h || 1;
      if (spec.type === 'block' && (this.rotation === 90 || this.rotation === 270)) [w, h] = [h, w];
      this.ghost.scale.set(w, h, 1);
      this.ghost.position.set(this.hoverCell.x + w / 2, this.hoverCell.y + h / 2, 0.08);
      this.ghostMat.color.set(this.eraser ? '#ff3355' : this.selectedItem.color || '#38e8ff');
    } else {
      this.ghost.visible = false;
    }
  }

  // ---- Editor DOM UI ------------------------------------------------------

  _toast(msg) {
    const el = document.getElementById('ed-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  _mountUI() {
    this._unmountUI();
    const root = document.createElement('div');
    root.id = 'editor-ui';
    root.setAttribute('data-ui', '');

    const themeOpts = LEVELS.map(
      (l, i) => `<option value="${i}" ${(this.level.themeIndex ?? 0) === i ? 'selected' : ''}>Tema: ${l.name}</option>`,
    ).join('');
    const bgOpts = BG_TYPES.map(
      (b) => `<option value="${b.id}" ${(this.level.theme?.bgType || 'geometric') === b.id ? 'selected' : ''}>Arka Plan: ${b.label}</option>`,
    ).join('');
    const songOpts = SONGS.map(
      (s, i) => `<option value="${i}" ${(this.level.songIndex ?? 0) === i ? 'selected' : ''}>Müzik ${i + 1}: ${s.name} (${s.bpm})</option>`,
    ).join('');

    root.innerHTML = `
      <div class="ed-top" data-ui>
        <div class="ed-row">
          <button id="ed-exit" class="arcade-btn small red" data-ui>← ÇIK</button>
          <input id="ed-name" class="ed-input" type="text" maxlength="28" value="${this.level.name.replace(/"/g, '&quot;')}" title="Bölüm Adı"/>
          <select id="ed-theme" class="ed-select" title="Renk Teması">${themeOpts}</select>
          <select id="ed-bgtype" class="ed-select" title="Arka Plan Figürü">${bgOpts}</select>
          <select id="ed-song" class="ed-select" title="Müzik">${songOpts}</select>
          <label class="ed-field">BPM <input id="ed-bpm" class="ed-num" type="number" min="90" max="220" value="${this.level.bpm}"/></label>
          <label class="ed-field">UZUNLUK <input id="ed-len" class="ed-num" type="number" min="80" max="500" step="20" value="${this.level.length}"/></label>
          <span id="ed-obj-count" class="ed-pill">${this.level.objects.length} nesne</span>
        </div>
        <div class="ed-row ed-actions">
          <button id="ed-undo" class="arcade-btn small blue" title="Geri Al (Ctrl+Z)" data-ui>↶</button>
          <button id="ed-redo" class="arcade-btn small blue" title="İleri Al (Ctrl+Y)" data-ui>↷</button>
          <button id="ed-rot" class="arcade-btn small purple" title="90° Döndür (R)" data-ui>↻ <span id="ed-rot-val">${this.rotation}°</span></button>
          <button id="ed-erase" class="arcade-btn small ${this.eraser ? 'red' : 'orange'}" title="Silgi (E / Sağ Tık)" data-ui>⌫ SİLGİ</button>
          <button id="ed-save" class="arcade-btn small blue" data-ui>💾 KAYDET</button>
          <button id="ed-export" class="arcade-btn small purple" data-ui>📋 EXPORT</button>
          <button id="ed-playtest" class="arcade-btn small green" data-ui>▶ PLAYTEST</button>
        </div>
      </div>

      <div class="ed-timeline-bar" data-ui>
        <span id="ed-pos-lbl">X: ${Math.round(this.camX)}</span>
        <input id="ed-timeline" type="range" min="0" max="${this.level.length}" value="${Math.round(this.camX)}"/>
        <span class="ed-hint">Sol Tık: Koy · Sağ Tık: Sil · A/D veya Space+Sürükle: Kaydır · Tekerlek: Zoom · R: Döndür</span>
      </div>

      <div class="ed-bottom" data-ui>
        <div id="ed-tabs" class="ed-tabs"></div>
        <div id="ed-palette" class="ed-palette"></div>
      </div>

      <div id="ed-toast" class="ed-toast"></div>
    `;
    document.body.appendChild(root);

    document.getElementById('ed-exit').onclick = () => {
      this.saveToStorage();
      this.onExit();
    };
    document.getElementById('ed-name').oninput = (e) => {
      this.level.name = e.target.value || 'Adsız Bölüm';
    };
    document.getElementById('ed-theme').onchange = (e) => {
      const idx = Number(e.target.value);
      this.level.themeIndex = idx;
      const prevBg = this.level.theme?.bgType;
      this.level.theme = { ...LEVELS[idx].theme };
      if (prevBg) this.level.theme.bgType = prevBg;
      this.sceneManager.setTheme(this.level.theme);
      this._syncLevel();
    };
    document.getElementById('ed-bgtype').onchange = (e) => {
      this.level.theme = { ...(this.level.theme || LEVELS[0].theme), bgType: e.target.value };
      this.sceneManager.setBackgroundType(e.target.value);
    };
    document.getElementById('ed-song').onchange = (e) => {
      const idx = Number(e.target.value);
      this.level.songIndex = idx;
      this.level.bpm = SONGS[idx].bpm;
      const bpmEl = document.getElementById('ed-bpm');
      if (bpmEl) bpmEl.value = String(this.level.bpm);
    };
    document.getElementById('ed-bpm').onchange = (e) => {
      this.level.bpm = Math.max(90, Math.min(220, Number(e.target.value) || 148));
    };
    document.getElementById('ed-len').onchange = (e) => {
      this.level.length = Math.max(80, Math.min(500, Number(e.target.value) || 160));
      document.getElementById('ed-timeline').max = String(this.level.length);
      this._rebuildGrid();
      this._syncLevel();
    };
    document.getElementById('ed-undo').onclick = () => this.undo();
    document.getElementById('ed-redo').onclick = () => this.redo();
    document.getElementById('ed-rot').onclick = () => this.rotateSelected();
    document.getElementById('ed-erase').onclick = () => {
      this.eraser = !this.eraser;
      this._refreshToolbar();
    };
    document.getElementById('ed-save').onclick = () => this.saveToStorage();
    document.getElementById('ed-export').onclick = async () => {
      this.saveToStorage();
      const code = encodeLevelBase64(this.level);
      try {
        await navigator.clipboard.writeText(code);
        this._toast('Base64 bölüm kodu panoya kopyalandı!');
      } catch {
        window.prompt('Bölüm Kodu (Base64):', code);
      }
    };
    document.getElementById('ed-playtest').onclick = () => {
      this.saveToStorage();
      const startX = this.camX > 18 ? Math.floor(this.camX - 10) : 0;
      this.onPlaytest(JSON.parse(JSON.stringify(this.level)), startX);
    };
    document.getElementById('ed-timeline').oninput = (e) => {
      this.camX = Number(e.target.value);
      document.getElementById('ed-pos-lbl').textContent = `X: ${Math.round(this.camX)}`;
    };

    this._renderPalette();
  }

  _refreshToolbar() {
    const eraseBtn = document.getElementById('ed-erase');
    if (eraseBtn) {
      eraseBtn.classList.toggle('red', this.eraser);
      eraseBtn.classList.toggle('orange', !this.eraser);
    }
  }

  _renderPalette() {
    const tabs = document.getElementById('ed-tabs');
    const pal = document.getElementById('ed-palette');
    if (!tabs || !pal) return;

    tabs.innerHTML = EDITOR_CATEGORIES.map(
      (c) => `<button class="ed-tab ${c.id === this.categoryId ? 'active' : ''}" data-cat="${c.id}" data-ui>${c.label}</button>`,
    ).join('');
    tabs.querySelectorAll('[data-cat]').forEach((b) => {
      b.onclick = () => {
        this.categoryId = b.dataset.cat;
        this.eraser = false;
        this._refreshToolbar();
        this._renderPalette();
      };
    });

    const cat = EDITOR_CATEGORIES.find((c) => c.id === this.categoryId) || EDITOR_CATEGORIES[0];
    pal.innerHTML = cat.items
      .map(
        (it) => `<button class="ed-item ${!this.eraser && this.selectedItem.id === it.id ? 'active' : ''}" data-item="${it.id}" data-ui>
          <span class="ed-swatch" style="background:${it.color}"></span>
          <span>${it.label}</span>
        </button>`,
      )
      .join('');
    pal.querySelectorAll('[data-item]').forEach((b) => {
      b.onclick = () => {
        const found = cat.items.find((i) => i.id === b.dataset.item);
        if (found) {
          this.selectedItem = found;
          this.eraser = false;
          this._refreshToolbar();
          this._renderPalette();
        }
      };
    });
  }

  _unmountUI() {
    const el = document.getElementById('editor-ui');
    if (el) el.remove();
  }
}
