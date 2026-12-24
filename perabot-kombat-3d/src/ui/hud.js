// Semua DOM. Node dibuat sekali; ketikan hanya mengubah class satu <span> dan transform caret.
import { CHARACTERS, SLOT_RULES, attackRating, textDifficulty } from '../data/characters.js';
import { S } from '../game/state.js';

const POPUPS = 10;
const $ = (root, sel) => root.querySelector(sel);

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

// Menulis teks hanya saat berubah.
function put(node, value) {
  if (node._v !== value) { node._v = value; node.textContent = value; }
}
function scaleX(node, v) {
  const r = Math.round(v * 500) / 500;
  if (node._s !== r) { node._s = r; node.style.transform = `scaleX(${r})`; }
}
function flag(node, cls, on) {
  const key = `_c_${cls}`;
  if (node[key] !== on) { node[key] = on; node.classList.toggle(cls, on); }
}

export const formatTime = (ms) => {
  const s = Math.max(0, ms) / 1000, m = Math.floor(s / 60);
  return `${m}:${(s - m * 60).toFixed(1).padStart(4, '0')}`;
};

const ENEMY_STATUS = [['burn', 'Burn'], ['freeze', 'Freeze'], ['stun', 'Stun'], ['slow', 'Slow'], ['armorBreak', 'Armor Break']];
const PLAYER_STATUS = [['haste', 'Haste'], ['reflect', 'Reflect'], ['defBuff', 'DEF Naik'], ['powerCharges', 'Panas'], ['busa', 'Busa Licin']];

