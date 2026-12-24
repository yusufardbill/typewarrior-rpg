// Kopi sebagai benda padat bergaya lukisan: genangan di lantai dan ombak untuk Banjir Kafein.
import * as THREE from 'three';
import { ink, paint } from './look.js';
import { clamp, ease } from './rig.js';
const { sin, cos, abs, PI } = Math;
const C = (h) => new THREE.Color(h), GELAP = C('#4a2413'), TENGAH = C('#7a4120'), KREMA = C('#c98a4e'), BUIH = C('#f6e2ba'), _c = new THREE.Color();

function grid(nu, nv) {
  const g = new THREE.BufferGeometry(), id = [], n = (nu + 1) * (nv + 1);
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; id.push(a, b, a + 1, b, b + 1, a + 1); }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setIndex(id);
  return g;
}

export class Genangan {
  constructor(scene) {
    const U = 96, V = 40, g = grid(U, V), p = g.attributes.position, c = g.attributes.color;
    for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) {
      const a = i / U * PI * 2, k = j / V, r = k * (1 + 0.1 * sin(a * 3 + 1) + 0.07 * sin(a * 5 + 2) + 0.04 * sin(a * 9)), n = j * (U + 1) + i;
      p.setXYZ(n, cos(a) * r, 0.045 * (1 - k ** 6), sin(a) * r);
      _c.copy(GELAP).lerp(TENGAH, ease((k - 0.55) / 0.3)).lerp(KREMA, ease((k - 0.86) / 0.1) * 0.8); _c.lerp(BUIH, 0.45 * ease(1 - abs(k - 0.5) / 0.07) * ease((sin(a - 0.6) - 0.45) / 0.35));
      c.setXYZ(n, _c.r, _c.g, _c.b);
    }
    g.computeVertexNormals();
    const m = paint({ scale: 2.4, rim: 0.7, wash: 0.2 }); m.side = THREE.DoubleSide;
    this.mesh = new THREE.Mesh(g, m); this.mesh.receiveShadow = true; this.mesh.visible = false; scene.add(this.mesh); this.k = 0; this.goal = 0; this.rate = 2;
  }
  /** Mulai melebar di (x, z) sampai berukuran sx, sz. */
  tumpah(x, z, sx, sz, rate = 2.2) { this.mesh.position.set(x, 0.05, z); this.sx = sx; this.sz = sz; this.k = 0.02; this.goal = 1; this.rate = rate; this.mesh.visible = true; }
  kering(rate = 0.9) { this.goal = 0; this.rate = rate; }
  hapus() { this.k = this.goal = 0; this.mesh.visible = false; }
  update(dt) {
    if (!this.mesh.visible) return;
    this.k += (this.goal - this.k) * Math.min(1, dt * this.rate); if (!this.goal && this.k < 0.03) { this.hapus(); return; }
    this.mesh.scale.set(this.sx * this.k, 1, this.sz * this.k);
  }
}

