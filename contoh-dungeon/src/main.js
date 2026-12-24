// Contoh satu ruangan: jalan -> kompor -> kawanan Antsy -> kompor -> ChroachOne -> pintu turun.
import './layar.js';
import * as THREE from 'three';
import { AudioEngine } from '../../perabot-kombat-3d/src/game/audio.js';
import { classifyKey, pickUniqueHand } from '../../perabot-kombat-3d/src/game/typingEngine.js';
import { CHARACTERS } from '../../perabot-kombat-3d/src/data/characters.js';
import { loadModel, paint } from './look.js';
import { Antsy, ChroachOne, Kompor } from './actors.js';
import { buatAdegan, buatHero, modelHero } from './pemain.js';
import { buatSifat } from './sifat.js';
import { UltiAdegan } from './angin.js';
import { bukaTokoh, HERO, terbuka } from './tokoh.js';
import { clamp, ease } from './rig.js';
import { World } from './world.js';
import { TimpaEngine } from './ketik.js';
import { Genangan, Ombak } from './kopi.js';
import { BAKAR, SKILL, U, kali } from './kartu.js';
import { menuRank, RANK, bacaRank, tempoDari } from './rank.js';
import { buatJurus } from './jurus.js';
import { Ulti } from './ulti.js';

const $ = (id) => document.getElementById(id);
const SAVE = 'contoh_dungeon_kompor', SAVE_XP = 'contoh_dungeon_xp';
// satu daftar per gelombang: tidak ada kata yang sama di keduanya, gelombang 2 lebih panjang
const KATA = ['gula nasi keju roti madu biji lada ubi susu telur teh cabai remah semut'.split(' '), 'kerupuk tepung jagung bawang wijen mentega sambal lengkuas gorengan ketumbar rempah cokelat pandan santan'.split(' ')];
const XP = { max: 100, semut: 7, tangkis: 15, bersih: 3 }; // di duel: 1 XP per huruf kata yang selesai
const COFFEE = HERO.warna, BOSS_HP = 420, FOE = { x: 0, z: -16.2 }, ME = { x: 0, z: -11.4 };

const world = new World($('scene')), audio = new AudioEngine(), scene = world.scene;
const store = { get: (k = SAVE) => { try { return Number(localStorage.getItem(k) ?? -1); } catch { return -1; } }, set: (v, k = SAVE) => { try { localStorage.setItem(k, v); } catch { /* mode privat */ } } };

const [H, A, C, K, S] = await Promise.all([modelHero(), ...['antsy', 'chroachone', 'kompor', 'sepatu'].map(loadModel)]);
await world.load();
const me = buatHero(H), boss = new ChroachOne(C), ants = Array.from({ length: 3 }, () => new Antsy(A)), stoves = [[-2.9, 7.2], [2.9, -8.1]].map(([x, z]) => { const k = new Kompor(K); k.root.position.set(x, 0, z); scene.add(k.root); world.fire(k, z); world.colliders.push({ minX: x - 0.5, maxX: x + 0.5, minZ: z - 0.5, maxZ: z + 0.5 }); return k; });
const shoe = S; shoe.traverse((o) => { if (o.isMesh) { o.material = paint({ scale: 6 }); o.castShadow = true; } }); shoe.visible = false;
scene.add(me.root, boss.root, shoe, ...ants.map((a) => a.root));

const G = { state: 'menu', xp: 0, cpXp: 0, jeda: 0, tempo: 1, hp: HERO.hp, max: HERO.hp, cp: -1, combo: 0, best: 0, deaths: 0, wave: 0, slots: [], mode: null, foeHp: BOSS_HP, burn: 0, t: 0, queue: [], started: 0 };
const genangan = new Genangan(scene), tumpahan = new Genangan(scene), ribut = buatAdegan(world), ulti = new (ribut ? UltiAdegan : Ulti)({ ribut, world, me, boss, audio, ombak: new Ombak(scene), genangan, kilat: () => $('flash').animate([{ opacity: 0.85 }, { opacity: 0 }], { duration: 420, easing: 'ease-out' }) });
const T = new TimpaEngine(), keys = { f: 0, b: 0, l: 0, r: 0 }, vel = { x: 0, z: 0 }, xy = {};
const after = (t, f) => G.queue.push({ t, f });
const efek = buatJurus({ world, me, audio, after, G }), { jurus } = efek;
const now = () => performance.now(); G.rank = bacaRank() ?? RANK[1];

