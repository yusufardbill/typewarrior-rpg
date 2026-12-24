// Level 1: dapur 32 x 32, collider AABB, pickup dan penanda lantai. Utara = -z.
import * as THREE from 'three';
import { add, geo, glow, group, mat } from './shared.js';
import { textures } from './textures.js';
import { PICKUPS } from '../data/enemies.js';

export const HALF = 16;
export const START = { x: 0, z: 6.4 };

const box = (cx, cz, w, d, h) => ({ minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2, h, on: true });
export const PROPS = {
  fridge: box(-13.9, -14.5, 2.8, 2.6, 5.4),
  counterWest: box(-7.4, -14.7, 9.4, 2.4, 1.75),
  stove: box(0, -14.7, 5.2, 2.6, 1.9),
  counterEast: box(9.2, -14.7, 13.2, 2.4, 1.75),
  island: box(0, 0, 6.6, 3.2, 1.6),
  table: box(10.6, 6, 5.2, 3.2, 1.95),
  chairN: box(10.6, 3.3, 1.4, 1.4, 3),
  chairS: box(10.6, 8.7, 1.4, 1.4, 3),
  cupboard: box(14.3, 14.3, 3, 3, 4.6),
};

const hits = (c, x, z, r) => c.on && x > c.minX - r && x < c.maxX + r && z > c.minZ - r && z < c.maxZ + r;

export function blocked(colliders, x, z, r) {
  if (Math.abs(x) > HALF - r || Math.abs(z) > HALF - r) return true;
  for (let i = 0; i < colliders.length; i++) if (hits(colliders[i], x, z, r)) return true;
  return false;
}

/** Gerak per sumbu: sumbu yang tertahan berhenti di sisi objek, sumbu lain tetap meluncur. */
export function moveWithSlide(pos, dx, dz, r, colliders) {
  const limit = HALF - r;
  let x = Math.min(limit, Math.max(-limit, pos.x + dx));
  for (let i = 0; i < colliders.length; i++) {
    const c = colliders[i];
    if (hits(c, x, pos.z, r) && !hits(c, pos.x, pos.z, r)) x = dx > 0 ? c.minX - r : c.maxX + r;
  }
  pos.x = x;
  let z = Math.min(limit, Math.max(-limit, pos.z + dz));
  for (let i = 0; i < colliders.length; i++) {
    const c = colliders[i];
    if (hits(c, x, z, r) && !hits(c, x, pos.z, r)) z = dz > 0 ? c.minZ - r : c.maxZ + r;
  }
  pos.z = z;
  return pos;
}

export class KitchenLevel {
  constructor(scene) {
    this.root = group(scene);
    this.colliders = Object.values(PROPS);
    this.materials = new Set();
    this.time = 0;
    this.#build();
    this.#pickups();
    this.#beacon();
    this.root.traverse((o) => { if (o.isMesh) { this.materials.add(o.material); if (!o.userData.live) o.matrixAutoUpdate = false; o.updateMatrix(); } });
  }

  #build() {
    const root = this.root;
    const wood = mat('#ffffff', { map: textures.wood(), roughness: 0.6 }), darkWood = mat('#8c6a52', { map: textures.wood(), roughness: 0.65 });
    const wall = mat('#b3a48e', { roughness: 0.95 }), slate = mat('#5d6670', { roughness: 0.9 });
    const cabinet = mat('#46615f', { roughness: 0.6 }), top = mat('#e8dcc6', { roughness: 0.3 }), brass = mat('#d9a441', { metalness: 0.7, roughness: 0.3 });
    const steel = mat('#aeb7bf', { metalness: 0.8, roughness: 0.3 }), black = mat('#24252a', { roughness: 0.4 });

    add(root, geo.plane(32, 32), mat('#ffffff', { map: textures.floor(), roughness: 0.42 }), [0, 0, 0], [-Math.PI / 2, 0, 0]);
    for (const [x, z, ry] of [[0, -16, 0], [0, 16, Math.PI], [-16, 0, Math.PI / 2], [16, 0, -Math.PI / 2]]) {
      add(root, geo.plane(32, 9.5), wall, [x, 4.75, z], [0, ry, 0]).castShadow = false; // jangan membayangi lantai
      const g = group(root, [x, 0, z], [0, ry, 0]);
      add(g, geo.box(32, 0.5, 0.16), slate, [0, 0.25, 0.08], [0, 0, 0], [1, 1, 1], false);
      add(g, geo.box(32, 0.22, 0.2), slate, [0, 9.3, 0.1], [0, 0, 0], [1, 1, 1], false);
    }
    add(root, geo.plane(28, 2.1), mat('#ffffff', { map: textures.backsplash(), roughness: 0.35 }), [2, 2.85, -15.97]);

