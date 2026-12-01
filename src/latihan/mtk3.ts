import type { Paket } from "../latihan-core";

const T = (x: number, y: number, s: string, a = "middle", fs = 12) => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="${fs}" fill="currentColor">${s}</text>`;

// Diagram batang ganda: pengunjung anak dan dewasa di empat kandang.
const zooData: Array<[string, number, number]> = [["Jerapah", 40, 30], ["Gajah", 55, 45], ["Harimau", 35, 50], ["Panda", 60, 40]];
function zooChart(): string {
  const W = 340, H = 240, L = 38, B = 30, Tp = 34, ph = H - B - Tp, max = 70, bw = (W - L - 10) / zooData.length;
  const y = (v: number) => Tp + ph - (v / max) * ph;
  let g = `<rect x="${L + 60}" y="6" width="12" height="12" rx="2" fill="#2563EB"/>${T(L + 77, 16, "Anak", "start")}<rect x="${L + 150}" y="6" width="12" height="12" rx="2" fill="#F59E0B"/>${T(L + 167, 16, "Dewasa", "start")}`;
  for (let v = 0; v <= max; v += 10) g += `<line x1="${L}" x2="${W - 6}" y1="${y(v)}" y2="${y(v)}" stroke="currentColor" stroke-opacity=".15"/>${T(L - 6, y(v) + 4, String(v), "end", 11)}`;
  zooData.forEach(([k, a, d], i) => {
    const x = L + i * bw + bw * 0.16, w = bw * 0.33;
    g += `<rect x="${x}" y="${y(a)}" width="${w}" height="${Tp + ph - y(a)}" rx="2" fill="#2563EB"/><rect x="${x + w + 1}" y="${y(d)}" width="${w}" height="${Tp + ph - y(d)}" rx="2" fill="#F59E0B"/>${T(x + w + 0.5, H - 10, k, "middle", 11)}`;
  });
  return `<figure class="lt-fig"><figcaption>Pengunjung kandang Kebun Binatang Ceria hari Minggu (orang)</figcaption><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Diagram batang ganda. Jerapah: anak 40, dewasa 30. Gajah: anak 55, dewasa 45. Harimau: anak 35, dewasa 50. Panda: anak 60, dewasa 40.">${g}</svg></figure>`;
}

// Peta kebun binatang pada bidang berpetak.
function petaZoo(): string {
  const ox = 30, oy = 190, u = 20;
  let g = "";
  for (let i = 0; i <= 8; i++) {
    g += `<line x1="${ox + i * u}" x2="${ox + i * u}" y1="${oy}" y2="${oy - 8 * u}" stroke="currentColor" stroke-opacity=".2"/><line x1="${ox}" x2="${ox + 8 * u}" y1="${oy - i * u}" y2="${oy - i * u}" stroke="currentColor" stroke-opacity=".2"/>`;
    g += T(ox + i * u, oy + 15, String(i), "middle", 11) + T(ox - 8, oy - i * u + 4, String(i), "end", 11);
  }
  g += `<line x1="${ox}" x2="${ox + 8 * u}" y1="${oy}" y2="${oy}" stroke="currentColor"/><line x1="${ox}" x2="${ox}" y1="${oy}" y2="${oy - 8 * u}" stroke="currentColor"/>`;
  const pts: Array<[string, number, number, string]> = [["P", 1, 1, "#10B981"], ["G", 6, 2, "#2563EB"], ["H", 2, 5, "#F59E0B"], ["D", 7, 6, "#F472B6"], ["K", 4, 4, "#93C5FD"]];
  for (const [s, x, yv, c] of pts) g += `<circle cx="${ox + x * u}" cy="${oy - yv * u}" r="8" fill="${c}"/><text x="${ox + x * u}" y="${oy - yv * u + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="#111">${s}</text>`;
  const leg = ["P = Pintu masuk", "G = Kandang gajah", "H = Kandang harimau", "D = Kandang panda", "K = Kantin"];
  leg.forEach((s, i) => (g += T(208, 50 + i * 20, s, "start", 11)));
  return `<figure class="lt-fig"><figcaption>Denah Kebun Binatang Ceria (1 petak = 1 satuan)</figcaption><svg viewBox="0 0 330 215" role="img" aria-label="Denah berpetak. Pintu masuk (1, 1), kandang gajah (6, 2), kandang harimau (2, 5), kandang panda (7, 6), kantin (4, 4).">${g}</svg></figure>`;
}

