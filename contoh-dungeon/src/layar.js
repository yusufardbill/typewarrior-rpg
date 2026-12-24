// Penjaga perangkat: game ini butuh keyboard. Berkas utama tiap halaman mengimpor ini paling awal; di HP modul ini tidak pernah selesai, jadi permainannya tidak ikut berjalan.
const cocok = (q) => matchMedia(q).matches, sentuh = navigator.maxTouchPoints > 0;
/** HP dikenali dari layar sentuh yang sisi pendeknya kecil. Sebagian HP Android mengaku punya mouse, jadi tidak cukup bertanya jenis penunjuknya. */
const hp = sentuh && (Math.min(screen.width, screen.height) < 600 || /iPhone|iPod|Android.+Mobile/.test(navigator.userAgent));
/** Tablet: layar sentuh tanpa mouse atau trackpad. Laptop berlayar sentuh tetap lolos. */
const tablet = !hp && sentuh && cocok('(pointer: coarse)') && !cocok('(any-pointer: fine)');

if (hp || tablet) {
  const buat = (nama, teks, gaya) => { const e = document.createElement(nama); e.textContent = teks; e.style.cssText = gaya; return e; }, d = document.createElement('main');
  d.id = 'penjaga'; d.style.cssText = 'position:fixed;inset:0;z-index:99;overflow:auto;display:grid;align-content:center;justify-items:start;gap:16px;padding:28px max(24px,7vw);background:#2c1d1a;color:#fbf0d6;';
  const tombol = buat('button', 'Salin alamat game', 'background:#e0a03a;'), alamat = buat('p', '', 'font-size:16px;overflow-wrap:anywhere;user-select:text;-webkit-user-select:text;color:#ffd866;'); tombol.type = 'button'; alamat.setAttribute('role', 'status');
  const rumah = new URL('./', location.href).href; tombol.onclick = async () => { try { await navigator.clipboard.writeText(rumah); alamat.textContent = 'Sudah disalin. Buka di laptop, ya!'; } catch { alamat.textContent = rumah; } };
  d.append(buat('h1', 'Buka di laptop atau komputer, ya', 'font-size:clamp(32px,8vw,60px);line-height:1.05;letter-spacing:-.03em;max-width:14ch;'), buat('p', `Di Perabot Kombat, lo melawan musuh dengan mengetik cepat di keyboard. Jadi game ini belum bisa dimainkan di ${hp ? 'HP' : 'tablet tanpa keyboard. Keyboardnya sudah tersambung? Tekan tombol apa saja'}.`, 'font-size:18px;max-width:38ch;'), tombol, alamat);
  for (const id of ['ui', 'scene']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; }
  document.body.append(d);
  // Tablet yang disambungkan ke keyboard boleh lanjut begitu tombol fisiknya ditekan.
  await new Promise((lanjut) => { if (tablet) addEventListener('keydown', (e) => { if (e.code) lanjut(); }, { once: true }); });
  d.remove(); for (const id of ['ui', 'scene']) document.getElementById(id)?.style.removeProperty('display');
}
