import type { Paket } from "../latihan-core";
import { bars } from "../latihan-core";

const fig = (cap: string, vb: string, label: string, body: string) =>
  `<figure class="lt-fig"><figcaption>${cap}</figcaption><svg viewBox="${vb}" role="img" aria-label="${label}">${body}</svg></figure>`;
const T = (x: number, y: number, s: string, a = "middle", extra = "") =>
  `<text x="${x}" y="${y}" text-anchor="${a}" font-size="12" fill="currentColor"${extra}>${s}</text>`;
const r1 = (n: number) => Math.round(n * 10) / 10;

// Jam dinding pukul 04.00
function clock(): string {
  const cx = 100, cy = 100, R = 80;
  let g = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="currentColor" stroke-width="3"/>`;
  for (let i = 1; i <= 12; i++) {
    const a = (i * 30 * Math.PI) / 180;
    g += `<line x1="${r1(cx + 72 * Math.sin(a))}" y1="${r1(cy - 72 * Math.cos(a))}" x2="${r1(cx + 79 * Math.sin(a))}" y2="${r1(cy - 79 * Math.cos(a))}" stroke="currentColor" stroke-width="2"/>`;
    g += T(r1(cx + 60 * Math.sin(a)), r1(cy - 60 * Math.cos(a) + 4), String(i));
  }
  const h = (120 * Math.PI) / 180;
  g += `<line x1="${cx}" y1="${cy}" x2="${r1(cx + 42 * Math.sin(h))}" y2="${r1(cy - 42 * Math.cos(h))}" stroke="#2563EB" stroke-width="5" stroke-linecap="round"/>`;
  g += `<line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - 64}" stroke="#F59E0B" stroke-width="3" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="4" fill="currentColor"/>`;
  return fig("Jam dinding di ruang tamu", "0 0 200 200", "Jam menunjukkan pukul 04.00: jarum pendek di angka 4, jarum panjang di angka 12", g);
}

// Busur derajat, sudut AOB = 120°
function busur(): string {
  const cx = 180, cy = 175, R = 140;
  const P = (deg: number, r: number) => [r1(cx + r * Math.cos((deg * Math.PI) / 180)), r1(cy - r * Math.sin((deg * Math.PI) / 180))];
  let g = `<path d="M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy} Z" fill="#93C5FD" fill-opacity=".25" stroke="currentColor"/>`;
  for (let d = 0; d <= 180; d += 10) {
    const [x1, y1] = P(d, R), [x2, y2] = P(d, d % 30 === 0 ? R - 12 : R - 6);
    g += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor"/>`;
    if (d % 30 === 0) { const [tx, ty] = P(d, R - 26); g += T(tx, ty + 4, String(d), "middle", ` font-size="11"`); }
  }
  const [bx, by] = P(120, 160);
  g += `<line x1="${cx}" y1="${cy}" x2="${cx + 165}" y2="${cy}" stroke="#2563EB" stroke-width="3"/>` + T(cx + 160, cy - 6, "A");
  g += `<line x1="${cx}" y1="${cy}" x2="${bx}" y2="${by}" stroke="#2563EB" stroke-width="3"/>` + T(bx - 8, by + 4, "B");
  g += `<circle cx="${cx}" cy="${cy}" r="3" fill="currentColor"/>` + T(cx, cy + 14, "O");
  return fig("Sudut AOB diukur dengan busur derajat", "0 0 360 195", "Busur derajat dengan skala 0 sampai 180. Kaki OA pada angka 0, kaki OB pada angka 120", g);
}

const garisBilangan = fig("Garis bilangan", "0 0 360 70", "Garis bilangan dari 0 sampai 1 dibagi 5 bagian sama besar; titik P berada pada garis bagi ke-3",
  `<line x1="20" y1="40" x2="340" y2="40" stroke="currentColor" stroke-width="2"/>` +
  [0, 1, 2, 3, 4, 5].map((i) => `<line x1="${30 + i * 60}" y1="33" x2="${30 + i * 60}" y2="47" stroke="currentColor" stroke-width="2"/>`).join("") +
  T(30, 64, "0") + T(330, 64, "1") + `<circle cx="210" cy="40" r="6" fill="#F59E0B"/>` + T(210, 22, "P", "middle", ` font-weight="700"`));