const TEMPLATE = `
<div class="corner">
  <div class="fps" data-el="fps" hidden><span data-el="fpsText"></span><button type="button" data-act="shadow" data-el="shadowBtn">Shadow: On</button></div>
  <button type="button" class="chip" data-act="sfx" data-el="sfx" aria-pressed="false"></button>
  <button type="button" class="chip" data-act="bgm" data-el="bgm" aria-pressed="false"></button>
  <button type="button" class="chip" data-act="pause" data-el="pauseBtn">Jeda</button>
</div>

<section class="screen menu" data-screen="MENU">
  <div class="menu-inner">
    <p class="place">Level 1. Dapur Tengah Malam</p>
    <h1>Perabot<br>Kombat <em>3D</em></h1>
    <p class="lede">Lampu mati, penghuni rumah tidur. Kecoa pakai sepatu baru dan blender mulai marah. Pilih perabot, lalu ketik sekencang mungkin.</p>
    <button type="button" class="primary" data-act="start">MULAI</button>
    <dl class="keys">
      <div><dt>W A S D</dt><dd>Jalan</dd></div>
      <div><dt>Ketik</dt><dd>Serang</dd></div>
      <div><dt>Esc</dt><dd>Jeda / batal ketik</dd></div>
      <div><dt>F3</dt><dd>FPS</dd></div>
    </dl>
  </div>
</section>

<section class="screen select" data-screen="SELECT">
  <div class="roster" data-el="roster" role="listbox" aria-label="Pilih perabot"></div>
  <div class="sheet" data-el="sheet">
    <p class="arch" data-el="arch"></p>
    <h2 data-el="cname"></h2>
    <p class="quote" data-el="quote"></p>
    <div class="stats" data-el="stats"></div>
    <ol class="skills" data-el="skills"></ol>
    <p class="record" data-el="record"></p>
    <div class="row"><button type="button" class="primary" data-act="fight">Bertarung</button><button type="button" data-act="menu">Kembali</button></div>
    <p class="hint">Panah kiri/kanan memilih, Enter mulai</p>
  </div>
</section>

<section class="layer explore" data-screen="EXPLORE">
  <div class="quest"><svg viewBox="0 0 24 24" data-el="needle" aria-hidden="true"><path d="M12 2 19 21 12 17 5 21Z"/></svg><div><b data-el="questName"></b><span data-el="questDist"></span></div></div>
  <div class="self"><div class="bar hp"><i data-el="exHp"></i></div><span data-el="exHpText"></span></div>
  <p class="prompt" data-el="prompt" hidden>Tekan E untuk menantang</p>
</section>

<section class="layer combat" data-screen="COMBAT">
  <div class="foe">
    <div class="line"><span class="tag" data-el="foeTag"></span><b data-el="foeName"></b><span class="num" data-el="foeHpText"></span></div>
    <div class="bar hp foe-hp"><i data-el="foeHp"></i></div>
    <div class="bar timer" data-el="timerBar"><i data-el="timer"></i></div>
    <div class="status" data-el="foeStatus"></div>
  </div>
  <div class="me">
    <div class="line"><b data-el="meName"></b><span class="num" data-el="meHpText"></span></div>
    <div class="bar hp"><i data-el="meHp"></i></div>
    <div class="bar shield"><i data-el="meShield"></i></div>
    <div class="status" data-el="meStatus"></div>
  </div>
  <div class="dock">
    <div class="telemetry"><span><b data-el="wpm">0</b> WPM</span><span><b data-el="acc">100</b>% AKURASI</span><span><b data-el="combo">0</b> COMBO</span><span data-el="stackWrap"><b data-el="stack">0</b> <span data-el="stackName"></span></span><span class="badge" data-el="badge"></span></div>
    <div class="hand" data-el="hand"></div>
  </div>
</section>

<div class="popups" data-el="popups" aria-hidden="true"></div>
<div class="bubbles" data-el="bubbles" aria-hidden="true"></div>
<div class="banner" data-el="banner" role="status"><b></b><span></span></div>

<section class="screen end" data-screen="END">
  <div class="card">
    <h2 data-el="endTitle"></h2>
    <p data-el="endText"></p>
    <dl data-el="endStats"></dl>
    <p class="newrec" data-el="endRecord"></p>
    <div class="row"><button type="button" class="primary" data-act="again" data-el="againBtn"></button><button type="button" data-act="swap">Ganti Perabot</button></div>
  </div>
</section>

<section class="screen paused" data-screen="PAUSED">
  <div class="card">
    <h2>Jeda</h2>
    <p>Waktu, musuh, dan WPM berhenti dulu.</p>
    <div class="col"><button type="button" class="primary" data-act="resume">Lanjut</button><button type="button" data-act="again">Ulangi Level</button><button type="button" data-act="swap">Ganti Perabot</button><button type="button" data-act="menu">Menu Utama</button></div>
  </div>
</section>`;

export class Hud {
  /** on(action, value): start, fight, select, hover, pick, pause, resume, again, swap, menu, sfx, bgm, shadow */
  constructor(root, on) {
    this.root = root;
    this.on = on;
    root.innerHTML = TEMPLATE;
    this.el = {};
    for (const n of root.querySelectorAll('[data-el]')) this.el[n.dataset.el] = n;
    this.screens = [...root.querySelectorAll('[data-screen]')];
    this.cards = [];
    this.locked = -2;
    this.xy = { x: 0, y: 0 };

    root.addEventListener('click', (e) => {
      const b = e.target.closest('[data-act]');
      if (!b) return;
      b.blur(); // Spasi/Enter berikutnya milik game, bukan tombol
      on(b.dataset.act, b.dataset.val);
    });
    root.addEventListener('pointerover', (e) => {
      const b = e.target.closest('button');
      if (b && !b.contains(e.relatedTarget)) on('hover');
    });

    this.#buildRoster();
    this.#buildStatus(this.el.foeStatus, ENEMY_STATUS);
    this.#buildStatus(this.el.meStatus, PLAYER_STATUS);
    this.#buildHand();
    this.popups = Array.from({ length: POPUPS }, () => { const n = el('span', 'pop'); this.el.popups.append(n); return n; });
    this.popIndex = 0;
    for (let i = 0; i < 9; i++) { const b = el('i'); b.style.cssText = `left:${8 + i * 10.5}%;width:${26 + (i * 17) % 40}px;height:${26 + (i * 17) % 40}px;animation-delay:${-(i * 0.37) % 2}s`; this.el.bubbles.append(b); }
  }