// Jadwal bus wisata.
function jadwal(): string {
  const rows = [["Terminal Kota", "–", "07.15"], ["Museum Batik", "08.05", "08.20"], ["Pantai Indah", "09.45", "10.05"], ["Kebun Teh", "11.10", "–"]];
  const xs = [14, 190, 270];
  let g = `<rect x="4" y="4" width="322" height="28" rx="4" fill="#2563EB"/>` +
    ["Tempat", "Tiba", "Berangkat"].map((h, i) => `<text x="${i ? xs[i] + 20 : xs[i]}" y="23" text-anchor="${i ? "middle" : "start"}" font-size="12" font-weight="700" fill="#fff">${h}</text>`).join("");
  rows.forEach((r, j) => {
    const y = 32 + j * 28;
    g += `<line x1="4" x2="326" y1="${y + 28}" y2="${y + 28}" stroke="currentColor" stroke-opacity=".25"/>`;
    r.forEach((c, i) => (g += T(i ? xs[i] + 20 : xs[i], y + 19, c, i ? "middle" : "start")));
  });
  return `<figure class="lt-fig"><figcaption>Jadwal Bus Wisata "Jelajah Kota" (hari Sabtu)</figcaption><svg viewBox="0 0 330 150" role="img" aria-label="Jadwal bus: Terminal Kota berangkat 07.15; Museum Batik tiba 08.05 berangkat 08.20; Pantai Indah tiba 09.45 berangkat 10.05; Kebun Teh tiba 11.10.">${g}<rect x="4" y="4" width="322" height="140" rx="4" fill="none" stroke="currentColor" stroke-opacity=".4"/></svg></figure>`;
}

// Daftar harga stan festival.
function hargaFestival(): string {
  const items = [["Es teh", "Rp4.000 / gelas"], ["Bakso", "Rp12.500 / mangkuk"], ["Kue cubit", "Rp7.500 / porsi"], ["Jagung bakar", "Rp6.000 / buah"]];
  let g = `<rect x="4" y="4" width="282" height="170" rx="10" fill="none" stroke="#F59E0B" stroke-width="2"/>` +
    `<text x="145" y="28" text-anchor="middle" font-size="13" font-weight="700" fill="currentColor">DAFTAR HARGA STAN KELAS 6</text>`;
  items.forEach(([a, b], i) => {
    const y = 58 + i * 26;
    g += T(20, y, a, "start") + T(270, y, b, "end") + `<line x1="20" x2="270" y1="${y + 8}" y2="${y + 8}" stroke="currentColor" stroke-opacity=".15"/>`;
  });
  g += `<rect x="20" y="148" width="250" height="20" rx="4" fill="#F472B6" fill-opacity=".25"/>` + T(145, 162, "Pukul 15.00 ke atas: bakso diskon 20%", "middle", 11);
  return `<figure class="lt-fig"><figcaption>Stan makanan di Festival Sekolah</figcaption><svg viewBox="0 0 290 178" role="img" aria-label="Daftar harga: es teh Rp4.000 per gelas, bakso Rp12.500 per mangkuk, kue cubit Rp7.500 per porsi, jagung bakar Rp6.000 per buah. Mulai pukul 15.00 bakso diskon 20%.">${g}</svg></figure>`;
}

// Pecahan: persegi panjang 8 bagian, 6 diarsir.
const figPecahan = (() => {
  let g = "";
  for (let i = 0; i < 8; i++) {
    const r = Math.floor(i / 4), c = i % 4;
    g += `<rect x="${20 + c * 60}" y="${10 + r * 50}" width="60" height="50" fill="${i < 6 ? "#93C5FD" : "none"}" stroke="currentColor"/>`;
  }
  return `<figure class="lt-fig"><figcaption>Loyang kue dipotong sama besar</figcaption><svg viewBox="0 0 280 120" role="img" aria-label="Persegi panjang dibagi 8 bagian sama besar, 6 bagian diarsir.">${g}</svg></figure>`;
})();

const figBangun = `<figure class="lt-fig"><figcaption>Empat bentuk papan nama di festival</figcaption><svg viewBox="0 0 340 120" role="img" aria-label="P persegi, Q layang-layang, R jajargenjang, S trapesium sama kaki.">
<rect x="15" y="20" width="60" height="60" fill="#93C5FD" stroke="currentColor"/>
<polygon points="125,12 150,40 125,90 100,40" fill="#F59E0B" stroke="currentColor"/>
<polygon points="195,80 215,25 265,25 245,80" fill="#10B981" stroke="currentColor"/>
<polygon points="275,80 335,80 320,25 290,25" fill="#F472B6" stroke="currentColor"/>
${T(45, 110, "P")}${T(125, 110, "Q")}${T(230, 110, "R")}${T(305, 110, "S")}</svg></figure>`;

const figCermin = (() => {
  const ox = 30, oy = 170, u = 30;
  let g = "";
  for (let i = 0; i <= 8; i++) g += `<line x1="${ox + i * u}" x2="${ox + i * u}" y1="${oy}" y2="${oy - 5 * u}" stroke="currentColor" stroke-opacity=".2"/>` + T(ox + i * u, oy + 15, String(i), "middle", 11);
  for (let j = 0; j <= 5; j++) g += `<line x1="${ox}" x2="${ox + 8 * u}" y1="${oy - j * u}" y2="${oy - j * u}" stroke="currentColor" stroke-opacity=".2"/>` + T(ox - 8, oy - j * u + 4, String(j), "end", 11);
  g += `<line x1="${ox + 4 * u}" x2="${ox + 4 * u}" y1="${oy + 2}" y2="${oy - 5 * u - 4}" stroke="#F472B6" stroke-width="2.5" stroke-dasharray="6 4"/>` + T(ox + 4 * u + 8, oy - 5 * u + 8, "garis g", "start", 11);
  g += `<circle cx="${ox + 2 * u}" cy="${oy - 3 * u}" r="6" fill="#2563EB"/>` + T(ox + 2 * u - 10, oy - 3 * u - 8, "A", "middle");
  return `<figure class="lt-fig"><figcaption>Titik A dan garis cermin g</figcaption><svg viewBox="0 0 290 195" role="img" aria-label="Bidang berpetak. Titik A di (2, 3). Garis cermin g tegak melalui angka 4 pada sumbu mendatar.">${g}</svg></figure>`;
})();

