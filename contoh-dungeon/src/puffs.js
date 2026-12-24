// Partikel lukisan: satu Points berkapasitas tetap. Dipakai untuk kopi, uap, debu, api dan debu cahaya.
import * as THREE from 'three';
const MAX = 1000;
export class Puffs {
  constructor(scene) {
    this.p = new Float32Array(MAX * 3); this.v = new Float32Array(MAX * 3); this.c = new Float32Array(MAX * 4); this.s = new Float32Array(MAX);
    this.d = Array.from({ length: MAX }, () => ({ t: 0, life: 0, g: 0, drag: 0, s0: 0, s1: 0, a: 1, floor: false })); this.i = 0;
    const g = this.g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('col', new THREE.BufferAttribute(this.c, 4)); g.setAttribute('size', new THREE.BufferAttribute(this.s, 1));
    this.u = { h: { value: 800 } };
    const m = new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false,
      vertexShader: 'attribute vec4 col; attribute float size; varying vec4 vC; varying float vK; uniform float h; void main(){ vC = col; vK = fract(position.x * 7.3 + size); vec4 q = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * q; gl_PointSize = size * h / -q.z; }',
      // tepi bergelombang seperti sapuan kuas
      fragmentShader: 'varying vec4 vC; varying float vK; void main(){ vec2 q = gl_PointCoord - .5; float a = atan(q.y, q.x), r = length(q) * 2. + .08 * sin(a * 3. + vK * 9.) + .05 * sin(a * 7.); float k = smoothstep(.95, .72, r); if (k < .01) discard; gl_FragColor = vec4(vC.rgb * (1. - .14 * smoothstep(.45, .8, r)), vC.a * k); \n#include <colorspace_fragment>\n }' });
    this.mesh = new THREE.Points(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 5; scene.add(this.mesh);
    this.col = new THREE.Color();
  }
  one(x, y, z, vx, vy, vz, color, { life = 0.7, g = -9, drag = 0, s0 = 0.2, s1 = 0.1, a = 1, floor = false } = {}) {
    const i = this.i; this.i = (i + 1) % MAX; const d = this.d[i];
    this.p[i * 3] = x; this.p[i * 3 + 1] = y; this.p[i * 3 + 2] = z; this.v[i * 3] = vx; this.v[i * 3 + 1] = vy; this.v[i * 3 + 2] = vz;
    this.col.set(color); this.c[i * 4] = this.col.r; this.c[i * 4 + 1] = this.col.g; this.c[i * 4 + 2] = this.col.b;
    d.t = 0; d.life = life; d.g = g; d.drag = drag; d.s0 = s0; d.s1 = s1; d.a = a; d.floor = floor;
  }
  burst(p, y, n, colors, sp, o) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, u = Math.random(), k = sp * (0.4 + Math.random() * 0.6); this.one(p.x, y, p.z, Math.cos(a) * k, (o?.up ?? 1) * k * u, Math.sin(a) * k, colors[i % colors.length], { ...o, life: (o?.life ?? 0.6) * (0.7 + Math.random() * 0.6) }); } }
  /** Lemparan cairan yang tepat sampai di sasaran setelah T detik. */
  throw(a, ay, b, by, n, colors, T, size, spread) {
    for (let i = 0; i < n; i++) { const k = T * (0.9 + Math.random() * 0.25), r = () => (Math.random() - 0.5) * spread; this.one(a.x, ay, a.z, (b.x + r() - a.x) / k, (by + r() - ay) / k + 6 * k, (b.z + r() - a.z) / k, colors[i % colors.length], { life: k, g: -12, s0: size * (0.5 + Math.random()), s1: size * 0.6 }); }
  }
  update(dt) {
    for (let i = 0; i < MAX; i++) {
      const d = this.d[i]; if (!d.life) continue;
      d.t += dt; const k = d.t / d.life; if (k >= 1) { d.life = 0; this.s[i] = 0; this.c[i * 4 + 3] = 0; continue; }
      const f = Math.exp(-d.drag * dt); this.v[i * 3] *= f; this.v[i * 3 + 2] *= f; this.v[i * 3 + 1] = this.v[i * 3 + 1] * f + d.g * dt;
      for (let j = 0; j < 3; j++) this.p[i * 3 + j] += this.v[i * 3 + j] * dt;
      if (d.floor && this.p[i * 3 + 1] < 0.05) { this.p[i * 3 + 1] = 0.05; this.v[i * 3] *= 0.8; this.v[i * 3 + 2] *= 0.8; }
      this.s[i] = d.s0 + (d.s1 - d.s0) * k; this.c[i * 4 + 3] = d.a * Math.min(1, k * 8) * (k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1);
    }
    for (const n of ['position', 'col', 'size']) this.g.attributes[n].needsUpdate = true;
  }
}
