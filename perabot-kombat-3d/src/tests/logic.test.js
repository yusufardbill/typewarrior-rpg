import test from 'node:test';
import assert from 'node:assert/strict';
import { CHARACTERS, SLOT_RULES } from '../data/characters.js';
import { ENEMIES } from '../data/enemies.js';
import { StateMachine, S } from '../game/state.js';
import { TypingEngine, pickUniqueHand, netWpm, rawWpm, accuracyOf, classifyKey } from '../game/typingEngine.js';
import {
  createPlayer, createCombat, applySkill, tickCombat, speedMultiplier, accuracyMultiplier, critChance, computeDamage,
} from '../game/combatEngine.js';
import { AudioEngine, SIGNATURES, ENEMY_SIGNATURES, BGM } from '../game/audio.js';
import { mergeRecord, loadRecords, saveRecord } from '../game/storage.js';

const char = (id) => CHARACTERS.find((c) => c.id === id);
const enemy = (id) => ENEMIES.find((e) => e.id === id);
const NO_CRIT = () => 0.999, ALWAYS_CRIT = () => 0;
const NEUTRAL = { netWpm: 0, accuracy: 90, typos: 0 }; // speed 0.85, acc 1.00
const duel = (c, e = 'kecoa', rng = NO_CRIT) => createCombat(createPlayer(char(c)), enemy(e), rng);
const types = (c) => c.events.map((e) => e.type);
const run = (combat, seconds, dt = 1 / 60) => { for (let i = 0, n = Math.round(seconds / dt); i < n; i++) tickCombat(combat, dt); };
const near = (a, b, eps = 0.03) => assert.ok(Math.abs(a - b) <= eps, `${a} ≈ ${b}`);
const typeAll = (t, text, start = 0, step = 100) => {
  let r;
  [...text].forEach((c, i) => { r = t.type(c, start + i * step); });
  return r.type;
};
// Hand tetap agar tes tidak bergantung pada bank kata.
const hand = () => { const t = new TypingEngine(); t.setHand(['beku', 'embun beku', 'longsoran es batu raksasa', 'suhu nol']); return t; };

// ---------- data ----------

test('data: 10 karakter, 4 skill, teks valid, panjang sesuai slot', () => {
  assert.equal(CHARACTERS.length, 10);
  assert.equal(new Set(CHARACTERS.map((c) => c.id)).size, 10);
  for (const c of CHARACTERS) {
    assert.equal(c.skills.length, 4, c.id);
    c.skills.forEach((s, slot) => {
      const at = `${c.id}/${s.name}`, { min, max } = SLOT_RULES[slot];
      assert.ok(s.words.length >= 8, `${at}: minimal 8 teks`);
      assert.equal(new Set(s.words).size, s.words.length, `${at}: duplikat`);
      assert.ok(new Set(s.words.map((x) => x[0])).size >= 6, `${at}: minimal 6 huruf awal`);
      for (const x of s.words) {
        assert.match(x, /^[a-z]+( [a-z]+)*$/, at);
        assert.ok(x.length >= min && x.length <= max, `${at}: "${x}" ${x.length} karakter, harus ${min}-${max}`);
      }
    });
  }
});

test('data: minimal 320 teks unik di seluruh roster', () => {
  const all = new Set(CHARACTERS.flatMap((c) => c.skills.flatMap((s) => s.words)));
  assert.ok(all.size >= 320, `hanya ${all.size}`);
});

test('data: 4 musuh berurutan sesuai spesifikasi', () => {
  assert.deepEqual(ENEMIES.map((e) => [e.id, e.hp, e.def, e.interval, e.dmg]), [
    ['kecoa', 95, 0, 6.5, 10], ['spons', 145, 0.05, 5.5, 14], ['kabel', 195, 0.1, 4.8, 17], ['blender', 280, 0.12, 4.5, 18],
  ]);
  assert.deepEqual([ENEMIES[3].phase2.interval, ENEMIES[3].phase2.dmg], [3.5, 22]);
});

// ---------- hand ----------

for (const c of CHARACTERS) {
  test(`pickUniqueHand: 1000 iterasi ${c.id} selalu 4 huruf awal berbeda`, () => {
    let prev = null;
    for (let i = 0; i < 1000; i++) {
      const h = pickUniqueHand(c, Math.random, prev);
      assert.equal(new Set(h.map((x) => x[0])).size, 4, h.join(' | '));
      h.forEach((x, slot) => assert.ok(c.skills[slot].words.includes(x)));
      prev = h;
    }
  });
}

