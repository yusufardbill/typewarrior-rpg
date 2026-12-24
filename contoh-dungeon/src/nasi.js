// Nasi dan uap: butir nasi yang jatuh dan tergeletak, tiga jurus Pulen, dan adegan Nasi Meledak.
import * as THREE from 'three';
import { Sapuan } from './kopi.js';
import { clamp, key, lerp } from './rig.js';
import { HERO } from './tokoh.js';
const { sin, cos, PI, random } = Math, UAP = ['#fffdf6', '#f7efdc', '#efe3c8'], W = HERO.warna, N = 460;

/** Butir nasi berkapasitas tetap: memantul sekali, tergeletak, lalu menyusut. Satu kali gambar. */
export class Nasi {
  constructor(scene) {
    const g = new THREE.CapsuleGeometry(0.5, 0.9, 2, 7), p = g.attributes.position, c = new Float32Array(p.count * 3), a = new THREE.Color('#e3cf9f'), b = new THREE.Color('#fffdf4'), q = new THREE.Color(); for (let i = 0; i < p.count; i++) { q.copy(a).lerp(b, clamp(0.55 + p.getX(i) * 0.9 + p.getY(i) * 0.25)); q.toArray(c, i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    this.o = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ vertexColors: true }), N); this.o.frustumCulled = false; this.o.visible = false; this.o.count = 0; scene.add(this.o); this.d = []; this.M = new THREE.Matrix4(); this.Q = new THREE.Quaternion(); this.E = new THREE.Euler(); this.P = new THREE.Vector3(); this.S = new THREE.Vector3();
  }
  one(x, y, z, vx, vy, vz, s = 0.07, life = 1.4) { if (this.d.length >= N) this.d.shift(); this.d.push({ x, y, z, vx, vy, vz, s: s * (0.8 + random() * 0.5), t: 0, life, a: random() * 6, b: random() * 6, w: 6 + random() * 9, diam: false }); }
  sebar(x, y, z, n, k, s, life) { for (let i = 0; i < n; i++) { const a = random() * 6.28, r = k * (0.3 + random() * 0.7); this.one(x, y, z, cos(a) * r, k * (0.5 + random() * 0.8), sin(a) * r, s, life); } }
  update(dt) {
    if (!this.d.length) { this.o.visible = false; return; } this.d = this.d.filter((d) => (d.t += dt) < d.life);
    this.d.forEach((d, i) => { if (!d.diam) { d.vy -= 14 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; d.a += d.w * dt; d.b += d.w * 0.6 * dt; if (d.y < d.s * 0.5) { d.y = d.s * 0.5; if (d.vy < -3) { d.vy *= -0.28; d.vx *= 0.5; d.vz *= 0.5; } else { d.diam = true; d.a = PI / 2; } } }
      const k = d.s * Math.min(1, (d.life - d.t) * 3.5); this.o.setMatrixAt(i, this.M.compose(this.P.set(d.x, d.y, d.z), this.Q.setFromEuler(this.E.set(d.a, d.b, 0)), this.S.set(k, k, k))); });
    this.o.count = this.d.length; this.o.visible = this.d.length > 0; this.o.instanceMatrix.needsUpdate = true;
  }
  hapus() { this.d = []; this.o.visible = false; }
}
/** Satu kolam per ruangan, dipakai jurus dan ulti. */
const kolam = (world) => (world.nasi ??= new Nasi(world.scene));

