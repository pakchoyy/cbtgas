import type { Paket } from "../latihan-core";

// ---- Gambar SVG (stroke/fill currentColor agar ikut mode gelap) ----
const drop = (cx: number, cy: number) => `<path d="M${cx} ${cy - 10} C${cx + 7} ${cy} ${cx + 7} ${cy + 8} ${cx} ${cy + 8} C${cx - 7} ${cy + 8} ${cx - 7} ${cy} ${cx} ${cy - 10}Z" fill="#2563EB"/>`;

const posterCuci = (() => {
  const steps: Array<[string, string, (x: number, y: number) => string]> = [
    ["Basahi tangan", "dengan air", (x, y) => drop(x - 14, y) + drop(x, y - 6) + drop(x + 14, y)],
    ["Tuang sabun", "ke telapak", (x, y) => `<rect x="${x - 18}" y="${y - 6}" width="36" height="18" rx="5" fill="#F472B6"/><circle cx="${x - 8}" cy="${y - 14}" r="5" fill="none" stroke="currentColor"/><circle cx="${x + 6}" cy="${y - 18}" r="4" fill="none" stroke="currentColor"/><circle cx="${x + 16}" cy="${y - 11}" r="3" fill="none" stroke="currentColor"/>`],
    ["Gosok kedua", "telapak tangan", (x, y) => `<ellipse cx="${x - 9}" cy="${y}" rx="12" ry="18" fill="#F59E0B" fill-opacity=".75"/><ellipse cx="${x + 9}" cy="${y}" rx="12" ry="18" fill="#F59E0B" fill-opacity=".45" stroke="currentColor"/>`],
    ["Gosok sela-sela", "jari dan kuku", (x, y) => [-15, -5, 5, 15].map((d, i) => `<rect x="${x + d - 4}" y="${y - 16 + Math.abs(i - 1.5) * 3}" width="8" height="${30 - Math.abs(i - 1.5) * 3}" rx="4" fill="#F59E0B" fill-opacity=".7" stroke="currentColor" stroke-width=".8"/>`).join("")],
    ["Bilas dengan", "air mengalir", (x, y) => `<path d="M${x - 22} ${y - 18} H${x + 6} V${y - 6}" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>` + drop(x + 6, y + 6) + drop(x + 6, y + 20)],
    ["Keringkan dengan", "lap bersih", (x, y) => `<rect x="${x - 20}" y="${y - 16}" width="40" height="32" rx="3" fill="#10B981"/><line x1="${x - 20}" x2="${x + 20}" y1="${y + 8}" y2="${y + 8}" stroke="#fff" stroke-width="2"/><line x1="${x - 20}" x2="${x + 20}" y1="${y + 12}" y2="${y + 12}" stroke="#fff" stroke-width="2"/>`],
  ];
  let g = `<text x="170" y="22" text-anchor="middle" font-size="15" font-weight="700" fill="currentColor">AYO CUCI TANGAN PAKAI SABUN!</text>`;
  steps.forEach(([l1, l2, icon], i) => {
    const x = 8 + (i % 3) * 112, y = 34 + Math.floor(i / 3) * 110;
    g += `<rect x="${x}" y="${y}" width="104" height="102" rx="10" fill="#93C5FD" fill-opacity=".3" stroke="currentColor" stroke-opacity=".5"/>`;
    g += `<circle cx="${x + 15}" cy="${y + 15}" r="10" fill="#2563EB"/><text x="${x + 15}" y="${y + 19}" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">${i + 1}</text>`;
    g += icon(x + 52, y + 44);
    g += `<text x="${x + 52}" y="${y + 80}" text-anchor="middle" font-size="11" fill="currentColor">${l1}</text><text x="${x + 52}" y="${y + 94}" text-anchor="middle" font-size="11" fill="currentColor">${l2}</text>`;
  });
  g += `<rect x="8" y="258" width="328" height="26" rx="8" fill="#F59E0B"/><text x="172" y="276" text-anchor="middle" font-size="12" font-weight="700" fill="#111">Gosok tangan minimal 20 detik!</text>`;
  return `<figure class="lt-fig"><figcaption>Poster · Ayo Cuci Tangan Pakai Sabun</figcaption><svg viewBox="0 0 344 290" role="img" aria-label="Poster enam langkah cuci tangan: 1 basahi tangan dengan air, 2 tuang sabun ke telapak, 3 gosok kedua telapak tangan, 4 gosok sela-sela jari dan kuku, 5 bilas dengan air mengalir, 6 keringkan dengan lap bersih. Gosok tangan minimal 20 detik.">${g}</svg></figure>`;
})();

