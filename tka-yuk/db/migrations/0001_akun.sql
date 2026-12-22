-- TKA Yuk Tahap 3: akun, sesi, profil anak, progres. Lihat docs/TAHAP3_RANCANGAN.md. Rollback: 0001_akun.down.sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  google_sub TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  nama TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'aktif' CHECK (status IN ('aktif','ditangguhkan','dihapus')),
  dibuat_pada INTEGER NOT NULL,
  terakhir_masuk INTEGER NOT NULL
);
CREATE TABLE user_roles (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  peran TEXT NOT NULL CHECK (peran IN ('wali','guru','admin')),
  PRIMARY KEY (user_id, peran)
);
CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  dibuat_pada INTEGER NOT NULL,
  terakhir_dipakai INTEGER NOT NULL,
  kedaluwarsa INTEGER NOT NULL,
  perangkat TEXT
);
CREATE INDEX sessions_user ON sessions(user_id);
CREATE TABLE learner_profiles (
  id TEXT PRIMARY KEY,
  nama_panggilan TEXT NOT NULL CHECK (length(nama_panggilan) BETWEEN 1 AND 30),
  jenjang TEXT NOT NULL DEFAULT 'SD6',
  avatar TEXT NOT NULL DEFAULT 'a1',
  tema TEXT NOT NULL DEFAULT 'teal',
  dibuat_pada INTEGER NOT NULL,
  dihapus_pada INTEGER
);
CREATE TABLE guardian_links (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  learner_id TEXT NOT NULL REFERENCES learner_profiles(id) ON DELETE CASCADE,
  hubungan TEXT NOT NULL DEFAULT 'wali',
  PRIMARY KEY (user_id, learner_id)
);
CREATE TABLE mission_progress (
  learner_id TEXT NOT NULL REFERENCES learner_profiles(id) ON DELETE CASCADE,
  misi TEXT NOT NULL,
  langkah TEXT NOT NULL CHECK (langkah IN ('materi','contoh','latihan','cek','selesai')),
  skor_cek INTEGER,
  diperbarui INTEGER NOT NULL,
  PRIMARY KEY (learner_id, misi)
);
CREATE TABLE notebook_entries (
  id TEXT PRIMARY KEY,
  learner_id TEXT NOT NULL REFERENCES learner_profiles(id) ON DELETE CASCADE,
  misi TEXT NOT NULL,
  jenis TEXT NOT NULL CHECK (jenis IN ('L','C')),
  butir TEXT NOT NULL,
  nilai INTEGER NOT NULL,
  mode TEXT NOT NULL CHECK (mode IN ('m','d')),
  waktu INTEGER NOT NULL,
  asal TEXT NOT NULL DEFAULT 'langsung' CHECK (asal IN ('langsung','impor_tamu')),
  UNIQUE (learner_id, misi, jenis, butir, waktu)
);
CREATE INDEX notebook_learner ON notebook_entries(learner_id, waktu DESC);
CREATE TABLE audit_logs (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  aksi TEXT NOT NULL,
  detail TEXT,
  waktu INTEGER NOT NULL
);
