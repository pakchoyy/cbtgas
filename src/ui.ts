// Token warna + komponen dasar yang dipakai halaman staf (pages.ts) dan
// portal siswa (student.ts). Identitas: lembar jawaban komputer (LJK) —
// tinta navy di atas kertas, kuning pensil hanya untuk tanda yang diisi.

// Warna merek yang bisa dipilih admin sekolah di Pengaturan.
export const BRAND_COLORS: Record<string, { label: string; hex: string }> = {
  biru:   { label: "Biru",   hex: "#2563EB" },
  hijau:  { label: "Hijau",  hex: "#059669" },
  ungu:   { label: "Ungu",   hex: "#7C3AED" },
  merah:  { label: "Merah",  hex: "#E11D48" },
  oranye: { label: "Oranye", hex: "#EA580C" },
  toska:  { label: "Toska",  hex: "#0891B2" },
};
export const brandHex = (key: string | null | undefined) => (BRAND_COLORS[key ?? ""] ?? BRAND_COLORS.biru).hex;

export const APP_NAME = "CBT Yuk";
export const SITE_URL = "https://cbt-yuk.web.id";

// Data terstruktur untuk beranda dan /fitur/. Sengaja tanpa harga atau offers.
export const SOFTWARE_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: APP_NAME,
  applicationCategory: "EducationalApplication",
  operatingSystem: "Web",
  description: "Ujian berbasis komputer untuk SD, SMP, dan SMA: buat soal, jadwalkan, awasi, dan nilai otomatis.",
  url: SITE_URL,
  inLanguage: "id",
  publisher: { "@type": "Organization", name: "Bantu Guru Yuk", url: "https://bantuguruyuk.web.id" },
};

// Tag SEO dasar: deskripsi, canonical, Open Graph, dan JSON-LD opsional.
export const seoTags = (title: string, seo: { description: string; path: string; jsonLd?: object }) => {
  const url = SITE_URL + seo.path, full = `${title} · ${APP_NAME}`;
  return `<meta name="description" content="${seo.description}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${APP_NAME}">
<meta property="og:locale" content="id_ID">
<meta property="og:title" content="${full}">
<meta property="og:description" content="${seo.description}">
<meta property="og:url" content="${url}">
<meta name="twitter:card" content="summary">${seo.jsonLd ? `\n<script type="application/ld+json">${JSON.stringify(seo.jsonLd)}</script>` : ""}`;
};

// Tahun ajar berjalan (Juli–Juni, WIB), mis. "2026/2027".
export const schoolYear = () => {
  const d = new Date(Date.now() + 7 * 3600_000), y = d.getUTCFullYear();
  return d.getUTCMonth() >= 6 ? `${y}/${y + 1}` : `${y - 1}/${y}`;
};

const svg = (d: string) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
export const ICON_EDIT = svg("M4 20h4L19 9l-4-4L4 16zM14 6l4 4");
export const ICON_DEL = svg("M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3");

// Nomor WhatsApp kontak CBT Yuk. Ganti di sini saja; semua tautan dan teks kontak mengikuti.
export const WA_NUMBER = "6285701005745";   // untuk wa.me: 62..., tanpa +, spasi, atau tanda hubung
export const WA_DISPLAY = "0857-0100-5745"; // untuk ditampilkan ke pengguna

// Kritik & saran langsung ke WhatsApp pengelola.
export const FEEDBACK_WA = `https://wa.me/${WA_NUMBER}?text=` + encodeURIComponent("Halo CBT Yuk, saya mau kasih kritik/saran: ");
// Bantuan langsung ke WhatsApp pengelola.
export const HELP_WA = `https://wa.me/${WA_NUMBER}?text=` + encodeURIComponent("Halo CBT Yuk, saya perlu bantuan: ");
// Grup WhatsApp untuk diskusi, kritik & saran. Kosong = tautan grup belum dipasang (sementara diarahkan ke bantuan).
export const WA_GROUP = "https://chat.whatsapp.com/IncXzLhpxfa5gjB3JOVORF";
export const GROUP_OR_HELP = WA_GROUP || HELP_WA;
export const TIKTOK = "https://www.tiktok.com/@pak.choyy";
const TIKTOK_ICON = `<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" style="vertical-align:-2px"><path fill="currentColor" d="M16.6 3c.4 2.2 1.8 3.7 4 3.9v3.2c-1.5.1-2.8-.4-4-1.2v6.3c0 3.4-2.6 5.8-5.8 5.8S5 18.6 5 15.4s2.8-5.9 6.3-5.6v3.3c-1.6-.4-3 .7-3 2.3 0 1.3 1.1 2.4 2.5 2.4 1.5 0 2.6-1 2.6-2.7V3h3.2z"/></svg>`;

// Jenis ujian lama disimpan sebagai kode; yang baru berupa teks bebas.
const KIND_LABELS: Record<string, string> = { harian: "Ulangan harian", pts_pas: "PTS / PAS", sumatif: "Sumatif", tryout: "Tryout" };
export const kindLabel = (k: string) => KIND_LABELS[k] ?? k;