test('pickUniqueHand: backtracking menemukan satu-satunya solusi, dan gagal tanpa infinite loop', () => {
  const mk = (...pools) => ({ id: 'x', skills: pools.map((words) => ({ words })) });
  const h = pickUniqueHand(mk(['aa', 'bb', 'cc', 'dd'], ['aa', 'bb', 'cc'], ['aa', 'bb'], ['aa']), () => 0);
  assert.deepEqual(h, ['dd', 'cc', 'bb', 'aa']);
  assert.throws(() => pickUniqueHand(mk(['aa'], ['ab'], ['ac'], ['ad'])));
});

// ---------- mengetik ----------

test('typing: huruf pertama mengunci slot, teks benar menyelesaikan skill', () => {
  const t = hand();
  assert.equal(t.type('e', 0).slot, 1);
  t.cancel(); t.setHand(t.hand);
  assert.equal(typeAll(t, 'beku'), 'complete');
  assert.equal(t.accuracy, 100);
});

test('typing: huruf yang tidak cocok slot mana pun = 1 typo tanpa lock', () => {
  const t = hand();
  assert.equal(t.type('z', 0).type, 'typo');
  assert.deepEqual([t.lock, t.typos, t.typed, t.accuracy], [-1, 1, 1, 0]);
});

test('typing: typo memblokir penyelesaian sampai dihapus, akurasi tetap turun', () => {
  const t = hand();
  typeAll(t, 'be');
  assert.equal(t.type('x', 200).type, 'typo');
  assert.equal(t.type('u', 300).type, 'hit');
  assert.equal(t.length, 4);
  assert.equal(t.type('u', 400).type, 'typo', 'ketikan ekstra dihitung typo');
  assert.equal(t.length, 4);
  t.backspace(); t.backspace();
  assert.equal(t.errors, 0);
  t.type('k', 500);
  assert.equal(t.type('u', 600).type, 'complete');
  // 4 benar + 1 (u sebelum dihapus) dari 7 ketikan
  assert.deepEqual([t.typed, t.correct, t.typos], [7, 5, 2]);
  near(t.accuracy, (5 / 7) * 100);
  const r = t.finish(600);
  assert.equal(r.typos, 2);
  assert.equal(t.session.perfect, 0);
});

test('typing: Backspace sampai 0 melepas lock tapi tidak mencuci typo', () => {
  const t = hand();
  t.type('b', 0); t.type('x', 50);
  t.backspace();
  assert.equal(t.backspace().type, 'unlock');
  assert.equal(t.lock, -1);
  typeAll(t, 'suhu nol', 1000);
  assert.equal(t.typos, 1);
  assert.ok(t.accuracy < 100);
});

test('typing: Esc membatalkan progres, quick-lock hanya saat input kosong', () => {
  const t = hand();
  assert.equal(t.cancel(), false);
  assert.equal(t.quickLock(2).type, 'lock');
  assert.equal(t.type('b', 0).type, 'typo', 'slot terkunci manual tidak berpindah');
  assert.equal(t.quickLock(0).type, 'ignored');
  assert.equal(t.cancel(), true);
  assert.deepEqual([t.lock, t.length, t.errors], [-1, 0, 0]);
});

test('typing: filter tombol', () => {
  const k = (key, extra) => classifyKey({ key, ...extra });
  assert.equal(k('A'), 'a');
  assert.equal(k(' '), ' ');
  assert.equal(k('3'), '3');
  assert.equal(k('Backspace'), 'backspace');
  for (const key of ['Shift', 'Tab', 'CapsLock', 'ArrowUp', 'F3', '5', '.', 'é', 'Dead', undefined]) assert.equal(k(key), null, String(key));
  for (const m of ['ctrlKey', 'metaKey', 'altKey', 'isComposing', 'repeat']) assert.equal(k('a', { [m]: true }), null, m);
});

