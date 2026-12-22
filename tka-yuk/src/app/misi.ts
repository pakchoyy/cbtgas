// Layar Tahap 2: alur belajar satu misi (materi, contoh, latihan bertingkat petunjuk, cek mandiri, hasil dan tips) + Buku Ulanganku.
// Server-render tanpa JavaScript. Kunci jawaban dipakai di server dan baru ditulis ke halaman setelah anak menjawab.
import { esc } from "../util";
import { appPage, icon } from "./layout";
import { MISI, STATUS_KONTEN, type Butir, type Misi } from "./konten";
import type { Catatan } from "./buku";

const L = ["A", "B", "C", "D"];
export const AMBANG_ULANG = 60;
const base = (m: Misi) => `/app/misi/${m.kode}`;
const stimHtml = (m: Misi, b: { stim?: string }) => (b.stim ? `<blockquote class="stim"><p>${esc(m.stims[b.stim] ?? "")}</p></blockquote>` : "");
const LANGKAH = ["Materi", "Contoh", "Latihan", "Cek mandiri", "Hasil"] as const;
const langkah = (aktif: number) => `<ol class="langkah" aria-label="Langkah misi">${LANGKAH.map((n, i) => `<li${i === aktif ? ' aria-current="step"' : ""}><span>${i + 1}</span> ${n}</li>`).join("")}</ol>`;
const kepala = (m: Misi) => `<p class="kode">${esc(m.judul)} · ${esc(m.kode)} · ${esc(m.tag)}</p>`;
const draft = `<p class="small muted">Butir contoh, status ${STATUS_KONTEN}. Bukan soal TKA resmi.</p>`;
const chip = (m: Misi) => `<span class="chip ${m.mapel === "Matematika" ? "mtk" : "bi"}">${esc(m.mapel)}</span>`;

export function misiAwal(m: Misi): string {
  return appPage({ title: m.judul, active: "petualangan", body: `${kepala(m)}<h1>${esc(m.judul)}</h1>
<section class="card"><p>${chip(m)}</p><p>${esc(m.tujuan)}</p>
<h2>Keterampilan</h2><ul>${m.skills.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
${langkah(-1)}
<a class="btn pri block" href="${base(m)}/materi">Mulai dari materi</a>
<a class="btn block" href="${base(m)}/latihan/1">Langsung ke latihan</a>${draft}</section>` });
}

export function misiMateri(m: Misi): string {
  return appPage({ title: `Materi ${m.judul}`, active: "petualangan", body: `${kepala(m)}<h1>Materi</h1>${langkah(0)}
${m.materi.map((x) => `<section class="card"><h2>${esc(x.judul)}</h2>${x.isi.map((p) => `<p>${esc(p)}</p>`).join("")}</section>`).join("")}
<a class="btn pri block" href="${base(m)}/contoh">Lihat contoh</a>${draft}` });
}

export function misiContoh(m: Misi): string {
  const c = m.contoh;
  return appPage({ title: `Contoh ${m.judul}`, active: "petualangan", body: `${kepala(m)}<h1>Contoh dikerjakan</h1>${langkah(1)}
<section class="card">${c.stim ? stimHtml(m, { stim: c.stim }) : ""}<p><b>Soal:</b> ${esc(c.soal)}</p>
<ol class="steps">${c.langkah.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
<p class="callout"><b>Jawaban:</b> ${esc(c.jawab)}</p></section>
<a class="btn pri block" href="${base(m)}/latihan/1">Coba latihan</a>${draft}` });
}

export function misiLatihan(m: Misi, n: number, h: number): string {
  const b = m.latihan[n - 1];
  const tingkat = ["Petunjuk 1", "Petunjuk 2", "Langkah"];
  const hints = b.petunjuk.slice(0, h).map((p, i) => `<p class="callout"><b>${tingkat[i]}:</b> ${esc(p)}</p>`).join("");
  const berikut = h < 3 ? `<a class="btn block" href="${base(m)}/latihan/${n}?h=${h + 1}#petunjuk">${h === 0 ? "Butuh petunjuk?" : `Tampilkan ${tingkat[h].toLowerCase()}`}</a>` : "";
  return appPage({ title: `Latihan ${n} ${m.judul}`, active: "petualangan", body: `${kepala(m)}<h1>Latihan ${n} dari ${m.latihan.length}</h1>${langkah(2)}
<form method="get" action="${base(m)}/latihan/${n}/periksa" class="card">${stimHtml(m, b)}<p id="soal">${esc(b.q)}</p>
<fieldset class="opts"><legend>Pilih satu jawaban</legend>${b.opts.map((o, i) => `<label class="opt"><input type="radio" name="pilih" value="${i}" required><span class="k" aria-hidden="true">${L[i]}</span><span><span class="sr">${L[i]}. </span>${esc(o)}</span></label>`).join("")}</fieldset>
<input type="hidden" name="h" value="${h}"><div id="petunjuk">${hints}</div>${berikut}
<button class="btn pri block" type="submit">Periksa jawaban</button>${draft}</form>` });
}