    // Kitchen set utara
    const counter = (p, doors) => {
      const w = p.maxX - p.minX, d = p.maxZ - p.minZ, cx = (p.minX + p.maxX) / 2, cz = (p.minZ + p.maxZ) / 2;
      add(root, geo.box(w, 1.55, d - 0.15), cabinet, [cx, 0.78, cz - 0.07]);
      add(root, geo.box(w + 0.06, 0.2, d + 0.1), top, [cx, 1.65, cz]);
      for (let i = 0; i < doors; i++) {
        const x = p.minX + (w / doors) * (i + 0.5);
        add(root, geo.box(w / doors - 0.14, 1.2, 0.06), mat('#53736f', { roughness: 0.55 }), [x, 0.82, p.maxZ - 0.12]);
        add(root, geo.box(0.5, 0.06, 0.08), brass, [x, 1.28, p.maxZ - 0.05], [0, 0, 0], [1, 1, 1], false);
      }
    };
    counter(PROPS.counterWest, 4); counter(PROPS.counterEast, 6);
    for (const [x, n] of [[-7.4, 4], [12.4, 3]]) for (let i = 0; i < n; i++) {
      add(root, geo.box(2.2, 2.3, 1.3), cabinet, [x + (i - (n - 1) / 2) * 2.3, 5.3, -15.3]);
      add(root, geo.box(0.06, 0.5, 0.07), brass, [x + (i - (n - 1) / 2) * 2.3 + 0.8, 4.7, -14.62], [0, 0, 0], [1, 1, 1], false);
    }

    // Wastafel + jendela malam di atasnya
    add(root, geo.box(2.5, 0.06, 1.5), steel, [7.4, 1.77, -14.7]);
    add(root, geo.box(2.1, 0.05, 1.1), black, [7.4, 1.79, -14.7], [0, 0, 0], [1, 1, 1], false);
    add(root, geo.cyl(0.06, 0.08, 0.95, 10), steel, [7.4, 2.25, -15.5]);
    add(root, geo.tor(0.3, 0.055, Math.PI, 14), steel, [7.4, 2.7, -15.2], [0, Math.PI / 2, 0]);
    add(root, geo.plane(4.2, 3.2), new THREE.MeshBasicMaterial({ map: textures.night() }), [6.6, 5.8, -15.94], [0, 0, 0], [1, 1, 1], false);
    for (const [w, h, x, y] of [[4.6, 0.2, 6.6, 7.45], [4.6, 0.25, 6.6, 4.15], [0.2, 3.4, 4.45, 5.8], [0.2, 3.4, 8.75, 5.8], [0.12, 3.2, 6.6, 5.8], [4.2, 0.12, 6.6, 5.8]]) add(root, geo.box(w, h, 0.2), wood, [x, y, -15.88], [0, 0, 0], [1, 1, 1], false);

    // Kompor 2 tungku + cooker hood
    const s = PROPS.stove;
    add(root, geo.box(5.2, 1.8, 2.5), steel, [0, 0.9, -14.7]);
    add(root, geo.box(5.2, 0.1, 2.6), black, [0, 1.85, -14.7]);
    add(root, geo.box(3.6, 0.95, 0.06), black, [0, 0.75, s.maxZ - 0.1]);
    add(root, geo.box(3, 0.09, 0.12), steel, [0, 1.32, s.maxZ], [0, 0, 0], [1, 1, 1], false);
    this.flames = [];
    const flame = new THREE.MeshBasicMaterial({ color: '#56a8ff', transparent: true, opacity: 0.8, depthWrite: false });
    for (const x of [-1.2, 1.2]) {
      add(root, geo.tor(0.5, 0.055, Math.PI * 2, 22, 6), black, [x, 1.98, -14.7], [Math.PI / 2, 0, 0]);
      const f = add(root, geo.cone(0.42, 0.42, 12), flame, [x, 2.05, -14.7], [0, 0, 0], [1, 1, 1], false);
      f.userData.live = true;
      this.flames.push(f);
    }
    add(root, geo.cyl(0.62, 0.55, 0.75, 24), mat('#c5432f', { roughness: 0.35 }), [-1.2, 2.55, -14.7]);
    add(root, geo.cyl(0.65, 0.65, 0.07, 24), steel, [-1.2, 2.95, -14.7]);
    add(root, geo.cyl(1.1, 2.2, 1.3, 4), steel, [0, 5.4, -14.9], [0, Math.PI / 4, 0], [1, 1, 0.75]);
    add(root, geo.box(1.4, 3, 1), steel, [0, 7.6, -15.4]);