const trapesium = fig("Taplak meja berbentuk trapesium", "0 0 360 180", "Trapesium dengan sisi atas 6 cm, sisi bawah 10 cm, tinggi 4 cm",
  `<polygon points="90,30 270,30 330,150 30,150" fill="#93C5FD" fill-opacity=".45" stroke="currentColor" stroke-width="2"/>` +
  `<line x1="90" y1="30" x2="90" y2="150" stroke="currentColor" stroke-dasharray="5 4"/><rect x="90" y="140" width="10" height="10" fill="none" stroke="currentColor"/>` +
  T(180, 22, "6 cm") + T(180, 168, "10 cm") + T(84, 95, "4 cm", "end"));

const denah = fig("Denah lantai ruang keluarga", "0 0 360 210", "Bangun gabungan berbentuk huruf L: sisi bawah 10 m, sisi kiri 8 m, sisi atas 6 m, lekukan di pojok kanan atas setinggi 3 m",
  `<polygon points="60,20 180,20 180,80 260,80 260,180 60,180" fill="#10B981" fill-opacity=".3" stroke="currentColor" stroke-width="2"/>` +
  `<rect x="180" y="20" width="80" height="60" fill="none" stroke="currentColor" stroke-dasharray="5 4" stroke-opacity=".5"/>` +
  T(160, 198, "10 m") + T(52, 104, "8 m", "end") + T(120, 14, "6 m") + T(174, 54, "3 m", "end"));

const segitiga = fig("Papan nama berbentuk segitiga", "0 0 360 200", "Segitiga sama kaki dengan alas 12 cm, dua sisi miring masing-masing 10 cm, tinggi 8 cm",
  `<polygon points="60,180 300,180 180,20" fill="#F472B6" fill-opacity=".3" stroke="currentColor" stroke-width="2"/>` +
  `<line x1="180" y1="20" x2="180" y2="180" stroke="currentColor" stroke-dasharray="5 4"/><rect x="180" y="170" width="10" height="10" fill="none" stroke="currentColor"/>` +
  T(180, 196, "12 cm") + T(108, 96, "10 cm", "end") + T(252, 96, "10 cm", "start") + T(186, 120, "8 cm", "start"));

const balok = fig("Akuarium berbentuk balok", "0 0 360 200", "Balok dengan panjang 60 cm, lebar 40 cm, tinggi 50 cm",
  `<polygon points="60,60 210,60 210,185 60,185" fill="#93C5FD" fill-opacity=".45" stroke="currentColor" stroke-width="2"/>` +
  `<polygon points="60,60 110,25 260,25 210,60" fill="#93C5FD" fill-opacity=".25" stroke="currentColor" stroke-width="2"/>` +
  `<polygon points="210,60 260,25 260,150 210,185" fill="#2563EB" fill-opacity=".25" stroke="currentColor" stroke-width="2"/>` +
  `<polyline points="60,185 110,150 260,150" fill="none" stroke="currentColor" stroke-dasharray="5 4" stroke-opacity=".6"/><line x1="110" y1="25" x2="110" y2="150" stroke="currentColor" stroke-dasharray="5 4" stroke-opacity=".6"/>` +
  T(135, 199, "60 cm") + T(246, 180, "40 cm", "start") + T(270, 92, "50 cm", "start"));

// Piktogram roti terjual
function pikto(): string {
  const data: Array<[string, number]> = [["Senin", 4], ["Selasa", 2.5], ["Rabu", 5], ["Kamis", 3.5], ["Jumat", 3]];
  let g = "";
  data.forEach(([d, n], i) => {
    const y = 22 + i * 32;
    g += `<line x1="0" y1="${y + 15}" x2="360" y2="${y + 15}" stroke="currentColor" stroke-opacity=".15"/>` + T(8, y + 4, d, "start");
    for (let k = 0; k < Math.ceil(n); k++) {
      const x = 98 + k * 30;
      g += n - k >= 1 ? `<circle cx="${x}" cy="${y}" r="11" fill="#F59E0B"/>` : `<path d="M ${x} ${y - 11} A 11 11 0 0 0 ${x} ${y + 11} Z" fill="#F59E0B"/>`;
    }
  });
  g += `<circle cx="20" cy="186" r="8" fill="#F59E0B"/>` + T(34, 190, "= 10 roti", "start") + `<path d="M 150 178 A 8 8 0 0 0 150 194 Z" fill="#F59E0B"/>` + T(160, 190, "= 5 roti", "start");
  return fig("Roti terjual di toko Bu Sari", "0 0 360 200", "Piktogram: Senin 4 simbol, Selasa 2 setengah simbol, Rabu 5 simbol, Kamis 3 setengah simbol, Jumat 3 simbol; 1 simbol = 10 roti", g);
}

