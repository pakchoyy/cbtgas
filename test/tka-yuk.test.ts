import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { app } from "../tka-yuk/src/index.ts";
import { PAKET } from "../tka-yuk/src/latihan-paket.ts";
import { TEMA, TEMA_PAIRS, TOKENS_CSS, TOKEN_PAIRS } from "../tka-yuk/src/tokens.ts";
import { BUTIR, hitungKelas, hitungSesi } from "../tka-yuk/src/app/data.ts";
import { pita } from "../tka-yuk/src/app/pita.ts";

const PROD = "https://tka-yuk.web.id", PREVIEW = "https://tka-yuk.abc.workers.dev";
const get = (path: string, host = PROD, env: Record<string, string> = {}) => app.request(host + path, {}, { SITE_URL: PROD, ...env });

// ---------- landing ----------
test("tka-yuk: beranda memuat semua paket, angka dihitung dari data, tanpa kata gratis", async () => {
  const r = await get("/"); assert.equal(r.status, 200);
  const h = await r.text();
  for (const p of PAKET) assert.ok(h.includes(`/latihan/${p.id}`), p.id);
  const nSoal = PAKET.reduce((a, p) => a + p.qs.length, 0);
  assert.ok(h.includes(`<b>${nSoal}</b>`) && h.includes(`<b>${PAKET.length}</b>`));
  assert.ok(!/gratis/i.test(h));
  assert.ok(h.includes('<link rel="canonical" href="https://tka-yuk.web.id/">'));
  assert.equal(r.headers.get("x-robots-tag"), null);
  assert.ok((h.match(/<h1/g) ?? []).length === 1 && h.includes('id="isi"'));
});

test("tka-yuk: klaim TKA dibatasi (label acuan latihan), tanpa font pihak ketiga, warna token baru", async () => {
  const h = await (await get("/")).text();
  assert.ok(!/BSKAP/.test(h), "nomor regulasi tanpa sumber primer dihapus");
  assert.ok(!/seperti TKA|sama seperti TKA|kisi-kisi resmi|sesuai kisi-kisi/i.test(h));
  assert.ok(h.includes("acuan latihan"));
  assert.ok(!/fonts\.(googleapis|gstatic)/.test(h));
  assert.ok(h.includes("--pri:#087570") && !h.includes("#0F766E"));
  assert.ok(!h.includes('href="/app"'), "tautan pratinjau tidak tampil di domain produksi");
  assert.ok((await (await get("/", PREVIEW)).text()).includes('href="/app"'));
});

test("tka-yuk: pratinjau (workers.dev) noindex; robots, sitemap, ikon, tidak ada rute lama", async () => {
  assert.equal((await get("/", PREVIEW)).headers.get("x-robots-tag"), "noindex");
  const robots = await (await get("/robots.txt")).text();
  assert.match(robots, /Sitemap: https:\/\/tka-yuk\.web\.id\/sitemap\.xml/);
  assert.match(robots, /Disallow: \/app/);
  const sm = await (await get("/sitemap.xml")).text();
  assert.match(sm, /<loc>https:\/\/tka-yuk\.web\.id\/<\/loc>/);
  assert.ok(!sm.includes("/app"), "layar contoh data tidak masuk sitemap");
  assert.equal((await get("/icon.svg")).status, 200);
  assert.equal((await get("/img/xxx.webp")).status, 404);
  assert.equal((await get("/tidak-ada")).status, 302);
});

// ---------- aset: gambar bukan lagi base64 di kode ----------
test("tka-yuk: gambar ada sebagai berkas WebP di public/img, kode bebas blob base64", () => {
  const dir = "tka-yuk/public/img";
  const files = readdirSync(dir).filter((f) => f.endsWith(".webp"));
  assert.ok(files.includes("tka-gambar.webp"));
  for (const f of files) { const b = readFileSync(join(dir, f)); assert.equal(b.subarray(0, 4).toString(), "RIFF", f); assert.equal(b.subarray(8, 12).toString(), "WEBP", f); }
  assert.equal(existsSync("tka-yuk/src/shots.ts"), false);
  const walk = (d: string): string[] => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));
  for (const f of walk("tka-yuk/src").filter((x) => x.endsWith(".ts"))) assert.ok(!/[A-Za-z0-9+/=]{1500,}/.test(readFileSync(f, "utf8")), `blob base64 di ${f}`);
  assert.match(readFileSync("tka-yuk/wrangler.toml", "utf8"), /\[assets\]\s*\ndirectory = "\.\/public"/);
});

