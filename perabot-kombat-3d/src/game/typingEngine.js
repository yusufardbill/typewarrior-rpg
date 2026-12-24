// Logika mengetik murni: tanpa DOM, tanpa Three.js. Waktu selalu dikirim dari luar (ms).

export const MIN_WPM_MS = 350;  // di bawah ini WPM ditampilkan 0
export const MIN_FINAL_MS = 600; // lantai waktu untuk WPM akhir (damage)

/** Empat teks dengan huruf pertama yang semuanya berbeda. `avoid`: hand sebelumnya. */
export function pickUniqueHand(character, rng = Math.random, avoid = null) {
  const pools = character.skills.map((s) => s.words);
  const hand = new Array(pools.length);
  const used = new Set();

  // Backtracking terbatas: tiap slot hanya mencoba isi pool-nya sekali per cabang.
  const place = (slot) => {
    if (slot === pools.length) return true;
    const pool = pools[slot];
    const start = Math.floor(rng() * pool.length) % pool.length;
    // Putaran 0 menghindari teks hand sebelumnya, putaran 1 menerima apa saja.
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < pool.length; i++) {
        const text = pool[(start + i) % pool.length];
        if (used.has(text[0])) continue;
        if ((pass === 0) === Boolean(avoid && avoid[slot] === text)) continue;
        used.add(text[0]);
        hand[slot] = text;
        if (place(slot + 1)) return true;
        used.delete(text[0]);
      }
    }
    return false;
  };

  if (!place(0)) throw new Error(`Bank kata ${character.id} tidak bisa menghasilkan 4 huruf awal unik`);
  return hand;
}

export function accuracyOf(correct, total) {
  return total === 0 ? 100 : Math.min(100, (correct / total) * 100);
}

export function rawWpm(typed, elapsedMs) {
  if (!(elapsedMs >= MIN_WPM_MS)) return 0;
  return Math.round((typed / 5) / (elapsedMs / 60000));
}

export function netWpm(correct, uncorrectedErrors, elapsedMs) {
  if (!(elapsedMs >= MIN_WPM_MS)) return 0;
  return Math.round(Math.max(0, ((correct - uncorrectedErrors) / 5) / (elapsedMs / 60000)));
}

/** Menerjemahkan KeyboardEvent (atau objek serupa) ke aksi combat; null = abaikan. */
export function classifyKey(e) {
  if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing || e.repeat) return null;
  const key = e.key;
  if (key === 'Backspace') return 'backspace';
  if (key === 'Escape') return 'escape';
  if (typeof key !== 'string' || key.length !== 1) return null;
  if (key >= '1' && key <= '4') return key;
  const c = key.toLowerCase();
  return /^[a-z ]$/.test(c) ? c : null;
}

export class TypingEngine {
  constructor() {
    this.session = { typed: 0, correct: 0, typos: 0, skills: 0, perfect: 0, chars: 0, ms: 0, peakWpm: 0 };
    // Objek hasil dipakai ulang: tidak ada alokasi per ketikan.
    this.out = { type: 'ignored', slot: -1, index: -1 };
    this.setHand(['', '', '', '']);
  }

  setHand(hand) {
    this.hand = hand;
    this.lock = -1;
    this.marks = []; // per karakter di buffer: true = benar
    this.errors = 0; // error yang masih ada di buffer
    this.startTime = 0;
    // Dihitung sejak hand muncul sampai satu skill selesai. Melepas lock (Backspace
    // sampai habis / Esc) tidak menghapusnya, jadi typo tidak bisa "dicuci".
    this.typed = 0;
    this.correct = 0;
    this.typos = 0;
    this.typedSinceLock = 0;
  }

  get length() { return this.marks.length; }
  get target() { return this.lock < 0 ? '' : this.hand[this.lock]; }
  get accuracy() { return accuracyOf(this.correct, this.typed); }

  #result(type, slot, index) {
    this.out.type = type; this.out.slot = slot; this.out.index = index;
    return this.out;
  }

  #count(ok) {
    this.typed++; this.session.typed++;
    if (ok) { this.correct++; this.session.correct++; } else { this.typos++; this.session.typos++; }
  }

  /** Satu karakter `a-z` atau spasi. */
  type(char, now) {
    if (this.lock < 0) {
      let slot = -1;
      for (let i = 0; i < this.hand.length; i++) if (this.hand[i][0] === char) { slot = i; break; }
      if (slot < 0) {
        this.#count(false);
        return this.#result('typo', -1, -1);
      }
      this.lock = slot;
    }
    const target = this.hand[this.lock];
    const index = this.marks.length;
    if (index === 0) { this.startTime = now; this.typedSinceLock = 0; }
    this.typedSinceLock++;
    // Buffer penuh tapi masih ada error: ketikan ekstra tetap typo, tidak ditampung.
    if (index >= target.length) {
      this.#count(false);
      return this.#result('typo', this.lock, -1);
    }
    const ok = target[index] === char;
    this.#count(ok);
    this.marks.push(ok);
    if (!ok) this.errors++;
    const done = ok && this.errors === 0 && this.marks.length === target.length;
    return this.#result(done ? 'complete' : ok ? 'hit' : 'typo', this.lock, index);
  }

  backspace() {
    if (this.marks.length === 0) {
      // Melepas quick-lock yang belum diketik.
      if (this.lock < 0) return this.#result('ignored', -1, -1);
      const slot = this.lock;
      this.lock = -1;
      return this.#result('unlock', slot, -1);
    }
    if (!this.marks.pop()) this.errors--;
    const slot = this.lock, index = this.marks.length;
    if (index === 0) {
      this.lock = -1;
      return this.#result('unlock', slot, 0);
    }
    return this.#result('back', slot, index);
  }

  quickLock(slot) {
    if (this.marks.length > 0 || slot < 0 || slot >= this.hand.length) return this.#result('ignored', -1, -1);
    this.lock = slot;
    return this.#result('lock', slot, -1);
  }

  /** Esc: true bila ada progres yang dibatalkan. */
  cancel() {
    if (this.marks.length === 0) return false;
    this.lock = -1;
    this.marks.length = 0;
    this.errors = 0;
    return true;
  }

  elapsed(now) { return this.marks.length === 0 ? 0 : Math.max(0, now - this.startTime); }
  liveNet(now) { return netWpm(this.marks.length - this.errors, this.errors, this.elapsed(now)); }
  liveRaw(now) { return rawWpm(this.typedSinceLock, this.elapsed(now)); }

  /** Dipanggil sekali setelah 'complete': hasil untuk damage + catatan sesi. */
  finish(now) {
    const realMs = this.elapsed(now), ms = Math.max(realMs, MIN_FINAL_MS);
    const chars = this.target.length;
    const result = {
      slot: this.lock,
      text: this.target,
      netWpm: netWpm(chars, 0, ms),
      accuracy: this.accuracy,
      typos: this.typos,
      ms,
    };
    const s = this.session;
    s.skills++;
    s.chars += chars;
    s.ms += ms;
    if (result.accuracy === 100) s.perfect++;
    if (result.netWpm > s.peakWpm) s.peakWpm = result.netWpm;
    return result;
  }

  sessionAccuracy() { return accuracyOf(this.session.correct, this.session.typed); }
  sessionAvgWpm() { return this.session.ms ? Math.round((this.session.chars / 5) / (this.session.ms / 60000)) : 0; }
}
