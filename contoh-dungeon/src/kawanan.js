// Kawanan keroco terbang: tiap ekor membawa kata, bergantian mengincar lalu menyambar. Typo membuat pemilik kata menyambar saat itu juga.
import * as THREE from 'three';
import { clamp, lerp } from './rig.js';
import { $, catat, kilas, pop, teksView } from './ui.js';
import { HERO } from './tokoh.js';
import { acak, sisaTerang, waktuBaca } from './dasar.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), TEMPAT = { 2: [[-1.8, 3.1], [1.8, 3.3]], 3: [[-2.5, 2.9], [0.4, 3.9], [3, 3]], 4: [[-3.3, 2.8], [-1.1, 3.9], [1.2, 3.9], [3.4, 2.8]] };

const DARAT = { 2: [[-2.3, 3], [2.4, 3.2]], 3: [[-2.5, 3], [1.5, 4.7], [3.4, 2.9]], 4: [[-3.5, 2.9], [-1.6, 4.7], [1.6, 4.7], [3.5, 2.9]] }; // tidak tertutup badan pemain

/** c: { ekor: Actor[], sela, dmg, warna, suara, kena(b) } dan salah satu: kata(): string[] satu kata per ekor, atau pilih(n, gelombang): string[][] beberapa kata berurutan per ekor.
 *  antara(lanjut): opsional, menggantikan jeda antar gelombang; penyerang(): berapa yang boleh menyerang bersamaan.
 *  darat, tinggi, warna, suara, redup juga boleh ditulis di tiap ekor (b.darat, ...) untuk kawanan campuran; isi c.ekor boleh ditukar di dalam pilih().
 *  darat: berjalan di lantai. tinggi: letak label. skala(b): ukuran. mulai(b), tahap(b): saat muncul dan saat satu kata selesai tetapi belum kalah. */
