// Tokoh pemain: data, pilihan yang tersimpan, dan baris pilih tokoh di menu. Pilihan dibaca sekali saat halaman dimuat, jadi tokoh tidak bisa berganti di tengah level.
import { CHARACTERS } from '../../perabot-kombat-3d/src/data/characters.js';
const kata = (s) => s.split(',').map((x) => x.trim()), MUG = CHARACTERS[0].skills, SAVE = 'contoh_dungeon_tokoh', BUKA = 'contoh_dungeon_tokoh_buka';
// panas: detik terbakar. dorong: boss terdorong mundur. tunda: detik tambahan sebelum serangan boss berikutnya. bakar: HP per detik saat boss kepanasan. perisai: luka yang ditahan. banjir: sebab kalah di bilik air. sifat dihitung di sifat.js.
export const TOKOH = {
  mugsy: { id: 'mugsy', nama: 'Mugsy', model: ['mugsy', 'sendok'], hp: 110, suara: 'mug', warna: ['#4a2414', '#6b3518', '#8d4e25', '#c98a4e'], seru: ['Tebas!', 'Splash!', 'Buk!'], jeda: 'Seteguk kopi: +12 HP', bakar: 4, banjir: 'Kopinya kebanyakan air.',
    gaya: 'Seimbang. Kata yang sempat typo tapi selesai memulihkan 2 HP.', contoh: 'tebas, tendang melayang',
    skills: [
      { name: 'Sabet Sendok', fx: '16', dmg: 16, words: kata('tebas, sabet, iris, pukul, gebuk, hajar, libas, belah, potong, kibas, ayunkan, cincang') },
      { name: 'Tembak Kopi', fx: '22 + panas', dmg: 22, panas: 4, words: MUG[1].words },
      { name: 'Tendang Terbang', fx: '34 + dorong', dmg: 34, dorong: true, words: kata('tendang melayang, sepatu bot mendarat, loncat lalu tendang, hentak dua kaki, jejak sol karet, dorong sampai mental, putar lalu tendang, gempur tanpa ragu, buru dan hantam, melesat dua kaki') },
      { name: 'Isi Ulang', fx: '+24 HP', heal: 24, words: MUG[3].words },
      { name: 'Banjir Kafein', fx: 'ULTI  90', dmg: 90, words: MUG[2].words }] },
  kipli: { id: 'kipli', nama: 'Kipli', model: ['kipli'], hp: 105, suara: 'kipas', warna: ['#eef7ee', '#bfe3dc', '#8fc7c4', '#f3e6c6'], seru: ['Wus!', 'Sapu!', 'Gulung!'], jeda: 'Istirahat sebentar: +12 HP', bakar: 4, banjir: 'Motornya kemasukan air.',
    gaya: 'Kata pendek, serangan beruntun. Tiga kata bersih meniup musuh mundur.', contoh: 'tiup, geleng, sapu bersih',
    skills: [
      { name: 'Hembus', fx: '16', dmg: 16, words: kata('angin, tiup, kibas, sejuk, usir, libas, buyar, cepat, embus, gusur, yuk, hempas') },
      { name: 'Geleng', fx: '25 + tunda', dmg: 25, tunda: 0.5, words: kata('menampar, berputar, geleng, dorongan, tepiskan, jatuhkan, lemparkan, usir debu, singkirkan, kibaskan') },
      { name: 'Sapu Debu', fx: '36', dmg: 36, words: kata('sapu bersih, angin kencang, debu melayang, putaran penuh, hembusan kuat, gulung semua, jendela terbuka, lantai licin, tombol ketiga, menyapu lawan') },
      { name: 'Semilir', fx: '+24 HP', heal: 24, words: kata('napas lega, rebahan, istirahat, santai dulu, adem banget, duduk dulu, minum es, jeda dulu, pelan saja, buka jendela') },
      { name: 'Angin Ribut', fx: 'ULTI  90', dmg: 90, words: kata('angin ribut menyapu semua, tombol tiga ditekan habis, baling baling berputar gila, debu setahun beterbangan, jemuran tetangga ikut terbang, kalender dinding ikut lepas, pusaran angin masuk dapur, gorden rumah sampai lepas') }] },
  pulen: { id: 'pulen', nama: 'Pulen', model: ['pulen'], hp: 125, suara: 'ricecooker', warna: ['#fffdf4', '#f6ecd2', '#e9d3a0', '#e2a95a'], seru: ['Ketok!', 'Ngepul!', 'Gubrak!'], jeda: 'Napas dulu: +12 HP', bakar: 3, banjir: 'Nasinya jadi bubur.',
    gaya: 'Teliti dan sabar. Tiga kata bersih membuat serangan berikutnya lebih kuat.', contoh: 'ketok, tutup rapat, seruduk tanpa rem',
    skills: [
      { name: 'Ketok Centong', fx: '15', dmg: 15, words: kata('ketok, centong, nasi, matang, beras, pulen, aduk, lauk, hangat, gosong, sendok, tumpah') },
      { name: 'Sembur Uap', fx: '22 + panas', dmg: 22, panas: 4, words: kata('uap mengepul, sembur panas, air mendidih, tutup bergetar, asap putih, panas sekali, nasi mendidih, ledakan kecil, buih meluap, jangan dekat') },
      { name: 'Seruduk', fx: '36', dmg: 36, words: kata('banting sekuat tenaga, dorong pakai perut, guling sampai menabrak, lompat lalu tindih, hantam dengan centong, jatuhkan badan besar, menggelinding cepat sekali, seruduk tanpa rem, tabrak sampai mental, perut besar beraksi') },
      { name: 'Tutup Rapat', fx: 'Tahan 28', perisai: 28, words: kata('tutup rapat, kunci tutupnya, jaga hangat, lindungi nasi, perut keras, simpan panas, berlindung, rapatkan lagi, aman di dalam, mode hangat') },
      { name: 'Nasi Meledak', fx: 'ULTI  92', dmg: 92, words: kata('nasi matang meledak sekarang, hujan nasi panas satu dapur, tutup panci terbang tinggi, uap putih memenuhi ruangan, bunyi klik tanda bahaya, satu kampung kenyang semua, kerak gosong ikut melayang, lauknya menyusul belakangan') }] },
};
const baca = (k) => { try { return localStorage.getItem(k); } catch { return null; } }, tulis = (k, v) => { try { localStorage.setItem(k, v); } catch { /* mode privat */ } };
export const bukaTokoh = () => tulis(BUKA, '1');
if (/level[2-9]|level1\d/.test(location.pathname)) bukaTokoh(); // level 2 ke atas hanya dicapai setelah Level 1 tamat
export const terbuka = () => baca(BUKA) === '1';
export const HERO = (terbuka() && TOKOH[baca(SAVE)]) || TOKOH.mugsy;

