// 10 perabot prosedural. Depan = +z. Semua dibuat sekali saat init.
import * as THREE from 'three';
import { Rig, add, geo, glow, group, mat } from './shared.js';
import { textures } from './textures.js';

const PI = Math.PI;

// Uap/kabut kecil yang naik terus; ukurannya membesar saat menyerang.
function wisps(parent, y, color, n = 3, spread = 0.18) {
  const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.4, depthWrite: false });
  const list = Array.from({ length: n }, () => add(parent, geo.sph(1, 8, 6), m, [0, y, 0], [0, 0, 0], [0.01, 0.01, 0.01], false));
  return (t, power) => {
    for (let i = 0; i < n; i++) {
      const p = (t * 0.42 + i / n) % 1, s = Math.sin(p * PI) * (0.085 + power * 0.12);
      list[i].position.set(Math.sin(t * 1.4 + i * 2.1) * spread, y + p * (0.65 + power * 0.5), Math.cos(t * 1.1 + i * 1.7) * spread);
      list[i].scale.setScalar(Math.max(0.001, s));
    }
  };
}

const BUILD = {
  mug() {
    const r = new Rig(1.45, { color: '#8a4a30' }), b = group(r.body, [0, 0.16, 0]);
    const cream = mat('#ffffff', { map: textures.crack(), roughness: 0.32 }), plain = mat('#e9d8b8', { roughness: 0.32 });
    add(b, geo.cyl(0.56, 0.5, 1.12, 32, true), cream, [0, 0.58, 0]);
    add(b, geo.cyl(0.5, 0.46, 0.08, 32), plain, [0, 0.04, 0]);
    add(b, geo.cyl(0.485, 0.45, 1, 28, true), mat('#4a3020', { side: THREE.BackSide }), [0, 0.64, 0], [0, 0, 0], [1, 1, 1], false);
    add(b, geo.tor(0.53, 0.05, PI * 2, 32), plain, [0, 1.14, 0], [PI / 2, 0, 0]);
    const coffee = add(b, geo.circle(0.485), mat('#24120a', { roughness: 0.12 }), [0, 1.03, 0], [-PI / 2, 0, 0], [1, 1, 1], false);
    add(b, geo.tor(0.27, 0.075, PI, 18), plain, [0.52, 0.6, 0], [0, 0, -PI / 2]);
    r.face(b, 0.66, 0.54);
    const steam = wisps(b, 1.18, '#fff4e0');
    r.onUpdate = (_dt, t, p) => { steam(t, p); coffee.rotation.y = Math.sin(t * 2) * 0.05; };
    return r;
  },

  cangkir() {
    const r = new Rig(1.15, { color: '#d9a441', size: 0.14, x: 0.24 }), b = group(r.body, [0, 0.13, 0]);
    const ivory = mat('#fff6e6', { roughness: 0.2, side: THREE.DoubleSide }), gold = mat('#e0ab3f', { metalness: 0.75, roughness: 0.28 });
    add(b, geo.lathe('saucer', [[0, 0.03], [0.34, 0.03], [0.78, 0.15], [0.8, 0.18], [0.36, 0.08], [0, 0.08]]), ivory);
    add(b, geo.tor(0.785, 0.02), gold, [0, 0.17, 0], [PI / 2, 0, 0]);
    add(b, geo.lathe('cup', [[0, 0.1], [0.24, 0.1], [0.29, 0.17], [0.5, 0.42], [0.59, 0.78], [0.55, 0.78], [0.46, 0.44], [0.24, 0.2], [0, 0.2]]), ivory);
    add(b, geo.tor(0.57, 0.024), gold, [0, 0.78, 0], [PI / 2, 0, 0]);
    add(b, geo.tor(0.505, 0.014), gold, [0, 0.44, 0], [PI / 2, 0, 0]);
    add(b, geo.circle(0.54), mat('#c9772a', { roughness: 0.1 }), [0, 0.69, 0], [-PI / 2, 0, 0], [1, 1, 1], false);
    add(b, geo.tor(0.15, 0.04, PI * 1.2, 16), ivory, [0.57, 0.52, 0], [0, 0, -PI * 0.6]);
    r.face(b, 0.56, 0.54, { gap: 0.16, size: 0.075, brow: -0.2 });
    const steam = wisps(b, 0.82, '#ffeec4', 2, 0.14);
    r.onUpdate = (_dt, t, p) => steam(t, p);
    return r;
  },

  toples() {
    const r = new Rig(1.75, { color: '#a83226', size: 0.19, x: 0.3 }), b = group(r.body, [0, 0.18, 0]);
    const red = mat('#e0402f', { roughness: 0.35 }), nastar = mat('#f09a18', { roughness: 0.6, emissive: '#c25e00', emissiveIntensity: 0.55 }), clove = mat('#5b3216');
    const spots = [[-0.26, 0.2, 0.18], [0.24, 0.2, 0.22], [0, 0.2, -0.26], [0.3, 0.48, -0.1], [-0.3, 0.5, -0.08], [0, 0.5, 0.24], [-0.14, 0.78, 0.1], [0.2, 0.8, 0.12], [0.02, 0.84, -0.2]];
    const cookies = spots.map((p) => { const c = group(b, p); add(c, geo.sph(0.2, 14, 10), nastar); add(c, geo.sph(0.035, 6, 5), clove, [0, 0.19, 0.03]); return c; });
    add(b, geo.cyl(0.6, 0.58, 1.18, 30), mat('#e8c795', { transparent: true, opacity: 0.48, roughness: 0.14, depthWrite: false }), [0, 0.6, 0]);
    add(b, geo.cyl(0.66, 0.66, 0.3, 30), red, [0, 1.32, 0]);
    for (const y of [1.23, 1.32, 1.41]) add(b, geo.tor(0.665, 0.022), red, [0, y, 0], [PI / 2, 0, 0]);
    add(b, geo.cyl(0.22, 0.26, 0.08, 20), red, [0, 1.5, 0]);
    r.face(b, 0.66, 0.6, { gap: 0.21, size: 0.1 });
    r.onUpdate = (_dt, t, p) => { for (let i = 0; i < cookies.length; i++) cookies[i].position.y = spots[i][1] + Math.abs(Math.sin(t * (6 + i) + i)) * 0.2 * p; };
    return r;
  },

  laptop() {
    const r = new Rig(1.5, { color: '#3d434d', size: 0.15, x: 0.45, z: 0.1 }), b = group(r.body, [0, 0.22, 0]);
    const metal = mat('#a9b0ba', { metalness: 0.45, roughness: 0.4 }), dark = mat('#23272e');
    add(b, geo.box(1.7, 0.11, 1.05), metal, [0, 0, 0.12]);
    add(b, geo.box(1.46, 0.03, 0.5), dark, [0, 0.065, 0.02]);
    const key = mat('#4c535f');
    for (let row = 0; row < 3; row++) add(b, geo.box(1.38, 0.03, 0.11), key, [0, 0.085, -0.13 + row * 0.15], [0, 0, 0], [1, 1, 1], false);
    add(b, geo.box(0.42, 0.012, 0.24), key, [0, 0.062, 0.46], [0, 0, 0], [1, 1, 1], false);
    const lid = group(b, [0, 0.06, -0.4], [-0.24, 0, 0]);
    add(lid, geo.box(1.7, 1.12, 0.07), metal, [0, 0.58, 0]);
    const screen = add(lid, geo.plane(1.56, 0.98), mat('#ffffff', { map: textures.laptop(), emissiveMap: textures.laptop(), emissive: '#ffffff', emissiveIntensity: 0.75 }), [0, 0.59, 0.04], [0, 0, 0], [1, 1, 1], false);
    r.face(lid, 0.62, 0.07, { gap: 0.3, size: 0.12, flat: true, color: '#eafff6' });
    add(b, geo.cyl(0.03, 0.03, 1.4, 10), dark, [0, 0.06, -0.4], [0, 0, PI / 2]);
    const led = add(b, geo.box(0.07, 0.04, 0.03), glow('#5dff9f', 2), [0.7, 0, 0.65], [0, 0, 0], [1, 1, 1], false);
    r.onUpdate = (_dt, t, p) => { led.visible = t % 0.9 < 0.55; b.position.x = Math.sin(t * 60) * 0.018 * p; screen.position.z = 0.04; };
    return r;
  },

  kulkas() {
    const r = new Rig(2.65, { color: '#2c3138', size: 0.2, x: 0.36 }), b = group(r.body, [0, 0.16, 0]);
    const cold = mat('#cfe4ee', { roughness: 0.3 }), chrome = mat('#e8eef2', { metalness: 0.85, roughness: 0.2 }), seam = mat('#5c7486');
    add(b, geo.box(1.24, 2.36, 0.96), cold, [0, 1.2, -0.06]);
    const door = mat('#ffffff', { map: textures.stickers(), roughness: 0.3 });
    add(b, geo.box(1.26, 2.38, 0.12), door, [0, 1.2, 0.48]);
    add(b, geo.box(1.27, 0.045, 0.14), seam, [0, 1.62, 0.485]);
    add(b, geo.box(0.06, 0.42, 0.08), chrome, [-0.5, 1.92, 0.6]);
    add(b, geo.box(0.06, 0.62, 0.08), chrome, [-0.5, 1.15, 0.6]);
    r.face(b, 1.95, 0.55, { gap: 0.2, size: 0.105, flat: true });
    const mist = wisps(b, 0.3, '#c8f1ff', 3, 0.5);
    r.onUpdate = (_dt, t, p) => mist(t, p);
    return r;
  },

  sendok() {
    const r = new Rig(1.95), silver = mat('#dfe5ec', { metalness: 0.8, roughness: 0.24 });
    const spoon = group(r.body, [-0.4, 0.35, 0]), fork = group(r.body, [0.4, 0.35, 0]);
    add(spoon, geo.box(0.13, 0.95, 0.06), silver, [0, 0.4, 0]);
    add(spoon, geo.sph(1, 20, 14), silver, [0, 1.22, 0], [0, 0, 0], [0.32, 0.44, 0.13]);
    add(fork, geo.box(0.13, 0.95, 0.06), silver, [0, 0.4, 0]);
    add(fork, geo.box(0.5, 0.36, 0.08), silver, [0, 1, 0]);
    for (let i = 0; i < 4; i++) add(fork, geo.cone(0.05, 0.5, 8), silver, [-0.21 + i * 0.14, 1.4, 0]);
    r.face(spoon, 1.25, 0.13, { gap: 0.12, size: 0.065, flat: true });
    r.face(fork, 1.02, 0.045, { gap: 0.12, size: 0.06, flat: true, brow: 0.35 });
    r.onUpdate = (_dt, t, p) => {
      const w = r.moving, k = 0.09 + w * 0.3 + p * 0.9, f = 3 + p * 15;
      spoon.position.y = 0.35 + Math.sin(t * 2.4) * 0.07; fork.position.y = 0.35 + Math.sin(t * 2.4 + 2) * 0.07;
      const ph = p > 0.1 ? t * f : w > 0.1 ? r.stride : t * 2;
      spoon.rotation.x = Math.sin(ph) * k; fork.rotation.x = -Math.sin(ph) * k;
      spoon.rotation.z = 0.1; fork.rotation.z = -0.1;
    };
    return r;
  },

  ricecooker() {
    const r = new Rig(1.6, { color: '#8d5a3a', size: 0.2, x: 0.36 }), b = group(r.body, [0, 0.18, 0]);
    const cream = mat('#f8ecd6', { roughness: 0.35 }), trim = mat('#c56a4a');
    add(b, geo.cyl(0.74, 0.66, 0.86, 32), mat('#ffffff', { map: textures.flowers(), roughness: 0.35 }), [0, 0.44, 0]);
    add(b, geo.tor(0.735, 0.045), trim, [0, 0.88, 0], [PI / 2, 0, 0]);
    const lid = group(b, [0, 0.89, 0]);
    add(lid, geo.dome(0.72), cream, [0, 0, 0], [0, 0, 0], [1, 0.5, 1]);
    add(lid, geo.tor(0.22, 0.05, PI, 14), trim, [0, 0.3, 0.05]);
    add(lid, geo.cyl(0.06, 0.08, 0.07, 12), mat('#4a3428'), [0, 0.32, -0.34]);
    for (const s of [-1, 1]) add(b, geo.box(0.14, 0.12, 0.28), trim, [s * 0.76, 0.6, 0]);
    add(b, geo.box(0.44, 0.24, 0.06), mat('#3a2a22'), [0, 0.2, 0.69]);
    const cook = add(b, geo.box(0.13, 0.09, 0.04), glow('#ff4a26', 2), [-0.1, 0.2, 0.73], [0, 0, 0], [1, 1, 1], false);
    add(b, geo.box(0.13, 0.09, 0.04), glow('#ffa52e', 1.6), [0.1, 0.2, 0.73], [0, 0, 0], [1, 1, 1], false);
    r.face(b, 0.6, 0.72, { gap: 0.24, size: 0.09 });
    const steam = wisps(b, 1.24, '#ffffff', 4, 0.1);
    r.onUpdate = (_dt, t, p) => { steam(t, p); lid.position.y = 0.89 + Math.abs(Math.sin(t * 28)) * 0.13 * p; cook.scale.y = 1 + p * 0.5; };
    return r;
  },

  galon() {
    const r = new Rig(2.1, { color: '#1d4f91', size: 0.2, x: 0.33 }), b = group(r.body, [0, 0.18, 0]);
    const blue = mat('#58a9ff', { transparent: true, opacity: 0.56, roughness: 0.12, depthWrite: false }), rib = mat('#2f7fd6', { roughness: 0.25 });
    const water = add(b, geo.cyl(0.58, 0.58, 0.95, 28), mat('#2c86e0', { roughness: 0.1 }), [0, 0.52, 0]);
    add(b, geo.cyl(0.65, 0.65, 1.2, 30), blue, [0, 0.62, 0]);
    for (const y of [0.1, 0.44, 0.84, 1.18]) add(b, geo.tor(0.65, 0.042), rib, [0, y, 0], [PI / 2, 0, 0]);
    add(b, geo.cyl(0.23, 0.65, 0.36, 30), blue, [0, 1.4, 0]);
    add(b, geo.cyl(0.22, 0.22, 0.2, 20), rib, [0, 1.66, 0]);
    add(b, geo.cyl(0.26, 0.26, 0.17, 20), mat('#123d7a', { roughness: 0.4 }), [0, 1.8, 0]);
    r.face(b, 0.68, 0.66, { gap: 0.22, size: 0.1 });
    r.onUpdate = (_dt, t, p) => { water.rotation.z = Math.sin(t * (3 + p * 12)) * (0.035 + p * 0.08 + r.moving * 0.06); };
    return r;
  },

  setrika() {
    const r = new Rig(1.35), b = group(r.body, [0, 0.12, 0]);
    const tri = (w, l) => () => { const s = new THREE.Shape(); s.moveTo(-w, -l * 0.5); s.lineTo(w, -l * 0.5); s.quadraticCurveTo(w, l * 0.2, 0, l * 0.62); s.quadraticCurveTo(-w, l * 0.2, -w, -l * 0.5); return s; };
    const plate = geo.extrude('ironPlate', tri(0.62, 1.7), { depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 });
    const shell = geo.extrude('ironShell', tri(0.52, 1.5), { depth: 0.4, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.08, bevelSegments: 3 });
    add(b, plate, mat('#ccd3da', { metalness: 0.85, roughness: 0.25 }), [0, 0.15, 0], [PI / 2, 0, 0]);
    add(b, shell, mat('#3f86d8', { roughness: 0.3 }), [0, 0.66, -0.04], [PI / 2, 0, 0]);
    const white = mat('#f6f3ec', { roughness: 0.4 });
    add(b, geo.box(0.22, 0.42, 0.2), white, [0, 0.9, -0.5]);
    add(b, geo.box(0.2, 0.34, 0.18), white, [0, 0.86, 0.28], [-0.35, 0, 0]);
    add(b, geo.box(0.24, 0.17, 1.02), white, [0, 1.12, -0.12]);
    const lamp = add(b, geo.sph(0.075, 12, 8), glow('#ff3320', 2.4), [0, 1.24, 0.26], [0, 0, 0], [1, 1, 1], false);
    add(b, geo.cyl(0.13, 0.13, 0.08, 18), mat('#ff8a4c'), [0, 0.82, 0.02]);
    const cable = mat('#22262c');
    for (let i = 0; i < 5; i++) add(b, geo.tor(0.1, 0.03, PI * 2, 12, 6), cable, [0, 0.98 - i * 0.07, -0.72 - i * 0.075], [0.4, 0, 0]);
    for (const s of [-1, 1]) {
      const side = group(b, [s * 0.3, 0.46, 0.56], [0, s * 0.62, 0]);
      add(side, geo.sph(1, 14, 10), mat('#2a1a12', { roughness: 0.25 }), [0, 0, 0], [0, 0, 0], [0.085, 0.115, 0.05], false);
      add(side, geo.sph(1, 8, 6), glow('#ffffff', 0.7), [0.02, 0.045, 0.04], [0, 0, 0], [0.028, 0.032, 0.02], false);
      add(side, geo.box(0.2, 0.045, 0.045), mat('#2a1a12'), [0, 0.18, 0], [0, 0, -s * 0.4], [1, 1, 1], false);
      r.eyes.push(side);
    }
    const steam = wisps(b, 0.14, '#fff1e2', 4, 0.5);
    r.onUpdate = (_dt, t, p) => { steam(t, p); lamp.scale.setScalar(1 + Math.sin(t * 5) * 0.12 + p * 0.6); };
    return r;
  },

  kipas() {
    const r = new Rig(2.35), b = r.body;
    const white = mat('#eef4f2', { roughness: 0.4 }), teal = mat('#46b5b5', { transparent: true, opacity: 0.86, roughness: 0.25 }), wire = mat('#8fa3a6', { metalness: 0.5, roughness: 0.35 });
    add(b, geo.cyl(0.5, 0.56, 0.14, 30), white, [0, 0.08, 0]);
    add(b, geo.cyl(0.12, 0.2, 0.16, 18), mat('#2f8f92'), [0, 0.22, 0]);
    add(b, geo.cyl(0.055, 0.055, 1.2, 12), wire, [0, 0.8, 0]);
    add(b, geo.box(0.24, 0.32, 0.12), white, [0, 0.98, 0.04]);
    for (let i = 0; i < 3; i++) add(b, geo.box(0.045, 0.05, 0.04), glow(i === 2 ? '#ff7a4a' : '#7fd8d8', 0.9), [-0.065 + i * 0.065, 1, 0.115], [0, 0, 0], [1, 1, 1], false);
    const head = group(b, [0, 1.62, 0.06]);
    add(head, geo.cyl(0.17, 0.2, 0.36, 18), white, [0, 0, -0.18], [PI / 2, 0, 0]);
    add(head, geo.tor(0.62, 0.028, PI * 2, 36, 6), wire, [0, 0, 0.1]);
    add(head, geo.tor(0.62, 0.02, PI * 2, 36, 6), wire, [0, 0, -0.06]);
    add(head, geo.tor(0.4, 0.014, PI * 2, 30, 5), wire, [0, 0, 0.17]);
    for (let i = 0; i < 6; i++) add(head, geo.box(1.24, 0.014, 0.014), wire, [0, 0, 0.14], [0, 0, (i * PI) / 6], [1, 1, 1], false);
    const blades = group(head, [0, 0, 0.03]);
    for (let i = 0; i < 3; i++) { const h = group(blades, [0, 0, 0], [0, 0, (i * PI * 2) / 3]); add(h, geo.sph(1, 14, 8), teal, [0, 0.31, 0], [0, 0.5, 0], [0.19, 0.28, 0.025]); }
    add(head, geo.cyl(0.24, 0.24, 0.05, 22), mat('#ffffff', { roughness: 0.35 }), [0, 0, 0.2], [PI / 2, 0, 0]);
    r.face(head, 0.02, 0.235, { gap: 0.09, size: 0.052, flat: true });
    r.onUpdate = (dt, t, p) => { blades.rotation.z -= dt * (9 + p * 46); head.rotation.y = Math.sin(t * 0.9) * 0.24 * (1 - p); };
    return r;
  },
};

