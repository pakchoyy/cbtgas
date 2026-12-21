// Token desain TKA Yuk (Tahap 1). Sumber tunggal warna, radius, dan skala untuk landing dan layar aplikasi.
// Warna utama teal #087570 dan aksen kuning #FFC94D mengikuti paket desain (keputusan D04, PROVISIONAL).
// Tanpa gradien, tanpa kaca, tanpa glow. Radius hanya tiga: r1, r2, rp.
export const TOKENS_CSS = `:root{
--pri:#087570;--pri-ink:#FFFFFF;--pri-soft:#E3F2EF;--acc:#FFC94D;--acc-ink:#3B2A00;
--bg:#FAF8F4;--surface:#FFFFFF;--fg:#0F1B2D;--mut:#4F5D6E;--line:#E4DFD3;
--mtk:#1D4ED8;--bi:#BE185D;--ok:#15803D;--warn:#B45309;--bad:#B91C1C;
--r1:10px;--r2:16px;--rp:999px;--soft:var(--pri-soft);--hl:var(--acc);color-scheme:light}
@media (prefers-color-scheme:dark){:root{--pri:#2DD4BF;--pri-ink:#04211E;--pri-soft:#0F2B2A;--bg:#0B1220;--surface:#111A2B;--fg:#E8EEF7;--mut:#A3B1C4;--line:#22304A;--mtk:#60A5FA;--bi:#F472B6;--ok:#4ADE80;--warn:#FBBF24;--bad:#F87171;color-scheme:dark}}
`;

// Pasangan teks/latar yang dipakai, untuk pemeriksaan kontras otomatis (test/tka-yuk.test.ts).
export const TOKEN_PAIRS: Array<{ name: string; fg: string; bg: string; min: number }> = [
  { name: "teks utama", fg: "--fg", bg: "--bg", min: 7 },
  { name: "teks utama di kartu", fg: "--fg", bg: "--surface", min: 7 },
  { name: "teks redup", fg: "--mut", bg: "--bg", min: 4.5 },
  { name: "teks redup di kartu", fg: "--mut", bg: "--surface", min: 4.5 },
  { name: "tombol utama", fg: "--pri-ink", bg: "--pri", min: 4.5 },
  { name: "tautan/aksen teal di kartu", fg: "--pri", bg: "--surface", min: 4.5 },
  { name: "teks di blok teal lembut", fg: "--fg", bg: "--pri-soft", min: 7 },
  { name: "label contoh data", fg: "--acc-ink", bg: "--acc", min: 7 },
  { name: "Matematika di kartu", fg: "--mtk", bg: "--surface", min: 4.5 },
  { name: "Bahasa Indonesia di kartu", fg: "--bi", bg: "--surface", min: 4.5 },
  { name: "status berhasil", fg: "--ok", bg: "--surface", min: 4.5 },
  { name: "status perhatian", fg: "--warn", bg: "--surface", min: 4.5 },
  { name: "status perlu bimbingan", fg: "--bad", bg: "--surface", min: 4.5 },
];

export const FONT_STACK = `system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif`;
