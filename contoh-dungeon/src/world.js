// Ruangan, cahaya, jendela, kompor, pintu dan kamera orang ketiga.
import * as THREE from 'three';
import { deraukan, loadModel, paint, NOISE } from './look.js';
import { clamp, ease } from './rig.js';
import { Puffs } from './puffs.js';
import { Mutu } from './mutu.js';

const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3();

function sky() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); let s = 5; const R = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const g = x.createLinearGradient(0, 0, 0, 512); [[0, '#5fa3cf'], [0.55, '#a9d3dc'], [1, '#f6e3b4']].forEach(([a, b]) => g.addColorStop(a, b)); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  // awan kumulus: gumpalan bayangan lebih dulu, lalu puncak yang terang
  for (const [cx, cy, k] of [[150, 330, 1.25], [390, 260, 0.9], [300, 420, 1.1], [60, 200, 0.5]]) for (const [col, dy, n] of [['#c3cddb', 18, 26], ['#f3ead8', 4, 30], ['#fffdf4', -12, 24]]) for (let i = 0; i < n; i++) {
    const a = R() * 6.28, r = Math.sqrt(R()) * 80 * k; x.globalAlpha = 0.75; x.fillStyle = col; x.beginPath(); x.arc(cx + Math.cos(a) * r * 1.3, cy + dy * k - Math.abs(Math.sin(a) * r * 0.8), (14 + R() * 24) * k, 0, 7); x.fill();
  }
  x.globalAlpha = 1; x.fillStyle = '#7d9c5a'; for (let i = 0; i < 70; i++) { x.fillStyle = ['#6b8f4d', '#8aa95c', '#557a45'][i % 3]; x.beginPath(); x.arc(R() * 512, 500 + R() * 16, 16 + R() * 26, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export class World {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: Mutu.halus(), powerPreference: 'high-performance' });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color('#c9b48c'); this.scene.fog = new THREE.Fog('#c7ae86', 16, 46);
    this.cam = new THREE.PerspectiveCamera(50, 1, 0.1, 80);
    this.hemi = new THREE.HemisphereLight('#b9c6e6', '#a5745a', 1.35); this.glow = new THREE.PointLight('#ffa04a', 0, 14, 1.6); this.scene.add(this.hemi, this.glow); this.cine = null; this.turun = 0;
    const sun = this.sun = new THREE.DirectionalLight('#ffdca0', 2.5); sun.castShadow = true; 
    Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 40 }); sun.shadow.bias = -0.0007; sun.shadow.normalBias = 0.04; this.scene.add(sun, sun.target);
    this.puffs = new Puffs(this.scene);
    this.yaw = 0; this.pitch = 0; this.mode = 'jalan'; this.look = new THREE.Vector3(0, 1.2, 0); this.shake = 0; this.t = 0; this.menu = true;
    this.fires = []; this.doors = [];
    this.resize = () => { const w = innerWidth, h = innerHeight; r.setPixelRatio(this.mutu.rasio()); r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.fov = w / h < 1.2 ? 64 : 50; this.cam.updateProjectionMatrix(); this.w = w; this.h = h; this.puffs.u.h.value = h * r.getPixelRatio() * 1.05; };
    this.mutu = new Mutu(this); this.resize(); addEventListener('resize', this.resize);
  }

  async load() {
    const [room, door, data] = await Promise.all([loadModel('gudang'), loadModel('pintu'), fetch('./models/gudang.json').then((x) => x.json())]);
    this.data = data; this.colliders = data.colliders;
    const mat = paint({ scale: 1.5, rim: 0.08, wash: 0.2 });
    room.traverse((o) => { if (o.isMesh) { o.material = mat; o.castShadow = o.receiveShadow = true; o.matrixAutoUpdate = false; o.updateMatrix(); } });
    this.scene.add(room);
    const roof = new THREE.Mesh(new THREE.PlaneGeometry(17, 38), new THREE.MeshBasicMaterial({ color: '#5a3b2a' })); roof.rotation.x = Math.PI / 2; roof.position.set(0, 7.6, -5); this.scene.add(roof); // menghadap ke bawah, tidak membayangi matahari
    const tex = sky(), beamMat = this.beamMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, k: { value: 1 } },
      vertexShader: 'varying vec2 u; varying vec3 w; void main(){ u = uv; w = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec2 u; varying vec3 w; uniform float t, k;${NOISE} void main(){ float e = smoothstep(0., .22, u.x) * smoothstep(1., .78, u.x); float g = e * pow(1. - u.y, 1.3) * (.6 + .6 * n3(vec3(u.x * 7., t * .12, u.y * 1.5))); gl_FragColor = vec4(vec3(1., .82, .5) * g * k * .17, 1.); }` });
    for (const y of [2, -14]) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 3.2), new THREE.MeshBasicMaterial({ map: tex, fog: false })); p.position.set(-7.95, 4.2, y); p.rotation.y = Math.PI / 2; this.scene.add(p);
      // sorot matahari: tiga bidang tembus pandang dari jendela ke lantai
      for (let i = 0; i < 3; i++) {
        const z = y + (i - 1) * 1.05, g = new THREE.BufferGeometry(), b = 0.8;
        g.setAttribute('position', new THREE.Float32BufferAttribute([-7.7, 2.9, z - 0.5, -7.7, 5.6, z + 0.5, 0.4, 0.05, z - b - 0.6, 3.2, 0.05, z + b - 0.6], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1], 2)); g.setIndex([0, 1, 2, 1, 3, 2]);
        const m = new THREE.Mesh(g, beamMat); m.renderOrder = 6; this.scene.add(m);
      }
    }
    const dm = paint({ scale: 2.5, rim: 0.1, wash: 0.2 });
    for (const [z, sx, sy] of [[-6, 1.78, 1.33], [-22.35, 1.08, 1.02]]) {
      const d = door.clone(); d.traverse((o) => { if (o.isMesh) { o.material = dm; o.castShadow = o.receiveShadow = true; } }); d.scale.set(sx, sy, 1); d.position.z = z; this.scene.add(d);
      const w = z === -6 ? 2.9 : 1.7; this.doors.push({ d, open: false, k: 0, c: { minX: -w, maxX: w, minZ: z - 0.3, maxZ: z + 0.3 } });
    }
    this.colliders = [...data.colliders, ...this.doors.map((d) => d.c)];
  }

  hit(x, z, r) { for (const c of this.colliders) if (!c.off && x > c.minX - r && x < c.maxX + r && z > c.minZ - r && z < c.maxZ + r) return true; return false; }
  move(p, dx, dz, r) {
    const { south, north } = this.data;
    const x = clamp(p.x + dx, -7.6 + r, 7.6 - r); if (!this.hit(x, p.z, r)) p.x = x;
    const z = clamp(p.z + dz, north + (this.doors[1].open ? -0.4 : 0.7) + r, south - 0.5 - r); if (!this.hit(p.x, z, r)) p.z = z;
  }
  door(i, open) { const d = this.doors[i]; d.open = open; d.c.off = open; }
  fire(actor, z) { const l = new THREE.PointLight('#ff9a4a', 0, 8, 1.8); l.position.set(actor.root.position.x, 1.3, z); this.scene.add(l); this.fires.push({ actor, l }); }

  screen(p, y, out) { _a.set(p.x, y, p.z).project(this.cam); out.x = (_a.x * 0.5 + 0.5) * this.w; out.y = (-_a.y * 0.5 + 0.5) * this.h; out.on = _a.z < 1; return out; }

  update(dt, me, foe) {
    if (!this.siap) { this.siap = true; deraukan(this.scene); }
    this.t += dt; const p = me.root.position; this.beamMat.uniforms.t.value = this.t;
    this.sun.target.position.set(0, 0, p.z - 3); this.sun.position.set(-9, 15, p.z + 4);
    for (const d of this.doors) { d.k += ((d.open ? 1 : 0) - d.k) * Math.min(1, dt * 2.6); d.d.position.y = d.k * 5.2; d.d.visible = d.k < 0.97; }
    for (const f of this.fires) { f.l.intensity = f.actor.on * (9 + Math.sin(this.t * 13) * 2.5 + Math.sin(this.t * 7.7) * 2); const q = f.actor.root.position; if (f.actor.on > 0.5 && Math.random() < dt * 26) { this.puffs.one(q.x + (Math.random() - 0.5) * 0.45, 0.68, q.z + (Math.random() - 0.5) * 0.45, 0, 0.9, 0, Math.random() < 0.5 ? '#ffb347' : '#ff7a35', { life: 0.55, g: 0.6, s0: 0.3, s1: 0.04, a: 0.95 }); if (Math.random() < 0.2) this.puffs.one(q.x + 0.62, 1.32, q.z + 0.24, 0.25, 0.7, 0, '#fff6e4', { life: 1.5, g: 0.1, drag: 0.6, s0: 0.12, s1: 0.6, a: 0.45 }); } }
    if (Math.random() < dt * 11) this.puffs.one(-6 + Math.random() * 9, 0.4 + Math.random() * 4, p.z + 2 - Math.random() * 14, 0.12, 0.05, (Math.random() - 0.5) * 0.2, '#ffeec0', { life: 6, g: 0, s0: 0.035, s1: 0.05, a: 0.75 });

    let k = 5; const cam = this.cam, q = this.cine, dim = q ? q.dim : 0;
    this.sun.intensity = 2.5 * (1 - 0.72 * dim); this.hemi.intensity = 1.35 * (1 - 0.5 * dim); this.beamMat.uniforms.k.value = 1 - 0.8 * dim;
    this.glow.intensity = q ? q.glow : 0; if (q) this.glow.position.set(p.x + 0.4, q.gy, q.gz);
    const fov = q ? q.fov * (cam.aspect < 1.2 ? 1.25 : 1) : cam.aspect < 1.2 ? 64 : 50; if (Math.abs(cam.fov - fov) > 0.01) { cam.fov = q ? fov : cam.fov + (fov - cam.fov) * Math.min(1, dt * 6); cam.updateProjectionMatrix(); }
    if (q) { _a.copy(q.p); _b.copy(q.l); k = 1e4; }
    else if (this.menu) { const a = Math.sin(this.t * 0.16) * 0.22; _a.set(p.x - 0.6 + Math.sin(a) * 3, 1.6, p.z - 5); _b.set(p.x + 1.7, 1.15, p.z); k = 2; if (this.t < 0.1) { cam.position.copy(_a); this.look.copy(_b); } }
    else if (this.mode === 'menang') { // berputar ke depan: wajah pemain terlihat
      const y = me.root.rotation.y + 0.62; _a.set(p.x + Math.sin(y) * 4.9, 1.7, p.z + Math.cos(y) * 4.9); _b.set(p.x, 0.85 + me.model.position.y * 0.95, p.z); k = 9;
    } else if (this.mode === 'duel') {
      const f = foe.root.position, a = Math.atan2(f.x * 0.35 + p.x * 0.65 - p.x, p.z - f.z) * 0.5; _a.set(p.x + 2.15 + Math.sin(a), 2.9, p.z + 4.4); _b.set(p.x * 0.6 + f.x * 0.4 + 0.1, 0.95 - this.turun, p.z - 2.6); k = 5.5;
    } else {
      const D = this.mode === 'kawanan' ? 5.4 : 5.0; let d = D; const sx = Math.sin(this.yaw), cz = Math.cos(this.yaw), h = 2.55 + this.pitch * 2.4;
      for (; d > 1.5; d -= 0.25) { const x = p.x + sx * d + cz * 0.7, z = p.z + cz * d - sx * 0.7; if (Math.abs(x) < 7.5 && z < 12.6 && z > (this.utara ?? -22.4) && !this.hit(x, z, 0.25)) break; }
      _a.set(clamp(p.x + sx * d + cz * 0.7, -7.5, 7.5), h + (D - d) * 0.45, clamp(p.z + cz * d - sx * 0.7, this.utara ?? -22.4, 12.6)); _b.set(p.x - sx * 2.4 + cz * 0.35, 1.05 - (this.mode === 'kawanan' ? 0.35 : 0), p.z - cz * 2.4 - sx * 0.35); k = 7;
    }
    const e = 1 - Math.exp(-k * dt); cam.position.lerp(_a, e); this.look.lerp(_b, e); cam.lookAt(this.look);
    if (this.shake > 0) { this.shake = Math.max(0, this.shake - dt * 0.7); const s = this.shake * 0.5; cam.translateX(Math.sin(this.t * 61) * s); cam.translateY(Math.cos(this.t * 53) * s); }
    this.puffs.update(dt); this.mutu.frame(); this.r.render(this.scene, cam);
  }
}
