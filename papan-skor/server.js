// Papan skor mode Tanpa Akhir. Tidak menyimpan alamat internet, email, atau kata sandi: hanya nama panggilan dan hasil main.
import { createHash, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { createServer } from 'node:http';
import pg from 'pg';
import { akhirPutaran, kasar, kunci, lamaWajar, namaSah, periksa, putaran, putaranHasil, RANK, rapikan, TOKOH } from './periksa.js';

const PORT = Number(process.env.PORT || 3000), SIMPAN_HARI = 30, LAMA_SAMPAI = Date.parse(process.env.REKOR_LAMA_SAMPAI || '2026-12-27T00:00:00+07:00');
if (!process.env.DATABASE_URL) { console.error('DATABASE_URL belum diisi'); process.exit(1); }
const db = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 8, connectionTimeoutMillis: 5000, statement_timeout: 5000 }); db.on('error', (e) => console.error('database:', e.message));
const q = async (s, v) => (await db.query(s, v)).rows;

const SKEMA = `
CREATE TABLE IF NOT EXISTS pemain (
  id uuid PRIMARY KEY, kode_hash bytea NOT NULL, nama text NOT NULL, nama_kunci text NOT NULL,
  disembunyikan boolean NOT NULL DEFAULT false, terakhir_main timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS pemain_nama ON pemain (nama_kunci);
CREATE TABLE IF NOT EXISTS permainan (
  id uuid PRIMARY KEY, pemain_id uuid NOT NULL REFERENCES pemain ON DELETE CASCADE, putaran integer NOT NULL, rank text NOT NULL, tokoh text NOT NULL,
  mulai timestamptz NOT NULL DEFAULT now(), selesai timestamptz, gelombang integer, skor integer, wpm real, akurasi real, status text NOT NULL DEFAULT 'jalan');
CREATE INDEX IF NOT EXISTS permainan_papan ON permainan (putaran, rank, gelombang DESC, skor DESC, selesai) WHERE status = 'sah';
CREATE INDEX IF NOT EXISTS permainan_pemain ON permainan (pemain_id);
CREATE UNIQUE INDEX IF NOT EXISTS permainan_lama ON permainan (pemain_id, rank) WHERE mulai = 'epoch';`;

class Tolak extends Error { constructor(kode, pesan, alasan) { super(pesan); this.kode = kode; this.alasan = alasan; } }
const hash = (s) => createHash('sha256').update(s).digest();

// ---------- pembatas permintaan: di memori saja, longgar karena satu sekolah bisa memakai satu alamat ----------
const ember = new Map(); setInterval(() => ember.clear(), 60e3).unref();
function batasi(req, jenis, maks) { const ip = (req.headers['x-forwarded-for'] ?? '').split(',').pop().trim() || req.socket.remoteAddress, k = `${jenis} ${ip}`, n = (ember.get(k) ?? 0) + 1; ember.set(k, n); if (n > maks) throw new Tolak(429, 'Terlalu banyak permintaan. Coba lagi sebentar.'); }

async function siapa(req, wajib = true) {
  const m = /^Bearer ([0-9a-f-]{36})\.([\w-]{20,64})$/.exec(req.headers.authorization ?? ''); if (m) { const [p] = await q('SELECT id, kode_hash, nama FROM pemain WHERE id = $1', [m[1]]); if (p && timingSafeEqual(p.kode_hash, hash(m[2]))) return p; }
  if (wajib) throw new Tolak(401, 'Pemain tidak dikenal.'); return null;
}
function isi(req) {
  if (!/^application\/json/.test(req.headers['content-type'] ?? '')) throw new Tolak(415, 'Harus JSON.');
  return new Promise((ok, no) => { let n = 0; const b = []; req.on('data', (c) => { n += c.length; if (n > 120e3) { no(new Tolak(413, 'Terlalu besar.')); req.destroy(); } else b.push(c); }); req.on('end', () => { try { const v = JSON.parse(Buffer.concat(b)); if (!v || typeof v !== 'object') throw 0; ok(v); } catch { no(new Tolak(400, 'JSON tidak terbaca.')); } }); req.on('error', no); });
}

const TERBAIK = `terbaik AS (SELECT DISTINCT ON (g.pemain_id) g.pemain_id, p.nama, g.tokoh, g.gelombang, g.skor, g.wpm, g.akurasi, g.selesai FROM permainan g JOIN pemain p ON p.id = g.pemain_id
  WHERE g.putaran = $1 AND g.rank = $2 AND g.status = 'sah' AND NOT p.disembunyikan ORDER BY g.pemain_id, g.gelombang DESC, g.skor DESC, g.selesai),
  urut AS (SELECT *, row_number() OVER (ORDER BY gelombang DESC, skor DESC, selesai, pemain_id)::int AS no, count(*) OVER ()::int AS semua FROM terbaik)`;
