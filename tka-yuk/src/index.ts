// tka-yuk.web.id: Worker terpisah dari CBT Yuk (cbt-yuk.web.id).
// Halaman depan (landing) + layar rancangan Tahap 1 di /app/* (data sintetis, hanya untuk alamat pratinjau).
// Gambar ada di public/img (Workers Static Assets), bukan di dalam kode.
import { Hono, type Context, type MiddlewareHandler } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { TEMA } from "./tokens";
import { landingPage } from "./landing";
import { SITE, CBT } from "./util";
import { belumDibuka, indeks, s01, s02, s03, s04, s05, s06 } from "./app/screens";
import { misiByKode } from "./app/konten";
import { bukuUlanganku, hitungCek, misiAwal, misiCek, misiContoh, misiHasil, misiLatihan, misiMateri, misiPeriksa } from "./app/misi";
import { COOKIE_BUKU, bacaBuku, tambahCatatan, tulisBuku } from "./app/buku";

type Env = { SITE_URL?: string; LATIHAN_BASE?: string; APP_PREVIEW?: string };
export const app = new Hono<{ Bindings: Env }>();

const canonicalHost = (e: Env) => new URL(e.SITE_URL ?? SITE).host;
const isPreview = (host: string, e: Env) => host !== canonicalHost(e);
const noindexIfPreview = (host: string, e: Env): Record<string, string> => (isPreview(host, e) ? { "X-Robots-Tag": "noindex" } : {});

app.get("/", (c) => {
  const host = new URL(c.req.url).host;
  return c.html(landingPage(c.env.SITE_URL ?? SITE, c.env.LATIHAN_BASE ?? CBT, isPreview(host, c.env) || c.env.APP_PREVIEW === "1"), 200, { "Cache-Control": "public, max-age=300", ...noindexIfPreview(host, c.env) });
});

// Layar rancangan berisi data buatan: hanya tampil di alamat pratinjau (atau bila APP_PREVIEW=1), selalu noindex.
const gate: MiddlewareHandler<{ Bindings: Env }> = async (c, next) => {
  const host = new URL(c.req.url).host;
  const env = c.env ?? {};
  if (!isPreview(host, env) && env.APP_PREVIEW !== "1") return c.text("Tidak ditemukan", 404);
  await next();
  c.header("X-Robots-Tag", "noindex, nofollow");
  c.header("Cache-Control", "private, max-age=60");
  // Tema warna pilihan pengguna (cookie): disisipkan sebagai atribut data-tema pada <html>, tanpa JavaScript.
  const tema = temaDipilih(c);
  if (tema !== "teal" && (c.res.headers.get("content-type") ?? "").includes("text/html")) {
    const html = (await c.res.text()).replace('<html lang="id">', `<html lang="id" data-tema="${tema}">`);
    c.res = new Response(html, c.res);
  }
};
const temaDipilih = (c: { req: { raw: Request } }): string => {
  const v = getCookie(c as never, "tema");
  return v && Object.prototype.hasOwnProperty.call(TEMA, v) ? v : "teal";
};
app.get("/tema/:nama", (c) => {
  const n = c.req.param("nama");
  if (!Object.prototype.hasOwnProperty.call(TEMA, n)) return c.text("Tema tidak dikenal", 404);
  setCookie(c, "tema", n, { path: "/", maxAge: 31536000, sameSite: "Lax", secure: new URL(c.req.url).protocol === "https:" });
  const k = c.req.query("kembali") ?? "/app/profil";
  return c.redirect(k.startsWith("/") && !k.startsWith("//") && !k.includes("\\") ? k : "/app/profil", 302);
});
app.use("/app", gate);
app.use("/app/*", gate);
app.get("/app", (c) => c.html(s01()));
app.get("/app/indeks", (c) => c.html(indeks()));
app.get("/app/peta", (c) => c.html(s02(c.req.query("lihat") === "daftar")));
app.get("/app/latihan", (c) => c.html(s03()));
app.get("/app/pembahasan", (c) => {
  const v = c.req.query("pilih");
  return c.html(s04(v !== undefined && /^\d$/.test(v) ? Number(v) : null));
});
app.get("/app/hasil", (c) => c.html(s05()));
app.get("/app/guru", (c) => c.html(s06()));

