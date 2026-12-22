# IMPLEMENTATION_BACKLOG
Urutan mengikuti `03_TAHAP_PENGERJAAN.md`. Satu tahap sekali jalan; berhenti di tiap checkpoint untuk review pemilik. Tidak ada deploy ke domain produksi tanpa instruksi.

## Tahap 1: Visual (SELESAI, menunggu review pemilik)
Sasaran: enam layar responsif dengan data sintetis berlabel; tanpa auth, pembayaran, atau AI palsu.
- [x] 1.1 Token desain (`src/tokens.ts`): teal `#087570`, kuning `#FFC94D`; landing diselaraskan dari `#0F766E`. Kontras diuji otomatis (terang dan gelap)
- [x] 1.2 Kerangka aplikasi: bilah bawah (Petualangan, Latihan, Tryout, Profil), rel samping di layar lebar, tanpa login, tanpa JavaScript
- [x] 1.3 S01 Beranda anak · S02 Peta (+ tampilan daftar) · S03 Latihan · S04 Pembahasan · S05 Hasil · S06 Laporan guru, semua data sintetis, setiap layar berlabel "Contoh data". Tryout dan Profil berupa halaman "Belum dibuka"
- [x] 1.4 Diagram pecahan dari SVG, teks di HTML (berkas SVG paket tidak tersedia, digambar ulang)
- [x] 1.5 Klaim landing: "75 menit sama seperti TKA", "kisi-kisi resmi", dan nomor BSKAP diganti label "acuan latihan"
- [x] 1.6 Gambar base64 dipindah ke `public/img` (Workers Static Assets); `shots.ts` dihapus
- Bukti: `docs/tahap-1/` (lembar tangkapan layar 320/360/390/430/768/1280, `bukti-ukur.json`, skrip). Ringkasan di STATUS.md.

## Tahap 2: Belajar lengkap
- [ ] Impor dua misi seed (`MATH-FRAC-01`, `INDO-EVIDENCE-01`); butir berstatus DRAFT
- [ ] Alur materi, contoh, latihan bertingkat petunjuk, independent check (3 butir baru), hasil, tips
- [ ] Buku Ulanganku (lokal, berlabel demo); jejak "dibantu" vs mandiri
- [ ] Skrip impor 180 butir lama menjadi seed `item_versions` (belum terbit)
- Bukti: L01 sampai L04, A04 (semua butir punya kunci, pembahasan, skill).
- Butuh dari pemilik: **penelaah pendidik** untuk kedua misi.

## Tahap 3: Akun dan progres  *(syarat: Workers Paid, kredensial Google)*
- [ ] D1 `tka-yuk` + migrasi awal; Google OIDC; sesi tersimpan; peran; profil anak; mode pendamping
- [ ] Sinkron progres antarperangkat, impor tamu dengan konfirmasi
- Bukti: U01 sampai U03, U06. Blocker: B03, kuota (ARCHITECTURE §6).

## Tahap 4: Tryout
- [ ] Blueprint, timer server, simpan otomatis berkelompok, submit idempoten, hasil, rekomendasi berbasis aturan
- [ ] Stimulus bersama tidak terpecah saat acak; opsi kategori beridentitas stabil
- Bukti: T01 sampai T05, L04, L05. Butuh: blueprint tervalidasi dari dokumen primer (B05).

## Tahap 5: Guru
- [ ] Kelas, undangan, persetujuan, tugas gratis, laporan; kode anak buatan guru dan token penautan sekali pakai
- Bukti: U04 sampai U07.

## Tahap 6: Admin dan konten
- [ ] Draf, tinjau, terbit, versi; laporan dan regrade; pengaturan akses gratis; audit log
- Bukti: A02, A04; perubahan draf tidak mengubah percobaan lama.

## Tahap 7: Monetisasi  *(syarat: B02 diputuskan pemilik)*
- [ ] `PaymentProvider`, webhook terverifikasi, entitlement, hibah manual, traktir terpisah
- Bukti: P01 sampai P05. Tidak ada checkout langsung sebelum durasi, penerima, dan provider disepakati.

## Tahap 8: Komunitas, PDF, sertifikat
- [ ] Ruang bersama, balasan, laporan, moderasi; PDF soal dan pembahasan; sertifikat penyelesaian dan verifikasi QR minimal
- Bukti: C01 sampai C03.

## Tahap 9: Pilot dan rilis
- [ ] Isi telah ditelaah, performa terukur, latihan pemulihan cadangan, analitik; pilot dengan anak dan pendamping
- Bukti: daftar periksa rilis dan masalah yang diketahui; **persetujuan pemilik** sebelum deploy produksi.

## Keputusan yang dibutuhkan dari pemilik
| # | Keputusan | Dibutuhkan sebelum | Usulan |
|---|---|---|---|
| 1 | Setujui stack dan arsitektur | Tahap 1 | Lihat ARCHITECTURE_PROPOSAL |
| 2 | Verifikasi **durasi, nomor regulasi, skoring** dari dokumen primer, atau izinkan label "acuan latihan" | Tahap 1 (teks), 4 (simulator) | Pakai label netral dulu |
| 3 | Upgrade **Workers Paid** atau akun Cloudflare terpisah | Tahap 3 | Upgrade, US$5 per bulan |
| 4 | Email admin, OAuth client, domain produksi | Tahap 3 dan 6 | Simpan sebagai secret, bukan di repo |
| 5 | Provider pembayaran, merchant, kebijakan refund, penerima traktir | Tahap 7 | Putuskan setelah Tahap 4 |
| 6 | Penelaah pendidik untuk 2 misi dan 180 butir | Tahap 2 dan 9 | Guru dari grup diskusi |
| 7 | Jumlah bab/paket saat peluncuran dan pembagian gratis (D02) | Tahap 6 | Mulai dari yang sudah ada |
| 8 | Kebijakan privasi, retensi, hapus akun | Tahap 9 | Disusun pemilik |
