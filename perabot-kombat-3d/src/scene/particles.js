// Satu InstancedMesh berisi 160 partikel. Slot mati dipakai ulang; tidak ada alokasi saat meledak.
import * as THREE from 'three';

const MAX = 160;
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
const _axis = new THREE.Vector3(0.6, 0.7, 0.38).normalize(), _c = new THREE.Color();

// speed, up, gravity, life, size, spread
const KINDS = {
  hit: [5, 2.6, -11, 0.5, 0.13, 0.2],
  splash: [4.2, 4, -13, 0.65, 0.15, 0.3],
  steam: [1.3, 2.6, 1.2, 0.95, 0.2, 0.35],
  frost: [3.2, 1.6, -2.5, 0.8, 0.14, 0.4],
  spark: [7.5, 2.4, -7, 0.32, 0.08, 0.2],
  dust: [4.6, 2.2, -1.6, 0.9, 0.17, 0.5],
  heal: [1.1, 3, 0.6, 0.95, 0.11, 0.6],
  confetti: [5, 7.5, -10, 1.5, 0.15, 0.3],
};
const CONFETTI = [0xffb454, 0xff5a3c, 0x7be3a4, 0x8fb6ff, 0xf4e6cf];

export class Particles {
  constructor(scene) {
    this.geometry = new THREE.BoxGeometry(1, 1, 1);
    this.material = new THREE.MeshBasicMaterial({ toneMapped: false });
    this.mesh = new THREE.InstancedMesh(this.geometry, this.material, MAX);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.pos = new Float32Array(MAX * 3);
    this.vel = new Float32Array(MAX * 3);
    this.life = new Float32Array(MAX);
    this.max = new Float32Array(MAX).fill(1);
    this.size = new Float32Array(MAX);
    this.grav = new Float32Array(MAX);
    this.next = 0;
    this.alive = 0;
    _m.makeScale(0, 0, 0);
    for (let i = 0; i < MAX; i++) { this.mesh.setMatrixAt(i, _m); this.mesh.setColorAt(i, _c.setHex(0xffffff)); }
    scene.add(this.mesh);
  }

  /** dx,dz: arah dominan opsional. color: angka hex. */
  burst(kind, x, y, z, count, color, dx = 0, dz = 0) {
    const [speed, up, gravity, life, size, spread] = KINDS[kind];
    for (let n = 0; n < count; n++) {
      const i = this.next, j = i * 3;
      this.next = (i + 1) % MAX;
      const a = Math.random() * Math.PI * 2, v = speed * (0.35 + Math.random() * 0.65);
      this.pos[j] = x + (Math.random() - 0.5) * spread * 2;
      this.pos[j + 1] = y + (Math.random() - 0.5) * spread * 2;
      this.pos[j + 2] = z + (Math.random() - 0.5) * spread * 2;
      this.vel[j] = Math.cos(a) * v * 0.6 + dx * v;
      this.vel[j + 1] = up * (0.4 + Math.random() * 0.8);
      this.vel[j + 2] = Math.sin(a) * v * 0.6 + dz * v;
      this.life[i] = this.max[i] = life * (0.6 + Math.random() * 0.5);
      this.size[i] = size * (0.6 + Math.random() * 0.8);
      this.grav[i] = gravity;
      _c.setHex(kind === 'confetti' ? CONFETTI[n % CONFETTI.length] : color);
      this.mesh.setColorAt(i, _c);
    }
    this.mesh.instanceColor.needsUpdate = true;
    this.alive = 1;
  }

  update(dt) {
    if (!this.alive) return;
    let alive = 0;
    for (let i = 0; i < MAX; i++) {
      if (this.life[i] <= 0) continue;
      const j = i * 3;
      this.life[i] -= dt;
      this.vel[j + 1] += this.grav[i] * dt;
      this.pos[j] += this.vel[j] * dt;
      this.pos[j + 1] += this.vel[j + 1] * dt;
      this.pos[j + 2] += this.vel[j + 2] * dt;
      if (this.pos[j + 1] < 0.05) { this.pos[j + 1] = 0.05; this.vel[j + 1] *= -0.35; this.vel[j] *= 0.7; this.vel[j + 2] *= 0.7; }
      const k = Math.max(0, this.life[i] / this.max[i]);
      const s = this.size[i] * Math.min(1, k * 1.7);
      _q.setFromAxisAngle(_axis, this.life[i] * 7 + i);
      _m.compose(_p.set(this.pos[j], this.pos[j + 1], this.pos[j + 2]), _q, _s.set(s, s, s));
      this.mesh.setMatrixAt(i, _m);
      if (this.life[i] > 0) alive++;
    }
    this.alive = alive;
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  clear() {
    _m.makeScale(0, 0, 0);
    for (let i = 0; i < MAX; i++) { this.life[i] = 0; this.mesh.setMatrixAt(i, _m); }
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  dispose() { this.mesh.dispose(); this.geometry.dispose(); this.material.dispose(); }
}
