// Sesi login TKA Yuk: token acak di cookie, hanya hash SHA-256 yang disimpan di D1 (dapat dicabut).
export const MASA_SESI = 30 * 86400_000, MASA_MAKS = 90 * 86400_000, JEDA_SENTUH = 3600_000;
export type Pengguna = { id: string; nama: string; email: string; status: string; peran: string[] };

const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
export const sha256 = async (s: string) => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
export const tokenAcak = () => { const a = new Uint8Array(32); crypto.getRandomValues(a); return btoa(String.fromCharCode(...a)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
export const idBaru = () => { const a = new Uint8Array(12); crypto.getRandomValues(a); return hex(a.buffer); };
// Token CSRF diturunkan dari token sesi (tidak bisa ditebak tanpa cookie HttpOnly).
export const csrfDari = (token: string) => sha256("csrf:" + token);

export async function buatSesi(db: D1Database, userId: string, perangkat: string, now: number): Promise<string> {
  const token = tokenAcak();
  await db.prepare("INSERT INTO sessions (token_hash, user_id, dibuat_pada, terakhir_dipakai, kedaluwarsa, perangkat) VALUES (?,?,?,?,?,?)")
    .bind(await sha256(token), userId, now, now, now + MASA_SESI, perangkat.slice(0, 120)).all();
  return token;
}
export async function bacaSesi(db: D1Database, token: string | undefined, now: number): Promise<Pengguna | null> {
  if (!token || token.length < 20 || token.length > 80) return null;
  const h = await sha256(token);
  const r = (await db.prepare("SELECT s.dibuat_pada, s.terakhir_dipakai, s.kedaluwarsa, u.id, u.nama, u.email, u.status FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ?").bind(h).all()).results[0] as
    | { dibuat_pada: number; terakhir_dipakai: number; kedaluwarsa: number; id: string; nama: string; email: string; status: string } | undefined;
  if (!r || r.status !== "aktif" || r.kedaluwarsa <= now || now - r.dibuat_pada > MASA_MAKS) return null;
  // Perpanjang paling banyak sekali per jam supaya tidak menulis tiap permintaan.
  if (now - r.terakhir_dipakai >= JEDA_SENTUH) await db.prepare("UPDATE sessions SET terakhir_dipakai = ?, kedaluwarsa = ? WHERE token_hash = ?").bind(now, Math.min(now + MASA_SESI, r.dibuat_pada + MASA_MAKS), h).all();
  const peran = (await db.prepare("SELECT peran FROM user_roles WHERE user_id = ?").bind(r.id).all()).results.map((x) => (x as { peran: string }).peran);
  return { id: r.id, nama: r.nama, email: r.email, status: r.status, peran };
}
export const cabutSesi = async (db: D1Database, token: string) => { await db.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(await sha256(token)).all(); };
export const cabutSemua = async (db: D1Database, userId: string) => { await db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(userId).all(); };

export type Identitas = { sub: string; email: string; nama: string };
export async function upsertPengguna(db: D1Database, i: Identitas, now: number): Promise<string> {
  const ada = (await db.prepare("SELECT id, status FROM users WHERE google_sub = ?").bind(i.sub).all()).results[0] as { id: string; status: string } | undefined;
  if (ada) {
    if (ada.status !== "aktif") throw new Error("akun-tidak-aktif");
    await db.prepare("UPDATE users SET terakhir_masuk = ?, nama = ?, email = ? WHERE id = ?").bind(now, i.nama.slice(0, 80), i.email.slice(0, 120), ada.id).all();
    return ada.id;
  }
  const id = idBaru();
  await db.batch([
    db.prepare("INSERT INTO users (id, google_sub, email, nama, dibuat_pada, terakhir_masuk) VALUES (?,?,?,?,?,?)").bind(id, i.sub, i.email.slice(0, 120), i.nama.slice(0, 80), now, now),
    db.prepare("INSERT INTO user_roles (user_id, peran) VALUES (?, 'wali')").bind(id),
  ]);
  return id;
}
