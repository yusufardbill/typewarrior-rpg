// Aturan duel murni: tanpa DOM, tanpa Three.js. RNG dikirim dari luar.
// Setiap fungsi menambahkan kejadian ke `combat.events`; gameController yang
// menerjemahkannya ke suara, partikel dan angka.

export const MAX_SHIELD = 100;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

export function speedMultiplier(netWpm, hasteBonus = 0) {
  return clamp(0.85 + (netWpm / 120) * 0.55, 0.85, 1.55) + hasteBonus;
}

export function accuracyMultiplier(acc) {
  if (acc >= 100) return 1.25;
  if (acc >= 95) return 1.12;
  if (acc >= 85) return 1;
  if (acc >= 70) return 0.88;
  return 0.72;
}

export function critChance(char, acc, netWpm) {
  return 0.08 + char.critBonus + (acc === 100 && netWpm >= 55 ? 0.15 : 0);
}

export function computeDamage({ base, speedMult, accMult, buffMult = 1, enemyDef, armorBreak = 0, isCrit = false, critMult = 1.5 }) {
  const armorFactor = (1 - enemyDef) * (1 + armorBreak);
  return Math.max(1, Math.round(base * speedMult * accMult * buffMult * armorFactor * (isCrit ? critMult : 1)));
}

export function createPlayer(char) {
  return {
    char, maxHp: char.hp, hp: char.hp, shield: 0, stacks: 0,
    combo: 0, maxCombo: 0, lostCombo: 0, score: 0,
    st: {
      haste: 0, hasteBonus: 0, reflect: 0, reflectDmg: 0, defBuff: 0, defPct: 0,
      powerCharges: 0, powerMult: 1, busa: 0,
    },
  };
}

export function createEnemy(def) {
  return {
    def: def.def, data: def, maxHp: def.hp, hp: def.hp,
    interval: def.interval, dmg: def.dmg, timer: 0, attacks: 0, phase: 1,
    st: { burn: 0, burnDps: 0, burnAcc: 0, slow: 0, slowPct: 0, freeze: 0, stun: 0, armorBreak: 0, armorPct: 0 },
  };
}

/** Duel baru. HP, shield, stack dan combo pemain terbawa; efek berwaktu tidak. */
export function createCombat(player, enemyDef, rng = Math.random) {
  const st = player.st;
  st.haste = st.reflect = st.defBuff = st.busa = 0;
  return { player, enemy: createEnemy(enemyDef), rng, events: [] };
}

export function healPlayer(combat, amount) {
  const p = combat.player;
  const real = Math.min(Math.round(amount), p.maxHp - p.hp);
  p.hp += Math.max(0, real);
  combat.events.push({ type: 'heal', amount: Math.max(0, real) });
}

function hurtEnemy(combat, amount, kind, extra) {
  const e = combat.enemy;
  if (e.hp <= 0) return 0;
  const real = Math.min(amount, e.hp);
  e.hp -= real;
  combat.events.push({ type: 'enemyHurt', amount, kind, ...extra });
  if (e.hp <= 0) {
    combat.events.push({ type: 'enemyDead' });
  } else if (e.data.phase2 && e.phase === 1 && e.hp <= e.maxHp * e.data.phase2.at) {
    const p2 = e.data.phase2;
    e.phase = 2;
    e.timer *= p2.interval / e.interval; // porsi bar tetap, tidak langsung kena hit
    e.interval = p2.interval;
    e.dmg = p2.dmg;
    combat.events.push({ type: 'phase2', banner: p2.banner });
  }
  return real;
}

