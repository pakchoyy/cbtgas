# TAHAP 3 RANCANGAN: Akun dan progres
Status: **rancangan, belum dikerjakan.** Dikerjakan setelah syarat di §9 terpenuhi. Mengikuti `ARCHITECTURE_PROPOSAL.md` §2, §4, §5, §6. Semua nama tabel dan kolom di bawah adalah usulan (PROVISIONAL) sampai ditinjau.

## 1. Tujuan
Orang tua atau wali masuk dengan Google, membuat profil anak, dan progres (misi, jawaban latihan, Buku Ulanganku) tersimpan di server serta tampil sama di semua perangkat. Catatan tamu di cookie boleh dipindah ke akun setelah dikonfirmasi. Bukti: U01 sampai U03, U06.

**Bukan bagian Tahap 3:** tryout bertimer (Tahap 4), kelas guru (Tahap 5), panel admin (Tahap 6), pembayaran (Tahap 7). Tahap 1 dan 2 tetap bisa dipakai tanpa akun.

## 2. Keputusan desain
1. **Anak tidak punya akun Google sendiri.** Yang login adalah orang tua/wali. Anak dipilih sebagai "profil anak" di bawah akun itu (mode pendamping). Alasan: kelas 6 SD berusia sekitar 11 sampai 12 tahun, data anak harus seminimal mungkin.
2. **Data anak minimal:** nama panggilan (bukan nama lengkap), jenjang (kelas 6), dan avatar dari daftar tetap. Tanpa tanggal lahir, tanpa foto, tanpa sekolah.
3. **Login:** Google OIDC alur kode otorisasi dengan PKCE dan `state` + `nonce`; pustaka terpelihara (usulan `arctic`), tanpa kripto buatan sendiri.
4. **Sesi tersimpan di D1** supaya bisa dicabut: cookie hanya berisi token acak 32 byte; D1 menyimpan **hash SHA-256**-nya. Cookie `HttpOnly; Secure; SameSite=Lax; Path=/`. Masa berlaku 30 hari tanpa aktivitas, maksimal 90 hari.
5. **Otorisasi di lapisan repositori** (`canReadProfile(user, learner)` dan sejenisnya), tanpa RLS. Setiap fungsi baca/tulis menerima `user` dan memeriksa hak.
6. **Lokal dulu, kirim belakangan (keputusan pemilik).** Jawaban dan progres disimpan di perangkat (IndexedDB, cadangan localStorage) saat anak mengerjakan. Ke server hanya dikirim **ringkasan**: satu kali saat misi selesai, saat aplikasi ditutup (`visibilitychange`), atau paling cepat sekali per 5 menit bila ada perubahan. Tidak ada kiriman per jawaban. Kiriman gagal diulang saat ada sinyal; bila D1 menolak karena kuota, aplikasi tetap jalan dan menunda kirim ke hari berikutnya (tanpa error bagi anak).
7. **Sakelar darurat:** variabel `SYNC_ENABLED=0` mematikan semua penulisan progres ke D1 (aplikasi tetap berfungsi lokal). Dipakai bila kuota akun bersama dengan CBT Yuk menipis.
8. **Penyelesaian konflik sederhana:** per (anak, misi) server menyimpan langkah terjauh dan skor cek terbaru bertanda waktu; catatan Buku Ulanganku bersifat tambah-saja dengan id unik per catatan, jadi penggabungan dua perangkat tidak menimpa apa pun.

