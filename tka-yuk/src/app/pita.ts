// Diagram pita pecahan sebagai SVG (bukan raster). Angka dan keterangan ditulis sebagai teks HTML di luar SVG,
// SVG hanya menggambar bagian-bagian pita. Warna mengikuti token (var(--pri), var(--surface), var(--fg)).
import { esc } from "../util";

export function pita(bagian: number, diwarnai: number, ringkas: string): string {
  const W = 300, H = 36, sw = W / bagian;
  let r = "";
  for (let i = 0; i < bagian; i++) r += `<rect class="${i < diwarnai ? "f" : "e"}" x="${(1 + i * sw).toFixed(2)}" y="1" width="${sw.toFixed(2)}" height="${H}"/>`;
  return `<svg class="pita" viewBox="0 0 ${W + 2} ${H + 2}" role="img" aria-label="${esc(ringkas)}" focusable="false">${r}</svg>`;
}

// Satu baris: label pecahan (teks HTML) lalu gambar pita.
export function barisPita(label: string, bagian: number, diwarnai: number): string {
  return `<div class="pbaris"><span class="plab">${esc(label)}</span>${pita(bagian, diwarnai, `Pita dibagi ${bagian} bagian sama panjang, ${diwarnai} bagian diwarnai`)}</div>`;
}
