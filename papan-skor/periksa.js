// Pemeriksaan tanpa database: putaran, nama, dan kewajaran hasil main.
import { adaBos, besar, rankHasil, skorGelombang, skorKata } from '../contoh-dungeon/src/aturanakhir.js';

// ---------- putaran ----------
export const LAMA_PUTARAN = Number(process.env.HARI_PUTARAN || 2) * 86400e3;
const AWAL = Date.parse('2026-12-25T00:00:00+07:00'), TENGGANG = 15 * 60e3;
/** Nomor putaran dari jam server. Papan berganti pukul 00.00 WIB tanpa jadwal penghapusan. */
export const putaran = (t) => Math.max(0, Math.floor((t - AWAL) / LAMA_PUTARAN));
export const akhirPutaran = (n) => AWAL + (n + 1) * LAMA_PUTARAN;
/** Main yang melewati jam reset tetap masuk putaran saat dimulai, asal selesai dalam 15 menit. */
export const putaranHasil = (mulai, selesai) => { const a = putaran(mulai); return selesai <= akhirPutaran(a) + TENGGANG ? a : putaran(selesai); };

// ---------- nama ----------
export const rapikan = (s) => String(s ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
export const namaSah = (s) => /^[\p{L}\p{N} ]{2,16}$/u.test(s);
const ANGKA = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 6: 'g', 7: 't', 8: 'b', 9: 'g' };
export const kunci = (s) => s.normalize('NFKC').toLowerCase().replace(/ /g, '');
// "bagian" ditolak di mana pun; "utuh" hanya kalau berdiri sebagai satu kata, supaya nama biasa seperti "Kasur" tidak ikut kena.
const BAGIAN = ['kontol', 'memek', 'ngentot', 'ngentod', 'entot', 'jembut', 'bangsat', 'bajingan', 'pepek', 'lonte', 'pelacur', 'ngewe', 'jancok', 'jancuk', 'keparat', 'goblok', 'fuck', 'bitch', 'nigger', 'nigga', 'porn', 'bokep', 'pussy', 'hitler'], UTUH = ['perek', 'anjing', 'anjeng', 'asu', 'babi', 'monyet', 'tolol', 'tai', 'taik', 'setan', 'kimak', 'pukimak', 'puki', 'tempik', 'itil', 'pantek', 'ewe', 'colmek', 'coli', 'sange', 'dick', 'cock', 'cunt', 'shit', 'rape', 'nazi', 'sex', 'seks', 'admin'];
export function kasar(s) {
  const huruf = s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/\d/g, (d) => ANGKA[d] ?? d), rapat = huruf.replace(/ /g, ''), tunggal = rapat.replace(/(.)\1+/g, '$1');
  return BAGIAN.some((k) => rapat.includes(k) || tunggal.includes(k.replace(/(.)\1+/g, '$1'))) || UTUH.includes(rapat) || UTUH.includes(tunggal) || huruf.split(' ').some((k) => UTUH.includes(k));
}

// ---------- hasil ----------
export const RANK = ['suam', 'hangat', 'panas', 'mendidih'], TOKOH = ['mugsy', 'kipli', 'pulen'];
const bulat = (x, a, b) => Number.isInteger(x) && x >= a && x <= b, angka = (x, a, b) => typeof x === 'number' && Number.isFinite(x) && x >= a && x <= b;
/** Waktu tercepat yang mungkin untuk sampai di gelombang n: hanya jeda yang memang ada di permainan, dalam detik. */
export function tercepat(n) { let d = 0; for (let i = 1; i < n; i++) d += 1.8 + (besar(i) || adaBos(i) ? 4.5 : 0) + (adaBos(i) ? 5 : 0); return d; }
export const bonusSampai = (n) => { let s = 0; for (let i = 1; i < n; i++) s += skorGelombang(i); return s; };
/** kata: [jumlah huruf, 1 kalau ada salah ketik, milidetik sejak mulai][]. Skor dihitung ulang dari sini. */
export function periksa(h, rankMain, detikServer) {
  const tolak = (alasan) => ({ ok: false, alasan });
  if (!h || !bulat(h.gelombang, 1, 500) || !bulat(h.skor, 0, 1e8) || !angka(h.wpm, 0, 230) || !angka(h.akurasi, 0, 100) || !Array.isArray(h.kata) || h.kata.length > 4000) return tolak('bentuk');
  let combo = 0, skor = 0, huruf = 0, lalu = 0;
  for (const k of h.kata) { if (!Array.isArray(k) || !bulat(k[0], 1, 60) || !bulat(k[1], 0, 1) || !bulat(k[2], lalu, 864e5)) return tolak('kata'); lalu = k[2]; huruf += k[0]; skor += skorKata(k[0], !k[1], combo); combo = k[1] ? 0 : combo + 1; }
  if (skor + bonusSampai(h.gelombang) !== h.skor) return tolak('skor');
  if (h.gelombang > 1 && h.kata.length < h.gelombang - 1) return tolak('jumlah kata');
  const detik = lalu / 1000; if (detik > detikServer + 3) return tolak('jam');
  if (tercepat(h.gelombang) > detikServer + 1) return tolak('terlalu cepat');
  if (huruf > 40 && huruf / detik > 230 * 5 / 60) return tolak('kecepatan');
  return { ok: true, rank: rankHasil(rankMain, huruf, h.wpm, h.akurasi), ditahan: h.wpm > 170 };
}
/** Rekor dari sebelum papan ada: tidak punya catatan kata, jadi hanya dicek batas atasnya. */
export const lamaWajar = (h) => !!h && RANK.includes(h.rank) && TOKOH.includes(h.tokoh) && bulat(h.gelombang, 1, 30) && angka(h.wpm, 0, 170) && angka(h.akurasi, 0, 100) && bulat(h.skor, 0, bonusSampai(h.gelombang) + h.gelombang * 8 * 16 * 30);
