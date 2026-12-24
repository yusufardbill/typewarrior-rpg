// Kerangka Level 3 ke atas: HP, XP, kompor, kalah, jalan, dan pembagian ketikan ke mode yang sedang aktif.
import { classifyKey } from '../../perabot-kombat-3d/src/game/typingEngine.js';
import { Kompor } from './actors.js';
import { clamp } from './rig.js';
import { KetikBebas } from './ketik.js';
import { buatJurus } from './jurus.js';
import { buatSifat } from './sifat.js';
import { HERO } from './tokoh.js';
import { bacaRank, menuRank, RANK, tempoRank } from './rank.js';
import { $, catat, pop } from './ui.js';
export const acak = (a) => a[Math.floor(Math.random() * a.length)];

/** o: { world, me, audio, SAVE, modelKompor, kompor: [{ x, z, bangun: [x, z], boleh() }], reset(cp), langkah(p), selesai: { judul, isi(D) }, mulai, lanjut }
 *  Opsional: tempo(wpm, rank), kalah() pengganti kembali ke kompor, pesanXp. */
export function buatDasar(o) {
  const { world, me, audio, tempo = tempoRank } = o, now = () => performance.now(), keys = { f: 0, b: 0, l: 0, r: 0 }, vel = { x: 0, z: 0 }, xy = {}, mode = {}, tiap = [];
  const G = { state: 'menu', mode: null, hp: HERO.hp, max: HERO.hp, xp: 0, cp: -1, cpXp: 0, tempo: 1, t: 0, queue: [], kalah: 0, jeda: 0, started: 0, rank: bacaRank() ?? RANK[1] }, T = new KetikBebas(), after = (t, f) => G.queue.push({ t, f }), efek = buatJurus({ world, me, audio, after, G });
  const store = { get() { try { return JSON.parse(localStorage.getItem(o.SAVE)); } catch { return null; } }, set(v) { try { v ? localStorage.setItem(o.SAVE, JSON.stringify(v)) : localStorage.removeItem(o.SAVE); } catch { /* mode privat */ } } };
  const kompor = o.kompor.map((q) => { const k = new Kompor(o.modelKompor); k.root.position.set(q.x, 0, q.z); world.scene.add(k.root); world.fire(k, q.z); world.colliders.push({ minX: q.x - 0.5, maxX: q.x + 0.5, minZ: q.z - 0.5, maxZ: q.z + 0.5 }); return k; }); world.scene.add(me.root);

  function hud() { $('meHp').style.transform = `scaleX(${clamp(G.hp / G.max)})`; $('meHpText').textContent = `${HERO.nama} ${Math.max(0, Math.ceil(G.hp))}/${G.max}`; $('xp').style.transform = `scaleX(${G.xp / 100})`; $('xpBox').classList.toggle('full', G.xp >= 100); $('tel').textContent = T.session.correct > 7 ? `${Math.round(T.wpm())} WPM   ${T.akurasi().toFixed(0)}% akurat` : ''; }
  function addXp(n) { const f = G.xp >= 100; G.xp = Math.min(100, G.xp + n); if (!f && G.xp >= 100) { audio.playPickup(); catat(G.mode === 'duel' ? 'XP penuh! Kartu emas muncul setelah kata ini.' : o.pesanXp ?? 'XP penuh! Simpan ultinya untuk boss.', 2000); } hud(); }
  function tele(text, k, q, y) { $('tele').hidden = !text; if (text) { $('teleText').textContent = text; $('teleBar').style.transform = `scaleX(${clamp(k)})`; world.screen(q, q.y + y, xy); $('tele').style.transform = `translate(${clamp(xy.x, 120, world.w - 120)}px, ${Math.max(84, xy.y)}px)`; } }
  function tutup() { tele(''); for (const k in mode) mode[k].tutup?.(); }
  function luka(n) { if (G.mode === 'kalah' || mode[G.mode]?.kebal?.()) return; n = sifat.tahan(Math.max(1, Math.round(n * G.rank.luka))); if (!n) return; G.hp -= n; me.flash(1, 0.25, 0.15); audio.playImpact(0.7); world.shake = Math.max(world.shake, 0.22); pop(world, me.root.position, me.root.position.y + 1.9, `-${n}`, 'hurt'); hud(); if (G.hp <= 0) kalah(); }
  function pulih(n) { const a = Math.min(n, G.max - G.hp); G.hp += a; hud(); return a; }
  const sifat = buatSifat({ world, me, audio, duel: () => G.mode === 'duel', pulih, tunda: (d) => mode[G.mode]?.tunda?.(d) ?? false, tambah: (d) => mode[G.mode]?.tambah?.(d) });
  function kalah() { G.mode = 'kalah'; G.kalah++; tutup(); me.play('jatuh'); audio.playGameOver(); if (o.kalah) { o.kalah(); return; } catat('HP habis.', 2000); after(1.7, () => $('fade').classList.add('on')); after(2.3, () => { reset(G.cp); me.play('bangun'); $('fade').classList.remove('on'); }); }
  const aktif = () => mode[G.mode]?.aktif?.() ?? null;
  function mark() { aktif()?.forEach((v, i) => { v.cur(i === T.lock ? T.maju[i] : -1); v.box.classList.toggle('lock', i === T.lock); }); }
  function pasang(i, t) { T.ganti(i, t); const v = aktif()?.[i]; if (v) { v.set(t); v.box.classList.toggle('kosong', !t); } }
  function type(e) {
    if (e.repeat) { e.preventDefault(); return; } const k = classifyKey(e); if (k === null) return; e.preventDefault();
    if (k === 'escape') { if (T.lock >= 0 && mode[G.mode].esc?.(T.lock)) { audio.playKeyCancel(); mark(); } return; } if (k.length > 1 || (k >= '1' && k <= '4') || mode[G.mode].cegah?.(k)) return;
    const v = aktif(), r = T.type(k, now()); if (r.slot >= 0) v[r.slot].tanda(r.index, r.type !== 'typo');
    if (r.type === 'typo') sifat.typo(); else if (r.type === 'complete') sifat.kata(!T.salah[r.slot]);
    if (r.type === 'typo') { audio.playKeyTypo(); (r.slot >= 0 ? [v[r.slot]] : v).forEach((c) => c.goyang()); } else { audio.playKeyHit(); G.tempo = tempo(T.wpm(), G.rank); }
    mode[G.mode].ketik(r, now()); hud(); mark();
  }

  function simpan(cp, lain = {}) { G.cp = cp; G.cpXp = G.xp; store.set({ cp, xp: G.xp, ...lain }); }
  function reset(cp) {
    sifat.reset(); G.cp = cp; G.mode = null; G.hp = G.max; G.xp = cp < 0 ? 0 : G.cpXp; G.queue.length = 0; tutup(); world.arahkan(null); world.pakai = false; world.cine = null; document.body.classList.remove('cine'); world.mode = 'jalan'; world.yaw = world.pitch = 0; me.duel = 0; me.act = null; me.first = true; vel.x = vel.z = 0; me.root.rotation.y = Math.PI;
    kompor.forEach((k, i) => { k.lit = i <= cp; }); const [x, z] = cp < 0 ? [0, 9.6] : o.kompor[cp].bangun; me.root.position.set(x, 0, z); o.reset(cp); audio.setBgm('explore'); hud();
  }
  function begin(s) { audio.init(); audio.playUiConfirm(); T.session = { typed: 0, correct: 0, ms: 0 }; T.last = 0; Object.assign(G, { tempo: tempo(0, G.rank), kalah: 0, cpXp: s?.xp ?? 0, started: now() }); if (!s) store.set(null); reset(s?.cp ?? -1); G.state = 'main'; world.menu = false; $('menu').classList.remove('on'); $('end').classList.remove('on'); catat(o.mulai, 2600); }
  function tamat() { G.state = 'selesai'; store.set(null); const s = Math.round((now() - G.started) / 1000); $('endTitle').textContent = o.selesai; $('endText').textContent = `Rank ${G.rank.nama}. Waktu ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}, ${Math.round(T.wpm())} WPM, akurasi ${T.akurasi().toFixed(1)}%, kalah ${G.kalah} kali.`; $('end').classList.add('on'); audio.setBgm('menu'); }
  const henti = () => { keys.f = keys.b = keys.l = keys.r = 0; vel.x = vel.z = 0; };
  /** Pindah ke satu mode; jalan berhenti. */
  function masuk(m) { G.mode = m; henti(); }

  let kaki = 0;
  function jalan(dt) {
    const p = me.root.position, x = keys.r - keys.l, z = keys.b - keys.f, n = Math.hypot(x, z) || 1, s = Math.sin(world.yaw), c = Math.cos(world.yaw), v = me.act === 'bangun' ? 0 : 5.4 / n, tx = (x * c + z * s) * v, tz = (z * c - x * s) * v, k = Math.min(1, dt * 9); vel.x += (tx - vel.x) * k; vel.z += (tz - vel.z) * k; world.move(p, vel.x * dt, vel.z * dt, 0.55);
    if (x || z) { const w = Math.atan2(tx, tz), d = Math.atan2(Math.sin(w - me.root.rotation.y), Math.cos(w - me.root.rotation.y)); me.root.rotation.y += d * Math.min(1, dt * 10); if (x) world.yaw -= x * dt * 0.75; kaki -= dt; if (kaki < 0) { kaki = 0.27; audio.playFootstep(0.4); } }
    kompor.forEach((q, i) => { if (!q.lit && Math.hypot(q.root.position.x - p.x, q.root.position.z - p.z) < 2.9 && o.kompor[i].boleh()) { q.lit = true; pulih(o.kompor[i].penuh ? G.max : G.max / 2); simpan(i); hud(); audio.playPickup(); catat('Kompor menyala. Kemajuan tersimpan.', 2400); world.puffs.burst(q.root.position, 0.9, 22, ['#ffb347', '#ff7a35', '#ffe08a'], 3, { g: 1, s0: 0.25, s1: 0.04 }); } });
    o.langkah(p);
  }

  const TOMBOL = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r' };
  addEventListener('keydown', (e) => { if (e.metaKey || e.ctrlKey || e.altKey) return; if (G.state !== 'main') { if (e.key === 'Enter' && document.activeElement?.tagName !== 'BUTTON') $(G.state === 'menu' ? 'play' : 'again').click(); return; } if (aktif()) { type(e); return; } const m = TOMBOL[e.code]; if (m) { e.preventDefault(); if (!G.mode) keys[m] = 1; } });
  addEventListener('keyup', (e) => { const m = TOMBOL[e.code]; if (m) keys[m] = 0; }); addEventListener('blur', henti);
  addEventListener('pointermove', (e) => { if (e.buttons && G.state === 'main' && !G.mode) { world.yaw -= e.movementX * 0.005; world.pitch = clamp(world.pitch + e.movementY * 0.004, -0.6, 1); } });
  document.addEventListener('visibilitychange', () => { henti(); audio.setPaused(document.hidden); });

  function jalankan() {
    const siap = menuRank(audio, (r) => { G.rank = r; }); $('play').onclick = async () => { await siap(); begin(null); }; $('cont').onclick = async () => { await siap(); begin(store.get()); }; $('again').onclick = () => begin(null); $('next').onclick = () => { location.href = o.lanjut; };
    const bisu = () => { $('mute').textContent = audio.sfxMuted && audio.bgmMuted ? 'Suara: mati' : 'Suara: nyala'; }; $('mute').onclick = (e) => { audio.init(); const off = !audio.sfxMuted; if (audio.sfxMuted !== off) audio.toggleSfxMute(); if (audio.bgmMuted !== off) audio.toggleBgmMute(); bisu(); e.currentTarget.blur(); }; bisu();
    const ada = store.get(); reset(-1); $('cont').hidden = !ada; me.root.rotation.y = Math.PI * 0.86; audio.setBgm('menu'); let last = now();
    requestAnimationFrame(function frame(t) {
      requestAnimationFrame(frame); const rdt = Math.min(0.05, Math.max(0.001, (t - last) / 1000)); last = t; if (document.hidden) return; G.jeda = Math.max(0, G.jeda - rdt); const dt = rdt * (G.jeda ? 0.06 : 1); G.t += dt;
      for (const q of G.queue) q.t -= dt; const due = G.queue.filter((q) => q.t <= 0); if (due.length) { G.queue = G.queue.filter((q) => q.t > 0); for (const q of due) q.f(); }
      if (G.state === 'main') { if (G.mode === null) jalan(dt); else mode[G.mode]?.update(dt); }
      me.update(dt); efek.update(dt); for (const f of tiap) f(dt); kompor.forEach((k) => k.update(dt)); world.update(dt, me);
    });
  }
  return { ...o, G, T, mode, tiap, after, efek, sifat, kompor, store, hud, addXp, tele, luka, pulih, mark, pasang, simpan, reset, begin, tamat, masuk, jalankan, xy };
}
/** Teks yang meredup setelah sempat dibaca. rank menentukan sisa terang. */
export const sisaTerang = (rank) => ({ suam: 0.42, hangat: 0.16, panas: 0, mendidih: 0 })[rank.id];
export const waktuBaca = (n, tempo) => (1.1 + n * 0.09) / Math.max(0.5, Math.min(1.3, tempo));
