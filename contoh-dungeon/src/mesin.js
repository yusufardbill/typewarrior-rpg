// Dunia Level 4: ban berjalan di atas lubang, tiga penekan, dan lampu lalu lintas yang dibedakan bentuk serta warnanya.
import * as THREE from 'three';
import { loadModel, paint } from './look.js';
import { Dunia } from './dunia.js';
import { PINTU } from './alur.js';
export const TEKAN = [-3.2, -6.8, -10.4];
const NYALA = { hijau: '#7dff8a', kuning: '#ffd24a', merah: '#ff4a38' };
export class Mesin extends Dunia {
  async load() {
    await this.ruangan('mesin', PINTU, { bg: '#2b3335', langit: '#a8c4c0', tanah: '#8a6448', matahari: '#ffc98a', kabut: [15, 46] }); const S = this.scene;
    this.lampuGantung([[-1.4, 8], [1.5, 2.6], [-1.4, -16.4], [1.6, -22.6], [-1.7, -30], [1.9, -36.6]], '#ffa63d');
    // ban: bilah yang terus bergeser ke selatan
    this.bilah = new THREE.InstancedMesh(new THREE.BoxGeometry(3.6, 0.16, 0.5), new THREE.MeshToonMaterial({ color: '#4a4a52' }), 21); this.bilah.receiveShadow = true; this.bilah.frustumCulled = false; this.geser = 0; this.laju = 1; const w = new THREE.Color(); for (let i = 0; i < 21; i++) this.bilah.setColorAt(i, w.set(i % 3 ? '#6b6a70' : '#a8793a')); S.add(this.bilah);
    const P = await loadModel('penekan'), bm = paint({ scale: 4, rim: 0.4 }); this.penekan = TEKAN.map((z) => { const g = P.clone(); g.traverse((o) => { if (o.isMesh) { o.material = bm; o.castShadow = o.receiveShadow = true; } }); g.position.set(0, 3.4, z); S.add(g); return { g, y: 3.4, v: 0 }; });
    this.lalin = [[2.95, 2.55, -12.35, 1], [-2.9, 3.0, -39.3, 1.25]].map(([x, y, z, k]) => {
      const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(k); g.add(new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.1, 0.3), new THREE.MeshToonMaterial({ color: '#23222b' }))); const L = {};
      const segitiga = new THREE.CircleGeometry(0.3, 3); segitiga.rotateZ(Math.PI / 2); for (const [n, geo, dy] of [['merah', new THREE.PlaneGeometry(0.46, 0.46), 0.64], ['kuning', segitiga, -0.02], ['hijau', new THREE.CircleGeometry(0.26, 20), -0.64]]) { const m = new THREE.MeshBasicMaterial({ color: '#3a3840', fog: false }), b = new THREE.Mesh(geo, m), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.halo, color: NYALA[n], blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0, fog: false })); b.position.set(0, dy, 0.16); s.position.set(0, dy, 0.3); s.scale.setScalar(1.7); g.add(b, s); L[n] = { m, s }; }
      S.add(g); return L;
    }); this.lampuKini = '';
  }
  set tanda(s) { this.lampuKini = s; for (const L of this.lalin) for (const n in L) { L[n].m.color.set(n === s ? NYALA[n] : '#3a3840'); L[n].s.material.opacity = n === s ? 0.8 : 0; } }
  update(dt, me) {
    const merah = this.lampuKini === 'merah', M = this.m4 ??= new THREE.Matrix4(); this.laju += ((merah ? 0.15 : 1) - this.laju) * Math.min(1, dt * 6); this.geser = (this.geser + dt * 1.5 * this.laju) % (0.545 * 3); for (let i = 0; i < 21; i++) this.bilah.setMatrixAt(i, M.makeTranslation(0, -0.09, -12.35 + ((i * 0.545 + this.geser) % (21 * 0.545)))); this.bilah.instanceMatrix.needsUpdate = true;
    this.penekan.forEach((q, i) => { const dekat = Math.abs(me.root.position.z - TEKAN[i]) < 1.5 && Math.abs(me.root.position.x) < 2, lewat = TEKAN[i] > me.root.position.z + 1.2, f = (this.t * 1.25 + i * 0.33) % 1, ty = merah && !lewat ? (f < 0.22 ? 0.18 : 0.18 + 2.6 * Math.min(1, (f - 0.22) / 0.6)) : 3.9; const t = Math.max(ty, dekat ? 2.5 : 0); const sebelum = q.y; q.y += (t - q.y) * Math.min(1, dt * (t < q.y ? 24 : 7)); q.g.position.y = q.y; if (sebelum > 0.45 && q.y <= 0.45) { this.shake = Math.max(this.shake, 0.14); this.hentak?.(i); this.puffs.burst({ x: 0, z: TEKAN[i] }, 0.1, 8, ['#c9c0b0', '#8a8078'], 3, { s0: 0.2, s1: 0.4, g: -2, up: 0.4, life: 0.5 }); } });
    for (const l of this.lampu) { const t = this.t + l.seri; l.g.rotation.z = Math.sin(t * 0.8) * 0.035; l.g.rotation.x = Math.sin(t * 0.63) * 0.03; }
    if (Math.random() < dt * 5) { const s = Math.random() < 0.5 ? -1 : 1, z = me.root.position.z - 1 - Math.random() * 9; this.puffs.one(s * 6.6, 0.4, z, -s * 0.5, 1.5, 0, '#e8efe6', { life: 1.8, g: 0.3, drag: 0.8, s0: 0.2, s1: 1.1, a: 0.28 }); }
    this.kamera(dt); super.update(dt, me, me);
  }
}
