// Token desain TKA Yuk (Tahap 1, arah neo-brutalism ramah anak). Sumber tunggal untuk landing dan layar aplikasi.
// Teal #087570 dan kuning #FFC94D mengikuti paket desain (keputusan D04, PROVISIONAL); biru langit, merah muda, dan mint adalah
// warna isi tambahan untuk penanda mapel dan status. Ciri gaya: garis tebal --bw, bayangan keras tanpa blur --sh, warna datar.
// Tanpa gradien, tanpa kaca, tanpa glow. Radius hanya tiga: r1, r2, rp.
export const TOKENS_CSS = `:root{
--bg:#FFF8E7;--surface:#FFFFFF;--ink:#111318;--fg:#111318;--mut:#4A4F5C;--rule:#E3D8BE;
--pri:#087570;--pri-ink:#FFFFFF;--pri-soft:#D3EEE9;
--acc:#FFC94D;--sky:#8EC5FF;--pink:#FF8FB1;--mint:#A8E6CF;--on-fill:#111318;
--ok:#15803D;--warn:#B45309;--bad:#B91C1C;
--bw:3px;--off:4px;--sh:var(--off) var(--off) 0 var(--ink);
--r1:8px;--r2:14px;--rp:999px;
--line:var(--rule);--soft:var(--pri-soft);--hl:var(--acc);color-scheme:light}
@media (prefers-color-scheme:dark){:root{--bg:#14161C;--surface:#1E222C;--ink:#F4EFE2;--fg:#F4EFE2;--mut:#B7BDCB;--rule:#323746;--pri:#2DD4BF;--pri-ink:#04211E;--pri-soft:#12302E;--ok:#4ADE80;--warn:#FBBF24;--bad:#F87171;color-scheme:dark}}
`;

// Pasangan teks/latar yang dipakai, untuk pemeriksaan kontras otomatis (test/tka-yuk.test.ts).
// "teks" butuh 4,5:1 (7:1 untuk teks utama); "garis" adalah batas komponen (WCAG 1.4.11) dan butuh 3:1.
export const TOKEN_PAIRS: Array<{ name: string; fg: string; bg: string; min: number }> = [
  { name: "teks utama", fg: "--fg", bg: "--bg", min: 7 },
  { name: "teks utama di kartu", fg: "--fg", bg: "--surface", min: 7 },
  { name: "teks redup", fg: "--mut", bg: "--bg", min: 4.5 },
  { name: "teks redup di kartu", fg: "--mut", bg: "--surface", min: 4.5 },
  { name: "tombol utama", fg: "--pri-ink", bg: "--pri", min: 4.5 },
  { name: "tautan/aksen teal di kartu", fg: "--pri", bg: "--surface", min: 4.5 },
  { name: "teks di blok teal lembut", fg: "--fg", bg: "--pri-soft", min: 7 },
  { name: "teks di isi kuning", fg: "--on-fill", bg: "--acc", min: 7 },
  { name: "teks di isi biru langit", fg: "--on-fill", bg: "--sky", min: 7 },
  { name: "teks di isi merah muda", fg: "--on-fill", bg: "--pink", min: 7 },
  { name: "teks di isi mint", fg: "--on-fill", bg: "--mint", min: 7 },
  { name: "status berhasil", fg: "--ok", bg: "--surface", min: 4.5 },
  { name: "status perhatian", fg: "--warn", bg: "--surface", min: 4.5 },
  { name: "status perlu bimbingan", fg: "--bad", bg: "--surface", min: 4.5 },
  { name: "garis komponen di kartu", fg: "--ink", bg: "--surface", min: 3 },
  { name: "garis komponen di latar", fg: "--ink", bg: "--bg", min: 3 },
];

export const FONT_STACK = `system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif`;