const baris = (r, id) => ({ no: r.no, nama: r.nama, tokoh: r.tokoh, gelombang: r.gelombang, skor: r.skor, wpm: Math.round(r.wpm), akurasi: Math.round(r.akurasi), saya: r.pemain_id === id });
async function papan(rank, id) {
  const n = putaran(Date.now()), [r, j] = await Promise.all([q(`WITH ${TERBAIK}, aku AS (SELECT no FROM urut WHERE pemain_id = $3) SELECT * FROM urut WHERE no <= 10 OR no BETWEEN (SELECT no FROM aku) - 2 AND (SELECT no FROM aku) + 2 ORDER BY no`, [n, rank, id]), n ? q(`WITH ${TERBAIK} SELECT * FROM urut WHERE no <= 3 ORDER BY no`, [n - 1, rank]) : []]);
  return { rank, reset: akhirPutaran(n), sekarang: Date.now(), semua: r[0]?.semua ?? 0, baris: r.map((x) => baris(x, id)), juara: j.map((x) => baris(x, id)) };
}
async function cekNama(nama, id) {
  const s = rapikan(nama); if (!namaSah(s)) throw new Tolak(422, 'Pakai 2 sampai 16 huruf, angka, atau spasi.'); if (kasar(s)) throw new Tolak(422, 'Nama itu tidak bisa dipakai. Coba yang lain, ya.');
  const n = putaran(Date.now()), [a] = await q(`SELECT 1 FROM pemain p WHERE p.nama_kunci = $1 AND p.id <> $2 AND EXISTS (SELECT 1 FROM permainan g WHERE g.pemain_id = p.id AND g.putaran = $3) LIMIT 1`, [kunci(s), id, n]);
  if (a) throw new Tolak(409, 'Nama itu sudah dipakai pemain lain. Tambah angka atau ganti sedikit.'); return s;
}

const RUTE = {
  'GET /api/sehat': async () => { await q('SELECT 1'); return { ok: true }; },
  'GET /api/papan': async (req, u) => { batasi(req, 'papan', 240); const r = u.searchParams.get('rank'); if (!RANK.includes(r)) throw new Tolak(400, 'Rank tidak dikenal.'); return papan(r, (await siapa(req, false))?.id ?? null); },
  /** Membuat pemain baru, atau mengganti nama kalau kodenya cocok. */
  'POST /api/pemain': async (req) => {
    batasi(req, 'pemain', 60); const b = await isi(req), p = await siapa(req, false), id = p?.id ?? randomUUID(), nama = await cekNama(b.nama, id);
    if (p) { await q('UPDATE pemain SET nama = $2, nama_kunci = $3 WHERE id = $1', [id, nama, kunci(nama)]); return { nama }; }
    const kode = randomBytes(24).toString('base64url'); await q('INSERT INTO pemain (id, kode_hash, nama, nama_kunci) VALUES ($1, $2, $3, $4)', [id, hash(kode), nama, kunci(nama)]); return { nama, kode: `${id}.${kode}` };
  },
  'DELETE /api/pemain': async (req) => { const p = await siapa(req); await q('DELETE FROM pemain WHERE id = $1', [p.id]); return { ok: true }; },
  'POST /api/main': async (req) => {
    batasi(req, 'main', 120); const p = await siapa(req), b = await isi(req); if (!RANK.includes(b.rank) || !TOKOH.includes(b.tokoh)) throw new Tolak(400, 'Rank atau tokoh tidak dikenal.');
    const id = randomUUID(); await q(`DELETE FROM permainan WHERE pemain_id = $1 AND status = 'jalan' AND mulai < now() - interval '1 day'`, [p.id]); await q('INSERT INTO permainan (id, pemain_id, putaran, rank, tokoh) VALUES ($1, $2, $3, $4, $5)', [id, p.id, putaran(Date.now()), b.rank, b.tokoh]); await q('UPDATE pemain SET terakhir_main = now() WHERE id = $1', [p.id]); return { id };
  },
  'POST /api/hasil': async (req) => {
    batasi(req, 'hasil', 120); const p = await siapa(req), b = await isi(req); if (!/^[0-9a-f-]{36}$/.test(b.id ?? '')) throw new Tolak(400, 'Nomor permainan salah.');
    const [g] = await q('SELECT rank, mulai, status FROM permainan WHERE id = $1 AND pemain_id = $2', [b.id, p.id]); if (!g) throw new Tolak(404, 'Permainan tidak ditemukan.'); if (g.status !== 'jalan') throw new Tolak(409, 'Hasil ini sudah dikirim.');
    const t = Date.now(), c = periksa(b, g.rank, (t - g.mulai) / 1000);
    if (!c.ok) { console.warn('hasil ditolak:', c.alasan); await q(`UPDATE permainan SET status = 'ditolak' WHERE id = $1 AND status = 'jalan'`, [b.id]); throw new Tolak(422, 'Hasil ini tidak bisa dicek, jadi tidak masuk papan.', c.alasan); }
    const [u] = await q(`UPDATE permainan SET selesai = now(), putaran = $2, rank = $3, gelombang = $4, skor = $5, wpm = $6, akurasi = $7, status = $8 WHERE id = $1 AND status = 'jalan' RETURNING id`, [b.id, putaranHasil(+g.mulai, t), c.rank, b.gelombang, b.skor, b.wpm, b.akurasi, c.ditahan ? 'ditahan' : 'sah']); if (!u) throw new Tolak(409, 'Hasil ini sudah dikirim.');
    return { ditahan: c.ditahan, papan: await papan(c.rank, p.id) };
  },
  /** Rekor yang dibuat sebelum papan ada. Sekali per rank, hanya di putaran pertama. */
  'POST /api/rekor-lama': async (req) => {
    batasi(req, 'lama', 30); const p = await siapa(req), b = await isi(req); if (Date.now() > LAMA_SAMPAI) throw new Tolak(410, 'Masa memasukkan rekor lama sudah lewat.'); if (!lamaWajar(b)) throw new Tolak(422, 'Rekor ini tidak bisa dicek.');
    await q(`INSERT INTO permainan (id, pemain_id, putaran, rank, tokoh, mulai, selesai, gelombang, skor, wpm, akurasi, status) VALUES ($1, $2, $3, $4, $5, 'epoch', now(), $6, $7, $8, $9, 'sah') ON CONFLICT DO NOTHING`, [randomUUID(), p.id, putaran(Date.now()), b.rank, b.tokoh, b.gelombang, b.skor, b.wpm, b.akurasi]); return { ok: true };
  },
};

