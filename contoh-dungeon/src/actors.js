import * as THREE from 'three';
import { ink, paint } from './look.js';
import { Actor, Spring, clamp, ease, key } from './rig.js';
const { sin, cos, abs, PI } = Math;

/** Pemain. Aksi: sabet, tembak, tendang, ulti, dukung, kena, bangun, jatuh. */
export class Mugsy extends Actor {
  constructor(src, sendok) {
    super(src, { paint: { scale: 5, rim: 0.4, wash: 0.13 } }); this.jarak = 3; this.maju = 0; this.cabut = 0;
    this.kopi = new Spring(2.2, 0.12); this.kopiS = new Spring(2, 0.12); this.sendok = new Spring(3.2, 0.2);
    this.height = 1.5; this.duel = 0; this.ut = 0; this.isi = 1; // ut: waktu adegan ulti; isi: kopi dalam mug, 0..1
    this.pasang(sendok);
  }
  /** Sendok genggam menempel di tangan kanan; pose istirahatnya menghadap ke depan. */
  pasang(src) {
    const mat = paint({ scale: 7, rim: 0.5 }), line = ink('#3a1f1a', 0.0018), g = this.sendokT = new THREE.Group(), h = this.bones.armR1;
    src.traverse((o) => { if (o.isMesh) { const m = new THREE.Mesh(o.geometry, mat); m.castShadow = true; g.add(m, new THREE.Mesh(o.geometry, line)); } });
    const w = h.b.getWorldPosition(new THREE.Vector3()), hand = new THREE.Vector3(-0.75, 0.43, 0.27); this.root.worldToLocal(w);
    g.position.copy(hand.sub(w)).applyQuaternion(h.inv); g.quaternion.copy(h.inv).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(1.35, 0, 0))); g.visible = false; h.b.add(g);
  }
  animate(dt) {
    const t = this.time, run = clamp(this.speed / 5), a = this.actT;
    this.stride += dt * (4 + this.speed * 1.55) * run;
    const st = this.stride;
    // napas dan berat badan berpindah kaki
    let sq = sin(t * 2.1) * 0.022 * (1 - run) + (abs(sin(st)) - 0.5) * 0.11 * run;
    let lean = this.fwd * 0.035, tw = 0, roll = sin(t * 1.05) * 0.035 * (1 - run) + sin(st) * 0.09 * run, y = abs(sin(st)) * 0.13 * run, z = 0;
    let armL = [0, 0, 0], armR = [0, 0, 0], shut = this.shut, flip = 0, spin = 0, kick = 0, pedang = 0, look = [sin(t * 0.43) * 0.5 * (1 - run), 0];
    armL[0] = sin(st) * 0.9 * run + sin(t * 2.1) * 0.05; armR[0] = -sin(st) * 0.9 * run + sin(t * 2.1 + 0.4) * 0.05;
    if (this.duel && !run) { lean += 0.1; sq -= 0.03; armL[0] -= 0.7; armR[0] -= 0.9; y += abs(sin(t * 3.2)) * 0.03; }
    switch (this.act) {
      case 'sabet': { // cabut sendok, melesat, tebas dari atas, putar menebas mendatar, melompat pulang
        pedang = a < 0.86 ? 1 : 0; const J = this.jarak; z = key(a, [[0, 0], [0.1, -0.25], [0.26, J], [0.56, J], [0.82, 0]]); y = key(a, [[0.1, 0], [0.18, 0.35], [0.27, 0], [0.56, 0], [0.68, 0.7], [0.82, 0]]);
        lean = key(a, [[0, 0], [0.1, -0.35], [0.28, 0.75], [0.4, 0.2], [0.6, 0], [0.82, 0.15], [1, 0]]); sq += key(a, [[0, 0], [0.09, -0.24], [0.18, 0.2], [0.3, -0.12], [0.5, 0], [0.7, 0.12], [0.84, -0.2], [1, 0]]);
        tw = key(a, [[0, 0], [0.1, -0.6], [0.28, 0.5], [0.36, 0.3], [0.56, 0]]); spin = -PI * 2 * ease((a - 0.34) / 0.22);
        armR[0] = key(a, [[0, 0], [0.1, -3], [0.22, -2.7], [0.3, -0.3], [0.38, -0.6], [0.58, -0.6], [0.8, 0]]); armR[2] = key(a, [[0.3, 0], [0.38, -1.3], [0.56, -1.3], [0.75, 0]]); armL[0] = key(a, [[0, 0], [0.12, 0.9], [0.6, 0.6], [0.9, 0]]); armL[2] = key(a, [[0, 0], [0.12, 0.9], [0.6, 0.9], [0.9, 0]]);
        if (a > 1.02) this.stop(); break;
      }
      case 'tembak': // menunduk seperti meriam; tiap semburan mendorong badannya mundur
        lean = key(a, [[0, 0], [0.16, -0.45], [0.27, 1.2], [0.7, 1.1], [0.95, 0]]); z = key(a, [[0, 0], [0.26, 0.3], [0.7, -0.15], [0.95, 0]]); for (const p of [0.3, 0.42, 0.54]) { const k = key(a, [[p - 0.02, 0], [p + 0.02, 1], [p + 0.11, 0]]); z -= 0.18 * k; sq -= 0.13 * k; lean -= 0.18 * k; }
        sq += key(a, [[0, 0], [0.15, 0.2], [0.27, -0.08], [0.8, 0]]); shut = 0.45; armL[0] = armR[0] = key(a, [[0, 0], [0.2, 0.8], [0.7, 0.8], [0.95, 0]]); armL[2] = key(a, [[0, 0], [0.2, 0.6], [0.7, 0.6], [0.95, 0]]); armR[2] = -armL[2]; if (a > 0.98) this.stop(); break;
      case 'tendang': { // lari kecil, terbang dua kaki di depan, memantul salto pulang
        const J = this.jarak; z = key(a, [[0, 0], [0.13, -0.4], [0.36, J], [0.44, J], [0.88, 0]]); y = key(a, [[0.13, 0], [0.26, 0.75], [0.42, 0.65], [0.62, 1.3], [0.88, 0]]); flip = key(a, [[0.14, 0], [0.32, -1.3], [0.42, -1.3], [0.86, -PI * 2]]); if (a > 0.86) flip = 0;
        kick = key(a, [[0.14, 0], [0.24, 0.9], [0.35, -0.35], [0.42, -0.35], [0.6, 0]]); sq += key(a, [[0, 0], [0.12, -0.26], [0.24, 0.05], [0.35, 0.3], [0.4, -0.25], [0.55, 0], [0.87, 0], [0.93, -0.24], [1.1, 0]]);
        armL[2] = key(a, [[0, 0], [0.2, 1.3], [0.8, 0.9], [0.95, 0]]); armR[2] = -armL[2]; if (a > 1.12) this.stop(); break;
      }
      case 'ulti': { // waktunya dari ulti.js: jongkok bergetar, melesat berputar, berselancar, salto mendarat
        const u = this.ut, surf = key(u, [[1.6, 0], [1.85, 1], [2.75, 1], [2.9, 0]]);
        sq += key(u, [[0, 0], [0.8, -0.27], [0.97, -0.34], [1.1, 0.34], [1.5, 0.05], [2.85, 0], [3.55, 0.1], [3.66, -0.3], [3.95, 0]]) + (u < 1 ? sin(u * 70) * 0.02 * u : 0);
        shut = key(u, [[0, 0], [0.15, 1], [0.62, 1], [0.72, 0]]); spin = PI * 4 * ease((u - 1.02) / 0.62); look = [0, 0];
        lean = key(u, [[0, 0], [0.8, 0.32], [1.1, -0.35], [1.7, 0], [2.3, 0.15], [2.6, -0.4], [2.85, 1.1], [3.2, 0.3], [3.66, 0.5], [4, 0.1]]); roll += surf * sin(u * 5) * 0.16;
        const A = key(u, [[0, 0], [0.8, 0.8], [1.08, -2.9], [1.6, -2.4], [1.85, -0.4], [2.5, -0.4], [2.65, -2.8], [2.88, 0.6], [3.7, 0.7], [4.05, 0]]); armL[0] = A; armR[0] = A; armL[2] = surf * 1.15 + key(u, [[0, 0], [0.8, 0.6], [1, 0]]); armR[2] = -armL[2];
        flip = key(u, [[2.92, 0], [3.5, -PI * 2]]); if (u > 3.5) flip = 0; break;
      }
      case 'putar': { // menarik roda katup bergantian; setiap huruf menyentak
        const h = this.hentak = Math.max(0, (this.hentak ?? 0) - dt * 5); lean = 0.35 + 0.3 * h; sq += -0.05 + 0.1 * h; armL[0] = -1.6 + sin(a * 5) * 0.35 - 0.5 * h; armR[0] = -1.6 - sin(a * 5) * 0.35 - 0.5 * h; tw = sin(a * 5) * 0.16; look = [0.35, 0]; break;
      }
      case 'dukung': // meneguk dan lega
        lean = key(a, [[0, 0], [0.25, -0.35], [0.6, -0.35], [0.8, 0.1], [1, 0]]); sq += key(a, [[0, 0], [0.2, -0.1], [0.45, 0.16], [0.7, 0.1], [0.95, 0]]); shut = key(a, [[0, 0], [0.2, 1], [0.75, 1], [0.95, 0]]);
        armL[0] = armR[0] = key(a, [[0, 0], [0.25, -2.5], [0.7, -2.5], [1, 0]]); if (a > 1) this.stop(); break;
      case 'kena':
        lean = key(a, [[0, 0], [0.08, -0.75], [0.3, -0.35], [0.55, 0]]); z = key(a, [[0, 0], [0.1, -0.4], [0.5, 0]]); sq += key(a, [[0, 0], [0.06, -0.24], [0.2, 0.1], [0.45, 0]]); shut = key(a, [[0, 1], [0.25, 1], [0.4, 0]]);
        armL[2] = 0.8 * key(a, [[0, 1], [0.5, 0]]); armR[2] = -armL[2]; if (a > 0.55) this.stop(); break;
      case 'jatuh':
        roll = key(a, [[0, 0], [0.2, -0.25], [0.6, 1.5]]) ; y = key(a, [[0, 0], [0.2, 0.25], [0.6, 0.42]]); shut = ease(a / 0.6); break;
      case 'bangun':
        roll = key(a, [[0, 1.5], [0.4, 1.4], [0.85, -0.15], [1.15, 0]]); y = key(a, [[0, 0.42], [0.4, 0.42], [0.85, 0.2], [1, 0]]); shut = key(a, [[0, 1], [0.6, 1], [0.9, 0]]); sq += key(a, [[0.8, 0], [1, -0.18], [1.3, 0]]); if (a > 1.35) this.stop(); break;
      case 'senang':
        y = abs(sin(a * 7)) * 0.4; sq += cos(a * 14) * 0.08; armL[0] = armR[0] = -2.7 + sin(a * 14) * 0.2; shut = 0.55; roll = sin(a * 7) * 0.14; break;
    }
    if (this.act === 'jatuh' || this.act === 'bangun') { this.model.rotation.z = roll; roll = 0; }
    if (this.act === 'sabet' || this.act === 'tendang' || Math.abs(this.maju) > 0.02) z = this.maju += (z - this.maju) * Math.min(1, dt * 34); // jurus yang dipotong jurus lain tidak melompat posisinya
    this.model.position.set(0, y, z); this.model.rotation.y = spin;
    this.sendokT.visible = pedang > 0; for (const n of ['spH', 'spM', 'spT']) this.bones[n].b.scale.setScalar(pedang ? 0.001 : 1);
    if (flip) { this.model.rotation.x = flip; this.model.position.y += 0.75 * (1 - cos(flip)); this.model.position.z -= 0.75 * sin(flip); }
    this.squash.to(sq, dt);
    const L = this.lean.to(lean, dt), S = this.sway.to(roll, dt);
    // badan menekuk bertingkat, bukan miring seperti papan
    this.rot('hip', L * 0.35, tw * 0.4, S * 0.5); this.rot('mid', L * 0.4, tw * 0.4, S * 0.6); this.rot('top', L * 0.3, tw * 0.3, S * 0.5);
    this.rot('kopi', -this.kopi.to(L * 0.7 + this.fwd * 0.02, dt) * 0.8, 0, -this.kopiS.to(S + this.side * 0.02, dt) * 0.9);
    // rebah: kopi tumpah habis lewat bibir mug; permukaannya turun ke dasar
    this.isi += ((this.act === 'jatuh' && a > 0.3 ? 0 : this.act === 'bangun' && a < 0.8 ? 0 : 1) - this.isi) * Math.min(1, dt * 3.2);
    const kp = this.bones.kopi; kp.b.position.copy(kp.pos); kp.b.position.y -= 0.62 * (1 - this.isi); kp.b.scale.setScalar(0.8 + 0.2 * this.isi);
    this.rot('spoon', this.sendok.to(-L * 0.06 - this.squash.v * 0.006, dt), 0, S * 0.1); // terselip di sabuk: hanya ujungnya bergoyang
    this.eyes(shut, look[0], look[1]);
    const up = this.duel ? 0.06 : 0; this.rot('browL', 0, 0, this.duel ? -0.35 : up); this.rot('browR', 0, 0, this.duel ? 0.35 : -up);
    for (const [n, A, s] of [['L', armL, 1], ['R', armR, -1]]) { this.rot(`arm${n}0`, A[0], 0, A[2] + s * 0.12 * run); this.rot(`arm${n}1`, -abs(A[0]) * 0.35 - 0.2 * run, 0, 0); }
    for (const [n, ph] of [['L', 0], ['R', PI]]) {
      const w = sin(st + ph), up2 = Math.max(0, cos(st + ph));
      this.rot(`leg${n}0`, -w * 0.85 * run - lean * 0.25 + kick); this.rot(`leg${n}1`, (w * 0.5 + up2 * 0.75) * run + lean * 0.25);
    }
  }
}

