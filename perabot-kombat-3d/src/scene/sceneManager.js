// Renderer, kamera, lampu, tokoh dan partikel. Tidak tahu aturan main.
import * as THREE from 'three';
import { CHARACTERS } from '../data/characters.js';
import { ENEMIES } from '../data/enemies.js';
import { buildCharacter } from './characterModels.js';
import { buildEnemy } from './enemyModels.js';
import { KitchenLevel, HALF, blocked } from './kitchenLevel.js';
import { Particles } from './particles.js';
import { add, disposeGeometries, geo, group, mat } from './shared.js';
import { disposeTextures } from './textures.js';

const STAGE = { x: 0, z: 8.2 };       // panggung turntable di layar pilih karakter
const CAM_LIMIT = HALF - 0.6;
const DUEL_GAP = 4.6;
// Scratch: dipakai ulang tiap frame.
const _want = new THREE.Vector3(), _look = new THREE.Vector3(), _proj = new THREE.Vector3();
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

export class SceneManager {
  constructor(canvas) {
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.12;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#140d0a');
    this.camera = new THREE.PerspectiveCamera(50, 1, 0.1, 80);
    this.camera.position.set(0, 8, 14);
    this.look = new THREE.Vector3(0, 1.5, 0);
    this.mode = 'orbit';
    this.time = 0;
    this.shakeT = 0; this.shakeK = 0;
    this.fov = 50;
    this.reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    this.#lights();
    this.level = new KitchenLevel(this.scene);
    this.particles = new Particles(this.scene);

    this.characters = {};
    for (const c of CHARACTERS) {
      const rig = this.characters[c.id] = buildCharacter(c.id);
      this.scene.add(rig.root);
    }
    this.enemies = ENEMIES.map((e) => {
      const rig = buildEnemy(e.id);
      rig.root.position.set(e.pos[0], 0, e.pos[1]);
      rig.collider = { minX: e.pos[0] - 0.9, maxX: e.pos[0] + 0.9, minZ: e.pos[1] - 0.9, maxZ: e.pos[1] + 0.9, h: rig.height, on: true };
      this.scene.add(rig.root);
      return rig;
    });
    this.colliders = [...this.level.colliders, ...this.enemies.map((e) => e.collider)];

    this.stage = group(this.scene, [STAGE.x, 0, STAGE.z]);
    this.stageMats = [mat('#3a2519', { roughness: 0.4 }), mat('#d9a441', { metalness: 0.7, roughness: 0.3 })];
    add(this.stage, geo.cyl(1.7, 1.85, 0.24, 44), this.stageMats[0], [0, 0.12, 0]);
    add(this.stage, geo.tor(1.71, 0.035, Math.PI * 2, 48), this.stageMats[1], [0, 0.24, 0], [Math.PI / 2, 0, 0]);
    this.stage.visible = false;

    this.duel = { px: 0, pz: 0, cx: 0, cz: 0, mx: 0, mz: 0, tall: 0 };
    this.player = null;
    // Kompilasi semua shader selagi semua tokoh masih terlihat.
    this.resize();
    r.compile(this.scene, this.camera);
    for (const rig of Object.values(this.characters)) rig.root.visible = false;
    this.onResize = () => this.resize();
    window.addEventListener('resize', this.onResize);
  }

