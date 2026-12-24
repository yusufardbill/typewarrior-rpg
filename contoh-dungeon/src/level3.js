// Level 3, Ruang Listrik: kompor -> Flikka -> papan sekering -> Flikka -> kompor -> Flikka -> kompor -> Voltangle.
// Yang dilatih: ingatan. Kata terlihat sebentar, lalu meredup.
import './layar.js';
import * as THREE from 'three';
import { AudioEngine } from '../../perabot-kombat-3d/src/game/audio.js';
import { loadModel } from './look.js';
import { buatHero, modelHero } from './pemain.js';
import { ease, lerp } from './rig.js';
import { Ombak } from './kopi.js';
import { $, catat, kilas } from './ui.js';
import { acak, buatDasar } from './dasar.js';
import { buatKawanan } from './kawanan.js';
import { buatSekering } from './sekering.js';
import { buatDuel } from './duel.js';
import { kataRank } from './rank.js';
import { L3 } from './kata3.js';
import { Listrik, PAPAN } from './listrik.js';
import { Flikka, Voltangle } from './tokoh3.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), VOLT = ['#ffe08a', '#bfeaff', '#ffffff', '#d29a3c'];

const world = new Listrik($('scene')), audio = new AudioEngine();
const [H, F, K, VT] = await Promise.all([modelHero(), ...['flikka', 'kompor', 'voltangle'].map(loadModel)]); await world.load();
const me = buatHero(H), p = me.root.position, sudah = { lawan: [false, false, false], papan: false, boss: false }; let ingat = -9;
const D = buatDasar({ world, me, audio, SAVE: 'contoh_dungeon_level3', modelKompor: K, ombak: new Ombak(world.scene), mulai: 'Lampunya berkedip sendiri...', selesai: 'Voltangle terurai', lanjut: './level4.html',
  kompor: [{ x: -2.7, z: 7.4, bangun: [-1.2, 7.2], boleh: () => true }, { x: 2.4, z: -9, bangun: [1.0, -8.8], boleh: () => sudah.lawan[1] }, { x: -4.2, z: -18, bangun: [-3, -18.7], boleh: () => sudah.lawan[2], penuh: true }],
  reset(cp) { sudah.lawan = [cp >= 1, cp >= 1, cp >= 2]; sudah.papan = cp >= 1; sudah.boss = false; kawan.reset(); duel.reset(); sekering.tutup(); world.padam = false; world.sekering.forEach((s, i) => s.forEach((x) => { x.on = i === 0 && cp >= 1; })); world.door(0, sudah.papan); world.door(1, sudah.lawan[2]); world.door(2, false); },
  langkah(q) {
    if (!sudah.lawan[0] && q.z < 4.4) kawan.mulai([{ n: 3, redup: false }], () => { sudah.lawan[0] = true; catat('Pintunya mati. Coba papan sekering di kanan.', 3000); });
    else if (sudah.lawan[0] && !sudah.papan && q.z < -1.1) kePapan();
    else if (sudah.papan && !sudah.lawan[1] && q.z < -5.6) kawan.mulai([{ n: 4, redup: true }], () => { sudah.lawan[1] = true; catat('Aman. Ada kompor di depan.', 2400); });
    else if (sudah.lawan[1] && !sudah.lawan[2] && q.z < -11) kawan.mulai([{ n: 3, redup: true }, { n: 4, redup: true }], () => { sudah.lawan[2] = true; world.door(1, true); catat('Pintu terbuka. Di dalam ada yang mendesis.', 2600); });
    else if (sudah.lawan[2] && !sudah.boss && D.kompor[2].lit && q.z < -17.5 && Math.hypot(q.x + 4.2, q.z + 18) > 2.6) duel.mulai();
    else if (sudah.lawan[2] && !sudah.boss && !D.kompor[2].lit && q.z < -19.5 && G.t - ingat > 5) { ingat = G.t; catat('Nyalakan dulu kompor di kiri pintu.', 2400); }
    else if (sudah.boss && q.z < -27.6) D.tamat();
  } });
const { G, after } = D;

