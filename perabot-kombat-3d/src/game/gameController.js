// Menghubungkan FSM, eksplorasi, duel, audio, scene dan HUD.
import { CHARACTERS } from '../data/characters.js';
import { ENEMIES } from '../data/enemies.js';
import { START, moveWithSlide } from '../scene/kitchenLevel.js';
import { S, StateMachine } from './state.js';
import { TypingEngine, classifyKey, pickUniqueHand } from './typingEngine.js';
import { applySkill, createCombat, createPlayer, healPlayer, tickCombat } from './combatEngine.js';
import { loadRecords, saveRecord } from './storage.js';
import { formatTime } from '../ui/hud.js';

const SPEED = 6.4, RADIUS = 0.75;
const TRIGGER = 5.2, TRIGGER_KEY = 6.5;
const INTRO = 0.6, WINDUP = 0.16;
const MOVE_KEYS = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right' };
const PLAY_STATES = new Set([S.EXPLORE, S.COMBAT_INTRO, S.COMBAT, S.ANIMATING]);
const STATUS_TEXT = { burn: 'BURN', freeze: 'FREEZE', stun: 'STUN', slow: 'SLOW', armorBreak: 'ARMOR BREAK', pushback: 'PUSHBACK' };

export class GameController {
  constructor(scene, audio, makeHud) {
    this.scene = scene;
    this.audio = audio;
    this.hud = makeHud((action, value) => this.action(action, value));
    this.fsm = new StateMachine((to) => this.hud.showState(to));
    this.typing = new TypingEngine();
    this.keys = { up: false, down: false, left: false, right: false };
    this.charIndex = 0;
    this.hidden = document.hidden;
    // Jam game: performance.now() dikurangi semua waktu jeda. Dipakai WPM dan waktu level.
    this.skew = 0;
    this.frozenAt = null;
    this.xy = { x: 0, y: 0 };
    this.move = { x: 0, z: 0 };
    this.queue = [];
    this.fps = { on: false, frames: 0, time: 0, work: 0 };
    this.lastWpmAt = 0;

    this.hud.showState(S.MENU);
    this.hud.setMutes(audio.sfxMuted, audio.bgmMuted);
    scene.setMode('orbit');
    this.#syncFreeze();

    window.addEventListener('keydown', (e) => this.onKeyDown(e), { passive: false });
    window.addEventListener('keyup', (e) => { const k = MOVE_KEYS[e.code]; if (k) this.keys[k] = false; });
    window.addEventListener('blur', () => this.#releaseKeys());
    document.addEventListener('visibilitychange', () => {
      this.hidden = document.hidden;
      this.#releaseKeys();
      this.#syncFreeze();
    });
  }

  get state() { return this.fsm.current; }
  get char() { return CHARACTERS[this.charIndex]; }
  get enemyDef() { return ENEMIES[this.enemyIndex]; }
  get foe() { return this.scene.enemies[this.enemyIndex]; }
  now() { return (this.frozenAt ?? performance.now()) - this.skew; }

  // ---------- jeda ----------

  // Beku bila PAUSED atau tab tersembunyi; jam game dan audio ikut berhenti.
  #syncFreeze() {
    const frozen = this.hidden || this.state === S.PAUSED;
    if (frozen && this.frozenAt === null) this.frozenAt = performance.now();
    else if (!frozen && this.frozenAt !== null) {
      this.skew += performance.now() - this.frozenAt;
      this.frozenAt = null;
    }
    this.audio.setPaused(frozen);
  }

  #releaseKeys() { this.keys.up = this.keys.down = this.keys.left = this.keys.right = false; }

  pause() {
    if (!this.fsm.go(S.PAUSED)) return;
    this.#releaseKeys();
    this.#syncFreeze();
  }

  resume() {
    if (this.state !== S.PAUSED) return;
    this.fsm.go(this.fsm.pausedFrom);
    this.#syncFreeze();
  }

  // ---------- aksi UI ----------