test('wpm: tidak pernah NaN/Infinity dan 0 di bawah 350 ms', () => {
  for (const ms of [-5, 0, 1, 349, NaN]) for (const f of [rawWpm(28, ms), netWpm(28, 0, ms)]) assert.equal(f, 0, `ms=${ms}`);
  for (const ms of [350, 600, 1000, 1e9]) assert.ok(Number.isFinite(rawWpm(28, ms)) && Number.isFinite(netWpm(0, 9, ms)));
  assert.equal(netWpm(50, 0, 60000), 10);
  assert.equal(netWpm(1, 5, 60000), 0);
  assert.equal(accuracyOf(0, 0), 100);
});

test('wpm: timer mulai di ketikan pertama, waktu akhir minimal 600 ms', () => {
  const t = hand();
  assert.equal(t.liveNet(99999), 0, 'diam tidak dihitung');
  typeAll(t, 'beku', 50000, 10);
  const r = t.finish(50030);
  assert.equal(r.ms, 600);
  assert.equal(r.netWpm, 80);
  const u = hand();
  typeAll(u, 'embun beku', 70000, 200);
  assert.equal(u.finish(71800).netWpm, Math.round(2 / (1800 / 60000)));
});

// ---------- damage ----------

test('damage: rumus deterministik', () => {
  near(speedMultiplier(0), 0.85, 1e-9);
  near(speedMultiplier(120), 1.4, 1e-9);
  near(speedMultiplier(999), 1.55, 1e-9);
  near(speedMultiplier(999, 0.2), 1.75, 1e-9);
  assert.deepEqual([100, 95, 85, 70, 69].map(accuracyMultiplier), [1.25, 1.12, 1, 0.88, 0.72]);
  near(critChance(char('cangkir'), 100, 55), 0.41, 1e-9);
  near(critChance(char('cangkir'), 100, 54), 0.26, 1e-9);
  near(critChance(char('kulkas'), 90, 90), 0.06, 1e-9);
  const base = { base: 40, speedMult: 1, accMult: 1, enemyDef: 0.1 };
  assert.equal(computeDamage(base), 36);
  assert.equal(computeDamage({ ...base, armorBreak: 0.25 }), 45);
  assert.equal(computeDamage({ ...base, isCrit: true, critMult: 1.75 }), 63);
  assert.equal(computeDamage({ ...base, base: 0 }), 1);
});

test('damage: semua skill semua karakter menghasilkan kejadian yang masuk akal', () => {
  for (const c of CHARACTERS) for (let slot = 0; slot < 4; slot++) {
    const d = duel(c.id, 'blender');
    d.player.hp = 40;
    const { dealt } = applySkill(d, slot, { netWpm: 60, accuracy: 100, typos: 0 });
    const s = c.skills[slot];
    assert.equal(dealt > 0, s.base > 0, `${c.id}/${s.name}`);
    assert.equal(d.events.filter((e) => e.type === 'enemyHurt').length, s.base ? s.hits : 0);
    for (const v of [d.player.hp, d.player.shield, d.enemy.hp, d.enemy.timer, d.player.score]) assert.ok(Number.isFinite(v) && v >= 0);
  }
});

// ---------- status ----------

test('Burn: 4 DMG/s selama 4 s = 4 tick, juga saat musuh beku', () => {
  const d = duel('mug');
  applySkill(d, 1, NEUTRAL);
  const hp = d.enemy.hp;
  d.enemy.st.freeze = 10;
  run(d, 5);
  assert.equal(hp - d.enemy.hp, 16);
  assert.equal(d.enemy.st.burn, 0);
});

test('Freeze dan Stun menghentikan attack timer, Slow memperlambat', () => {
  const f = duel('kulkas');
  applySkill(f, 1, NEUTRAL);
  run(f, 2.7);
  assert.equal(f.enemy.timer, 0);
  run(f, 1.1);
  near(f.enemy.timer, 1, 0.05);

  const s = duel('toples');
  applySkill(s, 2, NEUTRAL);
  run(s, 2.4);
  assert.equal(s.enemy.timer, 0);

  const l = duel('cangkir');
  applySkill(l, 1, NEUTRAL);
  run(l, 2);
  near(l.enemy.timer, 1.4, 0.03);
});

