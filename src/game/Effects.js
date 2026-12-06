// Effects.js — crisp trail ribbon (with sharp Wave zig-zag), ground sparks, ship flames,
// UFO pulse ring, portal bursts, and 20-shard shatter effect.

import * as THREE from 'three';

function makeDotTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.4, 'rgba(255,255,255,0.65)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const MAX_PARTICLES = 600;
const DEBRIS = 20;
const TRAIL_LEN = 72; // long enough for crisp Wave zig-zag trails

const TRAIL_COLORS = {
  normal: new THREE.Color(0.25, 0.95, 1.0),
  invert: new THREE.Color(1.0, 0.72, 0.15),
  dash: new THREE.Color(1.0, 0.3, 0.95),
  wave: new THREE.Color(0.95, 1.0, 1.0),
  ship: new THREE.Color(1.0, 0.45, 0.85),
  ufo: new THREE.Color(1.0, 0.78, 0.2),
};

const MODE_BURST_COLORS = {
  cube: 0x33ee44,
  ship: 0xff33cc,
  wave: 0x00eeff,
  ufo: 0xffaa11,
  ball: 0xff2233,
  robot: 0xe6f0ff,
  spider: 0xaa33ff,
};

const ORB_BURST_COLORS = {
  yellow: 0xffe122,
  pink: 0xff44cc,
  blue: 0x22ccff,
};

export class Effects {
  constructor(scene) {
    this.scene = scene;
    this.color = new THREE.Color();

    // ---- trail ribbon (standard + sharp Wave zig-zag) ----
    this.trailPts = [];
    const trailVerts = new Float32Array(TRAIL_LEN * 2 * 3);
    const trailCols = new Float32Array(TRAIL_LEN * 2 * 3);
    const indices = [];
    for (let i = 0; i < TRAIL_LEN - 1; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, b, c, b, d, c);
    }
    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute('position', new THREE.BufferAttribute(trailVerts, 3).setUsage(THREE.DynamicDrawUsage));
    trailGeo.setAttribute('color', new THREE.BufferAttribute(trailCols, 3).setUsage(THREE.DynamicDrawUsage));
    trailGeo.setIndex(indices);
    trailGeo.setDrawRange(0, 0);
    this.trailMesh = new THREE.Mesh(
      trailGeo,
      new THREE.MeshBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    this.trailMesh.frustumCulled = false;
    scene.add(this.trailMesh);

    // ---- point particles ----
    this.pos = new Float32Array(MAX_PARTICLES * 3);
    this.col = new Float32Array(MAX_PARTICLES * 3);
    this.vel = new Float32Array(MAX_PARTICLES * 3);
    this.life = new Float32Array(MAX_PARTICLES);
    this.maxLife = new Float32Array(MAX_PARTICLES);
    this.baseCol = new Float32Array(MAX_PARTICLES * 3);
    this.gravity = new Float32Array(MAX_PARTICLES);
    this.cursor = 0;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('color', new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage));
    this.points = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        size: 0.34,
        map: makeDotTexture(),
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.points.frustumCulled = false;
    scene.add(this.points);

