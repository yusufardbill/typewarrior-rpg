// Level 5, Kebun Lumut (level istirahat). Yang dilatih: imbuhan. Kata dasar tumbuh menjadi kata berimbuhan.
import * as THREE from 'three';
import { ARENA, jalankanAlur, pilihBeda, V } from './alur.js';
import { buatBaris } from './baris.js';
import { buatDuel } from './duel.js';
import { buatKawanan } from './kawanan.js';
import { buatLompat } from './lompat.js';
import { acak } from './dasar.js';
import { SKILL } from './kartu.js';
import { kataRank } from './rank.js';
import { L5 } from './kata5.js';
import { $, catat, kilas } from './ui.js';
import { Kebun } from './kebun.js';
import { Shroomi, Siputra } from './tokoh5.js';
const DAUN = ['#a9c95e', '#5f9a4c', '#ffe9a0', '#8fe0c4'], TEH = ['#7cc4bc', '#fdf0cf', '#a9c95e', '#c9553f'], TUMBUH = [L5.duel.sabet, L5.duel.tembak, L5.duel.tendang], semua = new Set(TUMBUH.flat());
/** Batas panjang kata yang sudah tumbuh, menurut rank. */
const BATAS = { suam: [0, 9], hangat: [0, 11], panas: [0, 14], mendidih: [8, 14] };