// Logo kecil (ikut warna merek sekolah lewat var(--brand)).
// Logo: huruf C tebal dengan titik dan centang (opsi 3).
export const LOGO_MARK = `<svg class="logo" viewBox="0 0 32 32" aria-hidden="true"><path d="M23.1 8.9A10 10 0 1 0 23.1 23.1" fill="none" stroke="var(--brand)" stroke-width="6.4" stroke-linecap="round"/><circle cx="15.6" cy="16" r="3.1" fill="var(--brand)"/><path d="M19.6 16.6l2.6 2.6 6.4-6.8" fill="none" stroke="var(--brand)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
export const LOGO = `${LOGO_MARK}<span>CBT <b>Yuk</b></span>`;

// Footer halaman publik + kartu "pasang aplikasi" (dipakai pages.ts dan student.ts).
export const SITE_FOOTER = `
<footer class="site-foot">
  <div class="sf-in">
    <div class="sf-brand">
      <a class="brand" href="/">${LOGO}</a>
      <p>Ujian sekolah online yang ringan untuk SD, SMP, dan SMA. Buat soal, jadwalkan, awasi, nilai keluar otomatis.</p>
    </div>
    <nav class="sf-col" aria-label="Produk"><p class="sf-h">Produk</p>
      <a href="/fitur/">Fitur</a><a href="/demo">Coba demo</a><a href="/s/login">Masuk siswa</a><a href="/auth/google/start?mode=register">Daftar sekolah</a></nav>
    <nav class="sf-col" aria-label="Bantuan"><p class="sf-h">Bantuan</p>
      <a href="${GROUP_OR_HELP}" target="_blank" rel="noopener">Grup WA diskusi &amp; saran</a><a href="${HELP_WA}" target="_blank" rel="noopener">Perlu bantuan? Chat admin</a><a href="mailto:admin@bantuguruyuk.web.id">Email kami</a><a href="/privasi">Kebijakan privasi</a><a href="/syarat">Syarat layanan</a></nav>
  </div>
  <div class="sf-bot"><span>© CBT Yuk by <a href="${TIKTOK}" target="_blank" rel="noopener" style="color:inherit;font-weight:700">${TIKTOK_ICON} pak.choyy</a></span><span>Dibuat untuk sekolah Indonesia</span></div>
</footer>`;

// Toast (menggantikan alert bawaan) + tombol "Pasang aplikasi". Pesan yang
// muncul tepat sebelum halaman dimuat ulang dibawa ke halaman berikutnya.
// Pecahan "3/4" dan pecahan campuran "3 3/4" ditampilkan bersusun (pembilang di atas garis, penyebut di bawah).
// Bekerja pada teks yang SUDAH di-escape. Tanggal "19/11/2026" dan isi rumus $...$ tidak diubah.
export function fracHtml(s: string): string {
  return s.split(/(\$[^$]*\$)/).map((part, i) => i % 2 ? part : part.replace(
    /(^|[^\d/.,:])(?:(\d{1,6}) +)?(\d{1,6})\/(\d{1,6})(?![\d/])/g,
    (_m: string, pre: string, whole: string | undefined, n: string, d: string) => pre + (whole ? whole + " " : "") +
      '<span class="frac" role="math" aria-label="' + (whole ? whole + " " : "") + n + " per " + d + '"><span>' + n + "</span><span>" + d + "</span></span>",
  )).join("");
}

export const FRAC_CSS = ".frac{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1.1;font-size:.9em;margin:0 .1em}" +
  ".frac>span{padding:0 .15em}.frac>span:last-child{border-top:1.5px solid currentColor}";

// Spasi yang diketik guru dipertahankan (browser biasanya meringkas spasi berturut-turut jadi satu):
// tab = 4 spasi, spasi ke-2 dst. dan spasi di awal baris jadi &nbsp;. Satu spasi biasa tetap, supaya baris bisa terlipat.
export function keepSpaces(s: string): string {
  return s.replace(/\t/g, "    ").replace(/ {2,}/g, (m: string) => " " + "&nbsp;".repeat(m.length - 1))
    .replace(/(^|\n) /g, "$1&nbsp;");
}

// Soal berbahasa Latin yang memuat daftar kata Arab ("1) رُسُلٌ"): tiap baris bernomor diberi tanda arah kiri-ke-kanan
// (U+200E, tak terlihat) supaya nomornya tetap di kiri. Soal yang diawali tulisan Arab tidak diubah (tetap kanan-ke-kiri).
export function ltrLabels(s: string): string {
  if (!/^[^؀-ۿA-Za-z]*[A-Za-z]/.test(s)) return s;
  return s.replace(/(^|\n|<br>)(?=[ \t]*(?:&nbsp;)*(?:\d{1,3}|[A-Za-z])[ \t]*[.)][^\n]*[؀-ۿ])/g, "$1‎");
}

// Format teks soal (dari Word atau ketikan): **tebal**, *miring*, __garis bawah__, ~~coret~~, ^pangkat^, ~indeks~, pecahan, spasi/alinea.
// Dimuat di <head> supaya siap sebelum script halaman merender soal.
export const FMT_JS = `<style>${FRAC_CSS}</style><script>
  window.fracHtml = ${fracHtml.toString()};
  window.keepSpaces = ${keepSpaces.toString()};
  window.ltrLabels = ${ltrLabels.toString()};
  window.fmtText = (s) => window.ltrLabels(window.keepSpaces(window.fracHtml(String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch])
    .replace(/\\*\\*([^*]+?)\\*\\*/g, '<b>$1</b>').replace(/__([^_]+?)__/g, '<u>$1</u>').replace(/~~([^~]+?)~~/g, '<s>$1</s>')
    .replace(/\\*([^*\\s][^*]*?)\\*/g, '<i>$1</i>').replace(/\\^([^\\^\\s]{1,20})\\^/g, '<sup>$1</sup>').replace(/~([^~\\s]{1,20})~/g, '<sub>$1</sub>'))))
    .replace(/\\n/g, '<br>');
  // Rumus $...$: KaTeX (± 67 KB) diunduh hanya bila ada teks yang memuat "$". Gagal unduh = dicoba lagi pada pemanggilan berikutnya.
  (function () {
    const B = 'https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/'; let ready = null;
    const add = (tag, attrs) => new Promise((ok, no) => { const x = Object.assign(document.createElement(tag), { crossOrigin: 'anonymous' }, attrs);
      x.onload = ok; x.onerror = () => { x.remove(); no(new Error('KaTeX gagal dimuat')); }; document.head.appendChild(x); });
    window.loadMath = () => ready || (ready = Promise.all([add('link', { rel: 'stylesheet', href: B + 'katex.min.css' }),
      add('script', { src: B + 'katex.min.js' }).then(() => add('script', { src: B + 'contrib/auto-render.min.js' }))]).catch((e) => { ready = null; throw e; }));
    const hasMath = (el) => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      while (w.nextNode()) if (w.currentNode.nodeValue.includes('$') && !w.currentNode.parentNode.closest('script, style, textarea, code, pre')) return true;
      return false; };
    window.mathIn = (el) => { if (hasMath(el)) window.loadMath().then(() => window.renderMathInElement(el, { throwOnError: false,
      delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }] })).catch(() => {}); };
    addEventListener('DOMContentLoaded', () => window.mathIn(document.body));
  })();