/** Jejak sabetan sendok: sapuan kuas melengkung yang menyusut dari ekornya. */
export class Sapuan {
  constructor(scene, tepi = new THREE.Color(0.95, 0.62, 0.25), inti = new THREE.Color(1, 0.97, 0.86)) {
    this.list = Array.from({ length: 3 }, () => {
      const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { k: { value: 0 }, c1: { value: new THREE.Color(tepi) }, c2: { value: new THREE.Color(inti) } },
        vertexShader: 'varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: `varying vec2 q; uniform float k; uniform vec3 c1; uniform vec3 c2; void main(){
          float a = (atan(q.y, q.x) + 2.3) / 4.6, r = length(q); float head = smoothstep(0., .45, k) * 1.15, tail = smoothstep(.25, 1., k) * 1.15;
          float w = sin(clamp((a - tail) / max(.01, head - tail), 0., 1.) * 3.1416); float inner = 1. - .42 * w + .03 * sin(a * 40.);
          float m = step(tail, a) * step(a, head) * smoothstep(inner - .02, inner + .02, r) * smoothstep(1., .97, r); if (m < .02) discard;
          gl_FragColor = vec4(mix(c1, c2, smoothstep(inner, .96, r)), m * .95);
          #include <colorspace_fragment>
        }` });
      const o = new THREE.Mesh(new THREE.RingGeometry(0.4, 1, 48, 1, -2.3, 4.6), m); o.visible = false; o.renderOrder = 7; scene.add(o); return o;
    }); this.i = 0;
  }
  /** tilt: kemiringan bidang sabetan; 0 mendatar, PI/2 tegak. */
  tebas(x, y, z, arah, tilt, r) { const o = this.list[this.i = (this.i + 1) % 3]; o.position.set(x, y, z); o.rotation.order = 'YZX'; o.rotation.set(-PI / 2, arah - PI / 2, tilt); o.scale.setScalar(r); o.material.uniforms.k.value = 0; o.visible = true; }
  update(dt) { for (const o of this.list) if (o.visible && (o.material.uniforms.k.value += dt / 0.3) >= 1) o.visible = false; }
}

/** Semburan kopi padat dari mug ke sasaran, menebal di tiap denyut. */
export class Semburan {
  constructor(scene) {
    this.g = grid(18, 26); const m = paint({ scale: 2.5, rim: 0.7, wash: 0.25 }); m.side = THREE.DoubleSide;
    this.mesh = new THREE.Mesh(this.g, m); this.mesh.castShadow = true; this.mesh.frustumCulled = false; const l = new THREE.Mesh(this.g, ink('#2c140c', 0.002)); l.frustumCulled = false; this.mesh.add(l); this.mesh.visible = false; scene.add(this.mesh); this.t = 9;
  }
  mulai(a, b) { this.a = a; this.b = b; this.t = 0; }
  update(dt) {
    if (this.t > 0.42) { this.mesh.visible = false; return; }
    this.t += dt; const t = this.t, { a, b } = this, dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, L = Math.hypot(dx, dz) || 1, px = -dz / L, pz = dx / L, p = this.g.attributes.position, c = this.g.attributes.color, U = 18, V = 26;
    const head = ease(t / 0.09), tail = ease((t - 0.3) / 0.12); let n = 0; this.mesh.visible = true;
    for (let j = 0; j <= V; j++) {
      const v = tail + (head - tail) * j / V, r = (0.13 + 0.14 * v) * (1 + 0.35 * sin(v * 9 - t * 52)) * Math.min(1, (j + 0.2) / 3, (V - j + 0.2) / 2), arc = sin(v * PI) * 0.28;
      for (let i = 0; i <= U; i++, n++) {
        const q = i / U * PI * 2, w = cos(q) * r * (1 + 0.12 * sin(q * 3 + v * 14)), h = sin(q) * r;
        p.setXYZ(n, a.x + dx * v + px * w, a.y + dy * v + arc + h, a.z + dz * v + pz * w);
        _c.copy(GELAP).lerp(TENGAH, 0.5 + 0.5 * sin(q)).lerp(KREMA, ease((sin(q * 2 + v * 16 - t * 40) - 0.55) / 0.3) * 0.8).lerp(BUIH, ease((v / Math.max(head, 0.01) - 0.88) / 0.08) * 0.8); c.setXYZ(n, _c.r, _c.g, _c.b);
      }
    }
    p.needsUpdate = c.needsUpdate = true; this.g.computeVertexNormals();
  }
}

// penampang ombak [maju, tinggi]: punggung -> puncak -> bibir -> perut cekung -> kaki
const PROFIL = new THREE.SplineCurve([[-1.7, 0], [-1.05, 0.3], [-0.45, 0.74], [0, 0.96], [0.45, 1], [0.85, 0.88], [1.08, 0.64], [0.86, 0.72], [0.5, 0.7], [0.24, 0.46], [0.3, 0.18], [0.72, 0]].map(([a, b]) => new THREE.Vector2(a, b)));
export class Ombak {
  constructor(scene) {
    this.U = 64; this.V = 60; this.g = grid(this.U, this.V); this.P = PROFIL.getPoints(this.V);
    const m = paint({ scale: 0.9, rim: 0.6, wash: 0.3 }); m.side = THREE.DoubleSide;
    this.mesh = new THREE.Mesh(this.g, m); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; this.mesh.rotation.y = PI;
    const line = new THREE.Mesh(this.g, ink('#2c140c', 0.0022)); line.frustumCulled = false; this.mesh.add(line); scene.add(this.mesh); this.mesh.visible = false;
  }
  /** h: tinggi puncak, w: setengah lebar. */
  set(z, h, w, t) {
    this.mesh.visible = h > 0.05; if (!this.mesh.visible) return; this.mesh.position.set(0, 0, z);
    const p = this.g.attributes.position, c = this.g.attributes.color, { U, V } = this; let n = 0;
    for (let j = 0; j <= V; j++) {
      const v = j / V, q = this.P[j], lip = Math.exp(-(((v - 0.52) / 0.09) ** 2));
      for (let i = 0; i <= U; i++, n++) {
        const u = i / U * 2 - 1, side = Math.sqrt(Math.max(0, 1 - u ** 4)), wob = sin(u * 7 + t * 5) * 0.05 + sin(u * 13 - t * 7) * 0.03;
        const finger = lip * (0.16 * sin(u * 23 + t * 3) + 0.12 * sin(u * 41 - t * 4));
        p.setXYZ(n, u * w * (1 + 0.06 * sin(v * 9 + t * 4)), Math.max(0.03, h * side * (q.y * (1 + wob) - finger * 0.35)), (q.x * (0.45 + 0.2 * h) + finger * 0.5 + wob * 1.5) * (0.35 + 0.65 * side));
        // arus: jalur krema naik di perut ombak, buih di bibir
        const s = sin(u * 9 + sin(v * 7 - t * 6) * 1.3 + v * 5), foam = lip * 1.25 + 0.35 * sin(u * 31 + t * 5) * lip;
        _c.copy(GELAP).lerp(TENGAH, clamp(q.y * 0.9)).lerp(KREMA, ease((s - 0.72) / 0.2) * 0.75).lerp(BUIH, ease((foam - 0.55) / 0.3));
        c.setXYZ(n, _c.r, _c.g, _c.b);
      }
    }
    p.needsUpdate = c.needsUpdate = true; this.g.computeVertexNormals();
  }
}
