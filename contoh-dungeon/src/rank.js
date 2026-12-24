// Tes mengetik singkat sebelum main. Hasilnya menentukan rank, dan rank menentukan kerasnya musuh dan rintangan.
import { classifyKey } from '../../perabot-kombat-3d/src/game/typingEngine.js';
import { $, teksView } from './ui.js';
import { menuTokoh } from './tokoh.js';
const SAVE = 'contoh_dungeon_rank', LAMA = 30;
// luka: pengali HP yang hilang. gelombang: kawanan di pertarungan kedua. sela: detik antar serangan Buzzo. penyerang: Buzzo yang boleh menyerang bersamaan. besar: berapa Buzzo besar per gelombang. putaran: kalimat katup. air: detik sampai penuh pada tempo 1.
export const RANK = [
  { id: 'suam', acuan: 15, nama: 'Anyep', min: 0, isi: 'Musuh sabar, kata lebih sedikit. Fokus ke ketepatan dulu.', awal: 15, luka: 0.55, gelombang: 2, sela: 3.4, penyerang: 1, besar: 0, putaran: 2, air: 32, bossHp: 260, katupBoss: 1 },
  { id: 'hangat', acuan: 27, nama: 'Hangat', min: 20, isi: 'Musuh santai, tapi typo tetap dibalas.', awal: 27, luka: 0.7, gelombang: 2, sela: 3.0, penyerang: 1, besar: 1, putaran: 3, air: 34, bossHp: 340, katupBoss: 2 },
  { id: 'panas', acuan: 44, nama: 'Panas', min: 35, isi: 'Kecepatan lo di atas rata-rata. Musuhnya juga.', awal: 44, luka: 0.85, gelombang: 3, sela: 2.8, penyerang: 1, besar: 1, putaran: 3, air: 30, bossHp: 440, katupBoss: 2 },
  { id: 'mendidih', acuan: 65, nama: 'Mendidih', min: 55, isi: 'Tidak ada ampun. Dua musuh bisa menyerang bersamaan.', awal: 60, luka: 1, gelombang: 3, sela: 2.1, penyerang: 2, besar: 2, putaran: 4, air: 27, bossHp: 540, katupBoss: 2 }];
const KALIMAT = ['pagi ini dapur masih sepi dan kopi baru saja diseduh', 'nasi hangat di atas meja menunggu semua orang pulang', 'hujan turun pelan sementara air di panci mulai mendidih', 'sendok kecil itu jatuh ke lantai lalu hilang di bawah lemari', 'bau roti bakar memenuhi rumah sampai ke ruang tamu', 'dia menutup keran rapat rapat supaya air tidak menetes lagi'];

/** WPM bersih = WPM dikali akurasi, supaya mengetik asal cepat tidak menaikkan rank. */
export const dariHasil = (wpm, akurasi) => RANK.findLast((r) => wpm * akurasi / 100 >= r.min) ?? RANK[0];
export function bacaRank() { try { const v = JSON.parse(localStorage.getItem(SAVE)), r = RANK.find((x) => x.id === v?.id); return r ? { ...r, wpm: v.wpm, akurasi: v.akurasi } : null; } catch { return null; } }
export const gantiRank = (id, wpm, akurasi) => simpan(id, wpm, akurasi);
function simpan(id, wpm, akurasi) { try { localStorage.setItem(SAVE, JSON.stringify({ id, wpm, akurasi })); } catch { /* mode privat */ } return bacaRank() ?? RANK.find((r) => r.id === id); }
/** Kecepatan musuh: 40 WPM = 1. Pemain pelan mendapat musuh pelan. */
export const tempoDari = (wpm, rank) => Math.min(1.7, Math.max(0.42, (wpm || rank.wpm || rank.awal) / 40));

/** Level 3 ke atas: tempo dasar dari rank, hanya sebagian mengikuti WPM, jadi mengetik lebih cepat memang terasa lebih ringan. */
export const tempoRank = (wpm, rank) => rank.acuan / 40 * Math.min(1.2, Math.max(0.8, Math.sqrt((wpm || rank.wpm || rank.acuan) / rank.acuan)));
/** Daftar kata untuk rank ini dari { pendek, sedang, panjang }. */
export const kataRank = (d, rank) => ({ suam: ['pendek'], hangat: ['pendek', 'sedang'], panas: ['pendek', 'sedang', 'panjang'], mendidih: ['sedang', 'panjang'] })[rank.id].flatMap((k) => d[k]);

