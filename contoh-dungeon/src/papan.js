// Papan skor online mode Tanpa Akhir. Kalau server tidak bisa dihubungi, permainan tetap jalan dan rekor pribadi tetap tersimpan di browser.
import { $ } from './ui.js';
import { RANK } from './rank.js';
const PEMAIN = 'contoh_dungeon_pemain', ANTRE = 'contoh_dungeon_antre', LAMA = 'contoh_dungeon_rekor_lama', TOKOH = { mugsy: 'Mugsy', kipli: 'Kipli', pulen: 'Pulen' };
const baca = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, tulis = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { /* mode privat */ } };
const angka = (n) => n.toLocaleString('id-ID'), nama = (id) => RANK.find((r) => r.id === id).nama;

/** Hasil: { ok, kode, isi }. kode 0 berarti server tidak terhubung. */
async function minta(cara, alamat, isi) {
  const p = baca(PEMAIN), h = {}; if (p) h.authorization = `Bearer ${p}`; if (isi) h['content-type'] = 'application/json';
  try { const r = await fetch(`./api/${alamat}`, { method: cara, headers: h, body: isi && JSON.stringify(isi), signal: AbortSignal.timeout(6000) }), j = (r.headers.get('content-type') ?? '').includes('json') ? await r.json() : null; return j && r.status < 500 ? { ok: r.ok, kode: r.status, isi: j } : { ok: false, kode: 0, isi: null }; } catch { return { ok: false, kode: 0, isi: null }; }
}

/** Mendaftarkan nama. Mengembalikan pesan kalau namanya ditolak; kosong kalau diterima atau server mati. */
export async function daftar(n) {
  let r = await minta('POST', 'pemain', { nama: n }); if (r.ok && r.isi.kode) tulis(PEMAIN, r.isi.kode);
  return r.kode === 409 || r.kode === 422 ? r.isi.pesan : '';
}
/** Nomor permainan dari server, atau null. Dipanggil saat main dimulai supaya server tahu jam mulainya. */
export async function mulaiMain(rank, tokoh, n) {
  let r = await minta('POST', 'main', { rank, tokoh }); if (r.kode === 401) { tulis(PEMAIN, null); await daftar(n); r = await minta('POST', 'main', { rank, tokoh }); } return r.ok ? r.isi.id : null;
}
/** Mengirim satu hasil; kalau server mati, disimpan dan dicoba lagi saat halaman dibuka berikutnya. */
export async function kirim(hasil) { for (let i = 0; i < 2; i++) { const r = await minta('POST', 'hasil', hasil); if (r.kode) return r; await new Promise((f) => setTimeout(f, 1200)); } tulis(ANTRE, hasil); return { ok: false, kode: 0, isi: null }; }
export async function kirimTertunda() { const h = baca(ANTRE); if (h) { const r = await minta('POST', 'hasil', h); if (r.kode) tulis(ANTRE, null); } }
/** Rekor dari sebelum papan ada, sekali saja. */
export async function kirimLama(rekor) {
  if (baca(LAMA) || !baca(PEMAIN)) return; let beres = true;
  for (const [rank, h] of Object.entries(rekor)) { if (h.papan) continue; const r = await minta('POST', 'rekor-lama', { rank, tokoh: h.tokoh, gelombang: h.gelombang, skor: h.skor, wpm: h.wpm, akurasi: h.akurasi }); if (!r.kode || r.kode === 429) beres = false; } if (beres) tulis(LAMA, 1);
}

