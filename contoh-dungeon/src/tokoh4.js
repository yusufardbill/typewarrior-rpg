// Tokoh Level 4: Skru (sekrup berhelm) dan Blendread (blender mengamuk).
import { Actor, clamp, ease, key, Spring } from './rig.js';
const { sin, cos, abs, PI } = Math;
export class Skru extends Actor {
  constructor(src) { super(src, { paint: { scale: 6, rim: 0.5, wash: 0.13 }, line: 0.0017 }); this.height = 1.7; this.helm = true; this.ph = Math.random() * 6; this.h = 1; }
  animate(dt) {
    const t = this.time + this.ph, a = this.actT; let sq = sin(t * 5.2) * 0.05, lean = this.fwd * 0.05, roll = sin(t * 2.6) * 0.1, spin = 0, y = 0, shut = this.shut, aL = sin(t * 5.2) * 0.3, aR = -aL;
    if (this.act === 'incar') { const k = ease(a / 0.8); spin = a * a * 9; sq -= 0.2 * k; y = 0.03 * abs(sin(a * 40)); aL = aR = -0.6; shut = 0.3; }
    if (this.act === 'sambar') { lean = 1.1; spin = a * 28; sq += 0.18; shut = 0.2; aL = aR = 0.8; }
    if (this.act === 'kena') { spin = -ease(a / 0.5) * PI * 2; sq += key(a, [[0, -0.25], [0.15, 0.2], [0.5, 0]]); shut = a < 0.25 ? 1 : 0; if (a > 0.55) this.stop(); }
    if (this.act === 'terpelanting') { this.model.rotation.set(a * 11, a * 9, a * 5); shut = 1; }
    this.model.position.y = y; if (this.act !== 'terpelanting') this.model.rotation.y = spin; this.squash.to(sq, dt); const l = this.lean.to(lean, dt), s = this.sway.to(roll, dt), e = this.lag.to(-this.fwd * 0.05 - l * 0.5, dt);
    this.rot('body', l, 0, s); this.rot('head', e * 0.5, sin(t * 0.9) * 0.25, -s * 0.8); this.rot('armL0', aL, 0, 0.3 + e * 0.3); this.rot('armR0', aR, 0, -0.3 - e * 0.3);
    this.h += ((this.helm ? 1 : 0.001) - this.h) * Math.min(1, dt * 14); this.bones.helm.b.scale.setScalar(this.h); this.rot('helm', e * 0.4 + sin(t * 5.2 + 1) * 0.05); this.eyes(Math.max(0.1, shut), sin(t * 0.9) * 0.3);
  }
}