// ---------- Flikka: bohlamnya terang selama katanya terbaca ----------
const ekor = Array.from({ length: 4 }, () => { const f = new Flikka(F), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: world.halo, color: '#ffb84a', blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.scale.setScalar(1.7); s.position.y = -0.4; f.root.add(s); f.halo = s; f.root.visible = false; world.scene.add(f.root); return f; });
const kawan = buatKawanan(D, { ekor, kata: () => kataRank(L3.keroco, G.rank), sela: 3.1, dmg: 7, suara: 'kabel', warna: ['#ffd27a', '#f7e3b6', '#a86f42', '#ffffff'], kena: () => world.percik(p, 1.2, 10) });
D.tiap.push((dt) => ekor.forEach((f) => { const k = f.hidup && f.terang ? 0.85 + Math.sin(G.t * 9 + f.ph) * 0.1 : 0.12; f.halo.material.opacity += (k - f.halo.material.opacity) * Math.min(1, dt * 8); }));

// ---------- papan sekering ----------
const sekering = buatSekering(D), susunan = () => acak(kataRank(L3.sekering, G.rank)); let it = 0, dari = null;
function kePapan() { D.masuk('papan'); it = 0; dari = p.clone(); world.arahkan(V(1.9, 2.7, 1.5), V(3.7, 1.65, -3.2), 52, 4); catat('Ketik sesuai urutan. Ingat katanya!', 2400); }
D.mode.papan = { tutup: () => sekering.tutup(), aktif: () => (it > 0.9 && sekering.B.ke < 3 ? sekering.kartu : null), ketik: (r) => sekering.ketik(r),
  update(dt) {
    const lama = it; it += dt; const k = ease(it / 0.9), t = V(3.6, 0, -1.5); if (k < 1) { p.lerpVectors(dari, t, k); me.root.rotation.y = Math.atan2(t.x - dari.x, t.z - dari.z); } else me.root.rotation.y = Math.PI;
    if (lama <= 0.9 && it > 0.9) sekering.mulai(0, susunan(), { lama: 17, usai() { D.G.mode = 'papanUsai'; it = 0; world.door(0, true); audio.playVictory(); me.play('senang'); } }); else if (it > 0.9) { sekering.update(dt); if (G.mode === 'papan') D.tele('Korslet', sekering.B.tekan, PAPAN[0], 1.7); }
  } };
D.mode.papanUsai = { update(dt) { D.tele(''); it += dt; if (it > 1.5) { G.mode = null; sudah.papan = true; me.stop(); world.arahkan(null); world.yaw = 0; catat('Listrik menyala, pintunya terbuka.', 2200); } } };

