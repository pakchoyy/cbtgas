// Rute akun TKA Yuk. Semua rute menolak dengan ramah bila D1 belum terpasang (versi pratinjau saat ini).
import type { Context, Hono } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import type { Env } from "../env";
import { bacaSesi, buatSesi, cabutSemua, cabutSesi, csrfDari, idBaru, upsertPengguna, type Pengguna } from "../auth/sesi";
import { bersihkanProfilTerhapus, buatAnak, bolehBaca, daftarAnak, hapusAnak, periksaKiriman, simpanKiriman } from "./repo";
import { layarGoogleBelum, layarImpor, layarMasuk, layarProfil } from "./layar";
import { COOKIE_BUKU, bacaBuku } from "../app/buku";
import { MASA_SESI } from "../auth/sesi";

type C = Context<{ Bindings: Env }>;
const COOKIE_SESI = "sesi";
const aman = (c: C) => new URL(c.req.url).protocol === "https:";
export const temaCookie = (c: C) => getCookie(c, "tema") ?? "teal";

async function muat(c: C): Promise<{ db: D1Database; user: Pengguna | null; token?: string; csrf: string }> {
  const db = c.env.DB!; const token = getCookie(c, COOKIE_SESI);
  const user = await bacaSesi(db, token, Date.now());
  return { db, user, token, csrf: user && token ? await csrfDari(token) : "" };
}
// Tolak permintaan lintas asal dan token CSRF yang salah.
function asalSama(c: C): boolean { const o = c.req.header("origin"); return !o || o === new URL(c.req.url).origin; }
const tanpaDb = (c: C) => c.text("Akun belum diaktifkan", 503);
const ke = (c: C, url: string) => c.redirect(url, 302);

