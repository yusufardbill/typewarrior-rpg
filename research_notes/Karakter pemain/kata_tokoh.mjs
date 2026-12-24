// Data riset [USULAN]: kata Kipli dan Pulen. Bukan kode game.
const k=s=>s.split(',').map(x=>x.trim());
export const KIPLI={
 hembus:k('angin, tiup, kibas, sejuk, usir, libas, buyar, cepat, embus, gusur, yuk, hempas'),
 geleng:k('menampar, berputar, geleng, dorongan, tepiskan, jatuhkan, lemparkan, usir debu, singkirkan, kibaskan'),
 sapu:k('sapu bersih, angin kencang, debu melayang, putaran penuh, hembusan kuat, gulung semua, jendela terbuka, lantai licin, tombol ketiga, menyapu lawan'),
 semilir:k('napas lega, rebahan, istirahat, santai dulu, adem banget, duduk dulu, minum es, jeda dulu, pelan saja, buka jendela'),
 ulti:k('angin ribut menyapu semua, tombol tiga ditekan habis, baling baling berputar gila, debu setahun beterbangan, jemuran tetangga ikut terbang, kalender dinding ikut lepas, pusaran angin masuk dapur, gorden rumah sampai lepas')};
export const PULEN={
 centong:k('ketok, centong, nasi, matang, beras, pulen, aduk, lauk, hangat, gosong, sendok, tumpah'),
 uap:k('uap mengepul, sembur panas, air mendidih, tutup bergetar, asap putih, panas sekali, nasi mendidih, ledakan kecil, buih meluap, jangan dekat'),
 seruduk:k('banting sekuat tenaga, dorong pakai perut, guling sampai menabrak, lompat lalu tindih, hantam dengan centong, jatuhkan badan besar, menggelinding cepat sekali, seruduk tanpa rem, tabrak sampai mental, perut besar beraksi'),
 tutup:k('tutup rapat, kunci tutupnya, jaga hangat, lindungi nasi, perut keras, simpan panas, berlindung, rapatkan lagi, aman di dalam, mode hangat'),
 ulti:k('nasi matang meledak sekarang, hujan nasi panas satu dapur, tutup panci terbang tinggi, uap putih memenuhi ruangan, bunyi klik tanda bahaya, satu kampung kenyang semua, kerak gosong ikut melayang, lauknya menyusul belakangan')};
