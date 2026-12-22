// DATA SINTETIS untuk rancangan layar Tahap 1. Semua isi di sini buatan, bukan hasil siswa atau soal resmi.
// Setiap layar menampilkan label "Contoh data". Angka turunan (skor, persen, rata-rata) dihitung dari data ini, tidak ditulis tangan.
export const CONTOH_LABEL = "Contoh data";
export const CONTOH_NOTE = "Tampilan rancangan dengan data buatan, bukan hasil siswa sungguhan.";

export type Status = "berjalan" | "belum" | "segera";
export type Lokasi = { id: string; nama: string; mapel: "Matematika" | "Bahasa Indonesia"; fokus: string; kode?: string; status: Status; x?: number; y?: number };
// Hanya dua misi yang punya isi (kode seed dari paket desain). Tiga lokasi lain hanya penanda "segera hadir"; nama lokasi adalah contoh.
export const LOKASI: Lokasi[] = [
  { id: "kampung", nama: "Kampung Bilangan", mapel: "Matematika", fokus: "Nilai tempat bilangan", status: "segera", x: 55, y: 85 },
  { id: "pulau", nama: "Pulau Pecahan", mapel: "Matematika", fokus: "Pecahan senilai", kode: "MATH-FRAC-01", status: "berjalan", x: 77, y: 51 },
  { id: "gunung", nama: "Gunung Geometri", mapel: "Matematika", fokus: "Geometri dan pengukuran", status: "segera", x: 31, y: 33 },
  { id: "danau", nama: "Danau Data", mapel: "Matematika", fokus: "Data", status: "segera", x: 72, y: 19 },
  { id: "rumah", nama: "Rumah Bukti", mapel: "Bahasa Indonesia", fokus: "Bukti dalam teks", kode: "INDO-EVIDENCE-01", status: "belum" },
  { id: "menara", nama: "Menara Cerita", mapel: "Bahasa Indonesia", fokus: "Teks bacaan", status: "segera" },
];
export const STATUS_TEKS: Record<Status, string> = { berjalan: "Sedang dikerjakan", belum: "Belum dimulai", segera: "Segera hadir" };

// Butir contoh (status DRAFT: belum ditelaah pendidik). Pilihan salah dibuat dari kesalahan yang lazim.
export const BUTIR = {
  kode: "MATH-FRAC-01",
  misi: "Pulau Pecahan",
  tag: "Bilangan · Level 1",
  status: "DRAFT, belum ditelaah pendidik",
  bagian: 8,
  diwarnai: 6,
  q: "Sebuah pita dibagi menjadi 8 bagian sama panjang. Sebanyak 6 bagian diwarnai. Pecahan yang senilai dengan bagian yang diwarnai adalah ….",
  opts: [
    { t: "3/8", salah: "Hanya pembilangnya yang dibagi 2 (6 ÷ 2 = 3), penyebutnya tidak ikut. Nilainya jadi berubah." },
    { t: "3/4", salah: "" },
    { t: "3/5", salah: "Pembilang dan penyebut sama-sama dikurangi 3. Pecahan senilai didapat dengan membagi atau mengalikan, bukan mengurangi." },
    { t: "8/6", salah: "Pembilang dan penyebut tertukar. Bagian yang diwarnai harus di atas, jumlah bagian seluruhnya di bawah." },
  ],
  ans: 1,
  petunjuk: "Cari satu bilangan yang bisa membagi 6 dan 8 sekaligus.",
  langkah: [
    "Bagian yang diwarnai ada 6 dari 8 bagian, ditulis 6/8.",
    "Cari bilangan yang membagi 6 dan 8 sekaligus. Di sini bilangannya 2.",
    "Bagi pembilang dan penyebut dengan 2: 6 ÷ 2 = 3 dan 8 ÷ 2 = 4. Hasilnya 3/4.",
    "Periksa dengan gambar: pita 4 bagian dengan 3 bagian diwarnai punya bagian berwarna sepanjang pita 8 bagian dengan 6 bagian diwarnai.",
  ],
  trik: "Pecahan senilai didapat dengan membagi atau mengalikan pembilang dan penyebut dengan bilangan yang sama. Jangan menambah atau mengurangi.",
};