</script>`;

export const UI_JS = `<script>
(function () {
  let box, lastToast = null;
  function toast(msg, kind) {
    msg = String(msg ?? '');
    kind = kind || (/gagal|error|salah|tidak bisa|harus|wajib|belum/i.test(msg) ? 'err' : /berhasil|tersimpan|disimpan|dikirim|dibagikan|diimpor|dibuat/i.test(msg) ? 'ok' : 'info');
    if (!box) { box = document.createElement('div'); box.className = 'yk-toasts'; box.setAttribute('role', 'status'); document.body.appendChild(box); }
    const t = document.createElement('div'); t.className = 'yk-toast ' + kind;
    t.innerHTML = '<i>' + (kind === 'ok' ? '✓' : kind === 'err' ? '!' : 'i') + '</i><span></span>'; t.querySelector('span').textContent = msg;
    box.appendChild(t);
    lastToast = { msg, kind, at: Date.now() };
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 250); }, 4200);
  }
  // Bungkus huruf Arab dengan .ar (font Naskh, lebih besar). Dipanggil ulang saat isi berubah.
  const AR = /[\\u0600-\\u06FF\\u0750-\\u077F\\u08A0-\\u08FF\\uFB50-\\uFDFF\\uFE70-\\uFEFF]+(?:[\\s\\u064B-\\u065F\\u0670.,،؟!:()0-9٠-٩]*[\\u0600-\\u06FF\\u0750-\\u077F\\u08A0-\\u08FF\\uFB50-\\uFDFF\\uFE70-\\uFEFF]+)*/g;
  function arabize(root) {
    const w = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT, { acceptNode: (n) =>
      !n.parentNode || n.parentNode.closest('.ar, script, style, textarea, code, pre') || !/[\\u0600-\\u06FF]/.test(n.nodeValue) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    const todo = []; while (w.nextNode()) todo.push(w.currentNode);
    todo.forEach((n) => { const f = document.createDocumentFragment(); let last = 0; const t = n.nodeValue;
      t.replace(AR, (m, at) => { if (at > last) f.appendChild(document.createTextNode(t.slice(last, at))); const s = document.createElement('span'); s.className = 'ar'; s.textContent = m; f.appendChild(s); last = at + m.length; });
      if (last < t.length) f.appendChild(document.createTextNode(t.slice(last))); n.replaceWith(f); });
  }
  window.arabize = arabize;
  let arT = 0; const arRun = () => { clearTimeout(arT); arT = setTimeout(() => arabize(document.body), 60); };
  addEventListener('DOMContentLoaded', () => { arabize(document.body); new MutationObserver((ms) => { if (ms.some((m) => m.addedNodes.length)) arRun(); }).observe(document.body, { childList: true, subtree: true }); });
  window.toast = toast; window.alert = (m) => toast(m);
  try { const f = JSON.parse(sessionStorage.getItem('yk_flash') || 'null'); sessionStorage.removeItem('yk_flash'); if (f) addEventListener('DOMContentLoaded', () => toast(f.msg, f.kind)); } catch (_) {}
  // Pesan hanya dibawa ke halaman berikutnya bila halaman ditinggal sesaat setelah muncul (mis. setelah simpan lalu muat ulang).
  addEventListener('pagehide', () => { if (lastToast && Date.now() - lastToast.at < 2500) try { sessionStorage.setItem('yk_flash', JSON.stringify(lastToast)); } catch (_) {} });

  // Dialog konfirmasi: await ask('Hapus soal ini?') → true / false.
  window.ask = (msg, okText) => new Promise((done) => {
    const danger = /hapus|tolak|paksa|reset|archive|arsip/i.test(msg);
    const d = document.createElement('dialog'); d.className = 'yk-ask';
    d.innerHTML = '<div class="ai ' + (danger ? 'dg' : '') + '">' + (danger ? '!' : '?') + '</div><p></p><div class="ab"><button type="button" data-v="0">Batal</button><button type="button" class="primary ' + (danger ? 'dgb' : '') + '" data-v="1"></button></div>';
    d.querySelector('p').textContent = msg;
    d.querySelector('[data-v="1"]').textContent = okText || (danger ? (/hapus/i.test(msg) ? 'Ya, hapus' : 'Ya, lanjutkan') : 'Ya');
    const end = (v) => { d.close(); d.remove(); done(v); };
    d.addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (b) end(b.dataset.v === '1'); else if (e.target === d) end(false); });
    d.addEventListener('cancel', (e) => { e.preventDefault(); end(false); });
    document.body.appendChild(d); d.showModal(); d.querySelector('[data-v="1"]').focus();
  });

  // Dialog isian: await askText('Nama kategori baru', 'mis. Matematika 7') → teks atau null.
  window.askText = (msg, ph, val) => new Promise((done) => {
    const d = document.createElement('dialog'); d.className = 'yk-ask';
    d.innerHTML = '<form method="dialog"><p style="font-weight:700;color:var(--fg)"></p><input name="v" autocomplete="off" style="width:100%;margin:4px 0 16px"><div class="ab"><button type="button" data-v="0">Batal</button><button class="primary" value="1">Simpan</button></div></form>';
    d.querySelector('p').textContent = msg; const i = d.querySelector('input'); i.placeholder = ph || ''; i.value = val || '';
    const end = (v) => { d.close(); d.remove(); done(v); };
    d.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); const v = i.value.trim(); if (v) end(v); else i.focus(); });
    d.addEventListener('click', (e) => { if (e.target.closest('[data-v="0"]') || e.target === d) end(null); });
    d.addEventListener('cancel', (e) => { e.preventDefault(); end(null); });
    document.body.appendChild(d); d.showModal(); i.focus();
  });

  let deferred = null;
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  // Ajakan pasang muncul setiap kali browser dibuka (sekali per sesi) sampai aplikasi terpasang.
  const offered = () => { try { return !!sessionStorage.getItem('install_dismissed'); } catch (_) { return false; } };
  const offer = () => { const c = document.getElementById('installCard'); if (c && !standalone() && !offered()) c.hidden = false; };
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; });
  addEventListener('appinstalled', () => { const c = document.getElementById('installCard'); if (c) c.hidden = true; });
  if (!standalone() && !location.pathname.startsWith('/s/take/')) setTimeout(offer, 3000);
  async function install() {
    const c = document.getElementById('installCard'); if (c) c.hidden = true; try { sessionStorage.setItem('install_dismissed', '1'); } catch (_) {}
    if (standalone()) return toast('CBT Yuk sudah terpasang di perangkat ini.', 'ok');
    if (deferred) { deferred.prompt(); const r = await deferred.userChoice; deferred = null; if (r.outcome === 'accepted') toast('CBT Yuk dipasang. Buka dari layar utama.', 'ok'); return; }
    if (/iphone|ipad|ipod/i.test(navigator.userAgent)) return toast('Di iPhone/iPad: ketuk tombol Bagikan di Safari, lalu pilih "Tambah ke Layar Utama".');
    toast('Buka menu browser (⋮), lalu pilih "Instal aplikasi" atau "Tambahkan ke layar utama".');
  }
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-install]')) { e.preventDefault(); install(); }
    if (e.target.closest('#installClose')) { document.getElementById('installCard').hidden = true; try { sessionStorage.setItem('install_dismissed', '1'); } catch (_) {} }
  });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
})();
</script>`;

export const INSTALL_SHEET = `
<div id="installCard" class="install" role="dialog" aria-labelledby="installTitle" hidden>
  <img src="/icon-192.svg" alt="" width="52" height="52">
  <div class="install-txt"><b id="installTitle">Pasang CBT Yuk</b><span>Buka langsung dari layar utama, layar penuh seperti aplikasi.</span></div>
  <div class="install-act"><button type="button" id="installClose">Nanti</button><button type="button" class="primary" data-install>Pasang</button></div>
