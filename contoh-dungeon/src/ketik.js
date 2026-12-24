// Aturan mengetik dungeon: huruf salah tidak masuk. Kursor diam di tempat dan ketikan berikutnya menimpanya.
import { TypingEngine } from '../../perabot-kombat-3d/src/game/typingEngine.js';

export class TimpaEngine extends TypingEngine {
  type(char, now) {
    const s = this.session, o = this.out;
    let slot = this.lock; if (slot < 0) slot = this.hand.findIndex((w) => w && w[0] === char);
    const i = this.marks.length, ok = slot >= 0 && this.hand[slot][i] === char;
    this.typed++; s.typed++;
    if (ok) { this.correct++; s.correct++; } else { this.typos++; s.typos++; }
    if (slot >= 0) { if (i === 0 && ok) { this.startTime = now; this.typedSinceLock = 0; } this.lock = slot; this.typedSinceLock++; if (ok) this.marks.push(true); }
    o.slot = slot; o.index = slot < 0 ? -1 : i; o.type = !ok ? 'typo' : this.marks.length === this.hand[slot].length ? 'complete' : 'hit';
    return o;
  }
}

/** Untuk rintangan: beberapa teks sekaligus, masing-masing menyimpan kemajuannya. Huruf awal teks lain memindahkan fokus. */
export class KetikBebas {
  constructor() { this.session = { typed: 0, correct: 0, ms: 0 }; this.last = 0; this.out = { type: 'typo', slot: -1, index: -1 }; this.atur([]); }
  atur(teks) { this.teks = teks; this.maju = teks.map(() => 0); this.salah = teks.map(() => 0); this.lock = -1; this.pindah = true; }
  /** Mengganti satu teks tanpa mengganggu yang lain. */
  ganti(i, t) { this.teks[i] = t; this.maju[i] = 0; this.salah[i] = 0; if (this.lock === i) this.lock = -1; }
  type(c, now) {
    const s = this.session, o = this.out, cocok = (i) => this.teks[i] && this.teks[i][this.maju[i]] === c; let i = this.lock;
    if (i < 0 || (!cocok(i) && this.pindah)) { const j = this.teks.findIndex((t, n) => n !== i && cocok(n)); if (j >= 0) i = j; }
    s.typed++; const ok = i >= 0 && cocok(i); if (this.last) s.ms += Math.min(1200, now - this.last); this.last = now;
    if (i >= 0) this.lock = i; o.slot = i; o.index = i < 0 ? -1 : this.maju[i];
    if (!ok) { if (i >= 0) this.salah[i]++; o.type = 'typo'; return o; }
    s.correct++; o.type = ++this.maju[i] === this.teks[i].length ? 'complete' : 'hit'; return o;
  }
  wpm() { return this.session.correct < 8 ? 0 : (this.session.correct / 5) / (this.session.ms / 60000); }
  akurasi() { return this.session.typed ? this.session.correct / this.session.typed * 100 : 100; }
}
