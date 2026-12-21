import type { Paket } from "../latihan-core";
import { bars } from "../latihan-core";

const SIKLUS = `<figure class="lt-fig"><figcaption>Gambar 2 · Diagram siklus air</figcaption><svg viewBox="0 0 340 220" role="img" aria-label="Diagram siklus air dengan empat tahap bernomor 1 sampai 4: uap naik dari laut, awan terbentuk, hujan turun di pegunungan, air mengalir kembali ke laut">
<defs><marker id="bi2ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs>
<circle cx="38" cy="36" r="18" fill="#F59E0B"/>
<rect x="0" y="172" width="160" height="48" fill="#93C5FD"/>
<text x="16" y="204" font-size="12" fill="currentColor">laut</text>
<path d="M160 220L160 186L230 120L270 150L300 110L340 150L340 220Z" fill="#10B981" fill-opacity=".45" stroke="currentColor" stroke-opacity=".4"/>
<path d="M80 166C84 140 92 112 104 84" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="4 3" marker-end="url(#bi2ah)"/>
<circle cx="70" cy="122" r="10" fill="#2563EB"/><text x="70" y="126" text-anchor="middle" font-size="12" fill="#fff">1</text>
<g fill="#E5E7EB" stroke="currentColor" stroke-opacity=".6"><ellipse cx="170" cy="52" rx="34" ry="18"/><ellipse cx="205" cy="44" rx="30" ry="20"/><ellipse cx="238" cy="54" rx="28" ry="16"/></g>
<path d="M112 70L140 58" fill="none" stroke="currentColor" stroke-width="2" marker-end="url(#bi2ah)"/>
<circle cx="205" cy="46" r="10" fill="#2563EB"/><text x="205" y="50" text-anchor="middle" font-size="12" fill="#fff">2</text>
<g stroke="#2563EB" stroke-width="2"><line x1="258" y1="78" x2="252" y2="96"/><line x1="274" y1="78" x2="268" y2="96"/><line x1="290" y1="78" x2="284" y2="96"/><line x1="266" y1="102" x2="260" y2="120"/><line x1="282" y1="102" x2="276" y2="120"/></g>
<circle cx="316" cy="88" r="10" fill="#2563EB"/><text x="316" y="92" text-anchor="middle" font-size="12" fill="#fff">3</text>
<path d="M300 196L176 196" fill="none" stroke="#2563EB" stroke-width="3" marker-end="url(#bi2ah)"/>
<circle cx="240" cy="180" r="10" fill="#2563EB"/><text x="240" y="184" text-anchor="middle" font-size="12" fill="#fff">4</text>
</svg></figure>`;

const ADEGAN = `<figure class="lt-fig"><figcaption>Gambar 1 · Sebuah peristiwa dalam cerita</figcaption><svg viewBox="0 0 340 200" role="img" aria-label="Burung rangkong berparuh jingga mematuk tanah di samping batu besar, air memancar dari celah batu, tupai dan kancil bersorak di dekatnya">
<path d="M0 200L0 150Q170 110 340 150L340 200Z" fill="#10B981" fill-opacity=".45"/>
<ellipse cx="200" cy="128" rx="62" ry="40" fill="#9CA3AF" stroke="currentColor" stroke-opacity=".5"/>
<path d="M176 118Q150 90 128 122M178 122Q160 104 146 132" fill="none" stroke="#2563EB" stroke-width="4" stroke-linecap="round"/>
<circle cx="126" cy="134" r="3" fill="#2563EB"/><circle cx="140" cy="142" r="3" fill="#2563EB"/>
<ellipse cx="292" cy="130" rx="22" ry="14" fill="currentColor" fill-opacity=".8"/>
<circle cx="268" cy="118" r="9" fill="currentColor" fill-opacity=".8"/>
<path d="M260 114L236 132L258 124Z" fill="#F59E0B"/><path d="M259 110Q248 106 244 114L260 116Z" fill="#F472B6"/>
<line x1="286" y1="144" x2="282" y2="158" stroke="currentColor" stroke-width="2"/><line x1="296" y1="144" x2="298" y2="158" stroke="currentColor" stroke-width="2"/>
<text x="292" y="186" text-anchor="middle" font-size="11" fill="currentColor">Ronggo</text>
<circle cx="60" cy="150" r="10" fill="#F59E0B" fill-opacity=".8"/><circle cx="60" cy="134" r="7" fill="#F59E0B" fill-opacity=".8"/><path d="M48 150Q30 130 46 120" fill="none" stroke="#F59E0B" stroke-width="5"/>
<text x="60" y="180" text-anchor="middle" font-size="11" fill="currentColor">tupai</text>
<text x="200" y="90" text-anchor="middle" font-size="11" fill="currentColor">batu besar</text>
<text x="84" y="40" font-size="12" fill="currentColor">"Horeee, airnya keluar!"</text>
</svg></figure>`;