</div>`;

export const SHARED_CSS = `
  :root {
    color-scheme: light;
    --brand: #2563EB;      /* diganti per sekolah lewat /brand.css */
    --brand-ink: #FFFFFF;  /* teks di atas warna merek */
    --ink: #0F172A;
    --fg: #0F172A; --mut: #5B6B80; /* 4.9:1 di atas latar #F5F7FB (sebelumnya 4.43:1) */
    --paper: #F5F7FB; --surface: #FFFFFF; --line: #E4E8F0;
    --ok: #16A34A; --danger: #DC2626;
    --soft: color-mix(in srgb, var(--brand) 9%, var(--surface));
    --shadow: 0 1px 2px rgba(15,23,42,.04), 0 6px 20px rgba(15,23,42,.05);
    /* alias lama */
    --pencil: var(--brand);
    --bg: var(--paper); --card: var(--surface); --bd: var(--line); --accent: var(--brand);
  }
  @media (prefers-color-scheme: dark) {
    :root:not([data-theme="light"]) {
      color-scheme: dark;
      --ink: #E6E9F2; --paper: #0A0F1C; --surface: #111827; --line: #1F2A40;
      --fg: #E6E9F2; --mut: #94A3B8; --ok: #34D399; --danger: #F87171;
      --soft: color-mix(in srgb, var(--brand) 18%, var(--surface));
      --shadow: 0 1px 2px rgba(0,0,0,.3);
    }
  }
  :root[data-theme="dark"] {
    color-scheme: dark;
    --ink: #E6E9F2; --paper: #0A0F1C; --surface: #111827; --line: #1F2A40;
    --fg: #E6E9F2; --mut: #94A3B8; --ok: #34D399; --danger: #F87171;
    --soft: color-mix(in srgb, var(--brand) 18%, var(--surface));
    --shadow: 0 1px 2px rgba(0,0,0,.3);
  }
  * { box-sizing: border-box; }
  [hidden] { display: none !important; }
  html { -webkit-text-size-adjust: 100%; }
  /* Teks Arab: arah kanan-ke-kiri ditentukan per paragraf, huruf lebih besar supaya harakat jelas. */
  :where(p, li, td, th, label, textarea, input, .opt span, .ft b, .lt b, .bstx, .mjb span, .ut, .qtext) { unicode-bidi: plaintext; }
  textarea, input { font-family: inherit; }
  .ar { font-family: "Noto Naskh Arabic", "Amiri", serif; font-size: 1.3em; line-height: 2; }
  body { margin:0; font: 15px/1.55 "Plus Jakarta Sans", "Noto Naskh Arabic", "Noto Sans Javanese", system-ui, -apple-system, "Segoe UI", sans-serif;
         color: var(--fg); background: var(--paper); font-feature-settings: "tnum" 0; }
  a { color: inherit; text-underline-offset: 3px; }
  main a:not(.btn) { color: var(--brand); text-decoration: none; font-weight: 500; }
  @media (hover: hover) { main a:not(.btn):hover { text-decoration: underline; } }
  * { -webkit-tap-highlight-color: transparent; }
  body { -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; }
  /* Ketuk langsung tanpa jeda zoom ketuk-ganda di HP. */
  a, button, .btn, input, select, textarea, label, summary { touch-action: manipulation; }
  h1, h2, h3 { text-wrap: balance; } p, li { text-wrap: pretty; }
  dialog { overscroll-behavior: contain; }
  h1 { font-size: clamp(22px, 2.6vw, 28px); line-height: 1.2; letter-spacing: -.02em; font-weight: 800; margin: 0 0 6px; }
  h2 { font-size: 17px; line-height: 1.3; letter-spacing: -.01em; font-weight: 700; margin: 0 0 12px; }
  h3 { font-size: 15px; font-weight: 700; }
  p { max-width: 72ch; }
  p.sub { color: var(--mut); margin: 0 0 18px; }
  .muted { color: var(--mut); font-size: 13px; }
  .err { color: var(--danger); font-size: 14px; margin-top: 10px; font-weight: 500; }
  code { font-family: ui-monospace, "SF Mono", Menlo, monospace; background: var(--paper); padding: 1px 6px;
         border-radius: 6px; border: 1px solid var(--line); font-size: 12.5px; }

  .card { background: var(--surface); border: 1px solid var(--line); border-radius: 18px; padding: 22px 24px; margin-bottom: 16px; box-shadow: var(--shadow); }
  .card > h2:first-child, .card > h1:first-child { margin-top: 0; }

  label { display:block; font-size: 13px; font-weight: 600; color: var(--fg); margin: 14px 0 6px; }
  label .muted { font-weight: 400; }
  input, select, textarea { width:100%; min-height: 44px; padding: 10px 12px; border: 1.5px solid var(--line); border-radius: 10px;
         background: var(--surface); color: var(--fg); font: inherit; transition: border-color .15s; }
  textarea { min-height: 0; }
  @media (hover: hover) and (pointer: fine) { input:hover, select:hover, textarea:hover { border-color: color-mix(in srgb, var(--fg) 25%, var(--line)); } }
  /* iPhone memperbesar halaman bila huruf kotak isian di bawah 16px dan tidak kembali; di layar sentuh pakai 16px. */
  @media (pointer: coarse) { input, select, textarea { font-size: 16px; } }
  input:focus, select:focus, textarea:focus { outline: none; border-color: var(--brand); box-shadow: none; }
  input:focus-visible, select:focus-visible, textarea:focus-visible { box-shadow: 0 0 0 3px color-mix(in srgb, var(--brand) 18%, transparent); }
  input[type=checkbox], input[type=radio] { width: 18px; height: 18px; min-height: 0; accent-color: var(--brand); }
  label:has(> input[type=checkbox]) { display:flex; align-items:center; gap:10px; font-weight:500; min-height:44px; margin:6px 0 0; }

  button, .btn { display:inline-flex; align-items:center; justify-content:center; gap:8px; min-height: 42px; padding: 9px 16px;
         border-radius: 10px; border: 1.5px solid var(--line); background: var(--surface); color: var(--fg);
         font: inherit; font-size: 14px; font-weight: 600; cursor:pointer; text-decoration:none; white-space: nowrap;
         transition: background-color .15s, border-color .15s, transform .12s cubic-bezier(.2,0,0,1); }
  button > svg.bi, .btn > svg.bi { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; flex: 0 0 auto; }
  @media (hover: hover) and (pointer: fine) { button:hover, .btn:hover { border-color: color-mix(in srgb, var(--fg) 35%, var(--line)); } }
  /* Tahan lama di tombol tidak memilih teks labelnya. */
  button, .btn, [role="button"] { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
  button:focus, .btn:focus, a:focus, summary:focus { outline: none; }
  button:focus-visible, .btn:focus-visible, a:focus-visible, summary:focus-visible { outline: 2px solid color-mix(in srgb, var(--brand) 70%, transparent); outline-offset: 2px; }
  button:active:not(:disabled), .btn:active { transform: scale(.96); }
  button:disabled { opacity: .5; cursor: not-allowed; }
  button.primary, .btn.primary { background: var(--brand); border-color: var(--brand); color: var(--brand-ink);
         box-shadow: 0 1px 2px rgba(15,23,42,.08), 0 4px 12px color-mix(in srgb, var(--brand) 28%, transparent); }
  button.primary:hover, .btn.primary:hover { filter: brightness(1.08); }
  button.danger { color: var(--danger); background: transparent; border-color: transparent; }
  button.danger:hover { background: color-mix(in srgb, var(--danger) 9%, transparent); border-color: transparent; }
  .row { display:flex; gap: 8px; flex-wrap: wrap; margin-top: 16px; align-items: center; }
  .grid { display:grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0 14px; }

  table { width:100%; border-collapse: collapse; margin-top: 8px; font-size: 14px; }
  th { text-align:left; color: var(--mut); font-weight: 600; font-size: 12.5px; padding: 8px 10px; border-bottom: 1.5px solid var(--line); }
  td { text-align:left; padding: 11px 10px; border-bottom: 1px solid var(--line); vertical-align: middle; }
  td button { min-height: 36px; padding: 6px 12px; }
  .g { width: 20px; height: 20px; flex: 0 0 auto; }
  tbody tr:hover td { background: color-mix(in srgb, var(--paper) 70%, transparent); }
  tbody tr:last-child td { border-bottom: none; }
  .card:has(> table) { overflow-x: auto; }

  .pill { display:inline-block; padding: 2px 9px; border-radius: 999px; font-size: 12px; font-weight: 600;
          background: var(--paper); color: var(--mut); border: 1px solid var(--line); }
  .pill.open, .pill.active, .pill.submitted { background: color-mix(in srgb, var(--ok) 12%, transparent); color: var(--ok); border-color: transparent; }
  .pill.closed, .pill.locked, .pill.expired { background: color-mix(in srgb, var(--danger) 12%, transparent); color: var(--danger); border-color: transparent; }
  .pill.scheduled { background: var(--soft); color: var(--brand); border-color: transparent; }

  dialog { max-width: 460px; width: calc(100% - 28px); border: 1px solid var(--line); border-radius: 18px; background: var(--surface);
           color: var(--fg); padding: 22px; box-shadow: 0 24px 60px rgba(20,33,61,.28); }
  dialog::backdrop { background: rgba(20,33,61,.45); }

  .pick { max-height: 340px; overflow:auto; border: 1.5px solid var(--line); border-radius: 12px; padding: 4px 10px; margin: 12px 0; }
  .qpick { display:flex; gap:12px; padding: 10px 2px; border-bottom: 1px solid var(--line); align-items:flex-start; font-weight: 400; margin: 0; min-height: 44px; }
  .qpick:last-child { border-bottom: none; }
  .qpick input { margin-top: 2px; flex: 0 0 auto; }
  .optrow { display:flex; gap: 10px; align-items:center; margin: 8px 0; }
  .optrow input:not([type=radio]):not([type=checkbox]) { flex: 1; }

  /* Angka ringkasan */
  .card.stats { display:grid; grid-template-columns: repeat(5, 1fr); gap: 0; padding: 0; overflow: hidden; }
  .stat { padding: 18px 20px; border-left: 1px solid var(--line); }
  .stat:first-child { border-left: none; }
  .stat b { display:block; font-size: 26px; line-height: 1.1; font-weight: 800; letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
  .stat span { font-size: 13px; color: var(--mut); }
  .stat.live b { color: var(--ok); }
  @media (max-width: 760px) {
    .card.stats { grid-template-columns: repeat(2, 1fr); padding: 0; }
    .stat { padding: 14px 16px; }
    .stat:last-child { grid-column: 1 / -1; }
    .stat { border-left: none; border-top: 1px solid var(--line); }
    .stat:nth-child(-n+2) { border-top: none; }
    .stat:nth-child(even) { border-left: 1px solid var(--line); }
    .card { padding: 18px 16px; border-radius: 14px; }
    td, th { padding-left: 8px; padding-right: 8px; white-space: nowrap; }
  }

  /* Merek */
  .brand { display:inline-flex; align-items:center; gap:10px; color: var(--fg); text-decoration:none; font-size:18px; letter-spacing:-.02em; font-weight:600; }
  .brand b { font-weight:800; color: var(--brand); }
  .brand .logo { width:32px; height:32px; flex:0 0 auto; }

  /* Footer publik */
  /* Footer biru (warna merek), teks putih. */
  .site-foot { background: linear-gradient(135deg, var(--brand), color-mix(in srgb, var(--brand) 55%, #0B1033)); color: rgba(255,255,255,.82); margin-top: 56px; }
  .site-foot .brand, .site-foot .brand b { color: #fff; } .site-foot .logo path { stroke: #fff; } .site-foot .logo circle { fill: #fff; }
  .sf-in { max-width: 1040px; margin: 0 auto; padding: 40px 20px 24px; display:grid; grid-template-columns: 1.6fr 1fr 1fr; gap: 24px; }
  .sf-brand p { font-size:14px; margin: 10px 0 0; max-width: 36ch; }
  .sf-col .sf-h { color: #fff; font-size:14px; font-weight: 700; margin: 4px 0 8px; }
  .sf-col a { display:flex; align-items:center; min-height: 44px; color: rgba(255,255,255,.85); text-decoration:none; font-size:14px; padding: 2px 0; line-height: 1.35; }
  .sf-col a:focus-visible, .sf-bot a:focus-visible { outline: 3px solid #fff; outline-offset: 2px; border-radius: 6px; }
  .sf-bot a { display:inline-flex; align-items:center; gap: 4px; min-height: 44px; padding: 0 4px; color: #fff !important; }
  .sf-col a:hover { color: #fff; text-decoration: underline; text-underline-offset: 3px; }
  .sf-bot { max-width:1040px; margin:0 auto; padding: 14px 20px 22px; border-top: 1px solid rgba(255,255,255,.18); display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap; font-size:13px; }
  @media (max-width: 640px) { .sf-in { grid-template-columns: auto 1fr; column-gap: 36px; padding-top: 28px; } .sf-brand { grid-column: 1 / -1; } }

  /* Kartu folder (kategori soal, kelas) */
  .folders { display:grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 10px; margin-bottom: 18px; }
  .folder { display:flex; align-items:center; gap: 14px; text-align:left; padding: 14px; min-height: 76px; border-radius: 18px; width: 100%;
            background: var(--surface); border: 1px solid var(--line); box-shadow: var(--shadow); color: var(--fg); font-weight: 400; white-space: normal; justify-content:flex-start; }
  .folder:hover { border-color: hsl(var(--h, 217) 70% 55%); }
  .folder .fi { width: 46px; height: 46px; border-radius: 14px; flex: 0 0 auto; display:grid; place-items:center; font-weight: 800; font-size: 19px;
                background: hsl(var(--h, 217) 85% 95%); color: hsl(var(--h, 217) 65% 40%); }
  :root[data-theme="dark"] .folder .fi { background: hsl(var(--h, 217) 40% 20%); color: hsl(var(--h, 217) 80% 75%); }
  .folder .ft { flex: 1; min-width: 0; display:flex; flex-direction:column; } .folder .ft b { font-size: 15.5px; } .folder .ft span { color: var(--mut); font-size: 13px; }
  .folder .chev { color: var(--mut); font-size: 22px; }
  .folder.add { border-style: dashed; box-shadow: none; } .folder.add .fi { background: var(--soft); color: var(--brand); }
  .folder.pack button { min-height: 38px; padding: 6px 14px; font-size: 13.5px; flex: 0 0 auto; }
  @media (max-width: 640px) {
    .folders { grid-template-columns: 1fr 1fr; gap: 10px; }
    .folder { flex-direction: column; align-items: flex-start; gap: 10px; padding: 14px 12px; min-height: 0; position: relative; }
    .folder .fi { width: 40px; height: 40px; font-size: 17px; border-radius: 12px; }
    .folder .ft b { font-size: 15px; } .folder .ft span { font-size: 12.5px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .folder .chev { position: absolute; top: 14px; right: 12px; }
    .folder.pack button { width: 100%; }
  }
  .crumb { display:flex; align-items:center; gap: 10px; margin: 0 0 12px; flex-wrap: wrap; }
  .crumb button { min-height: 38px; padding: 6px 12px; font-size: 13.5px; border-radius: 999px; }
  .crumb b { font-size: 17px; }
  /* Panel dialog (sheet) */
  dialog.sheet { max-width: 680px; width: calc(100% - 16px); padding: 0; max-height: calc(100dvh - 24px); }
  dialog.sheet[open] { display:flex; flex-direction:column; }
  dialog.sheet form { display:flex; flex-direction:column; min-height: 0; flex: 1; }
  .sheet-head { display:flex; justify-content:space-between; align-items:center; padding: 16px 20px; border-bottom: 1px solid var(--line); }
  .sheet-head h2 { margin: 0; }
  .sheet-head .x { min-height: 40px; min-width: 40px; padding: 0; border: none; box-shadow:none; }
  .sheet-body { padding: 8px 20px 18px; overflow-y: auto; flex: 1; }
  .sheet-foot { display:flex; gap: 8px; padding: 12px 20px; border-top: 1px solid var(--line); background: var(--surface); }
  .sheet-foot .spacer { flex: 1; }
  /* Saklar on/off */
  input.switch { appearance: none; -webkit-appearance: none; width: 48px; height: 28px; min-height: 0; border-radius: 999px; background: var(--line); position: relative; cursor: pointer; flex: 0 0 auto; border: none; padding: 0; transition: background .15s; }
  input.switch::after { content: ""; position: absolute; top: 3px; left: 3px; width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.25); transition: transform .15s; }
  input.switch:checked { background: var(--brand); } input.switch:checked::after { transform: translateX(20px); }
  .sw-row { display:flex; align-items:center; gap: 12px; padding: 12px 0; border-top: 1px solid var(--line); margin: 0; font-weight: 400; min-height: 56px; cursor: pointer; }
  .sw-row > span { flex: 1; display:flex; flex-direction:column; } .sw-row small { color: var(--mut); font-size: 13px; }

  /* Tombol ikon (edit/hapus di tabel) */
  .ibtn { width: 40px; height: 40px; min-height: 40px; padding: 0; border-radius: 12px; border: 1px solid var(--line); background: var(--surface); color: var(--mut); box-shadow: none; }
  .ibtn svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; pointer-events: none; }
  .ibtn:hover { color: var(--brand); border-color: var(--brand); }
  .ibtn.del:hover { color: var(--danger); border-color: var(--danger); }
  .acts { display:flex; gap: 6px; justify-content:flex-end; flex: 0 0 auto; }
  .lrows { margin-top: 10px; }
  .lrow { display:flex; align-items:center; gap: 12px; padding: 12px 0; border-top: 1px solid var(--line); }
  .lrow:first-child { border-top: none; }
  .lrow .lt { flex: 1; min-width: 0; display:flex; flex-direction:column; }
  .lrow .lt > span { color: var(--mut); font-size: 13.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  main .lrow .lt a { color: var(--fg); }

  /* Toast */
  .yk-toasts { position: fixed; left: 50%; top: 14px; transform: translateX(-50%); z-index: 200; display:flex; flex-direction:column; gap: 8px;
               width: min(440px, calc(100% - 24px)); pointer-events: none; }
  .yk-toast { display:flex; gap: 12px; align-items:flex-start; padding: 13px 14px; border-radius: 16px; background: var(--surface); color: var(--fg);
              border: 1px solid var(--line); box-shadow: 0 16px 40px rgba(15,23,42,.18); font-size: 14.5px; line-height: 1.45; pointer-events: auto;
              animation: tin .22s ease-out; white-space: pre-line; }
  .yk-toast i { width: 26px; height: 26px; border-radius: 50%; flex: 0 0 auto; display:grid; place-items:center; font-style: normal; font-weight: 800; font-size: 14px; color: #fff; background: var(--brand); }
  .yk-toast.ok i { background: var(--ok); } .yk-toast.err i { background: var(--danger); }
  .yk-toast.out { opacity: 0; transform: translateY(-6px); transition: .2s; }
  @keyframes tin { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: none; } }

  /* Dialog konfirmasi */
  dialog.yk-ask { max-width: 380px; width: calc(100% - 32px); text-align: center; padding: 24px 22px 18px; border-radius: 22px; }
  dialog.yk-ask[open] { animation: tin .18s ease-out; }
  .yk-ask .ai { width: 52px; height: 52px; border-radius: 50%; margin: 0 auto 10px; display:grid; place-items:center; font-size: 24px; font-weight: 800; background: var(--soft); color: var(--brand); }
  .yk-ask .ai.dg { background: color-mix(in srgb, var(--danger) 12%, transparent); color: var(--danger); }
  .yk-ask p { margin: 0 auto 18px; font-size: 16px; line-height: 1.5; color: var(--fg); }
  .yk-ask .ab { display:grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .yk-ask .ab button { min-height: 48px; }
  .yk-ask .dgb { background: var(--danger); border-color: var(--danger); color: #fff; box-shadow: none; }

  /* Kartu pasang aplikasi */
  .install { position: fixed; left: 50%; bottom: 16px; transform: translateX(-50%); width: min(460px, calc(100% - 24px)); z-index: 70;
             display:grid; grid-template-columns: 52px 1fr; gap: 12px 14px; align-items:center; padding: 16px;
             background: var(--surface); border: 1px solid var(--line); border-radius: 20px;
             box-shadow: 0 20px 50px rgba(15,23,42,.22); animation: rise .25s ease-out; }
  .install img { border-radius: 14px; }
  .install-txt { display:flex; flex-direction:column; } .install-txt span { color: var(--mut); font-size: 13px; }
  .install-act { grid-column: 1 / -1; display:flex; gap: 8px; justify-content:flex-end; }
  @keyframes rise { from { transform: translate(-50%, 16px); opacity: 0; } to { transform: translate(-50%, 0); opacity: 1; } }

  @media (prefers-reduced-motion: reduce) { *:not(.rv-track) { transition: none !important; animation: none !important; } }
`;