const tabelLiterasi = (() => {
  const rows = [
    ["Selasa, 9 Juni", "Lomba membaca puisi", "Aula"],
    ["Rabu, 10 Juni", "Lomba bercerita", "Perpustakaan"],
    ["Rabu, 10 Juni", "Lomba menulis surat", "Ruang kelas 5"],
    ["Kamis, 11 Juni", "Pameran karya siswa", "Halaman sekolah"],
  ];
  const cx = [6, 108, 240], W = 340;
  let g = `<rect x="2" y="2" width="${W - 4}" height="28" fill="#2563EB"/>`;
  ["Hari, Tanggal", "Kegiatan", "Tempat"].forEach((h, i) => (g += `<text x="${cx[i]}" y="20" font-size="12" font-weight="700" fill="#fff">${h}</text>`));
  rows.forEach((r, j) => {
    const y = 30 + j * 30;
    if (j % 2) g += `<rect x="2" y="${y}" width="${W - 4}" height="30" fill="#93C5FD" fill-opacity=".25"/>`;
    r.forEach((c, i) => (g += `<text x="${cx[i]}" y="${y + 19}" font-size="11.5" fill="currentColor">${c}</text>`));
  });
  g += `<rect x="2" y="2" width="${W - 4}" height="148" fill="none" stroke="currentColor" stroke-opacity=".6"/>`;
  g += [102, 234].map((x) => `<line x1="${x}" x2="${x}" y1="2" y2="150" stroke="currentColor" stroke-opacity=".4"/>`).join("");
  return `<figure class="lt-fig"><figcaption>Tabel · Jadwal Pekan Literasi 2026</figcaption><svg viewBox="0 0 ${W} 154" role="img" aria-label="Jadwal: Selasa 9 Juni lomba membaca puisi di aula; Rabu 10 Juni lomba bercerita di perpustakaan; Rabu 10 Juni lomba menulis surat di ruang kelas 5; Kamis 11 Juni pameran karya siswa di halaman sekolah.">${g}</svg></figure>`;
})();

const baganKompos = (() => {
  const box = ["Potong sampah kecil-kecil", "Masukkan ke ember berlubang", "Tabur tanah, siram sedikit air", "Tutup ember, aduk setiap hari", "± 1 bulan: kompos siap dipakai"];
  let g = `<defs><marker id="bk-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs>`;
  box.forEach((t, i) => {
    const y = 6 + i * 56;
    g += `<rect x="40" y="${y}" width="270" height="38" rx="8" fill="${i === 4 ? "#10B981" : "#93C5FD"}" fill-opacity="${i === 4 ? ".35" : ".35"}" stroke="currentColor" stroke-opacity=".6"/>`;
    g += `<circle cx="60" cy="${y + 19}" r="11" fill="#2563EB"/><text x="60" y="${y + 23}" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">${i + 1}</text>`;
    g += `<text x="80" y="${y + 24}" font-size="12.5" fill="currentColor">${t}</text>`;
    if (i < 4) g += `<line x1="175" x2="175" y1="${y + 39}" y2="${y + 54}" stroke="currentColor" stroke-width="1.5" marker-end="url(#bk-ar)"/>`;
  });
  return `<figure class="lt-fig"><figcaption>Bagan · Langkah Membuat Kompos (buatan Dimas)</figcaption><svg viewBox="0 0 350 286" role="img" aria-label="Bagan lima kotak: 1 potong sampah kecil-kecil, 2 masukkan ke ember berlubang, 3 tabur tanah siram sedikit air, 4 tutup ember aduk setiap hari, 5 kira-kira 1 bulan kompos siap dipakai.">${g}</svg></figure>`;
})();

const gambarBenda = `<figure class="lt-fig"><figcaption>Gambar A–D</figcaption><svg viewBox="0 0 340 132" role="img" aria-label="Empat gambar benda: A payung terbuka, B ember bergagang, C sapu ijuk bertangkai panjang, D bola lampu.">
<path d="M12 52 Q42 8 72 52 Z" fill="#2563EB"/><line x1="42" y1="52" x2="42" y2="96" stroke="currentColor" stroke-width="3"/><path d="M42 96 q0 9 -7 9 q-6 0 -6 -6" fill="none" stroke="currentColor" stroke-width="3"/>
<path d="M104 46 L150 46 L143 102 L111 102 Z" fill="#10B981"/><path d="M104 46 Q127 14 150 46" fill="none" stroke="currentColor" stroke-width="2"/>
<line x1="212" y1="8" x2="212" y2="72" stroke="#F59E0B" stroke-width="5" stroke-linecap="round"/><rect x="200" y="70" width="24" height="7" fill="currentColor"/><path d="M198 77 L226 77 L240 106 L184 106 Z" fill="#F59E0B" fill-opacity=".7"/><path d="M196 80 L190 105 M205 80 L202 105 M212 80 L212 105 M219 80 L222 105 M228 80 L234 105" stroke="currentColor" stroke-width=".8"/>
<circle cx="297" cy="46" r="24" fill="#F59E0B" fill-opacity=".45" stroke="currentColor"/><rect x="287" y="68" width="20" height="20" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M287 75 H307 M287 81 H307" stroke="currentColor"/>
<g font-size="13" font-weight="700" fill="currentColor" text-anchor="middle"><text x="42" y="126">A</text><text x="127" y="126">B</text><text x="212" y="126">C</text><text x="297" y="126">D</text></g>
</svg></figure>`;