export function misiPeriksa(m: Misi, n: number, pilih: number, h: number): string {
  const b = m.latihan[n - 1];
  const benar = pilih === b.ans;
  const mode = h === 0 ? `<span class="status ok">${icon("cek")} Dikerjakan mandiri</span>` : `<span class="status warn">${icon("info")} Dibantu (sampai ${["", "petunjuk 1", "petunjuk 2", "langkah"][h]})</span>`;
  const sisa = n < m.latihan.length ? `<a class="btn pri block" href="${base(m)}/latihan/${n + 1}">Butir berikutnya</a>` : `<a class="btn pri block" href="${base(m)}/cek">Mulai cek mandiri</a>`;
  return appPage({ title: `Pembahasan ${n} ${m.judul}`, active: "petualangan", body: `${kepala(m)}<h1>Pembahasan ${n}</h1>${langkah(2)}
<p>${benar ? `<span class="status ok">${icon("cek")} Benar</span>` : `<span class="status bad">${icon("salah")} Belum tepat. Kuncinya ${L[b.ans]}. ${esc(b.opts[b.ans])}`}</span> ${mode}</p>
<section class="card">${stimHtml(m, b)}<p>${esc(b.q)}</p>
<div class="opts">${b.opts.map((o, i) => `<div class="opt static ${i === b.ans ? "ok" : i === pilih ? "bad" : ""}"><span class="k" aria-hidden="true">${L[i]}</span><span><span class="sr">${L[i]}. </span>${esc(o)}</span>${i === b.ans ? '<span class="tag">Kunci</span>' : i === pilih ? '<span class="tag">Jawabanmu</span>' : ""}</div>`).join("")}</div></section>
${!benar && b.salah[pilih] ? `<p class="callout"><b>Kenapa ${L[pilih]} belum tepat?</b> ${esc(b.salah[pilih])}</p>` : ""}
<section class="card"><h2>Pembahasan</h2><p>${esc(b.why)}</p></section>
${sisa}<a class="btn block" href="${base(m)}/latihan/${n}">Ulangi butir ini</a>${draft}` });
}

export function misiCek(m: Misi): string {
  return appPage({ title: `Cek mandiri ${m.judul}`, active: "petualangan", body: `${kepala(m)}<h1>Cek mandiri</h1>${langkah(3)}
<p>Kerjakan ${m.cek.length} butir baru tanpa petunjuk. Jawabannya baru diperiksa setelah semuanya dikirim.</p>
<form method="get" action="${base(m)}/hasil" class="card">${m.cek.map((b, n) => `${n ? "<hr>" : ""}${stimHtml(m, b)}<fieldset class="opts"><legend>${n + 1}. ${esc(b.q)}</legend>${b.opts.map((o, i) => `<label class="opt"><input type="radio" name="a${n + 1}" value="${i}" required><span class="k" aria-hidden="true">${L[i]}</span><span><span class="sr">${L[i]}. </span>${esc(o)}</span></label>`).join("")}</fieldset>`).join("")}
<button class="btn pri block" type="submit">Kirim jawaban</button>${draft}</form>` });
}

export type HasilCek = { benar: number; total: number; skor: number; butir: Array<{ b: Butir; pilih: number; ok: boolean }>; skills: Array<{ skill: string; ok: number; total: number; persen: number }>; ulang: string[] };
export function hitungCek(m: Misi, jawab: number[]): HasilCek {
  const butir = m.cek.map((b, i) => ({ b, pilih: jawab[i], ok: jawab[i] === b.ans }));
  const benar = butir.filter((x) => x.ok).length;
  const per = new Map<string, { ok: number; total: number }>();
  for (const x of butir) { const s = per.get(x.b.skill) ?? { ok: 0, total: 0 }; s.total++; if (x.ok) s.ok++; per.set(x.b.skill, s); }
  const skills = [...per].map(([skill, s]) => ({ skill, ok: s.ok, total: s.total, persen: Math.round((100 * s.ok) / s.total) }));
  return { benar, total: butir.length, skor: Math.round((100 * benar) / butir.length), butir, skills, ulang: skills.filter((s) => s.persen < AMBANG_ULANG).map((s) => s.skill) };
}

