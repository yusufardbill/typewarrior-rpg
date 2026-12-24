// 4 encounter Level 1, berurutan. Data murni.
export const ENEMIES = [
  {
    id: 'kecoa', name: 'Kecoa Santai Bersepatu', zone: 'Karpet Barat Daya',
    intro: 'Sepatunya baru. Jangan diinjak.',
    hp: 95, def: 0, interval: 6.5, dmg: 10, attackName: 'Tendangan Sneakers',
    pos: [-9.5, 9], color: '#8a4b22',
  },
  {
    id: 'spons', name: 'Spons Jamur Lembab', zone: 'Wastafel Timur Laut',
    intro: 'Terakhir diganti waktu piala dunia.',
    hp: 145, def: 0.05, interval: 5.5, dmg: 14, attackName: 'Gosok Lembab',
    special: { every: 2, id: 'busa', name: 'Busa Licin', dur: 2 },
    pos: [10, -9.5], color: '#f2c832',
  },
  {
    id: 'kabel', name: 'Kabel Kusut Berlistrik', zone: 'Meja Makan', tag: 'MID-BOSS',
    intro: 'Sudah diurai tadi pagi. Kusut lagi.',
    hp: 195, def: 0.10, interval: 4.8, dmg: 17, attackName: 'Cambuk Colokan',
    special: { every: 2, id: 'korslet', name: 'Korslet!', dur: 0 },
    pos: [4.4, 8.6], color: '#5aa9ff',
  },
  {
    id: 'blender', name: 'Blender Mengamuk Mk.II', zone: 'Kompor Utara', tag: 'BOSS',
    intro: 'Garansi habis. Kesabaran juga.',
    hp: 280, def: 0.12, interval: 4.5, dmg: 18, attackName: 'Putaran Pisau',
    phase2: { at: 0.5, interval: 3.5, dmg: 22, banner: 'MODE SMOOTHIES AKTIF!' },
    pos: [0, -9.6], color: '#ff4b3a',
  },
];

export const PICKUPS = [
  { id: 'baterai', name: 'Baterai A2', heal: 22, pos: [12.4, -2.4] },
  { id: 'es', name: 'Es Batu Mini', heal: 22, pos: [5, -4.2] },
];
