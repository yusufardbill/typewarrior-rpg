// Dasar semua tokoh: pose tulang dalam sumbu tokoh (x kanan layar tokoh, y atas, z depan) + pegas.
import * as THREE from 'three';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { ink, paint } from './look.js';

const _e = new THREE.Euler(), _q = new THREE.Quaternion();
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;

/** Nilai dari daftar kunci [[waktu, nilai], ...] dengan masuk-keluar halus. */
export function key(t, k) {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t < k[i][0]) return lerp(k[i - 1][1], k[i][1], ease((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0])));
  return k[k.length - 1][1];
}

/** Pegas teredam: sumber gerak susulan (follow-through). freq Hz, damp 1 = tanpa pantulan. */
export class Spring {
  constructor(freq = 3, damp = 0.4, x = 0) { this.w = freq * Math.PI * 2; this.d = damp; this.x = x; this.v = 0; }
  to(target, dt) {
    const n = Math.ceil(dt / 0.008), h = dt / n;
    for (let i = 0; i < n; i++) { this.v += ((target - this.x) * this.w * this.w - 2 * this.d * this.w * this.v) * h; this.x += this.v * h; }
    return this.x;
  }
}

export class Actor {
  constructor(source, opts = {}) {
    this.root = new THREE.Group();
    this.model = clone(source);
    this.root.add(this.model);
    this.mat = paint(opts.paint);
    this.bones = {};
    let skin = null;
    this.model.traverse((o) => { if (o.isSkinnedMesh) skin = o; });
    skin.material = this.mat; skin.castShadow = skin.receiveShadow = true; skin.frustumCulled = false;
    const line = new THREE.SkinnedMesh(skin.geometry, ink(opts.ink, opts.line));
    line.bind(skin.skeleton, skin.bindMatrix); line.frustumCulled = false;
    skin.parent.add(line);
    this.line = line;
    this.root.updateMatrixWorld(true);
    for (const b of skin.skeleton.bones) {
      const W = b.getWorldQuaternion(new THREE.Quaternion());
      this.bones[b.name] = { b, W, inv: W.clone().invert(), rest: b.quaternion.clone(), pos: b.position.clone(), r: [0, 0, 0] };
    }
    this.time = Math.random() * 9;
    this.squash = new Spring(4.2, 0.32);   // badan melar dan memantul
    this.lean = new Spring(2.6, 0.45); this.sway = new Spring(2.4, 0.4);
    this.lag = new Spring(1.9, 0.22); this.lagS = new Spring(1.7, 0.22); // ujung yang menyusul: antena, syal, uap
    this.prev = new THREE.Vector3(); this.vel = new THREE.Vector3(); this.first = true;
    this.speed = 0; this.stride = 0; this.blinkAt = 2; this.blink = 0;
    this.act = null; this.actT = 0;
    this.flashT = 0;
  }

  /** Menambah rotasi (radian, sumbu tokoh) ke tulang untuk frame ini. */
  rot(name, x = 0, y = 0, z = 0) { const r = this.bones[name].r; r[0] += x; r[1] += y; r[2] += z; }
  chain(name, n, x, y, z) { for (let i = 0; i < n; i++) this.rot(name + i, x, y, z); }
  flash(r = 1, g = 0.9, b = 0.7) { this.flashT = 0.12; this.mat.uniformsX.uFlash.value.setRGB(r * 0.6, g * 0.6, b * 0.6); }
  play(name) { this.act = name; this.actT = 0; }
  stop() { this.act = null; }

  update(dt) {
    this.time += dt; this.actT += dt;
    const p = this.root.position;
    if (this.first) { this.prev.copy(p); this.first = false; }
    this.vel.copy(p).sub(this.prev).divideScalar(Math.max(dt, 1e-4)); this.prev.copy(p);
    const c = Math.cos(this.root.rotation.y), s = Math.sin(this.root.rotation.y);
    this.fwd = clamp(this.vel.x * s + this.vel.z * c, -14, 14); this.side = clamp(this.vel.x * c - this.vel.z * s, -14, 14);
    const sp = Math.hypot(this.vel.x, this.vel.z);
    this.speed += (Math.min(sp, 9) - this.speed) * Math.min(1, dt * 12);
    for (const k in this.bones) { const r = this.bones[k].r; r[0] = r[1] = r[2] = 0; }
    this.blinkAt -= dt;
    if (this.blinkAt < 0) { this.blink = 0.16; this.blinkAt = Math.random() < 0.2 ? 0.25 : 2 + Math.random() * 3; }
    this.blink = Math.max(0, this.blink - dt);
    this.shut = this.blink > 0 ? Math.sin((this.blink / 0.16) * Math.PI) : 0;
    this.model.position.set(0, 0, 0); this.model.rotation.set(0, 0, 0);
    this.animate(dt);
    const q = clamp(this.squash.x, -0.45, 0.5);
    this.model.scale.set(1 / Math.sqrt(1 + q), 1 + q, 1 / Math.sqrt(1 + q));
    for (const k in this.bones) {
      const o = this.bones[k];
      _e.set(o.r[0], o.r[1], o.r[2], 'YXZ');
      o.b.quaternion.copy(o.rest).multiply(o.inv).multiply(_q.setFromEuler(_e)).multiply(o.W);
    }
    if (this.flashT > 0 && (this.flashT -= dt) <= 0) this.mat.uniformsX.uFlash.value.setRGB(0, 0, 0);
  }

  eyes(shut, x = 0, y = 0) {
    for (const n of ['L', 'R']) { this.rot('lid' + n, clamp(shut) * 1.35); this.rot('pupil' + n, y * 0.4, x * 0.5); }
  }
}
