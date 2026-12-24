// Level 2, contoh satu ruangan: kompor -> lawan Buzzo -> pijakan busa -> kompor -> lawan Buzzo -> bilik katup -> gerbang turun.
// Mengetik untuk melawan musuh, diselingi rintangan yang juga dilewati dengan mengetik.
import './layar.js';
import * as THREE from 'three';
import { AudioEngine } from '../../perabot-kombat-3d/src/game/audio.js';
import { classifyKey } from '../../perabot-kombat-3d/src/game/typingEngine.js';
import { loadModel } from './look.js';
import { Buzzo, Kompor } from './actors.js';
import { buatAdegan, buatHero, modelHero } from './pemain.js';
import { buatSifat } from './sifat.js';
import { HERO } from './tokoh.js';
import { clamp, ease, key, lerp } from './rig.js';
import { Ombak } from './kopi.js';
import { KetikBebas } from './ketik.js';
import { buatJurus } from './jurus.js';
import { GERBANG, KANAL, Saluran, UJUNG } from './saluran.js';
import { buatBoss } from './boss.js';
import { bacaRank, menuRank, RANK, tempoDari } from './rank.js';
import { $, catat, kilas, pop, teksView } from './ui.js';

const SAVE = 'contoh_dungeon_level2', V = (x, y, z) => new THREE.Vector3(x, y, z), kata = (s) => s.split(',').map((x) => x.trim()), acak = (a) => a[Math.floor(Math.random() * a.length)];
// Satu daftar per gelombang: makin dalam makin panjang.
const LAWAN = ['pipa, keran, ember, lumut, sumbat, karat, deras, got, licin, becek, amis, noda', 'selokan, rembesan, gorong, genangan, lembap, tetesan, ampas, endapan, kerak, jentik, pusaran, bocoran', 'air keruh, pipa bocor, sarang lalat, dengung, jarum, sayap tipis, cakar, gigitan, tepis, usir, melesat, hantam', 'dengung nyaring, kawanan lapar, sayap basah, jarum beracun, terbang rendah, cahaya redup, bayangan hitam, musuh mendekat, lorong sempit, pukul duluan', 'sengat balik, tangkap sayap, gulung jarum, pukul mundur, usir kawanan, kejar ekornya, hajar terus, lawan dengung, cegat jalannya, bidik matanya'].map(kata);
// Nyawa tiap Buzzo per gelombang; 2 = Buzzo besar yang butuh dua kata.
const KAWANAN = [[[1, 1, 1], [1, 2, 1]], [[1, 1, 1], [1, 2, 1], [2, 1, 2]]];
// Satu daftar per bagian kanal: makin jauh, makin banyak lompatan.
const LANGKAH = ['pijakan, seberang, terapung, cekatan, berbusa, melayang, gelembung, lompatan', 'jaga imbang, awan tipis, busa licin, lompat jauh, kaki ringan, terus maju, pelan saja, hati hati', 'jangan jatuh, satu lagi ya, lekas lompat, hampir tiba, busa menipis, tahan napas, sedikit lagi, cepat pindah'].map(kata);
const KATUP = kata('putar katup besi tua, tutup aliran deras, kencangkan baut pipa, tahan napas lalu putar, sumbat pipa yang bocor, dorong roda berkarat, tarik tuas sampai rapat');
const UAP = kata('semprot, jebak, gebyur, hempas, letupkan, buang uap, mendesis, uap panas, embuskan, kukus dia, didihkan, wusss, yang panas'), BANJIR = HERO.skills[4].words;
const KOPI = HERO.warna, AIR = ['#e6f7ee', '#7fc4bd', '#3f8f8f', '#bfe6dc'];
const TITIK = [V(0, 0, KANAL.z0 + 0.35), V(0, 0, -1.7), V(0, 0, -6.3), V(0, 0, KANAL.z1 - 0.5)];
const DIRI = V(2.75, 0, -24.35), MULUT = V(-3.0, 2.0, -25.6);

const world = new Saluran($('scene')), audio = new AudioEngine(), scene = world.scene;
const [H, B, K, SP] = await Promise.all([modelHero(), ...['buzzo', 'kompor', 'sporge'].map(loadModel)]); await world.load();
const me = buatHero(H), buzzo = new Buzzo(B), kawan = [buzzo, new Buzzo(B), new Buzzo(B)], ombak = new Ombak(scene);
const kompor = [[-2.7, 7.4], [2.9, -13.6], [-5.6, -18.9]].map(([x, z]) => { const k = new Kompor(K); k.root.position.set(x, 0, z); scene.add(k.root); world.fire(k, z); world.colliders.push({ minX: x - 0.5, maxX: x + 0.5, minZ: z - 0.5, maxZ: z + 0.5 }); return k; });
kawan.forEach((b) => { b.root.scale.setScalar(1.15); b.root.visible = false; scene.add(b.root); }); scene.add(me.root);
const T = new KetikBebas(), keys = { f: 0, b: 0, l: 0, r: 0 }, vel = { x: 0, z: 0 }, xy = {}, now = () => performance.now();
const G = { state: 'menu', mode: null, hp: HERO.hp, max: HERO.hp, xp: 0, cp: -1, cpXp: 0, tempo: 1, t: 0, queue: [], jatuh: 0, kalah: 0, jeda: 0, started: 0 };
G.rank = bacaRank() ?? RANK[1]; const after = (t, f) => G.queue.push({ t, f }), efek = buatJurus({ world, me, audio, after, G });
const store = { get() { try { return JSON.parse(localStorage.getItem(SAVE)); } catch { return null; } }, set(v) { try { v ? localStorage.setItem(SAVE, JSON.stringify(v)) : localStorage.removeItem(SAVE); } catch { /* mode privat */ } } };

const N = { air: 0, laju: 0, putaran: 0, sudut: 0, buzz: 'pergi', bt: 0, kena: 0 }; // bilik katup
const sifat = buatSifat({ world, me, audio, duel: () => G.mode === 'boss', pulih(n) { const a = Math.min(n, G.max - G.hp); G.hp += a; return a; },
  tunda(d) { if (G.mode !== 'lawan') return false; A.sela = Math.max(0, A.sela) + d; kawan.forEach((b) => { if (!b.hidup) return; if (b.s === 'incar') { b.s = 'terbang'; b.st = 0; b.stop(); } if (b.s === 'terbang') b.root.position.z -= 1.3; }); return true; },
  tambah(d) { if (G.mode === 'langkah') L.penuh = 1 + d * 0.55; else if (G.mode === 'katup') N.air = Math.max(0.02, N.air - d / G.rank.air); else if (G.mode === 'boss') boss.tambah(d); } });
