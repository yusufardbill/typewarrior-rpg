// 10 perabot yang bisa dimainkan. Data murni: tanpa Three.js, tanpa DOM.
//
// Panjang teks per slot (termasuk spasi). Dites di logic.test.js.
export const SLOT_RULES = [
  { label: 'Cepat', min: 4, max: 8 },
  { label: 'Taktis', min: 9, max: 16 },
  { label: 'Ultimate', min: 17, max: 28 },
  { label: 'Support', min: 6, max: 13 },
];

// Kunci `fx` yang dipahami combatEngine:
//   burn {dps,dur} · slow {pct,dur} · freeze s · stun s · pushback 0..1
//   armorBreak {pct,dur} · heal · shield · cleanse · reflect {dmg,dur}
//   lifesteal 0..1 · addStack · perStack · consumeStack · dropStack · restoreCombo
//   defBuff {pct,dur} · haste {bonus,dur} · power {mult,charges}
//   recoil {typos,hp} · bonusIfBurn
const w = (s) => s.split(',').map((x) => x.trim());
const skill = (name, base, desc, fx, words, hits = 1) => ({ name, base, hits, desc, fx, words: w(words) });

export const CHARACTERS = [
  {
    id: 'mug', name: 'Mug', title: 'Mug Keramik Retak', archetype: 'All-Rounder / Burn',
    quote: 'Retak sedikit, pahitnya utuh.',
    hp: 110, def: 0.10, critBonus: 0, critMult: 1.5, weight: 0.45, color: '#e9d3ae',
    skills: [
      skill('Tumpah Kopi', 18, '18 DMG', {},
        'seduh, pekat, tubruk, pahit, teko, gelas, hangat, cair, aroma'),
      skill('Seduh Mendidih', 26, '26 DMG + Burn 4/s (4s)', { burn: { dps: 4, dur: 4 } },
        'kopi mendidih, uap membakar, air termos, ampas panas, seduhan pekat, tetes robusta, busa creamer, didih perlahan, gula larut'),
      skill('Banjir Kafein Panas', 48, '48 DMG + Pushback 40%', { pushback: 0.4 },
        'banjir kafein tengah malam, gelombang kopi hitam panas, tumpahan espresso mendidih, arus robusta tanpa ampun, semburan kopi dari dapur, kafein ganda bikin melek, hujan ampas kopi tubruk, luapan mug retak keramat, panas kopi melahap lantai'),
      skill('Isi Ulang Hangat', 0, 'Heal +24, bersihkan debuff', { heal: 24, cleanse: true },
        'isi ulang, refill dulu, teguk pelan, jeda sejenak, napas kopi, hirup aroma, gagang hangat, angkat mug, mari ngopi'),
    ],
  },
  {
    id: 'cangkir', name: 'Cangkir', title: 'Cangkir Porselen Nenek', archetype: 'Glass Cannon / Crit Sniper',
    quote: 'Jangan disentuh. Ini warisan.',
    hp: 85, def: 0.05, critBonus: 0.18, critMult: 1.75, weight: 0.15, color: '#fff3dc',
    skills: [
      skill('Sentil Lepek', 20, '20 DMG, crit tinggi', {},
        'denting, lepek, porselen, melati, cantik, tipis, klinting, kilau, sajian'),
      skill('Uap Teh Melati', 28, '28 DMG + Slow 30% (5s)', { slow: { pct: 0.3, dur: 5 } },
        'aroma melati, uap harum teh, sajian sore, kabut keramik, teh tawar hangat, wangi poci tua, seruput anggun, hawa melati, embun cangkir'),
      skill('Pecah Estetik Seribu', 62, '62 DMG. Typo > 2: recoil 8 HP', { recoil: { typos: 2, hp: 8 } },
        'serpihan porselen melayang, pecah estetik seribu arah, retakan emas warisan nenek, denting maut cangkir antik, keping gading beterbangan, amukan porselen ruang tamu, hujan beling paling cantik, lepek terbang tanpa permisi, badai keramik putih gading'),
      skill('Tatakan Porselen', 0, 'Shield +22', { shield: 22 },
        'alas piring, tatakan kuat, lapis emas, perisai kecil, lindungi teh, jaga gagang, renda taplak, kain serbet, meja aman'),
    ],
  },
  {
    id: 'toples', name: 'Toples', title: 'Toples Nastar Lebaran', archetype: 'Shield Tank / Stun & Reflect',
    quote: 'Isinya nastar asli, bukan rengginang.',
    hp: 145, def: 0.22, critBonus: 0, critMult: 1.5, weight: 0.6, color: '#ff6b57',
    skills: [
      skill('Ketok Kaca', 14, '14 DMG + Shield +8', { shield: 8 },
        'ketok, tutup, renyah, nastar, bening, padat, selai, putih, mentega'),
      skill('Segel Kedap Udara', 18, '18 DMG + Shield +30', { shield: 30 },
        'segel kedap, putar rapat, kunci udara, tutup plastik, ulir merah, jaga renyah, anti melempem, rapat sempurna, lapis selotip'),
      skill('Longsoran Nastar', 42, '42 DMG + Stun 2.5s', { stun: 2.5 },
        'longsoran kue nastar emas, hujan kastengel dari rak, serbuan toples ruang tamu, badai putri salju lebaran, gempuran kue kering nenek, nastar jatuh bertubi tubi, amukan selai nanas legit, remah kue menutup lantai, parade kue lebaran brutal'),
      skill('Pantulan Tutup Merah', 0, 'Reflect 15 DMG (6s)', { reflect: { dmg: 15, dur: 6 } },
        'pantul balik, tutup merah, mantul keras, tameng kaca, kaca tebal, balas hantam, dinding kaca, siap pantul, jangan colek'),
    ],
  },
  {
    id: 'laptop', name: 'Laptop', title: 'Laptop Kipas Jet 2019', archetype: 'Combo / Overheat Stack',
    quote: 'Siap lepas landas di sembilan puluh derajat.',
    hp: 100, def: 0.08, critBonus: 0.05, critMult: 1.5, weight: 0.4, color: '#6fe3c1',
    stack: { name: 'Overheat', max: 5 },
    skills: [
      skill('Ketik Paksa', 16, '16 DMG, +3 per Overheat, +1 stack', { addStack: 1, perStack: 3 },
        'compile, deploy, commit, debug, script, syntax, thread, kernel, refactor'),
      skill('Kipas Mode Pesawat', 26, '26 DMG + Slow 35% (4s)', { slow: { pct: 0.35, dur: 4 } },
        'kipas ngebut, suara turbin, hembus panas, cpu seratus, fan menjerit, mode pesawat, putaran gila, angin buangan, turbo menyala'),
      skill('Layar Biru Kematian', 52, '52 DMG + Stun 3s, +8 per Overheat', { stun: 3, consumeStack: 8 },
        'layar biru kematian tiba, sistem macet total sekarang, kernel panic tanpa ampun, memori bocor ke mana mana, error fatal tengah malam, data hilang belum disimpan, proses gagal tanpa alasan, update paksa saat presentasi, baterai sekarat dua persen'),
      skill('Restart Paksa', 0, 'Heal +20, Overheat -1, pulihkan combo', { heal: 20, dropStack: 1, restoreCombo: true },
        'muat ulang, tutup tab, bersih cache, reboot aman, simpan kerja, hapus log, cabut charger, matikan wifi, pulihkan sesi'),
    ],
  },
  {
    id: 'kulkas', name: 'Kulkas', title: 'Kulkas Dua Pintu Legend', archetype: 'Juggernaut / Freeze Control',
    quote: 'Tolong pintunya ditutup lagi.',
    hp: 165, def: 0.28, critBonus: -0.02, critMult: 1.5, weight: 1, color: '#a9dcf5',
    skills: [
      skill('Banting Pintu', 20, '20 DMG', {},
        'beku, dingin, banting, salju, karet, laci, chiller, freezer, magnet'),
      skill('Hembusan Freezer', 25, '25 DMG + Freeze 2.8s', { freeze: 2.8 },
        'embun beku, angin kulkas, salju rak atas, kabut dingin, hawa kutub, freezer bocor, udara membeku, bunga es tebal, napas kutub'),
      skill('Longsoran Es Batu', 54, '54 DMG + Freeze 3.5s, DEF +15% (6s)', { freeze: 3.5, defBuff: { pct: 0.15, dur: 6 } },
        'longsoran es batu raksasa, badai salju dari dua pintu, suhu minus dua puluh derajat, gunung es runtuh di dapur, pintu freezer terbuka lebar, hantaman balok es abadi, kutub utara pindah ke sini, musim dingin tanpa akhir, es krim beku jadi senjata'),
      skill('Suhu Nol Derajat', 0, 'Shield +35, Heal +12', { shield: 35, heal: 12 },
        'mode beku, rapat karet, dingin stabil, hemat listrik, suhu nol, pintu rapat, kunci dingin, lapis es, isi kulkas'),
    ],
  },
  {
    id: 'sendok', name: 'Sendok & Garpu', title: 'Duo Sendok Garpu Kondangan', archetype: 'Multi-Hit / Lifesteal',
    quote: 'Datang berdua, pulang bawa rendang.',
    hp: 95, def: 0.08, critBonus: 0.10, critMult: 1.5, weight: 0.1, color: '#d7dee8',
    skills: [
      skill('Tusuk Garpu', 11, '2 hit × 11 DMG', {},
        'tusuk, garuk, sendok, garpu, perak, saji, suap, aduk, ciduk, kuah', 2),
      skill('Ciduk Nyawa', 22, '22 DMG + Lifesteal 50%', { lifesteal: 0.5 },
        'ciduk tenaga, suapan segar, ambil energi, sendok penuh, hirup kuah, kerok piring, lahap semua, telan bulat, nambah lagi'),
      skill('Kocok Aduk Brutal', 13, '4 hit × 13 DMG', {},
        'aduk cepat empat penjuru, combo sendok garpu kilat, putaran tajam meja prasmanan, kocok brutal tanpa jeda, serbuan alat makan kondangan, tarian perak di atas piring, garpu menari sendok memukul, denting logam bertubi tubi, hajatan berubah jadi ricuh', 4),
      skill('Jepit Ganda', 16, '16 DMG + Armor Break 25% (6s)', { armorBreak: { pct: 0.25, dur: 6 } },
        'jepit erat, buka celah, congkel kuat, retak lapis, ungkit tutup, kait ganda, tembus kulit, silang perak, lubangi baju'),
    ],
  },
  {
    id: 'ricecooker', name: 'Rice Cooker', title: 'Magic Com Mode Warm Abadi', archetype: 'Steam Stack / Sustain',
    quote: 'Belum dimatikan sejak lebaran kemarin.',
    hp: 130, def: 0.16, critBonus: 0.02, critMult: 1.5, weight: 0.7, color: '#ffc48a',
    stack: { name: 'Tekanan Uap', max: 5 },
    skills: [
      skill('Klik Cook', 17, '17 DMG, +1 Tekanan Uap', { addStack: 1 },
        'matang, tanak, beras, pulen, kukus, panci, tombol, warm, nasi'),
      skill('Sembur Uap Beras', 28, '28 DMG + Burn 5/s (4s)', { burn: { dps: 5, dur: 4 } },
        'uap beras, sembur panas, desis tutup, nasi mengepul, kukusan panas, buih tajin, aroma pandan, lubang uap, hawa dandang'),
      skill('Letusan Panci Dalam', 56, '56 DMG, +6 per Tekanan Uap', { consumeStack: 6 },
        'letusan uap panci teflon, tekanan panas nasi pulen, bunyi klik tanda perang, semburan tajin mendidih, ledakan nasi satu kampung, kerak gosong melayang jauh, panci dalam murka besar, dapur bergetar nasi matang, uap putih menelan ruangan'),
      skill('Mode Warm', 0, 'Heal +28, Shield +12', { heal: 28, shield: 12 },
        'hangat awet, jaga suhu, simpan panas, mode santai, nasi hangat, tutup rapat, lampu kuning, warm abadi, porsi tambah'),
    ],
  },
  {
    id: 'galon', name: 'Galon Air', title: 'Galon Biru 19 Liter', archetype: 'Knockback Bruiser',
    quote: 'Yang angkat, yang ganti.',
    hp: 150, def: 0.18, critBonus: 0, critMult: 1.5, weight: 0.95, color: '#5fb4ff',
    skills: [
      skill('Gluguk Berat', 21, '21 DMG', {},
        'gluguk, bening, mineral, galon, segar, tumpah, pompa, kran, liter'),
      skill('Lantai Licin', 24, '24 DMG + Pushback 55%', { pushback: 0.55 },
        'genangan air, lantai licin, banjir kecil, cipratan deras, air meluber, tetesan maut, siraman dingin, ember terguling, pel belum kering'),
      skill('Tsunami Sembilan Belas Liter', 55, '55 DMG + Armor Break 25% (6s) + Pushback penuh', { armorBreak: { pct: 0.25, dur: 6 }, pushback: 1 },
        'tsunami sembilan belas liter, gelombang biru melanda dapur, hantaman galon penuh segel, banjir bandang air mineral, dispenser jebol malam ini, air bah menyapu semua meja, lautan galon tumpah ruah, pusaran air isi ulang maut, ombak besar dari depot air'),
      skill('Tutup Segel Pabrik', 0, 'Shield +38', { shield: 38 },
        'segel biru, kunci rapat, tutup kuat, lapis penuh, galon baru, air tenang, plastik tebal, isi depot, dinding air'),
    ],
  },
  {
    id: 'setrika', name: 'Setrika Uap', title: 'Setrika Gosong Penggaris Baju', archetype: 'Pyro DPS / Melt',
    quote: 'Kusut itu pilihan. Gosong itu takdir.',
    hp: 105, def: 0.12, critBonus: 0.06, critMult: 1.5, weight: 0.5, color: '#ff8a4c',
    skills: [
      skill('Gosok Kilat', 19, '19 DMG + Burn 3/s (3s)', { burn: { dps: 3, dur: 3 } },
        'gosok, setrika, licin, panas, kerah, kemeja, kabel, lipat, arang, baju'),
      skill('Semprotan Kerut', 26, '26 DMG + Armor Break 20% (5s)', { armorBreak: { pct: 0.2, dur: 5 } },
        'semprot air, tekan kerut, rata cepat, garis licin, uap menyembur, pelicin wangi, kain melepuh, lipatan tajam, hajar kusut'),
      skill('Baju Gosong Berlubang', 50, '50 DMG + Burn 7/s (5s), +15 bila terbakar', { burn: { dps: 7, dur: 5 }, bonusIfBurn: 15 },
        'panas maksimal bakar kain, bekas gosong segitiga tajam, uap membara tanpa henti, setrika lupa dicabut semalam, kemeja kondangan bolong dua, asap hitam dari meja gosok, lubang besar di baju baru, gosokan maut ratusan derajat, hangus sudah seragam dinas'),
      skill('Setel Suhu Maksimal', 0, '+30% DMG untuk 2 serangan, Heal +10', { power: { mult: 1.3, charges: 2 }, heal: 10 },
        'suhu tinggi, putar dial, daya penuh, pemanas on, lampu merah, colok kabel, isi tangki, bara menyala, mode katun'),
    ],
  },
  {
    id: 'kipas', name: 'Kipas Angin', title: 'Kipas Angin Nomor Tiga', archetype: 'Speed Control & Interrupt',
    quote: 'Nomor satu rusak, langsung nomor tiga.',
    hp: 98, def: 0.10, critBonus: 0.04, critMult: 1.5, weight: 0.4, color: '#8fe0e0',
    skills: [
      skill('Angin Nomor Satu', 15, '15 DMG + Pushback 25%', { pushback: 0.25 },
        'hembus, baling, angin, deru, tombol, geleng, sejuk, kipas, putar'),
      skill('Geleng Kiri Kanan', 25, '25 DMG + Pushback 60%', { pushback: 0.6 },
        'geleng kanan, nomor tiga, putar kepala, tiupan kencang, kiri lalu kanan, deru baling, angin samping, hempas debu, sapuan lebar'),
      skill('Tornado Debu Ruangan', 46, '46 DMG + Stun 2s + Slow 35% (5s)', { stun: 2, slow: { pct: 0.35, dur: 5 } },
        'badai debu dari ruang tamu, pusaran angin nomor tiga, tiupan kencang sapu bersih, tornado mini di tengah dapur, debu setahun beterbangan, angin ribut tombol ketiga, kalender dinding pun terbang, geleng maksimal tanpa rem, hembusan dahsyat tiang besi'),
      skill('Mode Semilir', 0, 'Heal +18, Haste +20% (6s)', { heal: 18, haste: { bonus: 0.2, dur: 6 } },
        'angin santai, mode malam, sejuk ringan, tarik napas, hawa adem, kipas pelan, rebahan dulu, buka jendela, nyaman sekali'),
    ],
  },
];

export const CHARACTER_BY_ID = Object.fromEntries(CHARACTERS.map((c) => [c.id, c]));

// 0..1, untuk stat bar "Kesulitan Teks": rata-rata panjang teks dan variasi huruf.
export function textDifficulty(char) {
  let chars = 0, n = 0;
  const letters = new Set();
  for (const s of char.skills) for (const word of s.words) {
    chars += word.length; n++;
    for (const c of word) letters.add(c);
  }
  return Math.min(1, (chars / n / 16) * 0.6 + (letters.size / 27) * 0.4);
}

// 0..1, untuk stat bar "Serangan": total base damage semua skill, dibobot crit.
export function attackRating(char) {
  let sum = 0;
  for (const s of char.skills) sum += s.base * s.hits;
  return Math.min(1, (sum * (1 + char.critBonus)) / 135);
}
