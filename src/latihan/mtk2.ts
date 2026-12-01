import type { Paket } from "../latihan-core";

const fig = (cap: string, vb: string, label: string, body: string) =>
  `<figure class="lt-fig"><figcaption>${cap}</figcaption><svg viewBox="${vb}" role="img" aria-label="${label}">${body}</svg></figure>`;
const T = (x: number, y: number, s: string, a = "middle", fs = 12) =>
  `<text x="${x}" y="${y}" text-anchor="${a}" font-size="${fs}" fill="currentColor">${s}</text>`;

// Bangun datar pada petak (1 petak = 1 cm).
const grid = (() => {
  const u = 30, ox = 20, oy = 15; let g = "";
  for (let i = 0; i <= 7; i++) g += `<line x1="${ox + i * u}" y1="${oy}" x2="${ox + i * u}" y2="${oy + 5 * u}" stroke="currentColor" stroke-opacity=".2"/>`;
  for (let j = 0; j <= 5; j++) g += `<line x1="${ox}" y1="${oy + j * u}" x2="${ox + 7 * u}" y2="${oy + j * u}" stroke="currentColor" stroke-opacity=".2"/>`;
  const P = [[1, 0], [4, 0], [4, 2], [6, 2], [6, 4], [1, 4]].map(([x, y]) => `${ox + x * u},${oy + y * u}`).join(" ");
  g += `<polygon points="${P}" fill="#93C5FD" fill-opacity=".7" stroke="#2563EB" stroke-width="2.5"/>`;
  g += T(270, 40, "1 petak", "start", 11) + T(270, 54, "= 1 cm × 1 cm", "start", 11);
  return fig("Bangun datar pada kertas berpetak", "0 0 360 185", "Bangun berbentuk huruf L pada kertas berpetak", g);
})();

