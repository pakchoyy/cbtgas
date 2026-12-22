import { esc } from "../util";
import { TEMA } from "../tokens";
import { appPage, icon } from "../app/layout";
import { AVATAR, MAKS_ANAK, type Anak } from "./repo";
import type { Pengguna } from "../auth/sesi";

const kartuWarna = (tema: string) => `<section class="card"><h2>Warna aplikasi</h2><p class="muted">Pilih warna utama yang kamu suka. Pilihan tersimpan di perangkat ini.</p><ul class="warna">${Object.entries(TEMA).map(([k, v]) => `<li><a href="/tema/${k}?kembali=/app/profil" style="--c:${v.swatch}"${k === tema ? ' aria-current="true"' : ""}><i></i>${esc(v.nama)}${k === tema ? '<span class="sr"> (dipakai)</span>' : ""}</a></li>`).join("")}</ul></section>`;
const pesanKartu = (t: string) => t ? `<p class="callout" role="status">${esc(t)}</p>` : "";

export type StateProfil = { dbAktif: boolean; devLogin: boolean; pengguna: Pengguna | null; anak: Anak[]; csrf: string; tema: string; pesan?: string; adaCatatanTamu: number };
export function layarProfil(s: StateProfil): string {
  let akun: string;
  if (!s.dbAktif) akun = `<section class="card"><p class="status mut">${icon("kunci")} Akun belum aktif</p><p>Akun dan simpan progres belum diaktifkan di versi pratinjau ini. Kamu tetap bisa belajar; catatan latihan tersimpan di perangkat ini.</p></section>`;
  else if (!s.pengguna) akun = `<section class="card"><h2>Masuk</h2><p>Orang tua atau wali masuk dengan akun Google untuk menyimpan progres anak di semua perangkat.</p><a class="btn pri block" href="/masuk">Masuk</a></section>`;
  else {
    const penuh = s.anak.length >= MAKS_ANAK;
    akun = `<section class="card"><h2>Halo, ${esc(s.pengguna.nama)}</h2><p class="muted small">Masuk sebagai wali. Profil anak: ${s.anak.length} dari ${MAKS_ANAK}.</p>
${s.anak.length ? `<ul class="sw">${s.anak.map((a) => `<li><div><b>${esc(a.nama_panggilan)}</b><br><span class="muted small">Kelas 6</span></div><form method="post" action="/app/anak/${esc(a.id)}/hapus"><input type="hidden" name="csrf" value="${esc(s.csrf)}"><button class="btn" type="submit" aria-label="Hapus profil ${esc(a.nama_panggilan)}">Hapus</button></form></li>`).join("")}</ul>` : `<p>Belum ada profil anak.</p>`}
${penuh ? `<p class="callout">Sudah ${MAKS_ANAK} profil. Hapus satu profil untuk menambah yang baru.</p>` : `<form method="post" action="/app/anak" class="card"><h3>Tambah profil anak</h3><label for="nm"><b>Nama panggilan</b></label><input id="nm" name="nama" maxlength="30" required autocomplete="off" style="min-height:48px;width:100%;border-radius:14px;border:2px solid var(--rule);padding:0 14px;font:inherit;background:var(--surface);color:var(--fg)"><input type="hidden" name="csrf" value="${esc(s.csrf)}"><input type="hidden" name="avatar" value="${AVATAR[0]}"><button class="btn pri block" type="submit">Simpan profil</button><p class="small muted">Hanya nama panggilan. Tanpa tanggal lahir atau foto.</p></form>`}
${s.adaCatatanTamu && s.anak.length ? `<a class="btn block" href="/app/impor-tamu">Pindahkan ${s.adaCatatanTamu} catatan dari perangkat ini</a>` : ""}
<div class="row"><form method="post" action="/keluar"><input type="hidden" name="csrf" value="${esc(s.csrf)}"><button class="btn" type="submit">Keluar</button></form><form method="post" action="/keluar/semua"><input type="hidden" name="csrf" value="${esc(s.csrf)}"><button class="btn" type="submit">Keluar dari semua perangkat</button></form></div></section>`;
  }
  return appPage({ title: "Profil", active: "profil", body: `<h1>Profil</h1>${pesanKartu(s.pesan ?? "")}${akun}${kartuWarna(s.tema)}<a class="btn block" href="/app/buku">Buku Ulanganku</a>` });
}

export function layarMasuk(dbAktif: boolean, devLogin: boolean): string {
  return appPage({ title: "Masuk", active: "profil", body: `<h1>Masuk</h1>
${dbAktif ? "" : `<p class="callout">Akun belum diaktifkan di versi pratinjau ini.</p>`}
<section class="card"><p>Masuk dengan akun Google orang tua atau wali. Anak tidak perlu punya akun sendiri.</p><a class="btn pri block" href="/auth/google">Masuk dengan Google</a><p class="small muted">Kami hanya menyimpan nama dan email wali, serta nama panggilan anak.</p></section>
${devLogin && dbAktif ? `<section class="card"><h2>Masuk uji coba</h2><p class="small muted">Hanya untuk pengembangan lokal.</p><form method="post" action="/auth/dev"><label for="dn"><b>Nama</b></label><input id="dn" name="nama" required maxlength="40" style="min-height:48px;width:100%;border-radius:14px;border:2px solid var(--rule);padding:0 14px;font:inherit;background:var(--surface);color:var(--fg)"><button class="btn pri block" type="submit">Masuk uji coba</button></form></section>` : ""}` });
}
export const layarGoogleBelum = () => appPage({ title: "Masuk dengan Google", active: "profil", body: `<h1>Masuk dengan Google</h1><section class="card"><p class="status mut">${icon("kunci")} Belum diaktifkan</p><p>Login Google akan dibuka setelah pengaturan akun selesai. Sementara itu kamu tetap bisa belajar tanpa masuk.</p><a class="btn pri" href="/app/peta">Kembali ke peta</a></section>` });
export function layarImpor(anak: Anak[], n: number, csrf: string): string {
  return appPage({ title: "Pindahkan catatan", active: "profil", body: `<h1>Pindahkan catatan</h1><section class="card"><p>Ada <b>${n}</b> catatan di perangkat ini. Pindahkan ke profil anak yang mana?</p>
<form method="post" action="/app/impor-tamu"><input type="hidden" name="csrf" value="${esc(csrf)}"><fieldset class="opts"><legend>Pilih profil</legend>${anak.map((a, i) => `<label class="opt"><input type="radio" name="anak" value="${esc(a.id)}" required${i === 0 ? " checked" : ""}><span class="k" aria-hidden="true">${i + 1}</span><span>${esc(a.nama_panggilan)}</span></label>`).join("")}</fieldset>
<button class="btn pri block" type="submit" name="aksi" value="pindahkan">Pindahkan</button><a class="btn block" href="/app/profil">Nanti saja</a></form></section>` });
}
