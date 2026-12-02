// Halaman statis /fitur/ dan /fitur/<slug>. HTML-nya dibuat oleh scripts/fitur-pages.mjs.
// Dipasang sebelum pages di index.ts; tidak ada tombol atau skrip SPA di halaman ini.

import { Hono, type Context } from "hono";
import { FITUR_PAGES } from "./fitur-pages";

export const fitur = new Hono();

const send = (c: Context, slug: string) => {
  if (!Object.prototype.hasOwnProperty.call(FITUR_PAGES, slug)) return c.notFound();
  return c.html(FITUR_PAGES[slug], 200, { "Cache-Control": "public, max-age=3600" });
};

fitur.get("/fitur", (c) => c.redirect("/fitur/", 301));
fitur.get("/fitur/", (c) => send(c, ""));
fitur.get("/fitur/:slug", (c) => send(c, c.req.param("slug")));
fitur.get("/fitur/:slug/", (c) => c.redirect(`/fitur/${c.req.param("slug")}`, 301));
