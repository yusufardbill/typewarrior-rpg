// Dunia Level 2: ruangan, air, air terjun, gerbang, katup dan kamera rintangan.
import * as THREE from 'three';
import { loadModel, paint, NOISE } from './look.js';
import { clamp } from './rig.js';
import { World } from './world.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const KANAL = { z0: 3, z1: -11, y: -0.55 }, GERBANG = -17, UJUNG = -28;

const airMat = (alir) => new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, a: { value: 1 }, me: { value: V(0, 0, 99) } },
  vertexShader: `varying vec3 w; varying vec2 u; varying float d; uniform float t; void main(){ u = uv; vec4 p = modelMatrix * vec4(position, 1.); ${alir ? '' : 'p.y += .035 * sin(p.x * 1.7 + t * 1.6) + .03 * sin(p.z * 2.3 - t * 2.1);'} w = p.xyz; vec4 q = viewMatrix * p; d = -q.z; gl_Position = projectionMatrix * q; }`,
  fragmentShader: `varying vec3 w; varying vec2 u; varying float d; uniform float t, a; uniform vec3 me;${NOISE} void main(){
    ${alir ? 'vec3 q = vec3(u.x * 7., u.y * 3. + t * 5., 2.);' : 'vec3 q = vec3(w.x * .7, w.z * .9 + t * .35, t * .16);'}
    float n = n3(q + n3(q * 1.7) * 1.4), f = n3(q * 2.6 + 7.);
    vec3 c = mix(vec3(.10, .29, .32), vec3(.22, .52, .52), smoothstep(.3, .62, n)); c = mix(c, vec3(.42, .72, .66), smoothstep(.6, .66, n) * .6);
    float buih = smoothstep(.035, .012, abs(n - .52)) * smoothstep(.42, .6, f); ${alir ? 'buih = max(buih, smoothstep(.5, .62, f)); buih = max(buih, smoothstep(.75, 1., u.y)); float s = smoothstep(0., .12, u.x) * smoothstep(1., .88, u.x);' : 'float r = distance(w.xz, me.xz); buih = max(buih, smoothstep(.07, .0, abs(r - .75 - .25 * sin(t * 3.) - .1 * n)) * .8); float s = 1.;'}
    c = mix(c, vec3(.88, .97, .9), buih * .85); c = mix(c, vec3(.17, .27, .28), smoothstep(16., 46., d));
    gl_FragColor = vec4(c, ${alir ? '.9' : '.86'} * a * s);
    #include <colorspace_fragment>
  }` });

