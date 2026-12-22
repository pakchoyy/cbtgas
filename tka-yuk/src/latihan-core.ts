// Latihan TKA SD terbuka (tanpa login). Soal dibuat sendiri dengan acuan kisi-kisi TKA SD (nomor regulasi belum diverifikasi dari sumber primer)
// sebagaimana dirangkum dalam "Bedah Kisi-Kisi TKA Matematika/Bahasa Indonesia SD": elemen/kompetensi, level kognitif, dan
// tiga bentuk soal (PG, PG Kompleks MCMA, PG Kompleks Kategori). Teks dan angka dibuat sendiri, bukan soal resmi TKA.
// Penilaian berjalan di browser; tidak ada yang ditulis ke database.

export type LQ =
  | { t: "pg"; q: string; opts: string[]; ans: number; why: string; tag: string; stim?: string; fig?: string }
  | { t: "mcma"; q: string; opts: string[]; ans: number[]; why: string; tag: string; stim?: string; fig?: string }
  | { t: "kat"; q: string; stmts: string[]; ans: number[]; labels: [string, string]; why: string; tag: string; stim?: string; fig?: string };
export type Paket = { id: string; title: string; sub: string; minutes: number; stims: Record<string, string>; qs: LQ[] };

export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

// Diagram batang sederhana (SVG) untuk stimulus data.
export function bars(title: string, unit: string, data: Array<[string, number]>, max: number, step: number): string {
  const W = 340, H = 210, L = 38, B = 30, T = 14, plotH = H - B - T, bw = (W - L - 10) / data.length;
  const y = (v: number) => T + plotH - (v / max) * plotH;
  let g = "";
  for (let v = 0; v <= max; v += step) g += `<line x1="${L}" x2="${W - 6}" y1="${y(v)}" y2="${y(v)}" stroke="currentColor" stroke-opacity=".15"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="currentColor">${v}</text>`;
  data.forEach(([k, v], i) => {
    const x = L + i * bw + bw * 0.18, w = bw * 0.64;
    g += `<rect x="${x}" y="${y(v)}" width="${w}" height="${plotH - (y(v) - T)}" rx="3" fill="#2563EB"/><text x="${x + w / 2}" y="${H - 10}" text-anchor="middle" font-size="11" fill="currentColor">${esc(k)}</text>`;
  });
  return `<figure class="lt-fig"><figcaption>${esc(title)}</figcaption><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}: ${data.map(([k, v]) => `${k} ${v} ${unit}`).join(", ")}">${g}</svg></figure>`;
}

