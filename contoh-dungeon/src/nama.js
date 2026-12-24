// Nama panggilan untuk mode Tanpa Akhir. Selalu ditampilkan lewat textContent, tidak pernah lewat innerHTML.
import { $ } from './ui.js';
const SAVE = 'contoh_dungeon_nama', DEPAN = ['Sendok', 'Panci', 'Wajan', 'Teko', 'Garpu', 'Centong', 'Ember', 'Toples', 'Gelas', 'Kukusan'], BELAKANG = ['Lincah', 'Gesit', 'Nekat', 'Santai', 'Kilat', 'Ceria', 'Jitu', 'Kalem'];
const satu = (a) => a[Math.floor(Math.random() * a.length)];
export const rapikan = (s) => s.normalize('NFC').replace(/\s+/g, ' ').trim();
export const sah = (s) => /^[\p{L}\p{N} ]{2,16}$/u.test(s);
export function namaAcak() { let n; do n = `${satu(DEPAN)} ${satu(BELAKANG)} ${Math.floor(Math.random() * 90) + 10}`; while (!sah(n)); return n; }
export function bacaNama() { try { const n = localStorage.getItem(SAVE); return n && sah(n) ? n : ''; } catch { return ''; } }

/** Layar isi nama. cek(nama) boleh menolak dengan mengembalikan pesan. Selesai dengan nama yang sudah tersimpan. */
export function isiNama(cek = async () => '') {
  const layar = $('nama'), isi = $('namaIsi'), pesan = $('namaPesan'); isi.value = bacaNama() || namaAcak(); pesan.textContent = ''; layar.classList.add('on'); isi.focus(); isi.select();
  return new Promise((selesai) => {
    let sibuk = false;
    const kirim = async () => { if (sibuk) return; const n = rapikan(isi.value); if (!sah(n)) { pesan.textContent = 'Pakai 2 sampai 16 huruf, angka, atau spasi.'; isi.focus(); return; } sibuk = true; pesan.textContent = ''; const tolak = await cek(n); sibuk = false; if (tolak) { pesan.textContent = tolak; isi.focus(); isi.select(); return; } try { localStorage.setItem(SAVE, n); } catch { /* mode privat */ } removeEventListener('keydown', tombol, true); layar.classList.remove('on'); isi.blur(); selesai(n); };
    // Ditangkap lebih dulu supaya Enter di sini tidak ikut menekan tombol Mulai di belakangnya.
    const tombol = (e) => { e.stopImmediatePropagation(); if (e.key === 'Enter' && !e.isComposing && document.activeElement?.tagName !== 'BUTTON') { e.preventDefault(); kirim(); } };
    addEventListener('keydown', tombol, true); $('namaOk').onclick = kirim; $('namaAcak').onclick = () => { isi.value = namaAcak(); pesan.textContent = ''; isi.focus(); isi.select(); };
  });
}
