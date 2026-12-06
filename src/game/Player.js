// Player.js — deterministic physics (PlayerBody) + crisp 3D models for all 7 Geometry Dash modes:
// Cube, Ship, Wave, UFO, Ball, Robot, Spider (styled with Icon Kit primary/secondary colors).

import * as THREE from 'three';
import { drawCubeFace, loadIconKit } from './IconKit.js';
import {
  FIXED_DT,
  SPEED,
  SPEED_MULTS,
  GRAVITY,
  JUMP_VELOCITY,
  MAX_FALL_SPEED,
  JUMP_BUFFER_TIME,
  COYOTE_TIME,
  PLAYER_SIZE,
  ROTATION_SPEED,
  ROTATION_SNAP_RATE,
  DASH_DURATION,
  DASH_SPEED_MULT,
  DASH_COOLDOWN,
  SHIP_THRUST,
  SHIP_GRAVITY,
  SHIP_MAX_VY,
  UFO_IMPULSE,
  UFO_GRAVITY,
  UFO_MAX_VY,
  BALL_GRAVITY,
  BALL_FLIP_KICK,
  BALL_MAX_VY,
  ROBOT_INITIAL_VY,
  ROBOT_BOOST_ACCEL,
  ROBOT_MAX_BOOST_TIME,
} from './constants.js';
import { resolveCollisions, tryActivateOrb, spiderTeleport } from './Physics.js';

const QUARTER = Math.PI / 2;

export class PlayerBody {
  constructor() {
    this.reset();
  }

  reset(startX = 0) {
    this.x = startX;
    this.y = 0;
    this.vy = 0;
    this.prevX = startX;
    this.prevY = 0;
    this.mode = 'cube'; // 'cube' | 'ship' | 'wave' | 'ufo' | 'ball' | 'robot' | 'spider'
    this.gravityDir = 1;
    this.speedMult = 1;
    this.grounded = true;
    this.surfaceSlide = true;
    this.coyote = COYOTE_TIME;
    this.buffer = 0;
    this.tapQueued = false;
    this.dashTime = 0;
    this.dashCooldown = 0;
    this.dashQueued = false;
    this.robotBoost = 0;
    this.lastPad = -1;
    this.lastPortal = -1;
    this.lastModePortal = -1;
    this.lastSpeedPortal = -1;
    this.lastOrb = -1;
    this.coinsMask = 0;
    this.waveAngle = 0;
    this.dead = false;
    this.won = false;
    // per-step events
    this.jumped = false;
    this.padded = false;
    this.landed = false;
    this.dashed = false;
    this.portaled = false;
    this.modeChanged = false;
    this.speedChanged = false;
    this.ufoHopped = false;
    this.shipThrusting = false;
    this.robotBoosting = false;
    this.ballFlipped = false;
    this.spiderTeleported = null;
    this.orbUsed = null;
    this.orbPos = null;
    this.coinCollected = -1;
    this.coinPos = null;
  }

  queueJump() {
    this.buffer = JUMP_BUFFER_TIME;
    this.tapQueued = true;
  }

  queueDash() {
    this.dashQueued = true;
  }

  canJump() {
    return (
      (this.mode === 'cube' || this.mode === 'robot') &&
      this.dashTime <= 0 &&
      (this.grounded || this.coyote > 0) &&
      this.gravityDir * this.vy <= 0
    );
  }

  canFlipSurface() {
    return (
      (this.mode === 'ball' || this.mode === 'spider') &&
      this.dashTime <= 0 &&
      (this.grounded || this.coyote > 0)
    );
  }

  canDash() {
    return (
      this.mode !== 'wave' &&
      !this.grounded &&
      this.dashTime <= 0 &&
      this.dashCooldown <= 0 &&
      !this.dead &&
      !this.won
    );
  }

  get dashEnergy() {
    if (this.dashCooldown <= 0) return 1;
    return Math.max(0, Math.min(1, 1 - this.dashCooldown / DASH_COOLDOWN));
  }

  effectiveSpeed(level) {
    return (level.speed ?? SPEED) * (SPEED_MULTS[this.speedMult] ?? 1.0);
  }