export class Blendread extends Actor {
  constructor(src) { super(src, { paint: { scale: 4, rim: 0.55, wash: 0.12 }, line: 0.0018 }); this.height = 3; this.terbuka = false; this.buka = 0; this.putar = 0; this.gas = 0.3; this.squash = new Spring(3.4, 0.24); this.tutup = new Spring(2.4, 0.12); }
  animate(dt) {
    const t = this.time, a = this.actT, run = clamp(this.speed / 4); let gas = this.terbuka ? 0.6 : 0.3, sq = sin(t * 2.2) * 0.02, lean = this.fwd * 0.03, roll = 0, y = 0, tw = sin(t * 0.7) * 0.12, spin = 0, shut = this.shut, hx = sin(t * 0.8) * 0.4, L = [sin(t * 1.9) * 0.12, 0, 0.08], R = [sin(t * 1.9 + 1) * 0.12, 0, -0.08];
    this.stride += dt * 9 * run; y += abs(sin(this.stride)) * 0.22 * run; roll += sin(this.stride) * 0.1 * run;
    switch (this.act) {
      case 'muncul': y += key(a, [[0, 6], [0.5, 0], [0.7, 0.35], [0.88, 0]]); sq += key(a, [[0, 0.25], [0.48, 0.3], [0.57, -0.36], [0.76, 0.18], [1, 0]]); gas = 0; if (a > 1.2) this.stop(); break;
      case 'raung': gas = key(a, [[0, 0.2], [0.5, 2.2], [1.5, 2.2], [1.9, 0.5]]); lean = key(a, [[0, 0], [0.35, 0.25], [0.55, -0.2], [1.5, -0.15], [1.8, 0]]); L[2] = key(a, [[0, 0], [0.5, 1.3], [1.5, 1.2], [1.8, 0]]); R[2] = -L[2]; if (a > 1.9) this.stop(); break;
      case 'hirup': { const k = ease(a / 0.7); gas = 0.6 + 1.6 * k; lean = 0.5 * k; L[0] = R[0] = -1.3 * k; L[2] = 0.45 * k; R[2] = -L[2]; sq += 0.1 * k * sin(a * 16); hx = 0; break; }
      case 'gigit': lean = key(a, [[0, 0.5], [0.14, 0.95], [0.4, 0.6], [0.85, 0]]); gas = 2.2; sq += key(a, [[0, 0], [0.14, -0.25], [0.35, 0.12], [0.8, 0]]); L[0] = R[0] = key(a, [[0, -1.3], [0.16, -0.4], [0.85, 0]]); if (a > 0.95) this.stop(); break;
      case 'ancang': { const k = ease(a / 0.7); tw = 0.8 * k; R[0] = 0.9 * k; sq -= 0.12 * k; gas = 1.3; break; }
      case 'ciprat': tw = key(a, [[0, 0.8], [0.18, -0.9], [0.5, -0.5], [0.85, 0]]); R[0] = key(a, [[0, 0.9], [0.16, -1.6], [0.45, -1.2], [0.85, 0]]); lean = key(a, [[0, 0], [0.18, 0.4], [0.8, 0]]); gas = 1.6; if (a > 0.9) this.stop(); break;
      case 'isi': gas = 1 + 1.2 * abs(sin(a * 5)); sq += 0.1 * sin(a * 10); y += 0.12 * abs(sin(a * 10)); L[2] = 0.7; R[2] = -0.7; hx = 0; break;
      case 'pulsa': { const k = abs(sin(a / 0.26 * PI)); y += a < 0.78 ? k * 0.8 : 0; sq += a < 0.78 ? 0.2 * (k - 0.5) : 0; gas = 2.2; L[2] = 0.9; R[2] = -0.9; if (a > 1.05) this.stop(); break; }
      case 'ngamuk': gas = 2.6; roll = sin(a * 31) * 0.06; tw = sin(a * 1.7) * 0.5; y += abs(sin(a * 13)) * 0.07; L[2] = 1 + sin(a * 9) * 0.3; R[2] = -1 + sin(a * 8) * 0.3; break;
      case 'kena': sq += key(a, [[0, 0], [0.06, -0.18], [0.2, 0.1], [0.4, 0]]); lean = key(a, [[0, 0], [0.07, -0.28], [0.4, 0]]); shut = a < 0.3 ? 1 : 0; if (a > 0.42) this.stop(); break;
      case 'pusing': gas = 0.05; roll = sin(a * 4) * 0.22; lean = 0.18 + cos(a * 4) * 0.1; sq -= 0.08; shut = 0.55; hx = sin(a * 7); break;
      case 'kempis': { const k = ease(a / 1.1); gas = 0; roll = key(a, [[0, 0], [0.4, 0.3], [0.9, -1.35], [1.05, -1.25], [1.2, -1.35]]); sq -= 0.1 * k; shut = k; y = key(a, [[0.4, 0], [0.9, 0.35]]); break; }
    }
    this.gas += (gas - this.gas) * Math.min(1, dt * 7); this.putar += dt * this.gas * 16; const g = this.gas * 0.012; this.model.position.set(sin(t * 97) * g, y, cos(t * 89) * g); this.model.rotation.y = spin; this.squash.to(clamp(sq, -0.45, 0.4), dt);
    const l = this.lean.to(lean, dt), s = this.act === 'kempis' ? roll : this.sway.to(roll, dt), e = this.lag.to(-this.fwd * 0.04 - l * 0.4, dt); this.rot('body', l * 0.6, tw, s); this.rot('top', l * 0.4 + e * 0.3, tw * 0.3, 0); this.eyes(Math.max(0.12, shut), hx);
    this.buka += ((this.terbuka ? 1 : 0) - this.buka) * Math.min(1, dt * 12); this.bones.tutup.b.scale.setScalar(Math.max(0.001, 1 - this.buka)); this.rot('tutup', sin(t * 41) * 0.05 * this.gas, 0, this.tutup.to(sin(t * 37) * 0.06 * this.gas, dt)); this.rot('pisau', 0, this.putar, 0); const P = this.bones.pisau; P.b.position.copy(P.pos); P.b.position.y += 0.42 * this.buka;
    for (const [n, A] of [['L', L], ['R', R]]) for (let i = 0; i < 3; i++) this.rot(`arm${n}${i}`, A[0] * (i ? 0.4 : 0.7) + sin(t * 2.3 - i * 0.8) * 0.06, 0, A[2] * (i ? 0.35 : 0.8) + sin(t * 1.6 - i) * 0.05);
    for (let i = 0; i < 4; i++) this.rot(`kaki${i}`, sin(this.stride + i * 1.6) * 0.3 * run);
  }
}