export function buatKawanan(D, c) {
  const { G, T, world, me, audio, after, efek } = D, A = { rencana: [], ke: 0, sela: 0, jurus: 0, redup: false, usai: null, lama: [] }, ekor = c.ekor, skala = (b) => c.skala?.(b) ?? 1.15, tinggi = (b) => b.tinggi ?? c.tinggi ?? 1.15, darat = (b) => b.darat ?? c.darat, warna = (b) => b.warna ?? c.warna;
  const label = ekor.map(() => { const d = document.createElement('div'); d.className = 'lab'; d.hidden = true; $('labels').append(d); return teksView(d); }), terang = (i) => { const b = ekor[i]; b.redupT = waktuBaca(T.teks[i]?.length ?? 0, G.tempo); b.terang = 1; label[i].box.classList.remove('redup'); };
  function kata(lain) { const d = c.kata().filter((w) => lain.every((x) => !x || x[0] !== w[0])), b = d.filter((w) => !A.lama.includes(w)), w = acak(b.length ? b : d); A.lama.push(w); if (A.lama.length > 14) A.lama.shift(); return w; }
  /** rencana: [{ n, redup }] satu per gelombang. */
  function mulai(rencana, usai) { D.masuk('lawan'); Object.assign(A, { rencana, ke: 0, usai }); world.mode = 'kawanan'; world.yaw = world.pitch = 0; me.duel = 1; me.root.rotation.y = Math.PI; audio.playCombatIntro(); audio.setBgm('combat'); if (!A.kenal) { A.kenal = true; kilas($('name'), 2400); } datang(); }
  function datang() {
    const p = me.root.position, { n, redup } = A.rencana[A.ke++], h = [], banyak = c.pilih?.(n, A.ke); A.redup = redup; A.sela = 2.2; T.atur(Array(ekor.length).fill('')); T.pindah = false; if (redup && !A.tahu) { A.tahu = true; catat('Katanya akan meredup. Baca dulu!', 2200); }
    ekor.forEach((b, i) => {
      b.hidup = i < n; b.root.visible = b.hidup; label[i].box.hidden = !b.hidup; if (!b.hidup) { b.s = ''; return; } b.sisa = banyak ? [...banyak[i]] : [kata(h)]; b.awal = b.sisa.length; const w = b.sisa.shift(); h.push(w); c.mulai?.(b); const [x, z] = (darat(b) ? DARAT : TEMPAT)[n][i];
      b.root.scale.setScalar(skala(b)); b.root.position.set(x * (darat(b) ? 1.5 : 2.3), darat(b) ? 0 : 5 + i * 0.3, p.z - 7); b.first = true; b.stop(); Object.assign(b, { s: 'terbang', st: 0, fase: i * 2.1, pos: V(clamp(p.x, -2.5, 2.5) + x, darat(b) ? 0 : 1.4 + (i % 2) * 0.25, p.z - z) }); T.ganti(i, w); label[i].set(w); label[i].box.style.setProperty('--redup', sisaTerang(G.rank)); terang(i);
    }); D.mark();
  }
  function sambar(b, balas) { b.balas = balas; b.s = 'sambar'; b.st = 0; b.dari = b.root.position.clone(); b.kena = false; b.play('sambar'); audio.playEnemyAttack(b.suara ?? c.suara); }
  function ketik(r) {
    if (r.type === 'typo') { const p = me.root.position; if (r.slot >= 0) terang(r.slot); if (ekor.some((b) => b.hidup && b.s === 'sambar')) return; const b = r.slot >= 0 ? ekor[r.slot] : ekor.filter((x) => x.hidup).sort((x, y) => x.root.position.distanceTo(p) - y.root.position.distanceTo(p))[0]; if (b?.hidup) sambar(b, true); return; }
    if (r.type !== 'complete') return; const i = r.slot, b = ekor[i], q = b.root.position, J = A.jurus++ % 3;
    if (b.sisa.length) { const w = b.sisa.shift(); b.s = 'terbang'; b.st = -0.6; b.stop(); D.addXp(2); T.ganti(i, w); label[i].set(w); terang(i); efek.jurus(J, { x: q.x, z: q.z }, Math.max(0.8, q.y), 1.0, [0.27, 0.6, 0.37][J], () => { if (!b.hidup) return; b.play('kena'); b.flash(); audio.playImpact(0.5); world.puffs.burst(q, q.y + 0.6, 10, warna(b), 3.5, { s0: 0.18, s1: 0.05 }); b.root.scale.setScalar(skala(b)); c.tahap?.(b); }); return; }
    b.hidup = false; b.s = 'diam'; b.stop(); D.addXp(3 + (T.salah[i] ? 0 : 1)); label[i].box.hidden = true; T.ganti(i, '');
    efek.jurus(J, { x: q.x, z: q.z }, Math.max(0.8, q.y), 1.0, [0.27, 0.6, 0.37][J], () => { const p = me.root.position, d = Math.hypot(q.x - p.x, q.z - p.z) || 1; b.s = 'mati'; b.st = 0; b.v = { x: (q.x - p.x) / d * 5, y: 4.5, z: (q.z - p.z) / d * 5 }; b.play('terpelanting'); b.flash(); audio.playImpact(0.6); audio.playEnemyDefeated(); world.shake = 0.15; world.puffs.burst(q, q.y, 18, warna(b), 4.5, { s0: 0.22, s1: 0.05 }); pop(world, q, q.y + 0.8, HERO.seru[J], 'small'); });
    cekHabis();
  }
  function cekHabis() {
    const ke = A.ke; if (ekor.every((x) => !x.hidup)) after(1.4, () => { if (G.mode !== 'lawan' || ke !== A.ke) return; if (c.antara) c.antara(datang); else if (A.ke < A.rencana.length) { catat(`Masih ada lagi! ${HERO.jeda}`, 1500); D.pulih(12); datang(); } else { G.mode = null; world.mode = 'jalan'; me.duel = 0; audio.setBgm('explore'); audio.playPickup(); A.usai(); } });
  }
  /** Semua yang tersisa terpental sekaligus (ulti). Setelahnya panggil cekHabis. */
  function habisi() { const p = me.root.position; ekor.forEach((b, i) => { if (!b.hidup) return; const q = b.root.position, d = Math.hypot(q.x - p.x, q.z - p.z) || 1; b.hidup = false; label[i].box.hidden = true; T.ganti(i, ''); b.s = 'mati'; b.st = 0; b.v = { x: (q.x - p.x) / d * 6, y: 5.5, z: (q.z - p.z) / d * 6 }; b.play('terpelanting'); b.flash(); }); audio.playEnemyDefeated(); }
  function update(dt) {
    const p = me.root.position; A.sela -= dt * G.tempo; if (A.sela < 0) { const a = ekor.filter((b) => b.hidup && b.s === 'terbang' && b.st > 0.8), sibuk = ekor.filter((b) => b.hidup && (b.s === 'incar' || b.s === 'sambar')).length; if (a.length && sibuk < (c.penyerang?.() ?? (A.ke > 1 ? G.rank.penyerang : 1))) { const b = acak(a); b.s = 'incar'; b.st = 0; b.play('incar'); A.sela = c.sela + Math.random() * 0.6; } }
    ekor.forEach((b, i) => {
      if (!b.hidup) return; const q = b.root.position, t = b.st += dt, e = 1 - Math.exp(-3 * dt);
      if ((b.redup ?? A.redup) && b.terang && (b.redupT -= dt) <= 0) { b.terang = 0; label[i].box.classList.add('redup'); }
      if (b.s === 'terbang') { const f = G.t * 1.3 + b.fase; q.x += (b.pos.x + Math.sin(f) * 0.4 - q.x) * e; q.y = darat(b) ? Math.abs(Math.sin(f * 2.6)) * 0.16 : q.y + (b.pos.y + Math.sin(f * 1.7) * 0.22 - q.y) * e; q.z += (b.pos.z + Math.cos(f) * 0.4 - q.z) * e; }
      else if (b.s === 'incar') { q.y += ((darat(b) ? 0 : 2.0) - q.y) * e; if (t * Math.max(0.6, G.tempo) > 1) sambar(b, false); }
      else if (b.s === 'sambar') { const k = clamp(t / 0.32), kx = p.x + (b.dari.x - p.x) * 0.16, kz = p.z + (b.dari.z - p.z) * 0.16; q.set(lerp(b.dari.x, kx, k * k), lerp(b.dari.y, darat(b) ? 0.35 : 1.0, k * k) + (darat(b) ? Math.sin(k * Math.PI) * 1.1 : 0), lerp(b.dari.z, kz, k * k)); if (k >= 1 && !b.kena) { b.kena = true; c.kena?.(b); D.luka(b.balas ? 4 : c.dmg); if (G.mode !== 'lawan') return; } if (t > 0.45) { b.s = 'terbang'; b.st = 0; b.stop(); } }
      b.root.rotation.y = Math.atan2(p.x - q.x, p.z - q.z); world.screen(q, q.y + tinggi(b) * b.root.scale.y / 1.15, D.xy); label[i].box.style.transform = `translate(${clamp(D.xy.x, 90, world.w - 90)}px, ${Math.max(80, D.xy.y)}px) translate(-50%, -50%)`;
    });
  }
  D.tiap.push((dt) => ekor.forEach((b) => { if (!b.root.visible) return; if (b.s === 'mati') { const q = b.root.position; b.st += dt; q.x += b.v.x * dt; q.y = Math.max(0.2, q.y + b.v.y * dt); q.z += b.v.z * dt; b.v.y -= 13 * dt; b.root.scale.setScalar(skala(b) * clamp((1 - b.st) / 0.35, 0.01, 1)); if (b.st > 1) { b.root.visible = false; b.s = ''; b.stop(); } } b.update(dt); }));
  const tutup = () => label.forEach((l) => { l.box.hidden = true; });
  /** Tertiup angin: yang mengincar batal, semua terdorong, serangan berikutnya tertunda. */
  function tunda(d) { A.sela = Math.max(0, A.sela) + d; ekor.forEach((b) => { if (!b.hidup) return; if (b.s === 'incar') { b.s = 'terbang'; b.st = 0; b.stop(); } if (b.s === 'terbang') b.root.position.z -= 1.3; }); return true; }
  D.mode.lawan = { tunda, update, ketik, aktif: () => label, tutup, esc(i) { T.ganti(i, T.teks[i]); label[i].set(T.teks[i]); terang(i); return true; } };
  return { A, ekor, label, mulai, tutup, habisi, cekHabis, jeda: () => c.antara(datang), reset() { tutup(); ekor.forEach((b) => { b.root.visible = false; b.hidup = false; b.s = ''; b.stop(); }); } };
}