// ---------- tampilan ----------
const views = [];
function textView(host) { const n = document.createElement('div'); n.className = 't'; host.append(n); return { n, spans: [], set(s) { this.spans = [...s].map((c) => { const e = document.createElement('span'); e.textContent = c === ' ' ? '·' : c; if (c === ' ') e.className = 'sp'; return e; }); n.replaceChildren(...this.spans); }, clear() { for (const e of this.spans) e.classList.remove('ok', 'bad', 'cur'); }, cur(i) { this.spans.forEach((e, j) => e.classList.toggle('cur', j === i)); } }; }
const cards = SKILL.map((s) => { const c = document.createElement('div'); c.className = s === SKILL[U] ? 'card gold' : 'card'; const v = textView(c), i = document.createElement('small'), a = document.createElement('b'), b = document.createElement('span'); a.textContent = s.name; b.textContent = s.fx; i.append(a, b); c.append(i); (s === SKILL[U] ? $('gold') : $('hand')).append(c); return { ...v, box: c }; });
const labels = ants.map(() => { const c = document.createElement('div'); c.className = 'lab'; c.hidden = true; $('labels').append(c); return { ...textView(c), box: c }; });
const pops = Array.from({ length: 10 }, () => { const e = document.createElement('span'); e.className = 'pop'; $('pops').append(e); return e; }); let popI = 0;
function pop(p, y, text, cls = '') { world.screen(p, y, xy); const e = pops[popI = (popI + 1) % 10]; e.textContent = text; e.className = `pop ${cls}`; const X = xy.x + (Math.random() - 0.5) * 50, at = (d, s) => `translate(${X}px, ${Math.max(90, xy.y) - d}px) translate(-50%, -50%) scale(${s})`; e.getAnimations().forEach((q) => q.cancel()); e.animate([{ transform: at(0, 0.4), opacity: 0 }, { transform: at(22, 1.25), opacity: 1, offset: 0.15 }, { transform: at(42, 1), opacity: 1, offset: 0.65 }, { transform: at(72, 0.9), opacity: 0 }], { duration: 950, easing: 'ease-out' }); }
function show(el, ms) { el.getAnimations().forEach((q) => q.cancel()); el.animate([{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: ms }); }
function note(text, ms = 2400) { $('note').textContent = text; show($('note'), ms); }
function addXp(n) { const full = G.xp >= XP.max; G.xp = Math.min(XP.max, G.xp + n); hud(); if (!full && G.xp >= XP.max) { audio.playPickup(); note(G.mode === 'duel' ? 'XP penuh! Ketik kartu emas untuk ulti.' : 'XP penuh! Simpan ultinya untuk boss.', 2200); world.puffs.burst(me.root.position, 0.3, 26, ['#ffd866', '#fff3d0'], 2.6, { g: 2.2, s0: 0.22, s1: 0.04, life: 1 }); } }
function hud() { $('xp').style.transform = `scaleX(${G.xp / XP.max})`; $('xpBox').classList.toggle('full', G.xp >= XP.max); $('meHp').style.transform = `scaleX(${clamp(G.hp / G.max)})`; $('meHpText').textContent = `${HERO.nama} ${Math.max(0, Math.ceil(G.hp))}/${G.max}`; $('bossHp').style.transform = `scaleX(${clamp(G.foeHp / BOSS_HP)})`; }
let telShown = '';
function telemetry(w) { const s = T.session.typed ? `${w ? `${w} WPM   ` : ''}${T.sessionAccuracy().toFixed(0)}% akurat   combo ${G.combo}` : ''; if (s !== telShown) $('tel').textContent = telShown = s; }

const sifat = buatSifat({ world, me, audio, duel: () => G.mode === 'duel', tambah() {}, pulih(n) { const a = Math.min(n, G.max - G.hp); G.hp += a; hud(); return a; },
  tunda(d) { if (G.mode !== 'kawanan') return false; ants.forEach((a) => { if (!a.on || a.rush) return; a.wait = Math.max(0.8, a.wait) + d; if (a.act === 'siap') a.stop(); a.root.position.z -= 1.3; }); return true; } });

// ---------- mengetik ----------
function active() { return G.mode === 'kawanan' ? labels : G.mode === 'duel' ? cards : null; }
function mark() { const v = active(); if (v) v.forEach((c, i) => { c.box.classList.toggle('lock', i === T.lock); c.box.classList.toggle('dim', T.lock >= 0 && i !== T.lock); c.cur(i === T.lock ? T.length : -1); }); }
function setHand(h) { T.setHand(h); const v = active(); v.forEach((c, i) => c.set(h[i])); mark(); }
function dealSkills() { let h, n = 0; const full = G.xp >= XP.max, deck = { id: HERO.id, skills: full ? SKILL : SKILL.slice(0, U) }; do { h = pickUniqueHand(deck, Math.random, G.hand); n++; } while (n < 60 && new Set(h.join(' ').split(' ')).size < h.join(' ').split(' ').length); G.hand = [...h]; if (!full) h.push(''); $('gold').classList.toggle('on', full); world.turun = full ? 0.5 : 0; setHand(h); }
function word(avoid) { const K = KATA[G.wave - 1]; let w; do w = K[Math.floor(Math.random() * K.length)]; while (avoid.some((a) => a && (a[0] === w[0]))); return w; }

function type(e) {
  const k = classifyKey(e); if (k === null) return; e.preventDefault(); const v = active();
  if (k === 'escape') { const s = T.lock; if (T.cancel()) { v[s].clear(); audio.playKeyCancel(); mark(); } return; }
  if (k === 'backspace' || (k >= '1' && k <= '4')) return; // tidak ada yang perlu dihapus: ketikan berikutnya menimpa
  const r = T.type(k, now());
  if (r.index >= 0) { const c = v[r.slot].spans[r.index].classList; c.toggle('bad', r.type === 'typo'); c.toggle('ok', r.type !== 'typo'); }
  if (r.type === 'typo') { sifat.typo(); audio.playKeyTypo(); G.combo = 0; (r.slot >= 0 ? [v[r.slot]] : v).forEach((c) => c.n.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], { duration: 160 })); if (G.mode === 'duel') bossTypo(); else antTypo(r.slot); } else audio.playKeyHit();
  mark();
  if (r.type === 'complete') { const res = T.finish(now()); G.combo++; G.best = Math.max(G.best, G.combo); telemetry(res.netWpm); sifat.kata(res.accuracy === 100); if (G.mode === 'kawanan') { G.tempo = tempo(); killAnt(res.slot); } else cast(res); }
}