  #lights() {
    this.scene.add(new THREE.HemisphereLight('#c9d6ff', '#6b4630', 1.05));
    const sun = this.sun = new THREE.DirectionalLight('#ffe2b8', 1.9);
    sun.position.set(7, 19, 10);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    const c = sun.shadow.camera;
    c.left = c.bottom = -19; c.right = c.top = 19; c.near = 2; c.far = 46;
    sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.05;
    this.scene.add(sun);
    // PointLight tanpa bayangan: lampu gantung, cahaya bulan, kompor.
    for (const [color, power, dist, x, y, z] of [['#ffac54', 170, 26, 0, 9, 0], ['#6d9bff', 95, 17, 6.6, 5.4, -13], ['#ff6a3a', 42, 11, 0, 3.6, -12.6]]) {
      const l = new THREE.PointLight(color, power, dist, 2);
      l.position.set(x, y, z);
      this.scene.add(l);
    }
  }

  get shadows() { return this.sun.castShadow; }
  toggleShadows() { this.sun.castShadow = !this.sun.castShadow; return this.sun.castShadow; }

  resize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.width = w; this.height = h;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  // ---------- tokoh ----------

  showCharacter(id) {
    for (const [key, rig] of Object.entries(this.characters)) rig.root.visible = key === id;
    this.player = this.characters[id] ?? null;
    if (this.player) this.player.reset();
    return this.player;
  }

  hideCharacters() { for (const rig of Object.values(this.characters)) rig.root.visible = false; this.player = null; }

  toStage() {
    this.stage.visible = true;
    this.player.root.position.set(STAGE.x, 0.25, STAGE.z);
    this.player.root.rotation.y = 0.35;
  }

  resetLevel() {
    this.stage.visible = false;
    this.level.reset();
    this.particles.clear();
    for (const e of this.enemies) { e.reset(); e.setPhase(1); e.collider.on = true; }
  }

  // ---------- kamera ----------

  setMode(mode) {
    this.mode = mode;
    if (mode === 'select') this.#snapSelect();
  }

  #snapSelect() {
    this.camera.position.set(STAGE.x, 2.9, STAGE.z + 6.6);
    this.look.set(STAGE.x, 1.25, STAGE.z);
  }

  /** Mencari arah duel yang bebas dari prop, paling dekat dengan arah datang pemain. */
  planDuel(enemyIndex) {
    const e = this.enemies[enemyIndex].root.position, p = this.player.root.position, d = this.duel;
    const list = this.level.colliders;
    const approach = Math.atan2(p.x - e.x, p.z - e.z);
    d.tall = Math.max(0, Math.max(this.enemies[enemyIndex].height, this.player.height) - 1.8);
    let best = -Infinity;
    for (let i = 0; i < 24; i++) {
      const a = approach + (i * Math.PI) / 12;
      const px = e.x + Math.sin(a) * DUEL_GAP, pz = e.z + Math.cos(a) * DUEL_GAP;
      let score = Math.cos(a - approach) * 1.5;
      for (let s = 1; s <= 6; s++) if (blocked(list, e.x + Math.sin(a) * DUEL_GAP * (s / 6), e.z + Math.cos(a) * DUEL_GAP * (s / 6), 0.8)) score -= 6;
      // Pemain di kiri layar, musuh di kanan: kamera di sisi kanan arah pemain -> musuh.
      const mx = (px + e.x) / 2, mz = (pz + e.z) / 2, sx = Math.cos(a), sz = -Math.sin(a);
      const cx = mx + sx * 7.4, cz = mz + sz * 7.4;
      const over = Math.max(0, Math.abs(cx) - CAM_LIMIT) + Math.max(0, Math.abs(cz) - CAM_LIMIT);
      score -= over * 1.2;
      for (let s = 1; s <= 8; s++) {
        const f = s / 8, y = 1 + 2.4 * f, x = mx + sx * 7.4 * f, z = mz + sz * 7.4 * f;
        for (let k = 0; k < list.length; k++) { const c = list[k]; if (y < c.h + 0.2 && x > c.minX && x < c.maxX && z > c.minZ && z < c.maxZ) score -= 2.5; }
      }
      if (score > best) { best = score; d.px = px; d.pz = pz; d.mx = mx; d.mz = mz; d.cx = clamp(cx, -CAM_LIMIT, CAM_LIMIT); d.cz = clamp(cz, -CAM_LIMIT, CAM_LIMIT); }
    }
    return d;
  }

  shake(k) { if (!this.reduced) { this.shakeK = Math.max(this.shakeT > 0 ? this.shakeK : 0, k); this.shakeT = 0.28; } }

  #camera(dt) {
    const cam = this.camera, mode = this.mode;
    let speed = 5, fov = 50;
    if (mode === 'orbit') {
      const a = this.time * 0.1;
      _want.set(Math.sin(a) * 12.4, 7.2 + Math.sin(this.time * 0.17) * 0.8, Math.cos(a) * 12.4);
      _look.set(0, 1.6, 0);
      speed = 1.6;
    } else if (mode === 'select') {
      // Layar sempit: kamera naik supaya model berada di atas panel.
      const narrow = cam.aspect < 1.15;
      _want.set(STAGE.x, narrow ? 3.4 : 2.9, STAGE.z + 6.6);
      _look.set(STAGE.x, narrow ? -0.9 : 1.05, STAGE.z);
      fov = narrow ? 74 : 46;
    } else if (mode === 'follow' && this.player) {
      const p = this.player.root.position;
      _want.set(clamp(p.x * 0.94, -CAM_LIMIT, CAM_LIMIT), 7.6, clamp(p.z + 9, -CAM_LIMIT, CAM_LIMIT));
      _look.set(p.x, 1, p.z - 1.4);
      speed = 4.5;
    } else if (mode === 'duel') {
      const d = this.duel, dist = Math.hypot(d.cx - d.mx, d.cz - d.mz);
      _want.set(d.cx, 3.5, d.cz);
      _look.set(d.mx, 0.35 + d.tall * 0.5, d.mz);
      // FOV mengikuti lebar layar supaya kedua petarung selalu masuk frame.
      fov = clamp((2 * Math.atan((4.1 + d.tall * 0.75) / dist / cam.aspect) * 180) / Math.PI, 42, 84);
      speed = 6.5;
    }
    const k = 1 - Math.exp(-speed * dt);
    cam.position.lerp(_want, k);
    this.look.lerp(_look, k);
    if (Math.abs(this.fov - fov) > 0.05) {
      this.fov += (fov - this.fov) * k;
      cam.fov = this.fov;
      cam.updateProjectionMatrix();
    }
    cam.lookAt(this.look);
    if (this.shakeT > 0) {
      this.shakeT -= dt;
      const s = this.shakeK * Math.max(0, this.shakeT / 0.28), t = this.time * 70;
      cam.translateX(Math.sin(t) * s);
      cam.translateY(Math.cos(t * 1.31) * s);
    }
  }

  /** Posisi layar (px) dari titik di atas tokoh. Menulis ke out. */
  project(rig, out, lift = 0) {
    _proj.copy(rig.root.position);
    _proj.y += rig.height * 0.8 + lift;
    _proj.project(this.camera);
    out.x = (_proj.x * 0.5 + 0.5) * this.width;
    out.y = (-_proj.y * 0.5 + 0.5) * this.height;
    return out;
  }

  /** frozen: dunia berhenti (PAUSED) tapi tetap digambar. */
  update(dt, frozen) {
    if (!frozen) {
      this.time += dt;
      this.level.update(dt);
      if (this.player) this.player.update(dt);
      for (let i = 0; i < this.enemies.length; i++) this.enemies[i].update(dt);
      this.particles.update(dt);
      if (this.mode === 'select' && this.player) this.player.root.rotation.y += dt * 0.75;
      this.#camera(dt);
    }
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    window.removeEventListener('resize', this.onResize);
    for (const rig of [...Object.values(this.characters), ...this.enemies]) rig.dispose();
    for (const m of this.stageMats) m.dispose();
    this.level.dispose();
    this.particles.dispose();
    this.sun.dispose();
    disposeGeometries();
    disposeTextures();
    this.renderer.dispose();
  }
}
