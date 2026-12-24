// Mode Tanpa Akhir, tahap 1: gelombang campuran keroco Level 1 sampai 5 tanpa habis di gudang Level 1, skor, dan rekor pribadi per rank di browser ini.
import './layar.js';
import * as THREE from 'three';
import { AudioEngine } from '../../perabot-kombat-3d/src/game/audio.js';
import { loadModel } from './look.js';
import { buatAdegan, buatHero, modelHero } from './pemain.js';
import { Antsy, Buzzo } from './actors.js';
import { Flikka } from './tokoh3.js';
import { Skru } from './tokoh4.js';
import { Shroomi } from './tokoh5.js';
import { Dunia, halo } from './dunia.js';
import { Ombak } from './kopi.js';
import { ombakKopi } from './ombakulti.js';
import { $, catat, kilas, pop, teksView } from './ui.js';
import { buatDasar } from './dasar.js';
import { buatKawanan } from './kawanan.js';
import { pilihBeda } from './alur.js';
import { SKILL, U } from './kartu.js';
import { gantiRank, kataRank, RANK, tempoRank } from './rank.js';
import { HERO, terbuka } from './tokoh.js';
import { AKHIR } from './kataakhir.js';
import { tumbuhRank } from './kata5.js';
import { bacaNama, isiNama } from './nama.js';
import { bukaKartu } from './kartuhasil.js';
import { buka, daftar, kalimat, kirim, kirimLama, kirimTertunda, mulaiMain, pasangPapan } from './papan.js';
import { buatBos } from './bosakhir.js';
import { adaBos, banding, besar, bosKe, DATANG, jumlah, kaliTempo, lukaGelombang, pengacak, penyerang, pulihSetelah, rankHasil, skorGelombang, skorKata, susunan } from './aturanakhir.js';
if (!terbuka()) location.replace('./index.html');
const V = (x, y, z) => new THREE.Vector3(x, y, z), TEMPAT = V(0, 0, 2.4), RUMAH = V(0, 0, -1.6), REKOR = 'contoh_dungeon_rekor', EMAS = 4;

class Gudang extends Dunia {
  async load() { await super.load(); this.siapKamera(); }
  update(dt, me) { this.kamera(dt); super.update(dt, me, me); }
}
/** Antsy memakai nama gerak Level 1; kawanan memakai nama gerak yang umum. */
const GERAK = { incar: 'siap', sambar: 'gigit', kena: 'kejut', terpelanting: 'mati' };
class Semut extends Antsy { play(n) { super.play(GERAK[n] ?? n); } }

const world = new Gudang($('scene')), audio = new AudioEngine(), [H, ...M] = await Promise.all([modelHero(), ...['antsy', 'buzzo', 'flikka', 'skru', 'shroomi'].map(loadModel)]); await world.load();
const me = buatHero(H), p = me.root.position, ribut = buatAdegan(world), S = { n: 0, skor: 0, combo: 0, terbaik: 0, kata: 0, salah: {}, seed: 0, acak: Math.random, lama: [], emas: '' };
const D = buatDasar({ world, me, audio, SAVE: 'contoh_dungeon_tanpaakhir', kompor: [], ombak: new Ombak(world.scene), mulai: 'Bertahan selama mungkin!', selesai: '', lanjut: './index.html', pesanXp: 'XP penuh! Ketik kartu emas untuk ulti.',
  tempo: (wpm, rank) => tempoRank(wpm, rank) * kaliTempo(rank.id, Math.max(1, S.n)),
  reset() { kawan.reset(); bos.reset(); diBos = false; Object.values(kolam).flat().forEach((b) => { b.root.visible = false; b.hidup = false; b.s = ''; b.stop(); }); isiNamaMusuh('antsy'); kawan.A.ke = 0; hapusEmas(); Object.assign(S, { n: 0, skor: 0, combo: 0, terbaik: 0, kata: 0, salah: {}, lama: [] }); S.seed = Math.floor(Math.random() * 2 ** 32); S.acak = pengacak(S.seed); p.copy(TEMPAT); D.ombak.set(0, 0, 1, 0); ribut?.hilang(); papan(); },
  langkah() { S.log = []; S.t0 = performance.now(); S.main = mulaiMain(G.rank.id, HERO.id, bacaNama()); kawan.mulai([{ n: jumlah(1) }]); }, kalah: berakhir });
