// Token desain TKA Yuk, gaya "buku cerita": kertas krem, kartu lembut, bayangan hangat, ilustrasi sebagai bintang.
// Teal #087570 dan kuning #FFC94D mengikuti paket desain. Warna lain (krem, hijau tua, merah muda, mint) adalah pilihan
// yang disetujui pemilik lewat pratinjau gaya (PROVISIONAL sampai ditinjau penelaah). Tanpa gradien, tanpa kaca, tanpa glow.
// Warna utama bisa diganti per pengguna lewat atribut data-tema (lihat TEMA di bawah). Radius hanya tiga: r1, r2, rp.
export const TOKENS_CSS = `:root{
--bg:#FBF3E1;--surface:#FFFDF5;--ink:#1F3B36;--fg:#1F3B36;--mut:#566B65;--rule:#E4D6B4;--shd:#E4D6B4;
--pri:#087570;--pri-ink:#FFFFFF;--pri-soft:#DCEFE9;--pri-shd:#05514D;
--acc:#FFC94D;--sel:#FFE9A8;--sky:#BFE0FF;--pink:#FFC9D9;--mint:#CFEFE0;--on-fill:#1F3B36;--on-acc:#1F3B36;
--ok:#15803D;--warn:#B45309;--bad:#B91C1C;--ok-bg:#D5F0E4;--bad-bg:#FFE0DC;
--r1:14px;--r2:22px;--rp:999px;
--sh:0 2px 0 var(--shd),0 8px 16px rgba(60,45,10,.16);
--line:var(--rule);--soft:var(--pri-soft);--hl:var(--acc);color-scheme:light}
@media (prefers-color-scheme:dark){:root{--bg:#141F1D;--surface:#1E2B28;--ink:#F3EBD6;--fg:#F3EBD6;--mut:#B3C2BC;--rule:#2F413D;--shd:#0B1311;--pri:#34D3C1;--pri-ink:#04211E;--pri-soft:#17302D;--pri-shd:#168A7D;--acc:#FFC94D;--sel:#4A3D12;--sky:#2B4560;--pink:#5A3042;--mint:#1D4235;--on-fill:#F3EBD6;--ok:#4ADE80;--warn:#FBBF24;--bad:#F87171;--ok-bg:#1D4235;--bad-bg:#4A2522;--sh:0 2px 0 var(--shd),0 8px 16px rgba(0,0,0,.4);color-scheme:dark}}
`;

// Tema warna utama yang bisa dipilih pengguna. Tiap tema hanya mengganti keluarga warna utama; kontrasnya dites di test/tka-yuk.test.ts.
export const TEMA: Record<string, { nama: string; swatch: string; light: Record<string, string>; dark: Record<string, string> }> = {
  teal: { nama: "Teal", swatch: "#087570", light: {}, dark: {} },
  ungu: { nama: "Ungu", swatch: "#6B4FD8",
    light: { "--pri": "#6B4FD8", "--pri-soft": "#E8E2FB", "--pri-shd": "#43309A" },
    dark: { "--pri": "#A78BFA", "--pri-ink": "#1B1040", "--pri-soft": "#2A2250", "--pri-shd": "#6B4FD8" } },
  oranye: { nama: "Oranye", swatch: "#C2410C",
    light: { "--pri": "#C2410C", "--pri-soft": "#FDE7D9", "--pri-shd": "#8A2E08" },
    dark: { "--pri": "#FB923C", "--pri-ink": "#3B1500", "--pri-soft": "#3A2415", "--pri-shd": "#C2410C" } },
  biru: { nama: "Biru", swatch: "#1D4ED8",
    light: { "--pri": "#1D4ED8", "--pri-soft": "#DBE6FD", "--pri-shd": "#13348F" },
    dark: { "--pri": "#60A5FA", "--pri-ink": "#0B1B3D", "--pri-soft": "#17284A", "--pri-shd": "#2563EB" } },
};
const decl = (o: Record<string, string>) => Object.entries(o).map(([k, v]) => `${k}:${v}`).join(";");
export const TEMA_CSS = Object.entries(TEMA).filter(([k]) => k !== "teal").map(([k, t]) =>
  `:root[data-tema="${k}"]{${decl(t.light)}}@media (prefers-color-scheme:dark){:root[data-tema="${k}"]{${decl(t.dark)}}}`).join("\n");

// Pasangan teks/latar yang dipakai, untuk pemeriksaan kontras otomatis (test/tka-yuk.test.ts).
// "teks" butuh 4,5:1 (7:1 untuk teks utama); "garis" adalah batas komponen (WCAG 1.4.11) dan butuh 3:1.
export const TOKEN_PAIRS: Array<{ name: string; fg: string; bg: string; min: number }> = [
  { name: "teks utama", fg: "--fg", bg: "--bg", min: 7 },
  { name: "teks utama di kartu", fg: "--fg", bg: "--surface", min: 7 },
  { name: "teks redup", fg: "--mut", bg: "--bg", min: 4.5 },
  { name: "teks redup di kartu", fg: "--mut", bg: "--surface", min: 4.5 },
  { name: "tombol utama", fg: "--pri-ink", bg: "--pri", min: 4.5 },
  { name: "tautan/aksen utama di kartu", fg: "--pri", bg: "--surface", min: 4.5 },
  { name: "tautan/aksen utama di latar", fg: "--pri", bg: "--bg", min: 4.5 },
  { name: "teks di blok warna utama lembut", fg: "--fg", bg: "--pri-soft", min: 7 },
  { name: "teks di isi kuning", fg: "--on-acc", bg: "--acc", min: 7 },
  { name: "teks di jawaban terpilih", fg: "--on-fill", bg: "--sel", min: 7 },
  { name: "teks di isi biru langit", fg: "--on-fill", bg: "--sky", min: 7 },
  { name: "teks di isi merah muda", fg: "--on-fill", bg: "--pink", min: 7 },
  { name: "teks di isi mint", fg: "--on-fill", bg: "--mint", min: 7 },
  { name: "teks di jawaban benar", fg: "--on-fill", bg: "--ok-bg", min: 7 },
  { name: "teks di jawaban salah", fg: "--on-fill", bg: "--bad-bg", min: 7 },
  { name: "status berhasil", fg: "--ok", bg: "--surface", min: 4.5 },
  { name: "status perhatian", fg: "--warn", bg: "--surface", min: 4.5 },
  { name: "status perlu bimbingan", fg: "--bad", bg: "--surface", min: 4.5 },
];
// Pasangan yang berubah menurut tema (dites untuk tiap tema, terang dan gelap).
export const TEMA_PAIRS = TOKEN_PAIRS.filter((p) => ["--pri", "--pri-ink", "--pri-soft"].some((v) => p.fg === v || p.bg === v));

export const FONT_STACK = `system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif`;
