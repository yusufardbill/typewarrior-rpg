// Tokoh Level 5: Shroomi (jamur kecil yang tumbuh) dan Siputra (siput tua berumah teko).
import { Actor, clamp, ease, key, Spring } from './rig.js';
const { sin, cos, abs, PI } = Math;
export class Shroomi extends Actor {
  constructor(src) { super(src, { paint: { scale: 7, rim: 0.55, wash: 0.14 }, line: 0.0017 }); this.height = 1.3; this.ph = Math.random() * 6; this.topi = new Spring(2, 0.15); }
  animate(dt) {
    const t = this.time + this.ph, a = this.actT; let sq = sin(t * 5.2) * 0.07, lean = this.fwd * 0.05, roll = sin(t * 2.6) * 0.13, y = 0, shut = this.shut, L = sin(t * 5.2) * 0.4, tumbuh = 0;
    if (this.act === 'incar') { const k = ease(a / 0.8); sq -= 0.28 * k; y = abs(sin(a * 30)) * 0.03; L = -1.4 * k; }
    if (this.act === 'sambar') { lean = 0.9; sq += 0.2; L = -2.4; shut = 0.2; }
    if (this.act === 'kena') { sq += key(a, [[0, -0.4], [0.16, 0.45], [0.36, -0.12], [0.6, 0]]); y = key(a, [[0.05, 0], [0.22, 0.4], [0.42, 0]]); tumbuh = ease(a / 0.4) * PI * 2; if (a > 0.65) this.stop(); }
    if (this.act === 'terpelanting') { this.model.rotation.set(-a * 10, a * 5, a * 7); shut = 1; }
    this.model.position.y = y; if (this.act !== 'terpelanting') this.model.rotation.y = tumbuh; this.squash.to(sq, dt); const l = this.lean.to(lean, dt), s = this.sway.to(roll, dt), e = this.topi.to(-this.fwd * 0.05 - l * 0.6 - this.squash.v * 0.02, dt);
    this.rot('body', l, 0, s); this.rot('head', e, sin(t * 0.8) * 0.2, -s * 1.2); this.rot('armL0', L, 0, 0.4); this.rot('armR0', this.act ? L : -L, 0, -0.4); this.rot('kakiL', sin(t * 5.2) * 0.5); this.rot('kakiR', -sin(t * 5.2) * 0.5); this.eyes(shut, sin(t * 0.8) * 0.4);
  }
}

