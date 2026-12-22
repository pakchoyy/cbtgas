// Enam layar rancangan Tahap 1 (S01 sampai S06) dengan data sintetis berlabel "Contoh data".
// Tanpa login, tanpa pembayaran, tanpa AI. Rekomendasi "diulang" memakai aturan ambang, bukan AI.
import { esc } from "../util";
import { TEMA } from "../tokens";
import { appPage, icon } from "./layout";
import { BUTIR, KELAS, LOKASI, SESI, STATUS_TEKS, TINGKAT_TEKS, hitungKelas, hitungSesi, type Lokasi, type Status } from "./data";
import { barisPita } from "./pita";

const L = "ABCD";
const mapelChip = (m: Lokasi["mapel"]) => `<span class="chip ${m === "Matematika" ? "mtk" : "bi"}">${esc(m)}</span>`;
const statusIc: Record<Status, "main" | "lingkar" | "kunci"> = { berjalan: "main", belum: "lingkar", segera: "kunci" };
const statusPill = (s: Status) => `<span class="status ${s === "berjalan" ? "ok" : "mut"}">${icon(statusIc[s])}${STATUS_TEKS[s]}</span>`;
const meter = (nama: string, persen: number, teks: string) =>
  `<div class="mrow"><span>${esc(nama)}</span><b>${esc(teks)}</b><div class="meter" role="meter" aria-label="${esc(nama)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${persen}" aria-valuetext="${esc(teks)}"><i style="--v:${persen}%"></i></div></div>`;

// ---- S01 Beranda anak ----
export function s01(): string {
  const aktif = LOKASI.find((l) => l.status === "berjalan")!;
  const sesi = hitungSesi();
  const tersedia = LOKASI.filter((l) => l.kode).length;
  const segera = LOKASI.filter((l) => l.status === "segera").length;
  return appPage({
    title: "Beranda anak", active: "petualangan",
    body: `<h1>Halo! Yuk lanjutkan <mark>petualanganmu</mark></h1>
<section class="card soft" aria-labelledby="misi"><p class="kode">Misi yang sedang jalan · ${esc(aktif.kode!)}</p><h2 id="misi">${esc(aktif.nama)}</h2>
<p>${mapelChip(aktif.mapel)} <span class="muted">${esc(aktif.fokus)}</span></p>
<a class="btn pri block" href="/app/misi/${aktif.kode}">Lanjutkan misi</a>
<a class="btn block" href="/app/buku">Buku Ulanganku</a></section>
<section class="card" aria-labelledby="jalan"><h2 id="jalan">Perjalananmu</h2>
${meter("Misi selesai", 0, `0 dari ${tersedia} misi`)}
<p class="small muted">${segera} lokasi lain masih segera hadir.</p>
<a class="btn block" href="/app/peta">Buka peta petualangan</a></section>
<section class="card" aria-labelledby="ulang"><h2 id="ulang">Yang perlu diulang</h2>
${sesi.ulang.length ? `<ul class="lokasi">${sesi.ulang.map((k) => `<li><b>${esc(k.skill)}</b> <span class="muted">· ${k.ok} dari ${k.total} benar di sesi terakhir</span></li>`).join("")}</ul>` : `<p class="muted">Belum ada.</p>`}
<p class="small muted">Disarankan dari aturan: keterampilan di bawah ${SESI.ambangUlang}% muncul di sini. Tanpa AI.</p>
<a class="btn block" href="/app/hasil">Lihat hasil sesi terakhir</a></section>`,
  });
}

