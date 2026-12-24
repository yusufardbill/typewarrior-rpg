// Semua suara disintesis dengan Web Audio API. Tidak ada file audio.
//
// Graph: sfxGain + bgmGain -> masterGain -> DynamicsCompressor -> destination
// Noise buffer dibuat dua kali saja (init) lalu dipakai ulang.
// Semua play*() aman dipanggil kapan pun: no-op bila context belum ada,
// suspended, atau SFX di-mute.
import { loadFlag, saveFlag } from './storage.js';

const SFX_VOL = 0.75, BGM_VOL = 0.22;
// Headroom sebelum compressor: tumpukan suara duel terpadat (diukur: puncak ~0.7) tetap di bawah 0 dBFS.
const MASTER_VOL = 0.6;
const MAX_VOICES = 72;
const midi = (n) => 440 * 2 ** ((n - 69) / 12);
const rand = (a, b) => a + Math.random() * (b - a);

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.sfxMuted = loadFlag('pk3d_mute_sfx');
    this.bgmMuted = loadFlag('pk3d_mute_bgm');
    this.voices = 0;
    this.paused = false;
    this.bgmMode = 'menu';
    this.step = 0;
    this.nextNote = 0;
    this.timer = null;
  }

  // ---------- siklus hidup ----------

  /** Panggil dari user gesture pertama. Aman dipanggil berulang dan di Node. */
  init() {
    if (this.ctx) return this.resume();
    const AC = globalThis.window?.AudioContext ?? globalThis.window?.webkitAudioContext;
    if (!AC) return Promise.resolve(false);
    try {
      const ctx = this.ctx = new AC({ latencyHint: 'interactive' });
      this.compressor = ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -14;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 6;
      this.compressor.attack.value = 0.003;
      this.compressor.release.value = 0.15;
      this.master = ctx.createGain();
      this.master.gain.value = MASTER_VOL;
      this.sfxGain = ctx.createGain();
      this.bgmGain = ctx.createGain();
      this.sfxGain.gain.value = this.sfxMuted ? 0 : SFX_VOL;
      this.bgmGain.gain.value = this.bgmMuted ? 0 : BGM_VOL;
      this.sfxGain.connect(this.master);
      this.bgmGain.connect(this.master);
      this.master.connect(this.compressor);
      this.compressor.connect(ctx.destination);
      this.#makeNoise();
    } catch {
      this.ctx = null;
      return Promise.resolve(false);
    }
    return this.resume();
  }

  #makeNoise() {
    const { ctx } = this, n = ctx.sampleRate;
    this.white = ctx.createBuffer(1, n, n);
    this.pink = ctx.createBuffer(1, n, n);
    const w = this.white.getChannelData(0), p = this.pink.getChannelData(0);
    let low = 0;
    for (let i = 0; i < n; i++) {
      w[i] = Math.random() * 2 - 1;
      low = low * 0.94 + w[i] * 0.06;
      p[i] = low * 3.4;
    }
  }

  resume() {
    if (!this.ctx || this.paused) return Promise.resolve(false);
    this.#startScheduler();
    return this.ctx.resume().then(() => true, () => false);
  }

  /** PAUSED atau tab disembunyikan: bekukan jam audio dan scheduler BGM. */
  setPaused(on) {
    if (this.paused === on) return;
    this.paused = on;
    if (!this.ctx) return;
    if (on) {
      this.#stopScheduler();
      this.ctx.suspend().catch(() => {});
    } else this.resume();
  }

  dispose() {
    this.#stopScheduler();
    this.ctx?.close().catch(() => {});
    this.ctx = null;
  }

  toggleSfxMute() {
    this.sfxMuted = !this.sfxMuted;
    saveFlag('pk3d_mute_sfx', this.sfxMuted);
    if (this.ctx) this.sfxGain.gain.value = this.sfxMuted ? 0 : SFX_VOL;
    return this.sfxMuted;
  }

  toggleBgmMute() {
    this.bgmMuted = !this.bgmMuted;
    saveFlag('pk3d_mute_bgm', this.bgmMuted);
    if (this.ctx) {
      const g = this.bgmGain.gain;
      g.cancelScheduledValues(0);
      g.value = this.bgmMuted ? 0 : BGM_VOL;
    }
    return this.bgmMuted;
  }

  get canSfx() {
    return this.ctx !== null && this.ctx.state === 'running' && !this.sfxMuted && this.voices < MAX_VOICES;
  }

  // ---------- pembangun suara ----------

  // Menjadwalkan start/stop dan memutus semua node saat selesai.
  #run(source, nodes, t, dur) {
    this.voices++;
    source.onended = () => {
      this.voices--;
      source.disconnect();
      for (const n of nodes) n.disconnect();
    };
    source.start(t);
    source.stop(t + dur + 0.03);
  }

  #envelope(t, dur, vol, attack) {
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, attack + 0.01));
    return g;
  }

  // f: Hz, atau daftar Hz yang disapu berurutan sepanjang dur.
  #tone(f, dur, vol, { type = 'sine', at = 0, attack = 0.004, lp = 0, out = this.sfxGain, abs = 0, lfo = 0, lfoDepth = 0 } = {}) {
    const { ctx } = this, t = (abs || ctx.currentTime) + at;
    const osc = ctx.createOscillator();
    osc.type = type;
    if (typeof f === 'number') osc.frequency.setValueAtTime(f, t);
    else {
      osc.frequency.setValueAtTime(f[0], t);
      for (let i = 1; i < f.length; i++) osc.frequency.exponentialRampToValueAtTime(f[i], t + (dur * i) / (f.length - 1));
    }
    const env = this.#envelope(t, dur, vol, attack), nodes = [env];
    let head = osc;
    if (lp) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = lp;
      head.connect(filter);
      nodes.push(filter);
      head = filter;
    }
    if (lfo) this.#lfo(osc.frequency, lfo, lfoDepth, t, dur);
    head.connect(env);
    env.connect(out);
    this.#run(osc, nodes, t, dur);
  }

  #noise(filterType, f, dur, vol, { at = 0, attack = 0.002, q = 1, pink = false, out = this.sfxGain, abs = 0, lfo = 0, lfoDepth = 0 } = {}) {
    const { ctx } = this, t = (abs || ctx.currentTime) + at;
    const src = ctx.createBufferSource();
    src.buffer = pink ? this.pink : this.white;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.value = q;
    if (typeof f === 'number') filter.frequency.setValueAtTime(f, t);
    else {
      filter.frequency.setValueAtTime(f[0], t);
      for (let i = 1; i < f.length; i++) filter.frequency.exponentialRampToValueAtTime(f[i], t + (dur * i) / (f.length - 1));
    }
    const env = this.#envelope(t, dur, vol, attack);
    src.connect(filter);
    filter.connect(env);
    env.connect(out);
    if (lfo) this.#lfo(filter.frequency, lfo, lfoDepth, t, dur);
    this.#run(src, [filter, env], t, dur);
  }

  // rate: Hz, atau [awal, akhir]
  #lfo(param, rate, depth, t, dur) {
    const osc = this.ctx.createOscillator(), g = this.ctx.createGain();
    if (typeof rate === 'number') osc.frequency.value = rate;
    else {
      osc.frequency.setValueAtTime(rate[0], t);
      osc.frequency.exponentialRampToValueAtTime(rate[1], t + dur);
    }
    g.gain.value = depth;
    osc.connect(g);
    g.connect(param);
    this.#run(osc, [g], t, dur);
  }

  // Dipakai tabel signature di bawah kelas.
  tone(...a) { if (this.canSfx) this.#tone(...a); }
  noise(...a) { if (this.canSfx) this.#noise(...a); }

  // ---------- mengetik ----------

  playKeyHit() {
    if (!this.canSfx) return;
    const v = rand(0.94, 1.06);
    this.#tone([210 * v, 90 * v], 0.045, 0.34, { type: 'triangle', attack: 0.001 });
    this.#noise('bandpass', 2400 * v, 0.018, 0.2, { q: 1.4, attack: 0.001 });
  }

  playKeyTypo() {
    if (!this.canSfx) return;
    this.#tone([140, 120], 0.07, 0.17, { type: 'square', lp: 500, attack: 0.002 });
  }

  playKeyBackspace() { this.tone(130, 0.025, 0.24, { type: 'triangle', attack: 0.001 }); }
  playKeyCancel() { this.tone([320, 160], 0.06, 0.2, { attack: 0.006 }); }
  playUiHover() { this.tone([520, 560], 0.05, 0.1, { attack: 0.005 }); }
  playUiConfirm() {
    this.tone(midi(72), 0.12, 0.17, { type: 'triangle' });
    this.tone(midi(79), 0.2, 0.17, { type: 'triangle', at: 0.08 });
  }

  // ---------- eksplorasi ----------

  /** weight 0 (ringan) .. 1 (berat) */
  playFootstep(weight = 0.5) {
    if (!this.canSfx) return;
    this.#noise('bandpass', (900 - 300 * weight) * rand(0.95, 1.05), 0.05, 0.09 + weight * 0.05, { q: 2.2 });
    if (weight > 0.6) this.#tone([95, 55], 0.07, 0.09 * weight);
  }

  playPickup() {
    [72, 76, 79].forEach((n, i) => this.tone(midi(n), 0.16, 0.18, { type: 'triangle', at: i * 0.075 }));
  }

  playCombatIntro() {
    this.tone([120, 38], 0.45, 0.6, { attack: 0.003 });
    this.noise('bandpass', [260, 3400], 0.42, 0.18, { q: 2, attack: 0.18 });
  }

  // ---------- dampak dan status ----------

  playImpact(power = 0.5, at = 0) {
    this.tone([150 - power * 40, 45], 0.14 + power * 0.1, 0.34 + power * 0.2, { at });
    this.noise('lowpass', 1200, 0.07, 0.16 + power * 0.1, { at });
  }
  playCrit() {
    this.tone(midi(84), 0.5, 0.15);
    this.tone(midi(84) * 2.01, 0.35, 0.07);
    this.tone(midi(91), 0.4, 0.06, { at: 0.03 });
  }
  playPerfect() {
    [88, 91, 96].forEach((n, i) => this.tone(midi(n), 0.16, 0.075, { at: 0.05 + i * 0.05 }));
  }
  playStatus(id) {
    if (!this.canSfx) return;
    switch (id) {
      case 'burn': this.#noise('highpass', 3000, 0.16, 0.08); break;
      case 'freeze': [1800, 2150, 2400].forEach((f, i) => this.#tone(f, 0.32, 0.055, { at: i * 0.045 })); break;
      case 'stun': this.#tone([300, 150], 0.13, 0.26, { type: 'triangle' }); break;
      case 'slow': this.#tone([420, 200], 0.24, 0.1); break;
      case 'pushback': this.#noise('bandpass', [1800, 400], 0.2, 0.12, { attack: 0.02 }); break;
      case 'armorBreak':
        this.#noise('highpass', 1800, 0.05, 0.34, { attack: 0.001 });
        this.#noise('bandpass', 900, 0.12, 0.2, { at: 0.03, q: 3 });
        break;
      case 'shield': this.#tone(980, 0.22, 0.12, { lp: 1600 }); this.#tone(1470, 0.16, 0.05); break;
      case 'reflect': this.#tone([180, 720], 0.24, 0.2, { type: 'triangle', lfo: 26, lfoDepth: 40 }); break;
      case 'heal': [60, 64, 67, 72].forEach((n, i) => this.#tone(midi(n), 0.42, 0.075, { type: 'triangle', at: i * 0.05, attack: 0.05 })); break;
      case 'buff': this.#tone([330, 660], 0.22, 0.13, { type: 'triangle', attack: 0.02 }); break;
      case 'recoil': this.#noise('highpass', 2600, 0.12, 0.16); this.#tone([700, 260], 0.16, 0.12, { type: 'triangle' }); break;
    }
  }

  playTimerWarning() { this.tone([1050, 820], 0.035, 0.1, { type: 'triangle', attack: 0.001 }); }

  playVictory() {
    this.duck();
    [60, 64, 67, 72, 76, 79].forEach((n, i) => {
      const last = i === 5, at = i * 0.12;
      this.tone(midi(n), last ? 0.95 : 0.26, 0.2, { type: 'triangle', at });
      this.tone(midi(n + 12), last ? 0.8 : 0.2, 0.06, { at });
      if (last) { this.tone(midi(72), 0.95, 0.11, { type: 'triangle', at }); this.tone(midi(64), 0.95, 0.11, { type: 'triangle', at }); }
    });
  }

  playGameOver() {
    this.duck();
    [67, 63, 60].forEach((n, i) => this.tone(midi(n), 0.26, 0.2, { type: 'triangle', at: i * 0.24, lp: 1400 }));
    this.tone([midi(55), midi(43)], 0.85, 0.22, { type: 'sawtooth', at: 0.74, lp: 700, lfo: 7, lfoDepth: 9 });
  }

  playPhase2() {
    this.duck();
    this.tone([520, 880, 520, 880, 520], 0.8, 0.12, { type: 'square', lp: 1800 });
    ENEMY_SIGNATURES.blender(this, null, 2);
  }

  playEnemyDefeated() {
    this.noise('lowpass', [2400, 240], 0.5, 0.3, { pink: true });
    [67, 71, 74, 79].forEach((n, i) => this.tone(midi(n), 0.2, 0.12, { type: 'triangle', at: 0.08 + i * 0.07 }));
  }

  /** Suara khas perabot. hits > 1: denting bertingkat 80 ms dengan nada naik. */
  playSignature(charId, slot, hits = 1) {
    if (!this.canSfx) return;
    for (let i = 0; i < hits; i++) SIGNATURES[charId]?.(this, slot, i, i * 0.08);
  }

  playEnemyAttack(enemyId, special, phase = 1) {
    if (this.canSfx) ENEMY_SIGNATURES[enemyId]?.(this, special, phase);
  }

  // ---------- BGM ----------

  /** 'menu' | 'explore' | 'combat' | 'boss' | 'boss2' */
  setBgm(mode) {
    if (!BGM[mode] || this.bgmMode === mode) return;
    const lift = BGM[mode].tense !== BGM[this.bgmMode].tense;
    this.bgmMode = mode;
    // Ganti di ketukan berikutnya; ganti suasana memulai progresi dari awal.
    this.step = lift ? 0 : Math.ceil(this.step / 4) * 4;
  }

  duck() {
    if (!this.ctx || this.bgmMuted || this.ctx.state !== 'running') return;
    const g = this.bgmGain.gain, t = this.ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setValueAtTime(BGM_VOL, t);
    g.linearRampToValueAtTime(BGM_VOL * 0.6, t + 0.04);
    g.setValueAtTime(BGM_VOL * 0.6, t + 0.45);
    g.linearRampToValueAtTime(BGM_VOL, t + 0.8);
  }

  #startScheduler() {
    if (this.timer !== null) return;
    this.timer = setInterval(() => this.#schedule(), 100);
  }

  #stopScheduler() {
    clearInterval(this.timer);
    this.timer = null;
  }

  // Lookahead: menjadwalkan semua 1/16 yang jatuh sebelum currentTime + 0.15 s.
  #schedule() {
    const { ctx } = this;
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    if (this.nextNote < now) this.nextNote = now + 0.05;
    while (this.nextNote < now + 0.15) {
      if (!this.bgmMuted) this.#playStep(this.nextNote);
      this.nextNote += 60 / BGM[this.bgmMode].bpm / 4;
      this.step++;
    }
  }

  #playStep(t) {
    const m = BGM[this.bgmMode], out = this.bgmGain;
    const bar = Math.floor(this.step / 16) % m.chords.length, s = this.step % 16;
    const chord = m.chords[bar], beat = 60 / m.bpm;
    const at = { abs: t, out };

    if (!m.tense) {
      // Rhodes lembut: akor di ketukan 1, sentuhan kecil di 2-dan.
      if (s === 0) for (let i = 0; i < chord.length; i++) this.#tone(midi(chord[i]), beat * 3.4, 0.2, { ...at, at: i * 0.012, type: 'triangle', lp: 900, attack: 0.02 });
      if (s === 10) for (let i = 1; i < chord.length; i++) this.#tone(midi(chord[i]), beat * 0.9, 0.11, { ...at, type: 'triangle', lp: 900, attack: 0.015 });
      const lead = m.lead[(bar * 4 + (s >> 2)) % m.lead.length];
      if (s % 4 === 2 && lead) this.#tone(midi(lead), beat * 0.8, 0.13, { ...at, lp: 1500, attack: 0.01 });
      if (m.rhythm) {
        if (s === 0 || s === 7 || s === 10) this.#tone(midi(chord[0] - 12), beat * 0.7, 0.36, { ...at, type: 'triangle', lp: 420, attack: 0.01 });
        if (s % 2 === 0) this.#noise('highpass', 7000, 0.035, s % 4 === 2 ? 0.075 : 0.035, at);
      }
      return;
    }

    // Tegang: arpeggio minor staccato + kick/snare/hat.
    const note = chord[ARP[s % ARP.length] % chord.length] + (s % 8 === 6 ? 12 : 0);
    this.#tone(midi(note + 12), beat * 0.2, s % 4 === 0 ? 0.2 : 0.13, { ...at, type: 'square', lp: m.bright, attack: 0.003 });
    if (s % 4 === 0 || (m.drive && s % 4 === 3)) this.#tone(midi(chord[0] - 12), beat * 0.34, 0.42, { ...at, type: 'sawtooth', lp: 380, attack: 0.004 });
    if (s === 0 || s === 8 || s === 10 || (m.drive && s === 4)) this.#tone([140, 44], 0.14, 0.75, { ...at, attack: 0.002 });
    if (s === 4 || s === 12) { this.#noise('bandpass', 1900, 0.1, 0.42, { ...at, q: 0.8 }); this.#tone([220, 140], 0.06, 0.2, at); }
    if (s % 2 === 0 || m.drive) this.#noise('highpass', 7500, 0.028, s % 4 === 2 ? 0.13 : 0.065, at);
  }
}

const ARP = [0, 1, 2, 3, 2, 1, 2, 3];
const NIGHT = [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]]; // Fmaj7 Em7 Dm7 Cmaj7
const MINOR = [[45, 48, 52, 57], [41, 45, 48, 53], [38, 41, 45, 50], [40, 44, 47, 52]]; // Am F Dm E
const LEAD = [72, 0, 69, 0, 71, 0, 67, 0, 69, 0, 65, 64, 67, 0, 0, 0];

