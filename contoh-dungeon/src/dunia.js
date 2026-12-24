// Dunia Level 3 ke atas: ruangan dari Blender, pintu, kamera yang diarahkan, lampu gantung, dan percikan.
import * as THREE from 'three';
import { loadModel, paint, NOISE } from './look.js';
import { clamp } from './rig.js';
import { World } from './world.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export function halo() { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(0.25, '#fff8'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); }

export class Dunia extends World {
  /** Ruangan + pintu. pintu: [[z, lebar]], tiap pintu memakai model jeruji. warna: { bg, langit, tanah, matahari, kabut: [dekat, jauh] } */
  async ruangan(nama, pintu, warna, cat = {}) {
    const [room, jeruji, data] = await Promise.all([loadModel(nama), loadModel('jeruji'), fetch(`./models/${nama}.json`).then((x) => x.json())]), S = this.scene; this.data = data; this.utara = data.north + 1.4;
    S.background = new THREE.Color(warna.bg); S.fog = new THREE.Fog(warna.bg, ...warna.kabut); this.hemi.color.set(warna.langit); this.hemi.groundColor.set(warna.tanah); this.sun.color.set(warna.matahari);
    const pasang = (o, m, b) => { o.traverse((c) => { if (c.isMesh) { c.material = m; c.castShadow = b; c.receiveShadow = true; } }); return o; }, bm = paint({ scale: 4, rim: 0.4 });
    S.add(pasang(room, paint({ scale: 1.5, rim: 0.12, wash: 0.22, ...cat }), false));
    for (const [z, k] of pintu) { const d = pasang(jeruji.clone(), bm, true); d.scale.x = k; d.position.z = z; S.add(d); this.doors.push({ d, open: false, k: 0, c: { minX: -2.1, maxX: 2.1, minZ: z - 0.3, maxZ: z + 0.3 } }); }
    this.colliders = [...data.colliders, ...this.doors.map((d) => d.c)]; this.siapKamera();
  }
  hitKaki(x, z, r) { const c = this.lubang; return this.hit(x, z, r) || (c && z > c.minZ - r && z < c.maxZ + r); } // jurang menahan kaki, bukan kamera
  /** Kamera lurus di belakang pemain selama rintangan. */
  ikuti(p, y = 2.75) { const k = this.jejak ??= { p: V(0, 0, 0), l: V(0, 0, 0) }; k.p.set(clamp(p.x * 0.8, -1.2, 1.2), y, p.z + 4.7); k.l.set(p.x * 0.8, 0.75, p.z - 3.2); this.arahkan(k.p, k.l, 56, 6); }
  move(p, dx, dz, r) { const akhir = this.doors[this.doors.length - 1], x = clamp(p.x + dx, -7.4 + r, 7.4 - r); if (!this.hitKaki(x, p.z, r)) p.x = x; const z = clamp(p.z + dz, this.data.north + (akhir.open ? -0.6 : 1.1), 12.4); if (!this.hitKaki(p.x, z, r)) p.z = z; }
  lampuGantung(tempat, warna = '#ffb347') {
    const S = this.scene, c = new THREE.Color(warna).convertLinearToSRGB();
    // lampu gantung: kabel, topi, bola terang, halo, dan kerucut cahaya
    const tex = this.halo = halo(), topi = new THREE.MeshToonMaterial({ color: '#40584f', side: THREE.DoubleSide }), kabel = new THREE.MeshBasicMaterial({ color: '#17131f' });
    this.beamMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, k: { value: 1 }, n: { value: 1 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec2 u; uniform float t, k, n;${NOISE} void main(){ float g = pow(u.y, 1.7) * (.6 + .6 * n3(vec3(u.x * 9., t * .15, u.y * 2.))); gl_FragColor = vec4(vec3(${c.r.toFixed(2)}, ${c.g.toFixed(2)}, ${c.b.toFixed(2)}) * g * k * n * .16, 1.); }` });
    this.lampu = tempat.map(([x, z], i) => {
      const g = new THREE.Group(); g.position.set(x, 6.4, z); const w = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.7, 5), kabel); w.position.y = -0.85; const tp = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.42, 18, 1, true), topi); tp.position.y = -1.75;
      const m = new THREE.MeshBasicMaterial({ color: '#ffe9b0', fog: false }), b = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), m); b.position.y = -1.95; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: warna, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.7, fog: false })); s.scale.setScalar(2.1); s.position.y = -1.95;
      const k = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1.9, 4.4, 20, 1, true), this.beamMat); k.position.y = -4.1; k.renderOrder = 6; g.add(w, tp, b, s, k); S.add(g); return { g, m, s, k, n: 1, seri: i * 7.3 };
    });
  }
  siapKamera() { this.kam = null; this.halus = { p: V(0, 0, 0), l: V(0, 0, 0), fov: 50, dim: 0, glow: 0, gy: 2, gz: 0 }; this.pakai = false; }
  kamera(dt) {
    const h = this.halus;
    if (this.kam) { const c = this.kam; if (!this.pakai) { h.p.copy(this.cam.position); h.l.copy(this.look); h.fov = this.cam.fov; this.pakai = true; } const e = 1 - Math.exp(-c.laju * dt); h.p.lerp(c.p, e); h.l.lerp(c.l, e); h.fov += (c.fov - h.fov) * e; this.cine = h; } else if (this.pakai) { this.pakai = false; if (this.cine === h) this.cine = null; }
  }
  arahkan(p, l, fov = 54, laju = 5) { this.kam = p ? { p, l, fov, laju } : null; }
  /** Sambaran bergerigi dari a ke b. */
  petir(a, ay, b, by, n = 16) { let ox = 0, oy = 0; for (let i = 0; i <= n; i++) { const k = i / n, s = Math.sin(k * Math.PI); ox = (Math.random() - 0.5) * 0.7 * s; oy = (Math.random() - 0.5) * 0.7 * s; this.puffs.one(a.x + (b.x - a.x) * k + ox, ay + (by - ay) * k + oy, a.z + (b.z - a.z) * k, 0, 0, 0, i % 3 ? '#bfeaff' : '#ffffff', { life: 0.16, g: 0, s0: 0.3, s1: 0.05 }); } }
  percik(p, y, n = 14) { this.puffs.burst(p, y, n, ['#ffe08a', '#bfeaff', '#ffffff'], 4.5, { s0: 0.13, s1: 0.03, g: -9, up: 1.2, life: 0.5 }); }
}
