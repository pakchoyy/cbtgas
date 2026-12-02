// robots.txt dan sitemap.xml. Halaman aplikasi (staf, API, login) tidak diindeks.

import { Hono } from "hono";
import { FITUR_SITEMAP_PATHS } from "./fitur-pages";
import { SITE_URL } from "./ui";
import { MAPEL } from "./latihan-paket";

export const seo = new Hono();

const STATIC_PATHS = ["/", "/latihan", ...MAPEL.flatMap((m) => m.pakets.map((p) => `/latihan/${p.id}`)), "/demo", "/panduan", "/tentang", "/privasi", "/syarat"];

seo.get("/robots.txt", () => new Response([
  "User-agent: *",
  "Allow: /",
  "Disallow: /app",
  "Disallow: /owner",
  "Disallow: /api/",
  "Disallow: /auth/",
  "Disallow: /s/",
  "",
  `Sitemap: ${SITE_URL}/sitemap.xml`,
  "",
].join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } }));

seo.get("/sitemap.xml", () => {
  const urls = [...STATIC_PATHS, ...FITUR_SITEMAP_PATHS]
    .map((p) => `  <url><loc>${SITE_URL}${p}</loc></url>`)
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
});