const boss = buatBoss(SP, { sifat, world, me, audio, after, G, T, N, efek, ombak, hud: () => hud(), addXp: (n) => addXp(n), luka: (n) => luka(n), tele: (...a) => tele(...a), mark: () => mark(), selesai: () => { world.door(1, true); G.cpXp = G.xp; store.set({ cp: 2, xp: G.xp, lawan2: true, boss: true }); catat('Gerbang ke lantai berikutnya terbuka.', 3000); } });
// ---------- tampilan ----------
const kartu = (host, nama, cls = '') => { const c = document.createElement('div'); c.className = `card ${cls}`; const v = teksView(c), i = document.createElement('small'), b = document.createElement('b'); b.textContent = nama; i.append(b); c.append(i); host.append(c); return v; };
const cPutar = kartu($('hand'), 'Putar katup'), cUap = kartu($('hand'), 'Jebak Buzzo dengan uap', 'uap'), cUlti = kartu($('gold'), `${HERO.skills[4].name}: air surut, katup maju satu putaran`, 'gold');
const label = [0, 1, 2].map(() => { const c = document.createElement('div'); c.className = 'lab'; c.hidden = true; $('labels').append(c); return teksView(c); });
const aktif = () => (G.mode === 'lawan' ? label : G.mode === 'langkah' ? label.slice(0, 2) : G.mode === 'katup' ? [cPutar, cUap, cUlti] : boss.aktif());
function hud() { $('meHp').style.transform = `scaleX(${clamp(G.hp / G.max)})`; $('meHpText').textContent = `${HERO.nama} ${Math.max(0, Math.ceil(G.hp))}/${G.max}`; $('xp').style.transform = `scaleX(${G.xp / 100})`; $('xpBox').classList.toggle('full', G.xp >= 100); $('tel').textContent = T.session.typed ? `${Math.round(T.wpm())} WPM   ${T.akurasi().toFixed(0)}% akurat` : ''; }
function mark() { aktif()?.forEach((v, i) => { v.cur(i === T.lock ? T.maju[i] : -1); v.box.classList.toggle('lock', i === T.lock); }); }
function pasang(i, t) { T.ganti(i, t); const v = aktif()[i]; v.set(t); v.box.classList.toggle('kosong', !t); }
function addXp(n) { const f = G.xp >= 100; G.xp = Math.min(100, G.xp + n); if (!f && G.xp >= 100) { audio.playPickup(); if (G.mode === 'katup') munculUlti(); else if (G.mode === 'boss') catat('XP penuh! Kartu emas muncul setelah kata ini.', 1800); else catat('XP penuh! Ultinya menunggu di bilik katup.', 2200); } hud(); }
function tele(text, k, q = buzzo.root.position, y = 1.5) { $('tele').hidden = !text; if (text) { $('teleText').textContent = text; $('teleBar').style.transform = `scaleX(${clamp(k)})`; world.screen(q, q.y + y, xy); $('tele').style.transform = `translate(${clamp(xy.x, 120, world.w - 120)}px, ${Math.max(84, xy.y)}px)`; } }
function luka(n) { if (['kalah', 'ulti', 'bossUlti'].includes(G.mode)) return; n = sifat.tahan(Math.max(1, Math.round(n * G.rank.luka))); if (!n) return; G.hp -= n; me.flash(1, 0.25, 0.15); audio.playImpact(0.7); world.shake = Math.max(world.shake, 0.22); pop(world, me.root.position, me.root.position.y + 1.9, `-${n}`, 'hurt'); hud(); if (G.hp <= 0) kalah('HP habis.'); }
function kalah(sebab) { if (G.mode === 'kalah') return; G.mode = 'kalah'; G.kalah++; tele(''); tutupUi(); me.play('jatuh'); audio.playGameOver(); catat(sebab, 2200); after(1.7, () => $('fade').classList.add('on')); after(2.3, () => { reset(G.cp); me.play('bangun'); $('fade').classList.remove('on'); }); }
function tutupUi() { label.forEach((l) => { l.box.hidden = true; }); $('hand').classList.remove('on'); $('gold').classList.remove('on'); boss.tutup(); }
const cipratan = (p, y, n, k = 4) => world.puffs.burst(p, y, n, AIR, k, { s0: 0.24, s1: 0.08, g: -10, up: 1.6 });

function type(e) {
  if (e.repeat) { e.preventDefault(); return; } const k = classifyKey(e); if (k === null) return; e.preventDefault(); if (k === 'escape' && G.mode === 'boss' && T.lock >= 0 && boss.B.s !== 'katup') { boss.ulangKata(); audio.playKeyCancel(); mark(); return; } if (k === 'escape' && G.mode === 'lawan' && T.lock >= 0) { pasang(T.lock, T.teks[T.lock]); audio.playKeyCancel(); mark(); return; } if (k.length > 1 || (k >= '1' && k <= '4')) return;
  if (G.mode === 'langkah' && L.jeda > 0) return;
  const v = aktif(), r = T.type(k, now()); if (r.slot >= 0 && !v[r.slot]) return; if (r.slot >= 0) v[r.slot].tanda(r.index, r.type !== 'typo');
  if (r.type === 'typo') { audio.playKeyTypo(); (r.slot >= 0 ? [v[r.slot]] : v).forEach((c) => c.goyang()); } else { audio.playKeyHit(); if (G.mode !== 'lawan' && G.mode !== 'boss') addXp(1); }
  if (r.type === 'typo') sifat.typo(); else if (r.type === 'complete') sifat.kata(!T.salah[r.slot]);
  if (r.type !== 'typo') G.tempo = tempoDari(T.wpm(), G.rank);
  if (G.mode === 'boss') { boss.ketik(r, now()); hud(); mark(); return; } (G.mode === 'lawan' ? ketikLawan : G.mode === 'langkah' ? ketikLangkah : ketikKatup)(r); hud(); mark();
}

