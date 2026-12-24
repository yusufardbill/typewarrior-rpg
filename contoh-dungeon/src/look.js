// Tampilan lukisan: toon dua tingkat, goresan cat air, cahaya tepi, garis luar.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const steps = new Uint8Array(64);
for (let i = 0; i < 64; i++) {
  // dua tangga dengan tepi lembut: bayangan -> tengah -> terang
  const s = (a, b) => { const t = Math.min(1, Math.max(0, (i / 63 - a) / (b - a))); return t * t * (3 - 2 * t); };
  steps[i] = 255 * (0.16 + 0.42 * s(0.47, 0.55) + 0.42 * s(0.68, 0.8));
}
const ramp = new THREE.DataTexture(steps, 64, 1, THREE.RedFormat);
ramp.minFilter = ramp.magFilter = THREE.LinearFilter;
ramp.needsUpdate = true;

const NOISE = `
float h3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + 1.), f.x), f.y), f.z); }`;

// Noise yang sama untuk bahan cat, tetapi angka acaknya dibaca dari tekstur 32x32x32: 3 baca tekstur per piksel, bukan 24 hash.
const LEBAR = 32, acak3 = new Uint8Array(LEBAR ** 3), pecah = (v) => v - Math.floor(v);
for (let z = 0, i = 0; z < LEBAR; z++) for (let y = 0; y < LEBAR; y++) for (let x = 0; x < LEBAR; x++) { const a = pecah(x * 0.3183099 + 0.1) * 17, b = pecah(y * 0.3183099 + 0.1) * 17, c = pecah(z * 0.3183099 + 0.1) * 17; acak3[i++] = 255 * pecah(a * b * c * (a + b + c)); }
const derau = new THREE.Data3DTexture(acak3, LEBAR, LEBAR, LEBAR);
derau.format = THREE.RedFormat; derau.minFilter = derau.magFilter = THREE.LinearFilter; derau.wrapS = derau.wrapT = derau.wrapR = THREE.RepeatWrapping; derau.unpackAlignment = 1; derau.needsUpdate = true;
const DERAU = `
uniform sampler3D uDerau;
float d3(vec3 x){ vec3 i = floor(x), f = x - i; return texture(uDerau, (i + .5 + f * f * (3. - 2. * f)) / ${LEBAR}.).r; }`;

/** Shader air, sorot cahaya, dan kopi yang memakai NOISE ikut dibuat murah. Dipanggil World sekali, sebelum frame pertama. */
export function deraukan(scene) {
  scene.traverse((o) => { const m = o.material; if (!m?.isShaderMaterial || !m.fragmentShader.includes(NOISE)) return; m.fragmentShader = m.fragmentShader.replace(NOISE, `${DERAU}\n#define n3 d3\n`); m.uniforms.uDerau = { value: derau }; m.needsUpdate = true; });
}

/** Bahan cat. scale: besar goresan; rim: kuat cahaya tepi. uFlash untuk kilat saat kena. */
export function paint({ scale = 5, rim = 0.35, wash = 0.16 } = {}) {
  const m = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp });
  m.uniformsX = { uFlash: { value: new THREE.Color(0, 0, 0) } };
  m.onBeforeCompile = (s) => {
    s.uniforms.uFlash = m.uniformsX.uFlash; s.uniforms.uDerau = { value: derau };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vRest; uniform vec3 uFlash;${DERAU}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 q = vRest * ${scale.toFixed(2)};
        float w = d3(q + d3(q * 1.9) * 1.6);
        float pig = smoothstep(.42, .5, w) * .5 + w * .5;               // pigmen mengendap di tepi goresan
        float grain = d3(vRest * ${(scale * 14).toFixed(2)});
        diffuseColor.rgb *= 1. + (pig - .5) * ${wash.toFixed(2)} + (grain - .5) * .05;`)
      .replace('#include <opaque_fragment>', `
        float fr = pow(1. - clamp(dot(normalize(vViewPosition), normal), 0., 1.), 3.);
        outgoingLight += diffuseColor.rgb * vec3(1., .82, .58) * fr * ${rim.toFixed(2)};
        outgoingLight += uFlash;
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `cat${scale}|${rim}|${wash}`;
  return m;
}

/** Garis luar: badan yang sama, digembungkan, sisi dalam saja. Tebal mengikuti jarak kamera. */
export function ink(color = '#3a1f1a', width = 0.0017) {
  const m = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide });
  m.onBeforeCompile = (s) => {
    // Pada mesh bertulang, objectNormal sudah ikut menekuk (skinnormal_vertex).
    s.vertexShader = s.vertexShader.replace('#include <project_vertex>', `
      #ifdef USE_SKINNING
        vec3 nn = normalize(objectNormal);
      #else
        vec3 nn = normalize(normal);
      #endif
      transformed += nn * -(modelViewMatrix * vec4(transformed, 1.)).z * ${width.toFixed(5)};
      #include <project_vertex>`);
  };
  m.customProgramCacheKey = () => `tinta${width}`;
  return m;
}

// ---------- model ----------
// Isi public/models dibuat oleh alat/kecilkan.mjs: posisi bilangan bulat, warna akar kuadrat 8 bit, dan tiga daftar segitiga
// dalam satu indeks: 0 utama, 1 hemat, 2 bayangan. Di sini dikembalikan ke satuan aslinya, jadi bahan cat dan tinta tidak perlu tahu.
let tingkat = 0; const terpakai = new Set();
const rentang = (g, i) => { const [a, n] = g.userData.lod[i]; g.setDrawRange(a, n); };
/** 0 = segitiga penuh, 1 = hemat. Berlaku untuk semua model, juga yang dimuat nanti. */
export function aturLod(i) { tingkat = i; terpakai.forEach((g) => rentang(g, i)); }
// Bayangan cukup memakai segitiga kasar. Dipasang di prototipe supaya klon dan mesh baru dari geometri yang sama ikut.
THREE.Mesh.prototype.onBeforeShadow = function (r, o, c, sc, g) { if (g.userData.lod) rentang(g, 2); };
THREE.Mesh.prototype.onAfterShadow = function (r, o, c, sc, g) { if (g.userData.lod) rentang(g, tingkat); };

function buka(g) {
  const [x, y, z, s] = g.userData.kuanta, o = [x, y, z], p = g.attributes.position, c = g.attributes._cat, n = p.count, P = new Float32Array(n * 3), C = new Uint16Array(n * 3);
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { P[i * 3 + k] = p.getComponent(i, k) * s + o[k]; const w = c.getComponent(i, k); C[i * 3 + k] = w * w * 65535; }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3, true)); g.deleteAttribute('_cat');
  g.computeBoundingBox(); g.computeBoundingSphere(); terpakai.add(g); rentang(g, tingkat);
}
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
// Versi (hash isi) diisi vite.config.js saat build, supaya /models boleh di-cache selamanya.
const VERSI = typeof __VERSI_MODEL__ === 'undefined' ? {} : __VERSI_MODEL__;
export const loadModel = async (name) => {
  const { scene } = await loader.loadAsync(`./models/${name}.glb${VERSI[name] ? `?v=${VERSI[name]}` : ''}`);
  scene.traverse((o) => { if (o.isMesh && o.geometry.userData.kuanta) buka(o.geometry); }); return scene;
};

export { NOISE };