export const PAKET: Paket[] = [
  {
    id: "matematika", title: "TKA SD · Matematika", sub: "Bilangan, Geometri & Pengukuran, Data", minutes: 40,
    stims: {
      perpus: `<p>Diagram berikut menunjukkan banyak pengunjung perpustakaan desa selama satu pekan.</p>` +
        bars("Pengunjung perpustakaan desa (orang)", "orang", [["Senin", 30], ["Selasa", 45], ["Rabu", 25], ["Kamis", 60], ["Jumat", 40]], 70, 10),
    },
    qs: [
      { t: "pg", tag: "Bilangan · Level 1", q: "Urutan bilangan berikut dari yang **terkecil** adalah ….\n0,7; 3/5; 65%; 3/4",
        opts: ["3/5; 65%; 0,7; 3/4", "0,7; 3/5; 65%; 3/4", "3/5; 0,7; 65%; 3/4", "65%; 3/5; 3/4; 0,7"], ans: 0,
        why: "Samakan dulu ke desimal: 3/5 = 0,6; 65% = 0,65; 0,7; 3/4 = 0,75. Dari terkecil: 0,6 → 0,65 → 0,7 → 0,75.\n**Trik:** ubah semua ke bentuk yang sama (desimal atau persen) sebelum membandingkan." },
      { t: "pg", tag: "Bilangan · Level 1", q: "Hasil dari 2 1/4 − 3/4 adalah ….", opts: ["1 1/4", "1 1/2", "1 3/4", "2"], ans: 1,
        why: "Ubah ke pecahan biasa: 2 1/4 = 9/4. Lalu 9/4 − 3/4 = 6/4 = 1 2/4 = 1 1/2.\n**Trik:** penyebut sudah sama, cukup kurangkan pembilangnya." },
      { t: "pg", tag: "Bilangan · Level 1", q: "Hasil dari 2/3 × 18 adalah ….", opts: ["6", "9", "12", "27"], ans: 2,
        why: "2/3 × 18 = (18 : 3) × 2 = 6 × 2 = 12.\n**Trik:** bagi dulu dengan penyebut, baru kalikan pembilang. Angkanya jadi kecil dan mudah." },
      { t: "pg", tag: "Bilangan · Level 2", q: "Setiap botol berisi 3/4 liter jus jeruk. Banyak jus untuk mengisi 12 botol adalah … liter.", opts: ["8", "9", "10", "16"], ans: 1,
        why: "Modelkan ceritanya: 3/4 × 12 = (12 : 4) × 3 = 9 liter.\n**Trik:** kata \"setiap … untuk … botol\" berarti perkalian." },
      { t: "mcma", tag: "Bilangan · Level 2", q: "Bu Rina mempunyai 24 apel dan 40 jeruk. Buah itu dimasukkan ke beberapa keranjang sama banyak, sebanyak-banyaknya, tanpa sisa.\nPilih **semua** pernyataan yang benar!",
        opts: ["Banyak keranjang paling banyak 8.", "Setiap keranjang berisi 3 apel.", "Setiap keranjang berisi 4 jeruk.", "Jika hanya ada 4 keranjang, setiap keranjang berisi 10 jeruk."], ans: [0, 1, 3],
        why: "\"Sama banyak, sebanyak-banyaknya\" = FPB. FPB(24, 40) = 8 keranjang (benar). 24 : 8 = 3 apel (benar). 40 : 8 = 5 jeruk, bukan 4 (salah). 40 : 4 = 10 jeruk (benar).\n**Trik:** nilai setiap pilihan seperti soal benar/salah sendiri." },
      { t: "pg", tag: "Bilangan · Level 2", q: "Bus A berangkat dari terminal setiap 15 menit, bus B setiap 20 menit. Keduanya berangkat bersamaan pukul 06.00. Keduanya akan berangkat bersamaan lagi pukul ….", opts: ["06.35", "06.45", "07.00", "07.20"], ans: 2,
        why: "\"Bersamaan lagi\" = KPK. KPK(15, 20) = 60 menit. 06.00 + 60 menit = 07.00.\n**Trik:** \"bersamaan lagi\" → KPK; \"dibagi sama banyak\" → FPB." },
      { t: "kat", tag: "Bilangan · Level 3", labels: ["Benar", "Salah"],
        q: "Tiga siswa menghitung 1/2 + 1/4.\nRani: \"Hasilnya 2/6, karena pembilang dijumlah dan penyebut dijumlah.\"\nDoni: \"Hasilnya 3/4, karena 1/2 sama dengan 2/4.\"\nSinta: \"Hasilnya pasti lebih dari 1/2.\"\nTentukan Benar atau Salah setiap pernyataan!",
        stmts: ["Cara Rani benar.", "Cara Doni benar.", "Pernyataan Sinta benar."], ans: [1, 0, 0],
        why: "Penyebut harus disamakan dulu, tidak boleh dijumlah: cara Rani salah. 1/2 = 2/4, jadi 2/4 + 1/4 = 3/4: cara Doni benar. 3/4 lebih dari 1/2 (= 2/4): Sinta benar.\n**Trik:** uji setiap alasan dengan menghitung sendiri." },
      { t: "pg", tag: "Geometri · Level 1", q: "Sebuah bangun datar mempunyai ciri: dua pasang sisi sejajar, sisi yang berhadapan sama panjang, keempat sudutnya siku-siku, tetapi sisi yang bersebelahan tidak sama panjang. Bangun tersebut adalah ….", opts: ["persegi", "persegi panjang", "jajargenjang", "trapesium"], ans: 1,
        why: "Empat sudut siku-siku: persegi atau persegi panjang. Sisi bersebelahan tidak sama panjang: bukan persegi. Jadi persegi panjang.\n**Trik:** cocokkan ciri satu per satu lalu coret pilihan yang tidak sesuai." },
      { t: "pg", tag: "Pengukuran · Level 1", q: "Sebuah film dimulai pukul 13.45 dan berlangsung 1 jam 50 menit. Film selesai pukul ….", opts: ["14.35", "15.25", "15.35", "15.45"], ans: 2,
        why: "13.45 + 1 jam = 14.45. Lalu 14.45 + 50 menit = 15.35 (ingat: 60 menit = 1 jam).\n**Trik:** tambahkan jamnya dulu, baru menitnya." },
      { t: "pg", tag: "Pengukuran · Level 1", q: "Sudut terkecil yang dibentuk kedua jarum jam pada pukul 04.00 adalah ….", opts: ["90°", "100°", "120°", "140°"], ans: 2,
        why: "Antara dua angka berdekatan pada jam ada 30°. Pukul 04.00, jarum berjarak 4 angka: 4 × 30° = 120°." },
      { t: "pg", tag: "Pengukuran · Level 2", q: "Paman naik sepeda motor selama 2 jam 30 menit dan menempuh jarak 100 km. Kecepatan rata-rata Paman adalah … km/jam.", opts: ["25", "40", "50", "250"], ans: 1,
        why: "Kecepatan = jarak : waktu. 2 jam 30 menit = 2,5 jam. 100 : 2,5 = 40 km/jam.\n**Trik:** ubah menit ke jam dulu (30 menit = 0,5 jam)." },
      { t: "mcma", tag: "Pengukuran · Level 2", q: "Sebuah akuarium berbentuk balok berukuran 60 cm × 40 cm × 50 cm.\nPilih **semua** pernyataan yang benar!",
        opts: ["Volume akuarium 120.000 cm³.", "Akuarium penuh berisi 120 liter air.", "Jika terisi setengahnya, airnya 60 liter.", "Akuarium penuh berisi 1.200 liter air."], ans: [0, 1, 2],
        why: "V = 60 × 40 × 50 = 120.000 cm³ (benar). 1.000 cm³ = 1 liter, jadi 120 liter (benar), bukan 1.200 (salah). Setengahnya 60 liter (benar).\n**Trik:** hitung volume sekali, lalu pakai untuk semua pilihan." },
      { t: "kat", tag: "Pengukuran · Level 3", labels: ["Benar", "Salah"],
        q: "Lantai kelas berukuran 8 m × 6 m akan dipasang ubin berbentuk persegi dengan sisi 40 cm.\nTentukan Benar atau Salah setiap pernyataan!",
        stmts: ["Luas lantai kelas 48 m².", "Ubin yang diperlukan 300 buah.", "Jika sisi ubin 80 cm, banyak ubin yang diperlukan menjadi setengahnya."], ans: [0, 0, 1],
        why: "Luas lantai 8 × 6 = 48 m² (benar). Luas satu ubin 40 × 40 = 1.600 cm² = 0,16 m², jadi 48 : 0,16 = 300 ubin (benar). Ubin 80 cm luasnya 0,64 m², jadi 48 : 0,64 = 75 ubin, yaitu seperempatnya, bukan setengah (salah).\n**Trik:** sisi dua kali lebih panjang → luas empat kali lebih besar." },
      { t: "pg", tag: "Data · Level 1", stim: "perpus", q: "Selisih banyak pengunjung pada hari paling ramai dan hari paling sepi adalah … orang.", opts: ["25", "30", "35", "40"], ans: 2,
        why: "Paling ramai Kamis (60), paling sepi Rabu (25). Selisih 60 − 25 = 35 orang.\n**Trik:** baca skala sumbu dulu, lalu cari batang tertinggi dan terendah." },
      { t: "mcma", tag: "Data · Level 2", stim: "perpus", q: "Pilih **semua** pernyataan yang benar berdasarkan diagram!",
        opts: ["Jumlah pengunjung selama lima hari 200 orang.", "Pengunjung hari Kamis dua kali pengunjung hari Senin.", "Pengunjung Selasa dan Rabu digabung lebih banyak daripada pengunjung Kamis.", "Pengunjung hari Jumat 25% dari jumlah seluruh pengunjung."], ans: [0, 1, 2],
        why: "30 + 45 + 25 + 60 + 40 = 200 (benar). 60 = 2 × 30 (benar). 45 + 25 = 70, lebih dari 60 (benar). 40 dari 200 = 20%, bukan 25% (salah).\n**Trik:** tulis angka setiap batang di kertas buram, lalu cek pilihan satu per satu." },
      { t: "kat", tag: "Data · Level 3", stim: "perpus", labels: ["Benar", "Salah"], q: "Tentukan Benar atau Salah setiap pernyataan berdasarkan diagram!",
        stmts: ["Pengunjung Senin sampai Rabu sama banyak dengan pengunjung Kamis dan Jumat.", "Jika pengunjung Rabu bertambah 20 orang, Rabu menjadi hari paling ramai.", "Pengunjung hari Kamis 30% dari jumlah seluruh pengunjung."], ans: [0, 1, 0],
        why: "Senin–Rabu: 30 + 45 + 25 = 100; Kamis–Jumat: 60 + 40 = 100, sama (benar). Rabu jadi 45, masih kalah dari Kamis 60 (salah). 60 dari 200 = 30% (benar).\n**Trik:** \"paling ramai\" berarti tidak ada hari lain yang menyamai atau melebihi." },
    ],
  },
  {
    id: "bahasa-indonesia", title: "TKA SD · Bahasa Indonesia", sub: "Pemahaman tekstual, inferensial, evaluasi & apresiasi", minutes: 40,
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
    },
    qs: [
      { t: "pg", tag: "A.3 Bagan · PG", stim: "kompos", q: "Bagan langkah membuat kompos yang sesuai dengan paragraf (2) Teks 1 adalah ….",
        opts: ["memotong sampah → memasukkan ke ember → menabur tanah dan menyiram → menutup dan mengaduk", "memasukkan ke ember → memotong sampah → menabur tanah dan menyiram → menutup dan mengaduk", "memotong sampah → menabur tanah dan menyiram → memasukkan ke ember → menutup dan mengaduk", "menutup dan mengaduk → memotong sampah → memasukkan ke ember → menabur tanah dan menyiram"], ans: 0,
        why: "Lingkari kata penanda urutan: pertama (memotong), kedua (memasukkan ke ember), setelah itu (menabur tanah dan menyiram), terakhir (menutup dan mengaduk). Pilihan lain urutannya tertukar.\n**Trik:** urutan kotak yang tertukar sedikit saja tetap salah." },
      { t: "pg", tag: "A.4 Informasi tersurat · PG", stim: "kompos", q: "Berapa lama sampah berubah menjadi kompos?", opts: ["tiga hari", "satu minggu", "kira-kira satu bulan", "tiga bulan"], ans: 2,
        why: "Paragraf (3) menulis langsung: \"Setelah kira-kira satu bulan, sampah berubah menjadi kompos.\" \"Tiga hari\" adalah jadwal mengaduk, bukan lama pembuatan (pengecoh).\n**Trik:** ambil kata kunci pertanyaan, lalu pindai teks untuk menemukan kalimatnya." },
      { t: "mcma", tag: "A.1 Kosakata · MCMA", stim: "kompos", q: "Pilih **semua** kata yang merupakan istilah bidang pertanian!", opts: ["kompos", "pupuk", "imunisasi", "laba"], ans: [0, 1],
        why: "Kompos dan pupuk adalah istilah pertanian. Imunisasi termasuk bidang kesehatan, laba termasuk bidang ekonomi.\n**Trik:** kata yang beda kelompok biasanya pengecoh." },
      { t: "kat", tag: "C.2 Kesesuaian informasi · Kategori", stim: "kompos", labels: ["Sesuai", "Tidak Sesuai"], q: "Tentukan Sesuai atau Tidak Sesuai setiap pernyataan dengan isi Teks 1!",
        stmts: ["Kompos dapat dibuat dari sisa sayur dan kulit buah.", "Isi ember diaduk setiap hari.", "Kompos yang sudah jadi berbau busuk.", "Kompos membuat tanah menjadi gembur."], ans: [0, 1, 1, 0],
        why: "Pernyataan 1 dan 4 tertulis di paragraf (1): sesuai. Isi ember diaduk setiap tiga hari, bukan setiap hari: tidak sesuai. Kompos jadi \"tidak berbau\": tidak sesuai.\n**Trik:** satu kata yang berbeda (setiap hari ≠ setiap tiga hari) sudah membuat pernyataan tidak sesuai." },
      { t: "pg", tag: "A.4 Informasi tersurat · PG", stim: "raka", q: "Mengapa tanaman cabai Raka layu dan mati?", opts: ["Raka lupa menyiramnya setiap sore.", "Dasar pot tidak berlubang sehingga air menggenang dan akarnya membusuk.", "Pot cabai terkena tendangan kerikil.", "Bibit cabai yang ditanam Raka sudah tua."], ans: 1,
        why: "Paragraf (2): \"dasar pot itu tidak berlubang, sehingga air menggenang dan akar cabai membusuk.\" Pilihan lain tidak tertulis di teks.\n**Trik:** jawaban \"mengapa\" dicari dari kata penanda sebab-akibat seperti sehingga, karena." },
      { t: "pg", tag: "B.3 Makna ungkapan · PG", stim: "raka", q: "Makna ungkapan **bertangan dingin** pada paragraf (2) adalah ….", opts: ["tangannya selalu terasa dingin", "pandai merawat tanaman sehingga tumbuh subur", "tidak mau membantu orang lain", "suka bekerja pada malam hari"], ans: 1,
        why: "Kakek dijuluki bertangan dingin setelah berhasil berkebun. Ungkapan ini berarti orang yang pandai merawat tanaman sehingga tumbuh subur, bukan makna sebenarnya (tangan dingin).\n**Trik:** ungkapan tidak dimaknai kata per kata; lihat konteks kalimat di sekitarnya." },
      { t: "mcma", tag: "B.1 Watak tokoh · MCMA", stim: "raka", q: "Pilih **semua** watak Kakek yang tergambar dalam teks!", opts: ["sabar", "bijaksana", "pemarah", "sombong"], ans: [0, 1],
        why: "Kakek tersenyum melihat Raka kesal (sabar) dan memberi petunjuk agar Raka memeriksa pot sendiri (bijaksana). Kakek tidak marah, dan ia mengaku dulu sering gagal (rendah hati, bukan sombong).\n**Trik:** watak harus punya bukti berupa ucapan atau tindakan tokoh di teks." },
      { t: "pg", tag: "B.2 Perubahan karakter · PG", stim: "raka", q: "Perubahan sikap Raka dari awal sampai akhir cerita adalah ….", opts: ["dari sabar menjadi pemarah", "dari mudah putus asa menjadi mau belajar dari kesalahan", "dari rajin menjadi malas berkebun", "dari senang menjadi sedih"], ans: 1,
        why: "Awalnya Raka kesal dan berkata \"tidak berbakat berkebun\" (putus asa). Di akhir, ia memperbaiki pot dan berkata \"aku hanya perlu belajar dari kesalahan\".\n**Trik:** bandingkan sikap tokoh di paragraf pertama dengan paragraf terakhir." },
      { t: "pg", tag: "B.1 Amanat · PG", stim: "raka", q: "Amanat yang terkandung dalam Teks 2 adalah ….", opts: ["Rajinlah menanam cabai di pot.", "Jangan mudah menyerah, belajarlah dari kesalahan.", "Hormatilah kakek dan nenek.", "Jangan menendang kerikil sembarangan."], ans: 1,
        why: "Inti cerita: Raka gagal, menemukan penyebabnya, lalu berhasil. Kalimat penutupnya menegaskan pesan untuk belajar dari kesalahan.\n**Trik:** amanat berlaku untuk banyak orang, bukan hanya kejadian kecil di cerita." },
      { t: "pg", tag: "C.1 Relevansi · PG", stim: "raka", q: "Peristiwa Raka dalam Teks 2 relevan dengan kehidupan sehari-hari, yaitu ….", opts: ["Seorang anak membeli cabai di pasar bersama kakeknya.", "Seorang siswa memperbaiki cara belajarnya setelah nilainya kurang, lalu nilainya membaik.", "Seorang petani memanen cabai di sawah.", "Seorang anak menendang bola di halaman rumah."], ans: 1,
        why: "Inti peristiwa Raka: gagal, mencari penyebab, lalu memperbaiki diri. Pilihan B punya sikap yang sama. Pilihan lain hanya memakai benda atau tempat yang mirip (cabai, kakek) tanpa sikap yang sama.\n**Trik:** benda atau tempat yang sama belum tentu relevan; cari sikap atau nilai yang sama." },
      { t: "kat", tag: "C.3 Respons emosional · Kategori", stim: "raka", labels: ["Sesuai", "Tidak Sesuai"], q: "Tentukan Sesuai atau Tidak Sesuai setiap respons pembaca terhadap Teks 2!",
        stmts: ["Pembaca ikut kesal pada paragraf (1) karena tanaman Raka layu lagi.", "Pembaca merasa takut pada paragraf (2) karena Kakek memarahi Raka.", "Pembaca ikut lega pada paragraf (3) karena cabai Raka tumbuh segar."], ans: [0, 1, 0],
        why: "Paragraf (1) memuat kata kesal dan gerutu: respons kesal sesuai. Di paragraf (2) Kakek tersenyum, tidak marah: tidak sesuai. Paragraf (3) ditutup Raka tersenyum lebar karena berhasil: lega sesuai.\n**Trik:** respons harus beralasan; cari kata suasana di paragraf yang ditanyakan." },
      { t: "pg", tag: "A.3 Ikhtisar · PG", stim: "raka", q: "Ikhtisar yang tepat untuk Teks 2 adalah ….", opts: ["Raka gagal menanam cabai karena dasar pot tidak berlubang, lalu memperbaikinya dan berhasil.", "Raka membeli pupuk mahal sehingga cabainya tumbuh subur.", "Kakek menanam cabai untuk Raka karena Raka tidak berbakat berkebun.", "Raka berhenti berkebun karena tanamannya selalu mati."], ans: 0,
        why: "Ikhtisar memuat pokok isi tanpa menambah informasi. B menambah informasi (pupuk mahal), C dan D bertentangan dengan isi teks.\n**Trik:** ikhtisar tidak boleh menambah hal yang tidak ada di teks." },
      { t: "pg", tag: "A.2 Identifikasi objek · PG", stim: "benda", q: "Benda yang digambarkan dalam Teks 3 adalah ….", opts: ["kompas", "jam dinding", "timbangan", "kalender"], ans: 1,
        why: "Ciri kunci: menempel di dinding, berdetak, dua jarum panjang dan pendek menunjuk angka, memberi tahu waktu. Kompas juga berjarum, tetapi tidak berdetak dan menunjuk arah.\n**Trik:** ciri fungsi dan bunyi paling menentukan; satu ciri tidak cocok berarti coret pilihan itu." },
      { t: "kat", tag: "A.2 Identifikasi objek · Kategori", stim: "benda", labels: ["Sesuai", "Tidak Sesuai"], q: "Tentukan Sesuai atau Tidak Sesuai setiap pernyataan dengan Teks 3!",
        stmts: ["Kata \"berdetak\" menunjukkan bunyi benda itu.", "Benda itu berbentuk kotak.", "Fungsi benda itu menunjukkan arah mata angin."], ans: [0, 1, 1],
        why: "\"Berdetak … tik… tik…\" adalah bunyi: sesuai. Teks menyebut \"bulat dan pipih\", bukan kotak: tidak sesuai. Fungsinya memberi tahu waktu, bukan arah: tidak sesuai.\n**Trik:** cocokkan setiap pernyataan dengan kata ciri di teks." },
      { t: "pg", tag: "A.1 Kosakata umum-khusus · PG", q: "Kata yang maknanya paling **umum** (luas) adalah ….", opts: ["mangga", "buah", "rambutan", "durian"], ans: 1,
        why: "Mangga, rambutan, dan durian termasuk jenis buah. Jadi \"buah\" adalah kata umum, sisanya kata khusus.\n**Trik:** uji dengan kalimat \"… adalah salah satu jenis …\": mangga adalah salah satu jenis buah." },
    ],
  },
];

export const paketById = (id: string) => PAKET.find((p) => p.id === id);
