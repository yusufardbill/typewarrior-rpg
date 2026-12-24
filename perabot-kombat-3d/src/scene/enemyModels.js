// 4 NPC prosedural. setPhase(2) hanya berarti untuk Blender.
import * as THREE from 'three';
import { Rig, add, geo, glow, group, mat } from './shared.js';
import { textures } from './textures.js';

const PI = Math.PI;

const BUILD = {
  kecoa() {
    const r = new Rig(1.5), b = group(r.body, [0, 0.62, 0]);
    const shell = mat('#7a3d18', { roughness: 0.18 }), dark = mat('#4a230d', { roughness: 0.35 }), white = mat('#ffffff', { roughness: 0.45 });
    add(b, geo.sph(1, 24, 16), shell, [0, 0.12, -0.25], [0.25, 0, 0], [0.62, 0.42, 0.92]);
    add(b, geo.box(0.03, 0.02, 1.5), dark, [0, 0.53, -0.3], [0.2, 0, 0], [1, 1, 1], false);
    add(b, geo.sph(1, 20, 14), dark, [0, 0.3, 0.62], [0, 0, 0], [0.42, 0.36, 0.34]);
    const ant = [-1, 1].map((s) => {
      const a = group(b, [s * 0.14, 0.58, 0.72], [0.5, 0, -s * 0.35]);
      add(a, geo.cyl(0.014, 0.028, 0.95, 6), dark, [0, 0.47, 0]);
      add(a, geo.sph(0.05, 8, 6), dark, [0, 0.95, 0]);
      return a;
    });
    const legs = [];
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      const l = group(b, [s * 0.42, -0.02, 0.42 - i * 0.5]);
      add(l, geo.cyl(0.045, 0.035, 0.55, 7), dark, [s * 0.14, -0.2, 0], [0, 0, s * 0.5]);
      add(l, geo.box(0.2, 0.15, 0.34), white, [s * 0.27, -0.5, 0.06]);
      add(l, geo.box(0.21, 0.05, 0.36), mat('#ff5a3c'), [s * 0.27, -0.56, 0.06]);
      legs.push(l);
    }
    r.face(b, 0.38, 0.95, { gap: 0.15, size: 0.085, flat: true, brow: -0.3, color: '#fff7e8' });
    r.onUpdate = (_dt, t, p) => {
      ant[0].rotation.z = 0.35 + Math.sin(t * 3.2) * 0.17; ant[1].rotation.z = -0.35 + Math.sin(t * 2.7) * 0.17;
      for (let i = 0; i < 6; i++) legs[i].rotation.x = Math.sin(t * (4 + p * 34) + i * 1.9) * (0.08 + p * 0.55);
    };
    return r;
  },

  spons() {
    const r = new Rig(1.85, { color: '#4f8f5c', size: 0.2, x: 0.4 }), b = group(r.body, [0, 0.2, 0]);
    const yellow = mat('#ffffff', { map: textures.sponge(), roughness: 0.95 }), purple = mat('#9a5fd0', { roughness: 0.6 }), stem = mat('#eadcf5');
    add(b, geo.box(1.5, 1.2, 0.72), yellow, [0, 0.62, 0]);
    add(b, geo.box(1.54, 0.27, 0.76), mat('#ffffff', { map: textures.scour(), roughness: 1 }), [0, 1.33, 0]);
    for (const [x, y, z, s] of [[-0.45, 1.46, 0.1, 1], [0.32, 1.46, -0.12, 0.75], [0.6, 1.46, 0.2, 0.5]]) {
      add(b, geo.cyl(0.05, 0.07, 0.24, 8), stem, [x, y + 0.1 * s, z], [0, 0, 0], [s, s, s]);
      add(b, geo.dome(0.2, 16), purple, [x, y + 0.2 * s, z], [0, 0, 0], [s, s, s]);
    }
    for (const [x, y, s] of [[-0.56, 0.26, 0.11], [0.52, 0.95, 0.09], [0.6, 0.3, 0.07], [-0.6, 0.98, 0.06]]) add(b, geo.sph(1, 10, 8), purple, [x, y, 0.36], [0, 0, 0], [s, s, 0.04], false);
    r.face(b, 0.72, 0.38, { gap: 0.26, size: 0.115, flat: true, brow: 0.12 });
    r.onUpdate = (_dt, t, p) => { b.scale.set(1 + Math.sin(t * 3) * 0.02 + p * 0.12, 1 - Math.sin(t * 3) * 0.03 - p * 0.14, 1); };
    return r;
  },

  kabel() {
    const r = new Rig(2), b = group(r.body, [0, 0.85, 0]);
    const cable = mat('#23262d', { roughness: 0.4 }), cable2 = mat('#3b414c', { roughness: 0.4 }), metal = mat('#d9dee4', { metalness: 0.9, roughness: 0.2 });
    const loops = group(b);
    [[0, 0, 0, 0.6], [1.1, 0.3, 0, 0.56], [0.4, 1.2, 0.3, 0.6], [1.9, 0.7, 0.5, 0.52], [0.8, 2.2, 0.2, 0.58], [2.5, 1.5, 0.9, 0.48]].forEach(([x, y, z, R], i) => add(loops, geo.tor(R, 0.105, PI * 2, 30, 8), i % 2 ? cable2 : cable, [0, 0, 0], [x, y, z]));
    const plugs = [[-0.75, 0.62, 0.7], [0.78, 0.5, -0.7]].map(([x, y, rz]) => {
      const g = group(b, [x, y, 0.1], [0, 0, rz]);
      add(g, geo.cyl(0.07, 0.07, 0.5, 8), cable, [0, -0.2, 0]);
      add(g, geo.box(0.3, 0.3, 0.22), mat('#f0ead8'), [0, 0.18, 0]);
      for (const s of [-1, 1]) add(g, geo.cyl(0.032, 0.032, 0.24, 8), metal, [s * 0.07, 0.43, 0]);
      return g;
    });
    add(r.root, geo.cyl(0.62, 0.72, 0.16, 20), cable, [0, 0.08, 0]);
    const spark = new THREE.MeshBasicMaterial({ color: '#8fd4ff', toneMapped: false });
    const sparks = Array.from({ length: 5 }, () => add(b, geo.box(0.045, 0.34, 0.045), spark, [0, 0, 0], [0, 0, 0], [1, 1, 1], false));
    r.face(b, 0.08, 0.68, { gap: 0.2, size: 0.125, flat: true, color: '#ffe36b', brow: 0.4 });
    r.onUpdate = (_dt, t, p) => {
      loops.rotation.y = t * 0.25 + p * Math.sin(t * 30) * 0.2;
      plugs[0].rotation.z = 0.7 + Math.sin(t * 2.2) * 0.25; plugs[1].rotation.z = -0.7 + Math.sin(t * 2.6) * 0.25;
      const frame = Math.floor(t * 14);
      for (let i = 0; i < 5; i++) {
        const h = (frame * 7 + i * 13) % 17, a = h * 1.3 + i, s = sparks[i];
        s.visible = h < 5 + p * 12;
        s.position.set(Math.cos(a) * 0.8, 0.2 + Math.sin(a * 2.1) * 0.6, Math.sin(a) * 0.65);
        s.rotation.set(a, a * 2, a * 3);
      }
    };
    return r;
  },

  blender() {
    const r = new Rig(3.1, { color: '#1c1a1f', size: 0.26, x: 0.55, z: 0.1 }), b = group(r.body, [0, 0.24, 0]);
    const red = mat('#d0281e', { roughness: 0.3 }), black = mat('#1d1b20', { roughness: 0.45 }), steel = mat('#dfe5ea', { metalness: 0.9, roughness: 0.18 });
    add(b, geo.cyl(0.78, 1, 0.95, 32), red, [0, 0.5, 0]);
    add(b, geo.cyl(1.02, 1.06, 0.14, 32), black, [0, 0.07, 0]);
    add(b, geo.cyl(0.8, 0.8, 0.12, 32), black, [0, 1.02, 0]);
    const leds = ['#ffd24a', '#7dff9a', '#5fc4ff'].map((c, i) => add(b, geo.cyl(0.075, 0.075, 0.06, 14), glow(c, 1.4), [-0.26 + i * 0.26, 0.24, 0.95], [PI / 2 - 0.2, 0, 0], [1, 1, 1], false));
    const juice = add(b, geo.cyl(0.56, 0.5, 0.6, 26), mat('#e0533a', { roughness: 0.2 }), [0, 1.42, 0]);
    add(b, geo.cyl(0.8, 0.62, 1.35, 30), mat('#e4f4ff', { transparent: true, opacity: 0.34, roughness: 0.1, depthWrite: false }), [0, 1.78, 0]);
    add(b, geo.tor(0.3, 0.07, PI, 16), black, [0.76, 1.78, 0], [0, 0, -PI / 2], [1.2, 1, 1]);
    add(b, geo.cyl(0.84, 0.82, 0.2, 30), black, [0, 2.54, 0]);
    add(b, geo.cyl(0.24, 0.28, 0.16, 18), red, [0, 2.7, 0]);
    const blade = group(b, [0, 1.85, 0]);
    for (let i = 0; i < 4; i++) { const g = group(blade, [0, 0, 0], [0, (i * PI) / 2, 0]); add(g, geo.cone(0.075, 0.52, 5), steel, [0.27, 0.05, 0], [0, 0, -PI / 2 + (i % 2 ? 0.35 : -0.2)]); }
    const alarm = glow('#4a1010', 0.2);
    const lamps = [-1, 1].map((s) => add(b, geo.sph(0.13, 14, 10), alarm, [s * 0.52, 2.72, 0.1], [0, 0, 0], [1, 1, 1], false));
    r.face(b, 0.72, 0.9, { gap: 0.27, size: 0.13, brow: 0.45, color: '#fff3c9' });
    let phase = 1;
    r.setPhase = (n) => {
      phase = n;
      alarm.color.set(n === 2 ? '#ff2a1a' : '#4a1010');
      alarm.emissive.set(n === 2 ? '#ff2a1a' : '#4a1010');
      alarm.emissiveIntensity = n === 2 ? 3 : 0.2;
      r.refreshFlash(alarm);
    };
    r.onUpdate = (dt, t, p) => {
      const fast = phase === 2;
      blade.rotation.y += dt * ((fast ? 34 : 13) + p * 26);
      juice.position.y = 1.42 + Math.sin(t * (fast ? 26 : 8)) * 0.025;
      b.position.x = Math.sin(t * 48) * ((fast ? 0.022 : 0.006) + p * 0.02);
      for (let i = 0; i < 3; i++) leds[i].visible = !fast || (Math.floor(t * 9) + i) % 3 !== 0;
      const s = fast ? 1 + Math.sin(t * 12) * 0.25 : 1;
      lamps[0].scale.setScalar(s); lamps[1].scale.setScalar(s);
    };
    return r;
  },
};

const MOVES = { kecoa: ['dash', 1.2], spons: ['slam', 0.9], kabel: ['shake', 1.6], blender: ['spin', 1.2] };
const FX = { kecoa: ['dust', 0xcaa27a], spons: ['steam', 0xdff7ff], kabel: ['spark', 0x8fd4ff], blender: ['splash', 0xff5a3c] };

export function buildEnemy(id) {
  const rig = BUILD[id]();
  rig.move = MOVES[id];
  rig.fx = FX[id];
  rig.setPhase ??= () => {};
  return rig.seal();
}
