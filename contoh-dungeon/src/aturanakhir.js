// Aturan mode Tanpa Akhir sebagai hitungan murni, tanpa tampilan: kesulitan per rank, skor, dan pengacak ber-seed. Server papan skor nanti memakai berkas yang sama.
// pulihBos: HP setelah mengalahkan boss. awal: pengali tempo gelombang 1. naik: tambahan tempo per gelombang. dua: gelombang mulai ada dua penyerang. pulih, pulihBesar: HP setelah gelombang biasa dan kelipatan 5. sakit: kenaikan luka per gelombang.
export const SULIT = {
  suam: { awal: 1.3, naik: 0.13, dua: 8, pulih: 5, pulihBesar: 14, pulihBos: 40, sakit: 0.03 },
  hangat: { awal: 0.9, naik: 0.05, dua: 10, pulih: 6, pulihBesar: 16, pulihBos: 40, sakit: 0.03 },
  panas: { awal: 0.4, naik: 0.07, dua: 10, pulih: 8, pulihBesar: 20, pulihBos: 45, sakit: 0.03 },
  mendidih: { awal: 0.35, naik: 0.045, dua: 10, pulih: 16, pulihBesar: 30, pulihBos: 50, sakit: 0.03 },
};
export const LUKA = 7;
export const kaliTempo = (rank, n) => SULIT[rank].awal * (1 + SULIT[rank].naik * (n - 1));
export const lukaGelombang = (rank, n) => LUKA * (1 + SULIT[rank].sakit * (n - 1));
export const penyerang = (rank, n) => (n >= SULIT[rank].dua ? 2 : 1);
export const jumlah = (n) => (n < 3 ? 3 : 4);
/** Gelombang kelipatan 10: satu boss sendirian, urutannya sama untuk semua pemain. */
export const adaBos = (n) => n % 10 === 0;
export const URUTAN_BOS = ['chroachone', 'sporge', 'voltangle', 'blendread', 'siputra'];
export const bosKe = (n) => URUTAN_BOS[(Math.ceil(n / 10) - 1) % URUTAN_BOS.length];
// HP boss dihitung dalam kata: 6 kata, tambah 1 setiap kelima boss berulang. Tangkisan menambah setengah kata, ulti setara 2 kata.
export const HP_KATA = 100, TANGKIS = 50, ULTI_BOS = 200;
export const kataBos = (n) => 6 + Math.floor((n - 1) / 50);
export const lukaBos = (rank, n) => 2.2 * lukaGelombang(rank, n);
/** Detik untuk menangkis: waktu bereaksi + huruf yang tersisa pada kecepatan acuan rank, dengan kelonggaran 35%. Makin sempit tiap boss. */
export const waktuTangkis = (rank, huruf, n) => (1.3 + huruf * 12 / rank.acuan * 1.35) / (1 + 0.06 * (n / 10 - 1));
/** Gelombang 5, 15, 25, ...: dua musuh besar yang butuh dua kata. */
export const besar = (n) => n % 5 === 0 && !adaBos(n);
export const pulihSetelah = (rank, n) => (adaBos(n) ? SULIT[rank].pulihBos : besar(n) ? SULIT[rank].pulihBesar : SULIT[rank].pulih);
/** Gelombang pertama tiap jenis musuh muncul. Sama untuk semua pemain, supaya papan skor setara. */
export const DATANG = { antsy: 1, buzzo: 4, flikka: 6, skru: 8, shroomi: 11 };
export const DUA_KATA = ['skru', 'shroomi'];
/** Jenis musuh satu gelombang. Yang baru pasti ikut; tiap jenis selain Antsy paling banyak dua; yang butuh dua kata paling banyak dua, termasuk yang besar (selalu di urutan 0 dan 1). */
export function susunan(n, rnd) {
  const h = []; if (!besar(n)) for (const j in DATANG) if (DATANG[j] === n && n > 1) h.push(j);
  while (h.length < jumlah(n)) { const berat = besar(n) ? 2 : h.filter((x) => DUA_KATA.includes(x)).length, d = Object.keys(DATANG).filter((j) => n >= DATANG[j] && (j === 'antsy' || h.filter((x) => x === j).length < 2) && !(DUA_KATA.includes(j) && berat >= 2)); h.push(d[Math.floor(rnd() * d.length)]); }
  if (!besar(n)) for (let i = h.length - 1; i > 0; i--) { const k = Math.floor(rnd() * (i + 1)); [h[i], h[k]] = [h[k], h[i]]; }
  return h;
}
/** Skor satu kata. combo: jumlah kata bersih beruntun sebelum kata ini. */
export const skorKata = (huruf, bersih, combo) => Math.round(huruf * 10 * (bersih ? 1.5 : 1) * (1 + Math.min(combo, 20) * 0.05));
export const skorGelombang = (n) => (adaBos(n) ? 250 : 50) * n;
/** Rank papan untuk satu hasil. Sengaja memakai rank rendah tidak menguntungkan: kalau kecepatannya sudah setara rank di atasnya, hasilnya masuk ke sana. */
export const MIN_RANK = { suam: 0, hangat: 20, panas: 35, mendidih: 55 };
export function rankHasil(main, huruf, wpm, akurasi) { const u = Object.keys(MIN_RANK), bisa = u.findLast((r) => wpm * akurasi / 100 >= MIN_RANK[r]) ?? u[0]; return huruf >= 150 && u.indexOf(bisa) > u.indexOf(main) ? bisa : main; }
/** Gelombang dulu, lalu skor. Positif kalau a lebih baik. */
export const banding = (a, b) => a.gelombang - b.gelombang || a.skor - b.skor;
/** Pengacak ber-seed (mulberry32), 0 sampai 1. */
export function pengacak(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
