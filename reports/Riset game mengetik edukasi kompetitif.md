# Riset game mengetik edukasi kompetitif

*Disusun 24 Desember 2026.*

**Jawaban singkat:** game ini layak diteruskan, tetapi bukan karena idenya baru. Bertarung lewat ketikan, dungeon, bos, dan hukuman salah ketik semuanya sudah ada. Yang belum ditemukan adalah gabungannya: aksi 3D langsung di browser, kata Indonesia pilihan, dan kemajuan belajar yang terlihat. Untuk kompetisi, mulai dari melawan rekor sendiri dan dungeon harian tanpa server. Tunda duel langsung. Balasan musuh yang instan bisa tetap menjadi aturan utama, asalkan ada mode Pemula. Perbaikan paling mendesak adalah batas tempo terendah, yang sekarang setara 34 WPM (kata per menit) dan terlalu cepat untuk banyak pelajar.

## Yang sebaiknya dikerjakan, berurutan

| Prioritas | Langkah | Alasan |
|---|---|---|
| 1 | Tambah tes ketik singkat di awal dan mode Pemula dengan tempo di bawah 0,85 | Batas sekarang mengunci pemain lambat di kecepatan 34 WPM |
| 2 | Uji di laptop sekolah atau laptop RAM 4 GB | Game baru diuji di satu Mac, sedangkan komputer sekolah sering tua |
| 3 | Buat run yang bisa diulang persis: kata, musuh, dan rintangan berasal dari satu angka awal (*seed*) | Syarat untuk dungeon harian, bayangan rekor, dan tantangan teman |
| 4 | Tampilkan rekor pribadi dan tombol yang paling sering salah | Adil untuk semua tingkat dan tidak butuh server |
| 5 | Rilis dungeon harian dan kode tantangan | Alasan untuk kembali bermain tanpa akun |
| 6 | Uji coba di 3–5 SMK/SMA dengan satu lomba kecil | Menguji minat nyata sebelum membangun server |
| 7 | Baru pertimbangkan papan skor online | Di titik ini urusan curang, data anak, dan aturan bertambah berat |

Urutan ini adalah penilaian saya dari seluruh temuan, bukan hasil satu penelitian.

**Cara membaca label:**

- **[Kuat]**: sumbernya dibaca langsung dan cukup menjawab klaimnya.
- **[Lemah]**: hanya abstrak atau ringkasan yang terbaca, atau penelitiannya kecil atau tidak langsung.
- **[Klaim]**: pernyataan perusahaan tentang produknya sendiri.
- **[Penilaian]**: kesimpulan atau hitungan saya.

## Pesaing: setiap bahan sudah ada, gabungannya belum ditemukan

Jumlah ulasan Steam di bawah **bukan** angka penjualan. Angka kunjungan adalah perkiraan Semrush untuk November 2026, jadi cukup dipakai sebagai gambaran ukuran.

