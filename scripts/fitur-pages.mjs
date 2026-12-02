// Membuat halaman /fitur/ dan satu halaman per fitur utama sebagai HTML statis.
// Hasilnya ditulis ke src/fitur-pages.ts (di-commit, jadi Worker tidak perlu langkah build tambahan).
// Jalankan: node scripts/fitur-pages.mjs

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SITE = "https://cbt-yuk.web.id";
const APP = "CBT Yuk";
const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "fitur-pages.ts");

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Logo sama dengan LOGO_MARK di src/ui.ts (dipakai ulang agar halaman statis tampil sama).
const LOGO = `<svg class="logo" viewBox="0 0 32 32" aria-hidden="true"><path d="M23.1 8.9A10 10 0 1 0 23.1 23.1" fill="none" stroke="var(--brand)" stroke-width="6.4" stroke-linecap="round"/><circle cx="15.6" cy="16" r="3.1" fill="var(--brand)"/><path d="M19.6 16.6l2.6 2.6 6.4-6.8" fill="none" stroke="var(--brand)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>CBT <b>Yuk</b></span>`;

const FEATURES = [
  {
    slug: "bank-soal",
    name: "Bank Soal Ujian Online untuk Sekolah",
    desc: "Bank soal ujian online untuk sekolah: 7 tipe soal, unggah dari Word, format tebal dan pangkat ikut terbaca, serta kategori yang rapi.",
    lead: "Guru menyusun soal di satu tempat, lalu memakainya lagi untuk ujian berikutnya. Soal bisa diketik langsung atau diunggah dari file Word yang sudah berformat.",
    sections: [
      { h: "Tujuh tipe soal", items: [
        "Pilihan ganda dan pilihan ganda kompleks (lebih dari satu jawaban benar).",
        "Benar/salah, tabel kategori (Benar/Salah, Sesuai/Tidak Sesuai, atau label sendiri), dan isian.",
        "Uraian dan menjodohkan.",
      ] },
      { h: "Unggah dari Word", items: [
        "Unduh Template Word di jendela Upload, lalu isi soal sesuai contohnya.",
        "Format tebal, miring, pangkat (m²), dan indeks (H₂O) ikut terbaca.",
        "Pilih kategori tujuan sebelum menyimpan.",
      ] },
      { h: "Rapi per kategori", items: [
        "Ubah nama kategori dan atur poin per kategori.",
        "Centang beberapa soal untuk memindah atau menghapus sekaligus.",
        "Total poin tiap kategori tampil di atasnya.",
      ] },
    ],
    faq: [
      ["Bisa soal Bahasa Arab?", "Bisa. Tulisan Arab tampil dari kanan ke kiri dengan huruf yang lebih besar. Untuk soal Arab, gunakan Word, bukan PDF."],
      ["Soal hasil unggahan masuk kategori mana?", "Ke kategori yang dipilih di kolom Simpan ke kategori sebelum menyimpan. Soal yang salah tempat bisa dicentang lalu dipindahkan."],
      ["Bisa soal dengan label seperti Fakta/Opini?", "Bisa. Benar/salah tabel mendukung label seperti Sesuai/Tidak sesuai, Fakta/Opini, dan Ya/Tidak."],
    ],
  },
  {
    slug: "ujian-online",
    name: "Membuat Ujian Online untuk Sekolah",
    desc: "Buat ujian online dalam empat langkah: pilih kelas, pilih soal, atur jadwal dan token, lalu umumkan ke siswa lewat WhatsApp.",
    lead: "Ujian dibuat dalam empat langkah: judul dan durasi, kelas peserta, pilihan soal, lalu jadwal dan aturan.",
    sections: [
      { h: "Empat langkah", items: [
        "Isi judul dan durasi ujian.",
        "Pilih kelas yang menjadi peserta.",
        "Pilih soal dari kategori, atau unggah Word langsung.",
        "Atur jadwal dan aturan: acak soal, kunci bila curang, token, dan tampilkan nilai.",
      ] },
      { h: "Jadwal dan token", items: [
        "Ujian bisa dijadwalkan dengan waktu mulai dan waktu selesai.",
        "Token 6 huruf bisa dipasang dan berganti tiap 15 menit.",
        "Urutan soal dan pilihan diacak untuk tiap siswa.",
      ] },
      { h: "Umumkan dan administrasi", items: [
        "Ketuk Umumkan ke WA di detail ujian. Pesan berisi jadwal dan tautan masuk siap dikirim ke grup kelas.",
        "Daftar hadir dan berita acara bisa dicetak per kelas.",
        "Soal bisa dicetak langsung dari detail ujian.",
      ] },
    ],
    faq: [
      ["Apakah siswa perlu memasang aplikasi?", "Tidak. Siswa membuka tautan di browser HP atau komputer lab. Halaman ini juga bisa dipasang ke layar utama seperti aplikasi."],
      ["Bisa memberi tambahan waktu?", "Bisa. Pengawas dapat menambah 5 menit untuk siswa tertentu dari layar Pantau."],
      ["Apa yang terjadi saat waktu habis?", "Jawaban terkumpul otomatis. Siswa yang sudah membuka ujian mendapat tenggang 10 menit untuk jawaban yang belum terkirim."],
    ],
  },
  {
    slug: "pantau-ujian",
    name: "Pantau Ujian Online Secara Langsung",
    desc: "Pantau ujian online secara langsung: lihat status tiap siswa, tambah waktu, kirim chat, dan atur ulang ujian siswa dari satu layar.",
    lead: "Pengawas melihat semua siswa di satu layar: siapa yang belum mulai, sedang mengerjakan, terkunci, atau sudah selesai.",
    sections: [
      { h: "Status tiap siswa", items: [
        "Belum mulai, sedang mengerjakan, terkunci, dan selesai.",
        "Progres pengerjaan dan jumlah pelanggaran tiap siswa.",
        "Siswa yang sinyalnya putus tampak sebagai aktif beberapa menit lalu.",
      ] },
      { h: "Aksi per siswa", items: [
        "Kirim chat ke siswa.",
        "Tambah 5 menit.",
        "Jeda dan lanjutkan, kumpulkan paksa, atau reset (siswa mengulang dari awal).",
      ] },
      { h: "Token untuk ruangan", items: [
        "Kode 6 huruf tampil besar di layar Pantau dan berganti tiap 15 menit.",
        "Bacakan atau tulis di papan. Siswa membutuhkannya saat pertama kali mulai.",
      ] },
    ],
    faq: [
      ["Bagaimana membuka siswa yang terkunci?", "Kode buka 6 angka tampil merah di baris siswa tersebut. Bacakan kode itu ke siswa yang bersangkutan."],
      ["Siswa bisa mengulang ujian?", "Bisa. Reset membuat siswa mengulang ujian dari awal."],
    ],
  },
  {
    slug: "anti-curang",
    name: "Anti-Curang untuk Ujian Online Sekolah",
    desc: "Anti-curang untuk ujian online sekolah: layar penuh wajib, pelanggaran dicatat, siswa terkunci sampai dibuka pengawas, dan soal diacak.",
    lead: "Ujian berjalan di layar penuh. Setiap kejadian yang mencurigakan dicatat, dan siswa terkunci bila batas pelanggaran terlampaui.",
    sections: [
      { h: "Yang dicatat", items: [
        "Layar penuh wajib selama ujian.",
        "Pindah aplikasi atau split screen dicatat sebagai pelanggaran.",
        "Tombol kembali di browser juga dicatat.",
      ] },
      { h: "Yang dikunci", items: [
        "Setelah batas pelanggaran (bawaannya 3 kali), siswa terkunci.",
        "Pengawas membuka kunci dengan kode 6 angka dari layar Pantau.",
        "Bila pelanggaran berulang setelah dibuka, jawaban dikumpulkan otomatis.",
      ] },
      { h: "Sulit dicontek", items: [
        "Teks soal tidak bisa disalin.",
        "Terjemahan otomatis browser diblokir.",
        "Token berganti tiap 15 menit, dan urutan soal serta pilihan diacak per siswa.",
      ] },
    ],
    faq: [
      ["Apakah ini menjamin tidak ada kecurangan?", "Tidak ada sistem yang bisa menjamin itu. CBT Yuk membantu pengawas melihat dan membatasi kejadian, sementara pengawasan tetap dilakukan guru di ruangan."],
      ["Bagaimana jika siswa memakai HP sendiri?", "Siswa masuk dengan username dan PIN, tanpa email. Data siswa hanya terlihat oleh sekolahnya."],
    ],
  },
  {
    slug: "nilai-otomatis",
    name: "Nilai Otomatis untuk Ujian Sekolah",
    desc: "Nilai ujian otomatis untuk pilihan ganda, isian, dan menjodohkan, dengan rekap Excel per mapel dan analisis per butir soal.",
    lead: "Pilihan ganda, isian, benar/salah, dan menjodohkan dinilai langsung setelah siswa mengumpulkan. Jawaban uraian dinilai guru soal per soal.",
    sections: [
      { h: "Penilaian", items: [
        "Nilai otomatis untuk semua tipe soal kecuali uraian.",
        "Nilai uraian diberikan guru per soal dari detail ujian.",
        "Nilai bisa tampil di layar selesai bila guru mengizinkan.",
      ] },
      { h: "Unduh ke Excel", items: [
        "Nilai per ujian bisa diunduh dalam format Excel.",
        "Dashboard menyediakan rekap nilai Excel dengan lembar Detail Nilai dan lembar Rekap per Mapel.",
      ] },
      { h: "Analisis soal", items: [
        "Analisis soal menampilkan data per butir soal, termasuk pilihan pengecoh.",
        "Guru bisa melihat soal mana yang paling sering dijawab salah.",
      ] },
    ],
    faq: [
      ["Bagaimana menilai jawaban uraian?", "Buka detail ujian, lalu pilih Nilai uraian untuk menilai jawaban esai satu per satu."],
      ["Apakah nilai langsung terlihat siswa?", "Hanya bila guru mengizinkan. Nilai tampil di layar selesai sesuai pengaturan ujian."],
    ],
  },
  {
    slug: "impor-siswa-kartu-login",
    name: "Impor Siswa dan Kartu Login CBT",
    desc: "Impor siswa dari Excel dan cetak kartu login. Username dan PIN dibuat otomatis, kartu tercetak rapi di A4 dengan logo sekolah.",
    lead: "Siswa bisa dimasukkan sekaligus dari Excel. Username dan PIN dibuat otomatis, lalu kartu login siap dicetak.",
    sections: [
      { h: "Impor dari Excel", items: [
        "Unduh template Excel dari menu Siswa.",
        "Isi nama dan kelas. NISN boleh dikosongkan.",
        "Kelas, username, dan PIN dibuat otomatis. Bila NISN diisi, NISN dipakai sebagai username.",
      ] },
      { h: "Kartu login", items: [
        "Buka kelas, lalu pilih Cetak kartu login.",
        "Kartu memuat nama, username, PIN, dan logo sekolah.",
        "Kartu tercetak dua kolom di kertas A4, dan juga bisa dikirim per siswa lewat WhatsApp.",
      ] },
      { h: "Lupa PIN", items: [
        "Siswa menekan Lupa PIN di halaman masuk.",
        "Siswa lalu menghubungi operator sekolah lewat tombol WhatsApp.",
      ] },
    ],
    faq: [
      ["Apakah PIN siswa bisa diganti?", "Ya. Mencetak kartu login untuk satu kelas mengganti PIN siswa di kelas itu dengan PIN baru."],
      ["Siswa masuk dengan apa?", "Username atau NISN, lalu PIN yang tertera di kartu login."],
    ],
  },
  {
    slug: "internet-putus",
    name: "Ujian Online Saat Internet Putus",
    desc: "Ujian online tetap jalan saat internet sekolah putus. Jawaban tersimpan di perangkat siswa lalu terkirim otomatis saat tersambung.",
    lead: "Siswa yang sudah membuka ujian tetap bisa mengerjakan walaupun sinyal hilang. Jawaban disimpan di perangkat dan terkirim otomatis saat tersambung lagi.",
    sections: [
      { h: "Saat sinyal hilang", items: [
        "Siswa yang sudah membuka ujian tetap bisa melanjutkan mengerjakan.",
        "Jawaban tersimpan di HP atau komputer siswa.",
      ] },
      { h: "Saat tersambung lagi", items: [
        "Jawaban yang tersimpan terkirim otomatis.",
        "Di layar Pantau, siswa tampak aktif beberapa menit lalu sampai tersambung lagi.",
      ] },
      { h: "Batas waktu", items: [
        "Ada tenggang 10 menit setelah waktu habis untuk jawaban yang belum terkirim.",
      ] },
    ],
    faq: [
      ["Apakah siswa harus membuka ujian sebelum sinyal putus?", "Ya. Siswa yang sudah membuka ujian bisa melanjutkan saat sinyal hilang. Siswa yang belum membuka tetap membutuhkan koneksi untuk masuk."],
      ["Apakah jawaban bisa hilang?", "Jawaban disimpan di perangkat siswa dan dikirim saat tersambung, dalam batas tenggang waktu setelah ujian berakhir."],
    ],
  },
];