// ---------- gerbang pratinjau untuk layar contoh data ----------
test("tka-yuk: /app hanya tampil di alamat pratinjau atau APP_PREVIEW=1, selalu noindex", async () => {
  assert.equal((await get("/app")).status, 404);
  assert.equal((await get("/app/peta")).status, 404);
  const p = await get("/app", PREVIEW); assert.equal(p.status, 200);
  assert.match(p.headers.get("x-robots-tag") ?? "", /noindex/);
  assert.equal((await get("/app", PROD, { APP_PREVIEW: "1" })).status, 200);
});

// ---------- enam layar ----------
const LAYAR = ["/app", "/app/peta", "/app/peta?lihat=daftar", "/app/latihan", "/app/pembahasan?pilih=0", "/app/pembahasan?pilih=1", "/app/pembahasan", "/app/hasil", "/app/guru", "/app/tryout", "/app/profil", "/app/indeks"];

test("tka-yuk: setiap layar berlabel Contoh data, satu h1, landmark, tanpa skrip/font luar/gratis", async () => {
  for (const path of LAYAR) {
    const r = await get(path, PREVIEW); assert.equal(r.status, 200, path);
    const h = await r.text();
    assert.ok(h.includes('<html lang="id">'), path);
    assert.ok(h.includes('class="demo" role="note"') && h.includes("Contoh data"), `label contoh data: ${path}`);
    assert.equal((h.match(/<h1[ >]/g) ?? []).length, 1, `h1: ${path}`);
    assert.ok(h.includes('<a class="skip" href="#isi">') && h.includes('<main id="isi"'), path);
    assert.ok(h.includes('name="robots" content="noindex,nofollow"'), path);
    assert.ok(!/<script/i.test(h), `tanpa JavaScript: ${path}`);
    assert.ok(!/https?:\/\/(?!www\.w3\.org)/i.test(h), `tanpa sumber luar: ${path}`);
    assert.ok(!/gratis/i.test(h) && !/data:image/.test(h), path);
  }
});

test("tka-yuk: bilah bawah punya 4 tab, tepat satu aria-current, kecuali laporan guru dan indeks", async () => {
  const tab = (h: string) => [...h.matchAll(/<nav class="tabs" aria-label="Menu utama">(.*?)<\/nav>/gs)][0]?.[1] ?? "";
  const aktif: Record<string, string> = { "/app": "Petualangan", "/app/peta": "Petualangan", "/app/latihan": "Latihan", "/app/pembahasan?pilih=1": "Latihan", "/app/hasil": "Latihan", "/app/tryout": "Tryout", "/app/profil": "Profil" };
  for (const [path, label] of Object.entries(aktif)) {
    const n = tab(await (await get(path, PREVIEW)).text());
    assert.equal((n.match(/<a /g) ?? []).length, 4, path);
    assert.deepEqual([...n.matchAll(/aria-current="page"[^>]*>.*?<span>(.*?)<\/span>/gs)].map((m) => m[1]), [label], path);
  }
  for (const path of ["/app/guru", "/app/indeks"]) assert.equal(tab(await (await get(path, PREVIEW)).text()), "", path);
});

test("tka-yuk: S04 membedakan jawaban benar, salah, kosong, dan nilai tidak sah", async () => {
  const f = async (q: string) => (await (await get(`/app/pembahasan${q}`, PREVIEW)).text());
  assert.ok((await f(`?pilih=${BUTIR.ans}`)).includes("Jawabanmu tepat"));
  const salah = await f("?pilih=0");
  assert.ok(salah.includes("Belum tepat. Kuncinya B. 3/4") && salah.includes(BUTIR.opts[0].salah.slice(0, 20)) && !salah.includes("Jawabanmu tepat"));
  for (const q of ["", "?pilih=9", "?pilih=abc", "?pilih=-1"]) assert.ok((await f(q)).includes("belum memilih jawaban"), q);
});

test("tka-yuk: S03 radio satu grup, wajib dipilih, form GET ke pembahasan", async () => {
  const h = await (await get("/app/latihan", PREVIEW)).text();
  assert.equal((h.match(/type="radio" name="pilih"/g) ?? []).length, BUTIR.opts.length);
  assert.equal((h.match(/ required>/g) ?? []).length, BUTIR.opts.length);
  assert.ok(h.includes('method="get" action="/app/pembahasan"') && h.includes("<legend>Pilih satu jawaban</legend>"));
});

