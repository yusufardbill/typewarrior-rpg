// Kata Level 5, dari catatan riset. keroco dan rantai: kata dasar, lalu bentuk yang tumbuh.
const k = (s) => s.split(',').map((x) => x.trim());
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
/** Batas panjang kata yang sudah tumbuh, menurut rank. */
const BATAS = { suam: [0, 9], hangat: [0, 11], panas: [0, 14], mendidih: [8, 14] };
/** Pasangan [dasar, tumbuh] per imbuhan untuk rank ini. */
export function tumbuhRank(rank) { const [a, b] = BATAS[rank.id]; return Object.values(L5.keroco).map((x) => x.filter((w) => w[1].length >= a && w[1].length <= b)).filter((x) => x.length > 1); }
