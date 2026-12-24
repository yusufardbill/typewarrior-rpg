// Angin sebagai benda bergaya lukisan: cincin hembusan, jurus Kipli, dan pusaran untuk Angin Ribut.
import * as THREE from 'three';
import { Sapuan } from './kopi.js';
import { clamp, ease, key, lerp } from './rig.js';
import { HERO } from './tokoh.js';
const { sin, cos, PI, random } = Math, V = (x, y, z) => new THREE.Vector3(x, y, z), W = HERO.warna, DEBU = ['#d9c9a6', '#c2ad86', '#efe3c6'], VS = 'varying vec2 q; varying vec2 vU; void main(){ q = position.xy; vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';

class Cincin {
  constructor(scene) {
    const g = new THREE.RingGeometry(0.55, 1, 40, 1); this.a = V(0, 0, 0); this.b = V(0, 0, 0);
    this.m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { k: { value: 0 }, f: { value: 0 } }, vertexShader: VS,
      fragmentShader: `varying vec2 q; uniform float k; uniform float f; void main(){ float r = length(q), a = atan(q.y, q.x); float s = .5 + .5 * sin(a * 2. + r * 5. - k * 9. + f); float w = .2 * s; float m = smoothstep(w, w * .6, abs(r - .8)) * smoothstep(.25, .5, s) * smoothstep(1., .65, k); if (m < .03) discard; gl_FragColor = vec4(mix(vec3(.45, .74, .73), vec3(.97, 1., .96), s), m * .9); \n#include <colorspace_fragment>\n }` });
    this.o = new THREE.Mesh(g, this.m); this.o.visible = false; this.o.renderOrder = 7; scene.add(this.o); this.t = 9;
  }
  mulai(a, b, T, r0, r1) { this.a.copy(a); this.b.copy(b); this.T = T; this.r = [r0, r1]; this.t = 0; this.m.uniforms.f.value = random() * 6; this.o.position.copy(a); this.o.lookAt(b); this.o.visible = true; }
  update(dt) { if (!this.o.visible) return; const k = (this.t += dt) / this.T; if (k >= 1.35) { this.o.visible = false; return; } this.o.position.lerpVectors(this.a, this.b, Math.min(1, k)); this.o.scale.setScalar(lerp(this.r[0], this.r[1], Math.min(1.35, k))); this.m.uniforms.k.value = k / 1.35; }
}

/** Antarmuka sama dengan buatJurus milik Mugsy; waktu hantam memakai angka Kipli sendiri. */
export function buatJurusKipli({ world, me, audio, after }) {
  const cincin = Array.from({ length: 6 }, () => new Cincin(world.scene)), sapuan = new Sapuan(world.scene, '#8fc7c4', '#fbfff8'); let ci = 0;
  function kilau(q, y, k = 1) { for (let i = 0; i < 8; i++) { const a = random() * 6.28, r = (3 + random() * 4) * k; world.puffs.one(q.x, y, q.z + 0.7, cos(a) * r, sin(a) * r, random() * 2, W[i % 4], { life: 0.3, g: 0, drag: 3, s0: 0.22 * k, s1: 0.04 }); } }
  function jurus(slot, q, ty, dekat, _at, kena) {
    const p = me.root.position, arah = Math.atan2(q.x - p.x, q.z - p.z), sx = sin(arah), sz = cos(arah), d = Math.hypot(q.x - p.x, q.z - p.z); me.root.rotation.y = arah; me.jarak = Math.max(0.4, d - dekat); me.play(['hembus', 'geleng', 'sapu'][slot]); audio.playSignature('kipas', slot === 2 ? 2 : 0, 1);
    if (slot === 0) {
      audio.noise('bandpass', [500, 2400], 0.3, 0.34, { q: 1.1, at: 0.18, attack: 0.04, pink: true }); const a = V(p.x + sx * 0.5, p.y + 1.5, p.z + sz * 0.5), b = V(q.x, ty, q.z);
      for (let i = 0; i < 4; i++) after(0.19 + i * 0.05, () => { cincin[ci = (ci + 1) % 6].mulai(a, b, 0.17, 0.22, 0.75 + i * 0.12); for (let n = 0; n < 5; n++) world.puffs.one(a.x + (random() - 0.5) * 0.5, a.y + (random() - 0.5) * 0.5, a.z, (b.x - a.x) * 5, (b.y - a.y) * 5, (b.z - a.z) * 5, W[n % 4], { life: 0.22, g: 0, s0: 0.08, s1: 0.3, a: 0.8 }); }); after(0.36, () => kilau(q, ty)); after(0.36, kena);
    } else if (slot === 1) {
      audio.noise('bandpass', [400, 1800], 0.5, 0.36, { q: 1.1, at: 0.14, attack: 0.1, pink: true }); const r = Math.min(2.5, d + 0.3); after(0.17, () => sapuan.tebas(p.x, p.y + 1.2, p.z, arah, 0.05, r)); after(0.26, () => sapuan.tebas(p.x, p.y + 0.85, p.z, arah, -0.06, r * 0.82));
      for (let i = 0; i < 16; i++) after(0.17 + i * 0.016, () => { const s = arah + 1.2 - i / 15 * 2.4; world.puffs.one(p.x + sin(s) * 0.7, p.y + 1.2, p.z + cos(s) * 0.7, sin(s) * 12, random() - 0.5, cos(s) * 12, W[i % 4], { life: 0.36, g: 0, drag: 2, s0: 0.12, s1: 0.45, a: 0.8 }); }); after(0.4, () => kilau(q, ty)); after(0.4, kena);
    } else {
      audio.noise('bandpass', [260, 1500], 0.7, 0.42, { q: 1.2, attack: 0.15, lfo: 18, lfoDepth: 180, pink: true }); for (let i = 0; i < 5; i++) after(0.2 + i * 0.09, () => { const m = me.maju; sapuan.tebas(p.x + sx * m, p.y + 0.4 + (i % 3) * 0.5, p.z + sz * m, arah + i * 2.4, 0.1 - (i % 2) * 0.2, 1.35 + (i % 2) * 0.3); for (let n = 0; n < 9; n++) { const a = n / 9 * 6.28 + i; world.puffs.one(p.x + sx * m + cos(a) * 0.7, p.y + 0.15, p.z + sz * m + sin(a) * 0.7, -sin(a) * 6, 1 + random() * 2.5, cos(a) * 6, DEBU[n % 3], { life: 0.55, g: 0.3, drag: 2, s0: 0.2, s1: 0.65, a: 0.75 }); } });
      after(0.4, () => { kilau(q, ty + 0.2, 1.5); audio.playImpact(0.8); }); after(0.4, kena);
    }
  }
  return { jurus, kilau, update(dt) { for (const c of cincin) c.update(dt); sapuan.update(dt); } };
}