// Hasil satu sesi contoh (6 butir). skill menentukan kelompok; hasil: b = benar, s = salah, k = kosong.
export const SESI = {
  misi: "Pulau Pecahan",
  butir: [
    { skill: "Pecahan senilai", h: "b" },
    { skill: "Pecahan senilai", h: "b" },
    { skill: "Pecahan senilai", h: "b" },
    { skill: "Menjumlah pecahan", h: "b" },
    { skill: "Menjumlah pecahan", h: "s" },
    { skill: "Menjumlah pecahan", h: "k" },
  ] as Array<{ skill: string; h: "b" | "s" | "k" }>,
  ambangUlang: 60,
};
export function hitungSesi(s = SESI) {
  const n = s.butir.length;
  const benar = s.butir.filter((b) => b.h === "b").length;
  const salah = s.butir.filter((b) => b.h === "s").length;
  const kosong = s.butir.filter((b) => b.h === "k").length;
  const skor = Math.round((benar / n) * 100);
  const skills = [...new Set(s.butir.map((b) => b.skill))].map((skill) => {
    const xs = s.butir.filter((b) => b.skill === skill);
    const ok = xs.filter((b) => b.h === "b").length;
    return { skill, ok, total: xs.length, persen: Math.round((ok / xs.length) * 100) };
  });
  return { n, benar, salah, kosong, skor, skills, ulang: skills.filter((k) => k.persen < s.ambangUlang) };
}

// Kelas contoh untuk laporan guru. Nama sengaja "Siswa A" dan seterusnya, bukan nama orang.
export const KELAS = {
  nama: "Kelas contoh 6A",
  misi: "Pulau Pecahan",
  skills: ["Pecahan senilai", "Menjumlah pecahan"],
  perSkill: 3,
  siswa: [
    { nama: "Siswa A", poin: [3, 3] }, { nama: "Siswa B", poin: [3, 2] }, { nama: "Siswa C", poin: [3, 1] }, { nama: "Siswa D", poin: [2, 2] },
    { nama: "Siswa E", poin: [2, 1] }, { nama: "Siswa F", poin: [1, 1] }, { nama: "Siswa G", poin: [3, 2] }, { nama: "Siswa H", poin: [2, 0] },
  ],
  ambang: { baik: 80, cukup: 60 }, // di bawah "cukup" = perlu bimbingan (ambang contoh)
};
export type Tingkat = "baik" | "cukup" | "bimbingan";
export const TINGKAT_TEKS: Record<Tingkat, string> = { baik: "Baik", cukup: "Cukup", bimbingan: "Perlu bimbingan" };
export function hitungKelas(k = KELAS) {
  const maks = k.skills.length * k.perSkill;
  const baris = k.siswa.map((s) => {
    const skor = Math.round((s.poin.reduce((a, b) => a + b, 0) / maks) * 100);
    const tingkat: Tingkat = skor >= k.ambang.baik ? "baik" : skor >= k.ambang.cukup ? "cukup" : "bimbingan";
    return { nama: s.nama, skor, tingkat, poin: s.poin };
  });
  const rata = Math.round(baris.reduce((a, b) => a + b.skor, 0) / baris.length);
  const skills = k.skills.map((skill, i) => ({ skill, persen: Math.round((k.siswa.reduce((a, s) => a + s.poin[i], 0) / (k.siswa.length * k.perSkill)) * 100) }));
  const hitung = (t: Tingkat) => baris.filter((b) => b.tingkat === t).length;
  const tersulit = [...skills].sort((a, b) => a.persen - b.persen)[0];
  return { baris, rata, skills, tersulit, jumlah: { baik: hitung("baik"), cukup: hitung("cukup"), bimbingan: hitung("bimbingan") } };
}
