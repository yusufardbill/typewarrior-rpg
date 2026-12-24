// Tokoh Level 3: Flikka (laron bohlam) dan Voltangle (gumpalan kabel).
import { Actor, clamp, ease, key, Spring } from './rig.js';
const { sin, cos, abs, PI } = Math;
export class Flikka extends Actor {
  constructor(src) { super(src, { paint: { scale: 8, rim: 0.6, wash: 0.12 }, line: 0.0016 }); this.height = 1; this.ekor = new Spring(1.5, 0.15); this.ph = Math.random() * 6; }
  animate(dt) {
    const t = this.time + this.ph, a = this.actT; let y = sin(t * 2.3) * 0.16 + sin(t * 5.1) * 0.06, pitch = this.fwd * 0.06, roll = -this.side * 0.07 + sin(t * 1.9) * 0.12, sq = sin(t * 5) * 0.02, flap = sin(t * 26) * 0.75, shut = Math.max(this.shut, 0.08), hy = sin(t * 1.1) * 0.35;
    if (this.act === 'incar') { pitch = -0.45; hy = 0; y += sin(a * 44) * 0.03; sq += 0.1 * ease(a / 0.8); flap = sin(t * 48) * 0.4 + 0.5; shut = 0.35; }
    if (this.act === 'sambar') { pitch = 0.7; hy = 0; sq += 0.16; flap = 0.9; shut = 0.25; }
    if (this.act === 'terpelanting') { this.model.rotation.set(a * 12, a * 6, a * 8); shut = 1; flap = 0.2; sq = sin(a * 20) * 0.12; }
    this.model.position.y = y; this.squash.to(sq, dt); const L = this.lean.to(pitch, dt), S = this.sway.to(roll, dt), e = this.ekor.to(-this.fwd * 0.1 - L * 0.7, dt);
    this.rot('body', L * 0.7, 0, S); this.rot('bohlam', e + sin(t * 2.1) * 0.12, 0, sin(t * 1.7) * 0.12); this.rot('head', -L * 0.4, hy, sin(t * 1.4) * 0.12);
    this.rot('wingL', 0, flap * 0.9, flap * 0.5); this.rot('wingR', 0, -flap * 0.9, -flap * 0.5);
    for (const n of ['L', 'R']) for (let i = 0; i < 2; i++) this.rot(`ant${n}${i}`, -e * 0.4 + sin(t * 4 - i) * 0.1); this.eyes(shut, hy);
  }
}