// ---------- kawanan ----------
function startSwarm() {
  G.mode = 'kawanan'; world.mode = 'kawanan'; world.yaw = 0; me.duel = 1; keys.f = keys.b = keys.l = keys.r = 0; G.wave = 0; me.root.rotation.y = Math.PI;
  note('Remah bergerak sendiri...', 1700); audio.playCombatIntro(); audio.setBgm('combat'); spawn();
}
function spawn() {
  const p = me.root.position; G.wave++; const h = []; for (let i = 0; i < 3; i++) h.push(word(h));
  ants.forEach((a, i) => {
    const s = [[-6.2, -4.6], [0.4, -5], [6, -3.6]][i]; a.size = 0.92 + Math.random() * 0.25; a.root.scale.setScalar(a.size); a.root.visible = true; a.root.position.set(s[0], 0, s[1]); a.first = true; a.act = null;
    a.goal = { x: p.x + [-2.2, 1.35, 3.3][i], z: p.z - 2.7 - (i === 1 ? 0.7 : 0) }; a.on = true; a.rush = false; a.wait = 1.6 + i * 1.5 + Math.random(); a.spd = (2.3 + Math.random() * 0.8) * G.tempo * (G.wave > 1 ? 1.25 : 1); a.delay = i * 0.35; labels[i].box.hidden = false;
  });
  G.words = h; setHand([...h]);
}
/** Typo: semut pemilik kata (atau yang terdekat) langsung menerjang. Satu terjangan per typo, tidak menumpuk selagi ada yang menerjang. */
function antTypo(i) {
  if (ants.some((a) => a.on && (a.rush || (a.act === 'gigit' && a.actT < 0.4)))) return;
  const m = me.root.position, d = (a) => (a.on ? Math.hypot(a.root.position.x - m.x, a.root.position.z - m.z) : 1e9);
  const a = i >= 0 ? ants[i] : ants.reduce((x, y) => (d(y) < d(x) ? y : x)); if (!a.on) return;
  a.rush = true; a.delay = 0; a.wait = 0; world.puffs.burst(a.root.position, 0.1, 6, ['#dcc79d'], 2, { g: 0.3, s0: 0.2, s1: 0.6, a: 0.7 });
}
function killAnt(i) {
  const a = ants[i], p = me.root.position, q = a.root.position; a.on = false; labels[i].box.hidden = true; G.words[i] = '';
  me.root.rotation.y = Math.atan2(q.x - p.x, q.z - p.z); const jauh = Math.hypot(q.x - p.x, q.z - p.z), J = jauh > 5 ? 1 : (G.kills = (G.kills ?? -1) + 1) % 3; addXp(XP.semut);
  jurus(J, q, 0.6, 1.0, [0.27, 0.6, 0.37][J], () => { a.play('mati'); audio.playImpact(0.5); audio.playEnemyDefeated(); world.puffs.burst(q, 0.5, 14, ['#8d4e25', '#f3e3c3', '#9dbb58'], 4, { s0: 0.22, s1: 0.05 }); world.shake = 0.14; pop(q, 1.4, G.combo > 1 ? `x${G.combo}` : HERO.seru[J], 'small'); });
  setHand([...G.words]);
  if (!G.words.some(Boolean)) after(1.3, () => { if (G.wave < 2) { note('Masih ada lagi!', 1200); spawn(); } else endSwarm(); });
}
function endSwarm() { G.mode = null; world.mode = 'jalan'; me.duel = 0; G.cleared = true; audio.setBgm('explore'); audio.playPickup(); world.door(0, true); note('Pintu terbuka. Ada jejak sepatu kecil di debu.', 3200); }
function updateAnts(dt) {
  ants.forEach((a, i) => {
    if (!a.root.visible) return;
    if (a.on && G.mode === 'kawanan') {
      const p = a.root.position, dx = a.goal.x - p.x, dz = a.goal.z - p.z, d = Math.hypot(dx, dz), m = me.root.position;
      a.delay -= dt; if (d > 0.1 && a.delay < 0) { const s = Math.min(d, (a.rush ? 19 : a.spd) * dt); p.x += dx / d * s; p.z += dz / d * s; a.root.rotation.y = Math.atan2(dx, dz); }
      else if (d <= 0.1) { a.root.rotation.y = Math.atan2(m.x - p.x, m.z - p.z); a.wait -= dt * G.tempo; if (a.wait < 0.75 && a.act !== 'siap' && a.wait > 0) a.play('siap'); if (a.wait <= 0) { a.rush = false; a.play('gigit'); a.wait = (G.wave > 1 ? 3.2 : 4) + Math.random() * 1.3; after(0.12, () => { if (a.on) hurt(6); }); } }
      world.screen(p, 1.75 * a.size, xy); labels[i].box.style.transform = `translate(${xy.x}px, ${Math.max(70, xy.y)}px) translate(-50%, -50%)`;
    }
    a.update(dt);
  });
}