## 3. Skema (migrasi `db/migrations/0001_akun.sql`, draf)
```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,                -- ulid
  google_sub TEXT NOT NULL UNIQUE,    -- id Google yang stabil, bukan email
  email TEXT NOT NULL,                -- hanya untuk tampilan dan pemulihan
  nama TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'aktif' CHECK (status IN ('aktif','ditangguhkan','dihapus')),
  dibuat_pada INTEGER NOT NULL, terakhir_masuk INTEGER NOT NULL
);
CREATE TABLE user_roles (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  peran TEXT NOT NULL CHECK (peran IN ('wali','guru','admin')),
  PRIMARY KEY (user_id, peran)
);
CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  dibuat_pada INTEGER NOT NULL, terakhir_dipakai INTEGER NOT NULL, kedaluwarsa INTEGER NOT NULL,
  perangkat TEXT                      -- ringkasan agen pengguna, untuk daftar "perangkat masuk"
);
CREATE INDEX sessions_user ON sessions(user_id);
CREATE TABLE learner_profiles (
  id TEXT PRIMARY KEY,
  nama_panggilan TEXT NOT NULL CHECK (length(nama_panggilan) BETWEEN 1 AND 30),
  jenjang TEXT NOT NULL DEFAULT 'SD6',
  avatar TEXT NOT NULL DEFAULT 'a1',
  tema TEXT NOT NULL DEFAULT 'teal',
  dibuat_pada INTEGER NOT NULL, dihapus_pada INTEGER
);
CREATE TABLE guardian_links (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  learner_id TEXT NOT NULL REFERENCES learner_profiles(id) ON DELETE CASCADE,
  hubungan TEXT NOT NULL DEFAULT 'wali',
  PRIMARY KEY (user_id, learner_id)
);
CREATE TABLE mission_progress (          -- satu baris per anak per misi, di-upsert
  learner_id TEXT NOT NULL REFERENCES learner_profiles(id) ON DELETE CASCADE,
  misi TEXT NOT NULL,                    -- MATH-FRAC-01
  langkah TEXT NOT NULL,                 -- materi | contoh | latihan | cek | selesai
  skor_cek INTEGER, diperbarui INTEGER NOT NULL,
  PRIMARY KEY (learner_id, misi)
);
CREATE TABLE notebook_entries (          -- Buku Ulanganku di server
  id TEXT PRIMARY KEY,
  learner_id TEXT NOT NULL REFERENCES learner_profiles(id) ON DELETE CASCADE,
  misi TEXT NOT NULL, jenis TEXT NOT NULL CHECK (jenis IN ('L','C')),
  butir TEXT NOT NULL, nilai INTEGER NOT NULL, mode TEXT NOT NULL CHECK (mode IN ('m','d')),
  waktu INTEGER NOT NULL, asal TEXT NOT NULL DEFAULT 'langsung' CHECK (asal IN ('langsung','impor_tamu'))
);
CREATE INDEX notebook_learner ON notebook_entries(learner_id, waktu DESC);
CREATE TABLE audit_logs (                -- hanya peristiwa akun: masuk, keluar, hapus profil, impor tamu
  id TEXT PRIMARY KEY, user_id TEXT, aksi TEXT NOT NULL, detail TEXT, waktu INTEGER NOT NULL
);
```
Rollback: `0001_akun.down.sql` berisi `DROP TABLE` dalam urutan terbalik. Tabel isi konten (`item_versions` dan seterusnya) menyusul di Tahap 6; Tahap 3 memakai konten dari kode seperti sekarang.

## 4. Alur login
1. `GET /masuk`: tombol "Masuk dengan Google" (tautan, tanpa JavaScript).
2. `GET /auth/google`: buat `state`, `nonce`, dan `code_verifier`; simpan di cookie pendek (10 menit, `HttpOnly`); alihkan ke Google dengan `scope=openid email profile`.
3. `GET /auth/google/callback`: cocokkan `state`; tukar kode; verifikasi token ID (penerbit, audiens, `nonce`, kedaluwarsa); buat atau temukan `users` lewat `google_sub`; buat `sessions`; atur cookie; alihkan ke `/app`.
4. Keluar: `POST /keluar` menghapus baris sesi. "Keluar dari semua perangkat" menghapus semua baris `sessions` milik pengguna.
5. Alamat alih hanya jalur lokal (pola yang sama dengan `/tema/:nama`).
6. Akun `ditangguhkan` ditolak saat membuat sesi.

## 5. Rute dan hak akses
| Rute | Siapa | Catatan |
|---|---|---|
| `GET /masuk`, `/auth/google`, `/auth/google/callback` | publik | batasi laju per IP |
| `POST /keluar`, `POST /keluar/semua` | pengguna masuk | token CSRF |
| `GET /app/profil` | pengguna masuk | daftar profil anak, perangkat masuk |
| `POST /app/anak` (buat, maksimal 5 profil aktif per wali), `/app/anak/:id/ubah`, `/app/anak/:id/hapus` | wali tertaut | hapus = tandai `dihapus_pada`, hapus permanen setelah 30 hari |
| `POST /app/progres` | wali tertaut | hanya tulis bila berubah; satu panggilan membawa kumpulan perubahan |
| `GET /app/buku` | wali tertaut | membaca dari D1 bila masuk, cookie bila tamu |
| `POST /app/impor-tamu` | wali tertaut | lihat §6 |
Semua `POST` memakai token CSRF per sesi dan memeriksa `Origin`. Tamu tetap bisa mengerjakan misi dan memakai Buku Ulanganku cookie seperti sekarang.

Matriks akses yang dites: anak A tidak bisa dibaca wali anak B; pengguna keluar tidak bisa membaca apa pun; sesi kedaluwarsa atau dicabut ditolak; akun ditangguhkan ditolak; profil terhapus tidak muncul.