  step(held, level, dt = FIXED_DT, dashTrigger = false, tapTrigger = false) {
    this.jumped =
      this.padded =
      this.landed =
      this.dashed =
      this.portaled =
      this.modeChanged =
      this.speedChanged =
      this.ufoHopped =
      this.shipThrusting =
      this.robotBoosting =
      this.ballFlipped =
        false;
    this.spiderTeleported = null;
    this.orbUsed = null;
    this.orbPos = null;
    this.coinCollected = -1;
    this.coinPos = null;

    if (this.dead || this.won) return;

    this.prevX = this.x;
    this.prevY = this.y;

    const speed = this.effectiveSpeed(level);
    let g = this.gravityDir;

    if (this.dashCooldown > 0) {
      this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    }

    // Dash (available while airborne in non-Wave modes)
    if ((this.dashQueued || dashTrigger) && this.canDash()) {
      this.dashTime = DASH_DURATION;
      this.dashCooldown = DASH_COOLDOWN;
      this.vy = 0;
      this.coyote = 0;
      this.dashed = true;
    }
    this.dashQueued = false;

    const tapped = this.tapQueued || tapTrigger;
    this.tapQueued = false;

    // Jump Orbs take priority mid-air when tapped or buffered
    const usedOrb = this.dashTime <= 0 && tryActivateOrb(this, level, tapped || this.buffer > 0);
    g = this.gravityDir; // orb may have flipped gravity

    if (this.dashTime > 0) {
      this.dashTime = Math.max(0, this.dashTime - dt);
      this.vy = 0;
      this.x += speed * DASH_SPEED_MULT * dt;
    } else if (usedOrb) {
      this.vy -= g * GRAVITY * dt;
      if (this.vy < -MAX_FALL_SPEED) this.vy = -MAX_FALL_SPEED;
      if (this.vy > MAX_FALL_SPEED) this.vy = MAX_FALL_SPEED;
      this.x += speed * dt;
      this.y += this.vy * dt;
    } else if (this.mode === 'ship') {
      // Agile Geometry Dash Ship
      if (held) {
        this.vy += g * SHIP_THRUST * dt;
        this.shipThrusting = true;
      } else {
        this.vy -= g * SHIP_GRAVITY * dt;
      }
      if (this.vy > SHIP_MAX_VY) this.vy = SHIP_MAX_VY;
      if (this.vy < -SHIP_MAX_VY) this.vy = -SHIP_MAX_VY;
      this.x += speed * dt;
      this.y += this.vy * dt;
    } else if (this.mode === 'wave') {
      this.vy = (held ? 1 : -1) * g * speed;
      this.x += speed * dt;
      this.y += this.vy * dt;
    } else if (this.mode === 'ufo') {
      if (tapped) {
        this.vy = g * UFO_IMPULSE;
        this.grounded = false;
        this.ufoHopped = true;
      }
      this.vy -= g * UFO_GRAVITY * dt;
      if (this.vy > UFO_MAX_VY) this.vy = UFO_MAX_VY;
      if (this.vy < -UFO_MAX_VY) this.vy = -UFO_MAX_VY;
      this.x += speed * dt;
      this.y += this.vy * dt;
    } else if (this.mode === 'ball') {
      if (this.canFlipSurface() && (tapped || this.buffer > 0)) {
        this.gravityDir *= -1;
        g = this.gravityDir;
        this.vy = -g * BALL_FLIP_KICK;
        this.grounded = false;
        this.coyote = 0;
        this.buffer = 0;
        this.ballFlipped = true;
      }
      this.vy -= g * BALL_GRAVITY * dt;
      if (this.vy > BALL_MAX_VY) this.vy = BALL_MAX_VY;
      if (this.vy < -BALL_MAX_VY) this.vy = -BALL_MAX_VY;
      this.x += speed * dt;
      this.y += this.vy * dt;
    } else if (this.mode === 'robot') {
      if (this.canJump() && (held || this.buffer > 0)) {
        this.vy = g * ROBOT_INITIAL_VY;
        this.robotBoost = ROBOT_MAX_BOOST_TIME;
        this.grounded = false;
        this.coyote = 0;
        this.buffer = 0;
        this.jumped = true;
      } else if (!this.grounded && held && this.robotBoost > 0) {
        this.vy += g * ROBOT_BOOST_ACCEL * dt;
        this.robotBoost = Math.max(0, this.robotBoost - dt);
        this.robotBoosting = true;
      } else if (!held) {
        this.robotBoost = 0;
      }
      this.vy -= g * GRAVITY * dt;
      if (this.vy < -MAX_FALL_SPEED) this.vy = -MAX_FALL_SPEED;
      if (this.vy > MAX_FALL_SPEED) this.vy = MAX_FALL_SPEED;
      this.x += speed * dt;
      this.y += this.vy * dt;
    } else if (this.mode === 'spider') {
      if (this.canFlipSurface() && (tapped || this.buffer > 0)) {
        spiderTeleport(this, level);
        g = this.gravityDir;
      }
      this.vy -= g * GRAVITY * dt;
      if (this.vy < -MAX_FALL_SPEED) this.vy = -MAX_FALL_SPEED;
      if (this.vy > MAX_FALL_SPEED) this.vy = MAX_FALL_SPEED;
      this.x += speed * dt;
      this.y += this.vy * dt;
    } else {
      // Cube
      if (this.canJump() && (held || this.buffer > 0)) {
        this.vy = g * JUMP_VELOCITY;
        this.grounded = false;
        this.coyote = 0;
        this.buffer = 0;
        this.jumped = true;
      }
      this.vy -= g * GRAVITY * dt;
      if (this.vy < -MAX_FALL_SPEED) this.vy = -MAX_FALL_SPEED;
      if (this.vy > MAX_FALL_SPEED) this.vy = MAX_FALL_SPEED;
      this.x += speed * dt;
      this.y += this.vy * dt;
    }

    const wasGrounded = this.grounded;
    resolveCollisions(this, level);
    if (this.dead) return;

    if (this.mode === 'wave') {
      this.waveAngle = this.surfaceSlide && Math.abs(this.vy) < 1e-4 ? 0 : Math.atan2(this.vy, speed);
    }

    if (this.grounded) {
      this.coyote = COYOTE_TIME;
      this.robotBoost = 0;
    } else {
      this.coyote = Math.max(0, this.coyote - dt);
    }
    if (!wasGrounded && this.grounded && (this.mode === 'cube' || this.mode === 'robot')) {
      this.landed = true;
    }

    if (this.buffer > 0) this.buffer = Math.max(0, this.buffer - dt);
    if (this.x >= level.endX) this.won = true;
  }

