// Alur Level 4 dan 5, memakai kerangka ruangan yang sama: kompor -> keroco -> rintangan -> keroco -> kompor -> keroco -> kompor -> boss.
import * as THREE from 'three';
import { AudioEngine } from '../../perabot-kombat-3d/src/game/audio.js';
import { loadModel } from './look.js';
import { buatHero, modelHero } from './pemain.js';
import { Ombak } from './kopi.js';
import { $, catat } from './ui.js';
import { buatDasar } from './dasar.js';
export const V = (x, y, z) => new THREE.Vector3(x, y, z), PINTU = [[0, 1.18], [-13, 1.18], [-26, 1.18], [-39.9, 1.35]], LUBANG = { minX: -8, maxX: 8, minZ: -12.4, maxZ: -1.25 };
export const ARENA = { rumah: V(0.1, 0, -36.3), tempat: V(-0.75, 0, -32.1), cam: [V(1.7, 2.95, -29.1), V(-0.3, 0.72, -35.8)] };

/** o: { Dunia, SAVE, mulai, selesai, lanjut, bangun({ D, world, me, audio, muat }) -> { gelombang: [[..],[..],[..]], pesan: [..], kawan, duel, rintangan(), reset(cp) } } */
export async function jalankanAlur(o) {
  const world = new o.Dunia($('scene')), audio = new AudioEngine(), [H, K, ...muat] = await Promise.all([modelHero(), ...['kompor', ...o.model].map(loadModel)]); await world.load(); world.lubang = LUBANG;
  const me = buatHero(H), sudah = { lawan: [false, false, false], rintangan: false, boss: false }; let ingat = -9, L = null;
  const perang = (i, lalu) => L.kawan.mulai(L.gelombang[i], () => { sudah.lawan[i] = true; catat(L.pesan[i], 2600); lalu?.(); });
  const D = buatDasar({ world, me, audio, SAVE: o.SAVE, modelKompor: K, ombak: new Ombak(world.scene), mulai: o.mulai, selesai: o.selesai, lanjut: o.lanjut,
    kompor: [{ x: -2.7, z: 7.4, bangun: [-1.2, 7.2], boleh: () => true }, { x: 2.4, z: -19.4, bangun: [1, -19.2], boleh: () => sudah.lawan[1] }, { x: -4.2, z: -28.2, bangun: [-3, -28.9], boleh: () => sudah.lawan[2], penuh: true }],
    reset(cp) { sudah.lawan = [cp >= 1, cp >= 1, cp >= 2]; sudah.rintangan = cp >= 1; sudah.boss = false; L.kawan.reset(); L.duel.reset(); L.reset(cp); world.door(0, cp >= 1); world.door(1, cp >= 1); world.door(2, cp >= 2); world.door(3, false); },
    langkah(q) {
      const s = sudah, w = s.lawan;
      if (!w[0] && q.z < 4.6) perang(0, () => world.door(0, true)); else if (w[0] && !s.rintangan && q.z < -0.5) L.rintangan();
      else if (s.rintangan && !w[1] && q.z < -15.4) perang(1); else if (w[1] && !w[2] && q.z < -21.4) perang(2, () => world.door(2, true));
      else if (w[2] && !s.boss && D.kompor[2].lit && q.z < -27.9 && Math.hypot(q.x + 4.2, q.z + 28.2) > 2.6) { world.door(2, false); L.duel.mulai(); }
      else if (w[2] && !s.boss && !D.kompor[2].lit && q.z < -30 && D.G.t - ingat > 5) { ingat = D.G.t; catat('Nyalakan dulu kompor di kiri pintu.', 2400); }
      else if (s.boss && q.z < -39.6) D.tamat();
    } });
  L = o.bangun({ D, world, me, audio, muat, sudah, lewat() { sudah.rintangan = true; world.door(1, true); me.stop(); world.mode = 'jalan'; world.yaw = 0; D.G.mode = null; }, menang(t) { sudah.boss = true; world.door(2, true); world.door(3, true); D.simpan(2); catat(t, 3000); } });
  D.jalankan(); if (import.meta.env.DEV) window.__c = { D, G: D.G, T: D.T, sudah, world, me, ...L };
}
/** n ekor, masing-masing beberapa kata; semua huruf awal yang bisa tampil bersamaan berbeda. calon(i): daftar pilihan (string[]) untuk ekor ke-i. */
export function pilihBeda(n, calon, lama, rnd = Math.random) {
  let h = []; for (let coba = 0; coba < 400; coba++) { h = []; for (let i = 0; i < n; i++) { const c = calon(i); h.push(c[Math.floor(rnd() * c.length)]); } const milik = h.map((k) => new Set(k.map((w) => w[0]))), rata = h.flat(); if (new Set(rata).size === rata.length && (coba > 200 || rata.every((w) => !lama.includes(w))) && milik.every((a, i) => milik.every((b, j) => i >= j || [...a].every((x) => !b.has(x))))) break; }
  lama.push(...h.flat()); if (lama.length > 24) lama.splice(0, lama.length - 24); return h;
}
