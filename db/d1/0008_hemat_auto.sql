-- Mode hemat otomatis: menyala sendiri bila peserta ujian >= 300 siswa, kecuali admin memilih 'Mati'.
-- Jalankan sekali: npx wrangler d1 execute cbt-yuk --remote --file db/d1/0008_hemat_auto.sql
ALTER TABLE exams ADD COLUMN hemat_auto integer NOT NULL DEFAULT 1 CHECK (hemat_auto IN (0,1));