test('Pushback menurunkan timer sebesar porsi interval, tidak di bawah 0', () => {
  const d = duel('mug');
  d.enemy.timer = 5;
  applySkill(d, 2, NEUTRAL);
  near(d.enemy.timer, 5 - 6.5 * 0.4, 1e-9);
  const g = duel('galon', 'blender');
  g.enemy.timer = 4.4;
  applySkill(g, 2, NEUTRAL);
  assert.equal(g.enemy.timer, 0);
});

test('Shield menyerap damage sebelum HP', () => {
  const d = duel('cangkir');
  d.player.shield = 6;
  d.enemy.timer = 6.49;
  run(d, 0.05);
  const hit = d.events.find((e) => e.type === 'enemyAttack');
  assert.deepEqual([hit.amount, hit.absorbed, hit.hpLoss], [10, 6, 4]);
  assert.deepEqual([d.player.shield, d.player.hp], [0, 81]);
});

test('Reflect memantulkan 15 DMG tiap serangan', () => {
  const d = duel('toples');
  applySkill(d, 3, NEUTRAL);
  d.enemy.timer = 6.49;
  run(d, 0.05);
  assert.equal(d.enemy.hp, 80);
  assert.ok(types(d).includes('reflect'));
});

test('Armor Break menaikkan damage: 25% Sendok, 20% Setrika', () => {
  for (const [id, slot, pct] of [['sendok', 3, 0.25], ['setrika', 1, 0.2]]) {
    const d = duel(id, 'blender');
    applySkill(d, slot, NEUTRAL);
    near(d.enemy.st.armorPct, pct, 1e-9);
    const plain = duel(id, 'blender');
    const a = applySkill(d, 2, NEUTRAL).dealt, b = applySkill(plain, 2, NEUTRAL).dealt;
    assert.ok(a > b * (1 + pct) - 4 && a > b, `${id}: ${a} vs ${b}`);
    run(d, 1);
  }
});

test('Overheat: +3 per stack, maks 5, Ultimate memakai semua (+8 per stack)', () => {
  const d = duel('laptop', 'blender');
  const first = applySkill(d, 0, NEUTRAL).dealt;
  const second = applySkill(d, 0, NEUTRAL).dealt;
  assert.ok(second > first);
  for (let i = 0; i < 6; i++) { d.enemy.hp = 280; applySkill(d, 0, NEUTRAL); }
  assert.equal(d.player.stacks, 5);
  d.enemy.hp = 280;
  assert.equal(applySkill(d, 2, NEUTRAL).dealt, Math.round((52 + 40) * 0.85 * 0.88));
  assert.equal(d.player.stacks, 0);
  d.player.stacks = 3;
  applySkill(d, 3, NEUTRAL);
  assert.equal(d.player.stacks, 2);
});

test('Restart Paksa memulihkan combo yang putus', () => {
  const d = duel('laptop', 'blender');
  for (let i = 0; i < 3; i++) applySkill(d, 0, NEUTRAL);
  applySkill(d, 0, { netWpm: 30, accuracy: 60, typos: 4 });
  assert.equal(d.player.combo, 0);
  applySkill(d, 3, NEUTRAL);
  assert.equal(d.player.combo, 4);
});

test('Tekanan Uap dikonsumsi: +6 per stack', () => {
  const d = duel('ricecooker', 'blender');
  applySkill(d, 0, NEUTRAL); applySkill(d, 0, NEUTRAL);
  assert.equal(d.player.stacks, 2);
  assert.equal(applySkill(d, 2, NEUTRAL).dealt, Math.round((56 + 12) * 0.85 * 0.88));
  assert.equal(d.player.stacks, 0);
});

test('Recoil Cangkir hanya bila typo > 2', () => {
  const a = duel('cangkir', 'blender'), b = duel('cangkir', 'blender');
  applySkill(a, 2, { ...NEUTRAL, typos: 2 });
  applySkill(b, 2, { ...NEUTRAL, typos: 3 });
  assert.deepEqual([a.player.hp, b.player.hp], [85, 77]);
});

test('Multi-hit: tiap hit roll crit sendiri', () => {
  const rolls = [0, 0.999];
  const d = duel('sendok', 'blender', () => rolls.shift());
  applySkill(d, 0, NEUTRAL);
  assert.deepEqual(d.events.filter((e) => e.type === 'enemyHurt').map((e) => e.crit), [true, false]);
  const u = duel('sendok', 'blender', ALWAYS_CRIT);
  assert.equal(applySkill(u, 2, NEUTRAL).crits, 4);
});

