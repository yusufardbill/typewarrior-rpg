// Boss singkat di mode Tanpa Akhir: datang sendirian setiap 10 gelombang, satu kata sekali pukul, dan satu serangan besar yang ditangkis dengan menyelesaikan kata.
import * as THREE from 'three';
import { ChroachOne } from './actors.js';
import { Sporge } from './sporge.js';
import { Voltangle } from './tokoh3.js';
import { Blendread } from './tokoh4.js';
import { Siputra } from './tokoh5.js';
import { loadModel } from './look.js';
import { clamp } from './rig.js';
import { HERO } from './tokoh.js';
import { $, catat, kilas, pop, teksView } from './ui.js';
import { bosKe, HP_KATA, kataBos, lukaBos, TANGKIS, ULTI_BOS, waktuTangkis } from './aturanakhir.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// serang, balas: [gerak, detik saat kena, jarak berhenti dari pemain (0 = tetap di tempat)]
const BOS = {
  chroachone: { buat: (m) => new ChroachOne(m), nama: ['ChroachOne', 'Sepatunya baru. Jangan diinjak.'], suara: 'kecoa', jatuh: true, muncul: 'mendarat', gaya: 'ejek', ancang: 'ancangTendang', serang: ['tendang', 0.13, 3.6], balas: ['sentil', 0.36, 2.6], kalah: 'tumbang', warna: ['#8a4a26', '#c9803f', '#f3d9a4', '#c8472f'] },
  sporge: { buat: (m) => new Sporge(m), nama: ['Sporge', 'Semua yang tumpah, dia simpan.'], suara: 'spons', muncul: 'muncul', gaya: 'raung', ancang: 'ancang', serang: ['banting', 0.44, 2.3], balas: ['tampar', 0.24, 2.1], kalah: 'kempis', warna: ['#8fd0d8', '#e8f6f2', '#d8b04a', '#5a9a86'] },
  voltangle: { buat: (m) => new Voltangle(m), nama: ['Voltangle', 'Tidak pernah digulung dengan benar.'], suara: 'kabel', muncul: 'muncul', gaya: 'raung', ancang: 'isi', serang: ['sengat', 0.12, 0], balas: ['cambuk', 0.15, 2.4], kalah: 'kempis', petir: true, warna: ['#ffe08a', '#bfeaff', '#ffffff', '#4a4458'] },
  blendread: { buat: (m) => new Blendread(m), nama: ['Blendread', 'Tombolnya macet di angka paling tinggi.'], suara: 'blender', muncul: 'muncul', gaya: 'raung', ancang: 'hirup', serang: ['gigit', 0.16, 2.3], balas: ['ciprat', 0.24, 2.4], kalah: 'kempis', warna: ['#a8cf5a', '#5f9a4a', '#eafcf0', '#d8493a'] },
  siputra: { buat: (m) => new Siputra(m), nama: ['Siputra', 'Rumahnya teko, jalannya pelan, dendamnya awet.'], suara: 'spons', muncul: 'muncul', gaya: 'raung', ancang: 'gulung', serang: ['tabrak', 0.26, 2.2], balas: ['lendir', 0.26, 2.6], kalah: 'kempis', warna: ['#7cc4bc', '#fdf0cf', '#a9c95e', '#c9553f'] },
};

