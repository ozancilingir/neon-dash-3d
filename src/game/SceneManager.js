// SceneManager.js — crisp, vivid Geometry Dash 2.5D renderer (no blurry bloom, no fog).
// Features 8 themed 3D/2.5D parallax figured backgrounds, smooth color transitions,
// smart Y-axis camera tracking, and a crisp GD-style tiled floor + ceiling.

import * as THREE from 'three';
import { CEILING_Y } from './constants.js';

export const BG_TYPES = [
  { id: 'geometric', label: 'Geometrik Şekiller' },
  { id: 'factory', label: 'Mekanik Çarklar (Steampunk)' },
  { id: 'pyramids', label: 'Antik Piramitler' },
  { id: 'cybercity', label: 'Siberpunk Gökdelenler' },
  { id: 'crystals', label: 'Kristal Mağara' },
  { id: 'volcano', label: 'Lavlı Volkan Dağları' },
  { id: 'space', label: 'Uzay & Gezegenler' },
  { id: 'demon', label: 'Demon Tapınak & Gözler' },
];

function mulberry32(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeGearGeometry(outerR = 1, innerR = 0.78, holeR = 0.28, teeth = 10) {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.34;
    const a3 = a0 + step * 0.66;
    const a4 = a0 + step * 0.78;
    const pts = [
      [Math.cos(a0) * innerR, Math.sin(a0) * innerR],
      [Math.cos(a1) * innerR, Math.sin(a1) * innerR],
      [Math.cos(a2) * outerR, Math.sin(a2) * outerR],
      [Math.cos(a3) * outerR, Math.sin(a3) * outerR],
      [Math.cos(a4) * innerR, Math.sin(a4) * innerR],
    ];
    if (i === 0) shape.moveTo(pts[0][0], pts[0][1]);
    else shape.lineTo(pts[0][0], pts[0][1]);
    for (let k = 1; k < pts.length; k++) shape.lineTo(pts[k][0], pts[k][1]);
  }
  shape.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, 0, holeR, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  return new THREE.ShapeGeometry(shape);
}

function makeDiamondGeometry(w = 0.6, h = 1.2) {
  const s = new THREE.Shape();
  s.moveTo(0, h / 2);
  s.lineTo(w / 2, 0.1);
  s.lineTo(0, -h / 2);
  s.lineTo(-w / 2, 0.1);
  s.closePath();
  return new THREE.ShapeGeometry(s);
}

export class SceneManager {
  constructor(container) {
    this.container = container;

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NoToneMapping;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 600);
    this.camY = 0;
    this.shakeAmount = 0;
    this.camOffset = new THREE.Vector3(-3.0, 3.6, 14.5);
    this.lookOffset = new THREE.Vector3(1.8, 1.9, 0);

    this.cur = {
      bgTop: new THREE.Color('#0b2b8a'),
      bgBottom: new THREE.Color('#1a68e8'),
      bgShape: new THREE.Color('#3d95ff'),
      ground: new THREE.Color('#0a2068'),
      accent: new THREE.Color('#38d8ff'),
    };
    this.target = {
      bgTop: this.cur.bgTop.clone(),
      bgBottom: this.cur.bgBottom.clone(),
      bgShape: this.cur.bgShape.clone(),
      ground: this.cur.ground.clone(),
      accent: this.cur.accent.clone(),
    };
    this.rainbow = false;
    this.bgType = 'geometric';
    this.ceilingActive = false;
    this.corridorMode = false;
    this.editorMode = false;

    this._lights();
    this._backdrop();
    this._initBgMaterials();
    this._buildBgFigures('geometric');
    this._ground();
    this._ceiling();

