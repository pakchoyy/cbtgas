// Isi dua misi seed Tahap 2 (kode dari paket desain): MATH-FRAC-01 dan INDO-EVIDENCE-01.
// SEMUA butir berstatus DRAFT: dibuat sendiri, belum ditelaah pendidik, dan bukan soal TKA resmi.
// Kunci jawaban hanya dipakai di server (tidak pernah ditulis ke halaman sebelum anak menjawab).
export type Butir = {
  id: string; q: string; stim?: string; opts: string[]; ans: number; skill: string; why: string;
  petunjuk: [string, string, string];           // tingkat 1 arahan, tingkat 2 lebih spesifik, tingkat 3 langkah
  salah: Record<number, string>;                // alasan pilihan keliru yang lazim
};
export type Misi = {
  kode: string; judul: string; mapel: "Matematika" | "Bahasa Indonesia"; tag: string; lokasi: string;
  tujuan: string; skills: string[];
  stims: Record<string, string>;
  materi: Array<{ judul: string; isi: string[] }>;
  contoh: { stim?: string; soal: string; langkah: string[]; jawab: string };
  latihan: Butir[]; cek: Butir[]; tips: string[];
};
export const STATUS_KONTEN = "DRAFT, belum ditelaah pendidik";

export const MISI: Misi[] = [
  {
    kode: "MATH-FRAC-01", judul: "Pulau Pecahan", mapel: "Matematika", tag: "Bilangan · Level 1", lokasi: "Pulau Pecahan",
    tujuan: "Mengenali pecahan senilai, menyederhanakan, menjumlah, dan membandingkan pecahan sederhana.",
    skills: ["Pecahan senilai", "Menjumlah pecahan", "Membandingkan pecahan"],
    stims: {},
    materi: [
      { judul: "Pecahan senilai", isi: ["Pecahan senilai adalah pecahan yang nilainya sama walau tampilannya beda. Contoh: 1/2 sama dengan 2/4.", "Cara mendapatkannya: kalikan pembilang dan penyebut dengan bilangan yang sama. 1/2 × 2/2 = 2/4.", "Ingat: menambah angka yang sama (misalnya +1 di atas dan di bawah) tidak menghasilkan pecahan senilai."] },
      { judul: "Bentuk paling sederhana", isi: ["Pecahan sederhana didapat dengan membagi pembilang dan penyebut dengan bilangan yang sama sampai tidak bisa dibagi lagi.", "Contoh: 12/18, bagi 6 di atas dan di bawah, hasilnya 2/3."] },
      { judul: "Menjumlah dan membandingkan", isi: ["Penyebut sama: jumlahkan pembilangnya saja. 2/7 + 3/7 = 5/7.", "Penyebut beda: samakan dulu penyebutnya. 1/2 + 1/4 = 2/4 + 1/4 = 3/4.", "Membandingkan: samakan penyebut, lalu lihat pembilangnya. 2/3 = 4/6, jadi 2/3 lebih besar dari 1/2 (3/6)."] },
    ],
    contoh: { soal: "Hitung 1/3 + 1/6.", langkah: ["Penyebutnya beda (3 dan 6). Samakan dengan 6.", "1/3 = 2/6, karena 1 × 2 = 2 dan 3 × 2 = 6.", "Jumlahkan pembilang: 2/6 + 1/6 = 3/6.", "Sederhanakan: 3/6 = 1/2."], jawab: "1/2" },
    latihan: [
      { id: "MATH-FRAC-01-L1", q: "Pecahan yang senilai dengan 2/3 adalah ....", opts: ["4/6", "3/4", "2/6", "4/9"], ans: 0, skill: "Pecahan senilai",
        why: "2/3 dikali 2/2 menjadi 4/6, jadi nilainya sama.",
        petunjuk: ["Pecahan senilai didapat dengan mengalikan pembilang dan penyebut dengan bilangan yang sama.", "Coba kalikan 2/3 dengan 2/2. Berapa hasilnya?", "2 × 2 = 4 dan 3 × 2 = 6, jadi 2/3 = 4/6."],
        salah: { 1: "3/4 didapat dengan menambah 1 di atas dan di bawah. Itu bukan cara membuat pecahan senilai.", 2: "Hanya penyebut yang dikali 2. Pembilang juga harus dikali 2.", 3: "Ini dikali 2 di pembilang dan dikali 3 di penyebut. Bilangan pengalinya harus sama." } },
      { id: "MATH-FRAC-01-L2", q: "Bentuk paling sederhana dari 12/18 adalah ....", opts: ["6/9", "2/3", "4/6", "3/2"], ans: 1, skill: "Pecahan senilai",
        why: "12 dan 18 sama-sama habis dibagi 6. 12 ÷ 6 = 2 dan 18 ÷ 6 = 3, jadi 2/3. Pilihan lain senilai tetapi masih bisa disederhanakan.",
        petunjuk: ["Cari bilangan terbesar yang bisa membagi 12 dan 18.", "Coba bagi dengan 6.", "12 ÷ 6 = 2 dan 18 ÷ 6 = 3, jadi 2/3."],
        salah: { 0: "6/9 senilai dengan 12/18, tetapi masih bisa dibagi 3 lagi.", 2: "4/6 senilai dengan 12/18, tetapi masih bisa dibagi 2 lagi.", 3: "3/2 nilainya lebih dari 1. Pembilang dan penyebutnya tertukar." } },
      { id: "MATH-FRAC-01-L3", q: "1/2 + 1/4 = ....", opts: ["2/6", "2/4", "3/4", "1/8"], ans: 2, skill: "Menjumlah pecahan",
        why: "Samakan penyebut: 1/2 = 2/4. Lalu 2/4 + 1/4 = 3/4.",
        petunjuk: ["Penyebutnya beda, jadi samakan dulu.", "Ubah 1/2 menjadi pecahan berpenyebut 4.", "1/2 = 2/4, lalu 2/4 + 1/4 = 3/4."],
        salah: { 0: "Pembilang dan penyebut dijumlahkan langsung. Penyebut tidak boleh dijumlahkan.", 1: "Yang dijumlahkan hanya pembilang dan penyebutnya tetap, tetapi 1/2 belum diubah ke penyebut 4.", 3: "Ini hasil mengalikan 1/2 × 1/4. Soalnya penjumlahan." } },
      { id: "MATH-FRAC-01-L4", q: "Ayu makan 1/3 pizza dan Beni makan 1/6 pizza. Berapa bagian pizza yang mereka makan bersama?", opts: ["2/9", "1/2", "2/6", "1/9"], ans: 1, skill: "Menjumlah pecahan",
        why: "1/3 = 2/6. Jadi 2/6 + 1/6 = 3/6, yaitu 1/2 bagian pizza.",
        petunjuk: ["Kata \"bersama\" berarti dijumlahkan. Penyebutnya beda, jadi samakan dulu.", "Ubah 1/3 menjadi pecahan berpenyebut 6.", "1/3 = 2/6. Jumlahkan: 2/6 + 1/6 = 3/6, lalu sederhanakan menjadi 1/2."],
        salah: { 0: "Pembilang dan penyebut dijumlahkan langsung (1+1)/(3+6).", 2: "2/6 baru bagian Ayu. Bagian Beni (1/6) belum ditambahkan.", 3: "Ini hasil mengalikan penyebutnya. Penjumlahan tidak begitu." } },
    ],
    cek: [
      { id: "MATH-FRAC-01-C1", q: "Pecahan yang senilai dengan 3/5 adalah ....", opts: ["6/10", "4/6", "3/10", "5/3"], ans: 0, skill: "Pecahan senilai", why: "3/5 dikali 2/2 menjadi 6/10.", petunjuk: ["", "", ""], salah: { 1: "Ditambah 1 di atas dan di bawah, bukan dikali.", 2: "Hanya penyebut yang dikali 2.", 3: "Pembilang dan penyebut tertukar." } },
      { id: "MATH-FRAC-01-C2", q: "2/5 + 1/5 = ....", opts: ["3/10", "3/5", "2/5", "3/25"], ans: 1, skill: "Menjumlah pecahan", why: "Penyebut sama, jumlahkan pembilangnya: 2 + 1 = 3, penyebut tetap 5, jadi 3/5.", petunjuk: ["", "", ""], salah: { 0: "Penyebut ikut dijumlahkan. Penyebut yang sama cukup ditulis sekali.", 2: "Pembilang 1 belum ditambahkan.", 3: "Penyebut dikali. Itu bukan cara menjumlah." } },
      { id: "MATH-FRAC-01-C3", q: "Pecahan yang lebih besar dari 1/2 adalah ....", opts: ["2/5", "3/8", "4/6", "1/3"], ans: 2, skill: "Membandingkan pecahan", why: "1/2 = 3/6, dan 4/6 lebih besar dari 3/6. Pilihan lain lebih kecil dari 1/2.", petunjuk: ["", "", ""], salah: { 0: "2/5 = 0,4 sehingga lebih kecil dari 1/2.", 1: "3/8 lebih kecil dari 4/8, yaitu 1/2.", 3: "1/3 lebih kecil dari 1/2." } },
    ],
    tips: ["Ubah dulu semua pecahan ke penyebut yang sama sebelum menjumlah atau membandingkan.", "Pecahan senilai selalu didapat dengan mengali atau membagi di atas dan di bawah dengan bilangan yang sama.", "Setelah menjumlah, cek apakah hasilnya masih bisa disederhanakan."],
  },
  {
    kode: "INDO-EVIDENCE-01", judul: "Rumah Bukti", mapel: "Bahasa Indonesia", tag: "Teks informasi · Level 1", lokasi: "Rumah Bukti",
    tujuan: "Menemukan informasi dan bukti dalam teks, lalu menarik kesimpulan yang didukung bukti.",
    skills: ["Menemukan informasi", "Menemukan bukti dalam teks", "Menyimpulkan"],
    stims: {
      kebun: "Kebun Sekolah Kami. Setiap Jumat pagi, siswa kelas 6 merawat kebun sekolah. Mereka menyiram bayam dan sawi, lalu mencabut rumput di sela-sela bedengan. Bayam yang berumur tiga puluh hari sudah bisa dipanen. Hasil panen dijual di kantin dengan harga murah. Uangnya dipakai untuk membeli bibit baru. Berkat kebun itu, siswa belajar bekerja sama dan bertanggung jawab.",
      papan: "Pengumuman. Pak Danu memasang papan pengumuman di depan perpustakaan. Papan itu berisi jadwal kunjungan tiap kelas. Kelas 6 berkunjung pada hari Selasa. Siswa harus membawa kartu anggota. Pengunjung yang terlambat lebih dari sepuluh menit tidak boleh masuk.",
    },
    materi: [
      { judul: "Informasi tersurat", isi: ["Informasi tersurat tertulis jelas di dalam teks: siapa, apa, kapan, di mana.", "Caranya: baca pertanyaan, cari kata kuncinya di teks, lalu baca kalimat di sekitarnya."] },
      { judul: "Bukti dalam teks", isi: ["Bukti adalah kalimat dalam teks yang mendukung sebuah jawaban atau pernyataan.", "Cek jawabanmu: tunjuk satu kalimat yang membuatmu yakin. Kalau tidak ada kalimatnya, jawabanmu mungkin salah."] },
      { judul: "Menyimpulkan", isi: ["Kesimpulan adalah inti yang didukung oleh beberapa kalimat, bukan satu kata kunci saja.", "Hindari pilihan yang memakai kata terlalu kuat (selalu, tidak pernah) atau yang tidak disebut di teks."] },
    ],
    contoh: { stim: "kebun", soal: "Siapa yang merawat kebun sekolah setiap Jumat pagi?", langkah: ["Kata kunci: merawat kebun, Jumat pagi.", "Cari di teks: kalimat pertama menyebut \"siswa kelas 6 merawat kebun sekolah\".", "Bukti: \"Setiap Jumat pagi, siswa kelas 6 merawat kebun sekolah.\""], jawab: "Siswa kelas 6" },
    latihan: [
      { id: "INDO-EVIDENCE-01-L1", stim: "kebun", q: "Kapan siswa kelas 6 merawat kebun sekolah?", opts: ["Setiap Senin pagi", "Setiap Jumat pagi", "Setiap Jumat sore", "Setiap hari"], ans: 1, skill: "Menemukan informasi",
        why: "Kalimat pertama menyebut \"Setiap Jumat pagi, siswa kelas 6 merawat kebun sekolah.\"",
        petunjuk: ["Cari kata yang menunjukkan waktu di kalimat pertama.", "Baca kalimat pertama dengan teliti, termasuk bagian harinya dan waktu dalam sehari.", "Kalimat pertama: \"Setiap Jumat pagi\". Jadi hari Jumat dan waktunya pagi."],
        salah: { 0: "Hari Senin tidak disebut di teks.", 2: "Waktunya pagi, bukan sore.", 3: "Teks menyebut setiap Jumat, bukan setiap hari." } },
      { id: "INDO-EVIDENCE-01-L2", stim: "kebun", q: "Untuk apa uang hasil penjualan panen dipakai?", opts: ["Membeli seragam", "Membeli bibit baru", "Ditabung wali kelas", "Membayar listrik"], ans: 1, skill: "Menemukan informasi",
        why: "Teks menyebut \"Uangnya dipakai untuk membeli bibit baru.\"",
        petunjuk: ["Cari kalimat yang menyebut kata uang.", "Kalimat itu ada setelah kalimat tentang hasil panen dijual.", "\"Uangnya dipakai untuk membeli bibit baru.\""],
        salah: { 0: "Seragam tidak disebut di teks.", 2: "Wali kelas tidak disebut di teks.", 3: "Listrik tidak disebut di teks." } },
      { id: "INDO-EVIDENCE-01-L3", stim: "kebun", q: "Kalimat yang membuktikan bahwa bayam sudah bisa dipanen adalah ....", opts: ["Mereka menyiram bayam dan sawi.", "Bayam yang berumur tiga puluh hari sudah bisa dipanen.", "Hasil panen dijual di kantin.", "Berkat kebun itu, siswa belajar bekerja sama."], ans: 1, skill: "Menemukan bukti dalam teks",
        why: "Hanya kalimat ketiga yang langsung menyebut kapan bayam bisa dipanen.",
        petunjuk: ["Cari kalimat yang menyebut bayam bisa dipanen, bukan sekadar disiram.", "Perhatikan kalimat yang menyebut umur bayam.", "\"Bayam yang berumur tiga puluh hari sudah bisa dipanen.\""],
        salah: { 0: "Kalimat ini hanya menyebut kegiatan menyiram, bukan panen.", 2: "Kalimat ini tentang penjualan hasil panen, bukan bukti bayam siap dipanen.", 3: "Kalimat ini tentang manfaat bagi siswa." } },
      { id: "INDO-EVIDENCE-01-L4", stim: "kebun", q: "Kesimpulan yang paling sesuai dengan teks adalah ....", opts: ["Merawat kebun hanya membuat siswa lelah.", "Kebun sekolah memberi hasil panen dan pelajaran bagi siswa.", "Bayam tumbuh tanpa perlu dirawat.", "Siswa kelas lain yang merawat kebun."], ans: 1, skill: "Menyimpulkan",
        why: "Teks menyebut hasil panen yang dijual dan manfaat belajar bekerja sama serta bertanggung jawab.",
        petunjuk: ["Kesimpulan harus didukung beberapa kalimat dalam teks.", "Cari pilihan yang memuat hasil panen dan manfaat bagi siswa.", "Hasil panen dijual dan uangnya dipakai lagi, serta siswa belajar bekerja sama dan bertanggung jawab."],
        salah: { 0: "Teks tidak menyebut siswa lelah.", 2: "Teks menyebut siswa menyiram dan mencabut rumput, jadi bayam dirawat.", 3: "Teks menyebut siswa kelas 6." } },
    ],
    cek: [
      { id: "INDO-EVIDENCE-01-C1", stim: "papan", q: "Kelas 6 berkunjung ke perpustakaan pada hari ....", opts: ["Senin", "Selasa", "Rabu", "Jumat"], ans: 1, skill: "Menemukan informasi", why: "Teks menyebut \"Kelas 6 berkunjung pada hari Selasa.\"", petunjuk: ["", "", ""], salah: { 0: "Senin tidak disebut di teks.", 2: "Rabu tidak disebut di teks.", 3: "Jumat tidak disebut di teks pengumuman ini." } },
      { id: "INDO-EVIDENCE-01-C2", stim: "papan", q: "Kalimat yang membuktikan bahwa siswa harus membawa kartu anggota adalah ....", opts: ["Pak Danu memasang papan pengumuman di depan perpustakaan.", "Siswa harus membawa kartu anggota.", "Papan itu berisi jadwal kunjungan tiap kelas.", "Pengunjung yang terlambat tidak boleh masuk."], ans: 1, skill: "Menemukan bukti dalam teks", why: "Kalimat keempat langsung menyatakan siswa harus membawa kartu anggota.", petunjuk: ["", "", ""], salah: { 0: "Kalimat ini tentang siapa yang memasang papan.", 2: "Kalimat ini tentang isi papan.", 3: "Kalimat ini tentang keterlambatan." } },
      { id: "INDO-EVIDENCE-01-C3", stim: "papan", q: "Tujuan pengumuman ini yang paling tepat adalah ....", opts: ["Mengajak siswa membeli buku", "Mengatur kunjungan ke perpustakaan agar tertib", "Memberi tahu bahwa perpustakaan tutup", "Mengumumkan lomba membaca"], ans: 1, skill: "Menyimpulkan", why: "Pengumuman memuat jadwal, syarat membawa kartu, dan aturan keterlambatan: semuanya mengatur kunjungan.", petunjuk: ["", "", ""], salah: { 0: "Membeli buku tidak disebut.", 2: "Perpustakaan tidak tutup, justru ada jadwal kunjungan.", 3: "Lomba membaca tidak disebut." } },
    ],
    tips: ["Tunjuk satu kalimat di teks yang membuatmu yakin sebelum memilih jawaban.", "Cek pilihan yang memakai kata yang tidak ada di teks: biasanya itu pengecoh.", "Untuk kesimpulan, cari pilihan yang didukung lebih dari satu kalimat."],
  },
];
export const misiByKode = (k: string) => MISI.find((m) => m.kode.toLowerCase() === k.toLowerCase());
