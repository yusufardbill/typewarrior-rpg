// Level 4, Sarang Mesin. Yang dilatih: menahan diri. Hijau mengetik, merah berhenti.
import './layar.js';
import { ARENA, jalankanAlur, pilihBeda, V } from './alur.js';
import { buatBaris } from './baris.js';
import { buatDuel } from './duel.js';
import { buatKawanan } from './kawanan.js';
import { acak } from './dasar.js';
import { kataRank } from './rank.js';
import { L4 } from './kata4.js';
import { lerp } from './rig.js';
import { $, catat, kilas } from './ui.js';
import { Mesin } from './mesin.js';
import { Blendread, Skru } from './tokoh4.js';
const JUS = ['#a8cf5a', '#5f9a4a', '#eafcf0', '#d8493a'], ambil = (d, n) => { const h = []; while (h.length < n) { const w = acak(d); if (!h.includes(w)) h.push(w); } return h; };

await jalankanAlur({ Dunia: Mesin, model: ['skru', 'blendread'], SAVE: 'contoh_dungeon_level4', mulai: 'Lantainya bergetar...', selesai: 'Blendread mati mesin', lanjut: './level5.html',
  bangun({ D, world, me, audio, muat: [SK, BL], lewat, menang }) {
    const { G, after } = D, p = me.root.position, baris = buatBaris(D), lama = []; let helm = [];
    // ---------- Skru: kata pertama melepas helm, kata kedua mengalahkannya ----------
    const ekor = Array.from({ length: 4 }, () => { const s = new Skru(SK); s.root.visible = false; world.scene.add(s.root); return s; });
    const kawan = buatKawanan(D, { ekor, darat: true, tinggi: 2.05, skala: () => 1.05, sela: 4.3, dmg: 7, suara: 'kecoa', warna: ['#e8a62c', '#c3ccc9', '#ffdf7a', '#8a969a'],
      pilih(n, ke) { const d = L4.keroco, tingkat = Object.values(d).filter((x) => x.every((w) => kataRank(d, G.rank).includes(w))); helm = kawan.A.rencana[ke - 1].helm; return pilihBeda(n, (i) => { const x = acak(tingkat), a = acak(x), b = acak(x); return [i < helm && a !== b ? [a, b] : [a]]; }, lama); },
      mulai(b) { b.helm = b.awal > 1; }, tahap(b) { b.helm = false; const q = b.root.position; audio.tone([1500, 700], 0.18, 0.2, { type: 'triangle' }); world.puffs.burst(q, 1.7, 8, ['#e8a62c', '#ffdf7a'], 4, { s0: 0.3, s1: 0.1, g: -9, up: 1.6 }); } });
    // ---------- ban berjalan ----------
    const HENTI = [-0.6, -5.0, -8.6, -13.3]; let maju = 0, tz = 0; world.hentak = () => { if (G.mode === 'ban') audio.playImpact(0.35); };
    D.mode.ban = { tutup: () => { baris.tutup(); world.tanda = ''; }, aktif: baris.aktif, ketik: baris.ketik, cegah: baris.cegah, update(dt) { baris.update(dt); world.ikuti(p); const k = 1 - Math.exp(-9 * dt), z0 = p.z; p.x += (0 - p.x) * k; p.z += (tz - p.z) * k; p.y = Math.min(0.32, Math.abs(p.z - tz) * 0.9); me.root.rotation.y = Math.PI; if (z0 - p.z > 0.02 && Math.random() < dt * 14) audio.playFootstep(0.4); if (!baris.B.jalan && Math.abs(p.z - tz) < 0.06) { p.y = 0; world.tanda = ''; world.arahkan(null); lewat(); audio.playVictory(); catat('Lolos! Bannya berhenti.', 2000); } } };
    function rintangan() { D.masuk('ban'); world.mode = 'kawanan'; world.yaw = world.pitch = 0; maju = 0; tz = HENTI[0]; catat('Hijau: ketik. Merah: lepas tangan dari keyboard!', 3000);
      const setrum = (n) => { D.luka(n); world.percik(p, 0.4, 12); me.play('kena'); }; baris.mulai({ teks: ambil(kataRank(L4.ban, G.rank), 3), lampu: true, ganti: (s) => { world.tanda = s; }, huruf(k, f) { tz = lerp(HENTI[k], HENTI[k + 1], f); }, typo: () => setrum(4), merah() { setrum(4); catat('Merah! Tunggu hijau.', 900); }, usai() { world.tanda = 'hijau'; } }); }
    // ---------- Blendread ----------
    const foe = new Blendread(BL), q = foe.root.position; let mt = 0, awalP = null;
    const siram = (n) => world.puffs.throw(q, 2.6, p, 0.8, n, JUS, 0.3, 0.3, 1.1);
    const duel = buatDuel(D, { foe, ...ARENA, hp: (r) => Math.round(r.bossHp * 1.2 / 10) * 10, warna: JUS, suara: (x) => audio.playEnemyAttack('blender', x, duel.B.fase ? 2 : 1),
      serang: {
        ciprat: { teks: 'Cipratan', lama: 1.15, dmg: 10, ancang: 'ancang', act: 'ciprat', kena: 0.32, lepas: () => siram(26) },
        sedot: { teks: 'Disedot! Selesaikan 1 kata', lama: 4.2, dmg: 16, tangkis: true, ancang: 'hirup', act: 'gigit', kena: 0.16, tiap(k, dt) { p.z -= dt * 11 * k; for (let i = 0; i < 2; i++) if (Math.random() < dt * 30) { const a = Math.random() * 6.28, r = 2 + Math.random() * 2; world.puffs.one(q.x + Math.cos(a) * r, 0.4 + Math.random() * 2, q.z + 1 + Math.abs(Math.sin(a)) * r, -Math.cos(a) * r * 2, 0.6, -Math.abs(Math.sin(a)) * r * 2, '#eafcf0', { life: 0.45, g: 0, s0: 0.12, s1: 0.03, a: 0.8 }); } } },
        pulsa: { teks: 'Pulsa! Selesaikan 1 kata', lama: 3.7, tangkis: true, ancang: 'isi', act: 'pulsa', kena: 0.2, efek() { for (let i = 0; i < 3; i++) after(i * 0.26, () => { if (G.mode !== 'duel') return; world.shake = 0.34; audio.playImpact(0.8); world.puffs.burst(q, 0.1, 16, JUS, 7, { s0: 0.25, s1: 0.5, g: -3, up: 0.3, life: 0.5 }); D.luka(5); }); } } },
      urutan: [['ciprat', 'sedot', 'ciprat', 'pulsa'], ['pulsa', 'ciprat', 'sedot', 'ciprat', 'pulsa', 'ciprat']], balas: [['ciprat', 5, 0.24], ['gigit', 7, 0.2]],
      masuk: { lama: 4.6, awal() { foe.terbuka = false; catat('Lampunya jadi merah semua...', 1400); world.tanda = 'merah'; }, tiap(t, dt, B) { if (t > 1.2 && !foe.root.visible) { foe.root.visible = true; foe.first = true; foe.play('muncul'); } if (t > 1.7 && !B.kena) { B.kena = true; world.shake = 0.7; audio.playImpact(1); world.puffs.burst(q, 0.1, 30, ['#c9c0b0', '#8a8078'], 5, { s0: 0.3, s1: 0.7, g: -1, up: 0.3, life: 0.8 }); kilas($('nameBoss'), 2100); } if (t > 2.6 && t < 2.8 && foe.act !== 'raung') { foe.play('raung'); audio.playEnemyAttack('blender', true, 2); } if (t > 4.4) world.tanda = ''; } },
      momen: {
        mulai() { mt = 0; awalP = p.clone(); foe.play('ngamuk'); audio.duck(); audio.playEnemyAttack('blender', true, 2); world.arahkan(V(2.3, 3.1, -28.6), V(-0.7, 1.1, -36.6), 56, 3); catat('Pisaunya berputar penuh! Ketik hanya saat hijau.', 2800); },
        aktif: () => baris.aktif(), ketik: (r) => baris.ketik(r), tambah: baris.tambah, tutup() { baris.tutup(); world.tanda = ''; },
        update(dt) {
          const lalu = mt; mt += dt; const e = 1 - Math.exp(-5 * dt); p.x += (ARENA.tempat.x - p.x) * e; p.z += (ARENA.tempat.z + 0.6 - p.z) * e; q.lerp(ARENA.rumah, e); me.root.rotation.y = Math.PI; foe.root.rotation.y = Math.atan2(p.x - q.x, p.z - q.z);
          if (mt < 90) { if (foe.act !== 'ngamuk' && foe.act !== 'gigit' && foe.act !== 'kena') foe.play('ngamuk'); if (Math.random() < dt * 18) { const a = Math.random() * 6.28; world.puffs.one(q.x, 3, q.z, Math.cos(a) * 4, 2.5, Math.sin(a) * 4, acak(JUS), { life: 0.7, g: -8, s0: 0.2, s1: 0.08 }); }
            if (lalu <= 1.8 && mt > 1.8) baris.mulai({ teks: ambil(kataRank(L4.ban, G.rank), 2), lampu: true, lama: 26, ganti: (s) => { world.tanda = s; }, typo() { siram(12); D.luka(4); }, merah() { siram(20); D.luka(4); if (G.mode === 'duel') catat('Merah! Lepas tangan.', 900); }, satu() { foe.play('kena'); audio.playCrit(); world.shake = 0.3; }, habis() { foe.play('gigit'); siram(30); after(0.3, () => { if (G.mode === 'duel' && duel.B.s === 'momen') { world.shake = 0.5; D.luka(12); } }); },
              usai() { mt = 100; D.tele(''); world.tanda = 'hijau'; foe.terbuka = true; foe.play('kena'); audio.playCrit(); audio.playImpact(1); world.shake = 0.6; world.puffs.burst(q, 3, 70, JUS, 7, { s0: 0.32, s1: 0.1, g: -9, up: 1.8, life: 1 }); } });
            else if (mt > 1.8) { baris.update(dt); if (mt < 90 && G.mode === 'duel') D.tele('Hampir menyembur!', baris.B.tekan, q, 3.4); }
          } else if (mt > 101.1) { world.tanda = ''; duel.momenSelesai('Tutupnya copot! Hajar sekarang!'); }
        } },
      menang: () => menang('Mesinnya diam. Ada wangi lumut dari bawah.') });
    return { gelombang: [[{ n: 2, helm: 1 }, { n: 3, helm: 1 }], [{ n: 3, helm: 1 }], [{ n: 3, helm: 1 }, { n: 3, helm: 2 }]], pesan: ['Jalannya terputus. Naik ban berjalan!', 'Aman. Ada kompor di kanan.', 'Pintu terbuka. Ada yang berdengung di dalam.'], kawan, duel, baris, foe, rintangan, reset() { baris.tutup(); world.tanda = ''; foe.terbuka = false; p.y = 0; } };
  } });