const INDEX = {
  slug: "",
  name: "Fitur Aplikasi CBT Sekolah",
  desc: "Fitur CBT Yuk untuk ujian sekolah: bank soal, ujian terjadwal, pantau langsung, anti-curang, nilai otomatis, dan kartu login siswa.",
  lead: "CBT Yuk adalah aplikasi ujian berbasis komputer untuk SD, SMP, dan SMA. Berikut fitur utamanya, dari menyiapkan soal sampai nilai keluar.",
};

// Batas SEO: judul (dengan akhiran merek) maks. 60 karakter, deskripsi maks. 155.
const fullTitle = (name) => `${name} · ${APP}`;
for (const p of [INDEX, ...FEATURES]) {
  if (fullTitle(p.name).length > 60) throw new Error(`Judul terlalu panjang: ${p.name}`);
  if (p.desc.length > 155) throw new Error(`Deskripsi terlalu panjang: ${p.name}`);
  if (/gratis/i.test(JSON.stringify(p))) throw new Error(`Kata terlarang di: ${p.name}`);
  if (/[—–]/.test(JSON.stringify(p))) throw new Error(`Tanda pisah panjang di: ${p.name}`);
}

const CSS = `
:root{color-scheme:light;--brand:#2563EB;--fg:#0F172A;--mut:#64748B;--paper:#F5F7FB;--surface:#FFFFFF;--line:#E4E8F0;--soft:#EAF1FE;--shadow:0 1px 2px rgba(15,23,42,.04),0 6px 20px rgba(15,23,42,.05)}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){color-scheme:dark;--fg:#E6E9F2;--mut:#94A3B8;--paper:#0A0F1C;--surface:#111827;--line:#1F2A40;--soft:#16233D;--shadow:0 1px 2px rgba(0,0,0,.3)}}
:root[data-theme="dark"]{color-scheme:dark;--fg:#E6E9F2;--mut:#94A3B8;--paper:#0A0F1C;--surface:#111827;--line:#1F2A40;--soft:#16233D;--shadow:0 1px 2px rgba(0,0,0,.3)}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--paper);color:var(--fg);font:16px/1.6 "Plus Jakarta Sans",system-ui,-apple-system,"Segoe UI",sans-serif;overflow-wrap:anywhere}
a{color:var(--brand)}
.wrap{max-width:760px;margin:0 auto;padding:0 16px 40px}
.top{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 0}
.brand{display:inline-flex;align-items:center;gap:8px;font-size:18px;color:var(--fg);text-decoration:none;font-weight:600}
.brand b{color:var(--brand)}
.logo{width:28px;height:28px}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:10px 18px;border-radius:12px;border:1.5px solid var(--line);background:var(--surface);color:var(--fg);font-weight:700;text-decoration:none;font-size:15px}
.btn.primary{background:var(--brand);border-color:var(--brand);color:#fff}
.crumbs{font-size:14px;color:var(--mut);padding:8px 0 4px}
.crumbs a{color:var(--mut)}
h1{font-size:clamp(28px,7vw,38px);line-height:1.15;letter-spacing:-.02em;margin:12px 0 10px}
h2{font-size:21px;margin:0 0 10px;line-height:1.3}
.lead{font-size:17px;color:var(--mut);margin:0 0 20px}
.cta{display:grid;gap:10px;margin:0 0 28px}
@media (min-width:520px){.cta{display:flex;flex-wrap:wrap}}
.cta .btn{width:100%}
@media (min-width:520px){.cta .btn{width:auto}}
.card{background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:18px;box-shadow:var(--shadow);margin:0 0 16px}
.card ul{margin:0;padding-left:20px}
.card li{margin:6px 0}
details{border-top:1px solid var(--line);padding:12px 0}
details:first-of-type{border-top:none;padding-top:0}
summary{font-weight:700;cursor:pointer;min-height:44px;display:flex;align-items:center}
details p{margin:6px 0 0;color:var(--mut)}
.grid{display:grid;gap:12px;grid-template-columns:1fr;padding:0;margin:0;list-style:none}
@media (min-width:560px){.grid{grid-template-columns:1fr 1fr}}
.grid a{display:block;height:100%;transition:border-color .15s,transform .15s;background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:16px;text-decoration:none;color:var(--fg);box-shadow:var(--shadow)}
.grid a:hover{border-color:var(--brand);transform:translateY(-1px)}
.grid a svg{width:36px;height:36px;padding:7px;border-radius:10px;background:var(--soft);fill:none;stroke:var(--brand);stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;display:block;margin-bottom:10px}
.grid a strong{display:block;color:var(--fg);font-size:16.5px;margin-bottom:4px}
.grid a span{color:var(--mut);font-size:14.5px}
.foot{border-top:1px solid var(--line);margin-top:32px;padding:18px 0;font-size:14px;color:var(--mut)}
.foot a{color:var(--mut);margin-right:12px;display:inline-block;padding:4px 0}
`;