/** c: { tempat, rumah, emas: () => kata emas yang terpasang, kartuEmas, pilihKata(n, ke, hurufTerlarang), dapat(slot, posisi): skor satu kata, ulti(), pasangEmas(), menang(n) } */
export function buatBos(D, c) {
  const { G, T, world, me, audio, after, efek } = D, p = me.root.position, siap = {}, B = { s: '', t: 0, n: 0, id: '', hp: 0, max: 1, ke: 0, lama: 0, tunggu: 0, kena: false, kata: '', jurus: 0 }, CAM = [V(1.7, 2.95, c.tempat.z + 3.9), V(-0.3, 0.95, c.tempat.z - 2.9)];
  let foe = null, X = null, q = null;
  const kartu = (() => { const d = document.createElement('div'); d.className = 'card'; const v = teksView(d), k = document.createElement('small'), a = document.createElement('b'); k.append(a); d.append(k); $('handBoss').append(d); v.judul = a; return v; })();
  const go = (s) => { B.s = s; B.t = 0; B.kena = false; }, ui = (on) => { $('handBoss').hidden = !on; $('handBoss').classList.toggle('on', on); $('bossBox').hidden = !on; }, bar = () => { $('bossHp').style.transform = `scaleX(${clamp(B.hp / B.max)})`; }, suara = (x) => audio.playEnemyAttack(X.suara, x);
  const judul = (tangkis) => { kartu.judul.textContent = tangkis ? 'TANGKIS! Selesaikan kata ini' : `Pukul ${X.nama[0]}`; kartu.box.classList.toggle('uap', tangkis); };
  /** Unduh boss untuk gelombang n selagi pemain masih melawan keroco. */
  function muat(n) { const id = bosKe(n); return siap[id] ??= loadModel(id).then((m) => { const f = BOS[id].buat(m); f.root.visible = false; world.scene.add(f.root); siap[id].foe = f; }).catch(() => { delete siap[id]; }); }
  const ada = (n) => !!siap[bosKe(n)]?.foe;
  function kataBaru() { B.kata = c.pilihKata(B.n, B.ke++, c.emas()?.[0]); T.ganti(0, B.kata); kartu.set(B.kata); }
  function mulai(n) {
    B.id = bosKe(n); foe = siap[B.id].foe; X = BOS[B.id]; q = foe.root.position; D.masuk('bos'); Object.assign(B, { n, ke: 0, max: kataBos(n) * HP_KATA, jurus: 0, kata: '' }); B.hp = B.max; T.atur(['', '']); T.pindah = false; go('masuk'); q.copy(c.rumah); foe.root.rotation.y = 0; foe.stop(); foe.first = true; foe.root.visible = true; if (X.jatuh) q.y = 6; else foe.play(X.muncul);
    $('bossNama').textContent = X.nama[0]; bar(); world.arahkan(...CAM, 56, 3.5); audio.setBgm('boss'); audio.playCombatIntro(); $('name').children[0].textContent = X.nama[0]; $('name').children[1].textContent = X.nama[1]; kilas($('name'), 2600);
  }
  function istirahat() { go('tunggu'); judul(false); B.tunggu = 2.2 + Math.random() * 0.8; }
  const main = () => G.mode === 'bos' && B.s && !['masuk', 'kalah'].includes(B.s);
  /** HP boss dihitung dalam kata: satu kata biasa = HP_KATA. */
  function pukul(d) { if (['', 'masuk', 'kalah'].includes(B.s)) return; B.hp = Math.max(0, B.hp - d); foe.flash(); bar(); if (B.hp <= 0) kalah(); }
  function kalah() { D.tele(''); T.atur(['', '']); ui(false); $('goldBoss').classList.remove('on'); go('kalah'); foe.play(X.kalah); audio.playEnemyDefeated(); audio.playVictory(); world.shake = 0.5; world.puffs.burst(q, 1.5, 70, X.warna, 6, { s0: 0.26, s1: 0.08, g: -8, up: 1.4, life: 1 }); if (G.mode === 'bos') me.play('senang'); }
  function ketik(r) {
    if (r.type === 'typo') { if (B.s === 'ancang') B.t = Math.max(B.t, B.lama); else if (B.s === 'tunggu') { go('balas'); foe.play(X.balas[0]); suara(false); } return; }
    if (r.type !== 'complete') return; const bersih = !T.salah[r.slot]; c.dapat(r.slot, r.slot ? p : q); if (r.slot) { c.ulti(); return; }
    const tangkis = B.s === 'ancang' && B.t < B.lama, J = B.jurus++ % 3, d = HP_KATA * D.sifat.kali() + (tangkis ? TANGKIS : 0), ke = B.n; D.addXp(3 + (bersih ? 1 : 0) + (tangkis ? 8 : 0));
    if (tangkis) { D.tele(''); go('pusing'); B.lama = 2; judul(false); foe.play('pusing'); audio.playCrit(); pop(world, p, 2.4, 'TANGKIS!', 'big'); }
    B.hp - d > 0 ? (kataBaru(), c.pasangEmas()) : T.ganti(0, ''); D.mark();
    efek.jurus(J, { x: q.x, z: q.z }, 1.4, 1.75, [0.46, 0.6, 0.38][J], () => { if (ke !== B.n || G.mode !== 'bos') return; if (B.s === 'tunggu') foe.play('kena'); audio.playImpact([0.5, 0.65, 1][J]); world.shake = [0.16, 0.18, 0.36][J]; world.puffs.burst(q, 1.5, 10, X.warna, 4, { s0: 0.2, s1: 0.05, g: -8 }); pukul(d); });
  }
  function luka(n) { me.play('kena'); world.shake = 0.4; audio.playImpact(0.9); D.luka(n); }
  function update(dt) {
    const t = B.t += dt, e = 1 - Math.exp(-5 * dt), maju = (jarak) => { if (jarak) q.z += (c.tempat.z - jarak - q.z) * (1 - Math.exp(-16 * dt)); };
    if (B.s === 'kalah') { if (t > 2 && foe.root.visible) { foe.root.visible = false; world.puffs.burst(q, 0.8, 26, X.warna, 3, { s0: 0.4, s1: 0.1, g: 0.5, life: 0.8 }); } if (t > 2.5) { B.s = ''; me.stop(); world.arahkan(null); c.menang(B.n); } return; }
    if (B.s === 'masuk') {
      if (X.jatuh && q.y > 0) { q.y = Math.max(0, 6 - 26 * t * t); if (!q.y) foe.play(X.muncul); } if (t > 0.6 && !B.kena) { B.kena = true; world.shake = 0.6; audio.playImpact(1); world.puffs.burst(q, 0.1, 30, X.warna, 5, { s0: 0.3, s1: 0.1, g: -2, up: 0.4, life: 0.8 }); }
      if (t > 1.7 && !B.gaya) { B.gaya = true; foe.play(X.gaya); suara(true); } if (t > 2.9) { B.gaya = false; foe.stop(); ui(true); istirahat(); kataBaru(); c.pasangEmas(); D.mark(); if (!c.tahu) { c.tahu = true; B.tunggu = 2.9; catat('Kartunya merah? Selesaikan katanya untuk menangkis!', 2700); } } return;
    }
    foe.root.rotation.y = Math.atan2(p.x - q.x, p.z - q.z);
    if (B.s === 'tunggu') { q.lerp(c.rumah, e); if (t > B.tunggu) { go('ancang'); B.lama = waktuTangkis(G.rank, B.kata.length - T.maju[0], B.n); judul(true); foe.play(X.ancang); audio.playTimerWarning(); } }
    else if (B.s === 'ancang') {
      if (t < B.lama) { D.tele('Serangan besar!', t / B.lama, q, foe.height + 0.45); return; } D.tele(''); go('serang'); judul(false); foe.play(X.serang[0]); suara(true);
    } else if (B.s === 'serang' || B.s === 'balas') {
      const [, kena, jarak] = X[B.s]; if (t < kena) maju(jarak);
      else if (!B.kena) { B.kena = true; if (X.petir && B.s === 'serang') world.petir(q, 1.8, p, 1); luka(B.s === 'serang' ? lukaBos(G.rank.id, B.n) : 5); if (G.mode !== 'bos') return; } if (t > 1.1) { foe.stop(); istirahat(); }
    } else if (B.s === 'pusing') { q.lerp(c.rumah, e); if (t > B.lama) { foe.stop(); istirahat(); } }
  }
  function tutup() { ui(false); D.tele(''); }
  D.tiap.push((dt) => { if (foe?.root.visible) foe.update(dt); });
  D.mode.bos = { update, ketik, tutup, aktif: () => (main() ? [kartu, c.kartuEmas] : null), esc(i) { const w = i ? c.emas() : B.kata; T.ganti(i, w); (i ? c.kartuEmas : kartu).set(w); return true; },
    tunda(d) { if (B.s !== 'tunggu') return false; B.tunggu += d; q.z -= 0.6; return true; } }; // Kipli meniup: serangan berikutnya tertunda
  return { B, muat, ada, milik: (n) => siap[bosKe(n)]?.foe ?? null, mulai, main, get foe() { return foe; }, get huruf() { return B.kata; }, // dipakai ulti dan pemasangan kartu emas
    ultiMulai() { D.tele(''); foe.stop(); ui(false); q.copy(c.rumah); world.kam = null; world.pakai = false; },
    ultiKena() { B.s = 'tunggu'; foe.play('kena'); pukul(ULTI_BOS); },
    ultiUsai() { world.arahkan(...CAM, 56, 5); if (B.s === 'kalah') return; ui(true); foe.stop(); istirahat(); kataBaru(); c.pasangEmas(); D.mark(); },
    reset() { go(''); B.gaya = false; tutup(); if (foe) { foe.root.visible = false; foe.stop(); } } };
}
