// Duel Sporge di bilik katup: masuk -> duel -> (setengah HP) menyerap air, buka katup -> pusing -> duel fase 2 -> kempis.
import * as THREE from 'three';
import { Sporge } from './sporge.js';
import { BAKAR, SKILL, U, kali } from './kartu.js';
import { buatAdegan } from './pemain.js';
import { HERO } from './tokoh.js';
import { clamp, ease, key, lerp } from './rig.js';
import { $, catat, kilas, pop, teksView } from './ui.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), acak = (a) => a[Math.floor(Math.random() * a.length)];
const RUMAH = V(0.1, 0, -24.9), TEMPAT = V(-0.75, 0, -20.7), SERAP = V(-3.1, 0, -23.4), DIRI = V(2.75, 0, -24.35), LUBANG = V(0, 0, -23.2);
const CAM = [V(1.7, 2.95, -17.95), V(-0.3, 0.72, -24.4)], CAMK = [V(5.9, 3.7, -19.2), V(-0.6, 1.35, -24)];
const KATUP = ['buka katup sampai mentok', 'putar terus jangan berhenti', 'biar dia kekenyangan air', 'banjiri spons rakus itu', 'tambah lagi airnya'];
const URUTAN = [['sembur', 'banting', 'spora', 'sembur', 'banting'], ['spora', 'sembur', 'banting', 'sembur', 'spora', 'banting']];
const BALAS = [['tampar', 5, 0.24], ['banting', 7, 0.44]], AIR = ['#e6f7ee', '#7fc4bd', '#3f8f8f'], KOPI = HERO.warna, SPORA = ['#4fc7b4', '#a8f0d0', '#e6efcf'];

