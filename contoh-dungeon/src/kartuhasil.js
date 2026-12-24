// Kartu pencapaian: gambar 1080 x 1350 untuk dibagikan, dengan potret tokoh yang diambil langsung dari adegan permainan.
import * as THREE from 'three';
import { $ } from './ui.js';
import { HERO } from './tokoh.js';
import { bosKe } from './aturanakhir.js';
const L = 1080, T = 1350, SITUS = 'perabotkombat.shaziadev.id', TINTA = '#3b231b', KERTAS = '#fbf0d6', EMAS = '#ffd866', HURUF = 'ui-rounded, "SF Pro Rounded", "Nunito", system-ui, sans-serif', angka = (n) => n.toLocaleString('id-ID');

/** Semua pencapaian yang didapat dari satu permainan, yang paling membanggakan lebih dulu. h: { gelombang, skor, wpm, akurasi, kata, combo, rank, no, semua, baru } */
export function pencapaian(h, namaBos) {
  const a = [], juara = h.no && h.semua >= 2;
  if (juara && h.no === 1) a.push(['Juara 1', `di papan ${h.rank}, dari ${h.semua} pemain`]); else if (juara && h.no <= 3 && h.semua >= 5) a.push(['3 besar!', `peringkat ${h.no} dari ${h.semua} di papan ${h.rank}`]); else if (juara && h.no <= 10 && h.semua >= 20) a.push(['10 besar!', `peringkat ${h.no} dari ${h.semua} di papan ${h.rank}`]);
  if (h.gelombang > 10) { const n = Math.floor((h.gelombang - 1) / 10) * 10; a.push([`${namaBos[bosKe(n)]} tumbang!`, `boss gelombang ${n} kalah di tangan gue`]); }
  if (h.akurasi >= 98 && h.kata >= 40) a.push(['Jari anti typo', `${h.kata} kata, akurasi ${String(h.akurasi).replace('.', ',')}%`]);
  if (h.combo >= 30) a.push([`Combo ${h.combo}!`, 'kata beruntun tanpa salah ketik']);
  if (h.baru) a.push(['Rekor baru!', `rekor pribadi di rank ${h.rank}`]);
  a.push([`Gelombang ${h.gelombang}`, 'bertahan melawan serbuan dapur']); return a;
}

/** Memotret tokoh menghadap kamera, dengan boss yang sudah dikalahkan di belakangnya. Semua dikembalikan setelahnya. */
function potret({ world, me, foe, sembunyi, rumah }) {
  const r = world.r, p = me.root.position, cam = new THREE.PerspectiveCamera(38, L / T, 0.1, 80), arah = me.root.rotation.y, lihat = sembunyi.map((b) => b.root.visible), q = foe && { v: foe.root.visible, p: foe.root.position.clone(), y: foe.root.rotation.y }, y = p.y;
  sembunyi.forEach((b) => { b.root.visible = false; }); p.y = 0; const duel = me.duel; me.duel = 0; me.stop(); me.play('senang'); me.root.rotation.y = 0.28; for (let i = 0; i < (HERO.id === 'kipli' ? 27 : 34); i++) me.update(1 / 30); for (const n of ['lidL', 'lidR']) me.bones[n].b.rotateX(-0.75); // mata terbuka lebar; Kipli menggeleng, jadi dipotret saat kepalanya lurus
  if (foe) { foe.root.visible = true; foe.root.position.set(p.x + 1.15, 0, rumah.z + 0.3); foe.root.rotation.y = -0.1; foe.first = true; foe.play('pusing'); for (let i = 0; i < 24; i++) foe.update(1 / 30); }
  cam.position.set(p.x - 0.5, 1.75, p.z + 5.6); cam.lookAt(p.x + 0.12, 1.2, p.z); const c = document.createElement('canvas'); c.width = L; c.height = T;
  r.setPixelRatio(1); r.setSize(L, T, false); r.render(world.scene, cam); c.getContext('2d').drawImage(r.domElement, 0, 0, L, T); world.resize();
  sembunyi.forEach((b, i) => { b.root.visible = lihat[i]; }); if (foe) { foe.root.visible = q.v; foe.root.position.copy(q.p); foe.root.rotation.y = q.y; foe.stop(); } p.y = y; me.duel = duel; me.root.rotation.y = arah; me.stop(); me.play('jatuh'); for (let i = 0; i < 60; i++) me.update(1 / 30); return c;
}

