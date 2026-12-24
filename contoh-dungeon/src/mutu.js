// Mutu gambar: tiga preset, ditambah penyesuaian otomatis menurut waktu frame yang benar-benar terukur.
// Paksa lewat alamat (?mutu=tinggi|sedang|hemat|otomatis) atau world.mutu.pilih('hemat').
import { aturLod } from './look.js';

const KUNCI = 'contoh_dungeon_mutu', KUNCI_AUTO = 'contoh_dungeon_mutu_auto';
// dpr: batas pixel ratio; peta: ukuran shadow map; lod: 0 penuh, 1 hemat. Biaya terbesar game ini per piksel, jadi tangga di bawah mengecilkan resolusi
const PRESET = {
  tinggi: { dpr: 1.75, peta: 2048, lod: 0 },
  sedang: { dpr: 1.25, peta: 1024, lod: 0 },
  hemat: { dpr: 1, peta: 1024, lod: 1 },
};
const TANGGA = [['tinggi', 1], ['sedang', 1], ['hemat', 1], ['hemat', 0.8], ['hemat', 0.65], ['hemat', 0.5]], BAWAH = TANGGA.length - 1;
const LAMBAT = 22, LANCAR = 17.6; // ms per frame
const baca = (k) => { try { return localStorage.getItem(k); } catch { return null; } }, tulis = (k, v) => { try { localStorage.setItem(k, v); } catch { /* mode privat */ } };
const pilihan = () => { const q = new URLSearchParams(location.search).get('mutu') ?? baca(KUNCI); return PRESET[q] ? q : 'otomatis'; };
const tersimpan = () => { const v = baca(KUNCI_AUTO); return v === null ? null : Math.min(BAWAH, Math.max(0, Number(v) || 0)); };

/** Tebakan pertama sebelum ada pengukuran, dari nama GPU. Memakai kanvas sementara karena MSAA harus diputuskan sebelum konteks utama dibuat. */
function tebak() {
  const gl = document.createElement('canvas').getContext('webgl2'); if (!gl) return BAWAH;
  const e = gl.getExtension('WEBGL_debug_renderer_info'), n = String(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); gl.getExtension('WEBGL_lose_context')?.loseContext();
  if (/swiftshader|llvmpipe|softpipe|basic render/i.test(n)) return BAWAH;
  if (/intel.*(hd|uhd|gma)|mali|adreno.* [3-5]\d\d|powervr/i.test(n) || navigator.deviceMemory <= 4) return 2;
  return 0;
}

const mulaiDari = (p) => { if (p !== 'otomatis') return TANGGA.findIndex((t) => t[0] === p); let i = tersimpan(); if (i === null) tulis(KUNCI_AUTO, i = tebak()); return i; };

export class Mutu {
  /** MSAA hanya untuk tinggi dan sedang; ditentukan saat konteks WebGL dibuat, jadi perubahan di tengah permainan baru berlaku setelah muat ulang. */
  static halus() { return mulaiDari(pilihan()) < 2; }
  constructor(world) { this.w = world; this.pasang(pilihan()); }
  pasang(p) { this.pilihan = p; this.i = mulaiDari(p); this.atap = 0; this.lalu = []; this.kunci = false; this.ulang(2500); this.terapkan(); }
  /** Untuk tombol pengaturan: 'otomatis' | 'tinggi' | 'sedang' | 'hemat'. */
  pilih(p) { tulis(KUNCI, p); this.pasang(PRESET[p] ? p : 'otomatis'); this.w.resize(); }
  get nama() { return TANGGA[this.i][0]; }
  rasio() { const [p, k] = TANGGA[this.i]; return Math.min(devicePixelRatio, PRESET[p].dpr) * k; }
  terapkan() {
    const p = PRESET[this.nama], s = this.w.sun.shadow; aturLod(p.lod);
    if (s.mapSize.x !== p.peta) { s.mapSize.set(p.peta, p.peta); s.map?.dispose(); s.map = null; }
  }
  ulang(tunda) { this.mulai = performance.now() + tunda; this.jml = this.total = this.tenang = 0; this.t = 0; }
  pindah(i) { this.i = i; tulis(KUNCI_AUTO, i); this.terapkan(); this.w.resize(); this.ulang(700); }

  /** Dipanggil sekali per frame, tepat sebelum menggambar. */
  frame() {
    if (this.pilihan !== 'otomatis' || this.kunci) return;
    const t = performance.now(), d = t - this.t; this.t = t; if (t < this.mulai || d > 250) return; // pemuatan, kompilasi shader, atau tab baru kembali
    this.total += d; if (++this.jml < 60) return;
    const ms = this.total / this.jml; this.jml = this.total = 0;
    if (ms > LAMBAT) {
      // Dua kali turun tanpa hasil berarti yang membatasi bukan gambar (layar 30 Hz, hemat baterai, CPU): kembalikan dan berhenti.
      const l = this.lalu; if (l.length >= 2 && ms > l[l.length - 2].ms * 0.92) { this.kunci = true; this.pindah(l[l.length - 2].i); return; }
      if (this.i < BAWAH) { l.push({ i: this.i, ms }); this.atap = this.i + 1; this.pindah(Math.min(BAWAH, this.i + (ms > 45 ? 2 : 1))); }
    } else if (ms < LANCAR && this.i > this.atap) { if (++this.tenang >= 20) { this.lalu.length = 0; this.pindah(this.i - 1); } } else this.tenang = 0;
  }
}
