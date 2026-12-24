// Geometri bersama, pembuat mesh, dan rig animasi yang dipakai pemain dan musuh.
import * as THREE from 'three';

const geos = new Map();
const cached = (key, build) => {
  let g = geos.get(key);
  if (!g) geos.set(key, (g = build()));
  return g;
};

export const geo = {
  box: (w = 1, h = 1, d = 1) => cached(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d)),
  cyl: (r1, r2, h, seg = 24, open = false) => cached(`c${r1},${r2},${h},${seg},${open}`, () => new THREE.CylinderGeometry(r1, r2, h, seg, 1, open)),
  sph: (r, a = 18, b = 12) => cached(`s${r},${a},${b}`, () => new THREE.SphereGeometry(r, a, b)),
  dome: (r, seg = 24) => cached(`d${r},${seg}`, () => new THREE.SphereGeometry(r, seg, 10, 0, Math.PI * 2, 0, Math.PI / 2)),
  tor: (R, r, arc = Math.PI * 2, seg = 24, tube = 8) => cached(`t${R},${r},${arc},${seg},${tube}`, () => new THREE.TorusGeometry(R, r, tube, seg, arc)),
  cone: (r, h, seg = 16) => cached(`k${r},${h},${seg}`, () => new THREE.ConeGeometry(r, h, seg)),
  plane: (w, h) => cached(`p${w},${h}`, () => new THREE.PlaneGeometry(w, h)),
  circle: (r, seg = 32) => cached(`o${r},${seg}`, () => new THREE.CircleGeometry(r, seg)),
  ring: (a, b, seg = 40) => cached(`r${a},${b},${seg}`, () => new THREE.RingGeometry(a, b, seg)),
  lathe: (key, pts, seg = 28) => cached(`l${key}`, () => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg)),
  extrude: (key, shape, opts) => cached(`e${key}`, () => new THREE.ExtrudeGeometry(shape(), opts)),
};

export function disposeGeometries() {
  for (const g of geos.values()) g.dispose();
  geos.clear();
}

export const mat = (color, opts = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0, ...opts });
export const glow = (color, intensity = 1.4) => mat(color, { emissive: color, emissiveIntensity: intensity, roughness: 0.4 });

/** Mesh di posisi p, rotasi r, skala s; langsung ditempel ke parent. */
export function add(parent, geometry, material, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], shadow = true) {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(...p);
  m.rotation.set(...r);
  m.scale.set(...s);
  m.castShadow = shadow && !material.transparent;
  m.receiveShadow = shadow;
  parent.add(m);
  return m;
}

export function group(parent, p = [0, 0, 0], r = [0, 0, 0]) {
  const g = new THREE.Group();
  g.position.set(...p);
  g.rotation.set(...r);
  parent.add(g);
  return g;
}

const TAU = Math.PI * 2;
const bell = (p) => Math.sin(Math.PI * p);
const snap = (p) => (p < 0.3 ? -0.18 * (p / 0.3) : p < 0.5 ? -0.18 + 1.18 * ((p - 0.3) / 0.2) : 1 - (p - 0.5) / 0.5);

// Pose serangan: menulis langsung ke rig.motion. p: 0..1, k: kekuatan.
const POSES = {
  dash(m, p, k) { m.z = snap(p) * 2.5 * k; m.rx = snap(p) * 0.35; },
  leap(m, p, k) { m.z = snap(p) * 2.4 * k; m.y = bell(p) * 1.5 * k; m.rx = bell(p) * 0.6; },
  spin(m, p, k) { m.z = bell(p) * 2.1 * k; m.ry = p * TAU * Math.round(1 + k); m.y = bell(p) * 0.35; },
  pour(m, p, k) { m.z = bell(p) * 0.9; m.y = bell(p) * 0.5; m.rx = bell(p) * 1.15 * k; },
  slam(m, p, k) { m.y = p < 0.45 ? bell(p / 0.9) * 1.6 * k : Math.max(0, 1.6 * k * (1 - (p - 0.45) / 0.12)); m.z = snap(p) * 1.9; m.sy = p > 0.55 ? 1 - bell((p - 0.55) / 0.45) * 0.28 : 1; },
  recoil(m, p, k) { m.z = -bell(p) * 0.55 * k; m.rx = -bell(p) * 0.28; m.rz = Math.sin(p * 60) * 0.05 * (1 - p); },
  roll(m, p, k) { m.z = bell(p) * 2.6 * k; m.rx = p * TAU; m.y = bell(p) * 0.9; },
  flurry(m, p, k) { m.z = bell(p) * 2.2; m.ry = Math.sin(p * TAU * 2 * k) * 0.8; m.y = Math.abs(Math.sin(p * TAU * k)) * 0.4; },
  buff(m, p) { m.y = bell(p) * 0.55; m.sy = 1 + bell(p) * 0.14; m.ry = p * TAU; },
  shake(m, p, k) { m.x = Math.sin(p * 70) * 0.14 * k * (1 - p); m.z = snap(p) * 1.6; m.rz = Math.sin(p * 55) * 0.13 * (1 - p); },
};