const figSegitiga = `<figure class="lt-fig"><figcaption>Bendera segitiga hiasan festival</figcaption><svg viewBox="0 0 260 205" role="img" aria-label="Segitiga ABC. Sudut A 50 derajat, sudut B 70 derajat, sudut C belum diketahui.">
<polygon points="40,180 220,180 165.5,30.4" fill="#93C5FD" fill-opacity=".5" stroke="currentColor" stroke-width="1.5"/>
${T(30, 195, "A")}${T(230, 195, "B")}${T(166, 22, "C")}${T(72, 172, "50°")}${T(192, 172, "70°")}${T(163, 58, "?")}</svg></figure>`;

const figSegiempat = `<figure class="lt-fig"><figcaption>Papan penunjuk jalan (tidak berskala)</figcaption><svg viewBox="0 0 290 200" role="img" aria-label="Segi empat ABCD. Sudut A 80 derajat, sudut B 95 derajat, sudut D 105 derajat, sudut C bernilai x.">
<polygon points="40,170 240,170 252.6,25.4 62.6,42" fill="#F59E0B" fill-opacity=".3" stroke="currentColor" stroke-width="1.5"/>
${T(30, 186, "A")}${T(250, 186, "B")}${T(264, 22, "C")}${T(52, 36, "D")}${T(66, 162, "80°")}${T(222, 162, "95°")}${T(82, 62, "105°")}${T(234, 48, "x")}</svg></figure>`;

const figBalok = `<figure class="lt-fig"><figcaption>Wadah air di dapur berbentuk balok</figcaption><svg viewBox="-30 0 310 200" role="img" aria-label="Balok panjang 40 cm, lebar 25 cm, tinggi 30 cm. Air setinggi 18 cm.">
<polygon points="30,180 190,180 190,108 30,108" fill="#93C5FD" fill-opacity=".7"/>
<polygon points="30,108 190,108 240,78 80,78" fill="#93C5FD" fill-opacity=".45"/>
<polygon points="190,180 240,150 240,78 190,108" fill="#93C5FD" fill-opacity=".55"/>
<g fill="none" stroke="currentColor" stroke-width="1.5"><rect x="30" y="60" width="160" height="120"/><polyline points="30,60 80,30 240,30 240,150 190,180"/><line x1="190" y1="60" x2="240" y2="30"/><polyline points="30,180 80,150 80,30" stroke-dasharray="4 3" stroke-opacity=".6"/><line x1="80" y1="150" x2="240" y2="150" stroke-dasharray="4 3" stroke-opacity=".6"/></g>
${T(110, 196, "40 cm")}${T(232, 176, "25 cm", "start", 11)}${T(24, 124, "30 cm", "end", 11)}<line x1="200" y1="108" x2="200" y2="180" stroke="#2563EB" stroke-width="1.5"/>${T(205, 150, "air 18 cm", "start", 11)}</svg></figure>`;

const figTrapesium = `<figure class="lt-fig"><figcaption>Lapangan festival berbentuk trapesium</figcaption><svg viewBox="0 0 300 180" role="img" aria-label="Trapesium dengan sisi sejajar 12 m dan 8 m serta tinggi 5 m.">
<polygon points="30,150 270,150 230,50 70,50" fill="#10B981" fill-opacity=".3" stroke="currentColor" stroke-width="1.5"/>
<line x1="70" y1="50" x2="70" y2="150" stroke="currentColor" stroke-dasharray="5 4"/><polyline points="70,140 80,140 80,150" fill="none" stroke="currentColor"/>
${T(150, 170, "12 m")}${T(150, 42, "8 m")}${T(76, 104, "5 m", "start")}</svg></figure>`;

const figPola = (() => {
  let g = "";
  const bases = [20, 62, 120, 196];
  for (let n = 1; n <= 4; n++) {
    for (let r = 0; r < n; r++) for (let k = 0; k <= r; k++) {
      const cx = bases[n - 1] + (n - 1 - r) * 7 + k * 14 + 7, cy = 40 + (4 - n) * 13 + r * 13 + 22;
      g += `<circle cx="${cx}" cy="${cy}" r="6" fill="#F59E0B" stroke="currentColor" stroke-width=".8"/>`;
    }
    g += T(bases[n - 1] + n * 7, 130, `Pola ${n}`, "middle", 11);
  }
  return `<figure class="lt-fig"><figcaption>Tumpukan kaleng di rak dapur</figcaption><svg viewBox="0 0 270 140" role="img" aria-label="Pola tumpukan kaleng berbentuk segitiga: pola 1 berisi 1 kaleng, pola 2 berisi 3, pola 3 berisi 6, pola 4 berisi 10.">${g}</svg></figure>`;
})();

