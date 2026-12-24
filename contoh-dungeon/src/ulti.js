// Banjir Kafein: adegan lima bidikan. Mendidih -> melompat -> menunggang ombak -> bayangan di atas boss -> pecah.
import * as THREE from 'three';
import { clamp, ease, key, lerp } from './rig.js';
const { sin, cos, PI, random } = Math;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const KOPI = ['#4a2414', '#6b3518', '#8d4e25', '#c98a4e'], PECAH = 2.85, AKHIR = 4.15;
const z0 = -11.4, zb = -16.2;

// [mulai, selesai, posisi awal, posisi akhir, sasaran awal, sasaran akhir, fov awal, fov akhir]
const BIDIKAN = [
  [0, 1.0, V(1.5, 0.75, z0 - 3.3), V(0.85, 0.6, z0 - 2.75), V(0, 0.95, z0), V(0, 0.88, z0), 46, 42],
  [1.0, 1.65, V(-2.3, 0.45, z0 + 2.5), V(-2.7, 0.4, z0 + 3.1), V(0, 1.2, z0 - 0.4), V(0, 3.2, z0 - 1.4), 62, 66],
  [1.65, 2.3, V(6.1, 1.5, zb + 0.6), V(5.7, 1.3, zb + 1.2), V(0, 2.6, z0 - 1.7), V(0, 2.75, z0 - 2.6), 62, 60],
  [2.3, PECAH, V(1.9, 1.0, zb - 2.7), V(1.55, 0.75, zb - 2.3), V(-0.1, 2.7, z0 - 1), V(0, 3.1, z0 - 2), 60, 66],
  [PECAH, AKHIR + 1, V(3.6, 2.2, z0 + 3.2), V(2.4, 2.8, z0 + 4.2), V(0, 2.3, zb + 0.8), V(0.1, 1.0, zb + 2), 58, 50],
];

export class Ulti {
  constructor(d) { Object.assign(this, d); this.on = false; this.kali = 0; this.cine = { p: V(0, 0, 0), l: V(0, 0, 0), fov: 50, dim: 0, glow: 0 }; }
  mulai(pecah, usai) {
    const { me, boss, audio, world } = this;
    this.on = true; this.t = 0; this.laju = this.kali++ ? 1.3 : 1; this.pecah = pecah; this.usai = usai; this.lewat = 0; this.stop = 0; this.emit = 0;
    me.play('ulti'); me.ut = 0; world.cine = this.cine; document.body.classList.add('cine');
    boss.stop(); this.bx = boss.root.position.x; this.bz = boss.root.position.z;
    audio.duck(); audio.noise('bandpass', [180, 2600], 1.0 / this.laju, 0.3, { q: 1.6, attack: 0.6, lfo: 14, lfoDepth: 120 }); audio.tone([48, 110], 1.0 / this.laju, 0.45, { type: 'triangle', attack: 0.5 });
    for (let i = 0; i < 7; i++) audio.tone([240 + i * 45, 520 + i * 60], 0.09, 0.12, { at: (0.15 + i * 0.11) / this.laju });
  }
  batal() { if (!this.on) return; this.on = false; this.world.cine = null; this.ombak.set(0, 0, 1, 0); this.me.root.position.y = 0; document.body.classList.remove('cine'); }