await jalankanAlur({ Dunia: Kebun, model: ['shroomi', 'siputra'], SAVE: 'contoh_dungeon_level5', mulai: 'Udaranya sejuk. Dengar, ada air menetes.', selesai: 'Siputra tidur lagi', lanjut: './index.html',
  bangun({ D, world, me, audio, muat: [SH, SI], lewat, menang }) {
    const { G, after } = D, p = me.root.position, baris = buatBaris(D), lama = [];
    // ---------- Shroomi ----------
    const ekor = Array.from({ length: 4 }, () => { const s = new Shroomi(SH); s.root.visible = false; world.scene.add(s.root); return s; });
    const kawan = buatKawanan(D, { ekor, darat: true, tinggi: 1.75, skala: (b) => (b.sisa?.length ? 0.95 : 1.4), sela: 4.2, dmg: 7, suara: 'spons', warna: ['#ff9a5e', '#fff6dc', '#c8472f', '#a9c95e'],
      pilih(n) { const [a, b] = BATAS[G.rank.id], K = Object.values(L5.keroco).map((x) => x.filter((w) => w[1].length >= a && w[1].length <= b)).filter((x) => x.length > 1); return pilihBeda(n, () => acak(K), lama); },
      tahap(b) { const q = b.root.position; audio.tone([260, 720], 0.24, 0.2, { type: 'triangle' }); world.puffs.burst(q, 0.8, 16, DAUN, 3, { s0: 0.2, s1: 0.05, g: 0.6, life: 0.9 }); if (!kawan.tahu) { kawan.tahu = true; catat('Katanya tumbuh! Ketik lagi.', 1800); } } });
    // ---------- payung jamur ----------
    const lompat = buatLompat(D, { kata: () => kataRank(L5.payung, G.rank), usai() { lewat(); audio.playVictory(); catat('Sampai di seberang.', 1800); } });
    // ---------- Siputra ----------
    const foe = new Siputra(SI), q = foe.root.position, DINDING = V(3.7, 3.7, -38.9), akar = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05, 0.09, 1, 7), new THREE.MeshToonMaterial({ color: '#7a9a4c' }), 5); akar.visible = false; akar.frustumCulled = false; world.scene.add(akar); let mt = 0, ty = 0, jatuh = 0;
    const cairan = (n) => world.puffs.throw(q, 1.6, p, 0.6, n, ['#c9e8a0', '#eafcd0', '#a9c95e'], 0.34, 0.3, 0.9), sembunyi = () => duel.B.s === 'sembunyi' && duel.B.t < 4.5;
    const duel = buatDuel(D, { foe, ...ARENA, hp: (r) => Math.round(r.bossHp * 1.1 / 10) * 10, warna: TEH, suara: (x) => audio.playEnemyAttack('spons', x),
      // separuh kartu memakai kata berimbuhan; selalu ada minimal satu di antara tiga serangan
      kata(i, lain, B) { if (i > 2) return null; const perlu = i === 2 && !lain.slice(0, 2).some((w) => semua.has(w)), d = (perlu || Math.random() < 0.5 ? TUMBUH[i] : SKILL[i].words).filter((w) => w !== B.hand[i] && lain.every((x) => !x || x[0] !== w[0])); return d.length ? acak(d) : null; },
      tandai(v, w) { v.box.classList.toggle('tumbuh', semua.has(w)); }, kali: (i, w) => (sembunyi() && i < 3 && !semua.has(w) ? 0.5 : 1),
      serang: {
        lendir: { teks: 'Lendir', lama: 1.25, dmg: 8, ancang: 'ancang', act: 'lendir', kena: 0.36, lepas: () => cairan(24) },
        gulung: { teks: 'Selesaikan 1 kata: TANGKIS!', lama: 4.2, dmg: 14, tangkis: true, ancang: 'gulung', act: 'tabrak', kena: 0.26, maju: true },
        sembunyi: { lama: 0.1, act: 'sembunyi', kena: 0.3, pulih: 5, efek: () => catat('Dia sembunyi! Kartu hijau tetap tembus.', 2200) } },
      urutan: [['lendir', 'gulung', 'sembunyi', 'lendir', 'gulung'], ['sembunyi', 'gulung', 'lendir', 'lendir', 'gulung']], balas: [['lendir', 5, 0.26], ['tabrak', 6, 0.26]],
      masuk: { lama: 5, awal() { catat('Teko itu... barusan bergerak?', 1600); }, tiap(t, dt, B) { if (t > 1.2 && !foe.root.visible) { foe.root.visible = true; foe.first = true; foe.play('muncul'); } if (t > 2.05 && !B.kena) { B.kena = true; world.shake = 0.4; audio.playImpact(0.8); world.puffs.burst(q, 0.2, 26, DAUN, 4, { s0: 0.25, s1: 0.06 }); kilas($('nameBoss'), 2200); } if (t > 3 && t < 3.2 && foe.act !== 'raung') { foe.play('raung'); audio.playEnemyAttack('spons', true); } } },
      momen: {
        mulai() { mt = 0; ty = DINDING.y; world.arahkan(V(-0.2, 2.6, -31.0), V(1.7, 1.9, -38.6), 60, 3); catat('Dia naik ke dinding! Tarik turun dengan akar.', 2600); },
        aktif: () => baris.aktif(), ketik: (r) => baris.ketik(r), tutup() { baris.tutup(); akar.visible = false; },
        update(dt) {
          const lalu = mt; mt += dt; const e = 1 - Math.exp(-5 * dt); p.x += (0.3 - p.x) * e; p.z += (-34.4 - p.z) * e; me.root.rotation.y = Math.atan2(q.x - p.x, q.z - p.z);
          if (lalu <= 0.5 && mt > 0.5) { world.puffs.burst(q, 0.8, 26, DAUN, 4, { s0: 0.3, s1: 0.08 }); q.set(DINDING.x, 0.8, DINDING.z); foe.first = true; foe.root.rotation.set(Math.PI / 2, Math.PI, 0); foe.play('panjat'); } if (mt > 0.5 && mt < 90) { q.y += (ty - q.y) * (1 - Math.exp(-3 * dt)); if (foe.act !== 'panjat' && foe.act !== 'lendir' && foe.act !== 'kena') foe.play('panjat'); }
          akar.visible = mt > 1.9 && mt < 90; if (akar.visible) { const M = new THREE.Matrix4(), o = new THREE.Object3D(); for (let i = 0; i < 5; i++) { const a = V(q.x - 1.6 + i * 0.8, 0, q.z + 0.5), b = V(q.x - 0.5 + i * 0.25, Math.max(0.6, q.y - 0.6), q.z + 0.4); o.position.copy(a).add(b).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); o.scale.set(1.3, a.distanceTo(b), 1.3); o.updateMatrix(); akar.setMatrixAt(i, M.copy(o.matrix)); } akar.instanceMatrix.needsUpdate = true; }
          if (mt < 90) {
            if (lalu <= 1.9 && mt > 1.9) { const n = { suam: 1, hangat: 2, panas: 2, mendidih: 3 }[G.rank.id], h = []; while (h.length < n) { const x = acak(L5.rantai); if (!h.includes(x)) h.push(x); } const t = h.flat();
              baris.mulai({ teks: t, lama: 15, nama: (k) => ['Kata dasar', 'Tumbuh', 'Tumbuh lagi'][k % 3], typo() { cairan(10); D.luka(4); }, satu(k) { ty = DINDING.y - (DINDING.y - 1) * (k + 1) / t.length; foe.play('kena'); audio.playImpact(0.6); world.shake = 0.2; world.puffs.burst({ x: q.x, z: q.z + 0.8 }, q.y, 16, DAUN, 3, { s0: 0.2, s1: 0.05 }); }, habis() { foe.play('lendir'); cairan(26); after(0.35, () => { if (G.mode === 'duel' && duel.B.s === 'momen') { world.shake = 0.35; D.luka(10); } }); },
                usai() { mt = 100; jatuh = q.y; D.tele(''); audio.playCrit(); } }); }
            else if (mt > 1.9) { baris.update(dt); if (mt < 90 && G.mode === 'duel') D.tele('Siap meludah', baris.B.tekan, { x: q.x, y: q.y, z: q.z }, 2.6); }
          } else { q.y = Math.max(0, jatuh - (mt - 100) ** 2 * 14); if (mt > 100.5 && lalu <= 100.5) { world.shake = 0.6; audio.playImpact(1); world.puffs.burst(q, 0.3, 40, DAUN, 5, { s0: 0.3, s1: 0.08 }); foe.root.rotation.set(0, 0, 0); } if (mt > 101.2) duel.momenSelesai('Jatuh! Dia pusing. Hajar sekarang!'); }
        } },
      menang: () => menang('Siputra tertidur pulas. Jalan turun terbuka.') });
    return { gelombang: [[{ n: 2 }, { n: 2 }], [{ n: 3 }], [{ n: 2 }, { n: 3 }]], pesan: ['Ada jurang. Payung jamurnya bisa dipijak.', 'Tenang lagi. Ada kompor di kanan.', 'Pintu akar terbuka.'], kawan, duel, baris, lompat, foe, rintangan: lompat.mulai, reset() { baris.tutup(); lompat.tutup(); akar.visible = false; foe.root.rotation.set(0, 0, 0); } };
  } });
