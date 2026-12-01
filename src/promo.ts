// Popup promosi kecil "Buat Soal" (Bantu Guru Yuk). Dipasang di layout utama (base() di pages.ts).
// Untuk mematikan: ubah PROMO.aktif menjadi false (atau hapus ${PROMO_JS} dari base()).
// Popup berhenti sendiri setelah PROMO.selesai tanpa perlu deploy ulang (dicek di browser).
export const PROMO = {
  aktif: true,
  // Zona waktu Asia/Jakarta (WIB, UTC+7), ditulis lengkap dengan offset.
  mulai: "2026-12-01T00:00:00+07:00",
  selesai: "2026-12-05T23:59:59+07:00",
  maksPerHari: 2,
  jedaJam: 3,
  tundaDetik: 4,
  link: "https://www.bantuguruyuk.web.id/soal/?utm_source=cbt-yuk&utm_medium=popup&utm_campaign=promo-soal-des26",
  label: "Bantu Guru Yuk",
  versi: [
    { judul: "Soal ujian akhir semester belum jadi?", isi: "Buat Soal menyusun soal, kunci jawaban, dan kisi-kisi sekaligus. Tinggal unduh PDF atau Word.", tombol: "Coba gratis", tambahLink: "" },
    { judul: "Bikin soal gak sampai 10 menit", isi: "Pilih materi, atur jumlah PG, isian, dan uraian. Kunci dan kisi-kisi ikut jadi.", tombol: "Buat soal sekarang", tambahLink: "" },
    { judul: "Paket PRO Buat Soal Rp27.000", isi: "Aktif 6 bulan, 50 kali generate. Versi gratis tetap bisa dipakai 1 kali sehari.", tombol: "Lihat paket", tambahLink: "&v=pro" },
  ],
  // Halaman yang tidak boleh menampilkan popup (login/daftar/siswa).
  kecuali: "^/(masuk|login|daftar|register|auth|s(/|$)|demo|owner|reset|lupa)",
};

