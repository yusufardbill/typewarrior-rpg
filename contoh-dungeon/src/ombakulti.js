// Adegan Banjir Kafein untuk ruangan mana pun: Mugsy menunggang ombak kopi. Dipakai duel boss Level 3 ke atas dan mode Tanpa Akhir.
import { clamp, ease, key, lerp } from './rig.js';
import { HERO } from './tokoh.js';
/** Satu frame. K: kamera adegan { p, l, fov, dim, glow, gy, gz }. tempat, rumah: letak pemain dan sasaran. */
export function ombakKopi(t, { me, ombak, world, tempat, rumah, K }) {
  const p = me.root.position, Z = tempat.z, akhir = rumah.z + 1.3, z = key(t, [[1, Z], [1.6, Z + 1.8], [2.2, Z + 0.9], [2.85, akhir]]); me.ut = t; me.root.rotation.y = Math.PI; p.x = lerp(tempat.x, 0, ease(t / 1.5));
  if (t < 2.85) { p.z = z; p.y = key(t, [[1, 0], [1.45, 3], [1.9, 3], [2.7, 3.6]]); } else { const k = clamp((t - 2.85) / 0.75); p.y = lerp(3.6, 0, k) + Math.sin(k * Math.PI) * 0.8; p.z = lerp(akhir, Z, k); } ombak.set(Math.min(z, Z + 2.1) - Math.max(0, t - 2.85) * 3, key(t, [[1.2, 0], [1.9, 2.9], [2.7, 3.4], [2.95, 0.6], [3.3, 0]]), 4.2, t);
  if (t < 1) { K.p.set(lerp(1.4, 0.9, t), 0.8, lerp(Z - 2.7, Z - 2.3, t)); K.l.set(p.x, 0.95, p.z); K.fov = 46; } else if (t < 2.85) { K.p.set(6.6, 2, lerp(Z - 1.7, Z - 2.7, (t - 1) / 1.85)); K.l.set(0, 2.2, z - 1.2); K.fov = 68; } else { K.p.set(5.2, 3, Z + 1.9); K.l.set(0, 1.3, Z - 3.2); K.fov = 62; }
  if (t < 2.8) for (let i = 0; i < 2; i++) { const a = Math.random() * 6.28; world.puffs.one(p.x + Math.cos(a), p.y + 0.6, p.z + Math.sin(a), -Math.sin(a) * 4, 2, Math.cos(a) * 4, HERO.warna[Math.floor(Math.random() * HERO.warna.length)], { life: 0.6, g: t < 1 ? 0 : -9, s0: 0.2, s1: 0.1 }); }
  K.dim = key(t, [[0, 0], [0.3, 0.8], [2.8, 0.7], [2.9, 0]]); K.glow = key(t, [[0, 0], [0.9, 8], [2.8, 6], [2.9, 40], [3.5, 0]]); K.gy = p.y + 1.9; K.gz = p.z - 0.7;
}
