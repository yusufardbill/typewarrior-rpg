// models-mentah/*.glb (hasil Blender) -> public/models/*.glb (kecil, siap unduh).
// Pakai: node alat/kecilkan.mjs [nama ...]   tanpa nama = semua.
// Urutan: sederhanakan -> buang segitiga yang tidak mungkin terlihat (ruangan) -> buat LOD hemat dan LOD bayangan
// -> pecah per petak (ruangan) -> kuantisasi -> meshopt. Dibaca kembali oleh loadModel di src/look.js.
import fs from 'node:fs';
import path from 'node:path';
import { NodeIO } from '@gltf-transform/core';
import { EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import * as THREE from 'three';
import { MeshBVH } from 'three-mesh-bvh';

const AKAR = path.join(import.meta.dirname, '..'), DARI = path.join(AKAR, 'models-mentah'), KE = path.join(AKAR, 'public', 'models');
// Galat dalam satuan dunia. warna: seberapa kuat lukisan per titik dipertahankan (makin besar makin setia). kamera: kotak yang bisa ditempati kamera, untuk menentukan segitiga yang terlihat.
const TOKOH = { warna: 0.36, galat: 0.0012, hemat: 0.006, bayang: 0.01 };
// Model yang punya <nama>.json (tata ruang dari Blender) dianggap ruangan; kotak kameranya diambil dari south/north. Tulis di sini hanya kalau perlu angka khusus.
const RUANG = { gudang: { warna: 0.48, galat: 0.004, hemat: 0.015, bayang: 0.012, petak: [8, 6], kamera: [[-7.7, 0.25, -22.6], [7.7, 7.1, 12.9]] }, saluran: { warna: 0.48, galat: 0.004, hemat: 0.015, bayang: 0, petak: [8, 6], kamera: [[-7.6, 0.2, -28.6], [7.6, 6.8, 12.9]] } };

const ruangan = (nama) => { const f = path.join(KE, nama + '.json'); if (RUANG[nama] || !fs.existsSync(f)) return RUANG[nama]; const { south, north } = JSON.parse(fs.readFileSync(f)); return { warna: 0.48, galat: 0.004, hemat: 0.015, bayang: 0.012, petak: [8, 6], kamera: [[-7.7, 0.2, north - 0.6], [7.7, 7, south - 0.1]] }; };

await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions([EXTMeshoptCompression, KHRMeshQuantization]).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });

/** Segitiga yang terlihat dari salah satu titik kamera, ditambah tetangganya sebagai pengaman. */
function terlihat(I, P, [lo, hi]) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setIndex(new THREE.BufferAttribute(I.slice(), 1)); const bvh = new MeshBVH(g, { indirect: true });
  const mata = [], K = Math.max(15, Math.ceil((hi[2] - lo[2]) / 2.8)); // ruangan panjang butuh lebih banyak titik kamera
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < K; k++) mata.push(new THREE.Vector3(lo[0] + (hi[0] - lo[0]) * i / 4, lo[1] + (hi[1] - lo[1]) * j / 3, lo[2] + (hi[2] - lo[2]) * k / (K - 1)));
  const n = I.length / 3, ya = new Uint8Array(n), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), nn = new THREE.Vector3(), e = new THREE.Vector3(), t = new THREE.Vector3(), d = new THREE.Vector3(), ray = new THREE.Ray();
  // Hanya sisi yang menghadap kamera yang menghalangi (sisi belakang tidak digambar); dari titik ini sisi itu terlihat dari belakang.
  // Penghalang terakhir dicoba lebih dulu: segitiga bersebelahan biasanya tertutup oleh benda yang sama.
  let akhir = 0; const halang = [], pa = new THREE.Vector3(), pb = new THREE.Vector3(), pc = new THREE.Vector3(), kena = new THREE.Vector3();
  const tutup = (f, jauh) => { pa.fromArray(P, I[f * 3] * 3); pb.fromArray(P, I[f * 3 + 1] * 3); pc.fromArray(P, I[f * 3 + 2] * 3); return ray.intersectTriangle(pc, pb, pa, true, kena) && kena.distanceTo(ray.origin) < jauh; };
  const lihat = (m) => { d.copy(m).sub(t); const jauh = d.length(); d.divideScalar(jauh); if (d.dot(nn) < 0.002) return false; ray.origin.copy(t); ray.direction.copy(d); for (const f of halang) if (tutup(f, jauh)) return false; const h = bvh.raycastFirst(ray, THREE.BackSide, 0, jauh); if (h) { halang.unshift(h.faceIndex); halang.length = Math.min(halang.length, 6); } return !h; };
  for (let i = 0; i < n; i++) {
    a.fromArray(P, I[i * 3] * 3); b.fromArray(P, I[i * 3 + 1] * 3); c.fromArray(P, I[i * 3 + 2] * 3); nn.copy(b).sub(a).cross(e.copy(c).sub(a)); if (nn.lengthSq() < 1e-16) { ya[i] = 1; continue; } nn.normalize();
    for (const [u, v, w] of [[1 / 3, 1 / 3, 1 / 3], [0.9, 0.05, 0.05], [0.05, 0.9, 0.05], [0.05, 0.05, 0.9]]) {
      t.set(0, 0, 0).addScaledVector(a, u).addScaledVector(b, v).addScaledVector(c, w).addScaledVector(nn, 0.002);
      if (lihat(mata[akhir])) ya[i] = 1; else for (let q = 0; q < mata.length; q++) if (lihat(mata[q])) { ya[i] = 1; akhir = q; break; }
      if (ya[i]) break;
    }
  }
  const titik = new Uint8Array(P.length / 3); for (let i = 0; i < n; i++) if (ya[i]) titik[I[i * 3]] = titik[I[i * 3 + 1]] = titik[I[i * 3 + 2]] = 1;
  const out = []; for (let i = 0; i < n; i++) if (ya[i] || titik[I[i * 3]] || titik[I[i * 3 + 1]] || titik[I[i * 3 + 2]]) out.push(I[i * 3], I[i * 3 + 1], I[i * 3 + 2]);
  return new Uint32Array(out);
}

