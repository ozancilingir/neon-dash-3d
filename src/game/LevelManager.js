// LevelManager.js — level data → colliders (LevelData, pure) + crisp Geometry Dash meshes:
// Tall Curved 3D Gateway Portals, Speed Portals, Jump Orbs, Secret Coins, Pads, Blocks, Spikes & Checkpoints.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { spikeHitbox, padHitbox, portalHitbox, orbHitbox, coinHitbox } from './Physics.js';
import { PAD_VELOCITY, HIGH_PAD_VELOCITY } from './constants.js';

const SOLID_CHUNK = 4;

const MODE_PORTAL_COLORS = {
  cube: 0x33ee44,   // Green
  ship: 0xff33cc,   // Pink / Magenta
  wave: 0x00eeff,   // Cyan / Turquoise
  ufo: 0xffaa11,    // Orange / Yellow
  ball: 0xff2233,   // Red
  robot: 0xe6f0ff,  // White / Silver
  spider: 0xaa33ff, // Purple
};

const SPEED_PORTAL_COLORS = {
  0.5: 0xff8811, // Slow (Orange)
  1: 0x18b8ff,   // Normal (Blue)
  2: 0x33ee44,   // Fast (Green)
  3: 0xff33cc,   // Very Fast (Pink)
};

const ORB_COLORS = {
  yellow: 0xffe122,
  pink: 0xff44cc,
  blue: 0x22ccff,
};

/**
 * Pure collision model for a level definition (works headless in Node too).
 */
export class LevelData {
  constructor(def) {
    this.def = def;
    this.id = def.id ?? 1;
    this.name = def.name;
    this.endX = def.length;
    this.speed = def.speed ?? 10.4;
    this.bpm = def.bpm ?? 140;
    this.colliders = [];
    this.maxWidth = 0;
    this._out = [];

    const pads = def.objects.filter((o) => o.type === 'pad' || o.type === 'highPad').sort((a, b) => a.x - b.x || a.y - b.y);
    const portals = def.objects.filter((o) => o.type === 'portal').sort((a, b) => a.x - b.x || a.y - b.y);
    const modePortals = def.objects.filter((o) => o.type === 'modePortal').sort((a, b) => a.x - b.x || a.y - b.y);
    const speedPortals = def.objects.filter((o) => o.type === 'speedPortal').sort((a, b) => a.x - b.x || a.y - b.y);
    const orbs = def.objects.filter((o) => o.type === 'orb').sort((a, b) => a.x - b.x || a.y - b.y);

    let coinAutoSlot = 0;
    for (const o of def.objects) {
      switch (o.type) {
        case 'block': {
          for (let cx = o.x; cx < o.x + o.w - 1e-9; cx += SOLID_CHUNK) {
            const w = Math.min(SOLID_CHUNK, o.x + o.w - cx);
            this._add({ kind: 'solid', minX: cx, maxX: cx + w, minY: o.y, maxY: o.y + o.h, obj: o });
          }
          break;
        }
        case 'spike':
          this._add({ kind: 'hazard', ...spikeHitbox(o.x, o.y, { rot: o.rot || 0 }), obj: o });
          break;
        case 'smallSpike':
          this._add({ kind: 'hazard', ...spikeHitbox(o.x, o.y, { small: true, rot: o.rot || 0 }), obj: o });
          break;
        case 'ceilSpike':
          this._add({ kind: 'hazard', ...spikeHitbox(o.x, o.y, { flipped: true }), obj: o });
          break;
        case 'pad':
        case 'highPad':
          this._add({
            kind: 'pad',
            ...padHitbox(o.x, o.y),
            velocity: o.type === 'highPad' ? HIGH_PAD_VELOCITY : PAD_VELOCITY,
            index: pads.indexOf(o),
            obj: o,
          });
          break;
        case 'portal':
          this._add({
            kind: 'portal',
            ...portalHitbox(o.x, o.y, o.h ?? 3.0),
            gravityDir: o.gravityDir ?? -1,
            index: portals.indexOf(o),
            obj: o,
          });
          break;
        case 'modePortal':
          this._add({
            kind: 'modePortal',
            ...portalHitbox(o.x, o.y, o.h ?? 3.4),
            mode: o.mode || 'cube',
            index: modePortals.indexOf(o),
            obj: o,
          });
          break;
        case 'speedPortal':
          this._add({
            kind: 'speedPortal',
            ...portalHitbox(o.x, o.y, o.h ?? 3.4),
            mult: Number(o.mult) || 1,
            index: speedPortals.indexOf(o),
            obj: o,
          });
          break;
        case 'orb':
          this._add({
            kind: 'orb',
            ...orbHitbox(o.x, o.y),
            color: o.color || 'yellow',
            index: orbs.indexOf(o),
            obj: o,
          });
          break;
        case 'coin':
          this._add({
            kind: 'coin',
            ...coinHitbox(o.x, o.y),
            slot: o.slot ?? (coinAutoSlot++ % 3),
            obj: o,
          });
          break;
        default:
          break;
      }
    }
    this.colliders.sort((a, b) => a.minX - b.minX);
  }