/** Pusaran setinggi ruangan. */
class Pusaran {
  constructor(scene) {
    const U = 40, H = 30, g = new THREE.PlaneGeometry(1, 1, U, H); this.g = g; this.U = U; this.H = H;
    this.m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, k: { value: 0 } },
      vertexShader: `varying vec2 vU; uniform float t; void main(){ vU = uv; float v = uv.y, a = uv.x * 6.28318, r = .35 + 1.75 * pow(v, 1.25) + .1 * sin(a * 2. + v * 9. - t * 9.); vec3 p = vec3(cos(a) * r + sin(v * 4. + t * 3.) * .28 * v, v * 5.4, sin(a) * r + cos(v * 3.4 + t * 2.6) * .28 * v); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
      fragmentShader: `varying vec2 vU; uniform float t; uniform float k; void main(){ float a = vU.x * 6.28318, v = vU.y; float s = sin(a * 2. + v * 17. - t * 15.) + .45 * sin(a * 5. - v * 23. - t * 21.); float m = smoothstep(.1, .6, s) * smoothstep(1., .82, v) * smoothstep(0., .04, v); vec3 c = mix(vec3(.62, .55, .42), mix(vec3(.45, .74, .73), vec3(.97, 1., .95), smoothstep(.3, 1.1, s)), smoothstep(-.1, .45, s)); m *= k * .72; if (m < .02) discard; gl_FragColor = vec4(c, m); \n#include <colorspace_fragment>\n }` });
    this.o = new THREE.Mesh(g, this.m); this.o.frustumCulled = false; this.o.renderOrder = 6; this.o.visible = false; scene.add(this.o);
  }
  set(x, z, k, t) { this.o.visible = k > 0.01; this.o.position.set(x, 0, z); this.o.scale.set(0.4 + 0.6 * k, 0.2 + 0.8 * k, 0.4 + 0.6 * k); this.m.uniforms.k.value = Math.min(1, k * 1.4); this.m.uniforms.t.value = t; }
}
export const PECAH = 2.85;
export class Ribut {
  constructor(world) { this.world = world; this.pusaran = new Pusaran(world.scene); }
  /** Satu frame Angin Ribut. p: Kipli (diam di tempat), q: titik pusaran, foe: boss atau null, K: kamera adegan. */
  adegan(t, dt, { me, q, foe, K, tempat, rumah, audio }) {
    const p = me.root.position, fx = this.world.puffs, Z = tempat.z, k = key(t, [[0.7, 0], [1.5, 1], [2.75, 1], [3.25, 0]]), Q = foe ? foe.root.position : q; me.ut = t; p.set(tempat.x, 0, Z); me.root.rotation.y = Math.atan2(rumah.x - p.x, rumah.z - p.z); this.pusaran.set(rumah.x, rumah.z, k, t);
    if (t < dt * 1.5) audio.noise('bandpass', [160, 1500], 2.8, 0.5, { q: 0.9, pink: true, attack: 1.4, lfo: 9, lfoDepth: 160 });
    if (foe) { const up = key(t, [[1.3, 0], [2.3, 1.9], [2.62, 2.1], [PECAH, 0]]), r = 0.7 * clamp(t - 1.2) * (t < PECAH ? 1 : 0); Q.set(rumah.x + cos(t * 11) * r, t < PECAH ? up : 0, rumah.z + sin(t * 11) * r); if (t > 1.3 && t < PECAH) foe.root.rotation.y += dt * 13; else if (t >= PECAH) foe.root.rotation.y = 0; }
    if (t < 2.8) for (let i = 0; i < 4; i++) { const a = random() * 6.28, R = t < 0.8 ? 1.1 : 1 + random() * 2, c = t < 0.8 ? p : rumah; fx.one(c.x + cos(a) * R, t < 0.8 ? 0.6 + random() * 1.4 : random() * 3.4, c.z + sin(a) * R, -sin(a) * 9 - cos(a) * 2, 1 + random() * 3, cos(a) * 9 - sin(a) * 2, i % 2 ? W[(random() * 4) | 0] : DEBU[(random() * 3) | 0], { life: 0.5, g: 0, s0: 0.1 + random() * 0.14, s1: 0.22, a: 0.85 }); }
    if (t > 0.9 && t < 2.7) this.world.shake = Math.max(this.world.shake, 0.09);
    if (t < 1) { K.p.set(p.x + lerp(2, 1.4, t), 0.95, lerp(Z - 2.9, Z - 2.4, t)); K.l.set(p.x, 1.35, p.z); K.fov = 46; } else if (t < 1.6) { K.p.set(p.x + 1.9, 2.2, Z + 3.1); K.l.set(rumah.x, 2.1, rumah.z); K.fov = 62; } else if (t < PECAH) { K.p.set(rumah.x + 5.8, lerp(1.5, 2, t - 1.6), rumah.z + 3); K.l.set(rumah.x, key(t, [[1.6, 1.9], [2.5, 2.9], [PECAH, 1.4]]), rumah.z); K.fov = 64; } else { K.p.set(5.2, 3, Z + 1.9); K.l.set(rumah.x * 0.5, 1.3, rumah.z + 0.8); K.fov = 62; }
    K.dim = key(t, [[0, 0], [0.3, 0.8], [2.8, 0.7], [2.9, 0]]); K.glow = key(t, [[0, 0], [0.9, 8], [2.8, 6], [2.9, 40], [3.5, 0]]); K.gy = 2.1; K.gz = p.z - 0.7;
  }
  hilang() { this.pusaran.o.visible = false; }
}
/** Pengganti kelas Ulti untuk duel Level 1; antarmukanya sama. */
export class UltiAdegan {
  constructor(d) { Object.assign(this, d); this.on = false; this.ribut = d.ribut; this.cine = { p: V(0, 0, 0), l: V(0, 0, 0), fov: 50, dim: 0, glow: 0, gy: 2, gz: 0 }; }
  mulai(pecah, usai) { Object.assign(this, { on: true, t: 0, pecah, usai, sudah: false }); this.me.play('ulti'); this.world.cine = this.cine; document.body.classList.add('cine'); this.boss.stop(); this.audio.duck(); }
  batal() { if (!this.on) return; this.on = false; this.world.cine = null; this.ribut.hilang(); this.boss.root.position.y = 0; document.body.classList.remove('cine'); }
  update(rdt) {
    if (!this.on) return 1; const { me, boss, world, audio } = this, t = this.t += rdt, rumah = { x: 0, z: -16.2 }; this.ribut.adegan(t, rdt, { me, foe: boss, K: this.cine, tempat: { x: 0, z: -11.4 }, rumah, audio }); if (t > 1.2 && t < PECAH && boss.act !== 'melongo') boss.play('melongo');
    if (t > PECAH && !this.sudah) { this.sudah = true; world.shake = 0.95; this.kilat(); this.pecah(); boss.play('terpental'); audio.playImpact(1); audio.playCrit(); audio.noise('lowpass', [5200, 260], 1.2, 0.6, { pink: true }); world.puffs.burst(rumah, 0.5, 110, [...W, ...DEBU], 8, { s0: 0.4, s1: 0.1, g: -10, up: 1.4, life: 1 }); }
    if (t > 3.8) { me.stop(); this.batal(); this.usai(); } return 1;
  }
}