// ---------- tampilan ----------
let rankAktif = 'hangat', reset = 0, selisih = 0, urutan = 0, yakin = false; const el = (t, k, isi) => { const e = document.createElement(t); if (k) e.className = k; if (isi != null) e.textContent = isi; return e; };
const jam = () => { const s = Math.max(0, reset - Date.now() - selisih) / 1000, h = Math.floor(s / 86400), j = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60; $('papanReset').textContent = reset ? `Papan mulai dari kosong lagi dalam ${h ? `${h} hari ${j} jam` : j ? `${j} jam ${m} menit` : `${m} menit`}.` : ''; };
function gambar(d) {
  reset = d.reset; selisih = d.sekarang - Date.now(); jam(); const T = $('papanIsi'); T.replaceChildren(); let lalu = 0;
  for (const b of d.baris) { if (b.no > lalu + 1) { const x = el('tr', 'sela'), y = el('td', '', '...'); y.colSpan = 5; x.append(y); T.append(x); } lalu = b.no; const r = el('tr', b.saya ? 'saya' : ''), n = el('td', 'nm'); n.append(el('b', '', b.nama), el('small', '', b.saya ? `${TOKOH[b.tokoh]}, ini lo` : TOKOH[b.tokoh])); r.append(el('td', 'no', b.no), n, el('td', '', b.gelombang), el('td', '', angka(b.skor)), el('td', '', b.wpm)); T.append(r); }
  $('papanTabel').hidden = !d.baris.length; $('papanPesan').textContent = d.baris.length ? '' : `Belum ada yang masuk papan ${nama(d.rank)}. Jadi yang pertama!`;
  $('papanJuara').textContent = d.juara.length ? `Juara putaran lalu: ${d.juara.map((b) => `${b.no}. ${b.nama}`).join('  ')}` : ''; $('papanHapus').hidden = !baca(PEMAIN);
}
function pilih(rank) { rankAktif = rank; for (const b of $('papanRank').children) b.setAttribute('aria-pressed', b.dataset.id === rank); }
/** Menampilkan papan satu rank. data: kalau server sudah mengirimkannya bersama hasil. */
export async function buka(rank, data) {
  const ini = ++urutan; pilih(rank); if (data) { gambar(data); return data; } const r = await minta('GET', `papan?rank=${rank}`); if (ini !== urutan) return null;
  if (r.ok) { gambar(r.isi); return r.isi; } reset = 0; jam(); $('papanTabel').hidden = true; $('papanJuara').textContent = ''; $('papanPesan').textContent = 'Papan sedang tidak bisa dihubungi. Lo tetap bisa main, dan rekor lo tersimpan di komputer ini.'; return null;
}
/** Kalimat peringkat untuk layar hasil. */
export function kalimat(d) {
  const i = d.baris.findIndex((b) => b.saya); if (i < 0) return ''; const s = d.baris[i], a = d.baris[i - 1], awal = `Peringkat ${s.no} dari ${d.semua} di papan ${nama(d.rank)}`; if (!a) return `${awal}. Lo di puncak!`;
  return `${awal}, kurang ${a.gelombang > s.gelombang ? `${a.gelombang - s.gelombang} gelombang` : `${angka(a.skor - s.skor)} skor`} dari ${a.nama}.`;
}
export function pasangPapan(rank) {
  for (const r of RANK) { const b = el('button', '', r.nama); b.type = 'button'; b.dataset.id = r.id; b.onclick = () => { b.blur(); buka(r.id); }; $('papanRank').append(b); }
  $('papanHapus').onclick = async (e) => { const b = e.currentTarget; b.blur(); if (!yakin) { yakin = true; b.textContent = 'Yakin? Klik sekali lagi'; setTimeout(() => { yakin = false; b.textContent = 'Hapus data gue'; }, 4000); return; } yakin = false; const r = await minta('DELETE', 'pemain'); b.textContent = 'Hapus data gue'; if (r.ok || r.kode === 401) { tulis(PEMAIN, null); tulis(ANTRE, null); tulis(LAMA, 1); await buka(rankAktif); $('papanPesan').textContent = 'Nama dan semua hasil lo sudah dihapus dari papan.'; } else $('papanPesan').textContent = 'Belum terhapus. Coba lagi sebentar.'; };
  setInterval(jam, 30e3); pilih(rank);
}