export class Voltangle extends Actor {
  constructor(src) { super(src, { paint: { scale: 4, rim: 0.6, wash: 0.12 }, line: 0.0018 }); this.height = 2.8; this.kabel = [1.7, 2.1, 2.5].map((f) => new Spring(f, 0.1)); this.squash = new Spring(3, 0.24); }
  animate(dt) {
    const t = this.time, a = this.actT, run = clamp(this.speed / 4); let sq = sin(t * 1.9) * 0.025, lean = this.fwd * 0.03, roll = sin(t * 0.9) * 0.06, y = 0, tw = sin(t * 0.6) * 0.12, spin = 0, shut = this.shut, jaw = abs(sin(t * 1.9)) * 0.08, hx = sin(t * 0.7) * 0.4, getar = 0;
    const L = [sin(t * 1.7) * 0.15, 0, sin(t * 1.2) * 0.1], R = [sin(t * 1.7 + 1) * 0.15, 0, -sin(t * 1.2 + 1) * 0.1]; this.stride += dt * 8 * run; y += abs(sin(this.stride)) * 0.2 * run;
    switch (this.act) {
      case 'muncul': { const k = ease(a / 0.7); y += key(a, [[0, 5], [0.55, 0], [0.75, 0.5], [0.95, 0]]); spin = (1 - k) * 9; sq += key(a, [[0, 0.3], [0.52, 0.35], [0.62, -0.38], [0.8, 0.2], [1.1, 0]]); L[2] = 1.6 * (1 - k); R[2] = -L[2]; if (a > 1.3) this.stop(); break; }
      case 'raung': getar = a > 0.4 && a < 1.4 ? 1 : 0; lean = key(a, [[0, 0], [0.3, 0.3], [0.5, -0.3], [1.4, -0.2], [1.7, 0]]); jaw = key(a, [[0.2, 0], [0.5, 0.7], [1.4, 0.6], [1.7, 0]]); L[2] = key(a, [[0, 0], [0.45, 1.5], [1.4, 1.4], [1.7, 0]]); R[2] = -L[2]; sq += key(a, [[0, 0], [0.3, -0.2], [0.5, 0.2], [1.5, 0]]); if (a > 1.7) this.stop(); break;
      case 'ancang': { const k = ease(a / 0.7); tw = -0.9 * k; L[0] = 0.9 * k; L[2] = 1.2 * k; sq -= 0.16 * k; hx = 0.6; break; }
      case 'cambuk': tw = key(a, [[0, -0.9], [0.16, 1.3], [0.4, 0.9], [0.8, 0]]); L[0] = key(a, [[0, 0.9], [0.15, -1.7], [0.35, -1.2], [0.8, 0]]); L[2] = key(a, [[0, 1.2], [0.15, 0.9], [0.8, 0]]); lean = key(a, [[0, 0], [0.15, 0.4], [0.7, 0]]); sq += key(a, [[0, -0.1], [0.12, 0.2], [0.3, -0.1], [0.6, 0]]); if (a > 0.9) this.stop(); break;
      case 'isi': { const k = ease(a / 0.9); L[0] = R[0] = -2.2 * k; L[2] = -0.35 * k; R[2] = 0.35 * k; getar = k; lean = -0.15 * k; jaw = 0.3 * k; hx = 0; break; }
      case 'sengat': L[0] = R[0] = key(a, [[0, -2.2], [0.12, -1.3], [0.6, -1.2], [0.95, 0]]); lean = key(a, [[0, -0.15], [0.12, 0.45], [0.6, 0.35], [0.95, 0]]); getar = a < 0.6 ? 1 : 0; jaw = 0.6; hx = 0; if (a > 1) this.stop(); break;
      case 'kusut': spin = ease(a / 0.8) * PI * 4; sq += key(a, [[0, 0], [0.2, -0.25], [0.45, 0.3], [0.9, 0]]); L[2] = 1.4 * sin(clamp(a / 0.8) * PI); R[2] = -L[2]; if (a > 0.95) this.stop(); break;
      case 'kena': sq += key(a, [[0, 0], [0.06, -0.2], [0.2, 0.12], [0.4, 0]]); lean = key(a, [[0, 0], [0.07, -0.3], [0.4, 0]]); shut = a < 0.3 ? 1 : 0; if (a > 0.42) this.stop(); break;
      case 'pusing': roll += sin(a * 4) * 0.25; lean = 0.2 + cos(a * 4) * 0.1; sq -= 0.12; shut = 0.55; hx = sin(a * 7); L[2] = 0.4; R[2] = -0.4; break;
      case 'kempis': { const k = ease(a / 1.3); sq -= 0.45 * k; spin = k * 3; shut = k; L[2] = 1.1 * k; R[2] = -L[2]; break; }
    }
    this.model.position.set(sin(t * 91) * 0.025 * getar, y, cos(t * 83) * 0.02 * getar); this.model.rotation.y = spin; this.squash.to(clamp(sq, -0.45, 0.4), dt);
    if (this.act === 'kempis') this.root.scale.setScalar(1 - 0.25 * ease(a / 1.3)); else this.root.scale.setScalar(1);
    const l = this.lean.to(lean, dt), s = this.sway.to(roll, dt), e = this.lag.to(-this.fwd * 0.05 - l * 0.6, dt), es = this.lagS.to(-this.side * 0.05 - s * 0.7 - tw * 0.2, dt);
    this.rot('body', l, tw, s); this.rot('top', e * 0.5, 0, es * 0.4); this.rot('jaw', jaw * 0.7); this.eyes(Math.max(shut, 0.12), hx);
    this.kabel.forEach((p, i) => { const v = p.to(-l * 0.8 - this.squash.v * 0.05, dt); for (let j = 0; j < 2; j++) this.rot(`putus${i}${j}`, v + sin(t * 2.6 + i * 2 - j) * 0.13, 0, es + sin(t * 2.1 + i - j) * 0.13); });
    for (const [n, A] of [['L', L], ['R', R]]) for (let i = 0; i < 3; i++) this.rot(`arm${n}${i}`, A[0] * (i ? 0.45 : 0.7) + e * 0.5 + sin(t * 2 - i * 0.7) * 0.07, 0, A[2] * (i ? 0.35 : 0.8) + sin(t * 1.5 - i * 0.8) * 0.06);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) this.rot(`kaki${i}${j}`, sin(this.stride + i * 1.6 - j * 0.6) * 0.25 * run + sin(t * 1.3 + i * 2 - j) * 0.04, sin(t * 0.9 + i * 1.7 - j) * 0.09, 0);
  }
}
