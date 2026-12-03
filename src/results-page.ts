// Halaman "Hasil ujian" (/app/exams/:id/results): satu keputusan utama, yaitu siapa dan materi apa yang perlu diulang.
// Semua angka dari aggregateResults (results.ts). Grafik berupa SVG di server dengan label langsung dan tabel alternatif.
import type { Results, StudentRow } from "./results";

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]!);
const fmtN = (n: number | null, d = 1) => (n === null ? "–" : n.toLocaleString("id-ID", { maximumFractionDigits: d }));
const pct = (x: number | null) => (x === null ? "–" : `${Math.round(x * 100)}%`);
const PAGE = 50;

export type ResultsQuery = { kelas: string; status: string; q: string; sort: string; dir: string; page: number };

const ICON = {
  warn: `<svg viewBox="0 0 24 24" aria-hidden="true" class="ric"><path d="M12 4l9 16H3zM12 10v4M12 17h.01"/></svg>`,
  ok: `<svg viewBox="0 0 24 24" aria-hidden="true" class="ric"><path d="M5 12l4 4 10-10"/></svg>`,
  dot: `<svg viewBox="0 0 24 24" aria-hidden="true" class="ric"><circle cx="12" cy="12" r="3"/></svg>`,
  lock: `<svg viewBox="0 0 24 24" aria-hidden="true" class="ric"><path d="M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3"/></svg>`,
};

function statusBadge(s: StudentRow, kkm: number): string {
  if (s.status === "belum") return `<span class="rb mute">${ICON.dot}Belum mulai</span>`;
  if (s.status === "mengerjakan") return `<span class="rb mute">${ICON.dot}Mengerjakan</span>`;
  if (s.status === "terkunci") return `<span class="rb warn">${ICON.lock}Terkunci</span>`;
  if (s.score === null) return `<span class="rb mute">${ICON.dot}Menunggu nilai</span>`;
  return s.score < kkm ? `<span class="rb warn">${ICON.warn}Remedial</span>` : `<span class="rb good">${ICON.ok}Tuntas</span>`;
}

// Histogram 10 rentang + garis KKM. Bar seluruhnya di bawah KKM berwarna aksen.
function histogram(r: Results): string {
  const W = 640, H = 220, L = 30, B = 34, T = 22, max = Math.max(1, ...r.hist), bw = (W - L - 8) / 10, plotH = H - B - T;
  const y = (v: number) => T + plotH - (v / max) * plotH;
  let g = "";
  r.hist.forEach((v, i) => {
    const x = L + i * bw + 4, w = bw - 8, below = (i + 1) * 10 <= r.kkm;
    g += `<rect x="${x}" y="${y(v)}" width="${w}" height="${Math.max(0, H - B - y(v))}" rx="3" class="${below ? "bar-a" : "bar-p"}"/>`;
    g += `<text x="${x + w / 2}" y="${y(v) - 6}" text-anchor="middle" class="lbl">${v}</text>`;
    g += `<text x="${x + w / 2}" y="${H - 14}" text-anchor="middle" class="ax">${i * 10}-${i === 9 ? 100 : i * 10 + 9}</text>`;
  });
  const kx = L + (r.kkm / 100) * (W - L - 8);
  g += `<line x1="${kx}" x2="${kx}" y1="${T - 12}" y2="${H - B}" class="kkm"/><text x="${kx + 4}" y="${T - 2}" class="kkmt">KKM ${fmtN(r.kkm, 0)}</text>`;
  g += `<line x1="${L}" x2="${W - 8}" y1="${H - B}" y2="${H - B}" class="base"/>`;
  const desc = r.hist.map((v, i) => `${i * 10}-${i === 9 ? 100 : i * 10 + 9}: ${v} siswa`).join(", ");
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Distribusi nilai. ${esc(desc)}. Garis KKM di ${r.kkm}.">${g}</svg>`;
}

