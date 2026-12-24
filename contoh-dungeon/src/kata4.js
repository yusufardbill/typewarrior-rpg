// Kata Level 4, dari catatan riset.
const k = (s) => s.split(',').map((x) => x.trim());
export const L4={
 keroco:{
  pendek:k('roda gigi, baut tua, mur besi, oli panas, uap air, pipa besi, gigi besi, ban mesin, tuas kiri, katup oli, bor besi, rem kaki, paku besi, debu besi'),
  sedang:k('mesin tua, sabuk karet, pintu macet, rantai besi, putar tuas, baut kendur, jepit rantai, lepas helm, oli tumpah, kunci inggris, dongkrak tua, gergaji tajam, tekan pedal, engsel macet, cerobong uap, angkat besi'),
  panjang:k('mesin mendengung, putar roda gigi, kencangkan baut, sabuk mulai aus, tarik tuas kanan, lepaskan rantai, gergaji berputar, besi berkarat, oli menetes lagi, dorong ban karet, hentikan mesin, cerobong bocor, asap mengepul, uap menyembur')},
 ban:{ // satu frasa kira-kira satu lampu hijau
  pendek:k('maju lagi, terus saja, ayo cepat, langkah dua, jalan lurus, naik ban, hampir lolos, sudah aman'),
  sedang:k('lompati celah, injak pelat besi, tunggu lalu maju, pegang rantai, geser ke kanan, awas pisaunya, hampir lewat, berhenti tepat'),
  panjang:k('lari sebelum merah, jaga jarak dari pisau, ikuti gerak bannya, tahan dulu lalu lompat, pijak roda yang diam, menunduk lalu maju, berpegangan yang erat, cari pijakan kosong')},
 tangkis:k('tahan, awas, pegangan, rem, jepit, ganjal, kunci, menunduk, dorong, bertahan')};