/**
 * Rig satu tokoh. root: posisi dunia + arah hadap (+z = depan). body: model.
 * onUpdate(dt, time, power): animasi khas (baling-baling, uap); power 0..1 naik saat menyerang.
 */
export class Rig {
  constructor(height, feet = null) {
    this.root = new THREE.Group();
    this.body = group(this.root);
    this.height = height;
    this.motion = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, sy: 1 };
    this.turn = 0; this.wantTurn = 0; // serong ke kamera saat duel, tanpa membelokkan arah serangan
    this.moving = 0; this.wantMove = 0;
    this.time = Math.random() * 10;
    this.stride = 0;
    this.pose = null; this.poseT = 0; this.poseDur = 1; this.poseK = 1;
    this.hurtT = 0; this.flashT = 0; this.flashOn = false;
    this.dieT = -1;
    this.power = 0;
    this.eyes = [];
    this.feet = null;
    this.onUpdate = null;
    if (feet) this.#makeFeet(feet);
  }

  #makeFeet({ color, x = 0.3, z = 0.08, size = 0.17 }) {
    const m = mat(color, { roughness: 0.7 });
    this.feet = [-1, 1].map((s) => add(this.root, geo.sph(1, 12, 8), m, [s * x, size * 0.6, z], [0, 0, 0], [size, size * 0.6, size * 1.45]));
    this.footZ = z; this.footY = size * 0.6;
  }

  /** Mata minimalis. z = jarak permukaan dari sumbu; mata mengikuti lengkung silinder kecuali flat. */
  face(parent, y, z, { gap = 0.2, size = 0.09, brow = 0.25, color = '#2a1a12', flat = false } = {}) {
    const dark = mat(color, { roughness: 0.25 }), light = glow('#ffffff', 0.7);
    for (const s of [-1, 1]) {
      const side = group(parent, [s * gap, y, flat ? z : Math.sqrt(z * z - gap * gap)], [0, flat ? 0 : s * Math.asin(gap / z), 0]);
      const eye = group(side);
      add(eye, geo.sph(1, 14, 10), dark, [0, 0, 0], [0, 0, 0], [size, size * 1.35, size * 0.4], false);
      add(eye, geo.sph(1, 8, 6), light, [size * 0.3, size * 0.5, size * 0.33], [0, 0, 0], [size * 0.3, size * 0.34, size * 0.16], false);
      add(side, geo.box(1, 1, 1), dark, [0, size * 2.1, 0], [0, 0, -s * brow], [size * 2.3, size * 0.5, size * 0.5], false);
      this.eyes.push(eye);
    }
    add(parent, geo.tor(1, 0.24, Math.PI, 12, 6), dark, [0, y - size * 1.8, z], [0, 0, Math.PI], [size * 0.85, size * 0.6, size * 0.4], false);
  }

  /** Panggil setelah model selesai: mendaftarkan material untuk hit-flash. */
  seal() {
    const set = new Set();
    this.root.traverse((o) => { if (o.isMesh && o.material.emissive) set.add(o.material); });
    this.mats = [...set];
    this.baseHex = this.mats.map((m) => m.emissive.getHex());
    this.baseInt = this.mats.map((m) => m.emissiveIntensity);
    return this;
  }

  setMoving(on) { this.wantMove = on ? 1 : 0; }
  play(pose, dur = 0.5, k = 1) { this.pose = POSES[pose]; this.poseT = 0; this.poseDur = dur; this.poseK = k; }
  hurt(k = 1) { this.hurtT = 0.34 * k; }

  flash(color = 0xffffff) {
    this.flashT = 0.11;
    this.flashOn = true;
    for (let i = 0; i < this.mats.length; i++) { this.mats[i].emissive.setHex(color); this.mats[i].emissiveIntensity = 0.85; }
  }

  /** Setelah emissive sebuah material berubah permanen (Fase 2). */
  refreshFlash(m) {
    const i = this.mats?.indexOf(m) ?? -1;
    if (i < 0) return;
    this.baseHex[i] = m.emissive.getHex();
    this.baseInt[i] = m.emissiveIntensity;
  }

  die() { this.dieT = 0; }

  reset() {
    this.dieT = -1; this.pose = null; this.hurtT = 0; this.power = 0; this.wantMove = this.moving = this.wantTurn = this.turn = 0;
    this.root.visible = true;
    this.root.scale.setScalar(1);
    this.root.rotation.set(0, 0, 0);
    if (this.flashOn) this.#unflash();
  }

  #unflash() {
    this.flashOn = false;
    for (let i = 0; i < this.mats.length; i++) { this.mats[i].emissive.setHex(this.baseHex[i]); this.mats[i].emissiveIntensity = this.baseInt[i]; }
  }

  update(dt) {
    if (!this.root.visible) return;
    this.time += dt;
    const t = this.time, m = this.motion;
    m.x = m.y = m.z = m.rx = m.ry = m.rz = 0; m.sy = 1;

    this.moving += (this.wantMove - this.moving) * Math.min(1, dt * 12);
    this.stride += dt * 10.5 * this.moving;

    let power = 0;
    if (this.pose) {
      this.poseT += dt;
      const p = this.poseT / this.poseDur;
      if (p >= 1) this.pose = null;
      else { this.pose(m, p, this.poseK); power = 1; }
    }
    this.power += (power - this.power) * Math.min(1, dt * (power ? 14 : 3));

    if (this.hurtT > 0) {
      this.hurtT -= dt;
      const h = Math.max(0, this.hurtT / 0.34);
      m.x += Math.sin(t * 75) * 0.13 * h; m.z -= 0.35 * h; m.rx -= 0.28 * h;
    }
    if (this.flashOn && (this.flashT -= dt) <= 0) this.#unflash();

    const breath = Math.sin(t * 2.6) * 0.016 * (1 - this.moving);
    const hop = Math.abs(Math.sin(this.stride)) * 0.13 * this.moving;
    const b = this.body;
    b.position.set(m.x, m.y + hop, m.z);
    this.turn += (this.wantTurn - this.turn) * Math.min(1, dt * 8);
    b.rotation.set(m.rx + this.moving * 0.08, m.ry + this.turn, m.rz + Math.sin(this.stride) * 0.09 * this.moving);
    const sy = m.sy * (1 + breath), sx = 1 / Math.sqrt(sy);
    b.scale.set(sx, sy, sx);

    if (this.feet) for (let i = 0; i < 2; i++) {
      const f = this.feet[i], ph = this.stride + i * Math.PI;
      f.position.z = this.footZ + m.z + Math.sin(ph) * 0.24 * this.moving;
      f.position.y = this.footY + m.y + Math.max(0, Math.cos(ph)) * 0.12 * this.moving;
      f.position.x = (i ? 1 : -1) * Math.abs(f.position.x);
    }
    const blink = t % 3.7 < 0.11 ? 0.12 : 1;
    for (let i = 0; i < this.eyes.length; i++) this.eyes[i].scale.y = blink;

    this.onUpdate?.(dt, t, this.power);

    if (this.dieT >= 0) {
      this.dieT += dt;
      const p = Math.min(1, this.dieT / 0.75);
      this.root.scale.setScalar(Math.max(0.001, 1 - p * p));
      this.root.rotation.y += dt * 15;
      if (p >= 1) this.root.visible = false;
    }
  }

  dispose() { for (const m of this.mats) m.dispose(); }
}