/** Keroco. mode: jalan, siap (ancang-ancang menggigit), mati. */
export class Antsy extends Actor {
  constructor(src) { super(src, { paint: { scale: 8, rim: 0.45, wash: 0.12 }, line: 0.0016 }); this.height = 1.15; this.ph = Math.random() * 6; this.daun = new Spring(2.4, 0.18); }
  animate(dt) {
    const t = this.time + this.ph, run = clamp(this.speed / 2.2), a = this.actT;
    this.stride += dt * (3 + this.speed * 5);
    const st = this.stride; let sq = sin(t * 3.4) * 0.03 + abs(sin(st)) * 0.05 * run, pitch = 0, y = 0, z = 0, shut = this.shut, headY = sin(t * 1.3) * 0.25 * (1 - run);
    if (this.act === 'siap') { const k = ease(a / 0.7); pitch = -0.5 * k; sq -= 0.13 * k; z = -0.25 * k; headY = sin(a * 40) * 0.05 * k; }
    if (this.act === 'gigit') { pitch = key(a, [[0, -0.5], [0.12, 0.55], [0.4, 0]]); z = key(a, [[0, -0.25], [0.12, 1], [0.45, 0]]); y = key(a, [[0, 0], [0.08, 0.4], [0.2, 0]]); sq += key(a, [[0, 0.1], [0.12, 0.25], [0.22, -0.2], [0.45, 0]]); if (a > 0.5) this.stop(); }
    if (this.act === 'kejut') { y = key(a, [[0, 0], [0.12, 0.35], [0.28, 0]]); sq += key(a, [[0, 0.2], [0.3, -0.18], [0.5, 0]]); if (a > 0.5) this.stop(); }
    if (this.act === 'mati') { // terpental berputar, mendarat telentang
      y = key(a, [[0, 0], [0.22, 1.3], [0.52, 0.35]]); this.model.rotation.x = -PI * ease(a / 0.5); z = -1.6 * ease(a / 0.6); shut = 1; y += this.model.rotation.x < -1 ? 0.25 : 0;
      this.model.rotation.y = a * 1.5 * (a < 0.6 ? 1 : 0.6 / a); const gone = ease((a - 0.75) / 0.35); this.root.scale.setScalar(this.size * (1 - gone)); if (gone >= 1) this.root.visible = false;
    }
    this.model.position.set(0, y, z);
    this.squash.to(sq, dt);
    const L = this.lean.to(pitch, dt), tail = this.lag.to(-this.fwd * 0.05 - pitch * 0.6, dt), tw = sin(st) * 0.12 * run;
    this.rot('thorax', L * 0.6, tw, 0); this.rot('abd', tail + sin(t * 2.2) * 0.06, -tw * 1.8 + this.lagS.to(this.side * -0.06, dt), 0); this.rot('head', L * 0.4 + sin(t * 2.6) * 0.04, headY - tw, sin(t * 0.9) * 0.1);
    this.rot('leaf', this.daun.to(-L * 0.5 - this.squash.v * 0.03, dt), 0, 0);
    this.eyes(shut, headY);
    for (const [n, s] of [['L', 1], ['R', -1]]) {
      for (let i = 0; i < 3; i++) this.rot(`ant${n}${i}`, -tail * 0.5 + sin(t * 5 - i * 0.9 + s) * 0.09, 0, s * sin(t * 3.1 - i * 0.8) * 0.07);
      for (let i = 0; i < 3; i++) { const p = st + (i % 2) * PI + (s > 0 ? 0 : PI), f = this.act === 'mati' ? 1 : run; this.rot(`leg${n}${i}_0`, 0, -s * sin(p) * 0.45 * f, s * Math.max(0, cos(p)) * 0.4 * f); this.rot(`leg${n}${i}_1`, 0, 0, -s * Math.max(0, cos(p)) * 0.3 * f); }
    }
  }
}

