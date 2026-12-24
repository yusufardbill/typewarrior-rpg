// Dunia Level 3: gardu tua, lampu gantung berkedip, dua papan sekering, dan lampu yang bisa mati.
import * as THREE from 'three';
import { loadModel, paint } from './look.js';
import { clamp } from './rig.js';
import { Dunia } from './dunia.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), W = new THREE.Color();
export const PINTU = [-4, -16, -27.9], PAPAN = [V(4.3, 2.05, -3.2), V(4.6, 2.05, -27.5)];

export class Listrik extends Dunia {
  async load() {
    const [room, jeruji, data] = await Promise.all([loadModel('listrik'), loadModel('jeruji'), fetch('./models/listrik.json').then((x) => x.json())]), S = this.scene; this.data = data;
    this.dasar = { bg: new THREE.Color('#2a2740'), langit: new THREE.Color('#a9a6d8'), tanah: new THREE.Color('#7a5a56'), matahari: new THREE.Color('#ffd08a') }; S.background = this.dasar.bg.clone(); S.fog = new THREE.Fog('#2a2740', 13, 44); this.gelap = 0; this.padam = false;
    const cat = (o, m) => { o.traverse((c) => { if (c.isMesh) { c.material = m; c.castShadow = c.receiveShadow = true; } }); return o; }, mat = paint({ scale: 1.5, rim: 0.12, wash: 0.22 }), bm = paint({ scale: 4, rim: 0.4 });
    cat(room, mat).traverse((c) => { if (c.isMesh) c.castShadow = false; }); S.add(room); // ruangan tertutup: hanya tokoh dan pintu yang membayangi
    for (const z of PINTU) { const d = cat(jeruji.clone(), bm); d.scale.x = z < -20 ? 1.35 : 1.18; d.position.z = z; S.add(d); this.doors.push({ d, open: false, k: 0, c: { minX: -2.1, maxX: 2.1, minZ: z - 0.3, maxZ: z + 0.3 } }); }
    this.colliders = [...data.colliders, ...this.doors.map((d) => d.c)];
    this.lampuGantung([[-1.4, 8], [1.6, 1], [-1.2, -7.4], [1.3, -12.6], [-1.6, -20], [1.8, -25]]); const tex = this.halo;
    this.sekering = PAPAN.map((p) => [-1, 0, 1].map((i) => { const m = new THREE.MeshBasicMaterial({ color: '#4a4250' }), b = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.5, 5, 14), m), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: '#7fe0c0', blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0, fog: false })); b.position.set(p.x + i * 0.82, p.y, p.z + 0.12); s.position.copy(b.position); s.position.z += 0.25; s.scale.set(1.3, 1.7, 1); S.add(b, s); return { m, s, on: false, k: 0 }; }));
    this.siapKamera();
  }
  move(p, dx, dz, r) { const x = clamp(p.x + dx, -7.4 + r, 7.4 - r); if (!this.hit(x, p.z, r)) p.x = x; const z = clamp(p.z + dz, this.doors[2].open ? -28.6 : -26.9, 12.4); if (!this.hit(p.x, z, r)) p.z = z; }
  update(dt, me) {
    const h = this.halus, D = this.dasar; this.gelap += ((this.padam ? 1 : 0) - this.gelap) * Math.min(1, dt * 7); const g = this.gelap;
    let total = 0; for (const l of this.lampu) { const t = this.t + l.seri, kedip = Math.sin(t * 0.7) > 0.93 && Math.sin(t * 41) > 0.1 ? 0.25 : 1; l.n += (kedip * (1 - g) - l.n) * Math.min(1, dt * 26); total += l.n; l.m.color.setRGB(0.25 + 0.75 * l.n, 0.2 + 0.7 * l.n, 0.2 + 0.4 * l.n); l.s.material.opacity = 0.7 * l.n; l.k.visible = l.n > 0.3; l.g.rotation.z = Math.sin(t * 0.8) * 0.035; l.g.rotation.x = Math.sin(t * 0.63) * 0.03; }
    this.beamMat.uniforms.n.value = 1 - g; const k = (1 - 0.86 * g) * (0.94 + 0.06 * total / this.lampu.length);
    this.sun.color.copy(D.matahari).multiplyScalar(k); this.hemi.color.copy(D.langit).multiplyScalar(1 - 0.62 * g); this.hemi.groundColor.copy(D.tanah).multiplyScalar(1 - 0.75 * g); this.scene.background.copy(D.bg).lerp(W.set('#0b0a14'), g); this.scene.fog.color.copy(this.scene.background);
    for (const p of this.sekering) for (const s of p) { s.k += ((s.on ? 1 : 0) - s.k) * Math.min(1, dt * 9); s.m.color.setRGB(0.12 + 0.55 * s.k, 0.1 + 0.85 * s.k, 0.15 + 0.6 * s.k); s.s.material.opacity = s.k * 0.75; }
    this.kamera(dt);
    super.update(dt, me, me);
  }
}
