// tka-yuk.web.id: halaman depan latihan soal TKA SD. Worker terpisah dari CBT Yuk (cbt-yuk.web.id).
// Semua angka di halaman dihitung dari data soal (latihan-paket.ts), tidak ada angka yang ditulis tangan.
import { Hono } from "hono";
import { MAPEL, PAKET } from "./latihan-paket";
import { SHOTS } from "./shots";

type Env = { SITE_URL?: string; LATIHAN_BASE?: string };
export const app = new Hono<{ Bindings: Env }>();

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
// Teks soal memakai **tebal** dan \n; diubah menjadi HTML aman.
const fmt = (s: string) => esc(s).replace(/\*\*([^*]+?)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>");

const SITE = "https://tka-yuk.web.id";
const CBT = "https://cbt-yuk.web.id";
const GROUP = "https://chat.whatsapp.com/IncXzLhpxfa5gjB3JOVORF";
const CHANNEL = "https://whatsapp.com/channel/0029VbEGfOh1XquXeYnHCw2V";
const TIKTOK = "https://www.tiktok.com/@pak.choyy";

const nSoal = PAKET.reduce((a, p) => a + p.qs.length, 0);
const menit = PAKET[0].minutes;
const perPaket = PAKET[0].qs.length;
const bentuk = new Set(PAKET.flatMap((p) => p.qs.map((q) => q.t))).size;

// Contoh pembahasan: soal pilihan ganda pertama di Paket 1 Matematika yang tanpa pecahan/gambar dan punya baris "Trik".
const sample = (() => {
  for (const q of PAKET[0].qs) {
    if (q.t === "pg" && !/\//.test(q.q) && !(q as { fig?: string }).fig && !q.stim && q.why.includes("**Trik:**")) return q;
  }
  return PAKET[0].qs.find((q) => q.t === "pg")!;
})();

const num = (p: { title: string }) => p.title.split(" · ").pop()!;
const ICON = {
  img: "M4 5h16v14H4zM4 15l5-5 4 4 3-3 4 4M9 9h.01",
  forms: "M5 6h14M5 12h14M5 18h9",
  why: "M12 3a7 7 0 0 0-4 12.7V18h8v-2.3A7 7 0 0 0 12 3zM9 21h6",
  chart: "M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3",
  phone: "M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
};
const svg = (d: string) => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;

const MARK = `<svg class="mark" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="var(--pri)"/><path d="M9 17l5 5 9-11" fill="none" stroke="var(--pri-ink)" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const FAQ: Array<[string, string]> = [
  ["Apakah ini soal TKA yang asli?", `Bukan. Soal dibuat sendiri mengikuti kisi-kisi TKA SD (Keputusan Kepala BSKAP Nomor 47/H/AN/2025): elemen materi, level kognitif, dan bentuk soalnya sama. Isinya latihan, bukan soal resmi.`],
  ["Perlu daftar atau login?", `Tidak. Pilih paket dan langsung kerjakan. Jawabanmu tersimpan di perangkat yang kamu pakai, jadi kalau halaman tertutup tidak sengaja, kamu bisa lanjut.`],
  ["Berapa lama satu paket?", `${perPaket} soal dalam ${menit} menit, sama seperti TKA. Timer berjalan di layar, dan soal yang belum selesai dinilai kosong saat waktu habis.`],
  ["Bentuk soalnya apa saja?", `Pilihan ganda, pilihan ganda kompleks (jawaban benar lebih dari satu), dan soal kategori seperti Benar/Salah atau Sesuai/Tidak Sesuai. Soal kompleks dan kategori dinilai benar hanya bila semua pilihannya tepat.`],
  ["Bisa dikerjakan di HP?", `Bisa. Tampilannya dibuat untuk layar HP dulu, lengkap dengan gambar, tabel, dan rumus. Di komputer, latihan berjalan dalam layar penuh seperti ujian berbasis komputer.`],
  ["Saya guru. Bisa membuat ujian sendiri?", `Bisa lewat CBT Yuk (cbt-yuk.web.id): unggah soal dari Word, bagikan kartu login ke siswa, dan lihat nilainya otomatis.`],
];

const CSS = `
:root{--bg:#FAF8F4;--surface:#FFFFFF;--fg:#0F1B2D;--mut:#4F5D6E;--line:#E4DFD3;--pri:#0F766E;--pri-ink:#FFFFFF;--soft:#E3F2EF;--hl:#FDE68A;--mtk:#2563EB;--bi:#BE185D;--ok:#15803D;color-scheme:light}
@media (prefers-color-scheme:dark){:root{--bg:#0B1220;--surface:#111A2B;--fg:#E8EEF7;--mut:#A3B1C4;--line:#22304A;--pri:#2DD4BF;--pri-ink:#04211E;--soft:#0F2B2A;--mtk:#60A5FA;--bi:#F472B6;--ok:#4ADE80;color-scheme:dark}}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%;scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.6 "Plus Jakarta Sans",system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}
h1,h2,h3{text-wrap:balance;letter-spacing:-.02em;margin:0}p{margin:0;text-wrap:pretty}a{color:inherit}
.skip{position:absolute;left:12px;top:-60px;background:var(--surface);padding:10px 14px;border-radius:10px;font-weight:700;z-index:50}.skip:focus{top:12px}
a:focus-visible,summary:focus-visible,button:focus-visible{outline:3px solid var(--pri);outline-offset:3px;border-radius:8px}
.wrap{max-width:1080px;margin:0 auto;padding:0 20px}
header.top{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 0}
.brand{display:flex;align-items:center;gap:10px;font-weight:800;font-size:20px;text-decoration:none;letter-spacing:-.02em}.brand b{color:var(--pri)}.mark{width:34px;height:34px}
nav.menu{display:flex;align-items:center;gap:6px}nav.menu a{display:inline-flex;align-items:center;min-height:44px;padding:0 12px;font-weight:600;font-size:15px;text-decoration:none;color:var(--mut);border-radius:10px}
@media(hover:hover) and (pointer:fine){nav.menu a:hover{color:var(--fg)}}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:0 22px;border-radius:12px;font-weight:700;font-size:16px;text-decoration:none;border:1.5px solid var(--line);background:var(--surface);color:var(--fg);transition:transform .12s cubic-bezier(.2,0,0,1),background-color .15s}
.btn:active{transform:scale(.96)}.btn.pri{background:var(--pri);border-color:var(--pri);color:var(--pri-ink)}
@media(hover:hover) and (pointer:fine){.btn.pri:hover{filter:brightness(1.08)}.btn:not(.pri):hover{border-color:var(--fg)}}
.hero{display:grid;grid-template-columns:1.15fr .85fr;gap:48px;align-items:center;padding:36px 0 56px}
.tag{display:inline-block;background:var(--hl);color:#3B2A00;font-weight:800;font-size:13.5px;padding:6px 12px;border-radius:8px;margin-bottom:18px}
.hero h1{font-size:clamp(34px,5.2vw,56px);line-height:1.05}.hero h1 em{font-style:normal;color:var(--pri)}
.lead{font-size:clamp(17px,2.2vw,19px);color:var(--mut);margin:18px 0 28px;max-width:52ch}
.cta{display:flex;gap:12px;flex-wrap:wrap}.note{margin-top:16px;font-size:14px;color:var(--mut)}
.shot{justify-self:center;width:min(100%,290px);border-radius:30px;outline:1px solid rgba(0,0,0,.12);outline-offset:-1px;box-shadow:0 24px 48px -28px rgba(15,27,45,.45);background:var(--surface)}
@media(prefers-color-scheme:dark){.shot{outline-color:rgba(255,255,255,.14)}}
.shot img{display:block;width:100%;height:auto;border-radius:30px}
.stats{display:grid;grid-template-columns:repeat(4,1fr);border:1px solid var(--line);background:var(--surface);border-radius:20px;overflow:hidden;margin-bottom:72px}
.stats div{padding:20px 22px;border-left:1px solid var(--line)}.stats div:first-child{border-left:0}
.stats b{display:block;font-size:clamp(28px,4vw,40px);letter-spacing:-.03em;line-height:1.1;font-variant-numeric:tabular-nums}.stats span{font-size:14px;color:var(--mut)}
section{margin-bottom:72px}.sh{max-width:60ch;margin-bottom:28px}.sh h2{font-size:clamp(26px,3.6vw,36px);line-height:1.12}.sh p{color:var(--mut);margin-top:10px}
.mapel{margin-bottom:34px}.mapel h3{display:flex;align-items:center;gap:10px;font-size:20px;margin-bottom:4px}.mapel .dot{width:12px;height:12px;border-radius:4px;background:var(--c)}.mapel>p{color:var(--mut);font-size:15px;margin-bottom:14px}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
.card{background:var(--surface);border:1px solid var(--line);border-top:4px solid var(--c);border-radius:16px;padding:20px;display:flex;flex-direction:column;gap:6px;text-decoration:none}
.card b{font-size:20px;letter-spacing:-.01em}.card small{font-size:14px;color:var(--mut)}.card .go{margin-top:12px;display:flex;align-items:center;justify-content:center;min-height:46px;border-radius:10px;background:var(--c);color:#fff;font-weight:700}
.card[data-m=bi] .go{background:#BE185D}.card[data-m=mtk] .go{background:#1D4ED8}
@media(hover:hover) and (pointer:fine){.card{transition:transform .15s,border-color .15s}.card:hover{transform:translateY(-2px)}}
.how{background:var(--pri);color:var(--pri-ink);border-radius:28px;padding:clamp(24px,5vw,48px)}.how h2{color:inherit}.how .sh p{color:inherit;opacity:.9}
.steps{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(3,1fr);gap:22px;counter-reset:s}
.steps li{counter-increment:s;display:flex;flex-direction:column;gap:6px}.steps li::before{content:counter(s);width:38px;height:38px;border-radius:50%;background:var(--pri-ink);color:var(--pri);display:grid;place-items:center;font-weight:800;margin-bottom:6px}
.steps b{font-size:18px}.steps span{opacity:.92;font-size:15.5px}
.demo{display:grid;grid-template-columns:.9fr 1.1fr;gap:36px;align-items:center}
.q{background:var(--surface);border:1px solid var(--line);border-radius:20px;padding:22px}.q .lab{font-size:13px;font-weight:700;color:var(--mut);margin-bottom:8px}
.q p.t{font-size:17px;font-weight:600}.opts{list-style:none;padding:0;margin:14px 0;display:grid;gap:8px}
.opts li{display:flex;gap:12px;align-items:center;border:1.5px solid var(--line);border-radius:12px;padding:10px 12px;font-size:15.5px}
.opts li i{font-style:normal;width:28px;height:28px;border-radius:50%;border:2px solid var(--mut);display:grid;place-items:center;font-size:13px;font-weight:800;flex:0 0 auto}
.opts li.ok{border-color:var(--ok);background:color-mix(in srgb,var(--ok) 10%,transparent)}.opts li.ok i{background:var(--ok);border-color:var(--ok);color:#fff}
.opts li .k{margin-left:auto;font-size:13px;font-weight:700;color:var(--ok);white-space:nowrap}
.why{border-left:4px solid var(--pri);background:var(--soft);padding:12px 14px;border-radius:0 12px 12px 0;font-size:15.5px}.why b:first-child{display:block;margin-bottom:2px}
.feats{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;list-style:none;padding:0;margin:0}
.feats li{background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:20px}.feats .ic{width:42px;height:42px;border-radius:12px;background:var(--soft);color:var(--pri);display:grid;place-items:center;margin-bottom:12px}
.feats b{display:block;font-size:17px;margin-bottom:4px}.feats span{color:var(--mut);font-size:15px}
.guru{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;border:1.5px solid var(--line);background:var(--surface);border-radius:20px;padding:22px 24px}.guru p{max-width:56ch}.guru b{display:block;font-size:18px;margin-bottom:2px}.guru span{color:var(--mut);font-size:15px}
.faq{display:grid;grid-template-columns:.8fr 1.2fr;gap:32px;align-items:start}.faq-l{position:sticky;top:24px}
details{background:var(--surface);border:1px solid var(--line);border-radius:14px;margin-bottom:10px}
summary{cursor:pointer;list-style:none;padding:16px 48px 16px 18px;font-weight:700;position:relative;min-height:48px}summary::-webkit-details-marker{display:none}
summary::after{content:"+";position:absolute;right:18px;top:50%;transform:translateY(-50%);font-size:22px;color:var(--pri);font-weight:600}details[open] summary::after{content:"–"}
details p{padding:0 18px 16px;color:var(--mut)}
footer{background:var(--pri);color:var(--pri-ink);margin-top:24px}footer .wrap{padding-top:36px;padding-bottom:28px;display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:24px}
footer .brand b{color:inherit}footer .mark rect{fill:var(--pri-ink)}footer .mark path{stroke:var(--pri)}
footer p.d{font-size:14.5px;opacity:.9;margin-top:10px;max-width:38ch}footer h4{margin:4px 0 6px;font-size:14px}
footer a{display:flex;align-items:center;min-height:44px;text-decoration:none;font-size:15px}footer a:hover{text-decoration:underline}
footer .bot{grid-column:1/-1;border-top:1px solid rgba(255,255,255,.25);padding-top:14px;font-size:13.5px;opacity:.95}
@media(prefers-color-scheme:dark){footer .bot{border-color:rgba(0,0,0,.25)}}
@media(max-width:860px){.hero{grid-template-columns:1fr;gap:32px;padding-top:12px}.shot{width:min(100%,260px)}.stats{grid-template-columns:1fr 1fr}.stats div:nth-child(3){border-left:0}.stats div:nth-child(n+3){border-top:1px solid var(--line)}
.steps,.feats{grid-template-columns:1fr}.demo,.faq{grid-template-columns:1fr}.faq-l{position:static}footer .wrap{grid-template-columns:1fr 1fr}footer .wrap>div:first-child{grid-column:1/-1}nav.menu a.hide{display:none}}
@media(max-width:520px){.cta .btn{flex:1 1 100%}.grid{gap:8px}.card{padding:14px 12px;border-radius:14px}.card b{font-size:17px}.card small{font-size:13px;line-height:1.35}.card .go{min-height:48px;margin-top:8px}}
@media(prefers-reduced-motion:reduce){*{transition:none!important;scroll-behavior:auto!important}}
@media print{.skip,nav.menu,.cta{display:none}}
`;

function page(siteUrl: string, latihan: string): string {
  const canon = siteUrl.replace(/\/$/, "") + "/";
  const title = `Latihan Soal TKA SD Matematika & Bahasa Indonesia + Pembahasan · TKA Yuk`;
  const desc = `${PAKET.length} paket latihan TKA SD sesuai kisi-kisi: ${perPaket} soal, ${menit} menit, soal bergambar, nilai dan pembahasan setiap nomor. Tanpa daftar.`;
  const ld = JSON.stringify([
    { "@context": "https://schema.org", "@type": "WebSite", name: "TKA Yuk", url: canon, inLanguage: "id", description: desc },
    { "@context": "https://schema.org", "@type": "ItemList", name: "Paket latihan TKA SD", itemListElement: PAKET.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.title.replace(/ · /g, " "), url: `${latihan}/latihan/${p.id}` })) },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ]).replace(/</g, "\\u003c");
  const L = "ABCD";
  const s = sample as Extract<typeof sample, { t: "pg" }>;
  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${esc(canon)}">
<meta name="theme-color" content="#FAF8F4" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#0B1220" media="(prefers-color-scheme: dark)">
<meta property="og:type" content="website"><meta property="og:locale" content="id_ID"><meta property="og:site_name" content="TKA Yuk"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${esc(canon)}">
<meta property="og:image" content="${esc(canon)}img/tka-gambar.webp"><meta name="twitter:card" content="summary">
<link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=optional">
<script type="application/ld+json">${ld}</script><style>${CSS}</style></head><body>
<a class="skip" href="#isi">Lewati ke isi</a>
<div class="wrap"><header class="top"><a class="brand" href="/" aria-label="TKA Yuk, beranda">${MARK}<span>TKA <b>Yuk</b></span></a>
<nav class="menu" aria-label="Menu utama"><a class="hide" href="#paket">Paket</a><a class="hide" href="#cara">Cara kerja</a><a class="hide" href="#faq">Tanya jawab</a><a class="btn pri" style="min-height:44px;padding:0 16px;font-size:15px" href="#paket">Mulai latihan</a></nav></header>
<main id="isi" tabindex="-1" style="outline:none">
<section class="hero" style="margin:0"><div><span class="tag">Latihan TKA SD kelas 6</span>
<h1>Latihan soal TKA SD, <em>lengkap dengan pembahasan</em> di setiap nomor</h1>
<p class="lead">Matematika dan Bahasa Indonesia, ${perPaket} soal dalam ${menit} menit per paket, mengikuti kisi-kisi resmi. Kerjakan seperti ujian sungguhan, lalu pelajari kenapa jawabanmu benar atau salah.</p>
<div class="cta"><a class="btn pri" href="#paket">Pilih paket latihan</a><a class="btn" href="#contoh">Lihat contoh pembahasan</a></div>
<p class="note">Tanpa daftar dan tanpa login. Soal latihan, bukan soal resmi TKA.</p></div>
<div class="shot"><img src="/img/tka-gambar.webp" width="585" height="1170" alt="Tampilan soal latihan di HP: pilihan ganda dengan gambar bangun datar pada kertas berpetak" fetchpriority="high"></div></section>
<div class="stats" role="list" aria-label="Isi latihan"><div role="listitem"><b>${PAKET.length}</b><span>paket latihan</span></div><div role="listitem"><b>${nSoal}</b><span>soal dengan pembahasan</span></div><div role="listitem"><b>${menit}</b><span>menit per paket, seperti TKA</span></div><div role="listitem"><b>${bentuk}</b><span>bentuk soal: PG, PG kompleks, kategori</span></div></div>
<section id="paket" aria-labelledby="hp"><div class="sh"><h2 id="hp">Pilih paket latihan</h2><p>Satu paket sama dengan satu kali simulasi. Mulai dari Paket 1, atau langsung loncat ke yang kamu mau.</p></div>
${MAPEL.map((m, mi) => `<div class="mapel" style="--c:${mi === 0 ? "var(--mtk)" : "var(--bi)"}"><h3><span class="dot" aria-hidden="true"></span>${esc(m.name)}</h3><p>${esc(m.sub)}</p>
<div class="grid">${m.pakets.map((p) => `<a class="card" data-m="${mi === 0 ? "mtk" : "bi"}" href="${esc(latihan)}/latihan/${esc(p.id)}" aria-label="Mulai ${esc(m.name)} ${esc(num(p))}"><b>${esc(num(p))}</b><small>${p.qs.length} soal<br>${p.minutes} menit</small><span class="go" aria-hidden="true">Mulai</span></a>`).join("")}</div></div>`).join("")}
</section>
<section id="cara" class="how" aria-labelledby="hc"><div class="sh"><h2 id="hc">Cara kerjanya</h2><p>Tiga langkah, tanpa perlu akun.</p></div>
<ol class="steps"><li><b>Pilih paket</b><span>Matematika atau Bahasa Indonesia, mulai dari paket mana saja.</span></li><li><b>Kerjakan ${menit} menit</b><span>Layar penuh dengan timer, daftar nomor, dan tombol ragu-ragu seperti ujian berbasis komputer.</span></li><li><b>Lihat nilai dan pembahasan</b><span>Nilai per elemen materi muncul, lalu tiap soal punya kunci, langkah pengerjaan, dan satu trik.</span></li></ol></section>
<section id="contoh" aria-labelledby="hx"><div class="demo"><div class="sh" style="margin:0"><h2 id="hx">Salah itu wajar. Yang penting tahu sebabnya.</h2><p>Setiap soal dibahas langkah demi langkah, ditutup satu trik singkat yang bisa dipakai di soal serupa. Ini salah satu contohnya, dari ${esc(PAKET[0].title.replace(/ · /g, " "))}.</p></div>
<div class="q"><p class="lab">${esc(sample.tag)}</p><p class="t">${fmt(sample.q)}</p>
<ul class="opts">${s.opts.map((o, i) => `<li${i === s.ans ? ' class="ok"' : ""}><i>${L[i]}</i><span>${esc(o)}</span>${i === s.ans ? '<span class="k">Kunci</span>' : ""}</li>`).join("")}</ul>
<div class="why"><b>Pembahasan</b>${fmt(sample.why)}</div></div></div></section>
<section aria-labelledby="hf"><div class="sh"><h2 id="hf">Dibuat supaya terasa seperti ujian</h2></div><ul class="feats">
<li><span class="ic">${svg(ICON.img)}</span><b>Soal bergambar</b><span>Diagram, bangun datar, peta, tabel, dan poster, bukan hanya soal teks.</span></li>
<li><span class="ic">${svg(ICON.forms)}</span><b>Tiga bentuk soal TKA</b><span>Pilihan ganda, pilihan ganda kompleks, dan soal kategori Benar/Salah atau Sesuai/Tidak Sesuai.</span></li>
<li><span class="ic">${svg(ICON.why)}</span><b>Pembahasan setiap nomor</b><span>Kunci, langkah pengerjaan, alasan pilihan lain salah, dan satu trik.</span></li>
<li><span class="ic">${svg(ICON.chart)}</span><b>Nilai per elemen</b><span>Tahu bagian mana yang sudah kuat dan mana yang perlu diulang.</span></li>
<li><span class="ic">${svg(ICON.phone)}</span><b>Nyaman di HP</b><span>Dirancang untuk layar kecil. Jawaban tersimpan di perangkat bila halaman tertutup.</span></li>
<li><span class="ic">${svg(ICON.user)}</span><b>Tanpa daftar</b><span>Buka, pilih paket, kerjakan. Tidak ada data pribadi yang diminta.</span></li></ul></section>
<section aria-label="Untuk guru"><div class="guru"><p><b>Bapak/Ibu guru?</b><span>Buat ujian sendiri untuk kelas Anda: unggah soal dari Word, bagikan kartu login, nilai keluar otomatis.</span></p><a class="btn" href="${CBT}" rel="noopener">Kenali CBT Yuk</a></div></section>
<section id="faq" class="faq" aria-labelledby="hq"><div class="faq-l sh"><h2 id="hq">Pertanyaan yang sering ditanyakan</h2><p>Belum ketemu jawabannya? Tanya di grup diskusi.</p><a class="btn" style="margin-top:14px" href="${GROUP}" target="_blank" rel="noopener">Gabung grup WhatsApp</a></div>
<div>${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div></section>
</main></div>
<footer><div class="wrap"><div><a class="brand" href="/" style="min-height:0">${MARK}<span>TKA <b>Yuk</b></span></a><p class="d">Latihan soal TKA SD dengan pembahasan. Dibuat untuk membantu siswa dan guru, bagian dari keluarga CBT Yuk.</p></div>
<div><h4>Latihan</h4><a href="#paket">Semua paket</a><a href="#cara">Cara kerja</a><a href="#faq">Tanya jawab</a></div>
<div><h4>Terhubung</h4><a href="${GROUP}" target="_blank" rel="noopener">Grup diskusi WhatsApp</a><a href="${CHANNEL}" target="_blank" rel="noopener">Saluran WhatsApp</a><a href="${TIKTOK}" target="_blank" rel="noopener">TikTok pak.choyy</a><a href="${CBT}" rel="noopener">CBT Yuk untuk guru</a></div>
<div class="bot">© TKA Yuk by pak.choyy. Soal latihan disusun mengikuti kisi-kisi TKA SD (BSKAP 47/H/AN/2025), bukan soal resmi.</div></div></footer>
</body></html>`;
}

const noindexIfPreview = (host: string, siteUrl: string): Record<string, string> => (new URL(siteUrl).host === host ? {} : { "X-Robots-Tag": "noindex" });

app.get("/", (c) => c.html(page(c.env.SITE_URL ?? SITE, c.env.LATIHAN_BASE ?? CBT), 200, { "Cache-Control": "public, max-age=300", ...noindexIfPreview(new URL(c.req.url).host, c.env.SITE_URL ?? SITE) }));
app.get("/img/:name{[a-z-]+\\.webp}", (c) => {
  const b64 = SHOTS[c.req.param("name").replace(/\.webp$/, "")];
  if (!b64) return c.notFound();
  return c.body(Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0)) as unknown as ArrayBuffer, 200, { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable" });
});
app.get("/icon.svg", (c) => c.body(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="9" fill="#0F766E"/><path d="M9 17l5 5 9-11" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`, 200, { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=86400" }));
app.get("/robots.txt", (c) => c.text(`User-agent: *\nAllow: /\n\nSitemap: ${(c.env.SITE_URL ?? SITE).replace(/\/$/, "")}/sitemap.xml\n`));
app.get("/sitemap.xml", (c) => c.body(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${(c.env.SITE_URL ?? SITE).replace(/\/$/, "")}/</loc></url></urlset>`, 200, { "Content-Type": "application/xml; charset=utf-8" }));
app.notFound((c) => (new URL(c.req.url).pathname.startsWith("/img/") ? c.text("Tidak ditemukan", 404) : c.redirect("/", 302)));

export default app;