const SI: [string, string] = ["Sesuai", "Tidak Sesuai"];

export const P: Paket = {
  id: "bahasa-indonesia-1",
  title: "TKA SD · Bahasa Indonesia · Paket 1",
  sub: "Cerita, teks informasi, puisi, poster, bagan & tabel",
  minutes: 75,
  stims: {
    kompos: `<p class="lt-tt">Teks 1 · Membuat Kompos dari Sampah Dapur</p>
<p>(1) Sampah dapur seperti kulit buah dan sisa sayur dapat diolah menjadi pupuk kompos. Kompos membuat tanah menjadi gembur sehingga tanaman tumbuh subur.</p>
<p>(2) Cara membuatnya mudah. Pertama, sampah dipotong kecil-kecil. Kedua, sampah dimasukkan ke dalam ember yang dasarnya berlubang. Setelah itu, sampah ditaburi tanah dan disiram sedikit air. Terakhir, ember ditutup dan isinya diaduk setiap tiga hari.</p>
<p>(3) Setelah kira-kira satu bulan, sampah berubah menjadi kompos berwarna cokelat kehitaman dan tidak berbau. Kompos itu siap dipakai untuk memupuk tanaman.</p>`,
    raka: `<p class="lt-tt">Teks 2 · Pot Cabai Raka</p>
<p>(1) Raka kesal. Tanaman cabai di pot depan rumahnya layu lagi. Sudah dua kali ia menanam, dua kali pula tanamannya mati. "Aku memang tidak berbakat berkebun," gerutunya sambil menendang kerikil.</p>
<p>(2) Kakek yang melihatnya tersenyum. "Kakek dulu juga sering gagal, sebelum tetangga menjuluki Kakek bertangan dingin," katanya. "Coba periksa potnya." Raka memeriksa. Ternyata dasar pot itu tidak berlubang, sehingga air menggenang dan akar cabai membusuk.</p>
<p>(3) Esok harinya, Raka melubangi dasar pot yang baru dan menanam bibit cabai lagi. Ia menyiramnya secukupnya setiap sore. Tiga minggu kemudian, daun-daun cabai tumbuh hijau segar. Raka tersenyum lebar. "Ternyata aku hanya perlu belajar dari kesalahan," katanya.</p>`,
    benda: `<p class="lt-tt">Teks 3 · Teka-teki Benda</p>
<p>Tubuhku bulat dan pipih, biasa menempel di dinding. Siang dan malam aku berdetak pelan, tik… tik… tik…. Dua jarumku, yang panjang dan yang pendek, berputar menunjuk angka-angka di wajahku. Tugasku memberi tahu kapan waktunya belajar, makan, dan tidur.</p>`,
    cuci: `<p class="lt-tt">Teks 4 · Tangan Bersih, Tubuh Sehat</p>
<p>(1) Setiap hari tangan kita menyentuh banyak benda, seperti gagang pintu, uang, dan mainan. Benda-benda itu dapat ditempeli kuman yang tidak terlihat oleh mata. Jika kita makan dengan tangan kotor, kuman dapat masuk ke tubuh dan menyebabkan penyakit, misalnya diare.</p>
<p>(2) Cara paling mudah untuk mencegahnya adalah mencuci tangan dengan sabun dan air mengalir. Air saja tidak cukup karena sabun membantu melepaskan kotoran dan kuman dari kulit. Gosoklah tangan setidaknya selama 20 detik, kira-kira sepanjang menyanyikan lagu "Selamat Ulang Tahun" dua kali.</p>
<p>(3) Biasakan mencuci tangan sebelum makan, setelah dari toilet, setelah bermain di luar, dan setelah batuk atau bersin. Kebiasaan kecil ini dapat melindungi diri kita dan orang-orang di sekitar kita.</p>
${posterCuci}`,
    puisi: `<p class="lt-tt">Teks 5 · Puisi: Pagi Sehabis Hujan</p>
<p>Semalam langit menangis panjang,<br>atap seng berdendang tak henti,<br>daun-daun menunduk basah,<br>jalan setapak penuh genangan.</p>
<p>Kini matahari mengintip malu<br>di balik awan yang mulai biru,<br>burung-burung bernyanyi merdu<br>menyapa aku yang hendak ke sekolah.</p>
<p>Terima kasih, hujan dan mentari,<br>kalian bergantian datang menemani,<br>membuat bumi subur berseri,<br>aku pun bersyukur setiap hari.</p>`,
    literasi: `<p class="lt-tt">Teks 6 · Pengumuman Pekan Literasi</p>
<p>Dalam rangka Pekan Literasi, SD Harapan Jaya mengadakan berbagai lomba pada 9–11 Juni 2026. Lomba membaca puisi diadakan hari Selasa di aula. Lomba bercerita diadakan hari Rabu di perpustakaan. Pada hari yang sama, ada lomba menulis surat di ruang kelas 6. Puncak acara, yaitu pameran karya siswa, diadakan hari Kamis di halaman sekolah. Pendaftaran paling lambat hari Senin, 8 Juni 2026, kepada wali kelas masing-masing.</p>
${tabelLiterasi}`,
  },
  qs: [
    // ---- Teks 1: Kompos ----
    { t: "pg", tag: "A.3 Bagan · PG", stim: "kompos", q: "Bagan langkah membuat kompos yang sesuai dengan paragraf (2) Teks 1 adalah ….",
      opts: ["memotong sampah → memasukkan ke ember → menabur tanah dan menyiram → menutup dan mengaduk", "memasukkan ke ember → memotong sampah → menabur tanah dan menyiram → menutup dan mengaduk", "memotong sampah → menabur tanah dan menyiram → memasukkan ke ember → menutup dan mengaduk", "menutup dan mengaduk → memotong sampah → memasukkan ke ember → menabur tanah dan menyiram"], ans: 0,
      why: "Lingkari kata penanda urutan: pertama (memotong), kedua (memasukkan ke ember), setelah itu (menabur tanah dan menyiram), terakhir (menutup dan mengaduk). Pilihan lain urutannya tertukar.\n**Trik:** urutan kotak yang tertukar sedikit saja tetap salah." },
    { t: "pg", tag: "A.4 Informasi tersurat · PG", stim: "kompos", q: "Berapa lama sampah berubah menjadi kompos?", opts: ["tiga hari", "satu minggu", "kira-kira satu bulan", "tiga bulan"], ans: 2,
      why: "Paragraf (3) menulis langsung: \"Setelah kira-kira satu bulan, sampah berubah menjadi kompos.\" \"Tiga hari\" adalah jadwal mengaduk, bukan lama pembuatan (pengecoh).\n**Trik:** ambil kata kunci pertanyaan, lalu pindai teks untuk menemukan kalimatnya." },
    { t: "mcma", tag: "A.1 Kosakata · MCMA", stim: "kompos", q: "Pilih **semua** kata yang merupakan istilah bidang pertanian!", opts: ["kompos", "pupuk", "imunisasi", "laba"], ans: [0, 1],
      why: "Kompos dan pupuk adalah istilah pertanian. Imunisasi termasuk bidang kesehatan, laba termasuk bidang ekonomi.\n**Trik:** kata yang beda kelompok biasanya pengecoh." },
    { t: "kat", tag: "C.2 Kesesuaian informasi · Kategori", stim: "kompos", labels: SI, q: "Tentukan Sesuai atau Tidak Sesuai setiap pernyataan dengan isi Teks 1!",
      stmts: ["Kompos dapat dibuat dari sisa sayur dan kulit buah.", "Isi ember diaduk setiap hari.", "Kompos yang sudah jadi berbau busuk.", "Kompos membuat tanah menjadi gembur."], ans: [0, 1, 1, 0],
      why: "Pernyataan 1 dan 4 tertulis di paragraf (1): sesuai. Isi ember diaduk setiap tiga hari, bukan setiap hari: tidak sesuai. Kompos jadi \"tidak berbau\": tidak sesuai.\n**Trik:** satu kata yang berbeda (setiap hari ≠ setiap tiga hari) sudah membuat pernyataan tidak sesuai." },
    { t: "pg", tag: "C.2 Kesesuaian teks dan bagan · PG", stim: "kompos", fig: baganKompos, q: "Dimas membuat bagan di atas dari Teks 1. Kotak yang isinya **tidak sesuai** dengan Teks 1 adalah kotak ….",
      opts: ["1", "2", "3", "4"], ans: 3,
      why: "Cocokkan setiap kotak dengan paragraf (2): kotak 1 (dipotong kecil-kecil), kotak 2 (ember berlubang), dan kotak 3 (ditaburi tanah, disiram sedikit air) sesuai. Kotak 4 menulis \"aduk setiap hari\", padahal teks menyebut \"diaduk setiap tiga hari\". Kotak 5 (kira-kira satu bulan) juga sesuai dengan paragraf (3).\n**Trik:** beri tanda ✓/✗ pada setiap kotak; perhatikan angka dan kata keterangan waktu." },
    // ---- Teks 2: Raka ----
    { t: "pg", tag: "A.4 Informasi tersurat · PG", stim: "raka", q: "Mengapa tanaman cabai Raka layu dan mati?", opts: ["Raka lupa menyiramnya setiap sore.", "Pot cabai terkena tendangan kerikil.", "Bibit cabai yang ditanam Raka sudah tua.", "Dasar pot tidak berlubang sehingga air menggenang dan akarnya membusuk."], ans: 3,
      why: "Paragraf (2): \"dasar pot itu tidak berlubang, sehingga air menggenang dan akar cabai membusuk.\" Pilihan lain tidak tertulis di teks.\n**Trik:** jawaban \"mengapa\" dicari dari kata penanda sebab-akibat seperti sehingga, karena." },
    { t: "pg", tag: "B.3 Makna ungkapan · PG", stim: "raka", q: "Makna ungkapan **bertangan dingin** pada paragraf (2) adalah ….", opts: ["tangannya selalu terasa dingin", "pandai merawat tanaman sehingga tumbuh subur", "tidak mau membantu orang lain", "suka bekerja pada malam hari"], ans: 1,
      why: "Kakek dijuluki bertangan dingin setelah berhasil berkebun. Ungkapan ini berarti orang yang pandai merawat tanaman sehingga tumbuh subur, bukan makna sebenarnya (tangan dingin).\n**Trik:** ungkapan tidak dimaknai kata per kata; lihat konteks kalimat di sekitarnya." },
    { t: "mcma", tag: "B.1 Watak tokoh · MCMA", stim: "raka", q: "Pilih **semua** watak Kakek yang tergambar dalam teks!", opts: ["sabar", "bijaksana", "pemarah", "sombong"], ans: [0, 1],
      why: "Kakek tersenyum melihat Raka kesal (sabar) dan memberi petunjuk agar Raka memeriksa pot sendiri (bijaksana). Kakek tidak marah, dan ia mengaku dulu sering gagal (rendah hati, bukan sombong).\n**Trik:** watak harus punya bukti berupa ucapan atau tindakan tokoh di teks." },
    { t: "pg", tag: "B.2 Perubahan karakter · PG", stim: "raka", q: "Perubahan sikap Raka dari awal sampai akhir cerita adalah ….", opts: ["dari sabar menjadi pemarah", "dari rajin menjadi malas berkebun", "dari mudah putus asa menjadi mau belajar dari kesalahan", "dari senang menjadi sedih"], ans: 2,
      why: "Awalnya Raka kesal dan berkata \"tidak berbakat berkebun\" (putus asa). Di akhir, ia memperbaiki pot dan berkata \"aku hanya perlu belajar dari kesalahan\".\n**Trik:** bandingkan sikap tokoh di paragraf pertama dengan paragraf terakhir." },
    { t: "pg", tag: "B.1 Amanat · PG", stim: "raka", q: "Amanat yang terkandung dalam Teks 2 adalah ….", opts: ["Rajinlah menanam cabai di pot.", "Hormatilah kakek dan nenek.", "Jangan menendang kerikil sembarangan.", "Jangan mudah menyerah, belajarlah dari kesalahan."], ans: 3,
      why: "Inti cerita: Raka gagal, menemukan penyebabnya, lalu berhasil. Kalimat penutupnya menegaskan pesan untuk belajar dari kesalahan.\n**Trik:** amanat berlaku untuk banyak orang, bukan hanya kejadian kecil di cerita." },
    { t: "pg", tag: "C.1 Relevansi · PG", stim: "raka", q: "Peristiwa Raka dalam Teks 2 relevan dengan kehidupan sehari-hari, yaitu ….", opts: ["Seorang siswa memperbaiki cara belajarnya setelah nilainya kurang, lalu nilainya membaik.", "Seorang anak membeli cabai di pasar bersama kakeknya.", "Seorang petani memanen cabai di sawah.", "Seorang anak menendang bola di halaman rumah."], ans: 0,
      why: "Inti peristiwa Raka: gagal, mencari penyebab, lalu memperbaiki diri. Pilihan A punya sikap yang sama. Pilihan lain hanya memakai benda atau tempat yang mirip (cabai, kakek) tanpa sikap yang sama.\n**Trik:** benda atau tempat yang sama belum tentu relevan; cari sikap atau nilai yang sama." },
    { t: "kat", tag: "C.3 Respons emosional · Kategori", stim: "raka", labels: SI, q: "Tentukan Sesuai atau Tidak Sesuai setiap respons pembaca terhadap Teks 2!",
      stmts: ["Pembaca ikut kesal pada paragraf (1) karena tanaman Raka layu lagi.", "Pembaca merasa takut pada paragraf (2) karena Kakek memarahi Raka.", "Pembaca ikut lega pada paragraf (3) karena cabai Raka tumbuh segar."], ans: [0, 1, 0],
      why: "Paragraf (1) memuat kata kesal dan gerutu: respons kesal sesuai. Di paragraf (2) Kakek tersenyum, tidak marah: tidak sesuai. Paragraf (3) ditutup Raka tersenyum lebar karena berhasil: lega sesuai.\n**Trik:** respons harus beralasan; cari kata suasana di paragraf yang ditanyakan." },
    { t: "pg", tag: "A.3 Ikhtisar · PG", stim: "raka", q: "Ikhtisar yang tepat untuk Teks 2 adalah ….", opts: ["Raka membeli pupuk mahal sehingga cabainya tumbuh subur.", "Raka gagal menanam cabai karena dasar pot tidak berlubang, lalu memperbaikinya dan berhasil.", "Kakek menanam cabai untuk Raka karena Raka tidak berbakat berkebun.", "Raka berhenti berkebun karena tanamannya selalu mati."], ans: 1,
      why: "Ikhtisar memuat pokok isi tanpa menambah informasi. A menambah informasi (pupuk mahal), C dan D bertentangan dengan isi teks.\n**Trik:** ikhtisar tidak boleh menambah hal yang tidak ada di teks." },
    // ---- Teks 3 dan gambar benda ----
    { t: "pg", tag: "A.2 Identifikasi objek · PG", stim: "benda", q: "Benda yang digambarkan dalam Teks 3 adalah ….", opts: ["kompas", "timbangan", "jam dinding", "kalender"], ans: 2,
      why: "Ciri kunci: menempel di dinding, berdetak, dua jarum panjang dan pendek menunjuk angka, memberi tahu waktu. Kompas juga berjarum, tetapi tidak berdetak dan menunjuk arah.\n**Trik:** ciri fungsi dan bunyi paling menentukan; satu ciri tidak cocok berarti coret pilihan itu." },
    { t: "kat", tag: "A.2 Identifikasi objek · Kategori", stim: "benda", labels: SI, q: "Tentukan Sesuai atau Tidak Sesuai setiap pernyataan dengan Teks 3!",
      stmts: ["Kata \"berdetak\" menunjukkan bunyi benda itu.", "Benda itu berbentuk kotak.", "Fungsi benda itu menunjukkan arah mata angin."], ans: [0, 1, 1],
      why: "\"Berdetak … tik… tik…\" adalah bunyi: sesuai. Teks menyebut \"bulat dan pipih\", bukan kotak: tidak sesuai. Fungsinya memberi tahu waktu, bukan arah: tidak sesuai.\n**Trik:** cocokkan setiap pernyataan dengan kata ciri di teks." },
    { t: "pg", tag: "A.2 Identifikasi objek · PG", fig: gambarBenda,
      q: "Bacalah teka-teki berikut.\n\"Tubuhku ramping dan panjang. Kakiku berupa ikatan ijuk yang rapat. Setiap pagi aku menari di lantai, menggiring debu dan daun kering ke pengki. Setelah bekerja, aku bersandar di sudut ruangan.\"\nGambar yang sesuai dengan teka-teki itu adalah ….",
      opts: ["gambar A", "gambar B", "gambar C", "gambar D"], ans: 2,
      why: "Ciri kunci: kaki dari ikatan ijuk, \"menari di lantai\" (gerak menyapu), dan menggiring debu ke pengki (fungsi membersihkan). Itu sapu, yaitu gambar C. Payung (A) juga bertangkai panjang, tetapi tidak berijuk dan fungsinya melindungi dari hujan.\n**Trik:** ciri fungsi dan gerak paling menentukan; \"menari di lantai\" adalah personifikasi gerakan menyapu." },
    // ---- Teks 4: Cuci tangan + poster ----
    { t: "pg", tag: "A.4 Informasi tersurat · PG", stim: "cuci", q: "Menurut Teks 4, mengapa mencuci tangan tidak cukup hanya dengan air?",
      opts: ["Sabun membantu melepaskan kotoran dan kuman dari kulit.", "Air membuat tangan cepat kering.", "Air mengalir sulit didapat di sekolah.", "Sabun membuat tangan berbau harum."], ans: 0,
      why: "Paragraf (2) menulis: \"Air saja tidak cukup karena sabun membantu melepaskan kotoran dan kuman dari kulit.\" Pilihan D masuk akal, tetapi tidak tertulis di teks.\n**Trik:** \"masuk akal\" tetapi tidak tertulis = pengecoh." },
    { t: "pg", tag: "B.1 Ide pokok · PG", stim: "cuci", q: "Ide pokok paragraf (1) Teks 4 adalah ….",
      opts: ["Tangan menyentuh gagang pintu setiap hari.", "Tangan yang kotor dapat membawa kuman penyebab penyakit ke dalam tubuh.", "Cara mencuci tangan dengan sabun dan air mengalir.", "Diare adalah penyakit yang paling berbahaya."], ans: 1,
      why: "Semua kalimat paragraf (1) membahas tangan yang menyentuh benda berkuman sehingga kuman bisa masuk ke tubuh dan menimbulkan penyakit. A terlalu sempit (hanya rincian), C adalah isi paragraf (2), dan D tidak tertulis (diare hanya contoh).\n**Trik:** ide pokok = hal yang dibahas oleh semua kalimat; terlalu sempit atau dari paragraf lain = salah." },
    { t: "mcma", tag: "A.1 Istilah bidang · MCMA", stim: "cuci", q: "Pilih **semua** kata yang termasuk istilah bidang kesehatan!", opts: ["kuman", "diare", "gol", "irigasi", "imunisasi"], ans: [0, 1, 4],
      why: "Kuman, diare, dan imunisasi berkaitan dengan kesehatan. Gol termasuk istilah olahraga, sedangkan irigasi termasuk istilah pertanian.\n**Trik:** kelompokkan setiap kata ke bidangnya; yang beda bidang adalah pengecoh." },
    { t: "mcma", tag: "A.4 Informasi tersurat · MCMA", stim: "cuci", q: "Menurut paragraf (3) Teks 4, kapan saja kita perlu mencuci tangan? Pilih **semua** jawaban yang benar!",
      opts: ["sebelum makan", "setelah dari toilet", "sebelum tidur", "setelah batuk atau bersin", "setelah membaca buku"], ans: [0, 1, 3],
      why: "Paragraf (3) menyebut: sebelum makan, setelah dari toilet, setelah bermain di luar, dan setelah batuk atau bersin. \"Sebelum tidur\" dan \"setelah membaca buku\" tidak disebut.\n**Trik:** pindai daftar di teks, lalu centang hanya yang benar-benar tertulis." },
    { t: "kat", tag: "C.2 Kesesuaian teks dan poster · Kategori", stim: "cuci", labels: SI, q: "Bandingkan Teks 4 dengan poster. Tentukan Sesuai atau Tidak Sesuai setiap pernyataan!",
      stmts: ["Teks dan poster sama-sama menyebutkan penggunaan sabun.", "Lama menggosok tangan pada poster sama dengan pada teks.", "Poster menunjukkan bahwa tangan cukup dibasahi air tanpa sabun.", "Poster menjelaskan kapan saja kita harus mencuci tangan."], ans: [0, 0, 1, 1],
      why: "Sabun ada di teks (paragraf 2) dan di poster (langkah 2): sesuai. Poster menulis \"minimal 20 detik\", teks \"setidaknya 20 detik\": sesuai. Poster justru memakai sabun pada langkah 2: tidak sesuai. Waktu mencuci tangan hanya dijelaskan di teks paragraf (3), tidak di poster: tidak sesuai.\n**Trik:** cocokkan angka dan langkah di gambar dengan kalimat di teks; informasi yang hanya ada di salah satu = tidak sesuai." },
    { t: "pg", tag: "A.3 Bagan · PG", stim: "cuci", q: "Berdasarkan poster, langkah yang dilakukan **tepat sebelum** mengeringkan tangan adalah ….",
      opts: ["menggosok sela-sela jari dan kuku", "membilas dengan air mengalir", "menuang sabun ke telapak", "membasahi tangan dengan air"], ans: 1,
      why: "Mengeringkan tangan adalah langkah 6. Langkah tepat sebelumnya adalah langkah 5: membilas dengan air mengalir. Menggosok sela jari adalah langkah 4, bukan tepat sebelum mengeringkan.\n**Trik:** temukan nomor langkah yang ditanyakan, lalu lihat satu nomor sebelumnya." },
    // ---- Teks 5: Puisi ----
    { t: "pg", tag: "B.3 Makna ungkapan · PG", stim: "puisi", q: "Makna larik **Semalam langit menangis panjang** dalam puisi adalah ….",
      opts: ["Langit berwarna gelap sepanjang malam.", "Ada orang yang menangis semalaman.", "Hujan turun lama sepanjang malam.", "Petir menyambar berkali-kali."], ans: 2,
      why: "\"Langit menangis\" adalah kiasan: air mata langit = hujan. Larik berikutnya mendukung: atap seng berbunyi, daun basah, jalan penuh genangan. Pilihan B memaknai kata per kata.\n**Trik:** jangan artikan kiasan kata per kata; ganti dengan maknanya lalu baca ulang lariknya." },
    { t: "pg", tag: "B.2 Perubahan latar · PG", stim: "puisi", q: "Perubahan latar dari bait pertama ke bait kedua puisi adalah ….",
      opts: ["dari malam yang hujan menjadi pagi yang mulai cerah", "dari pagi yang cerah menjadi malam yang hujan", "dari siang yang panas menjadi sore yang mendung", "dari pagi yang hujan menjadi pagi yang tetap hujan"], ans: 0,
      why: "Bait 1 diawali \"Semalam\" dan menggambarkan hujan. Bait 2 diawali \"Kini\": matahari mengintip, awan mulai biru, burung bernyanyi, dan aku hendak ke sekolah (pagi). Pilihan B arahnya terbalik.\n**Trik:** cari penanda waktu seperti semalam, kini, dulu; arah perubahan terbalik = salah." },
    { t: "pg", tag: "B.1 Amanat · PG", stim: "puisi", q: "Amanat puisi \"Pagi Sehabis Hujan\" adalah ….",
      opts: ["Janganlah bermain di bawah hujan.", "Berangkatlah ke sekolah pagi-pagi.", "Rawatlah burung peliharaan dengan baik.", "Bersyukurlah atas hujan dan panas matahari yang menyuburkan bumi."], ans: 3,
      why: "Bait terakhir menegaskan pesan: \"Terima kasih, hujan dan mentari … membuat bumi subur berseri, aku pun bersyukur setiap hari.\" Pilihan lain tidak dibahas puisi atau hanya rincian kecil.\n**Trik:** amanat puisi sering ada di bait terakhir." },
    { t: "mcma", tag: "C.3 Respons emosional · MCMA", stim: "puisi", q: "Pilih **semua** respons pembaca yang sesuai dan beralasan terhadap **bait kedua** puisi!",
      opts: ["Gembira, karena matahari mulai muncul dan burung bernyanyi merdu.", "Takut, karena petir menyambar di balik awan.", "Bersemangat berangkat sekolah, karena pagi disambut kicau burung.", "Sedih, karena jalan setapak penuh genangan."], ans: [0, 2],
      why: "Bait kedua bersuasana cerah: matahari mengintip, awan mulai biru, burung bernyanyi menyapa aku yang hendak ke sekolah. Maka gembira (A) dan bersemangat (C) beralasan. Petir tidak ada di puisi (B). Genangan ada di bait pertama, bukan bait kedua (D).\n**Trik:** tentukan bait yang ditanyakan, lalu cari kata suasana di bait itu saja." },
    { t: "kat", tag: "C.1 Relevansi · Kategori", stim: "puisi", labels: SI, q: "Tentukan Sesuai atau Tidak Sesuai: apakah setiap peristiwa berikut relevan dengan pesan puisi?",
      stmts: ["Dina berterima kasih karena hujan membuat tanaman di kebunnya kembali segar.", "Bayu selalu menggerutu setiap hujan turun karena tidak bisa bermain di luar.", "Sari menampung air hujan untuk menyiram tanaman dan bersyukur airnya tidak terbuang."], ans: [0, 1, 0],
      why: "Pesan puisi: bersyukur atas hujan dan matahari yang menyuburkan bumi. Dina dan Sari menunjukkan sikap bersyukur atas hujan: sesuai. Bayu justru menggerutu, sikapnya berlawanan: tidak sesuai.\n**Trik:** relevan berarti punya sikap atau nilai yang sama, meskipun tokoh dan tempatnya berbeda." },
    // ---- Teks 6: Pengumuman + tabel ----
    { t: "pg", tag: "A.4 Informasi tersurat · PG", stim: "literasi", q: "Kepada siapa siswa mendaftar lomba Pekan Literasi?",
      opts: ["kepala sekolah", "wali kelas masing-masing", "petugas perpustakaan", "panitia di aula"], ans: 1,
      why: "Kalimat terakhir pengumuman: \"Pendaftaran paling lambat hari Senin, 8 Juni 2026, kepada wali kelas masing-masing.\"\n**Trik:** kata kunci \"mendaftar\" → cari kalimat yang memuat kata \"pendaftaran\"." },
    { t: "mcma", tag: "A.3 Tabel · MCMA", stim: "literasi", q: "Berdasarkan tabel, pilih **semua** kegiatan yang diadakan pada hari Rabu, 10 Juni 2026!",
      opts: ["lomba membaca puisi", "lomba bercerita", "lomba menulis surat", "pameran karya siswa"], ans: [1, 2],
      why: "Pada tabel ada dua baris bertanggal Rabu, 10 Juni: lomba bercerita dan lomba menulis surat. Lomba membaca puisi hari Selasa, pameran hari Kamis.\n**Trik:** telusuri kolom \"Hari, Tanggal\" baris demi baris; satu hari bisa punya lebih dari satu kegiatan." },
    { t: "kat", tag: "C.2 Kesesuaian teks dan tabel · Kategori", stim: "literasi", labels: SI, q: "Bandingkan pengumuman dengan tabel. Tentukan Sesuai atau Tidak Sesuai setiap pernyataan!",
      stmts: ["Hari lomba membaca puisi pada teks dan tabel sama.", "Tempat lomba menulis surat pada teks dan tabel sama.", "Teks dan tabel sama-sama menyebutkan pameran karya siswa diadakan hari Kamis.", "Batas waktu pendaftaran tercantum pada tabel."], ans: [0, 1, 0, 1],
      why: "Lomba membaca puisi: teks hari Selasa, tabel Selasa, 9 Juni: sesuai. Lomba menulis surat: teks di ruang kelas 6, tabel di ruang kelas 5: tidak sesuai. Pameran: keduanya hari Kamis: sesuai. Batas pendaftaran (Senin, 8 Juni) hanya ada di teks, tidak di tabel: tidak sesuai.\n**Trik:** cocokkan angka, hari, dan tempat satu per satu; beri tanda ✓/✗ langsung." },
  ],
};
