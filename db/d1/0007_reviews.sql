-- Ulasan guru: tampil langsung di beranda, pengelola bisa menyembunyikan/menghapus di /owner.
-- Jalankan sekali: npx wrangler d1 execute cbt-yuk --remote --file db/d1/0007_reviews.sql
CREATE TABLE reviews (
  id          text PRIMARY KEY DEFAULT (lower(hex(randomblob(8)))),
  school_id   text REFERENCES schools(id) ON DELETE CASCADE,   -- NULL = ulasan awal yang dipasang pengelola
  user_id     text REFERENCES users(id) ON DELETE SET NULL,
  exam_id     text REFERENCES exams(id) ON DELETE SET NULL,
  author      text NOT NULL,             -- nama yang tampil, mis. "Pak Sudarno"
  context     text NOT NULL DEFAULT '',  -- keterangan kecil, mis. nama sekolah / ujian
  rating      integer NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  body        text NOT NULL CHECK (length(body) BETWEEN 5 AND 400),
  hidden      integer NOT NULL DEFAULT 0 CHECK (hidden IN (0,1)),
  created_at  text NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE UNIQUE INDEX reviews_user_exam ON reviews (user_id, exam_id) WHERE exam_id IS NOT NULL;
CREATE INDEX reviews_public ON reviews (hidden, created_at);
INSERT INTO reviews (author, context, body, created_at) VALUES
  ('Pak Sudarno', 'Asesmen Sumatif Akhir Semester Ganjil', 'Alhamdulillah, lancar. Terima kasih sudah memfasilitasi kami.', '2026-12-02T00:00:04Z'),
  ('Pak Wandy', 'ASAS Ganjil, 13 mapel', 'Hari ke-5 ASAS Ganjil. Alhamdulillah berjalan lancar.', '2026-12-02T00:00:03Z'),
  ('Bahja Anwarz', 'SAS Bahasa Indonesia, kelas 5', 'Alhamdulillah lancar. Terima kasih kepada pihak yang sudah memfasilitasi, semoga segala urusannya dipermudah.', '2026-12-02T00:00:02Z'),
  ('Pak Sudarno', 'Hari pertama ujian', 'Lapor, alhamdulillah, hari ini lancar.', '2026-12-02T00:00:01Z'),
  ('Indah', 'SMA Negeri 1 Magelang', 'Tidak ada kendala, Pak. Sudah bagus.', '2026-12-02T00:00:06Z'),
  ('Perdana', 'SDN Kratonan Surakarta · Try Out PSAS PAI kelas 3', 'Alhamdulillah selama dipakai aman, Pak.', '2026-12-02T00:00:05Z');