    window.addEventListener('resize', () => this.resize());
    this.resize();
  }

  setTheme(theme, instant = false) {
    if (!theme) return;
    this.rainbow = Boolean(theme.rainbow);
    this.target.bgTop.set(theme.bgTop);
    this.target.bgBottom.set(theme.bgBottom);
    this.target.bgShape.set(theme.bgShape);
    this.target.ground.set(theme.ground);
    this.target.accent.set(theme.accent);
    if (instant) {
      this.cur.bgTop.copy(this.target.bgTop);
      this.cur.bgBottom.copy(this.target.bgBottom);
      this.cur.bgShape.copy(this.target.bgShape);
      this.cur.ground.copy(this.target.ground);
      this.cur.accent.copy(this.target.accent);
    }
    if (theme.bgType && theme.bgType !== this.bgType) {
      this.setBackgroundType(theme.bgType);
    }
  }

  setBackgroundType(type) {
    const next = type || 'geometric';
    if (next === this.bgType && this.bgShapes.length) return;
    this.bgType = next;
    this._buildBgFigures(next);
  }

  _lights() {
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const dir = new THREE.DirectionalLight(0xffffff, 1.05);
    dir.position.set(-5, 12, 10);
    this.scene.add(dir);
    const fill = new THREE.DirectionalLight(0xddeeff, 0.45);
    fill.position.set(10, 4, -8);
    this.scene.add(fill);
  }

  _backdrop() {
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.FrontSide,
      depthWrite: false,
      uniforms: {
        uTop: { value: this.cur.bgTop },
        uBottom: { value: this.cur.bgBottom },
        uShape: { value: this.cur.bgShape },
        uScroll: { value: 0 },
        uPulse: { value: 0 },
      },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `varying vec2 vUv;
        uniform vec3 uTop; uniform vec3 uBottom; uniform vec3 uShape; uniform float uScroll; uniform float uPulse;
        void main(){
          vec3 col = mix(uBottom, uTop, smoothstep(0.05, 0.92, vUv.y));
          vec2 tileUv = vec2(vUv.x * 16.0 + uScroll, vUv.y * 8.0);
          vec2 cell = fract(tileUv);
          float border = step(0.93, cell.x) + step(0.93, cell.y);
          float inner = step(0.22, cell.x) * step(cell.x, 0.78) * step(0.22, cell.y) * step(cell.y, 0.78);
          float pattern = clamp(border * 0.12 + inner * 0.05, 0.0, 0.18) * (1.0 + uPulse * 0.3);
          col = mix(col, uShape, pattern);
          gl_FragColor = vec4(col, 1.0);
        }`,
    });
    this.sky = new THREE.Mesh(new THREE.PlaneGeometry(260, 140), this.skyMat);
    this.sky.position.set(0, 18, -75);
    this.sky.renderOrder = -20;
    this.scene.add(this.sky);
  }

  _initBgMaterials() {
    this.bgGroup = new THREE.Group();
    this.scene.add(this.bgGroup);
    this.bgShapes = [];
    this.bgShapeMat = new THREE.MeshBasicMaterial({
      color: this.cur.bgShape,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    });
    this.bgDarkMat = new THREE.MeshBasicMaterial({
      color: 0x050812,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    });
    this.bgAccentMat = new THREE.MeshBasicMaterial({
      color: this.cur.accent,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    this.bgOutlineMat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
    });
  }

  _clearBgFigures() {
    while (this.bgGroup.children.length) {
      const ch = this.bgGroup.children[0];
      this.bgGroup.remove(ch);
      ch.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
      });
    }
    this.bgShapes = [];
  }

  _buildBgFigures(type) {
    this._clearBgFigures();
    const rnd = mulberry32(type.length * 917 + type.charCodeAt(0) * 31);
    const span = 180;

    const addHolder = (holder, x, y, z, scale, parallax, rotSpeed = 0, bobAmp = 0.5) => {
      holder.scale.setScalar(scale);
      holder.position.set(x, y, z);
      holder.userData = {
        baseX: x,
        baseY: y,
        baseScale: scale,
        parallax,
        rotSpeed,
        bobAmp,
        phase: rnd() * Math.PI * 2,
      };
      this.bgGroup.add(holder);
      this.bgShapes.push(holder);
    };

    if (type === 'factory') {
      const gearA = makeGearGeometry(1.0, 0.78, 0.26, 12);
      const gearB = makeGearGeometry(1.0, 0.74, 0.22, 8);
      for (let i = 0; i < 24; i++) {
        const g = i % 2 === 0 ? gearA : gearB;
        const h = new THREE.Group();
        h.add(new THREE.Mesh(g, this.bgShapeMat));
        h.add(new THREE.LineSegments(new THREE.EdgesGeometry(g), this.bgOutlineMat));
        const sc = 4.0 + rnd() * 6.5;
        const rot = (i % 2 === 0 ? 1 : -1) * (0.25 + rnd() * 0.4);
        addHolder(h, (rnd() - 0.5) * span, 2 + rnd() * 20, -20 - rnd() * 32, sc, 0.14 + rnd() * 0.18, rot, 0.1);
      }
    } else if (type === 'pyramids') {
      const tri = new THREE.ConeGeometry(1, 1.15, 4);
      tri.rotateY(Math.PI / 4);
      const pillar = new THREE.BoxGeometry(0.45, 2.4, 0.45);
      for (let i = 0; i < 26; i++) {
        const h = new THREE.Group();
        const isPyr = i % 3 !== 0;
        const geo = isPyr ? tri : pillar;
        h.add(new THREE.Mesh(geo, isPyr ? this.bgDarkMat : this.bgShapeMat));
        h.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), this.bgOutlineMat));
        const sc = isPyr ? 6.5 + rnd() * 9.0 : 4.0 + rnd() * 4.5;
        const y = isPyr ? sc * 0.45 - 1.5 : sc * 0.8 - 1.5;
        addHolder(h, (rnd() - 0.5) * span, y, -22 - rnd() * 34, sc, 0.12 + rnd() * 0.16, 0, 0);
      }
    } else if (type === 'cybercity') {
      const bldg = new THREE.BoxGeometry(1, 1, 1);
      const win = new THREE.PlaneGeometry(0.72, 0.08);
      for (let i = 0; i < 34; i++) {
        const h = new THREE.Group();
        const tall = 2.0 + rnd() * 3.8;
        const wide = 0.8 + rnd() * 0.9;
        const body = new THREE.Mesh(bldg, this.bgDarkMat);
        body.scale.set(wide, tall, 1);
        const edge = new THREE.LineSegments(new THREE.EdgesGeometry(bldg), this.bgOutlineMat);
        edge.scale.set(wide, tall, 1);
        h.add(body, edge);
        // Crisp horizontal neon window bars
        for (let wy = -tall * 0.35; wy < tall * 0.42; wy += 0.45) {
          const wMesh = new THREE.Mesh(win, this.bgAccentMat);
          wMesh.scale.x = wide;
          wMesh.position.set(0, wy, 0.52);
          h.add(wMesh);
        }
        const sc = 3.5 + rnd() * 3.0;
        addHolder(h, (rnd() - 0.5) * span, (tall * sc) * 0.35 - 2.0, -22 - rnd() * 35, sc, 0.15 + rnd() * 0.18, 0, 0);
      }
    } else if (type === 'crystals') {
      const shard = makeDiamondGeometry(0.65, 1.6);
      for (let i = 0; i < 36; i++) {
        const h = new THREE.Group();
        h.add(new THREE.Mesh(shard, this.bgShapeMat));
        h.add(new THREE.LineSegments(new THREE.EdgesGeometry(shard), this.bgOutlineMat));
        h.rotation.z = (rnd() - 0.5) * 0.6;
        const sc = 3.5 + rnd() * 6.5;
        const fromTop = i % 2 === 0;
        addHolder(h, (rnd() - 0.5) * span, fromTop ? 20 - rnd() * 5 : 1 + rnd() * 5, -18 - rnd() * 32, sc, 0.16 + rnd() * 0.18, 0, 0.25);
      }
    } else if (type === 'volcano') {
      const peak = new THREE.ConeGeometry(1.2, 1.4, 3);
      const lava = new THREE.PlaneGeometry(0.08, 1.1);
      for (let i = 0; i < 24; i++) {
        const h = new THREE.Group();
        h.add(new THREE.Mesh(peak, this.bgDarkMat));
        h.add(new THREE.LineSegments(new THREE.EdgesGeometry(peak), this.bgOutlineMat));
        const fissure = new THREE.Mesh(lava, this.bgAccentMat);
        fissure.position.set(0, 0.1, 0.65);
        fissure.rotation.z = (rnd() - 0.5) * 0.3;
        h.add(fissure);
        const sc = 6.5 + rnd() * 8.5;
        addHolder(h, (rnd() - 0.5) * span, sc * 0.38 - 1.5, -24 - rnd() * 32, sc, 0.12 + rnd() * 0.16, 0, 0);
      }
    } else if (type === 'space') {
      const planetGeo = new THREE.CircleGeometry(0.7, 24);
      const ringGeo = new THREE.RingGeometry(0.95, 1.25, 28);
      const starGeo = new THREE.OctahedronGeometry(0.28, 0);
      for (let i = 0; i < 32; i++) {
        const h = new THREE.Group();
        if (i % 4 === 0) {
          h.add(new THREE.Mesh(planetGeo, this.bgShapeMat));
          const ring = new THREE.Mesh(ringGeo, this.bgAccentMat);
          ring.rotation.x = 1.15;
          ring.rotation.y = 0.35;
          h.add(ring);
          h.add(new THREE.LineSegments(new THREE.EdgesGeometry(planetGeo), this.bgOutlineMat));
          addHolder(h, (rnd() - 0.5) * span, 6 + rnd() * 16, -24 - rnd() * 30, 3.0 + rnd() * 4.5, 0.11 + rnd() * 0.12, 0.05, 0.35);
        } else {
          h.add(new THREE.Mesh(starGeo, this.bgAccentMat));
          addHolder(h, (rnd() - 0.5) * span, 2 + rnd() * 22, -18 - rnd() * 34, 1.2 + rnd() * 2.2, 0.18 + rnd() * 0.18, 0.4, 0.5);
        }
      }
    } else if (type === 'demon') {
      // Giant floating geometric Demon Boss eyes + horned monolith silhouettes
      const eyeOuter = new THREE.Shape();
      eyeOuter.moveTo(-1.1, 0);
      eyeOuter.quadraticCurveTo(0, 0.65, 1.1, 0);
      eyeOuter.quadraticCurveTo(0, -0.55, -1.1, 0);
      const eyeGeo = new THREE.ShapeGeometry(eyeOuter);
      const pupilGeo = makeDiamondGeometry(0.32, 0.72);
      const hornGeo = new THREE.ConeGeometry(0.5, 1.8, 3);
      for (let i = 0; i < 24; i++) {
        const h = new THREE.Group();
        if (i % 3 === 0) {
          h.add(new THREE.Mesh(eyeGeo, this.bgDarkMat));
          h.add(new THREE.LineSegments(new THREE.EdgesGeometry(eyeGeo), this.bgOutlineMat));
          const pupil = new THREE.Mesh(pupilGeo, this.bgAccentMat);
          pupil.position.z = 0.05;
          h.add(pupil);
          addHolder(h, (rnd() - 0.5) * span, 5 + rnd() * 14, -22 - rnd() * 26, 3.8 + rnd() * 3.5, 0.15 + rnd() * 0.12, 0, 0.7);
        } else {
          h.add(new THREE.Mesh(hornGeo, this.bgShapeMat));
          h.add(new THREE.LineSegments(new THREE.EdgesGeometry(hornGeo), this.bgOutlineMat));
          addHolder(h, (rnd() - 0.5) * span, 1 + rnd() * 8, -22 - rnd() * 34, 4.5 + rnd() * 5.5, 0.14 + rnd() * 0.16, 0, 0.15);
        }
      }
    } else {
      // 'geometric' (default): squares, triangles, diamond rings
      const squareGeo = new THREE.PlaneGeometry(1, 1);
      const triShape = new THREE.Shape();
      triShape.moveTo(0, 0.58);
      triShape.lineTo(-0.5, -0.35);
      triShape.lineTo(0.5, -0.35);
      triShape.closePath();
      const triGeo = new THREE.ShapeGeometry(triShape);
      const ringGeo = new THREE.RingGeometry(0.38, 0.5, 4);
      const geos = [squareGeo, triGeo, ringGeo];
      for (let i = 0; i < 38; i++) {
        const geo = geos[i % geos.length];
        const h = new THREE.Group();
        h.add(new THREE.Mesh(geo, this.bgShapeMat));
        h.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), this.bgOutlineMat));
        h.rotation.z = rnd() * Math.PI;
        addHolder(h, (rnd() - 0.5) * span, 2 + rnd() * 22, -18 - rnd() * 34, 3.5 + rnd() * 7.0, 0.14 + rnd() * 0.2, (rnd() - 0.5) * 0.18, 0.65);
      }
    }
  }

  _ground() {
    this.groundMat = new THREE.ShaderMaterial({
      uniforms: {
        uGround: { value: this.cur.ground },
        uAccent: { value: this.cur.accent },
        uPulse: { value: 0 },
      },
      vertexShader: `varying vec3 vWorld;
        void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `varying vec3 vWorld; uniform vec3 uGround; uniform vec3 uAccent; uniform float uPulse;
        void main(){
          vec2 tile = fract(vWorld.xz * 0.5);
          float edge = step(0.94, tile.x) + step(0.94, tile.y);
          float inner = step(0.18, tile.x) * step(tile.x, 0.82) * step(0.18, tile.y) * step(tile.y, 0.82);
          float innerBorder = inner - (step(0.24, tile.x) * step(tile.x, 0.76) * step(0.24, tile.y) * step(tile.y, 0.76));
          vec3 col = uGround;
          col = mix(col, uAccent, clamp(edge * 0.28 + innerBorder * 0.22, 0.0, 0.4) * (1.0 + uPulse * 0.3));
          float shade = clamp(1.0 - abs(vWorld.z) * 0.015, 0.55, 1.0);
          gl_FragColor = vec4(col * shade, 1.0);
        }`,
    });
    this.ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 120), this.groundMat);
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.position.set(0, -0.002, -45);
    this.scene.add(this.ground);

    this.frontWallMat = new THREE.ShaderMaterial({
      uniforms: {
        uGround: { value: this.cur.ground },
        uAccent: { value: this.cur.accent },
      },
      vertexShader: `varying vec3 vWorld;
        void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `varying vec3 vWorld; uniform vec3 uGround; uniform vec3 uAccent;
        void main(){
          vec2 tile = fract(vWorld.xy * 0.5);
          float edge = step(0.93, tile.x) + step(0.93, tile.y);
          float fade = clamp(1.0 + vWorld.y * 0.12, 0.35, 1.0);
          vec3 col = mix(uGround * 0.8, uAccent, clamp(edge * 0.25, 0.0, 0.3)) * fade;
          gl_FragColor = vec4(col, 1.0);
        }`,
    });
    this.frontWall = new THREE.Mesh(new THREE.PlaneGeometry(240, 10), this.frontWallMat);
    this.frontWall.position.set(0, -5.0, 0.56);
    this.scene.add(this.frontWall);

    const lineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.floorLine = new THREE.Mesh(new THREE.BoxGeometry(240, 0.09, 0.08), lineMat);
    this.floorLine.position.set(0, 0.0, 0.54);
    this.scene.add(this.floorLine);
    const backLine = new THREE.Mesh(new THREE.BoxGeometry(240, 0.06, 0.06), lineMat);
    backLine.position.set(0, 0.0, -0.54);
    this.floorLineBack = backLine;
    this.scene.add(backLine);
  }

  _ceiling() {
    this.ceilingGroup = new THREE.Group();
    this.ceilingGroup.position.set(0, CEILING_Y, 0);
    const ceilPlane = new THREE.Mesh(new THREE.PlaneGeometry(240, 6), this.frontWallMat);
    ceilPlane.position.set(0, 3.0, 0.54);
    this.ceilingGroup.add(ceilPlane);
    const ceilTop = new THREE.Mesh(new THREE.PlaneGeometry(240, 30), this.groundMat);
    ceilTop.rotation.x = Math.PI / 2;
    ceilTop.position.set(0, 0.002, -14);
    this.ceilingGroup.add(ceilTop);
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const front = new THREE.Mesh(new THREE.BoxGeometry(240, 0.09, 0.08), lineMat);
    front.position.set(0, 0, 0.54);
    this.ceilingGroup.add(front);
    const back = new THREE.Mesh(new THREE.BoxGeometry(240, 0.06, 0.06), lineMat);
    back.position.set(0, 0, -0.54);
    this.ceilingGroup.add(back);
    this.ceilingGroup.visible = false;
    this.scene.add(this.ceilingGroup);
  }

  setCeilingVisible(v) {
    this.ceilingActive = Boolean(v);
    if (this.ceilingGroup) this.ceilingGroup.visible = this.ceilingActive;
  }

  setCorridorMode(v) {
    this.corridorMode = Boolean(v);
  }

  setEditorView(active, camX = 8, camY = 4, camZ = 18) {
    this.editorMode = active;
    if (active) {
      this.camera.position.set(camX, camY, camZ);
      this.camera.lookAt(camX, camY, 0);
    }
  }

  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camOffset.z = w / h < 1.2 ? 21 : 14.5;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  snapCamera(x, y) {
    this.camY = this._targetCamY(y);
    this._placeCamera(x, 0);
  }

  shake(amount) {
    this.shakeAmount = Math.max(this.shakeAmount, amount);
  }

  _targetCamY(playerY) {
    if (this.corridorMode) return 1.1; // frames full [0 .. CEILING_Y=9] corridor cleanly
    return Math.max(0, playerY - 1.35);
  }

  _placeCamera(x, time) {
    const sx = this.shakeAmount ? (Math.sin(time * 91) + Math.sin(time * 57)) * 0.5 * this.shakeAmount : 0;
    const sy = this.shakeAmount ? (Math.sin(time * 73) + Math.cos(time * 41)) * 0.5 * this.shakeAmount : 0;
    this.camera.position.set(x + this.camOffset.x + sx, this.camY + this.camOffset.y + sy, this.camOffset.z);
    this.camera.lookAt(x + this.lookOffset.x + sx * 0.5, this.camY + this.lookOffset.y + sy * 0.5, 0);
  }

  update(time, dt, focusX, focusY, beatPulse) {
    if (!this.editorMode) {
      const ty = this._targetCamY(focusY);
      this.camY += (ty - this.camY) * (1 - Math.exp(-dt * 6.0));
      this.shakeAmount = Math.max(0, this.shakeAmount - dt * 2.6);
      this._placeCamera(focusX, time);
    }

    if (this.rainbow) {
      const h = (time * 0.07) % 1;
      this.cur.bgTop.setHSL(h, 0.78, 0.24);
      this.cur.bgBottom.setHSL((h + 0.14) % 1, 0.85, 0.42);
      this.cur.bgShape.setHSL((h + 0.5) % 1, 0.95, 0.65);
      this.cur.ground.setHSL(h, 0.72, 0.16);
      this.cur.accent.setHSL((h + 0.35) % 1, 0.95, 0.62);
    } else {
      const k = 1 - Math.exp(-dt * 5.5);
      this.cur.bgTop.lerp(this.target.bgTop, k);
      this.cur.bgBottom.lerp(this.target.bgBottom, k);
      this.cur.bgShape.lerp(this.target.bgShape, k);
      this.cur.ground.lerp(this.target.ground, k);
      this.cur.accent.lerp(this.target.accent, k);
    }

    const cx = this.camera.position.x;
    this.sky.position.set(cx, 18 + this.camY * 0.4, -75);
    this.skyMat.uniforms.uScroll.value = cx * 0.035;
    this.skyMat.uniforms.uPulse.value = beatPulse;

    this.ground.position.x = cx + 20;
    this.frontWall.position.x = cx + 20;
    this.floorLine.position.x = cx + 20;
    this.floorLineBack.position.x = cx + 20;
    if (this.ceilingGroup) this.ceilingGroup.position.x = cx + 20;
    this.groundMat.uniforms.uPulse.value = beatPulse;

    this.bgShapeMat.color.copy(this.cur.bgShape);
    this.bgShapeMat.opacity = 0.18 + beatPulse * 0.08;
    this.bgAccentMat.color.copy(this.cur.accent);
    this.bgAccentMat.opacity = 0.38 + beatPulse * 0.24;
    this.bgOutlineMat.opacity = 0.18 + beatPulse * 0.14;

    const span = 180;
    const halfSpan = span / 2;
    for (let i = 0; i < this.bgShapes.length; i++) {
      const s = this.bgShapes[i];
      const u = s.userData;
      let relX = (u.baseX - cx * u.parallax) % span;
      if (relX < -halfSpan) relX += span;
      if (relX > halfSpan) relX -= span;
      s.position.x = cx + relX;
      s.position.y = u.baseY + Math.sin(time * 0.45 + u.phase) * u.bobAmp;
      s.rotation.z += u.rotSpeed * dt;
      s.scale.setScalar(u.baseScale * (1 + beatPulse * 0.055));
    }
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }
}