  // ---------- pembuatan ----------

  #buildRoster() {
    this.rosterButtons = CHARACTERS.map((c, i) => {
      const b = el('button', 'pick');
      b.type = 'button';
      b.dataset.act = 'pick'; b.dataset.val = i;
      b.setAttribute('role', 'option');
      b.style.setProperty('--c', c.color);
      b.append(el('b', '', c.name), el('small', '', c.archetype));
      this.el.roster.append(b);
      return b;
    });
    this.stats = ['HP', 'Serangan', 'Pertahanan', 'Kesulitan Teks'].map((label) => {
      const row = el('div', 'stat'), bar = el('div', 'bar'), fill = el('i'), value = el('span', 'num');
      bar.append(fill); row.append(el('span', '', label), bar, value); this.el.stats.append(row);
      return { fill, value };
    });
    this.skillRows = SLOT_RULES.map((rule) => {
      const li = el('li'), name = el('b'), desc = el('span');
      li.append(el('small', '', rule.label), name, desc); this.el.skills.append(li);
      return { name, desc };
    });
  }

  #buildStatus(host, list) {
    host._chips = list.map(([key, label]) => {
      const n = el('span', `st ${key}`), t = el('b');
      n.append(`${label} `, t); n.hidden = true; host.append(n);
      return { key, n, t, on: false };
    });
  }

  #buildHand() {
    SLOT_RULES.forEach((rule, i) => {
      const card = el('div', 'skill'), head = el('div', 'head'), name = el('b'), fx = el('p', 'fx');
      const word = el('div', 'word'), caret = el('i', 'caret'), chars = el('span', 'chars');
      head.append(el('kbd', '', String(i + 1)), name, el('small', '', rule.label));
      word.append(caret, chars); card.append(head, word, fx); this.el.hand.append(card);
      this.cards.push({ card, name, fx, caret, chars, spans: [] });
    });
  }

  // ---------- layar ----------

  showState(state) {
    const key = state === S.ANIMATING ? S.COMBAT : state === S.VICTORY || state === S.GAME_OVER ? 'END' : state;
    this.root.dataset.state = state;
    for (const s of this.screens) {
      const on = s.dataset.screen === key;
      s.classList.toggle('on', on);
      s.inert = !on;
    }
    this.el.pauseBtn.hidden = ![S.EXPLORE, S.COMBAT_INTRO, S.COMBAT, S.ANIMATING].includes(state);
    if (key !== S.COMBAT) this.el.bubbles.classList.remove('on');
  }

  setMutes(sfx, bgm) {
    this.el.sfx.textContent = sfx ? 'SFX mati' : 'SFX nyala';
    this.el.bgm.textContent = bgm ? 'BGM mati' : 'BGM nyala';
    this.el.sfx.setAttribute('aria-pressed', String(sfx));
    this.el.bgm.setAttribute('aria-pressed', String(bgm));
  }

  showCharacter(index, record) {
    const c = CHARACTERS[index], e = this.el;
    this.rosterButtons.forEach((b, i) => { b.classList.toggle('on', i === index); b.setAttribute('aria-selected', String(i === index)); });
    this.rosterButtons[index].scrollIntoView({ block: 'nearest', inline: 'nearest' });
    this.root.style.setProperty('--hero', c.color);
    e.arch.textContent = c.archetype;
    e.cname.textContent = c.title;
    e.quote.textContent = c.quote;
    const atk = attackRating(c), diff = textDifficulty(c);
    [[c.hp / 165, c.hp], [atk, Math.round(atk * 100)], [c.def / 0.28, `${Math.round(c.def * 100)}%`], [diff, Math.round(diff * 100)]]
      .forEach(([v, text], i) => { this.stats[i].fill.style.transform = `scaleX(${v})`; this.stats[i].value.textContent = text; });
    c.skills.forEach((s, i) => { this.skillRows[i].name.textContent = s.name; this.skillRows[i].desc.textContent = s.desc; });
    e.record.textContent = record
      ? `Rekor: ${record.avgWpm} WPM, ${record.accuracy.toFixed(1)}%, ${formatTime(record.timeMs)}, skor ${record.score.toLocaleString('id-ID')}`
      : 'Belum pernah menang dengan perabot ini.';
  }

  // ---------- eksplorasi ----------

  updateExplore(name, dist, angle, hp, maxHp, near) {
    const e = this.el;
    put(e.questName, name);
    put(e.questDist, `${Math.round(dist)} langkah lagi`);
    const a = Math.round((angle * 180) / Math.PI);
    if (e.needle._a !== a) { e.needle._a = a; e.needle.style.transform = `rotate(${a}deg)`; }
    scaleX(e.exHp, hp / maxHp);
    put(e.exHpText, `${hp} / ${maxHp} HP`);
    if (e.prompt.hidden === near) e.prompt.hidden = !near;
  }

  // ---------- combat ----------

  startCombat(char, enemy) {
    const e = this.el;
    put(e.foeName, enemy.name); put(e.foeTag, enemy.tag ?? ''); put(e.meName, char.name);
    e.foeTag.hidden = !enemy.tag;
    e.stackWrap.hidden = !char.stack;
    if (char.stack) put(e.stackName, char.stack.name.toUpperCase());
    char.skills.forEach((s, i) => { this.cards[i].name.textContent = s.name; this.cards[i].fx.textContent = s.desc; });
    this.setTelemetry(0, 100);
    this.badge('');
  }

  /** Satu-satunya tempat <span> per karakter dibuat. */
  setHand(hand) {
    hand.forEach((text, i) => {
      const c = this.cards[i];
      c.spans = [...text].map((ch) => el('span', ch === ' ' ? 'sp' : '', ch === ' ' ? '\u00a0' : ch));
      c.chars.replaceChildren(...c.spans);
      this.#caret(i, 0);
    });
    this.locked = -2;
    this.setLock(-1);
  }

  #caret(slot, index) { this.cards[slot].caret.style.transform = `translateX(${index}ch)`; }

  setLock(slot) {
    if (this.locked === slot) return;
    this.locked = slot;
    for (let i = 0; i < 4; i++) {
      this.cards[i].card.classList.toggle('lock', i === slot);
      this.cards[i].card.classList.toggle('dim', slot >= 0 && i !== slot);
    }
  }

  typeChar(slot, index, ok) {
    this.cards[slot].spans[index].classList.add(ok ? 'ok' : 'bad');
    this.#caret(slot, index + 1);
  }

  eraseChar(slot, index) {
    this.cards[slot].spans[index].classList.remove('ok', 'bad');
    this.#caret(slot, index);
  }

  clearSlot(slot) {
    for (const s of this.cards[slot].spans) s.classList.remove('ok', 'bad');
    this.#caret(slot, 0);
  }

  typoShake() {
    this.el.hand.animate(
      [{ transform: 'translateX(0)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(0)' }],
      { duration: 130 },
    );
    this.el.hand.classList.add('typo');
    clearTimeout(this.typoTimer);
    this.typoTimer = setTimeout(() => this.el.hand.classList.remove('typo'), 160);
  }

  setTelemetry(wpm, acc) {
    put(this.el.wpm, String(wpm));
    put(this.el.acc, acc === 100 ? '100' : acc.toFixed(1));
  }

  badge(text, cls = '') {
    const b = this.el.badge;
    b.textContent = text;
    b.className = `badge ${cls}`;
    if (text) b.animate([{ transform: 'scale(1.5)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: 0.25 }, { transform: 'scale(1)', opacity: 1, offset: 0.75 }, { transform: 'scale(1)', opacity: 0 }], { duration: 1500, fill: 'forwards' });
  }

  updateCombat(combat) {
    const { player: p, enemy: n } = combat, e = this.el;
    scaleX(e.foeHp, n.hp / n.maxHp);
    put(e.foeHpText, `${n.hp} / ${n.maxHp}`);
    scaleX(e.meHp, p.hp / p.maxHp);
    put(e.meHpText, p.shield > 0 ? `${p.hp} / ${p.maxHp} +${p.shield}` : `${p.hp} / ${p.maxHp}`);
    scaleX(e.meShield, Math.min(1, p.shield / 100));
    put(e.combo, String(p.combo));
    put(e.stack, String(p.stacks));
    const f = Math.min(1, n.timer / n.interval);
    scaleX(e.timer, f);
    flag(e.timerBar, 'warn', f >= 0.5 && f < 0.75);
    flag(e.timerBar, 'danger', f >= 0.75);
    flag(e.timerBar, 'held', n.st.freeze > 0 || n.st.stun > 0);
    this.#status(e.foeStatus, n.st);
    this.#status(e.meStatus, p.st);
    flag(e.bubbles, 'on', p.st.busa > 0);
  }

  #status(host, st) {
    for (let i = 0; i < host._chips.length; i++) {
      const c = host._chips[i], v = st[c.key], on = v > 0;
      if (c.on !== on) { c.on = on; c.n.hidden = !on; }
      if (on) put(c.t, c.key === 'powerCharges' ? `×${v}` : `${Math.ceil(v)}s`);
    }
  }

  // ---------- efek ----------

  popup(x, y, text, cls = '') {
    const n = this.popups[this.popIndex];
    this.popIndex = (this.popIndex + 1) % POPUPS;
    n.textContent = text;
    n.className = `pop ${cls}`;
    const drift = (Math.random() - 0.5) * 80, at = (dy, s) => `translate(${x + drift * (dy / 90)}px, ${y - dy}px) translate(-50%, -50%) scale(${s})`;
    n.getAnimations().forEach((a) => a.cancel());
    n.animate([{ transform: at(0, 0.5), opacity: 0 }, { transform: at(26, 1.25), opacity: 1, offset: 0.16 }, { transform: at(50, 1), opacity: 1, offset: 0.65 }, { transform: at(90, 0.9), opacity: 0 }], { duration: 950, easing: 'ease-out', fill: 'forwards' });
  }

  banner(title, sub = '', cls = '', ms = 1500) {
    const b = this.el.banner;
    b.firstElementChild.textContent = title;
    b.lastElementChild.textContent = sub;
    b.className = `banner ${cls}`;
    b.getAnimations().forEach((a) => a.cancel());
    b.animate([{ transform: 'translate(-50%, 0) scaleX(.7)', opacity: 0 }, { transform: 'translate(-50%, 0) scaleX(1)', opacity: 1, offset: 0.12 }, { transform: 'translate(-50%, 0) scaleX(1)', opacity: 1, offset: 0.82 }, { transform: 'translate(-50%, -10px) scaleX(1)', opacity: 0 }], { duration: ms, easing: 'ease-out', fill: 'forwards' });
  }

  showEnd({ title, text, stats, record, again, win }) {
    const e = this.el;
    e.endTitle.textContent = title;
    e.endTitle.className = win ? 'win' : 'lose';
    e.endText.textContent = text;
    e.endStats.replaceChildren(...stats.map(([k, v]) => { const d = el('div'); d.append(el('dt', '', k), el('dd', '', v)); return d; }));
    e.endRecord.textContent = record;
    e.endRecord.hidden = !record;
    e.againBtn.textContent = again;
  }

  toggleFps() { this.el.fps.hidden = !this.el.fps.hidden; return !this.el.fps.hidden; }
  setFps(fps, ms) { put(this.el.fpsText, `${fps} FPS  ${ms.toFixed(1)} ms`); }
  setShadow(on) { this.el.shadowBtn.textContent = `Shadow: ${on ? 'On' : 'Off'}`; }
}