export const PROMO_JS = !PROMO.aktif ? "" : `<style>
  .bgy-promo { position: fixed; right: 16px; bottom: 16px; z-index: 90; width: 340px; max-width: calc(100vw - 24px);
    background: var(--surface, #fff); color: var(--fg, #0F172A); border: 1px solid var(--line, #E2E8F0); border-radius: 16px;
    box-shadow: 0 18px 40px -16px rgba(15, 23, 42, .35); padding: 14px 14px 14px 16px; font: inherit; font-size: 14px; line-height: 1.45;
    animation: bgy-in .32s cubic-bezier(.2, .8, .2, 1) both; }
  .bgy-promo h2 { font-size: 16px; line-height: 1.3; margin: 0 40px 4px 0; color: var(--fg, #0F172A); }
  .bgy-promo p { margin: 0 0 12px; color: var(--mut, #475569); font-size: 14px; }
  .bgy-promo .bgy-go { display: inline-flex; align-items: center; justify-content: center; min-height: 44px; padding: 0 16px; border-radius: 12px;
    background: var(--brand, #2563EB); color: var(--brand-ink, #fff); font-weight: 700; font-size: 14px; text-decoration: none; }
  .bgy-promo .bgy-go:focus-visible, .bgy-promo .bgy-x:focus-visible { outline: 3px solid var(--brand, #2563EB); outline-offset: 2px; }
  .bgy-promo .bgy-x { position: absolute; top: 6px; right: 6px; width: 40px; height: 40px; min-height: 40px; padding: 0; border: 0; border-radius: 10px;
    background: transparent; color: var(--mut, #475569); font-size: 20px; line-height: 1; cursor: pointer; display: grid; place-items: center; }
  .bgy-promo .bgy-x:hover { background: var(--soft, #EEF2FF); }
  @media (max-width: 600px) { .bgy-promo { left: 12px; right: 12px; width: auto; max-width: none; } }
  @keyframes bgy-in { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
  @media (prefers-reduced-motion: reduce) { .bgy-promo { animation: none; } }
</style>
<script>
(function () {
  var C = ${JSON.stringify(PROMO).replace(/</g, "\\u003c")};
  var now = function () { return Date.now(); };
  if (!C.aktif) return;
  if (new RegExp(C.kecuali).test(location.pathname)) return;
  var start = Date.parse(C.mulai), end = Date.parse(C.selesai);
  var inWindow = function () { var t = now(); return t >= start && t <= end; };
  if (!inWindow()) return;
  // Tanggal hari ini menurut WIB (UTC+7), dipakai sebagai kunci hitungan harian.
  var dayWIB = function () { return new Date(now() + 7 * 3600000).toISOString().slice(0, 10); };
  var KEY = 'bgy_promo_soal', mem = null, okLS = true;
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || 'null') || {}; } catch (e) { okLS = false; return mem || {}; } }
  function store(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { okLS = false; mem = s; } }
  function allowed() {
    var s = load();
    if (!okLS) { try { return !sessionStorage.getItem(KEY); } catch (e) { return !mem || !mem.shown; } }
    if (s.day !== dayWIB()) return true;
    if (s.clicked) return false;
    if ((s.n || 0) >= C.maksPerHari) return false;
    return !s.last || now() - s.last >= C.jedaJam * 3600000;
  }
  function record(extra) {
    var s = load(), d = dayWIB();
    if (s.day !== d) s = { day: d, n: 0, lastV: s.lastV };
    for (var k in extra) s[k] = extra[k];
    store(s);
    if (!okLS) { try { sessionStorage.setItem(KEY, '1'); } catch (e) { mem = s; mem.shown = true; } }
  }
  var lastKey = 0;
  document.addEventListener('keydown', function () { lastKey = now(); }, true);
  document.addEventListener('input', function () { lastKey = now(); }, true);
  function busy() {
    if (now() - lastKey < 5000) return true;
    var a = document.activeElement;
    if (a && (a.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))) return true;
    // Hanya modal yang benar-benar terlihat (lembar pasang aplikasi dll. tersembunyi lewat CSS tidak dihitung).
    var open = document.querySelectorAll('dialog[open], [role="dialog"], [role="alertdialog"], [aria-modal="true"], .gate, .overlay');
    for (var i = 0; i < open.length; i++) {
      var el = open[i]; if (el.closest('.bgy-promo')) continue;
      var cs = getComputedStyle(el), r = el.getBoundingClientRect();
      if (!el.hidden && cs.display !== 'none' && cs.visibility !== 'hidden' && +cs.opacity > 0 && r.width > 0 && r.height > 0) return true;
    }
    return false;
  }
  function bottomOffset() {
    var n = document.querySelector('.bnav'); if (!n) return 0;
    var r = n.getBoundingClientRect(), cs = getComputedStyle(n);
    return cs.display === 'none' || cs.position !== 'fixed' || r.height === 0 ? 0 : Math.round(window.innerHeight - r.top);
  }
  function show() {
    var s = load(), n = C.versi.length, idx = Math.floor(Math.random() * n);
    if (n > 1 && idx === s.lastV) idx = (idx + 1 + Math.floor(Math.random() * (n - 1))) % n;
    var v = C.versi[idx];
    var box = document.createElement('aside');
    box.className = 'bgy-promo'; box.setAttribute('role', 'complementary'); box.setAttribute('aria-label', 'Promosi ' + C.label);
    box.innerHTML = '<h2></h2><p class="bgy-t"></p><a class="bgy-go" target="_blank" rel="noopener"></a><button type="button" class="bgy-x" aria-label="Tutup">✕</button>';
    box.querySelector('h2').textContent = v.judul;
    box.querySelector('.bgy-t').textContent = v.isi;
    var go = box.querySelector('.bgy-go'); go.textContent = v.tombol; go.href = C.link + (v.tambahLink || '');
    var off = bottomOffset(); box.style.bottom = (off ? off + 12 : (innerWidth <= 600 ? 12 : 16)) + 'px';
    function close() { box.remove(); document.removeEventListener('keydown', onEsc); }
    function onEsc(e) { if (e.key === 'Escape') close(); }
    box.querySelector('.bgy-x').addEventListener('click', close);
    go.addEventListener('click', function () { record({ clicked: true }); close(); });
    document.addEventListener('keydown', onEsc);
    document.body.appendChild(box);
    var s2 = load(); record({ n: (s2.day === dayWIB() ? s2.n || 0 : 0) + 1, last: now(), lastV: idx });
  }
  var tries = 0;
  function attempt() {
    if (!inWindow() || !allowed()) return;
    if (busy()) { if (++tries < 100) setTimeout(attempt, 3000); return; }
    show();
  }
  function arm() { setTimeout(attempt, C.tundaDetik * 1000); }
  if (document.readyState === 'complete') arm(); else addEventListener('load', arm);
})();
</script>`;
