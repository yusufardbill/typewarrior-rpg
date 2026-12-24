// Papan sekering: tiga kata terlihat sebentar lalu meredup. Ketik berurutan. Typo atau terlalu lama = tersetrum, lalu kata menyala lagi.
import { $, pop, teksView } from './ui.js';
import { sisaTerang, waktuBaca } from './dasar.js';
export function buatSekering(D) {
  const { G, T, world, me, audio } = D, B = { papan: 0, kata: [], ke: 0, baca: 0, tekan: 0, usai: null, terang: true };
  const kartu = [0, 1, 2].map((i) => { const d = document.createElement('div'); d.className = 'card'; const v = teksView(d), k = document.createElement('small'), b = document.createElement('b'); b.textContent = `Sekering ${i + 1}`; k.append(b); d.append(k); $('handPapan').append(d); return v; });
  function kelas() { kartu.forEach((v, i) => { const c = v.box.classList; c.toggle('lewat', i < B.ke); c.toggle('nanti', i > B.ke); c.toggle('redup', !B.terang && i >= B.ke); }); }
  function nyala() { B.terang = true; B.baca = waktuBaca(B.kata.slice(B.ke).join('').length, G.tempo); kelas(); }
  function mulai(papan, kata, o) { Object.assign(B, { papan, kata, ke: 0, tekan: 0, o }); T.atur([kata[0], '', '']); T.pindah = false; kartu.forEach((v, i) => { v.set(kata[i]); v.box.style.setProperty('--redup', sisaTerang(G.rank)); }); world.sekering[papan].forEach((s) => { s.on = false; }); $('handPapan').hidden = false; $('handPapan').classList.add('on'); nyala(); D.mark(); }
  function setrum(n) { nyala(); const s = world.sekering[B.papan][Math.min(2, B.ke)].s.position, p = me.root.position; world.petir(s, s.y, p, 1.1, 12); world.percik(p, 1.2, 12); audio.playEnemyAttack('kabel', n > 5); D.luka(n); }
  function ketik(r) {
    if (r.type === 'typo') { setrum(4); return; } if (r.type !== 'complete') return;
    const s = world.sekering[B.papan][B.ke]; s.on = true; world.percik(s.s.position, s.s.position.y, 22); audio.playPickup(); audio.playEnemyAttack('kabel'); D.addXp(B.kata[B.ke].length / 2 + (T.salah[B.ke] ? 0 : 3) | 0); pop(world, s.s.position, 3.2, `${B.ke + 1}/3`, 'big'); B.tekan = Math.max(0, B.tekan - 0.35);
    if (++B.ke === 3) { T.atur([]); tutup(); B.o.usai(); return; } T.ganti(B.ke - 1, ''); T.ganti(B.ke, B.kata[B.ke]); kelas();
  }
  function update(dt) { if (B.terang && (B.baca -= dt) <= 0) { B.terang = false; kelas(); } B.tekan += dt / B.o.lama * G.tempo; if (B.tekan >= 1) { B.tekan = 0; if (B.o.habis) { nyala(); B.o.habis(); } else setrum(8); } }
  function tutup() { $('handPapan').hidden = true; $('handPapan').classList.remove('on'); }
  return { B, tambah: (d) => { B.tekan = Math.max(0, B.tekan - d / B.o.lama); }, kartu, mulai, ketik, update, tutup, nyala };
}
