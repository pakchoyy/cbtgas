// Buku Ulanganku (Tahap 2): catatan latihan di perangkat ini saja, disimpan di cookie (tanpa akun, tanpa database).
// Berlabel demo. Dipakai juga untuk jejak "mandiri" vs "dibantu" per butir.
export type Catatan = { t: number; k: string; j: "L" | "C"; i: string; v: number; m: "m" | "d" };
export const COOKIE_BUKU = "buku";
const MAKS = 30;

export function bacaBuku(raw: string | undefined): Catatan[] {
  if (!raw) return [];
  try {
    const a = JSON.parse(decodeURIComponent(raw));
    if (!Array.isArray(a)) return [];
    return a.filter((e) => e && typeof e.t === "number" && typeof e.k === "string" && (e.j === "L" || e.j === "C") && typeof e.i === "string" && typeof e.v === "number" && (e.m === "m" || e.m === "d")).slice(0, MAKS) as Catatan[];
  } catch { return []; }
}
// Tambah catatan di depan; abaikan bila sama dengan catatan terbaru dalam 60 detik (muat ulang halaman).
export function tambahCatatan(lama: Catatan[], c: Catatan): Catatan[] {
  const t = lama[0];
  if (t && t.k === c.k && t.j === c.j && t.i === c.i && t.v === c.v && t.m === c.m && c.t - t.t < 60_000) return lama;
  return [c, ...lama].slice(0, MAKS);
}
export const tulisBuku = (a: Catatan[]) => encodeURIComponent(JSON.stringify(a));