  snapshot() {
    return {
      x: this.x, y: this.y, vy: this.vy, prevX: this.prevX, prevY: this.prevY,
      mode: this.mode, gravityDir: this.gravityDir, speedMult: this.speedMult,
      grounded: this.grounded, surfaceSlide: this.surfaceSlide, coyote: this.coyote,
      buffer: this.buffer, tapQueued: false, dashTime: this.dashTime,
      dashCooldown: this.dashCooldown, dashQueued: false, robotBoost: this.robotBoost,
      lastPad: this.lastPad, lastPortal: this.lastPortal, lastModePortal: this.lastModePortal,
      lastSpeedPortal: this.lastSpeedPortal, lastOrb: this.lastOrb, coinsMask: this.coinsMask,
      waveAngle: this.waveAngle, dead: this.dead, won: this.won,
    };
  }

  restore(s) {
    Object.assign(this, s);
  }
}

const COLOR_INVERT = new THREE.Color(0xffb833);
const COLOR_DASH = new THREE.Color(0xff44ee);

function addOutlined(parent, geo, mat, edgeColor = 0x000000) {
  const mesh = new THREE.Mesh(geo, mat);
  mesh.add(
    new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: edgeColor })),
  );
  parent.add(mesh);
  return mesh;
}

/** Visual player supporting all 7 Geometry Dash modes driven by Icon Kit colors. */
export class Player {
  constructor(scene, effects) {
    this.body = new PlayerBody();
    this.effects = effects;
    this.rotation = 0;
    this.prevRotation = 0;
    this.animTime = 0;
    this.sparkTimer = 0;
    this.flameTimer = 0;
    this.stretch = 0;
    this.iconKit = loadIconKit();

    this.group = new THREE.Group();
    this.pivot = new THREE.Group();
    this.group.add(this.pivot);

    this.faceCanvas = document.createElement('canvas');
    this.faceCanvas.width = 256;
    this.faceCanvas.height = 256;
    this.faceCtx = this.faceCanvas.getContext('2d');
    this.faceTex = new THREE.CanvasTexture(this.faceCanvas);
    this.faceTex.colorSpace = THREE.SRGBColorSpace;
    this.faceTex.anisotropy = 4;

    this.cubeMat = new THREE.MeshLambertMaterial({ map: this.faceTex, emissive: new THREE.Color(0x000000) });
    this.primaryMat = new THREE.MeshLambertMaterial({ color: new THREE.Color(this.iconKit.primary) });
    this.secondaryMat = new THREE.MeshLambertMaterial({ color: new THREE.Color(this.iconKit.secondary) });
    this.darkMat = new THREE.MeshLambertMaterial({ color: 0x1a1e2e });

    this._buildCube();
    this._buildShip();
    this._buildWave();
    this._buildUFO();
    this._buildBall();
    this._buildRobot();
    this._buildSpider();

    this.applyIconKit(this.iconKit);
    scene.add(this.group);
    this.reset();
  }

