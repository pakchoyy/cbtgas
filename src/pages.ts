// Halaman HTML sederhana untuk demo: landing, form daftar sekolah, dashboard.
// Semua inline (tanpa aset eksternal) agar Worker tetap satu file deploy.

import { isD1 } from "./d1";
import { categoryStatsD1 } from "./statsd1";
import { distractorRows, itemRows } from "./analytics";
import { Hono } from "hono";
import { connectDb, withTenant, edgeCache } from "./db";
import { requireStaff, requireOwner, type AuthBindings } from "./auth";
import { certPage, cleanCertStyle } from "./cert";
import { MAPEL, paketById } from "./latihan-paket";
import { latihanPage } from "./student";
import { PROMO_JS } from "./promo";
import { SHOTS } from "./shots";
import { loadResults, aggregateResults } from "./results";
import { resultsBody, RESULTS_CSS } from "./results-page";
import { SHARED_CSS, LOGO, LOGO_MARK, SITE_FOOTER, INSTALL_SHEET, UI_JS, FMT_JS, fracHtml, keepSpaces, ltrLabels, FRAC_CSS, ICON_EDIT, ICON_DEL, APP_NAME, BRAND_COLORS, brandHex, kindLabel, FEEDBACK_WA, HELP_WA, WA_NUMBER, GROUP_OR_HELP, WA_DISPLAY, schoolYear, seoTags, SOFTWARE_JSON_LD } from "./ui";

export const pages = new Hono<{ Bindings: AuthBindings & { APP_ENV: string } }>();

// Navigasi staf dikelompokkan per pekerjaan. Grup "Admin" hanya untuk admin;
// halamannya tetap menjaga hak akses sendiri.
// Navigasi staf: lima tujuan utama (juga navbar bawah di HP). Halaman lain
// dijangkau dari Pengaturan supaya menu tetap pendek.
const NAV: Array<[string, string, string]> = [
  ["/app", "Dashboard", "M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z"],
  ["/app/questions", "Bank soal", "M2 4h7a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H2zM22 4h-7a3 3 0 0 0-3 3v14a2 2 0 0 1 2-2h8z"],
  ["/app/exams", "Ujian", "M9 2h6v4H9zM16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 14l2 2 4-4"],
  ["/app/students", "Siswa", "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"],
  ["/app/settings", "Pengaturan", "M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"],
];
// Menu pemilik layanan (admin super): hanya pemantauan sekolah.
const OWNER_NAV: Array<[string, string, string]> = [
  ["/owner", "Semua sekolah", "M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6"],
];
const AI_SOAL = "https://bantuguruyuk.web.id/soal";
const MOON = "M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9z";
const icon = (d: string) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

const sidebar = (role: string) => { const nav = role === "owner" ? OWNER_NAV : NAV; return `
<header class="mbar">
  <a class="brand" href="/app">${LOGO}</a>
  <span class="mbar-act">
    <button type="button" class="ghost" data-theme-toggle aria-label="Ganti terang/gelap">${icon(MOON)}</button>
    <button type="button" class="ghost" id="navOpen" aria-label="Menu" aria-controls="side" aria-expanded="false">${icon("M4 7h16M4 12h16M4 17h16")}</button>
  </span>
</header>
${role === "owner" ? "" : `<nav class="bnav" aria-label="Menu utama">
  ${nav.map(([href, label, d]) => `<a href="${href}"${href === "/app/exams" ? ` class="fab"` : ""}>${icon(d)}<span>${label}</span></a>`).join("")}
</nav>`}
<aside class="side" id="side">
  <a class="brand" href="/app" aria-label="CBT Yuk, beranda">${LOGO}</a>
  <nav class="nav" aria-label="Utama">
    <div class="nav-main">${nav.map(([href, label, d]) => `<a href="${href}">${icon(d)}<span data-i18n-src="${label}">${label}</span></a>`).join("")}</div>
  </nav>
  <div class="side-foot">
    <a class="ghost" href="/panduan">${icon("M4 19.5V5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2zM8 7h8M8 11h6")}<span>Petunjuk</span></a>
    <a class="ghost" href="/tentang">${icon("M12 8h.01M11 12h1v5h1M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z")}<span>Tentang &amp; kontak</span></a>
    <a class="ghost" href="https://wa.me/?text=${encodeURIComponent("Coba CBT Yuk, aplikasi ujian sekolah online yang ringan: soal dari Word/PDF, nilai otomatis, anti-curang, jalan di HP & komputer. Gratis selama uji coba 👉 https://cbt-yuk.web.id")}" target="_blank" rel="noopener">${icon("M4 12v8h16v-8M16 6l-4-4-4 4M12 2v13")}<span>Ajak sekolah lain</span></a>
    <a class="ghost fb" href="${GROUP_OR_HELP}" target="_blank" rel="noopener">${icon("M4 5h16v11H8l-4 4zM8 9h8M8 12h5")}<span>Grup WA &amp; saran</span></a>
    <a class="ghost" href="/app/ulasan">${icon("M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z")}<span>Tulis ulasan</span></a>
    <a class="ghost fb" href="${HELP_WA}" target="_blank" rel="noopener">${icon("M12 21a9 9 0 1 0-9-9c0 1.6.4 3.1 1.2 4.4L3 21l4.6-1.2A9 9 0 0 0 12 21zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5M12 16.5v.01")}<span>Perlu bantuan?</span></a>
    <button type="button" class="ghost" data-install>${icon("M12 3v12M7 10l5 5 5-5M5 21h14")}<span>Pasang aplikasi</span></button>
    <button type="button" class="ghost desk-only" data-theme-toggle>${icon(MOON)}<span>Terang / gelap</span></button>
    <form method="post" action="/auth/logout"><button type="submit" class="ghost out">${icon("M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10")}<span>Keluar</span></button></form>
  </div>
</aside>
<div class="scrim" id="scrim" hidden></div>`; };

// Mode hemat otomatis menyala bila peserta ujian (siswa aktif di kelas peserta) sebanyak ini atau lebih.
export const HEMAT_AUTO_MIN = 300;

// Judul & deskripsi untuk mesin pencari (halaman publik), dicocokkan dari judul halaman.
const SEO: Record<string, { t: string; d: string; path: string }> = {
  "Ujian sekolah online": { path: "/", t: "CBT Yuk: Aplikasi Ujian Online untuk SD, SMP, dan SMA",
    d: "Ubah naskah Word atau PDF jadi soal ujian, cetak kartu login siswa, awasi ujian dari HP, dan lihat nilai begitu siswa mengumpulkan. Tanpa instal." },
  "Masuk atau daftar": { path: "/masuk", t: "Masuk Guru dan Siswa, Daftarkan Sekolah · CBT Yuk",
    d: "Guru masuk dengan akun Google, siswa masuk dengan username dan PIN dari kartu login. Sekolah baru bisa mendaftar dan membuat ujian pertama hari ini." },
  "Latihan TKA SD": { path: "/latihan", t: "Latihan Soal TKA SD Matematika & Bahasa Indonesia · CBT Yuk",
    d: "6 paket latihan TKA SD sesuai kisi-kisi: 30 soal, 75 menit, soal bergambar dan Sesuai/Tidak Sesuai. Nilai dan pembahasan keluar setelah selesai." },
  "Coba demo": { path: "/demo", t: "Coba Ujian Online sebagai Siswa · CBT Yuk",
    d: "Kerjakan ujian contoh dari sisi siswa: pilih jawaban, tandai ragu-ragu, kumpulkan, lalu lihat nilainya. Tanpa membuat akun." },
  "Panduan": { path: "/panduan", t: "Panduan Memakai CBT Yuk untuk Guru dan Operator",
    d: "Langkah demi langkah: impor soal dari Word, buat ujian, cetak kartu login, awasi siswa saat ujian, dan unduh nilai ke Excel." },
  "Tentang": { path: "/tentang", t: "Tentang CBT Yuk",
    d: "Tentang CBT Yuk, aplikasi ujian sekolah online untuk SD, SMP, dan SMA: siapa pengelolanya, kebijakan privasi, dan cara menghubungi kami lewat WhatsApp atau email." },
};
const seoHead = (title: string) => { const m = SEO[title]; if (!m) return `<title>${title} · ${APP_NAME}</title>`;
  const u = "https://cbt-yuk.web.id" + m.path, e = (x: string) => x.replace(/"/g, "&quot;");
  return `<title>${m.t}</title>
<meta name="description" content="${e(m.d)}">
<link rel="canonical" href="${u}">
<meta property="og:type" content="website"><meta property="og:site_name" content="CBT Yuk"><meta property="og:locale" content="id_ID">
<meta property="og:title" content="${e(m.t)}"><meta property="og:description" content="${e(m.d)}"><meta property="og:url" content="${u}">
<meta name="twitter:card" content="summary">${ld(m.path)}`; };
// Data terstruktur (schema.org) agar Google mengenali jenis halaman.
const ld = (path: string) => {
  const j = (o: unknown) => `\n<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`;
  if (path === "/") return j({ "@context": "https://schema.org", "@type": "WebApplication", name: "CBT Yuk", url: "https://cbt-yuk.web.id/",
    applicationCategory: "EducationalApplication", operatingSystem: "Web, Android, iOS, Windows", inLanguage: "id",
    description: SEO["Ujian sekolah online"].d, audience: { "@type": "EducationalAudience", educationalRole: "teacher" } });
  if (path === "/latihan") return j({ "@context": "https://schema.org", "@type": "ItemList", name: "Latihan TKA SD", inLanguage: "id",
    itemListElement: MAPEL.flatMap((m) => m.pakets).map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `https://cbt-yuk.web.id/latihan/${p.id}`, name: p.title.replace(/ · /g, " ") })) });
  return "";
};

const base = (title: string, body: string, opts: { nav?: boolean; role?: string; seo?: { description: string; path: string; jsonLd?: object } } = {}) => `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
${opts.seo ? `<title>${title} · ${APP_NAME}</title>\n${seoTags(title, opts.seo)}` : seoHead(title)}
<link rel="manifest" href="/manifest.webmanifest">
${FMT_JS}
<link rel="icon" href="/icon-192.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/icon-192.svg">
<meta name="theme-color" content="#F5F7FB" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#0A0F1C" media="(prefers-color-scheme: dark)">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Noto+Naskh+Arabic:wght@400;600;700&display=optional" media="print" onload="this.media='all'">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+Javanese:wght@400;700&display=swap" media="print" onload="this.media='all'">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.css" crossorigin="anonymous" media="print" onload="this.media='all'">
<script defer src="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.js" crossorigin="anonymous"></script>
<script defer src="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/contrib/auto-render.min.js" crossorigin="anonymous" onload="renderMathInElement(document.body,{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}]})"></script>
<script>
  // Catat listener yang dipasang script halaman di document/window/body, supaya
  // softReload() bisa melepasnya sebelum menjalankan ulang script halaman.
  window.__gl = []; window.__rec = true;
  (function () { const add = EventTarget.prototype.addEventListener;
    EventTarget.prototype.addEventListener = function (t, f, o) {
      if (window.__rec && (this === document || this === window || this === document.body)) window.__gl.push([this, t, f, o]);
      return add.call(this, t, f, o); }; })();
  // Terapkan tema sebelum render agar tidak flash.
  (function(){ try { var t = localStorage.getItem('theme');
    if (t === 'dark' || t === 'light') document.documentElement.setAttribute('data-theme', t);
    var l = localStorage.getItem('lang');
    if (l) document.documentElement.lang = l;
  } catch(e){} })();
  // Translation map untuk UI label dengan atribut data-i18n.
  const I18N = {
    en: {
      'Keluar':'Logout', 'Kelola staf':'Manage staff', 'Audit log':'Audit log',
      'Reset PIN siswa':'Reset student PIN', 'Beranda':'Home', 'Ujian':'Exams',
      'Rangkaian':'Series', 'Bank soal':'Question bank', 'Bacaan':'Passages',
      'Kategori':'Categories', 'Reset PIN':'PIN resets', 'Siswa & kelas':'Students & classes', 'Staf':'Staff', 'Bank publik':'Public banks', 'Operasi massal':'Bulk actions', 'Backup & pulihkan':'Backup & restore',
      'Daftar siswa':'Student list', 'Tambah siswa':'Add student',
      'Tambah kelas':'Add class', 'Kelas':'Classes', 'Siswa':'Students',
      'Download CSV':'Download CSV', 'Live monitoring':'Live monitoring',
      'Mode lab komputer':'Lab mode', 'Analisis butir soal':'Item analysis',
      'Rekap skor sekolah (CSV)':'School score recap (CSV)',
      'Backup JSON':'Backup JSON', 'Restore':'Restore',
      'Kelola ujian':'Manage exams', 'Import CSV':'Import CSV',
    },
  };
  function applyI18n(lang) {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n-src]').forEach((el) => {
      const src = el.getAttribute('data-i18n-src');
      el.textContent = (lang === 'en' && I18N.en[src]) || src;
    });
  }
</script>
<style>${SHARED_CSS}
  /* Staf app shell: sidebar kiri, konten kanan */
  body.app { padding-left: 252px; }
  main { max-width: 1060px; margin: 0 auto; padding: 32px 32px 48px; }
  body.public main { max-width: 1040px; padding: 0 20px; }
  .side { position: fixed; inset: 0 auto 0 0; width: 252px; background: var(--surface); border-right: 1px solid var(--line);
          display: flex; flex-direction: column; padding: 18px 14px; z-index: 60; overflow-y: auto; }
  .side .brand { padding: 4px 8px 20px; }
  .nav { display:flex; flex-direction:column; gap:2px; flex:1; }
  .nav-h { margin: 18px 10px 6px; font-size: 11px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: var(--mut); }
  .nav a, .side-foot .ghost { display:flex; align-items:center; gap:12px; min-height:42px; padding: 8px 10px; border-radius: 10px;
          color: var(--mut); text-decoration:none; font-size:14px; font-weight:600; width:100%; justify-content:flex-start; }
  .nav svg, .side-foot svg, .mbar .ghost svg, .bnav svg { width:19px; height:19px; flex:0 0 auto; fill:none; stroke:currentColor; stroke-width:1.6; stroke-linecap:round; stroke-linejoin:round; }
  .nav a:hover, .side-foot .ghost:hover { color: var(--fg); background: var(--paper); }
  .nav a[aria-current="page"] { color: var(--brand); background: var(--soft); }
  .side-foot { border-top: 1px solid var(--line); padding-top: 10px; margin-top: 16px; display:flex; flex-direction:column; gap:2px; }
  .side-foot form { margin:0; }
  .side-foot .ghost { border: none; background: transparent; box-shadow:none; }
  .side-foot a.ghost { text-decoration: none; }
  .side-foot .fb { color: #15803D; }
  .side-foot .out { color: #DC2626; }
  .side-foot .out:hover { color: #B91C1C; background: #FEF2F2; }
  .mbar, .bnav { display:none; }
  .scrim { position: fixed; inset: 0; background: rgba(15,23,42,.16); z-index: 55; }
  body.app main { min-height: 100dvh; display: flex; flex-direction: column; }
  body.app main > * { flex-shrink: 0; }
  .app-foot { color: color-mix(in srgb, var(--fg) 72%, var(--paper)); font-size:13px; text-align:center; margin-top:auto; padding-top: 32px; }
  .app-foot a { color: var(--fg); font-weight: 600; }

  /* Kepala halaman + tombol tambah yang membuka formulir */
  .page-head { display:flex; align-items:flex-end; justify-content:space-between; gap:12px; flex-wrap:wrap; margin: 0 0 20px; }
  .page-head h1 { margin:0; }
  .page-head p { margin: 4px 0 0; color: var(--mut); }
  details.add > summary { list-style:none; display:inline-flex; }
  details.add > summary::-webkit-details-marker { display:none; }
  details.add[open] > summary { display:none; }
  details.add .card { margin-top: 0; }

  /* Panduan langkah awal */
  .steps { list-style:none; margin:0; padding:0; counter-reset: st; }
  .steps li { display:flex; align-items:center; gap:14px; padding: 14px 0; border-top: 1px solid var(--line); }
  .steps li:first-child { border-top: none; }
  .steps .dot { width:30px; height:30px; flex:0 0 auto; border-radius:50%; border: 2px solid var(--line); display:grid; place-items:center; font-weight:800; font-size:13px; color: var(--mut); }
  .steps li.done .dot { background: var(--ok); border-color: var(--ok); color:#fff; }
  .steps li.next .dot { border-color: var(--ink); color: var(--fg); box-shadow: 0 0 0 4px color-mix(in srgb, var(--pencil) 45%, transparent); }
  .steps .txt { flex:1; min-width:0; }
  .steps .txt b { display:block; }
  .steps .txt span { color: var(--mut); font-size: 13px; }
  .steps li.done .txt b { color: var(--mut); text-decoration: line-through; text-decoration-color: var(--line); }
  .progress { height: 8px; border-radius: 99px; background: var(--paper); border: 1px solid var(--line); overflow:hidden; margin-top: 8px; }
  .progress i { display:block; height:100%; background: var(--ok); }
  .live-row { display:flex; align-items:center; gap:12px; padding: 12px 0; border-top: 1px solid var(--line); }
  .live-row:first-of-type { border-top: none; }
  .live-row .txt { flex:1; min-width: 0; }
  .live-dot { width:10px; height:10px; border-radius:50%; background: var(--ok); box-shadow: 0 0 0 4px color-mix(in srgb, var(--ok) 20%, transparent); flex:0 0 auto; }
  .empty { text-align:center; padding: 28px 12px; color: var(--mut); }
  .two { display:grid; grid-template-columns: 1.15fr 1fr; gap: 16px; align-items:start; }

  @media (max-width: 900px) {
    body.app { padding-left: 0; }
    .mbar { display:flex; align-items:center; gap:6px; position: sticky; top:0; z-index: 40; background: color-mix(in srgb, var(--surface) 88%, transparent);
            backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); border-bottom: 1px solid var(--line); padding: 6px 10px; min-height: 58px; }
    .mbar .ghost { color: var(--fg); background:transparent; border:none; min-width:44px; min-height:44px; padding:0; box-shadow:none; }
    .mbar { justify-content: space-between; }
    .side .nav-main { display: none; }
    .mbar-act { display:flex; gap: 2px; }
    /* Di HP menu muncul sebagai panel dari atas, di bawah bar. */
    .side { inset: 62px 10px auto auto; width: min(280px, calc(100vw - 20px)); max-height: calc(100dvh - 160px); border: 1px solid var(--line); border-radius: 20px; padding: 8px;
            box-shadow: 0 24px 60px rgba(15,23,42,.25); opacity: 0; visibility: hidden; transform: translateY(-6px) scale(.97); transform-origin: top right; transition: opacity .16s, transform .16s, visibility .16s; }
    body.nav-open .side { opacity: 1; visibility: visible; transform: none; }
    .side > .brand, .side .desk-only { display: none; }
    .side-foot { border-top: none; margin-top: 0; padding-top: 0; }
    .bnav { display:grid; grid-template-columns: repeat(5, 1fr); position: fixed; left: 0; right: 0; bottom: 0; z-index: 45;
            background: color-mix(in srgb, var(--surface) 92%, transparent); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
            border-top: 1px solid var(--line); padding: 6px 4px calc(6px + env(safe-area-inset-bottom)); }
    .bnav a, .bnav button { display:flex; flex-direction:column; align-items:center; justify-content:center; gap: 3px; min-height: 52px; padding: 4px 2px;
            border: none; background: transparent; box-shadow: none; border-radius: 12px; color: var(--mut); font-size: 11.5px; font-weight: 600; text-decoration: none; white-space: nowrap; }
    .bnav svg { width: 22px; height: 22px; stroke-width: 1.6; }
    .bnav a.fab svg { width: 28px; height: 28px; padding: 13px; box-sizing: content-box; margin-top: -26px; border-radius: 20px; color: #fff;
                      background: linear-gradient(140deg, var(--brand), color-mix(in srgb, var(--brand) 65%, #0F172A)); stroke-width: 1.9;
                      box-shadow: 0 8px 20px color-mix(in srgb, var(--brand) 40%, transparent), 0 0 0 5px var(--surface); }
    .bnav a.fab { color: var(--brand); font-weight: 700; }
    .bnav a.fab[aria-current="page"] svg { box-sizing: content-box; border-radius: 20px; background: linear-gradient(140deg, var(--brand), color-mix(in srgb, var(--brand) 65%, #0F172A)); width: 28px; height: 28px; padding: 13px; }
    .bnav a[aria-current="page"] { color: var(--brand); }
    .bnav a[aria-current="page"] svg { background: var(--soft); border-radius: 999px; padding: 3px 12px; width: 48px; height: 28px; box-sizing: border-box; }
    body.app main { padding-bottom: 96px; }
    body.app .install { bottom: 84px; }
    main { padding: 20px 16px 56px; }
    body.public main { padding: 0 16px; }
    .two { grid-template-columns: 1fr; }
  }
</style>
<link rel="stylesheet" href="/brand.css">
</head>
<body class="${opts.nav === false ? "public" : "app"}">
<a class="skip" href="#isi">Lewati ke isi</a>
<style>.skip { position:absolute; left: 12px; top: -60px; z-index: 200; background: var(--surface); color: var(--fg); padding: 10px 14px; border-radius: 10px; box-shadow: var(--shadow); font-weight: 700; } .skip:focus { top: 12px; } main:focus { outline: none; }</style>
${opts.nav === false ? "" : sidebar(opts.role ?? "")}
<main id="isi" tabindex="-1">
${body}
${opts.nav === false ? "" : `<footer class="app-foot">${APP_NAME} · <a href="/privasi">Privasi</a> · <a href="/syarat">Syarat</a></footer>`}
</main>
${opts.nav === false ? SITE_FOOTER : ""}
${INSTALL_SHEET}
<script>
  window.__rec = false;
  // Perbarui isi halaman tanpa memuat ulang penuh (dipakai setelah simpan/hapus).
  window.softReload = async () => {
    try {
      const r = await fetch(location.href, { credentials: 'same-origin', cache: 'no-store' });
      if (!r.ok || r.redirected) throw new Error('reload');
      const doc = new DOMParser().parseFromString(await r.text(), 'text/html');
      const nm = doc.querySelector('main'), om = document.querySelector('main');
      if (!nm || !om) throw new Error('reload');
      const y = scrollY;
      const code = [...nm.querySelectorAll('script')].map((sc) => { sc.remove(); return sc.src ? '' : sc.textContent; }).join('\\n;\\n');
      window.__gl.forEach(([t, ty, f, o]) => t.removeEventListener(ty, f, o)); window.__gl.length = 0;
      om.replaceWith(document.adoptNode(nm));
      window.__rec = true;
      const run = document.createElement('script'); run.textContent = '(function () {\\n' + code + '\\n})();';
      document.body.appendChild(run); run.remove();
      window.__rec = false;
      if (window.renderMathInElement) renderMathInElement(nm, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false });
      scrollTo(0, y);
    } catch (_) { window.__rec = false; location.reload(); }
  };
  // Tandai menu aktif.
  (function () {
    const p = location.pathname;
    let best = null;
    document.querySelectorAll('.nav a, .bnav a').forEach((a) => {
      const h = a.getAttribute('href');
      if (p === h || (h !== '/app' && p.startsWith(h))) { if (!best || h.length > best.getAttribute('href').length) best = a; }
    });
    if (best) document.querySelectorAll('.nav a, .bnav a').forEach((a) => { if (a.getAttribute('href') === best.getAttribute('href')) a.setAttribute('aria-current', 'page'); });
    // Menu laci di HP.
    const openBtn = document.getElementById('navOpen'), scrim = document.getElementById('scrim');
    const setNav = (on) => { document.body.classList.toggle('nav-open', on); if (scrim) scrim.hidden = !on; openBtn?.setAttribute('aria-expanded', String(on)); };
    openBtn?.addEventListener('click', () => setNav(!document.body.classList.contains('nav-open')));
    scrim?.addEventListener('click', () => setNav(false));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setNav(false); });
  })();
  // Tema: sistem terang gelap sistem. Bahasa: id ↔ en.
  document.querySelectorAll('[data-theme-toggle]').forEach((b) => b.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark' ||
      (!document.documentElement.getAttribute('data-theme') && matchMedia('(prefers-color-scheme: dark)').matches);
    const next = isDark ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (_) {}
  }));
  document.getElementById('toggleLang')?.addEventListener('click', () => {
    let cur = 'id'; try { cur = localStorage.getItem('lang') || 'id'; } catch (_) {}
    const next = cur === 'id' ? 'en' : 'id';
    try { localStorage.setItem('lang', next); } catch (_) {}
    applyI18n(next);
  });
  try { applyI18n(localStorage.getItem('lang') || 'id'); } catch (_) {}
</script>
${UI_JS}
${PROMO_JS}
</body>
</html>`;

// Pembaca naskah soal Word/PDF di browser (dipakai Bank soal dan wizard ujian).
// Halaman pemakai harus punya `const L = 'ABCDEF'` dan `let lastText = []`.
const DOC_PARSER_JS = `
      // ===== Word / PDF: ambil teks, lalu kenali pola "1. soal / A. pilihan / Jawaban: B" =====
      const loadJs = (src, test) => test() ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('Gagal memuat pembaca file. Periksa koneksi.')); document.head.appendChild(s); });
      // .docx dibaca langsung (zip + XML) supaya penomoran otomatis Word ikut terbaca:
      // level 1 jadi "1.", "2.", level berhuruf jadi "A.", "B.".
      async function docxLines(buf) {
        await loadJs('https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js', () => window.JSZip);
        const zip = await window.JSZip.loadAsync(buf);
        const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
        const xml = async (name) => { const f = zip.file(name); return f ? new DOMParser().parseFromString(await f.async('string'), 'application/xml') : null; };
        const all = (el, tag) => [...el.getElementsByTagNameNS(W, tag)];
        const at = (el, a) => el ? el.getAttributeNS(W, a) || el.getAttribute('w:' + a) : null;
        // Rumus Word (OMML) -> teks: pecahan "a/b" (campuran "3 3/4"), pangkat ^x^, indeks ~x~, akar √(x).
        const MN = 'http://schemas.openxmlformats.org/officeDocument/2006/math';
        const omml = (n) => {
          const ln = n.localName, kids = [...n.children];
          if (ln === 't') return n.textContent;
          if (/Pr$/.test(ln)) return '';
          const sub = (name) => { const c = kids.find((k) => k.localName === name); return c ? omml(c).trim() : ''; };
          if (n.namespaceURI === MN) {
            if (ln === 'f') { const a = sub('num'), b = sub('den'); return '\\u0001' + (/^\\d+$/.test(a) && /^\\d+$/.test(b) ? a + '/' + b : '(' + a + ')/(' + b + ')'); }
            if (ln === 'sSup') return sub('e') + '^' + sub('sup') + '^';
            if (ln === 'sSub') return sub('e') + '~' + sub('sub') + '~';
            if (ln === 'rad') return '√(' + sub('e') + ')';
            if (ln === 'd') return '(' + kids.filter((k) => k.localName === 'e').map((k) => omml(k).trim()).join(', ') + ')';
          }
          return kids.map(omml).join('');
        };
        const docX = await xml('word/document.xml'); if (!docX) throw new Error('Bukan file Word (.docx) yang valid.');
        const numX = await xml('word/numbering.xml'), stX = await xml('word/styles.xml');
        const fmt = {};
        if (numX) {
          const abs = {};
          all(numX, 'abstractNum').forEach((a) => { const m = {}; all(a, 'lvl').forEach((l) => { m[at(l, 'ilvl')] = at(all(l, 'numFmt')[0], 'val'); m['t' + at(l, 'ilvl')] = at(all(l, 'lvlText')[0], 'val') || ''; }); abs[at(a, 'abstractNumId')] = m; });
          all(numX, 'num').forEach((n) => { fmt[at(n, 'numId')] = abs[at(all(n, 'abstractNumId')[0], 'val')] || {}; });
        }
        const styleNum = {};
        if (stX) all(stX, 'style').forEach((st) => { const np = all(st, 'numPr')[0]; if (np) styleNum[at(st, 'styleId')] = [at(all(np, 'numId')[0], 'val'), at(all(np, 'ilvl')[0], 'val') || '0']; });
        const cnt = {}, out = [];
        for (const p of all(docX, 'p')) {
          // Format huruf ikut terbawa: **tebal**, *miring*, __garis bawah__, ~~coret~~, ^pangkat^, ~indeks~.
          const on = (rp, tag) => { const e = rp && all(rp, tag)[0]; if (!e) return false; const v = at(e, 'val'); return v !== '0' && v !== 'false' && v !== 'none'; };
          const runText = (r) => {
            const t = [...r.children].map((x) => x.localName === 't' ? x.textContent : x.localName === 'tab' ? '\\t' : '').join(''); if (!t.trim()) return t;
            const rp = all(r, 'rPr')[0], va = rp && all(rp, 'vertAlign')[0] ? at(all(rp, 'vertAlign')[0], 'val') : '';
            // Teks berwarna / distabilo (cara umum guru menandai kunci di pilihan) diberi penanda khusus.
            const col = rp && all(rp, 'color')[0], hl = rp && all(rp, 'highlight')[0], sh = rp && all(rp, 'shd')[0];
            const cv = col ? (at(col, 'val') || '').toLowerCase() : '', hv = hl ? (at(hl, 'val') || '').toLowerCase() : '', sv = sh ? (at(sh, 'fill') || '').toLowerCase() : '';
            const marked = (cv && !/^(auto|0{3}|0{6})$/.test(cv) && !(col && /^text1$|^tx1$/i.test(at(col, 'themeColor') || ''))) || (hv && hv !== 'none') || (sv && !/^(auto|f{6}|0{6})$/.test(sv));
            const lead = t.match(/^\\s*/)[0], tail = t.match(/\\s*$/)[0]; let x = t.trim();
            if (va === 'superscript') x = '^' + x + '^'; else if (va === 'subscript') x = '~' + x + '~';
            if (on(rp, 'strike')) x = '~~' + x + '~~';
            if (on(rp, 'u')) x = '__' + x + '__';
            if (on(rp, 'i')) x = '*' + x + '*';
            if (on(rp, 'b')) x = '**' + x + '**';
            if (marked) x = '\\u0002' + x + '\\u0002';
            return lead + x + tail;
          };
          // Teks biasa (w:r) dan rumus Word (m:oMath) dibaca berurutan.
          const parts = [];
          const walk = (n) => { for (const c of n.children) {
            if (c.namespaceURI === W && c.localName === 'r') parts.push(runText(c));
            else if (c.namespaceURI === MN && c.localName === 'oMath') parts.push(omml(c));
            else walk(c);
          } };
          walk(p);
          const text = parts.join('').replace(/(\\d)\\u0001/g, '$1 ').replace(/\\u0001/g, '').replace(/(\\*\\*|__|~~)\\1/g, '').replace(/\\*\\*\\s*\\*\\*/g, ' ');
          let numId = null, ilvl = '0';
          const np = all(p, 'numPr')[0];
          if (np) { numId = at(all(np, 'numId')[0], 'val'); ilvl = at(all(np, 'ilvl')[0], 'val') || '0'; }
          if (!numId) { const ps = all(p, 'pStyle')[0]; const sn = ps && styleNum[at(ps, 'val')]; if (sn) { numId = sn[0]; if (!np) ilvl = sn[1]; } }
          let pre = '';
          if (numId && numId !== '0' && text.trim()) {
            const c = cnt[numId] = cnt[numId] || {}; c[ilvl] = (c[ilvl] || 0) + 1;
            Object.keys(c).forEach((k) => { if (+k > +ilvl) c[k] = 0; });
            const f = (fmt[numId] || {})[ilvl] || (ilvl === '0' ? 'decimal' : 'lowerLetter');
            // Angka mengikuti bentuk di Word ("1.", "1)", "(1)"), supaya sub-daftar "1)" di dalam soal bisa dibedakan dari nomor soal "1.".
            const lt = (fmt[numId] || {})['t' + ilvl] || '';
            const own = lt.match(/^\\(?%\\d[.)]?$/) ? lt.replace(/%\\d/, String(c[ilvl])) : c[ilvl] + '.';
            pre = /letter/i.test(f) || (ilvl !== '0' && /alpha|abjad/i.test(f)) ? L[(c[ilvl] - 1) % 6] + '. ' : f === 'bullet' || f === 'none' ? '' : own + ' ';
          }
          out.push(pre + text);
        }
        return out;
      }
      async function pdfLines(buf) {
        const base = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
        await loadJs(base + 'pdf.min.js', () => window.pdfjsLib);
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = base + 'pdf.worker.min.js';
        const pdf = await window.pdfjsLib.getDocument({ data: buf }).promise;
        const out = [];
        for (let n = 1; n <= pdf.numPages; n++) {
          const items = (await (await pdf.getPage(n)).getTextContent()).items.filter((it) => it.str.trim());
          let y = null, line = '';
          for (const it of items) {
            const iy = Math.round(it.transform[5]);
            if (y !== null && Math.abs(iy - y) > 3) { out.push(line); line = ''; }
            line += (line && !line.endsWith(' ') && !it.str.startsWith(' ') ? ' ' : '') + it.str; y = iy;
          }
          if (line) out.push(line);
        }
        return out;
      }
      function parseLines(raw) {
        let lines = raw.join('\\n').replace(/[\\r\\u200b\\ufeff]/g, '').split('\\n').map((l) => l.replace(/\\s+/g, ' ').trim()).filter((l) => l.replace(/\\u0002/g, ''));
        lastText = lines.map((l) => l.replace(/\\u0002/g, ''));
        // Pilihan yang isinya seluruhnya berwarna/distabilo diberi tanda khusus di akhir baris; penanda lain dibuang.
        lines = lines.map((l) => {
          const m = l.match(/^((?:\\*\\*|__|\\*|~~|\\u0002)*\\s*\\(?[A-Ea-e]\\s*[.):]\\s*)/);
          let full = false;
          if (m && l.includes('\\u0002')) {
            let inside = false, inC = 0, outC = 0;
            for (let k = 0; k < l.length; k++) {
              const ch = l[k];
              if (ch === '\\u0002') { inside = !inside; continue; }
              if (k < m[0].length || /[\\s*_~]/.test(ch)) continue;
              if (inside) inC++; else outC++;
            }
            full = inC > 0 && outC === 0;
          }
          return l.replace(/\\u0002/g, '') + (full ? '\\u0003' : '');
        });
        // Penanda format yang membungkus nomor/huruf/kunci ("**1.** …", "**A. Jakarta**", "**Jawaban: B**") digeser ke belakangnya.
        lines = lines.map((l) => {
          const m = l.match(/^((?:\\*\\*|__|\\*|~~)+)(\\s*(?:(?:no\\.?|nomor|soal)?\\s*\\d{1,3}|\\(?[A-Ea-e]|jawaban|kunci(?:\\s+jawaban)?)\\s*[.):\\-=]\\s*)/i);
          if (!m) return l;
          const rest = l.slice(m[0].length), close = m[1].split('').reverse().join('');
          // Penanda hanya membungkus nomor ("**1.** soal") → buang; membungkus seluruh baris → pindah ke belakang nomor.
          return rest.startsWith(close) ? m[2] + rest.slice(close.length) : m[2] + m[1] + rest;
        }).map((l) => l.replace(/^(\\s*(?:\\d{1,3}|\\(?[A-Ea-e])\\s*[.):]\\s*)(\\*\\*|__|\\*|~~)\\2?\\s*$/, '$1'));
        // Soal Bahasa Arab: angka ١٢٣, pilihan أ ب ج د هـ, dan kunci "الجواب:" diubah ke pola biasa.
        const AL = { 'أ': 'A', 'ا': 'A', 'ب': 'B', 'ج': 'C', 'د': 'D', 'ه': 'E', 'هـ': 'E' };
        lines = lines.map((l) => {
          l = l.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660)).replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x6F0)).replace(/[٫]/g, '.');
          let m = l.match(/^\\(?(هـ|أ|ا|ب|ج|د|ه)\\s*[.)\\-:]\\s*(.+)$/);
          if (m) return AL[m[1]] + '. ' + m[2];
          m = l.match(/^(?:الجواب الصحيح|الجواب|الإجابة|الاجابة)\\s*[:：]\\s*(.+)$/);
          if (m) return 'Jawaban: ' + m[1].replace(/هـ|أ|ا|ب|ج|د|ه/g, (x) => AL[x]).replace(/\\s*[،,]\\s*/g, ', ');
          return l;
        });
        // Pilihan sebaris ("A. 3  B. 4  C. 5", juga menempel di baris soal) dipecah per baris.
        lines = lines.flatMap((l) => {
          const lower = /^\\(?[a-e]\\s*[.)]\\s/.test(l) && /\\s\\(?[b-e]\\s*[.)]\\s/.test(l);
          const upper = (l.match(/(^|\\s)\\(?[A-E]\\s*[.)]\\s/g) || []).length >= 2;
          return lower ? l.split(/\\s+(?=\\(?[b-e]\\s*[.)]\\s)/) : upper ? l.split(/\\s+(?=\\(?[A-E]\\s*[.)]\\s)/) : [l];
        });
        // Bobot per tipe ("Bobot: PG=1pt | Isian=2pt | Uraian=4pt"), di mana pun letaknya.
        const bobot = {};
        for (const l of lines) if (/bobot|skor|poin/i.test(l) && /=|:/.test(l))
          for (const m of l.matchAll(/(pilihan\\s*ganda\\s*kompleks|pgk|pilihan\\s*ganda|pg|isian(?:\\s*singkat)?|uraian|esai|essay)\\s*[=:]\\s*(\\d+(?:[.,]\\d+)?)/gi)) {
            const k = /kompleks|pgk/i.test(m[1]) ? 'pgk' : /^p/i.test(m[1]) ? 'pg' : /^isian/i.test(m[1]) ? 'isian' : 'uraian';
            bobot[k] = +m[2].replace(',', '.');
          }
        // Kunci jawaban di akhir dokumen: "Kunci Jawaban" lalu "1. B", "2. C", "11. Garuda Pancasila", atau sebaris "1. B 2. C ...".
        // Bagian sesudahnya yang bukan kunci (kisi-kisi, rubrik umum) tidak ikut dibaca.
        const keyMap = {}, rubMap = {};
        // Format huruf (tebal, garis bawah, …) diabaikan saat mengenali judul dan isi kunci.
        const plain = (l) => l.replace(/\\*\\*|__|~~|[*~^]/g, '').replace(/\\s+/g, ' ').trim();
        const ki = lines.findIndex((l0) => { const l = plain(l0); return /^kunci(\\s+jawaban)?\\s*:?\\s*$/i.test(l) || /^kunci(\\s+jawaban)?\\s*:?\\s*1\\s*[.)\\-:]/i.test(l); });
        if (ki >= 0) {
          let tail = lines.splice(ki).map(plain);
          const kk = tail.findIndex((l, i) => i > 0 && /^kisi(-|\\s)?kisi/i.test(l)); if (kk > 0) tail = tail.slice(0, kk);
          tail[0] = tail[0].replace(/^kunci(\\s+jawaban)?\\s*:?/i, '');
          let last = null, inRub = false;
          for (const l of tail) {
            const many = [...l.matchAll(/(\\d+)\\s*[.)\\-:=]?\\s*([A-Ea-e](?:\\s*,\\s*[A-Ea-e])*|benar|salah)(?=\\s|$|[.,;])/gi)];
            if (many.length >= 2) { many.forEach((m) => { keyMap[+m[1]] = m[2]; }); inRub = false; continue; }
            const m = l.match(/^(\\d{1,3})\\s*[.):\\-=]\\s*(.+)$/);
            if (m) { last = +m[1]; keyMap[last] = m[2].trim(); inRub = false; continue; }
            if (/^rubrik\\b/i.test(l)) { inRub = last !== null; continue; }
            if (inRub) (rubMap[last] = rubMap[last] || []).push(l.replace(/^[-•*]\\s*/, ''));
          }
        }
        // Judul bagian ("I. Pilihan Ganda", "II. Isian Singkat", "III. Uraian") menentukan tipe soal tanpa pilihan,
        // dan mengakhiri soal sebelumnya (petunjuk di bawah judul tidak ikut menempel ke pilihan terakhir).
        const secOf = (l0) => {
          const l = plain(l0);
          const m = l.match(/^[IVX]{1,4}\\s*[.)]\\s*(.+)$/) || l.match(/^bagian\\s+[\\wIVX]+\\s*[.:\\-]?\\s*(.+)$/i); if (!m) return null; const t = m[1].toLowerCase();
          return /kompleks/.test(t) ? 'pgk' : /pilihan\\s*ganda/.test(t) ? 'pg' : /isian|melengkapi|titik-titik/.test(t) ? 'isian'
            : /uraian|esai|essay/.test(t) ? 'uraian' : /benar|salah/.test(t) ? 'bs' : /jodoh/.test(t) ? 'jodoh' : 'lain';
        };
        let sec = null;
        const qs = []; let cur = null;
        for (let l of lines) {
          let m;
          const mk3 = l.endsWith('\\u0003'); l = l.replace(/\\u0003/g, '');
          const sc = secOf(l); if (sc) { sec = sc; cur = null; continue; }
          // Tempat jawaban siswa ("Jawab : ______", "........") bukan kunci dan bukan bagian soal.
          if (/^(?:jawab(?:an)?\\s*:?)?[\\s_.…\\-]*$/i.test(l)) continue;
          if ((m = l.match(/^(?:no\\.?|nomor|soal)?\\s*(\\(?)(\\d{1,3})\\s*([.):\\-])(?:\\s+(.*)|$)/i))) {
            const no = +m[2], d = m[1] + m[3];
            // Soal baru bila belum ada soal, atau pemisahnya sama dengan nomor soal sebelumnya dan nomornya melanjutkan.
            // "1) Saima …" di dalam soal 40 ("40.") adalah daftar di dalam soal, bukan soal baru.
            if (!cur || (d === cur.d && no > cur.no && no - cur.no <= 5)) {
              cur = { no, d, text: m[4] || '', opts: [], ans: '', sec }; qs.push(cur); continue;
            }
            if (!cur.opts.length) { cur.text = (cur.text ? cur.text + '\\n' : '') + l; cur.list = true; continue; }
          }
          if (!cur) continue;
          if ((m = l.match(/^\\(?([A-Ea-e])\\s*[.):]\\s+(.+)$/))) {
            // Pilihan berwarna/distabilo (2) atau seluruhnya tebal ("**Jakarta**", 1) dicatat sebagai calon kunci.
            const t = m[2].trim(), bold = /^\\*\\*[^*]+\\*\\*$/.test(t);
            cur.opts.push(bold ? t.slice(2, -2) : t); (cur.mk = cur.mk || []).push(mk3 ? 2 : bold ? 1 : 0); continue; }
          // Benar/Salah tabel: "Pernyataan ... (B)" atau "(Salah)".
          // Juga "(Sesuai)/(Tidak Sesuai)/(TS)", "(Fakta)/(Opini)", "(Ya)/(Tidak)": label tabel ikut terbawa.
          if ((m = l.match(/^[-•*]?\\s*(.+?)\\s*\\((B|S|Benar|Salah|Sesuai|Tidak\\s*Sesuai|TS|Fakta|Opini|Ya|Tidak)\\)\\s*$/i))) {
            const v = m[2].toLowerCase().replace(/\\s+/g, ' ');
            const kind = /sesuai|^ts$/.test(v) ? ['Sesuai', 'Tidak sesuai'] : /fakta|opini/.test(v) ? ['Fakta', 'Opini'] : /^(ya|tidak)$/.test(v) ? ['Ya', 'Tidak'] : null;
            if (kind) cur.cats = kind;
            (cur.stmts = cur.stmts || []).push([m[1], v]); continue; }
          // Menjodohkan: "Kiri -> Kanan" (juga =>, →).
          if ((m = l.match(/^[-•*]?\\s*(.+?)\\s+(?:->|=>|→)\\s+(.+)$/))) { (cur.pairs = cur.pairs || []).push([m[1], m[2]]); continue; }
          if ((m = l.match(/^(?:poin|skor|bobot|nilai)\\s*[:=]\\s*(\\d+(?:[.,]\\d+)?)\\s*$/i))) { cur.pts = +m[1].replace(',', '.'); continue; }
          if ((m = l.match(/^(jawaban|kunci|jawab|jwb|ans)\\s*[:=]\\s*(.+)$/i))) { const a = m[2].replace(/[_.…]{3,}/g, '').trim(); if (a) cur.ans = a; continue; }
          // Sesudah daftar atau kalimat yang selesai, paragraf baru dimulai di baris baru.
          if (cur.opts.length) cur.opts[cur.opts.length - 1] += ' ' + l;
          else { const nl = cur.list || /[.!?:…]$/.test(cur.text); cur.text = cur.text ? cur.text + (nl ? '\\n' : ' ') + l : l; cur.list = false; }
        }
        return qs.map((c, j) => {
          let ans = (c.ans || keyMap[c.no] || keyMap[j + 1] || '').replace(/[*_~^]/g, '').trim();
          // Tanpa baris "Jawaban:": pakai pilihan yang diberi warna/stabilo, atau yang dicetak tebal sendiri.
          if (!ans && c.mk && c.opts.length >= 2) {
            for (const lv of [2, 1]) { const hit = c.mk.map((v, k) => v === lv ? L[k] : '').filter(Boolean);
              if (hit.length && hit.length < c.opts.length) { ans = hit.join(', '); break; } }
          }
          // Poin: "Poin: 5" di soal > bobot per tipe di dokumen > 1.
          const pt = (k) => c.pts > 0 ? c.pts : bobot[k] > 0 ? bobot[k] : 1;
          const q = { row: j + 1, text: c.text.trim(), points: pt('pg') };
          if (c.stmts && c.stmts.length >= 2) { q.type = 'pgk_kategori'; q.statements = c.stmts.map((x) => x[0]); q.values = c.stmts.map((x) => (c.cats && c.cats[0] === 'Sesuai' ? /^(s|sesuai)$/ : /^(b|benar|sesuai|fakta|ya)$/).test(x[1])); if (c.cats) q.cats = c.cats; return [q, '']; }
          if (c.pairs && c.pairs.length >= 2) { q.type = 'menjodohkan'; q.left = c.pairs.map((x) => x[0]); q.right = c.pairs.map((x) => x[1]); return [q, '']; }
          if (c.opts.length >= 2) {
            const letters = ans.toUpperCase().split(/[\\s,;]+/).filter((x) => /^[A-E]$/.test(x)).map((x) => L.indexOf(x));
            q.options = c.opts;
            if (!letters.length) { q.type = 'pg'; return [q, 'Kunci jawaban belum ada']; }
            if (letters.some((x) => x >= c.opts.length)) { q.type = 'pg'; return [q, 'Kunci di luar pilihan']; }
            if (letters.length > 1) { q.type = 'pgk_centang'; q.correct_indexes = letters; q.points = pt('pgk'); } else { q.type = 'pg'; q.correct = letters[0]; }
            return [q, ''];
          }
          if (/^(benar|salah)$/i.test(ans)) { q.type = 'benar_salah'; q.correct = /^benar$/i.test(ans); return [q, '']; }
          // Soal di bagian Uraian: kunci dari dokumen jadi pedoman penilaian (beserta rubriknya), bukan jawaban isian.
          if (c.sec === 'uraian') {
            q.type = 'uraian'; q.points = pt('uraian');
            const rb = [ans, ...(rubMap[c.no] || [])].filter(Boolean).join('\\n'); if (rb) q.rubric = rb;
            return [q, ''];
          }
          if (ans) { q.type = 'isian'; q.points = pt('isian'); q.accepted = ans.split(/\\s*\\|\\s*|\\s+\\/\\s+|\\s+atau\\s+/i).map((x) => x.trim()).filter(Boolean); return [q, '']; }
          if (c.sec === 'isian') { q.type = 'isian'; q.points = pt('isian'); return [q, 'Kunci jawaban belum ada']; }
          q.type = 'uraian'; q.points = pt('uraian'); return [q, ''];
        });
      }
`;

const googleIcon = `<svg class="g" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.6 32.9 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 16 19 13 24 13c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.4 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.1-11.3-7.5l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.1 5.6l6.2 5.2C41.1 36 44 30.5 44 24c0-1.3-.1-2.3-.4-3.5z"/></svg>`;
const googleBtn = (mode: "login" | "register", label: string) => `
<a class="btn primary" href="/auth/google/start?mode=${mode}">
  <svg class="g" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.6 32.9 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 16 19 13 24 13c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.4 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.1-11.3-7.5l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.1 5.6l6.2 5.2C41.1 36 44 30.5 44 24c0-1.3-.1-2.3-.4-3.5z"/></svg>
  ${label}
</a>`.replace('class="btn primary"', 'class="btn"');

// Ulasan guru di beranda: dibaca dari tabel reviews (yang tidak disembunyikan pengelola), terbaru dulu.
type Ulasan = { author: string; context: string; rating: number; body: string };
const ulasanSection = (list: Ulasan[]) => {
  if (!list.length) return "";
  const stars = (n: number) => `<span class="rv-st" aria-label="${n} dari 5 bintang">${"★".repeat(n)}<i>${"★".repeat(5 - n)}</i></span>`;
  const card = (u: Ulasan, hide = false) => `<figure class="rv"${hide ? ' aria-hidden="true"' : ""}>${stars(u.rating)}<blockquote>${esc(u.body)}</blockquote><figcaption><b>${esc(u.author)}</b><span>${esc(u.context)}</span></figcaption></figure>`;
  // Kartu digandakan agar putaran mulus; bila sedikit, diulang sampai cukup panjang.
  let row = list; while (row.length < 6) row = row.concat(list);
  return `<section class="rvs" aria-labelledby="rvH">
    <div class="rvs-h"><h2 id="rvH">Kata guru yang sudah memakai</h2><a class="btn" href="/app/ulasan">✎ Tulis ulasan</a></div>
    <div class="rv-vp"><div class="rv-track">${row.map((u) => card(u)).join("")}${row.map((u) => card(u, true)).join("")}</div></div>
  </section>`;
};

// Gambar screenshot untuk beranda (WebP, cache 1 tahun; nama berubah bila isinya diganti).
pages.get("/img/:name{[a-z-]+\.webp}", (c) => {
  const b64 = SHOTS[c.req.param("name").replace(/\.webp$/, "")];
  if (!b64) return c.notFound();
  const bin = Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0));
  return c.body(bin, 200, { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable" });
});

// Angka pemakaian asli untuk beranda (sekolah yang sudah menjalankan ujian, ujian dikerjakan, soal di bank).
// Disimpan di cache edge 1 jam supaya hitungan tabel besar tidak dijalankan di setiap kunjungan.
type Stats = { schools: number; sessions: number; questions: number };
async function landingStats(c: { env: Parameters<typeof connectDb>[0]; executionCtx: { waitUntil(p: Promise<unknown>): void } }): Promise<Stats | null> {
  const key = new Request("https://cache.cbt-yuk/landing-stats-v1");
  try {
    const hit = await edgeCache().match(key); if (hit) return await hit.json() as Stats;
  } catch (_) { /* cache tidak tersedia (lokal) */ }
  try {
    const r = await withTenant(connectDb(c.env), { schoolId: "", role: "owner" }, (tx) => tx`select
      (select count(distinct school_id) from exam_sessions where status in ('submitted','expired'))::int as schools,
      (select count(*) from exam_sessions where status in ('submitted','expired'))::int as sessions,
      (select count(*) from questions)::int as questions`);
    const st = r[0] as unknown as Stats;
    try { c.executionCtx.waitUntil(edgeCache().put(key, new Response(JSON.stringify(st), { headers: { "Cache-Control": "public, max-age=3600", "Content-Type": "application/json" } }))); } catch (_) {}
    return st;
  } catch (_) { return null; }
}
// 57 -> "50+", 12.480 -> "12.000+": dibulatkan ke bawah supaya tidak melebih-lebihkan.
const roundDown = (n: number) => { if (n < 20) return String(n); const p = n < 100 ? 10 : n < 1000 ? 100 : 1000; return (Math.floor(n / p) * p).toLocaleString("id-ID") + "+"; };

// Pertanyaan yang sering muncul dari guru dan operator (dijawab sesuai fitur yang benar-benar ada).
const HOME_FAQ: Array<[string, string]> = [
  ["Perlu instal aplikasi?", "Tidak. CBT Yuk dibuka di browser HP, laptop, atau komputer lab. Kalau mau, bisa dipasang di layar utama seperti aplikasi."],
  ["Bisa pakai soal dari Word yang sudah ada?", "Bisa. Unggah file Word atau PDF, soal dan kuncinya terbaca otomatis. Tebal, miring, pangkat, gambar, dan pecahan ikut terbawa."],
  ["Bagaimana kalau internet sekolah putus saat ujian?", "Siswa tetap bisa mengerjakan. Jawaban tersimpan di perangkat siswa dan terkirim sendiri begitu sinyal kembali."],
  ["Bagaimana mencegah siswa curang?", "Ujian berjalan di layar penuh, setiap keluar layar tercatat, dan siswa terkunci sampai pengawas membuka. Soal dan pilihan bisa diacak, dan ujian bisa memakai token dari pengawas."],
  ["Siswa masuk pakai apa?", "Username dan PIN yang dibuat otomatis. Kartu login bisa dicetak per kelas di kertas A4."],
  ["Berapa biayanya?", "Selama masa uji coba, sekolah tidak dipungut biaya. Semua fitur bisa langsung dipakai."],
  ["Apakah data sekolah lain bisa melihat data kami?", "Tidak. Data setiap sekolah terpisah dan hanya bisa dibuka oleh guru dan admin sekolah itu sendiri."],
];

pages.get("/", async (c) => {
  const sess = await requireStaff(c.req.header("Cookie"), c.env.SESSION_SECRET, c.env);
  if (sess) return c.redirect("/app");
  let reviews: Ulasan[] = [];
  try {
    reviews = await withTenant(connectDb(c.env), { schoolId: "", role: "owner" }, (tx) =>
      tx`select author, context, rating, body from reviews where hidden = 0 order by created_at desc limit 12`) as unknown as Ulasan[];
  } catch (_) { reviews = []; }
  const stats = await landingStats(c as never);
  return c.html(base("Aplikasi CBT Sekolah untuk SD, SMP, SMA", `
    <style>
      body.public { background:
        radial-gradient(900px 500px at 85% -10%, color-mix(in srgb, var(--brand) 16%, transparent), transparent 60%),
        radial-gradient(700px 420px at -10% 10%, color-mix(in srgb, #A78BFA 14%, transparent), transparent 60%), var(--paper); }
      .top { display:flex; align-items:center; justify-content:space-between; padding: 20px 0; }
      .top a.small { font-size: 15px; font-weight: 600; color: var(--fg); text-decoration: none; padding: 10px 4px; }
      .top a.small:hover { color: var(--brand); }
      .topr { display:flex; align-items:center; gap: 20px; }
      .hero { display:grid; grid-template-columns: 1.05fr .95fr; gap: 48px; align-items:center; padding: 40px 0 56px; }
      .eyebrow { display:inline-flex; gap:8px; align-items:center; font-size: 13px; font-weight: 700; color: var(--brand); background: var(--soft);
                 border: 1px solid color-mix(in srgb, var(--brand) 20%, transparent); padding: 6px 12px; border-radius: 999px; }
      .hero h1 { font-size: clamp(34px, 4.4vw, 52px); line-height: 1.06; letter-spacing: -.035em; margin: 0 0 16px; text-wrap: balance; }
      .hero h1 em { font-style: normal; color: var(--brand); }
      .hero .lead { font-size: 18px; color: var(--mut); margin: 0 0 30px; max-width: 46ch; }
      .cta { display:flex; flex-wrap: wrap; gap: 10px; }
      .cta .btn { min-height: 52px; padding: 0 26px; font-size: 16px; border-radius: 14px; }
      .tka { display:flex; align-items:center; gap: 12px; margin-top: 16px; max-width: 460px; padding: 12px 16px; border-radius: 16px; text-decoration: none; color: #fff;
        background: linear-gradient(120deg, #F59E0B, #EA580C 45%, #DB2777); box-shadow: 0 10px 24px -14px #EA580C; transition: transform .15s, box-shadow .15s; }
      .tka, .tka b, .tka small, .tka span, .tka i { color: #fff !important; }
      .tka:hover { transform: translateY(-1px); box-shadow: 0 14px 28px -14px #EA580C; }
      .tka:focus-visible { outline: 3px solid var(--fg); outline-offset: 2px; }
      .tka i { font-style: normal; width: 38px; height: 38px; flex: 0 0 auto; border-radius: 12px; display:grid; place-items:center; background: rgba(255,255,255,.2); font-size: 18px; }
      .tka b { display:block; font-size: 15.5px; } .tka small { display:block; font-size: 13px; opacity: .95; } .tka .go { margin-left: auto; font-size: 20px; }
      @media (max-width: 520px) { .cta .btn { flex: 1 1 100%; } }
      .cta .btn.ghost { background: transparent; border-color: transparent; box-shadow:none; color: var(--fg); font-weight: 600; }
      .cta .btn.ghost b { color: var(--brand); }
      .stu { margin-top: 18px; font-size: 14px; color: var(--mut); }
      /* Ulasan: berjalan pelan dari kanan ke kiri, berhenti saat disentuh/diarahkan. */
      .rvs { margin: 8px 0 44px; }
      .rvs-h { display:flex; align-items:center; justify-content:space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 14px; }
      .rvs-h h2 { margin: 0; font-size: clamp(20px, 3vw, 26px); letter-spacing: -.02em; }
      .rvs-h .btn { min-height: 44px; }
      .rv-vp { overflow: hidden; margin: 0 -16px; padding: 4px 0 8px;
        -webkit-mask-image: linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent); mask-image: linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent); }
      .rv-track { display:flex; gap: 14px; width: max-content; padding: 0 16px; animation: rv-run 48s linear infinite; }
      .rv-vp:hover .rv-track, .rv-vp:focus-within .rv-track, .rv-vp:active .rv-track { animation-play-state: paused; }
      @keyframes rv-run { from { transform: translateX(0); } to { transform: translateX(calc(-50% - 7px)); } }
      .rv { margin: 0; width: 300px; flex: 0 0 auto; justify-content: flex-start !important; background: var(--surface); border: 1px solid var(--line); border-radius: 18px; padding: 18px 18px 16px;
        box-shadow: 0 10px 30px -18px rgba(15,23,42,.25); display:flex; flex-direction:column; justify-content:space-between; gap: 14px; }
      .rv-st { color: #F59E0B; font-size: 15px; letter-spacing: 2px; } .rv-st i { font-style: normal; color: var(--line); }
      .rv blockquote { margin: 0; font-size: 15.5px; line-height: 1.55; color: var(--fg); }
      .rv figcaption { margin-top: auto; display:flex; flex-direction:column; gap: 2px; font-size: 14px; } .rv figcaption span { color: var(--mut); font-size: 13px; }
      /* Pengguna yang mematikan efek animasi (umum di laptop Windows): tetap bergeser, tapi lebih pelan. Tetap berhenti saat diarahkan/disentuh. */
      @media (prefers-reduced-motion: reduce) { .rv-track { animation-duration: 90s; } }
      /* Ilustrasi layar ujian */
      .stats { display:grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin: 0 0 40px; }
      .stats div { background: var(--surface); border: 1px solid var(--line); border-radius: 18px; padding: 18px 20px; }
      .stats b { display:block; font-size: clamp(26px, 3.4vw, 34px); letter-spacing: -.03em; color: var(--fg); font-variant-numeric: tabular-nums; }
      .stats span { color: var(--mut); font-size: 14px; }
      @media (max-width: 640px) { .stats { grid-template-columns: 1fr; gap: 8px; } .stats div { display:flex; align-items:baseline; gap: 10px; padding: 14px 16px; } .stats b { font-size: 24px; } }
      .how { margin: 0 0 48px; padding: clamp(22px, 4vw, 40px); border-radius: 24px; color: #fff; background: radial-gradient(600px 300px at 100% 0%, rgba(255,255,255,.14), transparent 60%), linear-gradient(135deg, var(--brand), color-mix(in srgb, var(--brand) 55%, #0B1033)); box-shadow: 0 24px 48px -28px color-mix(in srgb, var(--brand) 80%, transparent); }
      .how h2 { color: #fff; margin: 0 0 18px; font-size: clamp(22px, 3vw, 28px); letter-spacing: -.02em; }
      .how ol { list-style: none; padding: 0; margin: 0 0 22px; display:grid; grid-template-columns: repeat(3, 1fr); gap: 18px; counter-reset: st; }
      .how li { counter-increment: st; display:flex; flex-direction:column; gap: 6px; }
      .how li::before { content: counter(st); width: 36px; height: 36px; border-radius: 50%; display:grid; place-items:center; font-weight: 800; color: var(--brand); background: #fff; margin-bottom: 4px; }
      .how li b { font-size: 16.5px; color: #fff; } .how li span { color: rgba(255,255,255,.85); font-size: 14.5px; line-height: 1.55; }
      .how .btn { min-height: 48px; padding: 0 24px; background: #fff; color: var(--brand); border-color: #fff; box-shadow: none; }
      .how .btn:hover { background: rgba(255,255,255,.9); }
      @media (max-width: 720px) { .how ol { grid-template-columns: 1fr; } }
      .mock .chip .ok { color: #16A34A; font-weight: 800; }
      .shots { margin: 0 0 44px; } .shots h2 { margin: 0 0 4px; font-size: clamp(22px, 3vw, 28px); letter-spacing: -.02em; } .shots > p { margin: 0 0 18px; }
      .shrow { display:grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
      .shrow figure { margin: 0; }
      .shrow img { width: 100%; height: auto; aspect-ratio: 1 / 2; object-fit: cover; object-position: top; border-radius: 22px; outline: 1px solid rgba(0,0,0,.1); outline-offset: -1px; box-shadow: 0 20px 40px -24px rgba(15,23,42,.35); background: var(--surface); }
      :root[data-theme="dark"] .shrow img { outline-color: rgba(255,255,255,.1); } @media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) .shrow img { outline-color: rgba(255,255,255,.1); } }
      .shrow figcaption { margin-top: 12px; font-size: 14.5px; color: var(--mut); } .shrow figcaption b { display:block; color: var(--fg); font-size: 16px; margin-bottom: 2px; }
      @media (max-width: 720px) { .shrow { grid-auto-flow: column; grid-template-columns: none; grid-auto-columns: 72%; overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: 6px; margin: 0 -16px; padding-left: 16px; padding-right: 16px; } .shrow figure { scroll-snap-align: start; } }
      .faq { margin: 56px 0 48px; display:grid; grid-template-columns: .8fr 1.2fr; gap: 32px; align-items: start; }
      .faq-l { position: sticky; top: 24px; } .faq-l h2 { margin: 0 0 10px; font-size: clamp(24px, 3vw, 32px); letter-spacing: -.02em; line-height: 1.15; } .faq-l p { color: var(--mut); margin: 0 0 16px; } .faq-l .btn { min-height: 46px; }
      @media (max-width: 820px) { .faq { grid-template-columns: 1fr; gap: 14px; } .faq-l { position: static; } }
      .faq details { background: var(--surface); border: 1px solid var(--line); border-radius: 16px; margin: 0 0 10px; }
      .faq summary { cursor: pointer; list-style: none; padding: 16px 48px 16px 18px; font-weight: 700; font-size: 16px; position: relative; min-height: 44px; }
      .faq summary::-webkit-details-marker { display: none; }
      .faq summary::after { content: "+"; position: absolute; right: 18px; top: 50%; transform: translateY(-50%); font-size: 22px; color: var(--brand); font-weight: 600; }
      .faq details[open] summary::after { content: "–"; }
      .faq summary:focus-visible { outline: 3px solid var(--brand); outline-offset: 2px; border-radius: 16px; }
      .faq details p { margin: 0; padding: 0 18px 16px; color: var(--mut); line-height: 1.6; }
      .mock { position: relative; }
      .mock .win { background: var(--surface); border: 1px solid var(--line); border-radius: 22px; box-shadow: 0 30px 80px rgba(15,23,42,.14); padding: 18px; }
      .mock .bar { display:flex; justify-content:space-between; align-items:center; margin-bottom: 14px; font-weight: 700; font-size: 14px; }
      .mock .time { background: var(--soft); color: var(--brand); padding: 4px 12px; border-radius: 999px; font-variant-numeric: tabular-nums; }
      .mock .nums { display:flex; gap:6px; margin-bottom: 14px; flex-wrap: wrap; }
      .mock .nums i { width:28px; height:28px; border-radius:50%; border:1.5px solid var(--line); display:grid; place-items:center; font-style:normal; font-size:12px; font-weight:700; }
      .mock .nums i.a { background: var(--brand); border-color: var(--brand); color:#fff; }
      .mock .nums i.cur { border: 2.5px solid var(--fg); }
      .mock .qt { font-weight: 600; margin: 0 0 12px; }
      .mock .op { display:flex; gap:12px; align-items:center; border:1.5px solid var(--line); border-radius: 12px; padding: 10px 12px; margin: 8px 0; font-size: 14px; }
      .mock .op i { width:26px; height:26px; border-radius:50%; border:2px solid #94A3B8; display:grid; place-items:center; font-style:normal; font-size:12px; font-weight:800; flex:0 0 auto; }
      .mock .op.on { border-color: var(--brand); background: var(--soft); } .mock .op.on i { background: var(--brand); border-color: var(--brand); color:#fff; }
      .mock .chip { position:absolute; background: var(--surface); border: 1px solid var(--line); border-radius: 14px; padding: 10px 14px; box-shadow: var(--shadow); font-size: 13px; font-weight: 700; display:flex; gap:8px; align-items:center; }
      .mock { padding: 26px 0; }
      .mock .chip.c1 { left: -18px; bottom: 4px; } .mock .chip.c2 { right: -14px; top: 4px; }
      .dotg { width:9px; height:9px; border-radius:50%; background: var(--ok); }
      .topin { min-height: 42px; border-radius: 999px; padding: 8px 18px; gap: 8px; }
      .topin svg { width: 18px; height: 18px; fill:none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
      .feats { display:grid; grid-template-columns: repeat(4, 1fr); gap: 14px; padding: 8px 0 24px; }
      .feat { background: var(--surface); border: 1px solid var(--line); border-radius: 18px; padding: 18px; box-shadow: var(--shadow); }
      .feat:nth-child(1) svg { --ic: #16A34A; } .feat:nth-child(2) svg { --ic: #DC2626; } .feat:nth-child(3) svg { --ic: #2563EB; } .feat:nth-child(4) svg { --ic: #D97706; }
      .feat svg { width: 40px; height: 40px; padding: 9px; border-radius: 12px; background: color-mix(in srgb, var(--ic, var(--brand)) 14%, transparent); color: var(--ic, var(--brand)); fill:none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
      .feat h3 { margin: 12px 0 4px; font-size: 15px; } .feat p { margin: 0; font-size: 14px; color: var(--mut); }
      @media (max-width: 860px) { .hero { grid-template-columns: 1fr; gap: 36px; padding-top: 16px; } .feats { grid-template-columns: 1fr 1fr; } .mock .chip.c1 { left: 8px; } .mock .chip.c2 { right: 8px; } }
      @media (max-width: 480px) { .feats { grid-template-columns: 1fr; } }
    </style>
    <div class="top"><a class="brand" href="/" id="secret">${LOGO}</a>
      <span class="topr"><a class="small" href="/fitur/">Fitur</a>
      <a class="btn primary topin" href="/masuk"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4h4v16h-4M10 8l4 4-4 4M14 12H3"/></svg>Masuk</a></span></div>
    <section class="hero">
      <div>
        <h1>Aplikasi CBT sekolah untuk <em>ujian online</em></h1>
        <p class="lead">Buat soal, jadwalkan ujian, awasi siswa secara langsung, dan nilai keluar otomatis. Untuk SD, SMP, dan SMA, lancar di HP maupun komputer lab.</p>
        <div class="cta">
          <a class="btn primary" href="/demo">Coba demo</a>
          <a class="btn" href="/masuk">Masuk / Daftar</a>
        </div>
        <a class="tka lt-cta" href="/latihan"><i aria-hidden="true">✎</i><span><b>Latihan TKA SD</b><small>6 paket Matematika &amp; Bahasa Indonesia, lengkap dengan pembahasan</small></span><span class="go" aria-hidden="true">›</span></a>
        <p class="stu">Tidak perlu instal. Demo tanpa daftar, langsung dicoba.</p>
      </div>
      <div class="mock" aria-hidden="true">
        <div class="win">
          <div class="bar"><span>Tryout Matematika</span><span class="time">58:12</span></div>
          <div class="nums"><i class="a">1</i><i class="a">2</i><i class="a">3</i><i class="cur">4</i><i>5</i><i>6</i><i>7</i><i>8</i></div>
          <p class="qt">4. Hasil dari ${fracHtml("3/4 + 1/2")} adalah …</p>
          <div class="op on"><i>A</i>${fracHtml("1 1/4")}</div><div class="op"><i>B</i>${fracHtml("1 1/2")}</div><div class="op"><i>C</i>${fracHtml("5/6")}</div><div class="op"><i>D</i>${fracHtml("4/6")}</div>
        </div>
        <div class="chip c1"><span class="ok">✓</span>Jawaban tersimpan otomatis</div>
        <div class="chip c2">Nilai keluar otomatis</div>
      </div>
    </section>
    <script>
      // Pintu masuk guru/admin cepat: ketuk logo 3 kali dalam 3 detik (sekali ketuk tetap ke beranda).
      (function () { let n = 0, t = 0, go; document.getElementById('secret').addEventListener('click', (e) => {
        e.preventDefault(); clearTimeout(go);
        const now = Date.now(); n = now - t < 3000 ? n + 1 : 1; if (n === 1) t = now;
        if (n >= 3) { location.href = '/masuk'; return; }
        go = setTimeout(() => { if (n === 1) location.href = '/'; n = 0; }, 700); }); })();
    </script>
    ${stats && stats.sessions >= 50 ? `<section class="stats" aria-label="Pemakaian CBT Yuk">
      <div><b>${roundDown(stats.schools)}</b><span>sekolah sudah menjalankan ujian</span></div>
      <div><b>${roundDown(stats.sessions)}</b><span>ujian dikerjakan siswa</span></div>
      <div><b>${roundDown(stats.questions)}</b><span>soal di bank soal guru</span></div>
    </section>` : ""}
    ${ulasanSection(reviews)}
    <section class="how" aria-labelledby="howH">
      <h2 id="howH">Mulai dalam 3 langkah</h2>
      <ol>
        <li><b>Daftarkan sekolah</b><span>Masuk dengan akun Google. Anda otomatis jadi admin sekolah.</span></li>
        <li><b>Masukkan siswa dan soal</b><span>Impor siswa dari Excel. Soal cukup diunggah dari file Word yang sudah ada.</span></li>
        <li><b>Buat ujian dan cetak kartu login</b><span>Pilih kelas dan jadwal, cetak kartu berisi username dan PIN, lalu awasi dari HP.</span></li>
      </ol>
      <a class="btn primary" href="/masuk">Daftarkan sekolah</a>
    </section>
    <section class="shots" aria-labelledby="shH">
      <h2 id="shH">Seperti ini di HP siswa</h2>
      <p class="muted">Tampilan asli dari Latihan TKA SD di CBT Yuk. Ujian sekolah memakai tampilan yang sama.</p>
      <div class="shrow">
        <figure><img src="/img/tka-gambar.webp" width="585" height="1170" loading="lazy" decoding="async" alt="Soal pilihan ganda dengan gambar bangun datar di layar HP"><figcaption><b>Soal bergambar</b>Gambar, pecahan, dan rumus tampil rapi di layar kecil.</figcaption></figure>
        <figure><img src="/img/tka-kategori.webp" width="585" height="1170" loading="lazy" decoding="async" alt="Soal Sesuai atau Tidak Sesuai dengan tombol pilihan per pernyataan"><figcaption><b>Bentuk soal seperti TKA</b>Pilihan ganda, PG kompleks, dan Sesuai/Tidak Sesuai.</figcaption></figure>
        <figure><img src="/img/tka-nilai.webp" width="585" height="1170" loading="lazy" decoding="async" alt="Halaman nilai 90 dengan rincian per elemen dan pembahasan"><figcaption><b>Nilai langsung keluar</b>Rincian per elemen, kunci, dan pembahasan tiap soal.</figcaption></figure>
      </div>
    </section>
    <section class="feats">
      <div class="feat"><svg viewBox="0 0 24 24"><path d="M5 12l4 4 10-10"/></svg><h3>Nilai otomatis</h3><p>Pilihan ganda, isian, menjodohkan langsung dinilai. Uraian tinggal dikoreksi.</p></div>
      <div class="feat"><svg viewBox="0 0 24 24"><path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z"/></svg><h3>Anti-curang</h3><p>Deteksi pindah tab, kunci otomatis, soal dan pilihan diacak.</p></div>
      <div class="feat"><svg viewBox="0 0 24 24"><path d="M3 12h4l3-8 4 16 3-8h4"/></svg><h3>Pantau langsung</h3><p>Lihat siapa yang sedang mengerjakan, tambah waktu, atau kumpulkan paksa.</p></div>
      <div class="feat"><svg viewBox="0 0 24 24"><path d="M7 3h10v18H7zM11 18h2"/></svg><h3>Bisa di HP</h3><p>Pasang seperti aplikasi. Jawaban tetap aman walau sinyal putus.</p></div>
    </section>
    <section class="faq" aria-labelledby="faqH">
      <div class="faq-l"><h2 id="faqH">Pertanyaan yang sering ditanyakan</h2><p>Belum menemukan jawabannya? Tanya langsung ke admin lewat WhatsApp.</p><a class="btn" href="${HELP_WA}" target="_blank" rel="noopener">Chat admin</a></div>
      <div class="faq-r">${HOME_FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>
    </section>
    <script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: HOME_FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }).replace(/</g, "\\u003c")}</script>
  `, {
    nav: false,
    seo: {
      description: SEO["Ujian sekolah online"].d,
      path: "/",
      jsonLd: SOFTWARE_JSON_LD,
    },
  }));
});


// ===== Halaman hukum (dibutuhkan layar persetujuan Google) =====
const CONTACT = "admin@bantuguruyuk.web.id";
const UPDATED = "28 Oktober 2026";
const legalPage = (title: string, body: string) => base(title, `
  <div style="padding:20px 0"><a class="brand" href="/">${LOGO}</a></div>
  <article class="card legal" style="max-width:760px;margin:8px auto 0;padding:32px">
    <h1>${title}</h1>
    <p class="muted">Terakhir diperbarui: ${UPDATED}</p>
    ${body}
  </article>
  <style>.legal h2{margin-top:26px}.legal li{margin:6px 0}.legal ul{padding-left:20px}</style>
`, { nav: false });

pages.get("/privasi", (c) => c.html(legalPage("Kebijakan Privasi", `
  <p>CBT Yuk adalah layanan ujian berbasis komputer (CBT) untuk sekolah. Halaman ini menjelaskan data apa yang kami simpan, untuk apa, dan hak Anda atasnya.</p>

  <h2>Data yang kami simpan</h2>
  <ul>
    <li><b>Staf sekolah (admin, guru, pengawas):</b> alamat email dan peran. Bila masuk dengan Google, kami menerima email, nama, dan pengenal akun Google Anda. Kami tidak meminta akses ke Gmail, Drive, kontak, atau data Google lain.</li>
    <li><b>Sekolah:</b> nama, jenjang, kode sekolah, serta nama dan nomor telepon operator saat pendaftaran.</li>
    <li><b>Siswa:</b> nama, username, kelas, jenis kelamin dan NISN (opsional), email wali (opsional), serta PIN yang disimpan dalam bentuk hash, bukan teks asli.</li>
    <li><b>Aktivitas ujian:</b> jawaban, nilai, waktu mulai dan selesai, pesan ke pengawas, serta catatan pelanggaran ujian (misalnya berpindah tab).</li>
    <li><b>Catatan audit:</b> tindakan penting staf, seperti membuat ujian atau mereset PIN.</li>
    <li><b>Cookie:</b> hanya cookie sesi untuk menjaga Anda tetap masuk. Kami tidak memakai cookie iklan atau pelacak.</li>
  </ul>

  <h2>Untuk apa data dipakai</h2>
  <p>Hanya untuk menjalankan layanan: mengautentikasi pengguna, menyelenggarakan dan menilai ujian, menampilkan hasil kepada guru dan siswa, serta mengirim email yang diminta sekolah (misalnya rapor ke wali). Kami tidak menjual data dan tidak memakainya untuk iklan.</p>

  <h2>Siapa yang bisa melihat</h2>
  <p>Data setiap sekolah terpisah dari sekolah lain. Staf hanya melihat data sekolahnya sendiri; siswa hanya melihat ujian dan hasilnya sendiri.</p>

  <h2>Pihak ketiga yang memproses data</h2>
  <ul>
    <li>Cloudflare, untuk menjalankan aplikasi dan jaringannya.</li>
    <li>Neon, untuk basis data.</li>
    <li>Google, hanya untuk fitur masuk dengan Google.</li>
    <li>Resend, hanya bila sekolah mengirim email (rapor atau undangan).</li>
  </ul>

  <h2>Penyimpanan dan penghapusan</h2>
  <p>Data disimpan selama sekolah memakai layanan. Admin sekolah dapat menghapus siswa, kelas, dan ujian dari dasbor. Untuk menghapus akun atau seluruh data sekolah, hubungi kami di <a href="mailto:${CONTACT}">${CONTACT}</a>.</p>

  <h2>Anak-anak</h2>
  <p>Siswa dapat berusia di bawah 18 tahun. Akun siswa dibuat dan dikelola oleh sekolah, dan data mereka dipakai hanya untuk keperluan pendidikan di sekolah tersebut. Orang tua atau wali dapat meminta akses atau penghapusan data melalui sekolah atau kontak di bawah.</p>

  <h2>Keamanan</h2>
  <p>Koneksi memakai HTTPS, PIN di-hash, dan akses data dibatasi per sekolah di tingkat basis data. Tidak ada sistem yang sepenuhnya bebas risiko, tetapi kami berusaha menjaga data sebaik mungkin.</p>

  <h2>Kontak</h2>
  <p>Pertanyaan atau permintaan terkait data: <a href="mailto:${CONTACT}">${CONTACT}</a>.</p>
`)));

pages.get("/syarat", (c) => c.html(legalPage("Syarat Layanan", `
  <p>Dengan memakai CBT Yuk, Anda menyetujui syarat berikut.</p>

  <h2>Layanan</h2>
  <p>CBT Yuk menyediakan alat untuk membuat soal, menyelenggarakan ujian daring, dan melihat hasilnya. Layanan diberikan apa adanya dan dapat berubah atau terhenti sewaktu-waktu, misalnya untuk pemeliharaan.</p>

  <h2>Akun</h2>
  <ul>
    <li>Admin sekolah bertanggung jawab atas akun staf dan siswa di sekolahnya.</li>
    <li>Jaga kerahasiaan akun Google dan PIN. Segera hubungi kami bila akun disalahgunakan.</li>
    <li>Jangan membagikan kunci jawaban atau akun kepada pihak yang tidak berhak.</li>
  </ul>

  <h2>Penggunaan yang dilarang</h2>
  <ul>
    <li>Mengakses data sekolah lain atau mencoba menembus pembatasan akses.</li>
    <li>Mengganggu layanan, misalnya dengan serangan atau permintaan berlebihan.</li>
    <li>Mengunggah konten yang melanggar hukum atau hak pihak lain.</li>
    <li>Berbuat curang dalam ujian atau membantu pihak lain berbuat curang.</li>
  </ul>

  <h2>Konten sekolah</h2>
  <p>Soal, nilai, dan data lain yang dimasukkan sekolah tetap milik sekolah. Sekolah memberi kami izin untuk menyimpan dan memprosesnya hanya demi menjalankan layanan. Soal yang sekolah terbitkan ke bank publik dapat diunduh siapa saja.</p>

  <h2>Batas tanggung jawab</h2>
  <p>Kami berupaya menjaga layanan tetap andal, tetapi tidak menjamin layanan bebas gangguan atau galat. Sekolah disarankan mengunduh cadangan data secara berkala dan menyiapkan rencana cadangan untuk ujian penting. Sejauh diizinkan hukum, kami tidak bertanggung jawab atas kerugian tidak langsung akibat penggunaan layanan.</p>

  <h2>Penghentian</h2>
  <p>Kami dapat membatasi atau menghentikan akses yang melanggar syarat ini. Sekolah dapat berhenti memakai layanan kapan saja dan meminta penghapusan data.</p>

  <h2>Perubahan</h2>
  <p>Syarat ini dapat diperbarui. Tanggal pembaruan tertera di atas halaman; pemakaian layanan setelah perubahan berarti Anda menyetujuinya.</p>

  <h2>Kontak</h2>
  <p><a href="mailto:${CONTACT}">${CONTACT}</a></p>
`)));

// Petunjuk pemakaian singkat untuk guru dan siswa.
// Panduan publik: per peran (admin, guru, pengawas, siswa), tanya-jawab, dan catatan "Yang baru".
const GUIDE: Array<[string, string, string, Array<[string, string]>]> = [
  ["admin", "Admin", "Menyiapkan sekolah: sekali di awal, sisanya jarang.", [
    ["Daftarkan sekolah", "Buka cbt-yuk.web.id/masuk → Sekolah baru → Daftar dengan Google. Akun Google Anda otomatis menjadi admin sekolah."],
    ["Lengkapi profil & tampilan", "Pengaturan → Profil sekolah (nama, jenjang, kontak operator). Pengaturan → Tampilan untuk logo dan warna sekolah; logo tampil di HP siswa dan kartu login."],
    ["Undang guru dan pengawas", "Pengaturan → Guru & admin → + Undang. Isi email Google mereka dan pilih peran (Guru, Pengawas, atau Admin). Setelah diundang, kirim cara masuknya lewat tombol WhatsApp yang muncul."],
    ["Masukkan siswa", "Menu Siswa → Template Excel → isi Nama dan Kelas (NISN boleh). Lalu Impor dari Excel: kelas, username, dan PIN dibuat otomatis. Bila NISN diisi, NISN dipakai sebagai username."],
    ["Cetak kartu login", "Buka kelas → Cetak kartu login. PIN siswa kelas itu diganti baru lalu kartu (nama, username, PIN, logo sekolah) siap dicetak 2 kolom di A4. Bisa juga dikirim per siswa lewat WA."],
    ["Backup data", "Pengaturan → Backup & pulihkan → Unduh file backup, simpan di Drive atau flashdisk. Pulihkan untuk mengembalikan data yang terhapus."],
  ]],
  ["guru", "Guru", "Menyiapkan soal, membuat ujian, dan melihat nilai.", [
    ["Isi bank soal", "Bank soal → Tulis soal, Upload Word/PDF, atau Contoh soal siap pakai. Ada 7 tipe: pilihan ganda, PG kompleks, benar/salah, B/S tabel, isian, uraian, dan menjodohkan. Soal Bahasa Arab juga didukung."],
    ["Upload dari Word", "Di jendela Upload, centang tipe soal dan isi jumlahnya, lalu unduh satu Template Word. Format: nomor 1. 2. 3., pilihan A. B. C., lalu baris Jawaban: B dan Poin: 2. Format tebal, miring, pangkat (m²) dan indeks (H₂O) ikut terbaca. Pilih kategori tujuan sebelum menyimpan."],
    ["Rapikan kategori", "Buka kategori: ubah nama, Atur poin (mis. total 100), Pindahkan soal, Hapus semua soal. Centang beberapa soal untuk memindah atau menghapus sekaligus. Total poin kategori tampil di atas."],
    ["Buat ujian", "Tombol Ujian di tengah → + Buat ujian. Empat langkah: judul & durasi, kelas peserta, soal (ketuk kartu kategori atau upload Word langsung), lalu jadwal dan aturan (acak soal, kunci bila curang, token, tampilkan nilai)."],
    ["Umumkan ke siswa", "Di detail ujian ketuk Umumkan ke WA: pesan berisi jadwal dan link masuk siap dikirim ke grup kelas."],
    ["Nilai dan rekap", "Nilai otomatis untuk semua tipe kecuali uraian. Detail ujian → Nilai uraian untuk menilai jawaban esai per soal. Unduh nilai (Excel) per ujian, atau Dashboard → Unduh rekap nilai (Excel) berisi lembar Detail Nilai dan Rekap per Mapel."],
    ["Administrasi", "Detail ujian → Daftar hadir & berita acara (pilih kelas, cetak/PDF), Cetak soal, Analisis soal."],
  ]],
  ["pengawas", "Pengawas", "Menjaga ujian berjalan tertib di ruangan.", [
    ["Buka layar Pantau", "Ujian → pilih ujian → Pantau. Terlihat semua siswa: belum mulai, mengerjakan, terkunci, selesai, beserta progres dan jumlah pelanggaran."],
    ["Berikan token", "Bila ujian memakai token, kode 6 huruf tampil besar di layar Pantau dan berganti tiap 15 menit. Bacakan atau tulis di papan; siswa butuh token saat pertama mulai."],
    ["Siswa terkunci", "Keluar layar penuh atau pindah aplikasi sampai batas (bawaan 3x) membuat ujian terkunci. Kode buka 6 angka tampil merah di baris siswa; bacakan ke siswa tersebut. Bila terulang lagi setelah dibuka, jawaban dikumpulkan otomatis."],
    ["Aksi per siswa", "Chat, +5 menit, jeda/lanjutkan, kumpulkan paksa, dan reset (siswa mengulang dari awal)."],
    ["Internet putus", "Siswa yang sudah membuka ujian tetap bisa mengerjakan saat sinyal hilang; jawaban tersimpan di HP dan terkirim otomatis saat tersambung (tenggang 10 menit setelah waktu habis). Di Pantau mereka tampak \"aktif X menit lalu\" sampai tersambung lagi."],
  ]],
  ["siswa", "Siswa", "Cara masuk dan mengerjakan ujian.", [
    ["Masuk", "Buka cbt-yuk.web.id/s/login, isi username (atau NISN) dan PIN dari kartu login."],
    ["Pilih ujian", "Tab Aktif berisi ujian yang bisa dikerjakan. Bila diminta, ketik token dari pengawas lalu Kerjakan."],
    ["Selama ujian", "Ujian berjalan layar penuh. Jangan keluar layar, pindah aplikasi, atau menekan tombol kembali: setiap kejadian dicatat dan bisa mengunci ujian. Tandai Ragu-ragu bila belum yakin; Daftar soal untuk melompat ke nomor lain."],
    ["Selesai", "Tekan Kumpulkan. Nilai tampil di layar selesai bila guru mengizinkan. Waktu habis = jawaban terkumpul otomatis."],
    ["Lupa PIN", "Di halaman masuk tekan Lupa PIN, isi username/NISN, lalu tekan tombol WhatsApp untuk menghubungi operator sekolah."],
  ]],
];
const FAQ: Array<[string, string]> = [
  ["Apakah CBT Yuk gratis?", "Ya, gratis selama masa uji coba. Tidak perlu instal; jalan di HP, laptop, dan komputer lab."],
  ["Bagaimana mencegah siswa curang?", "Layar penuh wajib, pindah aplikasi/split screen dicatat sebagai pelanggaran, terkunci setelah batas dan butuh kode pengawas, kumpul otomatis bila terulang, teks soal tidak bisa disalin, terjemahan otomatis browser diblok, token berganti tiap 15 menit, urutan soal dan pilihan diacak per siswa."],
  ["Bisa PG kompleks dan PG kategori seperti ANBK?", "Bisa. PG kompleks (pilih lebih dari satu) dan B/S tabel dengan label Benar/Salah, Sesuai/Tidak sesuai, Fakta/Opini, Ya/Tidak, dan lainnya."],
  ["Bisa soal Bahasa Arab?", "Bisa. Tulisan Arab otomatis kanan-ke-kiri dengan huruf yang lebih besar. Upload Word mengenali pilihan أ ب ج د dan kunci الجواب. Gunakan Word, bukan PDF, untuk soal Arab."],
  ["Soal hasil upload masuk kategori mana?", "Ke kategori yang Anda pilih di kolom \"Simpan ke kategori\" sebelum menyimpan (otomatis terisi kategori yang sedang dibuka). Soal yang terlanjur salah tempat bisa dicentang lalu dipindahkan."],
  ["Bagaimana bila internet sekolah putus?", "Siswa yang sudah membuka ujian tetap bisa mengerjakan; jawaban tersimpan di HP dan terkirim otomatis saat tersambung."],
  ["Siswa pakai HP sendiri, aman?", "Aman. Data siswa hanya terlihat oleh sekolahnya. Siswa masuk dengan username dan PIN, tanpa email."],
  ["Bagaimana guru masuk dari halaman siswa?", "Ketuk logo CBT Yuk 3 kali di halaman masuk siswa, atau buka cbt-yuk.web.id/masuk."],
];
const NEWS: Array<[string, string]> = [
  ["17 Nov 2026", "Mode internet putus: ujian tetap jalan saat sinyal hilang."],
  ["16 Nov 2026", "Bank soal: centang lalu pindahkan/hapus sekaligus, Atur poin, total poin per kategori, Poin: dari Word."],
  ["15 Nov 2026", "Upload ke kategori pilihan, ubah nama/hapus kategori."],
  ["14 Nov 2026", "Format tebal/miring/pangkat/indeks dari Word ikut terimpor; rekap nilai Excel dengan lembar per mapel."],
  ["9 Nov 2026", "Logo sekolah di HP siswa dan kartu login, soal Bahasa Arab, B/S tabel, label kategori."],
  ["8 Nov 2026", "Layar Pantau baru, token ujian, beranda siswa bertab, daftar hadir & berita acara, menjodohkan tarik garis, bagikan ke WhatsApp."],
];
pages.get("/panduan", (c) => {
  const share = `https://wa.me/?text=${encodeURIComponent("Panduan CBT Yuk (ujian sekolah online): https://cbt-yuk.web.id/panduan")}`;
  const tabs = [...GUIDE.map(([k, t]) => [k, t]), ["faq", "Tanya-jawab"], ["baru", "Yang baru"]];
  return c.html(base("Panduan", `
    <style>
      .pg { max-width: 820px; margin: 0 auto; padding-bottom: 32px; }
      .pg-top { display:flex; justify-content:space-between; align-items:center; padding: 18px 0; }
      .pg h1 { margin: 0 0 4px; } .pg .sub { margin: 0 0 16px; }
      .ptabs { display:flex; gap: 6px; overflow-x: auto; padding-bottom: 4px; margin-bottom: 14px; position: sticky; top: 0; background: var(--paper); z-index: 5; padding-top: 6px; }
      .ptabs a { white-space: nowrap; border: 1.5px solid var(--line); border-radius: 999px; padding: 7px 14px; font-weight: 600; font-size: 14px; color: var(--fg); text-decoration: none; background: var(--surface); }
      .ptabs a[aria-current="true"] { background: var(--brand); border-color: var(--brand); color: var(--brand-ink); }
      .psec { display: none; } .psec.on { display: block; }
      .psteps { list-style: none; padding: 0; margin: 0; counter-reset: s; }
      .psteps li { display:flex; gap: 14px; padding: 14px 0; border-top: 1px solid var(--line); } .psteps li:first-child { border-top: none; }
      .psteps li::before { counter-increment: s; content: counter(s); width: 32px; height: 32px; border-radius: 50%; flex: 0 0 auto; display:grid; place-items:center; font-weight: 800; background: var(--soft); color: var(--brand); }
      .psteps b { display:block; } .psteps p { margin: 2px 0 0; color: var(--mut); }
      .faq details { border-top: 1px solid var(--line); padding: 12px 0; } .faq details:first-of-type { border-top: none; } .faq summary { font-weight: 700; cursor: pointer; } .faq p { color: var(--mut); margin: 8px 0 0; }
      .news li { list-style: none; display:flex; gap: 12px; padding: 10px 0; border-top: 1px solid var(--line); } .news ul { padding: 0; margin: 0; } .news li:first-child { border-top: none; }
      .news time { flex: 0 0 96px; color: var(--brand); font-weight: 700; font-size: 13.5px; }
    </style>
    <div class="pg">
      <div class="pg-top"><a class="brand" href="/">${LOGO}</a><a class="btn" href="${share}" target="_blank" rel="noopener">Bagikan ke WA</a></div>
      <h1>Panduan CBT Yuk</h1>
      <p class="sub">Pilih peran Anda. Setiap langkah singkat dan bisa langsung dipraktikkan.</p>
      <nav class="ptabs" aria-label="Bagian panduan">${tabs.map(([k, t]) => `<a href="#${k}" data-t="${k}">${t}</a>`).join("")}</nav>
      ${GUIDE.map(([k, t, d, steps]) => `<section class="card psec" id="${k}"><h2>${t}</h2><p class="muted" style="margin-top:-4px">${d}</p>
        <ol class="psteps">${steps.map(([h, x]) => `<li><div><b>${esc(h)}</b><p>${esc(x)}</p></div></li>`).join("")}</ol></section>`).join("")}
      <section class="card psec faq" id="faq"><h2>Tanya-jawab</h2>${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</section>
      <section class="card psec news" id="baru"><h2>Yang baru</h2><ul>${NEWS.map(([d, x]) => `<li><time>${d}</time><span>${esc(x)}</span></li>`).join("")}</ul></section>
      <p class="muted" style="text-align:center">Masih bingung? <a href="${FEEDBACK_WA}" target="_blank" rel="noopener">Tanya lewat WhatsApp</a></p>
    </div>
    <script>
      const show = () => { const k = (location.hash.slice(1) || 'guru');
        document.querySelectorAll('.psec').forEach((s) => s.classList.toggle('on', s.id === k));
        document.querySelectorAll('.ptabs a').forEach((a) => a.setAttribute('aria-current', String(a.dataset.t === k))); };
      addEventListener('hashchange', () => { show(); scrollTo(0, 0); }); show();
    </script>
  `, { nav: false }));
});

// Tentang & kontak (publik).
pages.get("/tentang", (c) => c.html(base("Tentang", `
  <div style="padding:20px 0"><a class="brand" href="/">${LOGO}</a></div>
  <article class="card" style="max-width:720px;margin:8px auto 16px;padding:28px">
    <h1>Tentang CBT Yuk</h1>
    <p>CBT Yuk adalah aplikasi ujian berbasis komputer untuk SD, SMP, dan SMA. Guru menulis atau mengunggah soal, membuat ujian, mengawasi siswa secara langsung, dan nilai keluar otomatis. Siswa cukup membuka browser di HP atau komputer lab, tanpa instal.</p>
    <p>Dibuat untuk sekolah Indonesia, dengan tampilan sederhana supaya guru dan siswa tidak bingung.</p>
  </article>
  <section class="card" id="kontak" style="max-width:720px;margin:0 auto;padding:28px;scroll-margin-top:20px">
    <h2>Kontak</h2>
    <p class="muted" style="margin-top:0">Ada pertanyaan, kendala, atau ide? Hubungi kami.</p>
    <div class="row">
      <a class="btn primary" href="${FEEDBACK_WA}" target="_blank" rel="noopener">WhatsApp ${WA_DISPLAY}</a>
      <a class="btn" href="mailto:admin@bantuguruyuk.web.id">admin@bantuguruyuk.web.id</a>
    </div>
  </section>
`, { nav: false })));

pages.get("/register", (c) => {
  // Butuh cookie pending_registration (diset oleh /auth/google/callback mode=register).
  const hasPending = (c.req.header("Cookie") ?? "").includes("pending_registration=");
  const notice = hasPending ? "" : `
    <p class="err">Masuk dengan Google dulu untuk mendaftarkan sekolah.</p>
    <p><a class="btn primary" href="/auth/google/start?mode=register">Masuk dengan Google &amp; daftar</a></p>`;
  return c.html(base("Daftar sekolah", `
    <div style="padding:20px 0"><a class="brand" href="/">${LOGO}</a></div>
    <div class="card" style="max-width:540px;margin:16px auto 0;padding:28px">
      <h1>Daftarkan sekolah Anda</h1>
      <p class="sub">Gratis selama masa uji coba. Akun Google Anda menjadi admin pertama sekolah ini.</p>
      ${notice}
      <form id="f" ${hasPending ? "" : "style=\"opacity:.5;pointer-events:none\""}>
        <label>Nama sekolah</label>
        <input name="name" required placeholder="SMA Nusantara 1">
        <label>Jenjang</label>
        <select name="level" required>
          <option value="SD">SD</option>
          <option value="SMP">SMP</option>
          <option value="SMA" selected>SMA</option>
          <option value="CAMPURAN">Campuran (SD-SMA)</option>
        </select>
        <label>NPSN <span class="muted">(opsional)</span></label>
        <input name="npsn" placeholder="12345678">
        <label>Nama operator</label>
        <input name="operator_name" required placeholder="Pak/Bu ...">
        <label>No. HP operator</label>
        <input name="operator_phone" required placeholder="08...">
        <div class="row">
          <button class="primary" type="submit">Daftar sekolah</button>
          <a class="btn" href="/">Batal</a>
        </div>
        <p class="err" id="err" hidden></p>
      </form>
    </div>
    <script>
      const f = document.getElementById('f'), err = document.getElementById('err');
      f?.addEventListener('submit', async (e) => {
        e.preventDefault();
        err.hidden = true;
        const d = Object.fromEntries(new FormData(f));
        const r = await fetch('/auth/register-school', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(d), credentials: 'same-origin',
        });
        if (r.ok) { try { sessionStorage.removeItem('reg_form'); } catch (_) {} location.href = '/app'; return; }
        const j = await r.json().catch(() => ({ error: 'gagal' }));
        // Sesi Google untuk pendaftaran habis: simpan isian, masuk Google lagi, lalu formulir terisi kembali.
        if (/pending/.test(j.error || '')) {
          try { sessionStorage.setItem('reg_form', JSON.stringify(d)); } catch (_) {}
          err.textContent = 'Sesi masuk Google sudah habis. Menyambungkan ulang, isian Anda tetap tersimpan…';
          err.hidden = false; setTimeout(() => { location.href = '/auth/google/start?mode=register'; }, 1500); return;
        }
        err.textContent = j.error || ('Gagal mendaftar (kode ' + r.status + '). Coba lagi.');
        err.hidden = false;
      });
      // Isian yang tersimpan sebelum masuk ulang Google dipulihkan.
      try { const sv = JSON.parse(sessionStorage.getItem('reg_form') || 'null'); if (sv && f) for (const [k, v] of Object.entries(sv)) { const el = f.elements[k]; if (el) el.value = v; } } catch (_) {}
    </script>
  `, { nav: false }));
});

pages.get("/app", async (c) => {
  const sess = await requireStaff(c.req.header("Cookie"), c.env.SESSION_SECRET, c.env);
  if (!sess) return c.redirect("/");
  const sql = connectDb(c.env);
  // Query dikirim sekaligus (pipelined) dalam satu transaksi, bukan satu per satu.
  const [school, n, live, recent, owner, dcls, me, recentRes, recentScores] = await withTenant(sql, { schoolId: sess.sid, role: sess.role, userId: sess.uid }, async (tx) => {
    const [sc, cnt, lv, rc, ow, cl, me, rx] = await Promise.all([tx`select name, code, level from schools where id = ${sess.sid}`, tx`select
        (select count(*) from classes)::int as classes,
        (select count(*) from students where active)::int as students,
        (select count(*) from questions)::int as questions,
        (select count(*) from exams)::int as exams,
        (select count(*) from exams e where exists (select 1 from exam_classes ec where ec.exam_id = e.id)
           and e.status in ('open','scheduled','closed'))::int as published,
        (select count(*) from exam_sessions where status = 'active' and last_seen_at > now() - interval '2 minutes')::int as online,
        (select count(*) from exam_sessions where status = 'submitted' and started_at > now() - interval '7 days')::int as week_submits,
        (select coalesce(round(avg(final_score)::numeric, 1), 0) from scores) as avg_score`,
      tx`select e.id, e.title, e.ends_at,
        (select count(*) from exam_sessions s where s.exam_id = e.id and s.status = 'active')::int as working,
        (select count(*) from exam_sessions s where s.exam_id = e.id and s.status in ('submitted','expired'))::int as done,
        (select count(*) from exam_sessions s where s.exam_id = e.id and s.status = 'locked')::int as locked,
        (select count(*) from students st join exam_classes ec on ec.class_id = st.class_id where ec.exam_id = e.id and st.active)::int as total
      from exams e where e.status = 'open' order by e.ends_at nulls last, e.title limit 6`,
      tx`select id, title, status, starts_at from exams
      where status in ('draft','scheduled') order by coalesce(starts_at, created_at) limit 4`,
      tx`select 1 from system_owners where email = ${sess.email.toLowerCase()}`,
      tx`select id, name from classes order by name`,
      tx`select name, email from users where id = ${sess.uid}`,
      // Ujian terakhir yang sudah ada hasilnya (untuk ringkasan lintas ujian).
      tx`select e.id, e.title, e.scoring_config,
          (select count(*) from exam_sessions s where s.exam_id = e.id and s.status in ('submitted','expired')) as done,
          (select max(s.finished_at) from exam_sessions s where s.exam_id = e.id) as last_at
        from exams e where exists (select 1 from exam_sessions s where s.exam_id = e.id and s.status in ('submitted','expired'))
        order by last_at desc limit 3`]);
    const ids = (rx as unknown as Array<{ id: string }>).map((x) => x.id);
    const scs = ids.length ? await tx`select exam_id, final_score from scores where exam_id in ${tx(ids)} and final_score is not null` : [];
    return [sc[0] as { name: string; code: string; level: string } | undefined, cnt[0], lv, rc, ow.length > 0, cl, me[0], rx, scs] as const;
  });
  const k = n as { classes: number; students: number; questions: number; exams: number; published: number;
    online: number; week_submits: number; avg_score: string };
  const steps: Array<[boolean, string, string, string, string]> = [
    [k.classes > 0, "Buat kelas", "Misalnya X-IPA-1. Siswa dan ujian dikelompokkan per kelas.", "/app/students", "Buat kelas"],
    [k.students > 0, "Masukkan siswa", "Satu per satu atau sekaligus dari Excel. Username dan PIN dibuat otomatis.", "/app/students", "Tambah siswa"],
    [k.questions > 0, "Masukkan soal", "Ketik langsung, atau unggah file Word/PDF yang sudah ada. Pilihan ganda, isian, uraian, menjodohkan, dan lainnya.", "/app/questions", "Buka bank soal"],
    [k.published > 0, "Buat & jadwalkan ujian", "Pilih soal, kelas peserta, durasi, lalu buka ujiannya.", "/app/exams/new", "Buat ujian"],
  ];
  const doneCount = steps.filter((x) => x[0]).length;
  const nextIdx = steps.findIndex((x) => !x[0]);
  const stepList = steps.map(([ok, title, desc, href, cta], i) => `
    <li class="${ok ? "done" : i === nextIdx ? "next" : ""}">
      <span class="dot">${ok ? "✓" : i + 1}</span>
      <span class="txt"><b>${title}</b><span>${desc}</span></span>
      ${ok ? "" : `<a class="btn ${i === nextIdx ? "primary" : ""}" href="${href}">${cta}</a>`}
    </li>`).join("");

  type L = { id: string; title: string; ends_at: string | null; working: number; done: number; locked: number; total: number };
  const runCards = (live as unknown as L[]).filter((e) => e.working + e.locked > 0).map((e) => `
    <a class="runc" href="/app/exams/${esc(e.id)}/live">
      <span class="rt"><span class="ldot"></span><b>${esc(e.title)}</b><span class="chev">Pantau ›</span></span>
      <span class="rn"><span><b>${e.working}</b>mengerjakan</span><span class="${e.locked ? "lk" : ""}"><b>${e.locked}</b>terkunci</span><span><b>${e.done}</b>selesai</span><span><b>${Math.max(0, e.total - e.working - e.locked - e.done)}</b>belum mulai</span></span>
    </a>`).join("");
  const liveRows = (live as unknown as L[]).map((e) => `
    <div class="live-row">
      <span class="live-dot" aria-hidden="true"></span>
      <span class="txt"><b>${esc(e.title)}</b><br><span class="muted">${e.working} sedang mengerjakan · ${e.done} selesai${e.ends_at ? ` · tutup ${new Date(e.ends_at).toLocaleString("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "medium", timeStyle: "short" })}` : ""}</span></span>
      <a class="btn" href="/app/exams/${esc(e.id)}/live">Pantau</a>
    </div>`).join("") || `<div class="empty">Belum ada ujian yang sedang dibuka.<br><a class="btn" style="margin-top:12px" href="/app/exams">Lihat semua ujian</a></div>`;

  const meRow = me as { name: string | null; email: string } | undefined;
  const teacher = (meRow?.name && meRow.name.trim()) || (meRow?.email ?? sess.email).split("@")[0];
  const loginUrl = new URL(c.req.url).origin + "/s/login";
  const sByExam = new Map<string, number[]>();
  for (const r of recentScores as unknown as Array<{ exam_id: string; final_score: unknown }>) { const v = Number(r.final_score); if (!Number.isFinite(v)) continue; const a = sByExam.get(r.exam_id) ?? []; a.push(v); sByExam.set(r.exam_id, a); }
  const lastRes = (recentRes as unknown as Array<{ id: string; title: string; scoring_config: unknown; done: unknown }>).map((x) => {
    let cfg: { kkm?: unknown } = {}; try { cfg = typeof x.scoring_config === "string" ? JSON.parse(x.scoring_config || "{}") : (x.scoring_config as object) ?? {}; } catch (_) { /* */ }
    const kkm = Number.isFinite(Number(cfg.kkm)) ? Number(cfg.kkm) : 75, sc = sByExam.get(x.id) ?? [];
    const passed = sc.filter((v) => v >= kkm).length;
    return { id: x.id, title: x.title, done: Number(x.done), kkm, scored: sc.length, passed, remedial: sc.length - passed,
      avg: sc.length ? Math.round((sc.reduce((a, b) => a + b, 0) / sc.length) * 10) / 10 : null };
  });
  type R = { id: string; title: string; status: string; starts_at: string | null };
  const upcoming = (recent as unknown as R[]).map((e) => `
    <div class="live-row"><span class="txt"><b>${esc(e.title)}</b><br><span class="muted">${e.status === "draft" ? "Draf, belum dijadwalkan" : `Dibuka ${e.starts_at ? new Date(e.starts_at).toLocaleString("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "medium", timeStyle: "short" }) : ""}`}</span></span>
    <a class="btn" href="/app/exams/${esc(e.id)}">Atur</a></div>`).join("");

  return c.html(base("Dashboard", `
    ${owner ? `<a class="card" href="/owner" style="display:flex;justify-content:space-between;align-items:center;text-decoration:none;color:inherit;padding:14px 20px"><span><b>Pemantauan layanan</b> <span class="muted">· lihat semua sekolah uji coba</span></span><span>→</span></a>` : ""}
    <section class="dhero">
      <p class="dh-eyebrow">${new Date(Date.now() + 7 * 3600_000).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" })}</p>
      <h1>Halo, ${esc(teacher)}</h1>
      <p class="dh-sub">${esc(school?.name ?? "Sekolah")}</p>
      <div class="dh-link"><span>Link login siswa</span><code>${esc(loginUrl)}</code>
        <button type="button" data-copy="${esc(loginUrl)}">Salin</button>
        <a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`Silakan masuk ujian di ${loginUrl} memakai username dan PIN dari kartu login.`)}">Bagikan ke WhatsApp</a></div>
      <a class="btn dh-cta" href="/app/exams/new">+ Buat ujian baru</a>
    </section>
    ${lastRes.length ? `<section class="card dlast" aria-labelledby="dlH"><h2 id="dlH">Hasil ujian terakhir</h2>
      ${lastRes.map((x, i) => `<a class="dl-row${i === 0 ? " first" : ""}" href="/app/exams/${esc(x.id)}/results"><span class="dl-t"><b>${esc(x.title)}</b><span>${x.done} siswa selesai · KKM ${x.kkm}</span></span>
        <span class="dl-n"><b>${x.avg === null ? "–" : x.avg.toLocaleString("id-ID", { maximumFractionDigits: 1 })}</b><span>rata-rata</span></span>
        <span class="dl-n"><b>${x.scored ? `${x.passed}/${x.scored}` : "–"}</b><span>tuntas</span></span>${x.remedial ? `<span class="rb warn">${x.remedial} remedial</span>` : ""}<span class="chev" aria-hidden="true">›</span></a>`).join("")}
    </section>` : ""}
    <script>document.addEventListener('click', async (e) => { const b = e.target.closest('[data-copy]'); if (!b) return; try { await navigator.clipboard.writeText(b.dataset.copy); toast('Link disalin.', 'ok'); } catch (_) { toast('Salin manual: ' + b.dataset.copy); } });</script>

    ${runCards ? `<h2 class="runh">Ujian berlangsung sekarang</h2><div class="runs">${runCards}</div>` : ""}
    <div class="quick">
      <a href="/app/questions?tulis=1"><span class="qi">${icon("M4 20h4L19 9l-4-4L4 16zM14 6l4 4")}</span><b>Tulis soal</b></a>
      <a href="/app/questions?upload=1"><span class="qi">${icon("M12 16V4M7 9l5-5 5 5M5 20h14")}</span><b>Upload soal</b></a>
      <a href="${AI_SOAL}" target="_blank" rel="noopener" class="ai"><span class="qi">${icon("m18 16 4-4-4-4M6 8l-4 4 4 4M14.5 4l-5 16")}</span><b>Buat soal dengan AI</b></a>
      <a href="/app/students"><span class="qi">${icon("M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0")}</span><b>Siswa & kelas</b></a>
    </div>

    ${doneCount < steps.length ? `
    <div class="card">
      <h2 style="margin-bottom:2px">Mulai di sini</h2>
      <p class="muted" style="margin:0">${doneCount} dari ${steps.length} langkah selesai. Ikuti urutannya; setiap langkah tercentang otomatis. Bingung? <a href="${HELP_WA}" target="_blank" rel="noopener">Chat admin</a>.</p>
      <div class="progress"><i style="width:${(doneCount / steps.length) * 100}%"></i></div>
      <ol class="steps" style="margin-top:8px">${stepList}</ol>
    </div>` : ""}

    <style>
      .dhero { position: relative; overflow: hidden; color: #fff; border-radius: 24px; padding: 22px 22px 20px; margin-bottom: 14px;
               background: var(--brand); }
      .dhero h1 { color: #fff; margin: 2px 0 2px; font-size: clamp(22px, 5vw, 30px); }
      .dh-eyebrow { margin: 0; font-size: 13px; } .dh-sub { margin: 0; font-size: 14px; } .dh-sub b { color: #fff; }
      .dh-stats { display:grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin: 16px 0; }
      .dh-stats div { background: rgba(255,255,255,.14); border: 1px solid rgba(255,255,255,.2); border-radius: 14px; padding: 10px 12px; }
      .dh-stats b { display:flex; align-items:center; gap: 6px; font-size: 22px; font-weight: 800; font-variant-numeric: tabular-nums; } .dh-stats span { font-size: 12px; opacity: .85; }
      .dh-link { display:flex; flex-wrap: wrap; gap: 8px; align-items:center; margin: 14px 0; }
      .dh-link span { width: 100%; font-size: 13px; } .dh-link code { background: rgba(0,0,0,.22); border: 0; color: #fff; font-size: 14px; padding: 10px 12px; }
      .dh-link button, .dh-link .btn { min-height: 44px; background: transparent; color: #fff; border-color: rgba(255,255,255,.55); }
      .dlast h2 { margin-bottom: 6px; }
      .dl-row { display:flex; align-items:center; gap: 14px; padding: 12px 0; border-top: 1px solid var(--line); text-decoration: none; color: var(--fg); min-height: 44px; }
      .dl-row.first { border-top: 0; } .dl-t { flex: 1; min-width: 0; } .dl-t b { display:block; overflow:hidden; text-overflow: ellipsis; white-space: nowrap; } .dl-t span, .dl-n span { font-size: 12.5px; color: var(--mut); }
      .dl-n { display:flex; flex-direction:column; align-items:flex-end; } .dl-n b { font-variant-numeric: tabular-nums; font-size: 17px; }
      .dlast .rb { display:inline-flex; font-size: 12.5px; font-weight: 700; padding: 3px 8px; border-radius: 8px; color: #9A3412; background: #FFEDD5; white-space: nowrap; }
      :root[data-theme="dark"] .dlast .rb { color: #FDBA74; background: #431407; }
      @media (max-width: 560px) { .dl-row { flex-wrap: wrap; gap: 6px 14px; } .dl-t { flex-basis: 100%; } }
      .dh-cta { width: 100%; min-height: 52px; background: #fff; color: #0F172A; border-color: #fff; font-size: 16px; }
      @media (max-width: 560px) { .dh-stats { grid-template-columns: 1fr 1fr; } }
      .quick { display:grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 16px; }
      .quick a { display:flex; flex-direction:column; align-items:center; gap: 8px; padding: 14px 8px; text-align:center; background: var(--surface); border: 1px solid var(--line);
                 border-radius: 18px; box-shadow: var(--shadow); color: var(--fg); text-decoration: none; font-size: 13.5px; }
      main .quick a { color: var(--fg); text-decoration: none; }
      .quick .qi { width: 44px; height: 44px; border-radius: 14px; background: var(--soft); color: var(--brand); display:grid; place-items:center; }
      .quick .qi svg { width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
      .quick a.ai .qi { background: linear-gradient(135deg, #A855F7, #EC4899); color: #fff; }
      @media (max-width: 560px) { .quick { grid-template-columns: 1fr 1fr; } }
      .rkp { display:flex; gap: 8px; flex-wrap: wrap; width: 100%; } .rkp select { flex: 1 1 140px; width: auto; }
      .runh { margin: 4px 0 8px; font-size: 17px; } .runs { display:grid; gap: 10px; margin-bottom: 14px; }
      .runc { display:block; background: var(--surface); border: 1.5px solid color-mix(in srgb, var(--ok) 45%, var(--line)); border-radius: 18px; padding: 14px 16px; color: var(--fg); text-decoration: none; box-shadow: var(--shadow); }
      main a.runc { color: var(--fg); text-decoration: none; }
      .runc .rt { display:flex; align-items:center; gap: 8px; } .runc .rt b { flex: 1; } .runc .chev { color: var(--brand); font-weight: 700; font-size: 14px; }
      .runc .ldot { width: 10px; height: 10px; border-radius: 50%; background: var(--ok); box-shadow: 0 0 0 4px color-mix(in srgb, var(--ok) 20%, transparent); }
      .runc .rn { display:grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-top: 10px; }
      .runc .rn span { background: var(--paper); border-radius: 10px; padding: 6px; text-align:center; font-size: 12px; color: var(--mut); display:flex; flex-direction:column; }
      .runc .rn b { font-size: 18px; color: var(--fg); } .runc .rn .lk { background: #FEF2F2; } .runc .rn .lk b { color: var(--danger); }
      .two:has(> .card:only-child) { grid-template-columns: 1fr; }
    </style>

    <div class="two">
      ${runCards ? "" : `<div class="card"><h2>Sedang berjalan</h2>${liveRows}</div>`}
      <div class="card">
        <h2>Akan datang</h2>
        ${upcoming || `<p class="muted" style="margin:0">Tidak ada draf atau ujian terjadwal.</p>`}
        <h2 style="margin-top:22px">Unduh</h2>
        <div class="row" style="margin-top:0">
          ${sess.role === "proctor" ? "" : `<form action="/api/reports/rekap.xlsx" method="get" class="rkp"><select name="kelas" aria-label="Kelas"><option value="">Semua kelas</option>${(dcls as unknown as Array<{ id: string; name: string }>).map((x) => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join("")}</select><button type="submit"><svg class="bi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>Unduh rekap nilai (Excel)</button></form>`}
          ${sess.role === "admin" ? `<a class="btn" href="/api/reports/backup.json">Backup data</a>` : ""}
        </div>
      </div>
    </div>
  `, { role: sess.role }));
});

pages.get("/app/students", async (c) => {
  const sess = await requireStaff(c.req.header("Cookie"), c.env.SESSION_SECRET, c.env);
  if (!sess) return c.redirect("/");
  const kelas = c.req.query("kelas") ?? "";
  const sql = connectDb(c.env);
  const [classes, students, schoolRow] = await withTenant(sql, { schoolId: sess.sid, role: sess.role, userId: sess.uid }, async (tx) => Promise.all([
    tx`select id, name, grade, year from classes order by year desc, grade nulls last, name`,
    tx`select s.id, s.name, s.username, s.gender, s.nisn, s.class_id, s.guardian_email
       from students s order by s.name limit 2000`,
    tx`select name, color, logo_key is not null as has_logo from schools where id = ${sess.sid}`,
  ]));
  const SCH = (schoolRow as unknown as Array<{ name: string; color: string | null; has_logo: boolean }>)[0] ?? { name: "", color: null, has_logo: false };
  type Cls = { id: string; name: string; grade: number | null; year: string };
  type Stu = { id: string; name: string; username: string; gender: "L" | "P" | null; nisn: string | null; class_id: string | null; guardian_email: string | null };
  const cl = classes as unknown as Cls[], st = students as unknown as Stu[];
  const known = new Set(cl.map((x) => x.id));
  const inClass = (id: string) => st.filter((x) => id === "none" ? !x.class_id || !known.has(x.class_id) : x.class_id === id);
  const cur = kelas === "none" ? { id: "none", name: "Tanpa kelas", grade: null, year: "" } : cl.find((x) => x.id === kelas);
  const classOpts = cl.map((x) => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join("");
  const hue = (t: string) => [217, 160, 262, 340, 25, 190, 45, 290][[...t].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 8];
  const folder = (id: string, name: string, sub: string) => `<a class="folder" href="/app/students?kelas=${esc(id)}" style="--h:${hue(name)}"><span class="fi">${esc(name.charAt(0).toUpperCase())}</span><span class="ft"><b>${esc(name)}</b><span>${sub}</span></span><span class="chev">›</span></a>`;

  const listView = `
    <div class="page-head">
      <div><h1>Siswa</h1><p>${st.length} siswa di ${cl.length} kelas. Ketuk kelas untuk melihat dan menambah siswanya.</p></div>
      <div class="row" style="margin:0"><button type="button" id="btnTpl"><svg class="bi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>Template Excel</button><button type="button" class="primary" id="btnImport"><svg class="bi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M5 20h14"/></svg>Impor dari Excel</button></div>
    </div>
    <div class="folders">
      ${cl.map((x) => folder(x.id, x.name, `${inClass(x.id).length} siswa${x.grade ? ` · Kelas ${x.grade}` : ""} · ${esc(x.year)}`)).join("")}
      ${inClass("none").length ? folder("none", "Tanpa kelas", `${inClass("none").length} siswa`) : ""}
      <button type="button" class="folder add" id="newClass"><span class="fi">+</span><span class="ft"><b>Kelas baru</b><span>mis. 7A atau X-IPA-1</span></span></button>
    </div>
    <div class="card tip"><b>Cara cepat:</b> unduh <b>Template Excel</b>, isi <b>Nama</b> dan <b>Kelas</b> (NISN boleh kosong), lalu <b>Impor</b>. Kelas dibuat otomatis, username dan PIN dibuat otomatis dan bisa diunduh sebagai kartu login.</div>`;

  const rows = cur ? inClass(cur.id).map((x) => `<div class="lrow">
      <span class="lt"><a href="/app/students/${esc(x.id)}/analytics"><b>${esc(x.name)}</b></a><span>${esc(x.username)}${x.nisn ? ` · NISN ${esc(x.nisn)}` : ""}</span></span>
      <div class="acts"><button type="button" class="ibtn" aria-label="Edit ${esc(x.name)}" data-edit-student='${esc(JSON.stringify(x))}'>${ICON_EDIT}</button>
        <button type="button" class="ibtn del" aria-label="Hapus ${esc(x.name)}" data-del-student="${esc(x.id)}">${ICON_DEL}</button></div>
    </div>`).join("") : "";
  const classView = cur ? `
    <a class="crumb" href="/app/students">‹ Semua kelas</a>
    <div class="clhead">
      <div><h1>${esc(cur.name)}</h1><p class="muted">${inClass(cur.id).length} siswa${cur.grade ? ` · Kelas ${cur.grade}` : ""}${cur.year ? ` · ${esc(cur.year)}` : ""}</p></div>
      ${cur.id !== "none" ? `<div class="acts"><button type="button" class="ibtn" aria-label="Ubah kelas" title="Ubah kelas" data-edit-class='${esc(JSON.stringify(cur))}'>${ICON_EDIT}</button>
        <button type="button" class="ibtn del" aria-label="Hapus kelas" title="Hapus kelas" data-del-class="${esc(cur.id)}">${ICON_DEL}</button></div>` : ""}
    </div>
    <div class="clacts">
      <button type="button" class="primary" id="btnAdd"><svg class="bi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>Tambah siswa</button>
      <button type="button" id="btnImport"><svg class="bi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M5 20h14"/></svg>Impor Excel</button>
      <button type="button" id="btnTpl"><svg class="bi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>Template Excel</button>
      ${cur.id !== "none" && inClass(cur.id).length ? `<button type="button" id="btnCards" data-cls="${esc(cur.id)}"><svg class="bi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M6 14h12v7H6z"/></svg>Cetak kartu login</button>` : ""}
    </div>
    <style>
      .clhead { display:flex; justify-content:space-between; align-items:flex-start; gap: 12px; margin-bottom: 14px; }
      .clhead h1 { margin: 0 0 2px; } .clhead p { margin: 0; }
      .clacts { display:grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 8px; margin-bottom: 16px; }
      @media (max-width: 560px) { .clacts { grid-template-columns: 1fr 1fr; } }
    </style>
    <div class="card">${rows || `<p class="muted" style="margin:0">Belum ada siswa di kelas ini. Tekan <b>+ Tambah siswa</b> atau <b>Impor Excel</b>.</p>`}<div class="lrows" id="tbstu"></div></div>` : "";

  return c.html(base("Siswa", `
    ${cur ? classView : listView}

    <dialog id="dCls" class="sheet" aria-labelledby="dClsT"><form id="fcls" style="display:flex;flex-direction:column;min-height:0;flex:1">
      <div class="sheet-head"><h2 id="dClsT">Kelas baru</h2><button type="button" class="x" data-close aria-label="Tutup">✕</button></div>
      <div class="sheet-body">
        <input type="hidden" name="cid">
        <label>Nama kelas</label><input name="name" required placeholder="mis. 7A atau X-IPA-1">
        <div class="grid">
          <div><label>Tingkat</label><select name="grade"><option value="">—</option>${Array.from({ length: 12 }, (_, i) => i + 1).map((g) => `<option value="${g}">Kelas ${g} · ${g <= 6 ? "SD" : g <= 9 ? "SMP" : "SMA/SMK"}</option>`).join("")}</select></div>
          <div><label>Tahun ajar</label><input name="year" required value="${schoolYear()}"></div>
        </div>
        <p class="err" id="errcls" hidden></p>
      </div>
      <div class="sheet-foot"><button type="button" data-close>Batal</button><span class="spacer"></span><button class="primary" type="submit">Simpan kelas</button></div>
    </form></dialog>

    <dialog id="dAdd" class="sheet" aria-labelledby="dAddT"><form id="fstu" style="display:flex;flex-direction:column;min-height:0;flex:1">
      <div class="sheet-head"><h2 id="dAddT">Tambah siswa</h2><button type="button" class="x" data-close aria-label="Tutup">✕</button></div>
      <div class="sheet-body">
        <label>Nama lengkap</label><input name="name" required placeholder="mis. Andi Saputra">
        <label>Kelas</label><select name="class_id"><option value="">— tanpa kelas —</option>${classOpts}</select>
        <label>NISN <span class="muted">(opsional)</span></label><input name="nisn" inputmode="numeric">
        <details style="margin-top:12px"><summary>Username & PIN <span class="muted">(otomatis bila kosong)</span></summary>
          <div class="grid"><div><label>Username</label><input name="username" autocapitalize="none" placeholder="otomatis dari nama"></div>
          <div><label>PIN</label><input name="pin" inputmode="numeric" pattern="\\d{4,8}" placeholder="otomatis 6 angka"></div></div>
        </details>
        <p class="err" id="errstu" hidden></p>
      </div>
      <div class="sheet-foot"><button type="button" data-close>Batal</button><span class="spacer"></span><button class="primary" type="submit">Simpan siswa</button></div>
    </form></dialog>

    <dialog id="dlg" class="sheet" aria-labelledby="dlgT"><form id="fedit" style="display:flex;flex-direction:column;min-height:0;flex:1">
      <div class="sheet-head"><h2 id="dlgT">Edit siswa</h2><button type="button" class="x" data-close aria-label="Tutup">✕</button></div>
      <div class="sheet-body">
        <input type="hidden" name="sid">
        <label>Nama</label><input name="name" required>
        <label>Kelas</label><select name="class_id"><option value="">— tanpa kelas —</option>${classOpts}</select>
        <div class="grid">
          <div><label>Jenis kelamin</label><select name="gender"><option value="">—</option><option value="L">Laki-laki</option><option value="P">Perempuan</option></select></div>
          <div><label>NISN</label><input name="nisn"></div>
        </div>
        <label>Email wali <span class="muted">(untuk rapor)</span></label><input name="guardian_email" type="email">
        <label>PIN baru <span class="muted">(kosongkan jika tidak diganti)</span></label><input name="pin" inputmode="numeric" pattern="\\d{4,8}">
        <p class="err" id="erredit" hidden></p>
      </div>
      <div class="sheet-foot"><button type="button" id="sendReport">Kirim rapor</button><button type="button" id="onePin" title="Buat PIN baru untuk siswa ini saja, lalu cetak kartunya">Reset PIN &amp; kartu</button><span class="spacer"></span><button class="primary" type="submit">Simpan</button></div>
    </form></dialog>

    <dialog id="dPick" class="sheet" aria-labelledby="dPickT">
      <div class="sheet-head"><h2 id="dPickT">Cetak kartu login</h2><button type="button" class="x" data-close aria-label="Tutup">✕</button></div>
      <div class="sheet-body">
        <p class="muted" style="margin-top:0">Pilih siswa yang dicetak kartunya. <b>PIN siswa terpilih diganti baru</b>; siswa lain tetap memakai PIN lamanya.</p>
        <div class="row" style="margin:6px 0"><button type="button" id="pkAll">Pilih semua</button><button type="button" id="pkNone">Kosongkan</button><span class="muted" id="pkN" style="margin-left:auto"></span></div>
        <div id="pkList" class="pklist"></div>
      </div>
      <div class="sheet-foot"><button type="button" data-close>Batal</button><span class="spacer"></span><button type="button" class="primary" id="pkGo" disabled>Ganti PIN &amp; cetak</button></div>
    </dialog>

    <dialog id="dCred" class="sheet" aria-labelledby="dCredT">
      <div class="sheet-head"><h2 id="dCredT">Akun login siswa</h2><button type="button" class="x" data-close aria-label="Tutup">✕</button></div>
      <div class="sheet-body">
        <p class="err" id="credWarn" style="margin-top:4px">Simpan sekarang. PIN hanya tampil sekali ini.</p>
        <div id="credList"></div>
        <fieldset class="kopt"><legend>Tampilan kartu cetak</legend>
          <div class="kcol" role="radiogroup" aria-label="Warna kartu">${Object.entries(BRAND_COLORS).map(([k, v]) => `<label title="${v.label}"><input type="radio" name="kcol" value="${k}"><span style="background:${v.hex}"></span><small>${v.label}</small></label>`).join("")}</div>
          <label class="kchk"><input type="checkbox" id="kQr" checked> QR untuk masuk <small>(pindai, username langsung terisi)</small></label>
          <label class="kchk"><input type="checkbox" id="kFoto"> Kotak foto 3×4</label>
        </fieldset>
      </div>
      <div class="sheet-foot"><button type="button" data-close>Tutup</button><span class="spacer"></span><button type="button" id="credDl"><svg class="bi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>Excel</button><button type="button" class="primary" id="credPrint"><svg class="bi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M6 14h12v7H6z"/></svg>Cetak kartu</button></div>
    </dialog>
    <input type="file" id="fileXls" accept=".xlsx,.xls,.csv" hidden>

    <style>
      .tip { background: var(--soft); border-color: transparent; box-shadow: none; font-size: 14.5px; }
      .pklist { display:grid; gap: 2px; max-height: 55vh; overflow:auto; border: 1px solid var(--line); border-radius: 12px; padding: 4px; }
      .pk { display:flex; align-items:center; gap: 10px; margin:0; padding: 10px 10px; border-radius: 8px; cursor:pointer; font-weight: 500; min-height: 44px; }
      .pk:hover { background: var(--soft); } .pk span { flex:1; } .pk small { color: var(--mut); font-family: ui-monospace, monospace; }
      .pk input { width: 20px; height: 20px; }
      .kopt { border: 1px solid var(--line); border-radius: 12px; padding: 10px 12px; margin: 14px 0 0; display:grid; gap: 8px; }
      .kopt legend { font-weight: 700; padding: 0 4px; }
      .kcol { display:flex; flex-wrap:wrap; gap: 8px; }
      .kcol label { display:flex; flex-direction:column; align-items:center; gap: 2px; cursor:pointer; margin:0; }
      .kcol input { position:absolute; opacity:0; width:1px; height:1px; }
      .kcol span { width: 32px; height: 32px; border-radius: 50%; border: 3px solid var(--surface); box-shadow: 0 0 0 1px var(--line); }
      .kcol input:checked + span { box-shadow: 0 0 0 2px var(--text); }
      .kcol input:focus-visible + span { outline: 2px solid var(--brand); outline-offset: 2px; }
      .kcol small { font-size: 11px; color: var(--mut); }
      .kchk { display:flex; align-items:center; gap: 8px; margin:0; font-weight: 500; } .kchk small { color: var(--mut); }
      .cred { width: 100%; font-size: 14px; } .cred td, .cred th { padding: 8px 6px; } .cred td.pin { font: 700 15px ui-monospace, Menlo, monospace; letter-spacing: .08em; } .cred .btn.wa { min-height: 34px; padding: 4px 10px; font-size: 13px; background: #16A34A; border-color: #16A34A; color: #fff; }
      main a.folder { text-decoration: none; }
    </style>
    <script>
      const $ = (q) => document.querySelector(q);
      const CUR = ${JSON.stringify(cur ? cur.id : "")};
      async function send(url, method, body) {
        const r = await fetch(url, { method, credentials: 'same-origin', headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined });
        const j = r.status === 204 ? null : await r.json().catch(() => ({}));
        if (!r.ok) throw new Error((j && j.error) || 'HTTP ' + r.status);
        return j;
      }
      document.addEventListener('click', (e) => { const x = e.target.closest('[data-close]'); if (x) x.closest('dialog').close(); });

      // Kelas
      const fcls = $('#fcls');
      $('#newClass')?.addEventListener('click', () => { fcls.reset(); fcls.cid.value = ''; $('#dClsT').textContent = 'Kelas baru'; $('#errcls').hidden = true; $('#dCls').showModal(); });
      document.querySelector('[data-edit-class]')?.addEventListener('click', (e) => {
        const c = JSON.parse(e.currentTarget.getAttribute('data-edit-class'));
        fcls.cid.value = c.id; fcls.name.value = c.name; fcls.grade.value = c.grade ?? ''; fcls.year.value = c.year;
        $('#dClsT').textContent = 'Edit kelas'; $('#errcls').hidden = true; $('#dCls').showModal();
      });
      fcls.addEventListener('submit', async (e) => {
        e.preventDefault();
        const d = Object.fromEntries(new FormData(fcls)); d.grade = d.grade === '' ? null : +d.grade; const id = d.cid; delete d.cid;
        try {
          const r = await send(id ? '/api/classes/' + id : '/api/classes', id ? 'PATCH' : 'POST', d);
          $('#dCls').close();
          if (id) { toast('Kelas diperbarui.', 'ok'); softReload(); } else { toast('Kelas dibuat. Tambahkan siswanya.', 'ok'); location.href = '/app/students?kelas=' + r.id; }
        } catch (x) { $('#errcls').textContent = x.message; $('#errcls').hidden = false; }
      });
      document.querySelector('[data-del-class]')?.addEventListener('click', async (e) => {
        const cid = e.currentTarget.getAttribute('data-del-class');
        if (!(await ask('Hapus kelas ini? Siswanya tetap ada, tapi jadi tanpa kelas.'))) return;
        try { await send('/api/classes/' + cid, 'DELETE'); toast('Kelas dihapus.', 'ok'); location.href = '/app/students'; } catch (x) { toast(x.message, 'err'); }
      });

      // Akun login (username + PIN) yang baru dibuat
      let creds = [];
      function showCreds(list) {
        creds = list;
        const waTxt = (c) => 'https://wa.me/?text=' + encodeURIComponent('Akun CBT Yuk untuk ' + c.name + (c.class ? ' (' + c.class + ')' : '') + ':\\nUsername: ' + c.username + '\\nPIN: ' + c.pin + '\\nMasuk di: ' + location.origin + '/s/login\\n\\nJangan berikan PIN ke orang lain.');
        $('#credList').innerHTML = '<table class="cred"><thead><tr><th>Nama</th><th>Username</th><th>PIN</th><th></th></tr></thead><tbody>' +
          list.map((c) => '<tr><td>' + esc(c.name) + '</td><td>' + esc(c.username) + '</td><td class="pin">' + esc(c.pin) + '</td><td><a class="btn wa" target="_blank" rel="noopener" href="' + esc(waTxt(c)) + '">WA</a></td></tr>').join('') + '</tbody></table>';
        $('#dCred').showModal();
      }
      $('#dCred').addEventListener('close', () => softReload());
      // Kartu login siap cetak: 2 kolom × 5 baris di A4. Warna, QR, dan kotak foto bisa diatur (diingat di browser ini).
      const HEXK = ${JSON.stringify(Object.fromEntries(Object.entries(BRAND_COLORS).map(([k, v]) => [k, v.hex])))};
      const SCHK = ${JSON.stringify(SCH).replace(/</g, "\\u003c")};
      const kopt = (() => { try { return JSON.parse(localStorage.getItem('kartu') || '{}'); } catch (_) { return {}; } })();
      { const col = HEXK[kopt.col] ? kopt.col : (HEXK[SCHK.color] ? SCHK.color : 'biru');
        const r = document.querySelector('input[name=kcol][value="' + col + '"]'); if (r) r.checked = true;
        if (kopt.qr === false) $('#kQr').checked = false; if (kopt.foto) $('#kFoto').checked = true; }
      $('#credPrint').addEventListener('click', () => {
        const col = (document.querySelector('input[name=kcol]:checked') || {}).value || 'biru', qr = $('#kQr').checked, foto = $('#kFoto').checked;
        try { localStorage.setItem('kartu', JSON.stringify({ col, qr, foto })); } catch (_) {}
        const w = window.open('', '_blank'); if (!w) return toast('Izinkan pop-up untuk mencetak.', 'err');
        const C = HEXK[col] || '#2563EB';
        const mark = SCHK.has_logo ? '<img src="' + location.origin + '/logo" alt="">' : ${JSON.stringify(LOGO_MARK)};
        const url = (c) => location.origin + '/s/login?u=' + encodeURIComponent(c.username);
        const card = (c, i) => '<div class="k">' +
          '<div class="h"><span class="lg">' + mark + '</span><span class="sc"><b>' + esc(SCHK.name || 'CBT Yuk') + '</b><small>KARTU LOGIN UJIAN</small></span>' + (c.class ? '<span class="cl">' + esc(c.class) + '</span>' : '') + '</div>' +
          '<div class="b">' + (foto ? '<div class="ft">Foto<br>3×4</div>' : '') +
          '<div class="id"><p class="n">' + esc(c.name) + '</p>' +
          '<div class="f"><span>Username</span><b' + (c.username.length > 11 ? ' class="sm"' : '') + '>' + esc(c.username) + '</b></div><div class="f"><span>PIN</span><b>' + esc(c.pin) + '</b></div></div>' +
          (qr ? '<div class="qr" data-u="' + esc(url(c)) + '"></div>' : '') + '</div>' +
          '<p class="u">' + (qr ? 'Pindai QR atau buka ' : 'Masuk di ') + '<b>' + esc(location.host) + '/s/login</b> · Jangan berikan PIN ke orang lain.</p></div>';
        w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>Kartu login siswa</title><style>' +
          '@page{size:A4;margin:10mm}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
          'body{font-family:system-ui,"Segoe UI",Roboto,sans-serif;margin:0;color:#0F172A}.g{display:grid;grid-template-columns:1fr 1fr;gap:5mm}' +
          '.k{--c:' + C + ';height:52mm;border:1px solid color-mix(in srgb,var(--c) 35%,#CBD5E1);border-radius:3mm;overflow:hidden;break-inside:avoid;display:flex;flex-direction:column;background:#fff}' +
          '.h{background:var(--c);color:#fff;display:flex;align-items:center;gap:2.5mm;padding:2mm 3mm;min-height:12mm}' +
          '.lg{width:8.5mm;height:8.5mm;border-radius:50%;background:#fff;display:grid;place-items:center;flex:0 0 auto;overflow:hidden}.lg img,.lg svg{width:7mm;height:7mm;object-fit:contain}.lg svg{--brand:var(--c)}' +
          '.sc{display:flex;flex-direction:column;line-height:1.15;min-width:0;flex:1}.sc b{font-size:11pt;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sc small{font-size:6.5pt;letter-spacing:.12em;opacity:.9}' +
          '.cl{background:#fff;color:var(--c);font-weight:700;font-size:8pt;padding:.8mm 2.2mm;border-radius:99px;white-space:nowrap}' +
          '.b{flex:1;display:flex;gap:3mm;padding:2.5mm 3mm 1mm;align-items:center;min-height:0}' +
          '.ft{width:17mm;height:22mm;border:1px dashed #94A3B8;border-radius:1.5mm;display:grid;place-items:center;text-align:center;font-size:7pt;color:#94A3B8;flex:0 0 auto}' +
          '.id{flex:1;min-width:0;display:flex;flex-direction:column;gap:1.2mm}.n{font-size:10.5pt;font-weight:800;margin:0 0 .5mm;line-height:1.2;text-transform:uppercase;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}' +
          '.f{display:flex;align-items:baseline;gap:2mm;background:color-mix(in srgb,var(--c) 8%,#fff);border-left:1mm solid var(--c);border-radius:1mm;padding:.8mm 2mm}.f span{font-size:7pt;color:#64748B;width:13mm;flex:0 0 auto}.f b{font-family:ui-monospace,Consolas,monospace;font-size:11.5pt;letter-spacing:.06em}.f b{white-space:nowrap}.f b.sm{font-size:8.5pt;letter-spacing:0}' +
          '.qr{width:21mm;height:21mm;flex:0 0 auto}.qr img{width:100%;height:100%;image-rendering:pixelated;display:block}' +
          '.u{font-size:6.5pt;color:#64748B;margin:0;padding:1mm 3mm 1.8mm;border-top:1px solid #EEF2F7}.u b{color:var(--c)}' +
          '</style></head><body><div class="g">' + creds.map(card).join('') + '</div>' +
          (qr ? '<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js"><\\/script>' : '') +
          '<script>onload=()=>{try{if(window.qrcode)document.querySelectorAll(".qr").forEach(function(d){var q=qrcode(0,"M");q.addData(d.dataset.u);q.make();d.innerHTML=q.createImgTag(4,0);});else document.querySelectorAll(".qr").forEach(function(d){d.remove();});}catch(e){}setTimeout(function(){print();},300);}<\\/script></body></html>');
        w.document.close();
      });
      // PIN disimpan teracak (tak bisa dibaca ulang), jadi kartu selalu memakai PIN baru: hanya untuk siswa yang dipilih.
      async function resetAndShow(ids, cn) {
        const r = await fetch('/api/students/reset-pins', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ids }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) { toast(j.error || 'Gagal membuat PIN baru.', 'err'); return false; }
        showCreds(j.students.map((x) => ({ ...x, class: cn }))); return true;
      }
      const pkCount = () => { const n = $('#pkList').querySelectorAll('input:checked').length; $('#pkN').textContent = n + ' dipilih'; $('#pkGo').disabled = !n; $('#pkGo').textContent = n ? 'Ganti PIN & cetak (' + n + ')' : 'Ganti PIN & cetak'; };
      document.getElementById('btnCards')?.addEventListener('click', () => {
        const seen = new Set(), list = [...document.querySelectorAll('[data-edit-student]')].map((b) => JSON.parse(b.getAttribute('data-edit-student'))).filter((s) => !seen.has(s.id) && seen.add(s.id));
        $('#pkList').innerHTML = list.map((s) => '<label class="pk"><input type="checkbox" value="' + esc(s.id) + '"><span>' + esc(s.name) + '</span><small>' + esc(s.username || '') + '</small></label>').join('') || '<p class="muted">Belum ada siswa di kelas ini.</p>';
        pkCount(); $('#dPick').showModal();
      });
      $('#pkList').addEventListener('change', pkCount);
      $('#pkAll').onclick = () => { $('#pkList').querySelectorAll('input').forEach((i) => i.checked = true); pkCount(); };
      $('#pkNone').onclick = () => { $('#pkList').querySelectorAll('input').forEach((i) => i.checked = false); pkCount(); };
      $('#pkGo').onclick = async () => {
        const ids = [...$('#pkList').querySelectorAll('input:checked')].map((i) => i.value);
        if (ids.length > 45) return toast('Maksimal 45 siswa sekali cetak. Cetak dalam beberapa kali.', 'err');
        $('#pkGo').disabled = true;
        const cn = (document.querySelector('.clhead h1') || {}).textContent || '';
        if (await resetAndShow(ids, cn)) $('#dPick').close(); else pkCount();
      };
      $('#onePin').addEventListener('click', async () => {
        const name = fedit.name.value;
        if (!(await ask('Buat PIN baru untuk ' + name + ' saja? PIN lamanya tidak berlaku lagi. Siswa lain tidak berubah.', 'Ganti PIN'))) return;
        const cn = fedit.class_id.selectedOptions[0] && fedit.class_id.value ? fedit.class_id.selectedOptions[0].textContent : '';
        if (await resetAndShow([fedit.sid.value], cn)) $('#dlg').close();
      });
      $('#credDl').addEventListener('click', async () => {
        const X = await loadXlsx();
        const ws = X.utils.aoa_to_sheet([['Nama', 'Kelas', 'Username', 'PIN', 'Alamat masuk']].concat(creds.map((c) => [c.name, c.class || '', c.username, c.pin, location.host + '/s/login'])));
        ws['!cols'] = [{ wch: 26 }, { wch: 12 }, { wch: 20 }, { wch: 10 }, { wch: 26 }];
        const wb = X.utils.book_new(); X.utils.book_append_sheet(wb, ws, 'Akun siswa'); X.writeFile(wb, 'akun-siswa-cbt-yuk.xlsx');
      });
      const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

      // Tambah siswa
      const fstu = $('#fstu');
      $('#btnAdd')?.addEventListener('click', () => { fstu.reset(); if (CUR && CUR !== 'none') fstu.class_id.value = CUR; $('#errstu').hidden = true; $('#dAdd').showModal(); fstu.name.focus(); });
      fstu.addEventListener('submit', async (e) => {
        e.preventDefault();
        const d = Object.fromEntries(new FormData(fstu));
        for (const k of ['class_id', 'nisn', 'username', 'pin']) if (d[k] === '') delete d[k];
        try {
          const r = await send('/api/students', 'POST', d);
          $('#dAdd').close();
          showCreds([{ name: r.name, class: fstu.class_id.selectedOptions[0]?.textContent || '', username: r.username, pin: r.pin }]);
        } catch (x) { $('#errstu').textContent = x.message; $('#errstu').hidden = false; }
      });

      // Edit / hapus siswa
      const fedit = $('#fedit');
      document.addEventListener('click', async (e) => {
        const del = e.target.closest('[data-del-student]');
        if (del) {
          if (!(await ask('Hapus siswa ini? Riwayat ujiannya ikut terhapus.'))) return;
          try { await send('/api/students/' + del.getAttribute('data-del-student'), 'DELETE'); toast('Siswa dihapus.', 'ok'); softReload(); } catch (x) { toast(x.message, 'err'); }
          return;
        }
        const ed = e.target.closest('[data-edit-student]');
        if (ed) {
          const s = JSON.parse(ed.getAttribute('data-edit-student'));
          fedit.sid.value = s.id; fedit.name.value = s.name; fedit.class_id.value = s.class_id || ''; fedit.gender.value = s.gender || '';
          fedit.nisn.value = s.nisn || ''; fedit.guardian_email.value = s.guardian_email || ''; fedit.pin.value = '';
          $('#erredit').hidden = true; $('#dlg').showModal();
        }
      });
      fedit.addEventListener('submit', async (e) => {
        e.preventDefault();
        const d = Object.fromEntries(new FormData(fedit)); const id = d.sid; delete d.sid;
        for (const k of ['class_id', 'gender', 'nisn']) if (d[k] === '') d[k] = null;
        if (!d.pin) delete d.pin;
        const guardian = d.guardian_email || null; delete d.guardian_email;
        try {
          await send('/api/students/' + id, 'PATCH', d);
          await send('/api/students/' + id + '/guardian', 'PATCH', { email: guardian });
          $('#dlg').close(); toast('Data siswa tersimpan.', 'ok'); softReload();
        } catch (x) { $('#erredit').textContent = x.message; $('#erredit').hidden = false; }
      });
      $('#sendReport').addEventListener('click', async () => {
        try { const r = await send('/api/students/' + fedit.sid.value + '/send-report', 'POST'); toast(r.skipped ? 'Email belum aktif di server.' : 'Rapor dikirim ke ' + r.to, r.skipped ? 'info' : 'ok'); }
        catch (x) { toast(x.message, 'err'); }
      });

      // Excel: template (Nama, Kelas, NISN) dan impor
      const loadXlsx = () => window.XLSX ? Promise.resolve(window.XLSX) : new Promise((ok, no) => {
        const sc = document.createElement('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
        sc.onload = () => ok(window.XLSX); sc.onerror = () => no(new Error('Gagal memuat pembaca Excel. Periksa koneksi.')); document.head.appendChild(sc);
      });
      (window.requestIdleCallback || ((f) => setTimeout(f, 1500)))(() => loadXlsx().catch(() => {}));
      $('#btnTpl')?.addEventListener('click', async () => {
        const X = await loadXlsx();
        const ws = X.utils.aoa_to_sheet([['Nama', 'Kelas', 'NISN'], ['Andi Saputra', '7A', ''], ['Siti Aminah', '7A', '0012345678'], ['Budi Hartono', '7B', '']]);
        ws['!cols'] = [{ wch: 28 }, { wch: 12 }, { wch: 14 }];
        const wb = X.utils.book_new(); X.utils.book_append_sheet(wb, ws, 'Siswa'); X.writeFile(wb, 'template-siswa-cbt-yuk.xlsx');
      });
      const COLS = { name: ['nama', 'nama lengkap', 'nama siswa', 'name'], class: ['kelas', 'class', 'rombel'], nisn: ['nisn', 'nis'],
        username: ['username'], pin: ['pin'], gender: ['jk', 'l/p', 'jenis kelamin', 'gender'] };
      $('#btnImport')?.addEventListener('click', () => $('#fileXls').click());
      $('#fileXls').addEventListener('change', async (e) => {
        const f = e.target.files[0]; e.target.value = ''; if (!f) return;
        toast('Membaca ' + f.name + '…');
        try {
          const X = await loadXlsx();
          const wb = X.read(await f.arrayBuffer(), { type: 'array' });
          const rows = X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: false, defval: '' });
          const head = (rows[0] || []).map((h) => String(h).trim().toLowerCase());
          const idx = {}; for (const [k, names] of Object.entries(COLS)) idx[k] = head.findIndex((h) => names.includes(h));
          if (idx.name < 0) throw new Error('Kolom "Nama" tidak ditemukan. Pakai Template Excel.');
          const curName = CUR && CUR !== 'none' ? document.querySelector('h1').textContent : '';
          const students = rows.slice(1).filter((r) => String(r[idx.name] || '').trim()).map((r) => {
            const o = {}; for (const k of Object.keys(COLS)) if (idx[k] >= 0) o[k] = String(r[idx[k]] ?? '').trim();
            if (!o.class && curName) o.class = curName; return o;
          });
          const j = await send('/api/students/import', 'POST', { students });
          if (j.newClasses.length) toast('Kelas baru dibuat: ' + j.newClasses.join(', '), 'ok');
          if (j.fail.length) toast(j.fail.length + ' baris gagal: ' + j.fail.slice(0, 4).map((x) => 'baris ' + x.row + ' (' + x.error + ')').join(', '), 'err');
          if (j.created.length) showCreds(j.created); else softReload();
        } catch (x) { toast('Impor gagal: ' + x.message, 'err'); }
      });
    </script>
  `, { role: sess.role }));
});


// ===== Pengelolaan ujian =====

// Grup / rangkaian ujian: paket beberapa ujian yang dikerjakan berurutan.
pages.get("/app/exam-groups", async (c) => {
  const sess = await requireStaff(c.req.header("Cookie"), c.env.SESSION_SECRET, c.env);
  if (!sess) return c.redirect("/");
  const sql = connectDb(c.env);
  const [groups, exams] = await withTenant(sql, { schoolId: sess.sid, role: sess.role, userId: sess.uid }, async (tx) => {
    const [g, e] = await Promise.all([
      tx`select g.id, g.title, g.strict_order,
                              (select count(*) from exams e where e.group_id = g.id) as exam_count
                       from exam_groups g order by g.created_at desc`,
      tx`select id, title, group_id, group_position from exams
                       where group_id is not null order by group_id, group_position`,
    ]);
    return [g, e] as const;
  });
  type G = { id: string; title: string; strict_order: boolean; exam_count: string };
  type E = { id: string; title: string; group_id: string; group_position: number };
  const groupsList = groups as unknown as G[];
  const examsList = exams as unknown as E[];
  const list = groupsList.map((g) => {
    const members = examsList.filter((e) => e.group_id === g.id)
      .sort((a, b) => a.group_position - b.group_position)
      .map((e) => `<li>${e.group_position}. <a href="/app/exams/${esc(e.id)}">${esc(e.title)}</a></li>`).join("");
    return `<div class="card">
      <div class="row" style="justify-content:space-between;margin:0 0 6px">
        <div><h2 style="margin:0">${esc(g.title)}</h2>
          <p class="muted" style="margin:4px 0 0">${g.exam_count} ujian · urut ${g.strict_order ? "ketat" : "bebas"}</p></div>
        <button class="danger" data-del="${esc(g.id)}">Hapus</button>
      </div>
      ${members ? `<ol style="margin:4px 0 0 20px">${members}</ol>` : `<p class="muted">Belum ada ujian. Tambahkan dari form buat ujian atau edit ujian existing.</p>`}
    </div>`;
  }).join("") || `<div class="card"><p class="muted">Belum ada grup.</p></div>`;
  return c.html(base("Grup ujian", `
    <div class="card">
      <h1>Grup / rangkaian ujian</h1>
      <p class="sub"><a href="/app">Dashboard</a></p>
      <form id="fg">
        <div class="grid">
          <div><label>Judul grup</label><input name="title" required placeholder="Paket Persiapan UTBK"></div>
          <div><label>Deskripsi (opsional)</label><input name="description"></div>
          <div><label><input type="checkbox" name="strict_order" checked> Urut ketat (siswa harus urut)</label></div>
        </div>
        <div class="row"><button class="primary" type="submit">Buat grup</button></div>
      </form>
    </div>
    ${list}
    <script>
      document.getElementById('fg').addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const d = Object.fromEntries(fd);
        d.strict_order = fd.has('strict_order');
        const r = await fetch('/api/exam-groups', { method:'POST', credentials:'same-origin',
          headers: { 'Content-Type':'application/json' }, body: JSON.stringify(d) });
        if (r.ok) softReload(); else { const j = await r.json().catch(() => ({})); alert(j.error || r.status); }
      });
      document.body.addEventListener('click', async (e) => {
        const id = e.target.dataset.del; if (!id) return;
        if (!(await ask('Hapus grup? Ujian anggotanya tetap ada (group_id = null).'))) return;
        const r = await fetch('/api/exam-groups/' + id, { method:'DELETE', credentials:'same-origin' });
        if (r.ok) softReload(); else alert('Gagal: ' + r.status);
      });
    </script>
  `, { role: sess.role }));
});

pages.get("/app/exams", async (c) => {
  const sess = await requireStaff(c.req.header("Cookie"), c.env.SESSION_SECRET, c.env);
  if (!sess) return c.redirect("/");
  const sql = connectDb(c.env);
  const [exams, groups] = await withTenant(sql, { schoolId: sess.sid, role: sess.role, userId: sess.uid }, async (tx) => {
    const [e, g] = await Promise.all([
      tx`select e.id, e.title, e.kind, e.duration_minutes, e.status,
              (select count(*) from exam_questions where exam_id = e.id) as qc,
              (select count(*) from exam_classes where exam_id = e.id) as cc
       from exams e order by e.created_at desc`,
      tx`select id, title from exam_groups order by title`,
    ]);
    return [e, g] as const;
  });
  type Ex = { id: string; title: string; kind: string; duration_minutes: number; status: string; qc: number; cc: number };
  const ST: Record<string, string> = { draft: "Draf", scheduled: "Terjadwal", open: "Dibuka", closed: "Selesai" };
  const all = exams as unknown as Ex[];
  const list = all.map((e) => `<div class="lrow-w"><a class="lrow ex" href="/app/exams/${esc(e.id)}">
    <span class="ei">${icon("M9 4h6v3H9zM7 5H5v16h14V5h-2M9 13l2 2 4-4")}</span>
    <span class="lt"><b>${esc(e.title)}</b><span>${esc(kindLabel(e.kind))} · ${e.duration_minutes} menit · ${e.qc} soal · ${e.cc} kelas</span></span>
    <span class="pill ${esc(e.status)}">${ST[e.status] ?? esc(e.status)}</span><span class="chev" aria-hidden="true">›</span>
  </a>${e.status === "draft" ? "" : `<a class="btn exres" href="/app/exams/${esc(e.id)}/results" aria-label="Hasil ${esc(e.title)}">Hasil</a>`}</div>`).join("");
  return c.html(base("Ujian", `
    <style>.lrow-w { display:flex; align-items:center; gap: 8px; } .lrow-w .lrow { flex: 1; min-width: 0; } .lrow-w .exres { min-height: 44px; margin-right: 10px; flex: 0 0 auto; }</style>
    <div class="page-head">
      <div><h1>Ujian</h1><p>${all.length ? `${all.length} ujian. Ketuk untuk membuka, memantau, atau melihat nilai.` : "Belum ada ujian."}</p></div>
      ${sess.role === "proctor" || !all.length ? "" : `<a class="btn primary" href="/app/exams/new">+ Buat ujian</a>`}
    </div>
    ${all.length ? `<div class="card lrows">${list}</div>` : `
    <div class="card exempty">
      <h2>Cara membuat ujian</h2>
      <ol class="exsteps">
        <li><b>Siapkan soal</b><span>Tulis, upload Word/PDF, atau pakai contoh soal di <a href="/app/questions">Bank soal</a>.</span></li>
        <li><b>Siapkan siswa</b><span>Impor dari Excel di halaman <a href="/app/students">Siswa</a>.</span></li>
        <li><b>Buat ujian</b><span>Ikuti 4 langkah: judul, kelas, soal, jadwal.</span></li>
      </ol>
      ${sess.role === "proctor" ? "" : `<a class="btn primary" href="/app/exams/new">+ Buat ujian pertama</a>`}
    </div>`}
    <style>
      a.lrow.ex { color: var(--fg); text-decoration: none; }
      a.lrow.ex:hover b { color: var(--brand); }
      .lrow .ei { width: 42px; height: 42px; border-radius: 12px; background: var(--soft); color: var(--brand); display:grid; place-items:center; flex: 0 0 auto; }
      .lrow .ei svg { width: 20px; height: 20px; fill:none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
      .lrow .lt { flex:1; min-width:0; display:flex; flex-direction:column; } .lrow .lt > span { color: var(--mut); font-size: 13px; }
      .lrow .chev { color: var(--mut); font-size: 22px; }
      .exsteps { margin: 0 0 18px; padding-left: 22px; display:flex; flex-direction:column; gap: 10px; }
      .exsteps li span { display:block; color: var(--mut); font-size: 14px; }
    </style>
  `, { role: sess.role }));
});

// Pemantauan layanan (pemilik CBT Yuk): semua sekolah, terutama yang masih uji coba.
// Hanya email di tabel system_owners.

// Formulir ulasan (dipakai di /app/ulasan dan kartu "Bagaimana ujiannya?" di detail ujian).
const reviewForm = (examId: string | null, title: string, sub: string) => `
  <style>
    .rvf h2 { margin: 0 0 4px; font-size: 18px; } .rvf .sub { margin: 0 0 12px; color: var(--mut); }
    .rvf .stars { display:flex; gap: 4px; margin: 4px 0 12px; } .rvf .stars button { width: 44px; height: 44px; min-height: 44px; padding: 0; font-size: 26px; line-height: 1;
      border: 0; background: transparent; color: var(--line); cursor: pointer; border-radius: 10px; } .rvf .stars button.on { color: #F59E0B; }
    .rvf .stars button:focus-visible { outline: 3px solid var(--brand); outline-offset: 1px; }
    .rvf textarea { width: 100%; min-height: 96px; } .rvf .row { display:flex; gap: 8px; justify-content:flex-end; margin-top: 10px; flex-wrap: wrap; }
    .rvf .note { font-size: 13px; color: var(--mut); margin: 8px 0 0; }
  </style>
  <section class="card rvf" id="rvf" data-exam="${esc(examId ?? "")}">
    <h2>${esc(title)}</h2><p class="sub">${esc(sub)}</p>
    <div class="stars" role="radiogroup" aria-label="Penilaian">${[1, 2, 3, 4, 5].map((n) => `<button type="button" role="radio" aria-checked="${n === 5}" aria-label="${n} bintang" data-n="${n}" class="on">★</button>`).join("")}</div>
    <label for="rvName">Nama yang ditampilkan</label><input id="rvName" maxlength="60" placeholder="mis. Pak Budi, guru kelas 6">
    <label for="rvBody" style="margin-top:10px">Ulasan</label><textarea id="rvBody" maxlength="400" placeholder="Bagaimana ujiannya berjalan? Apa yang membantu, apa yang perlu diperbaiki?"></textarea>
    <div class="row">${examId ? `<button type="button" id="rvLater">Nanti saja</button>` : ""}<button type="button" class="primary" id="rvGo">Kirim ulasan</button></div>
    <p class="note">Ulasan tampil di halaman depan CBT Yuk bersama nama dan sekolah Anda.</p>
  </section>
  <script>
  (function () {
    const box = document.getElementById('rvf'), ex = box.dataset.exam, KEY = 'rv_done:' + (ex || 'umum');
    let rate = 5;
    box.querySelectorAll('[data-n]').forEach((b) => b.onclick = () => { rate = +b.dataset.n;
      box.querySelectorAll('[data-n]').forEach((x) => { x.classList.toggle('on', +x.dataset.n <= rate); x.setAttribute('aria-checked', String(+x.dataset.n === rate)); }); });
    const later = document.getElementById('rvLater');
    if (later) later.onclick = () => { try { localStorage.setItem(KEY, 'later:' + Date.now()); } catch (_) {} box.remove(); };
    document.getElementById('rvGo').onclick = async (e) => {
      const btn = e.currentTarget, body = document.getElementById('rvBody').value.trim();
      if (body.length < 5) { toast('Tulis ulasan minimal 5 huruf.', 'err'); return; }
      btn.disabled = true;
      const r = await fetch('/api/reviews', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating: rate, body, exam_id: ex || null, author: document.getElementById('rvName').value.trim() }) }).catch(() => null);
      const j = r ? await r.json().catch(() => ({})) : {};
      if (!r || !r.ok) { btn.disabled = false; toast(j.error || 'Gagal mengirim. Periksa internet, lalu coba lagi.', 'err'); return; }
      try { localStorage.setItem(KEY, 'done'); } catch (_) {}
      box.innerHTML = '<h2>Terima kasih 🙏</h2><p class="sub" style="margin:0">Ulasan Anda sudah tampil di halaman depan CBT Yuk.</p>';
    };
  })();
  </script>`;

pages.get("/app/ulasan", async (c) => {
  const sess = await requireStaff(c.req.header("Cookie"), c.env.SESSION_SECRET, c.env);
  if (!sess) return c.redirect("/masuk");
  return c.html(base("Tulis ulasan", `
    <div class="page-head"><div><h1>Tulis ulasan</h1><p>Ceritakan pengalaman sekolah Anda memakai CBT Yuk.</p></div></div>
    <div style="max-width:620px">${reviewForm(null, "Bagaimana pengalaman Anda?", "Ulasan singkat sangat membantu guru lain yang sedang mencari aplikasi ujian.")}</div>
  `, { role: sess.role }));
});

// Pengelola: sembunyikan / tampilkan / hapus ulasan.
pages.post("/owner/reviews/:id", async (c) => {
  const sess = await requireOwner(c.req.header("Cookie"), c.env.SESSION_SECRET, c.env);
  if (!sess) return c.json({ error: "forbidden" }, 403);
  const id = c.req.param("id"), act = (await c.req.json().catch(() => ({})) as { act?: string }).act;
  await withTenant(connectDb(c.env), { schoolId: "", role: "owner" }, (tx) =>
    act === "delete" ? tx`delete from reviews where id = ${id}` : tx`update reviews set hidden = ${act === "hide" ? 1 : 0} where id = ${id}`);
  return c.json({ ok: true });
});

pages.get("/owner", async (c) => {
  const sess = await requireOwner(c.req.header("Cookie"), c.env.SESSION_SECRET, c.env);
  if (!sess) return c.redirect("/masuk");
  const sql = connectDb(c.env);
  const rows = await withTenant(sql, { schoolId: "", role: "owner" }, (tx) => tx`
    select s.id, s.name, s.level, s.plan, s.created_at, s.operator_name, s.operator_phone, s.active,
      (select email from users u where u.school_id = s.id and u.role = 'admin' order by u.created_at limit 1) as admin_email,
      (select count(*) from students x where x.school_id = s.id and x.username not like 'tamu-%')::int as students,
      (select count(*) from questions x where x.school_id = s.id)::int as questions,
      (select count(*) from exams x where x.school_id = s.id)::int as exams,
      (select count(*) from exam_sessions x where x.school_id = s.id)::int as sessions,
      greatest((select max(started_at) from exam_sessions x where x.school_id = s.id),
               (select max(created_at) from audit_log x where x.school_id = s.id)) as last_active
    from schools s order by s.created_at desc`);
  const revs = await withTenant(sql, { schoolId: "", role: "owner" }, (tx) =>
    tx`select id, author, context, rating, body, hidden, created_at from reviews order by created_at desc limit 200`) as unknown as
    Array<{ id: string; author: string; context: string; rating: number; body: string; hidden: number | boolean; created_at: string }>;
  type R = { id: string; name: string; level: string; plan: string; created_at: string; operator_name: string; operator_phone: string;
    active: boolean; admin_email: string | null; students: number; questions: number; exams: number; sessions: number; last_active: string | null };
  const list = rows as unknown as R[];
  const now = Date.now(), DAY = 86_400_000;
  const days = (iso: string | null) => iso ? Math.floor((now - new Date(iso).getTime()) / DAY) : null;
  const ago = (iso: string | null) => { const d = days(iso); return d === null ? "belum pernah" : d === 0 ? "hari ini" : `${d} hari lalu`; };
  const wa = (p: string) => { const d = p.replace(/\D/g, "").replace(/^0/, "62"); return d.length >= 9 ? `https://wa.me/${d}` : ""; };
  const stage = (r: R) => r.sessions > 0 ? (days(r.last_active)! <= 7 ? ["Aktif", "open"] : ["Diam", "closed"])
    : r.exams > 0 ? ["Siapkan ujian", "scheduled"] : r.students > 0 ? ["Isi siswa", "scheduled"] : ["Baru daftar", ""];
  const trial = list.filter((r) => r.plan === "trial");
  const newWeek = list.filter((r) => days(r.created_at)! <= 7).length;
  const activeWeek = list.filter((r) => r.last_active && days(r.last_active)! <= 7).length;
  const body = list.map((r) => {
    const [label, cls] = stage(r); const link = wa(r.operator_phone);
    return `<tr>
      <td><b>${esc(r.name)}</b><br><span class="muted">${esc(r.level)} · ${esc(r.admin_email ?? "-")}</span></td>
      <td><span class="pill ${cls}">${label}</span>${r.plan !== "trial" ? ` <span class="pill">${esc(r.plan)}</span>` : ""}</td>
      <td>${new Date(r.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", timeZone: "Asia/Jakarta" })}<br><span class="muted">${ago(r.created_at)}</span></td>
      <td style="text-align:right">${r.students}</td><td style="text-align:right">${r.questions}</td>
      <td style="text-align:right">${r.exams}</td><td style="text-align:right">${r.sessions}</td>
      <td>${ago(r.last_active)}</td>
      <td>${esc(r.operator_name)}<br>${link ? `<a href="${link}" target="_blank" rel="noopener">${esc(r.operator_phone)}</a>` : esc(r.operator_phone)}</td>
    </tr>`;
  }).join("") || `<tr><td colspan="9" class="muted">Belum ada sekolah.</td></tr>`;
  return c.html(base("Pemantauan", `
    <div class="page-head"><div><h1>Pemantauan layanan</h1><p>Semua sekolah yang mendaftar, urut dari yang terbaru. Hanya terlihat oleh pemilik layanan.</p></div></div>
    <div class="card stats">
      <div class="stat"><b>${list.length}</b><span>Total sekolah</span></div>
      <div class="stat"><b>${trial.length}</b><span>Masih uji coba</span></div>
      <div class="stat"><b>${newWeek}</b><span>Daftar 7 hari</span></div>
      <div class="stat live"><b>${activeWeek}</b><span>Aktif 7 hari</span></div>
      <div class="stat"><b>${list.reduce((a, r) => a + r.sessions, 0)}</b><span>Total sesi ujian</span></div>
    </div>
    <div class="card">
      <h2>Sekolah</h2>
      <p class="muted" style="margin-top:-6px">Tahap: <b>Baru daftar</b> → <b>Isi siswa</b> → <b>Siapkan ujian</b> → <b>Aktif</b> (ada ujian dikerjakan 7 hari terakhir) atau <b>Diam</b>. Klik nomor HP untuk menghubungi lewat WhatsApp.</p>
      <table>
        <thead><tr><th>Sekolah</th><th>Tahap</th><th>Daftar</th><th style="text-align:right">Siswa</th><th style="text-align:right">Soal</th><th style="text-align:right">Ujian</th><th style="text-align:right">Sesi</th><th>Terakhir aktif</th><th>Operator</th></tr></thead>
        <tbody>${body}</tbody>
      </table>
    </div>
    <div class="card" id="ulasan">
      <h2>Ulasan (${revs.filter((r) => !r.hidden).length} tampil di beranda)</h2>
      <p class="muted" style="margin-top:-6px">Ulasan dari guru langsung tampil. Sembunyikan atau hapus yang tidak pantas.</p>
      <table><thead><tr><th>Ulasan</th><th>Oleh</th><th>Tanggal</th><th></th></tr></thead><tbody>
      ${revs.map((r) => `<tr${r.hidden ? ' style="opacity:.5"' : ""}><td><span style="color:#F59E0B">${"★".repeat(r.rating)}</span><br>${esc(r.body)}</td>
        <td><b>${esc(r.author)}</b><br><span class="muted">${esc(r.context)}</span></td><td>${esc(String(r.created_at).slice(0, 10))}</td>
        <td style="white-space:nowrap"><button type="button" data-rv="${esc(r.id)}" data-act="${r.hidden ? "show" : "hide"}">${r.hidden ? "Tampilkan" : "Sembunyikan"}</button>
        <button type="button" data-rv="${esc(r.id)}" data-act="delete">Hapus</button></td></tr>`).join("") || `<tr><td colspan="4" class="muted">Belum ada ulasan.</td></tr>`}
      </tbody></table>
    </div>
    <script>
      document.getElementById('ulasan').addEventListener('click', async (e) => {
        const b = e.target.closest('[data-rv]'); if (!b) return;
        if (b.dataset.act === 'delete' && !(await ask('Hapus ulasan ini?'))) return;
        const r = await fetch('/owner/reviews/' + b.dataset.rv, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ act: b.dataset.act }) });
        if (r.ok) { sessionStorage.setItem('yk_flash', JSON.stringify({ msg: 'Ulasan diperbarui.', kind: 'ok' })); location.reload(); } else toast('Gagal.', 'err');
      });
    </script>
  `, { role: sess.role }));
});

// Pengaturan sekolah (admin): identitas + warna merek.
pages.get("/app/settings", async (c) => {
  const sess = await requireStaff(c.req.header("Cookie"), c.env.SESSION_SECRET, c.env);
  if (!sess) return c.redirect("/");
  const admin = sess.role === "admin";
  const sql = connectDb(c.env);
  const [rows, pend] = await withTenant(sql, { schoolId: sess.sid, role: sess.role, userId: sess.uid }, async (tx) => Promise.all([
    tx`select name, level, npsn, color, operator_name, operator_phone, plan, created_at, logo_key is not null as has_logo from schools where id = ${sess.sid}`,
    tx`select count(*)::int as n from pin_resets where status = 'pending'`,
  ]));
  const pending = (pend[0] as { n: number }).n;
  const tile = (href: string, title: string, desc: string, d: string, badge = "") =>
    `<a class="tile" href="${href}"><span class="ti">${icon(d)}</span><span class="tt"><b>${title}${badge}</b><span>${desc}</span></span><span class="chev" aria-hidden="true">›</span></a>`;
  const sc = rows[0] as { name: string; level: string; npsn: string | null; color: string; operator_name: string; operator_phone: string; plan: string; created_at: string; has_logo: boolean };
  const swatches = Object.entries(BRAND_COLORS).map(([k, v]) => `
    <label class="sw"><input type="radio" name="color" value="${k}" ${sc.color === k ? "checked" : ""}>
      <span style="--c:${v.hex}"></span>${v.label}</label>`).join("");
  const lv = (v: string, t: string) => `<option value="${v}" ${sc.level === v ? "selected" : ""}>${t}</option>`;
  return c.html(base("Pengaturan", `
    <div class="page-head"><div><h1>Pengaturan</h1><p>${esc(sc.name)} · paket ${esc(sc.plan === "trial" ? "uji coba" : sc.plan)}</p></div></div>
    <div class="tiles">
      ${admin ? tile("#profil", "Profil sekolah", "Nama, jenjang, NPSN, dan kontak operator", "M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6") : ""}
      ${admin ? tile("#tampilan", "Tampilan", "Logo dan warna sekolah", "M12 3a9 9 0 1 0 0 18c1 0 1.5-.8 1.5-1.6 0-1-.8-1.4-.8-2.3 0-.9.7-1.6 1.6-1.6H17a4 4 0 0 0 4-4c0-4.7-4-8.5-9-8.5zM7.5 11.5h.01M10 7.5h.01M15 7.5h.01") : ""}
      ${admin ? tile("/app/users", "Guru & admin", "Undang guru, pengawas, atau admin lain", "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0M19 8v6M16 11h6") : ""}
      ${tile("/app/password", "Password saya", "Buat atau ganti password untuk masuk tanpa Google", "M7 11V7a5 5 0 0 1 10 0v4M5 11h14v10H5zM12 15v2")}
      ${tile("/app/pin-resets", "Reset PIN siswa", "Setujui permintaan siswa yang lupa PIN", "M6 11h12v10H6zM9 11V7a3 3 0 0 1 6 0v4", pending ? ` <span class="pill closed">${pending}</span>` : "")}
      ${admin ? tile("/app/restore", "Backup & pulihkan", "Simpan cadangan data sekolah ke file", "M4 12a8 8 0 1 0 3-6.2M4 4v4h4") : ""}
    </div>
    <p class="muted" style="font-size:13px">Paket <b>${esc(sc.plan === "trial" ? "Uji coba" : sc.plan)}</b> · terdaftar ${new Date(sc.created_at).toLocaleDateString("id-ID", { dateStyle: "long", timeZone: "Asia/Jakarta" })}</p>
    ${admin ? `<dialog id="prof" class="sheet" aria-labelledby="profT"><form id="fs" style="display:flex;flex-direction:column;min-height:0;flex:1">
      <div class="sheet-head"><h2 id="profT">Profil sekolah</h2><button type="button" class="x" data-x aria-label="Tutup">✕</button></div>
      <div class="sheet-body">
        <label>Nama sekolah</label><input name="name" required value="${esc(sc.name)}">
        <div class="grid">
          <div><label>Jenjang</label><select name="level">${lv("SD", "SD")}${lv("SMP", "SMP")}${lv("SMA", "SMA/SMK")}${lv("CAMPURAN", "Campuran")}</select></div>
          <div><label>NPSN <span class="muted">(opsional)</span></label><input name="npsn" value="${esc(sc.npsn ?? "")}"></div>
        </div>
        <div class="grid">
          <div><label>Nama operator</label><input name="operator_name" value="${esc(sc.operator_name)}"></div>
          <div><label>No. HP operator</label><input name="operator_phone" inputmode="tel" value="${esc(sc.operator_phone)}"></div>
        </div>
      </div>
      <div class="sheet-foot"><span class="spacer"></span><button class="primary" type="submit">Simpan</button></div>
    </form></dialog>
    <dialog id="tamp" class="sheet" aria-labelledby="tampT"><form id="ft" style="display:flex;flex-direction:column;min-height:0;flex:1">
      <div class="sheet-head"><h2 id="tampT">Tampilan</h2><button type="button" class="x" data-x aria-label="Tutup">✕</button></div>
      <div class="sheet-body">
        <h3 style="margin:4px 0 6px">Logo sekolah</h3>
        <div class="lgrow"><img id="lgImg" alt="Logo sekolah" ${sc.has_logo ? `src="/logo?v=${Date.now()}"` : "hidden"}><span id="lgNone" class="muted" ${sc.has_logo ? "hidden" : ""}>Belum ada logo</span>
          <label class="btn">Pilih gambar<input type="file" id="lgFile" accept="image/png,image/jpeg,image/webp" hidden></label>
          <button type="button" id="lgDel" class="danger" ${sc.has_logo ? "" : "hidden"}>Hapus</button></div>
        <p class="muted" style="margin:6px 0 16px;font-size:13px">Tampil di layar siswa: beranda, saat ujian, dan layar selesai. Gambar persegi lebih rapi.</p>
        <h3 style="margin:0 0 6px">Warna merek</h3>
        <p class="muted" style="margin-top:0">Warna merek dipakai untuk tombol, menu, dan pilihan jawaban siswa.</p>
        <div class="sws">${swatches}</div>
        <div class="prev"><button type="button" class="primary" tabindex="-1">Tombol utama</button><span class="pill scheduled">Terjadwal</span><span class="pv-opt"><i>A</i>Jawaban terpilih</span></div>
      </div>
      <div class="sheet-foot"><span class="spacer"></span><button class="primary" type="submit">Simpan warna</button></div>
    </form></dialog>` : ""}
    <style>
      .tiles { display:grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px; margin-bottom: 16px; }
      .tile { display:flex; align-items:center; gap: 14px; background: var(--surface); border: 1px solid var(--line); border-radius: 18px; padding: 16px; box-shadow: var(--shadow); text-decoration: none; color: var(--fg); min-height: 76px; }
      main a.tile { color: var(--fg); text-decoration: none; }
      .tile:hover { border-color: var(--brand); }
      .tile .ti { width: 46px; height: 46px; border-radius: 14px; background: var(--soft); color: var(--brand); display:grid; place-items:center; flex: 0 0 auto; }
      .tile .ti svg { width: 22px; height: 22px; fill:none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
      .tile .tt { flex: 1; min-width: 0; display:flex; flex-direction:column; } .tile .tt span { color: var(--mut); font-size: 13.5px; }
      .tile .chev { color: var(--mut); font-size: 22px; }
      .seg { display:flex; flex-wrap: wrap; gap: 6px; }
      .seg button { border-radius: 999px; min-height: 40px; }
      .seg button[aria-pressed="true"] { background: var(--brand); border-color: var(--brand); color: var(--brand-ink); }
      .lgrow { display:flex; align-items:center; gap: 10px; flex-wrap: wrap; } .lgrow img { width: 64px; height: 64px; object-fit: contain; border: 1px solid var(--line); border-radius: 14px; background: #fff; padding: 4px; }
      .sws { display:grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
      .sw { display:flex; align-items:center; gap:10px; border:1.5px solid var(--line); border-radius: 12px; padding: 10px 12px; margin:0; cursor:pointer; font-weight:600; }
      .sw input { position:absolute; opacity:0; }
      .sw span { width:22px; height:22px; border-radius: 50%; background: var(--c); box-shadow: inset 0 0 0 2px rgba(255,255,255,.5); }
      .sw:has(input:checked) { border-color: var(--brand); background: var(--soft); }
      .sw:has(input:focus-visible) { outline: 3px solid color-mix(in srgb, var(--brand) 45%, transparent); }
      .prev { display:flex; flex-wrap:wrap; gap:10px; align-items:center; margin: 18px 0 14px; padding: 14px; border: 1px dashed var(--line); border-radius: 14px; }
      .pv-opt { display:inline-flex; gap:8px; align-items:center; border:1.5px solid var(--brand); background: var(--soft); border-radius: 12px; padding: 6px 10px; font-weight:600; font-size:14px; }
      .pv-opt i { width:24px; height:24px; border-radius:50%; background: var(--brand); color: var(--brand-ink); display:grid; place-items:center; font-style:normal; font-size:12px; font-weight:800; }
      @media (max-width: 520px) { .sws { grid-template-columns: 1fr 1fr; } }
    </style>
    <script>
      const HEX = ${JSON.stringify(Object.fromEntries(Object.entries(BRAND_COLORS).map(([k, v]) => [k, v.hex])))};
      const open = (h, id) => document.querySelector('a.tile[href="' + h + '"]')?.addEventListener('click', (e) => { e.preventDefault(); document.getElementById(id).showModal(); });
      open('#profil', 'prof'); open('#tampilan', 'tamp');
      document.querySelectorAll('dialog [data-x]').forEach((x) => x.addEventListener('click', () => x.closest('dialog').close()));
      const orig = getComputedStyle(document.documentElement).getPropertyValue('--brand');
      document.getElementById('tamp')?.addEventListener('close', () => { if (!saved) document.documentElement.style.setProperty('--brand', orig); });
      let saved = false;
      const save = async (f, done) => {
        const r = await fetch('/api/school', { method: 'PATCH', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(f))) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) return toast(j.error || 'Gagal menyimpan.', 'err');
        done(); f.closest('dialog').close(); fetch('/brand.css', { cache: 'reload', credentials: 'same-origin' }).catch(() => {});
      };
      const fs = document.getElementById('fs'), ft = document.getElementById('ft');
      fs?.addEventListener('submit', (e) => { e.preventDefault(); save(fs, () => toast('Profil sekolah tersimpan.', 'ok')); });
      ft?.addEventListener('change', (e) => { if (e.target.name === 'color') document.documentElement.style.setProperty('--brand', HEX[e.target.value]); });
      // Logo: diperkecil ke 256 px di browser supaya ringan, lalu langsung disimpan.
      const setLogo = async (logo) => {
        const r = await fetch('/api/school', { method: 'PATCH', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ logo }) });
        const j = await r.json().catch(() => ({})); if (!r.ok) return toast(j.error || 'Gagal menyimpan logo.', 'err');
        const im = document.getElementById('lgImg'); im.hidden = !logo; if (logo) im.src = logo;
        document.getElementById('lgNone').hidden = !!logo; document.getElementById('lgDel').hidden = !logo;
        toast(logo ? 'Logo tersimpan.' : 'Logo dihapus.', 'ok');
      };
      document.getElementById('lgFile')?.addEventListener('change', (e) => {
        const f = e.target.files[0]; e.target.value = ''; if (!f) return;
        const img = new Image(); img.onload = () => {
          const k = Math.min(1, 256 / Math.max(img.width, img.height)), cv = document.createElement('canvas');
          cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
          let d = cv.toDataURL('image/png'); if (d.length > 190000) d = cv.toDataURL('image/jpeg', 0.85);
          URL.revokeObjectURL(img.src); setLogo(d);
        };
        img.onerror = () => toast('Gambar tidak bisa dibaca.', 'err'); img.src = URL.createObjectURL(f);
      });
      document.getElementById('lgDel')?.addEventListener('click', async () => { if (await ask('Hapus logo sekolah?')) setLogo(null); });
      ft?.addEventListener('submit', (e) => { e.preventDefault(); save(ft, () => { saved = true; toast('Warna tersimpan.', 'ok'); }); });
    </script>
  `, { role: sess.role }));
});

// Wizard "Buat ujian": 4 langkah di satu halaman, simpan di akhir.
pages.get("/app/exams/new", async (c) => {
  const sess = await requireStaff(c.req.header("Cookie"), c.env.SESSION_SECRET, c.env);
  if (!sess) return c.redirect("/");
  if (sess.role === "proctor") return c.redirect("/app/exams");
  const sql = connectDb(c.env);
  const [classes, questions, cats, groups] = await withTenant(sql, { schoolId: sess.sid, role: sess.role, userId: sess.uid }, async (tx) => {
    const [cl, q, ct, g] = await Promise.all([
      tx`select c.id, c.name, c.year, (select count(*) from students s where s.class_id = c.id and s.active)::int as n
                        from classes c order by c.year desc, c.name`,
      tx`select q.id, q.type, substring(q.content->>'text', 1, 140) as text, q.points, q.category_id
                       from questions q order by q.created_at desc limit 5000`,
      tx`select id, name from categories order by name`,
      tx`select id, title from exam_groups order by title`,
    ]);
    return [cl, q, ct, g] as const;
  });
  const data = JSON.stringify({ classes, questions, cats, groups }).replace(/</g, "\\u003c");
  return c.html(base("Buat ujian", `
    <div class="page-head">
      <div><h1>Buat ujian</h1><p>Empat langkah singkat. Belum ada yang tersimpan sampai langkah terakhir.</p></div>
      <a class="btn" href="/app/exams">Batal</a>
    </div>
    <ol class="wz" id="wz" aria-label="Langkah">
      <li data-s="1"><i>1</i><span>Dasar</span></li><li data-s="2"><i>2</i><span>Peserta</span></li>
      <li data-s="3"><i>3</i><span>Soal</span></li><li data-s="4"><i>4</i><span>Jadwal</span></li>
    </ol>

    <form id="wf" novalidate>
      <section class="card wstep" data-s="1">
        <h2>Ujian apa ini?</h2>
        <label>Judul ujian</label><input name="title" placeholder="mis. Ulangan Harian Matematika Bab 3" required>
        <div class="grid">
          <div style="grid-column:1/-1"><label for="kindIn">Jenis ujian <span class="muted">(ketuk salah satu atau ketik sendiri)</span></label>
            <div class="kchips" id="kchips">${["Ulangan harian", "Kuis", "PTS", "PAS", "Sumatif", "Tryout", "Remedial", "Ujian sekolah"].map((k, i) => `<button type="button" aria-pressed="${i === 0}">${k}</button>`).join("")}</div>
            <input id="kindIn" name="kind" value="Ulangan harian" maxlength="60" required autocomplete="off"></div>
          <div><label>Durasi pengerjaan <span class="muted">(menit)</span></label><input name="duration_minutes" type="number" min="5" value="60" required></div>
        </div>
      </section>

      <section class="card wstep" data-s="2" hidden>
        <h2>Siapa pesertanya?</h2>
        <p class="muted" style="margin-top:0">Hanya siswa di kelas yang dipilih yang melihat ujian ini.</p>
        <div id="clsList"></div>
      </section>

      <section class="card wstep" data-s="3" hidden>
        <h2>Masukkan soal</h2>
        <div class="upbig">
          <div class="upbig-t"><b>Punya soal di Word? Upload saja.</b><span>Semua soal di file langsung masuk ke ujian ini. Tidak perlu pilih satu per satu.</span></div>
          <label class="btn primary">${icon("M12 16V4M7 9l5-5 5 5M5 20h14")}Upload file Word / PDF<input type="file" id="wDoc" accept=".docx,.pdf" hidden></label>
          <details class="upfmt"><summary>Lihat contoh format</summary>
            <pre class="sample">1. Ibu kota Indonesia adalah …
A. Bandung
B. Jakarta
C. Surabaya
Jawaban: B</pre>
            <p class="muted" style="margin:6px 0 0">Kunci boleh ditulis "Jawaban: B", ditaruh di akhir file ("Kunci Jawaban 1. B 2. C …"), atau cukup <b>warnai / stabilo / tebalkan</b> pilihan yang benar. Soal tanpa pilihan jadi uraian.
            <a href="/app/questions?upload=1" target="_blank" rel="noopener">Unduh contoh file Word</a></p>
          </details>
          <p id="wDocMsg" class="muted" style="margin:8px 0 0" hidden></p>
        </div>
        <p class="muted" style="margin:14px 0 6px">Atau pakai soal yang sudah ada di bank soal. Ketuk kartu untuk memakai semua soal di kategori itu.</p>
        <div class="folders" id="catCards"></div>
        <div class="wupl">
          <a class="btn ai" href="${AI_SOAL}" target="_blank" rel="noopener">${icon("m18 16 4-4-4-4M6 8l-4 4 4 4M14.5 4l-5 16")}Buat soal dengan AI</a>
        </div>
        <p class="pickcount" id="qCount2"></p>
        <details id="manual"><summary>Pilih soal satu per satu</summary>
        <div class="wbar">
          <input id="qSearch" type="search" placeholder="Cari soal…" aria-label="Cari soal">
          <select id="qCat" aria-label="Kategori"><option value="">Semua kategori</option></select>
        </div>
        <div class="row" style="margin:8px 0">
          <button type="button" id="qAll">Pilih semua yang tampil</button>
          <button type="button" id="qNone">Kosongkan</button>
          <span class="muted" id="qCount" style="margin-left:auto"></span>
        </div>
        <div class="pick" id="qList"></div>
        </details>
      </section>

      <section class="card wstep" data-s="4" hidden>
        <h2>Kapan dibuka?</h2>
        <div class="choice">
          <label class="ch"><input type="radio" name="when" value="now" checked><span><b>Buka sekarang</b><small>Siswa langsung bisa mulai setelah disimpan.</small></span></label>
          <label class="ch"><input type="radio" name="when" value="sched"><span><b>Jadwalkan</b><small>Pilih tanggal dan jam. Ujian terbuka dan tertutup sendiri.</small></span></label>
          <label class="ch"><input type="radio" name="when" value="draft"><span><b>Simpan dulu (draf)</b><small>Belum terlihat siswa. Bisa dibuka kapan saja dari halaman ujian.</small></span></label>
        </div>
        <div class="grid" id="schedBox" hidden>
          <div><label>Mulai</label><input name="starts_at" type="datetime-local"></div>
          <div><label>Berakhir</label><input name="ends_at" type="datetime-local"></div>
        </div>
        <h3 style="margin:18px 0 0">Aturan ujian</h3>
        <label class="sw-row"><span><b>Acak urutan soal</b><small>Tiap siswa mendapat urutan berbeda</small></span><input type="checkbox" class="switch" name="shuffle_questions" checked></label>
        <label class="sw-row"><span><b>Acak pilihan jawaban</b><small>Huruf A–E berbeda tiap siswa</small></span><input type="checkbox" class="switch" name="shuffle_options" checked></label>
        <label class="sw-row"><span><b>Pakai token dari pengawas</b><small>Siswa harus mengetik token yang tampil di layar Pantau (berganti tiap 15 menit), jadi tidak bisa mulai dari rumah</small></span><input type="checkbox" class="switch" name="use_token"></label>
        <label class="sw-row"><span><b>Tampilkan nilai ke siswa</b><small>Nilai muncul begitu siswa mengumpulkan</small></span><input type="checkbox" class="switch" name="show_score" checked></label>
        <label class="sw-row"><span><b>Mode hemat internet</b><small>Jawaban dikirim berkelompok dan status di layar Pantau diperbarui lebih jarang (± 2 menit), supaya kuat untuk ratusan siswa. <b>Otomatis</b> = menyala sendiri bila peserta 300 siswa atau lebih. Pelanggaran tetap tercatat langsung.</small></span><select name="hemat_mode" style="width:auto;min-width:190px"><option value="auto" selected>Otomatis (300+ peserta)</option><option value="on">Selalu nyala</option><option value="off">Mati</option></select></label>
        <label class="sw-row"><span><b>Kunci bila siswa curang</b><small>Setelah <input name="lock_after_violations" type="number" min="1" max="20" value="3" style="width:64px;min-height:36px;padding:4px 8px;display:inline-block"> kali keluar layar/pindah aplikasi, ujian terkunci dan siswa minta kode ke pengawas. Bila terulang setelah dibuka, jawaban dikumpulkan otomatis.</small></span><input type="checkbox" class="switch" id="acSw" checked></label>
        <input type="hidden" name="anticheat_level" value="warn">
        <details style="margin-top:12px"><summary>Pengaturan lanjutan</summary>
          <div class="grid">
            <div><label>Soal per siswa <span class="muted">(0 = semua)</span></label><input name="questions_per_session" type="number" min="0" value="0"></div>
            <div><label>Penalti salah <span class="muted">(0–1)</span></label><input name="wrong_penalty" type="number" min="0" max="1" step="0.05" value="0"></div>
            <div><label>Rangkaian <span class="muted">(opsional)</span></label><select name="group_id"><option value="">— tanpa rangkaian —</option></select></div>
            <div><label>Urutan dalam rangkaian</label><input name="group_position" type="number" min="1"></div>
          </div>
        </details>
        <div class="review" id="review"></div>
      </section>

      <p class="err" id="wErr" role="alert" hidden></p>
      <div class="row wnav">
        <button type="button" id="wBack">Kembali</button>
        <button type="button" class="primary" id="wNext">Lanjut</button>
      </div>
    </form>

    <style>
      .wz { list-style:none; display:flex; gap:0; padding:0; margin:0 0 18px; counter-reset:x; }
      .wz li { flex:1; display:flex; align-items:center; gap:8px; color:var(--mut); font-size:13px; font-weight:600; position:relative; }
      .wz li::after { content:""; flex:1; height:2px; background:var(--line); margin:0 8px; }
      .wz li:last-child::after { display:none; }
      .wz i { font-style:normal; width:28px; height:28px; border-radius:50%; display:grid; place-items:center; border:2px solid var(--line); font-weight:800; flex:0 0 auto; }
      .wz li.on { color:var(--fg); } .wz li.on i { border-color:var(--ink); box-shadow:0 0 0 4px color-mix(in srgb, var(--pencil) 45%, transparent); }
      .wz li.ok i { background:var(--ok); border-color:var(--ok); color:#fff; }
      .wz li.ok i { font-size:0; } .wz li.ok i::before { content:"✓"; font-size:13px; }
      @media (max-width:560px){ .wz li span{display:none} .wz li.on span{display:inline} .wz li::after{margin:0 4px} }
      .wbar { display:grid; grid-template-columns:1fr 200px; gap:8px; } @media (max-width:560px){ .wbar{grid-template-columns:1fr} }
      .ch { display:flex; gap:12px; align-items:flex-start; border:1.5px solid var(--line); border-radius:12px; padding:12px 14px; margin:8px 0; cursor:pointer; font-weight:400; }
      .ch:has(input:checked) { border-color:var(--ink); background:color-mix(in srgb, var(--pencil) 14%, transparent); }
      .ch span { display:flex; flex-direction:column; } .ch small { color:var(--mut); }
      .ch input { margin-top:3px; }
      .review { margin-top:16px; border-top:1px solid var(--line); padding-top:12px; }
      .review dl { display:grid; grid-template-columns:auto 1fr; gap:6px 16px; margin:8px 0 0; } .review dt{color:var(--mut)} .review dd{margin:0;font-weight:600}
      .cls { display:flex; align-items:center; gap:12px; border:1.5px solid var(--line); border-radius:12px; padding:10px 14px; margin:8px 0; font-weight:500; min-height:52px; cursor:pointer; }
      .cls:has(input:checked) { border-color:var(--ink); background:color-mix(in srgb, var(--pencil) 14%, transparent); }
      .cls small { margin-left:auto; color:var(--mut); font-weight:400; }
      .wnav { justify-content:space-between; }
      .wupl { display:grid; grid-template-columns: 1fr; gap: 8px; margin: 4px 0 10px; }
      .upbig { border: 2px dashed var(--brand); border-radius: 14px; padding: 16px; background: var(--soft); display:grid; gap: 10px; }
      .upbig-t { display:grid; gap: 2px; } .upbig-t span { color: var(--mut); font-size: 14px; }
      .upbig .btn.primary { justify-self: start; }
      .upbig .btn.busy { opacity: .6; pointer-events: none; }
      .upfmt summary { cursor: pointer; color: var(--brand); font-weight: 600; }
      .upfmt .sample { margin: 8px 0 0; padding: 10px 12px; background: var(--surface); border-radius: 10px; border: 1px solid var(--line); font-size: 13px; white-space: pre-wrap; }
      #wDocMsg:not([hidden]) { color: var(--text); background: var(--surface); border: 1px solid var(--line); border-radius: 10px; padding: 10px 12px; }
      .wupl .btn { min-height: 48px; gap: 8px; white-space: normal; line-height: 1.2; text-align: center; margin: 0; font-weight: 600; }
      .wupl svg { width: 18px; height: 18px; flex: 0 0 auto; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
      .wupl .ai { background: linear-gradient(135deg, #A855F7, #EC4899); color: #fff; border-color: transparent; }
      main .wupl a.ai { color: #fff; text-decoration: none; }
      .pickcount { font-weight: 700; color: var(--brand); margin: 4px 0 8px; }
      .folder.on { border-color: var(--brand); background: var(--soft); box-shadow: 0 0 0 2px var(--brand); }
      .folder .tick { width: 26px; height: 26px; border-radius: 50%; border: 2px solid var(--line); flex: 0 0 auto; display:grid; place-items:center; font-size: 14px; font-weight: 800; color: #fff; }
      .folder.on .tick { background: var(--brand); border-color: var(--brand); }
      .folder.part .tick { background: color-mix(in srgb, var(--brand) 45%, transparent); border-color: var(--brand); }
      .kchips { display:flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px; }
      .kchips button { min-height: 38px; padding: 6px 14px; border-radius: 999px; font-size: 13.5px; }
      .kchips button[aria-pressed="true"] { background: var(--brand); border-color: var(--brand); color: var(--brand-ink); }
    </style>
    <script>
      const D = ${data};
      const f = document.getElementById('wf'), err = document.getElementById('wErr');
      const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (ch) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
      const TYPE = { pg:'Pilihan ganda', benar_salah:'Benar/Salah', isian:'Isian', uraian:'Uraian', pgk_centang:'PG kompleks', pgk_kategori:'B/S tabel', menjodohkan:'Menjodohkan', pgk_kategori:'Kategori', simulasi:'Simulasi', dinamis_hitung:'Hitung dinamis' };
      const kch = document.getElementById('kchips');
      kch.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; f.kind.value = b.textContent; markKind(); });
      const markKind = () => kch.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.textContent === f.kind.value.trim())));
      f.kind.addEventListener('input', markKind);
      let step = 1;
      const pickedQ = new Set();

      // Kelas
      const cl = document.getElementById('clsList');
      cl.innerHTML = D.classes.length ? D.classes.map((c) => '<label class="cls"><input type="checkbox" name="cls" value="' + esc(c.id) + '"> ' + esc(c.name) + '<small>' + c.n + ' siswa · ' + esc(c.year) + '</small></label>').join('')
        : '<p class="muted">Belum ada kelas. <a href="/app/students">Buat kelas dulu</a>, lalu kembali ke sini.</p>';
      // Rangkaian + kategori
      D.groups.forEach((g) => f.group_id.insertAdjacentHTML('beforeend', '<option value="' + esc(g.id) + '">' + esc(g.title) + '</option>'));
      const qCat = document.getElementById('qCat');
      D.cats.forEach((g) => qCat.insertAdjacentHTML('beforeend', '<option value="' + esc(g.id) + '">' + esc(g.name) + '</option>'));

      // Soal
      const qList = document.getElementById('qList'), qSearch = document.getElementById('qSearch');
      const visible = () => { const t = qSearch.value.trim().toLowerCase(), k = qCat.value;
        return D.questions.filter((q) => (!k || q.category_id === k) && (!t || (q.text || '').toLowerCase().includes(t))); };
      function drawQ() {
        const v = visible();
        qList.innerHTML = v.map((q) => '<label class="qpick"><input type="checkbox" value="' + esc(q.id) + '"' + (pickedQ.has(q.id) ? ' checked' : '') + '><span>' + esc(q.text || '(tanpa teks)') + '<br><span class="muted">' + esc(TYPE[q.type] || q.type) + ' · ' + q.points + ' poin</span></span></label>').join('')
          || '<p class="muted" style="padding:12px">' + (D.questions.length ? 'Tidak ada soal yang cocok.' : 'Bank soal masih kosong.') + '</p>';
        document.getElementById('qCount').textContent = pickedQ.size + ' soal dipilih';
        if (typeof drawCards === 'function') drawCards();
      }
      qList.addEventListener('change', (e) => { const i = e.target; i.checked ? pickedQ.add(i.value) : pickedQ.delete(i.value); drawQ(); });
      const L = 'ABCDEF'; let lastText = [];
      ${DOC_PARSER_JS}
      const cardsEl = document.getElementById('catCards');
      function groupsOf() {
        const known = new Set(D.cats.map((c) => c.id));
        const g = D.cats.map((c) => ({ id: c.id, name: c.name, qs: D.questions.filter((q) => q.category_id === c.id) })).filter((x) => x.qs.length);
        const none = D.questions.filter((q) => !q.category_id || !known.has(q.category_id));
        if (none.length) g.push({ id: '__none', name: 'Tanpa kategori', qs: none });
        return g;
      }
      function drawCards() {
        const g = groupsOf();
        cardsEl.innerHTML = g.length ? g.map((x) => {
          const n = x.qs.filter((q) => pickedQ.has(q.id)).length, all = n === x.qs.length;
          return '<button type="button" class="folder ' + (all ? 'on' : n ? 'part' : '') + '" data-g="' + x.id + '"><span class="tick">' + (all ? '✓' : n ? '–' : '') + '</span><span class="ft"><b>' + esc(x.name) + '</b><span>' + (n && !all ? n + ' dari ' : '') + x.qs.length + ' soal</span></span></button>';
        }).join('') : '<p class="muted">Bank soal masih kosong. Upload naskah Word/PDF di bawah, atau <a href="/app/questions" target="_blank" rel="noopener">isi bank soal</a>.</p>';
        document.getElementById('qCount2').textContent = pickedQ.size ? pickedQ.size + ' soal dipilih' : '';
      }
      cardsEl.addEventListener('click', (e) => {
        const b = e.target.closest('[data-g]'); if (!b) return;
        const x = groupsOf().find((y) => y.id === b.dataset.g); if (!x) return;
        const all = x.qs.every((q) => pickedQ.has(q.id));
        x.qs.forEach((q) => all ? pickedQ.delete(q.id) : pickedQ.add(q.id)); drawQ();
      });
      document.getElementById('wDoc').addEventListener('change', async (e) => {
        const file = e.target.files[0]; e.target.value = ''; if (!file) return;
        const box = document.getElementById('wDocMsg'), btn = e.target.closest('label');
        const status = (t) => { box.textContent = t; box.hidden = false; };
        btn.classList.add('busy'); btn.setAttribute('aria-disabled', 'true'); e.target.disabled = true;
        status('⏳ Membaca ' + file.name + '…');
        const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 90000);
        try {
          const buf = await file.arrayBuffer();
          const lines = /\\.pdf$/i.test(file.name) ? await pdfLines(buf) : await docxLines(buf);
          const parsed = parseLines(lines); const good = parsed.filter(([, err]) => !err).map(([q]) => q);
          if (!good.length) {
            box.textContent = parsed.length ? 'Soal terbaca, tapi kuncinya belum ada. Tambahkan "Jawaban: B" di bawah tiap soal, atau warnai/tebalkan pilihan yang benar.' : 'Tidak ada soal yang dikenali. Pastikan soal bernomor (1. 2. 3.) dan pilihan diawali A. B. C. Lihat contoh format di atas.';
            toast(box.textContent, 'err'); return; }
          const cat = (f.title.value.trim() || file.name.replace(/\\.[^.]+$/, '')).slice(0, 60);
          status('⏳ Menyimpan ' + good.length + ' soal… (jangan tutup halaman)');
          const r = await fetch('/api/questions/bulk', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ questions: good.map((q) => ({ ...q, category_name: cat })) }), signal: ac.signal });
          const j = await r.json().catch(() => ({}));
          if (!r.ok) throw new Error(j.error || 'HTTP ' + r.status);
          const [qs, cats] = await Promise.all([fetch('/api/questions', { credentials: 'same-origin' }).then((x) => x.json()), fetch('/api/categories', { credentials: 'same-origin' }).then((x) => x.json())]);
          D.questions = qs.map((q) => ({ id: q.id, type: q.type, text: (q.content && q.content.text || '').slice(0, 140), points: q.points, category_id: q.category_id }));
          D.cats = cats; (j.ids || []).forEach((id) => pickedQ.add(id)); drawQ();
          const skip = parsed.filter(([, err]) => err).map(([q]) => q.row);
          const msg = '✓ ' + j.ok + ' soal dari ' + file.name + ' sudah masuk ke ujian ini.' + (skip.length ? ' Soal nomor ' + skip.join(', ') + ' dilewati karena kuncinya belum ada: tambahkan "Jawaban: B" atau warnai pilihan yang benar, lalu upload lagi.' : '');
          status(msg);
          toast(j.ok + ' soal masuk ke ujian ini.' + (skip.length ? ' ' + skip.length + ' dilewati.' : ''), 'ok');
        } catch (x) {
          const m = x.name === 'AbortError' ? 'Penyimpanan terlalu lama. Periksa koneksi internet, lalu coba lagi.' : /fetch|network|Load failed/i.test(x.message) ? 'Koneksi terputus. Periksa internet, lalu coba lagi.' : 'Gagal membaca file: ' + x.message;
          status('⚠ ' + m); toast(m, 'err');
        } finally { clearTimeout(tm); btn.classList.remove('busy'); btn.removeAttribute('aria-disabled'); e.target.disabled = false; }
      });
      document.getElementById('acSw').addEventListener('change', (e) => { f.anticheat_level.value = e.target.checked ? 'warn' : 'log'; });
      qSearch.addEventListener('input', drawQ); qCat.addEventListener('change', drawQ);
      document.getElementById('qAll').onclick = () => { visible().forEach((q) => pickedQ.add(q.id)); drawQ(); };
      document.getElementById('qNone').onclick = () => { pickedQ.clear(); drawQ(); };
      drawQ();

      // Jadwal
      const whenVal = () => f.when.value;
      // Jadwal: isi otomatis besok 07.30, berakhir sesudah durasi; ubah mulai → berakhir ikut.
      const loc = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
      const endFrom = () => { const st = new Date(f.starts_at.value); if (!isNaN(st)) f.ends_at.value = loc(new Date(st.getTime() + (+f.duration_minutes.value || 60) * 60000)); };
      f.addEventListener('change', (e) => {
        if (e.target.name === 'when') {
          document.getElementById('schedBox').hidden = whenVal() !== 'sched';
          if (whenVal() === 'sched' && !f.starts_at.value) { const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(7, 30, 0, 0); f.starts_at.value = loc(d); endFrom(); }
        }
        if (e.target.name === 'starts_at') endFrom();
      });
      const chosenClasses = () => [...f.querySelectorAll('input[name=cls]:checked')].map((i) => i.value);

      function review() {
        const names = D.classes.filter((c) => chosenClasses().includes(c.id)).map((c) => c.name).join(', ') || '—';
        const w = { draft: 'Draf (belum dibuka)', now: 'Dibuka sekarang', sched: 'Terjadwal' }[whenVal()];
        document.getElementById('review').innerHTML = '<b>Ringkasan</b><dl><dt>Judul</dt><dd>' + esc(f.title.value) + '</dd><dt>Durasi</dt><dd>' + esc(f.duration_minutes.value) + ' menit</dd><dt>Peserta</dt><dd>' + esc(names) + '</dd><dt>Soal</dt><dd>' + pickedQ.size + ' soal</dd><dt>Status</dt><dd>' + w + '</dd></dl>';
      }

      function show(n) {
        step = n;
        document.querySelectorAll('.wstep').forEach((el) => el.hidden = +el.dataset.s !== n);
        document.querySelectorAll('#wz li').forEach((li) => { const s = +li.dataset.s; li.classList.toggle('on', s === n); li.classList.toggle('ok', s < n); });
        document.getElementById('wBack').style.visibility = n === 1 ? 'hidden' : 'visible';
        document.getElementById('wNext').textContent = n === 4 ? (whenVal() === 'now' ? 'Buka ujian sekarang' : whenVal() === 'sched' ? 'Jadwalkan ujian' : 'Simpan draf') : 'Lanjut';
        if (n === 4) review();
        err.hidden = true; window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      f.addEventListener('change', () => { if (step === 4) show(4); });
      function check() {
        if (step === 1) { if (!f.title.value.trim()) return 'Isi judul ujian.'; if (!f.kind.value.trim()) return 'Isi jenis ujian.'; if (!(+f.duration_minutes.value >= 5)) return 'Durasi minimal 5 menit.'; }
        if (step === 2 && chosenClasses().length === 0) return 'Pilih minimal satu kelas.';
        if (step === 3 && pickedQ.size === 0) return 'Pilih minimal satu soal.';
        if (step === 4 && whenVal() === 'sched') {
          if (!f.starts_at.value || !f.ends_at.value) return 'Isi waktu mulai dan berakhir.';
          if (new Date(f.ends_at.value) <= new Date(f.starts_at.value)) return 'Waktu berakhir harus setelah waktu mulai.';
        }
        return '';
      }
      async function call(url, method, body) {
        const r = await fetch(url, { method, credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.error || 'HTTP ' + r.status);
        return j;
      }
      async function save() {
        const next = document.getElementById('wNext'); next.disabled = true;
        try {
          const when = whenVal(), pen = parseFloat(f.wrong_penalty.value || '0');
          const iso = (v) => v ? new Date(v).toISOString() : null;
          const ex = await call('/api/exams', 'POST', {
            title: f.title.value.trim(), kind: f.kind.value.trim(), duration_minutes: +f.duration_minutes.value,
            starts_at: when === 'sched' ? iso(f.starts_at.value) : null, ends_at: when === 'sched' ? iso(f.ends_at.value) : null,
            shuffle_questions: f.shuffle_questions.checked, shuffle_options: f.shuffle_options.checked,
            use_token: f.use_token.checked, show_score: f.show_score.checked, hemat: f.hemat_mode.value === 'on', hemat_auto: f.hemat_mode.value !== 'off',
            anticheat_level: f.anticheat_level.value, lock_after_violations: f.lock_after_violations.value ? +f.lock_after_violations.value : null,
            questions_per_session: +f.questions_per_session.value || 0,
            scoring_config: pen > 0 ? { wrong_penalty: pen } : {},
            group_id: f.group_id.value || null, group_position: f.group_position.value ? +f.group_position.value : null,
          });
          await call('/api/exams/' + ex.id + '/questions', 'POST', { question_ids: D.questions.filter((q) => pickedQ.has(q.id)).map((q) => q.id) });
          await call('/api/exams/' + ex.id + '/classes', 'POST', { class_ids: chosenClasses() });
          if (when !== 'draft') await call('/api/exams/' + ex.id, 'PATCH', { status: when === 'now' ? 'open' : 'scheduled' });
          location.href = '/app/exams/' + ex.id + '?baru=1';
        } catch (x) { err.textContent = 'Gagal menyimpan: ' + x.message; err.hidden = false; next.disabled = false; }
      }
      document.getElementById('wBack').onclick = () => show(step - 1);
      document.getElementById('wNext').onclick = () => {
        const m = check(); if (m) { err.textContent = m; err.hidden = false; return; }
        step === 4 ? save() : show(step + 1);
      };
      f.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'search') { e.preventDefault(); document.getElementById('wNext').click(); } });
      show(1);
    </script>
  `, { role: sess.role }));
});

pages.get("/app/exams/:id", async (c) => {
  const sess = await requireStaff(c.req.header("Cookie"), c.env.SESSION_SECRET, c.env);
  if (!sess) return c.redirect("/");
  const examId = c.req.param("id");
  const sql = connectDb(c.env);
  const data = await withTenant(sql, { schoolId: sess.sid, role: sess.role, userId: sess.uid }, async (tx) => {
    const ex = await tx`select id, title, kind, duration_minutes, status, starts_at, ends_at, shuffle_questions, shuffle_options, anticheat_level, lock_after_violations, use_token, show_score, hemat, hemat_auto from exams where id = ${examId}`;
    if (ex.length === 0) return null;
    const [bank, picked, classes, pickedClasses, scores, summary, needsManual] = await Promise.all([
      tx`select id, content - 'image' - 'audio' - 'option_images' - 'html' as content from questions order by created_at desc limit 5000`,
      tx`select question_id from exam_questions where exam_id = ${examId}`,
      tx`select id, name from classes order by year desc, name`,
      tx`select class_id from exam_classes where exam_id = ${examId}`,
      tx`
      select es.id as session_id, st.name as student_name, c.name as class_name,
             es.status, es.violation_count, sc.auto_score, sc.manual_score, sc.final_score
      from exam_sessions es
      join students st on st.id = es.student_id
      left join classes c on c.id = st.class_id
      left join scores sc on sc.session_id = es.id
      where es.exam_id = ${examId} order by st.name`,
      tx`
      select coalesce(c.name, '(tanpa kelas)') as class_name,
             count(*) as peserta, count(sc.final_score) as nilai_tersedia,
             round(avg(sc.final_score), 2) as rata_rata,
             min(sc.final_score) as terendah, max(sc.final_score) as tertinggi
      from exam_sessions es join students st on st.id = es.student_id
      left join classes c on c.id = st.class_id
      left join scores sc on sc.session_id = es.id
      where es.exam_id = ${examId} group by c.name order by c.name`,
      tx`
      select count(*)::int as n from exam_questions eq
      join questions q on q.id = eq.question_id
      where eq.exam_id = ${examId} and q.type = 'uraian'`,
    ]);
    const school = await tx`select name from schools where id = ${sess.sid}`;
    return { ex: ex[0], bank, picked, classes, pickedClasses, scores, summary, needsManual, school: (school[0] as { name: string }).name };
  });
  if (!data) return c.notFound();

  type Ex = { id: string; title: string; kind: string; duration_minutes: number; status: string; starts_at: string | null; ends_at: string | null;
    shuffle_questions: boolean; shuffle_options: boolean; anticheat_level: string; lock_after_violations: number | null; use_token: boolean; show_score: boolean; hemat: boolean | number; hemat_auto: boolean | number };
  type Q = { id: string; content: { text: string; options: string[] } };
  type Cls = { id: string; name: string };
  const ex = data.ex as unknown as Ex;
  const bank = data.bank as unknown as Q[];
  const pickedSet = new Set((data.picked as unknown as Array<{ question_id: string }>).map((x) => x.question_id));
  const classes = data.classes as unknown as Cls[];
  const pickedClsSet = new Set((data.pickedClasses as unknown as Array<{ class_id: string }>).map((x) => x.class_id));
  const scores = data.scores as unknown as Array<{
    session_id: string; student_name: string; class_name: string | null; status: string;
    violation_count: number; auto_score: string | null; manual_score: string | null; final_score: string | null;
  }>;
  const summary = data.summary as unknown as Array<{
    class_name: string; peserta: string; nilai_tersedia: string;
    rata_rata: string | null; terendah: string | null; tertinggi: string | null;
  }>;
  const needsManual = ((data.needsManual as unknown as Array<{ n: number }>)[0]?.n ?? 0) > 0;

  const bankHtml = bank.map((q) => `<label class="qpick">
    <input type="checkbox" name="qid" value="${esc(q.id)}" ${pickedSet.has(q.id) ? "checked" : ""}>
    <span>${esc(q.content?.text ?? "(tanpa teks)").slice(0, 160)}</span>
  </label>`).join("") || `<p class="muted">Bank soal kosong — tambahkan di <a href="/app/questions">bank soal</a>.</p>`;

  const classHtml = classes.map((cl) => `<label class="qpick">
    <input type="checkbox" name="cid" value="${esc(cl.id)}" ${pickedClsSet.has(cl.id) ? "checked" : ""}>
    <span>${esc(cl.name)}</span>
  </label>`).join("") || `<p class="muted">Belum ada kelas.</p>`;

  const scoreRows = scores.map((r) => {
    const manualBtn = needsManual && r.status === "submitted"
      ? ` · <a href="/app/sessions/${esc(r.session_id)}/grade">nilai uraian</a>`
      : "";
    const certBtn = r.status === "submitted" && r.final_score != null
      ? ` · <a href="/app/sessions/${esc(r.session_id)}/certificate">sertifikat</a>`
      : "";
    const unlockBtn = r.status === "locked"
      ? ` · <a href="#" data-unlock="${esc(r.session_id)}">buka kembali</a>` : "";
    return `<tr>
      <td>${esc(r.student_name)}</td>
      <td>${esc(r.class_name ?? "-")}</td>
      <td><span class="pill ${esc(r.status)}">${esc(r.status)}</span>${r.violation_count ? ` · ${r.violation_count} pelanggaran` : ""}${unlockBtn}</td>
      <td>${r.auto_score ?? "-"}</td>
      <td>${r.manual_score ?? "-"}</td>
      <td><b>${r.final_score ?? "-"}</b>${manualBtn}${certBtn}</td>
    </tr>`;
  }).join("") || `<tr><td colspan="6" class="muted">Belum ada peserta.</td></tr>`;

  const summaryRows = summary.map((r) => `<tr>
    <td>${esc(r.class_name)}</td><td>${r.peserta}</td><td>${r.nilai_tersedia}</td>
    <td>${r.rata_rata ?? "-"}</td><td>${r.terendah ?? "-"}</td><td>${r.tertinggi ?? "-"}</td>
  </tr>`).join("") || `<tr><td colspan="6" class="muted">Belum ada data.</td></tr>`;

  return c.html(base(ex.title, `
    <div class="card" id="okBanner" hidden style="border-color:var(--ok)"><b>Ujian tersimpan.</b> Atur detail di bawah, atau kembali ke <a href="/app/exams">daftar ujian</a>.</div>
    <script>if (new URLSearchParams(location.search).has("baru")) document.getElementById("okBanner").hidden = false;</script>
    <a class="crumb" href="/app/exams">‹ Semua ujian</a>
    ${ex.status === "closed" || (ex.ends_at && new Date(ex.ends_at).getTime() < Date.now()) || scores.some((r) => r.status === "submitted") ? `
    <div id="rvWrap" hidden>${reviewForm(ex.id, "Bagaimana ujian ini berjalan?", "Ulasan singkat Anda tampil di halaman depan CBT Yuk dan membantu guru lain.")}</div>
    <script>(function () { let v = null; try { v = localStorage.getItem('rv_done:' + ${JSON.stringify(ex.id)}); } catch (_) {}
      const later = v && v.startsWith('later:') && Date.now() - +v.slice(6) < 3 * 86400000;
      if (v !== 'done' && !later) document.getElementById('rvWrap').hidden = false; })();</script>` : ""}
    <div class="card exhero">
      <div class="exh-top">
        <div><h1>${esc(ex.title)}</h1>
          <p class="muted">${esc(kindLabel(ex.kind))} · ${ex.duration_minutes} menit · ${pickedSet.size} soal · ${pickedClsSet.size} kelas${ex.starts_at ? ` · mulai ${new Date(ex.starts_at).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" })}` : ""}</p></div>
        <span class="pill ${esc(ex.status)}">${({ draft: "Draf", scheduled: "Terjadwal", open: "Dibuka", closed: "Selesai" } as Record<string, string>)[ex.status] ?? esc(ex.status)}</span>
      </div>
      <div class="exh-acts">
        ${ex.status === "open" ? `<button type="button" data-status="closed"><svg class="bi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6h12v12H6z"/></svg>Tutup ujian</button>` : `<button type="button" class="primary" data-status="open"><svg class="bi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4l14 8-14 8z"/></svg>Buka sekarang</button>`}
        <a class="btn" href="/app/exams/${esc(examId)}/live"><svg class="bi" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/></svg>Pantau</a>
        <button type="button" id="waShare"><svg class="bi" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21l1.7-5A9 9 0 1 1 8 19.3zM9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 1a4 4 0 0 1-2-2l1-1-1-2z"/></svg>Umumkan ke WA</button>
        ${sess.role === "proctor" ? "" : `<button type="button" id="editExam"><svg class="bi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>Ubah</button>`}
        ${ex.status === "draft" ? "" : `<button type="button" data-status="draft"><svg class="bi" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/></svg>Jadikan draf</button>`}
        ${sess.role === "proctor" ? "" : `<button type="button" class="danger" id="delExam"><svg class="bi" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>Hapus</button>`}
      </div>
    </div>
    <dialog id="edDlg" class="sheet" aria-labelledby="edT"><form id="edF" style="display:flex;flex-direction:column;min-height:0;flex:1">
      <div class="sheet-head"><h2 id="edT">Ubah ujian</h2><button type="button" class="x" data-x aria-label="Tutup">✕</button></div>
      <div class="sheet-body">
        <label>Judul</label><input name="title" required value="${esc(ex.title)}">
        <label>Durasi (menit)</label><input name="duration_minutes" type="number" min="5" required value="${ex.duration_minutes}">
        <div class="grid">
          <div><label>Mulai <span class="muted">(opsional)</span></label><input name="starts_at" type="datetime-local" data-iso="${ex.starts_at ? new Date(ex.starts_at).toISOString() : ""}"></div>
          <div><label>Berakhir <span class="muted">(opsional)</span></label><input name="ends_at" type="datetime-local" data-iso="${ex.ends_at ? new Date(ex.ends_at).toISOString() : ""}"></div>
        </div>
        <label class="sw-row"><span><b>Acak urutan soal</b></span><input type="checkbox" class="switch" name="shuffle_questions" ${ex.shuffle_questions ? "checked" : ""}></label>
        <label class="sw-row"><span><b>Acak pilihan jawaban</b></span><input type="checkbox" class="switch" name="shuffle_options" ${ex.shuffle_options ? "checked" : ""}></label>
        <label class="sw-row"><span><b>Pakai token dari pengawas</b><small>Token tampil di layar Pantau</small></span><input type="checkbox" class="switch" name="use_token" ${ex.use_token ? "checked" : ""}></label>
        <label class="sw-row"><span><b>Tampilkan nilai ke siswa</b></span><input type="checkbox" class="switch" name="show_score" ${ex.show_score ? "checked" : ""}></label>
        <label class="sw-row"><span><b>Mode hemat internet</b><small>Kiriman jawaban dan status Pantau lebih jarang (± 2 menit). Otomatis = menyala bila peserta 300 siswa atau lebih.</small></span><select name="hemat_mode" style="width:auto;min-width:190px">${[["auto", "Otomatis (300+ peserta)"], ["on", "Selalu nyala"], ["off", "Mati"]].map(([v, t]) => `<option value="${v}"${(ex.hemat ? "on" : ex.hemat_auto ? "auto" : "off") === v ? " selected" : ""}>${t}</option>`).join("")}</select></label>
        <label class="sw-row"><span><b>Kunci bila siswa curang</b><small>Batas keluar layar: <input name="lock_after_violations" type="number" min="1" max="20" value="${ex.lock_after_violations || 3}" style="width:64px;min-height:34px;padding:4px 8px;display:inline-block"> kali</small></span><input type="checkbox" class="switch" name="ac" ${ex.anticheat_level !== "log" ? "checked" : ""}></label>
      </div>
      <div class="sheet-foot"><span class="spacer"></span><button class="primary" type="submit">Simpan perubahan</button></div>
    </form></dialog>
    <style>
      .exhero .exh-top { display:flex; justify-content:space-between; align-items:flex-start; gap: 12px; }
      .exhero h1 { margin: 0 0 4px; font-size: 24px; } .exhero p { margin: 0; }
      .exh-acts { display:flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
      .exh-acts .danger { margin-left: auto; }
      @media (max-width: 560px) { .exh-acts > * { flex: 1 1 calc(50% - 8px); } .exh-acts .danger { margin-left: 0; } }
    </style>
    <div class="card">
      <h2>Soal</h2>
      <form id="fq">
        <div class="pick">${bankHtml}</div>
        <div class="row"><button class="primary" type="submit">Simpan soal yang dipilih</button>
          <a class="btn" href="/app/questions">Kelola bank soal</a></div>
      </form>
    </div>

    <div class="card">
      <h2>Kelas peserta</h2>
      <form id="fc">
        <div class="pick">${classHtml}</div>
        <div class="row"><button class="primary" type="submit">Simpan kelas</button></div>
      </form>
    </div>

    <div class="card">
      <h2>Ringkasan per kelas</h2>
      <table>
        <thead><tr><th>Kelas</th><th>Peserta</th><th>Nilai ada</th><th>Rata-rata</th><th>Min</th><th>Maks</th></tr></thead>
        <tbody>${summaryRows}</tbody>
      </table>
    </div>

    <div class="card">
      <h2>Skor peserta</h2>
      <div class="row" style="margin-bottom:8px">
        <button type="button" id="xlsBtn"><svg class="bi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>Unduh nilai (Excel)</button>
        ${needsManual && sess.role !== "proctor" ? `<a class="btn primary" href="/app/exams/${esc(examId)}/uraian"><svg class="bi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>Nilai uraian</a>` : ""}
        <button type="button" id="waRekap"><svg class="bi" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21l1.7-5A9 9 0 1 1 8 19.3zM9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 1a4 4 0 0 1-2-2l1-1-1-2z"/></svg>Bagikan rekap ke WA</button>
        ${sess.role !== "proctor" ? `<button type="button" id="regrade" title="Pakai kunci jawaban terbaru untuk semua siswa yang sudah mengumpulkan"><svg class="bi" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5"/></svg>Hitung ulang nilai</button>` : ""}
        <a class="btn" href="/app/exams/${esc(examId)}/certs"><svg class="bi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM8.5 13.5 7 21l5-3 5 3-1.5-7.5"/></svg>Sertifikat</a>
        <a class="btn primary" href="/app/exams/${esc(examId)}/results"><svg class="bi" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3v18h18M7 15l4-4 3 3 5-6"/></svg>Hasil &amp; remedial</a>
        <a class="btn" href="/app/exams/${esc(examId)}/items"><svg class="bi" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3v18h18M7 15l4-4 3 3 5-6"/></svg>Analisis soal</a>
        <a class="btn" href="/app/exams/${esc(examId)}/admin?doc=hadir"><svg class="bi" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4h6v3H9zM6 6h12v15H6zM9 12h6M9 16h4"/></svg>Daftar hadir &amp; berita acara</a>
        <a class="btn" href="/app/exams/${esc(examId)}/print"><svg class="bi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M6 14h12v7H6z"/></svg>Cetak soal</a>
        <a class="btn" href="/app/exams/${esc(examId)}/lab"><svg class="bi" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h18v12H3zM8 20h8M12 16v4"/></svg>Mode lab</a>
      </div>
      <table>
        <thead><tr><th>Siswa</th><th>Kelas</th><th>Status</th><th>Auto</th><th>Manual</th><th>Final</th></tr></thead>
        <tbody>${scoreRows}</tbody>
      </table>
    </div>

    <script>
      const EID = ${JSON.stringify(examId)};
      const XD = ${JSON.stringify({ title: ex.title, kind: kindLabel(ex.kind), dur: ex.duration_minutes, token: ex.use_token, school: data.school,
        when: ex.starts_at ? new Date(ex.starts_at).toLocaleString("id-ID", { dateStyle: "full", timeStyle: "short", timeZone: "Asia/Jakarta" }) : "",
        cls: classes.filter((x) => pickedClsSet.has(x.id)).map((x) => x.name), scores, summary }).replace(/</g, "\\u003c")};
      const wa = (t) => window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank');
      document.getElementById('waShare').onclick = () => wa('📢 *' + XD.title + '*\\n' + XD.kind + ' · ' + XD.dur + ' menit' + (XD.cls.length ? '\\nKelas: ' + XD.cls.join(', ') : '') +
        (XD.when ? '\\n🗓 ' + XD.when : '') + '\\n\\nMasuk di: ' + location.origin + '/s/login\\nPakai username dan PIN masing-masing.' +
        (XD.token ? '\\n🔑 Token diberikan pengawas di ruangan.' : '') + '\\n\\nSemangat! 💪');
      document.getElementById('regrade')?.addEventListener('click', async (e) => {
        const b = e.currentTarget, label = b.innerHTML;
        if (!(await ask('Hitung ulang nilai semua siswa yang sudah mengumpulkan dengan kunci jawaban terbaru? Nilai uraian yang sudah diberi guru tetap dipakai.', 'Hitung ulang'))) return;
        b.disabled = true;
        let after = '', total = 0, changed = 0;
        try {
          for (;;) {
            const r = await fetch('/api/exams/${esc(examId)}/regrade', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ after }) });
            const j = await r.json().catch(() => ({}));
            if (!r.ok) throw new Error(j.error || 'HTTP ' + r.status);
            total += j.done; changed += j.changed; b.textContent = 'Menghitung… ' + total + ' siswa';
            if (!j.next) break; after = j.next;
          }
          toast('Selesai: ' + total + ' siswa dihitung ulang, ' + changed + ' nilai berubah.', 'ok'); setTimeout(() => softReload(), 800);
        } catch (x) { toast('Gagal menghitung ulang: ' + x.message + (total ? ' (' + total + ' siswa sudah diproses)' : ''), 'err'); }
        b.disabled = false; b.innerHTML = label;
      });
      document.getElementById('waRekap').onclick = () => {
        const sc = XD.scores.map((r) => r.final_score).filter((v) => v != null).map(Number);
        const avg = sc.length ? (sc.reduce((a, b) => a + b, 0) / sc.length).toFixed(1) : '-';
        const belum = XD.scores.filter((r) => r.status !== 'submitted' && r.status !== 'expired').length;
        wa('📊 *Rekap nilai: ' + XD.title + '*\\n' + XD.school + '\\n\\nPeserta selesai: ' + sc.length + (belum ? ' (belum selesai: ' + belum + ')' : '') +
          '\\nRata-rata: ' + avg + '\\nTertinggi: ' + (sc.length ? Math.max(...sc) : '-') + '\\nTerendah: ' + (sc.length ? Math.min(...sc) : '-') +
          (XD.summary.length > 1 ? '\\n\\nPer kelas:\\n' + XD.summary.map((r) => '• ' + r.class_name + ': rata-rata ' + (r.rata_rata ?? '-')).join('\\n') : ''));
      };
      document.getElementById('xlsBtn').onclick = async () => {
        if (!window.XLSX) await new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'; sc.onload = ok; sc.onerror = no; document.head.appendChild(sc); });
        const rows = [[XD.school], ['Rekap nilai: ' + XD.title], [XD.kind + ' · ' + XD.dur + ' menit' + (XD.when ? ' · ' + XD.when : '')], [],
          ['No', 'Nama', 'Kelas', 'Status', 'Pelanggaran', 'Nilai otomatis', 'Nilai uraian', 'Nilai akhir']]
          .concat(XD.scores.map((r, i) => [i + 1, r.student_name, r.class_name || '', r.status === 'submitted' ? 'Selesai' : r.status === 'expired' ? 'Waktu habis' : r.status === 'locked' ? 'Terkunci' : 'Mengerjakan',
            r.violation_count || 0, r.auto_score != null ? +r.auto_score : '', r.manual_score != null ? +r.manual_score : '', r.final_score != null ? +r.final_score : '']));
        const ws = XLSX.utils.aoa_to_sheet(rows); ws['!cols'] = [{ wch: 5 }, { wch: 28 }, { wch: 10 }, { wch: 13 }, { wch: 11 }, { wch: 13 }, { wch: 12 }, { wch: 11 }];
        ws['!merges'] = [0, 1, 2].map((r) => ({ s: { r, c: 0 }, e: { r, c: 7 } }));
        const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Nilai'); XLSX.writeFile(wb, 'nilai-' + XD.title.replace(/[^\\w-]+/g, '-') + '.xlsx');
      };
      const ed = document.getElementById('edDlg'), edF = document.getElementById('edF');
      const loc = (iso) => { if (!iso) return ''; const d = new Date(iso); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };
      edF.querySelectorAll('[data-iso]').forEach((i) => { i.value = loc(i.dataset.iso); });
      document.getElementById('editExam')?.addEventListener('click', () => ed.showModal());
      ed.querySelector('[data-x]').addEventListener('click', () => ed.close());
      edF.addEventListener('submit', async (e) => {
        e.preventDefault();
        const iso = (v) => v ? new Date(v).toISOString() : null;
        const body = { title: edF.title.value.trim(), duration_minutes: +edF.duration_minutes.value,
          starts_at: iso(edF.starts_at.value), ends_at: iso(edF.ends_at.value),
          shuffle_questions: edF.shuffle_questions.checked, shuffle_options: edF.shuffle_options.checked,
          use_token: edF.use_token.checked, show_score: edF.show_score.checked, hemat: edF.hemat_mode.value === 'on', hemat_auto: edF.hemat_mode.value !== 'off',
          anticheat_level: edF.ac.checked ? 'warn' : 'log', lock_after_violations: +edF.lock_after_violations.value || 3 };
        const r = await fetch('/api/exams/' + EID, { method: 'PATCH', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) return toast(j.error || 'Gagal menyimpan.', 'err');
        ed.close(); toast('Perubahan tersimpan.', 'ok'); softReload();
      });
      document.getElementById('delExam')?.addEventListener('click', async () => {
        if (!(await ask('Hapus ujian ini? Nilai dan jawaban siswa untuk ujian ini ikut terhapus. Soal di bank soal tetap ada.'))) return;
        const r = await fetch('/api/exams/' + EID, { method: 'DELETE', credentials: 'same-origin' });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) return toast(j.error || 'Gagal menghapus.', 'err');
        toast('Ujian dihapus.', 'ok'); location.href = '/app/exams';
      });
      document.body.addEventListener('click', async (e) => {
        const sid = e.target && e.target.getAttribute && e.target.getAttribute('data-unlock');
        if (!sid) return;
        e.preventDefault();
        if (!(await ask('Buka kembali sesi ini? Siswa dapat lanjut mengerjakan 15 menit.'))) return;
        const r = await fetch('/api/sessions/' + sid + '/unlock', { method: 'POST', credentials: 'same-origin' });
        if (r.ok) softReload(); else { const j = await r.json().catch(() => ({})); alert(j.error || 'HTTP ' + r.status); }
      });
      document.querySelectorAll('[data-status]').forEach((b) => b.addEventListener('click', async () => {
        const status = b.dataset.status;
        const r = await fetch('/api/exams/' + EID, { method: 'PATCH', credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) });
        if (r.ok) softReload(); else alert('Gagal: ' + r.status);
      }));
      document.getElementById('fq').addEventListener('submit', async (e) => {
        e.preventDefault();
        const ids = [...e.target.querySelectorAll('input[name=qid]:checked')].map((x) => x.value);
        const r = await fetch('/api/exams/' + EID + '/questions', { method: 'POST', credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question_ids: ids }) });
        if (r.ok) toast(ids.length + ' soal tersimpan.', 'ok'); else toast('Gagal menyimpan soal.', 'err');
      });
      document.getElementById('fc').addEventListener('submit', async (e) => {
        e.preventDefault();
        const ids = [...e.target.querySelectorAll('input[name=cid]:checked')].map((x) => x.value);
        const r = await fetch('/api/exams/' + EID + '/classes', { method: 'POST', credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ class_ids: ids }) });
        if (r.ok) toast(ids.length + ' kelas tersimpan.', 'ok'); else toast('Gagal menyimpan kelas.', 'err');
      });
    </script>
  `, { role: sess.role }));
});

// Antrian permintaan reset PIN dari siswa.
pages.get("/app/pin-resets", async (c) => {
  const sess = await requireStaff(c.req.header("Cookie"), c.env.SESSION_SECRET, c.env);
  if (!sess) return c.redirect("/");
  const sql = connectDb(c.env);
  const rows = await withTenant(sql, { schoolId: sess.sid, role: sess.role, userId: sess.uid }, (tx) =>
    tx`select pr.id, pr.status, pr.requested_at, pr.approved_at, pr.new_pin,
              st.name as student_name, st.username
       from pin_resets pr join students st on st.id = pr.student_id
       where pr.status = 'pending' or pr.new_pin is not null
       order by pr.requested_at desc`,
  );
  type R = { id: string; status: string; requested_at: string; approved_at: string | null;
    new_pin: string | null; student_name: string; username: string };
  const list = (rows as unknown as R[]).map((r) => {
    const timeStr = new Date(r.requested_at).toLocaleString("id-ID");
    if (r.new_pin) {
      return `<tr>
        <td><b>${esc(r.student_name)}</b> (<code>${esc(r.username)}</code>)<br><span class="muted">${timeStr}</span></td>
        <td><span class="pill" style="background:#16a34a1a;border-color:#16a34a;color:#16a34a">PIN baru: ${esc(r.new_pin)}</span></td>
        <td style="text-align:right"><button data-clear="${esc(r.id)}">Sudah disampaikan</button></td>
      </tr>`;
    }
    return `<tr>
      <td><b>${esc(r.student_name)}</b> (<code>${esc(r.username)}</code>)<br><span class="muted">${timeStr}</span></td>
      <td><span class="pill">${esc(r.status)}</span></td>
      <td style="text-align:right">
        <button class="primary" data-approve="${esc(r.id)}">Setujui &amp; generate PIN</button>
        <button class="danger" data-reject="${esc(r.id)}">Tolak</button>
      </td>
    </tr>`;
  }).join("") || `<tr><td colspan="3" class="muted">Tidak ada permintaan.</td></tr>`;
  return c.html(base("Reset PIN siswa", `
    <div class="card">
      <h1>Permintaan reset PIN siswa</h1>
      <p class="sub"><a href="/app">Dashboard</a></p>
      <p class="muted">Setujui akan menghasilkan PIN 6-digit baru. Tampilkan ke siswa, lalu klik "Sudah disampaikan" supaya PIN polos dihapus dari tampilan.</p>
    </div>
    <div class="card">
      <table style="width:100%; border-collapse:collapse">
        <tbody>${list}</tbody>
      </table>
    </div>
    <script>
      document.body.addEventListener('click', async (e) => {
        const id = e.target.dataset.approve || e.target.dataset.reject || e.target.dataset.clear;
        if (!id) return;
        const action = e.target.dataset.approve ? 'approve' : (e.target.dataset.reject ? 'reject' : 'clear');
        if (action === 'reject' && !(await ask('Tolak permintaan ini?'))) return;
        const r = await fetch('/api/pin-resets/' + id + '/' + action, { method:'POST', credentials:'same-origin' });
        if (!r.ok) { const j = await r.json().catch(() => ({})); alert(j.error || r.status); return; }
        softReload();
      });
    </script>
  `, { role: sess.role }));
});

// Printable: semua soal ujian + opsional kunci (?key=1). Cetak atau simpan
// sebagai PDF untuk cadangan paper-based.
// Nilai uraian per soal: satu soal, semua jawaban siswa berurutan.
pages.get("/app/exams/:id/uraian", async (c) => {
  const sess = await requireStaff(c.req.header("Cookie"), c.env.SESSION_SECRET, c.env);
  if (!sess) return c.redirect("/");
  if (sess.role === "proctor") return c.redirect("/app/exams");
  const examId = c.req.param("id");
  const sql = connectDb(c.env);
  const data = await withTenant(sql, { schoolId: sess.sid, role: sess.role, userId: sess.uid }, async (tx) => {
    const qs = await tx`select q.id, q.content->>'text' as text, q.points, k.rubric from exam_questions eq join questions q on q.id = eq.question_id
      left join question_keys k on k.question_id = q.id where eq.exam_id = ${examId} and q.type in ('uraian','simulasi') order by eq.position`;
    const list = qs as unknown as Array<{ id: string; text: string; points: string; rubric: string | null }>;
    const cur = list.find((x) => x.id === c.req.query("q")) ?? list[0];
    const ans = cur ? await tx`select es.id as sid, st.name, c.name as class_name, a.answer->>'text' as text, a.answer->>'manual_score' as score
      from exam_sessions es join students st on st.id = es.student_id left join classes c on c.id = st.class_id
      left join answers a on a.session_id = es.id and a.question_id = ${cur.id}
      where es.exam_id = ${examId} and es.status in ('submitted','expired') order by c.name, st.name` : [];
    const ex = await tx`select title from exams where id = ${examId}`;
    return { list, cur, ans, title: (ex[0] as { title: string } | undefined)?.title };
  });
  if (!data.title) return c.notFound();
  const { list, cur } = data;
  const ans = data.ans as unknown as Array<{ sid: string; name: string; class_name: string | null; text: string | null; score: string | null }>;
  const max = cur ? +cur.points : 0;
  const graded = ans.filter((a) => a.score != null).length;
  return c.html(base("Nilai uraian", `
    <a class="crumb" href="/app/exams/${esc(examId)}">‹ ${esc(data.title)}</a>
    <div class="page-head"><div><h1>Nilai uraian</h1><p>${cur ? `${graded} dari ${ans.length} jawaban sudah dinilai. Nilai tersimpan otomatis.` : "Ujian ini tidak punya soal uraian."}</p></div></div>
    ${list.length > 1 ? `<div class="uqtabs">${list.map((q, i) => `<a class="btn${q.id === cur?.id ? " primary" : ""}" href="?q=${esc(q.id)}">Soal uraian ${i + 1}</a>`).join("")}</div>` : ""}
    ${cur ? `<div class="card"><p style="margin:0 0 6px"><b>Soal</b> (maks ${max} poin)</p><p style="margin:0">${esc(cur.text ?? "")}</p>${cur.rubric ? `<p class="muted" style="margin:10px 0 0"><b>Pedoman:</b> ${esc(cur.rubric)}</p>` : ""}</div>
    <div class="uans">${ans.map((a, i) => `<div class="card ua" data-sid="${esc(a.sid)}">
      <div class="uh"><b>${i + 1}. ${esc(a.name)}</b><span class="muted">${esc(a.class_name ?? "")}</span></div>
      <p class="ut">${a.text ? esc(a.text) : `<i class="muted">Tidak menjawab</i>`}</p>
      <div class="us">${[0, Math.round(max / 4 * 10) / 10, Math.round(max / 2 * 10) / 10, Math.round(max * 3 / 4 * 10) / 10, max].filter((v, j, arr) => arr.indexOf(v) === j).map((v) => `<button type="button" data-v="${v}" aria-pressed="${a.score != null && +a.score === v}">${v}</button>`).join("")}
        <input type="number" min="0" max="${max}" step="0.5" value="${a.score ?? ""}" placeholder="Nilai" aria-label="Nilai"><span class="ok" hidden>✓ tersimpan</span></div>
    </div>`).join("") || `<p class="muted">Belum ada siswa yang mengumpulkan.</p>`}</div>` : ""}
    <style>
      .uqtabs { display:flex; gap: 6px; flex-wrap: wrap; margin-bottom: 12px; }
      .ua .uh { display:flex; justify-content:space-between; gap: 10px; } .ua .ut { white-space: pre-wrap; background: var(--paper); border-radius: 12px; padding: 10px 12px; }
      .ua .us { display:flex; gap: 6px; flex-wrap: wrap; align-items:center; } .ua .us button { min-width: 48px; min-height: 42px; }
      .ua .us button[aria-pressed="true"] { background: var(--brand); border-color: var(--brand); color: var(--brand-ink); } .ua .us input { width: 90px; } .ua .ok { color: var(--ok); font-weight: 700; font-size: 13px; }
    </style>
    <script>
      const QID = ${JSON.stringify(cur?.id ?? "")}, MAX = ${max};
      async function put(card, v) {
        v = Math.max(0, Math.min(MAX, +v)); const inp = card.querySelector('input'); inp.value = v;
        card.querySelectorAll('.us button').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.v === v)));
        const r = await fetch('/api/sessions/' + card.dataset.sid + '/manual-score', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ scores: [{ question_id: QID, score: v }] }) });
        const ok = card.querySelector('.ok'); if (r.ok) { ok.hidden = false; setTimeout(() => ok.hidden = true, 1500); } else toast('Gagal menyimpan nilai.', 'err');
      }
      document.querySelectorAll('.ua').forEach((card) => {
        card.querySelector('.us').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) put(card, b.dataset.v); });
        card.querySelector('input').addEventListener('change', (e) => { if (e.target.value !== '') put(card, e.target.value); });
      });
    </script>
  `, { role: sess.role }));
});

// Administrasi cetak: daftar hadir (?doc=hadir) atau berita acara (?doc=berita), per kelas.
pages.get("/app/exams/:id/admin", async (c) => {
  const sess = await requireStaff(c.req.header("Cookie"), c.env.SESSION_SECRET, c.env);
  if (!sess) return c.redirect("/");
  const examId = c.req.param("id"), doc = c.req.query("doc") === "berita" ? "berita" : "hadir", kelas = c.req.query("kelas") ?? "";
  const sql = connectDb(c.env);
  const data = await withTenant(sql, { schoolId: sess.sid, role: sess.role, userId: sess.uid }, async (tx) => {
    const [e, sc, cls] = await Promise.all([
      tx`select title, kind, duration_minutes, starts_at from exams where id = ${examId}`,
      tx`select name from schools where id = ${sess.sid}`,
      tx`select c.id, c.name, c.year from exam_classes ec join classes c on c.id = ec.class_id where ec.exam_id = ${examId} order by c.name`,
    ]);
    if (!e.length) return null;
    const cl = (cls as unknown as Array<{ id: string; name: string; year: string }>);
    const cur = cl.find((x) => x.id === kelas) ?? cl[0];
    const st = cur ? await tx`select st.name, st.nisn, st.username, es.status from students st
      left join exam_sessions es on es.student_id = st.id and es.exam_id = ${examId}
      where st.class_id = ${cur.id} and st.active order by st.name` : [];
    return { e: e[0], school: (sc[0] as { name: string }).name, cl, cur, st };
  });
  if (!data) return c.notFound();
  const e = data.e as { title: string; kind: string; duration_minutes: number; starts_at: string | null };
  const st = data.st as unknown as Array<{ name: string; nisn: string | null; username: string; status: string | null }>;
  const cur = data.cur;
  const day = e.starts_at ? new Date(e.starts_at).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" }) : "";
  const jam = e.starts_at ? new Date(e.starts_at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" }) : "";
  const hadir = st.filter((x) => x.status).length;
  const head = (t: string) => `<div class="kop"><div class="lg">${LOGO_MARK}</div><div><h2>${t}</h2><h3>${esc(kindLabel(e.kind).toUpperCase())}</h3><p>${esc(data.school)}${cur ? ` · Tahun pelajaran ${esc(cur.year)}` : ""}</p></div></div>`;
  const info = `<table class="inf"><tr><td>Ujian</td><td>: ${esc(e.title)}</td><td>Hari/tanggal</td><td>: ${esc(day) || "____________"}</td></tr>
    <tr><td>Kelas</td><td>: ${esc(cur?.name ?? "-")}</td><td>Pukul</td><td>: ${esc(jam) || "______"} (${e.duration_minutes} menit)</td></tr></table>`;
  const sign = `<div class="ttd"><div><p>Pengawas,</p><br><br><br><p>(.................................)</p></div><div><p>Proktor / Kepala sekolah,</p><br><br><br><p>(.................................)</p></div></div>`;
  const body = doc === "hadir" ? `${head("DAFTAR HADIR PESERTA")}${info}
    <table class="adt"><thead><tr><th style="width:36px">No</th><th>Nama peserta</th><th style="width:110px">NISN / Username</th><th style="width:160px">Tanda tangan</th><th style="width:90px">Ket.</th></tr></thead>
    <tbody>${st.map((x, i) => `<tr><td class="c">${i + 1}</td><td>${esc(x.name)}</td><td>${esc(x.nisn ?? x.username)}</td><td class="${i % 2 ? "r" : ""}">${i + 1}.</td><td></td></tr>`).join("") || `<tr><td colspan="5" class="c">Belum ada siswa di kelas ini.</td></tr>`}</tbody></table>${sign}`
  : `${head("BERITA ACARA PELAKSANAAN")}
    <p class="para">Pada hari ini ${esc(day) || "______________"} telah diselenggarakan <b>${esc(e.title)}</b> di ${esc(data.school)} mulai pukul ${esc(jam) || "______"} sampai dengan pukul ______, dengan rincian:</p>
    <table class="inf wide">
      <tr><td>Kelas</td><td>: ${esc(cur?.name ?? "-")}</td></tr>
      <tr><td>Jumlah peserta seharusnya</td><td>: ${st.length} siswa</td></tr>
      <tr><td>Jumlah hadir (ikut ujian)</td><td>: ${hadir || "____"} siswa</td></tr>
      <tr><td>Jumlah tidak hadir</td><td>: ${hadir ? st.length - hadir : "____"} siswa</td></tr>
      <tr><td>Nama yang tidak hadir</td><td>: ${hadir ? esc(st.filter((x) => !x.status).map((x) => x.name).join(", ") || "-") : "________________________"}</td></tr>
    </table>
    <p class="para">Catatan selama pelaksanaan ujian:</p><div class="box"></div>
    <p class="para">Berita acara ini dibuat dengan sesungguhnya.</p>${sign}`;
  return c.html(base(doc === "hadir" ? "Daftar hadir" : "Berita acara", `
    <div class="noprint">
      <a class="crumb" href="/app/exams/${esc(examId)}">‹ Detail ujian</a>
      <div class="admbar">
        <div class="seg">${[["hadir", "Daftar hadir"], ["berita", "Berita acara"]].map(([k, t]) => `<a class="btn${doc === k ? " primary" : ""}" href="?doc=${k}&kelas=${esc(cur?.id ?? "")}">${t}</a>`).join("")}</div>
        <select onchange="location.href='?doc=${doc}&kelas='+this.value" aria-label="Kelas">${(data.cl as Array<{ id: string; name: string }>).map((x) => `<option value="${esc(x.id)}" ${x.id === cur?.id ? "selected" : ""}>${esc(x.name)}</option>`).join("")}</select>
        <button class="primary" onclick="print()">Cetak / simpan PDF</button>
      </div>
    </div>
    <div class="paperwrap"><div class="paper">${cur ? body : `<p>Ujian ini belum punya kelas peserta.</p>`}</div></div>
    <style>
      .admbar { display:flex; gap: 8px; flex-wrap: wrap; align-items:center; margin-bottom: 16px; } .admbar .seg { display:flex; gap: 6px; } .admbar select { width: auto; }
      .paper { background: #fff; color: #111; max-width: 800px; margin: 0 auto; padding: 36px 40px; border-radius: 6px; box-shadow: var(--shadow); font-size: 13.5px; }
      .kop { display:flex; gap: 16px; align-items:center; border-bottom: 3px double #111; padding-bottom: 10px; margin-bottom: 14px; text-align:center; }
      .kop > div:last-child { flex: 1; } .kop .lg svg { width: 56px; height: 56px; } .kop h2, .kop h3 { margin: 0; font-size: 16px; color: #111; } .kop p { margin: 2px 0 0; }
      .inf { width: 100%; margin-bottom: 12px; } .inf td { padding: 3px 4px; } .inf.wide td:first-child { width: 220px; }
      .adt { width: 100%; border-collapse: collapse; display: table; } .adt th, .adt td { border: 1px solid #111; padding: 6px 8px; color: #111; } .adt th { background: #F1F5F9; } .adt .c { text-align:center; } .adt td.r { padding-left: 70px; }
      .paperwrap { overflow-x: auto; } .paper { min-width: 680px; }
      .para { line-height: 1.8; } .box { border: 1px solid #111; height: 120px; margin-bottom: 12px; }
      .ttd { display:flex; justify-content:space-between; margin-top: 28px; text-align:center; } .ttd p { margin: 0; }
      @media print { body.app { padding: 0 !important; } .mbar, .bnav, .side, .noprint, .app-foot, .install { display: none !important; } main { padding: 0 !important; max-width: none !important; } .paper { box-shadow: none; padding: 0; min-width: 0; } }
    </style>
  `, { role: sess.role }));
});

// Versi server dari window.fmtText (dipakai di cetak soal).
const fmt = (t: string) => ltrLabels(keepSpaces(fracHtml(esc(t).replace(/\*\*([^*]+?)\*\*/g, "<b>$1</b>").replace(/__([^_]+?)__/g, "<u>$1</u>").replace(/~~([^~]+?)~~/g, "<s>$1</s>")
  .replace(/\*([^*\s][^*]*?)\*/g, "<i>$1</i>").replace(/\^([^^\s]{1,20})\^/g, "<sup>$1</sup>").replace(/~([^~\s]{1,20})~/g, "<sub>$1</sub>")))).replace(/\n/g, "<br>");

// Sertifikat semua peserta yang sudah selesai (satu per halaman), atau satu siswa (?sid=...).
pages.get("/app/exams/:id/certs", async (c) => {
  const sess = await requireStaff(c.req.header("Cookie"), c.env.SESSION_SECRET, c.env);
  if (!sess) return c.redirect("/");
  const examId = c.req.param("id"), one = c.req.query("sid") ?? "";
  const sql = connectDb(c.env);
  const data = await withTenant(sql, { schoolId: sess.sid, role: sess.role, userId: sess.uid }, async (tx) => {
    const e = await tx`select title, kind from exams where id = ${examId}`;
    if (!e.length) return null;
    const rows = await tx`select st.name, c.name as class_name, es.finished_at, sc.final_score
      from exam_sessions es join students st on st.id = es.student_id left join classes c on c.id = st.class_id
      left join scores sc on sc.session_id = es.id
      where es.exam_id = ${examId} and es.status in ('submitted','expired') and (${one} = '' or es.id = ${one})
      order by c.name, st.name`;
    const sch = await tx`select name, color, logo_key is not null as has_logo, cert_style from schools where id = ${sess.sid}`;
    return { ex: e[0] as { title: string; kind: string }, rows: rows as unknown as Array<{ name: string; class_name: string | null; finished_at: string | null; final_score: string | null }>,
      sch: sch[0] as { name: string; color: string | null; has_logo: boolean | number; cert_style: unknown } };
  });
  if (!data) return c.notFound();
  if (!data.rows.length) return c.html(base("Sertifikat", `<div class="card"><p>Belum ada siswa yang selesai mengerjakan ujian ini.</p><a class="btn" href="/app/exams/${esc(examId)}">‹ Kembali</a></div>`, { role: sess.role }));
  return c.html(certPage(data.rows.map((r) => ({ name: r.name, className: r.class_name, title: data.ex.title, kind: kindLabel(data.ex.kind),
      score: r.final_score == null ? null : +r.final_score, finishedAt: r.finished_at })),
    { name: data.sch.name, color: brandHex(data.sch.color), hasLogo: !!data.sch.has_logo }, cleanCertStyle(data.sch.cert_style),
    { back: `/app/exams/${examId}`, title: "Sertifikat " + data.ex.title, editable: sess.role !== "proctor" }));
});

pages.get("/app/exams/:id/print", async (c) => {
  const sess = await requireStaff(c.req.header("Cookie"), c.env.SESSION_SECRET, c.env);
  if (!sess) return c.redirect("/");
  const examId = c.req.param("id");
  const showKey = c.req.query("key") === "1";
  const sql = connectDb(c.env);
  const data = await withTenant(sql, { schoolId: sess.sid, role: sess.role, userId: sess.uid }, async (tx) => {
    const e = await tx`select title, kind, duration_minutes from exams where id = ${examId}`;
    if (e.length === 0) return null;
    const qs = await tx`
      select eq.position, q.type, q.content, q.points, k.answer_key, k.rubric,
             p.title as passage_title, p.body as passage_body
      from exam_questions eq
      join questions q on q.id = eq.question_id
      left join question_keys k on k.question_id = q.id
      left join passages p on p.id = q.passage_id
      where eq.exam_id = ${examId}
      order by eq.position`;
    return { ex: e[0], qs };
  });
  if (!data) return c.notFound();
  const ex = data.ex as { title: string; kind: string; duration_minutes: number };
  type Q = { position: number; type: string; points: string;
    content: { text: string; options?: string[]; left?: string[]; right?: string[]; image?: string; option_images?: (string | null)[]; text_after?: string };
    answer_key: Record<string, unknown> | null; rubric: string | null;
    passage_title: string | null; passage_body: string | null };
  const list = (data.qs as unknown as Q[]).map((q) => {
    let body = `<p class="qtext"><b>${q.position}. (${q.points} pts)</b> ${fmt(q.content.text)}</p>`;
    if (q.passage_body) body = `<div class="passage"><b>${esc(q.passage_title ?? "Bacaan")}</b><br>${esc(q.passage_body)}</div>` + body;
    if (q.content.image) body += `<img src="${esc(q.content.image)}" alt="Gambar soal" style="max-width:300px; max-height:200px; display:block; margin:4px 0">`;
    if (q.content.text_after) body += `<p class="qtext">${fmt(q.content.text_after)}</p>`;
    if (q.type === "pg" || q.type === "benar_salah" || q.type === "pgk_centang") {
      body += `<ol type="A" style="margin:4px 0 0 20px">` +
        (q.content.options ?? []).map((o, i) => {
          const marker = showKey && q.answer_key && (
            (q.type === "pgk_centang" && Array.isArray(q.answer_key.correct) && (q.answer_key.correct as number[]).includes(i)) ||
            (q.type !== "pgk_centang" && q.answer_key.index === i)
          );
          const oi = q.content.option_images?.[i];
          return `<li ${marker ? "style=\"background:#dcfce7; font-weight:600\"" : ""}>${fmt(o)}${oi && oi.startsWith("data:image/") ? `<br><img src="${esc(oi)}" alt="" style="max-width:200px; max-height:140px; margin:2px 0">` : ""}${marker ? " ✓" : ""}</li>`;
        }).join("") + `</ol>`;
    } else if (q.type === "pgk_kategori") {
      const st = ((q.content as { statements?: string[] }).statements ?? []), vs = (q.answer_key?.values as number[] | undefined) ?? [];
      body += `<table style="border-collapse:collapse;margin:4px 0"><tr><th style="border:1px solid #999;padding:4px 8px">Pernyataan</th><th style="border:1px solid #999;padding:4px 8px">B</th><th style="border:1px solid #999;padding:4px 8px">S</th></tr>` +
        st.map((t, i) => `<tr><td style="border:1px solid #999;padding:4px 8px">${esc(t)}</td><td style="border:1px solid #999;padding:4px 8px;text-align:center">${showKey && vs[i] === 0 ? "✓" : ""}</td><td style="border:1px solid #999;padding:4px 8px;text-align:center">${showKey && vs[i] === 1 ? "✓" : ""}</td></tr>`).join("") + `</table>`;
    } else if (q.type === "isian") {
      body += `<p>Jawaban: ${showKey ? `<b>${esc(((q.answer_key?.accepted as string[]) ?? []).join(" / "))}</b>` : "____________________"}</p>`;
    } else if (q.type === "menjodohkan") {
      body += `<div style="display:grid; grid-template-columns: 1fr 1fr; gap:4px; margin:4px 0">
        <div><b>Kiri:</b><ol style="margin:0 0 0 20px">` + (q.content.left ?? []).map((l) => `<li>${esc(l)}</li>`).join("") + `</ol></div>
        <div><b>Kanan:</b><ol type="A" style="margin:0 0 0 20px">` + (q.content.right ?? []).map((r) => `<li>${esc(r)}</li>`).join("") + `</ol></div>
      </div>`;
      if (showKey && Array.isArray(q.answer_key?.pairs)) {
        body += `<p class="muted">Kunci: ${(q.answer_key.pairs as number[][]).map((p) => `${p[0] + 1}→${String.fromCharCode(65 + p[1])}`).join(", ")}</p>`;
      }
    } else if (q.type === "uraian" || q.type === "simulasi") {
      body += `<p class="muted">Jawaban dinilai manual.${showKey && q.rubric ? ` Rubrik: ${esc(q.rubric)}` : ""}</p>`;
      if (q.type !== "simulasi") body += `<div style="min-height:60px; border-bottom:1px dotted #999"></div>`;
    }
    return `<div class="q">${body}</div>`;
  }).join("");
  return c.html(`<!doctype html><html lang="id"><head>
<meta charset="utf-8"><title>${esc(ex.title)}</title>
<style>${FRAC_CSS}
  @page { size: A4; margin: 15mm; }
  body { font: 13px/1.5 Georgia, serif; color: #111; margin: 0; background: #fafafa; }
  main { max-width: 720px; margin: 20px auto; background: #fff; padding: 24px; }
  h1 { margin: 0 0 4px; }
  .meta { color: #666; margin: 0 0 20px; }
  .q { padding: 10px 0; border-bottom: 1px dashed #ddd; }
  .qtext { margin: 0; }
  .passage { background: #f5f5f5; padding: 10px; border-left: 3px solid #666; margin: 6px 0; white-space: pre-wrap; font-size: 13px; }
  .no-print button { padding: 8px 14px; background: #2563eb; color: #fff; border: none; border-radius: 6px; cursor: pointer; }
  @media print { body { background: #fff; } main { max-width: none; margin: 0; padding: 0; } .no-print { display: none; } }
</style></head><body><main>
  <div class="no-print">
    <button onclick="window.print()">Cetak atau simpan PDF</button>
    <a href="?key=${showKey ? "0" : "1"}" style="margin-left:12px">${showKey ? "Sembunyikan" : "Tampilkan"} kunci</a>
    <a href="/app/exams/${esc(examId)}" style="margin-left:12px">Detail ujian</a>
  </div>
  <h1>${esc(ex.title)}</h1>
  <p class="meta">${esc(ex.kind)} · Durasi ${ex.duration_minutes} menit · ${(data.qs as unknown as Q[]).length} soal${showKey ? " · <b>Lembar Kunci</b>" : ""}</p>
  <p>Nama: ______________________________ Kelas: __________ Tanggal: __________</p>
  ${list}
</main></body></html>`);
});

// Sertifikat pencapaian untuk satu sesi ujian jika nilainya ≥ KKM
// (default 75). Format cetak A4 landscape, dekorasi border tebal.
pages.get("/app/sessions/:sid/certificate", async (c) => {
  const sess = await requireStaff(c.req.header("Cookie"), c.env.SESSION_SECRET, c.env);
  if (!sess) return c.redirect("/");
  const sessionId = c.req.param("sid");
  const kkm = parseInt(c.req.query("kkm") ?? "75", 10);
  const sql = connectDb(c.env);
  const data = await withTenant(sql, { schoolId: sess.sid, role: sess.role, userId: sess.uid }, async (tx) => {
    const r = await tx`
      select st.name as student_name, st.nisn, c.name as class_name,
             sch.name as school_name, sch.level, e.title as exam_title,
             e.kind, sc.final_score, es.finished_at
      from exam_sessions es
      join students st on st.id = es.student_id
      join exams e on e.id = es.exam_id
      join schools sch on sch.id = es.school_id
      left join classes c on c.id = st.class_id
      left join scores sc on sc.session_id = es.id
      where es.id = ${sessionId} and es.status = 'submitted'`;
    return r[0];
  });
  if (!data) return c.notFound();
  const d = data as {
    student_name: string; nisn: string | null; class_name: string | null;
    school_name: string; level: string; exam_title: string; kind: string;
    final_score: string | null; finished_at: string;
  };
  const score = parseFloat(d.final_score ?? "0");
  const passed = score >= kkm;
  const verifCode = `${sessionId.slice(0, 8).toUpperCase()}-${(Date.now() % 100000).toString().padStart(5, "0")}`;
  return c.html(`<!doctype html><html lang="id"><head>
<meta charset="utf-8"><title>Sertifikat — ${esc(d.student_name)}</title>
<style>
  @page { size: A4 landscape; margin: 15mm; }
  body { font: 15px/1.5 Georgia, 'Times New Roman', serif; margin: 0; background: #f5f5f5; color: #111; }
  main { max-width: 1000px; margin: 20px auto; background: #fff; padding: 48px 56px; border: 12px double #d4a24a; position: relative; min-height: 540px; }
  main::before { content:""; position:absolute; inset: 6px; border: 2px solid #d4a24a; pointer-events:none; }
  h1 { font-size: 44px; text-align: center; margin: 0 0 4px; letter-spacing: 2px; color: #0b3a7a; }
  h2 { font-size: 20px; text-align: center; margin: 0 0 24px; letter-spacing: 1px; color: #666; font-weight: 400; }
  .seal { text-align: center; font-size: 48px; margin: 10px 0; }
  .name { font-size: 32px; text-align: center; font-weight: 600; color: #0b3a7a; margin: 20px 0 6px; border-bottom: 1px solid #d4a24a; display: inline-block; padding: 0 40px 4px; }
  .center { text-align:center; }
  .body-txt { text-align: center; font-size: 16px; margin: 10px 40px; line-height: 1.7; }
  .score-box { text-align: center; margin: 24px 0 10px; }
  .score { font-size: 56px; font-weight: 700; color: ${passed ? "#16a34a" : "#999"}; font-family: Georgia, serif; }
  .label { font-size: 13px; color: #666; text-transform: uppercase; letter-spacing: 2px; }
  .footer { display: flex; justify-content: space-between; margin-top: 36px; align-items: flex-end; }
  .sig { text-align: center; font-size: 13px; }
  .sig-line { border-bottom: 1px solid #000; width: 220px; margin: 56px auto 6px; }
  .verif { font-family: monospace; font-size: 11px; color: #999; letter-spacing: 1px; }
  .no-print { padding: 10px 0; }
  .no-print button { padding: 8px 14px; background:#2563eb; color:#fff; border:none; border-radius:6px; cursor:pointer; font-size: 13px; font-family: sans-serif; }
  @media print { body { background: #fff; } main { max-width: none; margin: 0; padding: 32px 40px; border-color: #c58f3a; } .no-print { display: none; } }
</style></head><body><main>
  <div class="no-print">
    <button onclick="window.print()">Cetak atau simpan PDF</button>
    <a href="/app/exams" style="margin-left:8px; font-family: sans-serif">Daftar ujian</a>
  </div>
  
  <h1>${passed ? "Sertifikat Pencapaian" : "Keterangan Ujian"}</h1>
  <h2>${esc(d.school_name)} · ${esc(d.level)}</h2>
  <p class="body-txt">Diberikan kepada:</p>
  <div class="center"><span class="name">${esc(d.student_name)}</span></div>
  <p class="body-txt">
    atas keikutsertaannya dalam ujian <b>${esc(d.exam_title)}</b> (${esc(d.kind)})
    ${d.class_name ? `kelas <b>${esc(d.class_name)}</b>` : ""}
    pada ${new Date(d.finished_at).toLocaleDateString("id-ID", { dateStyle: "long" })}${passed ? " dengan hasil memuaskan" : ""}.
  </p>
  <div class="score-box">
    <div class="label">Nilai Akhir</div>
    <div class="score">${d.final_score ?? "-"}</div>
    <div class="label">${passed ? `KKM ${kkm} — LULUS` : `KKM ${kkm} — belum tercapai`}</div>
  </div>
  <div class="footer">
    <div class="verif">#${esc(verifCode)}</div>
    <div class="sig">
      <div>Mengetahui,</div>
      <div class="sig-line"></div>
      <div>Kepala Sekolah</div>
    </div>
  </div>
</main></body></html>`);
});

// Rapor cetak per siswa: ringkasan nilai + tanda tangan + QR verifikasi.
// Dibuka di browser Ctrl/Cmd+P Save as PDF (CSS @media print disiapkan).
pages.get("/app/students/:id/report", async (c) => {
  const sess = await requireStaff(c.req.header("Cookie"), c.env.SESSION_SECRET, c.env);
  if (!sess) return c.redirect("/");
  const studentId = c.req.param("id");
  const sql = connectDb(c.env);
  const data = await withTenant(sql, { schoolId: sess.sid, role: sess.role, userId: sess.uid }, async (tx) => {
    const info = await tx`
      select s.name, s.username, s.nisn, s.gender, c.name as class_name,
             sch.name as school_name, sch.level
      from students s left join classes c on c.id = s.class_id
      join schools sch on sch.id = s.school_id
      where s.id = ${studentId}`;
    if (info.length === 0) return null;
    const [scores, summary] = await Promise.all([
      tx`
      select e.title, e.kind, es.finished_at, sc.final_score, sc.auto_score, sc.manual_score
      from exam_sessions es
      join exams e on e.id = es.exam_id
      left join scores sc on sc.session_id = es.id
      where es.student_id = ${studentId} and es.status = 'submitted'
      order by es.finished_at`,
      isD1(tx) ? categoryStatsD1(tx, studentId) : tx`
      select coalesce(cat.name, '(tanpa kategori)') as category,
             count(*)::int as total,
             sum(case
               when q.type = 'pg'          and (k.answer_key->>'index')::int = (a.answer->>'index')::int then 1
               when q.type = 'benar_salah' and (k.answer_key->>'index')::int = (a.answer->>'index')::int then 1
               when q.type = 'isian'       and exists(
                 select 1 from jsonb_array_elements_text(k.answer_key->'accepted') x
                 where lower(trim(x.value)) = lower(trim(a.answer->>'text'))) then 1
               when q.type = 'pgk_centang' and (
                 select coalesce(array_agg(x::int order by x), '{}') from jsonb_array_elements_text(k.answer_key->'correct') x
               ) = (
                 select coalesce(array_agg(x::int order by x), '{}') from jsonb_array_elements_text(a.answer->'selected') x
               ) then 1
               when q.type = 'menjodohkan' and a.answer->'pairs' = k.answer_key->'pairs' then 1
               when q.type = 'uraian' and (a.answer->>'manual_score')::numeric >= q.points * 0.5 then 1
               else 0 end)::int as benar
      from answers a
      join questions q on q.id = a.question_id
      join exam_sessions es on es.id = a.session_id
      left join question_keys k on k.question_id = q.id
      left join categories cat on cat.id = q.category_id
      where es.student_id = ${studentId} and es.status = 'submitted'
      group by cat.name order by cat.name`,
    ]);
    return { info: info[0], scores, summary };
  });
  if (!data) return c.notFound();
  const info = data.info as {
    name: string; username: string; nisn: string | null; gender: "L"|"P"|null;
    class_name: string | null; school_name: string; level: string;
  };
  type S = { title: string; kind: string; finished_at: string; final_score: string | null;
    auto_score: string | null; manual_score: string | null };
  type C = { category: string; total: number; benar: number };
  const scores = data.scores as unknown as S[];
  const summary = data.summary as unknown as C[];
  const avg = scores.length
    ? (scores.reduce((a, b) => a + Number(b.final_score ?? 0), 0) / scores.length).toFixed(2)
    : "-";
  const scoreRows = scores.map((r, i) => `<tr>
    <td>${i + 1}</td><td>${esc(r.title)}</td><td>${esc(r.kind)}</td>
    <td>${new Date(r.finished_at).toLocaleDateString("id-ID")}</td>
    <td style="text-align:right">${r.final_score ?? "-"}</td>
  </tr>`).join("") || `<tr><td colspan="5" class="muted">Belum ada ujian.</td></tr>`;
  const catRows = summary.map((r) => {
    const pct = r.total ? Math.round((r.benar / r.total) * 100) : 0;
    return `<tr><td>${esc(r.category)}</td><td>${r.benar}/${r.total}</td><td>${pct}%</td></tr>`;
  }).join("") || `<tr><td colspan="3" class="muted">Belum ada data jawaban.</td></tr>`;

  // Build QR as a <canvas>-fallback-free SVG (minimal manual encoding). Here
  // just render a short identifier box — opsional. Kalau mau QR real,
  // integrasikan library di layer frontend; untuk MVP cukup kode verifikasi.
  const verifCode = `${studentId.slice(0, 8).toUpperCase()}-${(Date.now() % 100000).toString().padStart(5, "0")}`;

  return c.html(`<!doctype html><html lang="id"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Rapor — ${esc(info.name)}</title>
<style>
  :root { --fg:#000; --mut:#555; --bd:#999; --accent:#2563eb; }
  * { box-sizing: border-box; }
  body { font: 13px/1.4 system-ui, sans-serif; color: var(--fg); background: #fff; margin: 0; }
  main { max-width: 800px; margin: 24px auto; padding: 24px; background: #fff; }
  h1 { font-size: 20px; margin: 0 0 4px; }
  h2 { font-size: 14px; margin: 16px 0 6px; border-bottom: 2px solid var(--fg); padding-bottom: 2px; }
  table { width:100%; border-collapse: collapse; margin: 4px 0; }
  th, td { padding: 6px 8px; border-bottom: 1px solid #ddd; text-align: left; font-size: 12px; }
  th { background: #f3f4f6; font-weight: 600; }
  .head { display:flex; justify-content: space-between; align-items: flex-start; margin-bottom: 10px; }
  .meta td { padding: 2px 6px; border: none; font-size: 12px; }
  .meta td:first-child { color: var(--mut); width: 110px; }
  .sig { display:flex; justify-content: flex-end; margin-top: 32px; }
  .sig-box { width: 240px; text-align: center; font-size: 12px; }
  .sig-line { border-bottom: 1px solid #000; margin-top: 56px; }
  .foot { margin-top: 24px; font-size: 11px; color: var(--mut); }
  .verif { font-family: monospace; font-size: 11px; letter-spacing: 1px; }
  .no-print { padding: 10px 0; border-bottom: 1px dashed #ddd; margin-bottom: 10px; }
  button { padding: 8px 14px; background: var(--accent); color: #fff; border: none; border-radius: 6px; cursor: pointer; font-size: 13px; }
  @media print {
    body { background: #fff; }
    main { max-width: none; margin: 0; padding: 10mm; }
    .no-print { display: none; }
    @page { size: A4; margin: 15mm; }
  }
</style></head><body><main>
  <div class="no-print">
    <button onclick="window.print()">Cetak atau simpan PDF</button>
    <a href="/app/students/${esc(studentId)}/analytics" style="margin-left:8px">Analitik</a>
  </div>
  <div class="head">
    <div>
      <h1>Rapor Hasil Ujian</h1>
      <div style="font-size:12px;color:var(--mut)">${esc(info.school_name)} · ${esc(info.level)}</div>
    </div>
    <div style="text-align:right;font-size:12px">
      <div>${new Date().toLocaleDateString("id-ID", { dateStyle: "long" })}</div>
      <div class="verif">#${esc(verifCode)}</div>
    </div>
  </div>
  <h2>Identitas Siswa</h2>
  <table class="meta">
    <tr><td>Nama</td><td><b>${esc(info.name)}</b></td></tr>
    <tr><td>Username</td><td><code>${esc(info.username)}</code></td></tr>
    <tr><td>NISN</td><td>${esc(info.nisn ?? "-")}</td></tr>
    <tr><td>Kelas</td><td>${esc(info.class_name ?? "-")}</td></tr>
    <tr><td>Jenis Kelamin</td><td>${info.gender === "L" ? "Laki-laki" : info.gender === "P" ? "Perempuan" : "-"}</td></tr>
  </table>
  <h2>Nilai Ujian</h2>
  <table>
    <thead><tr><th>No</th><th>Judul</th><th>Jenis</th><th>Tanggal</th><th style="text-align:right">Nilai</th></tr></thead>
    <tbody>${scoreRows}</tbody>
    <tfoot><tr><th colspan="4" style="text-align:right">Rata-rata</th><th style="text-align:right">${avg}</th></tr></tfoot>
  </table>
  <h2>Pencapaian per Kategori</h2>
  <table>
    <thead><tr><th>Kategori</th><th>Benar / Total</th><th>Persen</th></tr></thead>
    <tbody>${catRows}</tbody>
  </table>
  <div class="sig">
    <div class="sig-box">
      <div>Mengetahui, Guru Mata Pelajaran</div>
      <div class="sig-line"></div>
      <div style="margin-top:4px">( ______________________ )</div>
    </div>
  </div>
  <div class="foot">
    Dokumen ini dicetak otomatis dari CBT Yuk pada ${new Date().toLocaleString("id-ID")}.
    Kode verifikasi: <span class="verif">${esc(verifCode)}</span>.
  </div>
</main></body></html>`);
});

// Analitik seorang siswa: tren nilai + persen benar per kategori.
pages.get("/app/students/:id/analytics", async (c) => {
  const sess = await requireStaff(c.req.header("Cookie"), c.env.SESSION_SECRET, c.env);
  if (!sess) return c.redirect("/");
  const studentId = c.req.param("id");
  const sql = connectDb(c.env);
  const data = await withTenant(sql, { schoolId: sess.sid, role: sess.role, userId: sess.uid }, async (tx) => {
    const info = await tx`select name, username from students where id = ${studentId}`;
    if (info.length === 0) return null;
    const [timeline, byCat] = await Promise.all([
      tx`
      select e.title, es.finished_at, sc.final_score
      from exam_sessions es
      join exams e on e.id = es.exam_id
      left join scores sc on sc.session_id = es.id
      where es.student_id = ${studentId} and es.status = 'submitted'
      order by es.finished_at`,
      isD1(tx) ? categoryStatsD1(tx, studentId) : tx`
      select coalesce(cat.name, '(tanpa kategori)') as category,
             count(*)::int as total,
             sum(case
               when q.type = 'pg'          and (k.answer_key->>'index')::int = (a.answer->>'index')::int then 1
               when q.type = 'benar_salah' and (k.answer_key->>'index')::int = (a.answer->>'index')::int then 1
               when q.type = 'isian'       and exists(
                 select 1 from jsonb_array_elements_text(k.answer_key->'accepted') x
                 where lower(trim(x.value)) = lower(trim(a.answer->>'text'))) then 1
               when q.type = 'pgk_centang' and (
                 select coalesce(array_agg(x::int order by x), '{}') from jsonb_array_elements_text(k.answer_key->'correct') x
               ) = (
                 select coalesce(array_agg(x::int order by x), '{}') from jsonb_array_elements_text(a.answer->'selected') x
               ) then 1
               when q.type = 'menjodohkan' and a.answer->'pairs' = k.answer_key->'pairs' then 1
               when q.type = 'uraian' and (a.answer->>'manual_score')::numeric >= q.points * 0.5 then 1
               else 0 end)::int as benar
      from answers a
      join questions q on q.id = a.question_id
      join exam_sessions es on es.id = a.session_id
      left join question_keys k on k.question_id = q.id
      left join categories cat on cat.id = q.category_id
      where es.student_id = ${studentId} and es.status = 'submitted'
      group by cat.name order by cat.name`,
    ]);
    return { info: info[0], timeline, byCat };
  });
  if (!data) return c.notFound();
  const info = data.info as { name: string; username: string };
  type T = { title: string; finished_at: string; final_score: string | null };
  type C = { category: string; total: number; benar: number };
  const tl = data.timeline as unknown as T[];
  const by = data.byCat as unknown as C[];
  // Build an SVG line chart manually (no external libs).
  const w = 640, h = 220, pad = 28;
  const scores = tl.map((r) => Number(r.final_score ?? 0));
  const pts = scores.map((v, i) => {
    const x = pad + (scores.length === 1 ? (w - 2*pad)/2 : (w - 2*pad) * i / (scores.length - 1));
    const y = h - pad - (h - 2*pad) * (v / 100);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");
  const dots = scores.map((v, i) => {
    const x = pad + (scores.length === 1 ? (w - 2*pad)/2 : (w - 2*pad) * i / (scores.length - 1));
    const y = h - pad - (h - 2*pad) * (v / 100);
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="#2563eb"/>`;
  }).join("");
  const grid = [0, 25, 50, 75, 100].map((v) => {
    const y = h - pad - (h - 2*pad) * (v / 100);
    return `<line x1="${pad}" y1="${y}" x2="${w-pad}" y2="${y}" stroke="var(--bd)" stroke-dasharray="2,3"/>
      <text x="4" y="${y+3}" fill="var(--mut)" font-size="10">${v}</text>`;
  }).join("");
  const chart = scores.length
    ? `<svg viewBox="0 0 ${w} ${h}" style="width:100%; max-width:${w}px; display:block">
         ${grid}
         <polyline fill="none" stroke="#2563eb" stroke-width="2" points="${pts}"/>
         ${dots}
       </svg>`
    : `<p class="muted">Belum ada ujian yang diselesaikan.</p>`;

  const catBars = by.map((r) => {
    const pct = r.total ? Math.round((r.benar / r.total) * 100) : 0;
    const color = pct >= 75 ? "#16a34a" : (pct >= 50 ? "#eab308" : "#ef4444");
    return `<div style="margin:8px 0">
      <div class="row" style="justify-content:space-between;margin:0 0 4px"><span>${esc(r.category)}</span><span class="muted">${r.benar}/${r.total} (${pct}%)</span></div>
      <div style="background:var(--bg);border:1px solid var(--bd);border-radius:6px;overflow:hidden;height:12px">
        <div style="height:100%;width:${pct}%;background:${color}"></div>
      </div>
    </div>`;
  }).join("") || `<p class="muted">Belum ada jawaban terekam.</p>`;

  return c.html(base(`Analitik — ${info.name}`, `
    <div class="card">
      <h1>${esc(info.name)}</h1>
      <p class="sub"><code>${esc(info.username)}</code> · <a href="/app">Dashboard</a> · <a href="/app/students/${esc(studentId)}/report">Rapor cetak</a></p>
    </div>
    <div class="card">
      <h2>Tren nilai akhir</h2>
      ${chart}
    </div>
    <div class="card">
      <h2>Kelemahan per kategori</h2>
      <p class="muted">Persen jawaban benar dari seluruh ujian yang diselesaikan.</p>
      ${catBars}
    </div>
  `, { role: sess.role }));
});

pages.get("/app/restore", async (c) => {
  const sess = await requireStaff(c.req.header("Cookie"), c.env.SESSION_SECRET, c.env);
  if (!sess) return c.redirect("/");
  if (sess.role !== "admin") return c.redirect("/app/settings");
  return c.html(base("Backup & pulihkan", `
    <a class="crumb" href="/app/settings">‹ Pengaturan</a>
    <div class="page-head"><div><h1>Backup &amp; pulihkan</h1><p>Simpan salinan data sekolah ke file, dan kembalikan bila ada yang terhapus.</p></div></div>
    <div class="bk">
      <section class="card">
        <span class="bi">${icon("M12 3v12M7 10l5 5 5-5M5 21h14")}</span>
        <h2>1. Backup</h2>
        <p class="muted">Unduh satu file berisi kelas, siswa (beserta PIN), bank soal, dan pengaturan ujian. Simpan di Google Drive atau flashdisk. Disarankan sebulan sekali.</p>
        <a class="btn primary" href="/api/reports/backup.json" download>${icon("M12 3v12M7 10l5 5 5-5M5 21h14")}Unduh file backup</a>
      </section>
      <section class="card">
        <span class="bi">${icon("M4 12a8 8 0 1 0 3-6.2M4 4v4h4")}</span>
        <h2>2. Pulihkan</h2>
        <p class="muted">Pilih file backup. Data yang sudah terhapus dikembalikan, data yang masih ada <b>tidak</b> diubah. Nilai dan jawaban siswa tidak termasuk.</p>
        <label class="btn">${icon("M12 16V4M7 9l5-5 5 5M5 20h14")}Pilih file backup<input type="file" id="file" accept=".json,application/json" hidden></label>
        <p id="out" class="muted" role="status"></p>
      </section>
    </div>
    <style>
      .bk { display:grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; }
      .bk .card { display:flex; flex-direction:column; align-items:flex-start; gap: 4px; margin: 0; }
      .bk h2 { margin: 8px 0 0; } .bk p { margin: 4px 0 14px; }
      .bi { width: 46px; height: 46px; border-radius: 14px; background: var(--soft); color: var(--brand); display:grid; place-items:center; }
      .bi svg, .bk .btn svg { width: 20px; height: 20px; fill:none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
      .bk .btn { display:inline-flex; gap: 8px; align-items:center; }
    </style>
    <script>
      document.getElementById('file').addEventListener('change', async (e) => {
        const file = e.target.files[0]; e.target.value = ''; if (!file) return;
        if (!(await ask('Pulihkan data dari "' + file.name + '"? Data yang masih ada tidak diubah.', 'Pulihkan'))) return;
        const out = document.getElementById('out'); out.textContent = 'Memulihkan…';
        const r = await fetch('/api/reports/restore-here', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: await file.text() });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) { out.textContent = ''; return toast(j.error || 'Gagal memulihkan.', 'err'); }
        const parts = Object.entries(j.restored).map(([k, n]) => n + ' ' + k);
        out.textContent = parts.length ? 'Dikembalikan: ' + parts.join(', ') + '.' : 'Semua data di file ini masih ada. Tidak ada yang perlu dikembalikan.';
        toast('Pemulihan selesai.', 'ok');
      });
    </script>
  `, { role: sess.role }));
});

pages.get("/app/bulk", async (c) => {
  const sess = await requireStaff(c.req.header("Cookie"), c.env.SESSION_SECRET, c.env);
  if (!sess) return c.redirect("/");
  if (sess.role !== "admin") return c.html(base("Bulk", `<div class="card"><p class="err">Hanya admin.</p><a class="btn" href="/app">Dashboard</a></div>`, { role: sess.role }));
  const sql = connectDb(c.env);
  const [classes, exams] = await withTenant(sql, { schoolId: sess.sid, role: sess.role, userId: sess.uid }, async (tx) => {
    const [cl, ex] = await Promise.all([
      tx`select id, name from classes order by name`,
      tx`select e.id, e.title,
      (select count(*) from exam_sessions where exam_id = e.id) as sess_count
      from exams e order by e.created_at desc`,
    ]);
    return [cl, ex] as const;
  });
  type Cl = { id: string; name: string };
  type Ex = { id: string; title: string; sess_count: string };
  const classOpts = (classes as unknown as Cl[]).map((cl) => `<option value="${esc(cl.id)}">${esc(cl.name)}</option>`).join("");
  const examOpts = (exams as unknown as Ex[]).map((e) => `<option value="${esc(e.id)}">${esc(e.title)} (${e.sess_count} sesi)</option>`).join("");
  return c.html(base("Bulk operasi", `
    <div class="card">
      <h1>Operasi massal</h1>
      <p class="sub"><a href="/app">Dashboard</a></p>
    </div>
    <div class="card">
      <h2>Reset PIN sekelas</h2>
      <p class="muted">Generate PIN baru 6-digit untuk setiap siswa aktif di kelas yang dipilih. Daftar ditampilkan sekali untuk dicetak.</p>
      <label>Kelas</label>
      <select id="classSel"><option value="">— pilih kelas —</option>${classOpts}</select>
      <div class="row" style="margin-top:8px"><button class="primary" id="runResetPin">Reset PIN sekelas</button></div>
      <pre id="pinOut" hidden style="margin-top:10px; padding:10px; border:1px solid var(--bd); border-radius:8px; background:var(--bg); font-size:12px; max-height:300px; overflow:auto"></pre>
    </div>
    <div class="card">
      <h2>Hapus semua sesi di satu ujian</h2>
      <p class="muted err">Peringatan: ini menghapus semua sesi + jawaban + skor ujian. Berguna untuk ujian ulang total.</p>
      <label>Ujian</label>
      <select id="examSel"><option value="">— pilih ujian —</option>${examOpts}</select>
      <div class="row" style="margin-top:8px"><button class="danger" id="runWipe">Hapus semua sesi</button></div>
    </div>
    <div class="card">
      <h2>Archive ujian lama</h2>
      <p class="muted">Set status 'closed' untuk semua ujian open/scheduled yang lebih tua dari N hari.</p>
      <label>Lebih tua dari (hari)</label>
      <input id="archDays" type="number" min="1" max="365" value="30">
      <div class="row" style="margin-top:8px"><button class="primary" id="runArchive">Archive sekarang</button></div>
    </div>
    <script>
      document.getElementById('runResetPin').addEventListener('click', async () => {
        const id = document.getElementById('classSel').value;
        if (!id) { alert('Pilih kelas dulu'); return; }
        if (!(await ask('Reset PIN semua siswa kelas ini?'))) return;
        const r = await fetch('/api/classes/' + id + '/reset-pins', { method:'POST', credentials:'same-origin' });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) { alert(j.error || r.status); return; }
        const out = document.getElementById('pinOut');
        out.hidden = false;
        out.textContent = j.students.map((s) => s.username.padEnd(20) + s.name.padEnd(28) + ' PIN: ' + s.pin).join('\\n');
      });
      document.getElementById('runWipe').addEventListener('click', async () => {
        const id = document.getElementById('examSel').value;
        if (!id) { alert('Pilih ujian dulu'); return; }
        if (!(await ask('BENAR-BENAR hapus semua sesi + jawaban + skor ujian ini? Tidak bisa dibatalkan.'))) return;
        const r = await fetch('/api/exams/' + id + '/wipe-sessions', { method:'POST', credentials:'same-origin' });
        const j = await r.json().catch(() => ({}));
        if (r.ok) alert(j.deleted + ' sesi dihapus.'); else alert(j.error || r.status);
      });
      document.getElementById('runArchive').addEventListener('click', async () => {
        const days = parseInt(document.getElementById('archDays').value, 10) || 30;
        if (!(await ask('Archive semua ujian open/scheduled > ' + days + ' hari lalu?'))) return;
        const r = await fetch('/api/exams/bulk-archive', { method:'POST', credentials:'same-origin',
          headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ older_than_days: days }) });
        const j = await r.json().catch(() => ({}));
        if (r.ok) alert(j.archived + ' ujian di-archive.'); else alert(j.error || r.status);
      });
    </script>
  `, { role: sess.role }));
});

pages.get("/app/audit", async (c) => {
  const sess = await requireStaff(c.req.header("Cookie"), c.env.SESSION_SECRET, c.env);
  if (!sess) return c.redirect("/");
  if (sess.role !== "admin") return c.html(base("Audit", `<div class="card"><p class="err">Hanya admin.</p><a class="btn" href="/app">Dashboard</a></div>`, { role: sess.role }));
  const sql = connectDb(c.env);
  const rows = await withTenant(sql, { schoolId: sess.sid, role: sess.role, userId: sess.uid }, (tx) =>
    tx`select id, actor_email, actor_role, action, entity, entity_id, details, created_at
       from audit_log order by created_at desc limit 200`,
  );
  type R = { id: string; actor_email: string | null; actor_role: string | null;
    action: string; entity: string | null; entity_id: string | null;
    details: Record<string, unknown> | null; created_at: string };
  const list = (rows as unknown as R[]).map((r) => `<tr>
    <td class="muted" style="white-space:nowrap">${new Date(r.created_at).toLocaleString("id-ID")}</td>
    <td>${esc(r.actor_email ?? "(sistem)")}<br><span class="muted">${esc(r.actor_role ?? "")}</span></td>
    <td><span class="pill">${esc(r.action)}</span></td>
    <td>${esc(r.entity ?? "-")}${r.entity_id ? `<br><code style="font-size:11px">${esc(r.entity_id.slice(0, 8))}…</code>` : ""}</td>
    <td class="muted" style="font-size:12px">${esc(r.details ? JSON.stringify(r.details) : "-")}</td>
  </tr>`).join("") || `<tr><td colspan="5" class="muted">Belum ada aktivitas tercatat.</td></tr>`;
  return c.html(base("Audit log", `
    <div class="card">
      <h1>Audit log</h1>
      <p class="sub"><a href="/app">Dashboard</a> · 200 aktivitas terbaru.</p>
    </div>
    <div class="card">
      <table style="width:100%; border-collapse:collapse">
        <thead><tr><th>Waktu</th><th>Pelaku</th><th>Aksi</th><th>Entitas</th><th>Detail</th></tr></thead>
        <tbody>${list}</tbody>
      </table>
    </div>
  `, { role: sess.role }));
});

pages.get("/app/users", async (c) => {
  const sess = await requireStaff(c.req.header("Cookie"), c.env.SESSION_SECRET, c.env);
  if (!sess) return c.redirect("/");
  if (sess.role !== "admin") return c.html(base("Staf", `<div class="card"><p class="err">Hanya admin yang boleh melihat halaman ini.</p><a class="btn" href="/app">Dashboard</a></div>`, { role: sess.role }));
  const sql = connectDb(c.env);
  const users = await withTenant(sql, { schoolId: sess.sid, role: sess.role, userId: sess.uid }, (tx) =>
    tx`select id, email, name, role, active, google_sub is not null as linked, password_hash is not null as has_pw
       from users order by email`,
  );
  type U = { id: string; email: string; name: string | null; role: string; active: boolean; linked: boolean; has_pw: boolean };
  const ROLE: Record<string, string> = { admin: "Admin", teacher: "Guru", proctor: "Pengawas" };
  const list = (users as unknown as U[]).map((u) => {
    const isSelf = u.id === sess.uid;
    const st = !u.active ? `<span class="pill closed">nonaktif</span>` : (u.linked ? "" : u.has_pw ? "" : `<span class="pill">belum pernah masuk</span>`) + (u.has_pw ? ` <span class="pill">punya password</span>` : "");
    return `<div class="lrow" data-uid="${esc(u.id)}">
      <span class="av">${esc((u.name || u.email).charAt(0).toUpperCase())}</span>
      <span class="lt"><b>${esc(u.name || u.email.split("@")[0])}${isSelf ? ` <span class="muted">(Anda)</span>` : ""}</b><span>${esc(u.email)} ${st}</span></span>
      <button type="button" class="pwbtn" data-action="password" data-name="${esc(u.name || u.email)}" title="Buat password untuk masuk tanpa Google">${u.has_pw ? "Reset password" : "Buat password"}</button>
      <select data-field="role" aria-label="Peran" ${isSelf ? "disabled" : ""}>${Object.entries(ROLE).map(([r, t]) => `<option value="${r}" ${r === u.role ? "selected" : ""}>${t}</option>`).join("")}</select>
      ${isSelf ? "" : `<span class="acts"><button type="button" class="ibtn" data-action="toggle" data-on="${u.active}" aria-label="${u.active ? "Nonaktifkan" : "Aktifkan"}" title="${u.active ? "Nonaktifkan" : "Aktifkan"}">${icon(u.active ? "M18.4 5.6A9 9 0 1 1 5.6 5.6M12 3v9" : "M5 12l5 5L20 7")}</button><button type="button" class="ibtn del" data-action="delete" aria-label="Hapus" title="Hapus">${ICON_DEL}</button></span>`}
    </div>`;
  }).join("");
  return c.html(base("Guru & admin", `
    <a class="crumb" href="/app/settings">‹ Pengaturan</a>
    <div class="page-head"><div><h1>Guru &amp; admin</h1><p>Orang yang boleh masuk ke sekolah ini. Mereka masuk dengan akun Google memakai email yang Anda undang, atau dengan email + password yang Anda buatkan.</p></div>
      <button class="primary" type="button" id="invBtn">+ Undang</button></div>
    <div class="roles">
      <div><b>Admin</b><span>Semua fitur, termasuk pengaturan sekolah dan staf.</span></div>
      <div><b>Guru</b><span>Membuat soal, ujian, mengelola siswa, melihat nilai.</span></div>
      <div><b>Pengawas</b><span>Memantau ujian dan memberi kode buka kunci.</span></div>
    </div>
    <div class="card lrows" id="tb">${list || `<p class="muted">Belum ada staf.</p>`}</div>
    <dialog id="inv" class="sheet" aria-labelledby="invT"><form id="finv" style="display:flex;flex-direction:column;min-height:0;flex:1">
      <div class="sheet-head"><h2 id="invT">Undang guru atau admin</h2><button type="button" class="x" id="invX" aria-label="Tutup">✕</button></div>
      <div class="sheet-body">
        <label>Email</label><input name="email" type="email" required placeholder="guru@gmail.com" autocomplete="off">
        <label>Nama <span class="muted">(opsional)</span></label><input name="name" placeholder="Bu Rina">
        <label>Peran</label><select name="role"><option value="teacher">Guru</option><option value="proctor">Pengawas</option><option value="admin">Admin</option></select>
        <label class="sw-row" style="margin-top:10px"><input type="checkbox" name="mkpw" checked style="width:20px;height:20px"><span><b>Buatkan password</b><small>Supaya bisa masuk dengan email + password, tanpa akun Google.</small></span></label>
        <p class="muted">Mereka masuk di <b>cbt-yuk.web.id/masuk</b> → <b>Saya guru / admin</b>: dengan Google (email Gmail) atau dengan email + password.</p>
      </div>
      <div class="sheet-foot"><span class="spacer"></span><button class="primary" type="submit">Undang</button></div>
    </form></dialog>
    <dialog id="dPw" class="sheet" aria-labelledby="dPwT">
      <div class="sheet-head"><h2 id="dPwT">Password masuk</h2><button type="button" class="x" data-close-pw aria-label="Tutup">✕</button></div>
      <div class="sheet-body">
        <p class="err" style="margin-top:0">Catat atau kirim sekarang. Password hanya tampil sekali ini.</p>
        <div class="pwbox"><span>Nama</span><b id="pwN"></b><span>Email</span><b id="pwE"></b><span>Password</span><b id="pwP" class="mono"></b></div>
        <p class="muted" style="font-size:13px">Masuk di <b>cbt-yuk.web.id/masuk</b> → Saya guru / admin → isi email &amp; password. Setelah masuk, password bisa diganti di Pengaturan → Password saya.</p>
      </div>
      <div class="sheet-foot"><button type="button" data-close-pw>Tutup</button><span class="spacer"></span><button type="button" id="pwCopy">Salin</button><a class="btn primary" id="pwWa" target="_blank" rel="noopener">Kirim lewat WA</a></div>
    </dialog>
    <style>
      .pwbox { display:grid; grid-template-columns: auto 1fr; gap: 6px 14px; padding: 12px 14px; border: 1px solid var(--line); border-radius: 12px; background: var(--soft); }
      .pwbox span { color: var(--mut); font-size: 13px; } .pwbox b { overflow-wrap:anywhere; } .pwbox .mono { font-family: ui-monospace, monospace; font-size: 20px; letter-spacing: .06em; }
      .lrow .pwbtn { min-height: 40px; padding: 0 12px; font-size: 13px; white-space: nowrap; }
      .roles { display:grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px; margin-bottom: 16px; }
      .roles div { background: var(--surface); border: 1px solid var(--line); border-radius: 14px; padding: 12px 14px; display:flex; flex-direction:column; gap:2px; }
      .roles span { color: var(--mut); font-size: 13px; }
      .lrow .av { width: 40px; height: 40px; border-radius: 50%; background: var(--soft); color: var(--brand); display:grid; place-items:center; font-weight:800; flex: 0 0 auto; }
      .lrow .lt { flex:1; min-width:0; display:flex; flex-direction:column; } .lrow .lt > span { color: var(--mut); font-size: 13px; overflow-wrap:anywhere; }
      .lrow select { width: auto; min-width: 110px; }
      @media (max-width: 560px) { .lrow { flex-wrap: wrap; } .lrow select { flex: 1; } }
    </style>
    <script>
      const inv = document.getElementById('inv'), dPw = document.getElementById('dPw');
      let pwTxt = '';
      function showPw(j) {
        document.getElementById('pwN').textContent = j.name || '-'; document.getElementById('pwE').textContent = j.email; document.getElementById('pwP').textContent = j.password;
        pwTxt = 'Akun CBT Yuk untuk ' + (j.name || j.email) + ':\\n\\nBuka: ' + location.origin + '/masuk\\nKetuk "Saya guru / admin", lalu isi:\\nEmail: ' + j.email + '\\nPassword: ' + j.password + '\\n\\nSetelah masuk, password bisa diganti di Pengaturan → Password saya.';
        document.getElementById('pwWa').href = 'https://wa.me/?text=' + encodeURIComponent(pwTxt);
        dPw.showModal();
      }
      document.querySelectorAll('[data-close-pw]').forEach((b) => b.addEventListener('click', () => dPw.close()));
      dPw.addEventListener('close', () => softReload());
      document.getElementById('pwCopy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(pwTxt); toast('Tersalin.', 'ok'); } catch (_) { toast('Gagal menyalin; catat manual.', 'err'); } });
      async function makePw(uid) {
        const r = await fetch('/api/users/' + uid + '/password', { method: 'POST', credentials: 'same-origin' });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) { toast(j.error || 'Gagal membuat password.', 'err'); return false; }
        showPw(j); return true;
      }
      document.getElementById('invBtn').addEventListener('click', () => inv.showModal());
      document.getElementById('invX').addEventListener('click', () => inv.close());
      document.getElementById('finv').addEventListener('submit', async (e) => {
        e.preventDefault();
        const d = Object.fromEntries(new FormData(e.target)); const mkpw = !!d.mkpw; delete d.mkpw;
        const r = await fetch('/api/users', { method:'POST', credentials:'same-origin',
          headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) });
        if (r.ok) {
          inv.close(); toast('Undangan dibuat untuk ' + d.email + '.', 'ok');
          const nu = await r.json().catch(() => ({}));
          if (mkpw && nu.id) { await makePw(nu.id); return; }
          if (await ask('Kirim info cara masuk ke ' + (d.name || d.email) + ' lewat WhatsApp?', 'Kirim ke WA'))
            window.open('https://wa.me/?text=' + encodeURIComponent('Halo ' + (d.name || '') + ', Anda diundang ke CBT Yuk sekolah kami.\\n\\n1. Buka ' + location.origin + '/masuk\\n2. Ketuk "Saya guru / admin" lalu masuk dengan Google memakai email ' + d.email + '\\n\\nSampai jumpa di sana!'), '_blank');
          softReload();
        }
        else { const j = await r.json().catch(() => ({})); toast(j.error || 'Gagal mengundang.', 'err'); }
      });
      document.getElementById('tb').addEventListener('click', async (e) => {
        const b = e.target.closest('[data-action]'); if (!b) return;
        const uid = b.closest('[data-uid]').dataset.uid;
        const action = b.dataset.action;
        if (action === 'password') {
          if (!(await ask('Buat password baru untuk ' + b.dataset.name + '? Password lama (kalau ada) tidak berlaku lagi. Login Google tetap bisa dipakai.', 'Buat password'))) return;
          await makePw(uid); return;
        }
        if (action === 'delete') {
          if (!(await ask('Hapus staf ini?'))) return;
          const r = await fetch('/api/users/' + uid, { method:'DELETE', credentials:'same-origin' });
          if (r.ok) softReload(); else { const j = await r.json().catch(() => ({})); alert(j.error || r.status); }
          return;
        }
        if (action === 'toggle') {
          const active = b.dataset.on !== 'true';
          const r = await fetch('/api/users/' + uid, { method:'PATCH', credentials:'same-origin',
            headers: { 'Content-Type':'application/json' }, body: JSON.stringify({ active }) });
          if (r.ok) softReload(); else { const j = await r.json().catch(() => ({})); alert(j.error || r.status); }
        }
      });
      document.getElementById('tb').addEventListener('change', async (e) => {
        const sel = e.target; if (sel.dataset.field !== 'role') return;
        const uid = sel.closest('[data-uid]').dataset.uid;
        const r = await fetch('/api/users/' + uid, { method:'PATCH', credentials:'same-origin',
          headers: { 'Content-Type':'application/json' }, body: JSON.stringify({ role: sel.value }) });
        if (!r.ok) { const j = await r.json().catch(() => ({})); alert(j.error || r.status); softReload(); }
      });
    </script>
  `, { role: sess.role }));
});

// Bacaan untuk reading comprehension — satu bacaan dapat dirujuk banyak soal.
// Bank soal publik: pilih kategori publish siapa saja bisa unduh JSON-nya
// via URL unik /public/banks/<slug>.
pages.get("/app/shared-banks", async (c) => {
  const sess = await requireStaff(c.req.header("Cookie"), c.env.SESSION_SECRET, c.env);
  if (!sess) return c.redirect("/");
  if (sess.role !== "admin") return c.html(base("Bank publik", `<div class="card"><p class="err">Hanya admin.</p><a class="btn" href="/app">Dashboard</a></div>`, { role: sess.role }));
  const sql = connectDb(c.env);
  const [banks, categories] = await withTenant(sql, { schoolId: sess.sid, role: sess.role, userId: sess.uid }, async (tx) => {
    const [b, c] = await Promise.all([
      tx`select id, slug, title, description, download_count,
                              jsonb_array_length(payload->'questions') as question_count,
                              created_at from shared_banks order by created_at desc`,
      tx`select id, name from categories order by name`,
    ]);
    return [b, c] as const;
  });
  type B = { id: string; slug: string; title: string; description: string | null;
    download_count: number; question_count: number; created_at: string };
  type C = { id: string; name: string };
  const list = (banks as unknown as B[]).map((b) => `<tr>
    <td><a href="/public/banks/${esc(b.slug)}" target="_blank"><b>${esc(b.title)}</b></a><br>
        <code style="font-size:12px">${esc(b.slug)}</code>
        ${b.description ? `<br><span class="muted">${esc(b.description)}</span>` : ""}</td>
    <td>${b.question_count}</td>
    <td>${b.download_count}</td>
    <td style="text-align:right"><button class="danger" data-del="${esc(b.id)}">Hapus</button></td>
  </tr>`).join("") || `<tr><td colspan="4" class="muted">Belum ada bank yang dipublikasikan.</td></tr>`;
  const catOpts = (categories as unknown as C[]).map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join("");
  return c.html(base("Bank publik", `
    <div class="card">
      <h1>Bank soal publik</h1>
      <p class="sub"><a href="/app">Dashboard</a> · siapa saja bisa unduh via URL slug tanpa login.</p>
      <form id="fsb">
        <div class="grid">
          <div><label>Judul</label><input name="title" required placeholder="Bank Matematika SMA kelas X"></div>
          <div><label>Slug (URL)</label><input name="slug" required pattern="[a-z0-9\\-]{3,64}" placeholder="matematika-sma-x"></div>
          <div><label>Kategori <span class="muted">(opsional; semua jika kosong)</span></label>
            <select name="category_id"><option value="">— semua soal —</option>${catOpts}</select>
          </div>
        </div>
        <label>Deskripsi</label><input name="description">
        <div class="row"><button class="primary" type="submit">Publikasikan</button></div>
        <p class="err" id="err" hidden></p>
      </form>
    </div>
    <div class="card">
      <table><thead><tr><th>Bank</th><th>Soal</th><th>Unduhan</th><th></th></tr></thead>
        <tbody id="tb">${list}</tbody>
      </table>
    </div>
    <script>
      document.getElementById('fsb').addEventListener('submit', async (e) => {
        e.preventDefault();
        const err = document.getElementById('err'); err.hidden = true;
        const d = Object.fromEntries(new FormData(e.target));
        d.category_id = d.category_id || null;
        const r = await fetch('/api/shared-banks', { method:'POST', credentials:'same-origin',
          headers: { 'Content-Type':'application/json' }, body: JSON.stringify(d) });
        if (r.ok) softReload();
        else { const j = await r.json().catch(() => ({})); err.textContent = j.error || 'HTTP '+r.status; err.hidden = false; }
      });
      document.getElementById('tb').addEventListener('click', async (e) => {
        const id = e.target.dataset.del; if (!id) return;
        if (!(await ask('Hapus bank publik ini?'))) return;
        const r = await fetch('/api/shared-banks/' + id, { method:'DELETE', credentials:'same-origin' });
        if (r.ok) softReload(); else alert('Gagal: ' + r.status);
      });
    </script>
  `, { role: sess.role }));
});

pages.get("/app/passages", async (c) => {
  const sess = await requireStaff(c.req.header("Cookie"), c.env.SESSION_SECRET, c.env);
  if (!sess) return c.redirect("/");
  const sql = connectDb(c.env);
  const rows = await withTenant(sql, { schoolId: sess.sid, role: sess.role, userId: sess.uid }, (tx) =>
    tx`select p.id, p.title, p.body,
              (select count(*) from questions q where q.passage_id = p.id) as qc
       from passages p order by p.title nulls last`,
  );
  type P = { id: string; title: string | null; body: string; qc: string };
  const list = (rows as unknown as P[]).map((p) => `<tr>
    <td><b>${esc(p.title ?? "(tanpa judul)")}</b><br><span class="muted">${esc(p.body.slice(0, 140))}${p.body.length > 140 ? "…" : ""}</span></td>
    <td>${p.qc} soal</td>
    <td style="text-align:right"><button class="danger" data-del="${esc(p.id)}">Hapus</button></td>
  </tr>`).join("") || `<tr><td colspan="3" class="muted">Belum ada bacaan.</td></tr>`;
  return c.html(base("Bacaan", `
    <div class="card">
      <h1>Bacaan (reading comprehension)</h1>
      <p class="sub"><a href="/app/questions">Bank soal</a></p>
      <form id="fp">
        <label>Judul (opsional)</label>
        <input name="title" placeholder="Kutipan sejarah proklamasi">
        <label>Teks bacaan</label>
        <textarea name="body" required rows="6" style="width:100%;padding:10px;border:1px solid var(--bd);border-radius:8px;background:var(--bg);color:var(--fg);font:inherit"></textarea>
        <div class="row"><button class="primary" type="submit">Simpan bacaan</button></div>
        <p class="err" id="err" hidden></p>
      </form>
    </div>
    <div class="card">
      <table><thead><tr><th>Bacaan</th><th>Soal</th><th></th></tr></thead>
        <tbody id="tb">${list}</tbody></table>
    </div>
    <script>
      document.getElementById('fp').addEventListener('submit', async (e) => {
        e.preventDefault();
        const err = document.getElementById('err'); err.hidden = true;
        const d = Object.fromEntries(new FormData(e.target));
        const r = await fetch('/api/passages', { method:'POST', credentials:'same-origin',
          headers: { 'Content-Type':'application/json' }, body: JSON.stringify(d) });
        if (r.ok) softReload();
        else { const j = await r.json().catch(() => ({})); err.textContent = j.error || 'HTTP '+r.status; err.hidden = false; }
      });
      document.getElementById('tb').addEventListener('click', async (e) => {
        const id = e.target.dataset.del; if (!id) return;
        if (!(await ask('Hapus bacaan? Soal yang pakai bacaan ini akan jadi tanpa bacaan.'))) return;
        const r = await fetch('/api/passages/' + id, { method:'DELETE', credentials:'same-origin' });
        if (r.ok) softReload(); else alert('Gagal: ' + r.status);
      });
    </script>
  `, { role: sess.role }));
});

// Lab komputer mode: guru pilih siswa yang hadir, klik mulai sesi
// dibuat untuk mereka semua. Siswa cukup login + buka /s, sesi sudah
// terdaftar jadi tinggal 'Lanjutkan'.
pages.get("/app/exams/:id/lab", async (c) => {
  const sess = await requireStaff(c.req.header("Cookie"), c.env.SESSION_SECRET, c.env);
  if (!sess) return c.redirect("/");
  const examId = c.req.param("id");
  const sql = connectDb(c.env);
  const data = await withTenant(sql, { schoolId: sess.sid, role: sess.role, userId: sess.uid }, async (tx) => {
    const ex = await tx`select title, status, kind from exams where id = ${examId}`;
    if (ex.length === 0) return null;
    const assignedClasses = await tx`select class_id from exam_classes where exam_id = ${examId}`;
    const classIds = (assignedClasses as unknown as Array<{ class_id: string }>).map((x) => x.class_id);
    const students = classIds.length
      ? await tx`select s.id, s.name, s.username, c.name as class_name,
                        es.id as session_id, es.status as session_status
                 from students s
                 left join classes c on c.id = s.class_id
                 left join exam_sessions es on es.exam_id = ${examId} and es.student_id = s.id
                 where s.class_id in ${tx(classIds)} and s.active
                 order by s.name`
      : [];
    return { ex: ex[0], students };
  });
  if (!data) return c.notFound();
  const ex = data.ex as { title: string; status: string; kind: string };
  type R = { id: string; name: string; username: string; class_name: string | null;
    session_id: string | null; session_status: string | null };
  const studs = data.students as unknown as R[];
  const rows = studs.map((s) => `<tr>
    <td><input type="checkbox" class="pick" value="${esc(s.id)}" ${s.session_id ? "disabled" : ""}></td>
    <td>${esc(s.name)}</td>
    <td><code style="font-size:12px">${esc(s.username)}</code></td>
    <td>${esc(s.class_name ?? "-")}</td>
    <td>${s.session_status ? `<span class="pill ${esc(s.session_status)}">${esc(s.session_status)}</span>` : `<span class="muted">belum mulai</span>`}</td>
  </tr>`).join("") || `<tr><td colspan="5" class="muted">Belum ada siswa di kelas yang ditugaskan.</td></tr>`;
  return c.html(base(`Lab — ${ex.title}`, `
    <div class="card">
      <h1>Lab komputer</h1>
      <p class="sub">${esc(ex.title)} · <a href="/app/exams/${esc(examId)}">Detail ujian</a></p>
      ${ex.status !== "open" ? `<p class="err">Ujian masih <b>${esc(ex.status)}</b>. Buka ujian terlebih dahulu agar lab-start berfungsi.</p>` : ""}
      <p class="muted">Centang siswa yang hadir di depan komputer, lalu klik <b>Mulai sesi untuk yang dicentang</b>. Sesi mereka langsung dibuat (deadline = sekarang + durasi). Siswa cukup login dan klik 'Lanjutkan'.</p>
    </div>
    <div class="card">
      <div class="row" style="margin-bottom:10px">
        <label><input type="checkbox" id="selAll"> Pilih semua yang belum mulai</label>
        <button class="primary" id="start" ${ex.status !== "open" ? "disabled" : ""}>Mulai sesi untuk yang dicentang</button>
      </div>
      <table style="width:100%; border-collapse:collapse">
        <thead><tr><th></th><th>Siswa</th><th>Username</th><th>Kelas</th><th>Status sesi</th></tr></thead>
        <tbody id="tb">${rows}</tbody>
      </table>
      <p class="err" id="err" hidden></p>
    </div>
    <script>
      document.getElementById('selAll').addEventListener('change', (e) => {
        document.querySelectorAll('input.pick').forEach((x) => { if (!x.disabled) x.checked = e.target.checked; });
      });
      document.getElementById('start').addEventListener('click', async () => {
        const err = document.getElementById('err'); err.hidden = true;
        const ids = [...document.querySelectorAll('input.pick:checked')].map((x) => x.value);
        if (ids.length === 0) { err.textContent = 'Belum ada siswa dicentang.'; err.hidden = false; return; }
        if (!(await ask('Mulai sesi untuk ' + ids.length + ' siswa?'))) return;
        const r = await fetch('/api/exams/${esc(examId)}/lab-start', {
          method:'POST', credentials:'same-origin',
          headers: { 'Content-Type':'application/json' }, body: JSON.stringify({ student_ids: ids }),
        });
        const j = await r.json().catch(() => ({}));
        if (r.ok) { alert(j.created + ' sesi dibuat, ' + j.skipped + ' dilewati (sudah ada).'); softReload(); }
        else { err.textContent = j.error || 'HTTP ' + r.status; err.hidden = false; }
      });
    </script>
  `, { role: sess.role }));
});

// Analytics guru per ujian: distractor + top kata di chat.
pages.get("/app/exams/:id/insights", async (c) => {
  const sess = await requireStaff(c.req.header("Cookie"), c.env.SESSION_SECRET, c.env);
  if (!sess) return c.redirect("/");
  const examId = c.req.param("id");
  const sql = connectDb(c.env);
  const [ex, distractors, chatSummary] = await withTenant(sql, { schoolId: sess.sid, role: sess.role, userId: sess.uid }, async (tx) => {
    const e = await tx`select title from exams where id = ${examId}`;
    const d = await distractorRows(tx, examId);
    const chat = await tx`select m.content, m.from_role, st.name as student_name, m.created_at
                           from exam_messages m
                           join exam_sessions es on es.id = m.session_id
                           join students st on st.id = es.student_id
                           where es.exam_id = ${examId} and m.from_role = 'student'
                           order by m.created_at desc limit 50`;
    return [e[0], d, chat] as const;
  });
  if (!ex) return c.notFound();
  type D = { id: string; text: string; options: string[]; correct_index: number;
    total_answered: number; distribution: Record<string, number> };
  const items = (distractors as unknown as D[]).map((q) => {
    const total = q.total_answered;
    const bars = q.options.map((opt, idx) => {
      const n = q.distribution[String(idx)] ?? 0;
      const pct = total > 0 ? Math.round((n / total) * 100) : 0;
      const isCorrect = idx === q.correct_index;
      const color = isCorrect ? "#16a34a" : (pct > 30 ? "#eab308" : "#94a3b8");
      return `<div style="margin:4px 0">
        <div style="display:flex;justify-content:space-between;font-size:12px">
          <span>${String.fromCharCode(65 + idx)}. ${esc(opt)}${isCorrect ? " ✓" : ""}</span>
          <span>${n} (${pct}%)</span>
        </div>
        <div style="background:var(--bg);border:1px solid var(--bd);border-radius:4px;height:10px;overflow:hidden">
          <div style="height:100%;width:${pct}%;background:${color}"></div>
        </div>
      </div>`;
    }).join("");
    return `<div class="card">
      <p style="margin:0 0 4px"><b>${esc(q.text)}</b> <span class="muted">(${total} jawaban)</span></p>
      ${bars}
    </div>`;
  }).join("") || `<div class="card"><p class="muted">Belum cukup data (butuh ≥1 sesi submitted dengan soal pg).</p></div>`;

  // Chat topic: naive word frequency, buang stopword.
  type M = { content: string; student_name: string; created_at: string };
  const stop = new Set(["yang","dan","di","ini","itu","ke","dari","untuk","dengan","ada","saya","pak","bu","soal","jawab"]);
  const freq = new Map<string, number>();
  for (const m of chatSummary as unknown as M[]) {
    for (const w of m.content.toLowerCase().replace(/[^\p{L}\s]/gu, " ").split(/\s+/)) {
      if (w.length >= 4 && !stop.has(w)) freq.set(w, (freq.get(w) ?? 0) + 1);
    }
  }
  const topWords = Array.from(freq.entries()).sort((a, b) => b[1] - a[1]).slice(0, 15);
  const wordsHtml = topWords.length
    ? topWords.map(([w, n]) => `<span class="pill" style="font-size:${12 + Math.min(n, 8)}px; margin:2px">${esc(w)} <span class="muted">×${n}</span></span>`).join(" ")
    : `<p class="muted">Belum ada pesan siswa.</p>`;
  const recentMsgs = (chatSummary as unknown as M[]).slice(0, 10).map((m) => `<li>
    <b>${esc(m.student_name)}:</b> ${esc(m.content.slice(0, 140))}
    <span class="muted" style="font-size:11px">· ${new Date(m.created_at).toLocaleTimeString("id-ID")}</span>
  </li>`).join("");

  return c.html(base(`Insights — ${(ex as { title: string }).title}`, `
    <div class="card">
      <h1>Insights ujian</h1>
      <p class="sub">${esc((ex as { title: string }).title)} · <a href="/app/exams/${esc(examId)}">Detail ujian</a></p>
    </div>
    <div class="card">
      <h2>Distractor analysis</h2>
      <p class="muted">Opsi yang jadi "jebakan" paling kuat (kuning: &gt; 30% siswa memilih). Hijau = kunci jawaban.</p>
    </div>
    ${items}
    <div class="card">
      <h2>Topik di chat siswa</h2>
      <p class="muted">Kata-kata yang paling sering muncul di pertanyaan siswa selama ujian.</p>
      <div style="margin:10px 0; line-height: 2.5">${wordsHtml}</div>
      ${recentMsgs ? `<h3 style="font-size:14px;margin:16px 0 6px">10 pesan terbaru</h3><ol style="margin:0 0 0 20px; font-size:13px">${recentMsgs}</ol>` : ""}
    </div>
  `, { role: sess.role }));
});

// Statistik butir soal (item analysis) per ujian.
pages.get("/app/exams/:id/items", async (c) => {
  const sess = await requireStaff(c.req.header("Cookie"), c.env.SESSION_SECRET, c.env);
  if (!sess) return c.redirect("/");
  const examId = c.req.param("id");
  const sql = connectDb(c.env);
  const [ex, items] = await withTenant(sql, { schoolId: sess.sid, role: sess.role, userId: sess.uid }, async (tx) => {
    const e = await tx`select title from exams where id = ${examId}`;
    const i = await itemRows(tx, examId);
    return [e[0], i] as const;
  });
  if (!ex) return c.notFound();
  type R = { id: string; type: string; text: string; n: number; p_value: string; discrimination: string };
  const items2 = items as unknown as R[];
  const rows = items2.map((r) => {
    const p = parseFloat(r.p_value); const d = parseFloat(r.discrimination);
    const pTag = p >= 0.3 && p <= 0.7 ? "ok" : p < 0.3 ? "sulit" : "mudah";
    const dLabel = d >= 0.4 ? "sangat baik" : d >= 0.3 ? "baik" : d >= 0.2 ? "cukup" : d >= 0 ? "jelek" : "terbalik";
    const dColor = d >= 0.4 ? "#16a34a" : d >= 0.3 ? "#2563eb" : d >= 0.2 ? "#eab308" : "#ef4444";
    const pColor = pTag === "ok" ? "#16a34a" : pTag === "sulit" ? "#ef4444" : "#eab308";
    return `<tr>
      <td style="max-width:380px"><span class="pill">${esc(r.type)}</span> ${esc(r.text)}</td>
      <td style="text-align:right">${r.n}</td>
      <td style="text-align:right"><span style="color:${pColor}">${r.p_value}</span><br><span class="muted" style="font-size:11px">${esc(pTag)}</span></td>
      <td style="text-align:right"><span style="color:${dColor}">${r.discrimination}</span><br><span class="muted" style="font-size:11px">${esc(dLabel)}</span></td>
    </tr>`;
  }).join("") || `<tr><td colspan="4" class="muted">Belum cukup data. Minimal 4 sesi submitted untuk kelompok atas/bawah.</td></tr>`;
  return c.html(base(`Analisis butir — ${(ex as { title: string }).title}`, `
    <div class="card">
      <h1>Analisis butir soal</h1>
      <p class="sub">${esc((ex as { title: string }).title)} · <a href="/app/exams/${esc(examId)}">Detail ujian</a></p>
      <p class="muted">
        <b>p-value</b> = proporsi siswa menjawab benar (ideal 0.3–0.7).<br>
        <b>Daya pembeda (D)</b> = benar kelompok atas 25% − benar kelompok bawah 25%
        (≥0.4 sangat baik, 0.3–0.4 baik, 0.2–0.3 cukup, &lt;0.2 jelek, negatif terbalik).
      </p>
    </div>
    <div class="card">
      <table style="width:100%; border-collapse:collapse">
        <thead><tr><th>Soal</th><th style="text-align:right">N</th><th style="text-align:right">p-value</th><th style="text-align:right">D</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `, { role: sess.role }));
});

// Live monitoring untuk guru/admin: refresh otomatis tiap 3 detik.
// ===== Hasil ujian: siapa dan materi apa yang perlu diulang =====
pages.get("/app/exams/:id/results", async (c) => {
  const sess = await requireStaff(c.req.header("Cookie"), c.env.SESSION_SECRET, c.env);
  if (!sess) return c.redirect("/");
  const examId = c.req.param("id"), qp = (k: string) => (c.req.query(k) ?? "").slice(0, 80);
  const q = { kelas: qp("kelas"), status: qp("status") || "semua", q: qp("q"), sort: qp("sort") || "nilai", dir: qp("dir") || "asc", page: Math.max(1, parseInt(qp("page")) || 1) };
  let raw;
  try {
    raw = await withTenant(connectDb(c.env), { schoolId: sess.sid, role: sess.role, userId: sess.uid }, (tx) => loadResults(tx, examId));
  } catch (e) {
    return c.html(base("Hasil ujian", `<a class="crumb" href="/app/exams/${esc(examId)}">‹ Detail ujian</a>
      <div class="card"><h1>Hasil belum bisa dimuat</h1><p>Server sedang sibuk atau koneksi terputus (${esc((e as Error).message.slice(0, 80))}). Data ujian tidak berubah.</p>
      <a class="btn primary" href="">Coba lagi</a></div>`, { role: sess.role }), 503);
  }
  if (!raw.exam) return c.notFound();
  const r = aggregateResults(raw, { classId: q.kelas || null });
  const tz = { timeZone: "Asia/Jakarta" } as const;
  const when = raw.exam.starts_at ?? raw.exam.created_at;
  const dateText = new Intl.DateTimeFormat("id-ID", { ...tz, day: "numeric", month: "long", year: "numeric" }).format(new Date(when));
  const updatedAt = new Intl.DateTimeFormat("id-ID", { ...tz, hour: "2-digit", minute: "2-digit" }).format(new Date());
  const classNames = (q.kelas ? r.classes.filter((k) => k.id === q.kelas) : r.classes).map((k) => k.name).join(", ");
  return c.html(base(`Hasil: ${raw.exam.title}`, `<style>${RESULTS_CSS}</style>` + resultsBody({
    examId, title: raw.exam.title, status: raw.exam.status, dateText, classNames, r, q, updatedAt,
    loginUrl: new URL(c.req.url).origin + "/s/login", canEdit: sess.role !== "proctor",
  }), { role: sess.role }));
});

pages.get("/app/exams/:id/live", async (c) => {
  const sess = await requireStaff(c.req.header("Cookie"), c.env.SESSION_SECRET, c.env);
  if (!sess) return c.redirect("/");
  const examId = c.req.param("id");
  const sql = connectDb(c.env);
  const ex = await withTenant(sql, { schoolId: sess.sid, role: sess.role, userId: sess.uid }, (tx) =>
    tx`select title, hemat, hemat_auto, (select count(*) from students st join exam_classes ec on ec.class_id = st.class_id where ec.exam_id = ${examId} and st.active) as peserta from exams where id = ${examId}`,
  );
  if ((ex as unknown as unknown[]).length === 0) return c.notFound();
  const title = (ex[0] as { title: string }).title;
  // Mode hemat: layar Pantau memuat ulang lebih jarang.
  const hx = ex[0] as { hemat: unknown; hemat_auto: unknown; peserta: number };
  const hematOn = !!hx.hemat || (!!hx.hemat_auto && Number(hx.peserta) >= HEMAT_AUTO_MIN);
  const pollMs = hematOn ? 20000 : 8000, chatMs = hematOn ? 30000 : 12000;
  // Ikon aksi (Lucide).
  const IC = {
    chat: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H8l-4 4z"/></svg>`, plus: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8v8M8 12h8M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z"/></svg>`, pause: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5v14M15 5v14"/></svg>`, play: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4l14 8-14 8z"/></svg>`, unlock: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 11h12v10H6zM8 11V7a4 4 0 0 1 7.5-2"/></svg>`, send: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`, reset: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/></svg>`,
  };
  return c.html(base(`Pantau — ${title}`, `
    <a class="crumb" href="/app/exams/${esc(examId)}">‹ Detail ujian</a>
    <div class="card lvhead">
      <div><h1>${esc(title)}</h1><p class="muted" id="t">Memuat…</p></div>
      <div class="tok" id="tok" hidden><span>Token ujian</span><b id="tokV">------</b><small id="tokT"></small></div>
    </div>
    <div class="lvchips" id="chips"></div>
    <div class="card" style="padding:8px 8px 4px">
      <div class="lvbar"><input id="q" type="search" placeholder="Cari nama siswa…" aria-label="Cari siswa">
        <select id="cls" aria-label="Kelas"><option value="">Semua kelas</option></select></div>
      <div id="tb" class="lvlist"><p class="muted" style="padding:12px">Memuat…</p></div>
    </div>
    <div class="card"><h2>Chat dari siswa</h2><div id="chats"><p class="muted">Memuat…</p></div></div>
    <dialog id="chatDlg" class="sheet">
      <div class="sheet-head"><h2 id="chatTitle"></h2><button type="button" class="x" id="chatCloseDlg" aria-label="Tutup">✕</button></div>
      <div class="sheet-body"><div id="chatBox2" class="chatbox"></div></div>
      <form id="chatForm2" class="sheet-foot"><input id="chatInput2" placeholder="Balas…" maxlength="500" style="flex:1"><button class="primary">Kirim</button></form>
    </dialog>
    <style>
      .lvhead { display:flex; justify-content:space-between; align-items:center; gap: 14px; flex-wrap: wrap; }
      .lvhead h1 { margin: 0 0 2px; font-size: 22px; } .lvhead p { margin: 0; }
      .tok { border: 2px dashed var(--brand); border-radius: 14px; padding: 8px 16px; text-align:center; display:flex; flex-direction:column; }
      .tok span { font-size: 12px; color: var(--mut); } .tok b { font: 800 28px/1.1 ui-monospace, Menlo, monospace; letter-spacing: .18em; color: var(--brand); } .tok small { color: var(--mut); }
      .lvchips { display:flex; gap: 8px; overflow-x: auto; margin: 0 0 12px; padding-bottom: 2px; }
      .lvchips button { border-radius: 999px; min-height: 38px; padding: 6px 14px; font-size: 13.5px; white-space: nowrap; }
      .lvchips button b { margin-left: 6px; } .lvchips button[aria-pressed="true"] { background: var(--brand); border-color: var(--brand); color: var(--brand-ink); }
      .lvchips i { display:inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 6px; }
      .lvbar { display:flex; gap: 8px; padding: 4px 4px 8px; } .lvbar input { flex: 1; } .lvbar select { width: auto; }
      .lvrow { display:flex; align-items:center; gap: 12px; padding: 12px 8px; border-top: 1px solid var(--line); flex-wrap: wrap; }
      .lvrow:first-child { border-top: none; }
      .lvrow .nm { flex: 1 1 200px; min-width: 0; } .lvrow .nm b { display:block; } .lvrow .nm span { color: var(--mut); font-size: 13px; }
      .lvrow .pg { flex: 0 0 120px; font-size: 13px; color: var(--mut); }
      .lvrow .pg i { display:block; height: 6px; border-radius: 99px; background: var(--paper); border: 1px solid var(--line); overflow:hidden; margin-top: 4px; }
      .lvrow .pg i u { display:block; height: 100%; background: var(--brand); }
      .lvrow .st { flex: 0 0 auto; display:flex; flex-direction:column; gap: 4px; align-items:flex-start; }
      .lvrow .vio { color: var(--danger); font-size: 12.5px; font-weight: 700; }
      .lvrow .code { font: 800 15px ui-monospace, monospace; letter-spacing: .15em; color: var(--danger); background: #FEF2F2; border-radius: 8px; padding: 2px 8px; }
      .lvrow .sc { flex: 0 0 48px; text-align: right; font-weight: 800; font-size: 18px; }
      .lvrow .acts { flex: 0 0 auto; }
      .lvrow .ibtn svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
      .pill.none { background: var(--paper); color: var(--mut); border-color: transparent; }
      .chatbox { max-height: 320px; overflow-y: auto; }
      @media (max-width: 640px) { .lvrow .pg { flex: 1 1 100%; order: 3; } .lvrow .acts { flex: 1 1 100%; order: 4; justify-content: flex-end; } }
    </style>
    <script>
      const EID = ${JSON.stringify(examId)};
      const IC = ${JSON.stringify(IC)};
      const ST = { none: ['Belum mulai', '#94A3B8'], active: ['Mengerjakan', '#F59E0B'], locked: ['Terkunci', '#DC2626'], submitted: ['Selesai', '#16A34A'], expired: ['Waktu habis', '#16A34A'] };
      const FILT = [['all', 'Semua'], ['none', 'Belum mulai'], ['active', 'Mengerjakan'], ['locked', 'Terkunci'], ['done', 'Selesai']];
      let rows = [], filt = 'all', tokLeft = 0;
      const escH = (s) => String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
      const grp = (r) => r.status === 'submitted' || r.status === 'expired' ? 'done' : r.status;
      const ago = (iso) => { if (!iso) return ''; const s = Math.floor((Date.now() - new Date(iso)) / 1000); return s < 60 ? 'aktif ' + s + ' dtk lalu' : s < 3600 ? 'aktif ' + Math.floor(s / 60) + ' mnt lalu' : ''; };
      const btn = (act, ic, label, sid, extra) => '<button type="button" class="ibtn' + (extra || '') + '" data-act="' + act + '" data-sid="' + sid + '" title="' + label + '" aria-label="' + label + '">' + IC[ic] + '</button>';
      function draw() {
        const cnt = { all: rows.length, none: 0, active: 0, locked: 0, done: 0 };
        rows.forEach((r) => cnt[grp(r)]++);
        document.getElementById('chips').innerHTML = FILT.map(([k, t]) => '<button type="button" data-f="' + k + '" aria-pressed="' + (filt === k) + '">' +
          (k === 'all' ? '' : '<i style="background:' + (ST[k === 'done' ? 'submitted' : k][1]) + '"></i>') + t + '<b>' + cnt[k] + '</b></button>').join('');
        const q = document.getElementById('q').value.toLowerCase(), cl = document.getElementById('cls').value;
        const list = rows.filter((r) => (filt === 'all' || grp(r) === filt) && (!q || r.student_name.toLowerCase().includes(q)) && (!cl || r.class_name === cl));
        document.getElementById('tb').innerHTML = list.map((r) => {
          const pct = r.total ? Math.round(r.answered * 100 / r.total) : 0, sid = escH(r.session_id || '');
          let acts = '';
          if (r.session_id) {
            acts += btn('chat', 'chat', 'Chat', sid);
            if (r.status === 'locked') acts += btn('unlock', 'unlock', 'Buka kunci', sid);
            if (r.status === 'active') acts += btn('extend', 'plus', 'Tambah 5 menit', sid) + btn('pause', 'pause', 'Jeda / lanjutkan', sid) + btn('submit', 'send', 'Kumpulkan paksa', sid);
            acts += btn('reset', 'reset', 'Reset (ulang dari awal)', sid, ' del');
          }
          return '<div class="lvrow"><span class="nm"><b>' + escH(r.student_name) + '</b><span>' + escH(r.class_name || '-') + ' · ' + escH(r.username) + (r.status === 'active' ? ' · ' + ago(r.last_seen_at) : '') + '</span></span>' +
            '<span class="pg">' + (r.session_id ? r.answered + '/' + r.total + ' soal<i><u style="width:' + pct + '%"></u></i>' : '') + '</span>' +
            '<span class="st"><span class="pill ' + escH(r.status) + '">' + ST[r.status][0] + '</span>' + (r.violation_count ? '<span class="vio">⚠ ' + r.violation_count + ' pelanggaran</span>' : '') +
            (r.unlock_code ? '<span class="code" title="Kode buka">' + escH(r.unlock_code) + '</span>' : '') + '</span>' +
            '<span class="sc">' + (r.final_score != null ? Math.round(r.final_score * 10) / 10 : '') + '</span>' +
            '<span class="acts">' + acts + '</span></div>';
        }).join('') || '<p class="muted" style="padding:12px">Tidak ada siswa.</p>';
      }
      async function tick() {
        try {
          const r = await fetch('/api/exams/' + EID + '/live', { credentials: 'same-origin' });
          if (!r.ok) throw new Error(r.status);
          const d = await r.json(); rows = d.rows;
          document.getElementById('t').textContent = 'Diperbarui ' + new Date().toLocaleTimeString('id-ID') + ' · batas pelanggaran ' + d.limit + 'x';
          const tk = document.getElementById('tok'); tk.hidden = !d.token;
          if (d.token) { document.getElementById('tokV').textContent = d.token; tokLeft = d.tokenIn; }
          const sel = document.getElementById('cls'), have = [...sel.options].map((o) => o.value);
          [...new Set(rows.map((x) => x.class_name).filter(Boolean))].forEach((n) => { if (!have.includes(n)) sel.add(new Option(n, n)); });
          draw();
        } catch (e) { document.getElementById('t').textContent = 'Gagal memuat, mencoba lagi…'; }
      }
      setInterval(() => { if (tokLeft > 0) { tokLeft--; document.getElementById('tokT').textContent = 'berganti dalam ' + Math.floor(tokLeft / 60) + ':' + String(tokLeft % 60).padStart(2, '0'); if (tokLeft === 0) tick(); } }, 1000);
      document.getElementById('chips').addEventListener('click', (e) => { const b = e.target.closest('[data-f]'); if (b) { filt = b.dataset.f; draw(); } });
      document.getElementById('q').addEventListener('input', draw);
      document.getElementById('cls').addEventListener('change', draw);
      const post = async (url, body) => { const r = await fetch(url, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
        const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'Gagal.'); return j; };
      document.addEventListener('click', async (ev) => {
        const b = ev.target.closest('[data-act]'); if (!b) return;
        const sid = b.dataset.sid, act = b.dataset.act, name = b.closest('.lvrow')?.querySelector('b')?.textContent || '';
        try {
          if (act === 'chat') return openChat(sid, name);
          if (act === 'extend') { await post('/api/sessions/' + sid + '/extend', { minutes: 5 }); toast('Waktu ' + name + ' ditambah 5 menit.', 'ok'); }
          if (act === 'pause') { try { await post('/api/sessions/' + sid + '/pause'); toast(name + ' dijeda.'); } catch (_) { await post('/api/sessions/' + sid + '/resume'); toast(name + ' dilanjutkan.', 'ok'); } }
          if (act === 'unlock') { if (!(await ask('Buka kunci ujian ' + name + '? Hitungan pelanggaran mulai dari 0.', 'Buka kunci'))) return; await post('/api/sessions/' + sid + '/unlock'); toast('Kunci dibuka.', 'ok'); }
          if (act === 'submit') { if (!(await ask('Kumpulkan paksa jawaban ' + name + ' sekarang?', 'Kumpulkan'))) return; await post('/api/sessions/' + sid + '/force-submit'); toast('Jawaban dikumpulkan.', 'ok'); }
          if (act === 'reset') { if (!(await ask('Reset ujian ' + name + '? Semua jawabannya dihapus dan siswa mengulang dari awal.', 'Ya, reset'))) return; await post('/api/sessions/' + sid + '/reset'); toast('Ujian ' + name + ' direset.', 'ok'); }
          tick();
        } catch (x) { toast(x.message, 'err'); }
      });
      tick(); setInterval(() => { if (document.visibilityState === "visible") tick(); }, ${pollMs});

      // Chat
      const chatDlg = document.getElementById('chatDlg'), chatBox2 = document.getElementById('chatBox2'), chatInput2 = document.getElementById('chatInput2');
      let activeSid = null;
      document.getElementById('chatCloseDlg').onclick = () => chatDlg.close();
      async function openChat(sid, name) { activeSid = sid; document.getElementById('chatTitle').textContent = 'Chat · ' + name; await loadChat(); chatDlg.showModal(); }
      async function loadChat() {
        if (!activeSid) return;
        const r = await fetch('/api/sessions/' + activeSid + '/messages', { credentials: 'same-origin' }); if (!r.ok) return;
        const msgs = await r.json();
        chatBox2.innerHTML = msgs.map((m) => { const me = m.from_role === 'staff';
          return '<div style="text-align:' + (me ? 'right' : 'left') + ';margin:4px 2px"><span style="display:inline-block;padding:6px 12px;border-radius:12px;max-width:80%;background:' + (me ? 'var(--brand)' : 'var(--paper)') + ';color:' + (me ? 'var(--brand-ink)' : 'var(--fg)') + '">' + escH(m.content) + '</span></div>'; }).join('') || '<p class="muted">Belum ada pesan.</p>';
        chatBox2.scrollTop = chatBox2.scrollHeight;
      }
      document.getElementById('chatForm2').addEventListener('submit', async (e) => {
        e.preventDefault(); const content = chatInput2.value.trim(); if (!content || !activeSid) return;
        chatInput2.value = ''; await post('/api/sessions/' + activeSid + '/messages', { content }).catch((x) => toast(x.message, 'err')); await loadChat();
      });
      async function pollChats() {
        try {
          const r = await fetch('/api/exams/' + EID + '/chats', { credentials: 'same-origin' }); if (!r.ok) return;
          const d = await r.json(), el = document.getElementById('chats');
          el.innerHTML = d.length ? d.map((c) => '<div class="lrow" style="cursor:pointer" data-act="chat" data-sid="' + escH(c.session_id) + '"><span class="lt"><b>' + escH(c.student_name) + '</b><span>' + escH(c.last_msg || '') + '</span></span></div>').join('') : '<p class="muted">Belum ada chat.</p>';
          if (activeSid && chatDlg.open) await loadChat();
        } catch (_) {}
      }
      pollChats(); setInterval(() => { if (document.visibilityState === "visible") pollChats(); }, ${chatMs});
    </script>
  `, { role: sess.role }));
});

pages.get("/app/categories", async (c) => {
  const sess = await requireStaff(c.req.header("Cookie"), c.env.SESSION_SECRET, c.env);
  if (!sess) return c.redirect("/");
  const sql = connectDb(c.env);
  const cats = await withTenant(sql, { schoolId: sess.sid, role: sess.role, userId: sess.uid }, (tx) =>
    tx`select c.id, c.name,
              (select count(*) from questions q where q.category_id = c.id) as qc
       from categories c order by c.name`,
  );
  type C = { id: string; name: string; qc: string };
  const list = (cats as unknown as C[]).map((cl) => `<tr>
    <td>${esc(cl.name)}</td><td>${cl.qc}</td>
    <td style="text-align:right"><button class="danger" data-del="${esc(cl.id)}">Hapus</button></td>
  </tr>`).join("") || `<tr><td colspan="3" class="muted">Belum ada kategori.</td></tr>`;
  return c.html(base("Kategori soal", `
    <div class="card">
      <h1>Kategori soal</h1>
      <p class="sub"><a href="/app/questions">Bank soal</a></p>
      <form id="fc">
        <label>Nama kategori</label>
        <input name="name" required placeholder="Matematika / Bahasa Indonesia / ...">
        <div class="row"><button class="primary" type="submit">Tambah</button></div>
        <p class="err" id="err" hidden></p>
      </form>
    </div>
    <div class="card">
      <table><thead><tr><th>Nama</th><th>Soal</th><th></th></tr></thead>
        <tbody id="tb">${list}</tbody></table>
    </div>
    <script>
      document.getElementById('fc').addEventListener('submit', async (e) => {
        e.preventDefault();
        const err = document.getElementById('err'); err.hidden = true;
        const d = Object.fromEntries(new FormData(e.target));
        const r = await fetch('/api/categories', { method: 'POST', credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) });
        if (r.ok) softReload();
        else { const j = await r.json().catch(() => ({})); err.textContent = j.error || 'HTTP ' + r.status; err.hidden = false; }
      });
      document.getElementById('tb').addEventListener('click', async (e) => {
        const id = e.target.dataset.del; if (!id) return;
        if (!(await ask('Hapus kategori? Soal yang pakai kategori ini akan jadi tanpa kategori.'))) return;
        const r = await fetch('/api/categories/' + id, { method: 'DELETE', credentials: 'same-origin' });
        if (r.ok) softReload(); else alert('Gagal: ' + r.status);
      });
    </script>
  `, { role: sess.role }));
});

// Penilaian manual untuk soal uraian dalam satu sesi.
pages.get("/app/sessions/:sid/grade", async (c) => {
  const sess = await requireStaff(c.req.header("Cookie"), c.env.SESSION_SECRET, c.env);
  if (!sess) return c.redirect("/");
  const sessionId = c.req.param("sid");
  const sql = connectDb(c.env);
  const data = await withTenant(sql, { schoolId: sess.sid, role: sess.role, userId: sess.uid }, async (tx) => {
    const info = await tx`
      select es.id, es.exam_id, e.title, st.name as student_name, c.name as class_name
      from exam_sessions es join exams e on e.id = es.exam_id
      join students st on st.id = es.student_id
      left join classes c on c.id = st.class_id
      where es.id = ${sessionId}`;
    if (info.length === 0) return null;
    const rows = await tx`
      select q.id, q.type, q.content, q.points, k.rubric, a.answer
      from exam_questions eq
      join questions q on q.id = eq.question_id
      left join question_keys k on k.question_id = q.id
      left join answers a on a.session_id = ${sessionId} and a.question_id = q.id
      where eq.exam_id = (select exam_id from exam_sessions where id = ${sessionId})
        and q.type in ('uraian','simulasi') order by eq.position`;
    return { info: info[0], rows };
  });
  if (!data) return c.notFound();
  const info = data.info as { exam_id: string; title: string; student_name: string; class_name: string | null };
  type R = { id: string; content: { text: string }; points: string; rubric: string | null; answer: { text?: string; manual_score?: number } | null };
  const rows = data.rows as unknown as R[];
  const items = rows.map((r) => `
    <div class="card">
      <p class="muted">Soal (${r.points} poin)</p>
      <p>${esc(r.content.text)}</p>
      ${r.rubric ? `<p class="muted"><b>Rubrik:</b> ${esc(r.rubric)}</p>` : ""}
      <p class="muted">Jawaban siswa:</p>
      <blockquote style="margin:4px 0; padding:10px; border-left:3px solid var(--bd); background:var(--bg)">${esc(r.answer?.text ?? "(kosong)")}</blockquote>
      <label>Nilai (0 – ${r.points})</label>
      <input class="score" data-qid="${esc(r.id)}" data-max="${r.points}" type="number" min="0" max="${r.points}" step="0.5" value="${r.answer?.manual_score ?? ""}">
    </div>`).join("");
  return c.html(base("Nilai uraian", `
    <div class="card">
      <h1>Nilai uraian — ${esc(info.student_name)}</h1>
      <p class="sub">Ujian: ${esc(info.title)} · Kelas: ${esc(info.class_name ?? "-")} · <a href="/app/exams/${esc(info.exam_id)}">Kembali</a></p>
    </div>
    ${items || `<div class="card"><p class="muted">Tidak ada soal uraian di ujian ini.</p></div>`}
    <div class="card">
      <div class="row">
        <button class="primary" id="save">Simpan nilai</button>
      </div>
      <p class="err" id="err" hidden></p>
    </div>
    <script>
      document.getElementById('save').addEventListener('click', async () => {
        const err = document.getElementById('err'); err.hidden = true;
        const inputs = [...document.querySelectorAll('input.score')];
        const scores = [];
        for (const i of inputs) {
          const v = i.value.trim(); if (v === '') continue;
          const n = +v, max = +i.dataset.max;
          if (!(n >= 0 && n <= max)) { err.textContent = 'Nilai di luar jangkauan (0–'+max+').'; err.hidden = false; return; }
          scores.push({ question_id: i.dataset.qid, score: n });
        }
        const r = await fetch('/api/sessions/${esc(sessionId)}/manual-score', {
          method: 'POST', credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ scores }),
        });
        const j = await r.json().catch(() => ({}));
        if (r.ok) { alert('Tersimpan. Nilai akhir: ' + (j.final ?? '-')); location.href = '/app/exams/${esc(info.exam_id)}'; }
        else { err.textContent = j.error || 'HTTP ' + r.status; err.hidden = false; }
      });
    </script>
  `, { role: sess.role }));
});

pages.get("/app/questions", async (c) => {
  const sess = await requireStaff(c.req.header("Cookie"), c.env.SESSION_SECRET, c.env);
  if (!sess) return c.redirect("/");
  const sql = connectDb(c.env);
  const [qs, cats] = await withTenant(sql, { schoolId: sess.sid, role: sess.role, userId: sess.uid }, async (tx) => Promise.all([
    tx`select q.id, q.type, q.content - 'image' - 'audio' - 'html' - 'option_images' as content,
                    q.content ? 'image' as has_image, q.content ? 'option_images' as has_opt_img,
                    q.points, q.category_id, k.answer_key
             from questions q left join question_keys k on k.question_id = q.id
             order by q.created_at desc limit 5000`,
    tx`select id, name from categories order by name`,
  ]));
  const data = JSON.stringify({ qs, cats, canDelete: sess.role !== "proctor" }).replace(/</g, "\\u003c");
  return c.html(base("Bank soal", `
    <div class="page-head">
      <div><h1>Bank soal</h1><p id="qsum">Semua soal sekolah Anda. Pakai ulang di ujian mana pun.</p></div>
    </div>
    <div class="howbank">
      <ol><li><b>Kumpulkan soal di sini</b>, dikelompokkan per kategori (mis. IPA Kelas 7).</li>
        <li><b>Buat ujian</b>, lalu pilih kategori atau soal dari bank ini.</li>
        <li>Siswa mengerjakan, <b>nilai keluar otomatis</b>.</li></ol>
    </div>
    <div class="bankact">
      <button type="button" class="primary" id="btnNew">${icon("M4 20h4L19 9l-4-4L4 16zM14 6l4 4")}Tulis soal</button>
      <button type="button" id="btnUp">${icon("M12 16V4M7 9l5-5 5 5M5 20h14")}Upload Word/PDF</button>
      <a class="btn ai" href="${AI_SOAL}" target="_blank" rel="noopener">${icon("m18 16 4-4-4-4M6 8l-4 4 4 4M14.5 4l-5 16")}Buat soal dengan AI</a>
    </div>
    <div class="tabs" role="tablist">
      <button type="button" role="tab" data-tab="mine" aria-selected="true">Soal saya <b id="nMine"></b></button>
      <button type="button" role="tab" data-tab="pub" aria-selected="false">Soal publik</button>
    </div>
    <section id="tabMine">
      <div class="qbar">
        <input type="search" id="fq" placeholder="Cari soal…" aria-label="Cari soal">
        <select id="ft" aria-label="Tipe"><option value="">Semua tipe</option></select>
      </div>
      <div class="crumb" id="crumb" hidden><button type="button" id="back">‹ Semua kategori</button><b id="crumbName"></b>
        <span class="acts" id="catActs"><button type="button" class="ibtn" id="catRen" title="Ubah nama kategori" aria-label="Ubah nama kategori">${ICON_EDIT}</button><button type="button" id="catMove" class="mvbtn">Pindahkan soal</button>${sess.role !== "proctor" ? `<button type="button" id="catPts" class="mvbtn">Atur poin</button><button type="button" id="catDelQ" class="mvbtn danger">Hapus semua soal</button>` : ""}<button type="button" class="ibtn del" id="catDel" title="Hapus kategori" aria-label="Hapus kategori">${ICON_DEL}</button></span></div>
      <div id="qlist"></div>
      <div class="pickbar" id="pickBar" hidden><b id="pickN"></b><button type="button" id="pickAll">Pilih semua yang tampil</button><button type="button" id="pickNone">Batal</button><button type="button" id="pickMove">Pindahkan</button><button type="button" class="primary dg" id="pickDel" style="background:var(--danger);border-color:var(--danger)">Hapus terpilih</button></div>
    </section>
    <section id="tabPub" hidden>
      <div class="pubhead"><p class="muted" style="margin:0">Kumpulan soal yang dibagikan sekolah lain. Simpan ke bank Anda, lalu edit sesukanya.</p>
        <button type="button" id="btnShare">Bagikan soal saya</button></div>
      <div id="publist"><p class="muted">Memuat…</p></div>
    </section>
    <dialog id="sh" class="sheet" aria-labelledby="shTitle">
      <form id="shf" method="dialog" style="display:flex;flex-direction:column;min-height:0;flex:1">
        <div class="sheet-head"><h2 id="shTitle">Bagikan ke publik</h2><button type="button" class="x" id="shX" aria-label="Tutup">✕</button></div>
        <div class="sheet-body">
          <p class="hint">Sekolah lain bisa melihat dan menyimpan salinan soal ini, termasuk kuncinya. Soal yang sedang dipakai ujian terbuka tidak bisa dibagikan.</p>
          <label for="shT">Judul</label><input id="shT" required maxlength="80" placeholder="mis. Matematika Kelas 7 Bab Pecahan">
          <label for="shC">Soal yang dibagikan</label><select id="shC"><option value="">Semua soal saya</option></select>
          <label for="shD">Keterangan <span class="muted">(opsional)</span></label><input id="shD" maxlength="200">
        </div>
        <div class="sheet-foot"><button type="button" id="shCancel">Batal</button><span class="spacer"></span><button class="primary" type="submit">Bagikan</button></div>
      </form>
    </dialog>
    <dialog id="pv" class="sheet" aria-labelledby="pvTitle">
      <div class="sheet-head"><h2 id="pvTitle">Isi bank</h2><button type="button" class="x" id="pvX" aria-label="Tutup">✕</button></div>
      <div class="sheet-body" id="pvBody"></div>
    </dialog>

    <dialog id="ed" class="sheet" aria-labelledby="edTitle">
      <form id="ef" method="dialog">
        <div class="sheet-head"><h2 id="edTitle">Tulis soal</h2><button type="button" class="x" id="edX" aria-label="Tutup">✕</button></div>
        <div class="sheet-body">
          <p class="err" id="edWarn" hidden></p>
          <label>Tipe soal</label>
          <div class="seg" id="seg"></div>
          <div class="qlab"><label for="eText">Pertanyaan</label>
            <div class="fmtbar" role="toolbar" aria-label="Format teks"><button type="button" data-w="**" title="Tebal (Ctrl+B)"><b>B</b></button><button type="button" data-w="*" title="Miring (Ctrl+I)"><i>I</i></button><button type="button" data-w="__" title="Garis bawah (Ctrl+U)"><u>U</u></button></div></div>
          <textarea id="eText" dir="auto" rows="4" placeholder="Tulis pertanyaan. Rumus matematika ditulis di antara tanda $, mis. $\\frac{1}{2}$"></textarea>
          <div class="qprev" id="eTextPrev" hidden><span>Tampilan untuk siswa:</span><div></div></div>
          <div class="imgrow">
            <label class="btn" style="margin:0">Tambah gambar<input type="file" id="eImg" accept="image/*" hidden></label>
            <img id="eImgPrev" alt="" hidden><button type="button" class="danger" id="eImgDel" hidden>Hapus gambar</button>
          </div>
          <div id="eAfterBox" hidden>
            <label for="eTextAfter">Kalimat soal setelah gambar <span class="muted">(opsional)</span></label>
            <textarea id="eTextAfter" dir="auto" rows="2" placeholder="mis. Diagram/grafik di atas adalah jenis …"></textarea>
          </div>
          <div id="eBody"></div>
          <div class="grid" style="margin-top:4px">
            <div><label for="ePts">Poin</label><input id="ePts" type="number" min="0" step="0.5" value="1"></div>
            <div><label for="eCat">Kategori / mapel</label><input id="eCat" list="catList" placeholder="mis. Matematika"><datalist id="catList"></datalist></div>
          </div>
        </div>
        <div class="sheet-foot"><button type="button" id="edCancel">Batal</button><span class="spacer"></span><button type="submit" id="edNext" title="Simpan, lalu langsung tulis soal berikutnya">Simpan &amp; soal berikutnya</button><button type="submit" class="primary" id="edSave">Simpan soal</button></div>
      </form>
    </dialog>

    <dialog id="up" class="sheet" aria-labelledby="upTitle">
      <div class="sheet-head"><h2 id="upTitle">Upload soal</h2><button type="button" class="x" id="upX" aria-label="Tutup">✕</button></div>
      <div class="sheet-body">
        <div id="upDoc">
          <p class="hint" style="margin-top:10px">Unggah naskah soal yang biasa Anda ketik. Tulis dengan pola seperti ini:</p>
          <pre class="sample">1. Ibu kota Indonesia adalah …
A. Bandung
B. Jakarta
C. Surabaya
D. Medan
Jawaban: B

2. Jelaskan proses fotosintesis.</pre>
          <ul class="howto">
            <li>Soal bernomor, pilihan diawali A–E. Pilihan boleh sebaris: <i>A. 3 B. 4 C. 5</i>.</li>
            <li>Poin (opsional): tulis <b>Poin: 5</b> di bawah soal. Tanpa baris ini, poin = 1.</li>
            <li>Kunci: tulis <b>Jawaban: B</b> di bawah soal, atau kumpulkan di akhir: <b>Kunci Jawaban: 1. B 2. C …</b></li>
            <li>Dua huruf atau lebih (A, C) jadi PG kompleks. Benar/Salah, teks isian, dan soal tanpa pilihan (uraian) juga dikenali.</li>
            <li>Soal Bahasa Arab: pilihan boleh <b>أ ب ج د</b> dan kunci <b>الجواب: ب</b>.</li>
            <li>Tabel kategori: tiap pernyataan diakhiri <b>(B)</b>/<b>(S)</b> atau <b>(Sesuai)</b>/<b>(Tidak Sesuai)</b>. Menjodohkan: tulis <b>Kiri -&gt; Kanan</b> per baris.</li>
            <li>Gambar dan rumus di dokumen belum ikut terbaca. Tambahkan lewat tombol Edit setelah disimpan.</li>
          </ul>
          <div class="tplb">
            <p class="tplh"><b>1. Unduh template sesuai kebutuhan</b><span>Centang tipe soal, isi jumlahnya, lalu unduh. Satu file Word berisi nomor soal berurutan; soal pertama tiap tipe sudah berisi contoh.</span></p>
            <div class="tplg" id="tplW">
              ${([["pg", "Pilihan ganda", 20, 1], ["pgk", "PG kompleks", 0, 2], ["bs", "Benar / Salah", 0, 1], ["bst", "Tabel kategori", 0, 2], ["mj", "Menjodohkan", 0, 2], ["isian", "Isian singkat", 5, 2], ["uraian", "Uraian", 5, 5], ["ar", "PG Bahasa Arab", 0, 1]] as Array<[string, string, number, number]>)
                .map(([k, t, n, pt]) => `<label class="tplr"><input type="checkbox" data-k="${k}"${n ? " checked" : ""}><span>${t}</span><input type="number" min="1" max="100" value="${n || 5}" data-n="${k}" aria-label="Jumlah soal ${t}"><small>soal</small><input type="number" min="0" max="100" step="0.5" value="${pt}" data-p="${k}" aria-label="Poin per soal ${t}"><small>poin</small></label>`).join("")}
            </div>
            <div class="row" style="margin:8px 0 0;align-items:center"><button type="button" class="primary" id="tplGo">⬇ Unduh template</button></div>
            <p class="tplh" style="margin-top:14px"><b>2. Isi soal di Word</b><span>Ganti teks contoh dengan soal Anda. Tulis kunci di baris <b>Jawaban:</b> di bawah setiap soal.</span></p>
            <p class="tplh"><b>3. Upload file-nya di sini</b><span>Soal dibaca otomatis. Periksa daftar yang muncul, pilih kategori, lalu Simpan.</span></p>
          </div>
          <label class="btn primary" style="margin:12px 0 0">Pilih file Word atau PDF<input type="file" id="upDocFile" accept=".docx,.pdf" hidden></label>
        </div>
        <div id="upPrev"></div>
        <div id="upCatBox" hidden style="margin-top:14px"><label for="upCat">Simpan ke kategori</label><input id="upCat" list="catList" placeholder="mis. IPAS Kelas 6 (kosongkan = Tanpa kategori)"></div>
      </div>
      <div class="sheet-foot"><button type="button" id="upCancel">Batal</button><span class="spacer"></span><button type="button" class="primary" id="upGo" disabled>Simpan soal</button></div>
    </dialog>

    <style>
      .srow { display:flex; gap: 6px; align-items:center; margin-bottom: 6px; } .srow input { flex: 1; } .srow .seg { flex: 0 0 auto; display:flex; gap: 4px; }
      .srow .seg button { min-height: 40px; min-width: 40px; padding: 0 10px; } .srow .seg button[aria-pressed="true"][data-b="0"] { background: #16A34A; border-color: #16A34A; color: #fff; }
      .srow .seg button[aria-pressed="true"][data-b="1"] { background: #DC2626; border-color: #DC2626; color: #fff; } .srow .rm { min-height: 40px; min-width: 40px; padding: 0; }
      #catActs { margin-left: auto; display:flex; gap: 6px; align-items:center; flex-wrap: wrap; }
      @media (max-width: 640px) { #catActs { margin-left: 0; width: 100%; justify-content: flex-start; } } .mvbtn { min-height: 38px; padding: 6px 12px; font-size: 13.5px; }
      .tplb { margin: 12px 0 0; padding: 14px; border: 1px solid var(--line); border-radius: 14px; background: var(--bg); }
      .tplh { margin: 0 0 8px; } .tplh > b { display:block; font-size: 14.5px; } .tplh span { color: var(--mut); font-size: 13.5px; }
      .tplg { display:grid; gap: 6px; margin: 6px 0 4px; }
      .tplg .tplr { display:grid !important; grid-template-columns: 22px minmax(0,1fr) 60px auto 56px auto; gap: 6px; align-items:center; font-size: 14px; margin: 0; padding: 4px 8px; border-radius: 10px; background: var(--surface); border: 1px solid var(--line); }
      .tplr input[type=checkbox] { width: 20px; height: 20px; } .tplr input[type=number] { width: 100%; min-width: 0; min-height: 36px; padding: 4px 6px; text-align: center; } .tplr small { color: var(--mut); font-size: 12.5px; }
      .tplr:has(input[type=checkbox]:not(:checked)) { opacity: .6; }
      @media (max-width: 480px) { .tplg .tplr { grid-template-columns: 22px minmax(0,1fr) 56px auto; } .tplr input[data-p], .tplr input[data-p] + small { display:none; } }
      .howbank { background: var(--soft); border-radius: 16px; padding: 12px 16px; margin-bottom: 12px; font-size: 14px; }
      .howbank ol { margin: 0; padding-left: 20px; } .howbank li { margin: 3px 0; }
      .bankact { display:grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 14px; }
      .bankact > * { min-height: 48px; gap: 8px; white-space: normal; text-align:center; line-height: 1.2; }
      .bankact svg { width: 18px; height: 18px; flex: 0 0 auto; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
      .bankact .ai { background: linear-gradient(135deg, #A855F7, #EC4899); color: #fff; border-color: transparent; }
      main .bankact a.ai { color: #fff; text-decoration: none; }
      @media (max-width: 480px) { .bankact { grid-template-columns: 1fr 1fr; } .bankact .ai { grid-column: 1 / -1; } }
      .tabs { display:flex; gap: 4px; padding: 4px; background: var(--surface); border: 1px solid var(--line); border-radius: 14px; margin-bottom: 14px; }
      .tabs button { flex: 1; border: none; box-shadow: none; background: transparent; border-radius: 10px; min-height: 42px; color: var(--mut); }
      .tabs button[aria-selected="true"] { background: var(--soft); color: var(--brand); }
      .tabs b { font-weight: 700; opacity: .8; }
      .chips { display:flex; gap: 6px; overflow-x: auto; padding-bottom: 4px; margin-bottom: 10px; scrollbar-width: none; }
      .chips::-webkit-scrollbar { display:none; }
      .chips button { flex: 0 0 auto; min-height: 38px; padding: 6px 14px; border-radius: 999px; font-size: 13.5px; }
      .chips button[aria-pressed="true"] { background: var(--brand); border-color: var(--brand); color: var(--brand-ink); }
      .chips .add { border-style: dashed; color: var(--brand); }
      .qbar { display:grid; grid-template-columns: minmax(0, 1fr) 170px; gap: 8px; margin-bottom: 14px; }
      .qbar > * { min-width: 0; }
      @media (max-width: 480px) { .qbar { grid-template-columns: minmax(0, 1fr) 130px; } }
      .qc, .qc p, .qc li span { overflow-wrap: anywhere; }
      .qc .katex-display { overflow-x: auto; overflow-y: hidden; }
      h3.sec { margin: 6px 0 8px; font-size: 16px; }
      .crumb { display:flex; align-items:center; gap: 10px; margin: 0 0 12px; }
      .crumb button { min-height: 38px; padding: 6px 12px; font-size: 13.5px; border-radius: 999px; }
      .crumb b { font-size: 16px; }
      .pubhead { display:flex; gap: 12px; align-items:center; justify-content:space-between; flex-wrap: wrap; margin-bottom: 12px; }
      .pb { display:flex; gap: 14px; align-items:center; flex-wrap: wrap; }
      .pb .pt { flex: 1 1 220px; min-width: 0; } .pb .pt > b, .pb .pt > span { display:block; } .pb .pt span { color: var(--mut); font-size: 13.5px; }
      .pb .row { margin: 0; }
      .qc { background: var(--surface); border: 1px solid var(--line); border-radius: 16px; padding: 16px 18px; margin-bottom: 10px; box-shadow: var(--shadow); }
      .ptot { color: var(--brand); }
      .qc.on { border-color: var(--brand); box-shadow: 0 0 0 2px color-mix(in srgb, var(--brand) 25%, transparent); }
      .qpk { width: 20px; height: 20px; }
      .pickbar { position: sticky; bottom: 76px; z-index: 30; display:flex; gap: 8px; align-items:center; flex-wrap: wrap; background: var(--surface); border: 1px solid var(--line); border-radius: 16px; padding: 10px 12px; box-shadow: 0 10px 30px rgba(15,23,42,.18); margin-top: 12px; }
      .pickbar b { flex: 1; } .pickbar button { min-height: 40px; }
      @media (min-width: 901px) { .pickbar { bottom: 16px; } }
      .qc-top { display:flex; gap: 8px; align-items:center; flex-wrap: wrap; margin-bottom: 8px; }
      .qc-top .sp { flex: 1; }
      .qc-top button { min-height: 36px; padding: 4px 12px; font-size: 13px; }
      .qc p { margin: 0 0 8px; }
      .qc ul { list-style:none; padding: 0; margin: 0; display:grid; gap: 4px; }
      .qc li { font-size: 14px; color: var(--mut); display:flex; gap: 8px; }
      .qc li b { width: 20px; flex: 0 0 auto; }
      .qc li.ok { color: var(--ok); font-weight: 600; }
      .tpill { font-size: 12px; font-weight: 700; padding: 3px 9px; border-radius: 999px; background: var(--soft); color: var(--brand); }
      .empty-q { text-align:center; padding: 40px 16px; color: var(--mut); background: var(--surface); border: 1.5px dashed var(--line); border-radius: 18px; }
      .seg { display:flex; flex-wrap: wrap; gap: 6px; }
      .seg button { min-height: 38px; padding: 6px 12px; font-size: 13.5px; border-radius: 999px; }
      .seg button[aria-pressed="true"] { background: var(--brand); border-color: var(--brand); color: var(--brand-ink); }
      .imgrow { display:flex; gap: 10px; align-items:center; margin-top: 8px; flex-wrap: wrap; }
      .imgrow img { max-height: 80px; border-radius: 10px; border: 1px solid var(--line); }
      .qc .qthumb { display:block; max-width: 260px; max-height: 160px; margin: 4px 0 8px; border-radius: 8px; border: 1px solid var(--line); background:#fff; }
      .qc .othumb { display:block; max-width: 140px; max-height: 90px; margin-top: 4px; border-radius: 6px; border: 1px solid var(--line); background:#fff; }
      /* Arah teks editor ditentukan dari seluruh isi, bukan per baris: "1) رُسُلٌ" di soal berbahasa Indonesia tetap bernomor di kiri. */
      #eText, #eTextAfter { unicode-bidi: isolate; }
      .qlab { display:flex; align-items:flex-end; justify-content:space-between; gap: 8px; }
      .fmtbar { display:flex; gap: 4px; margin-bottom: 4px; }
      .qprev { margin-top: 6px; padding: 8px 12px; border: 1px dashed var(--line); border-radius: 10px; background: var(--surface); }
      .qprev > span { display:block; font-size: 12px; color: var(--mut); margin-bottom: 2px; } .qprev > div { unicode-bidi: plaintext; }
      .fmtbar button { min-height: 34px; min-width: 38px; padding: 0 10px; font-size: 15px; }
      .orow { display:grid; grid-template-columns: 40px 1fr 40px 40px; gap: 8px; align-items:center; margin: 8px 0; }
      .orow .oib { width: 40px; height: 40px; display:grid; place-items:center; border-radius: 10px; border: 1px solid var(--line); cursor:pointer; margin:0; background: var(--surface); color: var(--mut); }
      .orow .oiw { grid-column: 2 / -1; display:flex; align-items:center; gap: 10px; flex-wrap: wrap; }
      .orow .oiw[hidden] { display:none; }
      .orow .oip { max-width: 180px; max-height: 120px; border-radius: 8px; border: 1px solid var(--line); background:#fff; }
      .orow .mark { width: 40px; height: 40px; border-radius: 50%; border: 2px solid var(--line); display:grid; place-items:center; font-weight: 800; cursor:pointer; background: var(--surface); padding: 0; min-height: 0; }
      .orow .mark[aria-pressed="true"] { background: var(--ok); border-color: var(--ok); color: #fff; }
      .orow.pgk .mark { border-radius: 10px; }
      .orow .rm, .mrow .rm { min-height: 40px; padding: 0; border: none; box-shadow: none; color: var(--mut); }
      .mrow { display:grid; grid-template-columns: 1fr 24px 1fr 40px; gap: 8px; align-items:center; margin: 8px 0; }
      .hint { font-size: 13px; color: var(--mut); margin: 4px 0 0; }
      .sample { background: var(--paper); border: 1px solid var(--line); border-radius: 12px; padding: 12px 14px; font: 13px/1.5 ui-monospace, Menlo, monospace; white-space: pre-wrap; margin: 6px 0; }
      .howto { padding-left: 20px; color: var(--mut); font-size: 14px; } .howto li { margin: 6px 0; }
      .uprev { max-height: 300px; overflow: auto; border: 1px solid var(--line); border-radius: 12px; margin-top: 14px; }
      .uprev table { margin: 0; font-size: 13px; } .uprev td.bad { color: var(--danger); }
    </style>
    <script>
      const D = ${data};
      const TYPES = [['pg','Pilihan ganda'],['pgk_centang','PG kompleks'],['benar_salah','Benar / Salah'],['pgk_kategori','Tabel kategori (B/S, Sesuai/Tidak)'],['isian','Isian singkat'],['uraian','Uraian'],['menjodohkan','Menjodohkan']];
      const TL = Object.fromEntries(TYPES.concat([['simulasi','Simulasi'],['dinamis_hitung','Hitung dinamis']]));
      const CAT = Object.fromEntries(D.cats.map((c) => [c.id, c.name]));
      const L = 'ABCDEF';
      const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (ch) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
      const $ = (id) => document.getElementById(id);
      const math = (el) => { if (window.renderMathInElement) renderMathInElement(el, { delimiters: [{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}], throwOnError: false }); };
      TYPES.forEach(([k, v]) => $('ft').insertAdjacentHTML('beforeend', '<option value="' + k + '">' + v + '</option>'));
      D.cats.forEach((c) => $('catList').insertAdjacentHTML('beforeend', '<option value="' + esc(c.name) + '">'));
      // Tampilan awal "Soal saya": kartu per kategori. Ketuk kartu → daftar soalnya.
      // Kategori yang sedang dibuka disimpan di alamat (#k=…) supaya tetap terbuka setelah simpan/muat ulang.
      let catSel = (location.hash.match(/k=([\\w-]+)/) || [])[1] || null;
      if (catSel && catSel !== '__none' && !D.cats.some((c) => c.id === catSel)) catSel = null;
      const CONTOH = [['contoh-ipa', 'Contoh IPA'], ['contoh-matematika', 'Contoh Matematika'], ['contoh-bahasa-indonesia', 'Contoh Bahasa Indonesia'], ['contoh-pancasila', 'Contoh Pendidikan Pancasila'], ['contoh-bahasa-arab', 'Contoh Bahasa Arab']];
      const HUES = [217, 160, 262, 340, 25, 190, 45, 290];
      const hue = (s) => HUES[[...String(s)].reduce((a, ch) => a + ch.charCodeAt(0), 0) % HUES.length];
      const typeSum = (qs) => { const m = {}; qs.forEach((q) => m[q.type] = (m[q.type] || 0) + 1);
        const e = Object.entries(m).sort((a, b) => b[1] - a[1]); return e.slice(0, 2).map(([t, n]) => (TL[t] || t) + ' ' + n).join(' · ') + (e.length > 2 ? ' · …' : ''); };
      function folderCard(id, name, qs) {
        const h = hue(name);
        return '<button type="button" class="folder" data-c="' + id + '" style="--h:' + h + '"><span class="fi">' + esc(name.trim().charAt(0).toUpperCase()) + '</span>' +
          '<span class="ft"><b>' + esc(name) + '</b><span>' + qs.length + ' soal' + (qs.length ? ' · ' + esc(typeSum(qs)) : '') + '</span></span><span class="chev">›</span></button>';
      }
      function folders() {
        const known = new Set(D.cats.map((c) => c.id));
        const none = D.qs.filter((q) => !q.category_id || !known.has(q.category_id));
        const have = new Set(D.cats.map((c) => c.name.toLowerCase()));
        const packs = CONTOH.filter(([, t]) => !have.has(t.toLowerCase()));
        return '<div class="folders">' + D.cats.map((c) => folderCard(c.id, c.name, D.qs.filter((q) => q.category_id === c.id))).join('') +
          (none.length ? folderCard('__none', 'Tanpa kategori', none) : '') +
          '<button type="button" class="folder add" id="addCat"><span class="fi">+</span><span class="ft"><b>Kategori baru</b><span>mis. Matematika Kelas 7</span></span></button></div>' +
          (packs.length ? '<h3 class="sec">Contoh soal siap pakai</h3><p class="hint" style="margin:-4px 0 10px">Tambahkan ke bank Anda, lalu edit sesuai kebutuhan.</p><div class="folders">' +
            packs.map(([slug, t]) => '<div class="folder pack" style="--h:' + hue(t) + '"><span class="fi">' + esc(t.replace('Contoh ', '').charAt(0)) + '</span><span class="ft"><b>' + esc(t) + '</b><span>Paket contoh</span></span><button type="button" class="primary" data-sample="' + slug + '">Tambahkan</button></div>').join('') + '</div>' : '');
      }
      $('qlist').addEventListener('click', async (e) => {
        const f = e.target.closest('.folder[data-c]');
        if (f) { catSel = f.dataset.c; draw(); window.scrollTo(0, 0); return; }
        if (e.target.closest('#addCat')) {
          const name = await askText('Nama kategori baru', 'mis. Matematika Kelas 7'); if (!name) return;
          try { catSel = await catId(name); draw(); toast('Kategori "' + name + '" dibuat.', 'ok'); } catch (x) { toast(x.message, 'err'); }
          return;
        }
        const sm = e.target.closest('[data-sample]');
        if (sm) {
          sm.disabled = true; sm.textContent = 'Menambahkan…';
          const r = await fetch('/api/public-banks/' + sm.dataset.sample + '/save', { method: 'POST', credentials: 'same-origin' });
          const j = await r.json().catch(() => ({}));
          if (!r.ok) { toast('Gagal: ' + (j.error || r.status), 'err'); sm.disabled = false; sm.textContent = 'Tambahkan'; return; }
          toast(j.ok + ' soal contoh ditambahkan ke "' + j.category + '".', 'ok'); softReload();
        }
      });
      $('crumb').addEventListener('click', (e) => { if (e.target.closest('#back')) { catSel = null; $('fq').value = ''; $('ft').value = ''; draw(); } });
      // Kelola kategori: ganti nama, pindahkan semua soalnya, hapus.
      const catApi = async (url, method, body) => { const r = await fetch(url, { method, credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
        const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'Gagal.'); return j; };
      $('catRen').onclick = async () => {
        const name = await askText('Nama baru kategori', 'mis. IPAS Kelas 6', CAT[catSel]); if (!name) return;
        try { await catApi('/api/categories/' + catSel, 'PATCH', { name }); toast('Nama kategori diganti.', 'ok'); softReload(); } catch (x) { toast(x.message, 'err'); }
      };
      $('catMove').onclick = async () => {
        const from = catSel === '__none' ? 'none' : catSel, nm = catSel === '__none' ? 'Tanpa kategori' : CAT[catSel];
        const to = await askText('Pindahkan semua soal "' + nm + '" ke kategori:', 'Ketik nama kategori tujuan (baru atau yang sudah ada)'); if (!to) return;
        try { const j = await catApi('/api/categories/' + from + '/move', 'POST', { to_name: to }); toast(j.moved + ' soal dipindah ke "' + to + '".', 'ok'); softReload(); } catch (x) { toast(x.message, 'err'); }
      };
      $('catDel').onclick = async () => {
        if (!(await ask('Hapus kategori "' + CAT[catSel] + '"? Soal di dalamnya tidak ikut terhapus, tapi pindah ke "Tanpa kategori".'))) return;
        try { await catApi('/api/categories/' + catSel, 'DELETE'); toast('Kategori dihapus.', 'ok'); catSel = null; history.replaceState(null, '', location.pathname); softReload(); } catch (x) { toast(x.message, 'err'); }
      };

      function keyView(q) {
        const k = q.answer_key || {}, o = q.content.options || [];
        // Gambar pilihan: dari isi soal (bank publik) atau dimuat terpisah (bank sendiri, daftar tidak membawa data gambar).
        const oimg = (j) => { const d = q.content.option_images && q.content.option_images[j]; const src = d ? d : q.has_opt_img ? '/api/questions/' + q.id + '/img?o=' + j : '';
          return src && /^(data:image[/]|[/]api[/])/.test(src) ? '<img class="othumb" loading="lazy" alt="" src="' + esc(src) + '" onerror="this.remove()">' : ''; };
        if (q.type === 'pg' || q.type === 'benar_salah') return '<ul>' + o.map((x, j) => '<li class="' + (k.index === j ? 'ok' : '') + '"><b>' + L[j] + '.</b><span>' + fmtText(x) + oimg(j) + '</span></li>').join('') + '</ul>';
        if (q.type === 'pgk_centang') return '<ul>' + o.map((x, j) => '<li class="' + ((k.correct || []).includes(j) ? 'ok' : '') + '"><b>' + L[j] + '.</b><span>' + fmtText(x) + oimg(j) + '</span></li>').join('') + '</ul>';
        if (q.type === 'isian') return '<ul><li class="ok"><b>✓</b><span>' + esc((k.accepted || []).join(' / ')) + '</span></li></ul>';
        if (q.type === 'pgk_kategori') return '<ul>' + (q.content.statements || []).map((x, j) => '<li class="ok"><b>' + esc(((q.content.cats || ['B', 'S'])[(k.values || [])[j] === 0 ? 0 : 1]) || '') + '</b><span>' + fmtText(x) + '</span></li>').join('') + '</ul>';
        if (q.type === 'menjodohkan') return '<ul>' + (k.pairs || []).map(([a, b]) => '<li><b>' + (a + 1) + '.</b><span>' + fmtText(q.content.left[a]) + ' → ' + fmtText(q.content.right[b]) + '</span></li>').join('') + '</ul>';
        if (q.type === 'uraian') return '<p class="hint">Dinilai manual oleh guru.</p>';
        return '';
      }
      function draw() {
        const t = $('fq').value.trim().toLowerCase(), ty = $('ft').value, ca = catSel;
        history.replaceState(null, '', location.pathname + location.search + (ca ? '#k=' + ca : ''));
        if (ca === null && !t && !ty) {
          $('crumb').hidden = true; $('qsum').textContent = D.qs.length + ' soal dalam ' + D.cats.length + ' kategori.';
          $('qlist').innerHTML = folders(); return;
        }
        const known = new Set(D.cats.map((c) => c.id));
        const inCat = (q) => !ca || (ca === '__none' ? !q.category_id || !known.has(q.category_id) : q.category_id === ca);
        $('crumb').hidden = false;
        $('crumbName').textContent = ca ? (ca === '__none' ? 'Tanpa kategori' : CAT[ca] || '') : 'Hasil pencarian';
        $('catActs').hidden = !ca; $('catRen').hidden = $('catDel').hidden = !ca || ca === '__none';
        const v = D.qs.filter((q) => (!ty || q.type === ty) && inCat(q) && (!t || (q.content.text || '').toLowerCase().includes(t)));
        const tot = Math.round(v.reduce((a, q) => a + (+q.points || 0), 0) * 100) / 100;
        $('qsum').innerHTML = (v.length !== D.qs.length ? v.length + ' dari ' + D.qs.length + ' soal tampil' : D.qs.length + ' soal') +
          ' · <b class="ptot">Total ' + String(tot).replace('.', ',') + ' poin</b>';
        $('qlist').innerHTML = v.length ? v.map((q) =>
          '<article class="qc' + (picked.has(q.id) ? ' on' : '') + '"><div class="qc-top">' + (D.canDelete ? '<input type="checkbox" class="qpk" data-pk="' + q.id + '" aria-label="Pilih soal"' + (picked.has(q.id) ? ' checked' : '') + '>' : '') + '<span class="tpill">' + esc(TL[q.type] || q.type) + '</span><span class="muted">' + String(+q.points).replace('.', ',') + ' poin' + (q.category_id && CAT[q.category_id] ? ' · ' + esc(CAT[q.category_id]) : '') + (q.has_image || q.has_opt_img ? ' · bergambar' : '') + '</span><span class="sp"></span>' +
          (TYPES.some(([k]) => k === q.type) ? '<button type="button" data-ed="' + q.id + '">Edit</button>' : '') +
          (D.canDelete ? '<button type="button" class="danger" data-del="' + q.id + '">Hapus</button>' : '') + '</div>' +
          '<p>' + fmtText(q.content.text || '(tanpa teks)') + '</p>' + (q.has_image ? '<img class="qthumb" loading="lazy" alt="Gambar soal" src="/api/questions/' + q.id + '/img">' : '') + (q.content.text_after ? '<p>' + fmtText(q.content.text_after) + '</p>' : '') + keyView(q) + '</article>').join('')
          : '<div class="empty-q">' + (D.qs.length ? 'Tidak ada soal yang cocok.' : '<b>Bank soal masih kosong.</b><br>Mulai dengan <b>+ Tulis soal</b> atau <b>Upload soal</b> (Word, PDF, Excel).') + '</div>';
        shown = v.map((q) => q.id); bar();
        math($('qlist'));
      }
      // ===== Pilih banyak soal lalu hapus sekaligus =====
      const picked = new Set(); let shown = [];
      function bar() {
        const b = $('pickBar'); if (!b) return;
        b.hidden = !picked.size; $('pickN').textContent = picked.size + ' soal dipilih';
      }
      $('qlist').addEventListener('change', (e) => {
        const c = e.target.closest('.qpk'); if (!c) return;
        c.checked ? picked.add(c.dataset.pk) : picked.delete(c.dataset.pk);
        c.closest('.qc').classList.toggle('on', c.checked); bar();
      });
      const delPicked = async (ids, label) => {
        if (!ids.length) return;
        if (!(await ask('Hapus ' + label + '? Soal juga hilang dari ujian yang memakainya. Tindakan ini tidak bisa dibatalkan.', 'Ya, hapus ' + ids.length + ' soal'))) return;
        const r = await fetch('/api/questions/delete-bulk', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ids }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) return toast(j.error || 'Gagal menghapus.', 'err');
        const gone = new Set(ids); D.qs = D.qs.filter((q) => !gone.has(q.id)); picked.clear(); draw(); toast(j.deleted + ' soal dihapus.', 'ok');
      };
      $('pickAll').onclick = () => { shown.forEach((id) => picked.add(id)); draw(); };
      $('pickNone').onclick = () => { picked.clear(); draw(); };
      $('pickDel').onclick = () => delPicked([...picked], picked.size + ' soal yang dipilih');
      $('pickMove').onclick = async () => {
        const ids = [...picked]; if (!ids.length) return;
        const to = await askText('Pindahkan ' + ids.length + ' soal ke kategori:', 'Ketik nama kategori (baru atau yang sudah ada)'); if (!to) return;
        const r = await fetch('/api/questions/move', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ids, to_name: to }) });
        const j = await r.json().catch(() => ({})); if (!r.ok) return toast(j.error || 'Gagal memindahkan.', 'err');
        if (j.created) { D.cats.push({ id: j.category_id, name: to }); CAT[j.category_id] = to; }
        const set = new Set(ids); D.qs.forEach((q) => { if (set.has(q.id)) q.category_id = j.category_id; });
        picked.clear(); draw(); toast(j.moved + ' soal dipindah ke "' + (CAT[j.category_id] || to) + '".', 'ok');
      };
      // Atur poin semua soal yang tampil: sama rata, atau dibagi supaya totalnya pas (mis. 100).
      if ($('catPts')) $('catPts').onclick = async () => {
        const ids = shown.slice(); if (!ids.length) return;
        const v = await askText('Atur poin ' + ids.length + ' soal. Ketik angka poin per soal (mis. 2), atau "total 100" supaya totalnya 100.', 'mis. 2 atau total 100'); if (!v) return;
        const m = v.toLowerCase().match(/^(total\\s*)?(\\d+(?:[.,]\\d+)?)$/); if (!m) return toast('Ketik angka, mis. 2 atau total 100.', 'err');
        const n = +m[2].replace(',', '.'), per = m[1] ? Math.floor(n / ids.length * 100) / 100 : n;
        // Mode total: sisa pembulatan masuk ke soal terakhir supaya jumlahnya pas.
        const last = m[1] ? Math.round((n - per * (ids.length - 1)) * 100) / 100 : per;
        const put = async (list, points) => { const r = await fetch('/api/questions/points', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ids: list, points }) });
          const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'Gagal mengatur poin.'); };
        try { if (last === per) await put(ids, per); else { await put(ids.slice(0, -1), per); await put(ids.slice(-1), last); } } catch (x) { return toast(x.message, 'err'); }
        D.qs.forEach((q) => { const k = ids.indexOf(q.id); if (k >= 0) q.points = k === ids.length - 1 ? last : per; }); draw();
        toast(ids.length + ' soal: ' + String(per).replace('.', ',') + ' poin per soal' + (last !== per ? ' (soal terakhir ' + String(last).replace('.', ',') + ')' : '') + '.', 'ok');
      };
      if ($('catDelQ')) $('catDelQ').onclick = () => delPicked(shown.slice(), 'SEMUA ' + shown.length + ' soal di "' + $('crumbName').textContent + '"');
      ['fq','ft'].forEach((id) => $(id).addEventListener('input', draw));
      $('nMine').textContent = D.qs.length;
      draw();

      // ===== Tab & soal publik =====
      let pubLoaded = false;
      document.querySelector('.tabs').addEventListener('click', (e) => {
        const tab = e.target.closest('[data-tab]'); if (!tab) return;
        document.querySelectorAll('.tabs [data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b === tab)));
        $('tabMine').hidden = tab.dataset.tab !== 'mine'; $('tabPub').hidden = tab.dataset.tab !== 'pub';
        if (tab.dataset.tab === 'pub' && !pubLoaded) loadPub();
      });
      async function loadPub() {
        pubLoaded = true;
        const r = await fetch('/api/public-banks', { credentials: 'same-origin' });
        const list = r.ok ? await r.json() : [];
        $('publist').innerHTML = list.length ? list.map((b) =>
          '<article class="qc pb"><span class="pt"><b>' + esc(b.title) + '</b><span>' + esc(b.school_name) + ' · ' + b.question_count + ' soal · disimpan ' + b.download_count + 'x' + (b.mine ? ' · <b style="display:inline;color:var(--brand)">milik Anda</b>' : '') + '</span>' +
          (b.description ? '<span>' + esc(b.description) + '</span>' : '') + '</span>' +
          '<span class="row"><button type="button" data-pv="' + esc(b.slug) + '">Lihat</button>' + (b.mine ? '' : '<button type="button" class="primary" data-save="' + esc(b.slug) + '">Simpan ke bank saya</button>') + '</span></article>').join('')
          : '<div class="empty-q"><b>Belum ada soal publik.</b><br>Jadilah yang pertama: tekan <b>Bagikan soal saya</b>.</div>';
      }
      $('publist').addEventListener('click', async (e) => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.save) {
          b.disabled = true; b.textContent = 'Menyimpan…';
          const r = await fetch('/api/public-banks/' + b.dataset.save + '/save', { method: 'POST', credentials: 'same-origin' });
          const j = await r.json().catch(() => ({}));
          if (!r.ok) { alert('Gagal: ' + (j.error || r.status)); b.disabled = false; b.textContent = 'Simpan ke bank saya'; return; }
          alert(j.ok + ' soal disimpan ke kategori "' + j.category + '".'); softReload();
        }
        if (b.dataset.pv) {
          const r = await fetch('/public/banks/' + b.dataset.pv); const j = await r.json().catch(() => null);
          if (!j) { alert('Gagal memuat.'); return; }
          $('pvTitle').textContent = j.title;
          $('pvBody').innerHTML = (j.payload.questions || []).map((q, k) => '<article class="qc"><div class="qc-top"><span class="tpill">' + esc(TL[q.type] || q.type) + '</span><span class="muted">No. ' + (k + 1) + '</span></div><p>' + fmtText(q.content.text || '') + '</p>' + keyView(q) + '</article>').join('');
          $('pv').showModal(); math($('pvBody'));
        }
      });
      $('pvX').onclick = () => $('pv').close();
      D.cats.forEach((c) => $('shC').insertAdjacentHTML('beforeend', '<option value="' + c.id + '">Kategori: ' + esc(c.name) + '</option>'));
      $('btnShare').onclick = () => $('sh').showModal();
      ['shX', 'shCancel'].forEach((id) => $(id).onclick = () => $('sh').close());
      $('shf').addEventListener('submit', async (e) => {
        e.preventDefault();
        const title = $('shT').value.trim(); if (!title) return;
        const slug = (title.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'bank') + '-' + Math.random().toString(36).slice(2, 6);
        const r = await fetch('/api/shared-banks', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ slug, title, description: $('shD').value.trim() || undefined, category_id: $('shC').value || null }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) { alert('Gagal: ' + (j.error || r.status)); return; }
        $('sh').close(); alert(j.count + ' soal dibagikan.'); pubLoaded = false; loadPub();
      });

      // ===== Editor =====
      const ed = $('ed'); let cur = null; let img = undefined; let addedN = 0;
      // Setelah "Simpan & soal berikutnya", daftar soal diperbarui saat editor ditutup.
      ed.addEventListener('close', () => { if (addedN) { addedN = 0; softReload(); } });
      function seg(type) {
        $('seg').innerHTML = TYPES.map(([k, v]) => '<button type="button" data-t="' + k + '" aria-pressed="' + (k === type) + '">' + v + '</button>').join('');
      }
      function optRows(opts, marks, multi, imgs) {
        imgs = imgs || [];
        return '<label>Pilihan jawaban <span class="muted">(ketuk huruf untuk menandai yang benar; tombol gambar di kanan untuk pilihan bergambar)</span></label><div id="opts">' +
          opts.map((o, j) => '<div class="orow' + (multi ? ' pgk' : '') + '"><button type="button" class="mark" aria-pressed="' + marks.includes(j) + '" aria-label="Tandai benar">' + L[j] + '</button><input value="' + esc(o) + '" placeholder="Pilihan ' + L[j] + (imgs[j] ? ' (boleh kosong)' : '') + '">' +
            '<label class="oib" title="Gambar untuk pilihan ' + L[j] + '" aria-label="Gambar untuk pilihan ' + L[j] + '"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/></svg><input type="file" accept="image/*" hidden></label><button type="button" class="rm" aria-label="Hapus pilihan">✕</button>' +
            '<div class="oiw"' + (imgs[j] ? '' : ' hidden') + '><img class="oip" alt="Gambar pilihan ' + L[j] + '" src="' + (imgs[j] ? esc(imgs[j]) : '') + '"><button type="button" class="oid">Hapus gambar</button></div></div>').join('') +
          '</div>' + (opts.length < 6 ? '<button type="button" id="addOpt" style="margin-top:4px">+ Tambah pilihan</button>' : '');
      }
      // Gambar pilihan diperkecil di browser (maks. 640 px) supaya ringan untuk HP siswa.
      function shrinkImg(file, max = 640, limit = 280000) {
        return new Promise((ok, no) => {
          const rd = new FileReader();
          rd.onerror = () => no(new Error('Gagal membaca gambar.'));
          rd.onload = () => {
            const im = new Image();
            im.onerror = () => no(new Error('File bukan gambar.'));
            im.onload = () => {
              // Foto HP (1–5 MB) diperkecil sampai muat batas server: turunkan kualitas JPEG, lalu ukurannya bila perlu.
              let sc = Math.min(1, max / Math.max(im.width, im.height)), d = '';
              for (let t = 0; t < 6; t++, sc *= 0.8) {
                const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(im.width * sc)); cv.height = Math.max(1, Math.round(im.height * sc));
                const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(im, 0, 0, cv.width, cv.height);
                d = cv.toDataURL('image/png');
                for (const q of [0.85, 0.7, 0.55]) { if (d.length <= limit) break; d = cv.toDataURL('image/jpeg', q); }
                if (d.length <= limit) break;
              }
              ok(d);
            };
            im.src = rd.result;
          };
          rd.readAsDataURL(file);
        });
      }
      document.addEventListener('change', async (e) => { if (e.target.id !== 'eCats') return;
        const sel = e.target;
        if (sel.value === '__own') {
          const prev = sel.dataset.prev || 'Benar / Salah';
          const v = await askText('Tulis dua label, pisahkan dengan garis miring /', 'mis. Denotatif / Konotatif');
          const parts = (v || '').split('/').map((x) => x.trim()).filter(Boolean);
          if (parts.length !== 2) { if (v) toast('Isi tepat dua label, mis. Denotatif / Konotatif', 'err'); sel.value = prev; return; }
          const val = parts.map((x) => x.slice(0, 30)).join(' / ');
          if (![...sel.options].some((o) => o.value === val)) { const o = document.createElement('option'); o.textContent = val; o.value = val; sel.insertBefore(o, sel.querySelector('[value="__own"]')); }
          sel.value = val;
        }
        sel.dataset.prev = sel.value; const L = catL(); document.querySelectorAll('#sts .bs2').forEach((g) => { g.children[0].textContent = L[0]; g.children[1].textContent = L[1]; }); });
      const catL = () => { const e = $('eCats'); return e ? e.value.split(' / ') : ['Benar', 'Salah']; };
      const srow = (t, v, L) => { L = L || catL(); return '<div class="srow"><input value="' + esc(t) + '" placeholder="Pernyataan"><div class="seg bs2"><button type="button" data-b="0" aria-pressed="' + (v === 0) + '">' + esc(L[0]) + '</button><button type="button" data-b="1" aria-pressed="' + (v === 1) + '">' + esc(L[1]) + '</button></div><button type="button" class="rm" aria-label="Hapus">✕</button></div>'; };
      function body(type, k, ct) {
        const b = $('eBody'); k = k || {}; ct = ct || {};
        if (type === 'pg') b.innerHTML = optRows(ct.options || ['', '', '', ''], typeof k.index === 'number' ? [k.index] : [], false, ct.option_images);
        else if (type === 'pgk_centang') b.innerHTML = optRows(ct.options || ['', '', '', ''], k.correct || [], true, ct.option_images);
        else if (type === 'benar_salah') b.innerHTML = '<label>Jawaban benar</label><div class="seg" id="bs"><button type="button" data-v="1" aria-pressed="' + (k.index !== 1) + '">Benar</button><button type="button" data-v="0" aria-pressed="' + (k.index === 1) + '">Salah</button></div>';
        else if (type === 'isian') b.innerHTML = '<label for="eAcc">Jawaban yang diterima</label><input id="eAcc" value="' + esc((k.accepted || []).join(' | ')) + '" placeholder="mis. Surabaya | Kota Surabaya"><p class="hint">Pisahkan dengan | bila ada beberapa jawaban benar. Huruf besar/kecil tidak berpengaruh.</p>';
        else if (type === 'uraian') b.innerHTML = '<label for="eRub">Pedoman penilaian <span class="muted">(opsional)</span></label><textarea id="eRub" rows="3" placeholder="Poin penting yang harus ada di jawaban">' + esc(cur && cur.rubric || '') + '</textarea>';
        else if (type === 'pgk_kategori') {
          const st = ct.statements || ['', '', ''], vs = k.values || [];
          const cs = (ct.cats || ['Benar', 'Salah']).join(' / ');
          b.innerHTML = '<label for="eCats">Label pilihan <span class="muted">(mis. Sesuai / Tidak sesuai)</span></label><select id="eCats">' + ['Benar / Salah', 'Sesuai / Tidak sesuai', 'Fakta / Opini', 'Denotatif / Konotatif', 'Ya / Tidak', 'Setuju / Tidak setuju', 'Tepat / Tidak tepat'].concat(['Benar / Salah', 'Sesuai / Tidak sesuai', 'Fakta / Opini', 'Ya / Tidak', 'Setuju / Tidak setuju', 'Tepat / Tidak tepat', 'Denotatif / Konotatif'].includes(cs) ? [] : [cs]).map((x) => '<option' + (x === cs ? ' selected' : '') + '>' + esc(x) + '</option>').join('') + '<option value="__own">✎ Tulis sendiri…</option></select>' +
            '<label for="eAon">Cara memberi nilai</label><select id="eAon"><option value="">Poin sebagian: tiap pernyataan benar mendapat bagian poin</option><option value="1"' + (k.all_or_nothing ? ' selected' : '') + '>Semua harus benar (gaya TKA): salah satu salah = 0 poin</option></select>' +
            '<label>Pernyataan <span class="muted">(tombol kiri = kategori pertama, kanan = kedua)</span></label><div id="sts">' + st.map((t, j) => srow(t, vs[j] ?? 0, cs.split(' / '))).join('') + '</div><button type="button" id="addSt" style="margin-top:4px">+ Tambah pernyataan</button>';
        }
        else if (type === 'menjodohkan') {
          const L2 = ct.left || ['', '', ''], pairs = k.pairs || [];
          const rows = L2.map((l, j) => { const p = pairs.find((x) => x[0] === j); return [l, p && ct.right ? ct.right[p[1]] : (ct.right || [])[j] || '']; });
          b.innerHTML = '<label>Pasangan yang benar <span class="muted">(kolom kanan diacak otomatis untuk siswa)</span></label><div id="prs">' +
            rows.map(([l, r]) => '<div class="mrow"><input value="' + esc(l) + '" placeholder="Kiri"><span class="muted">→</span><input value="' + esc(r) + '" placeholder="Kanan"><button type="button" class="rm" aria-label="Hapus pasangan">✕</button></div>').join('') +
            '</div><button type="button" id="addPr" style="margin-top:4px">+ Tambah pasangan</button>';
        }
      }
      function collect(type) {
        const ct = {};
        if (type === 'pg' || type === 'pgk_centang') {
          const rows = [...document.querySelectorAll('#opts .orow')];
          ct.options = rows.map((r) => r.querySelector('input').value.trim());
          ct.marks = rows.map((r, j) => r.querySelector('.mark').getAttribute('aria-pressed') === 'true' ? j : -1).filter((j) => j >= 0);
          ct.option_images = rows.map((r) => r.querySelector('.oiw').hidden ? '' : r.querySelector('.oip').getAttribute('src') || '');
        }
        if (type === 'menjodohkan') {
          const rows = [...document.querySelectorAll('#prs .mrow')].map((r) => [...r.querySelectorAll('input')].map((x) => x.value.trim()));
          ct.left = rows.map((r) => r[0]); ct.right = rows.map((r) => r[1]);
        }
        return ct;
      }
      $('eBody').addEventListener('click', (e) => {
        const t = e.target, type = $('seg').querySelector('[aria-pressed="true"]').dataset.t;
        if (t.classList.contains('mark')) {
          if (type === 'pg') document.querySelectorAll('#opts .mark').forEach((m) => m.setAttribute('aria-pressed', String(m === t)));
          else t.setAttribute('aria-pressed', String(t.getAttribute('aria-pressed') !== 'true'));
        } else if (t.id === 'addOpt' || (t.classList.contains('rm') && t.closest('.orow'))) {
          const c = collect(type);
          if (t.id === 'addOpt') { c.options.push(''); c.option_images.push(''); }
          else { const j = [...document.querySelectorAll('#opts .orow')].indexOf(t.closest('.orow')); if (c.options.length <= 2) return; c.options.splice(j, 1); c.option_images.splice(j, 1); c.marks = c.marks.filter((m) => m !== j).map((m) => m > j ? m - 1 : m); }
          $('eBody').innerHTML = optRows(c.options, c.marks, type === 'pgk_centang', c.option_images);
        } else if (t.classList.contains('oid')) {
          const w = t.closest('.oiw'); w.hidden = true; w.querySelector('.oip').removeAttribute('src');
        } else if (t.id === 'addSt') {
          $('sts').insertAdjacentHTML('beforeend', srow('', 0));
        } else if (t.dataset.b !== undefined) {
          t.parentNode.querySelectorAll('button').forEach((m) => m.setAttribute('aria-pressed', String(m === t)));
        } else if (t.classList.contains('rm') && t.closest('.srow')) {
          if (document.querySelectorAll('#sts .srow').length > 2) t.closest('.srow').remove();
        } else if (t.id === 'addPr') {
          $('prs').insertAdjacentHTML('beforeend', '<div class="mrow"><input placeholder="Kiri"><span class="muted">→</span><input placeholder="Kanan"><button type="button" class="rm" aria-label="Hapus pasangan">✕</button></div>');
        } else if (t.classList.contains('rm') && t.closest('.mrow')) {
          if (document.querySelectorAll('#prs .mrow').length > 2) t.closest('.mrow').remove();
        } else if (t.dataset.v !== undefined && t.closest('#bs')) {
          document.querySelectorAll('#bs button').forEach((m) => m.setAttribute('aria-pressed', String(m === t)));
        }
      });
      $('seg').addEventListener('click', (e) => {
        const t = e.target.dataset.t; if (!t) return;
        const prevType = $('seg').querySelector('[aria-pressed="true"]').dataset.t, prev = collect(prevType);
        seg(t);
        const keep = (t === 'pg' || t === 'pgk_centang') && prev.options ? { options: prev.options, option_images: prev.option_images } : {};
        body(t, {}, keep);
      });
      $('eBody').addEventListener('change', async (e) => {
        const inp = e.target; if (!inp.closest || !inp.closest('.oib')) return;
        const f = inp.files[0]; inp.value = ''; if (!f) return;
        try {
          const d = await shrinkImg(f);
          const w = inp.closest('.orow').querySelector('.oiw'); w.querySelector('.oip').src = d; w.hidden = false;
        } catch (x) { alert(x.message); }
      });
      // Tombol B / I / U (dan Ctrl+B/I/U): bungkus teks terpilih dengan **tebal**, *miring*, __garis bawah__.
      let lastTa = $('eText');
      ['eText', 'eTextAfter'].forEach((id) => $(id).addEventListener('focus', (e) => { lastTa = e.target; }));
      // Pratinjau muncul bila teks memakai format (tebal/miring/garis bawah, pangkat, pecahan, rumus).
      function drawPrev() {
        const v = $('eText').value, box = $('eTextPrev');
        box.hidden = !/\\*|__|~|\\^|\\d\\/\\d|\\$/.test(v);
        if (!box.hidden) { const d = box.querySelector('div'); d.innerHTML = fmtText(v); if (window.renderMathInElement) renderMathInElement(d, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false }); }
      }
      $('eText').addEventListener('input', drawPrev);
      function wrapSel(ta, w) {
        const a = ta.selectionStart, z = ta.selectionEnd, v = ta.value, sel = v.slice(a, z);
        // Sudah terbungkus -> lepas (tombol bisa dipakai bolak-balik).
        if (sel && v.slice(a - w.length, a) === w && v.slice(z, z + w.length) === w && !(w === '*' && v.slice(a - 2, a) === '**')) {
          ta.value = v.slice(0, a - w.length) + sel + v.slice(z + w.length); ta.setSelectionRange(a - w.length, z - w.length);
        } else {
          const lead = sel.match(/^\\s*/)[0], tail = sel.match(/\\s*$/)[0], core = sel.trim();
          ta.value = v.slice(0, a) + lead + w + core + w + tail + v.slice(z);
          const s0 = a + lead.length + w.length; ta.setSelectionRange(s0, s0 + core.length);
        }
        ta.focus(); ta.dispatchEvent(new Event('input'));
      }
      document.querySelector('.fmtbar').addEventListener('mousedown', (e) => e.preventDefault());
      document.querySelector('.fmtbar').addEventListener('click', (e) => { const b = e.target.closest('[data-w]'); if (b) wrapSel(lastTa, b.dataset.w); });
      ['eText', 'eTextAfter'].forEach((id) => $(id).addEventListener('keydown', (e) => {
        if (!(e.ctrlKey || e.metaKey)) return; const k = e.key.toLowerCase(), w = { b: '**', i: '*', u: '__' }[k];
        if (w) { e.preventDefault(); wrapSel(e.target, w); }
      }));
      function showImg(src) { const p = $('eImgPrev'); p.hidden = !src; $('eImgDel').hidden = !src; if (src) p.src = src; $('eAfterBox').hidden = !src; }
      $('eImg').addEventListener('change', async (e) => {
        const f = e.target.files[0]; e.target.value = ''; if (!f) return;
        // Gambar soal diperkecil otomatis (sisi terpanjang maks. 1200 px, < 380 KB) — dulu file > 290 KB ditolak.
        try { img = await shrinkImg(f, 1200, 380000); showImg(img); } catch (x) { alert(x.message); }
      });
      $('eImgDel').onclick = () => { img = ''; showImg(''); };
      async function openEd(id) {
        $('edWarn').hidden = true; img = undefined; cur = null;
        let q = { type: 'pg', content: { text: '' }, answer_key: {}, points: 1, category_id: null };
        if (id) {
          const r = await fetch('/api/questions/' + id, { credentials: 'same-origin' });
          if (!r.ok) { alert('Gagal memuat soal.'); return; }
          q = cur = await r.json();
          if (q.live_exams) { $('edWarn').textContent = 'Soal ini dipakai ' + q.live_exams + ' ujian yang sedang dibuka/terjadwal. Perubahan langsung berlaku di ujian tersebut.'; $('edWarn').hidden = false; }
        }
        $('edTitle').textContent = id ? 'Edit soal' : 'Tulis soal';
        $('edNext').hidden = !!id; $('edSave').disabled = false; $('edNext').disabled = false;
        seg(q.type); body(q.type, q.answer_key, q.content);
        $('eText').value = q.content.text || ''; drawPrev(); $('eTextAfter').value = q.content.text_after || ''; $('ePts').value = +q.points || 1;
        $('eCat').value = q.category_id && CAT[q.category_id] ? CAT[q.category_id] : (!id && catSel && CAT[catSel] ? CAT[catSel] : '');
        showImg(q.content.image || '');
        ed.showModal(); $('eText').focus();
      }
      $('btnNew').onclick = () => openEd(null);
      { const qp = new URLSearchParams(location.search); if (qp.has('tulis')) openEd(null); if (qp.has('upload')) setTimeout(() => $('btnUp').click(), 0); }
      $('qlist').addEventListener('click', async (e) => {
        if (e.target.dataset.ed) openEd(e.target.dataset.ed);
        if (e.target.dataset.del) {
          if (!(await ask('Hapus soal ini? Soal juga hilang dari ujian yang memakainya.'))) return;
          const r = await fetch('/api/questions/' + e.target.dataset.del, { method: 'DELETE', credentials: 'same-origin' });
          if (r.ok) { D.qs = D.qs.filter((q) => q.id !== e.target.dataset.del); draw(); } else alert('Gagal menghapus.');
        }
      });
      ['edX', 'edCancel'].forEach((id) => $(id).onclick = () => ed.close());
      async function catId(name) {
        name = name.trim(); if (!name) return null;
        const hit = D.cats.find((c) => c.name.toLowerCase() === name.toLowerCase()); if (hit) return hit.id;
        const r = await fetch('/api/categories', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name }) });
        const j = await r.json().catch(() => ({})); if (!r.ok || !j.id) throw new Error(j.error || 'Gagal membuat kategori');
        D.cats.push({ id: j.id, name }); CAT[j.id] = name; return j.id;
      }
      $('ef').addEventListener('submit', async (e) => {
        e.preventDefault();
        const type = $('seg').querySelector('[aria-pressed="true"]').dataset.t, c = collect(type);
        const keepIndent = (v) => v.replace(/^(?:[ \\t]*\\n)+/, '').trimEnd();
        const b = { type, text: keepIndent($('eText').value), points: +$('ePts').value || 1 };
        // Kalimat sesudah gambar hanya berarti bila ada gambar; tanpa gambar digabung ke pertanyaan.
        const after = keepIndent($('eTextAfter').value);
        if (!$('eAfterBox').hidden) b.text_after = after; else { b.text_after = ''; if (after) b.text = (b.text ? b.text + '\\n' : '') + after; }
        if (img !== undefined) b.image = img;
        if (type === 'pg' || type === 'pgk_centang') {
          const keep = c.options.map((o, j) => [o, j]).filter(([o, j]) => o || c.option_images[j]);
          b.options = keep.map(([o]) => o);
          b.option_images = keep.map(([, j]) => c.option_images[j] || '');
          const idx = c.marks.map((m) => keep.findIndex(([, j]) => j === m)).filter((m) => m >= 0);
          if (type === 'pg') b.correct = idx[0]; else b.correct_indexes = idx;
          if (!idx.length) { alert('Tandai jawaban yang benar (ketuk huruf di kiri pilihan).'); return; }
        }
        if (type === 'benar_salah') b.correct = document.querySelector('#bs [aria-pressed="true"]').dataset.v === '1';
        if (type === 'isian') b.accepted = $('eAcc').value.split('|').map((x) => x.trim()).filter(Boolean);
        if (type === 'uraian') b.rubric = $('eRub').value.trim();
        if (type === 'pgk_kategori') {
          const rows = [...document.querySelectorAll('#sts .srow')].map((r) => [r.querySelector('input').value.trim(), r.querySelector('[aria-pressed="true"]').dataset.b === '0']).filter(([t]) => t);
          b.statements = rows.map((r) => r[0]); b.values = rows.map((r) => r[1]); b.cats = $('eCats').value.split(' / ');
          b.all_or_nothing = $('eAon').value === '1';
        }
        if (type === 'menjodohkan') { const rows = c.left.map((l, j) => [l, c.right[j]]).filter(([l, r]) => l && r); b.left = rows.map((r) => r[0]); b.right = rows.map((r) => r[1]); }
        const next = e.submitter && e.submitter.id === 'edNext';
        const btn = $('edSave'); btn.disabled = true; $('edNext').disabled = true;
        try {
          b.category_id = await catId($('eCat').value);
          const r = await fetch(cur ? '/api/questions/' + cur.id : '/api/questions', { method: cur ? 'PATCH' : 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) });
          const j = await r.json().catch(() => ({}));
          if (!r.ok) throw new Error(j.error || 'HTTP ' + r.status);
          if (next) {
            // Kosongkan isi, pertahankan tipe, kategori, dan poin supaya guru langsung lanjut mengetik.
            addedN++; img = undefined; showImg('');
            $('eText').value = ''; $('eTextAfter').value = ''; drawPrev();
            body(type, {}, {});
            $('edTitle').textContent = 'Tulis soal ke-' + (addedN + 1);
            btn.disabled = false; $('edNext').disabled = false;
            toast('Soal tersimpan (' + addedN + '). Lanjut soal berikutnya.', 'ok');
            $('ed').querySelector('.sheet-body').scrollTop = 0; $('eText').focus();
            return;
          }
          addedN = 0; softReload();
        } catch (x) { alert('Gagal menyimpan: ' + x.message); btn.disabled = false; $('edNext').disabled = false; }
      });

      // ===== Upload Excel =====
      const up = $('up'); let rows = []; let lastText = [];
      $('btnUp').onclick = () => { $('upPrev').innerHTML = ''; $('upGo').disabled = true; $('upCatBox').hidden = true;
        $('upCat').value = catSel && catSel !== '__none' && CAT[catSel] ? CAT[catSel] : ''; up.showModal(); };
      ['upX', 'upCancel'].forEach((id) => $(id).onclick = () => up.close());
${DOC_PARSER_JS}
      function showParsed(parsed, unit) {
        rows = parsed.filter(([, err]) => !err).map(([q]) => q);
        const bad = parsed.filter(([, err]) => err);
        $('upPrev').innerHTML = parsed.length ? '<p style="margin:14px 0 0"><b>' + rows.length + ' soal siap disimpan</b>' + (bad.length ? ' · <span class="err" style="margin:0">' + bad.length + ' bermasalah (dilewati)</span>' : '') + '</p>' +
          '<div class="uprev"><table><thead><tr><th>' + unit + '</th><th>Tipe</th><th>Soal</th><th>Status</th></tr></thead><tbody>' +
          parsed.map(([q, err]) => '<tr><td>' + q.row + '</td><td>' + esc(TL[q.type] || '?') + '</td><td>' + esc(q.text.slice(0, 70)) + (q.options ? '<br><span class="muted">' + q.options.length + ' pilihan</span>' : '') + '</td><td class="' + (err ? 'bad' : '') + '">' + (err ? esc(err) : '✓') + '</td></tr>').join('') + '</tbody></table></div>'
          : '<p class="err">Tidak ada soal yang dikenali. Pastikan soal bernomor (1. 2. 3.) dan pilihan diawali A. B. C.</p>' +
            (lastText.length ? '<details open><summary>Teks yang terbaca dari file (' + lastText.length + ' baris)</summary><pre class="sample">' + esc(lastText.slice(0, 40).join('\\n')) + '</pre></details>'
              : '<p class="hint">Tidak ada teks yang bisa dibaca. Jika PDF berupa hasil scan/foto, ketik ulang di Word atau ekspor dari Word ke PDF.</p>');
        $('upGo').disabled = !rows.length; $('upCatBox').hidden = !rows.length;
      }
      // Template Word (.docx) dibuat langsung di browser, sesuai tipe dan jumlah soal yang dicentang guru.
      // Soal pertama tiap tipe berisi contoh; sisanya kerangka bernomor.
      const TPL_SEC = { pg: 'PILIHAN GANDA', pgk: 'PILIHAN GANDA KOMPLEKS', bs: 'BENAR / SALAH', bst: 'TABEL KATEGORI', mj: 'MENJODOHKAN', isian: 'ISIAN SINGKAT', uraian: 'URAIAN', ar: 'PILIHAN GANDA BAHASA ARAB' };
      const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
      function tplItem(k, no, first, pt) {
        const P = pt > 0 ? ['Poin: ' + pt] : [];
        if (k === 'pg') return first ? [no + '. Ibu kota Indonesia adalah …', 'A. Bandung', 'B. Jakarta', 'C. Surabaya', 'D. Medan', 'Jawaban: B', ...P]
          : [no + '. Tulis soal nomor ' + no + ' di sini …', 'A. Pilihan A', 'B. Pilihan B', 'C. Pilihan C', 'D. Pilihan D', 'Jawaban: A', ...P];
        if (k === 'pgk') return first ? [no + '. Manakah yang termasuk hewan mamalia?', 'A. Kucing', 'B. Ayam', 'C. Paus', 'D. Katak', 'Jawaban: A, C', ...P]
          : [no + '. Tulis soal nomor ' + no + ' di sini (jawaban benar lebih dari satu) …', 'A. Pilihan A', 'B. Pilihan B', 'C. Pilihan C', 'D. Pilihan D', 'Jawaban: A, B', ...P];
        if (k === 'bs') return first ? [no + '. Matahari terbit dari arah timur.', 'Jawaban: Benar', ...P] : [no + '. Tulis pernyataan nomor ' + no + ' di sini.', 'Jawaban: Benar', ...P];
        if (k === 'bst') return first ? [no + '. Tentukan sesuai atau tidak sesuai pernyataan berikut dengan teks.', 'Pernyataan pertama yang sesuai. (Sesuai)', 'Pernyataan kedua yang tidak sesuai. (Tidak Sesuai)', 'Pernyataan ketiga yang sesuai. (Sesuai)', ...P]
          : [no + '. Tentukan benar atau salah pernyataan berikut.', 'Pernyataan pertama. (B)', 'Pernyataan kedua. (S)', 'Pernyataan ketiga. (B)', ...P];
        if (k === 'mj') return first ? [no + '. Jodohkan tokoh dengan perannya.', 'Ki Hajar Dewantara -> Bapak Pendidikan Nasional', 'R.A. Kartini -> Pelopor emansipasi perempuan', 'Ir. Soekarno -> Proklamator kemerdekaan', ...P]
          : [no + '. Jodohkan pernyataan berikut.', 'Kiri 1 -> Kanan 1', 'Kiri 2 -> Kanan 2', 'Kiri 3 -> Kanan 3', ...P];
        if (k === 'isian') return first ? [no + '. Ibu kota Jawa Timur adalah …', 'Jawaban: Surabaya', ...P] : [no + '. Tulis soal isian nomor ' + no + ' di sini …', 'Jawaban: tulis jawaban singkat', ...P];
        if (k === 'uraian') return first ? [no + '. Jelaskan proses terjadinya hujan!', ...P] : [no + '. Tulis soal uraian nomor ' + no + ' di sini.', ...P];
        if (k === 'ar') return first ? [no + '. مَا مَعْنَى كَلِمَةِ "مَدْرَسَةٌ"؟', 'أ. Rumah', 'ب. Sekolah', 'ج. Masjid', 'د. Pasar', 'الجواب: ب', ...P]
          : [no + '. اكتب السؤال هنا', 'أ. ...', 'ب. ...', 'ج. ...', 'د. ...', 'الجواب: أ', ...P];
        return [];
      }
      function tplPick() {
        const W = document.getElementById('tplW'); if (!W) return [];
        return [...W.querySelectorAll('input[data-k]')].filter((x) => x.checked).map((x) => { const k = x.dataset.k;
          return { k, n: Math.max(1, Math.min(100, +W.querySelector('[data-n="' + k + '"]').value || 1)), pt: Math.max(0, +W.querySelector('[data-p="' + k + '"]').value || 0) }; });
      }
      function tplLines(pick) {
        const L = ['SOAL UJIAN', 'Ganti teks contoh dengan soal Anda. Kunci ditulis di baris Jawaban: di bawah setiap soal.', ''];
        let no = 0;
        pick.forEach((s, si) => { L.push(ROMAN[si] + '. ' + TPL_SEC[s.k]);
          for (let j = 0; j < s.n; j++) { no++; L.push(...tplItem(s.k, no, j === 0, s.pt), ''); } });
        return L;
      }
      const tplCount = () => { const n = tplPick().reduce((a, s) => a + s.n, 0); const g = document.getElementById('tplGo'); if (g) { g.disabled = !n; g.textContent = '⬇ Unduh template (' + n + ' soal)'; } };
      document.getElementById('tplW')?.addEventListener('input', tplCount); tplCount();
      document.getElementById('tplGo')?.addEventListener('click', async () => {
        const pick = tplPick(); if (!pick.length) { toast('Centang minimal satu tipe soal.', 'err'); return; }
        const lines = tplLines(pick), k = pick.map((s) => s.k + s.n).join('-');
        try {
          await loadJs('https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js', () => window.JSZip);
          const x = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
          const isAr = (t) => /[\\u0600-\\u06FF]/.test(t);
          const para = lines.map((t, i) => '<w:p>' + (i === 0 ? '<w:pPr><w:jc w:val="center"/></w:pPr>' : isAr(t) ? '<w:pPr><w:bidi/></w:pPr>' : '') + '<w:r>' +
            (i === 0 || /^Jawaban:|^الجواب/.test(t) || ROMAN.some((r) => t.startsWith(r + '. ')) ? '<w:rPr><w:b/>' + (isAr(t) ? '<w:rtl/><w:sz w:val="32"/><w:szCs w:val="32"/>' : '') + '</w:rPr>' : isAr(t) ? '<w:rPr><w:rtl/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr>' : '') +
            '<w:t xml:space="preserve">' + x(t) + '</w:t></w:r></w:p>').join('');
          const zip = new window.JSZip();
          zip.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
          zip.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="r1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
          zip.file('word/document.xml', '<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' + para + '</w:body></w:document>');
          const blob = await zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
          const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'template-soal-' + k + '.docx'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
        } catch (x) { toast(x.message, 'err'); }
      });
      $('upDocFile').addEventListener('change', async (e) => {
        const f = e.target.files[0]; e.target.value = ''; if (!f) return;
        $('upPrev').innerHTML = '<p class="muted" style="margin-top:14px">Membaca ' + esc(f.name) + '…</p>';
        try {
          const buf = await f.arrayBuffer();
          const lines = /\\.pdf$/i.test(f.name) ? await pdfLines(buf) : await docxLines(buf);
          showParsed(parseLines(lines), 'No.');
        } catch (x) { $('upPrev').innerHTML = ''; alert('Gagal membaca file: ' + x.message); }
      });
      $('upGo').onclick = async () => {
        const go = $('upGo'), label = go.textContent; go.disabled = true; go.textContent = 'Menyimpan ' + rows.length + ' soal…';
        const cn = $('upCat').value.trim();
        // Batas waktu 90 detik: koneksi putus tidak boleh membuat tombol macet selamanya.
        const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 90000);
        let r, j;
        try {
          r = await fetch('/api/questions/bulk', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ questions: rows.map((q) => cn ? { ...q, category_name: cn } : q) }), signal: ac.signal });
          j = await r.json().catch(() => ({}));
        } catch (x) {
          go.disabled = false; go.textContent = label;
          alert(x.name === 'AbortError' ? 'Penyimpanan terlalu lama. Periksa koneksi internet, lalu coba lagi.' : 'Koneksi terputus saat menyimpan. Periksa internet, lalu coba lagi.');
          return;
        } finally { clearTimeout(tm); }
        if (!r.ok) { alert('Gagal: ' + (j.error || r.status)); go.disabled = false; go.textContent = label; return; }
        alert(j.ok + ' soal tersimpan' + (cn ? ' di kategori "' + cn + '"' : ' di "Tanpa kategori"') + '.' + (j.fail && j.fail.length ? '\\n' + j.fail.length + ' gagal: ' + j.fail.slice(0, 5).map((x) => 'baris ' + x.row + ' (' + x.error + ')').join(', ') : ''));
        up.close(); go.disabled = false; go.textContent = label;
        softReload();
      };
    </script>
  `, { role: sess.role }));
});


// Satu pintu untuk masuk atau mendaftar: dua kartu, tiga pilihan jelas.
pages.get("/app/password", async (c) => {
  const sess = await requireStaff(c.req.header("Cookie"), c.env.SESSION_SECRET, c.env);
  if (!sess) return c.redirect("/masuk");
  const sql = connectDb(c.env);
  const r = await withTenant(sql, { schoolId: sess.sid, role: sess.role, userId: sess.uid }, (tx) =>
    tx`select password_hash is not null as has_pw from users where id = ${sess.uid}`);
  const has = !!(r[0] as { has_pw?: boolean } | undefined)?.has_pw;
  return c.html(base("Password saya", `
    <a class="crumb" href="/app/settings">‹ Pengaturan</a>
    <div class="page-head"><div><h1>Password saya</h1><p>${has ? "Ganti password untuk masuk dengan email + password." : "Buat password supaya bisa masuk dengan email + password, tanpa akun Google."} Email: <b>${esc(sess.email)}</b></p></div></div>
    <form class="card" id="fme" style="max-width:480px">
      ${has ? `<label for="cur">Password lama</label><input id="cur" name="current" type="password" required autocomplete="current-password">` : ""}
      <label for="nw">Password baru <span class="muted">(minimal 8 karakter)</span></label><input id="nw" name="next" type="password" required minlength="8" autocomplete="new-password">
      <label for="nw2">Ulangi password baru</label><input id="nw2" type="password" required minlength="8" autocomplete="new-password">
      <p class="err" id="meErr" role="alert" hidden></p>
      <button class="primary" type="submit" style="margin-top:12px">${has ? "Ganti password" : "Buat password"}</button>
    </form>
    <script>
      document.getElementById('fme').addEventListener('submit', async (e) => {
        e.preventDefault(); const err = document.getElementById('meErr'); err.hidden = true;
        const d = Object.fromEntries(new FormData(e.target));
        if (d.next !== document.getElementById('nw2').value) { err.textContent = 'Ulangi password baru belum sama.'; err.hidden = false; return; }
        const r = await fetch('/api/me/password', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) { err.textContent = j.error || 'Gagal (' + r.status + ').'; err.hidden = false; return; }
        e.target.reset(); toast('Password tersimpan. Sekarang bisa masuk dengan email + password.', 'ok'); setTimeout(() => softReload(), 600);
      });
    </script>
  `, { role: sess.role }));
});

// ===== Latihan TKA SD: terbuka tanpa login, dinilai di browser (tidak menulis ke database) =====
pages.get("/latihan", (c) => c.html(base("Latihan TKA SD", `
    <style>
      .lt-top { display:flex; justify-content:space-between; align-items:center; padding: 20px 0; gap: 12px; flex-wrap: wrap; }
      .lt-hero { text-align:center; padding: 18px 16px 26px; margin: 0 0 18px; border-radius: 24px; color: #fff;
        background: radial-gradient(120% 140% at 0% 0%, #F59E0B 0%, #EA580C 35%, #DB2777 70%, #7C3AED 100%); }
      .lt-hero h1 { font-size: clamp(28px, 6vw, 42px); letter-spacing: -.02em; margin: 6px 0 8px; color: #fff; }
      .lt-hero p { max-width: 560px; margin: 0 auto; opacity: .95; } .lt-pill { display:inline-block; background: rgba(255,255,255,.22); padding: 4px 12px; border-radius: 999px; font-size: 13px; font-weight: 700; }
      .lt-facts { display:flex; gap: 8px; justify-content:center; flex-wrap: wrap; margin-top: 14px; } .lt-facts span { background: rgba(255,255,255,.18); border-radius: 12px; padding: 6px 12px; font-size: 13.5px; font-weight: 600; }
      .lt-m { max-width: 860px; margin: 0 auto 22px; } .lt-m h2 { display:flex; align-items:center; gap: 10px; margin: 0 0 2px; font-size: 21px; }
      .lt-m h2 i { font-style: normal; width: 40px; height: 40px; border-radius: 12px; display:grid; place-items:center; font-size: 20px; background: color-mix(in srgb, var(--c) 14%, transparent); }
      .lt-m .s { color: var(--mut); margin: 0 0 10px 50px; font-size: 14px; }
      .lt-grid { display:grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; }
      .lt-card { display:flex; flex-direction:column; gap: 6px; padding: 18px; margin: 0; border-top: 5px solid var(--c); text-decoration: none; color: var(--fg); transition: transform .15s, box-shadow .15s; }
      .lt-card:hover { transform: translateY(-2px); box-shadow: 0 10px 24px -12px color-mix(in srgb, var(--c) 60%, transparent); }
      .lt-card b { font-size: 18px; } .lt-card .m { color: var(--mut); font-size: 14px; margin: 0; }
      .lt-card .go { margin-top: 8px; display:flex; align-items:center; justify-content:center; min-height: 46px; border-radius: 12px; background: var(--c); color: #fff; font-weight: 700; }
      .lt-card .st { font-size: 12.5px; font-weight: 700; color: var(--c); min-height: 1em; }
      .lt-info { max-width: 860px; margin: 8px auto 0; font-size: 13.5px; color: var(--mut); }
      .lt-guru { max-width: 860px; margin: 18px auto 40px; padding: 16px 18px; display:flex; gap: 12px; align-items:center; flex-wrap: wrap; justify-content: space-between; }
    </style>
    <div class="lt-top"><a class="brand" href="/">${LOGO}</a><a class="btn" href="/masuk">Masuk guru / siswa</a></div>
    <div class="lt-hero"><span class="lt-pill">Gratis · tanpa daftar</span><h1>Latihan TKA SD</h1><p>Simulasi Tes Kemampuan Akademik berbasis komputer. Nilai dan pembahasan setiap soal langsung keluar.</p>
      <div class="lt-facts"><span>30 soal</span><span>75 menit</span><span>PG · PG Kompleks · Kategori</span><span>Bergambar</span></div></div>
    ${MAPEL.map((m) => `<section class="lt-m" style="--c:${m.color}"><h2><i>${m.icon}</i>${esc(m.name)}</h2><p class="s">${esc(m.sub)}</p><div class="lt-grid">${m.pakets.map((p, i) => `<a class="card lt-card" href="/latihan/${esc(p.id)}" data-id="${esc(p.id)}"><span class="st"></span><b>Paket ${i + 1}</b><p class="m">${p.qs.length} soal · ${p.minutes} menit</p><span class="go">Mulai latihan</span></a>`).join("")}</div></section>`).join("")}
    <p class="lt-info">Soal disusun mengikuti kisi-kisi TKA SD (Keputusan Kepala BSKAP Nomor 47/H/AN/2025). Ini soal latihan, bukan soal resmi TKA.</p>
    <div class="card lt-guru"><span><b>Bapak/Ibu guru?</b> Buat ujian dan latihan sendiri untuk kelas Anda dengan CBT Yuk, gratis.</span><a class="btn primary" href="/masuk">Coba CBT Yuk</a></div>
    <script>document.querySelectorAll('.lt-card').forEach(function (a) { try { var s = JSON.parse(localStorage.getItem('latihan:' + a.dataset.id) || 'null'); if (!s) return;
      var t = a.querySelector('.st'), g = a.querySelector('.go'); if (s.done) { t.textContent = '✓ Sudah dikerjakan'; g.textContent = 'Lihat nilai & pembahasan'; } else if (s.end) { t.textContent = '● Sedang dikerjakan'; g.textContent = 'Lanjutkan'; } } catch (_) {} });</script>
  `, { nav: false })));

pages.get("/latihan/:id", (c) => {
  const p = paketById(c.req.param("id"));
  if (!p) return c.redirect("/latihan");
  if (p.id !== c.req.param("id")) return c.redirect(`/latihan/${p.id}`);
  return c.html(latihanPage(p));
});

pages.get("/masuk", async (c) => {
  if (await requireStaff(c.req.header("Cookie"), c.env.SESSION_SECRET, c.env)) return c.redirect("/app");
  return c.html(base("Masuk atau daftar", `
    <style>
      .mk-top { display:flex; justify-content:space-between; align-items:center; padding: 20px 0; }
      .mk-head { text-align:center; padding: 12px 0 22px; }
      .mk-head h1 { font-size: clamp(28px, 6vw, 40px); letter-spacing: -.03em; margin: 0 0 8px; }
      .mk-head p { color: var(--mut); margin: 0 auto; }
      .mk { display:grid; grid-template-columns: 1fr 1fr; gap: 16px; max-width: 880px; margin: 0 auto; }
      @media (max-width: 720px) { .mk { grid-template-columns: 1fr; } }
      .mk .card { margin: 0; padding: 24px; display:flex; flex-direction:column; gap: 10px; }
      .mk h2 { margin: 0; font-size: 19px; }
      .mk .sub { margin: 0 0 6px; }
      .opt-btn { display:flex; align-items:center; gap: 14px; padding: 14px; border: 1.5px solid var(--line); border-radius: 16px; text-decoration:none; color: var(--fg); min-height: 72px; background: var(--surface); }
      main a.opt-btn { color: var(--fg); text-decoration: none; }
      .opt-btn:hover { border-color: var(--brand); background: var(--soft); }
      .opt-btn .oi { width: 46px; height: 46px; border-radius: 14px; background: var(--soft); color: var(--brand); display:grid; place-items:center; flex: 0 0 auto; }
      .opt-btn .oi svg { width: 24px; height: 24px; fill:none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
      .opt-btn .ot { flex: 1; min-width: 0; display:flex; flex-direction:column; } .opt-btn .ot span { color: var(--mut); font-size: 13.5px; }
      .opt-btn .go { color: var(--brand); font-size: 22px; }
      .mk .daftar { background: linear-gradient(150deg, var(--brand), color-mix(in srgb, var(--brand) 65%, #0F172A)); color: #fff; border: none; }
      .mk .daftar h2, .mk .daftar p { color: #fff; } .mk .daftar .sub { color: rgba(255,255,255,.85); }
      .mk .daftar ul { margin: 0 0 8px; padding-left: 18px; color: rgba(255,255,255,.9); font-size: 14.5px; } .mk .daftar li { margin: 4px 0; }
      .mk .daftar .btn { background: #fff; color: #0F172A; border-color: #fff; min-height: 52px; margin-top: auto; }
      .pwlogin { margin-top: 6px; border-top: 1px solid var(--line); padding-top: 10px; }
      .pwlogin summary { cursor: pointer; color: var(--brand); font-weight: 600; font-size: 14px; min-height: 44px; display:flex; align-items:center; }
    </style>
    <div class="mk-top"><a class="brand" href="/">${LOGO}</a><a class="btn" href="/demo">Coba demo</a></div>
    <div class="mk-head"><h1>Masuk atau daftar</h1><p>Pilih sesuai keperluan Anda.</p></div>
    <div class="mk">
      <section class="card">
        <h2>Sudah punya akun</h2>
        <p class="sub muted">Masuk sesuai peran Anda.</p>
        <a class="opt-btn" href="/s/login"><span class="oi"><svg viewBox="0 0 24 24"><path d="M12 3L2 8l10 5 10-5zM6 10v5c0 2 3 4 6 4s6-2 6-4v-5"/></svg></span>
          <span class="ot"><b>Saya siswa</b><span>Pakai username dan PIN dari guru</span></span><span class="go">›</span></a>
        <a class="opt-btn" href="/auth/google/start?mode=login"><span class="oi">${googleIcon}</span>
          <span class="ot"><b>Saya guru / admin</b><span>Masuk dengan akun Google</span></span><span class="go">›</span></a>
        <p class="muted" style="margin:8px 0 0;font-size:13px;text-align:center"><a href="/auth/google/start?mode=login&amp;ganti=1">Pakai akun Google lain</a></p>
        <details class="pwlogin" id="pwl"><summary>Guru tanpa akun Google? Masuk dengan email &amp; password</summary>
          <form id="fpw">
            <label for="pwEmail">Email</label><input id="pwEmail" name="email" type="email" required autocomplete="username" autocapitalize="none">
            <label for="pwPass">Password</label><input id="pwPass" name="password" type="password" required autocomplete="current-password">
            <button class="primary" type="submit" style="width:100%;margin-top:12px;min-height:48px">Masuk</button>
            <p class="err" id="pwErr" role="alert" hidden></p>
            <p class="muted" style="font-size:12.5px;margin:8px 0 0">Password dibuatkan oleh admin sekolah di menu <b>Guru &amp; admin</b>. Lupa password? Minta admin membuat yang baru.</p>
          </form>
        </details>
      </section>
      <section class="card daftar">
        <h2>Sekolah baru</h2>
        <p class="sub">Daftarkan sekolah Anda dalam 1 menit, lalu buat ujian pertama hari ini.</p>
        <ul><li>Akun Google Anda jadi admin sekolah</li><li>Tambah guru, siswa, dan soal kapan saja</li><li>Tanpa instal, jalan di HP dan komputer</li></ul>
        <a class="btn" href="/auth/google/start?mode=register">${googleIcon} Daftar dengan Google</a>
      </section>
    </div>
    <script>
      if (location.hash === '#password') document.getElementById('pwl').open = true;
      document.getElementById('fpw').addEventListener('submit', async (e) => {
        e.preventDefault();
        const err = document.getElementById('pwErr'), btn = e.target.querySelector('button'); err.hidden = true; btn.disabled = true;
        try {
          const r = await fetch('/auth/login-password', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(Object.fromEntries(new FormData(e.target))) });
          const j = await r.json().catch(() => ({}));
          if (r.ok) { location.href = j.redirect || '/app'; return; }
          err.textContent = j.error || 'Gagal masuk (' + r.status + ').'; err.hidden = false;
        } catch (_) { err.textContent = 'Koneksi terputus. Coba lagi.'; err.hidden = false; }
        btn.disabled = false;
      });
    </script>
  `, { nav: false }));
});

pages.get("/demo", (c) => {
  const on = c.env.DEMO_LOGIN === "1";
  return c.html(base("Coba demo", `
    <style>
      .dm-head { text-align:center; padding: 28px 0 8px; }
      .dm-head h1 { font-size: clamp(30px, 4.5vw, 44px); letter-spacing: -.03em; margin: 14px 0 8px; }
      .dm-head p { color: var(--mut); margin: 0 auto; max-width: 52ch; font-size: 17px; }
      .dm { display:grid; grid-template-columns: 1fr 1fr; gap: 18px; max-width: 860px; margin: 28px auto 8px; }
      .dm form, .dm .card { margin: 0; display:flex; flex-direction:column; }
      .dm .card { padding: 26px; }
      .dm .ic { width:48px; height:48px; border-radius: 14px; background: var(--soft); color: var(--brand); display:grid; place-items:center; }
      .dm .ic svg { width: 26px; height: 26px; fill:none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
      .dm h2 { margin: 16px 0 6px; font-size: 20px; }
      .dm ul { margin: 6px 0 22px; padding-left: 18px; color: var(--mut); font-size: 14.5px; flex: 1; } .dm li { margin: 6px 0; }
      .dm button { width: 100%; min-height: 52px; font-size: 16px; border-radius: 14px; }
      @media (max-width: 720px) { .dm { grid-template-columns: 1fr; } }
    </style>
    <div class="top" style="display:flex;justify-content:space-between;align-items:center;padding:20px 0"><a class="brand" href="/">${LOGO}</a><a href="/" style="font-weight:600">← Beranda</a></div>
    <div class="dm-head">
      <span class="eyebrow" style="display:inline-flex;font-size:13px;font-weight:700;color:var(--brand);background:var(--soft);padding:6px 12px;border-radius:999px">Tanpa daftar, tanpa token</span>
      <h1>Mau coba sebagai siapa?</h1>
      <p>Semua data di demo adalah contoh. Silakan klik apa saja.</p>
    </div>
    ${on ? `
    <div class="dm">
      <form class="card" method="post" action="/demo/siswa">
        <span class="ic"><svg viewBox="0 0 24 24"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0"/></svg></span>
        <h2>Siswa</h2>
        <ul>
          <li>Langsung ke layar konfirmasi peserta seperti TKA. Nama, kelas, dan token sudah terisi.</li>
          <li>Kerjakan tryout 8 soal berbagai tipe dengan timer 15 menit.</li>
          <li>Kumpulkan dan lihat nilainya.</li>
        </ul>
        <button class="primary" type="submit">Mulai sebagai siswa</button>
      </form>
      <form class="card" method="post" action="/auth/dev-login">
        <span class="ic"><svg viewBox="0 0 24 24"><path d="M3 5h18v12H3zM8 21h8M12 17v4"/></svg></span>
        <h2>Guru / admin sekolah</h2>
        <ul>
          <li>Lihat dasbor, kelas, siswa, dan bank soal sekolah contoh.</li>
          <li>Buat ujian lewat panduan 4 langkah.</li>
          <li>Pantau siswa yang sedang mengerjakan dan lihat analisis nilai.</li>
        </ul>
        <button type="submit">Masuk sebagai admin</button>
      </form>
    </div>` : `<div class="card" style="max-width:520px;margin:28px auto;text-align:center"><p>Demo sedang dimatikan.</p></div>`}
  `, { nav: false }));
});


function esc(s: string): string {
  return s.replace(/[&<>"']/g, (ch) => ({ "&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;" }[ch]!));
}
