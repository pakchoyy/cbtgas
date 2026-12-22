# Serah-terima sesi: fokus TKA Yuk
Untuk sesi baru yang hanya mengerjakan **TKA Yuk** (folder `tka-yuk/`). CBT Yuk (root repo) sudah live dan stabil; jangan diubah kecuali diminta.

## Siapa dan gaya kerja
Pemilik: Pak Choy (non-teknis, orang Indonesia). Jawab **bahasa Indonesia santai dan singkat**, jangan bahasa Inggris. Jangan pakai kata "gratis" di materi promosi/SEO. Kirim gambar lewat SendUserFile. Pekerjaan lama (tangkapan layar banyak halaman) jalankan di latar belakang, pemilik tidak suka lambat. Rahasia tidak pernah dicetak atau ditempel di chat.

## Aturan paket TKA Yuk (berlaku terus)
Kerjakan **satu tahap per giliran lalu berhenti untuk review pemilik**. Jangan deploy, jangan aktifkan pembayaran atau AI (AI **MATI**), jangan ubah situs live tanpa perintah eksplisit. Hak akses, kunci jawaban, dan penilaian selalu di server. Tidak boleh ada pengguna, ulasan, pembayaran, sertifikat, atau klaim "resmi" yang dikarang. Label yang disetujui: "acuan latihan" dan "Skor latihan" (bukan skor TKA resmi). Bukti pekerjaan dicatat di `tka-yuk/docs/STATUS.md`. Perintah pemilik mengalahkan paket.

## Posisi sekarang
- Repo `pakchoyy/cbtgas`. **Dorong hanya ke branch `claude/d1-migration-testing-4thsrp`**; ke `main` hanya bila pemilik memerintah. `main` berisi sampai PR #17 (Tahap 1 dan 2). Branch lebih maju: rancangan Tahap 3 dan kerangka akun (commit `b76eb9b`), **belum di-merge, belum di-deploy**.
- Tahap 0 sampai 2 selesai. Pratinjau Tahap 2 tayang di https://tka-yuk.pulsachoy.workers.dev (Worker `tka-yuk`). Domain `tka-yuk.web.id` **belum dihubungkan**.
- Tampilan: gaya "buku cerita" (krem `#FBF3E1`, teal `#087570`, kuning `#FFC94D`), tema warna teal/ungu/oranye/biru lewat cookie `tema`, peta bergambar `public/img/peta-matematika.webp`, tanpa font luar.
- Konten: 2 misi seed (`MATH-FRAC-01` Pulau Pecahan, `INDO-EVIDENCE-01` Rumah Bukti), semua butir berstatus **DRAFT** (belum ditelaah pendidik). 180 butir lama ada di `seed/butir-lama.json`, juga DRAFT.
- Tahap 3 sebagian (kerangka, diuji dengan D1 palsu): migrasi `db/migrations/0001_akun.sql` + `.down.sql`, sesi (hash token), profil anak maksimal 5 per wali, `POST /app/progres` (lokal dulu lalu kirim ringkasan; sakelar `SYNC_ENABLED=0`), impor catatan tamu atas konfirmasi, CSRF. `/auth/google` sengaja 501. `/auth/dev` hanya bila `DEV_LOGIN=1`.
- Tes: `npm test` dari root, **138 lulus**; `npx tsc --noEmit` bersih. Jalankan lokal: `cd tka-yuk && npx wrangler dev --local --port 8788 --ip 127.0.0.1`. Deploy pratinjau (hanya bila diminta): `cd tka-yuk && npx wrangler deploy`.

## Keputusan pemilik
Progres disimpan di perangkat dulu, ke server hanya ringkasan. Satu wali maksimal 5 profil anak. Akun Cloudflare **sama** dengan CBT Yuk, tapi database **terpisah** (`tka-yuk`). Peta Bahasa Indonesia, misi baru, login Google, dan domain **ditunda** oleh pemilik. Rincian: `tka-yuk/docs/TAHAP3_RANCANGAN.md`, `ARCHITECTURE_PROPOSAL.md`.

## Penghambat sekarang: token Cloudflare
- Pemilik membuat token baru khusus TKA (nama `tka-yuk`) dan menyimpannya lewat formulir aman untuk host `api.cloudflare.com`. Proxy menyuntikkannya otomatis; untuk wrangler set `CLOUDFLARE_API_TOKEN=proxy-injected`. Akun: `06f0042be39265a3d1b673dbc66fa08d`.
- Status terakhir: `GET /user/tokens/verify` = aktif, tapi **semua endpoint akun** (Workers, D1) menjawab "Authentication error 10000". Setelah pemilik menambah izin D1 Edit, Workers yang tadinya jalan ikut gagal: dugaan, **Account Resources** ikut berubah saat disimpan.
- Perlu dari pemilik: token harus punya **Account → Workers Scripts: Edit** dan **Account → D1: Edit**, dengan Account Resources = akun di atas; atau buat ulang dari template "Edit Cloudflare Workers" + D1 Edit lalu kirim ulang lewat `request_credential`. Cek ulang dengan `curl https://api.cloudflare.com/client/v4/accounts/<id>/d1/database` (tanpa header; proxy yang mengisi).
- Token lama sesi (`bgy`, berakhiran 93c9) sempat dipakai deploy CBT Yuk; tidak dipakai lagi selama kredensial baru terpasang.

## Langkah berikutnya, berurutan
1. Selesaikan token; buat D1 `tka-yuk` (`wrangler d1 create`), bind di `tka-yuk/wrangler.toml`, jalankan migrasi (remote), jangan lewat jalur yang menyentuh database `cbt-yuk`.
2. Tulis klien JS penyimpanan lokal (IndexedDB) + pengiriman ringkasan ke `/app/progres`.
3. Layar akun (profil, impor tamu) diaudit browser seperti layar lain (lebar 320 sampai 1280, terang dan gelap, axe).
4. Setelah itu baru login Google (butuh Client ID dan Secret dari pemilik) dan kebijakan privasi.
5. Penelaah pendidik untuk semua butir DRAFT (cari dari grup guru). Tahap 4 dan seterusnya (tryout bertimer, guru, admin, pembayaran) menyusul; lihat peta kebutuhan di `ARCHITECTURE_PROPOSAL.md` §8.