let el;
function pasang() {
  el = document.createElement('div'); el.className = 'cover tes'; el.innerHTML = '<div class="panel"><h1 id="tesJudul"></h1><p id="tesInfo"></p><div id="tesKotak"></div><div class="bar"><i id="tesBar"></i></div><div class="row" id="tesTombol"></div></div>'; $('ui').append(el);
  return teksView($('tesKotak'));
}
let view;
/** Membuka tes; selesai dengan rank yang tersimpan. */
export function tesRank(audio) {
  view ??= pasang(); audio.init(); el.classList.add('on'); const tombol = $('tesTombol');
  return new Promise((selesai) => {
    let i, teks, mulai, benar, total, jam, urut, aktif;
    const btn = (t, f, cls = '') => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.className = cls; b.onclick = f; return b; };
    const tutup = (r) => { clearInterval(jam); removeEventListener('keydown', ketik, true); el.classList.remove('on'); selesai(r); };
    const baris = () => { teks = KALIMAT[urut[0]]; urut.push(urut.shift()); i = 0; view.set(teks); view.cur(0); };
    function ulang() {
      clearInterval(jam); urut = KALIMAT.map((_, n) => n).sort(() => Math.random() - 0.5); mulai = benar = total = 0; aktif = true; $('tesJudul').textContent = 'Pemanasan'; $('tesInfo').textContent = 'Ketik kalimat di bawah selama 30 detik. Waktu mulai saat huruf pertama ditekan. Salah ketik? Langsung ketik huruf yang benar.';
      $('tesKotak').hidden = false; $('tesBar').parentNode.hidden = false; $('tesBar').style.transform = 'scaleX(1)'; tombol.replaceChildren(btn('Lewati, pakai Hangat', () => tutup(simpan('hangat', 0, 0)))); baris();
    }
    function hasil() {
      aktif = false; clearInterval(jam); const wpm = Math.round(benar / 5 / (LAMA / 60)), ak = total ? benar / total * 100 : 0, r = dariHasil(wpm, ak); audio.playVictory(); $('tesJudul').textContent = `Rank ${r.nama}`; $('tesInfo').textContent = `${wpm} WPM, akurasi ${ak.toFixed(0)}%. ${r.isi}`; $('tesKotak').hidden = true; $('tesBar').parentNode.hidden = true;
      const ok = btn('Pakai rank ini', () => tutup(simpan(r.id, wpm, ak)), 'go'); tombol.replaceChildren(ok, btn('Ulangi tes', ulang)); setTimeout(() => ok.focus(), 700);
    }
    function ketik(e) {
      if (e.metaKey || e.ctrlKey || e.altKey || e.key === 'Tab') return; e.stopImmediatePropagation(); if (!aktif) return; if (e.key === 'Enter' && document.activeElement?.closest?.('.tes')) return;
      const k = classifyKey(e); if (k === null || k.length > 1) return; e.preventDefault(); if (e.repeat) return;
      if (!mulai) { mulai = performance.now(); document.activeElement?.blur?.(); jam = setInterval(() => { const s = (performance.now() - mulai) / 1000; $('tesBar').style.transform = `scaleX(${Math.max(0, 1 - s / LAMA)})`; if (s >= LAMA) hasil(); }, 100); }
      total++; const ok = teks[i] === k; view.tanda(i, ok); if (!ok) { audio.playKeyTypo(); view.goyang(); return; } audio.playKeyHit(); benar++; if (++i === teks.length) baris(); else view.cur(i);
    }
    addEventListener('keydown', ketik, true); ulang();
  });
}
/** Baris rank di menu + tombol tes ulang. ganti(rank) dipanggil setiap rank berubah. */
export function menuRank(audio, ganti) {
  menuTokoh(); const p = document.createElement('p'), t = document.createElement('span'), b = document.createElement('button'); p.className = 'rank'; b.type = 'button'; p.append(t, b); $('menu').querySelector('.row').before(p);
  const isi = () => { const r = bacaRank(); t.textContent = r ? `Rank ${r.nama}${r.wpm ? ` (${r.wpm} WPM)` : ''}` : 'Belum ada rank'; b.textContent = r ? 'Tes ulang' : 'Tes 30 detik'; };
  b.onclick = async () => { ganti(await tesRank(audio)); isi(); b.blur(); }; isi();
  /** Dipakai tombol mulai: tes dulu kalau belum pernah. */
  return async () => { let r = bacaRank(); if (!r) { r = await tesRank(audio); isi(); } ganti(r); };
}