// ---- S02 Peta (+ tampilan daftar yang dapat diakses) ----
export function s02(daftar: boolean): string {
  const node = (l: Lokasi) => {
    const ik = l.status === "segera" ? icon("kunci") : l.status === "berjalan" ? icon("main") : icon("lingkar");
    const inner = `${ik}<span class="nl">${esc(l.nama)}</span><span class="sr">, ${esc(l.mapel)}, ${STATUS_TEKS[l.status].toLowerCase()}</span>`;
    const pos = `left:${l.x}%;top:${l.y}%`;
    return l.status === "segera" ? `<span class="node segera" style="${pos}">${inner}</span>` : `<a class="node ${l.status}" style="${pos}" href="${l.kode ? `/app/misi/${l.kode}` : "/app/latihan"}">${inner}</a>`;
  };
  // Gambar peta Matematika (WebP 640px) sebagai latar; nama lokasi dan tautan dibuat dari HTML di atasnya.
  const peta = `<div class="peta"><img src="/img/peta-matematika.webp" width="640" height="799" alt="Peta petualangan Matematika: kampung dengan papan angka, jalan setapak menuju pulau pecahan, gunung geometri, dan danau data." fetchpriority="high">
${LOKASI.filter((l) => l.x !== undefined).map(node).join("")}</div>
<ul class="legend" aria-label="Arti ikon"><li>${icon("main")} Sedang dikerjakan</li><li>${icon("lingkar")} Belum dimulai</li><li>${icon("kunci")} Segera hadir</li></ul>`;
  const list = `<ol class="lokasi">${LOKASI.map(
    (l, i) => `<li><div class="card"><p class="kode">Lokasi ${i + 1}${l.kode ? ` · ${esc(l.kode)}` : ""}</p><h2>${esc(l.nama)}</h2><p>${mapelChip(l.mapel)} <span class="muted">${esc(l.fokus)}</span></p><p>${statusPill(l.status)}</p>${l.status === "segera" ? "" : `<a class="btn block" href="${l.kode ? `/app/misi/${l.kode}` : "/app/latihan"}">${l.status === "berjalan" ? "Lanjutkan" : "Mulai"} ${esc(l.nama)}</a>`}</div></li>`,
  ).join("")}</ol>`;
  return appPage({
    title: "Peta petualangan", active: "petualangan",
    body: `<h1>Peta petualangan</h1>
<nav class="seg" aria-label="Tampilan peta"><a href="/app/peta"${daftar ? "" : ' aria-current="true"'}>Peta</a><a href="/app/peta?lihat=daftar"${daftar ? ' aria-current="true"' : ""}>Daftar</a></nav>
${daftar ? list : peta}`,
  });
}

// ---- S03 Latihan ----
export function s03(): string {
  const b = BUTIR;
  return appPage({
    title: "Latihan", active: "latihan",
    body: `<p class="kode">${esc(b.misi)} · ${esc(b.kode)} · ${esc(b.tag)}</p>
<h1>Latihan: pecahan senilai</h1>
<form method="get" action="/app/pembahasan" class="card">
<p id="soal">${esc(b.q)}</p>
<figure class="pitaset">${barisPita(`${b.diwarnai}/${b.bagian}`, b.bagian, b.diwarnai)}<figcaption>Pita dibagi ${b.bagian} bagian sama panjang. ${b.diwarnai} bagian diwarnai.</figcaption></figure>
<fieldset class="opts"><legend>Pilih satu jawaban</legend>
${b.opts.map((o, i) => `<label class="opt"><input type="radio" name="pilih" value="${i}" required><span class="k" aria-hidden="true">${L[i]}</span><span><span class="sr">${L[i]}. </span>${esc(o.t)}</span></label>`).join("")}</fieldset>
<details><summary>Butuh petunjuk?</summary><p>${esc(b.petunjuk)}</p></details>
<button class="btn pri block" type="submit">Periksa jawaban</button>
<p class="small muted">Butir contoh, status ${esc(b.status)}.</p></form>`,
  });
}

// ---- S04 Pembahasan ----
export function s04(pilih: number | null): string {
  const b = BUTIR;
  const ada = pilih !== null && pilih >= 0 && pilih < b.opts.length;
  const benar = ada && pilih === b.ans;
  const kepala = !ada
    ? `<div class="callout"><b>Kamu belum memilih jawaban.</b> <a href="/app/latihan">Kerjakan dulu</a>, atau baca pembahasan di bawah.</div>`
    : benar
      ? `<p class="status ok">${icon("cek")} Jawabanmu tepat</p>`
      : `<p class="status bad">${icon("salah")} Belum tepat. Kuncinya ${L[b.ans]}. ${esc(b.opts[b.ans].t)}</p>`;
  const salahnya = ada && !benar ? `<div class="callout"><b>Kenapa ${L[pilih!]}. ${esc(b.opts[pilih!].t)} belum tepat?</b><br>${esc(b.opts[pilih!].salah)}</div>` : "";
  return appPage({
    title: "Pembahasan", active: "latihan",
    body: `<p class="kode">${esc(b.misi)} · ${esc(b.kode)} · ${esc(b.tag)}</p>
<h1>Pembahasan</h1>
${kepala}
<section class="card" aria-label="Soal dan pilihan"><p>${esc(b.q)}</p>
<ul class="opts" style="list-style:none;padding:0;margin:12px 0 0">${b.opts.map((o, i) => {
      const k = i === b.ans ? "ok" : ada && i === pilih ? "bad" : "";
      const tag = i === b.ans ? `${ada && i === pilih ? "Jawabanmu, " : ""}Kunci` : ada && i === pilih ? "Jawabanmu" : "";
      return `<li class="opt static ${k}"><span class="k" aria-hidden="true">${L[i]}</span><span>${esc(o.t)}</span>${tag ? `<span class="tag">${tag}</span>` : ""}</li>`;
    }).join("")}</ul></section>
${salahnya}
<section class="card" aria-labelledby="lg"><h2 id="lg">Langkah mengerjakan</h2>
<figure class="pitaset">${barisPita(`${b.diwarnai}/${b.bagian}`, b.bagian, b.diwarnai)}${barisPita("3/4", 4, 3)}<figcaption>Kedua pita sama panjang. Bagian yang diwarnai juga sama panjang, jadi 6/8 senilai dengan 3/4.</figcaption></figure>
<ol class="steps">${b.langkah.map((t) => `<li>${esc(t)}</li>`).join("")}</ol></section>
<section class="callout" aria-labelledby="tk"><b id="tk">Trik</b><br>${esc(b.trik)}</section>
<div class="row"><a class="btn" href="/app/latihan">Coba lagi</a><a class="btn pri" href="/app/hasil">Lihat hasil sesi</a></div>
<p class="small muted">Butir contoh, status ${esc(b.status)}.</p>`,
  });
}

