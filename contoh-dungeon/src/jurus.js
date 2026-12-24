// Tiga jurus Mugsy (sabet, tembak, tendang) beserta efeknya. Dipakai Level 1 dan Level 2.
import { Sapuan, Semburan } from './kopi.js';
import { buatJurusKipli } from './angin.js';
import { buatJurusPulen } from './nasi.js';
import { HERO } from './tokoh.js';
const KOPI = ['#4a2414', '#6b3518', '#8d4e25', '#c98a4e'];

export function buatJurus({ world, me, audio, after, G }) {
  if (HERO.id === 'kipli') return buatJurusKipli({ world, me, audio, after });
  if (HERO.id === 'pulen') return buatJurusPulen({ world, me, audio, after, G });
  const sapuan = new Sapuan(world.scene), semburan = new Semburan(world.scene);
  function kilau(q, y, k = 1) { const z = q.z + 0.7; for (let i = 0; i < 9; i++) { const a = Math.random() * 6.28, r = (3 + Math.random() * 4) * k; world.puffs.one(q.x, y, z, Math.cos(a) * r, Math.sin(a) * r, Math.random() * 2, i % 2 ? '#ffd866' : '#fff8e6', { life: 0.28, g: 0, drag: 3, s0: 0.24 * k, s1: 0.03 }); } }
  /** Gerak + efek satu jurus ke titik q. dekat: jarak berhenti di depan sasaran. kena() dipanggil saat hantaman. */
  function jurus(slot, q, ty, dekat, at, kena) {
    const p = me.root.position, arah = Math.atan2(q.x - p.x, q.z - p.z), sx = Math.sin(arah), sz = Math.cos(arah), d = Math.hypot(q.x - p.x, q.z - p.z);
    me.root.rotation.y = arah; me.jarak = Math.max(0.4, d - dekat); me.play(['sabet', 'tembak', 'tendang'][slot]);
    const mx = p.x + sx * me.jarak, mz = p.z + sz * me.jarak;
    if (slot === 0) {
      audio.playSignature('sendok', 0, 2); audio.noise('bandpass', [700, 3400], 0.16, 0.3, { q: 1.5, at: 0.14, attack: 0.05 }); audio.noise('bandpass', [900, 4200], 0.2, 0.3, { q: 1.5, at: 0.34, attack: 0.05 });
      after(0.2, () => sapuan.tebas(mx + sx * 0.3, 1.15, mz + sz * 0.3, arah, 1.25, 1.9)); after(0.38, () => sapuan.tebas(mx, 0.95, mz, arah, -0.18, 2.1));
      after(0.27, () => kilau(q, ty)); after(0.46, () => kilau(q, ty + 0.3));
    } else if (slot === 1) {
      audio.playSignature('mug', 1, 3); after(0.28, () => semburan.mulai({ x: p.x + sx * 1.15, y: 1.0, z: p.z + sz * 1.15 }, { x: q.x, y: ty, z: q.z }));
      for (const t of [0.3, 0.42, 0.54]) after(t, () => { world.shake = Math.max(world.shake, 0.1); const a = { x: p.x + sx * 0.8, z: p.z + sz * 0.8 }; world.puffs.throw(a, 1.25, q, ty, 22, [...KOPI, '#fff1d8'], 0.2, 0.26, 0.45); world.puffs.burst(a, 1.3, 5, ['#fff6e4'], 1.6, { g: 1, s0: 0.2, s1: 0.7, a: 0.5 }); });
    } else if (slot === 2) {
      audio.noise('bandpass', [300, 2200], 0.26, 0.34, { q: 1.3, at: 0.12, attack: 0.12 }); world.puffs.burst(p, 0.1, 8, ['#dcc79d'], 2.5, { g: 0.3, s0: 0.2, s1: 0.7, a: 0.7 });
      after(0.37, () => { kilau(q, ty + 0.2, 1.7); audio.playImpact(0.9); G.jeda = 0.07; for (let i = 0; i < 22; i++) { const a = i / 22 * 6.28; world.puffs.one(q.x - sx * 0.6, ty + 0.2, q.z - sz * 0.6, Math.cos(a) * 7 * sz, Math.sin(a) * 7, -Math.cos(a) * 7 * sx, '#fbe9c4', { life: 0.32, g: 0, drag: 4, s0: 0.26, s1: 0.06 }); } });
    }
    after(at, kena);
  }
  return { jurus, kilau, update(dt) { sapuan.update(dt); semburan.update(dt); } };
}