// ---------- Voltangle ----------
const foe = new Voltangle(VT), q = foe.root.position, RUMAH = V(0.1, 0, -24.9), TEMPAT = V(-0.75, 0, -20.7), SUDUT = V(-1.7, 0, -24.6), DEPAN = V(4.0, 0, -25.6); let awalQ = null, awalP = null, mt = 0;
function tukarKartu() {
  const a = [0, 1, 2, 3].filter((i) => i !== D.T.lock).sort(() => Math.random() - 0.5).slice(0, 2), el = a.map((i) => duel.kartu[i].box), x = el.map((e) => e.getBoundingClientRect().left), o = el.map((e) => e.style.order); el[0].style.order = o[1]; el[1].style.order = o[0];
  el.forEach((e, i) => e.animate([{ transform: `translateX(${x[i] - e.getBoundingClientRect().left}px) rotate(${i ? 5 : -5}deg)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,1.4,.5,1)' })); catat('Kartunya tertukar!', 1100);
}
const duel = buatDuel(D, { foe, rumah: RUMAH, tempat: TEMPAT, cam: [V(1.7, 2.95, -17.7), V(-0.3, 0.72, -24.4)], hp: (r) => Math.round(r.bossHp * 1.1 / 10) * 10, warna: VOLT, suara: (x) => audio.playEnemyAttack('kabel', x),
  serang: {
    cambuk: { teks: 'Cambuk Kabel', lama: 1.15, dmg: 10, ancang: 'ancang', act: 'cambuk', kena: 0.17, maju: true },
    sengat: { teks: 'Selesaikan 1 kata: TANGKIS!', lama: 3.8, dmg: 18, tangkis: true, ancang: 'isi', act: 'sengat', kena: 0.2, tiap(k, dt) { if (Math.random() < dt * (6 + 22 * k)) { const a = Math.random() * 6.28; world.petir({ x: q.x + Math.cos(a) * 1.7, z: q.z + Math.sin(a) }, 0.4 + Math.random() * 2.4, q, 2.9, 5); } }, lepas() { for (const t of [0, 0.1, 0.2]) after(t, () => world.petir(q, 2.2, p, 1.1, 20)); $('flash').animate([{ opacity: 0.4 }, { opacity: 0 }], { duration: 200 }); } },
    kusut: { lama: 0.1, act: 'kusut', kena: 0.4, pulih: 1.1, efek: tukarKartu } },
  urutan: [['cambuk', 'sengat', 'kusut', 'cambuk', 'sengat'], ['kusut', 'sengat', 'cambuk', 'cambuk', 'sengat']], balas: [['cambuk', 5, 0.2], ['sengat', 7, 0.24]],
  masuk: { lama: 4.6, awal() { duel.kartu.forEach((v, i) => { v.box.style.order = i; }); world.door(1, false); catat('Kabelnya bergerak...', 1400); }, tiap(t, dt, B) {
    if (t > 1.2 && !foe.root.visible) { foe.root.visible = true; foe.first = true; foe.play('muncul'); audio.playEnemyAttack('kabel', true); } if (t > 1.75 && !B.kena) { B.kena = true; world.shake = 0.6; audio.playImpact(1); world.percik(q, 0.3, 40); kilas($('nameBoss'), 2100); } if (t > 2.7 && t < 2.85 && foe.act !== 'raung') { foe.play('raung'); audio.playEnemyAttack('kabel', true); } if (t > 3.1 && t < 4.1 && Math.random() < dt * 14) { const a = Math.random() * 6.28; world.petir(q, 2, { x: q.x + Math.cos(a) * 3, z: q.z + Math.sin(a) * 2 }, 0.1, 9); } } },
  momen: {
    mulai() { mt = 0; awalQ = q.clone(); awalP = p.clone(); world.padam = true; audio.duck(); audio.tone([420, 40], 0.8, 0.4, { type: 'sawtooth', lp: 900 }); world.arahkan(V(1.4, 3.0, -18.9), V(1.2, 1.0, -25.8), 58, 3); catat('Dia mematikan lampu! Nyalakan sekeringnya.', 2600); },
    aktif: () => (mt > 1.9 && mt < 90 && sekering.B.ke < 3 ? sekering.kartu : null), ketik: (r) => sekering.ketik(r), tambah: sekering.tambah, tutup: () => sekering.tutup(),
    update(dt) {
      const lama = mt; mt += dt; if (mt < 90) {
        const k = ease(mt / 1.2); p.lerpVectors(awalP, DEPAN, k); q.lerpVectors(awalQ, SUDUT, k); me.root.rotation.y = k < 0.97 ? Math.atan2(DEPAN.x - awalP.x, DEPAN.z - awalP.z) : Math.PI; foe.root.rotation.y = Math.atan2(p.x - q.x, p.z - q.z); if (Math.random() < dt * 3) world.percik(q, 1.5 + Math.random(), 5);
        if (lama <= 1.9 && mt > 1.9) sekering.mulai(1, susunan(), { lama: 14, habis() { foe.play('sengat'); audio.playEnemyAttack('kabel', true); after(0.2, () => { if (G.mode !== 'duel' || duel.B.s !== 'momen') return; world.petir(q, 2, p, 1.1, 22); world.shake = 0.5; D.luka(14); }); }, usai() { mt = 100; D.tele(''); world.padam = false; world.shake = 0.5; audio.playCrit(); foe.play('kena'); $('flash').animate([{ opacity: 0.7 }, { opacity: 0 }], { duration: 380 }); for (let i = 0; i < 4; i++) after(i * 0.09, () => world.petir(PAPAN[1], 2.2, q, 1.6, 22)); } });
        else if (mt > 1.9) { sekering.update(dt); if (mt < 90 && G.mode === 'duel') { D.tele('Voltangle mengisi daya!', sekering.B.tekan, q, 3.2); if (sekering.B.tekan > 0.75 && foe.act !== 'isi' && foe.act !== 'sengat') foe.play('isi'); } }
      } else if (mt > 101.2) duel.momenSelesai('Korslet! Dia pusing. Hajar sekarang!');
    } },
  menang() { sudah.boss = true; world.door(1, true); world.door(2, true); D.simpan(2); catat('Pintu ke lantai berikutnya terbuka.', 3000); } });
D.tiap.push(() => { if (foe.root.visible && G.mode === 'duel' && world.gelap > 0.5) world.glow.color.set('#8fc8ff'); else world.glow.color.set('#ffa04a'); });
D.jalankan();
if (import.meta.env.DEV) window.__c = { D, G, T: D.T, kawan, duel, sekering, sudah, world, me, foe };