    // Kulkas latar
    const f = PROPS.fridge;
    add(root, geo.box(2.7, 5.3, 2.3), mat('#8fa5ad', { roughness: 0.35 }), [-13.9, 2.65, -14.6]);
    add(root, geo.box(2.74, 0.06, 0.1), black, [-13.9, 3.6, f.maxZ - 0.12], [0, 0, 0], [1, 1, 1], false);
    for (const [y, h] of [[4.4, 0.9], [2.4, 1.4]]) add(root, geo.box(0.09, h, 0.12), steel, [-12.9, y, f.maxZ - 0.05]);

    // Island
    add(root, geo.box(6.1, 1.4, 2.7), darkWood, [0, 0.7, 0]);
    add(root, geo.box(6.6, 0.2, 3.2), top, [0, 1.5, 0]);
    add(root, geo.box(1.5, 0.1, 1), wood, [1.5, 1.65, 0.2], [0, 0.3, 0]);
    add(root, geo.lathe('bowl', [[0, 0], [0.4, 0.02], [0.72, 0.42], [0.67, 0.42], [0.36, 0.08], [0, 0.06]]), mat('#3d7f8a', { side: THREE.DoubleSide, roughness: 0.3 }), [-1.5, 1.6, 0]);
    for (const [x, z, c] of [[-1.7, 0.1, '#e0452f'], [-1.3, 0.12, '#f0a530'], [-1.48, -0.2, '#7fae3f']]) add(root, geo.sph(0.23, 14, 10), mat(c), [x, 1.92, z]);

    // Meja makan + 2 kursi
    add(root, geo.box(5.2, 0.2, 3.2), wood, [10.6, 1.85, 6]);
    for (const x of [-2.3, 2.3]) for (const z of [-1.3, 1.3]) add(root, geo.box(0.26, 1.76, 0.26), darkWood, [10.6 + x, 0.88, 6 + z]);
    for (const [z, dir] of [[3.3, -1], [8.7, 1]]) {
      add(root, geo.box(1.4, 0.14, 1.3), wood, [10.6, 1.1, z]);
      add(root, geo.box(1.4, 1.5, 0.14), wood, [10.6, 2.1, z + dir * 0.6]);
      for (const x of [-0.56, 0.56]) for (const zz of [-0.5, 0.5]) add(root, geo.box(0.14, 1.06, 0.14), darkWood, [10.6 + x, 0.53, z + zz]);
    }
    add(root, geo.cyl(0.62, 0.5, 0.07, 26), mat('#f4ecdc'), [9.4, 1.99, 6.3]);
    add(root, geo.cyl(0.24, 0.3, 0.8, 18), mat('#4f8f8a', { roughness: 0.3 }), [11.6, 2.35, 5.7]);

    // Lemari sudut
    add(root, geo.box(3, 4.6, 3), darkWood, [14.4, 2.3, 14.4]);
    for (const z of [13.65, 15.1]) { add(root, geo.box(0.07, 4, 1.35), wood, [12.87, 2.3, z]); add(root, geo.sph(0.09, 8, 6), brass, [12.8, 2.3, z + (z < 14 ? 0.5 : -0.5)], [0, 0, 0], [1, 1, 1], false); }

    // Karpet barat daya
    add(root, geo.plane(9.5, 9.5), mat('#ffffff', { map: textures.carpet(), roughness: 1 }), [-9.5, 0.02, 9], [-Math.PI / 2, 0, 0]);