// ---- S05 Hasil ----
export function s05(): string {
  const h = hitungSesi();
  return appPage({
    title: "Hasil", active: "latihan",
    body: `<h1>Hasil misi ${esc(SESI.misi)}</h1>
<section class="card" aria-labelledby="sk"><h2 id="sk">Skor latihan</h2>
<p class="skor"><b>${h.skor}</b><span>dari 100</span></p>
<p class="small muted">Skor latihan dihitung dari banyak butir yang benar. Ini bukan skor TKA resmi.</p>
<div class="trio"><div><b>${h.benar}</b><span>Benar</span></div><div><b>${h.salah}</b><span>Salah</span></div><div><b>${h.kosong}</b><span>Kosong</span></div></div></section>
<section class="card" aria-labelledby="ks"><h2 id="ks">Per keterampilan</h2>${h.skills.map((k) => meter(k.skill, k.persen, `${k.ok} dari ${k.total} benar`)).join("")}</section>
<section class="card soft" aria-labelledby="ul"><h2 id="ul">Disarankan diulang</h2>
${h.ulang.length ? `<ul class="lokasi">${h.ulang.map((k) => `<li><b>${esc(k.skill)}</b> <span class="muted">· ${k.ok} dari ${k.total} benar</span></li>`).join("")}</ul>` : `<p>Semua keterampilan sudah di atas batas.</p>`}
<p class="small muted">Aturan: keterampilan di bawah ${SESI.ambangUlang}% disarankan diulang. Ini aturan sederhana, bukan AI.</p></section>
<div class="row"><a class="btn" href="/app/pembahasan?pilih=1">Pembahasan</a><a class="btn pri" href="/app/latihan">Ulangi latihan</a></div>`,
  });
}

// ---- S06 Laporan guru ----
export function s06(): string {
  const k = hitungKelas();
  const st = (t: keyof typeof TINGKAT_TEKS) => `<span class="status ${t === "baik" ? "ok" : t === "cukup" ? "warn" : "bad"}">${icon(t === "baik" ? "cek" : t === "cukup" ? "info" : "salah")}${TINGKAT_TEKS[t]}</span>`;
  return appPage({
    title: "Laporan guru", active: "", wide: true, nav: false,
    body: `<a class="btn" style="min-height:44px" href="/app">${icon("kembali")} Tampilan anak</a>
<h1>Laporan guru: ${esc(KELAS.nama)}</h1>
<p class="muted">Misi ${esc(KELAS.misi)} · ${k.baris.length} siswa. Nama siswa sengaja diganti huruf.</p>
<div class="kpi"><div><b>${k.rata}</b><span>Rata-rata skor latihan</span></div><div><b>${k.jumlah.bimbingan}</b><span>Perlu bimbingan</span></div><div><b>${k.jumlah.cukup}</b><span>Cukup</span></div><div><b>${k.jumlah.baik}</b><span>Baik</span></div></div>
<div class="twocol">
<section class="card" aria-labelledby="ds"><h2 id="ds">Daftar siswa</h2>
<table class="tbl only-desk"><caption class="sr">Skor latihan dan tingkat tiap siswa</caption><thead><tr><th scope="col">Siswa</th><th scope="col" class="n">Skor latihan</th><th scope="col">Tingkat</th></tr></thead><tbody>
${k.baris.map((b) => `<tr><th scope="row">${esc(b.nama)}</th><td class="n">${b.skor}</td><td>${st(b.tingkat)}</td></tr>`).join("")}</tbody></table>
<ul class="sw only-mob">${k.baris.map((b) => `<li><b>${esc(b.nama)}</b><b class="n">${b.skor}</b><span>${st(b.tingkat)}</span><span class="small muted">skor latihan</span></li>`).join("")}</ul></section>
<div style="display:grid;gap:16px"><section class="card" aria-labelledby="kt"><h2 id="kt">Keterampilan kelas</h2>${k.skills.map((s) => meter(s.skill, s.persen, `${s.persen}% benar`)).join("")}</section>
<section class="card soft" aria-labelledby="sl"><h2 id="sl">Perlu diulang di kelas</h2><p><b>${esc(k.tersulit.skill)}</b> <span class="muted">· ${k.tersulit.persen}% benar</span></p>
<p class="small muted">Ambang contoh: skor ${KELAS.ambang.baik} ke atas baik, ${KELAS.ambang.cukup} sampai ${KELAS.ambang.baik - 1} cukup, di bawah ${KELAS.ambang.cukup} perlu bimbingan.</p></section></div></div>`,
  });
}

