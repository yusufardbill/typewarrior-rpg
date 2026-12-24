// Kata Level 3, dari catatan riset. pendek, sedang, panjang dipilih menurut rank (kataRank).
const k = (s) => s.split(',').map((x) => x.trim());
export const L3={
 keroco:{
  pendek:k('kabel, lampu, sakelar, gardu, listrik, watt, volt, arus, panel, tombol, bohlam, terang, redup, gelap, kilat, nyala, padam, colok, logam, isolasi, baterai, energi, sinar, hangus, meter, sirkuit, debu, obeng, senter, jalur'),
  sedang:k('tembaga, sekering, percikan, generator, sambungan, instalasi, berkedip, menyala, terbakar, tersetrum, pengaman, gulungan, penerang, tegangan, hubungan, alat ukur, daya habis, lampu mati, korsleting, watt tinggi'),
  panjang:k('arus pendek, lampu sorot, kabel putus, magnet kecil, sakelar utama, panel berdebu, ruang gelap, bohlam pecah, jaringan mati, gardu berderak, tombol merah, ujung kabel, obeng karatan, dengung mesin, energi habis, isi ulang daya')},
 sekering:{
  pendek:['cabut, ganti, nyalakan','buka, pasang, tutup','satu, dua, tiga','merah, kuning, hijau','cari, sambung, tekan'].map(k),
  sedang:['matikan arus, buka panel, ganti kabel','lepas baut, tarik kabel, pasang lagi','cek lampu, putar tombol, tunggu nyala','bersihkan debu, sambung kabel, nyalakan','kiri dulu, lalu tengah, baru kanan'].map(k),
  panjang:['matikan sakelar utama, lepas kabel hangus, pasang yang baru','periksa semua lampu, ganti sekering putus, nyalakan gardu','buka penutup panel, kencangkan baut kiri, tekan tombol merah','jauhkan tangan basah, sambung dua kabel, uji lampu sorot'].map(k)},
 tangkis:k('awas, tahan, kabur, hindar, lompat, geser, putus, cegah, mundur, berlindung')};