const { G, T, after } = D;
function papan() { $('gel').textContent = `Gelombang ${Math.max(1, S.n)}`; $('skor').textContent = S.skor.toLocaleString('id-ID'); $('combo').textContent = S.combo > 1 ? `Combo ${S.combo}` : ''; }

// ---------- gelombang ----------
// sifat tiap jenis dibaca kawanan dari badan musuhnya: darat, tinggi (label), warna, suara, redup.
const JENIS = {
  antsy: { buat: (m) => new Semut(m), jumlah: 4, nama: ['Antsy', 'Kali ini bawa satu kampung.'], ukuran: 1.05, sifat: { darat: true, tinggi: 1.75, suara: 'kecoa', warna: ['#8d4e25', '#f3e3c3', '#9dbb58'] } },
  buzzo: { buat: (m) => new Buzzo(m), jumlah: 2, nama: ['Buzzo', 'Berdengung dulu, menusuk belakangan.'], ukuran: 1.15, sifat: { darat: false, tinggi: 1.15, suara: 'blender', warna: ['#7d8f9a', '#e8eef0', '#4fb3b0'] } },
  flikka: { buat: (m) => new Flikka(m), jumlah: 2, nama: ['Flikka', 'Katanya meredup. Baca dulu!'], ukuran: 1.15, sifat: { darat: false, tinggi: 1.15, suara: 'kabel', redup: true, warna: ['#ffd27a', '#f7e3b6', '#a86f42', '#ffffff'] } },
  skru: { buat: (m) => new Skru(m), jumlah: 2, nama: ['Skru', 'Lepas helmnya dulu, baru kalahkan.'], ukuran: 1.05, sifat: { darat: true, tinggi: 2.05, suara: 'kecoa', warna: ['#e8a62c', '#c3ccc9', '#ffdf7a', '#8a969a'] } },
  shroomi: { buat: (m) => new Shroomi(m), jumlah: 2, nama: ['Shroomi', 'Katanya tumbuh. Ketik lagi!'], ukuran: 1.4, sifat: { darat: true, tinggi: 1.75, suara: 'spons', warna: ['#ff9a5e', '#fff6dc', '#c8472f', '#a9c95e'] } },
};
const kolam = Object.fromEntries(Object.entries(JENIS).map(([id, j], i) => [id, Array.from({ length: j.jumlah }, () => { const b = Object.assign(j.buat(M[i]), j.sifat, { jenis: id }); b.root.visible = false; world.scene.add(b.root); return b; })]));
const cahaya = halo(); kolam.flikka.forEach((f) => { const s = f.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: cahaya, color: '#ffb84a', blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.scale.setScalar(1.7); s.position.y = -0.4; f.root.add(s); });
D.tiap.push((dt) => kolam.flikka.forEach((f) => { if (f.root.visible) f.halo.material.opacity += ((f.hidup && f.terang ? 0.85 + Math.sin(G.t * 9 + f.ph) * 0.1 : 0.12) - f.halo.material.opacity) * Math.min(1, dt * 8); }));
function isiNamaMusuh(id) { const [b, s] = JENIS[id].nama; $('name').children[0].textContent = b; $('name').children[1].textContent = s; }
const ekor = kolam.antsy.slice(), duaKata = (b) => b.jenis === 'skru' || b.jenis === 'shroomi', ukuran = (b) => (b.awal > 1 && !duaKata(b) ? 1.7 : b.jenis === 'shroomi' && b.sisa?.length ? 0.95 : JENIS[b.jenis].ukuran);
const satu = (a) => a[Math.floor(S.acak() * a.length)];
const kawan = buatKawanan(D, { ekor, skala: ukuran, get sela() { return G.rank.sela; }, get dmg() { return lukaGelombang(G.rank.id, S.n); }, penyerang: () => penyerang(G.rank.id, S.n),
  pilih(n, ke) { S.n = ke; bos.muat(ke); G.tempo = tempoRank(T.wpm(), G.rank) * kaliTempo(G.rank.id, ke); papan();
    const J = susunan(ke, S.acak), ambil = {}; J.forEach((j, i) => { ekor[i] = kolam[j][ambil[j] = (ambil[j] ?? -1) + 1]; }); for (let i = n; i < 4; i++) ekor[i] = kolam.antsy[3]; // 4 tempat; sisanya tidak dipakai
    const baru = ke > 1 && J.find((j) => DATANG[j] === ke); if (baru) { isiNamaMusuh(baru); kilas($('name'), 3000); }
    const K = kataRank(AKHIR, G.rank), Tb = tumbuhRank(G.rank); return pilihBeda(n, (i) => { if (J[i] === 'shroomi') return satu(Tb); if (!((besar(ke) && i < 2) || J[i] === 'skru')) return K.map((w) => [w]); let a, b; do { a = satu(K); b = satu(K); } while (a === b); return [[a, b]]; }, S.lama, S.acak); },
  mulai(b) { b.size = ukuran(b); if (b.jenis === 'skru') b.helm = true; }, tahap(b) { if (b.jenis === 'skru') { b.helm = false; audio.tone([1500, 700], 0.18, 0.2, { type: 'triangle' }); } else if (b.jenis === 'shroomi') audio.tone([260, 720], 0.24, 0.2, { type: 'triangle' }); world.puffs.burst(b.root.position, 1.2, 14, b.warna, 4, { s0: 0.22, s1: 0.06 }); },
  antara(lanjut) {
    const n = S.n, akhirLima = besar(n) || adaBos(n), a = D.pulih(pulihSetelah(G.rank.id, n)); S.skor += skorGelombang(n); papan(); hapusEmas(); audio.playPickup(); if (akhirLima) me.play('senang'); if (a) pop(world, p, 2, `+${Math.round(a)} HP`, 'heal');
    catat(akhirLima ? `Gelombang ${n} lewat! Tarik napas dulu.` : `Gelombang ${n + 1}`, akhirLima ? 3000 : 1300);
    if (akhirLima) after(4.2, () => { if (G.mode === 'lawan') { me.stop(); catat(`Gelombang ${n + 1}`, 1300); } }); else if (adaBos(n + 1)) catat(`Gelombang ${n + 1}: ${NAMA_BOS[bosKe(n + 1)]} datang!`, 2000); else if (besar(n + 1)) catat(`Gelombang ${n + 1}: yang besar datang!`, 1700);
    after(akhirLima ? 5.4 : adaBos(n + 1) ? 1.2 : 0.6, () => { if (G.mode !== 'lawan') return; if (adaBos(n + 1)) { masukBos(n + 1, lanjut); return; } kawan.A.rencana.push({ n: jumlah(n + 1) }); lanjut(); pasangEmas(); });
  } });