export class Saluran extends World {
  async load() {
    const [room, rakit, busa, katup, jeruji, data] = await Promise.all([...['saluran', 'rakit', 'busa', 'katup', 'jeruji'].map(loadModel), fetch('./models/saluran.json').then((x) => x.json())]);
    this.data = data; const S = this.scene; S.background = new THREE.Color('#2b4547'); S.fog = new THREE.Fog('#2b4547', 14, 46);
    this.hemi.color.set('#a9d6dc'); this.hemi.groundColor.set('#4f6a5a'); this.sun.color.set('#ffe9b8');
    const cat = (o, m) => { o.traverse((c) => { if (c.isMesh) { c.material = m; c.castShadow = c.receiveShadow = true; } }); return o; }, mat = paint({ scale: 1.4, rim: 0.1, wash: 0.24 }), bm = paint({ scale: 4, rim: 0.4 });
    cat(room, mat).traverse((c) => { if (c.isMesh) c.castShadow = c.position.y > 90; }); S.add(room); // langit-langit lengkung tidak membayangi
    this.rakit = [-1.7, -6.3].map((z) => { const r = cat(rakit.clone(), bm); r.position.set(0, 0, z); S.add(r); return r; });
    cat(busa, bm); this.busa = Array.from({ length: 28 }, () => { const b = busa.clone(); b.visible = false; b.k = 0; S.add(b); return b; });
    this.katup = cat(katup, bm); this.katup.position.set(3.0, 1.35, -26.15); this.katup.scale.setScalar(1.05); S.add(this.katup);
    for (const z of [GERBANG, UJUNG + 0.1]) { const d = cat(jeruji.clone(), bm); if (z < -20) d.scale.x = 1.35; d.position.z = z; S.add(d); this.doors.push({ d, open: z === GERBANG, k: z === GERBANG ? 1 : 0, c: { minX: -2.1, maxX: 2.1, minZ: z - 0.3, maxZ: z + 0.3, off: z === GERBANG } }); }
    this.colliders = [...data.colliders, ...this.doors.map((d) => d.c)];
    const air = this.airMat = airMat(false), jatuh = this.jatuhMat = airMat(true), pl = (w, h, z, m) => { const g = new THREE.PlaneGeometry(w, h, 24, 24); g.rotateX(-Math.PI / 2); const o = new THREE.Mesh(g, m); o.position.z = z; o.renderOrder = 2; S.add(o); return o; };
    this.kanal = pl(16, 14, -4, air); this.kanal.position.y = KANAL.y; this.banjir = pl(16, 11, -22.5, air); this.banjir.visible = false; this.tinggi = 0;
    this.terjun = [-1, 1].map((s) => { const n = 16, P = [], U = [], I = []; for (let i = 0; i <= n; i++) { const v = i / n; for (const q of [0, 1]) { P.push(s * (7.2 - 2.1 * v), 2.9 + 0.25 * v - 3.2 * v * v, -23.6 + q * 1.2); U.push(q, v); } if (i < n) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); const m = new THREE.Mesh(g, jatuh); m.renderOrder = 3; m.visible = false; m.s = s; S.add(m); return m; });
    // jeruji cahaya di langit-langit: bidang terang + sorot
    const terang = new THREE.MeshBasicMaterial({ color: '#fff3cd', fog: false }), gelap = new THREE.MeshBasicMaterial({ color: '#1c2a2a' });
    this.beamMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, k: { value: 1 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec2 u; uniform float t, k;${NOISE} void main(){ float e = smoothstep(0., .25, u.x) * smoothstep(1., .75, u.x), g = e * pow(1. - u.y, 1.2) * (.55 + .7 * n3(vec3(u.x * 8., t * .13, u.y * 1.5))); gl_FragColor = vec4(vec3(1., .9, .62) * g * k * .2, 1.); }` });
    for (const [x, z] of [[-1.5, 8], [1.5, -4], [-1, -14], [0.5, -23]]) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.6), terang); p.rotation.x = Math.PI / 2; p.position.set(x, 6.98, z); S.add(p); for (let i = -2; i <= 2; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.1, 2.7), gelap); b.position.set(x + i * 0.36, 6.94, z); S.add(b); }
      for (let i = 0; i < 3; i++) { const g = new THREE.BufferGeometry(), q = z + (i - 1) * 0.9; g.setAttribute('position', new THREE.Float32BufferAttribute([x - 0.8, 6.9, q, x + 0.8, 6.9, q, x + 0.4, -0.4, q - 1.3, x + 3.8, -0.4, q - 1.3], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1], 2)); g.setIndex([0, 1, 2, 1, 3, 2]); const m = new THREE.Mesh(g, this.beamMat); m.renderOrder = 6; S.add(m); }
    }
    this.kam = null; this.halus = { p: V(0, 0, 0), l: V(0, 0, 0), fov: 50, dim: 0, glow: 0, gy: 2, gz: 0 }; this.pakai = false;
  }
  /** Lantai yang bisa dipijak saat berjalan. */
  move(p, dx, dz, r) {
    const x = clamp(p.x + dx, -7.4 + r, 7.4 - r); if (!this.hit(x, p.z, r)) p.x = x;
    let z = p.z + dz; const [a, b] = p.z > KANAL.z0 - 1 ? [KANAL.z0 + 0.25, 12.4] : [this.doors[1].open ? UJUNG - 0.6 : UJUNG + 0.8, KANAL.z1 - 0.3]; z = clamp(z, a, b); if (!this.hit(p.x, z, r)) p.z = z;
  }
  /** Kamera rintangan yang mengikuti dengan halus; null = kembali ke kamera jalan. */
  arahkan(p, l, fov = 54, laju = 5) { this.kam = p ? { p, l, fov, laju } : null; }
  update(dt, me) {
    const t = this.t, h = this.halus; this.airMat.uniforms.t.value = this.jatuhMat.uniforms.t.value = t; this.airMat.uniforms.me.value.copy(me.root.position);
    this.rakit.forEach((r, i) => { r.position.y = Math.sin(t * 1.3 + i * 2) * 0.05 - 0.02; r.rotation.set(Math.sin(t * 1.1 + i) * 0.025, 0, Math.cos(t * 0.9 + i) * 0.03); });
    this.banjir.visible = this.tinggi > 0.01; this.banjir.position.y = this.tinggi;
    for (const m of this.terjun) if (m.visible && Math.random() < dt * 40) this.puffs.one(m.s * 5.1 + (Math.random() - 0.5) * 0.6, Math.max(0.1, this.tinggi), -23 + (Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 2, 1 + Math.random() * 2, (Math.random() - 0.5) * 2, Math.random() < 0.5 ? '#e6f7ee' : '#7fc4bd', { life: 0.6, g: -7, s0: 0.2, s1: 0.45, a: 0.8 });
    if (this.kam) { const k = this.kam; if (!this.pakai) { h.p.copy(this.cam.position); h.l.copy(this.look); h.fov = this.cam.fov; this.pakai = true; } const e = 1 - Math.exp(-k.laju * dt); h.p.lerp(k.p, e); h.l.lerp(k.l, e); h.fov += (k.fov - h.fov) * e; this.cine = h; } else if (this.pakai) { this.pakai = false; if (this.cine === h) this.cine = null; }
    super.update(dt, me, me);
  }
}