// ---------- boss ----------
const B = { s: 'tunggu', t: 0, n: 0, tele: 0, dodge: false, balas: 0 };
const BALAS = [{ act: 'sentil', kena: 0.33, dmg: 5 }, { act: 'tendang', kena: 0.16, dmg: 7 }, { act: 'seruduk', kena: 0.24, dmg: 8 }];
let W = 3.8; // lama ancang-ancang lempar sepatu
const LIST = ['tendang', 'zigzag', 'lempar', 'tendang', 'lempar', 'zigzag'];
function startBoss() {
  G.mode = 'masuk'; keys.f = keys.b = keys.l = keys.r = 0; G.foeHp = BOSS_HP; G.burn = 0; boss.shoe = true; boss.root.visible = true; boss.root.position.set(FOE.x, 9, FOE.z); boss.root.rotation.y = 0; boss.first = true; boss.act = null; world.mode = 'duel'; me.duel = 1; G.from = me.root.position.clone(); G.introT = 0; audio.setBgm('boss');
  Object.assign(B, { s: 'masuk', t: 0, n: 0, dodge: false });
}
function bossState(s, t = 0) { B.s = s; B.t = t; }
function tele(text, k) { $('tele').hidden = !text; if (text) { if ($('teleText').textContent !== text) $('teleText').textContent = text; $('teleBar').style.transform = `scaleX(${clamp(k)})`; world.screen(boss.root.position, 3.55, xy); $('tele').style.transform = `translate(${xy.x}px, ${Math.max(84, xy.y)}px)`; } }
/** Typo: ia langsung menyerang. Sedang ancang-ancang -> serangannya jadi saat itu juga; selain itu balasan cepat bergiliran. */
function bossTypo() {
  if (B.s === 'tendang') { if (B.t < 0.95) B.t = 0.95; }
  else if (B.s === 'lempar') { if (B.t < W) { if (!shoe.visible) { boss.shoe = false; holdShoe(); } B.t = W; } }
  else if (B.s === 'tunggu' || B.s === 'zigzag') { B.dodge = false; B.kind = BALAS[B.balas++ % BALAS.length]; B.hit = false; bossState('balas'); boss.play(B.kind.act); audio.playEnemyAttack('kecoa'); }
}
function updateBoss(dt) {
  if (!boss.root.visible) return;
  const p = boss.root.position; B.t += dt;
  if (G.mode === 'masuk') {
    G.introT += dt; const t = G.introT, m = me.root.position, k = ease(t / 0.8); m.x = G.from.x + (ME.x - G.from.x) * k; m.z = G.from.z + (ME.z - G.from.z) * k; me.root.rotation.y = Math.PI;
    if (t > 0.7 && p.y > 0) { p.y = Math.max(0, 9 - 26 * (t - 0.7) ** 2); if (p.y === 0) { boss.play('mendarat'); audio.playImpact(1); audio.playEnemyAttack('kecoa'); world.shake = 0.5; world.puffs.burst(p, 0.15, 34, ['#d9c39a', '#c2a878', '#efe0bd'], 6, { g: 0.4, drag: 3, s0: 0.35, s1: 1.1, a: 0.8, up: 0.25, life: 0.9 }); show($('name'), 1900); } }
    if (t > 3) { G.mode = 'duel'; $('boss').hidden = false; $('hand').classList.add('on'); dealSkills(); bossState('tunggu'); B.wait = 2.6; boss.habitAt = 1.2; }
  } else if (G.mode === 'duel') {
    if (!me.act) me.root.rotation.y += Math.atan2(Math.sin(Math.PI - me.root.rotation.y), Math.cos(Math.PI - me.root.rotation.y)) * Math.min(1, dt * 10);
    if (G.burn > 0) { const a = Math.ceil(G.burn); G.burn -= dt; if (Math.ceil(G.burn) < a) { damage(BAKAR, 'small'); world.puffs.burst(p, 1.4, 5, ['#fff6e4'], 1.2, { g: 1.5, s0: 0.2, s1: 0.6, a: 0.5 }); } if (G.mode !== 'duel') return; }
    if (B.s === 'tunggu') {
      tele(''); const back = 1 - Math.exp(-5 * dt); p.x += (FOE.x - p.x) * back; p.z += (FOE.z - p.z) * back;
      if (B.t > B.wait) { const m = LIST[B.n++ % LIST.length]; bossState(m); W = 3.8 / G.tempo; boss.play(m === 'tendang' ? 'ancangTendang' : m === 'lempar' ? 'ancangLempar' : 'zigzag'); if (m === 'lempar') audio.playTimerWarning(); if (m === 'zigzag') { B.dodge = true; after(0.1, () => pop(p, 2.6, 'Zig-zag!', 'small')); } B.hit = false; }
    } else if (B.s === 'balas') { tele(''); if (B.t < 0.4) { const k = 1 - Math.exp(-16 * dt); p.x += (ME.x - p.x) * k; p.z += (FOE.z + 2.1 - p.z) * k; } if (B.t > B.kind.kena && !B.hit) { B.hit = true; hurt(B.kind.dmg); } if (B.t > 0.8) { rest(); B.wait = Math.max(B.wait, 2.2); if (G.mode === 'duel') boss.play('ejek'); boss.habitAt = 5; } }
    else if (B.s === 'tendang') {
      if (B.t < 0.95) tele('Tendangan', B.t / 0.95);
      else { if (boss.act !== 'tendang' && !B.hit) boss.play('tendang'); tele(''); p.z += (FOE.z + 1.75 - p.z) * (B.t < 1.25 ? 1 - Math.exp(-14 * dt) : 0); if (B.t > 1.08 && !B.hit) { B.hit = true; audio.playEnemyAttack('kecoa'); hurt(10); } if (B.t > 1.8) rest(); }
    } else if (B.s === 'lempar') {
      if (B.t < W) { tele('Selesaikan 1 kata: TANGKIS!', B.t / W); if (B.t > 0.75) { boss.shoe = false; holdShoe(); } }
      else { tele(''); if (!B.hit) { B.hit = true; boss.play('lempar'); audio.playEnemyAttack('kecoa'); flyShoe(p, 2.9, me.root.position, 1, 0.42, () => { hurt(20); world.shake = 0.4; }); } if (B.t > W + 1.3) { boss.shoe = true; shoe.visible = false; rest(); } }
    } else if (B.s === 'zigzag') {
      p.x = Math.sin(B.t * 4.2) * 2.7 * Math.min(1, B.t * 2); p.z = FOE.z + Math.sin(B.t * 8.4) * 0.5; if (Math.random() < dt * 16) world.puffs.one(p.x, 0.15, p.z, 0, 0.5, 0, '#dcc79d', { life: 0.6, g: 0.2, s0: 0.25, s1: 0.8, a: 0.7 });
      if (B.t > 3) { B.dodge = false; boss.stop(); rest(); }
    } else if (B.s === 'pusing') { tele(''); if (B.t > 2.6) { boss.stop(); boss.shoe = true; shoe.visible = false; rest(); } }
  }
  boss.update(dt);
}
function rest() { B.hit = false; bossState('tunggu'); B.wait = (3 + Math.random() * 1.3 - (G.foeHp < BOSS_HP * 0.4 ? 1.1 : 0)) / G.tempo; }
const _v = new THREE.Vector3(); let fly = null;
function holdShoe() { boss.bones.armR0_1.b.getWorldPosition(_v); shoe.visible = true; shoe.position.set(_v.x, _v.y + 0.35 + 0.1 * Math.sin(G.t * 9), _v.z + 0.2); shoe.rotation.set(0.5, 0.4, 0.4 * Math.sin(G.t * 6)); }
function flyShoe(a, ay, b, by, T2, done) { fly = { a: { x: shoe.visible ? shoe.position.x : a.x, y: shoe.visible ? shoe.position.y : ay, z: shoe.visible ? shoe.position.z : a.z }, b, by, T: T2, t: 0, done }; shoe.visible = true; }
function updateShoe(dt) { if (!fly) return; fly.t += dt; const k = Math.min(1, fly.t / fly.T); shoe.position.set(fly.a.x + (fly.b.x - fly.a.x) * k, fly.a.y + (fly.by - fly.a.y) * k + Math.sin(k * Math.PI) * 0.7, fly.a.z + (fly.b.z - fly.a.z) * k); shoe.rotation.x += dt * 17; shoe.rotation.z += dt * 6; if (k >= 1) { const f = fly.done; fly = null; shoe.visible = false; f(); } }