// ---------- ulti: kartu emas di bawah layar, menghabisi satu gelombang ----------
const kartuEmas = (() => { const d = document.createElement('div'); d.className = 'card gold'; const v = teksView(d), k = document.createElement('small'), a = document.createElement('b'), b = document.createElement('span'); a.textContent = SKILL[U].name; b.textContent = 'ULTI  satu gelombang'; k.append(a, b); d.append(k); $('goldBoss').append(d); v.efek = b; return v; })();
const slotEmas = () => (G.mode === 'bos' ? 1 : EMAS);
function hapusEmas() { S.emas = ''; T.ganti(slotEmas(), ''); $('goldBoss').classList.remove('on'); }
/** Dipasang hanya kalau huruf awalnya tidak bentrok dengan kata musuh yang masih ada. */
function pasangEmas() {
  if (S.emas || G.xp < 100 || !(G.mode === 'lawan' ? hidup() : bos.main())) return; const h = new Set(G.mode === 'bos' ? [bos.huruf[0]] : ekor.flatMap((b, i) => (b.hidup ? [T.teks[i], ...b.sisa] : [])).map((w) => w?.[0])), d = SKILL[U].words.filter((w) => !h.has(w[0])); if (!d.length) return;
  S.emas = satu(d); kartuEmas.efek.textContent = G.mode === 'bos' ? 'ULTI  setara 2 kata' : 'ULTI  satu gelombang'; T.ganti(slotEmas(), S.emas); kartuEmas.set(S.emas); $('goldBoss').classList.add('on'); D.mark();
}
const hidup = () => ekor.some((b) => b.hidup), K = { p: V(0, 0, 0), l: V(0, 0, 0), fov: 50, dim: 0, glow: 0, gy: 2, gz: 0 }, sasaran = V(0, 0, 0); let ut = 0, pecah = false, diBos = false;
function ulti() { G.xp = 0; D.hud(); hapusEmas(); diBos = G.mode === 'bos'; if (diBos) bos.ultiMulai(); else kawan.tutup(); G.mode = 'ulti'; ut = 0; pecah = false; world.cine = K; document.body.classList.add('cine'); kilas($('ulti'), 1200); me.play('ulti'); me.ut = 0; audio.duck(); if (!ribut) { audio.noise('bandpass', [180, 2600], 1, 0.3, { q: 1.6, attack: 0.6 }); audio.tone([48, 110], 1, 0.45, { type: 'triangle', attack: 0.5 }); } }
D.mode.ulti = { kebal: () => true, update(dt) {
  const t = ut += dt; if (ribut) ribut.adegan(t, dt, { me, q: sasaran, foe: diBos ? bos.foe : null, K, tempat: TEMPAT, rumah: RUMAH, audio }); else ombakKopi(t, { me, ombak: D.ombak, world, tempat: TEMPAT, rumah: RUMAH, K });
  if (t > 2.85 && !pecah) { pecah = true; world.shake = 0.9; $('flash').animate([{ opacity: 0.85 }, { opacity: 0 }], { duration: 420 }); audio.playImpact(1); audio.playCrit(); audio.noise('lowpass', [5200, 260], 1.2, 0.6, { pink: true }); world.puffs.burst(RUMAH, 0.8, 90, [...HERO.warna, '#8d4e25'], 8, { s0: 0.4, s1: 0.1, g: -13, up: 1.5, life: 1 }); if (diBos) bos.ultiKena(); else kawan.habisi(); }
  if (t > 3.7) { document.body.classList.remove('cine'); world.cine = null; D.ombak.set(0, 0, 1, 0); ribut?.hilang(); p.copy(TEMPAT); me.stop(); me.root.rotation.y = Math.PI; if (diBos) { G.mode = 'bos'; bos.ultiUsai(); } else { G.mode = 'lawan'; kawan.cekHabis(); } }
} };

