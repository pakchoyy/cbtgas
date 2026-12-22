# STATUS TKA Yuk

**Stage:** 1 (Visual). Selesai, menunggu review visual pemilik. **Belum di-deploy** (aturan paket: tidak deploy tanpa perintah).

**Completed:**
- 1.1 Token desain di `src/tokens.ts` (teal `#087570`, kuning `#FFC94D`, tiga radius, mode terang dan gelap). Landing diselaraskan dari `#0F766E`
- 1.2 Kerangka aplikasi tanpa login dan tanpa JavaScript: bilah bawah di HP (Petualangan, Latihan, Tryout, Profil), rel samping di layar ≥900px, area aman perangkat berponi
- 1.3 Enam layar dengan data sintetis, semuanya berstrip "Contoh data": S01 Beranda anak, S02 Peta (+ tampilan Daftar), S03 Latihan, S04 Pembahasan, S05 Hasil, S06 Laporan guru. Tryout dan Profil hanya halaman "Belum dibuka"; `/app/indeks` mendaftar semua layar untuk review
- 1.4 Diagram pecahan sebagai SVG (teks angka di HTML, SVG hanya menggambar bagian pita)
- 1.5 Klaim landing dengan label "acuan latihan": "75 menit sama seperti TKA", "kisi-kisi resmi", dan nomor BSKAP dihapus atau diganti; aturan skor "semua pilihan harus tepat" kini diberi label "aturan skor latihan, bukan aturan skor resmi TKA"
- 1.6 Gambar base64 dipindah ke `public/img/` (Workers Static Assets), `src/shots.ts` dihapus
- Tambahan yang searah PRD §5: Google Fonts dihapus (font sistem), layar `/app/*` hanya tampil di alamat pratinjau (404 di `tka-yuk.web.id` kecuali `APP_PREVIEW=1`), selalu `noindex`, `Disallow` di robots, tidak masuk sitemap

**Files changed:**
- Baru: `src/tokens.ts`, `src/util.ts`, `src/landing.ts` (dipindah dari `index.ts`), `src/app/{data,pita,layout,screens}.ts`, `public/img/tka-gambar.webp`, `public/_headers`, `docs/tahap-1/*`
- Diubah: `src/index.ts` (rute saja), `wrangler.toml` (`[assets]`), `test/tka-yuk.test.ts`, `docs/IMPLEMENTATION_BACKLOG.md`, `docs/SOURCE_AUDIT.md`
- Dihapus: `src/shots.ts` (164 KB base64), dua tangkapan layar yang tidak dirujuk (`tka-kategori`, `tka-nilai`)