  action(name, value) {
    // Setiap klik adalah user gesture: aman untuk membuat/membangunkan audio.
    if (name !== 'hover') this.audio.init();
    switch (name) {
      case 'hover': this.audio.playUiHover(); break;
      case 'start': this.#toSelect(true); break;
      case 'pick': if (this.state === S.SELECT) this.#pick(Number(value)); break;
      case 'fight': this.startLevel(); break;
      case 'again': this.startLevel(); break;
      case 'swap': this.#toSelect(false); break;
      case 'menu': this.#toMenu(); break;
      case 'pause': this.pause(); break;
      case 'resume': this.resume(); break;
      case 'sfx': this.audio.toggleSfxMute(); this.hud.setMutes(this.audio.sfxMuted, this.audio.bgmMuted); this.audio.playUiHover(); break;
      case 'bgm': this.audio.toggleBgmMute(); this.hud.setMutes(this.audio.sfxMuted, this.audio.bgmMuted); break;
      case 'shadow': this.hud.setShadow(this.scene.toggleShadows()); break;
    }
  }

  #toMenu() {
    if (!this.fsm.go(S.MENU)) return;
    this.#syncFreeze();
    this.scene.resetLevel();
    this.scene.hideCharacters();
    this.scene.level.hideBeacon();
    this.scene.setMode('orbit');
    this.audio.setBgm('menu');
  }

  #toSelect(confirm) {
    if (!this.fsm.go(S.SELECT)) return;
    this.#syncFreeze();
    this.scene.resetLevel();
    this.scene.level.hideBeacon();
    this.records = loadRecords();
    this.#pick(this.charIndex, true);
    this.scene.setMode('select');
    this.audio.setBgm('menu');
    if (confirm) this.audio.playUiConfirm();
  }

  #pick(index, silent) {
    this.charIndex = (index + CHARACTERS.length) % CHARACTERS.length;
    this.scene.showCharacter(this.char.id);
    this.scene.toStage();
    this.scene.player.play('buff', 0.45);
    this.hud.showCharacter(this.charIndex, this.records[this.char.id]);
    if (!silent) this.audio.playUiHover();
  }

  startLevel() {
    if (!this.fsm.go(S.EXPLORE)) return;
    this.#syncFreeze();
    this.audio.playUiConfirm();
    this.scene.resetLevel();
    const rig = this.scene.showCharacter(this.char.id);
    rig.root.position.set(START.x, 0, START.z);
    rig.root.rotation.y = Math.PI;
    this.player = createPlayer(this.char);
    this.typing = new TypingEngine();
    this.combat = null;
    this.queue.length = 0;
    this.enemyIndex = 0;
    this.levelStart = this.now();
    this.stepT = 0;
    this.#releaseKeys();
    this.#explore();
    this.hud.banner('Dapur Tengah Malam', 'Ikuti lingkaran menyala', '', 2200);
  }

  #explore() {
    const d = this.enemyDef;
    this.scene.player.wantTurn = 0;
    this.scene.level.showBeacon(d.pos[0], d.pos[1], this.foe.height);
    this.scene.setMode('follow');
    this.audio.setBgm('explore');
  }

  // ---------- keyboard ----------

  onKeyDown(e) {
    if (e.key === 'F3') { e.preventDefault(); if (!e.repeat) this.fps.on = this.hud.toggleFps(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const state = this.state;
    if (state === S.COMBAT || state === S.ANIMATING) {
      if (e.key === ' ' || e.key === 'Backspace' || e.key.startsWith('Arrow')) e.preventDefault();
      if (state === S.COMBAT) this.#typeKey(e);
      return;
    }
    if (!this.audio.ctx) this.audio.init();
    const move = MOVE_KEYS[e.code];
    if (state === S.EXPLORE) {
      if (move) { e.preventDefault(); this.keys[move] = true; } else if (e.repeat) return;
      else if (e.code === 'KeyE') this.wantDuel = true;
      else if (e.key === 'Escape') this.pause();
      return;
    }
    if (e.repeat && state !== S.SELECT) return;
    // Tombol yang sedang fokus menangani Enter-nya sendiri.
    const onButton = document.activeElement?.tagName === 'BUTTON';
    if (state === S.PAUSED && e.key === 'Escape') this.resume();
    else if (state === S.COMBAT_INTRO && e.key === 'Escape') this.pause();
    else if (state === S.SELECT) {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); this.#pick(this.charIndex - 1); }
      else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); this.#pick(this.charIndex + 1); }
      else if (e.key === 'Enter' && !e.repeat && !onButton) this.startLevel();
      else if (e.key === 'Escape') this.#toMenu();
    } else if (e.key === 'Enter' && !onButton) {
      e.preventDefault();
      if (state === S.MENU) this.#toSelect(true);
      else if (state === S.VICTORY || state === S.GAME_OVER) this.startLevel();
    }
  }

  #typeKey(e) {
    const key = classifyKey(e);
    if (key === null) return;
    e.preventDefault();
    const { typing: t, hud, audio } = this;

    if (key === 'escape') {
      const slot = t.lock;
      if (t.cancel()) { hud.clearSlot(slot); hud.setLock(-1); audio.playKeyCancel(); } else this.pause();
      return;
    }
    if (key === 'backspace') {
      const r = t.backspace();
      if (r.type === 'ignored') return;
      if (r.index >= 0) hud.eraseChar(r.slot, r.index);
      hud.setLock(t.lock);
      audio.playKeyBackspace();
      return;
    }
    if (key >= '1' && key <= '4') {
      const r = t.quickLock(Number(key) - 1);
      if (r.type === 'lock') { hud.setLock(r.slot); audio.playUiHover(); }
      return;
    }

    const r = t.type(key, this.now());
    if (r.slot >= 0) hud.setLock(r.slot);
    if (r.index >= 0) hud.typeChar(r.slot, r.index, r.type !== 'typo');
    if (r.type === 'typo') { audio.playKeyTypo(); hud.typoShake(); } else audio.playKeyHit();
    if (r.type === 'complete') this.#skillTyped();
  }

  // ---------- duel ----------

  #intro() {
    if (!this.fsm.go(S.COMBAT_INTRO)) return;
    this.#releaseKeys();
    this.phaseT = 0;
    this.warnT = 0;
    const d = this.scene.planDuel(this.enemyIndex), p = this.scene.player.root;
    this.from = { x: p.position.x, z: p.position.z };
    this.duelYaw = Math.atan2(this.foe.root.position.x - d.px, this.foe.root.position.z - d.pz);
    this.foe.root.rotation.y = this.duelYaw + Math.PI;
    this.scene.level.hideBeacon();
    this.scene.setMode('duel');
    this.scene.player.setMoving(true);
    this.scene.player.wantTurn = -0.55;
    this.foe.wantTurn = 0.55;
    this.combat = createCombat(this.player, this.enemyDef);
    this.audio.playCombatIntro();
    this.audio.setBgm(this.enemyDef.phase2 ? 'boss' : 'combat');
    this.hud.startCombat(this.char, this.enemyDef);
    this.hud.banner(this.enemyDef.name, this.enemyDef.intro, '', 1500);
    this.hand = null;
  }

  #deal() {
    this.hand = pickUniqueHand(this.char, Math.random, this.hand);
    this.typing.setHand(this.hand);
    this.hud.setHand(this.hand);
    this.hud.setTelemetry(0, 100);
  }

  #skillTyped() {
    this.result = this.typing.finish(this.now());
    this.hud.setTelemetry(this.result.netWpm, this.result.accuracy);
    this.fsm.go(S.ANIMATING);
    this.phaseT = 0;
    this.landed = false;
    this.outcome = null;
    const slot = this.result.slot, rig = this.scene.player, [pose, k] = rig.moves[slot];
    this.animDur = slot === 2 ? 0.65 : 0.5;
    rig.play(pose, this.animDur, k);
    this.audio.playSignature(this.char.id, slot, this.char.skills[slot].hits);
  }

  #land() {
    this.landed = true;
    const { result, scene, char } = this, slot = result.slot;
    const { crits } = applySkill(this.combat, slot, result);
    const skill = char.skills[slot], target = skill.base ? this.foe : scene.player;
    const [kind, color, count] = scene.player.fx[slot], p = target.root.position;
    scene.particles.burst(kind, p.x, target.height * 0.55, p.z, count, color);
    if (skill.base) scene.shake(slot === 2 ? 0.2 : slot === 1 ? 0.1 : 0.06);

    const perfect = result.accuracy === 100;
    if (perfect) this.audio.playPerfect();
    if (crits) this.audio.playCrit();
    const recoiled = this.combat.events.some((e) => e.type === 'recoil');
    if (recoiled) this.hud.badge('RETAK SENDIRI!', 'bad');
    else if (crits) this.hud.badge(perfect ? 'PERFECT CRITICAL!' : 'CRITICAL!', 'crit');
    else if (perfect) this.hud.badge('PERFECT!', 'perfect');
    else if (char.stack && this.player.stacks === char.stack.max) this.hud.badge(char.stack.name.toUpperCase(), 'hot');
    else if (result.netWpm >= 70) this.hud.badge('SPEED BONUS', 'perfect');
    else if (result.accuracy < 70) this.hud.badge('BANYAK TYPO', 'bad');
    this.#drain();
  }

  // Menerjemahkan kejadian engine ke suara, angka dan partikel.
  #drain() {
    const events = this.combat.events;
    this.statusRow = 0; // label status yang muncul bersamaan disusun ke bawah
    for (let i = 0; i < events.length; i++) {
      const e = events[i];
      if (e.type === 'enemyHurt' && e.hit > 0) this.queue.push({ t: e.hit * 0.08, e });
      else this.#show(e);
    }
    events.length = 0;
  }

  #pop(rig, text, cls, lift = 0, row = 0) {
    this.scene.project(rig, this.xy, lift);
    this.hud.popup(this.xy.x, Math.max(230, this.xy.y) + row * 32, text, cls); // tidak menutupi panel HP
  }

  #show(e) {
    const { audio, scene, foe } = this, me = scene.player, fp = foe.root.position, mp = me.root.position;
    switch (e.type) {
      case 'enemyHurt':
        if (e.kind === 'burn') {
          this.#pop(foe, String(e.amount), 'burn', 0.4);
          scene.particles.burst('spark', fp.x, foe.height * 0.6, fp.z, 5, 0xff8a3a);
          audio.playStatus('burn');
          break;
        }
        this.#pop(foe, e.crit ? `${e.amount}!` : String(e.amount), e.crit ? 'crit' : '', (e.hit ?? 0) * 0.25);
        foe.flash();
        foe.hurt(e.crit ? 1.2 : 0.8);
        if (e.hit > 0) { scene.particles.burst('spark', fp.x, foe.height * 0.6, fp.z, 7, 0xffffff); scene.shake(0.07); }
        if (e.kind === 'reflect') { audio.playStatus('reflect'); scene.particles.burst('spark', fp.x, foe.height * 0.5, fp.z, 10, 0x8fb6ff); }
        else audio.playImpact(e.crit ? 1 : 0.45);
        break;
      case 'status':
        audio.playStatus(e.id);
        this.#pop(foe, STATUS_TEXT[e.id], e.id === 'burn' ? 'burn' : 'freeze', 0.95, this.statusRow++);
        break;
      case 'buff':
        audio.playStatus('buff');
        this.#pop(me, e.id === 'reflect' ? 'REFLECT' : e.id === 'haste' ? 'HASTE' : e.id === 'power' ? '+30% DMG' : 'DEF NAIK', 'shield note', 0.5);
        break;
      case 'stackConsumed': this.hud.badge(`${this.char.stack.name.toUpperCase()} ×${e.amount}`, 'hot'); break;
      case 'heal':
        if (e.amount > 0) this.#pop(me, `+${e.amount}`, 'heal');
        audio.playStatus('heal');
        scene.particles.burst('heal', mp.x, 0.7, mp.z, 10, 0x7be3a4);
        break;
      case 'shield': this.#pop(me, `+${e.amount}`, 'shield', 0.4); audio.playStatus('shield'); break;
      case 'recoil': this.#pop(me, `-${e.amount}`, 'hurt'); audio.playStatus('recoil'); me.hurt(1); break;
      case 'enemyAttack': {
        const [pose, k] = foe.move, [kind, color] = foe.fx;
        foe.play(pose, 0.5, k);
        audio.playEnemyAttack(this.enemyDef.id, e.special, this.combat.enemy.phase);
        me.hurt(1.1);
        me.flash(e.hpLoss ? 0xff3020 : 0x6f9bff);
        if (e.absorbed) { audio.playStatus('shield'); this.#pop(me, `-${e.absorbed}`, 'shield', 0.5); }
        if (e.hpLoss) { audio.playImpact(0.6, 0.05); this.#pop(me, `-${e.hpLoss}`, 'hurt'); }
        scene.particles.burst(kind, mp.x, me.height * 0.55, mp.z, e.special ? 26 : 12, color);
        scene.shake(e.special === 'korslet' ? 0.24 : 0.12);
        if (e.special) {
          this.hud.badge(e.name.toUpperCase(), 'bad');
          if (e.special === 'korslet') scene.particles.burst('spark', mp.x, me.height * 0.6, mp.z, 14, 0xffe36b);
        }
        break;
      }
      case 'phase2':
        foe.setPhase(2);
        audio.playPhase2();
        audio.setBgm('boss2');
        this.hud.banner(e.banner, 'Lebih cepat, lebih galak', 'alert', 1700);
        scene.shake(0.22);
        break;
      case 'enemyDead': this.outcome = 'win'; break;
      case 'playerDead': this.outcome = 'lose'; break;
    }
  }

  // Mengakhiri duel: jeda singkat untuk ledakan/tumbang, lalu pindah state.
  #finish() {
    const win = this.outcome === 'win', { scene, foe } = this;
    this.closing = true;
    this.phaseT = 0;
    this.animDur = 0.95;
    this.hud.setLock(-1);
    if (win) {
      const p = foe.root.position;
      foe.die();
      foe.collider.on = false;
      scene.particles.burst('confetti', p.x, foe.height * 0.6, p.z, 60, 0xffffff);
      scene.particles.burst('dust', p.x, 0.6, p.z, 24, 0xcdbb9f);
      this.audio.playEnemyDefeated();
      scene.shake(0.16);
    } else {
      scene.player.die();
      scene.particles.burst('dust', scene.player.root.position.x, 0.8, scene.player.root.position.z, 30, 0xcdbb9f);
    }
  }

  #close() {
    this.closing = false;
    const win = this.outcome === 'win';
    this.outcome = null;
    this.queue.length = 0;
    if (!win) return this.#gameOver();
    if (this.enemyIndex === ENEMIES.length - 1) return this.#victory();
    healPlayer(this.combat, this.player.maxHp * 0.25);
    this.fsm.go(S.EXPLORE);
    this.#drain();
    this.enemyIndex++;
    this.#explore();
    this.hud.banner('Beres!', `Berikutnya: ${this.enemyDef.name}`, 'good', 1900);
  }

  #summary() {
    const t = this.typing, s = t.session;
    return { avgWpm: t.sessionAvgWpm(), peak: s.peakWpm, accuracy: t.sessionAccuracy(), typos: s.typos, perfect: s.perfect, skills: s.skills, timeMs: this.now() - this.levelStart };
  }

  #victory() {
    const r = this.#summary();
    // Bonus akhir: cepat selesai (sampai 6 menit) dan sisa HP.
    this.player.score += Math.round(Math.max(0, 360000 - r.timeMs) / 100 + this.player.hp * 20);
    const score = this.player.score;
    const improved = saveRecord(this.char.id, { avgWpm: r.avgWpm, accuracy: r.accuracy, timeMs: r.timeMs, score });
    const label = { avgWpm: 'WPM', accuracy: 'akurasi', timeMs: 'waktu', score: 'skor' };
    this.fsm.go(S.VICTORY);
    this.scene.setMode('orbit');
    this.audio.setBgm('menu');
    this.audio.playVictory();
    this.hud.showEnd({
      win: true, title: 'Dapur aman', again: 'Main Lagi',
      text: `${this.char.title} menaklukkan blender. Semoga penghuni rumah tidak bangun.`,
      stats: [['Total waktu', formatTime(r.timeMs)], ['Rata-rata WPM', r.avgWpm], ['Puncak WPM', r.peak], ['Akurasi', `${r.accuracy.toFixed(1)}%`],
        ['Total typo', r.typos], ['Perfect skill', `${r.perfect} / ${r.skills}`], ['Combo tertinggi', this.player.maxCombo], ['Skor akhir', score.toLocaleString('id-ID')]],
      record: improved.length ? `Rekor baru: ${improved.map((k) => label[k]).join(', ')}` : '',
    });
  }

  #gameOver() {
    const r = this.#summary(), e = this.combat.enemy;
    this.fsm.go(S.GAME_OVER);
    this.audio.setBgm('menu');
    this.audio.playGameOver();
    this.hud.showEnd({
      win: false, title: 'Masuk gudang', again: 'Ulangi Level', record: '',
      text: `Dikalahkan ${this.enemyDef.name} yang masih punya ${e.hp} dari ${e.maxHp} HP.`,
      stats: [['Rata-rata WPM', r.avgWpm], ['Puncak WPM', r.peak], ['Akurasi', `${r.accuracy.toFixed(1)}%`], ['Total typo', r.typos], ['Perfect skill', `${r.perfect} / ${r.skills}`], ['Waktu', formatTime(r.timeMs)]],
    });
  }

  // ---------- per frame ----------

  #updateExplore(dt) {
    const { scene, keys, move } = this, rig = scene.player, pos = rig.root.position;
    let x = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), z = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
    const walking = x !== 0 || z !== 0;
    if (x !== 0 && z !== 0) { x *= Math.SQRT1_2; z *= Math.SQRT1_2; }
    // Percepatan singkat supaya mulai dan berhenti tidak kaku.
    const k = Math.min(1, dt * 14);
    move.x += (x * SPEED - move.x) * k;
    move.z += (z * SPEED - move.z) * k;
    moveWithSlide(pos, move.x * dt, move.z * dt, RADIUS, scene.colliders);
    rig.setMoving(walking);
    if (walking) {
      const want = Math.atan2(x, z);
      const diff = Math.atan2(Math.sin(want - rig.root.rotation.y), Math.cos(want - rig.root.rotation.y));
      rig.root.rotation.y += diff * Math.min(1, dt * 13);
      this.stepT -= dt;
      if (this.stepT <= 0) { this.stepT = 0.32; this.audio.playFootstep(this.char.weight); }
    } else this.stepT = 0.05;

    const item = scene.level.takePickup(pos.x, pos.z);
    if (item) {
      const p = this.player, amount = Math.min(item.heal, p.maxHp - p.hp);
      p.hp += amount;
      this.audio.playPickup();
      scene.particles.burst('heal', pos.x, 0.8, pos.z, 22, 0x7be3a4);
      this.#pop(rig, amount ? `+${amount} HP` : 'HP penuh', 'heal');
      this.hud.banner(item.name, amount ? `Pulih ${amount} HP` : 'HP sudah penuh', 'good', 1300);
    }

    const d = this.enemyDef, dx = d.pos[0] - pos.x, dz = d.pos[1] - pos.z, dist = Math.sqrt(dx * dx + dz * dz);
    const near = dist <= TRIGGER_KEY;
    this.hud.updateExplore(d.name, dist, Math.atan2(dx, -dz), this.player.hp, this.player.maxHp, near);
    if (dist <= TRIGGER || (this.wantDuel && near)) this.#intro();
    this.wantDuel = false;
  }

  #updateIntro(dt) {
    this.phaseT += dt;
    const p = Math.min(1, this.phaseT / INTRO), s = p * p * (3 - 2 * p), d = this.scene.duel, root = this.scene.player.root;
    root.position.x = this.from.x + (d.px - this.from.x) * s;
    root.position.z = this.from.z + (d.pz - this.from.z) * s;
    const diff = Math.atan2(Math.sin(this.duelYaw - root.rotation.y), Math.cos(this.duelYaw - root.rotation.y));
    root.rotation.y += diff * Math.min(1, dt * 12);
    if (p >= 1) {
      root.rotation.y = this.duelYaw;
      this.move.x = this.move.z = 0;
      this.scene.player.setMoving(false);
      this.#deal();
      this.fsm.go(S.COMBAT);
    }
  }

  #updateCombat(dt) {
    const c = this.combat;
    tickCombat(c, dt);
    if (c.events.length) this.#drain();
    const e = c.enemy, now = this.now();
    if (e.timer / e.interval >= 0.75 && e.st.freeze <= 0 && e.st.stun <= 0) {
      this.warnT -= dt;
      if (this.warnT <= 0) { this.warnT = 0.6; this.audio.playTimerWarning(); }
    } else this.warnT = 0;
    if (this.typing.length > 0 && now - this.lastWpmAt >= 100) {
      this.lastWpmAt = now;
      this.hud.setTelemetry(this.typing.liveNet(now), this.typing.accuracy);
    }
    if (this.outcome) { this.fsm.go(S.ANIMATING); this.landed = true; this.#finish(); }
  }

  #updateAnimating(dt) {
    this.phaseT += dt;
    if (!this.landed && this.phaseT >= WINDUP) this.#land();
    if (this.closing) { if (this.phaseT >= this.animDur) this.#close(); return; }
    if (this.phaseT < this.animDur || this.queue.length) return;
    if (this.outcome) this.#finish();
    else { this.#deal(); this.fsm.go(S.COMBAT); }
  }

  #updateQueue(dt) {
    let keep = 0;
    for (let i = 0; i < this.queue.length; i++) {
      const q = this.queue[i];
      q.t -= dt;
      if (q.t <= 0) this.#show(q.e); else this.queue[keep++] = q;
    }
    this.queue.length = keep;
  }

  update(dt) {
    const start = this.fps.on ? performance.now() : 0;
    const frozen = this.frozenAt !== null;
    if (!frozen) {
      switch (this.state) {
        case S.EXPLORE: this.#updateExplore(dt); break;
        case S.COMBAT_INTRO: this.#updateIntro(dt); break;
        case S.COMBAT: this.#updateCombat(dt); break;
        case S.ANIMATING: this.#updateAnimating(dt); break;
      }
      if (this.queue.length) this.#updateQueue(dt);
      if (this.combat && PLAY_STATES.has(this.state) && this.state !== S.EXPLORE) this.hud.updateCombat(this.combat);
    }
    this.scene.update(dt, frozen);
    if (this.fps.on) this.#countFrame(start);
  }

  #countFrame(start) {
    const f = this.fps, now = performance.now();
    f.frames++;
    f.work += now - start;
    if (now - f.time >= 500) {
      if (f.time) this.hud.setFps(Math.round((f.frames * 1000) / (now - f.time)), f.work / f.frames);
      f.time = now; f.frames = 0; f.work = 0;
    }
  }
}
