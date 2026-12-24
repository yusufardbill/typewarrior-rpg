// Dunia Level 5: gua lumut yang tenang, payung jamur di atas jurang, spora bercahaya.
import * as THREE from 'three';
import { loadModel, paint } from './look.js';
import { Dunia } from './dunia.js';
import { PINTU } from './alur.js';
export class Kebun extends Dunia {
  async load() {
    await this.ruangan('kebun', PINTU, { bg: '#2f5a5c', langit: '#bfe6dc', tanah: '#5f7a58', matahari: '#ffe3a4', kabut: [14, 48] }, { wash: 0.28, rim: 0.16 }); const S = this.scene; this.lampuGantung([], '#8fe0c4');
    const P = await loadModel('payung'), bm = paint({ scale: 3, rim: 0.6 }); this.payung = Array.from({ length: 33 }, () => { const g = P.clone(); g.traverse((o) => { if (o.isMesh) { o.material = bm; o.castShadow = o.receiveShadow = true; } }); g.visible = false; S.add(g); return { g, y: 0, ty: 0, ay: 0, v: 0, s: 1 }; });
    this.pulau = this.payung[32]; Object.assign(this.pulau, { s: 2.1, y: 0, ty: 0 }); this.pulau.g.visible = true; this.pulau.g.position.set(0, 0, -6.8);
    // berkas cahaya hijau lembut dari celah atap
    this.berkas = [[-2.6, 6, 0.3], [2.8, -7, -0.25], [-2.4, -18, 0.25], [2.2, -23, -0.3], [-3, -34, 0.25], [2.6, -30, -0.2]].map(([x, z, r]) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1.7, 7, 18, 1, true), this.beamMat); m.position.set(x, 3.2, z); m.rotation.z = r; m.renderOrder = 6; S.add(m); return m; });
  }
  update(dt, me) {
    for (const q of this.payung) { if (!q.g.visible) continue; q.v += ((q.ty - q.y) * 60 - q.v * 7) * dt; q.y += q.v * dt; q.g.position.y = q.y + Math.sin(this.t * 1.3 + q.g.position.x * 3 + q.g.position.z) * 0.03; q.g.scale.setScalar(q.s); q.g.rotation.z = Math.sin(this.t + q.g.position.z) * 0.03; }
    if (Math.random() < dt * 9) { const c = ['#b8ffd8', '#ffe9a0', '#d8c0ff'][Math.floor(Math.random() * 3)]; this.puffs.one(-7 + Math.random() * 14, Math.random() * 3, me.root.position.z + 3 - Math.random() * 15, (Math.random() - 0.5) * 0.2, 0.16, 0, c, { life: 5, g: 0.02, s0: 0.05, s1: 0.09, a: 0.95 }); }
    this.kamera(dt); super.update(dt, me, me);
  }
}