// ---------- mengetik: skor di atas aturan kawanan ----------
const lawan = D.mode.lawan, asli = { ketik: lawan.ketik, esc: lawan.esc, tutup: lawan.tutup };
lawan.aktif = () => (hidup() ? [...kawan.label, kartuEmas] : null);
lawan.tutup = () => { asli.tutup(); $('goldBoss').classList.remove('on'); };
lawan.esc = (i) => { if (i !== EMAS) return asli.esc(i); T.ganti(EMAS, S.emas); kartuEmas.set(S.emas); return true; };
/** Skor satu kata yang baru selesai, sama untuk keroco dan boss. */
function dapat(slot, q) { const bersih = !T.salah[slot], x = skorKata(T.teks[slot].length, bersih, S.combo); S.skor += x; S.kata++; S.log.push([T.teks[slot].length, bersih ? 0 : 1, Math.round(performance.now() - S.t0)]); S.combo = bersih ? S.combo + 1 : 0; S.terbaik = Math.max(S.terbaik, S.combo); papan(); pop(world, q, 2.3, `+${x}`, 'small'); }
function salahKetik(r) { S.combo = 0; const h = T.teks[r.slot]?.[r.index]; if (h && h !== ' ') S.salah[h] = (S.salah[h] ?? 0) + 1; papan(); }
lawan.ketik = (r) => {
  if (r.type === 'typo') { salahKetik(r); asli.ketik(r.slot === EMAS ? { ...r, slot: -1 } : r); return; }
  if (r.type !== 'complete') { asli.ketik(r); return; }
  dapat(r.slot, r.slot === EMAS ? p : ekor[r.slot].root.position);
  if (r.slot === EMAS) { ulti(); return; }
  if (HERO.id === 'pulen' && ekor[r.slot].sisa.length && D.sifat.kali() > 1) ekor[r.slot].sisa = []; // Matang: yang besar tumbang dengan satu kata
  asli.ketik(r); pasangEmas();
};

