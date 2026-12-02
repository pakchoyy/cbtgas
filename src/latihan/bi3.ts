import type { Paket } from "../latihan-core";

// ---------- Gambar (SVG) ----------
const fig = (cap: string, vb: string, label: string, body: string) =>
  `<figure class="lt-fig"><figcaption>${cap}</figcaption><svg viewBox="${vb}" role="img" aria-label="${label}">${body}</svg></figure>`;

// baling-baling kincir kertas: persegi sisi s, pusat (cx, cy)
function blades(cx: number, cy: number, s: number): string {
  const h = s / 2;
  const c: Array<[number, number]> = [[cx - h, cy - h], [cx + h, cy - h], [cx + h, cy + h], [cx - h, cy + h]];
  const col = ["#2563EB", "#F59E0B", "#10B981", "#F472B6"];
  let out = "";
  for (let i = 0; i < 4; i++) {
    const [x1, y1] = c[i];
    const [x2, y2] = c[(i + 1) % 4];
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    out += `<polygon points="${cx},${cy} ${x1},${y1} ${mx},${my}" fill="${col[i]}" stroke="currentColor" stroke-width="1"/>`;
    out += `<path d="M${x1},${y1} Q${(x1 + cx) / 2 + (my - cy) / 3},${(y1 + cy) / 2 - (mx - cx) / 3} ${cx},${cy}" fill="none" stroke="currentColor" stroke-width="1"/>`;
  }
  return out + `<circle cx="${cx}" cy="${cy}" r="3" fill="currentColor"/>`;
}

function panels(): string {
  let s = "";
  const names = ["P", "Q", "R", "S"];
  for (let i = 0; i < 4; i++) {
    const x0 = 6 + i * 88, cx = x0 + 41, cy = 46, sq = 56, h = sq / 2;
    s += `<rect x="${x0}" y="4" width="82" height="118" rx="6" fill="none" stroke="currentColor" stroke-width="1"/>`;
    s += `<text x="${cx}" y="114" text-anchor="middle" font-size="13" font-weight="700" fill="currentColor">${names[i]}</text>`;
    const sqr = `<rect x="${cx - h}" y="${cy - h}" width="${sq}" height="${sq}" fill="#93C5FD" stroke="currentColor" stroke-width="1"/>`;
    if (i === 0) s += blades(cx, cy, sq); // P: ujung dilipat ke tengah
    if (i === 1) // Q: dua garis diagonal
      s += sqr + `<line x1="${cx - h}" y1="${cy - h}" x2="${cx + h}" y2="${cy + h}" stroke="currentColor" stroke-dasharray="4 3"/><line x1="${cx + h}" y1="${cy - h}" x2="${cx - h}" y2="${cy + h}" stroke="currentColor" stroke-dasharray="4 3"/><text x="${cx}" y="${cy + h + 14}" text-anchor="middle" font-size="11" fill="currentColor">pensil</text>`;
    if (i === 2) // R: dipasang pada sedotan
      s += `<rect x="${cx - 3}" y="40" width="6" height="56" fill="#F59E0B" stroke="currentColor" stroke-width="1"/>` + blades(cx, 38, 40);
    if (i === 3) { // S: digunting, berhenti sebelum tengah
      s += sqr;
      for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) s += `<line x1="${cx + dx * h}" y1="${cy + dy * h}" x2="${cx + dx * 8}" y2="${cy + dy * 8}" stroke="currentColor" stroke-width="2"/>`;
      s += `<circle cx="${cx}" cy="${cy}" r="2" fill="currentColor"/><text x="${cx}" y="${cy + h + 14}" text-anchor="middle" font-size="11" fill="currentColor">gunting</text>`;
    }
  }
  return s;
}

function bagan(): string {
  const box = ["1. Menggambar dua garis diagonal", "2. Menggunting garis sampai titik tengah", "3. Melipat ujung selang-seling ke tengah", "4. Menusukkan paku payung di titik tengah", "5. Menancapkan paku payung pada sedotan"];
  let s = `<defs><marker id="bi3ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="currentColor"/></marker></defs>`;
  box.forEach((t, i) => {
    const y = 6 + i * 46;
    s += `<rect x="30" y="${y}" width="300" height="34" rx="6" fill="${i % 2 ? "#FDE68A" : "#BFDBFE"}" stroke="currentColor" stroke-width="1"/>`;
    s += `<text x="180" y="${y + 21}" text-anchor="middle" font-size="12" fill="#111827">${t}</text>`;
    if (i < 4) s += `<line x1="180" y1="${y + 34}" x2="180" y2="${y + 44}" stroke="currentColor" stroke-width="1.5" marker-end="url(#bi3ar)"/>`;
  });
  return s;
}