    // ---- death shatter debris (20 shards) ----
    this.debrisMat = new THREE.MeshBasicMaterial({ color: 0x44ee22 });
    this.debris = new THREE.InstancedMesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), this.debrisMat, DEBRIS);
    this.debris.frustumCulled = false;
    this.debris.visible = false;
    this.debrisState = Array.from({ length: DEBRIS }, () => ({
      p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Euler(), w: new THREE.Vector3(),
    }));
    this.debrisTime = 0;
    scene.add(this.debris);

    // ---- shockwave ring (death / dash) ----
    this.ringMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.75, 1.0, 36), this.ringMat);
    this.ring.visible = false;
    this.ringTime = 0;
    this.ringMax = 0.32;
    scene.add(this.ring);

    // ---- UFO hop pulse rings (pool of 6) ----
    this.ufoRings = Array.from({ length: 6 }, () => {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xffdd33,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(new THREE.RingGeometry(0.35, 0.55, 28), mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.visible = false;
      scene.add(mesh);
      return { mesh, mat, t: 0, max: 0.28 };
    });
    this.ufoRingCursor = 0;

    // ---- Spider teleport vertical beam pool ----
    this.beams = Array.from({ length: 4 }, () => {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xcc55ff,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 1), mat);
      mesh.visible = false;
      scene.add(mesh);
      return { mesh, mat, t: 0, max: 0.24 };
    });
    this.beamCursor = 0;

    this._m = new THREE.Matrix4();
    this._q = new THREE.Quaternion();
    this._s = new THREE.Vector3();
  }

  // ---- trail ribbon -------------------------------------------------------

  pushTrail(x, y, mode = 'normal', customColor = null) {
    const pts = this.trailPts;
    const isWave = mode === 'wave';
    const minDistSq = isWave ? 0.008 : 0.025;
    if (pts.length > 0) {
      const head = pts[0];
      const dx = x - head.x;
      const dy = y - head.y;
      if (dx * dx + dy * dy < minDistSq) return;
    }
    const c = customColor ? this.color.set(customColor) : (TRAIL_COLORS[mode] || TRAIL_COLORS.normal);
    const width = isWave ? 0.14 : mode === 'dash' ? 0.42 : 0.28;
    pts.unshift({ x, y, r: c.r, g: c.g, b: c.b, width, isWave });
    const limit = isWave ? TRAIL_LEN : 28;
    while (pts.length > limit) pts.pop();

    const posAttr = this.trailMesh.geometry.attributes.position;
    const colAttr = this.trailMesh.geometry.attributes.color;
    const posArr = posAttr.array;
    const colArr = colAttr.array;
    const n = pts.length;
    if (n < 2) {
      this.trailMesh.geometry.setDrawRange(0, 0);
      return;
    }

    for (let i = 0; i < n; i++) {
      const p = pts[i];
      const t = 1 - i / (n - 1);
      // Compute crisp perpendicular normal for sharp Wave zig-zag corners
      let nx = 0;
      let ny = 1;
      if (p.isWave) {
        const prev = pts[Math.max(0, i - 1)];
        const next = pts[Math.min(n - 1, i + 1)];
        const tx = prev.x - next.x;
        const ty = prev.y - next.y;
        const len = Math.hypot(tx, ty) || 1;
        nx = -ty / len;
        ny = tx / len;
      }
      const halfW = p.isWave ? p.width * (0.35 + 0.65 * t) : p.width * t;
      const fade = p.isWave ? Math.pow(t, 0.7) : t * t * 0.8;
      const v0 = i * 6;
      posArr[v0] = p.x + nx * halfW;
      posArr[v0 + 1] = p.y + ny * halfW;
      posArr[v0 + 2] = -0.06;
      posArr[v0 + 3] = p.x - nx * halfW;
      posArr[v0 + 4] = p.y - ny * halfW;
      posArr[v0 + 5] = -0.06;

      colArr[v0] = p.r * fade;
      colArr[v0 + 1] = p.g * fade;
      colArr[v0 + 2] = p.b * fade;
      colArr[v0 + 3] = p.r * fade;
      colArr[v0 + 4] = p.g * fade;
      colArr[v0 + 5] = p.b * fade;
    }
    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
    this.trailMesh.geometry.setDrawRange(0, (n - 1) * 6);
  }

  clearTrail() {
    this.trailPts.length = 0;
    this.trailMesh.geometry.setDrawRange(0, 0);
  }

  // ---- particles ----------------------------------------------------------

  _spawn(x, y, z, vx, vy, vz, color, life, gravity = 0) {
    const i = this.cursor;
    this.cursor = (this.cursor + 1) % MAX_PARTICLES;
    this.pos[i * 3] = x; this.pos[i * 3 + 1] = y; this.pos[i * 3 + 2] = z;
    this.vel[i * 3] = vx; this.vel[i * 3 + 1] = vy; this.vel[i * 3 + 2] = vz;
    this.color.set(color);
    this.baseCol[i * 3] = this.color.r;
    this.baseCol[i * 3 + 1] = this.color.g;
    this.baseCol[i * 3 + 2] = this.color.b;
    this.life[i] = life;
    this.maxLife[i] = life;
    this.gravity[i] = gravity;
  }

  groundSpark(x, y, gravityDir = 1) {
    const color = gravityDir === 1 ? 0x66f5ff : 0xffcc33;
    this._spawn(
      x, y, (Math.random() - 0.5) * 0.6,
      -2.2 - Math.random() * 3.0,
      gravityDir * (1.2 + Math.random() * 2.4),
      (Math.random() - 0.5) * 1.2,
      color,
      0.22 + Math.random() * 0.18,
      gravityDir * 14,
    );
  }

  shipFlame(x, y, gravityDir = 1) {
    const col = Math.random() < 0.5 ? 0xffaa11 : 0xff4422;
    this._spawn(
      x - 0.55, y + (Math.random() - 0.5) * 0.2, (Math.random() - 0.5) * 0.25,
      -4.5 - Math.random() * 4.0,
      -gravityDir * (0.6 + Math.random() * 1.4),
      (Math.random() - 0.5) * 1.0,
      col,
      0.16 + Math.random() * 0.14,
      0,
    );
  }

  ufoPulse(x, y, color = 0xffdd33) {
    const r = this.ufoRings[this.ufoRingCursor];
    this.ufoRingCursor = (this.ufoRingCursor + 1) % this.ufoRings.length;
    r.mesh.position.set(x, y, 0);
    r.mesh.scale.set(0.6, 0.6, 0.6);
    r.mat.color.set(color);
    r.mat.opacity = 0.95;
    r.mesh.visible = true;
    r.t = 0;
  }

  burst(x, y, color, count, speed, gravityDir = 1) {
    for (let n = 0; n < count; n++) {
      const a = gravityDir === 0 ? Math.random() * Math.PI * 2 : Math.random() * Math.PI;
      const s = speed * (0.4 + Math.random() * 0.8);
      const vy = gravityDir === 0 ? Math.sin(a) * s : gravityDir * Math.sin(a) * s;
      this._spawn(
        x, y, (Math.random() - 0.5) * 0.5,
        Math.cos(a) * s, vy, (Math.random() - 0.5) * s,
        color, 0.28 + Math.random() * 0.22, gravityDir * 10,
      );
    }
  }

  modeBurst(x, y, mode) {
    const col = MODE_BURST_COLORS[mode] || 0xffffff;
    this.burst(x, y, col, 26, 6.2, 0);
    this.ring.visible = true;
    this.ringTime = 0;
    this.ringMax = 0.3;
    this.ringMat.color.set(col);
    this.ring.position.set(x, y, 0.2);
  }

  spiderBeam(x, y0, y1, color = 0xcc55ff) {
    const b = this.beams[this.beamCursor];
    this.beamCursor = (this.beamCursor + 1) % this.beams.length;
    const h = Math.max(0.4, Math.abs(y1 - y0));
    b.mesh.position.set(x, (y0 + y1) / 2, 0.12);
    b.mesh.scale.set(1, h, 1);
    b.mat.color.set(color);
    b.mat.opacity = 0.95;
    b.mesh.visible = true;
    b.t = 0;
    this.burst(x, y0, color, 10, 4.0, 0);
    this.burst(x, y1, color, 14, 4.8, 0);
  }

  orbBurst(x, y, orbColor = 'yellow') {
    const col = ORB_BURST_COLORS[orbColor] || 0xffe122;
    this.burst(x, y, col, 16, 4.6, 0);
    this.ring.visible = true;
    this.ringTime = 0;
    this.ringMax = 0.24;
    this.ringMat.color.set(col);
    this.ring.position.set(x, y, 0.2);
  }

  coinBurst(x, y) {
    this.burst(x, y, 0xffd700, 24, 5.5, 0);
    this.ring.visible = true;
    this.ringTime = 0;
    this.ringMax = 0.35;
    this.ringMat.color.set(0xffe844);
    this.ring.position.set(x, y, 0.25);
  }

  dashBurst(x, y) {
    for (let n = 0; n < 22; n++) {
      this._spawn(
        x - 0.2, y + (Math.random() - 0.5) * 0.7, (Math.random() - 0.5) * 0.5,
        -4 - Math.random() * 8, (Math.random() - 0.5) * 3.2, (Math.random() - 0.5) * 2.0,
        n % 2 ? 0xff44ee : 0x66ffff, 0.26 + Math.random() * 0.2, 0,
      );
    }
    this.ring.visible = true;
    this.ringTime = 0;
    this.ringMax = 0.25;
    this.ringMat.color.set(0xff55ee);
    this.ring.position.set(x, y, 0.2);
  }

  explode(x, y, mainColor = 0x44ee22) {
    for (let n = 0; n < 56; n++) {
      const a = Math.random() * Math.PI * 2;
      const s = 3.5 + Math.random() * 9.5;
      this._spawn(
        x, y, (Math.random() - 0.5),
        Math.cos(a) * s, Math.sin(a) * s, (Math.random() - 0.5) * s,
        n % 3 ? mainColor : 0xffffff, 0.42 + Math.random() * 0.35, 7,
      );
    }
    this.debrisMat.color.set(mainColor);
    this.debris.visible = true;
    this.debrisTime = 0;
    for (const d of this.debrisState) {
      d.p.set(x + (Math.random() - 0.5) * 0.6, y + (Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 0.6);
      d.v.set((Math.random() - 0.35) * 13, Math.random() * 11 + 2.5, (Math.random() - 0.5) * 10);
      d.r.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      d.w.set(Math.random() * 22 - 11, Math.random() * 22 - 11, Math.random() * 22 - 11);
    }
    this.ring.visible = true;
    this.ringTime = 0;
    this.ringMax = 0.34;
    this.ringMat.color.set(0xffffff);
    this.ring.position.set(x, y, 0.2);
  }

  celebrate(x, y) {
    const colors = [0x44ee22, 0x00ddff, 0xffe122, 0xff44cc];
    for (let n = 0; n < 140; n++) {
      const a = Math.random() * Math.PI * 2;
      const s = 4 + Math.random() * 10;
      this._spawn(x, y, (Math.random() - 0.5) * 2, Math.cos(a) * s, Math.sin(a) * s + 4, (Math.random() - 0.5) * s, colors[n % 4], 0.9 + Math.random() * 0.7, 5);
    }
  }

  clearDeath() {
    this.debris.visible = false;
    this.ring.visible = false;
  }

  update(dt) {
    for (let i = 0; i < MAX_PARTICLES; i++) {
      if (this.life[i] <= 0) {
        this.col[i * 3] = this.col[i * 3 + 1] = this.col[i * 3 + 2] = 0;
        continue;
      }
      this.life[i] -= dt;
      const k = Math.max(0, this.life[i] / this.maxLife[i]);
      this.vel[i * 3 + 1] -= this.gravity[i] * dt;
      this.pos[i * 3] += this.vel[i * 3] * dt;
      this.pos[i * 3 + 1] += this.vel[i * 3 + 1] * dt;
      this.pos[i * 3 + 2] += this.vel[i * 3 + 2] * dt;
      this.col[i * 3] = this.baseCol[i * 3] * k;
      this.col[i * 3 + 1] = this.baseCol[i * 3 + 1] * k;
      this.col[i * 3 + 2] = this.baseCol[i * 3 + 2] * k;
    }
    this.points.geometry.attributes.position.needsUpdate = true;
    this.points.geometry.attributes.color.needsUpdate = true;

    if (this.debris.visible) {
      this.debrisTime += dt;
      const k = Math.max(0, 1 - this.debrisTime / 0.7);
      for (let i = 0; i < DEBRIS; i++) {
        const d = this.debrisState[i];
        d.v.y -= 22 * dt;
        d.p.addScaledVector(d.v, dt);
        d.r.x += d.w.x * dt; d.r.y += d.w.y * dt; d.r.z += d.w.z * dt;
        this._q.setFromEuler(d.r);
        this._s.setScalar(k);
        this._m.compose(d.p, this._q, this._s);
        this.debris.setMatrixAt(i, this._m);
      }
      this.debris.instanceMatrix.needsUpdate = true;
      if (k <= 0) this.debris.visible = false;
    }

    if (this.ring.visible) {
      this.ringTime += dt;
      const t = this.ringTime / this.ringMax;
      const s = 0.3 + t * 3.0;
      this.ring.scale.set(s, s, s);
      this.ringMat.opacity = Math.max(0, 1 - t);
      if (t >= 1) this.ring.visible = false;
    }

    for (const r of this.ufoRings) {
      if (!r.mesh.visible) continue;
      r.t += dt;
      const k = r.t / r.max;
      if (k >= 1) {
        r.mesh.visible = false;
      } else {
        const s = 0.7 + k * 2.1;
        r.mesh.scale.set(s, s, s);
        r.mat.opacity = (1 - k) * 0.9;
      }
    }

    for (const b of this.beams) {
      if (!b.mesh.visible) continue;
      b.t += dt;
      const k = b.t / b.max;
      if (k >= 1) {
        b.mesh.visible = false;
      } else {
        b.mesh.scale.x = Math.max(0.1, 1.2 - k * 1.1);
        b.mat.opacity = (1 - k) * 0.95;
      }
    }
  }
}
