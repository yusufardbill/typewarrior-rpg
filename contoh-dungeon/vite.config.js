import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { defineConfig } from 'vite';

const DIR = new URL('./public/models/', import.meta.url);
// Hash isi tiap model. loadModel menambahkannya sebagai ?v=..., jadi server boleh menyuruh browser menyimpannya selamanya.
const versi = () => Object.fromEntries(readdirSync(DIR).filter((f) => f.endsWith('.glb')).map((f) => [f.slice(0, -4), createHash('sha256').update(readFileSync(new URL(f, DIR))).digest('hex').slice(0, 10)]));
// Model yang diminta sejak HTML terbaca, tidak menunggu JS selesai. Model yang lupa ditulis di sini tetap termuat, hanya sedikit lebih lambat.
const AWAL = { tanpaakhir: ['gudang', 'pintu', 'mugsy', 'sendok', 'antsy', 'buzzo', 'flikka', 'skru', 'shroomi'], index: ['gudang', 'pintu', 'mugsy', 'sendok', 'antsy', 'chroachone', 'kompor', 'sepatu'], level2: ['saluran', 'rakit', 'busa', 'katup', 'jeruji', 'mugsy', 'sendok', 'buzzo', 'kompor', 'sporge'], level3: ['listrik', 'jeruji', 'mugsy', 'sendok', 'flikka', 'kompor', 'voltangle'], level4: ['mesin', 'jeruji', 'mugsy', 'sendok', 'skru', 'kompor', 'penekan', 'blendread'], level5: ['kebun', 'jeruji', 'mugsy', 'sendok', 'shroomi', 'kompor', 'payung', 'siputra'] }; // tambah satu baris per level baru

const model = () => {
  let V;
  return {
    name: 'model', apply: 'build',
    config: () => { V = versi(); return { define: { __VERSI_MODEL__: JSON.stringify(V) } }; },
    transformIndexHtml: (html, { path }) => (AWAL[path.split('/').pop().replace('.html', '')] ?? []).filter((n) => V[n]).map((n) => ({ tag: 'link', attrs: { rel: 'preload', as: 'fetch', media: '(any-pointer: fine)', crossorigin: 'anonymous', href: `./models/${n}.glb?v=${V[n]}` }, injectTo: 'head' })),
  };
};

// Penghitung pengunjung (Medama, tanpa cookie). Hanya ada di hasil build, jadi npm run dev tidak ikut terhitung.
const medama = () => ({ name: 'medama', apply: 'build', transformIndexHtml: () => [{ tag: 'script', attrs: { defer: true, src: 'https://analytics.shaziadev.id/script.js' }, injectTo: 'head' }] });

// index.html, tanpaakhir.html, dan setiap levelN.html ikut dibangun otomatis.
const input = readdirSync(new URL('.', import.meta.url)).filter((f) => /^(index|tanpaakhir|level\d+)\.html$/.test(f));

// Suara, mesin ketik dan bank kata dipinjam dari ../perabot-kombat-3d (hanya dibaca).
export default defineConfig({
  base: './', plugins: [model(), medama()], server: { port: 5174, fs: { allow: ['..'] }, proxy: { '/api': process.env.PAPAN || 'http://localhost:5300' } },
  build: {
    target: 'es2022', chunkSizeWarningLimit: 900,
    // three dipisah: kode permainan berubah tiap rilis, three tidak, jadi pemain lama tidak mengunduhnya lagi.
    rollupOptions: { input, output: { manualChunks: (id) => (id.includes('node_modules/three/') ? 'three' : undefined) } },
  },
});