## 6. Impor catatan tamu
1. Setelah login, bila cookie `buku` berisi catatan, tampil layar konfirmasi: "Ada N catatan di perangkat ini. Pindahkan ke profil [pilih anak]?" dengan pilihan **Pindahkan**, **Jangan**, dan **Nanti**.
2. Hanya terjadi bila wali memilih. Tidak otomatis.
3. Catatan dimasukkan dengan `asal='impor_tamu'` dalam satu `batch` (satu transaksi), lalu cookie dikosongkan. Impor ulang dicegah oleh kunci unik (`learner_id`, `misi`, `butir`, `waktu`).
4. Maksimal 30 catatan (batas cookie), jadi satu impor paling banyak 30 baris tulis.

## 7. Anggaran tulis dan risiko kuota
| Peristiwa | Baris tulis |
|---|---|
| Login pertama | 2 sampai 3 (`users`, `user_roles`, `sessions`) |
| Login berikutnya | 1 sampai 2 (`sessions`, `users.terakhir_masuk`) |
| Satu misi selesai (model lokal dulu: 1 kiriman ringkasan) | 1 (`mission_progress`) + catatan baru dalam satu `batch` (sekitar 5 sampai 8 baris `notebook_entries`) |
| Impor tamu | maksimal 30 |
Catatan: `notebook_entries` bisa dibuat per misi (satu baris berisi ringkasan JSON) alih-alih per butir, sehingga satu misi menulis **2 sampai 3 baris**. Usulan yang dipilih: satu baris per misi per kiriman, rinci per butir disimpan di kolom `ringkasan` (JSON). Anak yang menyelesaikan 2 misi sehari menulis sekitar 4 sampai 6 baris. Seribu anak aktif per hari sekitar 4.000 sampai 6.000 baris, yaitu 4 sampai 6% kuota gratis 100.000. Akun Cloudflare **boleh sama dengan CBT Yuk** (keputusan pemilik) dengan syarat sakelar darurat §2 butir 7 ada dan kuota dipantau. Workers Paid tetap pilihan bila pemakaian tumbuh. Pembaruan `terakhir_dipakai` pada sesi dibatasi maksimal sekali per jam per sesi.

## 8. Rencana pengerjaan dan tes
Urutan: (1) migrasi dan repositori + tes akses; (2) alur login dengan penyedia palsu untuk tes; (3) profil anak; (4) progres dan Buku Ulanganku di server; (5) impor tamu; (6) halaman keluar, perangkat, hapus profil.
Tes otomatis: kiriman ringkasan idempoten dan menolak data lama; sakelar `SYNC_ENABLED=0` tidak menulis apa pun; kuota habis tidak membuat anak melihat error; matriks akses; sesi dicabut/kedaluwarsa; `state` dan `nonce` salah ditolak; CSRF; alihan terbuka ditolak; impor tamu idempoten; anggaran tulis (hitung baris per alur); tidak ada rahasia atau token di HTML atau log. Audit tampilan: semua layar baru lewat skrip audit yang sama (lebar 320 sampai 1280, terang dan gelap, axe).
Bukti penerimaan: U01 (masuk dan keluar), U02 (profil anak), U03 (progres sama di dua perangkat), U06 (hapus profil dan data).

## 9. Syarat sebelum mulai (dari pemilik)
- [ ] Token API pada akun Cloudflare yang sama dengan CBT Yuk (keputusan pemilik), dengan izin Workers dan D1 Edit. Workers Paid opsional.
- [ ] Klien OAuth Google (Client ID dan Secret) dengan redirect URI `https://tka-yuk.web.id/auth/google/callback`.
- [ ] Domain `tka-yuk.web.id` aktif (zona DNS) di akun Cloudflare tersebut.
- [ ] Kebijakan privasi singkat yang menyebut data anak minimal dan hak hapus (B: Tahap 9, tetapi layar persetujuan di §4 sebaiknya menautkan draf).
- [x] Keputusan pemilik: satu wali boleh punya **maksimal 5 profil anak** (profil yang sudah dihapus tidak dihitung). Batas diperiksa di server saat `POST /app/anak` dan dites.

## 10. Risiko
1. Data anak: ditekan dengan data minimal dan hapus permanen 30 hari; perlu kebijakan privasi sebelum tayang publik.
2. Kredensial Google tidak boleh masuk repo atau log; disimpan sebagai rahasia Worker.
3. Cookie `buku` tamu dan data server bisa berbeda: ditangani lewat konfirmasi impor, bukan penggabungan otomatis.
4. Konten masih DRAFT: progres hanya mencatat, tidak menyatakan apa pun sebagai skor resmi.