const POSTER = `<figure class="lt-fig"><figcaption>Teks 3 · Pengumuman di majalah dinding sekolah</figcaption><svg viewBox="0 0 340 360" role="img" aria-label="Poster Pekan Literasi dan Bazar Buku SD Negeri Cempaka 3">
<rect x="4" y="4" width="332" height="352" rx="12" fill="none" stroke="#2563EB" stroke-width="3"/>
<rect x="4" y="4" width="332" height="64" rx="12" fill="#2563EB"/>
<text x="170" y="28" text-anchor="middle" font-size="12" fill="#fff">PENGUMUMAN · SD NEGERI CEMPAKA 3</text>
<text x="170" y="54" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">PEKAN LITERASI &amp; BAZAR BUKU</text>
<text x="170" y="90" text-anchor="middle" font-size="12" font-style="italic" fill="currentColor">"Satu buku, seribu jendela dunia"</text>
<g font-size="12" fill="currentColor">
<text x="18" y="118" font-weight="700">Hari/tanggal</text><text x="110" y="118">: Senin–Rabu, 18–20 Januari 2027</text>
<text x="18" y="138" font-weight="700">Waktu</text><text x="110" y="138">: pukul 07.30–11.00</text>
<text x="18" y="158" font-weight="700">Tempat</text><text x="110" y="158">: aula dan halaman sekolah</text>
</g>
<rect x="16" y="172" width="308" height="98" rx="8" fill="#F59E0B" fill-opacity=".18"/>
<g font-size="12" fill="currentColor">
<text x="26" y="192" font-weight="700">Kegiatan:</text>
<text x="26" y="212">• Lomba membaca puisi (khusus kelas 4–6)</text>
<text x="26" y="232">• Bazar buku murah mulai Rp5.000</text>
<text x="26" y="252">• Tukar buku: bawa 1 buku layak baca,</text>
<text x="36" y="266">tukar dengan 1 buku lain</text>
</g>
<g font-size="12" fill="currentColor">
<text x="18" y="296" font-weight="700">Pendaftaran lomba</text>
<text x="18" y="314">paling lambat Jumat, 15 Januari 2027,</text>
<text x="18" y="332">kepada Bu Ratna (wali kelas 6A).</text>
</g>
<text x="322" y="346" text-anchor="end" font-size="11" fill="currentColor">Panitia Pekan Literasi</text>
</svg></figure>`;

