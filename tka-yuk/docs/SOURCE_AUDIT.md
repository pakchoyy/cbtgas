# SOURCE_AUDIT: audit sumber TKA Yuk
Tahap 0 · 21 Desember 2026. Hanya membaca dan mengukur; tidak ada kode produk yang diubah, tidak ada deploy.
Yang **diperiksa** ditandai ✔. Yang **diambil dari paket tanpa verifikasi** ditandai ◌.

## 1. Inventaris paket (17 berkas)
Dokumen 00 sampai 13, `PREVIEW_LAYAR.html`, `design-tokens.css`, `jelajah-tka-v3.html`. ✔ Semua terbaca. ✔ `jelajah-tka-v3.html` ada (897.585 byte).
◌ Dua WebP, `pecahan-perbandingan.svg`, `data/missions.seed.json`, `CHECKSUMS.json` dan ZIP tidak ikut terunggah ke sesi ini, jadi klaim di `13_VALIDASI_PAKET.md` tentang berkas itu **belum saya periksa**. `PREVIEW_LAYAR.html` terbaca sebagai teks, belum dirender di browser.

## 2. "Web aktif" tka-yuk.pulsachoy.workers.dev (blocker B01)
✔ Sumbernya **ada di repo ini**: folder `tka-yuk/`, commit `ba83b5c`, PR #15 (21 Des 2026). Isinya yang sebenarnya:
- Satu Worker (Hono + TypeScript), satu rute halaman `/`, ditambah `/img/*`, `/icon.svg`, `robots.txt`, `sitemap.xml`. Halaman depan statis berisi 6 paket, cara kerja, contoh pembahasan, FAQ.
- **Tidak ada** backend, database, login, pembayaran, atau penyimpanan. Tombol paket membuka `cbt-yuk.web.id/latihan/<id>` (mesin ujian masih di CBT Yuk).
- 6 paket (3 Matematika, 3 B. Indonesia) × 30 soal = 180 butir, dengan pembahasan. Disalin dari CBT Yuk sebagai berkas data TypeScript (`tka-yuk/src/latihan/*.ts`).
- 2 tes otomatis; semua tes repo: 106 lulus.
Jadi pernyataan di `10_AUDIT_JELAJAH_V3.md` ("source aktif tidak disertakan") sudah tidak berlaku: **B01 selesai**, tetapi tidak ada backend untuk diaudit.

## 3. Prototipe lama `jelajah-tka-v3.html`
Diukur ✔: 897.585 B, di antaranya ±886 KB adalah 2 gambar WebP base64; tanpa base64 hanya 11.668 B (CSS 3.795 B, JS 7.564 B).
| Temuan | Bukti |
|---|---|
| Satu berkas, tanpa jaringan | 0 `fetch`/`XMLHttpRequest`, 0 URL `http`, 0 pelacak |
| Progres di browser | `localStorage` kunci `jelajah3` (2 pemakaian) |
| Aman hanya untuk konten tepercaya | 3 `innerHTML`, 12 `onclick` inline |
| Tata letak rapuh | 53 pemakaian `cqw`, posisi peta persen |
| Gerak | 1 aturan `prefers-reduced-motion` |
| Konten | 2 mapel × 4 lokasi × 2 soal = **16 butir** (Bilangan, Pecahan, Geometri, Data; Makna Kata, Gagasan, Informasi, Amanat) |
| Kunci jawaban ada di klien | indeks jawaban benar ada di larik data di JS |
Temuan isi yang perlu ditinjau pendidik: lokasi **Danau Data** berisi soal *rata-rata* dan *modus*. ◌ Ringkasan kisi-kisi yang pernah diberikan pemilik menyebut Matematika SD TKA tidak memuat rata-rata; belum saya cocokkan dengan halaman resmi per butir. **Jangan dipakai ulang tanpa verifikasi.**
Kesimpulan audit lama terkonfirmasi: pertahankan hanya gagasan peta dan alur materi, latihan, hasil; tulis ulang materi dan visual.

## 4. Sumber resmi (blocker B05)
✔ Diambil 21 Des 2026, keempatnya HTTP 200 dan terbaca (paket mencatat gagal; kali ini berhasil):
- `https://pusmendik.kemendikdasmen.go.id/tka/` · `/tka/kerangka/sd/` · `?...mapel=matematika` · `?...mapel=bahasa-indonesia`
Yang **dinyatakan** halaman: dua mapel wajib SD (Matematika, Bahasa Indonesia); bentuk soal "Pilihan Ganda (PG)", "PGK Kategori", "PGK MCMA"; tiap kerangka memuat **30 butir** (hitungan dari tabel); B. Indonesia difokuskan pada membaca, teks informasi dan fiksi, 150 sampai 200 kata kecuali puisi; TKA tidak wajib dan tidak menentukan kelulusan.
Yang **tidak dinyatakan**: nomor regulasi/edisi, **durasi**, aturan penskoran, jadwal. Hanya cap tahun "2026" di kaki halaman.
Dampak: angka **75 menit** dan nomor **BSKAP 47/H/AN/2025** di materi kita berasal dari ringkasan kisi-kisi yang diberikan pemilik, bukan dari halaman resmi di atas. Verifikasi dokumen primer masih terbuka (lihat STATUS.md).

## 5. Kode CBT Yuk yang relevan (repo yang sama)
| Aset | Kondisi | Kecocokan dengan PRD |
|---|---|---|
| Mesin latihan layar penuh (`latihanPage` di `src/student.ts`) | berjalan, progres di `localStorage`, nilai dihitung **di browser** | Cocok untuk tamu/contoh. **Tidak** cocok untuk Pro/tryout: kunci ada di payload (PRD §9, A02) |
| Skoring `src/score.ts` | teruji; PG 1/0, PGK exact set, kategori semua-atau-nol | Sesuai default PRD §7 |
| 180 butir + pembahasan | punya `tag`, `why`, tidak punya ID stabil, versi, skill, reviewer, status | **Kurang** dari template konten 06 |
| Google OAuth + sesi (`src/auth.ts`) | cookie HMAC tanpa-state 8 jam, peran staf sekolah | Alur bisa ditiru; model **sekolah/staf bukan keluarga/profil anak** |
| Adaptor D1 + `tenant.ts` | semua query diberi batas `school_id` | **Tidak dipakai ulang**: TKA Yuk bukan multi-sekolah |
| PWA/CSS dasar, uji aksesibilitas | ada | Referensi saja |
Batas kuota ✔: peringatan Cloudflare menyebut **akun** memakai 79% dari 100.000 baris tulis per hari (CBT Yuk sendiri 87% pada 7 Des). Database baru di akun yang sama **ikut memakai kuota yang sama**.

## 6. Ketidaksesuaian dengan PRD yang sudah ada di kode
*Status Tahap 1: butir 1 dan 2 sudah diperbaiki; butir 3 (font) diganti font sistem. Lihat STATUS.md.*

1. Halaman depan menulis "75 menit, sama seperti TKA" dan "mengikuti kisi-kisi resmi": belum terverifikasi (butir 4). Usul: ubah jadi "mengikuti kisi-kisi" dan "75 menit (acuan latihan)" pada Tahap 1.
2. Warna: landing `#0F766E`, paket desain `#087570` (D04 PROVISIONAL); selaraskan di Tahap 1.
3. Font: landing memuat Google Fonts; PRD §5 meminta fallback sistem sampai lisensi dan beban dicek.
4. Belum ada "Pro", "komunitas", "sertifikat": sesuai, memang belum waktunya.