/** Menerapkan skill yang selesai diketik. result: { netWpm, accuracy, typos } */
export function applySkill(combat, slot, result) {
  const { player: p, enemy: e, events, rng } = combat;
  const skill = p.char.skills[slot], fx = skill.fx;
  const { netWpm, accuracy, typos } = result;

  // Combo hanya memengaruhi skor, tidak damage (rumus damage tetap deterministik).
  if (accuracy >= 85) {
    p.combo++;
    p.maxCombo = Math.max(p.maxCombo, p.combo);
  } else {
    p.lostCombo = Math.max(p.lostCombo, p.combo);
    p.combo = 0;
  }

  let dealt = 0, crits = 0;
  if (skill.base > 0) {
    let base = skill.base;
    if (fx.perStack) base += fx.perStack * p.stacks;
    if (fx.consumeStack) {
      base += fx.consumeStack * p.stacks;
      if (p.stacks) events.push({ type: 'stackConsumed', amount: p.stacks });
      p.stacks = 0;
    }
    if (fx.bonusIfBurn && e.st.burn > 0) base += fx.bonusIfBurn;

    let buffMult = 1;
    if (p.st.powerCharges > 0) {
      buffMult = p.st.powerMult;
      p.st.powerCharges--;
    }
    const speedMult = speedMultiplier(netWpm, p.st.haste > 0 ? p.st.hasteBonus : 0);
    const accMult = accuracyMultiplier(accuracy);
    const chance = critChance(p.char, accuracy, netWpm);
    for (let hit = 0; hit < skill.hits; hit++) {
      const isCrit = rng() < chance;
      if (isCrit) crits++;
      const amount = computeDamage({
        base, speedMult, accMult, buffMult, enemyDef: e.def,
        armorBreak: e.st.armorBreak > 0 ? e.st.armorPct : 0, isCrit, critMult: p.char.critMult,
      });
      dealt += hurtEnemy(combat, amount, 'skill', { crit: isCrit, hit, hits: skill.hits });
    }
  }

  // Efek ke musuh
  if (e.hp > 0) {
    if (fx.burn) {
      // Burn yang lebih kuat menang; durasi diperbarui.
      if (e.st.burn <= 0) { e.st.burnDps = 0; e.st.burnAcc = 0; }
      e.st.burnDps = Math.max(e.st.burnDps, fx.burn.dps);
      e.st.burn = Math.max(e.st.burn, fx.burn.dur);
      events.push({ type: 'status', id: 'burn' });
    }
    if (fx.slow) {
      e.st.slowPct = e.st.slow > 0 ? Math.max(e.st.slowPct, fx.slow.pct) : fx.slow.pct;
      e.st.slow = Math.max(e.st.slow, fx.slow.dur);
      events.push({ type: 'status', id: 'slow' });
    }
    if (fx.freeze) { e.st.freeze = Math.max(e.st.freeze, fx.freeze); events.push({ type: 'status', id: 'freeze' }); }
    if (fx.stun) { e.st.stun = Math.max(e.st.stun, fx.stun); events.push({ type: 'status', id: 'stun' }); }
    if (fx.armorBreak) {
      e.st.armorPct = e.st.armorBreak > 0 ? Math.max(e.st.armorPct, fx.armorBreak.pct) : fx.armorBreak.pct;
      e.st.armorBreak = Math.max(e.st.armorBreak, fx.armorBreak.dur);
      events.push({ type: 'status', id: 'armorBreak' });
    }
    if (fx.pushback) {
      e.timer = Math.max(0, e.timer - e.interval * fx.pushback);
      events.push({ type: 'status', id: 'pushback' });
    }
  }

  // Efek ke pemain
  if (fx.addStack) p.stacks = Math.min(p.char.stack.max, p.stacks + fx.addStack);
  if (fx.dropStack) p.stacks = Math.max(0, p.stacks - fx.dropStack);
  if (fx.lifesteal && dealt > 0) healPlayer(combat, dealt * fx.lifesteal);
  if (fx.heal) healPlayer(combat, fx.heal);
  if (fx.shield) {
    p.shield = Math.min(MAX_SHIELD, p.shield + fx.shield);
    events.push({ type: 'shield', amount: fx.shield });
  }
  if (fx.cleanse) p.st.busa = 0;
  if (fx.restoreCombo && p.lostCombo > 0) {
    p.combo += p.lostCombo;
    p.lostCombo = 0;
    p.maxCombo = Math.max(p.maxCombo, p.combo);
  }
  if (fx.reflect) { p.st.reflect = fx.reflect.dur; p.st.reflectDmg = fx.reflect.dmg; events.push({ type: 'buff', id: 'reflect' }); }
  if (fx.defBuff) { p.st.defBuff = fx.defBuff.dur; p.st.defPct = fx.defBuff.pct; events.push({ type: 'buff', id: 'defBuff' }); }
  if (fx.haste) { p.st.haste = fx.haste.dur; p.st.hasteBonus = fx.haste.bonus; events.push({ type: 'buff', id: 'haste' }); }
  if (fx.power) { p.st.powerCharges = fx.power.charges; p.st.powerMult = fx.power.mult; events.push({ type: 'buff', id: 'power' }); }
  if (fx.recoil && typos > fx.recoil.typos) {
    // Recoil menyakitkan tapi tidak pernah membunuh.
    const amount = Math.min(fx.recoil.hp, p.hp - 1);
    p.hp -= amount;
    events.push({ type: 'recoil', amount });
  }

  p.score += Math.round((dealt * 10 + skill.name.length + netWpm * 2) * (accuracy === 100 ? 1.5 : 1) * (1 + Math.min(p.combo, 20) * 0.05));
  return { dealt, crits };
}