/** Antarmuka sama dengan buatJurus milik Mugsy; waktu hantam memakai angka Pulen sendiri. */
export function buatJurusPulen({ world, me, audio, after, G }) {
  const sapuan = new Sapuan(world.scene, '#e2a95a', '#fff8e4'), nasi = kolam(world), fx = world.puffs;
  function kilau(q, y, k = 1) { for (let i = 0; i < 8; i++) { const a = random() * 6.28, r = (3 + random() * 4) * k; fx.one(q.x, y, q.z + 0.7, cos(a) * r, sin(a) * r, random() * 2, i % 2 ? '#ffd866' : '#fffdf4', { life: 0.3, g: 0, drag: 3, s0: 0.24 * k, s1: 0.04 }); } }
  function jurus(slot, q, ty, dekat, _at, kena) {
    const p = me.root.position, arah = Math.atan2(q.x - p.x, q.z - p.z), sx = sin(arah), sz = cos(arah), d = Math.hypot(q.x - p.x, q.z - p.z); me.root.rotation.y = arah; me.jarak = Math.max(0.4, d - dekat); me.play(['centong', 'uap', 'seruduk'][slot]);
    if (slot === 0) {
      const mx = p.x + sx * me.jarak, mz = p.z + sz * me.jarak; audio.playSignature('sendok', 0, 0); audio.noise('bandpass', [600, 2600], 0.2, 0.3, { q: 1.4, at: 0.18, attack: 0.07 }); after(0.25, () => sapuan.tebas(mx + sx * 0.3, 1.1, mz + sz * 0.3, arah, 1.35, 1.75));
      after(0.34, () => { kilau(q, ty, 1.1); audio.tone([620, 240], 0.12, 0.4, { type: 'triangle', attack: 0.001 }); nasi.sebar(q.x - sx * 0.4, ty + 0.2, q.z - sz * 0.4, 14, 3, 0.065, 1.1); }); after(0.34, kena);
    } else if (slot === 1) {
      audio.playSignature('ricecooker', 1, 1); audio.noise('bandpass', [1500, 4200], 0.55, 0.42, { q: 0.7, at: 0.26, attack: 0.05 }); const L = Math.min(d, 6);
      for (let i = 0; i < 22; i++) after(0.27 + i * 0.018, () => { for (let n = 0; n < 3; n++) { const w = (random() - 0.5) * 1.5, v = (L + 0.6) * (2.1 + random() * 0.8), ox = p.x + sx * 0.75, oz = p.z + sz * 0.75; fx.one(ox, p.y + 1.25, oz, sx * v + sz * w * 3, (ty - 1.1) * 2 + (random() - 0.3) * 1.6, sz * v - sx * w * 3, UAP[n], { life: 0.5 + random() * 0.2, g: 1.2, drag: 1.4, s0: 0.2, s1: 0.95, a: 0.62 }); } }); after(0.36, () => { world.shake = Math.max(world.shake, 0.1); nasi.sebar(p.x + sx, p.y + 1.3, p.z + sz, 6, 2.4, 0.06, 0.9); });
      after(0.5, () => { kilau(q, ty); fx.burst(q, ty, 12, UAP, 2.4, { g: 1.6, s0: 0.25, s1: 0.9, a: 0.55, life: 0.8 }); }); after(0.5, kena);
    } else {
      audio.noise('lowpass', [240, 900], 0.42, 0.5, { at: 0.12, attack: 0.1, lfo: 15, lfoDepth: 160, pink: true }); fx.burst(p, 0.1, 10, ['#dcc79d'], 2.5, { g: 0.3, s0: 0.2, s1: 0.7, a: 0.7 }); for (let i = 0; i < 7; i++) after(0.18 + i * 0.045, () => { const m = me.maju; fx.one(p.x + sx * (m - 0.6) + (random() - 0.5), 0.15, p.z + sz * (m - 0.6) + (random() - 0.5), -sx * 1.5, 0.9, -sz * 1.5, '#dcc79d', { life: 0.6, g: 0.2, s0: 0.25, s1: 0.85, a: 0.75 }); nasi.one(p.x + sx * m, 0.9, p.z + sz * m, (random() - 0.5) * 3, 3, (random() - 0.5) * 3, 0.065, 1.2); });
      after(0.48, () => { kilau(q, ty, 1.7); audio.playImpact(1); audio.playSignature('ricecooker', 0, 1); G.jeda = 0.07; nasi.sebar(q.x - sx * 0.7, 1.2, q.z - sz * 0.7, 20, 4, 0.07, 1.2); for (let i = 0; i < 20; i++) { const a = i / 20 * 6.28; fx.one(q.x - sx * 0.6, ty, q.z - sz * 0.6, cos(a) * 7 * sz, sin(a) * 7, -cos(a) * 7 * sx, '#fbe9c4', { life: 0.32, g: 0, drag: 4, s0: 0.26, s1: 0.06 }); } }); after(0.48, kena);
    }
  }
  return { jurus, kilau, update(dt) { sapuan.update(dt); nasi.update(dt); if (me.lampu > 2 && random() < dt * 16) { const r = me.root.rotation.y, p = me.root.position, m = me.model.position.z; fx.one(p.x + sin(r) * (m + 0.25), p.y + 1.5, p.z + cos(r) * (m + 0.25), (random() - 0.5) * 0.5, 1.3, (random() - 0.5) * 0.5, UAP[(random() * 3) | 0], { life: 0.9, g: 0.4, s0: 0.12, s1: 0.5, a: 0.6 }); } } };
}