async function proses(nama) {
  const doc = await io.read(path.join(DARI, nama + '.glb')), root = doc.getRoot(), ruang = ruangan(nama), o = ruang ?? TOKOH, buf = root.listBuffers()[0];
  const mesh = root.listMeshes()[0], prim = mesh.listPrimitives()[0]; if (root.listMeshes().length > 1 || mesh.listPrimitives().length > 1) throw new Error(`${nama}: hanya satu mesh dengan satu bahan yang didukung`);
  const at = (s) => prim.getAttribute(s)?.getArray(), P = at('POSITION'), N = at('NORMAL'), C4 = at('COLOR_0'), J = at('JOINTS_0'), W = at('WEIGHTS_0'), nv = P.length / 3; let I = new Uint32Array(prim.getIndices().getArray()); const awal = I.length / 3;
  const C = new Float32Array(nv * 3); for (let i = 0; i < nv; i++) for (let k = 0; k < 3; k++) C[i * 3 + k] = Math.sqrt(C4[i * 4 + k] / 65535);
  const A = new Float32Array(nv * 6); for (let i = 0; i < nv; i++) { A.set(N.subarray(i * 3, i * 3 + 3), i * 6); A.set(C.subarray(i * 3, i * 3 + 3), i * 6 + 3); }
  const rapi = (src, galat, bn, bc) => MeshoptSimplifier.simplifyWithAttributes(src, P, 3, A, 6, [bn, bn, bn, bc, bc, bc], null, 0, galat, ['ErrorAbsolute'])[0];
  let utama = rapi(I, o.galat, o.galat * 5, o.warna); const rapih = utama.length / 3; if (ruang) I = utama = terlihat(utama, P, ruang.kamera);
  const hemat = rapi(I, o.hemat, o.hemat * 2, o.warna), bayang = o.bayang ? MeshoptSimplifier.simplify(I, P, 3, 0, o.bayang, ['ErrorAbsolute'])[0] : new Uint32Array(0);

  // petak: ruangan dipecah supaya bagian di luar kamera (dan di luar cahaya) tidak digambar
  const petak = new Map(), masuk = (T, k) => { for (let i = 0; i < T.length; i += 3) { let id = 0; if (ruang) { const x = (P[T[i] * 3] + P[T[i + 1] * 3] + P[T[i + 2] * 3]) / 3, z = (P[T[i] * 3 + 2] + P[T[i + 1] * 3 + 2] + P[T[i + 2] * 3 + 2]) / 3; id = `${Math.floor(Math.min(x, 7.99) / ruang.petak[0])}|${Math.floor(z / ruang.petak[1])}`; } if (!petak.has(id)) petak.set(id, [[], [], []]); petak.get(id)[k].push(T[i], T[i + 1], T[i + 2]); } };
  [utama, hemat, bayang].forEach(masuk);

  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < P.length; i++) { lo[i % 3] = Math.min(lo[i % 3], P[i]); hi[i % 3] = Math.max(hi[i % 3], P[i]); }
  const s = Math.max(...hi.map((h, k) => h - lo[k])) / (ruang ? 65535 : 16383), acc = (arr, type, norm = false) => doc.createAccessor().setArray(arr).setType(type).setNormalized(norm).setBuffer(buf);
  prim.dispose();
  for (const T of petak.values()) {
    const semua = new Uint32Array(T.flat()), peta = new Map();
    // urutkan tiap daftar untuk cache titik, lalu nomori ulang titik menurut pemakaian pertama
    let k0 = 0; const rentang = T.map((t) => { const r = [k0, t.length]; k0 += t.length; return r; }), idx = new Uint32Array(semua.length);
    rentang.forEach(([a, n]) => { if (!n) return; const lokal = new Map(), sub = semua.subarray(a, a + n), kecil = sub.map((v) => { if (!lokal.has(v)) lokal.set(v, lokal.size); return lokal.get(v); }), balik = [...lokal.keys()], salin = new Uint32Array(kecil); const [remap] = MeshoptEncoder.reorderMesh(salin, true, true); const inv = new Uint32Array(lokal.size); remap.forEach((v, i) => { if (v !== 0xffffffff) inv[v] = i; }); for (let i = 0; i < n; i++) { const v = balik[inv[salin[i]]]; if (!peta.has(v)) peta.set(v, peta.size); idx[a + i] = peta.get(v); } });
    const V = [...peta.keys()], m = V.length, p = new Uint16Array(m * 3), n = new Int8Array(m * 3), c = new Uint8Array(m * 3);
    V.forEach((v, i) => { const l = Math.hypot(N[v * 3], N[v * 3 + 1], N[v * 3 + 2]) || 1; for (let k = 0; k < 3; k++) { p[i * 3 + k] = Math.round((P[v * 3 + k] - lo[k]) / s); n[i * 3 + k] = Math.round(N[v * 3 + k] / l * 127); c[i * 3 + k] = Math.round(C[v * 3 + k] * 255); } });
    const q = doc.createPrimitive().setAttribute('POSITION', acc(p, 'VEC3')).setAttribute('NORMAL', acc(n, 'VEC3', true)).setAttribute('_CAT', acc(c, 'VEC3', true)).setIndices(acc(m > 65535 ? idx : new Uint16Array(idx), 'SCALAR'));
    if (J) {
      const j = new Uint8Array(m * 4), w = new Uint8Array(m * 4);
      V.forEach((v, i) => { const x = [0, 1, 2, 3].map((k) => W[v * 4 + k]), t = x.reduce((a, b) => a + b, 0) || 1, u = x.map((a) => Math.round(a / t * 255)); u[x.indexOf(Math.max(...x))] += 255 - u.reduce((a, b) => a + b, 0); for (let k = 0; k < 4; k++) { w[i * 4 + k] = u[k]; j[i * 4 + k] = u[k] ? J[v * 4 + k] : 0; } });
      q.setAttribute('JOINTS_0', acc(j, 'VEC4')).setAttribute('WEIGHTS_0', acc(w, 'VEC4', true));
    }
    q.setExtras({ kuanta: [...lo, s], lod: rentang }); mesh.addPrimitive(q);
  }
  for (const a of root.listAccessors()) if (!a.listParents().some((x) => x !== root)) a.dispose();
  for (const m of root.listMaterials()) m.dispose();
  doc.createExtension(KHRMeshQuantization).setRequired(true); doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
  fs.mkdirSync(KE, { recursive: true }); const f = path.join(KE, nama + '.glb'); await io.write(f, doc);
  const kb = (x) => (fs.statSync(x).size / 1024).toFixed(0);
  console.log(`${nama.padEnd(11)} ${kb(path.join(DARI, nama + '.glb'))} -> ${kb(f)} kB | segitiga ${awal}${ruang ? ` -> ${rapih}` : ''} -> ${utama.length / 3}, hemat ${hemat.length / 3}, bayangan ${bayang.length / 3} | petak ${petak.size}`);
}

const pilih = process.argv.slice(2); for (const f of pilih.length ? pilih : fs.readdirSync(DARI).filter((x) => x.endsWith('.glb')).map((x) => x.slice(0, -4))) await proses(f);