test('Lifesteal 50%, heal tidak melewati HP maks, Mug membersihkan debuff', () => {
  const d = duel('sendok', 'blender');
  d.player.hp = 30;
  const { dealt } = applySkill(d, 1, NEUTRAL);
  assert.equal(d.player.hp, 30 + Math.round(dealt / 2));
  const m = duel('mug');
  m.player.hp = 100; m.player.st.busa = 2;
  applySkill(m, 3, NEUTRAL);
  assert.deepEqual([m.player.hp, m.player.st.busa], [110, 0]);
});

test('Setrika: +30% untuk tepat 2 serangan, +15 bila musuh terbakar', () => {
  const d = duel('setrika', 'blender');
  applySkill(d, 3, NEUTRAL);
  const hits = [0, 0, 0].map((slot) => applySkill(d, slot, NEUTRAL).dealt);
  assert.ok(hits[0] === hits[1] && hits[1] > hits[2], hits.join());
  const cold = applySkill(duel('setrika', 'blender'), 2, NEUTRAL).dealt;
  const hot = duel('setrika', 'blender');
  hot.enemy.st.burn = 2;
  assert.equal(applySkill(hot, 2, NEUTRAL).dealt - cold, Math.round(65 * 0.85 * 0.88) - Math.round(50 * 0.85 * 0.88));
});

test('Haste menambah speed multiplier, DEF Kulkas naik sementara', () => {
  const d = duel('kipas', 'blender'), n = duel('kipas', 'blender');
  applySkill(d, 3, NEUTRAL);
  assert.ok(applySkill(d, 2, NEUTRAL).dealt > applySkill(n, 2, NEUTRAL).dealt);
  const k = duel('kulkas', 'kecoa');
  k.player.st.defBuff = 6; k.player.st.defPct = 0.15; k.enemy.timer = 6.49;
  run(k, 0.05);
  assert.equal(k.player.hp, 165 - Math.round(10 * (1 - 0.43)));
});

test('Busa Licin muncul tiap serangan ke-2 Spons', () => {
  const d = duel('kulkas', 'spons');
  run(d, 5.6);
  assert.equal(d.player.st.busa, 0);
  run(d, 5.5);
  assert.ok(d.player.st.busa > 0);
  assert.equal(d.events.filter((e) => e.special === 'busa').length, 1);
});

test('Blender masuk Fase 2 tepat di HP <= 50%, satu kali', () => {
  const d = duel('mug', 'blender');
  d.enemy.hp = 141 + Math.round(18 * 0.85 * 0.88);
  applySkill(d, 0, NEUTRAL);
  assert.deepEqual([d.enemy.hp, d.enemy.phase], [141, 1]);
  d.enemy.hp = 140 + Math.round(18 * 0.85 * 0.88);
  d.enemy.timer = 4.4;
  applySkill(d, 0, NEUTRAL);
  assert.deepEqual([d.enemy.hp, d.enemy.phase, d.enemy.interval, d.enemy.dmg], [140, 2, 3.5, 22]);
  assert.ok(d.enemy.timer < 3.5, 'tidak ada hit gratis saat ganti fase');
  applySkill(d, 0, NEUTRAL);
  assert.equal(types(d).filter((x) => x === 'phase2').length, 1);
});

test('duel berhenti setelah salah satu kalah', () => {
  const d = duel('cangkir', 'blender');
  d.player.hp = 1;
  run(d, 20);
  assert.equal(d.player.hp, 0);
  assert.equal(types(d).filter((x) => x === 'playerDead').length, 1);
  const w = duel('mug');
  w.enemy.hp = 1;
  applySkill(w, 1, NEUTRAL);
  run(w, 10);
  assert.equal(types(w).filter((x) => x === 'enemyDead').length, 1);
  assert.ok(!types(w).includes('enemyAttack'));
});