export function misiHasil(m: Misi, h: HasilCek): string {
  return appPage({ title: `Hasil ${m.judul}`, active: "petualangan", body: `${kepala(m)}<h1>Hasil misi ${esc(m.judul)}</h1>${langkah(4)}
<section class="card"><h2>Skor latihan</h2><div class="skor"><b>${h.skor}</b><span>dari 100</span></div>
<p class="small muted">${h.benar} dari ${h.total} butir benar. Ini skor latihan, bukan skor TKA resmi.</p></section>
<section class="card"><h2>Per keterampilan</h2>${h.skills.map((s) => `<div class="mrow"><span>${esc(s.skill)}</span><b>${s.ok} dari ${s.total} benar</b><div class="meter" role="img" aria-label="${s.persen} persen"><i style="--v:${s.persen}%"></i></div></div>`).join("")}</section>
<section class="card ${h.ulang.length ? "soft" : ""}"><h2>${h.ulang.length ? "Disarankan diulang" : "Sudah bagus"}</h2>${h.ulang.length ? `<ul>${h.ulang.map((s) => `<li>${esc(s)}</li>`).join("")}</ul><p class="small muted">Aturan: keterampilan di bawah ${AMBANG_ULANG}% disarankan diulang. Ini aturan sederhana, bukan AI.</p><a class="btn block" href="${base(m)}/materi">Ulangi materi</a>` : `<p>Semua keterampilan di atas ${AMBANG_ULANG}%. Lanjutkan ke misi berikutnya saat sudah dibuka.</p>`}</section>
<section class="card"><h2>Pembahasan cek mandiri</h2>${h.butir.map((x, i) => `<div><p><b>${i + 1}.</b> ${esc(x.b.q)}</p><p>${x.ok ? `<span class="status ok">${icon("cek")} Benar</span>` : `<span class="status bad">${icon("salah")} Belum tepat</span>`} Kunci ${L[x.b.ans]}. ${esc(x.b.opts[x.b.ans])}</p><p class="small muted">${esc(x.b.why)}${!x.ok && x.b.salah[x.pilih] ? ` ${esc(x.b.salah[x.pilih])}` : ""}</p></div>`).join("")}</section>
<section class="card"><h2>Tips</h2><ul>${m.tips.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></section>
<div class="row"><a class="btn pri" href="/app/buku">Buku Ulanganku</a><a class="btn" href="${base(m)}/cek">Ulangi cek</a><a class="btn" href="/app/peta">Kembali ke peta</a></div>${draft}` });
}

const tgl = (t: number) => new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(t));
export function bukuUlanganku(a: Catatan[]): string {
  const baris = (c: Catatan) => {
    const m = MISI.find((x) => x.kode === c.k);
    const nama = m ? m.judul : c.k;
    const isi = c.j === "C" ? `Cek mandiri, skor <b>${c.v}</b>` : `Latihan ${esc(c.i.split("-L")[1] ?? "")}: ${c.v ? "benar" : "belum tepat"}`;
    const mode = c.m === "m" ? `<span class="status ok">${icon("cek")} Mandiri</span>` : `<span class="status warn">${icon("info")} Dibantu</span>`;
    return `<li><div><b>${esc(nama)}</b><br><span class="muted small">${tgl(c.t)} · ${isi}</span></div>${mode}</li>`;
  };
  const mandiri = a.filter((c) => c.m === "m").length;
  return appPage({ title: "Buku Ulanganku", active: "profil", body: `<h1>Buku Ulanganku</h1>
<p class="callout"><b>Contoh demo.</b> Catatan ini hanya tersimpan di perangkat ini (cookie), tanpa akun, dan hilang bila data situs dihapus.</p>
${a.length ? `<section class="card"><p>${a.length} catatan terakhir, ${mandiri} dikerjakan mandiri dan ${a.length - mandiri} dibantu.</p><ul class="sw">${a.map(baris).join("")}</ul><a class="btn block" href="/app/buku/hapus">Hapus semua catatan</a></section>` : `<section class="card"><p>Belum ada catatan. Kerjakan latihan atau cek mandiri, lalu catatannya muncul di sini.</p><a class="btn pri block" href="/app/peta">Buka peta petualangan</a></section>`}` });
}