function hbars(rows: Array<{ label: string; value: number | null; note?: string; accent?: boolean }>, max = 100, suffix = "%"): string {
  return `<div class="hb">${rows.map((x) => `<div class="hbr"><span class="hbl">${esc(x.label)}${x.note ? `<small>${esc(x.note)}</small>` : ""}</span><span class="hbt"><i class="${x.accent ? "bar-a" : "bar-p"}" style="width:${x.value === null ? 0 : Math.max(1.5, (x.value / max) * 100)}%"></i></span><span class="hbv">${x.value === null ? "–" : fmtN(x.value, 0) + suffix}</span></div>`).join("")}</div>`;
}

export function resultsBody(o: { examId: string; title: string; status: string; dateText: string; classNames: string; r: Results; q: ResultsQuery;
  loginUrl: string; canEdit: boolean; updatedAt: string; }): string {
  const { r, q } = o, base = `/app/exams/${esc(o.examId)}/results`;
  const live = o.status === "open" && r.counts.working > 0;
  const link = (patch: Partial<ResultsQuery>) => { const p = { ...q, ...patch }; const s = new URLSearchParams();
    if (p.kelas) s.set("kelas", p.kelas); if (p.status && p.status !== "semua") s.set("status", p.status); if (p.q) s.set("q", p.q);
    if (p.sort && p.sort !== "nilai") s.set("sort", p.sort); if (p.dir && p.dir !== "asc") s.set("dir", p.dir); if (p.page > 1) s.set("page", String(p.page));
    const t = s.toString(); return base + (t ? "?" + t : ""); };

  // ---- tabel siswa: filter, cari, urut, halaman 50 ----
  let rows = r.students;
  if (q.status === "selesai") rows = rows.filter((s) => s.status === "selesai");
  else if (q.status === "belum") rows = rows.filter((s) => s.status !== "selesai");
  else if (q.status === "cek") rows = rows.filter((s) => s.check);
  else if (q.status === "remedial") rows = rows.filter((s) => s.remedial);
  if (q.q) { const t = q.q.toLowerCase(); rows = rows.filter((s) => s.name.toLowerCase().includes(t) || s.username.toLowerCase().includes(t)); }
  const dir = q.dir === "desc" ? -1 : 1;
  const cmp: Record<string, (a: StudentRow, b: StudentRow) => number> = {
    nilai: (a, b) => (a.score ?? 999) - (b.score ?? 999), nama: (a, b) => a.name.localeCompare(b.name, "id"),
    kelas: (a, b) => a.class_name.localeCompare(b.class_name, "id") || a.name.localeCompare(b.name, "id"),
    durasi: (a, b) => (a.minutes ?? 9999) - (b.minutes ?? 9999),
  };
  rows = [...rows].sort((a, b) => dir * (cmp[q.sort] ?? cmp.nilai)(a, b) || a.name.localeCompare(b.name, "id"));
  const pages = Math.max(1, Math.ceil(rows.length / PAGE)), page = Math.min(q.page, pages), shown = rows.slice((page - 1) * PAGE, page * PAGE);
  const th = (key: string, label: string) => { const on = q.sort === key || (key === "nilai" && !q.sort);
    return `<th scope="col" aria-sort="${on ? (dir === 1 ? "ascending" : "descending") : "none"}"><a href="${link({ sort: key, dir: on && dir === 1 ? "desc" : "asc", page: 1 })}">${label}${on ? (dir === 1 ? " ▲" : " ▼") : ""}</a></th>`; };
  const table = shown.length ? `<table class="rt"><caption class="sr">Daftar siswa, ${rows.length} baris, halaman ${page} dari ${pages}</caption><thead><tr>
      <th scope="col">Status</th>${th("nilai", "Nilai")}${th("nama", "Nama")}${th("kelas", "Kelas")}<th scope="col">Benar / salah / kosong</th>${th("durasi", "Durasi")}</tr></thead><tbody>
      ${shown.map((s) => `<tr class="${s.remedial ? "rem" : ""}"><td data-l="Status">${statusBadge(s, r.kkm)}${s.check && s.status !== "terkunci" ? ` <span class="rb warn">${ICON.warn}Uraian belum dinilai</span>` : ""}</td>
        <td data-l="Nilai" class="num"><b>${s.score === null ? "–" : fmtN(s.score)}</b></td>
        <th scope="row" data-l="Nama">${s.session_id ? `<a href="/app/sessions/${esc(s.session_id)}/grade">${esc(s.name)}</a>` : esc(s.name)}<small>${esc(s.username)}</small></th>
        <td data-l="Kelas">${esc(s.class_name)}</td><td data-l="B / S / K" class="num">${s.status === "selesai" ? `${s.benar} / ${s.salah} / ${s.kosong}` : "–"}</td>
        <td data-l="Durasi" class="num">${s.minutes === null ? "–" : s.minutes + " mnt"}</td></tr>`).join("")}
    </tbody></table>
    ${pages > 1 ? `<nav class="pg" aria-label="Halaman tabel">${page > 1 ? `<a class="btn" href="${link({ page: page - 1 })}">‹ Sebelumnya</a>` : ""}<span>Halaman ${page} dari ${pages}</span>${page < pages ? `<a class="btn" href="${link({ page: page + 1 })}">Berikutnya ›</a>` : ""}</nav>` : ""}`
    : `<p class="muted" style="margin:12px 0 0">Tidak ada siswa yang cocok dengan filter ini. <a href="${link({ status: "semua", q: "", page: 1 })}">Tampilkan semua</a>.</p>`;

  const filters = `<form class="rf" method="get" action="${base}" role="search">
      ${r.classes.length > 1 ? `<label><span>Kelas</span><select name="kelas"><option value="">Semua kelas</option>${r.classes.map((c) => `<option value="${esc(c.id)}"${q.kelas === c.id ? " selected" : ""}>${esc(c.name)}</option>`).join("")}</select></label>` : ""}
      <label><span>Status</span><select name="status">${[["semua", "Semua"], ["selesai", "Selesai"], ["belum", "Belum selesai"], ["remedial", "Perlu remedial"], ["cek", "Perlu dicek"]].map(([v, t]) => `<option value="${v}"${(q.status || "semua") === v ? " selected" : ""}>${t}</option>`).join("")}</select></label>
      <label class="grow"><span>Cari siswa</span><input name="q" type="search" value="${esc(q.q)}" placeholder="Nama atau username…" autocomplete="off" spellcheck="false"></label>
      <button type="submit">Terapkan</button>
    </form>`;

  const progress = `<div class="card rlive" aria-live="polite">
      <p class="rlh">${live ? `<span class="livedot" aria-hidden="true"></span><b>Ujian sedang berlangsung</b>` : `<b>Progres pengerjaan</b>`}<span class="muted"> · diperbarui ${esc(o.updatedAt)}</span></p>
      <div class="rprog" role="img" aria-label="${r.counts.done} selesai, ${r.counts.working} mengerjakan, ${r.counts.locked} terkunci, ${r.counts.notStarted} belum mulai dari ${r.counts.participants} siswa">
        ${r.counts.participants ? [["done", r.counts.done], ["work", r.counts.working + r.counts.locked], ["none", r.counts.notStarted]].map(([k, v]) => `<i class="p-${k}" style="width:${(Number(v) / r.counts.participants) * 100}%"></i>`).join("") : ""}
      </div>
      <ul class="rleg"><li><i class="p-done"></i>${r.counts.done} selesai</li><li><i class="p-work"></i>${r.counts.working} mengerjakan${r.counts.locked ? `, ${r.counts.locked} terkunci` : ""}</li><li><i class="p-none"></i>${r.counts.notStarted} belum mulai</li></ul>
      ${live ? `<a class="btn" href="/app/exams/${esc(o.examId)}/live">Buka layar Pantau</a>` : ""}
    </div>`;

  const shareText = `Hasil ${o.title}: rata-rata ${fmtN(r.kpi.avg)}, ${r.kpi.passed} dari ${r.kpi.scored} siswa tuntas (KKM ${fmtN(r.kkm, 0)}).`;
  const head = `<a class="crumb" href="/app/exams/${esc(o.examId)}">‹ Detail ujian</a>
    <header class="rh"><div><h1>Hasil: ${esc(o.title)}</h1><p class="muted rmeta">${esc(o.classNames || "Belum ada kelas peserta")} · ${esc(o.dateText)}</p></div>
      <div class="ract">${r.counts.done ? `<a class="btn" href="/api/exams/${esc(o.examId)}/results.xlsx${q.kelas ? `?kelas=${esc(q.kelas)}` : ""}" download>Unduh Excel</a>
        <button type="button" id="rShare" data-text="${esc(shareText)}">Bagikan</button><button type="button" id="rPrint">Cetak</button>` : ""}</div></header>`;

  if (!r.counts.done) {
    return head + progress + `<section class="card rempty">
      <h2>${r.counts.participants ? "Belum ada siswa yang selesai" : "Belum ada siswa peserta"}</h2>
      <p>${r.counts.participants ? `Hasil, grafik, dan daftar remedial muncul di sini begitu ada siswa yang mengumpulkan. Bagikan link login ke siswa:` : `Tambahkan kelas peserta di detail ujian, lalu bagikan link login ke siswa:`}</p>
      <div class="rlink"><code>${esc(o.loginUrl)}</code><button type="button" data-copy="${esc(o.loginUrl)}">Salin link</button>
        <a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`Silakan masuk ujian ${o.title} di ${o.loginUrl} memakai username dan PIN dari kartu login.`)}">Bagikan ke WhatsApp</a></div>
      ${r.counts.participants ? "" : `<a class="btn primary" href="/app/exams/${esc(o.examId)}">Atur kelas peserta</a>`}
    </section>` + script();
  }

  const k = r.kpi;
  const kpis = `<section class="card rk" aria-label="Ringkasan nilai">
      <div class="rk-main"><span>Rata-rata nilai</span><b class="num">${fmtN(k.avg)}</b><small>${k.scored} siswa bernilai</small></div>
      <div><span>Tertinggi / terendah</span><b class="num">${fmtN(k.max)} <i>/</i> ${fmtN(k.min)}</b></div>
      <div><span>Tuntas KKM ${fmtN(r.kkm, 0)}</span><b class="num">${k.passPct === null ? "–" : k.passPct + "%"}</b><small>${k.passed} dari ${k.scored} siswa</small></div>
      <div><span>Selesai mengerjakan</span><b class="num">${k.donePct === null ? "–" : k.donePct + "%"}</b><small>${r.counts.done} dari ${r.counts.participants} siswa</small></div>
      ${o.canEdit ? `<form class="rkkm" id="kkmF"><label for="kkmI">KKM</label><input id="kkmI" name="kkm" type="number" inputmode="numeric" min="0" max="100" step="1" value="${fmtN(r.kkm, 0)}"><button type="submit">Simpan KKM</button></form>` : ""}
    </section>`;

  const remedial = r.students.filter((s) => s.remedial).sort((a, b) => (a.score ?? 0) - (b.score ?? 0));
  const hardCats = r.categories.filter((c) => c.total >= 3).slice(0, 3);
  const remPanel = `<section class="card rrem" aria-labelledby="remH">
      <h2 id="remH">Perlu remedial: ${remedial.length} siswa</h2>
      ${remedial.length ? `<ul class="rnames">${remedial.slice(0, 30).map((s) => `<li><b class="num">${fmtN(s.score)}</b> ${esc(s.name)} <small>${esc(s.class_name)}</small></li>`).join("")}${remedial.length > 30 ? `<li><a href="${link({ status: "remedial", page: 1 })}">+${remedial.length - 30} siswa lainnya</a></li>` : ""}</ul>`
        : `<p>Semua siswa yang sudah dinilai mencapai KKM ${fmtN(r.kkm, 0)}.</p>`}
      ${hardCats.length ? `<h3>Materi paling sulit</h3>${hbars(hardCats.map((c) => ({ label: c.name, value: c.pct * 100, note: `${c.correct}/${c.total} jawaban benar`, accent: c.pct < 0.5 })))}` : ""}
      ${remedial.length && o.canEdit && r.remedialQuestionIds.length ? `<form class="rmk" id="remF"><button type="submit" class="primary">Buat ujian remedial (${r.remedialQuestionIds.length} soal)</button><p class="muted">Membuat draf ujian berisi soal yang paling banyak salah dijawab siswa remedial. Draf bisa diubah sebelum dibuka.</p></form>` : ""}
    </section>`;

  const itemsSorted = r.items.filter((x) => x.pct !== null).sort((a, b) => (a.pct ?? 0) - (b.pct ?? 0)), itemsShown = itemsSorted.slice(0, 40);
  const L = "ABCDEFGH";
  const itemList = `<div class="ri-list">${itemsShown.map((x) => `<details class="ri${x.hard ? " hard" : ""}"><summary>
        <span class="hbl">Soal ${x.no}</span><span class="hbt"><i class="${x.hard ? "bar-a" : "bar-p"}" style="width:${Math.max(1.5, (x.pct ?? 0) * 100)}%"></i></span>
        <span class="hbv">${pct(x.pct)}${x.hard ? ` <span class="rb warn">${ICON.warn}Perlu dicek</span>` : ""}</span></summary>
        <div class="rid"><p>${esc(x.text.slice(0, 400)) || "<i>(soal tanpa teks)</i>"}</p>
          <p class="muted">${esc(x.category)} · ${x.correct} dari ${x.n} siswa benar${x.empty ? ` · ${x.empty} kosong` : ""}</p>
          ${x.options && x.dist ? `<table class="rdist"><caption class="sr">Pilihan jawaban soal ${x.no}</caption><thead><tr><th scope="col">Pilihan</th><th scope="col">Dipilih</th></tr></thead><tbody>${x.options.map((op, i) => `<tr${i === x.key_index ? ' class="key"' : ""}><th scope="row">${L[i] ?? i + 1}. ${esc(op.slice(0, 80))}${i === x.key_index ? ` <span class="rb good">${ICON.ok}Kunci</span>` : ""}</th><td class="num">${x.dist![i] ?? 0} siswa (${x.n ? Math.round(((x.dist![i] ?? 0) / x.n) * 100) : 0}%)</td></tr>`).join("")}</tbody></table>` : ""}
        </div></details>`).join("")}</div>${itemsSorted.length > 40 ? `<p class="muted">Menampilkan 40 soal tersulit dari ${itemsSorted.length}. Daftar lengkap ada di Unduh Excel.</p>` : ""}`;

  const cls = r.perClass.filter((c) => c.scored > 0);
  const classSec = cls.length >= 2 ? `<section class="card" aria-labelledby="clsH"><h2 id="clsH">Bagaimana rata-rata tiap kelas?</h2>
      ${hbars(cls.map((c) => ({ label: c.name, value: c.avg, note: `${c.scored} siswa`, accent: (c.avg ?? 0) < r.kkm })), 100, "")}
      <p class="muted">Garis acuan: KKM ${fmtN(r.kkm, 0)}. Kelas dengan rata-rata di bawah KKM berwarna oranye.</p></section>` : "";

  return head + (live || r.counts.notStarted || r.counts.working ? progress : "") + kpis + `
    <div class="rgrid">
      <section class="card" aria-labelledby="histH"><h2 id="histH">Berapa siswa di tiap rentang nilai?</h2>${histogram(r)}
        <details class="alt"><summary>Lihat sebagai tabel</summary><table><thead><tr><th scope="col">Rentang</th><th scope="col">Siswa</th></tr></thead><tbody>${r.hist.map((v, i) => `<tr><th scope="row">${i * 10}-${i === 9 ? 100 : i * 10 + 9}</th><td class="num">${v}</td></tr>`).join("")}</tbody></table></details></section>
      ${remPanel}
    </div>
    <section class="card" aria-labelledby="itH"><h2 id="itH">Soal mana yang paling banyak salah?</h2><p class="muted">Persentase siswa yang menjawab benar, dari yang terendah. Soal di bawah 30% ditandai "Perlu dicek": mungkin kuncinya keliru atau materinya belum dipahami. Ketuk soal untuk melihat pilihan jawaban.</p>${itemList}</section>
    ${classSec}
    <section class="card" aria-labelledby="stH"><h2 id="stH">Daftar siswa</h2>${filters}${table}</section>` + script(live);
}

