// Duel boss untuk Level 3 ke atas: 4 kartu + ulti, serangan berpola, balasan typo, dan satu momen rintangan di setengah HP.
import * as THREE from 'three';
import { SKILL, U, kali } from './kartu.js';
import { clamp, ease, key, lerp } from './rig.js';
import { $, catat, kilas, pop, teksView } from './ui.js';
import { acak } from './dasar.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), KOPI = ['#4a2414', '#6b3518', '#8d4e25', '#c98a4e'];

/** c: { foe, hp(rank), rumah, tempat, cam, serang, urutan, balas, warna, suara(khusus), masuk: { lama, tiap(t, dt, B) }, momen: { mulai, update, aktif, ketik, tutup }, menang(), tiap(dt, B) }
 *  kata(i, lain, B), kali(i, kata, B), tandai(kartu, kata, i): opsional, untuk boss yang peduli isi kata.
 *  serang[id]: { teks, lama, dmg, ancang, act, kena, tangkis, maju, pulih, tiap(k, dt), lepas(), efek() } */
export function buatDuel(D, c) {
  const { G, T, world, me, audio, after, efek, ombak } = D, foe = c.foe, p = me.root.position, q = foe.root.position; foe.root.visible = false; world.scene.add(foe.root);
  const B = { s: '', t: 0, n: 0, hp: 1, max: 1, fase: 0, tunggu: 0, kena: false, balas: 0, combo: 0, panas: 0, hand: [], mulai: 0, typo: 0, ketik: 0, lama: 0 };
  const kartu = SKILL.map((s, i) => { const d = document.createElement('div'); d.className = i === U ? 'card gold' : 'card'; const v = teksView(d), k = document.createElement('small'), a = document.createElement('b'), b = document.createElement('span'); a.textContent = s.name; b.textContent = s.fx; k.append(a, b); d.append(k); $(i === U ? 'goldBoss' : 'handBoss').append(d); return v; });
  const ui = (on) => { $('handBoss').classList.toggle('on', on); $('handBoss').hidden = !on; if (!on) $('goldBoss').classList.remove('on'); }, go = (s) => { B.s = s; B.t = 0; B.kena = false; }, bar = () => { $('bossHp').style.transform = `scaleX(${clamp(B.hp / B.max)})`; }, S = () => c.serang[B.s];
  function kata(i, lain) { const x = c.kata?.(i, lain, B); if (x) return x; const d = SKILL[i].words.filter((w) => w !== B.hand[i] && lain.every((x) => !x || x[0] !== w[0])); return acak(d.length ? d : SKILL[i].words); }
  function bagi() { let h, n = 0; do { h = []; for (let i = 0; i <= U; i++) h.push(i === U && G.xp < 100 ? '' : kata(i, h)); n++; } while (n < 40 && new Set(h.filter(Boolean).map((w) => w[0])).size < h.filter(Boolean).length); B.hand = [...h]; T.atur(h); T.pindah = false; kartu.forEach((v, i) => { v.set(h[i] || ' '); c.tandai?.(v, h[i], i); }); $('goldBoss').classList.toggle('on', !!h[U]); B.mulai = B.typo = B.ketik = 0; D.mark(); }
  function luka(n) { B.combo = 0; me.play('kena'); D.luka(n); }
  function ketik(r, now) {
    if (B.s === 'momen') { c.momen.ketik(r, B); return; } if (r.slot >= 0) { if (!B.mulai) B.mulai = now; B.ketik++; }
    if (r.type === 'typo') { B.typo++; B.combo = 0; if (S()) { if (!B.kena) B.t = Math.max(B.t, B.lama); } else if (B.s === 'tunggu') { B.jenis = c.balas[B.balas++ % c.balas.length]; go('balas'); foe.play(B.jenis[0]); c.suara(false); } return; } if (r.type !== 'complete') return;
    const i = r.slot, w = B.hand[i], ms = Math.max(200, now - B.mulai), ak = (B.ketik - B.typo) / B.ketik * 100, bersih = !B.typo, tangkis = S()?.tangkis && !B.kena && i !== U; B.combo++; if (bersih) audio.playPerfect();
    if (i === U) { G.xp = 0; D.hud(); } else D.addXp(SKILL[i].heal ? 4 : w.length + (bersih ? 3 : 0) + (tangkis ? 15 : 0)); const m = kali(w.length / 5 / (ms / 60000), ak, B.combo) * (B.s === 'pusing' ? 1.5 : 1) * (c.kali?.(i, w, B) ?? 1); if (i === U) { ulti(Math.round(90 * m)); return; }
    if (tangkis) { go('tangkis'); D.tele(''); foe.play('kena'); audio.playCrit(); pop(world, p, 2.4, 'TANGKIS!', 'big'); world.puffs.burst(q, 1.5, 36, c.warna, 6, { s0: 0.24, s1: 0.06, g: -8, up: 1.3 }); c.suara(true); after(0.3, () => { if (B.s !== 'tangkis') return; pukul(14, 'small'); if (B.s === 'tangkis') { foe.play('pusing'); go('pusing'); B.lama = 2.4; } }); }
    if (SKILL[i].heal) { me.play('dukung'); audio.playSignature('mug', 3, 1); after(0.45, () => { const a = D.pulih(24); audio.playStatus('heal'); pop(world, p, 2, a ? `+${Math.round(a)}` : 'HP penuh', 'heal'); world.puffs.burst(p, 0.4, 14, ['#c5ea9a', '#fff8e6'], 1.8, { g: 1.6, s0: 0.2, s1: 0.05, life: 1 }); }); }
    else efek.jurus(i, { x: q.x, z: q.z }, 1.4, 1.75, [0.46, 0.6, 0.38][i], () => { if (G.mode !== 'duel') return; if (i === 1) B.panas = 4; if (i === 2 && B.s === 'tunggu') { q.z -= 0.9; B.tunggu += 0.7; } if (B.s === 'tunggu') foe.play('kena'); audio.playImpact([0.5, 0.65, 1][i]); c.suara(false); world.shake = [0.16, 0.18, 0.36][i]; world.puffs.burst(q, 1.5, 10, c.warna, 4, { s0: 0.2, s1: 0.05, g: -8 }); pukul(Math.round(SKILL[i].dmg * m), bersih ? 'big' : ''); });
    bagi();
  }
  /** HP berhenti di setengah sampai momen rintangan selesai, jadi ulti tidak melompati fase. */
  function pukul(d, cls = '') { if (!['duel', 'duelUlti'].includes(G.mode) || ['momen', 'kempis', 'masuk'].includes(B.s)) return; const batas = B.fase ? 0 : B.max / 2; B.hp = Math.max(batas, B.hp - d); foe.flash(); pop(world, q, foe.height, String(d), cls); bar(); if (G.mode === 'duel') cek(); }
  function cek() { if (!B.fase && B.hp <= B.max / 2) { B.fase = 1; B.panas = 0; D.tele(''); T.atur([]); ui(false); foe.stop(); me.stop(); go('momen'); c.momen.mulai(B); return true; } if (B.hp <= 0) { menang(); return true; } return false; }
  /** Dipanggil momen rintangan setelah pemain menyelesaikannya. */
  function momenSelesai(teks) { p.copy(c.tempat); q.copy(c.rumah); me.first = foe.first = true; me.stop(); me.root.rotation.y = Math.PI; world.arahkan(...c.cam, 56, 4); ui(true); bagi(); go('pusing'); foe.play('pusing'); B.lama = 5.5 / Math.max(0.7, G.tempo); catat(teks, 1600); }

  const K = { p: V(0, 0, 0), l: V(0, 0, 0), fov: 50, dim: 0, glow: 0, gy: 2, gz: 0 }, Z = c.tempat.z;
  function ulti(d) { G.mode = 'duelUlti'; B.t = 0; B.dmg = d; B.pecah = false; foe.stop(); D.tele(''); T.atur([]); ui(false); world.kam = null; world.pakai = false; world.cine = K; document.body.classList.add('cine'); kilas($('ulti'), 1200); me.play('ulti'); me.ut = 0; audio.duck(); audio.noise('bandpass', [180, 2600], 1, 0.3, { q: 1.6, attack: 0.6 }); audio.tone([48, 110], 1, 0.45, { type: 'triangle', attack: 0.5 }); }
  function updateUlti(dt) {
    const t = B.t += dt, akhir = c.rumah.z + 1.3, z = key(t, [[1, Z], [1.6, Z + 1.8], [2.2, Z + 0.9], [2.85, akhir]]); me.ut = t; me.root.rotation.y = Math.PI; p.x = lerp(c.tempat.x, 0, ease(t / 1.5));
    if (t < 2.85) { p.z = z; p.y = key(t, [[1, 0], [1.45, 3], [1.9, 3], [2.7, 3.6]]); } else { const k = clamp((t - 2.85) / 0.75); p.y = lerp(3.6, 0, k) + Math.sin(k * Math.PI) * 0.8; p.z = lerp(akhir, Z, k); } ombak.set(Math.min(z, Z + 2.1) - Math.max(0, t - 2.85) * 3, key(t, [[1.2, 0], [1.9, 2.9], [2.7, 3.4], [2.95, 0.6], [3.3, 0]]), 4.2, t);
    if (t < 1) { K.p.set(lerp(1.4, 0.9, t), 0.8, lerp(Z - 2.7, Z - 2.3, t)); K.l.set(p.x, 0.95, p.z); K.fov = 46; } else if (t < 2.85) { K.p.set(6.6, 2, lerp(Z - 1.7, Z - 2.7, (t - 1) / 1.85)); K.l.set(0, 2.2, z - 1.2); K.fov = 68; } else { K.p.set(5.2, 3, Z + 1.9); K.l.set(0, 1.3, Z - 3.2); K.fov = 62; }
    if (t < 2.8) for (let i = 0; i < 2; i++) { const a = Math.random() * 6.28; world.puffs.one(p.x + Math.cos(a), p.y + 0.6, p.z + Math.sin(a), -Math.sin(a) * 4, 2, Math.cos(a) * 4, acak(KOPI), { life: 0.6, g: t < 1 ? 0 : -9, s0: 0.2, s1: 0.1 }); }
    K.dim = key(t, [[0, 0], [0.3, 0.8], [2.8, 0.7], [2.9, 0]]); K.glow = key(t, [[0, 0], [0.9, 8], [2.8, 6], [2.9, 40], [3.5, 0]]); K.gy = p.y + 1.9; K.gz = p.z - 0.7;
    if (t > 2.85 && !B.pecah) { B.pecah = true; world.shake = 0.9; $('flash').animate([{ opacity: 0.85 }, { opacity: 0 }], { duration: 420 }); audio.playImpact(1); audio.playCrit(); audio.noise('lowpass', [5200, 260], 1.2, 0.6, { pink: true }); world.puffs.burst(q, 1.2, 100, [...KOPI, ...c.warna], 8, { s0: 0.4, s1: 0.1, g: -13, up: 1.5, life: 1 }); B.s = 'tunggu'; foe.play('kena'); pukul(B.dmg, 'big huge'); }
    if (t > 3.7) { document.body.classList.remove('cine'); world.cine = null; ombak.set(0, 0, 1, 0); p.copy(c.tempat); G.mode = 'duel'; world.arahkan(...c.cam, 56, 5); if (cek()) return; ui(true); bagi(); istirahat(); }
  }

  function mulai() { const hp = c.hp(G.rank); Object.assign(B, { n: 0, max: hp, hp, fase: 0, balas: 0, combo: 0, panas: 0, hand: [], dari: p.clone() }); D.masuk('duel'); me.duel = 1; T.atur([]); go('masuk'); q.copy(c.rumah); foe.root.rotation.y = 0; foe.stop(); foe.root.visible = false; world.arahkan(...c.cam, 56, 3.5); audio.setBgm('boss'); audio.playCombatIntro(); bar(); c.masuk.awal?.(B); }
  function istirahat() { go('tunggu'); B.tunggu = (2.9 + Math.random() * 1.1 - (B.fase ? 0.7 : 0)) / Math.max(0.55, G.tempo); }
  function menang() { D.tele(''); T.atur([]); ui(false); $('bossBox').hidden = true; go('kempis'); foe.play('kempis'); audio.playEnemyDefeated(); audio.playVictory(); world.puffs.burst(q, 1.5, 70, c.warna, 6, { s0: 0.26, s1: 0.08, g: -8, up: 1.4, life: 1 }); me.play('senang'); }
  function update(dt) {
    if (G.mode === 'duelUlti') { updateUlti(dt); return; } const t = B.t += dt, e = 1 - Math.exp(-5 * dt), s = S(); c.tiap?.(dt, B);
    if (B.s === 'masuk') { const k = ease(t / 0.9), d = B.dari; p.set(lerp(d.x, c.tempat.x, k), 0, lerp(d.z, c.tempat.z, k)); me.root.rotation.y = k < 0.95 ? Math.atan2(c.tempat.x - d.x, c.tempat.z - d.z) : Math.PI; c.masuk.tiap(t, dt, B); if (t > c.masuk.lama) { $('bossBox').hidden = false; ui(true); bagi(); istirahat(); } return; }
    if (B.s === 'momen') { c.momen.update(dt, B); return; } if (B.s === 'kempis') { if (t > 3) { B.s = ''; me.stop(); me.duel = 0; G.mode = null; world.arahkan(null); world.yaw = 0; world.mode = 'jalan'; audio.setBgm('explore'); c.menang(); } return; }
    p.x += (c.tempat.x - p.x) * e; p.z += (c.tempat.z - p.z) * e; if (!me.act) me.root.rotation.y += Math.atan2(Math.sin(Math.PI - me.root.rotation.y), Math.cos(Math.PI - me.root.rotation.y)) * Math.min(1, dt * 10); foe.root.rotation.y = Math.atan2(p.x - q.x, p.z - q.z);
    if (B.panas > 0) { const a = Math.ceil(B.panas); B.panas -= dt; if (Math.ceil(B.panas) < a) { pukul(4, 'small'); if (['momen', 'kempis'].includes(B.s)) return; } }
    if (B.s === 'tunggu') { q.lerp(c.rumah, e); if (t > B.tunggu) { const L = c.urutan[B.fase], n = L[B.n++ % L.length], x = c.serang[n], v = clamp(G.tempo, 0.5, 1.6); go(n); B.lama = x.lama / (x.tangkis ? v : clamp(v, 0.8, 1.3)); if (x.ancang) foe.play(x.ancang); if (x.tangkis) audio.playTimerWarning(); } }
    else if (s) {
      if (!B.kena && t < B.lama) { if (s.teks) D.tele(s.teks, t / B.lama, q, foe.height + 0.5); s.tiap?.(t / B.lama, dt); return; } D.tele('');
      if (!B.kena) { B.kena = true; B.t = B.lama = 0; foe.play(s.act); c.suara(!!s.tangkis); s.lepas?.(); after(s.kena, () => { if (G.mode !== 'duel') return; s.efek?.(); if (s.dmg) { world.shake = 0.4; audio.playImpact(0.9); luka(s.dmg); } }); }
      if (s.maju && B.t < s.kena) q.z += (c.tempat.z - 2.1 - q.z) * (1 - Math.exp(-10 * dt)); if (B.t > (s.pulih ?? 1.2)) istirahat();
    } else if (B.s === 'balas') { const [, dmg, kena] = B.jenis; if (t < kena) q.z += (c.tempat.z - 2 - q.z) * (1 - Math.exp(-16 * dt)); if (t > kena && !B.kena) { B.kena = true; luka(dmg); if (G.mode !== 'duel') return; } if (t > 0.95) { istirahat(); B.tunggu = Math.max(B.tunggu, 2.2); } }
    else if (B.s === 'tangkis') { if (t > 2) istirahat(); } else if (B.s === 'pusing') { q.lerp(c.rumah, e); if (t > B.lama) { foe.stop(); istirahat(); } }
  }
  function tutup() { ui(false); c.momen.tutup?.(); }
  D.mode.duel = { update, ketik, tutup, aktif: () => (B.s === 'momen' ? c.momen.aktif(B) : ['', 'masuk', 'kempis'].includes(B.s) ? null : kartu), esc(i) { if (B.s === 'momen') return false; T.ganti(i, B.hand[i]); kartu[i].set(B.hand[i]); B.mulai = B.typo = B.ketik = 0; return true; } };
  D.mode.duelUlti = { update, kebal: () => true }; D.tiap.push((dt) => { if (foe.root.visible) foe.update(dt); });
  return { B, foe, kartu, mulai, momenSelesai, bagi, reset() { go(''); foe.root.visible = false; foe.stop(); $('bossBox').hidden = true; tutup(); } };
}