function cast(res) {
  const s = SKILL[res.slot], p = me.root.position, q = boss.root.position; if (res.accuracy === 100) audio.playPerfect();
  const parry = B.s === 'lempar' && B.t < W;
  G.tempo = tempo(); if (res.slot === U) { G.xp = 0; hud(); } else addXp(!s.dmg ? 4 : res.text.length + (res.accuracy === 100 ? XP.bersih : 0) + (parry ? XP.tangkis : 0));
  if (parry && res.slot !== U) { bossState('tangkis'); tele(''); after(0.25, () => { audio.playCrit(); pop(p, 2.4, 'TANGKIS!', 'big'); flyShoe(q, 2.9, q, 2.2, 0.3, () => { boss.play('pusing'); bossState('pusing'); damage(12); world.shake = 0.3; world.puffs.burst(q, 2.5, 12, ['#ffe08a', '#fff8e6'], 4, { s0: 0.25, s1: 0.05 }); }); }); }
  const mult = kali(res.netWpm, res.accuracy, G.combo) * sifat.kali(!!s.dmg);
  if (res.slot === U) { banjir(Math.round(s.dmg * mult), res.accuracy === 100, parry); return; }
  if (!s.dmg) { me.play('dukung'); audio.playSignature(HERO.suara, 3, 1); after(0.45, () => { if (s.heal) { heal(s.heal); return; } audio.playStatus('shield'); pop(p, 2, `Tahan +${sifat.lindungi(s.perisai)}`, 'heal'); }); }
  else {
    const total = s.dmg * mult * (B.dodge ? 0.5 : 1), n = res.slot, first = n === 0 && HERO.id === 'mugsy' ? Math.round(total * 0.4) : 0;
    if (first) after(0.27, () => { if (B.s === 'tunggu') boss.play('kena'); damage(first, 'small'); audio.playImpact(0.4); });
    jurus(n, { x: q.x, z: q.z }, 1.5, 1.35, [0.46, 0.6, 0.38][n], () => { if (G.mode !== 'duel') return; const d = Math.round(total) - first; if (s.panas) G.burn = s.panas; if (s.dorong) { q.z -= 1.3; if (B.s === 'tunggu') B.wait += 0.7; } if (s.tunda && B.s === 'tunggu') B.wait += s.tunda; if (B.s === 'tunggu') boss.play('kena'); damage(d, res.accuracy === 100 ? 'big' : ''); if (B.dodge) pop(q, 2.9, 'meleset sebagian', 'small'); if (n === 1) world.puffs.burst(q, 1.5, 16, COFFEE, 4.5, { s0: 0.24, s1: 0.05 }); world.shake = [0.16, 0.18, 0.38][n]; audio.playImpact([0.5, 0.65, 1][n]); });
  }
  dealSkills();
}
/** Tempo musuh mengikuti kecepatan mengetik pemain: 40 WPM = 1x, paling cepat 1.7x. */
function tempo() { return tempoDari(T.sessionAvgWpm(), G.rank); }
/** Adegan Banjir Kafein. Duel berhenti selama adegan; ketikan tidak dihitung. */
function banjir(d, bersih, parry) {
  G.mode = 'ulti'; B.dodge = false; fly = null; shoe.visible = false; boss.shoe = true; tele(''); $('hand').classList.remove('on'); $('gold').classList.remove('on'); show($('ulti'), 1150);
  ulti.mulai(() => { damage(d, bersih ? 'big huge' : 'big'); if (parry) { pop(me.root.position, 2.6, 'TANGKIS!', 'big'); damage(12, 'small'); } }, () => {
    if (G.foeHp <= 0) { winBoss(); return; }
    G.mode = 'duel'; $('hand').classList.add('on'); dealSkills(); if (parry) { boss.play('pusing'); bossState('pusing'); } else { rest(); B.wait = 2.4; }
  });
}
function damage(d, cls = '') { if (G.mode !== 'duel' && G.mode !== 'ulti') return; G.foeHp = Math.max(0, G.foeHp - d); boss.flash(); pop(boss.root.position, 2.4, String(d), cls); hud(); if (G.foeHp <= 0 && G.mode === 'duel') winBoss(); }
function winBoss() {
  G.mode = 'menang'; tele(''); B.dodge = false; fly = null; shoe.visible = false; boss.shoe = true; boss.play('tumbang'); $('hand').classList.remove('on'); $('gold').classList.remove('on'); $('boss').hidden = true; audio.playEnemyDefeated(); audio.playVictory(); world.puffs.burst(boss.root.position, 1.5, 40, ['#f0bf4a', '#e0503a', '#9dbb58', '#fff8e6'], 6, { s0: 0.25, s1: 0.12, g: -5, life: 1.6 });
  after(1.5, () => { world.mode = 'menang'; me.play('senang'); }); after(4.2, () => { G.mode = null; G.bossDone = true; world.mode = 'jalan'; world.yaw = 0; me.stop(); me.duel = 0; world.door(1, true); audio.setBgm('explore'); note('Tangga ke lantai 2 terbuka.', 3000); });
}
function heal(n) { const a = Math.min(n, G.max - G.hp); G.hp += a; hud(); audio.playStatus('heal'); pop(me.root.position, 2, a ? `+${Math.round(a)}` : 'HP penuh', 'heal'); world.puffs.burst(me.root.position, 0.4, 14, ['#c5ea9a', '#fff8e6'], 1.8, { g: 1.6, s0: 0.2, s1: 0.05, life: 1 }); }
function hurt(n) {
  if (!['kawanan', 'duel'].includes(G.mode)) return;
  G.combo = 0; n = sifat.tahan(Math.max(1, Math.round(n * G.rank.luka))); if (!n) return; G.hp -= n; hud(); me.play('kena'); me.flash(1, 0.25, 0.15); audio.playImpact(0.7); world.shake = Math.max(world.shake, 0.2); pop(me.root.position, 1.9, `-${n}`, 'hurt'); world.puffs.burst(me.root.position, 1.3, 9, COFFEE, 3, { s0: 0.16, s1: 0.05 });
  if (G.hp <= 0) { G.mode = 'kalah'; G.deaths++; me.play('jatuh'); if (HERO.id === 'mugsy') tumpah(); tele(''); audio.playGameOver(); $('hand').classList.remove('on'); $('gold').classList.remove('on'); after(2.5, () => $('fade').classList.add('on')); after(3.1, () => { reset(G.cp); me.play('bangun'); $('fade').classList.remove('on'); note(G.cp < 0 ? 'Bangun lagi.' : 'Bangun di dekat kompor.', 2600); }); }
}