const figPikto = (() => {
  const data: Array<[string, number]> = [["Senin", 3], ["Selasa", 2.5], ["Rabu", 4], ["Kamis", 1.5]];
  let g = "";
  data.forEach(([d, v], i) => {
    const y = 22 + i * 30;
    g += T(12, y + 5, d, "start");
    for (let k = 0; k < Math.ceil(v); k++) {
      const cx = 90 + k * 30;
      g += v - k >= 1 ? `<circle cx="${cx}" cy="${y}" r="11" fill="#F59E0B" stroke="currentColor"/>` : `<path d="M${cx} ${y - 11} A11 11 0 0 0 ${cx} ${y + 11} Z" fill="#F59E0B" stroke="currentColor"/>`;
    }
  });
  g += `<circle cx="100" cy="145" r="8" fill="#F59E0B" stroke="currentColor"/>` + T(114, 149, "= 10 kg pisang", "start", 11);
  return `<figure class="lt-fig"><figcaption>Pisang untuk makanan satwa di kebun binatang</figcaption><svg viewBox="0 0 260 160" role="img" aria-label="Piktogram, satu lambang 10 kg. Senin 3 lambang, Selasa 2 setengah, Rabu 4, Kamis 1 setengah.">${g}</svg></figure>`;
})();

const KAT: [string, string] = ["Benar", "Salah"];