// ---------- melawan kawanan Buzzo ----------
// Tiap Buzzo membawa satu kata dan terbang berputar; bergantian mengincar lalu menukik. Typo membuat pemilik kata menukik saat itu juga.
const A = { tempat: 0, gelombang: 0, beres: [false, false], jurus: 0, sela: 0 };
function mulaiLawan(i) {
  G.mode = 'lawan'; A.tempat = i; A.gelombang = 0; world.mode = 'kawanan'; world.yaw = world.pitch = 0; me.duel = 1; keys.f = keys.b = keys.l = keys.r = 0; vel.x = vel.z = 0; me.root.rotation.y = Math.PI; audio.playCombatIntro(); audio.setBgm('combat');
  if (!G.kenal) { G.kenal = true; kilas($('name'), 2400); } else catat('Kawanannya datang lagi!', 1500); kawanan();
}
function kawanan() {
  const p = me.root.position, daftar = LAWAN[A.tempat * 2 + A.gelombang], jatah = KAWANAN[A.tempat][A.gelombang], h = []; let besar = 0; const nyawa = jatah.map((n) => (n > 1 && besar++ < G.rank.besar ? 2 : 1)); A.gelombang++; A.sela = 2; A.daftar = daftar; T.atur(['', '', '']); T.pindah = false;
  kawan.forEach((b, i) => {
    let w; do w = acak(daftar); while (h.some((x) => x[0] === w[0])); h.push(w); b.root.visible = true; b.nyawa = nyawa[i]; b.besar = b.nyawa > 1 ? 1.45 : 1.05; b.root.scale.setScalar(b.besar); b.root.position.set([-6, 0.5, 6][i], 4.6 + i * 0.4, p.z - 6); b.first = true; b.stop();
    Object.assign(b, { hidup: true, s: 'terbang', st: 0, fase: i * 2.1, pos: V(p.x + [-2.5, 0.5, 3.1][i], 1.35, p.z - [2.9, 3.9, 3.0][i]) }); pasang(i, w); label[i].box.hidden = false;
  }); mark();
}
function tukik(b) { b.balas = false; b.s = 'sambar'; b.st = 0; b.dari = b.root.position.clone(); b.kena = false; b.play('sambar'); audio.playEnemyAttack('blender'); }
function ketikLawan(r) {
  if (r.type === 'typo') { if (kawan.some((b) => b.hidup && b.s === 'sambar')) return; const p = me.root.position, b = r.slot >= 0 ? kawan[r.slot] : kawan.filter((x) => x.hidup).sort((x, y) => x.root.position.distanceTo(p) - y.root.position.distanceTo(p))[0]; if (b?.hidup) { tukik(b); b.balas = true; } return; }
  if (r.type !== 'complete') return; const i = r.slot, b = kawan[i], q = b.root.position, J = A.jurus++ % 3, g = A.gelombang;
  if (--b.nyawa > 0) { // Buzzo besar: terpental, lalu balik lagi membawa kata baru yang lebih marah
    addXp(1); b.s = 'oleng'; b.st = 0; b.stop(); let w; do w = acak(A.daftar); while (w === T.teks[i] || T.teks.some((t, n) => n !== i && t && t[0] === w[0])); pasang(i, w); mark();
    efek.jurus(J, { x: q.x, z: q.z }, Math.max(0.8, q.y), 1.2, [0.27, 0.6, 0.37][J], () => { b.flash(); audio.playImpact(0.7); world.shake = 0.18; const p = me.root.position, d = Math.hypot(q.x - p.x, q.z - p.z) || 1; b.v = { x: (q.x - p.x) / d * 7, z: (q.z - p.z) / d * 7 }; world.puffs.burst(q, q.y, 10, ['#8a7fb0', '#e8c65a', ...KOPI], 4, { s0: 0.2, s1: 0.05 }); pop(world, q, q.y + 1, 'Masih kuat!', 'small'); }); return;
  }
  b.hidup = false; b.s = 'diam'; b.st = 0; b.stop(); addXp(2 + (T.salah[i] ? 0 : 1)); label[i].box.hidden = true; pasang(i, '');
  efek.jurus(J, { x: q.x, z: q.z }, Math.max(0.8, q.y), 1.0, [0.27, 0.6, 0.37][J], () => { const p = me.root.position, d = Math.hypot(q.x - p.x, q.z - p.z) || 1; b.s = 'mati'; b.st = 0; b.v = { x: (q.x - p.x) / d * 5, y: 4.5, z: (q.z - p.z) / d * 5 }; b.play('terpelanting'); b.flash(); audio.playImpact(0.6); audio.playEnemyDefeated(); world.shake = 0.15; world.puffs.burst(q, q.y, 16, ['#8a7fb0', '#e8c65a', '#ffffff', ...KOPI], 4.5, { s0: 0.24, s1: 0.05 }); pop(world, q, q.y + 0.8, HERO.seru[J], 'small'); });
  if (kawan.every((x) => !x.hidup)) after(1.5, () => { if (G.mode !== 'lawan' || g !== A.gelombang) return; if (A.gelombang < (A.tempat ? G.rank.gelombang : 2)) { catat(`Masih ada lagi! ${HERO.jeda}`, 1500); G.hp = Math.min(G.max, G.hp + 12); hud(); kawanan(); } else beresLawan(); });
}
function beresLawan() { G.mode = null; A.beres[A.tempat] = true; world.mode = 'jalan'; me.duel = 0; audio.setBgm('explore'); audio.playPickup(); if (A.tempat) { G.lawan2 = true; G.cpXp = G.xp; store.set({ cp: 1, xp: G.xp, lawan2: true }); world.door(0, true); catat('Gerbang bilik terbuka.', 2400); } else catat('Aman. Dekati air, ketik untuk melompat.', 3000); }
function updateLawan(dt) {
  const p = me.root.position; A.sela -= dt * G.tempo;
  if (A.sela < 0) { const a = kawan.filter((b) => b.hidup && b.s === 'terbang' && b.st > 1); if (a.length && kawan.filter((b) => b.hidup && (b.s === 'incar' || b.s === 'sambar')).length < (A.gelombang > 2 ? G.rank.penyerang : 1)) { const b = acak(a); b.s = 'incar'; b.st = 0; b.play('incar'); A.sela = G.rank.sela + Math.random() * 0.7; } }
  kawan.forEach((b, i) => {
    if (!b.hidup) return; const q = b.root.position, t = b.st += dt, hadap = Math.atan2(p.x - q.x, p.z - q.z), e = 1 - Math.exp(-3 * dt);
    if (b.s === 'terbang') { const f = G.t * 1.5 + b.fase; q.x += (b.pos.x + Math.sin(f) * 0.6 - q.x) * e; q.y += (b.pos.y + Math.sin(f * 1.7) * 0.25 - q.y) * e; q.z += (b.pos.z + Math.cos(f) * 0.45 - q.z) * e; }
    else if (b.s === 'incar') { q.y += (2.0 - q.y) * e; if (t * G.tempo > 1) tukik(b); }
    else if (b.s === 'sambar') { const k = clamp(t / 0.3), kx = p.x + (b.dari.x - p.x) * 0.16, kz = p.z + (b.dari.z - p.z) * 0.16; q.set(lerp(b.dari.x, kx, k * k), lerp(b.dari.y, 1.0, k * k), lerp(b.dari.z, kz, k * k)); if (k >= 1 && !b.kena) { b.kena = true; luka(b.balas ? 4 : b.besar > 1.2 ? 9 : 7); if (G.mode !== 'lawan') return; } if (t > 0.42) { b.s = 'terbang'; b.st = 0; b.stop(); } }
    else if (b.s === 'oleng') { if (b.v) { q.x = clamp(q.x + b.v.x * dt, -6.4, 6.4); q.z += b.v.z * dt; b.v.x *= 1 - 5 * dt; b.v.z *= 1 - 5 * dt; } if (t > 1.1) { b.s = 'terbang'; b.st = 0.6; b.v = null; } }
    b.root.rotation.y = hadap; world.screen(q, q.y + b.besar, xy); label[i].box.style.transform = `translate(${clamp(xy.x, 90, world.w - 90)}px, ${Math.max(80, xy.y)}px) translate(-50%, -50%)`;
  });
}
/** Buzzo yang kalah terpelanting lalu hilang; jalan terus walau pertarungan sudah selesai. */
function updateMati(dt) { for (const b of kawan) if (b.s === 'mati' && b.root.visible) { const q = b.root.position; b.st += dt; q.x += b.v.x * dt; q.y = Math.max(-0.4, q.y + b.v.y * dt); q.z += b.v.z * dt; b.v.y -= 13 * dt; b.root.scale.setScalar(b.besar * clamp((1 - b.st) / 0.35, 0.01, 1)); if (b.st > 1) { b.root.visible = false; b.s = ''; b.stop(); } } }