// Gerak serangan per slot: [pose, kekuatan]
const MOVES = {
  mug: [['dash', 1], ['pour', 0.8], ['pour', 1.35], ['buff', 1]],
  cangkir: [['dash', 1], ['recoil', 0.7], ['leap', 1.25], ['buff', 1]],
  toples: [['dash', 0.9], ['buff', 1], ['slam', 1.1], ['spin', 0.4]],
  laptop: [['shake', 1], ['recoil', 1], ['shake', 2], ['buff', 1]],
  kulkas: [['slam', 0.7], ['recoil', 1], ['slam', 1.3], ['buff', 1]],
  sendok: [['flurry', 1], ['dash', 1], ['flurry', 2], ['dash', 0.8]],
  ricecooker: [['dash', 0.9], ['recoil', 0.9], ['slam', 1], ['buff', 1]],
  galon: [['slam', 0.8], ['pour', 1.1], ['roll', 1.1], ['buff', 1]],
  setrika: [['dash', 1.15], ['recoil', 0.8], ['leap', 1.1], ['buff', 1]],
  kipas: [['recoil', 0.6], ['recoil', 1.1], ['spin', 2], ['buff', 1]],
};

// Partikel per slot: [jenis, warna, jumlah]
const FX = {
  mug: [['splash', 0x5a2f16, 12], ['steam', 0xffe2b8, 16], ['splash', 0x6b3518, 34], ['heal', 0x7be3a4, 14]],
  cangkir: [['spark', 0xfff3dc, 10], ['steam', 0xffdf9a, 16], ['spark', 0xffffff, 36], ['heal', 0x8fb6ff, 12]],
  toples: [['spark', 0xdff3ff, 10], ['heal', 0x8fb6ff, 14], ['splash', 0xf0a530, 32], ['heal', 0xff6b57, 14]],
  laptop: [['spark', 0x55e6b1, 12], ['dust', 0xffb27a, 16], ['spark', 0x4a7dff, 34], ['heal', 0x7be3a4, 14]],
  kulkas: [['dust', 0xdff3ff, 10], ['frost', 0x9fe6ff, 22], ['frost', 0xe8fbff, 38], ['heal', 0x9fe6ff, 14]],
  sendok: [['spark', 0xffffff, 6], ['heal', 0xff8a8a, 14], ['spark', 0xe8f0ff, 9], ['spark', 0xffc14f, 14]],
  ricecooker: [['splash', 0xfff6e2, 12], ['steam', 0xffffff, 22], ['splash', 0xfff6e2, 34], ['heal', 0xffb454, 16]],
  galon: [['splash', 0x5fb4ff, 14], ['splash', 0x8fd0ff, 22], ['splash', 0x3f97f0, 44], ['heal', 0x8fb6ff, 14]],
  setrika: [['spark', 0xff7a3a, 14], ['steam', 0xffffff, 20], ['spark', 0xff5a2a, 36], ['heal', 0xffa14f, 14]],
  kipas: [['dust', 0xcfeeee, 12], ['dust', 0xdfe8e0, 22], ['dust', 0xc8b89a, 42], ['heal', 0x8fe0e0, 14]],
};

export function buildCharacter(id) {
  const rig = BUILD[id]();
  rig.moves = MOVES[id];
  rig.fx = FX[id];
  return rig.seal();
}
