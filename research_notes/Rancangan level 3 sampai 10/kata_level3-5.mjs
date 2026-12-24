// Data riset [USULAN]: daftar kata Level 3-5. Bukan kode game.
const k=s=>s.split(',').map(x=>x.trim());
export const RANK={Anyep:['pendek'],Hangat:['pendek','sedang'],Panas:['pendek','sedang','panjang'],Mendidih:['sedang','panjang']};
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
// L5: [dasar, tumbuh]; awalan berbeda = huruf awal berbeda saat tumbuh
const p=s=>s.split(',').map(x=>x.trim().split('>'));
export const L5={
 keroco:{
  me:p('tanam>menanam, siram>menyiram, panjat>memanjat, gulung>menggulung, simpan>menyimpan, dengar>mendengar, petik>memetik, cabut>mencabut, sapu>menyapu, lindung>melindungi, bersih>membersihkan, kembang>mengembang'),
  ber:p('akar>berakar, daun>berdaun, embun>berembun, jamur>berjamur, kebun>berkebun, lumut>berlumut, tumbuh>bertumbuh, cahaya>bercahaya, teduh>berteduh, sembunyi>bersembunyi, gerak>bergerak, bunga>berbunga'),
  ter:p('buka>terbuka, bawa>terbawa, lepas>terlepas, jatuh>terjatuh, angkat>terangkat, lihat>terlihat, sentuh>tersentuh, tutup>tertutup, hirup>terhirup, sebar>tersebar, pasang>terpasang'),
  di:p('gali>digali, tiup>ditiup, rawat>dirawat, ambil>diambil, pupuk>dipupuk, jemur>dijemur, kumpul>dikumpulkan, hias>dihiasi, bagi>dibagikan'),
  pe:p('jaga>penjaga, huni>penghuni, hias>penghias, pandu>pemandu, tunjuk>penunjuk, tanam>penanam, hijau>penghijauan, tumbuh>pertumbuhan, lindung>perlindungan, lihat>penglihatan'),
  ke:p('gelap>kegelapan, indah>keindahan, sejuk>kesejukan, tenang>ketenangan, segar>kesegaran, sunyi>kesunyian, subur>kesuburan, hangat>kehangatan, lembap>kelembapan, sabar>kesabaran'),
  se:p('ikat>seikat, tetes>setetes, helai>sehelai, malam>semalam, lembar>selembar, tangkai>setangkai, genggam>segenggam, butir>sebutir')},
 payung:{ // dua jalur, satu huruf satu lompatan
  pendek:k('melompat, berjalan, terayun, digoyang, setinggi, kembali, pelompat, hinggap'),
  sedang:k('berpijak, terpental, dilewati, seimbang, kejauhan, perjalanan, menyeberang, berpindah'),
  panjang:k('berloncatan, diterbangkan, keseimbangan, menyeberangi, pendaratan, bergelantungan, sepanjang jalan, melambungkan')},
 rantai:['tarik>menarik>tertarik','gulung>menggulung>tergulung','ikat>mengikat>terikat','turun>menurun>diturunkan','lepas>melepas>dilepaskan','dorong>mendorong>terdorong','jatuh>menjatuhkan>dijatuhkan','kejar>mengejar>pengejaran'].map(s=>s.split('>')),
 duel:{
  sabet:k('menebas, memotong, ditebas, terbelah, berayun, pukulan, sabetan, hantaman'),
  tembak:k('menyembur kopi, disiram panas, tembakan jitu, semburan pekat, berbusa hangat, kopi berasap, percikan kopi, luapan mendidih'),
  tendang:k('menendang sekuat tenaga, tendangan berputar, ditendang sampai mental, berlari lalu menerjang, lompatan tertinggi, hentakan sepatu bot, sundulan kencang, putaran mematikan')},
 tangkis:k('hindari, berguling, menepi, amankan, jauhi, lompati, tertahan, dihadang, kuatkan, singkirkan')};