/** Boss lantai 1. */
export class ChroachOne extends Actor {
  constructor(src) {
    super(src, { paint: { scale: 3.6, rim: 0.55, wash: 0.15 }, line: 0.0019 });
    this.height = 2.9; this.habitAt = 3; this.syal = new Spring(1.5, 0.2); this.tease = 0; this.angry = 0; this.shoe = true;
  }
  animate(dt) {
    const t = this.time, run = clamp(this.speed / 5), a = this.actT;
    this.stride += dt * (3 + this.speed * 1.5) * run; const st = this.stride;
    let sq = sin(t * 1.7) * 0.018, lean = this.fwd * 0.03, tw = 0, roll = sin(t * 0.85) * 0.05 * (1 - run), y = abs(sin(st)) * 0.16 * run, z = 0, hx = sin(t * 0.7) * 0.05, hy = sin(t * 0.37) * 0.22, hz = sin(t * 0.61) * 0.07;
    let half = 0.3, wing = sin(t * 1.7) * 0.02, whip = 0, kick = 0, lift = 0, knee = 0.06, lookX = hy, brow = 0;
    const arm = { L0: [sin(t * 1.7) * 0.06, 0], R0: [sin(t * 1.7 + 0.5) * 0.06, 0], L1: [sin(t * 1.7 + 1) * 0.09, 0], R1: [sin(t * 1.7 + 1.4) * 0.09, 0] };
    if (run > 0.1) { for (const k in arm) arm[k][0] += sin(st + (k[0] === 'L' ? 0 : PI) + (k[1] === '1' ? PI : 0)) * 0.8 * run; wing += 0.25 * run; }
    // kebiasaan kecil saat menunggu
    this.habitAt -= dt;
    if (!this.act && run < 0.1 && this.habitAt < 0) { this.play(['tali', 'ketuk', 'syal'][this.habitN = ((this.habitN ?? -1) + 1) % 3]); this.habitAt = 4 + Math.random() * 3; }
    switch (this.act) {
      case 'tali': { // membungkuk membetulkan tali sepatu
        const k = key(a, [[0, 0], [0.55, 1], [1.7, 1], [2.2, 0]]); lean = 1.55 * k; sq -= 0.13 * k; knee += 0.35 * k; hx = -0.35 * k; tw = -0.25 * k; const f = sin(a * 17) * 0.16 * k; arm.L0[0] = -0.65 * k + f; arm.R0[0] = -0.65 * k - f; if (a > 2.3) this.stop(); break;
      }
      case 'ketuk': { const k = key(a, [[0, 0], [0.25, 1], [1.5, 1], [1.8, 0]]); lift = Math.max(0, sin(a * 11)) * 0.4 * k; hz = 0.22 * k; arm.L0[1] = arm.R0[1] = 0; roll = -0.08 * k; arm.L1[0] = arm.R1[0] = -0.7 * k; if (a > 1.8) this.stop(); break; }
      case 'syal': { const k = key(a, [[0, 0], [0.35, 1], [1, 1], [1.4, 0]]); arm.R0[0] = -1.7 * k; hy = -0.5 * k; hx = -0.18 * k; whip = sin(a * 9) * 0.25 * k; if (a > 1.5) this.stop(); break; }
      case 'mendarat': sq += key(a, [[0, 0.25], [0.1, -0.42], [0.4, 0.14], [0.7, 0]]); wing += key(a, [[0, 1.2], [0.5, 0.9], [1, 0]]); lean = key(a, [[0, 0], [0.12, 0.6], [0.6, -0.15], [1, 0]]); arm.L0[1] = key(a, [[0, 1.2], [0.7, 0]]); arm.R0[1] = -arm.L0[1]; if (a > 1.2) this.stop(); break;
      case 'ancangTendang': { const k = ease(a / 0.7); lean = -0.35 * k; sq -= 0.1 * k; kick = 0.8 * k; tw = 0.45 * k; z = -0.35 * k; half = 0.1; brow = 1; arm.L0[0] = -0.8 * k; arm.R0[0] = 0.8 * k; hx = 0.25 * k; break; }
      case 'tendang': kick = key(a, [[0, 0.8], [0.13, -1.75], [0.3, -1.4], [0.7, 0]]); z = key(a, [[0, -0.35], [0.13, 2.1], [0.32, 1.9], [0.8, 0]]); lean = key(a, [[0, -0.3], [0.13, -0.55], [0.5, -0.2], [0.8, 0]]); tw = key(a, [[0, 0.45], [0.13, -0.35], [0.7, 0]]); sq += key(a, [[0, 0], [0.12, 0.16], [0.3, -0.08], [0.6, 0]]); y = key(a, [[0, 0], [0.12, 0.35], [0.4, 0]]); brow = 1; if (a > 0.85) this.stop(); break;
      case 'ancangLempar': { const k = ease(a / 0.6), h = ease((a - 0.6) / 0.8); lean = 0.9 * k * (1 - h) - 0.35 * h; arm.R0[0] = -0.7 * k * (1 - h) - 3.2 * h; arm.R1[0] = -0.5 * h; tw = -0.7 * h; lift = 0.7 * k * (1 - h); sq += sin(a * 30) * 0.012 * h; half = 0.05; brow = 1; hx = -0.1; wing += 0.15 * h + abs(sin(a * 26)) * 0.2 * h; break; }
      case 'lempar': arm.R0[0] = key(a, [[0, -3.3], [0.14, -0.6], [0.5, 0]]); tw = key(a, [[0, -0.7], [0.14, 0.7], [0.6, 0]]); lean = key(a, [[0, -0.35], [0.14, 0.75], [0.7, 0]]); sq += key(a, [[0, 0], [0.12, 0.15], [0.35, -0.1], [0.6, 0]]); if (a > 0.8) this.stop(); break;
      case 'zigzag': lean = 0.45; hx = -0.35; half = 0.12; wing = 0.35; roll = -this.side * 0.05; break;
      case 'ejek': { const k = key(a, [[0, 0], [0.15, 1], [0.95, 1], [1.2, 0]]); hz = 0.32 * k; hx = -0.15 * k; half = 0.52; sq += abs(sin(a * 14)) * 0.05 * k; arm.L1[0] = arm.R1[0] = -1.1 * k; lookX = 0; hy = 0; if (a > 1.2) this.stop(); break; }
      case 'sentil': whip = key(a, [[0, 0], [0.24, -0.5], [0.36, 0.62], [0.6, 0.1], [0.9, 0]]); hx = key(a, [[0, 0], [0.24, -0.6], [0.36, 0.75], [0.7, 0]]); lean = key(a, [[0, 0], [0.24, -0.3], [0.36, 0.7], [0.8, 0]]); z = key(a, [[0, 0], [0.36, 0.9], [0.8, 0]]); brow = 1; if (a > 0.95) this.stop(); break;
      case 'seruduk': lean = key(a, [[0, -0.3], [0.1, -0.35], [0.24, 1.25], [0.5, 0.8], [0.85, 0]]); hx = key(a, [[0, 0], [0.24, 0.5], [0.8, 0]]); wing = 1 + sin(a * 60) * 0.25; for (const k in arm) arm[k][0] = key(a, [[0, 0], [0.2, 1.1], [0.8, 0]]); y = key(a, [[0, 0], [0.2, 0.45], [0.45, 0]]); z = key(a, [[0, 0], [0.24, 0.9], [0.8, 0]]); brow = 1; if (a > 0.9) this.stop(); break;
      case 'melongo': { const k = ease(a / 0.25); lean = -0.32 * k; hx = -0.6 * k; hy = 0; hz = 0; half = -0.2; lookX = 0; sq += sin(a * 46) * 0.012; whip = -0.25 * k + sin(a * 30) * 0.05; for (const q in arm) arm[q][0] = -1.5 * k + sin(a * 38 + q.charCodeAt(1)) * 0.14; knee += 0.18 * k; break; }
      case 'terpental': { const k = key(a, [[0, 0], [0.18, 1], [0.6, 1], [1.05, 0]]); this.model.rotation.x = -0.95 * k; half = 0.95; wing = 1.1 * k; const f = sin(a * 26) * 0.35 * k; for (const q in arm) arm[q][0] = -1.6 * k + f * (q[0] === 'L' ? 1 : -1); kick = -0.8 * k + f; lift = 0.8 * k; sq += key(a, [[0, -0.3], [0.12, 0.2], [0.58, 0], [0.68, -0.28], [0.95, 0]]); if (a > 1.2) this.stop(); break; }
      case 'kena': lean = key(a, [[0, 0], [0.07, -0.55], [0.3, -0.2], [0.5, 0]]); z = key(a, [[0, 0], [0.08, -0.35], [0.45, 0]]); sq += key(a, [[0, 0], [0.06, -0.16], [0.2, 0.08], [0.45, 0]]); half = 0.9; wing += 0.5 * key(a, [[0, 1], [0.45, 0]]); tw = 0.3 * key(a, [[0, 1], [0.45, 0]]); if (a > 0.5) this.stop(); break;
      case 'pusing': roll = sin(a * 5) * 0.22; lean = cos(a * 5) * 0.15; hz = sin(a * 5 + 1) * 0.35; half = 0.75; arm.L0[0] = arm.R0[0] = 0.2; lookX = sin(a * 9); break;
      case 'tumbang': { const k = ease((a - 0.5) / 0.55); roll = a < 0.5 ? sin(a * 18) * 0.12 : 0; this.model.rotation.x = -1.5 * k; y = 0.4 * k + key(a, [[0.95, 0], [1.1, 0.18], [1.25, 0]]); half = key(a, [[0, 0.3], [1.3, 1]]); wing += 0.9 * k; sq += key(a, [[1, 0], [1.08, -0.15], [1.35, 0]]); const tr = sin(a * 24) * 0.25 * key(a, [[1, 1], [2.2, 0]]); for (const q in arm) arm[q][0] = -1.4 * k + tr; kick = -0.9 * k + tr; lift = 0.9 * k; break; }
    }
    this.model.position.set(0, y, z);
    this.squash.to(sq, dt);
    const L = this.lean.to(lean, dt), S = this.sway.to(roll, dt), T = tw;
    this.rot('hip', L * 0.35, T * 0.35, S * 0.4); this.rot('spine', L * 0.35, T * 0.35, S * 0.4); this.rot('chest', L * 0.3, T * 0.3, S * 0.4);
    this.rot('head', hx - L * 0.45, hy - T * 0.7, hz - S * 0.6);
    const lag = this.lag.to(-L * 0.5 - this.fwd * 0.045 + whip * 2, dt), lagS = this.lagS.to(-S - this.side * 0.05, dt), sy = this.syal.to(-this.fwd * 0.07 - L * 0.4 - this.squash.v * 0.02, dt);
    this.rot('wingL', -wing * 0.35, 0, wing * 0.8); this.rot('wingR', -wing * 0.35, 0, -wing * 0.8);
    for (let i = 0; i < 5; i++) for (const [n, s] of [['L', 1], ['R', -1]]) this.rot(`ant${n}${i}`, lag * 0.42 + sin(t * 2.4 - i * 0.75 + s * 0.6) * 0.075, 0, lagS * 0.25 + s * sin(t * 1.9 - i * 0.8) * 0.06);
    for (let i = 0; i < 3; i++) this.rot(`scarf${i}`, sy * 0.5 + sin(t * 2.7 - i) * 0.09 - 0.1 * run, sin(t * 2.1 - i * 0.9) * 0.12, whip * 0.5);
    this.eyes(Math.max(this.shut, half), clamp(lookX, -0.7, 0.7)); this.rot('browL', 0, 0, -0.3 * brow); this.rot('browR', 0, 0, 0.3 * brow);
    for (const n of ['L', 'R']) for (const j of ['0', '1']) { const A = arm[n + j]; this.rot(`arm${n}${j}_0`, A[0], 0, A[1]); this.rot(`arm${n}${j}_1`, -abs(A[0]) * 0.25, 0, 0); }
    for (const [n, ph] of [['L', 0], ['R', PI]]) {
      const w = sin(st + ph), up = Math.max(0, cos(st + ph)), k = n === 'R' ? kick : 0, l = n === 'L' ? lift : lift * (this.act === 'tumbang' || this.act === 'ancangLempar' ? 1 : 0);
      const h = -w * 0.8 * run + k - l * 0.5 - knee, kn = up * 1.0 * run + knee * 2 + l * 0.3 + Math.max(0, k) * 0.7;
      this.rot(`leg${n}0`, h); this.rot(`leg${n}1`, kn); this.rot(`foot${n}`, -(h + kn) * (k < 0 ? 0.25 : 0.95) - l * 0.35);
    }
    this.bones.footR.b.scale.setScalar(this.shoe ? 1 : 0.001);
  }
}

