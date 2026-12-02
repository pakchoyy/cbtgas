-- Versi isi soal per ujian: soal diperbaiki guru saat ujian berjalan -> layar siswa memperbarui sendiri.
-- Jalankan sekali: npx wrangler d1 execute cbt-yuk --remote --file db/d1/0005_content_rev.sql
ALTER TABLE exams ADD COLUMN content_rev integer NOT NULL DEFAULT 0;