export const BGM = {
  menu: { bpm: 82, chords: NIGHT, lead: LEAD, tense: false, rhythm: false },
  explore: { bpm: 92, chords: NIGHT, lead: LEAD, tense: false, rhythm: true },
  combat: { bpm: 116, chords: MINOR, tense: true, bright: 1500, drive: false },
  boss: { bpm: 126, chords: MINOR, tense: true, bright: 1900, drive: false },
  boss2: { bpm: 138, chords: MINOR, tense: true, bright: 2600, drive: true },
};

// (a, slot, hit, at): slot 0 Cepat, 1 Taktis, 2 Ultimate, 3 Support.
export const SIGNATURES = {
  mug(a, slot, _hit, at) {
    const ult = slot === 2;
    a.noise('bandpass', [2600, 500], ult ? 0.55 : 0.24, ult ? 0.4 : 0.26, { at, q: 0.9 });
    a.tone(1400, 0.2, 0.16, { at });
    a.tone(1400 * 2.31, 0.1, 0.06, { at });
    if (ult) a.tone([95, 36], 0.42, 0.55, { at: at + 0.05 });
  },
  cangkir(a, slot, _hit, at) {
    a.tone(2100, 0.42, 0.14, { at });
    a.tone(3150, 0.32, 0.08, { at });
    if (slot === 2) {
      a.noise('highpass', 3600, 0.3, 0.32, { at, attack: 0.001 });
      for (let i = 0; i < 4; i++) a.tone(rand(1900, 4200), 0.2, 0.08, { at: at + 0.06 + i * rand(0.05, 0.09) });
    }
  },
  toples(a, slot, _hit, at) {
    a.noise('bandpass', 880, 0.1, 0.5, { at, q: 7 });
    a.tone(880, 0.14, 0.14, { at });
    if (slot === 1 || slot === 3) a.tone([260, 640], 0.07, 0.28, { at: at + 0.09, type: 'triangle' });
    if (slot === 2) for (let i = 0; i < 8; i++) a.noise('bandpass', rand(600, 1500), 0.05, 0.34, { at: at + 0.05 + i * 0.045, q: 6 });
  },
  laptop(a, slot, _hit, at) {
    a.noise('bandpass', 3200, 0.014, 0.4, { at, q: 1.5, attack: 0.001 });
    a.noise('bandpass', 2700, 0.014, 0.4, { at: at + 0.07, q: 1.5, attack: 0.001 });
    a.noise('bandpass', slot === 1 ? [500, 1500] : 720, slot === 1 ? 0.6 : 0.28, 0.4, { at, q: 12, attack: 0.05 });
    if (slot === 2) {
      a.tone([1500, 900, 1100, 300, 420, 70], 0.42, 0.16, { at, type: 'square', lp: 2400 });
      a.tone(60, 0.4, 0.24, { at: at + 0.3, type: 'sawtooth', lp: 500 });
    }
  },
  kulkas(a, slot, _hit, at) {
    a.tone([110, 62], slot === 2 ? 0.34 : 0.2, 0.62, { at });
    a.noise('lowpass', 420, 0.09, 0.42, { at });
    if (slot > 0) a.noise('highpass', 4200, slot === 2 ? 0.65 : 0.4, 0.15, { at: at + 0.05, attack: 0.04 });
  },
  sendok(a, slot, hit, at) {
    const up = 1 + hit * 0.12;
    a.tone(1640 * up, 0.18, 0.15, { at, attack: 0.001 });
    a.tone(2770 * up, 0.12, 0.09, { at, attack: 0.001 });
    if (slot === 1) a.noise('bandpass', [500, 1400], 0.2, 0.16, { at: at + 0.05, q: 2 });
  },
  ricecooker(a, slot, _hit, at) {
    a.tone([900, 180], 0.03, 0.42, { at, type: 'triangle', attack: 0.001 });
    a.tone(2300, 0.05, 0.12, { at: at + 0.02, attack: 0.001 });
    a.noise('bandpass', [1800, 3500], slot === 2 ? 0.7 : 0.3, slot === 2 ? 0.42 : 0.17, { at: at + 0.05, q: 0.8, attack: slot === 2 ? 0.005 : 0.05 });
    if (slot === 2) a.tone([130, 40], 0.36, 0.55, { at: at + 0.05 });
  },
  galon(a, slot, _hit, at) {
    const n = slot === 2 ? 4 : 2;
    for (let i = 0; i < n; i++) a.tone([180, 420, 260], 0.13, 0.3, { at: at + i * 0.12 });
    if (slot !== 3) a.noise('lowpass', [2600, 380], slot === 2 ? 0.7 : 0.3, slot === 2 ? 0.5 : 0.28, { at: at + 0.06, pink: true });
  },
  setrika(a, slot, _hit, at) {
    a.noise('highpass', 2500, slot === 2 ? 0.45 : 0.22, 0.24, { at, attack: 0.008 });
    if (slot !== 3) a.noise('highpass', 4800, 0.2, 0.1, { at: at + 0.18, lfo: 34, lfoDepth: 1500 });
    a.tone([210, 120], 0.09, 0.26, { at, type: 'triangle' });
  },
  kipas(a, slot, _hit, at) {
    const ult = slot === 2;
    a.noise('bandpass', ult ? [400, 900] : 600, ult ? 0.75 : 0.36, 0.5, {
      at, q: 1.6, pink: true, attack: 0.05, lfo: ult ? [9, 34] : 13, lfoDepth: 260,
    });
    if (ult) a.tone([90, 210], 0.7, 0.16, { at, type: 'sawtooth', lp: 600 });
  },
};