export const P: Paket = {
  id: "matematika-3", title: "TKA SD · Matematika · Paket 3", sub: "Wisata, festival sekolah, kebun binatang, dan dapur", minutes: 75,
  stims: {
    zoo: `<p>Diagram berikut menunjukkan banyak pengunjung anak dan dewasa di empat kandang Kebun Binatang Ceria pada hari Minggu.</p>` + zooChart(),
    peta: `<p>Denah berikut menunjukkan letak beberapa tempat di Kebun Binatang Ceria.</p>` + petaZoo(),
    jadwal: `<p>Kelas 6 berwisata dengan bus. Jadwal perjalanannya sebagai berikut.</p>` + jadwal(),
    harga: `<p>Pada festival sekolah, kelas 6 membuka stan makanan dengan daftar harga berikut.</p>` + hargaFestival(),
  },
  qs: [
    { t: "pg", tag: "Bilangan · Level 1", q: "Empat anak mengukur tinggi tanaman cabai dalam meter: 0,35; 2/5; 38%; 3/8.\nUrutan dari yang **terkecil** adalah ….",
      opts: ["0,35; 3/8; 38%; 2/5", "0,35; 38%; 3/8; 2/5", "3/8; 0,35; 2/5; 38%", "2/5; 38%; 3/8; 0,35"], ans: 0,
      why: "Ubah semua ke desimal: 0,35; 2/5 = 0,4; 38% = 0,38; 3/8 = 0,375.\nUrut: 0,35 < 0,375 < 0,38 < 0,4, yaitu 0,35; 3/8; 38%; 2/5.\nJebakan: 3/8 = 0,375 sedikit lebih kecil dari 0,38.\n**Trik:** tulis semua dengan tiga angka di belakang koma (0,350; 0,375; 0,380; 0,400) agar mudah dibandingkan." },
    { t: "pg", tag: "Bilangan · Level 1", fig: figPecahan, q: "Ibu memotong kue di loyang menjadi bagian sama besar. Bagian yang diarsir sudah dimakan.\nPecahan **paling sederhana** untuk bagian yang sudah dimakan adalah ….",
      opts: ["2/3", "3/4", "5/8", "4/6"], ans: 1,
      why: "Ada 8 bagian, 6 diarsir: 6/8. Sederhanakan dengan membagi 2: 6/8 = 3/4.\n2/3 dan 4/6 senilai satu sama lain, tetapi tidak senilai 6/8.\n**Trik:** hitung bagian diarsir dan seluruh bagian, lalu bagi keduanya dengan FPB-nya." },
    { t: "pg", tag: "Bilangan · Level 2", q: "Satu adonan roti memerlukan 2/3 cangkir gula. Ibu membuat 9 adonan untuk bazar. Gula yang diperlukan adalah … cangkir.",
      opts: ["3", "5", "6", "27"], ans: 2,
      why: "2/3 × 9 = (9 : 3) × 2 = 3 × 2 = 6 cangkir.\nJawaban 3 hanya 9 : 3 (belum dikali 2); 27 = 9 × 3 (terbalik).\n**Trik:** bagi dulu dengan penyebut, baru kalikan pembilang." },
    { t: "pg", tag: "Bilangan · Level 2", q: "Di dapur ada 2 1/2 kg beras. Ibu memasak 3/4 kg, lalu membeli lagi 1 1/4 kg. Beras di dapur sekarang … kg.",
      opts: ["2 1/2", "2 3/4", "3 1/4", "3"], ans: 3,
      why: "Ubah ke perempat: 2 1/2 = 10/4, 1 1/4 = 5/4.\n10/4 − 3/4 + 5/4 = 12/4 = 3 kg.\n**Trik:** samakan semua penyebut sejak awal, lalu kerjakan dari kiri ke kanan." },
    { t: "pg", tag: "Bilangan · Level 2", q: "Pada pembukaan festival, drum dipukul setiap 8 detik, gong setiap 12 detik, dan lonceng setiap 18 detik. Ketiganya berbunyi bersamaan pukul 19.00.00. Ketiganya akan berbunyi bersamaan lagi pukul ….",
      opts: ["19.00.36", "19.01.12", "19.02.24", "19.03.36"], ans: 1,
      why: "\"Bersamaan lagi\" = KPK. 8 = 2³, 12 = 2² × 3, 18 = 2 × 3². KPK = 2³ × 3² = 72 detik = 1 menit 12 detik.\n19.00.00 + 1 menit 12 detik = 19.01.12.\n19.00.36 adalah KPK(12, 18) saja, drum belum ikut.\n**Trik:** KPK = faktor prima dengan pangkat tertinggi; jangan lupa 60 detik = 1 menit." },
    { t: "mcma", tag: "Bilangan · Level 2", q: "Petugas kebun binatang membagikan 42 pisang dan 56 wortel ke beberapa kandang sama banyak, sebanyak-banyaknya, tanpa sisa.\nPilih **semua** pernyataan yang benar!",
      opts: ["Banyak kandang paling banyak 14.", "Setiap kandang mendapat 3 pisang.", "Setiap kandang mendapat 5 wortel.", "Jika hanya 7 kandang, setiap kandang mendapat 8 wortel.", "Jika hanya 7 kandang, setiap kandang mendapat 7 pisang."], ans: [0, 1, 3],
      why: "\"Sama banyak, sebanyak-banyaknya\" = FPB. FPB(42, 56) = 14 kandang (benar).\n42 : 14 = 3 pisang (benar). 56 : 14 = 4 wortel, bukan 5 (salah).\n56 : 7 = 8 wortel (benar). 42 : 7 = 6 pisang, bukan 7 (salah).\n**Trik:** nilai setiap pilihan sebagai soal benar/salah sendiri." },
    { t: "kat", tag: "Bilangan · Level 3", stim: "harga", labels: KAT, q: "Perhatikan daftar harga (sebelum pukul 15.00, belum ada diskon).\nTentukan Benar atau Salah setiap pernyataan!",
      stmts: ["Dina membeli 2 bakso dan 1 es teh dengan uang Rp50.000. Kembaliannya Rp21.000.", "Uang Rp20.000 cukup untuk membeli 3 jagung bakar dan 1 es teh.", "Harga 2 porsi kue cubit lebih mahal daripada 1 mangkuk bakso."], ans: [0, 1, 0],
      why: "2 × 12.500 + 4.000 = 29.000; 50.000 − 29.000 = 21.000 (benar).\n3 × 6.000 + 4.000 = 22.000, lebih dari 20.000 (salah).\n2 × 7.500 = 15.000 > 12.500 (benar).\n**Trik:** hitung total belanja dulu, baru bandingkan dengan uang yang ada." },
    { t: "mcma", tag: "Bilangan · Level 2", stim: "harga", q: "Raka membeli bakso pukul 15.30 sehingga mendapat diskon.\nPilih **semua** pernyataan yang benar!",
      opts: ["Harga 1 mangkuk bakso setelah diskon Rp10.000.", "Potongan harga 1 mangkuk bakso Rp2.500.", "Diskon 20% sama dengan potongan 1/4 harga.", "Harga 4 mangkuk bakso setelah diskon Rp40.000.", "Potongan harga 1 mangkuk bakso Rp2.000."], ans: [0, 1, 3],
      why: "10% dari 12.500 = 1.250, jadi 20% = 2.500 (B benar, E salah).\nHarga setelah diskon 12.500 − 2.500 = 10.000 (A benar). 4 × 10.000 = 40.000 (D benar).\n20% = 1/5, bukan 1/4 (C salah).\n**Trik:** cari 10% dulu (geser koma satu angka), lalu kalikan 2 untuk 20%." },
    { t: "kat", tag: "Bilangan · Level 3", labels: KAT, q: "Saat membantu di dapur, Lala menulis beberapa hasil hitungan.\nTentukan Benar atau Salah setiap hasil hitungan Lala!",
      stmts: ["5/6 − 1/3 = 1/2", "3/4 × 12 = 9", "2/5 : 2 = 4/5", "1/2 + 1/3 = 2/5"], ans: [0, 0, 1, 1],
      why: "5/6 − 2/6 = 3/6 = 1/2 (benar).\n3/4 × 12 = 3 × 3 = 9 (benar).\n2/5 : 2 = 1/5; membagi dengan 2 membuat hasilnya lebih kecil, bukan lebih besar (salah).\n1/2 + 1/3 = 3/6 + 2/6 = 5/6; pembilang dan penyebut tidak boleh dijumlah langsung (salah).\n**Trik:** periksa masuk akalnya: dibagi 2 pasti lebih kecil; 1/2 + 1/3 pasti lebih dari 1/2." },
    { t: "mcma", tag: "Bilangan · Level 1", q: "Dari seluruh tiket wisata yang terjual, 0,6 bagian adalah tiket anak.\nPilih **semua** bentuk yang senilai dengan 0,6!",
      opts: ["3/5", "60%", "6/10", "6%", "2/3"], ans: [0, 1, 2],
      why: "0,6 = 6/10 = 3/5 = 60%.\n6% = 0,06 (salah). 2/3 ≈ 0,67 (salah).\n**Trik:** persen = desimal × 100; 0,6 → 60%, bukan 6%." },
    { t: "pg", tag: "Geometri · Level 1", fig: figBangun, q: "Bentuk papan nama yang **tidak** memiliki simetri lipat adalah ….",
      opts: ["P", "Q", "R", "S"], ans: 2,
      why: "P (persegi) punya 4 sumbu simetri. Q (layang-layang) punya 1 sumbu tegak. S (trapesium sama kaki) punya 1 sumbu tegak.\nR (jajargenjang) jika dilipat dengan cara apa pun tidak pernah tepat berimpit, jadi tidak punya simetri lipat.\n**Trik:** bayangkan melipat gambar: kalau dua bagiannya tidak bisa tepat menutup, berarti bukan sumbu simetri." },
    { t: "pg", tag: "Geometri · Level 1", stim: "peta", q: "Letak kandang harimau (H) pada denah adalah ….",
      opts: ["(2, 5)", "(5, 2)", "(2, 4)", "(5, 5)"], ans: 0,
      why: "H berada 2 petak ke kanan dan 5 petak ke atas dari titik 0, jadi (2, 5).\n(5, 2) tertukar urutannya.\n**Trik:** urutan koordinat: mendatar dulu (ke kanan), baru tegak (ke atas)." },
    { t: "mcma", tag: "Geometri · Level 2", stim: "peta", q: "Pilih **semua** pernyataan yang benar berdasarkan denah!",
      opts: ["Kantin berada di (4, 4).", "Dari pintu masuk ke kandang gajah: 5 satuan ke kanan dan 1 satuan ke atas.", "Kandang harimau dan kandang panda berada pada garis mendatar yang sama.", "Jika 1 satuan = 50 m, jarak mendatar dari pintu masuk ke kandang panda 300 m."], ans: [0, 1, 3],
      why: "K ada di (4, 4) (benar).\nPintu (1, 1) ke gajah (6, 2): 6 − 1 = 5 ke kanan, 2 − 1 = 1 ke atas (benar).\nHarimau di ketinggian 5, panda di 6, jadi tidak sejajar mendatar (salah).\nPintu (1) ke panda (7): 6 satuan × 50 m = 300 m (benar).\n**Trik:** kurangkan koordinatnya untuk tahu berapa langkah ke kanan dan ke atas." },
    { t: "pg", tag: "Geometri · Level 2", fig: figCermin, q: "Titik A dicerminkan terhadap garis g. Letak bayangan titik A adalah ….",
      opts: ["(2, 5)", "(4, 3)", "(3, 6)", "(6, 3)"], ans: 3,
      why: "A di (2, 3). Jaraknya ke garis g (di angka 4) adalah 2 satuan ke kiri.\nBayangan berjarak sama di sisi kanan: 4 + 2 = 6. Tingginya tetap 3. Jadi (6, 3).\n**Trik:** pada pencerminan, jarak benda ke cermin = jarak bayangan ke cermin; yang sejajar cermin tidak berubah." },
    { t: "kat", tag: "Geometri · Level 3", fig: figSegitiga, labels: KAT, q: "Perhatikan bendera segitiga ABC.\nTentukan Benar atau Salah setiap pernyataan!",
      stmts: ["Besar sudut C adalah 60°.", "Segitiga ABC adalah segitiga lancip.", "Segitiga ABC adalah segitiga sama kaki."], ans: [0, 0, 1],
      why: "Jumlah sudut segitiga 180°: C = 180° − 50° − 70° = 60° (benar).\nKetiga sudut (50°, 70°, 60°) kurang dari 90°, jadi lancip (benar).\nSegitiga sama kaki punya dua sudut sama besar; di sini ketiganya berbeda (salah).\n**Trik:** cari sudut ketiga dulu, baru nilai jenis segitiganya." },
    { t: "pg", tag: "Geometri · Level 2", fig: figSegiempat, q: "Papan penunjuk jalan di tempat wisata berbentuk segi empat ABCD. Nilai x adalah ….",
      opts: ["70°", "80°", "90°", "100°"], ans: 1,
      why: "Jumlah sudut segi empat 360°.\nx = 360° − (80° + 95° + 105°) = 360° − 280° = 80°.\n**Trik:** segitiga 180°, segi empat 360°; jumlahkan sudut yang diketahui lalu kurangkan." },
    { t: "pg", tag: "Geometri · Level 1", q: "Rambu \"Dilarang Memberi Makan Satwa\" berbentuk bangun datar dengan 6 sisi sama panjang dan 6 sudut sama besar. Bangun itu adalah ….",
      opts: ["segi lima beraturan", "belah ketupat", "segi enam beraturan", "segi delapan beraturan"], ans: 2,
      why: "Banyak sisi menentukan nama segi banyak: 6 sisi = segi enam. Sisi dan sudutnya sama semua, jadi beraturan.\nBelah ketupat hanya punya 4 sisi.\n**Trik:** hitung sisinya; \"segi n\" berarti n sisi." },
    { t: "mcma", tag: "Pengukuran · Level 2", fig: figBalok, q: "Wadah air di dapur berbentuk balok berukuran 40 cm × 25 cm × 30 cm. Wadah itu berisi air setinggi 18 cm.\nPilih **semua** pernyataan yang benar!",
      opts: ["Air di dalam wadah 18 liter.", "Wadah penuh berisi 30 liter.", "Agar penuh, perlu ditambah 10 liter air lagi.", "Volume wadah penuh 3.000 cm³.", "Air mengisi 3/5 bagian wadah."], ans: [0, 1, 4],
      why: "Volume air = 40 × 25 × 18 = 18.000 cm³ = 18 liter (A benar).\nVolume penuh = 40 × 25 × 30 = 30.000 cm³ = 30 liter (B benar, D salah).\nKurang 30 − 18 = 12 liter, bukan 10 (C salah).\n18/30 = 3/5 (E benar).\n**Trik:** 1.000 cm³ = 1 liter. Untuk air, pakai tinggi air, bukan tinggi wadah." },
    { t: "pg", tag: "Pengukuran · Level 1", q: "Ibu membeli 2,5 kg tepung dan 750 g gula. Berat belanjaan Ibu seluruhnya … g.",
      opts: ["1.000", "2.575", "32.500", "3.250"], ans: 3,
      why: "2,5 kg = 2.500 g. 2.500 + 750 = 3.250 g.\n2.575 terjadi jika 2,5 kg dianggap 2.500 lalu 75 g (salah baca).\n**Trik:** samakan satuan dulu; kg → g dikali 1.000." },
    { t: "pg", tag: "Pengukuran · Level 2", stim: "jadwal", q: "Lama perjalanan bus dari Museum Batik sampai Pantai Indah adalah ….",
      opts: ["1 jam 25 menit", "1 jam 45 menit", "2 jam 25 menit", "1 jam 15 menit"], ans: 0,
      why: "Berangkat dari museum 08.20, tiba di pantai 09.45.\n08.20 → 09.20 = 1 jam; 09.20 → 09.45 = 25 menit. Total 1 jam 25 menit.\n1 jam 45 menit muncul jika memakai jam tiba di museum (08.05) — padahal bus masih berhenti.\n**Trik:** lama perjalanan = jam tiba di tujuan − jam berangkat dari tempat asal." },
    { t: "pg", tag: "Pengukuran · Level 2", stim: "jadwal", q: "Jarak Terminal Kota ke Museum Batik 40 km. Kecepatan rata-rata bus pada perjalanan itu adalah … km/jam.",
      opts: ["40", "45", "48", "50"], ans: 2,
      why: "07.15 → 08.05 = 50 menit = 50/60 jam = 5/6 jam.\nKecepatan = 40 : 5/6 = 40 × 6/5 = 48 km/jam.\nAtau: 10 menit menempuh 8 km, jadi 60 menit menempuh 48 km.\n**Trik:** cari jarak per 10 menit, lalu kalikan 6." },
    { t: "kat", tag: "Pengukuran · Level 3", stim: "jadwal", labels: KAT, q: "Tentukan Benar atau Salah setiap pernyataan berdasarkan jadwal!",
      stmts: ["Seluruh perjalanan dari Terminal Kota sampai Kebun Teh berlangsung 3 jam 55 menit.", "Bus berhenti di Museum Batik selama 15 menit.", "Perjalanan Pantai Indah ke Kebun Teh lebih lama daripada perjalanan Terminal Kota ke Museum Batik.", "Jika bus berangkat dari terminal 20 menit lebih lambat dan semua lama perjalanan serta berhenti tetap, bus tiba di Pantai Indah pukul 09.55."], ans: [0, 0, 0, 1],
      why: "07.15 → 11.10 = 3 jam 55 menit (benar).\n08.05 → 08.20 = 15 menit (benar).\nPantai → Kebun Teh: 10.05 → 11.10 = 65 menit; Terminal → Museum: 50 menit (benar).\nSemua jadwal mundur 20 menit: 09.45 + 20 menit = 10.05, bukan 09.55 (salah).\n**Trik:** jika semua bergeser sama, cukup tambahkan pergeseran itu ke jam yang ditanya." },
    { t: "pg", tag: "Pengukuran · Level 2", q: "Jam dinding di aula festival menunjukkan pukul 05.00 tepat. Sudut terkecil yang dibentuk jarum jam dan jarum menit adalah ….",
      opts: ["90°", "120°", "135°", "150°"], ans: 3,
      why: "Jarum menit di angka 12, jarum jam di angka 5: terpisah 5 angka.\nSetiap angka 30°, jadi 5 × 30° = 150°.\n**Trik:** 360° : 12 angka = 30° per angka." },
    { t: "kat", tag: "Pengukuran · Level 3", fig: figTrapesium, labels: KAT, q: "Lapangan festival berbentuk trapesium seperti gambar.\nTentukan Benar atau Salah setiap pernyataan!",
      stmts: ["Luas lapangan 50 m².", "Jika tingginya menjadi 10 m (sisi sejajar tetap), luasnya menjadi 100 m².", "Jika kedua sisi sejajar masing-masing ditambah 2 m, luasnya bertambah 20 m²."], ans: [0, 0, 1],
      why: "L = ½ × (12 + 8) × 5 = ½ × 20 × 5 = 50 m² (benar).\nTinggi dua kali lipat → luas dua kali lipat: ½ × 20 × 10 = 100 m² (benar).\nSisi baru 14 m dan 10 m: ½ × 24 × 5 = 60 m², bertambah 10 m², bukan 20 m² (salah).\n**Trik:** hitung luas baru dulu, baru cari selisihnya." },
    { t: "pg", tag: "Pengukuran · Level 1", q: "Tinggi seekor jerapah dewasa di kebun binatang paling tepat ditaksir sekitar ….",
      opts: ["50 cm", "5 m", "50 m", "500 m"], ans: 1,
      why: "Pintu rumah tingginya sekitar 2 m; jerapah dewasa kira-kira dua setengah kali tinggi pintu, yaitu sekitar 5 m.\n50 cm setinggi lutut orang dewasa; 50 m setinggi gedung 15 lantai.\n**Trik:** taksir dengan benda acuan yang kamu kenal, misalnya pintu ± 2 m." },
    { t: "pg", tag: "Data · Level 1", stim: "zoo", q: "Kandang yang paling banyak dikunjungi pengunjung **dewasa** adalah kandang ….",
      opts: ["Harimau", "Gajah", "Panda", "Jerapah"], ans: 0,
      why: "Batang dewasa (oranye): jerapah 30, gajah 45, harimau 50, panda 40. Terbanyak harimau (50).\nPanda memang terbanyak untuk pengunjung anak, bukan dewasa.\n**Trik:** baca keterangan warna dulu, lalu bandingkan batang warna yang ditanya saja." },
    { t: "mcma", tag: "Data · Level 2", stim: "zoo", q: "Pilih **semua** pernyataan yang benar berdasarkan diagram!",
      opts: ["Jumlah pengunjung anak di keempat kandang 190 orang.", "Hanya di kandang harimau pengunjung anak lebih sedikit daripada pengunjung dewasa.", "Jumlah pengunjung kandang jerapah 80 orang.", "Jumlah seluruh pengunjung keempat kandang 345 orang.", "Di kandang panda, pengunjung anak 20 orang lebih banyak daripada pengunjung dewasa."], ans: [0, 1, 4],
      why: "Anak: 40 + 55 + 35 + 60 = 190 (A benar).\nAnak < dewasa hanya di harimau (35 < 50) (B benar).\nJerapah 40 + 30 = 70, bukan 80 (C salah).\nDewasa: 30 + 45 + 50 + 40 = 165; total 190 + 165 = 355, bukan 345 (D salah).\nPanda 60 − 40 = 20 (E benar).\n**Trik:** tulis angka setiap batang dalam tabel kecil di kertas buram." },
    { t: "kat", tag: "Data · Level 3", stim: "zoo", labels: KAT, q: "Tentukan Benar atau Salah setiap kesimpulan berdasarkan diagram!",
      stmts: ["Secara keseluruhan, pengunjung anak lebih banyak daripada pengunjung dewasa.", "Jumlah pengunjung kandang panda dua kali jumlah pengunjung kandang jerapah.", "Jika pengunjung anak di kandang harimau bertambah 15 orang, kandang harimau menjadi satu-satunya kandang dengan pengunjung terbanyak."], ans: [0, 1, 1],
      why: "Anak 190, dewasa 165: anak lebih banyak (benar).\nPanda 100, jerapah 70; 2 × 70 = 140 (salah).\nHarimau menjadi 35 + 15 + 50 = 100, sama dengan gajah (100) dan panda (100), jadi bukan satu-satunya (salah).\n**Trik:** \"satu-satunya terbanyak\" berarti tidak boleh ada yang menyamai." },
    { t: "pg", tag: "Bilangan · Level 2", fig: figPola, q: "Kaleng susu disusun di rak dapur membentuk pola seperti gambar. Banyak kaleng pada pola ke-6 adalah ….",
      opts: ["15", "21", "28", "36"], ans: 1,
      why: "Banyak kaleng: 1, 3, 6, 10, … Selisihnya bertambah: +2, +3, +4, lalu +5, +6.\nPola 5 = 10 + 5 = 15; pola 6 = 15 + 6 = 21.\nAtau: pola ke-6 = 1 + 2 + 3 + 4 + 5 + 6 = 21.\n**Trik:** setiap pola menambah satu baris berisi kaleng sebanyak nomor polanya." },
    { t: "pg", tag: "Data · Level 2", fig: figPikto, q: "Banyak pisang yang diberikan kepada satwa dari Senin sampai Kamis seluruhnya adalah … kg.",
      opts: ["110", "100", "11", "120"], ans: 0,
      why: "Lambang: 3 + 2 1/2 + 4 + 1 1/2 = 11 lambang. 11 × 10 kg = 110 kg.\n100 kg jika setengah lambang tidak dihitung; 120 kg jika setengah lambang dihitung penuh; 11 lupa dikali 10.\n**Trik:** baca keterangan nilai satu lambang; setengah lambang = setengah nilainya." },
  ],
};