function script(live = false): string {
  return `<script>
  (function () {
    document.addEventListener('click', async (e) => {
      const c = e.target.closest('[data-copy]'); if (c) { try { await navigator.clipboard.writeText(c.dataset.copy); toast('Link disalin.', 'ok'); } catch (_) { toast('Salin manual: ' + c.dataset.copy); } }
    });
    const sh = document.getElementById('rShare'); if (sh) sh.onclick = async () => { const text = sh.dataset.text;
      if (navigator.share) { try { await navigator.share({ title: document.title, text }); } catch (_) {} return; }
      location.href = 'https://wa.me/?text=' + encodeURIComponent(text); };
    const pr = document.getElementById('rPrint'); if (pr) pr.onclick = () => { document.querySelectorAll('details').forEach((d) => d.open = true); print(); };
    const kf = document.getElementById('kkmF'); if (kf) kf.onsubmit = async (e) => { e.preventDefault(); const b = kf.querySelector('button'); b.disabled = true; b.textContent = 'Menyimpan…';
      const r = await fetch(location.pathname.replace('/results', '') .replace('/app/exams/', '/api/exams/') + '/kkm', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kkm: +kf.kkm.value }) }).catch(() => null);
      if (r && r.ok) { sessionStorage.setItem('yk_flash', JSON.stringify({ msg: 'KKM disimpan.', kind: 'ok' })); location.reload(); } else { b.disabled = false; b.textContent = 'Simpan KKM'; toast('Gagal menyimpan KKM. Periksa internet, lalu coba lagi.', 'err'); } };
    const rf = document.getElementById('remF'); if (rf) rf.onsubmit = async (e) => { e.preventDefault(); const b = rf.querySelector('button'); b.disabled = true; b.textContent = 'Membuat draf…';
      const r = await fetch(location.pathname.replace('/app/exams/', '/api/exams/').replace('/results', '/remedial'), { method: 'POST', credentials: 'same-origin' }).catch(() => null);
      const j = r ? await r.json().catch(() => ({})) : {};
      if (r && r.ok && j.exam_id) { location.href = '/app/exams/' + j.exam_id + '?baru'; return; }
      b.disabled = false; b.textContent = 'Buat ujian remedial'; toast(j.error || 'Gagal membuat draf. Periksa internet, lalu coba lagi.', 'err'); };
    ${live ? "setInterval(() => { if (document.visibilityState === 'visible' && !document.querySelector('details[open]') && !document.activeElement.matches('input,select')) location.reload(); }, 30000);" : ""}
  })();
  </script>`;
}