test("tka-yuk: radio tetap terlihat di peramban tanpa :has() (cadangan @supports)", async () => {
  const h = await (await get("/app/latihan", PREVIEW)).text();
  assert.ok(h.includes("@supports not selector(:has(*))") && /\.opt input\{position:static;opacity:1/.test(h));
});

test("tka-yuk: S02 peta punya tampilan daftar setara, lokasi terkunci bukan tautan", async () => {
  const peta = await (await get("/app/peta", PREVIEW)).text();
  assert.equal((peta.match(/class="node segera"/g) ?? []).length, 3);
  assert.ok(peta.includes('src="/img/peta-matematika.webp"') && /alt="Peta petualangan Matematika/.test(peta));
  assert.equal((peta.match(/<a class="node /g) ?? []).length, 1);
  const daftar = await (await get("/app/peta?lihat=daftar", PREVIEW)).text();
  assert.equal((daftar.match(/<li><div class="card">/g) ?? []).length, 6);
  assert.ok(daftar.includes('aria-current="true">Daftar'));
});

// ---------- angka turunan dihitung dari data, diperiksa dengan aritmetika terpisah ----------
test("tka-yuk: hasil sesi contoh dihitung benar (6 butir: 4 benar, 1 salah, 1 kosong)", () => {
  const h = hitungSesi();
  assert.deepEqual([h.n, h.benar, h.salah, h.kosong, h.skor], [6, 4, 1, 1, 67]);
  assert.deepEqual(h.skills.map((k) => [k.skill, k.ok, k.total, k.persen]), [["Pecahan senilai", 3, 3, 100], ["Menjumlah pecahan", 1, 3, 33]]);
  assert.deepEqual(h.ulang.map((k) => k.skill), ["Menjumlah pecahan"]);
});

test("tka-yuk: laporan kelas contoh dihitung benar", () => {
  const k = hitungKelas();
  assert.deepEqual(k.baris.map((b) => b.skor), [100, 83, 67, 67, 50, 33, 83, 33]);
  assert.equal(k.rata, 65); // (100+83+67+67+50+33+83+33)/8 = 64,5 dibulatkan
  assert.deepEqual(k.jumlah, { baik: 3, cukup: 2, bimbingan: 3 });
  assert.deepEqual(k.skills.map((s) => s.persen), [79, 50]); // 19/24 dan 12/24
  assert.equal(k.tersulit.skill, "Menjumlah pecahan");
});

// ---------- diagram pecahan ----------
test("tka-yuk: diagram pita adalah SVG berkeluarga role=img, tanpa teks di dalam SVG", () => {
  const s = pita(8, 6, "ringkasan");
  assert.equal((s.match(/<rect /g) ?? []).length, 8);
  assert.equal((s.match(/class="f"/g) ?? []).length, 6);
  assert.equal((s.match(/class="e"/g) ?? []).length, 2);
  assert.ok(s.includes('role="img"') && s.includes('aria-label="ringkasan"') && !/<text|<image/.test(s));
});

// ---------- token desain ----------
function parseVars(css: string): { light: Record<string, string>; dark: Record<string, string> } {
  const vars = (b: string) => Object.fromEntries([...b.matchAll(/(--[a-z-]+):(#[0-9A-Fa-f]{6}|[^;}]+)/g)].map((m) => [m[1], m[2].trim()]));
  const light = vars(css.slice(css.indexOf(":root{"), css.indexOf("@media")));
  const dark = { ...light, ...vars(css.slice(css.indexOf("@media"))) };
  return { light, dark };
}
const lum = (hex: string) => { const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

test("tka-yuk: token memakai teal #087570 dan kuning #FFC94D; kontras semua pasangan lolos di terang dan gelap", () => {
  const { light, dark } = parseVars(TOKENS_CSS);
  assert.equal(light["--pri"], "#087570"); assert.equal(light["--acc"], "#FFC94D");
  for (const [mode, t] of [["terang", light], ["gelap", dark]] as const) {
    for (const p of TOKEN_PAIRS) {
      const r = ratio(t[p.fg], t[p.bg]);
      assert.ok(r >= p.min, `${mode}: ${p.name} ${t[p.fg]} di ${t[p.bg]} = ${r.toFixed(2)} (min ${p.min})`);
    }
  }
  assert.ok(!/gradient|blur\(|backdrop-filter|box-shadow:[^;]*rgba\(\s*\d+,\s*\d+,\s*\d+,\s*\.[3-9]/.test(TOKENS_CSS));
});

test("tka-yuk: tema warna utama lolos kontras di terang dan gelap, dan pilihan tersimpan lewat cookie", async () => {
  const { light, dark } = parseVars(TOKENS_CSS);
  for (const [k, t] of Object.entries(TEMA)) {
    for (const [mode, base, over] of [["terang", light, t.light], ["gelap", dark, t.dark]] as const) {
      const v = { ...base, ...over };
      for (const p of TEMA_PAIRS) assert.ok(ratio(v[p.fg], v[p.bg]) >= p.min, `${k} ${mode}: ${p.name} ${v[p.fg]} di ${v[p.bg]} = ${ratio(v[p.fg], v[p.bg]).toFixed(2)}`);
    }
  }
  // tema tidak dikenal ditolak; pengalihan hanya ke jalur lokal
  assert.equal((await get("/tema/neon", PREVIEW)).status, 404);
  const r = await app.request(PREVIEW + "/tema/ungu?kembali=//evil.example", {}, { SITE_URL: PROD });
  assert.equal(r.status, 302); assert.equal(r.headers.get("location"), "/app/profil");
  assert.ok((r.headers.get("set-cookie") ?? "").includes("tema=ungu"));
  const h = await (await app.request(PREVIEW + "/app/profil", { headers: { cookie: "tema=ungu" } }, { SITE_URL: PROD })).text();
  assert.ok(h.includes('<html lang="id" data-tema="ungu">') && h.includes('aria-current="true"'));
  const d = await (await app.request(PREVIEW + "/app/profil", { headers: { cookie: "tema=hack\"><script>" } }, { SITE_URL: PROD })).text();
  assert.ok(!d.includes('<html lang="id" data-tema=') && !d.includes("<script>"));
});

// ---------- Tahap 2: misi seed, petunjuk bertingkat, cek mandiri, Buku Ulanganku, seed butir lama ----------
import { MISI } from "../tka-yuk/src/app/konten.ts";
import { hitungCek } from "../tka-yuk/src/app/misi.ts";
import { bacaBuku, tambahCatatan } from "../tka-yuk/src/app/buku.ts";
import { bangunSeed } from "../tka-yuk/scripts/impor-butir-lama.ts";
const page = async (path: string, headers: Record<string, string> = {}) => app.request(PREVIEW + path, { headers }, { SITE_URL: PROD });

test("tka-yuk T2: isi dua misi lengkap (kunci, pembahasan, skill, alasan pilihan keliru, 3 butir cek baru) dan berstatus DRAFT", () => {
  assert.deepEqual(MISI.map((m) => m.kode), ["MATH-FRAC-01", "INDO-EVIDENCE-01"]);
  const ids = new Set<string>(), soal = new Set<string>();
  for (const m of MISI) {
    assert.equal(m.cek.length, 3); assert.ok(m.latihan.length >= 4 && m.materi.length >= 2 && m.contoh.langkah.length >= 3 && m.tips.length >= 3);
    for (const b of [...m.latihan, ...m.cek]) {
      assert.ok(!ids.has(b.id), `id ganda ${b.id}`); ids.add(b.id);
      assert.ok(!soal.has(b.q) || b.stim, `soal ganda ${b.q}`); soal.add(`${b.stim ?? ""}|${b.q}`);
      assert.equal(b.opts.length, 4); assert.ok(b.ans >= 0 && b.ans < 4, b.id);
      assert.ok(b.why.length > 10 && m.skills.includes(b.skill), b.id);
      if (b.stim) assert.ok(m.stims[b.stim], b.id);
      for (let i = 0; i < 4; i++) if (i !== b.ans) assert.ok(b.salah[i], `${b.id}: pilihan ${i} tanpa alasan`);
    }
    for (const b of m.latihan) assert.ok(b.petunjuk.every((p) => p.length > 10), b.id);
    // butir cek tidak sama dengan butir latihan
    assert.ok(m.cek.every((c) => !m.latihan.some((l) => l.q === c.q)));
  }
});

test("tka-yuk T2: alur misi tanpa JavaScript, satu h1, berlabel contoh; kunci tidak bocor sebelum menjawab", async () => {
  for (const m of MISI) {
    const base = `/app/misi/${m.kode}`;
    const paths = [base, `${base}/materi`, `${base}/contoh`, ...m.latihan.map((_, i) => `${base}/latihan/${i + 1}`), `${base}/cek`];
    for (const p of paths) {
      const r = await page(p); assert.equal(r.status, 200, p);
      const h = await r.text();
      assert.equal((h.match(/<h1/g) ?? []).length, 1, p); assert.ok(!/<script/i.test(h), p); assert.ok(h.includes("Contoh data"), p);
      assert.ok(!/fonts\.(googleapis|gstatic)|https?:\/\/(?!tka-yuk)/.test(h.replace(/<style>[\s\S]*?<\/style>/, "")), p);
    }
    for (const [i, b] of m.latihan.entries()) {
      const h = await (await page(`${base}/latihan/${i + 1}`)).text();
      assert.ok(!h.includes(b.why) && !h.includes("Kunci") && !/class="opt (ok|bad)/.test(h), `${b.id} membocorkan kunci`);
    }
    const hc = await (await page(`${base}/cek`)).text();
    for (const b of m.cek) assert.ok(!hc.includes(b.why) && !b.petunjuk.some((x) => x && hc.includes(x)));
  }
});

test("tka-yuk T2: petunjuk muncul bertahap (1, 2, langkah), tombol hilang di tingkat 3", async () => {
  const m = MISI[0], b = m.latihan[0], u = `/app/misi/${m.kode}/latihan/1`;
  const h0 = await (await page(u)).text(), h1 = await (await page(u + "?h=1")).text(), h2 = await (await page(u + "?h=2")).text(), h3 = await (await page(u + "?h=3")).text();
  assert.ok(!h0.includes("Petunjuk 1:") && h0.includes("Butuh petunjuk?"));
  assert.ok(h1.includes(b.petunjuk[0]) && !h1.includes(b.petunjuk[1]) && h1.includes("?h=2"));
  assert.ok(h2.includes(b.petunjuk[1]) && !h2.includes(b.petunjuk[2]) && h2.includes("?h=3"));
  assert.ok(h3.includes(b.petunjuk[2]) && !h3.includes("?h=4") && !h3.includes("Tampilkan langkah"));
  assert.ok(h3.includes('name="h" value="3"'));
  // parameter aneh tidak merusak halaman
  assert.equal((await page(u + "?h=99")).status, 200); assert.equal((await page(u + "?h=abc")).status, 200);
  assert.equal((await page(`/app/misi/${m.kode}/latihan/99`)).status, 302);
});

test("tka-yuk T2: periksa jawaban: benar/salah, jejak mandiri vs dibantu, alasan pilihan keliru, catatan di cookie", async () => {
  const m = MISI[0], b = m.latihan[1], u = `/app/misi/${m.kode}/latihan/2/periksa`;
  const ok = await page(`${u}?pilih=${b.ans}&h=0`); const hOk = await ok.text();
  assert.ok(hOk.includes("Benar") && hOk.includes("Dikerjakan mandiri") && hOk.includes("Kunci"));
  assert.ok((ok.headers.get("set-cookie") ?? "").includes("buku="));
  const salah = (b.ans + 1) % 4;
  const bad = await (await page(`${u}?pilih=${salah}&h=2`)).text();
  assert.ok(bad.includes("Belum tepat") && bad.includes("Dibantu") && bad.includes(b.salah[salah]) && bad.includes(b.why));
  assert.equal((await page(`${u}?pilih=9`)).status, 302); assert.equal((await page(u)).status, 302);
  // catatan dari cookie tampil di Buku Ulanganku; HTML dari cookie tidak lolos
  const catatan = encodeURIComponent(JSON.stringify([{ t: Date.UTC(2026, 11, 2), k: '<img src=x onerror=1>', j: "L", i: "MATH-FRAC-01-L1", v: 1, m: "d" }, { t: Date.UTC(2026, 11, 1), k: MISI[0].kode, j: "C", i: "x-C", v: 67, m: "m" }]));
  const buku = await (await page("/app/buku", { cookie: `buku=${catatan}` })).text();
  assert.ok(buku.includes("&lt;img src=x onerror=1&gt;") && !buku.includes("<img src=x") && buku.includes("skor <b>67</b>") && buku.includes("Contoh demo"));
  assert.ok((await page("/app/buku", { cookie: "buku=%E0%A4%A" })).status === 200);
  const hapus = await page("/app/buku/hapus"); assert.equal(hapus.status, 302); assert.ok((hapus.headers.get("set-cookie") ?? "").includes("buku=;") || /buku=.*Max-Age=0/i.test(hapus.headers.get("set-cookie") ?? ""));
  assert.equal(bacaBuku("sampah").length, 0);
  const a = tambahCatatan([], { t: 1000, k: "K", j: "L", i: "i", v: 1, m: "m" });
  assert.equal(tambahCatatan(a, { t: 2000, k: "K", j: "L", i: "i", v: 1, m: "m" }).length, 1, "muat ulang tidak menggandakan catatan");
  assert.equal(tambahCatatan(a, { t: 90_000, k: "K", j: "L", i: "i", v: 1, m: "m" }).length, 2);
});

test("tka-yuk T2: hasil cek mandiri dihitung benar (skor, per keterampilan, aturan ulang di bawah 60%)", async () => {
  for (const m of MISI) {
    const semua = hitungCek(m, m.cek.map((b) => b.ans));
    assert.deepEqual([semua.benar, semua.total, semua.skor, semua.ulang.length], [3, 3, 100, 0]);
    const salah1 = hitungCek(m, m.cek.map((b, i) => (i === 0 ? (b.ans + 1) % 4 : b.ans)));
    assert.deepEqual([salah1.benar, salah1.skor], [2, 67]);
    assert.deepEqual(salah1.ulang, [m.cek[0].skill], "keterampilan yang salah (0 dari 1) disarankan diulang");
    const nol = hitungCek(m, m.cek.map((b) => (b.ans + 1) % 4));
    assert.deepEqual([nol.benar, nol.skor, nol.ulang.length], [0, 0, new Set(m.cek.map((b) => b.skill)).size]);
  }
  const m = MISI[0], q = m.cek.map((b, i) => `a${i + 1}=${b.ans}`).join("&");
  const r = await page(`/app/misi/${m.kode}/hasil?${q}`); const h = await r.text();
  assert.equal(r.status, 200); assert.ok(h.includes("<b>100</b>") && h.includes("bukan skor TKA resmi") && h.includes("Sudah bagus") && h.includes(m.tips[0]));
  assert.ok((r.headers.get("set-cookie") ?? "").includes("buku="));
  assert.equal((await page(`/app/misi/${m.kode}/hasil?a1=1`)).status, 302);
  assert.equal((await page(`/app/misi/${m.kode}/hasil?a1=x&a2=0&a3=0`)).status, 302);
  assert.equal((await page(`/app/misi/TIDAK-ADA`)).status, 302);
});

test("tka-yuk T2: peta dan beranda menautkan ke misi nyata; Pulau Pecahan dan Rumah Bukti", async () => {
  const peta = await (await page("/app/peta")).text(); assert.ok(peta.includes('href="/app/misi/MATH-FRAC-01"'));
  const daftar = await (await page("/app/peta?lihat=daftar")).text(); assert.ok(daftar.includes("/app/misi/INDO-EVIDENCE-01"));
  assert.ok((await (await page("/app")).text()).includes('href="/app/misi/MATH-FRAC-01"'));
  assert.equal((await get("/app/misi/MATH-FRAC-01")).status, 404, "layar rancangan tetap tersembunyi di domain utama");
});

test("tka-yuk T2: seed 180 butir lama berstatus DRAFT, semua punya kunci, pembahasan, dan elemen", () => {
  const s = bangunSeed();
  assert.equal(s.length, 180); assert.equal(new Set(s.map((x) => x.id)).size, 180);
  assert.equal(s.filter((x) => x.mapel === "Matematika").length, 90); assert.equal(s.filter((x) => x.mapel === "Bahasa Indonesia").length, 90);
  for (const x of s) {
    assert.equal(x.status, "DRAFT"); assert.equal(x.telaah, null);
    assert.ok(x.pembahasan.length > 5 && x.elemen && x.pertanyaan, x.id);
    const kunci = Array.isArray(x.kunci) ? x.kunci : [x.kunci];
    assert.ok(kunci.length > 0 && kunci.every((k) => k >= 0 && k < x.pilihan.length), x.id);
    assert.ok(["PG", "PGK_MCMA", "PGK_KATEGORI"].includes(x.tipe));
  }
  assert.ok(s.some((x) => x.tipe === "PGK_KATEGORI") && s.some((x) => x.tipe === "PGK_MCMA"));
});