  /** Menerima waktu nyata, mengembalikan laju waktu dunia (gerak lambat, jeda hantaman). */
  update(rdt) {
    if (!this.on) return 1;
    const { me, boss, world, ombak, audio } = this, fx = world.puffs, L = this.laju, m = me.root.position, b = boss.root.position;
    if (this.stop > 0) { this.stop -= rdt; return 0.04; } // jeda saat menghantam
    const slow = key(this.t, [[1.3, 1], [1.5, 0.45], [1.75, 0.8], [2.2, 0.8], [2.4, 0.5], [2.7, 0.5], [2.8, 1]]), dt = rdt * L * slow, t = this.t += dt; me.ut = t;
    const tiap = (n, f) => { if (this.lewat < n) { this.lewat = n; f(); } };
    // --- pemain dan ombak
    const maju = key(t, [[1.3, 0], [2.2, -1.5], [2.7, -2.1], [PECAH, -2.9]]), H = key(t, [[1.25, 0], [1.85, 3.0], [2.6, 3.9], [PECAH - 0.08, 3.7], [PECAH + 0.16, 0.8], [PECAH + 0.5, 0]]);
    ombak.set(z0 + maju - Math.max(0, t - PECAH) * 5.5, H, 3.4 + Math.max(0, t - PECAH) * 3, t);
    m.x *= 1 - Math.min(1, dt * 8); me.root.rotation.y = PI;
    if (t < PECAH) { m.y = key(t, [[1.0, 0], [1.5, 3.3], [1.85, 3.1], [2.6, 4.1], [PECAH, 4.0]]) + (t > 1.8 ? sin(t * 9) * 0.06 : 0); m.z = z0 + maju; }
    else { const k = clamp((t - PECAH) / 0.75); m.y = lerp(4.0, 0, k) + sin(k * PI) * 0.8; m.z = lerp(z0 - 2.9, z0, ease(k)); }
    // --- boss
    if (t < PECAH) { b.x += (0 - b.x) * Math.min(1, dt * 5); b.z += (zb - b.z) * Math.min(1, dt * 5); }
    else { const k = clamp((t - PECAH) / 0.6); b.z = zb - 2.3 * (1 - (1 - k) ** 2); b.y = sin(k * PI) * 1.5; }
    if (t > 1.7) tiap(1, () => { boss.play('melongo'); });
    if (t > 1.0 && this.lewat < 1 && !this.lompat) { this.lompat = true; world.shake = 0.3; audio.noise('bandpass', [400, 3200], 0.35, 0.4, { q: 1.2, attack: 0.05 }); audio.tone([90, 260], 0.3, 0.35, { type: 'triangle' }); audio.noise('lowpass', [300, 1500], 1.9 / L, 0.5, { pink: true, attack: 1.2 / L }); fx.burst(m, 0.1, 26, ['#d9c39a', '#efe0bd'], 5, { g: 0.4, drag: 3, s0: 0.3, s1: 1, a: 0.8, up: 0.2 }); }
    // --- partikel
    this.emit += dt * (t < 1 ? 60 + t * 90 : t < PECAH ? 110 : 0);
    while (this.emit > 1) {
      this.emit--; const col = KOPI[(random() * 4) | 0];
      if (t < 1) { const a = random() * 6.28, r = 2.1 - t * 0.9, q = random() * 0.5; fx.one(m.x + cos(a) * r, 0.1 + q, m.z + sin(a) * r, -sin(a) * 4 - cos(a) * 2.6, 2.6 + random(), cos(a) * 4 - sin(a) * 2.6, random() < 0.25 ? '#ffd27a' : col, { life: 0.6, g: 0, s0: 0.05, s1: 0.2 }); if (random() < 0.25) fx.one(m.x + (random() - 0.5) * 0.6, 1.5, m.z + (random() - 0.5) * 0.6, 0, 1.6, 0, '#fff6e4', { life: 0.8, g: 1, s0: 0.2, s1: 0.8, a: 0.4 }); }
      else if (t < 1.75) { const a = t * 26 + random(); fx.one(m.x + cos(a) * 0.6, m.y + 1.2, m.z + sin(a) * 0.6, cos(a) * 3.4, 1.5 - random() * 3, sin(a) * 3.4, col, { life: 0.7, g: -13, s0: 0.34, s1: 0.16, floor: true }); }
      else { const x = (random() - 0.5) * 6; fx.one(x, H * (0.95 - 0.02 * x * x), m.z - 1 - random(), (random() - 0.5) * 2, 1 + random() * 2.5, -2 - random() * 3, random() < 0.5 ? '#f6e2ba' : col, { life: 0.6, g: -9, s0: 0.2, s1: 0.08 }); }
    }
    if (t > PECAH) tiap(2, () => {
      this.stop = 0.13; world.shake = 0.95; this.kilat(); this.pecah(); b.y = 0.01; boss.play('terpental');
      audio.playImpact(1); audio.playImpact(1, 0.09); audio.playCrit(); audio.noise('lowpass', [5200, 260], 1.3, 0.6, { pink: true, attack: 0.004 }); audio.tone([110, 30], 0.8, 0.7);
      const q = { x: 0, z: zb };
      for (let i = 0; i < 130; i++) { const a = random() * 6.28, r = 2 + random() * 6; fx.one(q.x + cos(a) * 0.6, 0.6 + random() * 1.6, q.z + sin(a) * 0.6, cos(a) * r, 3 + random() * 8, sin(a) * r, random() < 0.2 ? '#f6e2ba' : KOPI[i % 4], { life: 0.9 + random() * 0.6, g: -14, s0: 0.2 + random() * 0.45, s1: 0.1, floor: true }); }
      for (let i = 0; i < 46; i++) { const a = i / 46 * 6.28; fx.one(q.x + cos(a), 0.2, q.z + sin(a), cos(a) * 11, 0.3, sin(a) * 11, '#fbe9c4', { life: 0.55, g: 0, drag: 3.2, s0: 0.3, s1: 0.9, a: 0.85 }); }
      this.genangan.tumpah(0, zb + 0.5, 3.9, 2.9, 5);
    });
    if (t > PECAH + 0.75) tiap(3, () => { world.shake = 0.25; audio.playImpact(0.6); fx.burst(m, 0.1, 20, ['#d9c39a', '#8d4e25'], 4, { g: 0.4, drag: 3, s0: 0.25, s1: 0.8, a: 0.8, up: 0.2 }); });
    if (t > PECAH && random() < dt * 22) fx.one((random() - 0.5) * 5, 0.2, zb + (random() - 0.5) * 4, 0, 0.9, 0, '#fff6e4', { life: 1.4, g: 0.2, s0: 0.25, s1: 1.1, a: 0.35 });
    // --- kamera
    const c = this.cine, s = BIDIKAN.find((q) => t < q[1]) ?? BIDIKAN[4], k = s === BIDIKAN[4] ? ease((t - s[0]) / 1.1) : clamp((t - s[0]) / (s[1] - s[0]));
    c.p.lerpVectors(s[2], s[3], k); c.l.lerpVectors(s[4], s[5], k); c.fov = lerp(s[6], s[7], k);
    if (t < 1) world.shake = Math.max(world.shake, t * 0.09);
    c.dim = key(t, [[0, 0], [0.35, 1], [PECAH - 0.02, 0.85], [PECAH + 0.05, 0.25], [AKHIR, 0]]); c.glow = key(t, [[0, 0], [0.9, 8], [1.4, 12], [1.8, 5], [2.7, 5], [PECAH, 36], [PECAH + 0.6, 0]]); c.gy = m.y + (t < PECAH ? 1.9 : 0); c.gz = t < PECAH ? m.z - 0.7 : zb + 1;
    if (t > AKHIR) { this.lompat = false; b.y = 0; m.set(0, 0, z0); me.stop(); this.batal(); this.genangan.kering(0.7); this.usai(); }
    return slow * L;
  }
}
