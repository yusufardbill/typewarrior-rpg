// Tokoh Sporge: badan kenyal yang selalu telat menyusul geraknya sendiri. gembung 0..1 = terisi air.
import { Actor, clamp, ease, key, Spring } from './rig.js';
const { sin, cos, abs, PI } = Math;
export class Sporge extends Actor {
  constructor(src) { super(src, { paint: { scale: 3.4, rim: 0.5, wash: 0.15 }, line: 0.0019 }); this.height = 2.7; this.gembung = 0; this.isi = new Spring(1.6, 0.28); this.jamur = [2.3, 2.8, 3.3].map((f) => new Spring(f, 0.12)); this.squash = new Spring(2.6, 0.2); this.lunglai = 0; }
  animate(dt) {
    const t = this.time, a = this.actT, run = clamp(this.speed / 4); let sq = sin(t * 1.6) * 0.035, lean = this.fwd * 0.03, roll = sin(t * 0.8) * 0.05, y = 0, z = 0, tw = 0, shut = this.shut, jaw = 0.08 + sin(t * 1.6) * 0.04, brow = 0, hx = sin(t * 0.5) * 0.35;
    const L = [sin(t * 1.6) * 0.1, 0, 0.1], R = [sin(t * 1.6 + 0.6) * 0.1, 0, -0.1]; y += abs(sin(this.stride += dt * 7 * run)) * 0.35 * run; sq += (abs(sin(this.stride)) - 0.5) * 0.25 * run;
    switch (this.act) {
      case 'muncul': { const k = ease(a / 0.9); sq += key(a, [[0, -0.42], [0.5, 0.5], [0.8, 0.35], [1.15, -0.32], [1.5, 0]]); y += key(a, [[0, -1.6], [0.7, 1.7], [1.1, 0]]); tw = (1 - k) * 5; L[2] = 1.6 * (1 - ease((a - 1) / 0.5)); R[2] = -L[2]; if (a > 1.7) this.stop(); break; }
      case 'raung': lean = key(a, [[0, 0], [0.25, 0.25], [0.5, -0.35], [1.4, -0.25], [1.7, 0]]); jaw = key(a, [[0.2, 0], [0.5, 0.75], [1.4, 0.7], [1.7, 0]]); sq += key(a, [[0, 0], [0.3, -0.2], [0.55, 0.22], [1.4, 0.15], [1.7, 0]]) + (a > 0.5 && a < 1.4 ? sin(a * 60) * 0.02 : 0); L[2] = 1.1 * clamp(a * 3) * clamp((1.7 - a) * 4); R[2] = -L[2]; brow = 0.4; if (a > 1.7) this.stop(); break;
      case 'hirup': { const k = ease(a / 0.8); lean = -0.22 * k; sq += 0.2 * k + sin(a * 34) * 0.02 * k; jaw = 0.25; brow = 0.35; L[0] = R[0] = -0.7 * k; L[2] = 0.5 * k; R[2] = -L[2]; hx = 0; break; }
      case 'sembur': lean = key(a, [[0, -0.22], [0.12, 0.5], [0.6, 0.4], [0.95, 0]]); sq += key(a, [[0, 0.2], [0.12, -0.28], [0.6, -0.22], [0.8, 0.1], [1, 0]]); jaw = key(a, [[0, 0.2], [0.08, 0.8], [0.6, 0.7], [0.9, 0]]); hx = 0; if (a > 1) this.stop(); break;
      case 'ancang': { const k = ease(a / 0.8); sq -= 0.3 * k; lean = 0.12 * k; brow = 0.4; L[0] = R[0] = 0.8 * k; hx = 0; break; }
      case 'banting': y += key(a, [[0, 0], [0.26, 2.1], [0.44, 0]]); z = 0; sq += key(a, [[0, -0.2], [0.12, 0.4], [0.4, 0.2], [0.48, -0.42], [0.7, 0.16], [0.95, 0]]); lean = key(a, [[0, 0.1], [0.2, -0.3], [0.44, 0.45], [0.8, 0]]); L[2] = 1.5 * (1 - ease((a - 0.4) / 0.4)); R[2] = -L[2]; if (a > 1) this.stop(); break;
      case 'tampar': tw = key(a, [[0, 0], [0.12, 0.9], [0.24, -1.1], [0.6, 0]]); L[0] = key(a, [[0, 0], [0.12, 0.6], [0.24, -1.5], [0.6, 0]]); L[2] = key(a, [[0, 0], [0.12, 1.3], [0.24, 0.9], [0.6, 0]]); lean = key(a, [[0.1, 0], [0.24, 0.35], [0.6, 0]]); if (a > 0.7) this.stop(); break;
      case 'spora': sq += key(a, [[0, 0], [0.3, -0.35], [0.5, 0.38], [0.9, 0]]); lean = key(a, [[0, 0], [0.3, 0.5], [0.5, -0.1], [0.9, 0]]); shut = key(a, [[0, 0], [0.25, 1], [0.6, 0]]); if (a > 1) this.stop(); break;
      case 'kena': sq += key(a, [[0, 0], [0.06, -0.24], [0.2, 0.14], [0.4, 0]]); lean = key(a, [[0, 0], [0.07, -0.3], [0.4, 0]]); shut = key(a, [[0, 1], [0.2, 1], [0.35, 0]]); if (a > 0.42) this.stop(); break;
      case 'pusing': roll += sin(a * 4) * 0.22; lean = 0.18 + cos(a * 4) * 0.1; sq -= 0.16; shut = 0.55; jaw = 0.4; hx = sin(a * 7); L[0] = R[0] = 0.3; L[2] = 0.35; R[2] = -0.35; break;
      case 'kempis': { const k = ease(a / 1.4); sq -= 0.62 * k; lean = 0.15 * k; roll = 0.1 * k; shut = k; jaw = 0.3; L[2] = 0.9 * k; R[2] = -L[2]; break; }
    }
    this.lunglai = this.act === 'kempis' ? ease(a / 1.4) : 0;
    this.model.position.set(0, y, z); this.squash.to(clamp(sq, -0.4, 0.45), dt);
    const g = this.isi.to(this.gembung, dt), l = this.lean.to(lean, dt), s = this.sway.to(roll, dt), e = this.lag.to(-this.fwd * 0.04 - l * 0.5, dt), es = this.lagS.to(-this.side * 0.05 - s * 0.6, dt);
    this.root.scale.set(1 + g * 0.42, (1 + g * 0.3) * (1 - this.lunglai * 0.45), 1 + g * 0.42);
    this.rot('root', 0, tw, 0); this.rot('body', l, 0, s); this.rot('top', e + sin(t * 1.6 - 0.8) * 0.05, 0, es + sin(t * 0.8 - 0.7) * 0.05); this.rot('jaw', jaw * 0.6);
    this.jamur.forEach((p, i) => { const v = p.to(-l * 0.6 - this.squash.v * 0.05, dt); this.rot('jamur' + i, v + sin(t * 1.9 + i) * 0.06, 0, es * 1.5 + sin(t * 1.4 + i * 2) * 0.07); });
    this.rot('alisL', 0, 0, -brow + sin(t * 0.6) * 0.07); this.rot('alisR', 0, 0, brow + sin(t * 0.6) * 0.07); this.eyes(Math.max(shut, g > 0.6 ? 0.1 : 0.2), hx * 0.8);
    this.rot('armL0', L[0], 0, L[2]); this.rot('armR0', R[0], 0, R[2]); this.rot('armL1', L[0] * 0.6 + e, 0, L[2] * 0.4); this.rot('armR1', R[0] * 0.6 + e, 0, R[2] * 0.4);
    const w = sin(this.stride) * 0.5 * run; this.rot('footL', w); this.rot('footR', -w); if (this.act === 'pusing') this.model.rotation.y = sin(a * 2.2) * 0.2 * PI * 0.4;
  }
}
