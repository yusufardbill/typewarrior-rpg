// Kartu jurus tokoh yang dipilih, dipakai semua duel.
import { clamp } from './rig.js';
import { HERO } from './tokoh.js';
export const U = 4; // slot ulti
export const SKILL = HERO.skills, BAKAR = HERO.bakar;
/** Pengali kerusakan: kecepatan, akurasi kata itu, combo. */
export const kali = (wpm, akurat, combo) => clamp(0.85 + (wpm / 120) * 0.55, 0.85, 1.55) * (akurat === 100 ? 1.25 : akurat >= 90 ? 1.05 : akurat >= 75 ? 0.9 : 0.7) * (1 + Math.min(combo, 15) * 0.02);