**Checks actually run + results:**
- `npx tsc --noEmit`: lulus. `npm test`: **119 lulus, 0 gagal** (15 tes TKA Yuk, tadinya 2). Tes mencakup: gerbang pratinjau, label "Contoh data" di 12 rute, satu `h1`, tanpa `<script>`, tanpa sumber luar, bilah bawah (4 tab, satu `aria-current`), S04 (benar, salah, kosong, nilai tidak sah), radio S03, peta vs daftar, hitungan sesi dan kelas contoh dengan aritmetika terpisah, SVG pita, tidak ada blob base64 di `src/`, kontras 13 pasangan token (terang dan gelap)
- Uji mutasi: token `--pri` dirusak jadi `#67C4BE` → dua tes gagal; dikembalikan
- Browser (Chromium, 11 halaman × 6 lebar × terang/gelap = **132 kombinasi**): tanpa geser samping, tanpa teks <12px (terkecil 12,5px), label bilah bawah tidak terpotong di 320px, node peta tidak bertumpuk, konten terakhir tidak tertutup bilah, **semua target sentuh ≥44px**, **axe-core (WCAG 2.0/2.1/2.2 A dan AA + best-practice): 0 pelanggaran**
- Yang ditemukan lalu diperbaiki: strip "Contoh data" di luar landmark; label "Kunci" dan teks putih pada lingkaran hijau kurang kontras (mode gelap); tautan "Semua layar" 20px; tabel siswa menyempit di desktop; tombol "Semua layar" tidak sejajar; jarak daftar langkah; tautan merek landing 34px; judul footer landing loncat h2→h4
- Keyboard (S03): urutan Tab lewati-ke-isi → merek → Semua layar → radio (satu grup = satu perhentian) → petunjuk → Periksa → 4 tab; semua punya garis fokus ≥2px; panah memilih radio; Enter membuka petunjuk dan mengirim; kirim tanpa memilih ditahan; tautan "Lewati ke isi" memindahkan fokus ke `main`
- Reduced motion: normal 2 animasi berjalan dan transisi 0,15 dtk; `reduce` → 0 animasi, 0 transisi
- Performa (Slow 4G, CPU 4× lebih lambat, server lokal): **LCP 236–552 ms** (maks di landing, laptop), **CLS 0 di semua halaman**, TBT maks 47 ms. HTML layar aplikasi 13,5–19,4 KB (gzip 4,1–4,9 KB), 1 permintaan per layar, tanpa JS, tanpa font luar
- INP: tidak ada JavaScript. Satu-satunya interaksi di halaman adalah S03 (radio, petunjuk); perkiraan dengan CPU 4×: interaksi terlama **72–88 ms** (batas baik 200 ms). Ini perkiraan, bukan INP lapangan
- Bundel Worker (`wrangler deploy --dry-run`): **441,9 KiB (gzip 199,1) → 312,9 KiB (gzip 85,1)**, ditambah gambar 34 KiB sebagai aset terpisah

**Not tested:**
- Perangkat nyata (iPhone, Android), pembaca layar (VoiceOver, TalkBack, NVDA): hanya diperiksa otomatis (axe) dan lewat keyboard di Chromium
- Firefox dan Safari belum dijalankan. Pilihan jawaban memakai `:has()`; ada cadangan `@supports` yang menampilkan radio asli di peramban tanpa `:has()`, tetapi cadangan itu hanya diuji sebagai teks CSS, belum di peramban lama
- Lighthouse belum dijalankan; LCP/CLS di atas diukur sendiri lewat PerformanceObserver
- Ukuran dari tepi Cloudflare (belum deploy); alamat pratinjau `tka-yuk.pulsachoy.workers.dev` **masih menayangkan versi lama** (sebelum Tahap 1)
- `PREVIEW_LAYAR.html` dan `design-tokens.css` dari paket **tidak ada di kontainer**: warna utama dan aksen dari backlog, nilai lain (netral, radius, status) adalah pilihan saya (PROVISIONAL). Layar dirancang dari PRD dan backlog, jadi belum dibandingkan dengan tampilan yang Anda bayangkan
- Sumber resmi Pusmendik tidak diperiksa ulang di Tahap 1; durasi, nomor regulasi, dan aturan skor masih tanpa sumber primer (karena itu label "acuan latihan")

**Pending owner decisions (CONFIRMED / PROVISIONAL / BLOCKED):**
- CONFIRMED: label "acuan latihan" untuk durasi dan jumlah soal per paket (perintah pemilik, Tahap 1)
- PROVISIONAL: warna netral dan radius selain teal/kuning; font sistem sampai lisensi font dicek; nama lima lokasi peta (hanya dua misi bersifat nyata: `MATH-FRAC-01`, `INDO-EVIDENCE-01`); ambang contoh 60 dan 80; nama tab bilah bawah (mengikuti backlog)
- BLOCKED (tidak berubah): B02 pembayaran, B03 kredensial dan admin, B05 verifikasi primer durasi dan skoring, B06 jumlah bab; Workers Paid sebelum Tahap 3
- Butuh dari pemilik sebelum Tahap 2: penelaah pendidik untuk dua misi seed