// ---------- rintangan 1: pijakan busa ----------
// Satu huruf = satu lompatan. Dua jalur per bagian, pilih dengan huruf pertama. Busa tenggelam kalau terlalu lama dipijak atau saat typo.
const L = { bagian: 0, u: 0, ke: 0, jalur: -1, titik: [[], []], sisa: 1, jeda: 0, sisi: 0, sisiT: 0 };
function mulaiLangkah(b) {
  G.mode = 'langkah'; keys.f = keys.b = keys.l = keys.r = 0; vel.x = vel.z = 0; me.duel = 0; L.bagian = b; L.u = L.ke = 0; L.jalur = -1; L.sisa = L.penuh ?? 1; const a = TITIK[b], c = TITIK[b + 1];
  let k1, k2; const D2 = LANGKAH[b]; do { k1 = acak(D2); k2 = acak(D2); } while (k1[0] === k2[0] || k1 === L.lama || k2 === L.lama); L.lama = k1; T.atur([k1, k2]); T.pindah = false;
  [k1, k2].forEach((w, s) => { const n = w.length; L.titik[s] = Array.from({ length: n + 1 }, (_, i) => { const q = i / n, m = s ? 1 : -1; return i === 0 ? a.clone() : i === n ? c.clone() : V(m * (Math.sin(q * Math.PI) * 2.7 + 0.35), -0.28, lerp(a.z, c.z, q)); }); label[s].set(w); label[s].box.hidden = false; });
  world.busa.forEach((o) => { o.visible = false; o.tenggelam = 0; }); let i = 0; L.busa = [[], []]; L.titik.forEach((t, s) => t.slice(1, -1).forEach((p) => { const o = world.busa[i++]; o.position.copy(p); o.rotation.y = i * 1.3; o.visible = true; o.k = 0; o.tunda = i * 0.03; L.busa[s].push(o); })); mark();
}
function ketikLangkah(r) {
  if (r.slot >= 0 && r.type !== 'typo') { if (L.jalur < 0) { L.jalur = r.slot; label[1 - r.slot].box.hidden = true; T.ganti(1 - r.slot, ''); } L.ke = T.maju[r.slot]; L.sisa = L.penuh ?? 1; }
  if (r.type === 'typo') { if (L.ke > 0) { L.sisa -= 0.45; cipratan(me.root.position, KANAL.y + 0.1, 8, 2.5); pop(world, me.root.position, 1.9, 'Goyah!', 'small'); } }
  if (r.type === 'complete') { if (!T.salah[r.slot]) addXp(3); audio.playPickup(); }
}
function updateLangkah(dt) {
  const p = me.root.position; if (L.jeda > 0) { L.jeda -= dt; const k = 1 - clamp(L.jeda / 0.75), a = TITIK[L.bagian]; if (L.jeda < 0.75) { p.set(lerp(L.dari.x, a.x, k), Math.sin(k * Math.PI) * 1.6 + lerp(-1.6, 0, k), lerp(L.dari.z, a.z, k)); me.root.rotation.y += dt * 9; } else p.y -= dt * 4; if (L.jeda <= 0) { p.copy(a); me.root.rotation.y = Math.PI; mulaiLangkah(L.bagian); } return; }
  const s = Math.max(0, L.jalur), P = L.titik[s], n = P.length - 1, lama = L.u; if (L.u < L.ke) L.u = Math.min(L.ke, L.u + dt * Math.max(5.5, (L.ke - L.u) * 9));
  const i = Math.min(n - 1, Math.floor(L.u)), f = L.u - i, a = P[i], b = P[i + 1]; p.lerpVectors(a, b, L.u >= n ? 1 : f); const diam = f === 0 || L.u >= n; p.y += diam ? 0 : Math.sin(f * Math.PI) * 0.7;
  if (Math.floor(L.u) > Math.floor(lama)) { me.squash.v -= 4.5; const o = L.busa[s][Math.floor(L.u) - 1]; if (o) { o.hentak = 0.16; cipratan(o.position, KANAL.y + 0.1, 6, 2); } audio.tone([420 + L.u * 45, 640 + L.u * 60], 0.08, 0.16, { type: 'triangle' }); }
  if (L.u < L.ke) { const w = Math.atan2(b.x - a.x, b.z - a.z), d = Math.atan2(Math.sin(w - me.root.rotation.y), Math.cos(w - me.root.rotation.y)); me.root.rotation.y += d * Math.min(1, dt * 16); }
  if (L.u >= n) { if (L.bagian === 2) { G.mode = null; tutupUi(); world.arahkan(null); world.yaw = 0; buzzo.root.visible = false; catat('Sampai seberang. Nyalakan kompornya.', 2400); return; } const B2 = L.bagian + 1; if (B2 === 1) { munculBuzzo(); } mulaiLangkah(B2); return; }
  // busa yang dipijak perlahan tenggelam
  if (diam && L.ke > 0) { L.sisa -= dt * 0.55 * G.tempo; const o = L.busa[s][L.ke - 1], y = (1 - Math.max(0, L.sisa)) * -0.55; if (o) o.tenggelam = y; p.y += y; if (L.sisa < 0.35) p.x += Math.sin(G.t * 40) * 0.03; if (L.sisa <= 0) { cebur('Busanya tenggelam!'); return; } }
  // Buzzo berjaga di salah satu jalur, lalu pindah
  if (buzzo.root.visible) {
    L.sisiT -= dt; if (L.sisiT < 0) { L.sisi = 1 - L.sisi; L.sisiT = (L.bagian === 2 ? 2.2 : 3.2) / G.tempo + Math.random(); } const q = buzzo.root.position, z = lerp(TITIK[L.bagian].z, TITIK[L.bagian + 1].z, 0.5 + 0.3 * Math.sin(G.t * 1.5)), x = (L.sisi ? 1 : -1) * 2.7, e = 1 - Math.exp(-2.6 * dt);
    q.x += (x - q.x) * e; q.z += (z - q.z) * e; q.y += (1.05 - q.y) * e; buzzo.root.rotation.y += Math.sin(Math.atan2(p.x - q.x, p.z - q.z) - buzzo.root.rotation.y) * Math.min(1, dt * 5);
    L.sengat = Math.max(0, (L.sengat ?? 0) - dt); if (L.ke > 0 && !L.sengat && Math.hypot(q.x - p.x, q.z - p.z) < 1.15) { L.sengat = 1.6; buzzo.play('sambar'); after(0.35, () => buzzo.stop()); audio.playEnemyAttack('kecoa'); luka(10); if (G.mode === 'langkah') L.sisa -= 0.3; }
  }
}
function cebur(t) { const p = me.root.position; cipratan(p, KANAL.y + 0.1, 34, 5); audio.playSignature('galon', 2, 1); G.jatuh++; L.dari = p.clone(); luka(12); if (G.mode === 'kalah') return; catat(t, 1200); label.forEach((l) => { l.box.hidden = true; }); L.jeda = 1.15; }
function munculBuzzo() { buzzo.s = ''; buzzo.root.visible = true; buzzo.root.scale.setScalar(1.15); buzzo.root.position.set(-5.5, 4.5, -9); buzzo.first = true; buzzo.stop(); L.sisi = 0; L.sisiT = 3; if (!G.kenal) { G.kenal = true; kilas($('name'), 2600); audio.playEnemyAttack('blender'); } }