/** Mug rebah: kopinya mengalir keluar dari bibir mug dan menggenang di lantai. */
const _r = new THREE.Vector3();
function tumpah() {
  const y = me.root.rotation.y, ax = -Math.cos(y), az = Math.sin(y), p = me.root.position; // arah mulut mug setelah rebah ke kanan badannya
  after(0.45, () => { tumpahan.mesh.rotation.y = Math.atan2(-az, ax); tumpahan.tumpah(p.x + ax * 2.15, p.z + az * 2.15, 1.35, 0.95, 1.9); world.puffs.burst({ x: p.x + ax * 1.6, z: p.z + az * 1.6 }, 0.4, 26, COFFEE, 4, { s0: 0.26, s1: 0.08, floor: true, life: 0.8 }); audio.noise('lowpass', [2600, 380], 0.8, 0.45, { pink: true }); for (let i = 0; i < 5; i++) audio.tone([180, 380, 230], 0.13, 0.2, { at: 0.1 + i * 0.13 }); });
  for (let i = 0; i < 34; i++) after(0.2 + i * 0.035, () => { me.bones.top.b.getWorldPosition(_r); const s = 1 + Math.random() * 1.6, w = (Math.random() - 0.5) * 0.7; world.puffs.one(_r.x + ax * 0.32 - az * w, Math.max(0.16, _r.y - 0.1 + Math.random() * 0.2), _r.z + az * 0.32 + ax * w, ax * s, 0.4, az * s, COFFEE[i % 4], { life: 0.6, g: -9, s0: 0.3, s1: 0.2, floor: true }); });
  for (let i = 0; i < 8; i++) after(1 + i * 0.13, () => world.puffs.one(p.x + ax * (1.6 + Math.random() * 1.4), 0.15, p.z + az * 2 + Math.random() - 0.5, 0, 0.7, 0, '#fff6e4', { life: 1.3, g: 0.2, s0: 0.15, s1: 0.7, a: 0.4 }));
}

