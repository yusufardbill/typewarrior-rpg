// Kipli, kipas angin tua. Aksi: hembus, geleng, sapu, ulti, dukung, putar, kena, jatuh, bangun, senang.
import * as THREE from 'three';
import { Actor, Spring, clamp, ease, key } from './rig.js';
const { sin, cos, abs, PI } = Math;
export class Kipli extends Actor {
  constructor(src) {
    super(src, { paint: { scale: 6, rim: 0.42, wash: 0.12 }, line: 0.0016 }); this.height = 2; this.jarak = 3; this.maju = 0; this.duel = 0; this.ut = 0; this.angin = 0; this.tiup = 0; this.laju = 6; this.putaran = 0;
    this.kepala = new Spring(2.3, 0.22); this.kepalaS = new Spring(2, 0.2); this.ekor = new Spring(1.6, 0.18); this.ekorS = new Spring(1.5, 0.16);
    // garis angin: satu lengkung per tingkat Angin, mengitari kepala
    const g = [0.56, 0.66, 0.76].map((r) => new THREE.TorusGeometry(r, 0.016, 5, 26, 1.9)), m = new THREE.MeshBasicMaterial({ color: '#f4fbf4', transparent: true, opacity: 0.85, depthWrite: false });
    this.garis = g.map((q, i) => { const o = new THREE.Mesh(q, m); o.position.set(0, 1.5, 0.04 - i * 0.1); o.visible = false; this.model.add(o); return o; });
  }
  animate(dt) {
    const t = this.time, a = this.actT, run = clamp(this.speed / 5); this.stride += dt * (4 + this.speed * 1.6) * run; const st = this.stride;
    let sq = sin(t * 2.4) * 0.016 * (1 - run) + (abs(sin(st)) - 0.5) * 0.08 * run, lean = this.fwd * 0.03, roll = sin(t * 1.2) * 0.03 * (1 - run) + sin(st) * 0.08 * run, tw = 0, y = abs(sin(st)) * 0.12 * run, z = 0, spin = 0;
    let H = [0.02, sin(t * 0.9) * 0.62 * (1 - run), sin(t * 1.8) * 0.05], laju = 7 + this.angin * 8 + run * 5, shut = this.shut, kick = 0, armL = [sin(st) * 0.8 * run + 0.1, 0, 0], armR = [-sin(st) * 0.8 * run + 0.1, 0, 0]; // kepala menoleh sendiri kiri-kanan saat menunggu
    if (this.duel && !run) { H[1] *= 0.25; lean += 0.07; armL[0] -= 0.8; armR[0] -= 0.8; y += abs(sin(t * 3.4)) * 0.03; }
    switch (this.act) {
      case 'hembus': // kepala mundur, lalu meniup lurus
        H = [key(a, [[0, 0], [0.16, -0.5], [0.24, 0.28], [0.5, 0.1], [0.7, 0]]), 0, 0]; lean = key(a, [[0, 0], [0.16, -0.3], [0.24, 0.38], [0.5, 0.2], [0.7, 0]]); sq += key(a, [[0, 0], [0.15, 0.14], [0.24, -0.14], [0.4, 0]]); laju = a < 0.16 ? 4 : 46; armL[0] = armR[0] = key(a, [[0, 0], [0.16, -0.6], [0.25, 0.9], [0.7, 0]]); if (a > 0.7) this.stop(); break;
      case 'geleng': // ayunan lebar kiri ke kanan
        H = [0.12, key(a, [[0, 0], [0.16, 1.35], [0.46, -1.35], [0.62, -1], [0.85, 0]]), key(a, [[0, 0], [0.16, 0.2], [0.46, -0.2], [0.85, 0]])]; tw = H[1] * 0.45; lean = 0.18; roll = -H[1] * 0.16; laju = 40; armL[2] = 0.9 * key(a, [[0, 0], [0.2, 1], [0.6, 1], [0.85, 0]]); armR[2] = -armL[2]; if (a > 0.86) this.stop(); break;
      case 'sapu': { // miring lalu berputar seperti gasing sambil menerjang
        const J = this.jarak, on = key(a, [[0, 0], [0.12, 0.3], [0.2, 1], [0.7, 1], [0.86, 0]]); z = key(a, [[0, 0], [0.13, -0.35], [0.36, J], [0.5, J], [0.84, 0]]); spin = PI * 8 * ease(a / 0.86); roll = 0.42 * on; laju = 48; H = [0, 0, 0]; armL[2] = 1.5 * on; armR[2] = -1.5 * on; sq += key(a, [[0, 0], [0.12, -0.2], [0.25, 0.1], [0.84, 0], [0.92, -0.16], [1.05, 0]]); if (a > 0.86) spin = 0; if (a > 1.05) this.stop(); break;
      }
      case 'ulti': { // waktu dari adegan: jongkok, menengadah, baling-baling menggila, lalu membanting
        const u = this.ut, up = key(u, [[0, 0], [0.8, 1], [2.55, 1], [2.75, 0]]); H = [-0.95 * up + key(u, [[2.55, 0], [2.8, 0.6], [3.2, 0.2], [3.6, 0]]), sin(u * 26) * 0.05 * up, sin(u * 5) * 0.14 * up]; sq += key(u, [[0, 0], [0.7, -0.2], [1, 0.16], [2.5, 0.08], [2.8, -0.22], [3.2, 0]]) + sin(u * 60) * 0.012 * up; lean = key(u, [[0, 0], [0.8, -0.2], [2.5, -0.26], [2.8, 0.5], [3.5, 0]]);
        armL[0] = armR[0] = key(u, [[0, 0], [0.9, -2.5], [2.5, -2.7], [2.8, 0.6], [3.5, 0]]); armL[2] = 0.7 * up; armR[2] = -armL[2]; laju = 12 + 60 * up; shut = key(u, [[0, 0], [0.2, 1], [0.6, 1], [0.75, 0]]); break;
      }
      case 'dukung': { const k = key(a, [[0, 0], [0.25, 1], [0.75, 1], [1, 0]]); lean = -0.3 * k; H = [-0.15 * k, 0, 0.25 * k]; shut = k; laju = 7 - 5 * k; armL[0] = armR[0] = -0.4 * k; armL[2] = 0.5 * k; armR[2] = -armL[2]; if (a > 1) this.stop(); break; } // baling-baling melambat, bersandar
      case 'putar': { const h = this.hentak = Math.max(0, (this.hentak ?? 0) - dt * 5); lean = 0.25 + 0.25 * h; armL[0] = -1.7 + sin(a * 5) * 0.35 - 0.5 * h; armR[0] = -1.7 - sin(a * 5) * 0.35 - 0.5 * h; H = [0.15, sin(a * 5) * 0.2, 0]; laju = 14 + 24 * h; break; }
      case 'kena': lean = key(a, [[0, 0], [0.08, -0.55], [0.3, -0.2], [0.55, 0]]); H = [key(a, [[0, 0], [0.08, -0.7], [0.3, 0.2], [0.5, 0]]), 0, sin(a * 40) * 0.2 * clamp(1 - a * 2)]; z = key(a, [[0, 0], [0.1, -0.4], [0.5, 0]]); shut = key(a, [[0, 1], [0.25, 1], [0.4, 0]]); laju = 3; armL[2] = 0.8 * key(a, [[0, 1], [0.5, 0]]); armR[2] = -armL[2]; if (a > 0.55) this.stop(); break;
      case 'jatuh': roll = key(a, [[0, 0], [0.2, -0.22], [0.65, 1.42], [0.75, 1.34], [0.85, 1.42]]); y = key(a, [[0, 0], [0.2, 0.15], [0.65, 0.3]]); shut = ease(a / 0.6); laju = Math.max(0, 8 - a * 8); H = [0, 0, 0]; break;
      case 'bangun': roll = key(a, [[0, 1.42], [0.4, 1.35], [0.85, -0.12], [1.15, 0]]); y = key(a, [[0, 0.3], [0.4, 0.3], [0.85, 0.12], [1, 0]]); shut = key(a, [[0, 1], [0.6, 1], [0.9, 0]]); if (a > 1.35) this.stop(); break;
      case 'senang': y = abs(sin(a * 7)) * 0.35; H = [0, sin(a * 7) * 0.9, 0]; armL[0] = armR[0] = -2.6 + sin(a * 14) * 0.2; shut = 0.5; laju = 34; break;
    }
    if (this.tiup > 0) { this.tiup = Math.max(0, this.tiup - dt * 2.2); laju = 52; H[0] += 0.25 * this.tiup; }
    if (this.act === 'jatuh' || this.act === 'bangun') { this.model.rotation.z = roll; roll = 0; }
    if (this.act === 'sapu' || abs(this.maju) > 0.02) z = this.maju += (z - this.maju) * Math.min(1, dt * 34);
    this.model.position.set(0, y, z); this.model.rotation.y = spin; this.squash.to(sq, dt); this.laju += (laju - this.laju) * Math.min(1, dt * 9); this.putaran = (this.putaran + this.laju * dt) % (PI * 2);
    const L = this.lean.to(lean, dt), S = this.sway.to(roll, dt), kx = this.kepala.to(H[0] - L * 0.5, dt), kz = this.kepalaS.to(H[2] - S * 0.6, dt);
    this.rot('hip', L * 0.25, tw * 0.3, S * 0.4); this.rot('mid', L * 0.4, tw * 0.35, S * 0.45); this.rot('top', L * 0.45, tw * 0.35, S * 0.45); this.rot('kepala', kx, H[1], kz); this.rot('baling', 0, 0, this.putaran);
    const e = this.ekor.to(clamp(-this.fwd * 0.05, -0.5, 0.5), dt), es = this.ekorS.to(clamp(this.side * 0.08, -0.6, 0.6) + sin(t * 1.7) * 0.12, dt); this.chain('kabel', 4, e * 0.4 + sin(st * 2) * 0.06 * run, es * 0.45, 0);
    const w = clamp(this.laju / 40); for (let i = 0; i < 3; i++) this.rot(`pita${i}`, 0.35 * (1 - w) - 0.05 + sin(t * (6 + w * 16) - i * 1.1) * (0.12 + 0.2 * w), sin(t * (5 + w * 12) - i) * 0.2, 0);
    this.garis.forEach((o, i) => { o.visible = i < this.angin && this.act !== 'jatuh'; o.rotation.z = this.putaran * 0.5 + t * (3 + i) + i * 2.1; });
    this.eyes(shut, H[1] * 0.4, 0); this.rot('browL', 0, 0, this.duel ? -0.32 : 0.05); this.rot('browR', 0, 0, this.duel ? 0.32 : -0.05);
    for (const [n, A, s] of [['L', armL, 1], ['R', armR, -1]]) { this.rot(`arm${n}0`, A[0], 0, A[2] + s * 0.1 * run); this.rot(`arm${n}1`, -abs(A[0]) * 0.3 - 0.2 * run, 0, 0); }
    for (const [n, ph] of [['L', 0], ['R', PI]]) { const q = sin(st + ph), u2 = Math.max(0, cos(st + ph)); this.rot(`leg${n}0`, -q * 0.8 * run - lean * 0.2 + kick); this.rot(`leg${n}1`, (q * 0.45 + u2 * 0.7) * run + lean * 0.2); }
  }
}