/** Keroco terbang Level 2. Aksi: incar, sambar, terpelanting. */
export class Buzzo extends Actor {
  constructor(src) { super(src, { paint: { scale: 7, rim: 0.55, wash: 0.14 }, line: 0.0017 }); this.height = 1; this.ekor = new Spring(1.8, 0.2); }
  animate(dt) {
    const t = this.time, a = this.actT; let y = sin(t * 3.1) * 0.12 + sin(t * 1.3) * 0.08, pitch = this.fwd * 0.07, roll = -this.side * 0.08 + sin(t * 1.7) * 0.06, sq = sin(t * 6) * 0.02, flap = sin(t * 62), shut = Math.max(this.shut, 0.12), hy = sin(t * 0.9) * 0.25, nose = sin(t * 2.4) * 0.08;
    if (this.act === 'incar') { pitch = -0.35; hy = 0; y += sin(a * 50) * 0.025; sq += 0.08 * ease(a / 0.8); shut = 0.4; nose = -0.35; }
    if (this.act === 'sambar') { pitch = 0.55; hy = 0; sq += 0.16; shut = 0.3; }
    if (this.act === 'terpelanting') { this.model.rotation.set(a * 13, a * 5, a * 9); shut = 1; flap = 0.3; sq = sin(a * 20) * 0.12; }
    this.model.position.y = y; this.squash.to(sq, dt); const L = this.lean.to(pitch, dt), S = this.sway.to(roll, dt), e = this.ekor.to(-this.fwd * 0.09 - L * 0.5, dt);
    this.rot('body', L * 0.7, 0, S); this.rot('ekor', e + sin(t * 2.7) * 0.09, sin(t * 2) * 0.1, 0); this.rot('head', -L * 0.35, hy, sin(t * 1.4) * 0.09); this.rot('nose', nose, 0, 0);
    this.rot('wingL', 0, 0, 0.25 + flap * 0.75); this.rot('wingR', 0, 0, -0.25 - flap * 0.75);
    for (const [n, s] of [['L', 1], ['R', -1]]) for (let i = 0; i < 2; i++) this.rot(`ant${n}${i}`, e * 0.5 + sin(t * 6 - i + s) * 0.1, 0, 0);
    this.eyes(shut, hy);
  }
}

/** Kompor checkpoint. */
export class Kompor extends Actor {
  constructor(src) { super(src, { paint: { scale: 5, rim: 0.3, wash: 0.18 } }); this.on = 0; this.lit = false; }
  animate(dt) {
    this.on += ((this.lit ? 1 : 0) - this.on) * Math.min(1, dt * 3); const t = this.time;
    this.squash.to(this.on * sin(t * 9) * 0.008, dt);
    this.rot('ceret', sin(t * 13) * 0.014 * this.on, 0, sin(t * 17) * 0.018 * this.on);
    this.rot('tutup', abs(sin(t * 11)) * 0.12 * this.on, 0, sin(t * 23) * 0.07 * this.on);
  }
}
