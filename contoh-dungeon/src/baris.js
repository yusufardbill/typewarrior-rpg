// Satu kartu, beberapa teks berurutan. Dengan lampu: hijau boleh mengetik, kuning bersiap, merah jangan menyentuh tombol. Kemajuan tidak pernah hilang.
import { $, teksView } from './ui.js';
const NAMA = { hijau: 'Ketik!', kuning: 'Siap berhenti', merah: 'Berhenti' };
export function buatBaris(D) {
  const { G, T, audio } = D, B = { teks: [], ke: 0, jalan: false, lampu: '', lt: 0, tekan: 0, o: null, aman: 0 }, d = document.createElement('div'); d.className = 'card'; const v = teksView(d), nama = document.createElement('small'); d.append(nama); $('handBaris').append(d);
  const laju = () => G.rank.acuan / 12; // huruf per detik pada kecepatan acuan rank
  function nyala(s) { B.lampu = s; B.lt = s === 'hijau' ? Math.min(9.5, Math.max(2.6, B.teks[B.ke].length / laju() + 1)) : s === 'kuning' ? 0.95 : 1.5 + Math.random() * 0.7; if (s === 'merah') B.aman = 0.22; $('lampu').className = s; $('lampuTeks').textContent = NAMA[s]; $('handBaris').classList.toggle('merah', s === 'merah'); if (s === 'kuning') audio.playTimerWarning(); else if (s === 'merah') audio.tone([200, 130], 0.16, 0.22, { type: 'square', lp: 900 }); else audio.playPickup(); B.o.ganti?.(s); }
  function pasang() { const t = B.teks[B.ke]; T.atur([t]); T.pindah = false; v.set(t); nama.textContent = B.o.nama?.(B.ke) ?? `${B.ke + 1} dari ${B.teks.length}`; D.mark(); }
  /** o: { teks, lampu, lama, nama(ke), huruf(ke, porsi), typo(), merah(), habis(), satu(ke), usai(), ganti(lampu) } */
  function mulai(o) { Object.assign(B, { o, teks: o.teks, ke: 0, tekan: 0, jalan: true, lampu: '' }); $('lampu').hidden = !o.lampu; $('handBaris').hidden = false; $('handBaris').classList.remove('merah'); $('handBaris').classList.add('on'); pasang(); if (o.lampu) nyala('hijau'); }
  function cegah() { if (B.lampu !== 'merah') return false; if (B.aman <= 0) { B.aman = 0.6; audio.playKeyTypo(); v.goyang(); B.o.merah(); } return true; }
  function ketik(r) {
    if (r.type === 'typo') { B.o.typo(); return; } B.o.huruf?.(B.ke, (r.index + 1) / B.teks[B.ke].length); if (r.type !== 'complete') return;
    D.addXp(B.teks[B.ke].length / 2 + (T.salah[0] ? 0 : 3) | 0); B.tekan = Math.max(0, B.tekan - 0.4); const k = B.ke++; B.o.satu?.(k); if (!B.jalan) return; if (B.ke === B.teks.length) { tutup(); B.o.usai(); } else { pasang(); if (B.o.lampu && B.lampu === 'hijau') B.lt = Math.max(B.lt, 1.2); }
  }
  function update(dt) { if (!B.jalan) return; B.aman -= dt; if (B.o.lampu && (B.lt -= dt) <= 0) nyala({ hijau: 'kuning', kuning: 'merah', merah: 'hijau' }[B.lampu]); if (B.o.lama && (B.tekan += dt / B.o.lama * G.tempo * (B.lampu === 'merah' ? 0.3 : 1)) >= 1) { B.tekan = 0; B.o.habis(); } }
  function tutup() { B.jalan = false; B.lampu = ''; $('handBaris').hidden = true; $('handBaris').classList.remove('on'); }
  const tambah = (d) => { if (B.o?.lama) B.tekan = Math.max(0, B.tekan - d / B.o.lama); };
  return { B, tambah, kartu: [v], mulai, ketik, update, tutup, cegah, aktif: () => (B.jalan ? [v] : null) };
}