  _buildCube() {
    this.cubeGroup = new THREE.Group();
    const s = PLAYER_SIZE;
    this.cubeEdgeMat = new THREE.LineBasicMaterial({ color: 0x000000 });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), this.cubeMat);
    mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry), this.cubeEdgeMat));
    this.cubeGroup.add(mesh);
    this.pivot.add(this.cubeGroup);
  }

  _buildShip() {
    this.shipGroup = new THREE.Group();
    const hull = addOutlined(this.shipGroup, new THREE.BoxGeometry(1.15, 0.38, 0.72), this.primaryMat);
    hull.position.set(0, -0.18, 0);
    const noseGeo = new THREE.ConeGeometry(0.28, 0.55, 4);
    noseGeo.rotateZ(-Math.PI / 2);
    noseGeo.rotateX(Math.PI / 4);
    const nose = addOutlined(this.shipGroup, noseGeo, this.secondaryMat);
    nose.position.set(0.76, -0.18, 0);
    const fin = addOutlined(this.shipGroup, new THREE.BoxGeometry(0.32, 0.36, 0.14), this.secondaryMat);
    fin.position.set(-0.46, 0.12, 0);
    const nozzle = addOutlined(this.shipGroup, new THREE.BoxGeometry(0.22, 0.24, 0.42), this.darkMat);
    nozzle.position.set(-0.66, -0.18, 0);
    const pilot = addOutlined(this.shipGroup, new THREE.BoxGeometry(0.48, 0.48, 0.48), this.cubeMat);
    pilot.position.set(0.06, 0.2, 0);
    this.shipGroup.visible = false;
    this.pivot.add(this.shipGroup);
  }

  _buildWave() {
    this.waveGroup = new THREE.Group();
    const dartGeo = new THREE.ConeGeometry(0.42, 1.05, 4);
    dartGeo.rotateZ(-Math.PI / 2);
    dartGeo.rotateX(Math.PI / 4);
    addOutlined(this.waveGroup, dartGeo, this.primaryMat, 0xffffff);
    const coreGeo = new THREE.ConeGeometry(0.22, 0.65, 4);
    coreGeo.rotateZ(-Math.PI / 2);
    coreGeo.rotateX(Math.PI / 4);
    const core = addOutlined(this.waveGroup, coreGeo, this.secondaryMat, 0x000000);
    core.position.set(-0.1, 0, 0.08);
    this.waveGroup.visible = false;
    this.pivot.add(this.waveGroup);
  }

  _buildUFO() {
    this.ufoGroup = new THREE.Group();
    const base = addOutlined(this.ufoGroup, new THREE.CylinderGeometry(0.48, 0.64, 0.26, 8), this.primaryMat);
    base.position.set(0, -0.22, 0);
    const trim = addOutlined(this.ufoGroup, new THREE.CylinderGeometry(0.66, 0.66, 0.09, 8), this.secondaryMat);
    trim.position.set(0, -0.26, 0);
    const pilot = addOutlined(this.ufoGroup, new THREE.BoxGeometry(0.44, 0.44, 0.44), this.cubeMat);
    pilot.position.set(0, 0.1, 0);
    const domeGeo = new THREE.SphereGeometry(0.46, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2);
    const dome = new THREE.Mesh(
      domeGeo,
      new THREE.MeshBasicMaterial({ color: 0xd8f8ff, transparent: true, opacity: 0.34, depthWrite: false }),
    );
    dome.position.set(0, -0.09, 0);
    dome.add(new THREE.LineSegments(new THREE.EdgesGeometry(domeGeo), new THREE.LineBasicMaterial({ color: 0xffffff })));
    this.ufoGroup.add(dome);
    this.ufoGroup.visible = false;
    this.pivot.add(this.ufoGroup);
  }

  _buildBall() {
    this.ballGroup = new THREE.Group();
    const discGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.56, 12);
    discGeo.rotateX(Math.PI / 2);
    addOutlined(this.ballGroup, discGeo, this.primaryMat);

    // 8 radial gear teeth
    const toothGeo = new THREE.BoxGeometry(0.18, 0.22, 0.46);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const tooth = addOutlined(this.ballGroup, toothGeo, this.secondaryMat);
      tooth.position.set(Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0);
      tooth.rotation.z = a - Math.PI / 2;
    }

    const coreGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.62, 8);
    coreGeo.rotateX(Math.PI / 2);
    addOutlined(this.ballGroup, coreGeo, this.darkMat);

    this.ballGroup.visible = false;
    this.pivot.add(this.ballGroup);
  }

  _buildRobot() {
    this.robotGroup = new THREE.Group();
    // Icon Kit head
    const head = addOutlined(this.robotGroup, new THREE.BoxGeometry(0.68, 0.58, 0.68), this.cubeMat);
    head.position.set(0.04, 0.14, 0);
    // Antenna
    const ant = addOutlined(this.robotGroup, new THREE.BoxGeometry(0.1, 0.2, 0.1), this.secondaryMat);
    ant.position.set(0.04, 0.5, 0);
    // Two articulated legs
    const legGeo = new THREE.BoxGeometry(0.22, 0.36, 0.22);
    legGeo.translate(0, -0.18, 0);
    this.robotLegL = new THREE.Group();
    this.robotLegL.position.set(-0.14, -0.14, 0.18);
    addOutlined(this.robotLegL, legGeo, this.primaryMat);
    this.robotGroup.add(this.robotLegL);

    this.robotLegR = new THREE.Group();
    this.robotLegR.position.set(0.16, -0.14, -0.18);
    addOutlined(this.robotLegR, legGeo, this.secondaryMat);
    this.robotGroup.add(this.robotLegR);

    this.robotGroup.visible = false;
    this.pivot.add(this.robotGroup);
  }

  _buildSpider() {
    this.spiderGroup = new THREE.Group();
    // Mechanical thorax
    const body = addOutlined(this.spiderGroup, new THREE.BoxGeometry(0.68, 0.42, 0.62), this.primaryMat);
    body.position.set(0, 0.04, 0);
    // Glowing visor & dorsal plate
    const visor = addOutlined(this.spiderGroup, new THREE.BoxGeometry(0.26, 0.16, 0.52), this.secondaryMat);
    visor.position.set(0.26, 0.08, 0);
    const crest = addOutlined(this.spiderGroup, new THREE.BoxGeometry(0.36, 0.12, 0.38), this.secondaryMat);
    crest.position.set(-0.08, 0.28, 0);

    // 4 articulated mechanical legs
    const legGeo = new THREE.BoxGeometry(0.16, 0.42, 0.14);
    legGeo.translate(0, -0.2, 0);
    const legCoords = [
      [-0.24, -0.08, 0.28],
      [0.24, -0.08, 0.28],
      [-0.24, -0.08, -0.28],
      [0.24, -0.08, -0.28],
    ];
    this.spiderLegs = legCoords.map(([lx, ly, lz], idx) => {
      const piv = new THREE.Group();
      piv.position.set(lx, ly, lz);
      addOutlined(piv, legGeo, idx % 2 ? this.secondaryMat : this.darkMat);
      this.spiderGroup.add(piv);
      return piv;
    });

    this.spiderGroup.visible = false;
    this.pivot.add(this.spiderGroup);
  }

  applyIconKit(kit) {
    this.iconKit = { ...kit };
    drawCubeFace(this.faceCtx, 256, this.iconKit);
    this.faceTex.needsUpdate = true;
    this.primaryMat.color.set(this.iconKit.primary);
    this.secondaryMat.color.set(this.iconKit.secondary);
  }

  reset(startX = 0) {
    this.body.reset(startX);
    this.rotation = 0;
    this.prevRotation = 0;
    this.animTime = 0;
    this.stretch = 0;
    this.group.visible = true;
    this.pivot.scale.set(1, 1, 1);
    this._syncModeMesh();
    this._applyColors();
    if (this.effects) this.effects.clearTrail();
    this.sync(1);
  }

  _syncModeMesh() {
    const m = this.body.mode;
    this.cubeGroup.visible = m === 'cube';
    this.shipGroup.visible = m === 'ship';
    this.waveGroup.visible = m === 'wave';
    this.ufoGroup.visible = m === 'ufo';
    this.ballGroup.visible = m === 'ball';
    this.robotGroup.visible = m === 'robot';
    this.spiderGroup.visible = m === 'spider';
  }

  _applyColors() {
    const b = this.body;
    const isDash = b.dashTime > 0;
    const isInv = b.gravityDir === -1;
    if (isDash) {
      this.cubeMat.emissive.copy(COLOR_DASH);
      this.cubeMat.emissiveIntensity = 0.45;
      this.cubeEdgeMat.color.setHex(0xffffff);
    } else if (isInv) {
      this.cubeMat.emissive.copy(COLOR_INVERT);
      this.cubeMat.emissiveIntensity = 0.2;
      this.cubeEdgeMat.color.setHex(0xffee66);
    } else {
      this.cubeMat.emissive.setHex(0x000000);
      this.cubeMat.emissiveIntensity = 0;
      this.cubeEdgeMat.color.setHex(0x000000);
    }
  }

  fixedUpdate(dt) {
    const b = this.body;
    this.prevRotation = this.rotation;
    this.animTime += dt;
    this._syncModeMesh();

    if (b.dashTime > 0) {
      const target = Math.round(this.rotation / QUARTER) * QUARTER;
      this.rotation += (target - this.rotation) * Math.min(1, ROTATION_SNAP_RATE * 1.4 * dt);
      this.stretch = Math.min(1, this.stretch + dt * 18);
    } else {
      this.stretch = Math.max(0, this.stretch - dt * 10);
      if (b.mode === 'ship') {
        const targetPitch = Math.atan2(b.vy, SPEED) * 0.85;
        this.rotation += (targetPitch - this.rotation) * Math.min(1, 18 * dt);
      } else if (b.mode === 'wave') {
        this.rotation = b.waveAngle;
      } else if (b.mode === 'ufo') {
        const targetTilt = Math.max(-0.28, Math.min(0.28, b.vy * 0.022));
        this.rotation += (targetTilt - this.rotation) * Math.min(1, 14 * dt);
      } else if (b.mode === 'ball') {
        // Continuous gear spin in travel direction
        this.rotation -= b.gravityDir * 11.5 * dt;
      } else if (b.mode === 'robot') {
        this.rotation += (0 - this.rotation) * Math.min(1, 20 * dt);
        const swing = b.grounded ? Math.sin(this.animTime * 22) * 0.55 : -0.4;
        this.robotLegL.rotation.z = swing;
        this.robotLegR.rotation.z = b.grounded ? -swing : 0.25;
      } else if (b.mode === 'spider') {
        this.rotation += (0 - this.rotation) * Math.min(1, 24 * dt);
        for (let i = 0; i < this.spiderLegs.length; i++) {
          const phase = this.animTime * 28 + (i % 2 === 0 ? 0 : Math.PI);
          this.spiderLegs[i].rotation.z = Math.sin(phase) * 0.45 + (i % 2 === 0 ? -0.25 : 0.25);
        }
      } else if (!b.grounded) {
        this.rotation -= b.gravityDir * ROTATION_SPEED * dt;
      } else {
        const target = Math.round(this.rotation / QUARTER) * QUARTER;
        this.rotation += (target - this.rotation) * Math.min(1, ROTATION_SNAP_RATE * dt);
        if (Math.abs(target - this.rotation) < 1e-4) this.rotation = target;
      }
    }

    this._applyColors();

    if (this.effects) {
      const footY = b.gravityDir === 1 ? b.y + 0.04 : b.y + PLAYER_SIZE - 0.04;
      if (b.jumped) this.effects.burst(b.x - 0.3, footY, this.iconKit.secondary, 7, 2.8, b.gravityDir);
      if (b.landed) this.effects.burst(b.x, footY, this.iconKit.primary, 8, 3.0, b.gravityDir);
      if (b.padded) this.effects.burst(b.x, footY, 0xffe14d, 16, 5.0, b.gravityDir);
      if (b.dashed) this.effects.dashBurst(b.x, b.y + PLAYER_SIZE / 2);
      if (b.portaled) {
        this.effects.burst(b.x, b.y + PLAYER_SIZE / 2, b.gravityDir === -1 ? 0xffbb00 : 0x00ccff, 22, 6.0, 0);
      }
      if (b.ballFlipped) {
        this.effects.burst(b.x, footY, 0xff2233, 12, 4.2, -b.gravityDir);
      }
      if (b.spiderTeleported) {
        this.effects.spiderBeam(
          b.spiderTeleported.x,
          b.spiderTeleported.y0,
          b.spiderTeleported.y1,
          this.iconKit.secondary,
        );
      }
      if (b.orbUsed && b.orbPos) {
        this.effects.orbBurst(b.orbPos.x, b.orbPos.y, b.orbUsed);
      }
      if (b.coinCollected >= 0 && b.coinPos) {
        this.effects.coinBurst(b.coinPos.x, b.coinPos.y);
      }
      if (b.modeChanged) {
        this.effects.clearTrail();
        this.effects.modeBurst(b.x, b.y + PLAYER_SIZE / 2, b.mode);
      }
      if (b.ufoHopped) {
        this.effects.ufoPulse(b.x, b.y + (b.gravityDir === 1 ? 0.08 : 0.92), this.iconKit.secondary);
      }
      if (b.shipThrusting || b.robotBoosting) {
        this.flameTimer -= dt;
        if (this.flameTimer <= 0) {
          this.flameTimer = 0.015;
          this.effects.shipFlame(b.x, b.y + PLAYER_SIZE / 2, b.gravityDir);
        }
      }
      if (b.grounded && (b.mode === 'cube' || b.mode === 'ball' || b.mode === 'robot' || b.mode === 'spider')) {
        this.sparkTimer -= dt;
        if (this.sparkTimer <= 0) {
          this.sparkTimer = 0.02;
          this.effects.groundSpark(b.x - 0.45, footY, b.gravityDir);
        }
      }
    }
  }

  sync(alpha) {
    const b = this.body;
    const x = b.prevX + (b.x - b.prevX) * alpha;
    const y = b.prevY + (b.y - b.prevY) * alpha;
    const rot = this.prevRotation + (this.rotation - this.prevRotation) * alpha;
    this.group.position.set(x, y + PLAYER_SIZE / 2, 0);
    this.pivot.rotation.z = rot;

    const flipY =
      b.mode === 'ship' || b.mode === 'ufo' || b.mode === 'robot' || b.mode === 'spider'
        ? b.gravityDir
        : 1;
    const sx = 1 + this.stretch * 0.28;
    const sy = (1 - this.stretch * 0.2) * flipY;
    this.pivot.scale.set(sx, sy, 1);

    if (this.effects && this.group.visible) {
      let trailMode = 'normal';
      let trailCol = null;
      if (b.dashTime > 0) trailMode = 'dash';
      else if (b.mode === 'wave') {
        trailMode = 'wave';
        trailCol = this.iconKit.secondary;
      } else if (b.mode === 'ship') trailMode = 'ship';
      else if (b.mode === 'ufo') trailMode = 'ufo';
      else if (b.mode === 'ball') {
        trailMode = 'ball';
        trailCol = '#ff3344';
      } else if (b.mode === 'spider') {
        trailMode = 'spider';
        trailCol = '#bb44ff';
      } else if (b.mode === 'robot') {
        trailMode = 'robot';
        trailCol = this.iconKit.primary;
      } else if (b.gravityDir === -1) trailMode = 'invert';
      this.effects.pushTrail(x, y + PLAYER_SIZE / 2, trailMode, trailCol);
    }
    return { x, y };
  }

  explode() {
    this.group.visible = false;
    if (this.effects) {
      this.effects.clearTrail();
      this.effects.explode(this.body.x, this.body.y + 0.5, this.iconKit.primary);
    }
  }
}