| Produk | Mirip di bagian apa | Ukuran | Bahasa Indonesia | Pelajaran untuk game ini |
|---|---|---|---|---|
| [Typomon Hunter](https://store.steampowered.com/app/4429150/) | **Paling mirip:** dungeon, 8 bos, salah ketik melukai tim sendiri, dungeon harian sekali coba | Rilis Agustus 2026; ulasan tidak tercatat | Tidak | Balasan salah ketik dan dungeon harian bukan hal baru |
| [Glyphica](https://store.steampowered.com/app/2400160/) | Ketik kata di atas musuh, run 10–20 menit | 1.283 ulasan, 92% positif | Terdaftar; belum jelas apakah kata tempurnya ikut | Pesaing nyata untuk pemain Indonesia |
| [Final Sentence](https://store.steampowered.com/app/2413950/) | Battle royale mengetik sampai 40 orang | 1.263 ulasan, 86% | Tidak | Tegang, tetapi ada [keluhan bot dan pemain curang](https://steamcommunity.com/app/2413950/reviews/) |
| [Epistory](https://store.steampowered.com/app/398850/) | Petualangan 3D, gelombang musuh, rintangan ketik | 2.244 ulasan, 95% | Tidak | Selingan rintangan sudah terbukti bisa disukai |
| [Blood Typers](https://store.steampowered.com/app/2790330/) | Horor 3D yang seluruhnya diketik, co-op | 936 ulasan, 94% | Tidak | Mengetik dan bergerak di 3D bisa menyatu |
| [Typing Clash](https://store.steampowered.com/app/3562030/) | Ketik kata untuk mengirim pasukan, ada versus | 12 ulasan | Terdaftar | Fitur online saja tidak mendatangkan pemain |
| [Dungeon Typist](https://fenware.itch.io/dungeon-typist) | Dungeon 3D di browser | 1 penilaian | Tidak tercatat | Format terdekat, hampir tanpa pemain |
| [TypeRacer](https://www.semrush.com/website/typeracer.com/overview/) | Balapan teks | ±2,96 juta kunjungan, ±110 ribu dari Indonesia | Belum dipastikan | Tanda ada minat lokal pada kompetisi mengetik |
| [Monkeytype](https://www.semrush.com/website/monkeytype.com/overview/) | Tes ketik dan papan skor | ±20,4 juta kunjungan | [Ada tiga daftar kata](https://github.com/monkeytypegame/monkeytype/tree/master/frontend/static/languages) | "Ada bahasa Indonesia" saja tidak cukup membedakan |
| [Typing.com](https://www.typing.com/) dan [TypingClub](https://www.typingclub.com/) | Pelajaran dan alat guru gratis | 87 juta+ dan 23 juta+ siswa **[Klaim]** | Tidak terdaftar | Jadilah pelengkap yang seru, bukan pengganti |

Di Indonesia, SMK TI Bali Global Singaraja memakai situs ketiknya sendiri untuk [lomba di Buleleng pada Agustus 2026](https://smktibaliglobalsingaraja.sch.id/wp-content/uploads/2026/08/JUKNIS-LOMBA-MENGETIK-CEPAT-BDE-2026-V4.pdf). **[Kuat]** Game aksi mengetik yang mengutamakan bahasa Indonesia tidak ditemukan, tetapi pencariannya terbatas.

**Keluhan pemain yang patut dihindari.** Ini contoh dari sedikit ulasan, bukan hitungan seberapa sering terjadi. **[Lemah]**

- Musuh terasa sama: ["hampir semua musuh identik secara mekanis"](https://steamcommunity.com/app/1885110/negativereviews/) di Cryptmaster.
- Hukuman terlalu keras: Typomon Hunter disebut ["pretty unforgiving"](https://steamcommunity.com/app/4429150/reviews/) dan kurang penyembuh.
- Kata bertumpuk sampai [tidak terbaca](https://steamcommunity.com/app/2400160/reviews/) di Glyphica.

**Posisi yang paling masuk akal:** "petualangan aksi mengetik berbahasa Indonesia, langsung main di browser, dan kemajuanmu terlihat." **[Penilaian]**

## Mode kompetitif: mulai dari yang tidak butuh server

Papan peringkat umum bisa merugikan pemain lemah. Tiga temuan mengarah ke rancangan yang lebih aman:

- Dalam uji acak per kelas dengan sekitar 400 murid SD, peringkat berdasarkan **peningkatan pribadi** menaikkan motivasi dan hasil murid lemah [tanpa merugikan murid kuat](https://download.uni-mainz.de/RePEc/pdf/Discussion_Paper_1908.pdf). Pelajarannya matematika, bukan mengetik. **[Kuat]**
- Di SMA Yunani, membuka peringkat sekolah dan nasional menaikkan nilai siswa kuat tetapi [menurunkan nilai siswa lemah](https://ageconsearch.umn.edu/record/270019/files/twerp_1075_megalokonomou.pdf). Konteksnya ujian penting, bukan game. **[Lemah]**
- Papan yang hanya menampilkan saingan terdekat dilaporkan [lebih baik daripada papan penuh](https://hub.hku.hk/bitstream/10722/368255/1/content.pdf) di kelas online. Belum diperiksa di sumber asli. **[Lemah]**

Ada juga bukti yang berlawanan: memberi tahu mahasiswa posisinya **secara pribadi** [menaikkan nilai ujian](https://edworkingpapers.com/sites/default/files/ai26-1504.pdf). **[Lemah]** Jadi risikonya kemungkinan ada pada peringkat mutlak yang dipajang, bukan pada semua perbandingan. **[Penilaian]**

| Mode | Kebutuhan teknis | Kelebihan | Risiko | Saran |
|---|---|---|---|---|
| Rekor pribadi per dungeon | Tanpa server | Adil di semua tingkat | Hilang jika data browser dihapus | **Buat dulu** |
| Bayangan rekor sendiri | Tanpa server, perlu seed | Lawan selalu setara | Run harus bisa diulang | **Buat dulu** |
| Dungeon harian | Tanpa server, perlu seed | Semua orang mendapat tantangan sama | Tanggal komputer bisa diubah; peringkat resmi butuh server | **Buat dulu** |
| Kode atau tautan tantangan | Tanpa server, perlu seed | Bersaing dengan teman tanpa akun | Skor bisa dipalsukan | Berikutnya |
| Duel bergantian di satu komputer | Tanpa server | Cocok di kelas | Jangkauan kecil | Berikutnya |
| Papan peningkatan dan saingan terdekat | Server kecil | Paling sesuai bukti | Curang, nama, data anak | Setelah uji sekolah |
| Tujuan bersama satu kelas, misalnya bos bersama | Server kecil | Gabungan kerja sama dan kompetisi | Anggota lemah bisa disalahkan | Setelah uji sekolah |
| Liga mingguan | Server kecil dan jadwal otomatis | Mendorong pemain kembali | Tekanan, grup kosong | Tunda |
| Ruang kelas dengan kode guru | Server real-time | Lawan pasti hadir | Jaringan sekolah, dukungan guru | Tunda |
| Duel langsung dengan orang asing | Server real-time | Paling menegangkan | Sepi pemain, jeda jaringan, curang | **Paling akhir** |

Kolom saran adalah penilaian saya. Sebuah gabungan banyak penelitian mendukung perpaduan [kompetisi dan kerja sama](https://doi.org/10.1007/s10648-019-09498-w) untuk hasil perilaku belajar. **[Lemah: abstrak]** Duolingo melaporkan liganya menaikkan waktu belajar [sekitar 17%](https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth). **[Klaim]** Itu soal waktu di aplikasi, bukan bukti orang lebih pintar.

**Syarat teknis pertama.** Pemilihan kata dan perilaku musuh sekarang memakai angka acak bebas dan waktu frame, sehingga run tidak bisa diulang. Untuk mode harian:

1. Pakai pengacak yang diawali seed, misalnya dari tanggal.
2. Jalankan logika tempur dengan langkah waktu tetap, terpisah dari kecepatan gambar.
3. Samakan HP, kartu, dan tempo untuk semua pemain. Tanpa ini, hasil bercampur dengan level karakter dan tempo adaptif.

**Skor.** Panitia Buleleng memakai [60% kecepatan dan 40% akurasi](https://smktibaliglobalsingaraja.sch.id/wp-content/uploads/2026/08/JUKNIS-LOMBA-MENGETIK-CEPAT-BDE-2026-V4.pdf), dengan perangkat yang sama untuk semua peserta. **[Kuat]** Itu titik awal yang baik untuk mode lomba.

**Curang.** Skor yang dihitung di browser selalu bisa dipalsukan. Monkeytype [memeriksa ulang hasil di server](https://raw.githubusercontent.com/monkeytypegame/monkeytype/master/backend/src/api/controllers/result.ts), menolak akurasi di bawah 75%, dan memeriksa jarak antartombol pada hasil sangat cepat. **[Kuat]** Jangan menyebut skor lokal sebagai "peringkat resmi".

## Bukti belajar: latihan membantu, format game belum terbukti lebih unggul

**Format game.** Judul makalah pembanding langsung yang ditemukan sudah menyatakan hasilnya: kemampuan mengetik naik, tetapi [tidak ada perbedaan berarti antara software drill dan game](https://doi.org/10.1007/978-3-642-03364-3_19) (2009). Isi makalahnya tidak bisa dibuka. **[Lemah]** Di satu SD Indonesia, 32 murid kelas 4 naik dari [12,66 ke 15,00 WPM](https://e-journal.hamzanwadi.ac.id/index.php/edc/article/download/24586/5494/171543) dengan Typing.com, tetapi tanpa kelompok pembanding. **[Lemah]** Keunggulan yang mungkin dimiliki game adalah membuat orang mau berlatih lebih sering, dan itu harus diukur sendiri. **[Penilaian]**

**Durasi.** Dalam penelitian 1978 pada pekerja pos, latihan [satu jam sekali sehari paling efisien](https://gwern.net/doc/psychology/spaced-repetition/1978-baddeley.pdf) per jam latihan, sedangkan dua kali dua jam paling buruk. **[Kuat, tetapi lama dan pesertanya dewasa]** Ini mendukung latihan yang tersebar. Penelitian itu tidak membuktikan bahwa 10 menit adalah durasi terbaik. Run 5–10 menit tetap masuk akal untuk jam pelajaran. **[Penilaian]**

**Kecepatan.** Inilah temuan yang paling berdampak pada game:

| Kelompok | Rata-rata | Tempo jika memakai WPM ÷ 40 | Tempo di game sekarang |
|---|---|---|---|
| [Kelas 4 di AS, 2011](https://nces.ed.gov/nationsreportcard/pubs/writing/2015119.aspx) | ±12 WPM | 0,30 | 0,85 |
| [Kelas 8 di AS, 2011](https://nces.ed.gov/nationsreportcard/pubs/writing/2015119.aspx) | ±30 WPM | 0,75 | 0,85 |
| [Relawan online, rata-rata usia 24,5](https://userinterfaces.aalto.fi/136Mkeystrokes/resources/chi-18-analysis.pdf) | 51,6 WPM | 1,29 | 1,29 |

Pemain 12 WPM menghadapi musuh hampir tiga kali lebih cepat daripada yang dimaksud rumusnya. Bahkan 10% relawan online paling lambat berada di bawah sekitar 26 WPM. Angka kecepatannya **[Kuat]**, hitungan temponya **[Penilaian]**. Norma pelajar Indonesia belum ditemukan.

**Hukuman salah ketik.** Tidak ada penelitian yang menguji balasan instan dalam game mengetik. Bukti terdekatnya campuran:

- Umpan balik negatif [mempercepat belajar gerak](https://pubmed.ncbi.nlm.nih.gov/25706473/), sedangkan umpan balik positif membuat hasilnya lebih bertahan. **[Lemah: abstrak, tugas berbeda]**
- Pada tugas menekan urutan tombol, hukuman dan hadiah [tidak menghasilkan perbedaan](https://www.scapps.org/jems/index.php/1/article/view/2739). **[Lemah: abstrak]**
- Pesan gagal membuat orang kurang belajar, tetapi kerugian itu [tidak tampak pada satu tugas berbasis aturan](https://pubmed.ncbi.nlm.nih.gov/39235891/) ketika petunjuk singkat langsung menyusul. **[Lemah: abstrak]**

Artinya, balasan instan sah sebagai pilihan rasa bermain, tetapi jangan disebut metode belajar yang terbukti.

**Teknik sepuluh jari.** Pada 30 orang dewasa, pengetik sepuluh jari dan pengetik otodidak [hampir sama cepat](https://userinterfaces.aalto.fi/how-we-type/resources/HowWeType_CHI16.pdf). **[Kuat, sampel kecil]** Panduan jari sebaiknya menjadi bantuan, bukan syarat.

## Yang dipertahankan dan yang diubah di game

| Bagian | Putusan | Saran konkret |
|---|---|---|
| Pertarungan sebagai menu utama, rintangan sesekali | **Pertahankan** | Buat tiap musuh berbeda dalam **cara mengetik**: semut kata pendek, nyamuk bergerak, bos kalimat |
| Kursor diam, huruf benar menimpa yang salah | **Pertahankan** | Tampilkan tombol yang benar dan catat kesalahan pertama tiap huruf |
| Balasan instan saat salah ketik | **Pertahankan di mode Normal** | Tambah pilihan Pemula: aba-aba singkat yang bisa dibatalkan dengan huruf benar, atau tanpa kerusakan |
| Tempo 0,85–1,7 | **Ubah** | Turunkan batas Pemula ke sekitar 0,3; naikkan perlahan, turunkan lebih cepat; pertimbangkan akurasi |
| Kata makin panjang | **Perhalus** | Nilai juga huruf jarang dan imbuhan. "Makanan" kemungkinan lebih mudah daripada "voltase" |
| Rintangan busa (satu huruf, satu lompatan) | **Pertahankan** | Pakai untuk melatih huruf yang sering salah |
| Rintangan katup (kalimat saat air naik) | **Pertahankan** | Latihan kalimat dan spasi; uji waktunya dengan pemain lambat |
| XP dan jurus pamungkas | **Pertahankan** | Beri bonus untuk rekor pribadi dan pulih setelah salah |
| Checkpoint | **Pertahankan** | Jadikan titik berhenti alami |
| Tampilan | **Lengkapi** | Kata besar dan tidak bertumpuk; tanda salah tidak hanya warna; opsi mematikan guncangan dan kilatan |

Seluruh tabel ini adalah **[Penilaian]**, dengan dukungan aturan aksesibilitas [WCAG 2.2](https://www.w3.org/TR/WCAG22/) untuk warna, kilatan, dan gerakan.

**Mengapa balasan instan boleh tetap ada?** Dengan 5–8 HP per balasan dari 110 HP, pemain baru kalah setelah sekitar 14–22 salah ketik jika tidak ada serangan lain. Satu kesalahan tidak terlalu berat. Masalah muncul ketika pemula salah berulang kali **sambil** dikejar tempo yang terlalu cepat. Karena itu, perbaiki tempo dulu sebelum melunakkan balasan. **[Penilaian]**

**Kata Indonesia.** Hitungan dari [daftar kata subtitle](https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/id/id_50k.txt) menunjukkan a, n, i, k, dan u mencakup sekitar 52% huruf. Mulai dari kata seperti "ikan" dan "naik", lalu ajarkan imbuhan me-, ber-, -kan, dan -nya. Bahasa subtitle cenderung santai, jadi teks resmi bisa berbeda. **[Penilaian]**

## Pasar: bidik SMA/SMK dan dewasa muda dulu

Hambatan utamanya adalah komputer. Hanya [19,94% rumah tangga](https://databoks.katadata.co.id/teknologi-telekomunikasi/statistik/6a954106e3269/hanya-1994-rumah-tangga-di-indonesia-yang-punya-komputer-pada-2025) punya komputer pada 2025. Pemakaian komputer atau laptop oleh peserta didik [menurut data BPS](https://data.goodstats.id/statistic/persentase-penggunaan-perangkat-digital-peserta-didik-2025-8DuTx) naik tajam menurut jenjang:

| Jenjang | Memakai komputer/laptop | Saran |
|---|---|---|
| SD | 5,00% | Jangan jadi sasaran awal |
| SMP | 20,74% | Sasaran kedua, lewat lab sekolah |
| SMA/SMK | 34,40% | **Sasaran utama** |
| Perguruan tinggi | 64,24% | **Sasaran utama di luar sekolah** |

Angka itu **[Kuat]**, dibaca lewat media yang mengutip BPS. Sekolah pun terbatas: [47,9% sekolah yang disurvei](https://pskp.kemendikdasmen.go.id/file/kebijakan/1780527929_file.pdf) menyebut komputer untuk Koding dan KA tidak memadai, dengan perangkat tua dan dipakai bergantian. **[Kuat]** Mode grafis rendah dan mulai cepat lebih penting daripada tambahan efek 3D.

[Panduan Informatika 2025](https://repositori.kemendikdasmen.go.id/33634/1/32.%20Panduan%20Mata%20Pelajaran%20Informatika.pdf) yang dibaca tidak menyebut target kecepatan mengetik. **[Kuat]** Tawarkan game sebagai pendukung Informatika atau ekstrakurikuler, bukan pemenuh kurikulum.

**Jalur rilis yang disarankan:**

1. **Situs sendiri, gratis, data lokal.** Paling sederhana untuk privasi dan uji sekolah.
2. **itch.io** untuk mencari masukan.
3. **CrazyGames** jika performanya sudah aman. Build 26 MB masuk [batas unduhan awal 50 MB](https://docs.crazygames.com/requirements/technical/), tetapi game harus lancar di perangkat RAM 4 GB agar tidak dimatikan di ChromeOS. **[Kuat]**
4. **Steam** setelah isi cukup banyak. Harga normal game sejenis berkisar [Rp39 ribu–135 ribu](https://store.steampowered.com/api/storesearch/?term=typing&cc=id&l=english). **[Kuat]** Harga itu bukan bukti orang Indonesia mau membeli.

Poki kurang cocok karena [menyarankan total sekitar 8 MB](https://developers.poki.com/guide/web-engine), mementingkan layar sentuh, dan [meminta eksklusivitas web](https://developers.poki.com/guide/working-with-poki). **[Kuat]**

## Aturan Indonesia: data lokal meringankan, tidak membebaskan

**Bagian ini bukan nasihat hukum.** Ini bacaan orang awam atas aturan publik. Tanyakan ke Komdigi atau ahli hukum sebelum rilis umum yang menyasar anak.

| Aturan | Status per 24 Desember 2026 | Dampak ke game ini |
|---|---|---|
| [PP Tunas (PP 17/2025)](https://peraturan.bpk.go.id/Details/316698/pp-no-17-tahun-2025), perlindungan anak | Berlaku sejak 27 Maret 2025; masa penyesuaian paling lama 2 tahun | Mencakup produk yang mungkin dipakai anak di bawah 18 tahun. Pasal 9 meminta izin orang tua sebelum anak **memakai** produk, bukan hanya membuat akun |
| [Permen Komdigi 9/2026](https://peraturan.bpk.go.id/Details/346040/permenkomdigi-no-9-tahun-2026), aturan pelaksana | Berlaku sejak 6 Maret 2026 | Penilaian mandiri atas tujuh risiko, termasuk kekerasan dan kecanduan |
| [Pendaftaran PSE](https://peraturan.bpk.go.id/Details/203049/permenkominfo-no-5-tahun-2020), penyelenggara sistem elektronik | Berlaku | Game disebut jelas; daftar sebelum mulai dipakai pengguna |
| [IGRS](https://peraturan.bpk.go.id/Details/282034/permenkominfo-no-2-tahun-2024), rating usia game | Aturan berlaku, layanan rating [dilaporkan masih dihentikan sementara](https://teknologi.bisnis.com/read/20261203/101/2026692/komdigi-tegaskan-penarikan-asphalt-legends-tak-terkait-igrs-dan-pp-tunas) **[Lemah: belum diperiksa di sumber asli]** | Rating 3+ dan 7+ mensyaratkan tanpa kekerasan. Melawan serangga bisa berujung 13+ **[Penilaian]** |
| [PP 33/2026](https://pemerintahdigital.id/assets/resources/PP33_2026-PeraturanPelaksanaanUU27_2022_PerlindunganDataPribadi.pdf), pelaksana UU data pribadi | Berlaku mulai 16 Januari 2027 | Penting begitu ada akun: kenali pengguna anak dan verifikasi izin orang tua |

**Tanggal yang berbeda antar-sumber.** Sebagian berita menulis PP Tunas berlaku 28 Maret 2026. Teks resminya menyatakan berlaku saat diundangkan, 27 Maret 2025, dengan penyesuaian paling lama dua tahun. Laporan ini mengikuti teks resmi, sehingga batas penyesuaian jatuh sekitar 27 Maret 2027.

Tenggat penilaian mandiri juga bergeser: semula 6 Juni, lalu [30 Juni](https://katadata.co.id/digital/teknologi/6a41b63195bd7/17000-platform-digital-terancam-status-risiko-tinggi-akun-anak-bisa-dinonaktif), kemudian [akhir 2026](https://infopublik.id/kategori/pp-tunas/988959/komdigi-dorong-platform-digital-segera-lakukan-self-assessment-pp-tunas) menurut portal berita pemerintah pada 14 September. Tenggat itu tinggal beberapa hari. Belum jelas bagaimana penerapannya pada game yang baru akan rilis, jadi tanyakan lebih dulu.

Tidak ditemukan pengecualian untuk pengembang kecil di pasal yang dibaca. Cara paling ringan adalah tanpa akun, chat, iklan, dan pelacak. Portal game, SDK iklan, analitik, bahkan font dari server luar dapat mengirim data pengguna dan membatalkan klaim "hanya data lokal". **[Penilaian]**

## Jangan diklaim saat promosi

| Hindari | Alasan | Pengganti yang aman |
|---|---|---|
| "Terbukti lebih cepat mengajarkan mengetik" | Bukti yang ada tidak menunjukkan keunggulan format game | "Latihan mengetik dalam bentuk game aksi" |
| "Game mengetik pertama yang menghukum typo" | Typomon Hunter dan Final Sentence sudah melakukannya | "Setiap salah ketik dibalas musuh" |
| "Satu-satunya yang berbahasa Indonesia" | Monkeytype punya daftar kata Indonesia | "Kata Indonesia pilihan" |
| "Sesuai kurikulum" | Target mengetik tidak ditemukan di panduan yang dibaca | "Pendamping Informatika" |
| "Syarat lolos CPNS" | [Tidak ada tes kecepatan mengetik di SKD umum](https://typingtestgo.com/guides/panduan-mengetik-indonesia) menurut situs penjual tes **[Klaim]** | Jangan dipakai |
| "Aman untuk semua umur" | Belum ada rating atau penilaian risiko | Cantumkan usia minimum setelah dinilai |

Pelajaran dari game matematika Prodigy: pada 2021, [22 kelompok mengadu ke regulator AS](https://www.edweek.org/technology/popular-interactive-math-game-prodigy-is-target-of-complaint-to-federal-trade-commission/2021/02) soal ajakan berlangganan kepada anak dan klaim belajar yang dianggap tidak didukung bukti. Itu tuduhan; hasil akhirnya tidak ditemukan. **[Lemah: belum diperiksa di sumber asli]**

## Keputusan yang perlu diambil pemilik game

1. **Siapa pemain pertama?** Saran: SMA/SMK dan mahasiswa. Jika SD tetap dipilih, tempo dan kekerasan harus dirancang ulang.
2. **Seperti apa mode Pemula?** Saran: aba-aba singkat sebelum balasan, supaya identitas game tetap terasa.
3. **Apakah dungeon harian memakai tempo sama?** Saran: ya, dengan beberapa kelas kecepatan agar adil.
4. **Kapan membuat server?** Saran: hanya jika uji sekolah menunjukkan pemain kembali dan meminta peringkat.
5. **Gratis atau berbayar?** Saran: gratis selama uji coba; putuskan harga setelah ada data.

**Uji kecil yang paling berguna:** bandingkan balasan instan dengan balasan beraba-aba. Ukur tes ketik biasa pada hari 0, 14, dan 30, jumlah hari bermain, dan titik pemain berhenti. Skor dalam game saja tidak cukup karena pemain bisa hanya makin hafal gamenya. Jika pesertanya pelajar, urus izin sekolah dan orang tua dulu.

## Yang belum diketahui

- **Belajar:** tidak ditemukan penelitian tentang game aksi mengetik 3D, balasan typo, atau papan skor pada pelajar Indonesia.
- **Pasar:** tidak ada data tepercaya tentang kesediaan membayar atau contoh game mengetik Indonesia yang menghasilkan uang berarti.
- **Pesaing:** aturan typo di banyak game belum dicoba langsung. Mainkan Typomon Hunter dan Glyphica dulu.
- **Teknis:** performa di laptop lama belum diuji. Ini bisa mengubah seluruh rencana sekolah.
- **Hukum:** penerapan PP Tunas pada game tanpa akun buatan satu orang belum jelas.
- **Sumber:** beberapa makalah dan berita menolak dibuka. Temuan yang terdampak diberi label Lemah.