// ---- Tahap 2: alur belajar satu misi (tanpa JavaScript; kunci dipakai di server) ----
const int = (v: string | undefined, min: number, max: number): number | null => { if (v === undefined || !/^\d{1,3}$/.test(v)) return null; const n = Number(v); return n >= min && n <= max ? n : null; };
const simpan = (c: Context, e: Parameters<typeof tambahCatatan>[1]) => {
  const lama = bacaBuku(getCookie(c, COOKIE_BUKU));
  setCookie(c, COOKIE_BUKU, tulisBuku(tambahCatatan(lama, e)), { path: "/", maxAge: 31536000, sameSite: "Lax", secure: new URL(c.req.url).protocol === "https:" });
};
app.get("/app/misi/:kode", (c) => { const m = misiByKode(c.req.param("kode")); return m ? c.html(misiAwal(m)) : c.redirect("/app/peta", 302); });
app.get("/app/misi/:kode/materi", (c) => { const m = misiByKode(c.req.param("kode")); return m ? c.html(misiMateri(m)) : c.redirect("/app/peta", 302); });
app.get("/app/misi/:kode/contoh", (c) => { const m = misiByKode(c.req.param("kode")); return m ? c.html(misiContoh(m)) : c.redirect("/app/peta", 302); });
app.get("/app/misi/:kode/latihan/:n", (c) => {
  const m = misiByKode(c.req.param("kode")); if (!m) return c.redirect("/app/peta", 302);
  const n = int(c.req.param("n"), 1, m.latihan.length); if (n === null) return c.redirect(`/app/misi/${m.kode}/latihan/1`, 302);
  return c.html(misiLatihan(m, n, int(c.req.query("h"), 0, 3) ?? 0));
});
app.get("/app/misi/:kode/latihan/:n/periksa", (c) => {
  const m = misiByKode(c.req.param("kode")); if (!m) return c.redirect("/app/peta", 302);
  const n = int(c.req.param("n"), 1, m.latihan.length); if (n === null) return c.redirect(`/app/misi/${m.kode}/latihan/1`, 302);
  const b = m.latihan[n - 1], pilih = int(c.req.query("pilih"), 0, b.opts.length - 1), h = int(c.req.query("h"), 0, 3) ?? 0;
  if (pilih === null) return c.redirect(`/app/misi/${m.kode}/latihan/${n}?h=${h}`, 302);
  simpan(c, { t: Date.now(), k: m.kode, j: "L", i: b.id, v: pilih === b.ans ? 1 : 0, m: h === 0 ? "m" : "d" });
  return c.html(misiPeriksa(m, n, pilih, h));
});
app.get("/app/misi/:kode/cek", (c) => { const m = misiByKode(c.req.param("kode")); return m ? c.html(misiCek(m)) : c.redirect("/app/peta", 302); });
app.get("/app/misi/:kode/hasil", (c) => {
  const m = misiByKode(c.req.param("kode")); if (!m) return c.redirect("/app/peta", 302);
  const jawab = m.cek.map((b, i) => int(c.req.query(`a${i + 1}`), 0, b.opts.length - 1));
  if (jawab.some((x) => x === null)) return c.redirect(`/app/misi/${m.kode}/cek`, 302);
  const h = hitungCek(m, jawab as number[]);
  simpan(c, { t: Date.now(), k: m.kode, j: "C", i: `${m.kode}-C`, v: h.skor, m: "m" });
  return c.html(misiHasil(m, h));
});
app.get("/app/buku", (c) => c.html(bukuUlanganku(bacaBuku(getCookie(c, COOKIE_BUKU)))));
app.get("/app/buku/hapus", (c) => { deleteCookie(c, COOKIE_BUKU, { path: "/" }); return c.redirect("/app/buku", 302); });
app.get("/app/tryout", (c) => c.html(belumDibuka("tryout")));
app.get("/app/profil", (c) => c.html(belumDibuka("profil", temaDipilih(c))));

app.get("/icon.svg", (c) => c.body(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="9" fill="#087570"/><path d="M9 17l5 5 9-11" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`, 200, { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=86400" }));
app.get("/robots.txt", (c) => c.text(`User-agent: *\nAllow: /\nDisallow: /app\n\nSitemap: ${(c.env.SITE_URL ?? SITE).replace(/\/$/, "")}/sitemap.xml\n`));
app.get("/sitemap.xml", (c) => c.body(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${(c.env.SITE_URL ?? SITE).replace(/\/$/, "")}/</loc></url></urlset>`, 200, { "Content-Type": "application/xml; charset=utf-8" }));
// Gambar dilayani oleh Static Assets sebelum sampai ke sini; yang tidak ada di public/img jadi 404 sungguhan.
app.notFound((c) => (new URL(c.req.url).pathname.startsWith("/img/") ? c.text("Tidak ditemukan", 404) : c.redirect("/", 302)));

export default app;
