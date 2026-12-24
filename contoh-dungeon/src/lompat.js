// Payung jamur: dua jalur, satu huruf satu lompatan. Huruf pertama memilih jalur. Payung melorot perlahan; typo mempercepatnya.
import { clamp, ease, lerp } from './rig.js';
import { $, catat, teksView } from './ui.js';
import { acak } from './dasar.js';
const DARI = [-0.5, -6.8], KE = [-6.8, -13.3];
export function buatLompat(D, { kata, usai }) {
  const { G, T, world, me, audio } = D, p = me.root.position, J = { bagian: 0, jalur: -1, ke: 0, s: '', t: 0, sisa: 1, dari: null, tuju: null, pos: [[], []] };
  const kartu = ['Jalur kiri', 'Jalur kanan'].map((n) => { const d = document.createElement('div'); d.className = 'card'; const v = teksView(d), k = document.createElement('small'), b = document.createElement('b'); b.textContent = n; k.append(b); d.append(k); $('handLompat').append(d); return v; });
  function susun() {
    const L = kata(); let a, b, n = 0; do { a = acak(L); b = acak(L); } while (a[0] === b[0] && n++ < 200); J.kata = [a, b]; J.jalur = -1; J.ke = 0; J.sisa = J.penuh; T.atur([a, b]); T.pindah = false; kartu.forEach((v, i) => { v.set(J.kata[i]); v.box.classList.remove('kosong'); }); world.payung.forEach((q) => { if (q !== world.pulau) q.g.visible = false; });
    const z0 = DARI[J.bagian] - (J.bagian ? 0.9 : 0.4), z1 = KE[J.bagian] + (J.bagian ? 0.5 : 1.2); J.kata.forEach((w, i) => { const m = w.length - 1; J.pos[i] = Array.from({ length: m }, (_, k) => { const q = world.payung[i * 16 + k], f = (k + 0.7) / (m + 0.4), x = (i ? 1 : -1) * (0.75 + 0.85 * Math.sin(f * Math.PI)) + (k % 2 ? 0.3 : -0.3); q.s = clamp(8.4 / m, 0.5, 0.95) * 0.85; q.ty = 0.15 + 0.35 * Math.sin(f * Math.PI); q.y = -3 - k * 0.3; q.v = 0; q.g.position.set(x, q.y, lerp(z0, z1, f)); q.g.visible = true; return q; }); });
    $('handLompat').hidden = false; $('handLompat').classList.add('on'); D.mark();
  }
  const atas = (q) => q.y + 0.52 * q.s;
  function lompat(x, y, z) { J.dari = p.clone(); J.tuju = { x, y, z }; J.s = 'lompat'; J.t = 0; audio.playFootstep(0.7); audio.tone([300 + J.ke * 24, 460 + J.ke * 24], 0.07, 0.12); me.root.rotation.y = Math.atan2(x - p.x, z - p.z); }
  function mulai() { D.masuk('lompat'); world.mode = 'kawanan'; world.yaw = world.pitch = 0; J.bagian = 0; J.penuh = 1; J.s = 'diam'; J.dasar = 0; p.set(0, 0, DARI[0]); me.root.rotation.y = Math.PI; susun(); catat('Satu huruf, satu lompatan. Pilih jalur.', 2400); }
  function typo() { J.sisa -= 0.34; audio.playEnemyAttack('spons'); if (J.jalur >= 0 && J.ke > 0) { const q = J.pos[J.jalur][J.ke - 1]; q.v -= 3; } else D.luka(4); }
  function ketik(r) {
    if (r.type === 'typo') { typo(); return; } if (J.jalur < 0) { J.jalur = r.slot; kartu[1 - r.slot].box.classList.add('kosong'); J.pos[1 - r.slot].forEach((q) => { q.ty = -4; }); }
    if (J.s === 'lompat') { p.set(J.tuju.x, J.tuju.y, J.tuju.z); } J.ke++; J.sisa = Math.min(J.penuh, J.sisa + 0.5); D.addXp(1); if (r.type === 'complete') { D.addXp(T.salah[r.slot] ? 0 : 3); T.atur([]); lompat(0, J.bagian ? 0 : atas(world.pulau), KE[J.bagian]); J.akhir = true; $('handLompat').hidden = true; } else { const q = J.pos[J.jalur][J.ke - 1]; lompat(q.g.position.x, atas({ y: q.ty, s: q.s }), q.g.position.z); }
  }
  function update(dt) {
    const t = J.t += dt; world.ikuti(p, 3.3);
    if (J.s === 'lompat') { const k = clamp(t / 0.24); p.set(lerp(J.dari.x, J.tuju.x, k), lerp(J.dari.y, J.tuju.y, k) + Math.sin(k * Math.PI) * 0.55, lerp(J.dari.z, J.tuju.z, k)); if (k >= 1) { J.s = 'diam'; if (J.akhir) { J.akhir = false; audio.playPickup(); world.puffs.burst(p, p.y + 0.1, 16, ['#b8ffd8', '#ffe9a0', '#ffffff'], 2.6, { s0: 0.16, s1: 0.04 }); if (J.bagian) { selesai(); return; } J.bagian = 1; p.x = 0; susun(); world.pulau.v -= 2.4; } else { const q = J.pos[J.jalur][J.ke - 1]; q.v -= 2.6; world.puffs.burst(p, p.y, 4, ['#ffe9c0', '#e8785a'], 1.4, { s0: 0.12, s1: 0.04 }); } } }
    else if (J.s === 'jatuh') { p.y -= (3 + t * 14) * dt; if (t > 0.75) { p.set(0, J.bagian ? atas(world.pulau) : 0, DARI[J.bagian]); J.s = 'diam'; me.stop(); me.first = true; D.luka(8); if (G.mode !== 'lompat') return; catat('Coba lagi, katanya baru.', 1300); susun(); } }
    else if (J.jalur >= 0 && J.ke > 0) { const q = J.pos[J.jalur][J.ke - 1]; J.sisa -= dt / 6.5 * G.tempo; p.y = atas(q); q.ty = 0.3 - (1 - Math.max(0, J.sisa)) * 1.2; D.tele('Payungnya melorot', 1 - J.sisa, p, 2.3); if (J.sisa <= 0) { D.tele(''); T.atur([]); $('handLompat').hidden = true; J.s = 'jatuh'; J.t = 0; q.ty = -4; audio.playSignature('galon', 1, 1); } return; } else if (J.bagian) p.y = atas(world.pulau);
    D.tele('');
  }
  function selesai() { tutup(); world.arahkan(null); p.set(0, 0, KE[1]); usai(); }
  function tutup() { $('handLompat').hidden = true; $('handLompat').classList.remove('on'); world.payung.forEach((q) => { if (q !== world.pulau) q.g.visible = false; }); p.y = 0; }
  D.mode.lompat = { tambah: (d) => { J.penuh = 1 + d / 6.5; }, update, ketik, tutup, aktif: () => (J.s !== 'jatuh' && !J.akhir && !$('handLompat').hidden ? kartu : null) };
  return { J, mulai, tutup };
}