const pageHtml = ({ path, name, desc, body, crumbs, jsonLd }) => {
  const url = SITE + path;
  const title = fullTitle(name);
  const crumbHtml = crumbs.map(([label, href], i) =>
    i === crumbs.length - 1 ? `<span>${esc(label)}</span>` : `<a href="${href}">${esc(label)}</a>`).join(" / ");
  const ld = jsonLd ?? {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map(([label, href], i) => ({ "@type": "ListItem", position: i + 1, name: label, item: SITE + (href || path) })),
  };
  return `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="index,follow">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${APP}">
<meta property="og:locale" content="id_ID">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta name="twitter:card" content="summary">
<meta name="theme-color" content="#F5F7FB">
<link rel="icon" href="/icon-192.svg" type="image/svg+xml">
<script>try{var t=localStorage.getItem('theme');if(t==='dark'||t==='light')document.documentElement.setAttribute('data-theme',t)}catch(e){}</script>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap">
<style>${CSS}</style>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
<div class="wrap">
<header class="top"><a class="brand" href="/">${LOGO}</a><a class="btn" href="/masuk">Masuk</a></header>
<nav class="crumbs" aria-label="Jejak">${crumbHtml}</nav>
<main>
${body}
</main>
<footer class="foot"><a href="/">Beranda</a><a href="/fitur/">Fitur</a><a href="/panduan">Panduan</a><a href="/tentang">Tentang dan kontak</a></footer>
</div>
</body>
</html>
`;
};

