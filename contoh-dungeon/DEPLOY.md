# Memasang di VPS lewat Dokploy

Situs statis: Vite membangun, nginx melayani. Tanpa database, tanpa variabel lingkungan. Container memakai sekitar 4 MB RAM.

## Isi repo
Repo harus berisi KEDUA folder, karena game meminjam kode dari `perabot-kombat-3d/src`:

    contoh-dungeon/
    perabot-kombat-3d/

`perabot-kombat-3d` punya `.git` sendiri. Kalau folder induk dijadikan repo begitu saja, git hanya mencatatnya sebagai tautan kosong dan build gagal di `COPY perabot-kombat-3d/src`. Putuskan dulu: jadikan submodule, atau salin isinya tanpa `.git`.

## Pengaturan Dokploy (Application)
| Kolom | Isi |
|---|---|
| Build Type | Dockerfile |
| Docker File | `contoh-dungeon/Dockerfile` |
| Docker Context Path | `.` |
| Domain, Container Port | `80`, HTTPS nyala |

Sudah dibuat di Dokploy: project `typewarrior-rpg`, app `typewarrior-web`, sumber `yusufardbill/typewarrior-rpg` branch `main`. Setiap push ke `main` memicu deploy otomatis. Aplikasi GitHub `dokploy-ucup` harus diberi akses ke repo itu.

Cek kesehatan sudah ada di Dockerfile (`/sehat`).

## Coba di komputer sendiri
Dari folder induk:

    docker build -f contoh-dungeon/Dockerfile -t typewarrior .
    docker run --rm -p 8080:80 typewarrior

## Cache
- `/assets/*` dan `/models/*.glb?v=hash`: disimpan browser satu tahun. Isi berubah berarti alamat berubah.
- HTML dan `/models/*.json`: browser selalu bertanya ulang, jadi rilis baru langsung terlihat.

## Mengubah model
Blender menulis ke `models-mentah/`; yang diunduh pemain adalah hasil kompresi di `public/models/`.

    blender -b --factory-startup -P blender/tokoh.py
    npm run kecilkan -- mugsy sendok     # tanpa nama = semua; ruangan sekitar 2 menit

Model yang punya `public/models/<nama>.json` diperlakukan sebagai ruangan (dipecah per petak, bagian yang tak terlihat dibuang).

## Mutu gambar
Otomatis menurut waktu frame. Paksa dengan `?mutu=tinggi`, `sedang`, `hemat`, atau `otomatis`.

## Papan skor (`papan-skor/`)
Aplikasi Node.js kecil + PostgreSQL. Game tetap bisa dimainkan kalau layanan ini mati.

| Kolom | Isi |
|---|---|
| Docker File | `papan-skor/Dockerfile`, Docker Context Path `.` |
| Environment | `DATABASE_URL` (alamat dalam jaringan Dokploy). Opsional: `HARI_PUTARAN` (bawaan 2), `REKOR_LAMA_SAMPAI` |
| Domain | Host sama dengan game, path `/api`, port `3000`, Strip Path mati |

Tabel dibuat sendiri saat pertama jalan. Dari terminal container:

    node server.js sembunyikan "Nama Pemain"   # atau tampilkan
    node server.js ditahan                     # hasil yang terlalu cepat, menunggu dicek
    node server.js sahkan <id>

Di komputer sendiri: jalankan server di port 5300, `npm run dev` meneruskan `/api` ke sana.