// (a, special, phase)
export const ENEMY_SIGNATURES = {
  kecoa(a) {
    for (let i = 0; i < 7; i++) a.noise('bandpass', rand(3200, 5200), 0.018, 0.3, { at: i * 0.034, q: 4, attack: 0.001 });
    a.tone([240, 120], 0.08, 0.26, { at: 0.24, type: 'triangle' });
  },
  spons(a, special) {
    a.noise('lowpass', [1500, 220], 0.26, 0.46, { q: 5, pink: true, attack: 0.02 });
    a.tone([240, 90], 0.2, 0.24);
    if (special) for (let i = 0; i < 6; i++) { const f = rand(500, 1100); a.tone([f, f * 1.8], 0.06, 0.1, { at: 0.12 + i * 0.06 }); }
  },
  kabel(a, special) {
    const n = special ? 9 : 4;
    for (let i = 0; i < n; i++) {
      const at = i * rand(0.03, 0.055);
      a.noise('highpass', 3800, 0.022, 0.3, { at, attack: 0.001 });
      a.tone(rand(90, 260), 0.03, 0.2, { at, type: 'sawtooth', lp: 3000, attack: 0.001 });
    }
    if (special) a.tone(100, 0.4, 0.2, { type: 'sawtooth', lp: 900, lfo: 50, lfoDepth: 40 });
  },
  blender(a, _special, phase = 1) {
    const pitch = phase === 2 ? 1.45 : 1;
    a.tone([62 * pitch, 128 * pitch, 96 * pitch], 0.62, 0.32, { type: 'sawtooth', lp: 900, lfo: 22 * pitch, lfoDepth: 16, attack: 0.03 });
    a.noise('bandpass', 1500 * pitch, 0.5, 0.17, { q: 3, lfo: 30 * pitch, lfoDepth: 500, attack: 0.05 });
  },
};