const SOFTWARE_LD = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: APP,
  applicationCategory: "EducationalApplication",
  operatingSystem: "Web",
  description: INDEX.desc,
  url: SITE,
  inLanguage: "id",
  publisher: { "@type": "Organization", name: "Bantu Guru Yuk", url: "https://bantuguruyuk.web.id" },
};

const cta = `<div class="cta"><a class="btn primary" href="/demo">Coba demo</a><a class="btn" href="/masuk">Masuk / Daftar</a></div>`;

const renderFeature = (f) => {
  const related = FEATURES.filter((x) => x.slug !== f.slug);
  const body = `
<h1>${esc(f.name)}</h1>
<p class="lead">${esc(f.lead)}</p>
${cta}
${f.sections.map((s) => `<section class="card"><h2>${esc(s.h)}</h2><ul>${s.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul></section>`).join("\n")}
<section class="card"><h2>Tanya-jawab</h2>${f.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</section>
<section><h2>Fitur lainnya</h2><ul class="grid">${related.map((x) => `<li><a href="/fitur/${x.slug}"><strong>${esc(x.name)}</strong><span>${esc(x.desc)}</span></a></li>`).join("")}</ul></section>
`;
  return pageHtml({
    path: `/fitur/${f.slug}`,
    name: f.name,
    desc: f.desc,
    body,
    crumbs: [["Beranda", "/"], ["Fitur", "/fitur/"], [f.name, ""]],
  });
};

// Kartu ringkas di /fitur/: judul pendek dan kalimat biasa (judul SEO panjang tetap dipakai di halaman tiap fitur).
const CARDS = {
  "bank-soal": ["Bank soal", "Ketik soal atau unggah dari Word. Tujuh tipe soal, tersimpan per kategori dan bisa dipakai lagi.", "M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2zM4 21V5M8 7h6"],
  "ujian-online": ["Buat ujian", "Pilih kelas dan soal, atur jadwal dan token, lalu bagikan ke siswa lewat WhatsApp.", "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5"],
  "pantau-ujian": ["Pantau langsung", "Lihat siapa yang sedang mengerjakan, tambah waktu, kirim pesan, atau buka kunci siswa dari satu layar.", "M3 12h4l3-8 4 16 3-8h4"],
  "anti-curang": ["Anti-curang", "Layar penuh wajib, keluar layar tercatat, dan siswa terkunci sampai pengawas membuka. Soal dan pilihan diacak.", "M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z"],
  "nilai-otomatis": ["Nilai otomatis", "PG, isian, dan menjodohkan dinilai begitu siswa mengumpulkan. Ada rekap Excel dan analisis tiap butir soal.", "M5 12l4 4 10-10"],
  "impor-siswa-kartu-login": ["Siswa dan kartu login", "Impor siswa dari Excel. Username dan PIN dibuat otomatis, kartu login siap cetak di A4.", "M3 5h18v14H3zM7 10h4M7 14h6M15 9h3v4h-3z"],
  "internet-putus": ["Tahan internet putus", "Jawaban tersimpan di HP siswa dan terkirim sendiri begitu sinyal kembali.", "M2 8.5a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0M12 19h.01"],
};
const EXTRA_CARD = ["/latihan", "Latihan TKA SD", "6 paket Matematika dan Bahasa Indonesia, 30 soal per paket, lengkap dengan pembahasan. Bisa dikerjakan tanpa daftar.", "M4 20h4l11-11-4-4L4 16zM13 7l4 4"];
const card = (href, t, d, ic) => `<li><a href="${href}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ic}"/></svg><strong>${esc(t)}</strong><span>${esc(d)}</span></a></li>`;

const renderIndex = () => {
  const body = `
<h1>Fitur CBT Yuk untuk ujian sekolah</h1>
<p class="lead">${esc(INDEX.lead)}</p>
${cta}
<section><h2>Pilih fitur</h2><ul class="grid">${FEATURES.map((x) => { const c = CARDS[x.slug] || [x.name, x.desc, "M5 12h14"]; return card(`/fitur/${x.slug}`, c[0], c[1], c[2]); }).join("")}${card(...EXTRA_CARD)}</ul></section>
`;
  return pageHtml({
    path: "/fitur/",
    name: INDEX.name,
    desc: INDEX.desc,
    body,
    crumbs: [["Beranda", "/"], ["Fitur", ""]],
    jsonLd: SOFTWARE_LD,
  });
};

const pages = { "": renderIndex() };
for (const f of FEATURES) pages[f.slug] = renderFeature(f);

const sitemapPaths = ["/fitur/", ...FEATURES.map((f) => `/fitur/${f.slug}`)];

const out = `// File ini dibuat otomatis oleh scripts/fitur-pages.mjs. Jangan diedit langsung.
// Kunci "" adalah /fitur/, kunci lain adalah slug fitur (/fitur/<slug>).

export const FITUR_PAGES: Record<string, string> = ${JSON.stringify(pages, null, 2)};

export const FITUR_SITEMAP_PATHS: string[] = ${JSON.stringify(sitemapPaths, null, 2)};
`;

writeFileSync(OUT, out);
console.log(`Tertulis ${Object.keys(pages).length} halaman ke ${OUT}`);