/** Ganti tokoh: kemajuan level tetap, XP kembali nol. */
function pilih(id) {
  if (id === HERO.id) return; tulis(SAVE, id); tulis('contoh_dungeon_xp', '0');
  for (let n = 2; n <= 10; n++) { const k = `contoh_dungeon_level${n}`; try { const v = JSON.parse(baca(k)); if (v) tulis(k, JSON.stringify({ ...v, xp: 0 })); } catch { /* simpanan rusak dibiarkan */ } }
  location.reload();
}
export function menuTokoh() {
  document.getElementById('ulti').textContent = `${HERO.skills[4].name}!`;
  const d = document.createElement('div'), t = document.createElement('p'); d.className = 'tokoh'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Pilih tokoh'); const buka = terbuka();
  for (const h of Object.values(TOKOH)) { const b = document.createElement('button'); b.type = 'button'; b.dataset.tokoh = h.id; b.textContent = h.nama; b.setAttribute('aria-pressed', h === HERO); b.disabled = h.id !== 'mugsy' && !buka; b.onclick = () => pilih(h.id); d.append(b); }
  t.className = 'gaya'; t.textContent = buka ? `${HERO.gaya} Contoh kata: ${HERO.contoh}.` : 'Kipli, Pulen, dan mode Tanpa Akhir terbuka setelah Level 1 selesai.'; document.querySelector('#menu .row').before(d, t);
}