function tulis(x, teks, px, py, besar, warna, { garis = 0, rata = 'left', lebar = L - 120, tebal = 900 } = {}) {
  let u = besar; const f = () => { x.font = `${tebal} ${u}px ${HURUF}`; }; f(); while (x.measureText(teks).width > lebar && u > 18) { u -= 2; f(); }
  x.textAlign = rata; x.textBaseline = 'alphabetic'; x.lineJoin = 'round'; if (garis) { x.strokeStyle = TINTA; x.lineWidth = garis; x.strokeText(teks, px, py); } x.fillStyle = warna; x.fillText(teks, px, py);
}
function gambar(foto, h, [judul, isi]) {
  const c = document.createElement('canvas'); c.width = L; c.height = T; const x = c.getContext('2d'); x.drawImage(foto, 0, 0);
  const g = x.createLinearGradient(0, 0, 0, 470); g.addColorStop(0, '#2c1d1aee'); g.addColorStop(0.65, '#2c1d1a99'); g.addColorStop(1, '#2c1d1a00'); x.fillStyle = g; x.fillRect(0, 0, L, 470);
  tulis(x, 'PERABOT KOMBAT', 60, 92, 38, KERTAS); tulis(x, judul, 60, 232, 132, EMAS, { garis: 20 }); tulis(x, isi, 60, 300, 42, KERTAS, { garis: 10, tebal: 800 });
  x.fillStyle = KERTAS; x.strokeStyle = TINTA; x.lineWidth = 6; x.beginPath(); x.roundRect(40, 1010, L - 80, 300, 34); x.fill(); x.stroke();
  tulis(x, h.nama, 84, 1090, 60, TINTA, { lebar: 560 }); tulis(x, `Rank ${h.rank}`, L - 84, 1086, 38, '#7d614c', { rata: 'right', tebal: 800, lebar: 320 });
  [['Gelombang', h.gelombang], ['Skor', angka(h.skor)], ['WPM', h.wpm], ['Akurasi', `${Math.round(h.akurasi)}%`]].forEach(([a, b], i) => { const k = 84 + i * 236; tulis(x, String(b), k, 1186, 58, TINTA, { lebar: 215 }); tulis(x, a, k, 1222, 27, '#7d614c', { tebal: 700 }); });
  tulis(x, `Berani lawan? ${SITUS}`, 84, 1284, 34, '#c43c2c', { tebal: 800, lebar: L - 168 }); return c;
}

/** Membuka jendela kartu. adegan: bahan potret. */
export async function bukaKartu(h, adegan, namaBos) {
  const d = $('kartu'), foto = potret(adegan), A = pencapaian(h, namaBos), teks = (a) => `${a[0]} Gue sampai gelombang ${h.gelombang} di Perabot Kombat, ${h.wpm} WPM. Berani lawan?`, url = `https://${SITUS}/`, pesan = (s) => { $('kartuPesan').textContent = s; }; let blob, berkas, pilih = A[0];
  async function ganti(a) { pilih = a; const c = gambar(foto, h, a); blob = await new Promise((f) => c.toBlob(f, 'image/png')); berkas = new File([blob], `perabot-kombat-gelombang-${h.gelombang}.png`, { type: 'image/png' }); URL.revokeObjectURL($('kartuGambar').src); $('kartuGambar').src = URL.createObjectURL(blob); $('kartuGambar').alt = `Kartu pencapaian ${h.nama}: ${a[0]} ${a[1]}`; for (const b of $('kartuPilih').children) b.setAttribute('aria-pressed', b.textContent === a[0]); }
  $('kartuPilih').replaceChildren(...(A.length > 1 ? A.map((a) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = a[0]; b.onclick = () => ganti(a); return b; }) : [])); await ganti(pilih); pesan('');
  const salin = async () => { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]); return true; } catch { return false; } }, unduh = () => { const a = document.createElement('a'); a.href = $('kartuGambar').src; a.download = berkas.name; a.click(); };
  const tempel = /Mac/.test(navigator.platform) ? 'Cmd + V' : 'Ctrl + V';
  // Situs medsos tidak bisa menerima gambar lewat tautan, jadi gambarnya disalin dulu dan pemain tinggal menempel.
  const kirim = (alamat) => async () => { const ok = await salin(); if (!ok) unduh(); pesan(ok ? `Gambarnya sudah disalin. Klik kotak tulisannya, lalu tekan ${tempel}.` : 'Gambarnya sudah diunduh. Lampirkan ke postingan lo.'); if (!open(alamat(teks(pilih)), '_blank', 'noopener')) { /* noopener selalu mengembalikan null */ } };
  $('kartuThreads').onclick = kirim((t) => `https://www.threads.com/intent/post?text=${encodeURIComponent(`${t} ${url}`)}`); $('kartuX').onclick = kirim((t) => `https://x.com/intent/post?text=${encodeURIComponent(t)}&url=${encodeURIComponent(url)}`);
  $('kartuUnduh').onclick = () => { unduh(); pesan('Gambarnya sudah diunduh.'); }; $('kartuSalin').onclick = async () => pesan((await salin()) ? 'Gambarnya sudah disalin.' : 'Browser ini tidak bisa menyalin gambar. Pakai tombol Unduh, ya.');
  const bisa = !!navigator.canShare?.({ files: [berkas] }); $('kartuLain').hidden = !bisa; $('kartuLain').onclick = async () => { try { await navigator.share({ files: [berkas], text: `${teks(pilih)} ${url}` }); } catch { /* dibatalkan */ } };
  // Enter di jendela ini tidak boleh ikut menekan "Main lagi" di belakangnya.
  const tahan = (e) => e.stopPropagation(); addEventListener('keydown', tahan, true); d.onclose = () => { removeEventListener('keydown', tahan, true); setTimeout(() => document.activeElement?.blur()); }; $('kartuTutup').onclick = () => d.close(); d.showModal();
}
