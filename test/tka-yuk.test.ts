import { test } from "node:test";
import assert from "node:assert/strict";
import { app } from "../tka-yuk/src/index.ts";
import { PAKET } from "../tka-yuk/src/latihan-paket.ts";

const get = (path: string, host = "https://tka-yuk.web.id") => app.request(host + path, {}, { SITE_URL: "https://tka-yuk.web.id" });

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

test("tka-yuk: alamat pratinjau (workers.dev) tidak diindeks; robots, sitemap, gambar, ikon", async () => {
  assert.equal((await get("/", "https://tka-yuk.abc.workers.dev")).headers.get("x-robots-tag"), "noindex");
  assert.match(await (await get("/robots.txt")).text(), /Sitemap: https:\/\/tka-yuk\.web\.id\/sitemap\.xml/);
  assert.match(await (await get("/sitemap.xml")).text(), /<loc>https:\/\/tka-yuk\.web\.id\/<\/loc>/);
  const img = await get("/img/tka-nilai.webp"); assert.equal(img.status, 200); assert.equal(img.headers.get("content-type"), "image/webp");
  assert.equal((await get("/img/xxx.webp")).status, 404);
  assert.equal((await get("/icon.svg")).status, 200);
  assert.equal((await get("/tidak-ada")).status, 302);
});