// Bot 60 WPM yang memilih skill dengan nilai per karakter terbaik. Stat dikunci
// spesifikasi; tes ini menjaga agar aturan tidak membuat perabot mana pun mustahil menang.
function skillValue(d, slot) {
  const p = d.player, e = d.enemy, s = p.char.skills[slot], f = s.fx, miss = p.maxHp - p.hp;
  return s.base * s.hits
    + (f.burn ? f.burn.dps * f.burn.dur * 0.6 : 0) + ((f.freeze ?? 0) + (f.stun ?? 0)) * 4 + (f.pushback ?? 0) * e.interval * 3
    + Math.min(f.heal ?? 0, miss) * 1.3 + (f.shield ?? 0) * (p.shield < 30 ? 1.1 : 0.1) + (f.lifesteal && miss > 10 ? 9 : 0)
    + (f.reflect && p.st.reflect <= 0 ? 22 : 0) + (f.armorBreak && e.st.armorBreak <= 0 ? 14 : 0) + (f.power && !p.st.powerCharges ? 18 : 0);
}

test('keseimbangan: tiap perabot bisa menamatkan level di 60 WPM', () => {
  let seed = 7;
  const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const c of CHARACTERS) {
    let wins = 0;
    for (let game = 0; game < 40; game++) {
      const p = createPlayer(c);
      for (const e of ENEMIES) {
        if (e.id === 'kabel' || e.id === 'blender') p.hp = Math.min(p.maxHp, p.hp + 22);
        const d = createCombat(p, e, rng);
        for (let guard = 0; guard < 300 && d.enemy.hp > 0 && p.hp > 0; guard++) {
          const h = pickUniqueHand(c, rng);
          let slot = 0;
          for (let i = 1; i < 4; i++) if (skillValue(d, i) / (h[i].length + 3) > skillValue(d, slot) / (h[slot].length + 3)) slot = i;
          run(d, 0.35 + h[slot].length / 5);
          if (d.enemy.hp > 0 && p.hp > 0) applySkill(d, slot, { netWpm: 60, accuracy: rng() < 0.6 ? 100 : 93, typos: 0 });
        }
        if (p.hp <= 0) break;
        p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.25));
        if (e.id === 'blender') wins++;
      }
    }
    assert.ok(wins >= 16, `${c.id}: hanya ${wins}/40`);
  }
});

// ---------- FSM, audio, storage ----------

test('FSM: alur lengkap sah, lompatan ditolak, pause kembali ke asal', () => {
  const m = new StateMachine();
  assert.equal(m.go(S.COMBAT), false);
  for (const s of [S.SELECT, S.EXPLORE, S.COMBAT_INTRO, S.COMBAT, S.ANIMATING, S.COMBAT, S.PAUSED]) assert.ok(m.go(s), s);
  assert.equal(m.can(S.ANIMATING), false);
  assert.ok(m.go(S.COMBAT));
  for (const s of [S.ANIMATING, S.VICTORY, S.EXPLORE]) assert.ok(m.go(s), s);
});

test('audio: semua method no-op aman di Node, mapping signature lengkap', async () => {
  const a = new AudioEngine();
  assert.equal(await a.init(), false);
  for (const name of Object.getOwnPropertyNames(AudioEngine.prototype).filter((n) => n.startsWith('play'))) assert.doesNotThrow(() => a[name]('mug', 0), name);
  a.setBgm('combat'); a.duck(); a.setPaused(true); a.setPaused(false);
  assert.equal(a.toggleSfxMute(), true);
  assert.equal(a.toggleBgmMute(), true);
  assert.equal(a.sfxMuted && a.bgmMuted, true);
  a.dispose();
  assert.deepEqual(Object.keys(SIGNATURES).sort(), CHARACTERS.map((c) => c.id).sort());
  assert.deepEqual(Object.keys(ENEMY_SIGNATURES).sort(), ENEMIES.map((e) => e.id).sort());
  assert.deepEqual(Object.values(BGM).map((b) => b.bpm), [82, 92, 116, 126, 138]);
});

test('storage: aman di Node, rekor hanya membaik', () => {
  assert.deepEqual(loadRecords(), {});
  assert.doesNotThrow(() => saveRecord('mug', { avgWpm: 1, accuracy: 1, timeMs: 1, score: 1 }));
  const { next, improved } = mergeRecord({ avgWpm: 50, accuracy: 90, timeMs: 1000, score: 10 }, { avgWpm: 40, accuracy: 95, timeMs: 900, score: 10 });
  assert.deepEqual(next, { avgWpm: 50, accuracy: 95, timeMs: 900, score: 10 });
  assert.deepEqual(improved, ['accuracy', 'timeMs']);
});