function pompa(): string {
  const P: Array<[number, number, string]> = [[5, 5, "A"], [185, 5, "B"], [5, 135, "C"], [185, 135, "D"]];
  let s = "";
  for (const [x, y, n] of P) {
    s += `<rect x="${x}" y="${y}" width="170" height="120" rx="6" fill="none" stroke="currentColor" stroke-width="1"/>`;
    s += `<text x="${x + 10}" y="${y + 18}" font-size="13" font-weight="700" fill="currentColor">${n}</text>`;
    s += `<line x1="${x + 6}" y1="${y + 108}" x2="${x + 164}" y2="${y + 108}" stroke="currentColor"/>`;
  }
  // A: kincir angin di menara
  s += `<line x1="70" y1="113" x2="85" y2="45" stroke="currentColor" stroke-width="2"/><line x1="100" y1="113" x2="85" y2="45" stroke="currentColor" stroke-width="2"/><line x1="76" y1="85" x2="94" y2="85" stroke="currentColor"/>`;
  for (const [dx, dy] of [[0, -28], [28, 0], [0, 28], [-28, 0]]) s += `<line x1="85" y1="45" x2="${85 + dx}" y2="${45 + dy}" stroke="#2563EB" stroke-width="5"/>`;
  s += `<circle cx="85" cy="45" r="4" fill="currentColor"/>`;
  // B: pompa tangan
  s += `<rect x="255" y="45" width="22" height="68" fill="#93C5FD" stroke="currentColor"/><line x1="266" y1="50" x2="310" y2="34" stroke="currentColor" stroke-width="3"/><path d="M255,62 h-18 v10" fill="none" stroke="currentColor" stroke-width="3"/><path d="M226,90 h22 l-3,18 h-16 z" fill="#F59E0B" stroke="currentColor"/>`;
  // C: roda bambu di sungai + talang (jawaban)
  s += `<rect x="6" y="223" width="164" height="20" fill="#93C5FD"/><path d="M10,233 q8,-5 16,0 t16,0 t16,0 t16,0 t16,0 t16,0" fill="none" stroke="#2563EB"/>`;
  s += `<circle cx="70" cy="195" r="34" fill="none" stroke="currentColor" stroke-width="2"/>`;
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4, ex = 70 + 34 * Math.cos(a), ey = 195 + 34 * Math.sin(a);
    s += `<line x1="70" y1="195" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="currentColor"/><rect x="${(ex - 4).toFixed(1)}" y="${(ey - 6).toFixed(1)}" width="8" height="12" fill="#10B981" stroke="currentColor" stroke-width="0.8"/>`;
  }
  s += `<path d="M92,158 L160,170" stroke="#F59E0B" stroke-width="6"/><line x1="150" y1="170" x2="150" y2="243" stroke="currentColor"/><path d="M160,170 v8" stroke="#2563EB" stroke-width="3"/>`;
  // D: sumur timba
  s += `<rect x="240" y="210" width="60" height="33" fill="#D1D5DB" stroke="currentColor"/><line x1="245" y1="210" x2="245" y2="165" stroke="currentColor" stroke-width="2"/><line x1="295" y1="210" x2="295" y2="165" stroke="currentColor" stroke-width="2"/><line x1="240" y1="165" x2="300" y2="165" stroke="currentColor" stroke-width="3"/><circle cx="270" cy="168" r="5" fill="none" stroke="currentColor"/><line x1="270" y1="173" x2="270" y2="195" stroke="currentColor"/><path d="M262,195 h16 l-2,12 h-12 z" fill="#F59E0B" stroke="currentColor"/>`;
  return s;
}

function garisWaktu(): string {
  const ev: Array<[number, string, string]> = [[1948, "Lahir di", "Watugede"], [1979, "Mulai membuat", "pompa bambu"], [1985, "Mengairi", "10 hektare sawah"], [1990, "Menerima", "penghargaan"]];
  let s = `<line x1="16" y1="46" x2="344" y2="46" stroke="currentColor" stroke-width="2"/>`;
  ev.forEach(([th, a, b], i) => {
    const x = 50 + i * 87;
    s += `<circle cx="${x}" cy="46" r="7" fill="#2563EB" stroke="currentColor"/>`;
    s += `<text x="${x}" y="30" text-anchor="middle" font-size="13" font-weight="700" fill="currentColor">${th}</text>`;
    s += `<text x="${x}" y="74" text-anchor="middle" font-size="11" fill="currentColor">${a}</text><text x="${x}" y="89" text-anchor="middle" font-size="11" fill="currentColor">${b}</text>`;
  });
  return s;
}

function denah(): string {
  let s = `<rect x="20" y="16" width="280" height="214" fill="none" stroke="currentColor" stroke-width="2"/>`;
  s += `<rect x="150" y="226" width="20" height="8" fill="#F59E0B"/><text x="160" y="248" text-anchor="middle" font-size="11" fill="currentColor">Gerbang · Jl. Melati</text>`;
  s += `<rect x="153" y="150" width="14" height="78" fill="#D1D5DB" stroke="currentColor" stroke-width="0.5"/>`;
  for (const x of [55, 95, 225, 265]) s += `<circle cx="${x}" cy="44" r="14" fill="#10B981" stroke="currentColor" stroke-width="0.8"/>`;
  s += `<text x="160" y="48" text-anchor="middle" font-size="11" fill="currentColor">pohon trembesi</text>`;
  s += `<circle cx="160" cy="120" r="30" fill="#93C5FD" stroke="currentColor"/><text x="160" y="124" text-anchor="middle" font-size="11" fill="#111827">Kolam</text>`;
  s += `<rect x="30" y="98" width="90" height="44" rx="4" fill="#F472B6" stroke="currentColor"/><text x="75" y="124" text-anchor="middle" font-size="11" fill="#111827">Taman bermain</text>`;
  s += `<rect x="208" y="98" width="70" height="44" rx="4" fill="#FDE68A" stroke="currentColor"/><text x="243" y="124" text-anchor="middle" font-size="11" fill="#111827">Gazebo</text>`;
  s += `<rect x="200" y="172" width="88" height="40" rx="4" fill="#BFDBFE" stroke="currentColor"/><text x="244" y="196" text-anchor="middle" font-size="11" fill="#111827">Perpustakaan</text>`;
  s += `<line x1="335" y1="70" x2="335" y2="30" stroke="currentColor" stroke-width="2"/><path d="M329,38 L335,26 L341,38 z" fill="currentColor"/><text x="335" y="86" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">U</text>`;
  return s;
}