**Known risks:**
1. Layar dibangun tanpa `PREVIEW_LAYAR.html`; bisa berbeda dari rancangan yang dimaksud
2. Landing masih mengarahkan tombol paket ke `cbt-yuk.web.id/latihan/...`; halaman itu (milik CBT Yuk, tidak diubah) masih menulis "BSKAP 47/H/AN/2025" dan "75 menit seperti TKA"
3. Kuota tulis D1 per akun Cloudflare (lihat ARCHITECTURE_PROPOSAL §6); Tahap 1 tidak menulis ke database
4. `public/_headers` menyimpan gambar 7 hari tanpa hash nama berkas; mengganti gambar bisa tertunda sampai 7 hari
5. 180 butir lama belum ditelaah pendidik; butir contoh S03/S04 berstatus DRAFT

**Next stage prompt:**
> Lanjut Tahap 2 saja (Belajar lengkap: impor dua misi seed `MATH-FRAC-01` dan `INDO-EVIDENCE-01` berstatus DRAFT, alur materi, contoh, latihan bertingkat petunjuk, independent check, hasil, tips, Buku Ulanganku lokal berlabel demo). Berhenti untuk review. Keputusan saya: [penelaah pendidik: …] [koreksi desain Tahap 1: …]


## Revisi visual Tahap 1: gaya buku cerita (menggantikan neo-brutalism)
Atas pilihan pemilik setelah melihat pratinjau 9 gaya dan ilustrasi peta buatannya. Token, CSS aplikasi, dan CSS landing ditulis ulang: kertas krem, kartu lembut berbayangan hangat, tombol teal "berlantai", jawaban terpilih kuning hangat, skor sebagai medali. Tanpa gradien sebagai gaya (hanya bayangan), tanpa kaca/glow, font sistem.
- **Peta Matematika bergambar:** `public/img/peta-matematika.webp` (640x799, 110 KB, dari ilustrasi pemilik; tulisan bawaan gambar dihapus dengan inpainting, label dan tautan dibuat dari HTML). Empat lokasi: Kampung Bilangan, Pulau Pecahan (berjalan), Gunung Geometri, Danau Data. Nama lokasi lain (Rumah Bukti, Menara Cerita) hanya di tampilan daftar. Misi contoh sekarang bernama Pulau Pecahan.
- **Tema warna utama:** Teal (bawaan), Ungu, Oranye, Biru. Dipilih di Profil, disimpan lewat cookie `tema` (tanpa JavaScript), diterapkan sebagai `data-tema` pada `<html>`. Kontras tiap tema dites di terang dan gelap. Landing tetap teal (di-cache publik).
- **Pemeriksaan:** 120 tes lolos; audit 132 kombinasi (11 halaman x 6 lebar x 2 mode) 0 masalah; axe 0 pelanggaran; target sentuh >= 44px.
- **Perlu diketahui:** hak pakai gambar (bila dibuat dengan AI) belum dikonfirmasi; gambar final sebaiknya dibuat tanpa tulisan dan dengan gaya seragam untuk semua lokasi. Peta Bahasa Indonesia belum ada. Belum dideploy, main tidak disentuh.

**Pratinjau:** dideploy ke https://tka-yuk.pulsachoy.workers.dev (versi 2d9a0ae3), atas perintah pemilik. Domain tka-yuk.web.id belum dihubungkan.


## Tahap 2: Belajar lengkap (selesai, menunggu review)
**Selesai:**
- Dua misi seed dengan kode paket desain: `MATH-FRAC-01` (Pulau Pecahan) dan `INDO-EVIDENCE-01` (Rumah Bukti, dengan teks bacaan). Semua butir berstatus **DRAFT, belum ditelaah pendidik**. File: `src/app/konten.ts`.
- Alur per misi, server-render tanpa JavaScript: ringkasan, materi, contoh dikerjakan, latihan 4 butir dengan petunjuk bertingkat (petunjuk 1, petunjuk 2, langkah), cek mandiri 3 butir baru tanpa petunjuk, hasil (skor latihan, per keterampilan, saran diulang dengan aturan sederhana di bawah 60%, tips). File: `src/app/misi.ts`, rute di `src/index.ts`.
- Jejak "mandiri" vs "dibantu" per butir (parameter `h`), dicatat di **Buku Ulanganku** (`/app/buku`): cookie di perangkat, tanpa akun, berlabel demo, bisa dihapus. File: `src/app/buku.ts`.
- Kunci jawaban hanya dipakai di server: halaman soal tidak memuat kunci, pembahasan, atau petunjuk tingkat berikutnya (dites).
- Skrip impor 180 butir lama menjadi seed berstatus DRAFT: `scripts/impor-butir-lama.ts` -> `seed/butir-lama.json` (90 Matematika, 90 Bahasa Indonesia; semua punya kunci, pembahasan, elemen, level). Tidak menulis ke database.
- Peta, beranda, dan daftar lokasi kini menautkan ke misi nyata.