// ---------- rintangan 2: bilik katup ----------
// Air naik terus. Empat kalimat menutup katup. Saat Buzzo mengincar, kata uap menjebaknya; kemajuan katup tidak hilang.
function mulaiKatup() {
  G.mode = 'masuk'; keys.f = keys.b = keys.l = keys.r = 0; world.door(0, false); audio.playImpact(1); world.shake = 0.35; Object.assign(N, { air: 0.02, putaran: 0, sudut: 0, buzz: 'tunggu', bt: 5, kena: 0, laju: 1 }); world.katup.rotation.z = 0; world.terjun.forEach((m) => { m.visible = true; });
  catat('Gerbang tertutup. Airnya naik!', 2200); audio.setBgm('boss'); audio.noise('lowpass', [300, 1600], 1.6, 0.5, { pink: true, attack: 0.6 }); G.dari = me.root.position.clone(); G.it = 0; world.arahkan(V(5.6, 3.6, -19.3), V(-0.5, 1.2, -24.5), 62, 3.5);
}
function siapKatup() { G.mode = 'katup'; T.atur(['', '', '']); T.pindah = true; me.play('putar'); $('air').hidden = false; $('hand').classList.add('on'); [0, 1, 2].forEach((i) => pasang(i, '')); pasang(0, acak(KATUP)); if (G.xp >= 100) munculUlti(); mark(); }
/** Kata yang huruf awalnya tidak ada di sisa kalimat katup, supaya pindah fokus tidak pernah ambigu. */
function pilih(daftar, ...lain) { const sisa = lain.join(''), a = daftar.filter((w) => !sisa.includes(w[0])); return acak(a.length ? a : daftar.filter((w) => lain.every((t) => t[0] !== w[0]))); }
function munculUlti() { if (T.teks[2]) return; pasang(2, pilih(BANJIR, T.teks[0].slice(T.maju[0]), T.teks[1])); $('gold').classList.add('on'); mark(); }
function ketikKatup(r) {
  if (r.type === 'typo') { N.air += 0.04; world.shake = Math.max(world.shake, 0.14); audio.noise('bandpass', [900, 2600], 0.25, 0.25, { q: 1.2 }); world.puffs.burst({ x: 3, z: -26 }, 1.4, 14, AIR, 5, { s0: 0.22, s1: 0.08, up: 1.2 }); if (r.slot === 0) N.sudut += 0.25; return; }
  if (r.slot === 0) { N.sudut -= 0.38; me.hentak = 1; if (Math.random() < 0.5) audio.tone([170, 120], 0.05, 0.12, { type: 'sawtooth', lp: 700 }); }
  if (r.type !== 'complete') return; if (!T.salah[r.slot]) addXp(3);
  if (r.slot === 1) { uap(); pasang(1, ''); return; }
  if (r.slot === 2) { ulti(); return; }
  N.putaran++; N.air = Math.max(0.02, N.air - 0.1); N.laju *= 0.85; audio.playPickup(); world.shake = 0.2; pop(world, { x: 3, z: -26 }, 2.6, `${N.putaran}/${G.rank.putaran}`, 'big');
  if (N.putaran >= G.rank.putaran) { surut(); return; } let k; do k = acak(KATUP); while (k === N.lama || (T.teks[1] && k.includes(T.teks[1][0])) || k[0] === T.teks[2][0]); N.lama = k; pasang(0, k);
}
function uap() {
  tele(''); N.buzz = 'kena'; N.bt = 0; N.kena++; buzzo.play('terpelanting'); const q = buzzo.root.position; N.v = { x: 5.5, y: 5, z: 2.5 }; world.shake = 0.3; audio.noise('highpass', [1800, 5200], 0.6, 0.5, { attack: 0.01 }); audio.playImpact(0.8);
  for (let i = 0; i < 60; i++) { const k = 0.16 + Math.random() * 0.2; world.puffs.one(MULUT.x, MULUT.y, MULUT.z, (q.x - MULUT.x) / k + (Math.random() - 0.5) * 3, (q.y + 0.2 - MULUT.y) / k + (Math.random() - 0.5) * 3, (q.z - MULUT.z) / k + (Math.random() - 0.5) * 3, i % 3 ? '#ffffff' : '#ffd9b0', { life: 0.45 + Math.random() * 0.4, g: 1, drag: 2.2, s0: 0.25, s1: 1.1, a: 0.75 }); }
  pop(world, q, q.y + 1, 'Kena jebakan!', 'big'); addXp(3);
}
function updateKatup(dt) {
  N.air += dt / G.rank.air * N.laju * G.tempo; if (N.air >= 1) { kalah(HERO.banjir); return; }
  const q = buzzo.root.position, p = me.root.position; N.bt -= N.buzz === 'kena' ? -dt : dt;
  if (N.buzz === 'tunggu' && N.bt < 0) { N.buzz = 'incar'; N.lama2 = N.bt = Math.max(2, 3.4 / G.tempo); buzzo.s = ''; buzzo.root.visible = true; buzzo.root.scale.setScalar(1.15); buzzo.first = true; q.set(-6.5, 5, -20); buzzo.play('incar'); pasang(1, pilih(UAP, T.teks[0].slice(T.maju[0]), T.teks[2])); audio.playTimerWarning(); if (!G.kenal) { G.kenal = true; kilas($('name'), 2400); } mark(); }
  else if (N.buzz === 'incar') { const e = 1 - Math.exp(-4 * dt); q.x += (-0.9 - q.x) * e; q.y += (2.0 + N.air * 0.8 - q.y) * e; q.z += (-24.7 - q.z) * e; buzzo.root.rotation.y = Math.atan2(p.x - q.x, p.z - q.z); tele('Buzzo mengincar!', 1 - N.bt / N.lama2); if (N.bt < 0) { tele(''); N.buzz = 'sambar'; N.bt = 0.32; buzzo.play('sambar'); pasang(1, ''); mark(); audio.playEnemyAttack('blender'); } }
  else if (N.buzz === 'sambar') { const e = 1 - Math.exp(-13 * dt); q.x += (p.x - 0.7 - q.x) * e; q.y += (1.1 - q.y) * e; q.z += (p.z - q.z) * e; if (N.bt < 0) { luka(14); N.buzz = 'kabur'; N.bt = 1.2; } }
  else if (N.buzz === 'kabur') { q.x -= dt * 5; q.y += dt * 4; if (N.bt < 0) istirahat(); }
  else if (N.buzz === 'kena') { terbang(dt); if (N.bt > 1.4) istirahat(); }
}
function terbang(dt) { const q = buzzo.root.position, v = N.v; q.x += v.x * dt * -0.4; q.y = Math.max(airY() - 0.2, q.y + v.y * dt); q.z += v.z * dt; v.y -= 12 * dt; if (q.y <= airY() - 0.15 && !v.jatuh) { v.jatuh = true; cipratan(q, airY() + 0.1, 24, 4); audio.playSignature('galon', 0, 1); } }
function istirahat() { N.buzz = 'tunggu'; N.bt = (N.putaran >= 2 ? 2.4 : 4) / G.tempo; buzzo.root.visible = false; buzzo.stop(); }
const airY = () => N.air * 1.55;
/** Katup tertutup: air tersedot ke saringan, Buzzo ikut hanyut kalau masih ada. */
function surut() {
  G.mode = 'surut'; tele(''); tutupUi(); $('air').hidden = true; N.buzz = buzzo.root.visible ? 'hanyut' : 'pergi'; me.stop(); me.play('senang'); world.terjun.forEach((m) => { m.visible = false; }); audio.playVictory(); audio.noise('lowpass', [1800, 200], 2.2, 0.5, { pink: true }); world.arahkan(V(4.6, 2.9, -19), V(0.6, 0.9, -24.4), 58, 3); G.it = 0;
}
function updateSurut(dt) {
  G.it += dt; N.air = Math.max(0, N.air - dt * 0.42); N.sudut -= dt * 5 * Math.max(0, 1 - G.it / 1.6); if (N.air > 0.02) { const a = G.t * 6, r = 1.4; for (let i = 0; i < 2; i++) world.puffs.one(Math.cos(a + i * 3) * r, airY() + 0.05, -23.2 + Math.sin(a + i * 3) * r, -Math.sin(a + i * 3) * 4 - Math.cos(a + i * 3) * 2, 0.2, Math.cos(a + i * 3) * 4 - Math.sin(a + i * 3) * 2, acak(AIR), { life: 0.5, g: 0, s0: 0.25, s1: 0.1, a: 0.9 }); }
  if (N.buzz === 'hanyut') { const q = buzzo.root.position, r = Math.max(0, 2.4 * (1 - G.it / 1.9)); if (buzzo.act !== 'terpelanting') buzzo.play('terpelanting'); q.set(Math.cos(G.it * 9) * r, airY() + 0.1, -23.2 + Math.sin(G.it * 9) * r); buzzo.root.scale.setScalar(1.15 * clamp(1.9 - G.it, 0.01, 1)); if (G.it > 1.9) { buzzo.root.visible = false; N.buzz = 'pergi'; } }
  if (G.it > 2.6) { G.mode = null; G.selesai = true; me.stop(); world.arahkan(null); world.yaw = -0.9; world.door(0, true); audio.setBgm('explore'); catat('Air surut, tapi saringannya masih bergerak. Nyalakan kompor di pojok.', 3600); }
}
// ---------- ulti: ombak kopi menjebol katup ----------
const U = { p: V(0, 0, 0), l: V(0, 0, 0), fov: 50, dim: 0, glow: 0, gy: 2, gz: 0 };
const ribut = buatAdegan(world), SARING = V(0.2, 0, -26.4);
function ulti() { G.mode = 'ulti'; G.it = 0; G.xp = 0; hud(); tele(''); tutupUi(); $('air').hidden = true; world.kam = null; world.pakai = false; world.cine = U; document.body.classList.add('cine'); kilas($('ulti'), 1200); me.play('ulti'); me.ut = 0; G.pecah = false; audio.duck(); if (ribut) return; audio.noise('bandpass', [180, 2600], 1, 0.3, { q: 1.6, attack: 0.6 }); audio.tone([48, 110], 1, 0.45, { type: 'triangle', attack: 0.5 }); }
function ombakKopi(t, dt) {
  const p = me.root.position, z = key(t, [[1, DIRI.z], [1.6, -20.8], [2.2, -21.6], [2.85, -25]]), H = key(t, [[1.2, 0], [1.9, 2.9], [2.7, 3.4], [2.95, 0.6], [3.3, 0]]); me.ut = t; me.root.rotation.y = Math.PI;
  p.x = lerp(p.x, t < 1 ? DIRI.x : 1.2, Math.min(1, dt * 4)); if (t < 2.85) { p.z = z; p.y = key(t, [[1, 0], [1.45, 3], [1.9, 3], [2.7, 3.6]]); } else { const k = clamp((t - 2.85) / 0.75); p.y = lerp(3.6, 0, k) + Math.sin(k * Math.PI) * 0.8; p.z = lerp(-25, -23.6, k); }
  ombak.set(Math.min(z, -20.5) - Math.max(0, t - 2.85) * 3, H, 4.2, t); if (buzzo.root.visible && t > 2.2) { if (N.buzz !== 'kena') { N.buzz = 'kena'; N.v = { x: 6, y: 6, z: -3 }; buzzo.play('terpelanting'); } terbang(dt); }
  if (t < 1) { U.p.set(lerp(0.2, 0.7, t), 0.75 + airY(), lerp(-27.2, -26.8, t)); U.l.set(p.x, 0.95, p.z); U.fov = 46; } else if (t < 2.85) { U.p.set(6.6, 1.9 + N.air, lerp(-25.6, -26.4, (t - 1) / 1.85)); U.l.set(0.6, 2.75, z - 0.4); U.fov = 66; } else { U.p.set(5.4, 3.2, -18.6); U.l.set(1.2, 1.3, -25); U.fov = 62; }
  if (t < 1 || (t > 1 && t < 2.8)) for (let i = 0; i < 2; i++) { const a = Math.random() * 6.28; world.puffs.one(p.x + Math.cos(a), p.y + 0.6, p.z + Math.sin(a), -Math.sin(a) * 4, 2, Math.cos(a) * 4, Math.random() < 0.2 ? '#ffd27a' : acak(KOPI), { life: 0.6, g: t < 1 ? 0 : -9, s0: 0.2, s1: 0.1 }); }
}
function updateUlti(dt) {
  const t = G.it += dt, p = me.root.position; if (ribut) { ribut.adegan(t, dt, { me, q: SARING, foe: null, K: U, tempat: DIRI, rumah: SARING, audio }); if (buzzo.root.visible && t > 1.6) { if (N.buzz !== 'kena') { N.buzz = 'kena'; N.v = { x: 6, y: 6, z: -3 }; buzzo.play('terpelanting'); } terbang(dt); } } else ombakKopi(t, dt);
  U.dim = key(t, [[0, 0], [0.3, 0.8], [2.8, 0.7], [2.9, 0]]); U.glow = key(t, [[0, 0], [0.9, 8], [2.8, 6], [2.9, 40], [3.5, 0]]); U.gy = p.y + 1.9; U.gz = p.z - 0.7;
  if (t > 2.85) { N.sudut -= dt * 26; if (!G.pecah) { G.pecah = true; N.putaran++; N.air = Math.max(0.02, N.air - 0.45); N.laju *= 0.85; world.shake = 0.9; $('flash').animate([{ opacity: 0.85 }, { opacity: 0 }], { duration: 420 }); audio.playImpact(1); audio.playCrit(); audio.noise('lowpass', [5200, 260], 1.2, 0.6, { pink: true }); world.puffs.burst({ x: 2, z: -26 }, 1.2, 110, [...KOPI, ...AIR], 8, { s0: 0.4, s1: 0.1, g: -13, up: 1.5, life: 1 }); } }
  if (t > 3.7) { document.body.classList.remove('cine'); world.cine = null; ombak.set(0, 0, 1, 0); ribut?.hilang(); p.y = 0; if (N.putaran >= G.rank.putaran) { surut(); return; } istirahat(); G.dari = p.clone(); G.it = 0; G.mode = 'masuk'; world.arahkan(V(5.6, 3.6, -19.3), V(-0.5, 1.2, -24.5), 62, 3.5); catat(`Air surut sedikit. Sisa ${G.rank.putaran - N.putaran} putaran!`, 2200); }
}

