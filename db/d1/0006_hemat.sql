-- Mode hemat per ujian: jawaban dikirim berkelompok tiap ~45 detik, sinyal online tiap ~100 detik, layar pengawas refresh tiap 20 detik.
-- Jalankan sekali: npx wrangler d1 execute cbt-yuk --remote --file db/d1/0006_hemat.sql
ALTER TABLE exams ADD COLUMN hemat integer NOT NULL DEFAULT 0 CHECK (hemat IN (0,1));