// Jaring-jaring kubus.
const nets = (() => {
  const s = 18; let g = "";
  const draw = (cells: number[][], ox: number, oy: number, name: string) => {
    cells.forEach(([x, y]) => (g += `<rect x="${ox + x * s}" y="${oy + y * s}" width="${s}" height="${s}" fill="#93C5FD" stroke="currentColor" stroke-width="1.5"/>`));
    g += T(ox - 14, oy + 32, name, "middle", 13);
  };
  draw([[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]], 40, 12, "A");
  draw([[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [0, 1]], 210, 12, "B");
  draw([[0, 0], [1, 0], [0, 1], [1, 1], [2, 1], [3, 1]], 40, 90, "C");
  draw([[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]], 210, 90, "D");
  return fig("Empat rangkaian enam persegi", "0 0 340 160", "Empat rangkaian enam persegi berlabel A, B, C, dan D", g);
})();

// Bangun dari kubus satuan (tangga).
const kubus = (() => {
  const s = 34, k = 17, x0 = 30, base = 150; let g = "";
  const H = [3, 2, 1];
  for (let d = 1; d >= 0; d--) for (let z = 0; z < 3; z++) for (let x = 0; x < 3; x++) {
    if (z >= H[x]) continue;
    const X = x0 + x * s + d * k, Y = base - (z + 1) * s - d * k;
    g += `<polygon points="${X},${Y} ${X + s},${Y} ${X + s + k},${Y - k} ${X + k},${Y - k}" fill="#93C5FD" stroke="currentColor"/>`;
    g += `<polygon points="${X + s},${Y} ${X + s},${Y + s} ${X + s + k},${Y + s - k} ${X + s + k},${Y - k}" fill="#2563EB" stroke="currentColor"/>`;
    g += `<rect x="${X}" y="${Y}" width="${s}" height="${s}" fill="#DBEAFE" stroke="currentColor"/>`;
  }
  return fig("Bangun dari kubus satuan", "0 0 220 165", "Bangun berbentuk tangga dari kubus satuan: tiga kolom setinggi 3, 2, dan 1 kubus, tebal 2 kubus", g);
})();

// Penggaris dan pensil.
const ruler = (() => {
  const u = 30, ox = 20; let g = `<rect x="${ox - 8}" y="52" width="${10 * u + 16}" height="44" rx="4" fill="#F59E0B" fill-opacity=".25" stroke="currentColor"/>`;
  for (let i = 0; i <= 20; i++) { const x = ox + i * u / 2; g += `<line x1="${x}" y1="52" x2="${x}" y2="${i % 2 ? 62 : 70}" stroke="currentColor"/>`; if (i % 2 === 0) g += T(x, 86, String(i / 2), "middle", 11); }
  const a = ox + 2 * u, b = ox + 9.5 * u;
  g += `<rect x="${a}" y="22" width="${b - a - 22}" height="16" fill="#10B981" stroke="currentColor"/><polygon points="${b - 22},22 ${b},30 ${b - 22},38" fill="#FDE68A" stroke="currentColor"/>`;
  g += `<line x1="${a}" y1="38" x2="${a}" y2="52" stroke="currentColor" stroke-dasharray="3 2"/><line x1="${b}" y1="30" x2="${b}" y2="52" stroke="currentColor" stroke-dasharray="3 2"/>`;
  g += T(ox + 10 * u + 4, 108, "cm", "end", 11);
  return fig("Panjang pensil diukur dengan penggaris", "0 0 340 115", "Pensil diletakkan di atas penggaris, pangkalnya di angka 2 dan ujungnya di angka 9,5", g);
})();

// Peta dengan skala.
const peta = (() => {
  const p = (x: number, y: number, n: string, c: string, dy: number) => `<circle cx="${x}" cy="${y}" r="7" fill="${c}" stroke="currentColor"/>` + T(x, y + dy, n, "middle", 12);
  let g = `<line x1="40" y1="140" x2="190" y2="140" stroke="currentColor" stroke-width="2"/><line x1="190" y1="140" x2="190" y2="40" stroke="currentColor" stroke-width="2"/>`;
  g += T(115, 133, "6 cm") + T(198, 94, "4 cm", "start");
  g += p(40, 140, "Rumah", "#F472B6", 22) + p(190, 140, "Pasar", "#F59E0B", 22) + p(190, 40, "Kebun", "#10B981", -14);
  g += `<line x1="300" y1="60" x2="300" y2="25" stroke="currentColor" stroke-width="2"/><polygon points="300,18 294,30 306,30" fill="currentColor"/>` + T(300, 74, "U");
  g += T(330, 180, "Skala 1 : 50.000", "end", 12);
  return fig("Peta rumah Budi, pasar, dan kebun", "0 0 340 190", "Peta: Rumah ke Pasar 6 cm, Pasar ke Kebun 4 cm, skala 1 banding 50.000", g);
})();

// Segitiga bendera.
const segitiga = fig("Bendera segitiga di lapangan", "0 0 280 200", "Segitiga dengan sudut 65 derajat dan 50 derajat di alas, sudut puncak ditanya",
  `<polygon points="40,175 240,175 111,22" fill="#F472B6" fill-opacity=".35" stroke="currentColor" stroke-width="2"/>` +
  T(68, 168, "65°") + T(212, 168, "50°") + T(112, 52, "?"));

// Piktogram.
const pikto = (() => {
  const D: Array<[string, number]> = [["Senin", 4], ["Selasa", 2.5], ["Rabu", 5], ["Kamis", 3.5], ["Jumat", 3]];
  let g = "";
  const book = (x: number, y: number, w: number) => `<rect x="${x}" y="${y}" width="${w}" height="22" rx="2" fill="#2563EB"/>` + (w > 12 ? `<line x1="${x + 4}" y1="${y + 7}" x2="${x + 14}" y2="${y + 7}" stroke="#fff"/>` : "");
  D.forEach(([d, n], i) => {
    const y = 10 + i * 32;
    g += T(10, y + 16, d, "start", 12);
    for (let k = 0; k < Math.floor(n); k++) g += book(80 + k * 28, y, 18);
    if (n % 1) g += book(80 + Math.floor(n) * 28, y, 9);
    g += `<line x1="70" y1="${y + 27}" x2="340" y2="${y + 27}" stroke="currentColor" stroke-opacity=".15"/>`;
  });
  g += book(80, 172, 18) + T(104, 188, "= 10 buku tulis", "start", 12) + book(220, 172, 9) + T(234, 188, "= 5 buku tulis", "start", 12);
  return `<p>Piktogram berikut menunjukkan banyak buku tulis yang terjual di koperasi sekolah selama satu pekan.</p>` +
    fig("Penjualan buku tulis koperasi sekolah", "0 0 340 200", "Piktogram: Senin 4 ikon, Selasa 2 setengah ikon, Rabu 5 ikon, Kamis 3 setengah ikon, Jumat 3 ikon; 1 ikon = 10 buku", g);
})();

// Diagram garis.
const garis = (() => {
  const V = [4, 6, 9, 14, 17, 20], L = 40, R = 325, Tp = 14, B = 185, max = 24;
  const x = (i: number) => L + 20 + i * ((R - L - 30) / 5), y = (v: number) => B - (v / max) * (B - Tp);
  let g = "";
  for (let v = 0; v <= max; v += 4) g += `<line x1="${L}" x2="${R}" y1="${y(v)}" y2="${y(v)}" stroke="currentColor" stroke-opacity=".15"/>` + T(L - 6, y(v) + 4, String(v), "end", 11);
  g += `<polyline points="${V.map((v, i) => `${x(i)},${y(v)}`).join(" ")}" fill="none" stroke="#10B981" stroke-width="2.5"/>`;
  V.forEach((v, i) => (g += `<circle cx="${x(i)}" cy="${y(v)}" r="4" fill="#10B981"/>` + T(x(i), y(v) - 8, String(v), "middle", 11) + T(x(i), B + 16, `Hari ${i + 1}`, "middle", 11)));
  g += T(L - 30, 10, "cm", "start", 11);
  return `<p>Siswa kelas 6 mengukur tinggi tanaman jagung di kebun sekolah setiap hari. Hasilnya disajikan pada diagram garis berikut.</p>` +
    fig("Tinggi tanaman jagung (cm)", "0 0 340 210", "Diagram garis tinggi jagung: hari 1 4 cm, hari 2 6 cm, hari 3 9 cm, hari 4 14 cm, hari 5 17 cm, hari 6 20 cm", g);
})();

// Tabel frekuensi.
const tabel = (() => {
  const D: Array<[string, string]> = [["Jarak lompatan", "Banyak siswa"], ["2,5 m", "3"], ["2,8 m", "5"], ["3,0 m", "8"], ["3,2 m", "6"], ["3,5 m", "2"]];
  let g = "";
  D.forEach(([a, b], i) => {
    const y = 6 + i * 28;
    g += `<rect x="40" y="${y}" width="130" height="28" fill="${i ? "none" : "#93C5FD"}" stroke="currentColor"/><rect x="170" y="${y}" width="130" height="28" fill="${i ? "none" : "#93C5FD"}" stroke="currentColor"/>`;
    g += T(105, y + 19, a) + T(235, y + 19, b);
  });
  return `<p>Tabel berikut menunjukkan hasil lompat jauh siswa kelas 6 pada pelajaran olahraga.</p>` +
    fig("Hasil lompat jauh siswa kelas 6", "0 0 340 180", "Tabel: 2,5 m 3 siswa; 2,8 m 5 siswa; 3,0 m 8 siswa; 3,2 m 6 siswa; 3,5 m 2 siswa", g);
})();

export const P: Paket = {
  id: "matematika-2", title: "TKA SD · Matematika · Paket 2", sub: "Bilangan, Geometri & Pengukuran, Data — konteks pasar, kebun, olahraga, koperasi", minutes: 75,
  stims: {
    grid: `<p>Gambar berikut menunjukkan sebuah bangun datar pada kertas berpetak. Setiap petak berukuran 1 cm × 1 cm.</p>` + grid,
    kubus: `<p>Bangun berikut disusun dari kubus satuan dengan panjang rusuk 1 cm. Bangun tebalnya 2 kubus dan tersusun penuh (tidak ada rongga).</p>` + kubus,
    peta: `<p>Peta berikut menunjukkan letak rumah Budi, pasar, dan kebun.</p>` + peta,
    pikto, garis, tabel,
  },
  qs: [
    // ===== Bilangan =====
    { t: "pg", tag: "Bilangan · Level 1", q: "Urutan bilangan berikut dari yang **terbesar** adalah ….\n0,78; 3/4; 76%; 4/5",
      opts: ["4/5; 0,78; 76%; 3/4", "0,78; 4/5; 76%; 3/4", "4/5; 76%; 0,78; 3/4", "3/4; 76%; 0,78; 4/5"], ans: 0,
      why: "Ubah semua ke desimal: 4/5 = 0,80; 0,78; 76% = 0,76; 3/4 = 0,75. Dari terbesar: 0,80 → 0,78 → 0,76 → 0,75.\nPilihan D adalah urutan dari terkecil (pengecoh bagi yang tidak membaca kata \"terbesar\").\n**Trik:** samakan bentuknya dulu, lalu lingkari kata \"terbesar\" atau \"terkecil\" di soal." },
    { t: "pg", tag: "Bilangan · Level 1", q: "Di pasar, Pak Darto membawa 24 ikat bayam dan sudah terjual 18 ikat. Pecahan paling sederhana yang menyatakan bagian bayam yang terjual adalah ….",
      opts: ["2/3", "3/4", "4/6", "6/9"], ans: 1,
      why: "Bagian terjual = 18/24. FPB(18, 24) = 6, jadi 18/24 = (18 : 6)/(24 : 6) = 3/4.\n2/3, 4/6, dan 6/9 semuanya bernilai sama (≈ 0,67), bukan 0,75.\n**Trik:** sederhanakan dengan membagi pembilang dan penyebut dengan FPB-nya." },
    { t: "pg", tag: "Bilangan · Level 2", q: "Ibu membeli 3 1/2 kg bawang merah di pasar. Sebanyak 1 3/4 kg dipakai untuk membuat bumbu. Sisa bawang merah Ibu adalah … kg.",
      opts: ["1 1/4", "1 1/2", "1 3/4", "2 1/4"], ans: 2,
      why: "3 1/2 = 14/4 dan 1 3/4 = 7/4. Sisa = 14/4 − 7/4 = 7/4 = 1 3/4 kg.\nJawaban 2 1/4 muncul jika 3 − 1 dan 3/4 − 1/2 dihitung terpisah dengan urutan terbalik.\n**Trik:** ubah bilangan campuran ke pecahan biasa berpenyebut sama, baru kurangkan." },
    { t: "pg", tag: "Bilangan · Level 2", q: "Di koperasi sekolah, harga sebuah pensil Rp2.500 dan sebuah buku tulis Rp4.000. Siti membeli 3 pensil dan 2 buku tulis, lalu membayar dengan uang Rp20.000. Uang kembalian Siti adalah ….",
      opts: ["Rp3.500", "Rp4.000", "Rp5.500", "Rp4.500"], ans: 3,
      why: "3 pensil = 3 × Rp2.500 = Rp7.500. 2 buku = 2 × Rp4.000 = Rp8.000. Total = Rp15.500.\nKembalian = Rp20.000 − Rp15.500 = Rp4.500.\n**Trik:** hitung total belanja dulu, baru kurangkan dari uang yang dibayarkan." },
    { t: "pg", tag: "Bilangan · Level 2", q: "Dimas berlatih renang setiap 4 hari sekali, sedangkan Eko setiap 6 hari sekali. Pada tanggal 1 Juli mereka berlatih bersama. Mereka akan berlatih bersama lagi pada tanggal ….",
      opts: ["7 Juli", "10 Juli", "13 Juli", "25 Juli"], ans: 2,
      why: "\"Bersama lagi\" = KPK. Kelipatan 4: 4, 8, 12, …; kelipatan 6: 6, 12, …. KPK(4, 6) = 12.\n1 Juli + 12 hari = 13 Juli. Jawaban 25 Juli memakai 4 × 6 = 24 (kelipatan persekutuan, tetapi bukan yang terkecil).\n**Trik:** \"bersamaan lagi\" → KPK; jangan langsung mengalikan kedua bilangan." },
    { t: "mcma", tag: "Bilangan · Level 2", q: "Pak Harun akan menanam 42 bibit cabai dan 56 bibit tomat di kebun. Semua bibit ditanam pada beberapa bedengan dengan isi sama banyak, bedengan sebanyak-banyaknya, tanpa sisa.\nPilih **semua** pernyataan yang benar!",
      opts: ["Banyak bedengan paling banyak 14.", "Setiap bedengan berisi 3 bibit cabai.", "Setiap bedengan berisi 5 bibit tomat.", "Jika hanya dibuat 7 bedengan, setiap bedengan berisi 8 bibit tomat.", "Setiap bedengan berisi 6 bibit seluruhnya."], ans: [0, 1, 3],
      why: "\"Sama banyak, sebanyak-banyaknya\" = FPB. FPB(42, 56) = 14 bedengan (benar).\n42 : 14 = 3 cabai (benar). 56 : 14 = 4 tomat, bukan 5 (salah).\n56 : 7 = 8 tomat (benar). Seluruhnya 3 + 4 = 7 bibit, bukan 6 (salah).\n**Trik:** cari FPB sekali, lalu uji setiap pilihan sebagai benar/salah sendiri." },
    { t: "mcma", tag: "Bilangan · Level 1", q: "Pilih **semua** bilangan yang nilainya sama dengan 0,4!",
      opts: ["2/5", "4%", "40%", "8/20", "1/4"], ans: [0, 2, 3],
      why: "2/5 = 4/10 = 0,4 (benar). 4% = 0,04 (salah). 40% = 40/100 = 0,4 (benar). 8/20 = 2/5 = 0,4 (benar). 1/4 = 0,25 (salah).\n**Trik:** 0,4 = 40/100 = 40%. Persen ke desimal: geser koma dua langkah ke kiri." },
    { t: "kat", tag: "Bilangan · Level 3", labels: ["Benar", "Salah"],
      q: "Koperasi sekolah menjual tas seharga Rp80.000 dengan diskon 25%.\nTentukan Benar atau Salah setiap pernyataan!",
      stmts: ["Besar potongan harga tas adalah Rp20.000.", "Harga tas yang harus dibayar Rp60.000.", "Jika setelah diskon 25% masih diberi diskon 25% lagi, hasilnya sama dengan diskon 50% (harga menjadi Rp40.000)."], ans: [0, 0, 1],
      why: "10% dari 80.000 = 8.000, jadi 25% = 8.000 × 2,5 = Rp20.000 (benar). Harga bayar 80.000 − 20.000 = Rp60.000 (benar).\nDiskon kedua dihitung dari Rp60.000: 25% × 60.000 = 15.000, harga menjadi Rp45.000, bukan Rp40.000 (salah).\n**Trik:** diskon bertingkat selalu dihitung dari harga terakhir, jadi tidak sama dengan menjumlah persennya." },
    { t: "pg", tag: "Bilangan · Level 2", q: "Setiap pohon jeruk di kebun diberi pupuk 2/5 kg. Banyak pupuk yang diperlukan untuk 15 pohon adalah … kg.",
      opts: ["5", "6", "7 1/2", "9"], ans: 1,
      why: "2/5 × 15 = (15 : 5) × 2 = 3 × 2 = 6 kg.\n**Trik:** bagi dulu dengan penyebut, baru kalikan pembilang." },
    { t: "kat", tag: "Bilangan · Level 3", labels: ["Benar", "Salah"],
      q: "Sebanyak 3/4 liter jus mangga dibagi sama rata ke dalam 3 gelas.\nRina: \"Setiap gelas berisi 1/4 liter.\"\nBayu: \"3/4 : 3 = 9/4, jadi setiap gelas berisi 9/4 liter.\"\nCitra: \"Isi setiap gelas kurang dari 1/2 liter.\"\nTentukan Benar atau Salah setiap pernyataan!",
      stmts: ["Pendapat Rina benar.", "Cara Bayu benar.", "Pendapat Citra benar."], ans: [0, 1, 0],
      why: "3/4 : 3 = 3/(4 × 3) = 3/12 = 1/4 liter (Rina benar).\nBayu malah mengalikan dengan 3. Hasil pembagian tidak mungkin lebih besar dari jusnya (9/4 > 3/4), jadi Bayu salah.\n1/4 < 1/2 (Citra benar).\n**Trik:** periksa kewajaran: membagi ke beberapa gelas pasti menghasilkan bagian yang lebih kecil." },
    { t: "pg", tag: "Bilangan · Level 1", q: "Hasil dari 1.250 + 375 × 4 − 600 adalah ….",
      opts: ["2.150", "1.900", "5.900", "6.500"], ans: 0,
      why: "Kerjakan perkalian dulu: 375 × 4 = 1.500. Lalu dari kiri: 1.250 + 1.500 = 2.750; 2.750 − 600 = 2.150.\nJawaban 5.900 muncul jika 1.250 + 375 dijumlahkan dulu, lalu dikali 4.\n**Trik:** kali dan bagi lebih dulu daripada tambah dan kurang." },

    // ===== Geometri & Pengukuran =====
    { t: "pg", tag: "Geometri · Level 1", stim: "grid", q: "Luas bangun pada gambar adalah … cm².",
      opts: ["14", "16", "18", "20"], ans: 1,
      why: "Pecah menjadi dua persegi panjang: bagian atas 3 × 2 = 6 petak dan bagian bawah 5 × 2 = 10 petak. Luas = 6 + 10 = 16 cm².\nAtau hitung petak berwarna satu per satu: 16 petak.\nJawaban 20 adalah luas persegi panjang 5 × 4 tanpa memperhatikan bagian yang kosong.\n**Trik:** bangun gabungan → pecah menjadi persegi panjang, lalu jumlahkan luasnya." },
    { t: "kat", tag: "Geometri · Level 3", stim: "grid", labels: ["Benar", "Salah"], q: "Tentukan Benar atau Salah setiap pernyataan tentang bangun pada gambar!",
      stmts: ["Keliling bangun adalah 18 cm.", "Bangun dapat dibagi menjadi persegi panjang 3 cm × 2 cm dan 5 cm × 2 cm.", "Keliling bangun sama dengan keliling persegi panjang 5 cm × 4 cm.", "Luas bangun sama dengan luas persegi panjang 5 cm × 4 cm."], ans: [0, 0, 0, 1],
      why: "Sisi-sisi luar: 3 + 2 + 2 + 2 + 5 + 4 = 18 cm (benar).\nBagian atas 3 × 2 dan bagian bawah 5 × 2 (benar).\nKeliling 5 × 4 = 2 × (5 + 4) = 18 cm, sama (benar): sisi tangga \"2 + 2\" sama panjangnya dengan sisi yang hilang.\nLuas 5 × 4 = 20 cm², sedangkan bangun 16 cm² (salah).\n**Trik:** memotong pojok berbentuk persegi panjang mengurangi luas, tetapi kelilingnya tetap." },
    { t: "pg", tag: "Geometri · Level 2", fig: nets, q: "Rangkaian persegi yang merupakan jaring-jaring kubus adalah ….",
      opts: ["A", "B", "C", "D"], ans: 3,
      why: "A: persegi panjang 2 × 3; ketika dilipat, beberapa sisi bertumpuk dan ada sisi yang terbuka. B: lima persegi berjajar, ujungnya bertumpuk ketika dilipat. C: dua persegi di atas berdampingan, keduanya menutup sisi yang sama.\nD: empat persegi berjajar menjadi sisi samping, satu di atas menjadi tutup, satu di bawah menjadi alas → kubus.\n**Trik:** jaring-jaring kubus tidak pernah memuat 5 persegi sebaris atau blok persegi 2 × 2." },
    { t: "pg", tag: "Pengukuran · Level 2", stim: "kubus", q: "Volume bangun tersebut adalah … cm³.",
      opts: ["9", "10", "12", "14"], ans: 2,
      why: "Hitung per kolom dari depan: tinggi 3, 2, dan 1 kubus → 3 + 2 + 1 = 6 kubus. Tebal bangun 2 kubus, jadi 6 × 2 = 12 kubus.\nSetiap kubus 1 cm³, sehingga volume 12 cm³.\n**Trik:** jangan lupa kubus di belakang yang tertutup; hitung per lapisan atau per kolom." },
    { t: "mcma", tag: "Geometri · Level 2", stim: "kubus", q: "Pilih **semua** pernyataan yang benar tentang bangun tersebut!",
      opts: ["Lapisan paling bawah terdiri atas 6 kubus.", "Agar menjadi balok penuh 3 × 2 × 3, diperlukan 6 kubus lagi.", "Lapisan paling atas terdiri atas 2 kubus.", "Lapisan tengah terdiri atas 6 kubus.", "Tampak depan bangun berbentuk persegi panjang."], ans: [0, 1, 2],
      why: "Lapisan bawah 3 × 2 = 6 (benar). Lapisan tengah 2 × 2 = 4, bukan 6 (salah). Lapisan atas 1 × 2 = 2 (benar).\nBalok 3 × 2 × 3 = 18 kubus, ada 12, kurang 18 − 12 = 6 (benar).\nTampak depan berbentuk tangga, bukan persegi panjang (salah).\n**Trik:** hitung per lapisan dari bawah, lalu tulis angkanya agar mudah dipakai untuk semua pilihan." },
    { t: "pg", tag: "Pengukuran · Level 1", fig: ruler, q: "Dimas membeli sebuah pensil di koperasi sekolah, lalu mengukurnya seperti gambar. Panjang pensil tersebut adalah ….",
      opts: ["7 cm", "7,5 cm", "9,5 cm", "11,5 cm"], ans: 1,
      why: "Pangkal pensil tidak di angka 0, tetapi di angka 2. Ujungnya di 9,5.\nPanjang = 9,5 − 2 = 7,5 cm. Jawaban 9,5 cm muncul jika langsung membaca angka di ujung.\n**Trik:** panjang = angka ujung − angka pangkal." },
    { t: "pg", tag: "Pengukuran · Level 2", stim: "peta", q: "Jarak sebenarnya dari rumah Budi ke pasar adalah ….",
      opts: ["3 km", "30 km", "300 m", "0,3 km"], ans: 0,
      why: "Skala 1 : 50.000 berarti 1 cm di peta = 50.000 cm sebenarnya.\n6 × 50.000 = 300.000 cm. 300.000 cm = 3.000 m = 3 km.\n**Trik:** 100.000 cm = 1 km, jadi cukup bagi dengan 100.000 (coret lima nol)." },
    { t: "kat", tag: "Pengukuran · Level 3", stim: "peta", labels: ["Benar", "Salah"], q: "Tentukan Benar atau Salah setiap pernyataan berdasarkan peta!",
      stmts: ["Jarak sebenarnya dari rumah ke kebun melalui pasar adalah 5 km.", "Jarak sebenarnya dari pasar ke kebun adalah 20 km.", "Jika Budi bersepeda dari rumah ke pasar dengan kecepatan 10 km/jam, ia memerlukan waktu 18 menit."], ans: [0, 1, 0],
      why: "Pasar–kebun: 4 × 50.000 = 200.000 cm = 2 km, bukan 20 km (pernyataan 2 salah).\nRumah–pasar–kebun: 3 + 2 = 5 km (benar).\nWaktu = jarak : kecepatan = 3 : 10 jam = 3/10 × 60 menit = 18 menit (benar).\n**Trik:** ubah ke km lebih dulu, lalu jam ke menit dengan dikali 60." },
    { t: "pg", tag: "Pengukuran · Level 2", q: "Pada latihan olahraga, Andi berlari sejauh 3 km dalam waktu 20 menit. Kecepatan rata-rata Andi adalah … km/jam.",
      opts: ["6", "12", "15", "9"], ans: 3,
      why: "20 menit = 1/3 jam. Kecepatan = 3 : 1/3 = 9 km/jam.\nCara lain: 60 menit adalah 3 kali 20 menit, jadi dalam 1 jam Andi menempuh 3 × 3 = 9 km.\n**Trik:** cari berapa kali waktu tersebut muat dalam 60 menit." },
    { t: "pg", tag: "Pengukuran · Level 1", q: "Koperasi sekolah membeli 2,5 kg tepung, 750 g gula, dan 15 ons garam. Berat seluruh belanjaan adalah … gram.",
      opts: ["4.750", "3.400", "3.265", "4.250"], ans: 0,
      why: "2,5 kg = 2.500 g. 15 ons = 15 × 100 g = 1.500 g.\nJumlah = 2.500 + 750 + 1.500 = 4.750 g.\nJawaban 3.265 muncul jika 15 ons dianggap 15 g (2.500 + 750 + 15).\n**Trik:** samakan satuannya dulu (1 kg = 1.000 g, 1 ons = 100 g)." },
    { t: "pg", tag: "Geometri · Level 1", fig: segitiga, q: "Bendera segitiga di lapangan olahraga memiliki dua sudut 65° dan 50°. Besar sudut yang bertanda tanya adalah ….",
      opts: ["55°", "75°", "115°", "65°"], ans: 3,
      why: "Jumlah sudut segitiga 180°. Sudut ? = 180° − 65° − 50° = 65°.\nJawaban 115° adalah 65° + 50° (belum dikurangkan dari 180°).\n**Trik:** jumlah ketiga sudut segitiga selalu 180°." },
    { t: "mcma", tag: "Pengukuran · Level 2", q: "Kebun sayur Pak Rudi berbentuk persegi panjang berukuran 12 m × 8 m. Sekeliling kebun akan dipagari dengan biaya Rp25.000 per meter.\nPilih **semua** pernyataan yang benar!",
      opts: ["Keliling kebun 40 m.", "Luas kebun 96 m².", "Biaya pemagaran seluruhnya Rp1.000.000.", "Biaya pemagaran seluruhnya Rp2.400.000.", "Jika setengah kebun ditanami sawi, luas tanaman sawi 46 m²."], ans: [0, 1, 2],
      why: "Keliling = 2 × (12 + 8) = 40 m (benar). Luas = 12 × 8 = 96 m² (benar).\nBiaya = 40 × Rp25.000 = Rp1.000.000 (benar). Rp2.400.000 = 96 × Rp25.000, salah karena memakai luas (salah).\nSetengah luas = 96 : 2 = 48 m², bukan 46 (salah).\n**Trik:** pagar/bingkai → keliling; menanami/mengecat permukaan → luas." },
    { t: "kat", tag: "Pengukuran · Level 3", labels: ["Benar", "Salah"],
      q: "Pertandingan sepak bola mini antarkelas dimulai pukul 15.20. Pertandingan terdiri atas 2 babak, masing-masing 25 menit, dengan istirahat 10 menit di antara kedua babak.\nTentukan Benar atau Salah setiap pernyataan!",
      stmts: ["Babak kedua dimulai pukul 15.55.", "Pertandingan selesai pukul 16.20.", "Jika istirahat diperpanjang menjadi 15 menit, pertandingan selesai pukul 16.30."], ans: [0, 0, 1],
      why: "Babak 1: 15.20 + 25 menit = 15.45. Istirahat sampai 15.55, jadi babak kedua mulai 15.55 (benar).\n15.55 + 25 menit = 16.20 (benar).\nIstirahat 15 menit berarti 5 menit lebih lama: selesai 16.25, bukan 16.30 (salah).\n**Trik:** total waktu = 25 + 10 + 25 = 60 menit; perubahan 5 menit hanya menggeser 5 menit." },

    // ===== Data =====
    { t: "pg", tag: "Data · Level 1", stim: "pikto", q: "Banyak buku tulis yang terjual pada hari Selasa adalah … buku.",
      opts: ["2,5", "20", "25", "30"], ans: 2,
      why: "Selasa ada 2 ikon utuh dan 1 setengah ikon. 2 × 10 + 5 = 25 buku.\nJawaban 2,5 adalah banyak ikon, bukan banyak buku.\n**Trik:** baca keterangan dulu: 1 ikon = 10 buku, setengah ikon = 5 buku." },
    { t: "mcma", tag: "Data · Level 2", stim: "pikto", q: "Pilih **semua** pernyataan yang benar berdasarkan piktogram!",
      opts: ["Jumlah buku tulis yang terjual selama lima hari 180 buku.", "Penjualan hari Rabu dua kali penjualan hari Selasa.", "Penjualan paling sedikit terjadi pada hari Jumat.", "Jika harga sebuah buku tulis Rp3.000, uang hasil penjualan hari Kamis Rp105.000.", "Penjualan Senin dan Selasa lebih banyak daripada penjualan Rabu dan Jumat."], ans: [0, 1, 3],
      why: "Data: Senin 40, Selasa 25, Rabu 50, Kamis 35, Jumat 30.\nJumlah 40 + 25 + 50 + 35 + 30 = 180 (benar). 50 = 2 × 25 (benar). Paling sedikit Selasa (25), bukan Jumat (salah).\nKamis 35 × Rp3.000 = Rp105.000 (benar). Senin + Selasa = 65, Rabu + Jumat = 80 (salah).\n**Trik:** ubah ikon menjadi angka untuk setiap hari, tulis di kertas buram, baru cek pilihan." },
    { t: "pg", tag: "Data · Level 2", stim: "garis", q: "Pertambahan tinggi tanaman jagung yang paling besar terjadi pada ….",
      opts: ["Hari 3 ke Hari 4", "Hari 1 ke Hari 2", "Hari 2 ke Hari 3", "Hari 5 ke Hari 6"], ans: 0,
      why: "Pertambahan: Hari 1→2: 6 − 4 = 2; 2→3: 9 − 6 = 3; 3→4: 14 − 9 = 5; 4→5: 17 − 14 = 3; 5→6: 20 − 17 = 3.\nPaling besar 5 cm, dari Hari 3 ke Hari 4.\n**Trik:** pada diagram garis, ruas garis yang paling curam menunjukkan kenaikan terbesar." },
    { t: "kat", tag: "Data · Level 3", stim: "garis", labels: ["Benar", "Salah"], q: "Tentukan Benar atau Salah setiap pernyataan berdasarkan diagram garis!",
      stmts: ["Dari Hari 1 sampai Hari 6, tinggi tanaman bertambah 16 cm.", "Setiap hari tinggi tanaman bertambah sama banyak.", "Tinggi tanaman pada Hari 6 lima kali tinggi pada Hari 1."], ans: [0, 1, 0],
      why: "20 − 4 = 16 cm (benar).\nPertambahannya 2, 3, 5, 3, 3 cm, tidak sama (salah).\n4 × 5 = 20, jadi Hari 6 lima kali Hari 1 (benar).\n**Trik:** \"setiap\" dan \"sama\" adalah kata mutlak; cukup satu contoh yang berbeda untuk membuatnya salah." },
    { t: "pg", tag: "Data · Level 1", stim: "tabel", q: "Banyak siswa yang lompatannya **lebih dari** 3,0 m adalah … siswa.",
      opts: ["6", "8", "14", "16"], ans: 1,
      why: "Lebih dari 3,0 m: 3,2 m (6 siswa) dan 3,5 m (2 siswa). Jumlah 6 + 2 = 8 siswa.\nJawaban 16 ikut menghitung 3,0 m, padahal \"lebih dari\" tidak termasuk 3,0 m.\n**Trik:** \"lebih dari\" tidak termasuk nilai itu; \"paling sedikit\" atau \"minimal\" termasuk." },
    { t: "mcma", tag: "Data · Level 2", stim: "tabel", q: "Pilih **semua** pernyataan yang benar berdasarkan tabel!",
      opts: ["Banyak siswa seluruhnya 24 orang.", "Jarak lompatan yang paling banyak diperoleh siswa adalah 3,0 m.", "Banyak siswa yang melompat 2,5 m setengah dari banyak siswa yang melompat 3,2 m.", "Banyak siswa yang lompatannya kurang dari 3,0 m adalah 10 orang."], ans: [0, 1, 2],
      why: "3 + 5 + 8 + 6 + 2 = 24 (benar). Frekuensi terbesar 8, yaitu 3,0 m (benar). 3 = 6 : 2 (benar).\nKurang dari 3,0 m: 3 + 5 = 8 orang, bukan 10 (salah).\n**Trik:** jumlahkan frekuensi sekali, lalu pakai untuk memeriksa semua pilihan." },
  ],
};
