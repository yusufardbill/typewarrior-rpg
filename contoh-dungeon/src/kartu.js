// Kartu jurus Mugsy, dipakai duel Level 1 dan Level 2.
import { CHARACTERS } from '../../perabot-kombat-3d/src/data/characters.js';
import { clamp } from './rig.js';
const kata = (s) => s.split(',').map((x) => x.trim()), MUG = CHARACTERS[0].skills;
export const U = 4; // slot ulti
export const SKILL = [
  { name: 'Sabet Sendok', fx: '16', dmg: 16, act: 'sabet', words: kata('tebas, sabet, iris, pukul, gebuk, hajar, libas, belah, potong, kibas, ayunkan, cincang') },
  { name: 'Tembak Kopi', fx: '22 + panas', dmg: 22, act: 'tembak', words: MUG[1].words },
  { name: 'Tendang Terbang', fx: '34 + dorong', dmg: 34, act: 'tendang', words: kata('tendang melayang, sepatu bot mendarat, loncat lalu tendang, hentak dua kaki, jejak sol karet, dorong sampai mental, putar lalu tendang, gempur tanpa ragu, buru dan hantam, melesat dua kaki') },
  { name: 'Isi Ulang', fx: '+24 HP', heal: 24, act: 'dukung', words: MUG[3].words },
  { name: 'Banjir Kafein', fx: 'ULTI  90', dmg: 90, words: MUG[2].words }];
/** Pengali kerusakan: kecepatan, akurasi kata itu, combo. */
export const kali = (wpm, akurat, combo) => clamp(0.85 + (wpm / 120) * 0.55, 0.85, 1.55) * (akurat === 100 ? 1.25 : akurat >= 90 ? 1.05 : akurat >= 75 ? 0.9 : 0.7) * (1 + Math.min(combo, 15) * 0.02);