export function pasangAkun(app: Hono<{ Bindings: Env }>) {
  app.get("/masuk", (c) => c.html(layarMasuk(!!c.env.DB, c.env.DEV_LOGIN === "1"), 200, { "X-Robots-Tag": "noindex" }));
  app.get("/auth/google", (c) => c.html(layarGoogleBelum(), 501, { "X-Robots-Tag": "noindex" }));
  // Masuk uji coba: hanya bila DEV_LOGIN=1 (tidak pernah diatur di produksi); dipakai tes dan pengembangan lokal.
  app.post("/auth/dev", async (c) => {
    if (c.env.DEV_LOGIN !== "1" || !c.env.DB) return c.text("Tidak ditemukan", 404);
    if (!asalSama(c)) return c.text("Ditolak", 403);
    const f = await c.req.parseBody(); const nama = String(f.nama ?? "").trim().slice(0, 40) || "Wali uji";
    const now = Date.now(); let id: string;
    try { id = await upsertPengguna(c.env.DB, { sub: `dev:${nama.toLowerCase()}`, email: "dev@example.invalid", nama }, now); }
    catch (e) { if (e instanceof Error && e.message === "akun-tidak-aktif") return c.text("Akun ini sedang tidak aktif. Hubungi admin.", 403); throw e; }
    const token = await buatSesi(c.env.DB, id, c.req.header("user-agent") ?? "", now);
    setCookie(c, COOKIE_SESI, token, { path: "/", httpOnly: true, secure: aman(c), sameSite: "Lax", maxAge: MASA_SESI / 1000 });
    return ke(c, "/app/profil");
  });
  const keluar = (semua: boolean) => async (c: C) => {
    if (!c.env.DB) return tanpaDb(c);
    const m = await muat(c); const f = await c.req.parseBody();
    if (!asalSama(c) || !m.user || !m.token || f.csrf !== m.csrf) return c.text("Ditolak", 403);
    if (semua) await cabutSemua(m.db, m.user.id); else await cabutSesi(m.db, m.token);
    deleteCookie(c, COOKIE_SESI, { path: "/" });
    return ke(c, "/app/profil");
  };
  app.post("/keluar", keluar(false));
  app.post("/keluar/semua", keluar(true));

  app.get("/app/profil", async (c) => {
    const tema = temaCookie(c); const tamu = bacaBuku(getCookie(c, COOKIE_BUKU)).length;
    if (!c.env.DB) return c.html(layarProfil({ dbAktif: false, devLogin: false, pengguna: null, anak: [], csrf: "", tema, adaCatatanTamu: tamu }));
    const m = await muat(c);
    return c.html(layarProfil({ dbAktif: true, devLogin: c.env.DEV_LOGIN === "1", pengguna: m.user, anak: m.user ? await daftarAnak(m.db, m.user.id) : [], csrf: m.csrf, tema, adaCatatanTamu: tamu, pesan: c.req.query("p") === "penuh" ? "Sudah 5 profil. Hapus satu untuk menambah." : c.req.query("p") === "nama" ? "Nama panggilan belum sesuai (1 sampai 30 huruf)." : c.req.query("p") === "impor" ? "Catatan berhasil dipindahkan." : undefined }));
  });
  app.post("/app/anak", async (c) => {
    if (!c.env.DB) return tanpaDb(c);
    const m = await muat(c); const f = await c.req.parseBody();
    if (!asalSama(c) || !m.user || f.csrf !== m.csrf) return c.text("Ditolak", 403);
    const r = await buatAnak(m.db, m.user.id, String(f.nama ?? ""), String(f.avatar ?? "a1"), Date.now());
    return ke(c, r.ok ? "/app/profil" : `/app/profil?p=${r.alasan}`);
  });
  app.post("/app/anak/:id/hapus", async (c) => {
    if (!c.env.DB) return tanpaDb(c);
    const m = await muat(c); const f = await c.req.parseBody();
    if (!asalSama(c) || !m.user || f.csrf !== m.csrf) return c.text("Ditolak", 403);
    return (await hapusAnak(m.db, m.user.id, c.req.param("id"), Date.now())) ? ke(c, "/app/profil") : c.text("Tidak ditemukan", 404);
  });
  // Kiriman ringkasan progres dari klien (model lokal dulu). 202 + ditunda bila sakelar darurat mati.
  app.post("/app/progres", async (c) => {
    if (!c.env.DB) return c.json({ ok: false, alasan: "akun-belum-aktif" }, 503);
    const m = await muat(c);
    if (!asalSama(c) || !m.user || c.req.header("x-csrf") !== m.csrf) return c.json({ ok: false }, 403);
    if (c.env.SYNC_ENABLED === "0") return c.json({ ok: false, ditunda: true }, 202);
    let b: { anak?: string } & Record<string, unknown>;
    try { b = await c.req.json(); } catch { return c.json({ ok: false, alasan: "json" }, 400); }
    if (typeof b.anak !== "string" || !(await bolehBaca(m.db, m.user.id, b.anak))) return c.json({ ok: false }, 404);
    const p = periksaKiriman(b, Date.now()); if (!p.ok) return c.json({ ok: false, alasan: p.alasan }, 400);
    return c.json({ ok: true, ...(await simpanKiriman(m.db, b.anak, p.v, "langsung")) });
  });
  app.get("/app/impor-tamu", async (c) => {
    if (!c.env.DB) return tanpaDb(c);
    const m = await muat(c); const n = bacaBuku(getCookie(c, COOKIE_BUKU)).length;
    if (!m.user) return ke(c, "/masuk"); const anak = await daftarAnak(m.db, m.user.id);
    return n && anak.length ? c.html(layarImpor(anak, n, m.csrf)) : ke(c, "/app/profil");
  });
  app.post("/app/impor-tamu", async (c) => {
    if (!c.env.DB) return tanpaDb(c);
    const m = await muat(c); const f = await c.req.parseBody();
    if (!asalSama(c) || !m.user || f.csrf !== m.csrf) return c.text("Ditolak", 403);
    const anak = String(f.anak ?? ""); if (f.aksi !== "pindahkan" || !(await bolehBaca(m.db, m.user.id, anak))) return ke(c, "/app/profil");
    const buku = bacaBuku(getCookie(c, COOKIE_BUKU));
    const p = periksaKiriman({ catatan: buku.map((e) => ({ k: e.k, j: e.j, i: e.i, v: e.v, m: e.m, t: e.t })) }, Date.now());
    if (!p.ok) return ke(c, "/app/profil");
    await simpanKiriman(m.db, anak, p.v, "impor_tamu");
    await m.db.prepare("INSERT INTO audit_logs (id, user_id, aksi, detail, waktu) VALUES (?, ?, 'impor_tamu', ?, ?)").bind(idBaru(), m.user.id, `${buku.length} catatan`, Date.now()).all();
    deleteCookie(c, COOKIE_BUKU, { path: "/" });
    return ke(c, "/app/profil?p=impor");
  });
}
export { bersihkanProfilTerhapus };