// ---------- alur ----------
function reset(cp) {
  sifat.reset();
  ulti.batal(); genangan.hapus(); tumpahan.hapus(); G.cp = cp; G.mode = null; G.hp = G.max; G.xp = cp < 0 ? 0 : G.cpXp; G.jeda = 0; $('gold').classList.remove('on'); G.queue.length = 0; G.combo = 0; G.cleared = cp >= 1; G.bossDone = false; G.hinted = false; fly = null; shoe.visible = false; boss.root.visible = false; boss.shoe = true; B.dodge = B.hit = false; me.duel = 0; me.act = null; me.first = true; vel.x = vel.z = 0;
  ants.forEach((a, i) => { a.root.visible = false; a.on = false; labels[i].box.hidden = true; }); stoves.forEach((s, i) => { s.lit = i <= cp; }); world.door(0, G.cleared); world.door(1, false); world.mode = 'jalan'; world.yaw = 0; world.pitch = 0; $('boss').hidden = true; $('hand').classList.remove('on'); tele('');
  const [x, z] = cp >= 1 ? [1.2, -8.2] : cp === 0 ? [-1.3, 7.1] : [0, 9.4]; me.root.position.set(x, 0, z); me.root.rotation.y = Math.PI; T.setHand(['', '', '', '', '']); hud(); audio.setBgm('explore');
}
function begin(cp) { audio.init(); audio.playUiConfirm(); T.session.typed = T.session.correct = T.session.chars = T.session.ms = 0; G.tempo = tempoDari(0, G.rank); G.cpXp = cp < 0 ? 0 : clamp(store.get(SAVE_XP), 0, XP.max); G.deaths = 0; G.best = 0; G.started = now(); reset(cp); if (cp < 0) store.set(-1); G.state = 'main'; world.menu = false; $('menu').classList.remove('on'); $('end').classList.remove('on'); note('Dekati kompor untuk menyalakannya', 2800); }
function finish() { const baru = !terbuka(); bukaTokoh(); G.state = 'selesai'; store.set(-1); const s = Math.round((now() - G.started) / 1000); $('endTitle').textContent = 'Turun ke lantai 2'; $('endText').textContent = `Waktu ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}, akurasi ${T.sessionAccuracy().toFixed(1)}%, combo terbaik ${G.best}, ${G.deaths ? `kalah ${G.deaths} kali` : 'tanpa kalah sekali pun'}.${baru ? ' Terbuka: Kipli, Pulen, dan mode Tanpa Akhir. Tokoh dipilih di menu sebelum mulai.' : ''}`; $('end').classList.add('on'); audio.setBgm('menu'); }
let stepT = 0;
function walk(dt) {
  const p = me.root.position, x = keys.r - keys.l, z = keys.b - keys.f, n = Math.hypot(x, z) || 1, s = Math.sin(world.yaw), c = Math.cos(world.yaw), S2 = me.act === 'bangun' ? 0 : 5.4 / n;
  const tx = (x * c + z * s) * S2, tz = (z * c - x * s) * S2, k = Math.min(1, dt * 9); vel.x += (tx - vel.x) * k; vel.z += (tz - vel.z) * k; world.move(p, vel.x * dt, vel.z * dt, 0.55);
  if (x || z) { const w = Math.atan2(tx, tz), d = Math.atan2(Math.sin(w - me.root.rotation.y), Math.cos(w - me.root.rotation.y)); me.root.rotation.y += d * Math.min(1, dt * 10); if (x) world.yaw -= x * dt * 0.75; stepT -= dt; if (stepT < 0) { stepT = 0.27; audio.playFootstep(0.4); world.puffs.one(p.x, 0.08, p.z, 0, 0.35, 0, '#dcc79d', { life: 0.5, g: 0.1, s0: 0.12, s1: 0.45, a: 0.5 }); } }
  stoves.forEach((q, i) => { if (!q.lit && Math.hypot(q.root.position.x - p.x, q.root.position.z - p.z) < 2.3) { q.lit = true; G.cp = i; G.cpXp = G.xp; store.set(i); store.set(G.xp, SAVE_XP); audio.playPickup(); heal(G.max / 2); note('Kompor menyala. Kemajuan tersimpan.', 2600); world.puffs.burst(q.root.position, 0.9, 22, ['#ffb347', '#ff7a35', '#ffe08a'], 3, { g: 1, s0: 0.25, s1: 0.04 }); } });
  if (!G.cleared && p.z < 2.4) startSwarm(); else if (G.cleared && !G.bossDone && p.z < -11.2) startBoss();
  if (G.bossDone && p.z < -21.6) finish();
}

addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (G.state !== 'main') { if (e.key === 'Enter' && document.activeElement?.tagName !== 'BUTTON') (G.state === 'menu' ? $('play') : $('again')).click(); return; }
  if (active()) { type(e); return; }
  const m = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r' }[e.code]; if (m) { e.preventDefault(); if (!G.mode) keys[m] = 1; }
});
const up = () => { keys.f = keys.b = keys.l = keys.r = 0; };
addEventListener('keyup', (e) => { const m = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r' }[e.code]; if (m) keys[m] = 0; });
addEventListener('blur', up);
addEventListener('pointermove', (e) => { if (e.buttons && G.state === 'main' && !G.mode) { world.yaw -= e.movementX * 0.005; world.pitch = clamp(world.pitch + e.movementY * 0.004, -0.6, 1); } });
document.addEventListener('visibilitychange', () => { up(); audio.setPaused(document.hidden); });
const siap = menuRank(audio, (r) => { G.rank = r; }); $('play').onclick = async () => { await siap(); begin(-1); }; $('cont').onclick = async () => { await siap(); begin(store.get()); }; $('again').onclick = () => { begin(-1); }; $('next').onclick = () => { location.href = './level2.html'; };
$('akhir').hidden = !terbuka(); $('akhir').onclick = $('akhir2').onclick = () => { location.href = './tanpaakhir.html'; };
$('mute').onclick = (e) => { audio.init(); const off = !audio.sfxMuted; if (audio.sfxMuted !== off) audio.toggleSfxMute(); if (audio.bgmMuted !== off) audio.toggleBgmMute(); $('mute').textContent = off ? 'Suara: mati' : 'Suara: nyala'; e.currentTarget.blur(); };
$('mute').textContent = audio.sfxMuted && audio.bgmMuted ? 'Suara: mati' : 'Suara: nyala';

reset(-1); $('cont').hidden = store.get() < 0; me.root.rotation.y = Math.PI * 0.86; audio.setBgm('menu');
let last = now();
function frame(t) {
  requestAnimationFrame(frame); const rdt = Math.min(0.05, Math.max(0.001, (t - last) / 1000)); last = t; if (document.hidden) return; G.jeda = Math.max(0, G.jeda - rdt); const dt = rdt * ulti.update(rdt) * (G.jeda ? 0.06 : 1); G.t += dt;
  for (let i = G.queue.length - 1; i >= 0; i--) G.queue[i].t -= dt; const due = G.queue.filter((q) => q.t <= 0); if (due.length) { G.queue = G.queue.filter((q) => q.t > 0); for (const q of due) q.f(); }
  if (G.state === 'main') { if (!G.mode) walk(dt); telemetry(active() && T.length ? T.liveNet(now()) : 0); }
  updateAnts(dt); updateBoss(dt); updateShoe(dt); me.update(dt); efek.update(dt); genangan.update(dt); tumpahan.update(dt); stoves.forEach((s) => s.update(dt)); world.update(dt, me, boss);
}
requestAnimationFrame(frame);
if (import.meta.env.DEV) window.__c = { sifat, G, B, T, ulti, tumpahan, world, me, boss, ants, begin, reset };