// Tabel frekuensi
function tabel(): string {
  const rows: Array<[string, string]> = [["Banyak buku dibaca", "Banyak siswa"], ["1", "4"], ["2", "7"], ["3", "6"], ["4", "3"]];
  let g = "";
  rows.forEach(([a, b], i) => {
    const y = 10 + i * 30;
    g += `<rect x="30" y="${y}" width="300" height="30" fill="${i === 0 ? "#2563EB" : "none"}" fill-opacity="${i === 0 ? ".2" : "0"}" stroke="currentColor"/><line x1="180" y1="${y}" x2="180" y2="${y + 30}" stroke="currentColor"/>`;
    g += T(105, y + 20, a, "middle", i === 0 ? ` font-weight="700"` : "") + T(255, y + 20, b, "middle", i === 0 ? ` font-weight="700"` : "");
  });
  return fig("Banyak buku perpustakaan yang dibaca siswa kelas 6 dalam sebulan", "0 0 360 170", "Tabel: 1 buku 4 siswa, 2 buku 7 siswa, 3 buku 6 siswa, 4 buku 3 siswa", g);
}

export const P: Paket = {
  id: "matematika-1", title: "TKA SD · Matematika · Paket 1", sub: "Bilangan, Geometri & Pengukuran, Data — konteks rumah, perpustakaan, toko", minutes: 75,
  stims: {
    perpus: `<p>Diagram berikut menunjukkan banyak pengunjung perpustakaan desa selama satu pekan.</p>` +
      bars("Pengunjung perpustakaan desa (orang)", "orang", [["Senin", 30], ["Selasa", 45], ["Rabu", 25], ["Kamis", 60], ["Jumat", 40]], 70, 10),
    roti: `<p>Piktogram berikut menunjukkan banyak roti yang terjual di toko Bu Sari selama lima hari.</p>` + pikto(),
    buku: `<p>Petugas perpustakaan sekolah mencatat banyak buku yang dibaca 20 siswa kelas 6 dalam sebulan.</p>` + tabel(),
  },
  qs: [
    // ===== Bilangan (12) =====
    { t: "pg", tag: "Bilangan · Level 1", q: "Urutan bilangan berikut dari yang **terkecil** adalah ….\n0,7; 3/5; 65%; 3/4",
      opts: ["3/5; 65%; 0,7; 3/4", "0,7; 3/5; 65%; 3/4", "3/5; 0,7; 65%; 3/4", "65%; 3/5; 3/4; 0,7"], ans: 0,
      why: "Samakan dulu ke desimal: 3/5 = 0,6; 65% = 0,65; 0,7; 3/4 = 0,75. Dari terkecil: 0,6 → 0,65 → 0,7 → 0,75.\n**Trik:** ubah semua ke bentuk yang sama (desimal atau persen) sebelum membandingkan." },
    { t: "pg", tag: "Bilangan · Level 1", fig: garisBilangan, q: "Perhatikan garis bilangan berikut. Jarak 0 sampai 1 dibagi menjadi bagian yang sama besar.\nTitik P menunjukkan bilangan ….",
      opts: ["0,6", "0,4", "0,3", "3/4"], ans: 0,
      why: "Dari 0 sampai 1 ada 5 bagian sama besar, jadi setiap bagian = 1/5. Titik P ada di garis bagi ke-3, jadi P = 3/5 = 0,6.\n0,3 salah karena menganggap ada 10 bagian; 3/4 salah karena menganggap ada 4 bagian.\n**Trik:** hitung **bagian** (ruas), bukan banyak garis tegaknya." },
    { t: "pg", tag: "Bilangan · Level 1", q: "Hasil dari 2 1/4 − 3/4 adalah ….", opts: ["1 1/4", "1 1/2", "1 3/4", "2"], ans: 1,
      why: "Ubah ke pecahan biasa: 2 1/4 = 9/4. Lalu 9/4 − 3/4 = 6/4 = 1 2/4 = 1 1/2.\n**Trik:** penyebut sudah sama, cukup kurangkan pembilangnya." },
    { t: "pg", tag: "Bilangan · Level 1", q: "Hasil dari 2/3 × 18 adalah ….", opts: ["6", "9", "10", "12"], ans: 3,
      why: "2/3 × 18 = (18 : 3) × 2 = 6 × 2 = 12.\n**Trik:** bagi dulu dengan penyebut, baru kalikan pembilang. Angkanya jadi kecil dan mudah." },
    { t: "pg", tag: "Bilangan · Level 2", q: "Setiap botol berisi 3/4 liter jus jeruk. Banyak jus untuk mengisi 12 botol adalah … liter.", opts: ["8", "9", "10", "16"], ans: 1,
      why: "Modelkan ceritanya: 3/4 × 12 = (12 : 4) × 3 = 9 liter.\n**Trik:** kata \"setiap … untuk … botol\" berarti perkalian." },
    { t: "pg", tag: "Bilangan · Level 2", q: "Ibu membeli 3/4 kg keju di toko. Keju itu dibagi sama rata kepada 3 anaknya. Setiap anak mendapat … kg keju.",
      opts: ["9/4", "1/12", "1/3", "1/4"], ans: 3,
      why: "3/4 : 3 = 3/4 × 1/3 = 3/12 = 1/4 kg.\n9/4 salah karena dikalikan 3, bukan dibagi. 1/12 salah karena hanya penyebut yang dikali 3 tanpa memperhatikan pembilang 3.\n**Trik:** \"dibagi sama rata\" → bagi; cek apakah hasilnya masuk akal: tiga kali 1/4 = 3/4." },
    { t: "pg", tag: "Bilangan · Level 2", q: "Di toko buku, sebuah buku cerita berharga Rp24.000 dan mendapat diskon 25%. Uang yang harus dibayar untuk buku itu adalah ….",
      opts: ["Rp18.000", "Rp6.000", "Rp19.000", "Rp20.000"], ans: 0,
      why: "Diskon = 25% × 24.000 = 24.000 : 4 = Rp6.000. Harga bayar = 24.000 − 6.000 = Rp18.000.\nRp6.000 adalah besar diskonnya, bukan harga yang dibayar.\n**Trik:** 25% = 1/4; atau langsung hitung 75% × 24.000 = 18.000." },
    { t: "mcma", tag: "Bilangan · Level 2", q: "Di perpustakaan, 3/4 rak buku sudah terisi.\nPilih **semua** bilangan yang senilai dengan 3/4!",
      opts: ["0,75", "75%", "6/8", "7/5", "15/20"], ans: [0, 1, 2, 4],
      why: "3/4 = 75 : 100 = 0,75 = 75% (benar). 6/8 = 3/4 (pembilang & penyebut dikali 2, benar). 15/20 = 3/4 (dikali 5, benar). 7/5 lebih dari 1, jadi tidak senilai (salah).\n**Trik:** pecahan senilai didapat dengan mengalikan/membagi pembilang dan penyebut dengan bilangan yang **sama**." },
    { t: "mcma", tag: "Bilangan · Level 2", q: "Bu Rina mempunyai 24 apel dan 40 jeruk. Buah itu dimasukkan ke beberapa keranjang sama banyak, sebanyak-banyaknya, tanpa sisa.\nPilih **semua** pernyataan yang benar!",
      opts: ["Banyak keranjang paling banyak 8.", "Setiap keranjang berisi 3 apel.", "Setiap keranjang berisi 4 jeruk.", "Jika hanya ada 4 keranjang, setiap keranjang berisi 10 jeruk."], ans: [0, 1, 3],
      why: "\"Sama banyak, sebanyak-banyaknya\" = FPB. FPB(24, 40) = 8 keranjang (benar). 24 : 8 = 3 apel (benar). 40 : 8 = 5 jeruk, bukan 4 (salah). 40 : 4 = 10 jeruk (benar).\n**Trik:** nilai setiap pilihan seperti soal benar/salah sendiri." },
    { t: "pg", tag: "Bilangan · Level 2", q: "Bus A berangkat dari terminal setiap 15 menit, bus B setiap 20 menit. Keduanya berangkat bersamaan pukul 06.00. Keduanya akan berangkat bersamaan lagi pukul ….", opts: ["06.35", "06.45", "07.00", "07.20"], ans: 2,
      why: "\"Bersamaan lagi\" = KPK. KPK(15, 20) = 60 menit. 06.00 + 60 menit = 07.00.\n06.35 salah karena 15 + 20 dijumlah; itu bukan kelipatan persekutuan.\n**Trik:** \"bersamaan lagi\" → KPK; \"dibagi sama banyak\" → FPB." },
    { t: "kat", tag: "Bilangan · Level 3", labels: ["Benar", "Salah"],
      q: "Tiga siswa menghitung 1/2 + 1/4.\nRani: \"Hasilnya 2/6, karena pembilang dijumlah dan penyebut dijumlah.\"\nDoni: \"Hasilnya 3/4, karena 1/2 sama dengan 2/4.\"\nSinta: \"Hasilnya pasti lebih dari 1/2.\"\nTentukan Benar atau Salah setiap pernyataan!",
      stmts: ["Cara Rani benar.", "Cara Doni benar.", "Pernyataan Sinta benar."], ans: [1, 0, 0],
      why: "Penyebut harus disamakan dulu, tidak boleh dijumlah: cara Rani salah. 1/2 = 2/4, jadi 2/4 + 1/4 = 3/4: cara Doni benar. 3/4 lebih dari 1/2 (= 2/4): Sinta benar.\n**Trik:** uji setiap alasan dengan menghitung sendiri." },
    { t: "kat", tag: "Bilangan · Level 3", labels: ["Benar", "Salah"],
      q: "Di dapur rumah, Ibu mempunyai 3/4 kg gula. Ibu memakai 1/3 kg untuk membuat kue.\nTentukan Benar atau Salah setiap pernyataan!",
      stmts: ["Sisa gula Ibu 5/12 kg.", "Sisa gula Ibu lebih dari 1/2 kg.", "Jika Ibu memakai lagi 1/4 kg, gulanya habis."], ans: [0, 1, 1],
      why: "3/4 − 1/3 = 9/12 − 4/12 = 5/12 kg (benar). 1/2 = 6/12, sedangkan 5/12 < 6/12, jadi sisa **kurang** dari 1/2 kg (salah). 5/12 − 1/4 = 5/12 − 3/12 = 2/12 = 1/6 kg, masih ada sisa (salah).\n**Trik:** ubah semua pecahan ke penyebut 12 sekali saja, lalu pakai untuk setiap pernyataan." },

    // ===== Geometri & Pengukuran (11) =====
    { t: "pg", tag: "Geometri · Level 1", q: "Sebuah bangun datar mempunyai ciri: dua pasang sisi sejajar, sisi yang berhadapan sama panjang, keempat sudutnya siku-siku, tetapi sisi yang bersebelahan tidak sama panjang. Bangun tersebut adalah ….", opts: ["persegi", "persegi panjang", "jajargenjang", "trapesium"], ans: 1,
      why: "Empat sudut siku-siku: persegi atau persegi panjang. Sisi bersebelahan tidak sama panjang: bukan persegi. Jadi persegi panjang.\n**Trik:** cocokkan ciri satu per satu lalu coret pilihan yang tidak sesuai." },
    { t: "pg", tag: "Geometri · Level 1", fig: busur(), q: "Perhatikan gambar busur derajat berikut. Besar sudut AOB dan jenis sudutnya adalah ….",
      opts: ["60°, lancip", "120°, siku-siku", "120°, tumpul", "150°, tumpul"], ans: 2,
      why: "Kaki OA tepat di angka 0, kaki OB tepat di angka 120, jadi sudut AOB = 120°. Sudut antara 90° dan 180° disebut sudut tumpul.\n60° adalah pelurusnya (180° − 120°), bukan sudut yang ditanya.\n**Trik:** mulai membaca skala dari angka 0 yang berimpit dengan salah satu kaki sudut." },
    { t: "pg", tag: "Geometri · Level 2", fig: trapesium, q: "Kakak menjahit taplak meja berbentuk trapesium seperti gambar. Luas taplak tersebut adalah … cm².",
      opts: ["24", "30", "32", "40"], ans: 2,
      why: "Luas trapesium = (jumlah sisi sejajar) × tinggi : 2 = (6 + 10) × 4 : 2 = 16 × 4 : 2 = 32 cm².\n40 salah karena hanya 10 × 4; 64 (tidak ada di pilihan) karena lupa dibagi 2.\n**Trik:** sisi sejajar dijumlah dulu, baru kali tinggi, lalu bagi 2." },
    { t: "kat", tag: "Geometri · Level 3", fig: segitiga, labels: ["Benar", "Salah"],
      q: "Rina membuat papan nama pintu kamar berbentuk segitiga seperti gambar.\nTentukan Benar atau Salah setiap pernyataan!",
      stmts: ["Luas papan nama 48 cm².", "Keliling papan nama 32 cm.", "Jika alas dan tinggi segitiga masing-masing dibuat dua kali lipat, luasnya menjadi dua kali lipat."], ans: [0, 0, 1],
      why: "Luas = alas × tinggi : 2 = 12 × 8 : 2 = 48 cm² (benar). Keliling = 12 + 10 + 10 = 32 cm (benar; tinggi 8 cm bukan sisi, jadi tidak dihitung). Alas 24 dan tinggi 16 → luas 24 × 16 : 2 = 192 cm² = 4 × 48, jadi empat kali lipat, bukan dua kali (salah).\n**Trik:** keliling memakai sisi-sisi tepi; luas memakai alas dan tinggi." },
    { t: "pg", tag: "Pengukuran · Level 1", q: "Sebuah film dimulai pukul 13.45 dan berlangsung 1 jam 50 menit. Film selesai pukul ….", opts: ["14.35", "15.25", "15.35", "15.45"], ans: 2,
      why: "13.45 + 1 jam = 14.45. Lalu 14.45 + 50 menit = 15.35 (ingat: 60 menit = 1 jam).\n**Trik:** tambahkan jamnya dulu, baru menitnya." },
    { t: "pg", tag: "Pengukuran · Level 1", fig: clock(), q: "Jam dinding di ruang tamu menunjukkan pukul 04.00 seperti gambar. Sudut terkecil yang dibentuk kedua jarum jam adalah ….", opts: ["60°", "90°", "100°", "120°"], ans: 3,
      why: "Satu putaran 360° dibagi 12 angka, jadi antara dua angka berdekatan ada 30°. Pukul 04.00, jarum pendek di angka 4 dan jarum panjang di angka 12, berjarak 4 angka: 4 × 30° = 120°.\n**Trik:** 30° per angka." },
    { t: "pg", tag: "Pengukuran · Level 2", q: "Paman naik sepeda motor selama 2 jam 30 menit dan menempuh jarak 100 km. Kecepatan rata-rata Paman adalah … km/jam.", opts: ["25", "40", "50", "250"], ans: 1,
      why: "Kecepatan = jarak : waktu. 2 jam 30 menit = 2,5 jam. 100 : 2,5 = 40 km/jam.\n50 salah karena 30 menit dianggap tidak ada (100 : 2).\n**Trik:** ubah menit ke jam dulu (30 menit = 0,5 jam)." },
    { t: "pg", tag: "Pengukuran · Level 2", fig: denah, q: "Denah lantai ruang keluarga di rumah Dina berbentuk seperti gambar. Luas lantai ruang keluarga itu adalah … m².",
      opts: ["68", "56", "80", "92"], ans: 0,
      why: "Anggap utuh dulu sebagai persegi panjang 10 m × 8 m = 80 m². Bagian yang terpotong (garis putus-putus) berukuran (10 − 6) m × 3 m = 4 × 3 = 12 m². Luas = 80 − 12 = 68 m².\n80 salah karena lupa mengurangi bagian yang terpotong.\n**Trik:** bangun gabungan → lengkapi menjadi persegi panjang besar, lalu kurangi bagian yang kosong." },
    { t: "mcma", tag: "Pengukuran · Level 2", q: "Panjang sebuah rak buku di perpustakaan 2,5 m.\nPilih **semua** ukuran yang sama dengan 2,5 m!",
      opts: ["250 cm", "25 dm", "2.500 mm", "0,25 km", "25 cm"], ans: [0, 1, 2],
      why: "1 m = 10 dm = 100 cm = 1.000 mm. Jadi 2,5 m = 25 dm = 250 cm = 2.500 mm (ketiganya benar). 1 km = 1.000 m, jadi 0,25 km = 250 m (salah). 25 cm = 0,25 m (salah).\n**Trik:** tangga satuan — turun satu anak tangga dikali 10, naik satu anak tangga dibagi 10." },
    { t: "mcma", tag: "Pengukuran · Level 2", fig: balok, q: "Sebuah akuarium di rumah berbentuk balok seperti gambar.\nPilih **semua** pernyataan yang benar!",
      opts: ["Volume akuarium 120.000 cm³.", "Akuarium penuh berisi 120 liter air.", "Jika terisi setengahnya, airnya 60 liter.", "Akuarium penuh berisi 1.200 liter air."], ans: [0, 1, 2],
      why: "V = 60 × 40 × 50 = 120.000 cm³ (benar). 1.000 cm³ = 1 liter, jadi 120 liter (benar), bukan 1.200 (salah). Setengahnya 60 liter (benar).\n**Trik:** hitung volume sekali, lalu pakai untuk semua pilihan." },
    { t: "kat", tag: "Pengukuran · Level 3", labels: ["Benar", "Salah"],
      q: "Lantai kelas berukuran 8 m × 6 m akan dipasang ubin berbentuk persegi dengan sisi 40 cm.\nTentukan Benar atau Salah setiap pernyataan!",
      stmts: ["Luas lantai kelas 48 m².", "Ubin yang diperlukan 300 buah.", "Jika sisi ubin 80 cm, banyak ubin yang diperlukan menjadi setengahnya."], ans: [0, 0, 1],
      why: "Luas lantai 8 × 6 = 48 m² (benar). Luas satu ubin 40 × 40 = 1.600 cm² = 0,16 m², jadi 48 : 0,16 = 300 ubin (benar). Ubin 80 cm luasnya 0,64 m², jadi 48 : 0,64 = 75 ubin, yaitu seperempatnya, bukan setengah (salah).\n**Trik:** sisi dua kali lebih panjang → luas empat kali lebih besar." },

    // ===== Data (7) =====
    { t: "pg", tag: "Data · Level 1", stim: "perpus", q: "Selisih banyak pengunjung pada hari paling ramai dan hari paling sepi adalah … orang.", opts: ["15", "25", "30", "35"], ans: 3,
      why: "Paling ramai Kamis (60), paling sepi Rabu (25). Selisih 60 − 25 = 35 orang.\n**Trik:** baca skala sumbu dulu, lalu cari batang tertinggi dan terendah." },
    { t: "mcma", tag: "Data · Level 2", stim: "perpus", q: "Pilih **semua** pernyataan yang benar berdasarkan diagram!",
      opts: ["Jumlah pengunjung selama lima hari 200 orang.", "Pengunjung hari Kamis dua kali pengunjung hari Senin.", "Pengunjung Selasa dan Rabu digabung lebih banyak daripada pengunjung Kamis.", "Pengunjung hari Jumat 25% dari jumlah seluruh pengunjung."], ans: [0, 1, 2],
      why: "30 + 45 + 25 + 60 + 40 = 200 (benar). 60 = 2 × 30 (benar). 45 + 25 = 70, lebih dari 60 (benar). 40 dari 200 = 20%, bukan 25% (salah).\n**Trik:** tulis angka setiap batang di kertas buram, lalu cek pilihan satu per satu." },
    { t: "kat", tag: "Data · Level 3", stim: "perpus", labels: ["Benar", "Salah"], q: "Tentukan Benar atau Salah setiap pernyataan berdasarkan diagram!",
      stmts: ["Pengunjung Senin sampai Rabu sama banyak dengan pengunjung Kamis dan Jumat.", "Jika pengunjung Rabu bertambah 20 orang, Rabu menjadi hari paling ramai.", "Pengunjung hari Kamis 30% dari jumlah seluruh pengunjung."], ans: [0, 1, 0],
      why: "Senin–Rabu: 30 + 45 + 25 = 100; Kamis–Jumat: 60 + 40 = 100, sama (benar). Rabu jadi 45, masih kalah dari Kamis 60 (salah). 60 dari 200 = 30% (benar).\n**Trik:** \"paling ramai\" berarti tidak ada hari lain yang menyamai atau melebihi." },
    { t: "pg", tag: "Data · Level 1", stim: "roti", q: "Banyak roti yang terjual pada hari Selasa adalah … roti.", opts: ["25", "20", "30", "35"], ans: 0,
      why: "Selasa ada 2 simbol utuh dan 1 setengah simbol. 2 × 10 + 5 = 25 roti.\n20 salah karena setengah simbol tidak dihitung; 30 salah karena setengah simbol dihitung utuh.\n**Trik:** baca keterangan dulu: ½ simbol = ½ nilai." },
    { t: "mcma", tag: "Data · Level 2", stim: "roti", q: "Pilih **semua** pernyataan yang benar berdasarkan piktogram!",
      opts: ["Jumlah roti yang terjual selama lima hari 180 roti.", "Roti terjual hari Rabu dua kali roti terjual hari Selasa.", "Roti terjual Senin dan Selasa sama banyak dengan roti terjual Rabu dan Jumat.", "Jika harga satu roti Rp3.000, uang hasil penjualan hari Jumat Rp90.000.", "Roti terjual hari Kamis digambarkan dengan 3 simbol utuh."], ans: [0, 1, 3],
      why: "Senin 40, Selasa 25, Rabu 50, Kamis 35, Jumat 30. Jumlah = 180 (benar). 50 = 2 × 25 (benar). Senin + Selasa = 65, Rabu + Jumat = 80, tidak sama (salah). 30 × Rp3.000 = Rp90.000 (benar). Kamis 3 simbol utuh dan setengah simbol (salah).\n**Trik:** ubah setiap baris piktogram menjadi angka sekali saja, lalu cek semua pilihan." },
    { t: "pg", tag: "Data · Level 2", stim: "buku", q: "Rata-rata banyak buku yang dibaca setiap siswa dalam sebulan adalah … buku.", opts: ["2", "2,2", "2,4", "3"], ans: 2,
      why: "Jumlah buku = 1×4 + 2×7 + 3×6 + 4×3 = 4 + 14 + 18 + 12 = 48 buku. Banyak siswa = 4 + 7 + 6 + 3 = 20. Rata-rata = 48 : 20 = 2,4 buku.\n2 adalah modus (nilai yang paling sering), bukan rata-rata.\n**Trik:** kalikan nilai dengan frekuensinya dulu, baru jumlahkan." },
    { t: "kat", tag: "Data · Level 3", stim: "buku", labels: ["Benar", "Salah"], q: "Tentukan Benar atau Salah setiap pernyataan berdasarkan tabel!",
      stmts: ["Banyak buku yang paling sering dibaca siswa (modus) adalah 2 buku.", "Lebih dari setengah siswa membaca 3 buku atau lebih.", "Jika 5 siswa lain ikut dicatat dan masing-masing membaca 4 buku, rata-ratanya menjadi lebih dari 2,5 buku."], ans: [0, 1, 0],
      why: "Frekuensi terbesar 7 siswa pada 2 buku, jadi modus 2 (benar). Siswa yang membaca 3 atau 4 buku = 6 + 3 = 9, kurang dari setengah 20 (= 10) (salah). Jumlah buku baru 48 + 5 × 4 = 68, siswa 25, rata-rata 68 : 25 = 2,72 > 2,5 (benar).\n**Trik:** \"lebih dari setengah\" → bandingkan dengan setengah jumlah seluruhnya." },
  ],
};