  _add(c) {
    this.colliders.push(c);
    this.maxWidth = Math.max(this.maxWidth, c.maxX - c.minX);
  }

  query(minX, maxX) {
    const out = this._out;
    out.length = 0;
    const arr = this.colliders;
    const start = minX - this.maxWidth;
    let lo = 0;
    let hi = arr.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (arr[mid].minX < start) lo = mid + 1;
      else hi = mid;
    }
    for (let i = lo; i < arr.length; i++) {
      const c = arr[i];
      if (c.minX > maxX) break;
      if (c.maxX >= minX) out.push(c);
    }
    return out;
  }
}

function pushBoxEdges(arr, x0, y0, z0, x1, y1, z1) {
  const v = [
    [x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0],
    [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1],
  ];
  const e = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (const [a, b] of e) arr.push(...v[a], ...v[b]);
}

export class LevelManager {
  constructor(scene, def) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.cpGroup = new THREE.Group();
    scene.add(this.group);
    scene.add(this.cpGroup);
    this.pads = [];
    this.portals = [];
    this.modePortals = [];
    this.speedPortals = [];
    this.orbs = [];
    this.coins = [];
    this.checkpoints = [];
    this.loadLevel(def);
  }

  get speed() {
    return this.data.speed;
  }

  get bpm() {
    return this.data.bpm;
  }

  query(minX, maxX) {
    return this.data.query(minX, maxX);
  }

  loadLevel(def, collectedMask = 0) {
    this._clearGroup();
    this.clearCheckpoints();
    this.data = new LevelData(def);
    this.endX = this.data.endX;
    this.theme = def.theme || {
      blockFill: '#1144bb',
      blockInner: '#09277a',
      spikeFill: '#0b163d',
      accent: '#38d8ff',
    };
    this._build(collectedMask);
  }

  _clearGroup() {
    while (this.group.children.length) {
      const child = this.group.children[0];
      this.group.remove(child);
      child.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
    }
    this.pads = [];
    this.portals = [];
    this.modePortals = [];
    this.speedPortals = [];
    this.orbs = [];
    this.coins = [];
    this.finishWall = null;
  }

  _build(collectedMask = 0) {
    const objs = this.data.def.objects;
    const blockGeos = [];
    const innerGeos = [];
    const spikeGeos = [];
    const edgePos = [];
    const innerEdgePos = [];
    const spikeEdgePos = [];

    const spikeBase = new THREE.ConeGeometry(0.42 * Math.SQRT2, 0.92, 4, 1);
    spikeBase.rotateY(Math.PI / 4);
    const spikeEdgeBase = new THREE.EdgesGeometry(spikeBase).attributes.position.array;

    const tmp = new THREE.Matrix4();
    const v = new THREE.Vector3();
    let coinAutoSlot = 0;

    for (const o of objs) {
      if (o.type === 'block') {
        const g = new THREE.BoxGeometry(o.w, o.h, 1);
        g.translate(o.x + o.w / 2, o.y + o.h / 2, 0);
        blockGeos.push(g);
        pushBoxEdges(edgePos, o.x, o.y, -0.5, o.x + o.w, o.y + o.h, 0.5);

        const zf = 0.506;
        for (let i = 0; i < Math.ceil(o.w); i++) {
          for (let j = 0; j < Math.ceil(o.h); j++) {
            const cw = Math.min(1, o.w - i);
            const ch = Math.min(1, o.h - j);
            const ins = Math.min(cw, ch) * 0.2;
            const iw = cw - ins * 2;
            const ih = ch - ins * 2;
            if (iw > 0.1 && ih > 0.1) {
              const ig = new THREE.PlaneGeometry(iw, ih);
              ig.translate(o.x + i + cw / 2, o.y + j + ch / 2, zf);
              innerGeos.push(ig);
              const x0 = o.x + i + ins, x1 = o.x + i + cw - ins;
              const y0 = o.y + j + ins, y1 = o.y + j + ch - ins;
              innerEdgePos.push(
                x0, y0, zf + 0.002, x1, y0, zf + 0.002,
                x1, y0, zf + 0.002, x1, y1, zf + 0.002,
                x1, y1, zf + 0.002, x0, y1, zf + 0.002,
                x0, y1, zf + 0.002, x0, y0, zf + 0.002,
              );
            }
          }
        }
      } else if (o.type === 'spike' || o.type === 'smallSpike' || o.type === 'ceilSpike') {
        const small = o.type === 'smallSpike';
        const rot = o.type === 'ceilSpike' ? 180 : (o.rot || 0);
        tmp.identity();
        const m = new THREE.Matrix4();
        if (rot === 180) m.makeRotationX(Math.PI);
        else if (rot === 90) m.makeRotationZ(-Math.PI / 2);
        else if (rot === 270) m.makeRotationZ(Math.PI / 2);
        const sy = small ? 0.52 : 1;
        const sc = new THREE.Matrix4().makeScale(small ? 0.9 : 1, sy, small ? 0.9 : 1);
        const h = 0.92 * sy;
        let tx = o.x + 0.5;
        let ty = o.y + h / 2;
        if (rot === 180) ty = o.y - h / 2;
        else if (rot === 90) { tx = o.x + h / 2; ty = o.y + 0.5; }
        else if (rot === 270) { tx = o.x + 1 - h / 2; ty = o.y + 0.5; }
        const tr = new THREE.Matrix4().makeTranslation(tx, ty, 0);
        tmp.multiply(tr).multiply(m).multiply(sc);
        const g = spikeBase.clone().applyMatrix4(tmp);
        spikeGeos.push(g);
        for (let i = 0; i < spikeEdgeBase.length; i += 3) {
          v.set(spikeEdgeBase[i], spikeEdgeBase[i + 1], spikeEdgeBase[i + 2]).applyMatrix4(tmp);
          spikeEdgePos.push(v.x, v.y, v.z);
        }
      } else if (o.type === 'pad' || o.type === 'highPad') {
        this._buildPad(o);
      } else if (o.type === 'portal') {
        const colHex = (o.gravityDir ?? -1) === -1 ? 0xffbb00 : 0x00ccff;
        const entry = this._buildGatewayPortal(o, colHex, o.h ?? 3.0, (o.gravityDir ?? -1) === -1 ? 1.0 : -1.0);
        this.portals.push(entry);
      } else if (o.type === 'modePortal') {
        const colHex = MODE_PORTAL_COLORS[o.mode || 'cube'] ?? 0x33ee44;
        const entry = this._buildGatewayPortal(o, colHex, o.h ?? 3.4, 1.0);
        this.modePortals.push(entry);
      } else if (o.type === 'speedPortal') {
        this._buildSpeedPortal(o);
      } else if (o.type === 'orb') {
        this._buildOrb(o);
      } else if (o.type === 'coin') {
        const slot = o.slot ?? (coinAutoSlot++ % 3);
        this._buildCoin(o, slot, (collectedMask & (1 << slot)) !== 0);
      }
    }

    if (blockGeos.length) {
      const mat = new THREE.MeshLambertMaterial({ color: new THREE.Color(this.theme.blockFill) });
      this.group.add(new THREE.Mesh(mergeGeometries(blockGeos), mat));
      blockGeos.forEach((g) => g.dispose());
    }
    if (innerGeos.length) {
      const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(this.theme.blockInner) });
      this.group.add(new THREE.Mesh(mergeGeometries(innerGeos), mat));
      innerGeos.forEach((g) => g.dispose());
    }
    if (spikeGeos.length) {
      const mat = new THREE.MeshLambertMaterial({
        color: new THREE.Color(this.theme.spikeFill),
        flatShading: true,
      });
      this.group.add(new THREE.Mesh(mergeGeometries(spikeGeos), mat));
      spikeGeos.forEach((g) => g.dispose());
    }

    const makeLines = (pos, color) => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      this.group.add(new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color })));
    };
    if (edgePos.length) makeLines(edgePos, 0xffffff);
    if (innerEdgePos.length) makeLines(innerEdgePos, new THREE.Color(this.theme.accent));
    if (spikeEdgePos.length) makeLines(spikeEdgePos, 0xffffff);

    this._buildFinish();
  }

  _buildPad(o) {
    const isHigh = o.type === 'highPad';
    const g = new THREE.Group();
    g.position.set(o.x + 0.5, o.y, 0);
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: isHigh ? 0xff44cc : 0xffe133 }),
    );
    dome.scale.set(1, isHigh ? 0.48 : 0.38, 0.85);
    g.add(dome);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.32, 0.45, 24),
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.025;
    g.add(ring);
    const beam = new THREE.Mesh(
      new THREE.PlaneGeometry(0.76, isHigh ? 1.7 : 1.3),
      new THREE.MeshBasicMaterial({
        color: isHigh ? 0xff66dd : 0xffe855,
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    beam.position.y = isHigh ? 0.85 : 0.65;
    g.add(beam);
    this.group.add(g);
    this.pads.push({ obj: o, group: g, ring, beam, flash: 0 });
  }

  /**
   * Authentic tall curved 3D Geometry Dash gateway portal with thick black outer casing,
   * bright color-coded inner arch, top/bottom caps, and animated vertical energy flow.
   */
  _buildGatewayPortal(o, colorHex, h, dir = 1.0) {
    const col = new THREE.Color(colorHex);
    const g = new THREE.Group();
    g.position.set(o.x + 0.5, o.y + h / 2, 0);

    const ry = h * 0.5;
    const rx = 0.58;

    // 1. Thick black outer curved gateway casing
    const outerArchGeo = new THREE.TorusGeometry(0.56, 0.14, 10, 28);
    const outerArch = new THREE.Mesh(outerArchGeo, new THREE.MeshBasicMaterial({ color: 0x05070e }));
    outerArch.scale.set(rx / 0.56, ry / 0.56, 1.25);
    outerArch.rotation.y = Math.PI / 2;
    g.add(outerArch);

    // 2. Bright color-coded inner rim
    const innerArchGeo = new THREE.TorusGeometry(0.49, 0.075, 10, 28);
    const innerArch = new THREE.Mesh(innerArchGeo, new THREE.MeshBasicMaterial({ color: col }));
    innerArch.scale.set(rx / 0.56, ry / 0.56, 1.32);
    innerArch.rotation.y = Math.PI / 2;
    g.add(innerArch);

    // 3. Front-facing crisp black + colored gateway outline silhouette
    const frontRim = new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.62, 28),
      new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide }),
    );
    frontRim.scale.set(0.7, h / 1.22, 1);
    g.add(frontRim);

    const frontColorRim = new THREE.Mesh(
      new THREE.RingGeometry(0.46, 0.56, 28),
      new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }),
    );
    frontColorRim.scale.set(0.68, h / 1.22, 1);
    frontColorRim.position.z = 0.02;
    g.add(frontColorRim);

    // 4. Top & bottom dark mechanical gateway caps
    const capGeo = new THREE.BoxGeometry(0.64, 0.24, 0.78);
    const capMat = new THREE.MeshLambertMaterial({ color: 0x111524 });
    for (const sy of [-1, 1]) {
      const cap = new THREE.Mesh(capGeo, capMat);
      cap.position.set(0, sy * (ry - 0.06), 0);
      cap.add(new THREE.LineSegments(new THREE.EdgesGeometry(capGeo), new THREE.LineBasicMaterial({ color: 0x000000 })));
      g.add(cap);
    }

    // 5. Animated internal energy flow shader
    const fieldMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 },
        uBoost: { value: 0 },
        uDir: { value: dir },
        uColor: { value: col },
      },
      vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `varying vec2 vUv; uniform float uTime; uniform float uBoost; uniform float uDir; uniform vec3 uColor;
        void main(){
          vec2 p = vUv * 2.0 - 1.0;
          float r = length(p);
          float mask = smoothstep(1.0, 0.72, r);
          float flow = 0.5 + 0.5 * sin((p.y * 12.0 - abs(p.x) * 3.0) * uDir - uTime * 9.5);
          float core = exp(-abs(p.x) * 3.2);
          float a = mask * (0.35 + flow * 0.42 + core * 0.25) * (0.8 + uBoost);
          vec3 c = mix(uColor, vec3(1.0), core * 0.45 + flow * 0.2);
          gl_FragColor = vec4(c, clamp(a, 0.0, 0.92));
        }`,
    });
    const field = new THREE.Mesh(new THREE.CircleGeometry(0.46, 24), fieldMat);
    field.scale.set(0.66, h / 1.22, 1);
    field.position.z = 0.01;
    g.add(field);

    this.group.add(g);
    return { obj: o, group: g, field, flash: 0 };
  }

  _buildSpeedPortal(o) {
    const mult = Number(o.mult) || 1;
    const h = o.h ?? 3.4;
    const colHex = SPEED_PORTAL_COLORS[mult] ?? 0x18b8ff;
    const col = new THREE.Color(colHex);
    const g = new THREE.Group();
    g.position.set(o.x + 0.5, o.y + h / 2, 0);

    // Bold 3D arrow chevrons (reversed for 0.5x slow, 1/2/3 forward for 1x/2x/3x)
    const count = mult >= 3 ? 3 : mult >= 2 ? 2 : 1;
    const reversed = mult < 1;
    const shape = new THREE.Shape();
    shape.moveTo(-0.22, -0.42);
    shape.lineTo(0.24, 0);
    shape.lineTo(-0.22, 0.42);
    shape.lineTo(-0.36, 0.28);
    shape.lineTo(-0.04, 0);
    shape.lineTo(-0.36, -0.28);
    shape.closePath();

    const arrowGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.14, bevelEnabled: false });
    arrowGeo.center();
    const arrowMat = new THREE.MeshBasicMaterial({ color: col });

    const spacing = 0.34;
    const startX = -((count - 1) * spacing) / 2;
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(arrowGeo, arrowMat);
      m.position.set(startX + i * spacing, 0, 0);
      if (reversed) m.rotation.z = Math.PI;
      m.add(new THREE.LineSegments(new THREE.EdgesGeometry(arrowGeo), new THREE.LineBasicMaterial({ color: 0x000000 })));
      g.add(m);
    }

    // Subtle vertical backing bar
    const back = new THREE.Mesh(
      new THREE.PlaneGeometry(0.9, h * 0.72),
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }),
    );
    g.add(back);

    this.group.add(g);
    this.speedPortals.push({ obj: o, group: g, flash: 0 });
  }

  _buildOrb(o) {
    const colHex = ORB_COLORS[o.color || 'yellow'] ?? 0xffe122;
    const col = new THREE.Color(colHex);
    const g = new THREE.Group();
    g.position.set(o.x + 0.5, o.y + 0.5, 0);

    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 16, 12),
      new THREE.MeshBasicMaterial({ color: col }),
    );
    g.add(sphere);

    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 12, 8),
      new THREE.MeshBasicMaterial({ color: 0xffffff }),
    );
    core.position.z = 0.18;
    g.add(core);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.52, 24),
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }),
    );
    g.add(ring);

    const blackRing = new THREE.Mesh(
      new THREE.RingGeometry(0.51, 0.58, 24),
      new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide }),
    );
    g.add(blackRing);

    this.group.add(g);
    this.orbs.push({ obj: o, group: g, ring, flash: 0 });
  }

  _buildCoin(o, slot, alreadyCollected) {
    const g = new THREE.Group();
    g.position.set(o.x + 0.5, o.y + 0.5, 0);

    const cylGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.14, 16);
    cylGeo.rotateX(Math.PI / 2);
    const mat = new THREE.MeshLambertMaterial({
      color: alreadyCollected ? 0xffe888 : 0xffcc11,
      emissive: alreadyCollected ? 0x221800 : 0x664400,
      transparent: alreadyCollected,
      opacity: alreadyCollected ? 0.45 : 1.0,
    });
    const coinMesh = new THREE.Mesh(cylGeo, mat);
    coinMesh.add(
      new THREE.LineSegments(
        new THREE.EdgesGeometry(cylGeo),
        new THREE.LineBasicMaterial({ color: alreadyCollected ? 0x888888 : 0x000000 }),
      ),
    );
    g.add(coinMesh);

    // Center star emblem on front & back
    const starGeo = new THREE.OctahedronGeometry(0.22, 0);
    starGeo.scale(0.85, 1.15, 0.45);
    const starMesh = new THREE.Mesh(
      starGeo,
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: alreadyCollected,
        opacity: alreadyCollected ? 0.5 : 1.0,
      }),
    );
    g.add(starMesh);

    this.group.add(g);
    this.coins.push({ obj: o, slot, group: g, baseY: o.y + 0.5, collected: false });
  }

  _buildFinish() {
    const x = this.endX;
    const g = new THREE.Group();
    g.position.set(x, 0, 0);
    const wall = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 14),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(this.theme.accent),
        transparent: true,
        opacity: 0.35,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    wall.rotation.y = Math.PI / 2;
    wall.position.y = 7;
    g.add(wall);
    const pillarMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    for (const z of [-1.2, 1.2]) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.18, 14, 0.18), pillarMat);
      p.position.set(0, 7, z);
      g.add(p);
    }
    this.finishWall = wall;
    this.group.add(g);
  }

  // ---- Practice Mode Checkpoints ------------------------------------------

  addCheckpointMesh(x, y) {
    const g = new THREE.Group();
    g.position.set(x, y + 0.55, 0);
    const geo = new THREE.OctahedronGeometry(0.42, 0);
    const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: 0x22ee66, emissive: 0x0a5522 }));
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0xffffff }));
    g.add(mesh, edges);
    this.cpGroup.add(g);
    this.checkpoints.push(g);
  }

  popCheckpointMesh() {
    const g = this.checkpoints.pop();
    if (!g) return;
    this.cpGroup.remove(g);
    g.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) obj.material.dispose();
    });
  }

  clearCheckpoints() {
    while (this.checkpoints.length) this.popCheckpointMesh();
  }

  // ---- Flashes & Coin State -----------------------------------------------

  flashPad(index) {
    const c = this.data.colliders.find((cc) => cc.kind === 'pad' && cc.index === index);
    if (!c) return;
    const p = this.pads.find((pp) => pp.obj === c.obj);
    if (p) p.flash = 1;
  }

  flashPortal(index) {
    const c = this.data.colliders.find((cc) => cc.kind === 'portal' && cc.index === index);
    if (!c) return;
    const p = this.portals.find((pp) => pp.obj === c.obj);
    if (p) p.flash = 1;
  }

  flashModePortal(index) {
    const c = this.data.colliders.find((cc) => cc.kind === 'modePortal' && cc.index === index);
    if (!c) return;
    const p = this.modePortals.find((pp) => pp.obj === c.obj);
    if (p) p.flash = 1;
  }

  flashSpeedPortal(index) {
    const c = this.data.colliders.find((cc) => cc.kind === 'speedPortal' && cc.index === index);
    if (!c) return;
    const p = this.speedPortals.find((pp) => pp.obj === c.obj);
    if (p) p.flash = 1;
  }

  flashOrb(index) {
    const c = this.data.colliders.find((cc) => cc.kind === 'orb' && cc.index === index);
    if (!c) return;
    const o = this.orbs.find((oo) => oo.obj === c.obj);
    if (o) o.flash = 1;
  }

  collectCoinMesh(slot) {
    for (const c of this.coins) {
      if (c.slot === slot) {
        c.collected = true;
        c.group.visible = false;
      }
    }
  }

  reset() {
    for (const p of this.pads) p.flash = 0;
    for (const p of this.portals) p.flash = 0;
    for (const p of this.modePortals) p.flash = 0;
    for (const p of this.speedPortals) p.flash = 0;
    for (const o of this.orbs) o.flash = 0;
    for (const c of this.coins) {
      c.collected = false;
      c.group.visible = true;
    }
  }

  update(time, dt, beatPulse) {
    for (const p of this.pads) {
      p.flash = Math.max(0, p.flash - dt * 3.5);
      const s = 1 + 0.1 * Math.sin(time * 8) + p.flash * 0.45;
      p.ring.scale.set(s, s, s);
      p.beam.material.opacity = 0.22 + beatPulse * 0.14 + p.flash * 0.45;
    }
    const updateGateway = (p) => {
      p.flash = Math.max(0, p.flash - dt * 3.0);
      const s = 1 + beatPulse * 0.06 + p.flash * 0.24;
      p.group.scale.set(s, s, s);
      p.field.material.uniforms.uTime.value = time;
      p.field.material.uniforms.uBoost.value = p.flash * 1.4 + beatPulse * 0.25;
    };
    for (const p of this.portals) updateGateway(p);
    for (const p of this.modePortals) updateGateway(p);
    for (const p of this.speedPortals) {
      p.flash = Math.max(0, p.flash - dt * 3.0);
      const s = 1 + beatPulse * 0.09 + p.flash * 0.3;
      p.group.scale.set(s, s, s);
    }
    for (const o of this.orbs) {
      o.flash = Math.max(0, o.flash - dt * 3.5);
      const s = 1 + beatPulse * 0.14 + o.flash * 0.45;
      o.group.scale.set(s, s, s);
      o.ring.rotation.z += dt * 3.0;
    }
    for (const c of this.coins) {
      if (!c.group.visible) continue;
      c.group.rotation.y = time * 2.8;
      c.group.position.y = c.baseY + Math.sin(time * 3.4 + c.obj.x) * 0.14;
    }
    for (const cp of this.checkpoints) {
      cp.rotation.y += dt * 2.4;
    }
  }
}