// ---- Bagian yang belum dibuka ----
export function belumDibuka(tab: "tryout" | "profil", tema = "teal"): string {
  const t = tab === "tryout" ? "Tryout" : "Profil";
  const isi = tab === "tryout" ? "Tryout dengan timer dari server dibangun di tahap berikutnya." : "Profil anak dan akun keluarga dibangun di tahap berikutnya.";
  const warna = tab === "profil" ? `<section class="card"><h2>Warna aplikasi</h2><p class="muted">Pilih warna utama yang kamu suka. Pilihan tersimpan di perangkat ini.</p><ul class="warna">${Object.entries(TEMA).map(([k, v]) => `<li><a href="/tema/${k}?kembali=/app/profil" style="--c:${v.swatch}"${k === tema ? ' aria-current="true"' : ""}><i></i>${esc(v.nama)}${k === tema ? '<span class="sr"> (dipakai)</span>' : ""}</a></li>`).join("")}</ul></section>` : "";
  return appPage({ title: t, active: tab, body: `<h1>${t}</h1><section class="card"><p class="status mut">${icon("kunci")} Belum dibuka</p><p>${isi}</p><a class="btn pri" href="/app">Kembali ke petualangan</a></section>${warna}<a class="btn block" href="/app/buku">Buku Ulanganku</a>` });
}

// ---- Indeks layar (untuk review) ----
export function indeks(): string {
  const items: Array<[string, string, string]> = [
    ["/app", "S01 Beranda anak", "Misi aktif, perjalanan, yang perlu diulang"],
    ["/app/peta", "S02 Peta petualangan", "Peta bergambar Matematika dengan empat lokasi"],
    ["/app/peta?lihat=daftar", "S02 Peta, tampilan daftar", "Versi daftar untuk pembaca layar dan keyboard"],
    ["/app/latihan", "S03 Latihan", "Satu butir contoh dengan diagram pecahan"],
    ["/app/pembahasan?pilih=0", "S04 Pembahasan (jawaban salah)", "Pilihan A, belum tepat"],
    ["/app/pembahasan?pilih=1", "S04 Pembahasan (jawaban benar)", "Pilihan B, tepat"],
    ["/app/hasil", "S05 Hasil", "Skor latihan, per keterampilan, saran diulang"],
    ["/app/guru", "S06 Laporan guru", "Ringkasan kelas contoh"],
    ["/app/misi/MATH-FRAC-01", "T2 Misi Pulau Pecahan", "Alur: materi, contoh, latihan bertingkat petunjuk, cek mandiri, hasil"],
    ["/app/misi/INDO-EVIDENCE-01", "T2 Misi Rumah Bukti", "Alur yang sama untuk Bahasa Indonesia, dengan teks bacaan"],
    ["/app/misi/MATH-FRAC-01/latihan/1", "T2 Latihan dengan petunjuk", "Petunjuk muncul bertahap: 1, 2, lalu langkah"],
    ["/app/misi/MATH-FRAC-01/cek", "T2 Cek mandiri", "Tiga butir baru tanpa petunjuk"],
    ["/app/buku", "T2 Buku Ulanganku", "Catatan di perangkat ini, berlabel demo"],
    ["/app/tryout", "Tryout", "Belum dibuka"],
    ["/app/profil", "Profil", "Belum dibuka"],
  ];
  return appPage({ title: "Semua layar", active: "", nav: false, body: `<h1>Semua layar rancangan</h1><p class="muted">Tahap 1 dan 2. Semua layar memakai data buatan.</p><ul class="idx">${items.map(([h, t, d]) => `<li><a href="${h}"><span class="card"><b>${esc(t)}</b><span class="muted small">${esc(d)}</span></span></a></li>`).join("")}</ul>` });
}