function enemyAttack(combat) {
  const { player: p, enemy: e, events } = combat;
  e.attacks++;
  const sp = e.data.special;
  const special = sp && e.attacks % sp.every === 0 ? sp : null;

  const def = p.char.def + (p.st.defBuff > 0 ? p.st.defPct : 0);
  const amount = Math.max(1, Math.round(e.dmg * (1 - def)));
  const absorbed = Math.min(p.shield, amount);
  p.shield -= absorbed;
  const hpLoss = Math.min(p.hp, amount - absorbed);
  p.hp -= hpLoss;
  events.push({ type: 'enemyAttack', amount, absorbed, hpLoss, special: special?.id ?? null, name: special?.name ?? e.data.attackName });

  if (special?.id === 'busa') {
    p.st.busa = special.dur;
    if (p.combo > 0) { p.combo--; p.lostCombo = Math.max(p.lostCombo, 1); }
  }
  if (p.hp <= 0) {
    events.push({ type: 'playerDead' });
    return;
  }
  if (p.st.reflect > 0) {
    events.push({ type: 'reflect' });
    hurtEnemy(combat, p.st.reflectDmg, 'reflect');
  }
}

const cool = (st, key, dt) => { if (st[key] > 0) st[key] = Math.max(0, st[key] - dt); };

/** Memajukan waktu duel. Hanya dipanggil saat state COMBAT, jadi pause = beku. */
export function tickCombat(combat, dt) {
  const { player: p, enemy: e } = combat;
  if (e.hp <= 0 || p.hp <= 0) return;
  const st = e.st;

  if (st.burn > 0) {
    const step = Math.min(dt, st.burn);
    st.burn -= step;
    if (st.burn < 1e-6) st.burn = 0;
    st.burnAcc += step;
    while (st.burnAcc >= 1 - 1e-6 && e.hp > 0) {
      st.burnAcc -= 1;
      hurtEnemy(combat, st.burnDps, 'burn');
    }
    if (e.hp <= 0) return;
  }

  if (st.freeze <= 0 && st.stun <= 0) {
    e.timer += dt * (st.slow > 0 ? 1 - st.slowPct : 1);
    if (e.timer >= e.interval) {
      e.timer = 0;
      enemyAttack(combat);
      if (e.hp <= 0 || p.hp <= 0) return;
    }
  }

  cool(st, 'freeze', dt); cool(st, 'stun', dt); cool(st, 'slow', dt); cool(st, 'armorBreak', dt);
  cool(p.st, 'haste', dt); cool(p.st, 'reflect', dt); cool(p.st, 'defBuff', dt); cool(p.st, 'busa', dt);
}