/** c: { world, me, audio, after, G, T, N, efek, ombak, hud, addXp, luka, tele, mark, selesai } dari level2.js */
export function buatBoss(model, c) {
  const { world, me, audio, after, G, T, N, efek, ombak } = c, foe = new Sporge(model), p = me.root.position, q = foe.root.position; foe.root.visible = false; world.scene.add(foe.root);
  const B = { s: '', t: 0, n: 0, hp: 1, max: 1, fase: 0, tunggu: 0, kena: false, balas: 0, combo: 0, panas: 0, jamur: [], simpan: [], jamurT: 0, maju: 0, tekan: 0, hand: [], mulai: 0, typo: 0, ketik: 0 };
  const kartu = SKILL.map((s, i) => { const d = document.createElement('div'); d.className = i === U ? 'card gold' : 'card'; const v = teksView(d), k = document.createElement('small'), a = document.createElement('b'), b = document.createElement('span'); a.textContent = s.name; b.textContent = s.fx; k.append(a, b); d.append(k); $(i === U ? 'goldBoss' : 'handBoss').append(d); return v; });
  const putar = (() => { const d = document.createElement('div'); d.className = 'card'; const v = teksView(d), k = document.createElement('small'), b = document.createElement('b'); b.textContent = 'Buka katup, penuhi Sporge dengan air'; k.append(b); d.append(k); $('handKatup').append(d); return v; })();
  const ui = (duel, katup) => { $('handBoss').classList.toggle('on', duel); $('handBoss').hidden = !duel; $('handKatup').classList.toggle('on', katup); $('handKatup').hidden = !katup; if (!duel) $('goldBoss').classList.remove('on'); };
  const go = (s) => { B.s = s; B.t = 0; B.kena = false; }, bar = () => { $('bossHp').style.transform = `scaleX(${clamp(B.hp / B.max)})`; };
  const suara = (x) => audio.playEnemyAttack('spons', x), ciprat = (o, y, n, k = 4) => world.puffs.burst(o, y, n, AIR, k, { s0: 0.26, s1: 0.08, g: -10, up: 1.5 });

  // ---------- kartu ----------
  function kata(i, lain) { const d = SKILL[i].words.filter((w) => w !== B.hand[i] && lain.every((x) => !x || x[0] !== w[0])); return acak(d.length ? d : SKILL[i].words); }
  function bagi() {
    let h, n = 0; do { h = []; for (let i = 0; i <= U; i++) h.push(i === U && G.xp < 100 ? '' : kata(i, h)); n++; } while (n < 40 && new Set(h.filter(Boolean).map((w) => w[0])).size < h.filter(Boolean).length);
    B.hand = [...h]; T.atur(h.map((w, i) => (B.jamur.includes(i) ? '' : w))); T.pindah = false; kartu.forEach((v, i) => v.set(h[i] || ' ')); $('goldBoss').classList.toggle('on', !!h[U]); B.mulai = B.typo = B.ketik = 0; jamuran(); c.mark();
  }
  function jamuran() { kartu.forEach((v, i) => v.box.classList.toggle('jamur', B.jamur.includes(i))); }
  function bersihkan() { for (const i of B.jamur) if (!T.teks[i]) { T.teks[i] = B.hand[i]; T.maju[i] = T.salah[i] = 0; } B.jamur = []; jamuran(); }
  function luka(n) { B.combo = 0; me.play('kena'); c.luka(n); }

  function ketik(r, now) {
    if (B.s === 'katup') { ketikKatup(r); return; }
    if (r.slot >= 0) { if (!B.mulai) B.mulai = now; B.ketik++; }
    if (r.type === 'typo') { B.typo++; B.combo = 0; typo(); return; }
    if (r.type !== 'complete') return;
    const i = r.slot, w = B.hand[i], ms = Math.max(200, now - B.mulai), ak = (B.ketik - B.typo) / B.ketik * 100, wpm = w.length / 5 / (ms / 60000), bersih = !B.typo; B.combo++; if (bersih) audio.playPerfect();
    const tangkis = B.s === 'sembur' && !B.kena && i !== U; if (i === U) { G.xp = 0; c.hud(); } else c.addXp(!SKILL[i].dmg ? 4 : w.length + (bersih ? 3 : 0) + (tangkis ? 15 : 0));
    const m = kali(wpm, ak, B.combo) * (B.s === 'pusing' ? 1.5 : 1) * c.sifat.kali(!!SKILL[i].dmg);
    if (i === U) { ulti(Math.round(SKILL[U].dmg * m)); return; }
    if (tangkis) { go('tangkis'); c.tele(''); foe.play('kena'); audio.playCrit(); pop(world, p, 2.4, 'TANGKIS!', 'big'); foe.gembung = 0; ciprat(q, 1.4, 40, 6); suara(true); after(0.3, () => { if (B.s !== 'tangkis') return; pukul(14, 'small'); if (B.s === 'tangkis') { foe.play('pusing'); go('pusing'); B.lama = 2.4; } }); }
    if (!SKILL[i].dmg) { me.play('dukung'); audio.playSignature(HERO.suara, 3, 1); after(0.45, () => { if (SKILL[i].perisai) { audio.playStatus('shield'); pop(world, p, 2, `Tahan +${c.sifat.lindungi(SKILL[i].perisai)}`, 'heal'); return; } const a = Math.min(24, G.max - G.hp); G.hp += a; c.hud(); audio.playStatus('heal'); pop(world, p, 2, a ? `+${Math.round(a)}` : 'HP penuh', 'heal'); world.puffs.burst(p, 0.4, 14, ['#c5ea9a', '#fff8e6'], 1.8, { g: 1.6, s0: 0.2, s1: 0.05, life: 1 }); }); }
    else efek.jurus(i, { x: q.x, z: q.z }, 1.4, 1.75, [0.46, 0.6, 0.38][i], () => { if (G.mode !== 'boss') return; const s = SKILL[i]; if (s.panas) B.panas = s.panas; if (B.s === 'tunggu') { if (s.dorong) { q.z -= 0.9; B.tunggu += 0.7; } B.tunggu += s.tunda ?? 0; } if (B.s === 'tunggu') foe.play('kena'); audio.playImpact([0.5, 0.65, 1][i]); suara(false); world.shake = [0.16, 0.18, 0.36][i]; ciprat(q, 1.4, 10, 4); pukul(Math.round(SKILL[i].dmg * m), bersih ? 'big' : ''); });
    bagi();
  }
  /** HP tidak bisa turun melewati setengah sebelum momen katup, jadi ulti tidak melompati fase. */
  function pukul(d, cls = '') {
    if (!['boss', 'bossUlti'].includes(G.mode) || ['katup', 'pindah', 'kempis'].includes(B.s)) return; const batas = B.fase === 0 ? B.max / 2 : 0; B.hp = Math.max(batas, B.hp - d); foe.flash(); pop(world, q, 2.7, String(d), cls); bar();
    if (G.mode !== 'boss') return; if (B.fase === 0 && B.hp <= batas) serap(); else if (B.hp <= 0) menang();
  }
  function typo() {
    if (B.s === 'sembur') { if (!B.kena) B.t = Math.max(B.t, B.lama); }
    else if (B.s === 'banting') B.t = Math.max(B.t, B.lama);
    else if (B.s === 'tunggu') { B.jenis = BALAS[B.balas++ % BALAS.length]; go('balas'); foe.play(B.jenis[0]); suara(false); }
  }

  // ---------- momen katup ----------
  function serap() {
    c.tele(''); B.fase = 1; bersihkan(); B.panas = 0; T.atur([]); ui(false, false); go('pindah'); B.dari = [q.clone(), p.clone()]; foe.stop(); me.stop(); world.arahkan(...CAMK, 62, 3); audio.duck(); suara(true); catat('Dia menyerap air dan kebal! Penuhi sampai tumpah!', 2600);
  }
  function kalimat() { let k; do k = acak(KATUP); while (k === B.kal); B.kal = k; T.atur([k]); putar.set(k); c.mark(); }
  function ketikKatup(r) {
    if (r.type === 'typo') { N.sudut += 0.25; B.tekan += 0.07; world.shake = Math.max(world.shake, 0.12); return; }
    N.sudut -= 0.36; me.hentak = 1; foe.gembung = Math.min(1, foe.gembung + 0.62 / (G.rank.katupBoss * 25)); if (r.type !== 'complete') return;
    c.addXp(T.salah[0] ? 3 : 6); audio.playPickup(); B.tekan = Math.max(0, B.tekan - 0.35); if (++B.maju < G.rank.katupBoss) { kalimat(); catat('Sedikit lagi!', 1100); return; }
    T.atur([]); ui(false, false); c.tele(''); go('meledak'); me.play('senang'); world.terjun.forEach((m) => { m.visible = false; });
  }
  function kembali() { foe.gembung = 0; ui(true, false); world.arahkan(...CAM, 56, 4); G.mode = 'boss'; me.stop(); p.copy(TEMPAT); me.first = true; me.root.rotation.y = Math.PI; bagi(); }

  // ---------- ulti ----------
  const K = { p: V(0, 0, 0), l: V(0, 0, 0), fov: 50, dim: 0, glow: 0, gy: 2, gz: 0 };
  const ribut = buatAdegan(world);
  function ulti(d) { B.pusingUlti = B.s === 'pusing'; G.mode = 'bossUlti'; B.t = 0; B.dmg = d; B.pecah = false; foe.stop(); foe.gembung = 0; c.tele(''); T.atur([]); ui(false, false); world.kam = null; world.pakai = false; world.cine = K; document.body.classList.add('cine'); kilas($('ulti'), 1200); me.play('ulti'); me.ut = 0; audio.duck(); if (ribut) return; audio.noise('bandpass', [180, 2600], 1, 0.3, { q: 1.6, attack: 0.6 }); audio.tone([48, 110], 1, 0.45, { type: 'triangle', attack: 0.5 }); }
  function ombakKopi(t) {
    const z = key(t, [[1, TEMPAT.z], [1.6, -18.9], [2.2, -19.8], [2.85, -23.6]]); me.ut = t; me.root.rotation.y = Math.PI; p.x = lerp(TEMPAT.x, 0, ease(t / 1.5));
    if (t < 2.85) { p.z = z; p.y = key(t, [[1, 0], [1.45, 3], [1.9, 3], [2.7, 3.6]]); } else { const k = clamp((t - 2.85) / 0.75); p.y = lerp(3.6, 0, k) + Math.sin(k * Math.PI) * 0.8; p.z = lerp(-23.6, TEMPAT.z, k); }
    ombak.set(Math.min(z, -18.6) - Math.max(0, t - 2.85) * 3, key(t, [[1.2, 0], [1.9, 2.9], [2.7, 3.4], [2.95, 0.6], [3.3, 0]]), 4.2, t);
    if (t < 1) { K.p.set(lerp(1.4, 0.9, t), 0.8, lerp(-23.4, -23, t)); K.l.set(p.x, 0.95, p.z); K.fov = 46; } else if (t < 2.85) { K.p.set(6.6, 2, lerp(-22.4, -23.4, (t - 1) / 1.85)); K.l.set(0, 2.2, z - 1.2); K.fov = 68; } else { K.p.set(5.2, 3, -18.8); K.l.set(0, 1.3, -23.9); K.fov = 62; }
    if (t < 2.8) for (let i = 0; i < 2; i++) { const a = Math.random() * 6.28; world.puffs.one(p.x + Math.cos(a), p.y + 0.6, p.z + Math.sin(a), -Math.sin(a) * 4, 2, Math.cos(a) * 4, acak(KOPI), { life: 0.6, g: t < 1 ? 0 : -9, s0: 0.2, s1: 0.1 }); }
    K.dim = key(t, [[0, 0], [0.3, 0.8], [2.8, 0.7], [2.9, 0]]); K.glow = key(t, [[0, 0], [0.9, 8], [2.8, 6], [2.9, 40], [3.5, 0]]); K.gy = p.y + 1.9; K.gz = p.z - 0.7;
  }
  function updateUlti(dt) {
    const t = B.t += dt; if (ribut) ribut.adegan(t, dt, { me, foe, K, tempat: TEMPAT, rumah: RUMAH, audio }); else ombakKopi(t);
    if (t > 2.85 && !B.pecah) { B.pecah = true; world.shake = 0.9; $('flash').animate([{ opacity: 0.85 }, { opacity: 0 }], { duration: 420 }); audio.playImpact(1); audio.playCrit(); audio.noise('lowpass', [5200, 260], 1.2, 0.6, { pink: true }); world.puffs.burst(q, 1.2, 100, [...KOPI, ...AIR], 8, { s0: 0.4, s1: 0.1, g: -13, up: 1.5, life: 1 }); go2('tunggu'); foe.play('kena'); pukul(B.dmg, 'big huge'); }
    if (t > 3.7) { document.body.classList.remove('cine'); world.cine = null; ombak.set(0, 0, 1, 0); ribut?.hilang(); q.y = 0; p.copy(TEMPAT); G.mode = 'boss'; world.arahkan(...CAM, 56, 5); if (B.hp <= 0) { menang(); return; } if (B.fase === 0 && B.hp <= B.max / 2) { serap(); return; } ui(true, false); bagi(); istirahat(); }
  }
  const go2 = (s) => { B.s = s; };

  // ---------- alur ----------
  function mulai() {
    Object.assign(B, { n: 0, max: G.rank.bossHp, hp: G.rank.bossHp, fase: 0, balas: 0, combo: 0, panas: 0, jamur: [], maju: 0, tekan: 0, hand: [] }); G.mode = 'boss'; me.duel = 1; T.atur([]); T.pindah = false; go('masuk'); B.dari = [null, p.clone()]; foe.gembung = 0; foe.lunglai = 0; q.copy(LUBANG); foe.root.rotation.y = 0; foe.first = true; foe.stop(); foe.root.visible = false; world.arahkan(...CAM, 56, 3.5); world.door(0, false); audio.setBgm('boss'); audio.playCombatIntro(); catat('Ada yang menyumbat saringan...', 1500); bar();
  }
  function istirahat() { go('tunggu'); foe.gembung = 0; B.tunggu = (2.9 + Math.random() * 1.1 - (B.fase ? 0.7 : 0)) / Math.max(0.6, G.tempo); }
  function menang() {
    c.tele(''); bersihkan(); T.atur([]); ui(false, false); $('bossBox').hidden = true; go('kempis'); foe.play('kempis'); G.mode = 'boss'; audio.playEnemyDefeated(); audio.playVictory(); ciprat(q, 1.5, 70, 6); world.puffs.burst(q, 2.4, 30, SPORA, 4, { g: -2, s0: 0.2, s1: 0.08, life: 1.6 }); me.play('senang');
  }
  function update(dt) {
    if (G.mode === 'bossUlti') { updateUlti(dt); return; } if (G.mode !== 'boss') return; const t = B.t += dt, e = 1 - Math.exp(-5 * dt);
    if (B.s === 'masuk') {
      const k = ease(t / 0.9), d = B.dari[1]; p.set(lerp(d.x, TEMPAT.x, k), 0, lerp(d.z, TEMPAT.z, k)); me.root.rotation.y = k < 0.95 ? Math.atan2(TEMPAT.x - d.x, TEMPAT.z - d.z) : Math.PI;
      if (t < 1.3 && Math.random() < dt * 40) world.puffs.one((Math.random() - 0.5) * 1.6, 0.1, LUBANG.z + (Math.random() - 0.5) * 1.6, 0, 1.5 + Math.random() * 2, 0, acak(AIR), { life: 0.5, g: -7, s0: 0.2, s1: 0.06 });
      if (t > 1.3 && !foe.root.visible) { foe.root.visible = true; foe.first = true; foe.play('muncul'); suara(true); ciprat(LUBANG, 0.2, 60, 7); world.shake = 0.3; } if (t > 1.4) q.lerp(RUMAH, 1 - Math.exp(-2.4 * dt)); if (t > 2.35 && !B.kena) { B.kena = true; audio.playImpact(1); world.shake = 0.5; ciprat(q, 0.1, 30, 6); kilas($('nameBoss'), 2100); }
      if (t > 3.1 && foe.act !== 'raung' && t < 3.3) { foe.play('raung'); suara(true); } if (t > 4.7) { $('bossBox').hidden = false; ui(true, false); bagi(); istirahat(); } return;
    }
    if (!['pindah', 'katup', 'meledak', 'kempis'].includes(B.s)) {
      p.x += (TEMPAT.x - p.x) * e; p.z += (TEMPAT.z - p.z) * e; if (!me.act) me.root.rotation.y += Math.atan2(Math.sin(Math.PI - me.root.rotation.y), Math.cos(Math.PI - me.root.rotation.y)) * Math.min(1, dt * 10); foe.root.rotation.y = Math.atan2(p.x - q.x, p.z - q.z);
      if (B.panas > 0) { const a = Math.ceil(B.panas); B.panas -= dt; if (Math.ceil(B.panas) < a) { pukul(BAKAR, 'small'); if (G.mode !== 'boss' || B.s === 'pindah' || B.s === 'kempis') return; } }
      if (B.jamur.length && (B.jamurT -= dt) <= 0) { bersihkan(); c.mark(); }
    }
    if (B.s === 'tunggu') {
      q.lerp(RUMAH, e); if (t > B.tunggu) { const L = URUTAN[B.fase]; let s = L[B.n++ % L.length]; if (s === 'spora' && B.jamur.length) s = 'banting'; go(s); const v = Math.max(0.5, G.tempo); B.lama = s === 'sembur' ? 3.9 / v : s === 'banting' ? 1.1 / Math.min(1.3, v) : 0.5; foe.play(s === 'sembur' ? 'hirup' : s === 'banting' ? 'ancang' : 'spora'); if (s === 'sembur') audio.playTimerWarning(); }
    } else if (B.s === 'sembur') {
      if (!B.kena && t < B.lama) { foe.gembung = 0.4 * clamp(t / B.lama); c.tele('Selesaikan 1 kata: TANGKIS!', t / B.lama, q, 3.3); if (Math.random() < dt * 30) { const a = Math.random() * 6.28; world.puffs.one(q.x + Math.cos(a) * 2, 1 + Math.random(), q.z + Math.sin(a) * 2, -Math.cos(a) * 4, 0, -Math.sin(a) * 4, acak(AIR), { life: 0.4, g: 0, s0: 0.12, s1: 0.05 }); } }
      else { c.tele(''); if (!B.kena) { B.kena = true; B.t = B.lama = 0; foe.play('sembur'); foe.gembung = 0; suara(true); audio.noise('lowpass', [2600, 500], 0.6, 0.5, { pink: true }); after(0.3, () => { if (G.mode === 'boss') luka(16); world.shake = 0.35; }); } if (B.t < 0.55) for (let i = 0; i < 3; i++) world.puffs.one(q.x, 1.1, q.z + 0.9, (p.x - q.x) * 2.6 + (Math.random() - 0.5) * 2, 0.6 + Math.random(), (p.z - q.z - 0.9) * 2.8, acak(AIR), { life: 0.45, g: -2, s0: 0.3, s1: 0.2 }); if (B.t > 1.2) istirahat(); }
    } else if (B.s === 'banting') {
      if (!B.kena && t < B.lama) c.tele('Bantingan', t / B.lama, q, 3.3);
      else { c.tele(''); if (!B.kena) { B.kena = true; B.t = B.lama = 0; foe.play('banting'); suara(false); after(0.44, () => { if (G.mode !== 'boss') return; world.shake = 0.5; audio.playImpact(1); ciprat(q, 0.1, 26, 6); luka(9); }); } if (B.t < 0.44) q.z += (TEMPAT.z - 2.1 - q.z) * (1 - Math.exp(-9 * dt)); if (B.t > 1.3) istirahat(); }
    } else if (B.s === 'spora') {
      if (t > 0.45 && !B.kena) { B.kena = true; suara(true); world.puffs.burst(q, 2.7, 34, SPORA, 3, { g: 0.6, s0: 0.12, s1: 0.4, life: 1.4, a: 0.8 }); for (let i = 0; i < 16; i++) world.puffs.throw(q, 2.6, p, 1.2, 9, SPORA, 0.18, 0.1, 0.6); const a = [0, 1, 2].filter((i) => i !== T.lock).sort(() => Math.random() - 0.5).slice(0, T.lock >= 0 ? 1 : 2); B.jamur = a; for (const i of a) { T.teks[i] = ''; T.maju[i] = 0; } B.jamurT = 5.5 / Math.max(0.7, G.tempo); jamuran(); catat('Kartunya jamuran!', 1300); }
      if (t > 1.2) istirahat();
    } else if (B.s === 'balas') { const [, dmg, kena] = B.jenis; if (t < kena) q.z += (TEMPAT.z - 2 - q.z) * (1 - Math.exp(-16 * dt)); if (t > kena && !B.kena) { B.kena = true; luka(dmg); if (G.mode !== 'boss') return; } if (t > 0.95) { istirahat(); B.tunggu = Math.max(B.tunggu, 2.2); } }
    else if (B.s === 'tangkis') { if (t > 2) istirahat(); }
    else if (B.s === 'pusing') { q.lerp(RUMAH, e); if (t > B.lama) { foe.stop(); istirahat(); } }
    else if (B.s === 'pindah') {
      const k = ease(t / 1.1), [a, b] = B.dari; q.lerpVectors(a, SERAP, k); q.y = 0; p.lerpVectors(b, DIRI, k); me.root.rotation.y = k < 0.95 ? Math.atan2(DIRI.x - b.x, DIRI.z - b.z) : Math.PI; foe.root.rotation.y = lerp(0, 1.2, k); foe.gembung = 0.35 * ease((t - 1) / 0.8);
      if (t > 1.9) { go('katup'); B.maju = B.tekan = 0; me.play('putar'); world.terjun.forEach((m) => { m.visible = m.s < 0; }); audio.noise('lowpass', [300, 1600], 1.4, 0.4, { pink: true, attack: 0.5 }); ui(false, true); kalimat(); }
    } else if (B.s === 'katup') {
      foe.root.rotation.y = Math.atan2(p.x - q.x, p.z - q.z); B.tekan += dt / 13 * G.tempo; c.tele('Sporge mau menindih!', B.tekan, q, 3.6); if (B.tekan > 0.75 && foe.act !== 'ancang') foe.play('ancang');
      if (B.tekan >= 1) { B.tekan = 0; foe.play('banting'); suara(false); after(0.44, () => { if (B.s !== 'katup' || G.mode !== 'boss') return; world.shake = 0.6; audio.playImpact(1); ciprat(q, 0.1, 30, 7); c.luka(16); }); }
      if (Math.random() < dt * 30) world.puffs.one(q.x + (Math.random() - 0.5) * 2, 0.3 + Math.random() * 2, q.z + 1, 0, 0.5, 0.5, acak(AIR), { life: 0.5, g: -6, s0: 0.14, s1: 0.05 });
    } else if (B.s === 'meledak') {
      foe.gembung = t < 0.7 ? 1 + t * 0.5 : 0; if (t > 0.7 && !B.kena) { B.kena = true; world.shake = 0.8; audio.playImpact(1); audio.playCrit(); suara(true); audio.noise('lowpass', [4200, 260], 1, 0.6, { pink: true }); world.puffs.burst(q, 1.4, 130, AIR, 9, { s0: 0.36, s1: 0.1, g: -11, up: 1.4, life: 1 }); foe.play('pusing'); pop(world, q, 2.8, 'Tumpah!', 'big'); }
      if (t > 1.7) { kembali(); q.copy(RUMAH); foe.first = true; go('pusing'); foe.play('pusing'); B.lama = 5.5 / Math.max(0.7, G.tempo); catat('Dia pusing. Hajar sekarang!', 1600); }
    } else if (B.s === 'kempis') { if (t > 1 && Math.random() < dt * 24) world.puffs.one(q.x + (Math.random() - 0.5) * 2, 0.2, q.z + (Math.random() - 0.5) * 2, 0, 0.6, 0, acak(AIR), { life: 0.7, g: -1, s0: 0.2, s1: 0.4, a: 0.6 }); if (t > 3) { B.s = ''; me.stop(); me.duel = 0; G.mode = null; G.boss = true; world.arahkan(null); world.yaw = 0; world.mode = 'jalan'; world.door(0, true); audio.setBgm('explore'); c.selesai(); } }
  }
  function reset() { go(''); B.jamur = []; B.hp = B.max; foe.root.visible = false; foe.stop(); foe.gembung = 0; $('bossBox').hidden = true; ui(false, false); jamuran(); }
  /** Teks yang sedang bisa diketik, atau null. */
  const aktif = () => (G.mode !== 'boss' ? null : B.s === 'katup' ? [putar] : ['', 'masuk', 'pindah', 'meledak', 'kempis'].includes(B.s) ? null : kartu);
  return { B, foe, kartu, bagi, tambah(d) { if (B.s === 'katup') B.tekan = Math.max(0, B.tekan - d / 13); }, mulai, update, ketik, aktif, reset, tutup: () => ui(false, false), ulangKata() { const i = T.lock; T.ganti(i, B.hand[i]); kartu[i].set(B.hand[i]); B.mulai = B.typo = B.ketik = 0; } };
}
