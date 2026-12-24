# Perabot Kombat 3D

Action RPG 3D (WASD) + duel mengetik. Satu level: Dapur Tengah Malam, 4 encounter. Vite + Vanilla JS + three. Tanpa framework UI, tanpa aset eksternal.

## Perintah
- `npm run dev`: main lokal. Di mode dev, `window.__pk` = `{ game, scene, audio }`.
- `npm test`: `node --test`, logika murni saja. `npm run build`: hasil di `dist/`.

## Arsitektur
- `src/data/`: karakter, bank kata, musuh, pickup. Data murni.
- `src/game/state.js`: FSM tunggal. Semua pindah state lewat `fsm.go()`.
- `src/game/typingEngine.js`, `combatEngine.js`: murni (tanpa DOM/Three). Waktu dan RNG dikirim dari luar.
- `combatEngine` menulis ke `combat.events`; `gameController.#show()` menerjemahkannya ke suara, partikel, angka. Aturan baru: ubah engine + tes dulu, lalu tampilannya.
- `src/scene/shared.js`: cache geometri + `Rig` (pose, hit-flash, jalan) untuk pemain dan musuh.
- `src/ui/hud.js`: semua DOM.

## Invariants
- Empat teks di satu hand selalu berbeda huruf pertama. Tiap slot punya minimal 6 huruf awal; panjang mengikuti `SLOT_RULES`; hanya `a-z` dan spasi tunggal.
- Typo memblokir penyelesaian. Backspace sampai habis atau Esc melepas lock, tapi tidak menghapus typo dari akurasi.
- WPM memakai `game.now()` (performance.now() dikurangi waktu jeda), mulai di ketikan pertama.
- `tickCombat` hanya jalan di state COMBAT. PAUSED dan tab tersembunyi membekukan timer, WPM dan audio.
- Combo hanya memengaruhi skor, bukan damage.
- Tidak ada `new THREE.*` di jalur per frame: pakai scratch di atas modul. Partikel: satu InstancedMesh, 160 slot.
- Satu DirectionalLight berbayang (1024, frustum -19..19). PointLight tanpa bayangan. Tanpa post-processing, `transmission`, atau envMap.
- Ketikan hanya mengubah class satu `<span>` + `transform` caret. Animasi UI hanya transform/opacity.
- Audio: sfx + bgm -> master -> compressor. Noise buffer dibuat hanya di `#makeNoise()`. `play*()` harus no-op tanpa context. Setiap source di-`stop()` dan diputus di `onended`. BGM dijadwalkan dengan lookahead `setInterval`, bukan rAF.
- Karakter/musuh baru perlu entri di: data, `BUILD` + `MOVES` + `FX` (model), dan `SIGNATURES`/`ENEMY_SIGNATURES` (audio).

## Keputusan yang tidak ada di spesifikasi
- Teks contoh `uap` (3 huruf) dan `santai sejenak` (14) di luar batas slot, jadi diganti.
- Overheat menambah damage memakai stack sebelum serangan itu. Recoil Cangkir tidak bisa membunuh. Shield maksimal 100.