    // Lampu gantung tungsten
    add(root, geo.cyl(0.03, 0.03, 3, 6), black, [0, 12, 0], [0, 0, 0], [1, 1, 1], false);
    add(root, geo.cyl(0.35, 1.25, 0.8, 26, true), mat('#c96a2f', { side: THREE.DoubleSide, roughness: 0.4 }), [0, 10.5, 0], [0, 0, 0], [1, 1, 1], false);
    add(root, geo.sph(0.36, 14, 10), new THREE.MeshBasicMaterial({ color: '#ffe0a3' }), [0, 10.2, 0], [0, 0, 0], [1, 1, 1], false);
  }

  #pickups() {
    this.pickups = PICKUPS.map((data) => {
      const g = group(this.root, [data.pos[0], 0.8, data.pos[1]]);
      if (data.id === 'baterai') {
        add(g, geo.cyl(0.24, 0.24, 0.8, 18), mat('#2c2f36', { roughness: 0.35 }), [0, 0, 0]);
        add(g, geo.cyl(0.245, 0.245, 0.28, 18), mat('#e8963a', { metalness: 0.4, roughness: 0.3 }), [0, 0.27, 0]);
        add(g, geo.cyl(0.09, 0.09, 0.1, 12), mat('#dfe5ea', { metalness: 0.8, roughness: 0.2 }), [0, 0.45, 0]);
      } else {
        const ice = mat('#a9e6ff', { transparent: true, opacity: 0.8, roughness: 0.08, emissive: '#2f8fc0', emissiveIntensity: 0.35 });
        add(g, geo.box(0.6, 0.6, 0.6), ice, [0, 0, 0], [0.5, 0.3, 0.3]);
      }
      const halo = add(this.root, geo.plane(2.2, 2.2), new THREE.MeshBasicMaterial({ map: textures.glow(), color: '#6dffa6', transparent: true, depthWrite: false }), [data.pos[0], 0.04, data.pos[1]], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
      return { data, group: g, halo, taken: false };
    });
  }

  #beacon() {
    const g = this.beacon = group(this.root);
    const m = this.beaconMat = new THREE.MeshBasicMaterial({ color: '#ffb454', transparent: true, opacity: 0.85, depthWrite: false });
    this.ringA = add(g, geo.ring(1.75, 1.95), m, [0, 0.05, 0], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
    this.ringB = add(g, geo.ring(1.75, 1.84), m, [0, 0.06, 0], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
    this.arrow = add(g, geo.cone(0.28, 0.55, 4), m, [0, 3.6, 0], [Math.PI, 0, 0], [1, 1, 1], false);
    add(g, geo.plane(4.6, 4.6), new THREE.MeshBasicMaterial({ map: textures.glow(), color: '#ffb454', transparent: true, opacity: 0.6, depthWrite: false }), [0, 0.045, 0], [-Math.PI / 2, 0, 0], [1, 1, 1], false);
    this.ringB.userData.live = this.arrow.userData.live = true;
    g.visible = false;
  }

  showBeacon(x, z, height) {
    this.beacon.visible = true;
    this.beacon.position.set(x, 0, z);
    this.arrowY = height + 0.7;
  }
  hideBeacon() { this.beacon.visible = false; }

  /** Pickup dalam jangkauan yang belum diambil, atau null. */
  takePickup(x, z) {
    for (let i = 0; i < this.pickups.length; i++) {
      const p = this.pickups[i], dx = p.data.pos[0] - x, dz = p.data.pos[1] - z;
      if (!p.taken && dx * dx + dz * dz < 1.9) {
        p.taken = true;
        p.group.visible = p.halo.visible = false;
        return p.data;
      }
    }
    return null;
  }

  reset() { for (const p of this.pickups) { p.taken = false; p.group.visible = p.halo.visible = true; } }

  update(dt) {
    const t = (this.time += dt);
    for (let i = 0; i < this.pickups.length; i++) {
      const g = this.pickups[i].group;
      g.rotation.y = t * 1.3;
      g.position.y = 0.85 + Math.sin(t * 2.2 + i) * 0.12;
    }
    for (let i = 0; i < 2; i++) this.flames[i].scale.y = 0.85 + Math.sin(t * 17 + i * 2) * 0.16;
    if (this.beacon.visible) {
      const p = (t * 0.7) % 1;
      this.ringB.scale.setScalar(1 + p * 0.55);
      this.arrow.position.y = this.arrowY + Math.sin(t * 3.4) * 0.16;
      this.arrow.rotation.y = t * 1.6;
      this.beaconMat.opacity = 0.62 + Math.sin(t * 4) * 0.22;
    }
  }

  dispose() { for (const m of this.materials) m.dispose(); }
}
