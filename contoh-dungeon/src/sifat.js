// Sifat bawaan tokoh, berlaku di semua level. Mugsy: Masih Hangat. Kipli: Angin. Pulen: Matang dan Lapis Nasi, juga perisai Tutup Rapat.
import { HERO } from './tokoh.js';
import { $, pop } from './ui.js';
const LAPIS = 4, LAPIS_MAX = 2, PERISAI_MAX = 40;
/** c: { world, me, audio, pulih(n) -> jumlah nyata, tunda(detik): keroco tertiup, true kalau sedang melawan keroco, tambah(detik): waktu rintangan, duel(): sedang duel boss } */
export function buatSifat(c) {
  const S = { angin: 0, beruntun: 0, lampu: 0, siap: false, rapi: 0, lapis: 0, perisai: 0 }, { world, me, audio } = c, atur = (n) => { me.angin = S.angin = Math.max(0, Math.min(3, n)); }, pulen = HERO.id === 'pulen', kata2 = (t, cls) => pop(world, me.root.position, me.root.position.y + 1.9, t, cls);
  let chip = null; if (pulen) { chip = document.createElement('span'); chip.className = 'tahan'; $('xpBox').before(chip); }
  const tunjuk = () => { if (!pulen) return; me.lampu = S.lampu; me.lapis = S.lapis; me.perisai = S.perisai; const n = S.perisai + S.lapis * LAPIS; chip.textContent = n ? `Tahan ${n}` : ''; };
  return { S,
    typo() { S.beruntun = 0; if (HERO.id === 'kipli') atur(S.angin - 1); if (pulen) me.kesal = 1; },
    /** Dipanggil setiap satu teks selesai, sebelum akibatnya dihitung. */
    kata(bersih) {
      if (HERO.id === 'mugsy') { if (!bersih && c.pulih(2) > 0) pop(world, me.root.position, me.root.position.y + 1.5, '+2', 'heal small'); return; }
      if (pulen) {
        S.siap = S.lampu >= 3; if (bersih && !S.siap && ++S.lampu === 3) audio.playStatus('shield'); // lampu ketiga: serangan berikutnya yang kuat
        if (bersih && !c.duel() && ++S.rapi >= 2) { S.rapi = 0; if (S.lapis < LAPIS_MAX) { S.lapis++; kata2('Lapis nasi!', 'heal small'); } } tunjuk(); return;
      }
      if (!bersih) { S.beruntun = 0; return; } atur(S.angin + 1); c.tambah(0.5);
      if (++S.beruntun >= 3 && c.tunda(1.5)) { S.beruntun = 0; me.tiup = 1; const p = me.root.position; for (let i = 0; i < 34; i++) { const a = (i / 34 - 0.5) * 2.6 - Math.PI / 2; world.puffs.one(p.x + Math.cos(a) * 0.8, 0.5 + Math.random() * 1.3, p.z + Math.sin(a) * 0.8, Math.cos(a) * 13, 0.6, Math.sin(a) * 13, HERO.warna[i % 4], { life: 0.5, g: 0, drag: 2.4, s0: 0.16, s1: 0.5, a: 0.8 }); } pop(world, p, p.y + 2.1, 'Tertiup!', 'small'); }
    },
    /** Pengali kerusakan kata yang baru selesai. serang: false untuk kartu bertahan, supaya lampunya tidak terpakai. */
    kali(serang = true) { if (pulen) { if (!serang || !S.siap) return 1; S.siap = false; S.lampu = 0; tunjuk(); kata2('MATANG!', 'heal'); return 1.5; } return 1 + 0.08 * S.angin; },
    lindungi(n) { const a = Math.min(PERISAI_MAX, S.perisai + n) - S.perisai; S.perisai += a; tunjuk(); return a; },
    /** Menahan luka sebelum mengurangi HP: lapis nasi dulu, lalu perisai. Mengembalikan sisa lukanya. */
    tahan(n) {
      const awal = n; while (n > 0 && S.lapis) { S.lapis--; n -= Math.min(n, LAPIS); } const a = Math.min(n, S.perisai); S.perisai -= a; n -= a; if (n === awal) return n; tunjuk();
      if (!n) me.play('tahan'); audio.playStatus('shield'); kata2(`Tahan ${awal - n}`, 'heal small'); const p = me.root.position; world.puffs.burst(p, 0.9, 12, HERO.warna, 3.4, { g: -5, s0: 0.14, s1: 0.05 }); return n;
    },
    reset() { S.beruntun = S.lampu = S.rapi = S.lapis = S.perisai = 0; S.siap = false; atur(0); tunjuk(); } };
}