export const P: Paket = {
  id: "bahasa-indonesia-2", title: "TKA SD · Bahasa Indonesia · Paket 2", sub: "Cerita rakyat, teks eksplanasi, pengumuman, dialog & puisi", minutes: 75,
  stims: {
    dongeng: `<p class="lt-tt">Teks 1 · Asal Mula Pancuran Rangkong</p>
<p>(1) Dahulu kala, di hutan Bukit Sialang hidup seekor burung rangkong bernama Ronggo. Paruhnya besar, melengkung, dan berwarna jingga menyala. Setiap pagi ia bertengger di dahan tertinggi pohon ara sambil memamerkan paruhnya. "Tidak ada paruh sekuat dan seindah milikku," katanya.</p>
<p>(2) Suatu tahun, kemarau panjang datang. Sungai-sungai mengering. Satu-satunya mata air yang tersisa berada di balik batu besar di puncak bukit, tetapi celahnya tertutup tanah longsor. Semut, tupai, dan kancil bergantian menggali, tetapi tanahnya sangat keras.</p>
<p>(3) "Ronggo, paruhmu kuat. Maukah kau membantu kami?" pinta Tupai. Ronggo membuang muka. "Paruhku terlalu indah untuk mengorek tanah kotor," jawabnya, lalu terbang menjauh.</p>
<p>(4) Hari berganti. Tenggorokan Ronggo makin kering. Buah ara pun ikut layu sehingga ia tidak punya makanan. Dengan lemas, ia hinggap di dekat batu besar. Dilihatnya para hewan kecil masih menggali walaupun tubuh mereka gemetar kelelahan. Hati Ronggo terasa perih.</p>
<p>(5) Tanpa berkata apa-apa, Ronggo mematuk tanah keras itu berulang kali. Tak lama kemudian, air jernih memancar dari celah batu. Semua hewan bersorak gembira. "Ternyata paruhku paling berharga ketika dipakai untuk menolong," bisik Ronggo malu-malu.</p>
<p>(6) Sejak itu, menurut cerita orang tua di kaki bukit, rangkong selalu terbang paling dulu mencari pohon berbuah, lalu memanggil hewan lain dengan suaranya yang keras. Mata air itu kini dikenal dengan nama Pancuran Rangkong.</p>`,
    hujan: `<p class="lt-tt">Teks 2 · Mengapa Hujan Turun?</p>
<p>(1) Air di bumi tidak pernah habis karena terus berputar dalam suatu peristiwa yang disebut siklus air.</p>
<p>(2) Siklus air dimulai ketika panas matahari memanaskan air di laut, sungai, dan danau. Air itu berubah menjadi uap dan naik ke udara. Peristiwa ini disebut evaporasi atau penguapan. Tumbuhan juga melepaskan uap air melalui daunnya. Peristiwa ini disebut transpirasi.</p>
<p>(3) Semakin tinggi, udara semakin dingin. Uap air pun mendingin dan berubah menjadi titik-titik air yang sangat kecil. Titik-titik air itu berkumpul membentuk awan. Peristiwa ini disebut kondensasi atau pengembunan.</p>
<p>(4) Lama-kelamaan, titik air di dalam awan makin banyak dan berat. Angin mendorong awan itu ke daerah lain, misalnya ke atas pegunungan. Ketika sudah terlalu berat, titik-titik air jatuh ke bumi sebagai hujan. Peristiwa ini disebut presipitasi.</p>
<p>(5) Sebagian air hujan meresap ke dalam tanah menjadi air tanah. Sebagian lagi mengalir di permukaan tanah menuju sungai, lalu kembali ke laut. Air itu kelak menguap lagi, dan siklus pun berulang.</p>
<p>(6) Banyaknya air hujan yang turun di suatu tempat disebut curah hujan dan diukur dalam milimeter (mm). Di Indonesia, curah hujan biasanya tinggi pada bulan November sampai Maret dan rendah pada bulan Juni sampai September. Contohnya, catatan di sebuah kota menunjukkan curah hujan bulan Januari 320 mm, Maret 260 mm, Mei 140 mm, Juli 40 mm, September 60 mm, dan November 280 mm.</p>`,
    poster: POSTER,
    dialog: `<p class="lt-tt">Teks 4 · Percakapan di Depan Mading</p>
<p><b>Nadia:</b> Bim, kamu sudah baca pengumuman Pekan Literasi? Kita kan kelas 6, jadi boleh ikut lomba membaca puisi.</p>
<p><b>Bima:</b> Sudah. Sebenarnya aku ingin ikut, tapi aku gugup kalau harus tampil di depan banyak orang.</p>
<p><b>Nadia:</b> Jangan berkecil hati. Waktu pelajaran Bahasa Indonesia, kamu membaca puisi dengan bagus sekali. Bagaimana kalau kita latihan bersama setiap pulang sekolah? Aku bisa jadi penontonmu.</p>
<p><b>Bima:</b> Wah, ide bagus! Oh ya, aku juga mau ikut tukar buku. Aku punya banyak buku yang sudah lusuh dan sobek.</p>
<p><b>Nadia:</b> Eh, yang boleh ditukar hanya buku yang layak baca. Pilih yang masih bagus saja, ya. Jangan lupa juga, daftar lombanya ke Bu Ratna sebelum hari Jumat, 15 Januari.</p>
<p><b>Bima:</b> Baik, besok pagi aku langsung mendaftar. Sekarang aku malah tidak sabar ingin tampil! Terima kasih, Nad. Kamu memang teman yang ringan tangan.</p>`,
    puisi: `<p class="lt-tt">Teks 5 · Pohon Tua di Halaman Sekolah</p>
<p>Di sudut halaman sekolahku<br>berdiri pohon tua yang setia<br>daunnya melambai menyapa pagi<br>akarnya memeluk bumi dengan erat</p>
<p>Saat terik membakar lapangan<br>ia membentangkan payung hijaunya<br>kami berteduh di bawah naungnya<br>tertawa, bercerita, melepas lelah</p>
<p>Kini dahannya mulai rapuh<br>satu per satu daunnya luruh<br>namun ia tetap berdiri teguh<br>seperti guru yang tak kenal jemu</p>
<p>Wahai pohon tua, terima kasih<br>untuk teduh yang kau beri tanpa pamrih</p>`,
  },
  qs: [
    // ---------- Teks 1: cerita rakyat ----------
    { t: "pg", tag: "A.4 Informasi tersurat · PG", stim: "dongeng", q: "Mengapa para hewan sulit mendapatkan air dari mata air di puncak bukit?",
      opts: ["Mata air itu dijaga oleh Ronggo.", "Air di mata air itu sudah keruh dan kotor.", "Celah mata air tertutup tanah longsor yang keras.", "Mata air itu terlalu jauh dari sarang mereka."], ans: 2,
      why: "Paragraf (2) menulis: \"celahnya tertutup tanah longsor\" dan \"tanahnya sangat keras\". Pilihan lain tidak tertulis di teks.\n**Trik:** pindai paragraf yang memuat kata kunci \"mata air\", lalu cari kata penyebabnya." },
    { t: "pg", tag: "B.3 Makna ungkapan · PG", stim: "dongeng", q: "Ungkapan **membuang muka** pada paragraf (3) menunjukkan bahwa Ronggo ….",
      opts: ["tidak mau peduli dan menolak permintaan Tupai", "sedang mencuci mukanya di sungai", "malu karena paruhnya kotor", "sedang mencari arah terbang"], ans: 0,
      why: "Setelah membuang muka, Ronggo menjawab paruhnya \"terlalu indah untuk mengorek tanah\" lalu pergi. Jadi ungkapan itu berarti berpaling karena tidak mau peduli. Bukan makna sebenarnya (membuang wajah).\n**Trik:** ungkapan dimaknai dari kalimat sesudahnya, bukan kata per kata." },
    { t: "mcma", tag: "B.1 Watak tokoh · MCMA", stim: "dongeng", q: "Pilih **semua** watak Ronggo pada **awal** cerita (paragraf 1–3)!",
      opts: ["sombong", "tidak peduli pada kesulitan hewan lain", "penakut", "suka menolong", "pemalas makan"], ans: [0, 1],
      why: "Ronggo memamerkan paruh dan berkata tidak ada paruh seindah miliknya (sombong). Ia menolak membantu lalu terbang menjauh (tidak peduli). \"Suka menolong\" baru muncul di paragraf (5), bukan di awal. Penakut dan pemalas makan tidak ada buktinya.\n**Trik:** perhatikan batas paragraf yang diminta soal; watak di akhir cerita bisa berbeda." },
    { t: "pg", tag: "B.2 Perubahan karakter · PG", stim: "dongeng", q: "Perubahan watak Ronggo dari awal hingga akhir cerita adalah ….",
      opts: ["dari penolong menjadi sombong", "dari rajin menjadi malas", "dari penakut menjadi pemberani", "dari sombong menjadi rendah hati dan suka menolong"], ans: 3,
      why: "Awalnya Ronggo pamer dan menolak membantu. Di akhir ia mematuk tanah tanpa disuruh dan berbisik \"malu-malu\" bahwa paruhnya berharga untuk menolong.\n**Trik:** bandingkan ucapan tokoh di paragraf pertama dan paragraf terakhir." },
    { t: "pg", tag: "B.1 Amanat · PG", stim: "dongeng", q: "Amanat yang paling tepat dari Teks 1 adalah ….",
      opts: ["Rawatlah mata air agar tidak kering.", "Kelebihan yang kita miliki paling berharga bila dipakai untuk menolong sesama.", "Jangan bertengger di dahan yang terlalu tinggi.", "Carilah makanan sebelum musim kemarau datang."], ans: 1,
      why: "Kalimat kunci ada di paragraf (5): \"paruhku paling berharga ketika dipakai untuk menolong\". Paruh adalah kelebihan Ronggo. Pilihan lain hanya menyinggung kejadian kecil dalam cerita.\n**Trik:** amanat sering diucapkan tokoh setelah ia menyadari kesalahannya." },
    { t: "pg", tag: "C.2 Kesesuaian teks-gambar · PG", stim: "dongeng", fig: ADEGAN, q: "Gambar 1 paling sesuai dengan peristiwa pada paragraf ….",
      opts: ["(2)", "(3)", "(5)", "(6)"], ans: 2,
      why: "Gambar menunjukkan Ronggo mematuk tanah di dekat batu besar, air memancar, dan hewan bersorak. Semua itu ada di paragraf (5). Paragraf (2) belum ada air yang keluar; paragraf (3) Ronggo justru terbang menjauh.\n**Trik:** cocokkan setiap unsur gambar (tokoh, tindakan, benda) dengan isi paragraf." },
    { t: "pg", tag: "A.3 Bagan alur · PG", stim: "dongeng", q: "Bagan alur yang sesuai dengan urutan peristiwa Teks 1 adalah ….",
      opts: ["kemarau datang → Ronggo menolak membantu → Ronggo kelaparan dan kehausan → Ronggo mematuk tanah → air memancar", "Ronggo menolak membantu → kemarau datang → air memancar → Ronggo mematuk tanah → Ronggo kelaparan", "kemarau datang → Ronggo mematuk tanah → Ronggo menolak membantu → air memancar → Ronggo kelaparan", "Ronggo kelaparan → kemarau datang → Ronggo menolak membantu → air memancar → Ronggo mematuk tanah"], ans: 0,
      why: "Urutan paragraf: (2) kemarau, (3) menolak, (4) kehausan dan tak punya makanan, (5) mematuk tanah lalu air memancar. Pilihan lain ada kotak yang tertukar.\n**Trik:** tandai satu peristiwa per paragraf, lalu periksa urutan kotak satu per satu." },
    { t: "kat", tag: "C.3 Respons emosional · Kategori", stim: "dongeng", labels: ["Sesuai", "Tidak Sesuai"], q: "Tentukan Sesuai atau Tidak Sesuai setiap respons pembaca terhadap Teks 1!",
      stmts: ["Pembaca merasa kesal pada paragraf (3) karena Ronggo menolak membantu dengan alasan paruhnya terlalu indah.", "Pembaca merasa iba pada paragraf (4) melihat hewan kecil terus menggali walau gemetar kelelahan.", "Pembaca merasa takut pada paragraf (5) karena Ronggo memarahi para hewan.", "Pembaca ikut gembira pada paragraf (5) ketika air jernih memancar."], ans: [0, 0, 1, 0],
      why: "Paragraf (3) menggambarkan sikap tidak peduli: wajar kesal. Paragraf (4) memuat \"gemetar kelelahan\": wajar iba. Di paragraf (5) Ronggo tidak memarahi siapa pun, ia menolong: respons takut tidak beralasan. Hewan \"bersorak gembira\": ikut gembira sesuai.\n**Trik:** respons emosional harus punya alasan dari peristiwa di paragraf itu." },
    { t: "pg", tag: "C.1 Relevansi dengan kehidupan · PG", stim: "dongeng", q: "Peristiwa dalam kehidupan sehari-hari yang paling relevan dengan sikap Ronggo di akhir cerita adalah ….",
      opts: ["Dodi memamerkan sepatu barunya kepada teman sekelas.", "Sinta membeli air minum di kantin saat cuaca panas.", "Rani menggambar burung rangkong untuk tugas sekolah.", "Yoga yang pandai matematika mengajari temannya yang kesulitan menjelang ujian."], ans: 3,
      why: "Di akhir cerita Ronggo memakai kelebihannya (paruh kuat) untuk menolong. Yoga memakai kelebihannya (pandai matematika) untuk menolong teman. Pilihan A justru mirip sikap Ronggo di awal; C dan D hanya mirip benda (burung, air).\n**Trik:** cari kesamaan sikap, bukan kesamaan benda atau tempat." },
    { t: "kat", tag: "C.2 Kesesuaian informasi · Kategori", stim: "dongeng", labels: ["Sesuai", "Tidak Sesuai"], q: "Tentukan Sesuai atau Tidak Sesuai setiap pernyataan dengan isi Teks 1!",
      stmts: ["Ronggo biasa bertengger di dahan tertinggi pohon ara.", "Kancil adalah hewan pertama yang meminta bantuan Ronggo.", "Cerita ini menjelaskan asal-usul nama Pancuran Rangkong.", "Ronggo membantu menggali setelah dibujuk berkali-kali oleh Tupai."], ans: [0, 1, 0, 1],
      why: "Pernyataan 1 tertulis di paragraf (1). Yang meminta bantuan adalah Tupai, bukan Kancil. Paragraf (6) menyebut mata air dikenal sebagai Pancuran Rangkong, jadi cerita ini menjelaskan asal-usul nama. Ronggo menolong \"tanpa berkata apa-apa\" setelah melihat sendiri, bukan karena dibujuk berkali-kali.\n**Trik:** periksa nama tokoh dan urutan kejadian; satu nama tertukar sudah Tidak Sesuai." },
    // ---------- Teks 2: siklus air ----------
    { t: "mcma", tag: "A.1 Kosakata bidang · MCMA", stim: "hujan", q: "Pilih **semua** kata yang merupakan istilah bidang ilmu alam (cuaca) dalam Teks 2!",
      opts: ["kondensasi", "presipitasi", "transpirasi", "imunisasi", "penalti"], ans: [0, 1, 2],
      why: "Kondensasi, presipitasi, dan transpirasi adalah istilah peristiwa alam yang dijelaskan dalam teks. Imunisasi adalah istilah kesehatan dan penalti istilah olahraga; keduanya tidak ada di teks.\n**Trik:** kata yang berasal dari bidang lain biasanya pengecoh." },
    { t: "pg", tag: "A.3 Bagan · PG", stim: "hujan", fig: SIKLUS, q: "Perhatikan Gambar 2! Nama peristiwa untuk nomor 1, 2, 3, dan 4 yang sesuai dengan Teks 2 berturut-turut adalah ….",
      opts: ["kondensasi – evaporasi – presipitasi – air mengalir ke laut", "evaporasi – kondensasi – presipitasi – air mengalir ke laut", "evaporasi – presipitasi – kondensasi – air mengalir ke laut", "presipitasi – kondensasi – evaporasi – air meresap ke tanah"], ans: 1,
      why: "Nomor 1: uap naik dari laut (evaporasi, paragraf 2). Nomor 2: awan terbentuk (kondensasi, paragraf 3). Nomor 3: hujan turun (presipitasi, paragraf 4). Nomor 4: air mengalir kembali ke laut (paragraf 5).\n**Trik:** ikuti arah panah di gambar sambil membaca urutan paragraf." },
    { t: "pg", tag: "B.1 Ide pokok · PG", stim: "hujan", q: "Ide pokok paragraf (3) Teks 2 adalah ….",
      opts: ["proses terbentuknya awan melalui kondensasi", "udara di tempat tinggi terasa panas", "awan didorong angin ke pegunungan", "air hujan meresap ke dalam tanah"], ans: 0,
      why: "Seluruh paragraf (3) menjelaskan uap air yang mendingin, menjadi titik air, lalu berkumpul membentuk awan, yang disebut kondensasi. B bertentangan dengan teks (udara makin dingin); C dan D isi paragraf lain.\n**Trik:** ide pokok mencakup seluruh isi paragraf, bukan satu detail kecil." },
    { t: "pg", tag: "A.4 Informasi tersurat · PG", stim: "hujan", q: "Menurut Teks 2, apa yang terjadi pada titik-titik air di awan sehingga hujan turun?",
      opts: ["Titik air menguap kembali karena panas matahari.", "Titik air berubah menjadi uap yang ringan.", "Titik air makin banyak dan berat sehingga jatuh ke bumi.", "Titik air meresap ke dalam awan yang lain."], ans: 2,
      why: "Paragraf (4): \"titik air di dalam awan makin banyak dan berat … Ketika sudah terlalu berat, titik-titik air jatuh ke bumi sebagai hujan.\"\n**Trik:** pertanyaan \"sehingga\" dijawab dengan kalimat sebab yang tertulis langsung di teks." },
    { t: "pg", tag: "C.2 Kesesuaian teks-diagram · PG", stim: "hujan", fig: bars("Gambar 3 · Curah hujan sebuah kota (mm)", "mm", [["Jan", 320], ["Mar", 260], ["Mei", 220], ["Jul", 40], ["Sep", 60], ["Nov", 280]], 350, 50),
      q: "Seorang siswa membuat diagram (Gambar 3) dari paragraf (6) Teks 2. Bagian diagram yang **tidak sesuai** dengan teks adalah batang bulan ….",
      opts: ["Januari", "Juli", "November", "Mei"], ans: 3,
      why: "Teks menulis curah hujan Mei 140 mm, tetapi batang Mei di diagram mencapai 220 mm. Batang Januari (320), Juli (40), dan November (280) sudah sesuai teks.\n**Trik:** cocokkan angka di teks dengan tinggi setiap batang, satu per satu." },
    { t: "kat", tag: "C.2 Kesesuaian informasi · Kategori", stim: "hujan", labels: ["Sesuai", "Tidak Sesuai"], q: "Tentukan Sesuai atau Tidak Sesuai setiap pernyataan dengan isi Teks 2!",
      stmts: ["Tumbuhan ikut melepaskan uap air melalui daunnya.", "Semakin tinggi dari permukaan bumi, udara semakin panas.", "Semua air hujan langsung mengalir ke laut.", "Curah hujan diukur dalam satuan milimeter."], ans: [0, 1, 1, 0],
      why: "Pernyataan 1 tertulis di paragraf (2) (transpirasi). Paragraf (3) menyebut udara makin dingin, bukan panas. Paragraf (5): sebagian meresap ke tanah, sebagian mengalir, jadi bukan semua. Paragraf (6) menyebut satuan milimeter.\n**Trik:** waspadai kata mutlak seperti \"semua\" dan kata yang dibalik (dingin ↔ panas)." },
    { t: "mcma", tag: "A.4 Informasi tersurat · MCMA", stim: "hujan", q: "Berdasarkan catatan pada paragraf (6), pilih **semua** bulan yang curah hujannya **lebih dari 200 mm**!",
      opts: ["Januari", "Maret", "Mei", "Juli", "November"], ans: [0, 1, 4],
      why: "Januari 320 mm, Maret 260 mm, dan November 280 mm, semuanya lebih dari 200 mm. Mei hanya 140 mm dan Juli 40 mm.\n**Trik:** tulis angka setiap bulan dulu, baru bandingkan dengan batasnya." },
    // ---------- Teks 3: pengumuman ----------
    { t: "pg", tag: "A.4 Informasi tersurat · PG", stim: "poster", q: "Kapan batas akhir pendaftaran lomba membaca puisi?",
      opts: ["Senin, 18 Januari 2027", "Jumat, 15 Januari 2027", "Rabu, 20 Januari 2027", "Sabtu, 16 Januari 2027"], ans: 1,
      why: "Bagian \"Pendaftaran lomba\" menulis: paling lambat Jumat, 15 Januari 2027. Tanggal 18 dan 20 Januari adalah hari pelaksanaan Pekan Literasi (pengecoh).\n**Trik:** bedakan tanggal pendaftaran dengan tanggal pelaksanaan acara." },
    { t: "pg", tag: "B.1 Ide pokok · PG", stim: "poster", q: "Tujuan utama pengumuman tersebut adalah ….",
      opts: ["memberi tahu warga sekolah tentang kegiatan Pekan Literasi dan Bazar Buku", "menjual buku-buku bekas milik Bu Ratna", "mengumumkan pemenang lomba membaca puisi", "mengajak siswa membersihkan aula sekolah"], ans: 0,
      why: "Pengumuman memuat nama acara, waktu, tempat, kegiatan, dan cara mendaftar. Semua itu bertujuan memberi tahu tentang Pekan Literasi. Pemenang lomba belum ada; Bu Ratna hanya menerima pendaftaran.\n**Trik:** tujuan pengumuman biasanya terlihat dari judul besarnya." },
    { t: "kat", tag: "C.2 Kesesuaian informasi · Kategori", stim: "poster", labels: ["Sesuai", "Tidak Sesuai"], q: "Tentukan Sesuai atau Tidak Sesuai setiap pernyataan dengan pengumuman tersebut!",
      stmts: ["Siswa kelas 3 boleh mengikuti lomba membaca puisi.", "Acara berlangsung selama tiga hari.", "Harga buku di bazar mulai Rp5.000.", "Acara dimulai pukul 11.00."], ans: [1, 0, 0, 1],
      why: "Lomba khusus kelas 4–6, jadi kelas 3 tidak boleh. Senin–Rabu (18, 19, 20 Januari) = tiga hari. Harga mulai Rp5.000 tertulis di poster. Acara dimulai pukul 07.30; pukul 11.00 adalah waktu selesai.\n**Trik:** cocokkan angka (kelas, jam, harga) dengan teliti; jam mulai dan jam selesai sering ditukar." },
    { t: "mcma", tag: "A.4 Informasi tersurat · MCMA", stim: "poster", q: "Pilih **semua** kegiatan yang ada dalam Pekan Literasi!",
      opts: ["lomba membaca puisi", "lomba menulis cerpen", "bazar buku murah", "tukar buku", "pameran lukisan"], ans: [0, 2, 3],
      why: "Daftar \"Kegiatan\" di poster hanya memuat lomba membaca puisi, bazar buku murah, dan tukar buku. Lomba cerpen dan pameran lukisan tidak disebutkan.\n**Trik:** yang masuk akal di dunia nyata belum tentu tertulis di teks; centang hanya yang ada buktinya." },
    // ---------- Teks 4: dialog ----------
    { t: "pg", tag: "B.3 Makna ungkapan · PG", stim: "dialog", q: "Ungkapan **ringan tangan** yang diucapkan Bima kepada Nadia bermakna ….",
      opts: ["suka memukul", "tangannya kurus dan kecil", "suka menolong", "cepat menulis"], ans: 2,
      why: "Bima mengucapkannya setelah Nadia menawarkan latihan bersama dan mengingatkan soal pendaftaran. Jadi \"ringan tangan\" berarti suka menolong. Hati-hati: \"panjang tangan\" berarti suka mencuri, dan \"main tangan\" berarti suka memukul.\n**Trik:** lihat kapan ungkapan diucapkan; ucapan terima kasih menandakan makna yang baik." },
    { t: "pg", tag: "B.2 Perubahan perasaan · PG", stim: "dialog", q: "Perubahan perasaan Bima dari awal sampai akhir percakapan adalah ….",
      opts: ["dari senang menjadi sedih", "dari marah menjadi tenang", "dari percaya diri menjadi takut", "dari gugup menjadi bersemangat"], ans: 3,
      why: "Awalnya Bima berkata \"aku gugup kalau harus tampil\". Di akhir ia berkata \"aku malah tidak sabar ingin tampil!\" Artinya ia menjadi bersemangat.\n**Trik:** bandingkan ucapan pertama dan ucapan terakhir tokoh." },
    { t: "mcma", tag: "C.2 Kesesuaian antarteks · MCMA", stim: "dialog", q: "Bandingkan Teks 4 dengan pengumuman (Teks 3). Pilih **semua** isi percakapan yang **sesuai** dengan pengumuman!",
      opts: ["Nadia dan Bima yang duduk di kelas 6 boleh ikut lomba membaca puisi.", "Buku yang boleh ditukar hanyalah buku yang layak baca.", "Bima boleh menukar buku-bukunya yang lusuh dan sobek.", "Pendaftaran lomba disampaikan kepada Bu Ratna sebelum Jumat, 15 Januari."], ans: [0, 1, 3],
      why: "Pengumuman: lomba untuk kelas 4–6 (kelas 6 boleh), tukar buku harus \"layak baca\", dan daftar ke Bu Ratna paling lambat 15 Januari. Buku lusuh dan sobek tidak layak baca, dan Nadia pun sudah mengingatkan Bima.\n**Trik:** setiap pilihan diuji ke teks lain seperti soal benar–salah." },
    { t: "mcma", tag: "B.1 Watak tokoh · MCMA", stim: "dialog", q: "Pilih **semua** watak Nadia yang tergambar dalam percakapan!",
      opts: ["suka memberi semangat", "peduli pada teman", "teliti membaca aturan", "mudah gugup", "suka mengejek"], ans: [0, 1, 2],
      why: "Nadia berkata \"Jangan berkecil hati\" (memberi semangat), menawarkan latihan bersama (peduli), dan mengingatkan aturan buku layak baca serta batas pendaftaran (teliti). Yang gugup adalah Bima, dan Nadia tidak mengejek.\n**Trik:** watak dibuktikan dari ucapan dan tindakan tokoh itu sendiri, bukan tokoh lain." },
    // ---------- Teks 5: puisi ----------
    { t: "pg", tag: "B.3 Makna ungkapan · PG", stim: "puisi", q: "Makna larik **ia membentangkan payung hijaunya** dalam puisi adalah ….",
      opts: ["pohon itu memakai payung berwarna hijau", "daun pohon yang rimbun meneduhi lapangan", "siswa membawa payung saat hujan", "dahan pohon patah tertiup angin"], ans: 1,
      why: "\"Payung hijau\" adalah kiasan untuk daun yang rimbun. Larik berikutnya, \"kami berteduh di bawah naungnya\", menguatkan makna meneduhi.\n**Trik:** dalam puisi, benda sering menjadi kiasan; cari petunjuk di larik sebelum dan sesudahnya." },
    { t: "pg", tag: "B.2 Perubahan objek · PG", stim: "puisi", q: "Perubahan keadaan pohon yang digambarkan dalam puisi adalah ….",
      opts: ["dahulu rimbun dan meneduhi, kini dahannya rapuh dan daunnya berguguran", "dahulu kecil, kini tumbuh tinggi dan berbuah", "dahulu kering, kini daunnya lebat kembali", "dahulu berdiri di halaman, kini dipindahkan ke kebun"], ans: 0,
      why: "Bait 2 menggambarkan pohon yang membentangkan payung hijau (rimbun). Bait 3 diawali \"Kini dahannya mulai rapuh / satu per satu daunnya luruh\".\n**Trik:** kata \"kini\" adalah penanda perubahan; bandingkan dengan keadaan di bait sebelumnya." },
    { t: "pg", tag: "B.1 Amanat · PG", stim: "puisi", q: "Pesan yang ingin disampaikan penyair melalui puisi tersebut adalah ….",
      opts: ["Tebanglah pohon tua agar tidak membahayakan.", "Bermainlah di lapangan saat cuaca terik.", "Hargai dan syukuri jasa pohon yang memberi manfaat tanpa pamrih.", "Rajinlah menyiram tanaman setiap pagi."], ans: 2,
      why: "Bait terakhir berisi ucapan terima kasih \"untuk teduh yang kau beri tanpa pamrih\". Pohon juga diibaratkan guru yang tak kenal jemu. Pilihan A bertentangan dengan isi puisi; B dan D tidak dibahas.\n**Trik:** amanat puisi sering tersimpan di bait terakhir." },
    { t: "kat", tag: "C.3 Respons emosional · Kategori", stim: "puisi", labels: ["Sesuai", "Tidak Sesuai"], q: "Tentukan Sesuai atau Tidak Sesuai setiap respons pembaca terhadap puisi tersebut!",
      stmts: ["Pembaca merasakan suasana gembira pada bait 2 karena anak-anak tertawa dan bercerita di bawah pohon.", "Pembaca merasa haru pada bait 3 karena pohon yang mulai rapuh tetap berdiri teguh.", "Pembaca merasa marah pada bait 4 karena pohon tidak mau memberi teduh."], ans: [0, 0, 1],
      why: "Bait 2 memuat \"tertawa, bercerita\": suasana gembira sesuai. Bait 3: pohon rapuh tetapi teguh seperti guru, wajar terharu. Bait 4 justru berisi terima kasih atas teduh yang diberikan, jadi respons marah tidak beralasan.\n**Trik:** respons pembaca harus didukung kata-kata suasana dalam bait yang disebut." },
    { t: "kat", tag: "A.2 Identifikasi objek · Kategori", stim: "puisi", labels: ["Sesuai", "Tidak Sesuai"], q: "Tentukan Sesuai atau Tidak Sesuai setiap pernyataan tentang ciri pohon dalam puisi!",
      stmts: ["Pohon itu berdiri di sudut halaman sekolah.", "Akar pohon itu digambarkan mencengkeram tanah dengan kuat.", "Pohon itu masih muda dan baru ditanam.", "Pohon itu digambarkan seperti manusia yang bisa menyapa."], ans: [0, 0, 1, 0],
      why: "Larik 1: \"Di sudut halaman sekolahku\". \"Akarnya memeluk bumi dengan erat\" berarti mencengkeram tanah kuat. Puisi menyebut \"pohon tua\", jadi bukan pohon muda. \"Daunnya melambai menyapa pagi\" adalah personifikasi, pohon digambarkan seperti manusia.\n**Trik:** tandai kata ciri (tua, sudut, memeluk, menyapa) lalu cocokkan satu per satu." },
  ],
};
