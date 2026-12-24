// Pulen, rice cooker tua. Aksi: centong, uap, seruduk, ulti, dukung, tahan, putar, kena, jatuh, bangun, senang.
import * as THREE from 'three';
import { Actor, Spring, clamp, ease, key } from './rig.js';
const { sin, cos, abs, PI } = Math, KECIL = 0.001;
export class Pulen extends Actor {
  constructor(src) {
    super(src, { paint: { scale: 5, rim: 0.4, wash: 0.13 }, line: 0.0018 }); Object.assign(this, { height: 1.6, jarak: 3, maju: 0, duel: 0, ut: 0, lampu: 0, lapis: 0, perisai: 0, kesal: 0, denyut: 0, kering: 0 });
    this.tutup = new Spring(4.4, 0.16); this.gelung = 0; this.lipat = 0;
    // lampu Matang: bola terang dan pendarnya, menempel di belakang tutup
    const mid = this.bones.tutup, tempel = (o, x, y, z) => { const w = mid.b.getWorldPosition(new THREE.Vector3()); this.root.worldToLocal(w); o.position.set(x, y, z).sub(w).applyQuaternion(mid.inv); o.quaternion.copy(mid.inv); mid.b.add(o); return o; };
    const bola = new THREE.SphereGeometry(0.062, 14, 10), nyala = new THREE.MeshBasicMaterial({ color: '#ffd45e' });
    const pendar = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 q; void main(){ q = uv - .5; vec4 c = modelViewMatrix * vec4(0., 0., 0., 1.); c.xy += position.xy; c.z += .1; gl_Position = projectionMatrix * c; }', fragmentShader: 'varying vec2 q; void main(){ float k = smoothstep(.5, 0., length(q)); gl_FragColor = vec4(vec3(1., .62, .18) * k * k * .8, 1.); }' }), bidang = new THREE.PlaneGeometry(0.42, 0.42);
    this.lampuT = [114, 90, 66].map((d) => { const a = d * PI / 180, o = tempel(new THREE.Group(), cos(a) * 0.634, 1.322, -sin(a) * 0.634); o.add(new THREE.Mesh(bola, nyala), new THREE.Mesh(bidang, pendar)); o.visible = false; return o; });
    // perisai Tutup Rapat: selubung hangat yang hanya terang di tepinya
    this.selubungM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 0 }, t: { value: 0 }, h: { value: 0 } }, vertexShader: 'varying vec3 n; varying vec3 e; varying vec3 p; void main(){ p = position; vec4 q = modelViewMatrix * vec4(position, 1.); n = normalize(normalMatrix * normal); e = normalize(-q.xyz); gl_Position = projectionMatrix * q; }',
      fragmentShader: 'varying vec3 n; varying vec3 e; varying vec3 p; uniform float k; uniform float t; uniform float h; void main(){ float r = pow(1. - abs(dot(normalize(n), normalize(e))), 2.2); float s = .5 + .5 * sin(atan(p.z, p.x) * 5. + p.y * 9. - t * 2.4); float a = (r * (.55 + .45 * s) + .05 + h * .45) * k; gl_FragColor = vec4(mix(vec3(1., .66, .26), vec3(1., .95, .78), r * .7 + h), min(a, .85)); \n#include <colorspace_fragment>\n }' });
    this.selubung = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), this.selubungM); this.selubung.scale.set(1.04, 0.98, 1.04); this.selubung.position.y = 0.8; this.selubung.renderOrder = 6; this.selubung.visible = false; this.root.add(this.selubung);
    // Lapis Nasi: satu untaian butir nasi per lapis, mengitari badan
    const g = new THREE.CapsuleGeometry(0.03, 0.055, 2, 7), m = new THREE.MeshBasicMaterial({ color: '#fffaf0' }), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(1, 1, 1);
    this.untai = [0.42, 0.66].map((y, j) => { const o = new THREE.InstancedMesh(g, m, 18); for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2, r = 1 + (i % 3) * 0.035; o.setMatrixAt(i, M.compose(new THREE.Vector3(cos(a) * r, y + sin(i * 2.4 + j) * 0.05, sin(a) * r), Q.setFromEuler(E.set(PI / 2, 0, a + 0.5 * sin(i * 3.7))), S)); } o.frustumCulled = false; o.visible = false; this.root.add(o); return o; });
  }
  play(n) { super.play(n); if (n === 'tahan') this.denyut = 1; }
  animate(dt) {
    const t = this.time, a = this.actT, run = clamp(this.speed / 5); this.stride += dt * (4 + this.speed * 1.7) * run; const st = this.stride;
    // badan berat: napas pelan, melenggok lebar saat berjalan
    let sq = sin(t * 1.7) * 0.02 * (1 - run) + (abs(sin(st)) - 0.5) * 0.1 * run, lean = this.fwd * 0.022, roll = sin(t * 0.85) * 0.03 * (1 - run) + sin(st) * 0.13 * run, tw = sin(st) * 0.14 * run, y = abs(sin(st)) * 0.09 * run, z = 0;
    let buka = -0.05 * run * abs(sin(st)), shut = Math.max(this.shut, 0.22), gelung = 0, lipat = 0, pegang = 0, spin = 0, look = [sin(t * 0.37) * 0.4 * (1 - run), 0], armL = [sin(st) * 0.7 * run, 0, 0], armR = [-sin(st) * 0.7 * run, 0, 0], naik = [0, 0], putarT = 0, alis = this.duel ? 0.26 : -0.08;
    if (this.duel && !run) { lean += 0.06; armL[0] -= 0.5; armR[0] -= 0.5; sq += abs(sin(t * 2.6)) * -0.02; }
    switch (this.act) {
      case 'centong': { // tarik centong dari punggung, melompat, pukul dari atas ke bawah
        const J = this.jarak; pegang = a > 0.07 && a < 0.8 ? 1 : 0; z = key(a, [[0, 0], [0.12, -0.2], [0.32, J], [0.5, J], [0.82, 0]]); y = key(a, [[0.1, 0], [0.24, 0.62], [0.34, 0], [0.5, 0], [0.66, 0.4], [0.82, 0]]);
        lean = key(a, [[0, 0], [0.12, -0.3], [0.25, -0.35], [0.34, 0.7], [0.48, 0.45], [0.7, 0]]); tw = key(a, [[0, 0], [0.12, 0.5], [0.34, -0.25], [0.6, 0]]); sq += key(a, [[0, 0], [0.1, -0.2], [0.22, 0.18], [0.35, -0.26], [0.5, 0.05], [0.83, -0.16], [0.98, 0]]);
        armR[0] = key(a, [[0, 0], [0.1, 0.9], [0.24, -2.9], [0.34, -0.5], [0.5, -0.4], [0.8, 0]]); armL[0] = key(a, [[0, 0], [0.24, -0.9], [0.36, 0.5], [0.8, 0]]); armL[2] = key(a, [[0, 0], [0.24, 0.5], [0.8, 0]]); if (a > 0.98) this.stop(); break;
      }
      case 'uap': // membungkuk, tutup terbuka, uap menyembur
        lean = key(a, [[0, 0], [0.18, -0.28], [0.3, 0.8], [0.78, 0.74], [1, 0]]); buka = key(a, [[0, 0], [0.16, 0.05], [0.28, -1.5], [0.76, -1.35], [0.94, 0]]); sq += key(a, [[0, 0], [0.17, -0.2], [0.3, 0.14], [0.78, 0.04], [0.95, -0.12], [1.05, 0]]) + (a > 0.28 && a < 0.76 ? sin(a * 70) * 0.018 : 0);
        z = key(a, [[0, 0], [0.3, 0.25], [0.76, -0.1], [1, 0]]); shut = 0.7; armL[0] = armR[0] = key(a, [[0, 0], [0.2, -0.5], [0.32, 0.9], [0.78, 0.9], [1, 0]]); armL[2] = 0.7 * key(a, [[0, 0], [0.3, 1], [0.78, 1], [1, 0]]); armR[2] = -armL[2]; if (a > 1.05) this.stop(); break;
      case 'seruduk': { // lipat kaki, menggelinding, menabrak, memantul pulang
        const J = this.jarak; z = key(a, [[0, 0], [0.16, -0.45], [0.46, J], [0.5, J], [0.98, 0]]); lipat = key(a, [[0.04, 0], [0.14, 1], [0.92, 1], [1.04, 0]]); y = -0.18 * lipat + key(a, [[0.46, 0], [0.7, 1.15], [0.95, 0]]); gelung = key(a, [[0.1, 0], [0.47, PI * 4], [0.96, PI * 2]]); if (a > 0.95) gelung = 0;
        sq += key(a, [[0, 0], [0.12, -0.24], [0.2, 0], [0.45, 0], [0.5, -0.32], [0.6, 0.12], [0.94, 0], [1, -0.26], [1.18, 0]]); shut = 0.8; if (a > 1.2) this.stop(); break;
      }
      case 'ulti': { // waktu dari adegan: bergetar dan membesar, tutup terlontar, lalu nasi turun
        const u = this.ut, isi = key(u, [[0, 0], [0.95, 1], [1.06, 0]]); sq += 0.42 * isi + sin(u * 75) * 0.035 * isi + key(u, [[1, 0], [1.1, -0.36], [1.35, 0.12], [1.6, 0]]) + (u > 1.1 && u < 2.7 ? sin(u * 22) * 0.03 : 0); lean = key(u, [[0, 0], [0.9, 0.12], [1.1, -0.18], [2.7, -0.12], [3, 0.15], [3.5, 0]]); shut = key(u, [[0, 0.3], [0.3, 1], [0.95, 1], [1.05, 0], [3.6, 0.2]]); alis = 0.5;
        armL[0] = armR[0] = key(u, [[0, 0], [0.8, 0.5], [1.1, -2.7], [2.7, -2.5], [3.3, 0]]); armL[2] = key(u, [[0, 0], [0.8, 0.9], [1.1, 0.5], [2.7, 0.5], [3.3, 0]]); armR[2] = -armL[2]; roll += sin(u * 60) * 0.03 * isi;
        const J = this.jarak; naik = [key(u, [[0.98, 0], [1.6, 6.5], [2.3, 6.5], [2.85, 1.7], [3.2, 3], [3.6, 0]]), key(u, [[1.7, 0], [2.2, J], [2.85, J], [3.6, 0]])]; if (u > 0.98 && u < 3.58) putarT = u * 11; else buka = -abs(sin(u * 38)) * 0.22 * isi; break;
      }
      case 'dukung': { const k = key(a, [[0, 0], [0.18, 1], [0.8, 1], [1, 0]]); lipat = k; y -= 0.2 * k; buka = key(a, [[0, 0], [0.12, -0.5], [0.24, 0]]); sq += key(a, [[0, 0], [0.12, 0.12], [0.25, -0.24], [0.42, 0.05], [0.8, 0], [0.95, 0.1], [1.05, 0]]); shut = k; if (a > 1.05) this.stop(); break; } // tarik kaki dan tangan, tutup berbunyi klik
      case 'tahan': lean = key(a, [[0, 0], [0.07, -0.16], [0.3, 0]]); sq += key(a, [[0, 0], [0.06, -0.14], [0.18, 0.08], [0.32, 0]]); buka = -0.16 * abs(sin(a * 30)) * clamp(1 - a * 3); shut = 0.6; if (a > 0.36) this.stop(); break;
      case 'putar': { const h = this.hentak = Math.max(0, (this.hentak ?? 0) - dt * 5); lean = 0.3 + 0.25 * h; sq += -0.04 + 0.1 * h; armL[0] = -1.6 + sin(a * 5) * 0.35 - 0.5 * h; armR[0] = -1.6 - sin(a * 5) * 0.35 - 0.5 * h; tw = sin(a * 5) * 0.14; buka = -0.2 * h; look = [0.3, 0]; break; }
      case 'kena': lean = key(a, [[0, 0], [0.08, -0.5], [0.3, -0.2], [0.55, 0]]); z = key(a, [[0, 0], [0.1, -0.3], [0.5, 0]]); sq += key(a, [[0, 0], [0.06, -0.24], [0.2, 0.12], [0.45, 0]]); buka = key(a, [[0, 0], [0.08, -0.7], [0.25, 0], [0.32, -0.2], [0.42, 0]]); shut = key(a, [[0, 1], [0.25, 1], [0.4, 0.2]]); armL[2] = 0.9 * key(a, [[0, 1], [0.5, 0]]); armR[2] = -armL[2]; if (a > 0.55) this.stop(); break;
      case 'jatuh': roll = key(a, [[0, 0], [0.2, -0.25], [0.6, 1.62], [0.85, 1.4], [1.1, 1.55]]); y = key(a, [[0, 0], [0.2, 0.25], [0.6, 0.66]]); shut = ease(a / 0.6); buka = key(a, [[0.5, 0], [0.68, -1.1], [0.9, -0.75], [1.05, -0.85]]); break;
      case 'bangun': roll = key(a, [[0, 1.55], [0.4, 1.45], [0.85, -0.15], [1.15, 0]]); y = key(a, [[0, 0.66], [0.4, 0.62], [0.85, 0.2], [1, 0]]); buka = key(a, [[0, -0.85], [0.7, -0.6], [0.95, 0]]); shut = key(a, [[0, 1], [0.6, 1], [0.9, 0.2]]); sq += key(a, [[0.8, 0], [1, -0.2], [1.3, 0]]); if (a > 1.35) this.stop(); break;
      case 'senang': y = abs(sin(a * 6)) * 0.3; sq += cos(a * 12) * 0.09; buka = -0.55 * abs(sin(a * 6)); armL[0] = armR[0] = -2.6 + sin(a * 12) * 0.2; shut = 0.6; roll = sin(a * 6) * 0.16; break;
    }
    this.kesal = Math.max(0, this.kesal - dt * 1.3); buka -= abs(sin(t * 34)) * 0.16 * this.kesal; alis += 0.3 * this.kesal; // tutup bergetar kalau kesal
    if (this.lampu > 2 && !this.act) buka -= 0.06 + 0.05 * sin(t * 21);
    if (this.act === 'jatuh' || this.act === 'bangun') { this.model.rotation.z = roll; roll = 0; }
    if (this.act === 'centong' || this.act === 'seruduk' || abs(this.maju) > 0.02) z = this.maju += (z - this.maju) * Math.min(1, dt * 34);
    this.model.position.set(0, y, z); this.model.rotation.y = spin; if (gelung) { this.model.rotation.x = gelung; this.model.position.y += 0.82 * (1 - cos(gelung)); this.model.position.z -= 0.82 * sin(gelung); }
    this.squash.to(sq, dt); const L = this.lean.to(lean, dt), S = this.sway.to(roll, dt), k = Math.min(1, dt * 26); this.lipat += (lipat - this.lipat) * k;
    this.rot('hip', L * 0.55, tw * 0.4, S * 0.55); this.rot('mid', L * 0.45, tw * 0.6, S * 0.45);
    // tutup menyusul gerak badan; saat ulti lepas dari badan
    this.rot('tutup', putarT ? 0 : Math.min(0.02, this.tutup.to(buka, dt)), putarT); const T = this.bones.tutup; T.b.position.copy(T.pos); if (putarT) { const v = T.b.position; _v.set(0, naik[0], naik[1]).applyQuaternion(this.bones.mid.inv); v.add(_v); }
    const s = Math.max(KECIL, 1 - this.lipat); for (const n of ['legL0', 'legR0', 'armL0', 'armR0']) this.bones[n].b.scale.setScalar(s);
    this.bones.genggam.b.scale.setScalar(pegang ? 1 : KECIL); this.bones.selip.b.scale.setScalar(pegang ? KECIL : 1);
    this.eyes(shut, look[0], look[1]); this.rot('browL', 0, 0, -alis); this.rot('browR', 0, 0, alis);
    for (const [n, A, q] of [['L', armL, 1], ['R', armR, -1]]) { this.rot(`arm${n}0`, A[0], 0, A[2] + q * 0.12 * run); this.rot(`arm${n}1`, -abs(A[0]) * 0.25 - 0.2 * run, 0, 0); }
    for (const [n, ph] of [['L', 0], ['R', PI]]) { const q = sin(st + ph), u2 = Math.max(0, cos(st + ph)); this.rot(`leg${n}0`, -q * 0.75 * run - lean * 0.2); this.rot(`leg${n}1`, (q * 0.4 + u2 * 0.6) * run + lean * 0.2); }
    // yang terlihat dari belakang: lampu, selubung, untaian nasi
    const ada = this.act !== 'jatuh'; this.lampuT.forEach((o, i) => { o.visible = i < this.lampu; o.scale.setScalar(this.lampu > 2 ? 1.12 + 0.14 * sin(t * 9) : 1); });
    this.denyut = Math.max(0, this.denyut - dt * 3.4); const K = this.selubungM.uniforms, tuju = this.perisai > 0 && ada ? 0.55 + 0.45 * clamp(this.perisai / 40) : 0; K.k.value += (tuju - K.k.value) * Math.min(1, dt * 8); K.t.value = t; K.h.value = this.denyut; this.selubung.visible = K.k.value > 0.02; this.selubung.position.set(this.model.position.x, 0.8 + y * 0.6, z);
    this.untai.forEach((o, i) => { o.visible = i < this.lapis && ada; o.rotation.y = t * (i ? -0.8 : 1); o.position.y = y * 0.5; });
  }
}
const _v = new THREE.Vector3();
