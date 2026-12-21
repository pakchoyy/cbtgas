# ARCHITECTURE_PROPOSAL
Tahap 0 · usulan, **belum disetujui**. Setiap butir ditandai: CONFIRMED (pemilik sudah memutuskan), PROVISIONAL (default sementara), atau BLOCKED (menunggu masukan pemilik).

## 1. Prinsip
Pertahankan yang sehat, ganti hanya dengan alasan. Stack sekarang sehat: 106 tes lulus, CI jalan, deploy teruji. Prioritas desain: HP kelas menengah ke bawah, muatan kecil, server sebagai satu-satunya penentu hak akses, kunci, waktu, dan nilai.

## 2. Stack (PROVISIONAL, final setelah persetujuan Tahap 0)
| Lapisan | Pilihan | Alasan |
|---|---|---|
| Runtime | Cloudflare Workers + Hono + TypeScript (stack `tka-yuk/` yang ada) | Sudah berjalan; deploy sekali perintah; tanpa server |
| UI | Halaman HTML dari server + modul JS kecil per layar (tanpa framework SPA) | Muatan kecil di HP; seluruh repo sudah memakai pola ini. Titik keputusan: jika Tahap 2 terasa berat, pertimbangkan Preact (3 KB) hanya untuk layar belajar |
| Database | **D1 baru bernama `tka-yuk`**, terpisah dari `cbt-yuk` | Model data berbeda (keluarga, profil, tryout); migrasi dan rollback independen |
| Berkas/gambar | Aset statis terpisah, dimuat malas; tanpa base64 di rute (PRD §9) | Landing sekarang masih menyisipkan WebP base64 dalam kode: dipindah di Tahap 1 |
| Auth | Google OIDC lewat pustaka terpelihara (usulan `arctic`) + sesi **tersimpan di D1** (dapat dicabut) | PRD §9 melarang kripto buatan sendiri; sesi server memudahkan suspend dan keluar dari semua perangkat. **BLOCKED B03** untuk kredensial |
| Pembayaran | Antarmuka `PaymentProvider` + adaptor; sandbox dulu | **BLOCKED B02**; tidak ada checkout langsung sebelum disetujui |
| Tes | `node --test` seperti sekarang, folder `tka-yuk/test/`, skrip `npm run test:tka`, ditambahkan ke CI | Satu pipeline |

## 3. Yang dipakai ulang dari CBT Yuk dan yang tidak
Dipakai ulang (disalin sebagai kode, bukan dibagikan, sesuai pilihan B): data 180 butir sebagai **benih** konten, skoring `score.ts`, pola cookie/state OAuth, gaya uji aksesibilitas.
Tidak dipakai ulang: `tenant.ts` dan pembungkus D1 berbatas `school_id` (asumsi multi-sekolah); sesi 8 jam tanpa-state; skema `schools/users/students`.

## 4. Model data
Mengikuti `07_DATA_AKSES_DAN_API.md` apa adanya (users, user_roles, learner_profiles, guardian_links, classes, memberships, invites, content *_versions, attempts, responses, learning_events, skill_evidence, orders, payment_events, entitlements, admin_grants, threads, certificates, audit_logs). Dua penyesuaian:
- Butir latihan lama dimigrasi lewat skrip impor menjadi `item_versions` berstatus **DRAFT_REVIEW_REQUIRED**, dengan `skill`, `id` stabil, dan `reviewer` kosong; tidak ada yang terbit otomatis (A04).
- Otorisasi dilakukan di lapisan repositori (fungsi `canReadProfile(user, learner)` dsb.), diuji per matriks akses §7. Tidak ada RLS.
Migrasi: `tka-yuk/db/migrations/NNNN_*.sql`, berurutan, masing-masing dengan catatan rollback.

## 5. Penilaian, waktu, sinkronisasi
- Semua nilai dan penentuan benar/salah di server. Kunci tidak dikirim ke klien untuk butir tryout dan konten Pro. Untuk contoh gratis, kunci boleh dikirim **setelah** jawaban diperiksa (mode Latihan), bukan di payload awal.
- Tryout: `deadline` UTC dihitung server saat mulai; refresh tidak menambah waktu. Jawaban masuk antrean lokal, dikirim dalam kelompok dengan `expected_revision` + kunci idempotensi; konflik 409 ditanyakan ke pengguna. Aturan jawaban terlambat sesuai PRD (kontrol tinggi): hanya jawaban yang sudah di-ack server sebelum batas yang dinilai, dijelaskan **sebelum mulai**.
- Anggaran tulis D1: satu percobaan tryout 30 butir ≈ 1 baris `attempts` + ≤ 30 `responses` (upsert, bukan tiap ketukan) + 1 `learning_events` saat selesai; sinkron tiap 20 sampai 30 detik, bukan per ketukan.

## 6. Risiko kuota (penting)
Batas gratis D1 (100.000 baris tulis per hari) berlaku **per akun Cloudflare**, dan akun ini sudah mencapai 79% dan 87% pada hari ujian CBT Yuk. Database TKA Yuk tidak membawa kuota sendiri. **Syarat sebelum Tahap 3** (login dan simpan progres): akun di paket **Workers Paid** (US$5 per bulan), atau TKA Yuk dipindah ke akun terpisah. Tahap 1 dan 2 tidak menulis ke database, jadi aman.

## 7. Struktur folder usulan
```
tka-yuk/
  wrangler.toml          (preview workers.dev; domain produksi ditambah setelah disetujui)
  src/{index.ts, routes/, domain/, db/, content/, ui/}
  db/migrations/
  test/
  docs/                  (4 dokumen Tahap 0, diperbarui tiap tahap)
```
`src/latihan/*.ts` dipindah ke `src/content/seed/` pada Tahap 2.

## 8. Peta kebutuhan PRD ke tahap
| PRD | Tahap | Komponen | Data | Tes (acceptance) |
|---|---|---|---|---|
| F01 landing | 1 | `ui/landing` | - | A05, M01, M05 |
| F02 tamu | 2 | sesi tamu lokal | - | A01, L01 |
| F05 peta, F06 belajar, F07 Buku Ulanganku | 1 (tampilan) dan 2 (isi) | `ui/map`, `ui/mission` | missions, items (seed) | L01 sampai L03, M03 |
| F03 login, F04 profil | 3 | `auth/`, `profiles/` | users, learner_profiles, guardian_links | U01 sampai U03 |
| F08 tryout, F09 hasil | 4 | `attempts/`, `scoring/`, `recommend/` | attempts, responses, skill_evidence | T01 sampai T05, L04, L05 |
| F10 guru | 5 | `classes/` | classes, memberships, invites, assignments | U04 sampai U07 |
| F12 admin | 6 | `admin/`, `content/` | versions, audit_logs | A04, A02 |
| F13 Pro dan traktir | 7 | `payments/` | orders, payment_events, entitlements | P01 sampai P05 |
| F11 komunitas, F14 PDF, F15 sertifikat | 8 | `community/`, `export/`, `certs/` | threads, certificates | C01 sampai C03 |
| F16 AI OFF | semua | tidak ada kode AI; flag internal `false` | - | A03 |

## 9. Hal yang sengaja belum diputuskan
Provider pembayaran, domain produksi, email admin, kebijakan retensi/hapus akun, nama bab dan jumlah paket saat peluncuran. Lihat register di STATUS.md.