export class Siputra extends Actor {
  constructor(src) { super(src, { paint: { scale: 4, rim: 0.5, wash: 0.14 }, line: 0.0017 }); this.height = 3; this.masuk = 0; this.squash = new Spring(2.4, 0.26); this.mata = [new Spring(2, 0.12), new Spring(1.8, 0.12)]; this.tutup = new Spring(2.6, 0.12); this.kumis = new Spring(1.7, 0.14); }
  animate(dt) {
    const t = this.time, a = this.actT, run = clamp(this.speed / 3); let sq = sin(t * 1.5) * 0.025 + sin(t * 7) * 0.06 * run, lean = 0, head = sin(t * 0.9) * 0.06, tw = sin(t * 0.55) * 0.18, y = 0, z = 0, flip = 0, roll = 0, masuk = 0, shut = Math.max(this.shut, 0.28), rumah = 0, buka = 0;
    switch (this.act) {
      case 'muncul': masuk = a < 1 ? 1 : 1 - ease((a - 1) / 0.5); flip = -(1 - ease(a / 0.8)) * PI * 4; z = -(1 - ease(a / 0.8)) * 4; sq += key(a, [[0.7, 0], [0.85, -0.2], [1.1, 0.12], [1.4, 0]]); if (a > 1.7) this.stop(); break;
      case 'raung': head = key(a, [[0, 0], [0.4, 0.4], [0.7, -0.5], [1.5, -0.4], [1.8, 0]]); buka = key(a, [[0.5, 0], [0.7, 0.8], [1.4, 0.7], [1.7, 0]]); sq += key(a, [[0, 0], [0.4, -0.12], [0.7, 0.14], [1.6, 0]]); shut = 0; if (a > 1.9) this.stop(); break;
      case 'gulung': { masuk = ease(a / 0.5); flip = a > 0.5 ? (a - 0.5) ** 2 * 7 : 0; y = 0.05 * abs(sin(a * 22)) * masuk; break; } // masuk ke teko, berputar di tempat, makin cepat
      case 'tabrak': masuk = a < 0.55 ? 1 : 1 - ease((a - 0.55) / 0.4); flip = key(a, [[0, -PI * 4], [0.55, 0]]); y = key(a, [[0, 0], [0.24, 0.3], [0.5, 0]]); if (a > 1.05) this.stop(); break;
      case 'ancang': { const k = ease(a / 0.7); head = -0.5 * k; sq -= 0.1 * k; lean = -0.12 * k; break; }
      case 'lendir': head = key(a, [[0, -0.5], [0.15, 0.7], [0.45, 0.4], [0.9, 0]]); lean = key(a, [[0, -0.12], [0.15, 0.2], [0.8, 0]]); sq += key(a, [[0, 0], [0.14, 0.15], [0.35, -0.08], [0.7, 0]]); if (a > 0.95) this.stop(); break;
      case 'sembunyi': masuk = a < 4.5 ? ease(a / 0.3) : 1 - ease((a - 4.5) / 0.4); roll = sin(a * 3) * 0.05; buka = a < 4.5 ? 0.12 + 0.1 * abs(sin(a * 2)) : 0; if (a > 4.9) this.stop(); break;
      case 'panjat': head = sin(a * 3) * 0.12; sq += sin(a * 5) * 0.06; tw = sin(a * 2.2) * 0.12; break;
      case 'kena': sq += key(a, [[0, 0], [0.07, -0.16], [0.22, 0.1], [0.45, 0]]); head = key(a, [[0, 0], [0.08, -0.5], [0.45, 0]]); shut = a < 0.32 ? 1 : 0.28; if (a > 0.46) this.stop(); break;
      case 'pusing': head = 0.3 + sin(a * 4) * 0.16; roll = sin(a * 4) * 0.14; tw = cos(a * 4) * 0.25; shut = 0.6; break;
      case 'kempis': { const k = ease(a / 1.2); masuk = k; sq -= 0.12 * k; roll = key(a, [[0.3, 0], [1.1, 0.5], [1.5, 0.35]]); shut = 1; buka = key(a, [[1.1, 0], [1.3, 0.9], [1.6, 0.1]]); break; }
    }
    this.masuk = masuk; const S = Math.max(0.001, 1 - masuk); for (const n of ['leher', 'kaki']) if (this.bones[n]) this.bones[n].b.scale.setScalar(S);
    this.model.position.set(0, y, z); if (flip) { this.model.rotation.x = flip; this.model.position.y += 1.5 - 1.5 * cos(flip); this.model.position.z -= 1.5 * sin(flip); } this.squash.to(clamp(sq, -0.4, 0.4), dt);
    const l = this.lean.to(lean, dt), s = this.sway.to(roll, dt), h = this.lag.to(head, dt), v = this.vel.length(); this.rot('body', l, tw * 0.25, s); this.rot('leher', h * 0.5, tw, 0); this.rot('head', h * 0.6, tw * 0.6, sin(t * 0.8) * 0.07); this.rot('rumah', -l * 0.6 + rumah, 0, -s * 0.4 + sin(t * 1.5) * 0.02);
    this.rot('tutup', -this.tutup.to(buka, dt), 0, 0); const m = this.mata.map((p, i) => p.to(-h * 0.9 + sin(t * 1.3 + i) * 0.12 - clamp(v, 0, 3) * 0.04, dt)); this.rot('tangkaiL', m[0], 0, sin(t * 1.1) * 0.12); this.rot('tangkaiR', m[1], 0, -sin(t * 1.2 + 1) * 0.12);
    const k = this.kumis.to(h * 0.6, dt); for (const n of ['L', 'R']) for (let i = 0; i < 3; i++) this.rot(`kumis${n}${i}`, k * 0.4 + sin(t * 1.7 - i * 0.8) * 0.06, 0, sin(t * 1.4 - i) * 0.05); this.eyes(shut, tw);
  }
}