/** Nasi Meledak; antarmuka dan saat hantam (PECAH) sama dengan Angin Ribut. */
export class Meledak {
  constructor(world) { this.world = world; this.nasi = kolam(world); this.lepas = false; this.kena = false; }
  adegan(t, dt, { me, q, foe, K, tempat, rumah, audio }) {
    const p = me.root.position, fx = this.world.puffs, Z = tempat.z, Q = foe ? foe.root.position : q; me.ut = t; p.set(tempat.x, 0, Z); me.root.rotation.y = Math.atan2(rumah.x - p.x, rumah.z - p.z); me.jarak = Math.hypot(rumah.x - p.x, rumah.z - p.z) - 0.6;
    if (t < dt * 1.5) { this.lepas = this.kena = false; audio.noise('bandpass', [300, 3200], 1, 0.4, { q: 1.2, attack: 0.8, lfo: 24, lfoDepth: 300 }); for (let i = 0; i < 9; i++) audio.tone([1500, 900], 0.04, 0.16, { at: 0.2 + i * 0.085, type: 'triangle', attack: 0.001 }); }
    if (foe) Q.set(rumah.x + (t > 1.6 && t < 2.85 ? sin(t * 50) * 0.05 : 0), 0, rumah.z);
    if (t < 1) { this.world.shake = Math.max(this.world.shake, 0.1 * t); for (let i = 0; i < 2; i++) { const a = random() * 6.28; fx.one(p.x + cos(a) * 0.65, 1.2, p.z + sin(a) * 0.65, cos(a) * 3, 0.6 + random(), sin(a) * 3, UAP[i], { life: 0.5, g: 1, s0: 0.12, s1: 0.5, a: 0.7 }); } }
    if (t > 0.99 && !this.lepas) { this.lepas = true; this.world.shake = 0.6; audio.playImpact(1); audio.playSignature('ricecooker', 2, 1); fx.burst(p, 1.3, 60, UAP, 6, { s0: 0.4, s1: 1.3, g: 0.5, drag: 1.5, up: 1.4, a: 0.7, life: 0.9 }); }
    // pancuran dari panci, lalu hujan di seluruh ruangan yang memusat ke boss
    if (t > 1 && t < 2.1) for (let i = 0; i < 5; i++) { const a = random() * 6.28, r = random() * 2; this.nasi.one(p.x + cos(a) * 0.3, 1.3, p.z + sin(a) * 0.3, cos(a) * r, 11 + random() * 4, sin(a) * r, 0.1, 1.1); }
    if (t > 1.5 && t < 2.95) for (let i = 0; i < 7; i++) { const a = random() * 6.28, r = Math.sqrt(random()) * (i < 4 ? 1.5 : 4.4); this.nasi.one(rumah.x + cos(a) * r, 5.4 + random(), rumah.z + 0.4 + sin(a) * r, 0, -7 - random() * 3, 0, 0.115, 1.7); }
    if (t > 1.7 && t < 2.85) { this.world.shake = Math.max(this.world.shake, 0.08); if (random() < dt * 26) audio.noise('highpass', 2600 + random() * 1500, 0.03, 0.16, { attack: 0.001 }); }
    if (t > 2.85 && !this.kena) { this.kena = true; audio.tone([520, 190], 0.35, 0.5, { type: 'triangle', attack: 0.001 }); this.nasi.sebar(rumah.x, 1.6, rumah.z, 70, 6, 0.11, 1.3); }
    if (t < 1) { K.p.set(p.x + lerp(1.3, 0.8, t), 0.85, lerp(Z - 3.2, Z - 2.7, t)); K.l.set(p.x, 0.9, p.z); K.fov = 46; } else if (t < 1.65) { K.p.set(p.x + 2.3, 0.7, Z + 3.4); K.l.set(p.x * 0.6 + rumah.x * 0.4, lerp(1.6, 3, (t - 1) / 0.65), Z - 1); K.fov = 64; } else if (t < 2.85) { K.p.set(rumah.x + 5.4, lerp(2.4, 1.7, t - 1.65), rumah.z + 3.4); K.l.set(rumah.x, 1.7, rumah.z); K.fov = 62; } else { K.p.set(5.2, 3, Z + 1.9); K.l.set(rumah.x * 0.5, 1.3, rumah.z + 0.8); K.fov = 62; }
    K.dim = key(t, [[0, 0], [0.3, 0.8], [2.8, 0.6], [2.9, 0]]); K.glow = key(t, [[0, 0], [0.9, 12], [1.1, 30], [1.5, 6], [2.8, 6], [2.9, 36], [3.5, 0]]); K.gy = 1.9; K.gz = p.z - 0.7;
  }
  hilang() { this.nasi.hapus(); }
}
export const DEBU_NASI = [...W, ...UAP];