**Pemeriksaan:** tsc bersih; 127 tes lolos (7 baru: kelengkapan konten, tanpa JS dan tanpa kebocoran kunci, petunjuk bertahap, periksa jawaban dan cookie, hitungan hasil, tautan peta, seed 180 butir); audit 264 kombinasi (24 halaman x 6 lebar x 2 mode): 0 masalah, axe 0 pelanggaran, target sentuh >= 44px.

**Belum / perlu diketahui:**
- **Penelaah pendidik belum ada**: seluruh butir (6 latihan, 6 cek mandiri, 180 butir lama) masih DRAFT. Jangan diterbitkan sebagai konten resmi sebelum ditelaah.
- Buku Ulanganku di cookie (maks 30 catatan): hanya di satu perangkat, hilang bila data situs dihapus. Sinkron antarperangkat menunggu Tahap 3.
- Tidak ada penghitung waktu, akun, atau skor TKA di tahap ini. Hanya "skor latihan".
- Belum dideploy; main tidak disentuh. Pratinjau workers.dev masih versi Tahap 1.
- Belum diuji di perangkat nyata atau pembaca layar.

**Next stage prompt:**
> Lanjut Tahap 3 saja (Akun dan progres: D1 `tka-yuk` + migrasi, Google OIDC, sesi, peran, profil anak, sinkron progres). Syarat: Workers Paid aktif dan kredensial Google tersedia. Berhenti untuk review. Keputusan saya: [penelaah pendidik: …] [Workers Paid: …] [koreksi Tahap 2: …]

**Rancangan Tahap 3:** lihat `tka-yuk/docs/TAHAP3_RANCANGAN.md` (skema, alur login, anggaran tulis, syarat dari pemilik).

## Tahap 3 (sebagian): kerangka akun, belum aktif
Dikerjakan tanpa database sungguhan; semua diuji dengan D1 palsu (`test/tka-fake-d1.ts`, node:sqlite) dari berkas migrasi yang sama.
- Ada: migrasi `db/migrations/0001_akun.sql` + `.down.sql` (dites naik dan turun); sesi (hanya hash SHA-256 token disimpan, cookie HttpOnly, perpanjang paling sekali per jam); repositori profil anak (maksimal 5 per wali, atomik, dites dengan 8 permintaan bersamaan); kiriman ringkasan `POST /app/progres` (idempoten, langkah hanya maju, skor terbaru, validasi ketat, sakelar `SYNC_ENABLED=0`); impor catatan tamu atas konfirmasi; keluar dan keluar dari semua perangkat; hapus profil (30 hari lalu dibersihkan permanen); CSRF + cek Origin di semua POST.
- Belum ada: login Google (`/auth/google` menjawab 501 "belum diaktifkan"), D1 `tka-yuk` (belum dibuat dan belum di-bind di `wrangler.toml`), klien JavaScript penyimpanan lokal dan pengiriman ringkasan, kebijakan privasi. Tanpa binding DB, semua rute akun menjawab ramah (503 atau pesan "Akun belum aktif"), jadi pratinjau yang sekarang tayang tidak berubah perilakunya.
- `/auth/dev` (masuk uji coba) hanya hidup bila `DEV_LOGIN=1`; tidak boleh pernah diatur di produksi.
- Temuan: token Cloudflare yang tersedia di sesi ini ditolak API D1 (`Authentication error 10000` pada `wrangler d1 list`): izin **D1 Edit** belum ada pada token itu.
- Tes: 138 lulus (11 tes akun baru). Belum di-deploy.