// ---------- alur ----------
function reset(cp) {
  G.cp = cp; G.mode = null; G.hp = G.max; G.xp = cp < 0 ? 0 : G.cpXp; G.queue.length = 0; G.selesai = cp >= 2; G.boss = false; boss.reset(); Object.assign(N, { air: 0, buzz: 'pergi', sudut: 0 }); L.jeda = 0; L.sengat = 0; L.penuh = 1; sifat.reset(); world.tinggi = 0; world.arahkan(null); world.pakai = false; world.cine = null; document.body.classList.remove('cine'); ombak.set(0, 0, 1, 0);
  world.terjun.forEach((m) => { m.visible = false; }); world.busa.forEach((o) => { o.visible = false; }); kawan.forEach((b) => { b.root.visible = false; b.root.scale.setScalar(1.15); b.hidup = false; b.s = ''; b.stop(); }); A.beres = [cp >= 1, cp >= 2 || (cp >= 1 && G.lawan2)]; world.mode = 'jalan'; me.duel = 0; world.door(0, A.beres[1]); world.door(1, false); $('air').hidden = true; tutupUi(); tele(''); world.yaw = world.pitch = 0;
  kompor.forEach((k, i) => { k.lit = i <= cp; }); me.act = null; me.first = true; vel.x = vel.z = 0; me.root.rotation.y = Math.PI; const [x, z] = cp >= 2 ? [-4.4, -18.9] : cp >= 1 ? [0.8, -12.1] : cp === 0 ? [-1.2, 7.2] : [0, 9.6]; me.root.position.set(x, 0, z); audio.setBgm('explore'); hud();
}
function begin(s) { audio.init(); audio.playUiConfirm(); T.session = { typed: 0, correct: 0, ms: 0 }; T.last = 0; Object.assign(G, { tempo: tempoDari(0, G.rank), kalah: 0, jatuh: 0, cpXp: s?.xp ?? 0, lawan2: !!s?.lawan2, kenal: false, started: now() }); if (!s) store.set(null); reset(s?.cp ?? -1); G.state = 'main'; world.menu = false; $('menu').classList.remove('on'); $('end').classList.remove('on'); catat(s?.cp >= 2 ? 'Saringannya masih bergerak...' : 'Ada dengungan di dekat air...', 2600); }
function finish() { G.state = 'selesai'; store.set(null); const s = Math.round((now() - G.started) / 1000); $('endTitle').textContent = 'Sporge kempis'; $('endText').textContent = `Level 2 selesai dengan rank ${G.rank.nama}. Waktu ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}, ${Math.round(T.wpm())} WPM, akurasi ${T.akurasi().toFixed(1)}%, tercebur ${G.jatuh} kali, kalah ${G.kalah} kali.`; $('end').classList.add('on'); audio.setBgm('menu'); }
let langkahT = 0;
function jalan(dt) {
  const p = me.root.position, x = keys.r - keys.l, z = keys.b - keys.f, n = Math.hypot(x, z) || 1, s = Math.sin(world.yaw), c = Math.cos(world.yaw), v = me.act === 'bangun' ? 0 : 5.4 / n, tx = (x * c + z * s) * v, tz = (z * c - x * s) * v, k = Math.min(1, dt * 9);
  vel.x += (tx - vel.x) * k; vel.z += (tz - vel.z) * k; world.move(p, vel.x * dt, vel.z * dt, 0.55);
  if (x || z) { const w = Math.atan2(tx, tz), d = Math.atan2(Math.sin(w - me.root.rotation.y), Math.cos(w - me.root.rotation.y)); me.root.rotation.y += d * Math.min(1, dt * 10); if (x) world.yaw -= x * dt * 0.75; langkahT -= dt; if (langkahT < 0) { langkahT = 0.27; audio.playFootstep(0.4); } }
  kompor.forEach((q, i) => { if (!q.lit && (Math.hypot(q.root.position.x - p.x, q.root.position.z - p.z) < 2.6 || (i === 1 ? p.z < -13 && p.z > -16 : i === 0 && p.z < 6.6 && p.z > 3)) && (i < 2 || G.selesai)) { q.lit = true; G.cp = i; G.cpXp = G.xp; store.set({ cp: i, xp: G.xp, lawan2: i > 1 }); G.hp = Math.min(G.max, G.hp + G.max / 2); hud(); audio.playPickup(); catat('Kompor menyala. Kemajuan tersimpan.', 2400); world.puffs.burst(q.root.position, 0.9, 22, ['#ffb347', '#ff7a35', '#ffe08a'], 3, { g: 1, s0: 0.25, s1: 0.04 }); } });
  if (!A.beres[0] && p.z > KANAL.z0 && p.z < 6.2) mulaiLawan(0); else if (!A.beres[1] && p.z < -13.1 && p.z > GERBANG) mulaiLawan(1); else if (p.z > KANAL.z0 && p.z < KANAL.z0 + 1.1) { G.dari = p.clone(); G.it = 0; G.mode = 'ketepi'; } else if (!G.selesai && p.z < GERBANG - 1.8) mulaiKatup(); else if (G.selesai && !G.boss && kompor[2].lit && Math.hypot(p.x + 5.6, p.z + 18.9) > 2.9) boss.mulai(); else if (G.boss && p.z < UJUNG + 0.3) finish();
}
const kp = V(0, 0, 0), kl = V(0, 0, 0);
function update(dt) {
  const p = me.root.position; updateMati(dt);
  if (G.mode === null) jalan(dt); else if (G.mode === 'lawan') updateLawan(dt);
  else if (G.mode === 'ketepi') { G.it += dt; p.lerpVectors(G.dari, TITIK[0], ease(G.it / 0.35)); me.root.rotation.y = Math.PI; if (G.it > 0.35) mulaiLangkah(0); }
  else if (G.mode === 'langkah') updateLangkah(dt);
  else if (G.mode === 'masuk') { G.it += dt; const k = ease(G.it / 1.5); p.lerpVectors(G.dari, DIRI, k); me.root.rotation.y = k < 0.9 ? Math.atan2(DIRI.x - G.dari.x, DIRI.z - G.dari.z) : Math.PI; if (G.it > 1.9) siapKatup(); }
  else if (G.mode === 'katup') updateKatup(dt); else if (G.mode === 'surut') updateSurut(dt); else if (G.mode === 'boss' || G.mode === 'bossUlti') boss.update(dt); else if (G.mode === 'ulti') updateUlti(dt);
  if (G.mode === 'langkah' || G.mode === 'ketepi') { const a = TITIK[L.bagian] ?? p; world.arahkan(kp.set(p.x * 0.35, 4.3, Math.min(p.z, a.z) + 5.6), kl.set(p.x * 0.3, 0, p.z - 2.7), 56, 4.5); label.forEach((l, s) => { if (l.box.hidden) return; const q = L.titik[s][Math.round((L.titik[s].length - 1) / 2)]; if (s === L.jalur) world.screen(p, p.y + 2.35, xy); else world.screen(q, 1.9, xy); l.box.style.transform = `translate(${clamp(xy.x, 90, world.w - 90)}px, ${Math.max(80, xy.y)}px) translate(-50%, -50%)`; }); }
  world.busa.forEach((o, i) => { if (!o.visible) return; o.tunda -= dt; if (o.tunda < 0) o.k += (1 - o.k) * Math.min(1, dt * 9); o.scale.setScalar(Math.max(0.01, o.k * 0.66)); o.hentak = Math.max(0, (o.hentak ?? 0) - dt * 0.6); o.tenggelam *= 1 - Math.min(1, dt * 2); o.position.y = -0.28 + Math.sin(G.t * 2 + i) * 0.03 - o.hentak + o.tenggelam; });
  world.tinggi = airY(); if (G.mode === 'katup') p.y = 0; world.katup.rotation.z += (N.sudut - world.katup.rotation.z) * Math.min(1, dt * 9);
  if (G.mode === 'katup') { $('airBar').style.transform = `scaleX(${clamp(N.air)})`; $('air').classList.toggle('gawat', N.air > 0.7); world.turun = 0; }
}
const TOMBOL = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r' }, lepas = () => { keys.f = keys.b = keys.l = keys.r = 0; };
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (G.state !== 'main') { if (e.key === 'Enter' && document.activeElement?.tagName !== 'BUTTON') $(G.state === 'menu' ? 'play' : 'again').click(); return; }
  if (aktif()) { type(e); return; } const m = TOMBOL[e.code]; if (m) { e.preventDefault(); if (!G.mode) keys[m] = 1; }
});
addEventListener('keyup', (e) => { const m = TOMBOL[e.code]; if (m) keys[m] = 0; }); addEventListener('blur', lepas);
addEventListener('pointermove', (e) => { if (e.buttons && G.state === 'main' && !G.mode) { world.yaw -= e.movementX * 0.005; world.pitch = clamp(world.pitch + e.movementY * 0.004, -0.6, 1); } });
document.addEventListener('visibilitychange', () => { lepas(); audio.setPaused(document.hidden); });
const siap = menuRank(audio, (r) => { G.rank = r; }); $('play').onclick = async () => { await siap(); begin(null); }; $('cont').onclick = async () => { await siap(); begin(store.get()); }; $('again').onclick = () => begin(null); $('next').onclick = () => { location.href = './level3.html'; };
$('mute').onclick = (e) => { audio.init(); const off = !audio.sfxMuted; if (audio.sfxMuted !== off) audio.toggleSfxMute(); if (audio.bgmMuted !== off) audio.toggleBgmMute(); $('mute').textContent = off ? 'Suara: mati' : 'Suara: nyala'; e.currentTarget.blur(); }; $('mute').textContent = audio.sfxMuted && audio.bgmMuted ? 'Suara: mati' : 'Suara: nyala';

const simpanan = store.get(); reset(-1); $('cont').hidden = !simpanan; me.root.rotation.y = Math.PI * 0.86; audio.setBgm('menu'); let last = now();
function frame(t) {
  requestAnimationFrame(frame); const rdt = Math.min(0.05, Math.max(0.001, (t - last) / 1000)); last = t; if (document.hidden) return; G.jeda = Math.max(0, G.jeda - rdt); const dt = rdt * (G.jeda ? 0.06 : 1); G.t += dt;
  for (const q of G.queue) q.t -= dt; const due = G.queue.filter((q) => q.t <= 0); if (due.length) { G.queue = G.queue.filter((q) => q.t > 0); for (const q of due) q.f(); }
  if (G.state === 'main') update(dt); me.update(dt); efek.update(dt); kawan.forEach((b) => { if (b.root.visible) b.update(dt); }); if (boss.foe.root.visible) boss.foe.update(dt); kompor.forEach((k) => k.update(dt)); world.update(dt, me);
}
requestAnimationFrame(frame);
if (import.meta.env.DEV) window.__c = { sifat, G, L, N, A, kawan, T, world, me, buzzo, begin, reset, ulti, boss };
