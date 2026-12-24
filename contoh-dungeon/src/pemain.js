// Memuat model tokoh yang dipilih saja, lalu membuat pemeran dan adegan ultinya.
import { loadModel } from './look.js';
import { Mugsy } from './actors.js';
import { Ribut } from './angin.js';
import { Kipli } from './kipli.js';
import { Meledak } from './nasi.js';
import { Pulen } from './pulen.js';
import { HERO } from './tokoh.js';
const KELAS = { mugsy: Mugsy, kipli: Kipli, pulen: Pulen }, ADEGAN = { kipli: Ribut, pulen: Meledak };
export const modelHero = () => Promise.all(HERO.model.map(loadModel));
export const buatHero = (m) => new KELAS[HERO.id](...m);
/** Adegan ulti { adegan(t, dt, o), hilang() }, atau null untuk Mugsy yang memakai ombak kopi. */
export const buatAdegan = (world) => (ADEGAN[HERO.id] ? new ADEGAN[HERO.id](world) : null);