const server = createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x'), kirim = (kode, v) => { if (res.headersSent) return; res.writeHead(kode, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }); res.end(JSON.stringify(v)); };
  try { const f = RUTE[`${req.method} ${u.pathname}`]; if (!f) throw new Tolak(404, 'Tidak ada.'); kirim(200, await f(req, u)); }
  catch (e) { if (e instanceof Tolak) kirim(e.kode, { pesan: e.message }); else { console.error(req.method, u.pathname, e.message); kirim(500, { pesan: 'Papan sedang bermasalah.' }); } }
});
server.requestTimeout = 15e3;

const bersihkan = () => q(`DELETE FROM permainan WHERE coalesce(selesai, mulai) < now() - $1 * interval '1 day'`, [SIMPAN_HARI]).then(() => q(`DELETE FROM pemain p WHERE terakhir_main < now() - $1 * interval '1 day' AND NOT EXISTS (SELECT 1 FROM permainan g WHERE g.pemain_id = p.id)`, [SIMPAN_HARI])).catch((e) => console.error('bersih-bersih:', e.message));

// Untuk pemilik game: node server.js sembunyikan "Nama" | tampilkan "Nama" | ditahan | sahkan <id>
const [perintah, nilai = ''] = process.argv.slice(2);
if (perintah) {
  if (perintah === 'sembunyikan' || perintah === 'tampilkan') console.table(await q('UPDATE pemain SET disembunyikan = $2 WHERE nama_kunci = $1 RETURNING nama, disembunyikan', [kunci(rapikan(nilai)), perintah === 'sembunyikan']));
  else if (perintah === 'ditahan') console.table(await q(`SELECT g.id, p.nama, g.rank, g.gelombang, g.skor, g.wpm FROM permainan g JOIN pemain p ON p.id = g.pemain_id WHERE g.status = 'ditahan' ORDER BY g.selesai DESC LIMIT 50`));
  else if (perintah === 'sahkan') console.table(await q(`UPDATE permainan SET status = 'sah' WHERE id = $1 AND status = 'ditahan' RETURNING id, status`, [nilai]));
  else console.error('Perintah tidak dikenal'); await db.end();
} else {
  for (let i = 0; ; i++) { try { await db.query(SKEMA); break; } catch (e) { if (i >= 20) throw e; console.error('menunggu database:', e.message); await new Promise((r) => setTimeout(r, 2000)); } }
  bersihkan(); setInterval(bersihkan, 6 * 3600e3).unref(); server.listen(PORT, () => console.log(`papan skor di port ${PORT}`));
  for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => { server.close(() => db.end().then(() => process.exit(0))); setTimeout(() => process.exit(0), 5000).unref(); });
}