// ---------- boss setiap 10 gelombang ----------
const NAMA_BOS = { chroachone: 'ChroachOne', sporge: 'Sporge', voltangle: 'Voltangle', blendread: 'Blendread', siputra: 'Siputra' };
const bos = buatBos(D, { tempat: TEMPAT, rumah: RUMAH, kartuEmas, emas: () => S.emas, dapat, ulti, pasangEmas,
  // pengacak sendiri per boss, jadi susunan keroco setelahnya tidak ikut bergeser
  pilihKata(n, ke, larang) { if (!ke) { S.acakBos = pengacak(S.seed ^ n * 7919); S.lamaBos = []; } const d = kataRank(AKHIR, G.rank).filter((w) => w[0] !== larang && !S.lamaBos.includes(w)), w = d[Math.floor(S.acakBos() * d.length)]; S.lamaBos.push(w); return w; },
  menang(n) { G.mode = 'lawan'; world.mode = 'kawanan'; audio.setBgm('combat'); S.n = n; kawan.A.ke = n; kawan.jeda(); } });
const ketikBos = D.mode.bos.ketik; D.mode.bos.ketik = (r) => { if (r.type === 'typo') salahKetik(r); ketikBos(r); };
/** Boss menggantikan satu gelombang. Kalau modelnya belum selesai diunduh ditunggu sebentar; kalau gagal, gelombangnya diisi keroco. */
function masukBos(n, lanjut, sisa = 16) {
  if (bos.ada(n)) { S.n = n; G.tempo = tempoRank(T.wpm(), G.rank) * kaliTempo(G.rank.id, n); papan(); kawan.A.rencana.push({ n: 0 }); bos.mulai(n); return; }
  if (sisa) { bos.muat(n); after(0.5, () => { if (G.mode === 'lawan') masukBos(n, lanjut, sisa - 1); }); return; } kawan.A.rencana.push({ n: jumlah(n) }); lanjut(); pasangEmas();
}

