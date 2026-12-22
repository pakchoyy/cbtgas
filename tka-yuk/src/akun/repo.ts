// Repositori akun TKA Yuk. Setiap fungsi baca/tulis profil anak memeriksa hak wali (tanpa RLS).
import { idBaru } from "../auth/sesi";
import { MISI } from "../app/konten";

export const MAKS_ANAK = 5, MAKS_CATATAN = 60, JEDA_HAPUS_PERMANEN = 30 * 86400_000;
export const AVATAR = ["a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8"] as const;
export const LANGKAH = ["materi", "contoh", "latihan", "cek", "selesai"] as const;
export type Anak = { id: string; nama_panggilan: string; avatar: string; tema: string; dibuat_pada: number };

export async function daftarAnak(db: D1Database, userId: string): Promise<Anak[]> {
  return (await db.prepare("SELECT l.id, l.nama_panggilan, l.avatar, l.tema, l.dibuat_pada FROM guardian_links g JOIN learner_profiles l ON l.id = g.learner_id WHERE g.user_id = ? AND l.dihapus_pada IS NULL ORDER BY l.dibuat_pada").bind(userId).all()).results as Anak[];
}
export async function bolehBaca(db: D1Database, userId: string, learnerId: string): Promise<boolean> {
  return (await db.prepare("SELECT 1 AS ok FROM guardian_links g JOIN learner_profiles l ON l.id = g.learner_id WHERE g.user_id = ? AND g.learner_id = ? AND l.dihapus_pada IS NULL").bind(userId, learnerId).all()).results.length > 0;
}
// Atomik: batas MAKS_ANAK diperiksa di dalam INSERT yang sama, jadi permintaan bersamaan tidak bisa melewatinya.
export async function buatAnak(db: D1Database, userId: string, nama: string, avatar: string, now: number): Promise<{ ok: true; id: string } | { ok: false; alasan: "nama" | "penuh" }> {
  const n = nama.normalize("NFC").replace(/\s+/g, " ").trim();
  if (n.length < 1 || n.length > 30 || /[<>&"]/.test(n)) return { ok: false, alasan: "nama" };
  const av = (AVATAR as readonly string[]).includes(avatar) ? avatar : "a1";
  const id = idBaru();
  const [a] = await db.batch([
    db.prepare("INSERT INTO learner_profiles (id, nama_panggilan, avatar, dibuat_pada) SELECT ?,?,?,? WHERE (SELECT COUNT(*) FROM guardian_links g JOIN learner_profiles l ON l.id = g.learner_id WHERE g.user_id = ? AND l.dihapus_pada IS NULL) < ?").bind(id, n, av, now, userId, MAKS_ANAK),
    db.prepare("INSERT INTO guardian_links (user_id, learner_id) SELECT ?, id FROM learner_profiles WHERE id = ?").bind(userId, id),
  ]);
  return (a.meta as { changes?: number }).changes ? { ok: true, id } : { ok: false, alasan: "penuh" };
}
export async function hapusAnak(db: D1Database, userId: string, learnerId: string, now: number): Promise<boolean> {
  if (!(await bolehBaca(db, userId, learnerId))) return false;
  await db.batch([
    db.prepare("UPDATE learner_profiles SET dihapus_pada = ? WHERE id = ?").bind(now, learnerId),
    db.prepare("INSERT INTO audit_logs (id, user_id, aksi, detail, waktu) VALUES (?, ?, 'hapus_profil', ?, ?)").bind(idBaru(), userId, learnerId, now),
  ]);
  return true;
}
// Dipanggil terjadwal: hapus permanen profil yang sudah ditandai dihapus lebih dari 30 hari (cascade ke progres dan catatan).
export async function bersihkanProfilTerhapus(db: D1Database, now: number): Promise<number> {
  const r = await db.prepare("DELETE FROM learner_profiles WHERE dihapus_pada IS NOT NULL AND dihapus_pada < ?").bind(now - JEDA_HAPUS_PERMANEN).all();
  return (r.meta as { changes?: number }).changes ?? 0;
}

export type Kiriman = { misi?: Array<{ misi: string; langkah: string; skor_cek?: number | null; t: number }>; catatan?: Array<{ k: string; j: string; i: string; v: number; m: string; t: number }> };
const kodeMisi = new Set(MISI.map((m) => m.kode));
const int = (x: unknown, lo: number, hi: number): x is number => typeof x === "number" && Number.isInteger(x) && x >= lo && x <= hi;
export function periksaKiriman(k: unknown, now: number): { ok: true; v: Required<Kiriman> } | { ok: false; alasan: string } {
  if (!k || typeof k !== "object") return { ok: false, alasan: "bentuk" };
  const { misi = [], catatan = [] } = k as Kiriman;
  if (!Array.isArray(misi) || !Array.isArray(catatan) || misi.length > 10 || catatan.length > MAKS_CATATAN) return { ok: false, alasan: "terlalu-banyak" };
  const maks = now + 86400_000;
  for (const m of misi) if (!m || !kodeMisi.has(m.misi) || !(LANGKAH as readonly string[]).includes(m.langkah) || !int(m.t, 1, maks) || (m.skor_cek != null && !int(m.skor_cek, 0, 100))) return { ok: false, alasan: "misi" };
  for (const c of catatan) if (!c || !kodeMisi.has(c.k) || (c.j !== "L" && c.j !== "C") || typeof c.i !== "string" || c.i.length > 60 || !int(c.v, 0, 100) || (c.m !== "m" && c.m !== "d") || !int(c.t, 1, maks)) return { ok: false, alasan: "catatan" };
  return { ok: true, v: { misi, catatan } };
}
const URUT = "'materi,contoh,latihan,cek,selesai'";
// Idempoten: langkah hanya maju, skor cek mengikuti yang terbaru, catatan unik per (anak, misi, jenis, butir, waktu).
export async function simpanKiriman(db: D1Database, learnerId: string, k: Required<Kiriman>, asal: "langsung" | "impor_tamu"): Promise<{ catatanBaru: number }> {
  const st: D1PreparedStatement[] = [];
  for (const m of k.misi) st.push(db.prepare(`INSERT INTO mission_progress (learner_id, misi, langkah, skor_cek, diperbarui) VALUES (?,?,?,?,?)
    ON CONFLICT(learner_id, misi) DO UPDATE SET
      langkah = CASE WHEN instr(${URUT}, excluded.langkah) > instr(${URUT}, mission_progress.langkah) THEN excluded.langkah ELSE mission_progress.langkah END,
      skor_cek = CASE WHEN excluded.skor_cek IS NOT NULL AND excluded.diperbarui >= mission_progress.diperbarui THEN excluded.skor_cek ELSE mission_progress.skor_cek END,
      diperbarui = max(mission_progress.diperbarui, excluded.diperbarui)`).bind(learnerId, m.misi, m.langkah, m.skor_cek ?? null, m.t));
  const awal = st.length;
  for (const c of k.catatan) st.push(db.prepare("INSERT OR IGNORE INTO notebook_entries (id, learner_id, misi, jenis, butir, nilai, mode, waktu, asal) VALUES (?,?,?,?,?,?,?,?,?)").bind(idBaru(), learnerId, c.k, c.j, c.i, c.v, c.m, c.t, asal));
  if (!st.length) return { catatanBaru: 0 };
  const r = await db.batch(st);
  return { catatanBaru: r.slice(awal).reduce((a, x) => a + ((x.meta as { changes?: number }).changes ?? 0), 0) };
}
export async function catatanAnak(db: D1Database, learnerId: string, batas = 30) {
  return (await db.prepare("SELECT misi, jenis, butir, nilai, mode, waktu, asal FROM notebook_entries WHERE learner_id = ? ORDER BY waktu DESC LIMIT ?").bind(learnerId, batas).all()).results as Array<{ misi: string; jenis: string; butir: string; nilai: number; mode: string; waktu: number; asal: string }>;
}
export async function progresAnak(db: D1Database, learnerId: string) {
  return (await db.prepare("SELECT misi, langkah, skor_cek, diperbarui FROM mission_progress WHERE learner_id = ?").bind(learnerId).all()).results as Array<{ misi: string; langkah: string; skor_cek: number | null; diperbarui: number }>;
}