const FIG_PANEL = fig("Gambar 1 · Langkah membuat kincir kertas (urutan diacak)", "0 0 360 126", "Empat panel langkah membuat kincir kertas berlabel P, Q, R, S", panels());
const FIG_BAGAN = fig("Gambar 2 · Bagan buatan Yoga", "0 0 360 222", "Bagan lima kotak langkah membuat kincir kertas", bagan());
const FIG_POMPA = fig("Gambar 3 · Empat alat pengangkat air", "0 0 360 260", "Empat gambar alat pengangkat air berlabel A sampai D", pompa());
const FIG_WAKTU = fig("Gambar 4 · Garis waktu kehidupan Pak Darmo", "0 0 360 100", "Garis waktu tahun 1948, 1979, 1985, 1990", garisWaktu());
const FIG_DENAH = fig("Gambar 5 · Denah Taman Sekar Arum buatan Lani", "0 0 360 256", "Denah taman dengan kolam, taman bermain, gazebo, perpustakaan, dan gerbang", denah());

const KS: [string, string] = ["Sesuai", "Tidak Sesuai"];

export const P: Paket = {
  id: "bahasa-indonesia-3",
  title: "TKA SD · Bahasa Indonesia · Paket 3",
  sub: "Cerita persahabatan, teks prosedur, biografi, surat pribadi, dan teks deskripsi",
  minutes: 75,
  stims: {
    payung: `<p class="lt-tt">Teks 1 · Payung Kuning</p>
<p>(1) Hujan turun deras ketika bel pulang berbunyi. Sinta berdiri di teras kelas sambil memeluk tasnya. Ia lupa membawa payung. Di sampingnya, Laras, murid baru yang pendiam, membuka payung kuningnya.</p>
<p>(2) Selama dua minggu, Sinta jarang mengajak Laras bicara. Menurutnya, Laras sombong karena selalu duduk sendirian saat istirahat. "Mau pulang bersama? Rumah kita searah," kata Laras pelan. Sinta ragu, tetapi akhirnya mengangguk.</p>
<p>(3) Di bawah payung yang sempit, keduanya berjalan berdempetan. Laras bercerita bahwa ia baru pindah dari Kupang dan masih malu karena belum punya teman. Sinta tertegun. Ternyata Laras bukan sombong, melainkan pemalu. Pipi Sinta terasa panas karena ia sudah berprasangka buruk.</p>
<p>(4) Keesokan harinya, Sinta menarik kursinya ke samping meja Laras. "Mulai sekarang, kita makan bekal bersama, ya," ajaknya. Laras tersenyum lebar. Laras yang ringan tangan sering membantu Sinta memahami soal pecahan, sedangkan Sinta mengajari Laras menari. Sejak hari itu, mereka bagai aur dengan tebing.</p>`,
    kincir: `<p class="lt-tt">Teks 2 · Membuat Kincir Angin Kertas</p>
<p><b>Bahan dan alat:</b> selembar kertas origami persegi (15 cm × 15 cm), sebatang sedotan, sebuah paku payung, gunting, penggaris, dan pensil.</p>
<p><b>Langkah-langkah:</b></p>
<p>1. Dengan penggaris dan pensil, tariklah dua garis diagonal dari sudut ke sudut sehingga terbentuk tanda silang.</p>
<p>2. Guntinglah setiap garis dari sudut ke arah tengah, tetapi berhentilah kira-kira 2 cm sebelum titik tengah.</p>
<p>3. Lipatlah satu ujung dari setiap bagian secara selang-seling ke titik tengah. Jangan menekan lipatannya.</p>
<p>4. Tusukkan paku payung tepat di titik tengah sehingga keempat ujung tertahan.</p>
<p>5. Tancapkan paku payung itu pada ujung atas sedotan. Sisakan sedikit celah agar kincir dapat berputar.</p>
<p><b>Catatan:</b> Berhati-hatilah saat memakai gunting dan paku payung. Mintalah bantuan orang dewasa. Kincir siap ditiup atau dibawa berlari melawan arah angin.</p>`,
    darmo: `<p class="lt-tt">Teks 3 · Pak Darmo, Penemu Pompa Bambu</p>
<p>(1) Darmo Sutejo lahir di Desa Watugede, sebuah desa di lereng bukit, pada tahun 1948. Sejak kecil ia gemar membongkar mainan untuk melihat isinya. Ia hanya bersekolah sampai kelas enam karena harus membantu orang tuanya di ladang.</p>
<p>(2) Setiap musim kemarau, warga Watugede kesulitan air. Sungai mengalir di bawah bukit, sedangkan sawah berada di atas. Kaum perempuan dan anak-anak harus memikul ember naik-turun bukit setiap pagi.</p>
<p>(3) Pada tahun 1979, Darmo mulai membuat pompa dari bahan di sekitarnya. Ia memakai roda kayu besar yang diputar oleh arus sungai. Pada pinggir roda itu diikatkan tabung-tabung bambu. Ketika roda berputar, tabung menyendok air dari sungai lalu menumpahkannya ke talang di atas. Dari talang, air mengalir ke bak penampungan di tepi sawah.</p>
<p>(4) Percobaannya tidak langsung berhasil. Roda pertamanya patah diterjang banjir. Beberapa warga menertawakannya dan menyebut usahanya seperti membuang garam ke laut. Darmo tidak patah arang. Ia memperkuat poros rodanya dengan kayu jati dan mencobanya lagi.</p>
<p>(5) Tiga tahun kemudian, pompa bambu itu mampu mengairi sepuluh hektare sawah. Warga tidak perlu lagi memikul air. Pada tahun 1990, Darmo menerima penghargaan dari pemerintah daerah. Kini, ia mengajari pemuda dari desa-desa lain membuat pompa serupa tanpa memungut bayaran.</p>`,
    surat: `<p class="lt-tt">Teks 4 · Surat untuk Bima</p>
<p style="text-align:right">Palu, 10 Oktober 2026</p>
<p>Bima yang baik,</p>
<p>(1) Apa kabar? Semoga kamu dan keluarga di Makassar sehat-sehat saja. Kabarku di Palu baik. Minggu lalu aku mewakili sekolah dalam lomba membaca puisi tingkat kecamatan. Awalnya aku gugup karena harus tampil di depan ratusan orang. Bu Rina, guruku, menyarankan aku berlatih di depan cermin setiap hari. Hasilnya, aku meraih juara kedua!</p>
<p>(2) Bima, pada liburan semester nanti, tepatnya tanggal 22 Desember, sekolahku mengadakan pentas seni. Aku akan membacakan puisi lagi. Kalau kamu jadi berlibur ke rumah Nenek di Palu, datanglah menonton. Acaranya dimulai pukul 08.00 di aula sekolah.</p>
<p>(3) Oh ya, bagaimana kabar ikan cupangmu? Apakah sudah bertelur? Balas suratku, ya.</p>
<p>Salam hangat,<br>Sahabatmu, Dimas</p>`,
    taman: `<p class="lt-tt">Teks 5 · Taman Sekar Arum</p>
<p>(1) Taman Sekar Arum terletak di tengah Kota Banyuasri. Gerbang utamanya berada di sisi selatan, menghadap ke Jalan Melati.</p>
<p>(2) Begitu melewati gerbang, pengunjung disambut jalan setapak berlapis batu yang lurus ke utara. Tepat di tengah taman terdapat kolam bundar dengan air mancur. Bunga teratai merah muda mengapung di antara ikan-ikan koi yang berenang lincah.</p>
<p>(3) Di sebelah barat kolam terdapat taman bermain dengan ayunan, perosotan, dan jungkat-jungkit. Lantainya dilapisi karet lembut agar anak-anak tidak terluka saat terjatuh. Di sebelah timur kolam berdiri sebuah gazebo kayu beratap ijuk, tempat pengunjung beristirahat.</p>
<p>(4) Bagian utara taman dipenuhi pohon trembesi yang rindang. Di bawahnya berdiri perpustakaan mini berbentuk rumah panggung. Udara di sana sejuk dan tenang, cocok untuk membaca buku.</p>
<p>(5) Setiap Minggu pagi, taman ini ramai oleh warga yang berolahraga. Pengelola taman meminta pengunjung membuang sampah pada tempatnya dan tidak memetik bunga.</p>`,
  },
  qs: [
    // ---- Teks 1 · Payung Kuning ----
    { t: "pg", tag: "A.4 Informasi tersurat · PG", stim: "payung", q: "Mengapa Sinta mengira Laras sombong?",
      opts: ["Laras selalu duduk sendirian saat istirahat.", "Laras tidak mau meminjamkan payungnya.", "Laras berasal dari Kupang.", "Laras tidak pernah menjawab sapaan Sinta."], ans: 0,
      why: "Paragraf (2): \"Menurutnya, Laras sombong karena selalu duduk sendirian saat istirahat.\" Laras justru menawarkan payungnya (B salah). Asal Kupang bukan alasan Sinta (C), dan teks tidak menyebut Laras menolak sapaan (D).\n**Trik:** pertanyaan \"mengapa\" dijawab oleh kalimat yang memuat kata \"karena\"." },
    { t: "pg", tag: "B.1 Ide pokok · PG", stim: "payung", q: "Ide pokok paragraf (3) adalah ….",
      opts: ["Sinta dan Laras berjalan berdempetan di bawah payung.", "Sinta menyadari bahwa Laras bukan sombong, melainkan pemalu.", "Laras pindah dari Kupang ke sekolah Sinta.", "Payung Laras terlalu sempit untuk berdua."], ans: 1,
      why: "Seluruh kalimat paragraf (3) mengarah pada kesadaran Sinta: Laras bercerita, Sinta tertegun, lalu tahu Laras pemalu. A, C, dan D hanya rincian pendukung.\n**Trik:** ide pokok adalah hal yang dibahas oleh semua kalimat, bukan satu rincian kecil." },
    { t: "mcma", tag: "B.1 Watak tokoh · MCMA", stim: "payung", q: "Pilih **semua** watak Laras yang tergambar dalam Teks 1!",
      opts: ["pemalu", "suka menolong", "sombong", "pendendam", "baik hati"], ans: [0, 1, 4],
      why: "Laras pemalu (paragraf 3), ringan tangan membantu Sinta memahami pecahan (suka menolong), dan menawarkan payung kepada Sinta yang selama ini menjauhinya (baik hati). \"Sombong\" hanyalah prasangka Sinta yang terbukti salah. Laras tidak menyimpan dendam; ia tersenyum lebar saat diajak.\n**Trik:** watak harus dibuktikan oleh tindakan atau ucapan tokoh, bukan oleh dugaan tokoh lain." },
    { t: "pg", tag: "B.3 Makna ungkapan · PG", stim: "payung", q: "Makna ungkapan **ringan tangan** pada paragraf (4) adalah ….",
      opts: ["tangannya kurus dan kecil", "suka memukul orang lain", "suka membantu orang lain", "cepat lelah ketika bekerja"], ans: 2,
      why: "Kalimatnya: Laras yang ringan tangan sering membantu Sinta memahami soal pecahan. Jadi ringan tangan berarti suka membantu. A memaknai kata per kata; B adalah makna lain yang tidak cocok dengan konteks membantu.\n**Trik:** ungkapan dimaknai dari konteks kalimatnya, bukan dari arti kata satu per satu." },
    { t: "pg", tag: "B.3 Makna ungkapan · PG", stim: "payung", q: "Ungkapan **bagai aur dengan tebing** menggambarkan hubungan Sinta dan Laras yang ….",
      opts: ["sering bertengkar", "berwajah sangat mirip", "saling bersaing dalam pelajaran", "saling membantu satu sama lain"], ans: 3,
      why: "Kalimat sebelumnya menjelaskan Laras membantu Sinta belajar pecahan dan Sinta mengajari Laras menari. Aur (bambu) menahan tanah tebing, tebing menjadi tempat aur tumbuh: saling membantu. \"Berwajah mirip\" adalah makna bagai pinang dibelah dua.\n**Trik:** cari kalimat penjelas tepat sebelum ungkapan; biasanya maknanya ada di sana." },
    { t: "pg", tag: "B.2 Perubahan karakter · PG", stim: "payung", q: "Perubahan sikap Sinta kepada Laras dari awal sampai akhir cerita adalah ….",
      opts: ["dari menjauhi dan berprasangka buruk menjadi akrab dan peduli", "dari akrab menjadi menjauhi", "dari pemalu menjadi pemberani", "dari sombong menjadi pendiam"], ans: 0,
      why: "Awalnya Sinta jarang mengajak Laras bicara dan menganggapnya sombong. Di akhir, Sinta pindah duduk di samping Laras dan mengajaknya makan bekal bersama. C keliru karena \"pemalu\" adalah sifat Laras, bukan Sinta.\n**Trik:** bandingkan sikap tokoh di paragraf awal dengan paragraf akhir." },
    { t: "pg", tag: "B.1 Amanat · PG", stim: "payung", q: "Amanat yang paling tepat dari Teks 1 adalah ….",
      opts: ["Selalu bawalah payung ketika musim hujan.", "Pilihlah teman yang rumahnya searah.", "Jangan menilai orang lain sebelum mengenalnya.", "Belajarlah menari agar punya banyak teman."], ans: 2,
      why: "Konflik cerita adalah prasangka Sinta yang ternyata keliru setelah ia mengenal Laras. A, B, dan D hanya diambil dari benda atau kejadian kecil di cerita.\n**Trik:** amanat berasal dari masalah utama cerita dan berlaku bagi banyak orang." },
    { t: "kat", tag: "C.3 Respons emosional · Kategori", stim: "payung", labels: KS, q: "Tentukan Sesuai atau Tidak Sesuai setiap respons pembaca terhadap Teks 1!",
      stmts: ["Pembaca ikut merasa malu bersama Sinta pada paragraf (3) karena ia sudah berprasangka buruk.", "Pembaca merasa marah pada Laras di paragraf (2) karena Laras menolak membantu Sinta.", "Pembaca ikut senang pada paragraf (4) karena Sinta dan Laras menjadi sahabat.", "Pembaca merasa kasihan pada Laras karena ia belum punya teman di sekolah barunya."], ans: [0, 1, 0, 0],
      why: "\"Pipi Sinta terasa panas karena ia sudah berprasangka buruk\" menunjukkan rasa malu: sesuai. Di paragraf (2) Laras justru menawarkan payung, jadi marah tidak beralasan: tidak sesuai. Paragraf (4) berakhir bahagia: sesuai. Laras bercerita ia malu karena belum punya teman, sehingga wajar pembaca merasa kasihan: sesuai.\n**Trik:** respons emosional dianggap sesuai jika ada kejadian di teks yang menjadi alasannya." },
    { t: "pg", tag: "C.1 Relevansi · PG", stim: "payung", q: "Peristiwa dalam kehidupan sehari-hari yang paling relevan dengan Teks 1 adalah ….",
      opts: ["Dodi meminjam payung temannya lalu lupa mengembalikannya.", "Rani mengira tetangga barunya galak, ternyata setelah berkenalan tetangga itu ramah.", "Budi membeli payung kuning baru di toko.", "Tia pindah sekolah karena orang tuanya bekerja di kota lain."], ans: 1,
      why: "Inti Teks 1: dugaan buruk tentang seseorang ternyata salah setelah saling mengenal. Pilihan B memiliki inti yang sama. Pilihan lain hanya mirip bendanya (payung) atau kejadiannya (pindah).\n**Trik:** cari peristiwa yang sama nilai atau masalahnya, bukan yang sama bendanya." },

    // ---- Teks 2 · Kincir Angin Kertas ----
    { t: "pg", tag: "A.3 Bagan · PG", stim: "kincir", fig: FIG_PANEL, q: "Perhatikan Gambar 1! Urutan panel yang sesuai dengan langkah-langkah pada Teks 2 adalah ….",
      opts: ["Q – P – S – R", "S – Q – P – R", "Q – S – R – P", "Q – S – P – R"], ans: 3,
      why: "Q = menggambar dua garis diagonal (langkah 1). S = menggunting garis, berhenti sebelum titik tengah (langkah 2). P = ujung dilipat ke tengah dan ditahan paku (langkah 3–4). R = kincir dipasang pada sedotan (langkah 5). Jadi Q – S – P – R. Pilihan C menaruh R sebelum P, padahal kincir harus dilipat dulu sebelum dipasang.\n**Trik:** cari panel pertama (kertas masih utuh) dan panel terakhir (sudah jadi), lalu isi tengahnya." },
    { t: "pg", tag: "C.2 Kesesuaian informasi · PG", stim: "kincir", fig: FIG_BAGAN, q: "Yoga membuat bagan langkah membuat kincir pada Gambar 2. Kotak yang isinya **tidak sesuai** dengan Teks 2 adalah ….",
      opts: ["kotak 1", "kotak 2", "kotak 4", "kotak 5"], ans: 1,
      why: "Langkah 2 pada teks: gunting dari sudut ke tengah, tetapi berhenti kira-kira 2 cm sebelum titik tengah. Kotak 2 menulis \"sampai titik tengah\"; kalau begitu, kertas terpotong menjadi empat bagian. Kotak 1, 4, dan 5 sesuai dengan teks.\n**Trik:** baca bagan kata demi kata; satu keterangan yang berubah sudah membuatnya tidak sesuai." },
    { t: "mcma", tag: "A.4 Informasi tersurat · MCMA", stim: "kincir", q: "Pilih **semua** bahan atau alat yang disebutkan dalam Teks 2!",
      opts: ["sedotan", "lem kertas", "paku payung", "penggaris", "benang"], ans: [0, 2, 3],
      why: "Daftar bahan dan alat: kertas origami, sedotan, paku payung, gunting, penggaris, pensil. Lem dan benang tidak disebut; kincir ini ditahan oleh paku payung, bukan lem.\n**Trik:** centang hanya yang tertulis di teks, walaupun pilihan lain masuk akal untuk prakarya." },
    { t: "pg", tag: "A.1 Kosakata · PG", stim: "kincir", q: "Kata **diagonal** pada langkah 1 berarti garis yang ….",
      opts: ["menghubungkan dua sudut yang berhadapan", "sejajar dengan sisi bawah kertas", "melengkung seperti busur", "dibuat di tepi kertas"], ans: 0,
      why: "Teks menjelaskan: garis diagonal ditarik \"dari sudut ke sudut sehingga terbentuk tanda silang\". Garis yang menyilang di tengah persegi adalah garis yang menghubungkan sudut-sudut berhadapan.\n**Trik:** arti istilah sering dijelaskan oleh keterangan di kalimat yang sama." },
    { t: "kat", tag: "C.2 Kesesuaian informasi · Kategori", stim: "kincir", labels: KS, q: "Tentukan Sesuai atau Tidak Sesuai setiap pernyataan dengan isi Teks 2!",
      stmts: ["Kertas yang dipakai berbentuk persegi panjang.", "Lipatan kincir tidak boleh ditekan.", "Paku payung ditancapkan sampai rapat agar kincir tidak bergerak.", "Anak-anak sebaiknya dibantu orang dewasa saat memakai gunting dan paku payung."], ans: [1, 0, 1, 0],
      why: "Kertasnya persegi 15 cm × 15 cm, bukan persegi panjang: tidak sesuai. Langkah 3: \"Jangan menekan lipatannya\": sesuai. Langkah 5 meminta menyisakan celah agar kincir dapat berputar: tidak sesuai. Catatan meminta bantuan orang dewasa: sesuai.\n**Trik:** periksa ukuran, bentuk, dan kata larangan; satu kata yang berbeda membuat pernyataan tidak sesuai." },

    // ---- Teks 3 · Pak Darmo ----
    { t: "pg", tag: "A.2 Identifikasi objek · PG", stim: "darmo", fig: FIG_POMPA, q: "Perhatikan Gambar 3! Gambar yang sesuai dengan pompa buatan Pak Darmo adalah ….",
      opts: ["Gambar A", "Gambar B", "Gambar D", "Gambar C"], ans: 3,
      why: "Ciri pompa Pak Darmo: roda besar yang diputar arus sungai, tabung bambu di pinggir roda, dan talang yang menampung air di atas. Semua ciri itu ada pada Gambar C. A digerakkan angin, B digerakkan tangan, D adalah sumur timba.\n**Trik:** cocokkan ciri satu per satu (penggerak, bagian, tempat); satu ciri tidak cocok berarti coret." },
    { t: "kat", tag: "A.3 Bagan · Kategori", stim: "darmo", fig: FIG_WAKTU, labels: KS, q: "Perhatikan garis waktu pada Gambar 4! Tentukan Sesuai atau Tidak Sesuai setiap bagian dengan Teks 3!",
      stmts: ["Tahun 1948: lahir di Watugede", "Tahun 1979: mulai membuat pompa bambu", "Tahun 1985: pompa mengairi sepuluh hektare sawah", "Tahun 1990: menerima penghargaan"], ans: [0, 0, 1, 0],
      why: "1948 (paragraf 1), 1979 (paragraf 3), dan 1990 (paragraf 5) tertulis langsung: sesuai. Pompa mengairi sepuluh hektare \"tiga tahun kemudian\" setelah 1979, yaitu 1979 + 3 = 1982, bukan 1985: tidak sesuai.\n**Trik:** kalau teks memakai \"… tahun kemudian\", hitung dulu tahunnya sebelum mencocokkan." },
    { t: "pg", tag: "A.4 Informasi tersurat · PG", stim: "darmo", q: "Mengapa warga Watugede kesulitan air pada musim kemarau?",
      opts: ["Sungai di desa itu kering sepanjang tahun.", "Air sungai kotor sehingga tidak dapat dipakai.", "Roda kayu Pak Darmo patah diterjang banjir.", "Sungai berada di bawah bukit, sedangkan sawah berada di atas."], ans: 3,
      why: "Paragraf (2): \"Sungai mengalir di bawah bukit, sedangkan sawah berada di atas.\" Akibatnya warga harus memikul air naik-turun bukit. Teks tidak menyebut sungai kering atau kotor; roda patah terjadi kemudian dan bukan penyebab awal.\n**Trik:** jawaban harus tertulis di teks, bukan dugaan yang terdengar masuk akal." },
    { t: "pg", tag: "B.3 Makna ungkapan · PG", stim: "darmo", q: "Warga menyebut usaha Darmo seperti **membuang garam ke laut**. Artinya, warga menganggap usaha itu ….",
      opts: ["sangat mahal", "sia-sia", "berbahaya", "mudah dikerjakan"], ans: 1,
      why: "Garam yang dibuang ke laut tidak menambah apa-apa karena laut sudah asin: pekerjaan yang sia-sia. Konteksnya cocok: warga menertawakan Darmo setelah rodanya patah.\n**Trik:** bayangkan kejadiannya, lalu tanyakan \"apa hasilnya?\"; hasil itulah makna ungkapannya." },
    { t: "mcma", tag: "B.1 Nilai · MCMA", stim: "darmo", q: "Pilih **semua** nilai keteladanan Pak Darmo yang tergambar dalam Teks 3!",
      opts: ["pantang menyerah", "peduli kepada sesama", "suka pamer", "kreatif memanfaatkan bahan sekitar", "mudah tersinggung"], ans: [0, 1, 3],
      why: "Pantang menyerah: rodanya patah, ia tidak patah arang dan mencoba lagi. Peduli: ia membuat pompa agar warga tidak memikul air dan mengajari pemuda tanpa bayaran. Kreatif: pompa dibuat dari kayu dan bambu di sekitarnya. Tidak ada bukti ia suka pamer atau mudah tersinggung; ia justru terus bekerja walau ditertawakan.\n**Trik:** setiap nilai yang dicentang harus punya bukti tindakan di teks." },
    { t: "pg", tag: "B.2 Perubahan latar · PG", stim: "darmo", q: "Perubahan keadaan warga Watugede sebelum dan sesudah ada pompa bambu adalah ….",
      opts: ["dari harus memikul air naik-turun bukit menjadi tidak perlu memikul air lagi", "dari kebanjiran menjadi kekeringan", "dari petani menjadi pembuat pompa", "dari tidak sekolah menjadi bersekolah"], ans: 0,
      why: "Paragraf (2): warga memikul ember naik-turun bukit setiap pagi. Paragraf (5): \"Warga tidak perlu lagi memikul air.\" Pilihan lain tidak didukung teks.\n**Trik:** bandingkan keadaan di bagian masalah dengan keadaan di bagian akhir teks." },
    { t: "pg", tag: "C.1 Relevansi · PG", stim: "darmo", q: "Sikap Pak Darmo yang paling relevan untuk diteladani siswa dalam kehidupan sehari-hari adalah ….",
      opts: ["berhenti sekolah agar dapat membantu orang tua", "membongkar barang milik orang lain", "menertawakan teman yang gagal", "terus mencoba memperbaiki prakarya yang gagal sampai berhasil"], ans: 3,
      why: "Teladan utama Pak Darmo adalah tidak patah arang: gagal, memperbaiki, lalu berhasil. Pilihan D menerapkan sikap itu. A adalah keadaan terpaksa, bukan teladan; B dan C adalah perilaku yang tidak baik (C justru sikap warga yang menertawakan).\n**Trik:** relevansi diambil dari nilai positif tokoh, bukan dari semua kejadian dalam hidupnya." },
    { t: "mcma", tag: "A.1 Kosakata bidang · MCMA", stim: "darmo", q: "Pilih **semua** kata dalam Teks 3 yang termasuk kosakata bidang **pertanian**!",
      opts: ["sawah", "penghargaan", "ladang", "hektare", "pemerintah"], ans: [0, 2, 3],
      why: "Sawah dan ladang adalah tempat bertani; hektare adalah satuan luas yang dipakai untuk lahan pertanian. Penghargaan dan pemerintah tidak berhubungan khusus dengan pertanian.\n**Trik:** kelompokkan kata menurut bidang; kata yang beda kelompok adalah pengecoh." },

    // ---- Teks 4 · Surat untuk Bima ----
    { t: "kat", tag: "A.4 Informasi tersurat · Kategori", stim: "surat", labels: KS, q: "Tentukan Sesuai atau Tidak Sesuai setiap pernyataan dengan isi Teks 4!",
      stmts: ["Dimas tinggal di Palu, sedangkan Bima tinggal di Makassar.", "Dimas meraih juara pertama lomba membaca puisi.", "Pentas seni diadakan pada tanggal 22 Desember.", "Nenek Bima tinggal di Makassar."], ans: [0, 1, 0, 1],
      why: "Surat ditulis di Palu dan Dimas mendoakan Bima \"di Makassar\": sesuai. Dimas meraih juara kedua: tidak sesuai. Tanggal 22 Desember tertulis di paragraf (2): sesuai. Rumah Nenek ada di Palu (\"berlibur ke rumah Nenek di Palu\"): tidak sesuai.\n**Trik:** cocokkan nama, angka, dan tempat dengan teliti; satu kata terbalik sudah tidak sesuai." },
    { t: "pg", tag: "B.1 Ide pokok · PG", stim: "surat", q: "Tujuan utama Dimas menulis paragraf (2) adalah ….",
      opts: ["menceritakan lomba membaca puisi", "menanyakan kabar ikan cupang Bima", "mengundang Bima menonton pentas seni", "memuji Bu Rina sebagai guru yang baik"], ans: 2,
      why: "Paragraf (2) berisi tanggal, waktu, dan tempat pentas seni, serta ajakan \"datanglah menonton\". A ada di paragraf (1), B di paragraf (3), dan D tidak menjadi isi paragraf (2).\n**Trik:** tentukan dulu paragraf yang ditanyakan, lalu cari kalimat ajakan, permintaan, atau pertanyaan di dalamnya." },
    { t: "mcma", tag: "C.2 Kesesuaian informasi · MCMA", stim: "surat", q: "Bima ingin mencatat informasi pentas seni dari surat Dimas. Pilih **semua** catatan yang sesuai!",
      opts: ["Tanggal: 22 Desember", "Waktu: pukul 08.00", "Tempat: lapangan sekolah", "Acara: Dimas membacakan puisi", "Tempat: kantor kecamatan"], ans: [0, 1, 3],
      why: "Paragraf (2): tanggal 22 Desember, pukul 08.00, di aula sekolah, dan Dimas akan membacakan puisi. \"Lapangan sekolah\" berbeda dengan aula sekolah. \"Kecamatan\" hanya muncul pada lomba di paragraf (1), bukan tempat pentas seni.\n**Trik:** catatan harus sama persis dengan teks; tempat yang mirip (lapangan dan aula) tetap berbeda." },
    { t: "pg", tag: "B.2 Perubahan karakter · PG", stim: "surat", q: "Perubahan perasaan Dimas dalam lomba membaca puisi yang diceritakan pada paragraf (1) adalah ….",
      opts: ["dari senang menjadi kecewa", "dari gugup menjadi gembira karena berhasil", "dari marah menjadi tenang", "dari bangga menjadi takut"], ans: 1,
      why: "Awalnya Dimas \"gugup karena harus tampil di depan ratusan orang\". Setelah berlatih, ia meraih juara kedua dan menulisnya dengan tanda seru, yang menunjukkan rasa gembira.\n**Trik:** cari kata perasaan di awal (gugup) dan petunjuk perasaan di akhir (hasil dan tanda seru)." },

    // ---- Teks 5 · Taman Sekar Arum ----
    { t: "kat", tag: "C.2 Kesesuaian denah · Kategori", stim: "taman", fig: FIG_DENAH, labels: KS, q: "Lani menggambar denah Taman Sekar Arum (Gambar 5). Tentukan Sesuai atau Tidak Sesuai letak setiap bagian pada denah dengan Teks 5!",
      stmts: ["Letak kolam pada denah", "Letak taman bermain pada denah", "Letak perpustakaan mini pada denah", "Letak gerbang utama pada denah"], ans: [0, 0, 1, 0],
      why: "U di denah menunjuk ke atas. Kolam di tengah taman: sesuai. Taman bermain di sebelah barat (kiri) kolam: sesuai. Perpustakaan mini seharusnya di bagian utara (atas) di bawah pohon trembesi, tetapi Lani menggambarnya di tenggara dekat gerbang: tidak sesuai. Gerbang di sisi selatan (bawah) menghadap Jalan Melati: sesuai.\n**Trik:** lihat dulu arah utara pada denah, lalu cocokkan kata arah di teks (utara, selatan, barat, timur) satu per satu." },
    { t: "pg", tag: "A.4 Informasi tersurat · PG", stim: "taman", q: "Pengunjung yang ingin beristirahat di gazebo harus berjalan dari kolam ke arah ….",
      opts: ["timur", "barat", "utara", "selatan"], ans: 0,
      why: "Paragraf (3): \"Di sebelah timur kolam berdiri sebuah gazebo kayu beratap ijuk.\" Barat adalah letak taman bermain, utara letak pohon trembesi dan perpustakaan, selatan letak gerbang.\n**Trik:** pindai kata kunci \"gazebo\", lalu baca kata arah di kalimat itu." },
    { t: "kat", tag: "A.2 Identifikasi objek · Kategori", stim: "taman", labels: KS, q: "Tentukan Sesuai atau Tidak Sesuai setiap ciri berikut dengan gambaran **perpustakaan mini** dalam Teks 5!",
      stmts: ["berbentuk rumah panggung", "terletak di bawah pohon trembesi", "beratap ijuk", "suasananya sejuk dan tenang"], ans: [0, 0, 1, 0],
      why: "Paragraf (4): perpustakaan mini berbentuk rumah panggung, berada di bawah pohon trembesi, udaranya sejuk dan tenang: sesuai. \"Beratap ijuk\" adalah ciri gazebo di paragraf (3), bukan perpustakaan: tidak sesuai.\n**Trik:** hati-hati dengan ciri milik benda lain dalam teks yang sama; pastikan ciri itu melekat pada objek yang ditanya." },
    { t: "mcma", tag: "A.1 Kosakata umum-khusus · MCMA", stim: "taman", q: "Kata **permainan** adalah kata umum. Pilih **semua** kata khusus dari Teks 5 yang termasuk jenis permainan itu!",
      opts: ["ayunan", "gazebo", "perosotan", "jungkat-jungkit", "teratai"], ans: [0, 2, 3],
      why: "Ayunan, perosotan, dan jungkat-jungkit adalah jenis permainan di taman bermain. Gazebo adalah bangunan tempat beristirahat, sedangkan teratai adalah jenis bunga.\n**Trik:** uji dengan kalimat \"… adalah salah satu jenis permainan\"; kalau janggal, coret." },
  ],
};