export const RESULTS_CSS = `
  .sr { position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0 0 0 0); white-space:nowrap; }
  .num { font-variant-numeric: tabular-nums; }
  .ric { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; flex: 0 0 auto; }
  .rb { display:inline-flex; align-items:center; gap: 4px; font-size: 12.5px; font-weight: 700; padding: 3px 8px; border-radius: 8px; white-space: nowrap; }
  .rb.warn { color: var(--ra-ink); background: var(--ra-bg); } .rb.good { color: var(--rg-ink); background: var(--rg-bg); } .rb.mute { color: var(--mut); background: var(--soft); }
  :root { --ra: #C2410C; --ra-ink: #9A3412; --ra-bg: #FFEDD5; --rg-ink: #166534; --rg-bg: #DCFCE7; --rp: var(--brand); --rn: #CBD5E1; }
  :root[data-theme="dark"] { --ra: #FB923C; --ra-ink: #FDBA74; --ra-bg: #431407; --rg-ink: #86EFAC; --rg-bg: #052E16; --rn: #334155; }
  @media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { --ra: #FB923C; --ra-ink: #FDBA74; --ra-bg: #431407; --rg-ink: #86EFAC; --rg-bg: #052E16; --rn: #334155; } }
  .bar-p { fill: var(--rp); background: var(--rp); } .bar-a { fill: var(--ra); background: var(--ra); }
  .rh { display:flex; justify-content:space-between; gap: 12px; align-items:flex-start; flex-wrap: wrap; margin: 6px 0 14px; }
  .rh h1 { margin: 0; } .rmeta { margin: 4px 0 0; font-size: 14px; } .ract { display:flex; gap: 8px; flex-wrap: wrap; } .ract .btn, .ract button { min-height: 44px; }
  .rk { display:grid; grid-template-columns: 1.3fr 1fr 1fr 1fr; gap: 0; padding: 0; overflow: hidden; }
  .rk > div { padding: 16px 18px; border-left: 1px solid var(--line); display:flex; flex-direction:column; gap: 2px; }
  .rk > div:first-child { border-left: 0; } .rk span { font-size: 13px; color: var(--mut); font-weight: 600; }
  .rk b { font-size: 26px; letter-spacing: -.02em; } .rk b i { font-style: normal; color: var(--mut); font-weight: 500; } .rk small { font-size: 12.5px; color: var(--mut); }
  .rk-main b { font-size: 38px; color: var(--brand); }
  .rkkm { grid-column: 1 / -1; display:flex; gap: 8px; align-items:center; padding: 10px 18px; border-top: 1px solid var(--line); flex-wrap: wrap; }
  .rkkm label { margin: 0; } .rkkm input { width: 90px; min-height: 44px; } .rkkm button { min-height: 44px; }
  .rgrid { display:grid; grid-template-columns: 1.35fr 1fr; gap: 16px; align-items: start; }
  .chart { width: 100%; height: auto; display:block; } .chart .lbl { font-size: 13px; font-weight: 700; fill: var(--fg); } .chart .ax { font-size: 12px; fill: var(--mut); }
  .chart .kkm { stroke: var(--fg); stroke-width: 1.5; stroke-dasharray: 5 4; } .chart .kkmt { font-size: 12px; font-weight: 700; fill: var(--fg); } .chart .base { stroke: var(--line); }
  .alt { margin-top: 8px; } .alt summary, .ri summary { cursor: pointer; } .alt table { margin-top: 8px; }
  .hb { display:grid; gap: 8px; margin: 8px 0; }
  .hbr, .ri summary { display:grid; grid-template-columns: minmax(70px, 140px) 1fr auto; gap: 10px; align-items:center; min-height: 44px; }
  .hbl { font-size: 14px; font-weight: 600; overflow:hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; } .hbl small { display:block; font-weight: 500; font-size: 12.5px; color: var(--mut); overflow:hidden; text-overflow: ellipsis; }
  .hbt { height: 12px; background: var(--soft); border-radius: 6px; overflow: hidden; } .hbt i { display:block; height: 100%; border-radius: 6px; }
  .hbv { font-size: 14px; font-weight: 700; white-space: nowrap; } .hbv small { font-weight: 500; color: var(--mut); font-size: 12.5px; }
  .ri-list { display:grid; gap: 2px; margin-top: 8px; }
  .ri { border-radius: 10px; } .ri summary { list-style: none; padding: 0 8px; border-radius: 10px; } .ri summary::-webkit-details-marker { display:none; }
  @media (hover: hover) and (pointer: fine) { .ri summary:hover { background: var(--soft); } }
  .ri[open] summary { background: var(--soft); } .rid { padding: 6px 8px 12px; } .rid p { margin: 6px 0; }
  .rdist { width: 100%; border-collapse: collapse; margin-top: 6px; font-size: 14px; } .rdist th, .rdist td { text-align: left; padding: 6px 8px; border-bottom: 1px solid var(--line); font-weight: 500; }
  .rdist tr.key th { font-weight: 700; }
  .rrem h2 { margin-bottom: 8px; } .rrem h3 { margin: 14px 0 2px; font-size: 14px; }
  .rnames { list-style: none; padding: 0; margin: 0; display:grid; gap: 2px; max-height: 320px; overflow:auto; }
  .rnames li { display:flex; gap: 10px; align-items: baseline; padding: 6px 0; border-bottom: 1px solid var(--line); font-size: 14.5px; }
  .rnames b { color: var(--ra-ink); min-width: 38px; } .rnames small { color: var(--mut); margin-left: auto; }
  .rmk { margin-top: 14px; } .rmk button { width: 100%; min-height: 48px; } .rmk p { margin: 6px 0 0; }
  .rf { display:flex; gap: 10px; flex-wrap: wrap; align-items: flex-end; margin: 6px 0 12px; }
  .rf label { margin: 0; display:flex; flex-direction:column; gap: 4px; font-size: 13px; } .rf .grow { flex: 1 1 200px; } .rf button { min-height: 44px; }
  .rt { width: 100%; border-collapse: collapse; font-size: 14.5px; }
  .rt th, .rt td { text-align: left; padding: 10px 10px; border-bottom: 1px solid var(--line); vertical-align: middle; }
  .rt thead th { font-size: 13px; color: var(--mut); font-weight: 700; } .rt thead th a { color: inherit; text-decoration: none; display:inline-flex; min-height: 44px; align-items:center; }
  .rt tbody th { font-weight: 600; } .rt tbody th small { display:block; color: var(--mut); font-weight: 400; font-size: 12.5px; }
  .rt td.num b { font-size: 16px; } .rt tr.rem td.num b { color: var(--ra-ink); }
  .pg { display:flex; gap: 10px; align-items:center; justify-content:center; margin-top: 12px; flex-wrap: wrap; } .pg .btn { min-height: 44px; }
  .rlive .rlh { margin: 0 0 10px; display:flex; align-items:center; gap: 8px; flex-wrap: wrap; }
  .livedot { width: 10px; height: 10px; border-radius: 50%; background: #16A34A; display:inline-block; }
  .rprog { display:flex; height: 14px; border-radius: 7px; overflow:hidden; background: var(--soft); }
  .rprog i { display:block; height: 100%; } .p-done { background: var(--rp); } .p-work { background: var(--ra); } .p-none { background: var(--rn); }
  .rleg { list-style: none; display:flex; gap: 16px; flex-wrap: wrap; padding: 0; margin: 10px 0 0; font-size: 14px; }
  .rleg i { display:inline-block; width: 12px; height: 12px; border-radius: 3px; margin-right: 6px; vertical-align: -1px; }
  .rlive .btn { margin-top: 12px; min-height: 44px; }
  .rempty h2 { margin-bottom: 6px; } .rlink { display:flex; gap: 8px; flex-wrap: wrap; align-items:center; margin: 12px 0; }
  .rlink code { font-size: 14.5px; padding: 10px 12px; } .rlink button, .rlink .btn { min-height: 44px; }
  @media (max-width: 860px) { .rgrid { grid-template-columns: 1fr; } .rk { grid-template-columns: 1fr 1fr; } .rk > div:nth-child(3) { border-left: 0; } .rk > div:nth-child(n+3) { border-top: 1px solid var(--line); } }
  @media (max-width: 560px) {
    .rk-main b { font-size: 32px; } .rk b { font-size: 22px; }
    .rt thead { display:none; } .rt, .rt tbody, .rt tr { display:block; } .rt tr { padding: 12px 0; border-bottom: 1px solid var(--line); display:grid; grid-template-columns: 1fr auto; gap: 4px 12px; }
    .rt td, .rt tbody th { border: 0; padding: 0; } .rt tbody th { grid-column: 1; grid-row: 1; } .rt td[data-l="Nilai"] { grid-column: 2; grid-row: 1; text-align: right; }
    .rt td[data-l="Status"] { grid-column: 1 / -1; grid-row: 2; } .rt td[data-l="Kelas"], .rt td[data-l="B / S / K"], .rt td[data-l="Durasi"] { font-size: 13px; color: var(--mut); }
    .rt td[data-l="B / S / K"]::before { content: "Benar/salah/kosong "; } .rt td[data-l="Durasi"]::before { content: "Durasi "; }
    .rt td[data-l="Kelas"] { grid-column: 1; } .rt td[data-l="B / S / K"] { grid-column: 1 / -1; } .rt td[data-l="Durasi"] { grid-column: 1 / -1; }
    .hbr, .ri summary { grid-template-columns: 64px 1fr auto; }
  }
  @media print {
    .bnav, .side, .mbar, .rf, .ract, .rkkm, .rmk, .crumb, .pg, .alt summary, .yk-toasts, .bgy-promo, .rlive .btn { display:none !important; }
    .card { box-shadow: none !important; break-inside: avoid; } .rgrid { grid-template-columns: 1fr; } body { background: #fff; }
    .rt thead { display: table-header-group !important; }
  }
`;