// ---------- hasil dan rekor pribadi ----------
const bacaRekor = () => { try { return JSON.parse(localStorage.getItem(REKOR)) ?? {}; } catch { return {}; } };
function berakhir() { catat('HP habis.', 1600); after(1.9, tampilkan); }
function tampilkan() {
  const w = Math.round(T.wpm()), ak = T.akurasi(), semua = bacaRekor(), main = G.rank;
  // Sengaja memakai rank rendah tidak menguntungkan: hasilnya masuk rank yang sesuai kecepatan.
  const akurasi = Math.round(ak * 10) / 10, r = RANK.find((x) => x.id === rankHasil(main.id, S.log.reduce((a, k) => a + k[0], 0), w, akurasi)), naik = r.id !== main.id, hasil = { gelombang: S.n, skor: S.skor, wpm: w, akurasi, nama: bacaNama(), tokoh: HERO.id, papan: 1 }, lama = semua[r.id], baru = !lama || banding(hasil, lama) > 0;
  if (baru) { try { localStorage.setItem(REKOR, JSON.stringify({ ...semua, [r.id]: hasil })); } catch { /* mode privat */ } }
  const s = Math.round((performance.now() - G.started) / 1000), huruf = Object.entries(S.salah).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([h]) => h.toUpperCase()), beda = lama ? lama.gelombang - S.n : 0;
  $('endTitle').textContent = `Gelombang ${S.n}`; $('endText').textContent = `${bacaNama()}, rank ${main.nama}.`;
  const isi = [['Skor', S.skor.toLocaleString('id-ID')], ['Kecepatan', `${w} WPM`], ['Akurasi', `${ak.toFixed(1)}%`], ['Combo terbaik', S.terbaik], ['Bertahan', `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`], ['Sering salah', huruf.join(', ') || 'Tidak ada']];
  $('hasil').replaceChildren(...isi.flatMap(([a, b]) => { const x = document.createElement('dt'), y = document.createElement('dd'); x.textContent = a; y.textContent = b; return [x, y]; }));
  $('rekor').textContent = (naik ? `Kecepatan lo sudah setara rank ${r.nama}, jadi hasil ini dihitung di sana. ` : '') + (!lama ? `Rekor pertama lo di rank ${r.nama}!` : baru ? `Rekor baru! Sebelumnya gelombang ${lama.gelombang}, skor ${lama.skor.toLocaleString('id-ID')}.` : beda ? `Kurang ${beda} gelombang dari rekor lo.` : `Gelombangnya sama dengan rekor lo, kurang ${(lama.skor - S.skor).toLocaleString('id-ID')} skor.`);
  $('naik').hidden = !naik; $('naik').textContent = `Main di rank ${r.nama}`; $('naik').onclick = () => { G.rank = gantiRank(r.id, w, ak); D.begin(null); };
  G.state = 'selesai'; $('end').classList.add('on'); audio.setBgm('menu'); S.kartu = { nama: bacaNama(), rank: r.nama, gelombang: S.n, skor: S.skor, wpm: w, akurasi, kata: S.kata, combo: S.terbaik, baru: baru && !!lama }; kirimHasil(r.id, { gelombang: S.n, skor: S.skor, wpm: w, akurasi, kata: S.log }, S.main);
}
/** Mengirim ke papan online, lalu menulis peringkatnya. Layar hasil tidak menunggu. */
async function kirimHasil(rank, isi, janji) {
  const P = $('peringkat'), masih = () => S.main === janji; P.textContent = 'Mengirim ke papan skor...'; const id = await janji, h = id ? await kirim({ id, ...isi }) : null; if (!masih()) return;
  if (h?.ok) { P.textContent = h.isi.ditahan ? 'Cepat banget! Hasil ini dicek dulu sebelum tampil di papan.' : kalimat(h.isi.papan); const aku = h.isi.papan.baris.find((b) => b.saya); if (aku && aku.gelombang === isi.gelombang && aku.skor === isi.skor) Object.assign(S.kartu, { no: aku.no, semua: h.isi.papan.semua }); buka(h.isi.papan.rank, h.isi.papan); return; }
  P.textContent = h?.kode ? h.isi.pesan : id ? 'Papan sedang tidak bisa dihubungi. Hasil ini dikirim lagi saat lo membuka halaman ini berikutnya.' : 'Papan sedang tidak bisa dihubungi, jadi hasil ini hanya tersimpan di komputer ini.'; buka(rank);
}

$('bagikan').onclick = (e) => { e.currentTarget.blur(); bukaKartu(S.kartu, { world, me, foe: S.n > 10 ? bos.milik(Math.floor((S.n - 1) / 10) * 10) : null, sembunyi: [...Object.values(kolam).flat(), ...(bos.foe ? [bos.foe] : [])], rumah: RUMAH }, NAMA_BOS); };

// ---------- menu ----------
D.jalankan();
const sapa = () => { const r = bacaRekor(), x = RANK.filter((k) => r[k.id]).map((k) => `${k.nama} gelombang ${r[k.id].gelombang}`); $('halo').textContent = `Halo, ${bacaNama()}!${x.length ? ` Rekor lo: ${x.join(', ')}.` : ''}`; };
$('gantiNama').onclick = async (e) => { e.currentTarget.blur(); await isiNama(daftar); sapa(); buka(G.rank.id); }; $('gantiTokoh').onclick = () => location.reload();
pasangPapan(G.rank.id);
// Memilih tokoh memuat ulang halaman; namanya tidak perlu ditanya lagi.
if (!(bacaNama() && performance.getEntriesByType('navigation')[0]?.type === 'reload')) await isiNama(daftar); else if (!localStorage.getItem('contoh_dungeon_pemain')) await daftar(bacaNama()); sapa();
kirimTertunda().then(() => kirimLama(bacaRekor())).then(() => { if (G.state === 'menu') buka(G.rank.id); });
if (import.meta.env.DEV) window.__c = { D, G, T, S, bos, kolam, kawan, ekor, world, me, pasangEmas };
