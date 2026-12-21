import { UtbkQuestion } from '../types/eduvai';

/**
 * 45 unique extra practice questions (3 per topic across all 15 topic folders / 7 subtests)
 * added exclusively to the Bank Soal pool while keeping the official 160-question Try Out exact.
 */
export const EXTRA_BANK_QUESTIONS: UtbkQuestion[] = [
  // =====================================================================
  // PU — PENALARAN INDUKTIF (+3)
  // =====================================================================
  {
    id: 'pu-ind-ex-1',
    subtestId: 'penalaran-umum',
    subtest: 'Penalaran Umum',
    puSubgroup: 'Induktif',
    topicId: 'pu-induktif',
    topic: 'Penalaran Induktif',
    difficulty: 'Mudah',
    question:
      'Dalam enam bulan terakhir, penjualan sepeda listrik di Kota A meningkat 45% seiring dibukanya jalur khusus sepeda dan naiknya harga bahan bakar. Simpulan yang PALING MUNGKIN benar adalah...',
    options: [
      { label: 'A', text: 'Seluruh warga Kota A sudah beralih menggunakan sepeda listrik.' },
      { label: 'B', text: 'Harga bahan bakar tidak berpengaruh sama sekali terhadap keputusan pembelian kendaraan.' },
      { label: 'C', text: 'Ketersediaan jalur khusus dan kenaikan harga BBM berpotensi mendorong minat warga membeli sepeda listrik.' },
      { label: 'D', text: 'Penjualan mobil di Kota A pasti turun tepat 45% dalam periode yang sama.' },
      { label: 'E', text: 'Sepeda listrik akan dilarang beroperasi di jalan raya tahun depan.' },
    ],
    correctAnswer: 'C',
    structuredExplanation: {
      diketahui: ['Penjualan sepeda listrik naik 45% dalam 6 bulan.', 'Jalur khusus sepeda baru dibuka dan harga BBM meningkat.'],
      ditanyakan: 'Simpulan induktif yang paling mungkin benar.',
      alasanRumus: 'Gunakan bahasa moderat ("berpotensi") dan hindari klaim absolut di luar bukti.',
      langkahVertikal: [
        'Opsi A dan D membuat klaim mutlak/angka pasti yang tidak ada di teks.',
        'Opsi B bertentangan dengan konteks teks, opsi E tidak relevan.',
        'Opsi C merangkum kedua faktor secara proporsional dengan kata "berpotensi".',
      ],
      kesimpulan: 'Jawaban yang benar adalah C.',
    },
    quickTip: 'Pilih simpulan induktif dengan kata moderat seperti "berpotensi" atau "cenderung".',
  },
  {
    id: 'pu-ind-ex-2',
    subtestId: 'penalaran-umum',
    subtest: 'Penalaran Umum',
    puSubgroup: 'Induktif',
    topicId: 'pu-induktif',
    topic: 'Penalaran Induktif',
    difficulty: 'Sedang',
    question:
      'Peneliti menyatakan bahwa siswa yang rutin sarapan sebelum sekolah memperoleh nilai ujian lebih tinggi dibandingkan yang tidak sarapan. Manakah pernyataan yang PALING MEMPERLEMAH klaim sebab-akibat tersebut?',
    options: [
      { label: 'A', text: 'Sarapan bergizi umumnya terdiri atas karbohidrat kompleks dan protein.' },
      { label: 'B', text: 'Sebagian siswa membawa bekal roti dari rumah ke sekolah.' },
      { label: 'C', text: 'Siswa yang rutin sarapan cenderung berasal dari keluarga dengan pola tidur teratur dan akses bimbingan belajar yang lebih baik.' },
      { label: 'D', text: 'Banyak kantin sekolah menjual makanan ringan pada jam istirahat pertama.' },
      { label: 'E', text: 'Ujian sekolah dilaksanakan pada pagi hari pukul 07.30 WIB.' },
    ],
    correctAnswer: 'C',
    structuredExplanation: {
      diketahui: ['Klaim: rutin sarapan menyebabkan nilai ujian lebih tinggi.'],
      ditanyakan: 'Pernyataan yang paling memperlemah klaim.',
      alasanRumus: 'Cari variabel perancu (faktor ketiga) yang dapat menjelaskan tingginya nilai tanpa disebabkan langsung oleh sarapan.',
      langkahVertikal: [
        'Opsi C memperkenalkan faktor lain: pola tidur teratur dan bimbingan belajar.',
        'Faktor tersebut membuat hubungan sarapan → nilai tidak dapat dipastikan bersifat kausal langsung.',
      ],
      kesimpulan: 'Jawaban yang benar adalah C.',
    },
    quickTip: 'Cara tercepat memperlemah kausalitas: temukan penyebab alternatif.',
  },
  {
    id: 'pu-ind-ex-3',
    subtestId: 'penalaran-umum',
    subtest: 'Penalaran Umum',
    puSubgroup: 'Induktif',
    topicId: 'pu-induktif',
    topic: 'Penalaran Induktif',
    difficulty: 'HOTS',
    question:
      'Penerapan sistem kerja hibrida di lima perusahaan teknologi meningkatkan kepuasan karyawan hingga 30%, tetapi tidak mengubah produktivitas tim riset. Manakah pernyataan yang PALING MEMPERKUAT efektivitas kerja hibrida untuk efisiensi kantor?',
    options: [
      { label: 'A', text: 'Biaya listrik dan sewa ruang kantor bulanan turun 28% sejak sistem hibrida diterapkan.' },
      { label: 'B', text: 'Beberapa karyawan tetap memilih datang ke kantor setiap hari Senin.' },
      { label: 'C', text: 'Harga laptop mengalami sedikit kenaikan di pasar global.' },
      { label: 'D', text: 'Perusahaan kompetitor masih menerapkan sistem kerja penuh dari kantor.' },
      { label: 'E', text: 'Tim riset membutuhkan waktu rapat lebih singkat di hari Jumat.' },
    ],
    correctAnswer: 'A',
    structuredExplanation: {
      diketahui: ['Kerja hibrida menaikkan kepuasan 30% dan menjaga produktivitas tetap stabil.'],
      ditanyakan: 'Pernyataan yang paling memperkuat efektivitas efisiensi kantor.',
      alasanRumus: 'Bukti tambahan searah (penghematan biaya operasional tanpa menurunkan output) memperkuat argumen efisiensi.',
      langkahVertikal: [
        'Opsi A menyajikan data konkret penurunan biaya operasional 28%.',
        'Opsi B–E tidak memberi bukti kuat tentang efisiensi operasional kantor.',
      ],
      kesimpulan: 'Jawaban yang benar adalah A.',
    },
    quickTip: 'Cari opsi yang menambahkan dampak terukur searah dengan klaim utama.',
  },

  // =====================================================================
  // PU — PENALARAN DEDUKTIF (+3)
  // =====================================================================
  {
    id: 'pu-ded-ex-1',
    subtestId: 'penalaran-umum',
    subtest: 'Penalaran Umum',
    puSubgroup: 'Deduktif',
    topicId: 'pu-deduktif',
    topic: 'Penalaran Deduktif',
    difficulty: 'Mudah',
    question:
      'Premis 1: Semua anggota klub robotika wajib mengikuti pelatihan pemrograman.\nPremis 2: Raka adalah anggota klub robotika.\nSimpulan yang sah adalah...',
    options: [
      { label: 'A', text: 'Raka tidak mengikuti pelatihan pemrograman.' },
      { label: 'B', text: 'Raka wajib mengikuti pelatihan pemrograman.' },
      { label: 'C', text: 'Semua peserta pelatihan pemrograman adalah anggota klub robotika.' },
      { label: 'D', text: 'Sebagian anggota klub robotika tidak pandai memprogram.' },
      { label: 'E', text: 'Raka pasti menjadi ketua klub robotika.' },
    ],
    correctAnswer: 'B',
    structuredExplanation: {
      diketahui: ['p: anggota klub robotika', 'q: wajib mengikuti pelatihan pemrograman', 'Fakta: Raka memenuhi p.'],
      ditanyakan: 'Simpulan deduktif yang sah.',
      alasanRumus: 'Terapkan Modus Ponens: dari p ⇒ q dan p, simpulkan q.',
      rumusLatex: '(p \\Rightarrow q) \\land p \\;\\therefore\\; q',
      langkahVertikal: [
        'Karena Raka adalah anggota klub robotika, syarat p terpenuhi.',
        'Maka Raka wajib mengikuti pelatihan pemrograman.',
      ],
      kesimpulan: 'Jawaban yang benar adalah B.',
    },
    quickTip: 'Jangan membalik arah implikasi "Semua A adalah B" menjadi "Semua B adalah A".',
  },
  {
    id: 'pu-ded-ex-2',
    subtestId: 'penalaran-umum',
    subtest: 'Penalaran Umum',
    puSubgroup: 'Deduktif',
    topicId: 'pu-deduktif',
    topic: 'Penalaran Deduktif',
    difficulty: 'Sedang',
    question:
      'Pernyataan yang EKUIVALEN dengan: "Jika koneksi internet stabil, maka presentasi berjalan lancar" adalah...',
    options: [
      { label: 'A', text: 'Jika koneksi internet tidak stabil, maka presentasi tidak berjalan lancar.' },
      { label: 'B', text: 'Jika presentasi berjalan lancar, maka koneksi internet stabil.' },
      { label: 'C', text: 'Jika presentasi tidak berjalan lancar, maka koneksi internet tidak stabil.' },
      { label: 'D', text: 'Koneksi internet stabil dan presentasi tidak berjalan lancar.' },
      { label: 'E', text: 'Koneksi internet tidak stabil dan presentasi berjalan lancar.' },
    ],
    correctAnswer: 'C',
    structuredExplanation: {
      diketahui: ['p: koneksi internet stabil', 'q: presentasi berjalan lancar'],
      ditanyakan: 'Bentuk pernyataan yang ekuivalen dengan p ⇒ q.',
      alasanRumus: 'Implikasi ekuivalen dengan kontraposisinya (¬q ⇒ ¬p).',
      rumusLatex: 'p \\Rightarrow q \\;\\equiv\\; \\neg q \\Rightarrow \\neg p',
      langkahVertikal: [
        '¬q: presentasi tidak berjalan lancar.',
        '¬p: koneksi internet tidak stabil.',
        'Gabungkan: Jika presentasi tidak berjalan lancar, maka koneksi internet tidak stabil.',
      ],
      kesimpulan: 'Jawaban yang benar adalah C.',
    },
    quickTip: 'Untuk mencari ekuivalensi implikasi, balik posisi lalu negasikan keduanya.',
  },
  {
    id: 'pu-ded-ex-3',
    subtestId: 'penalaran-umum',
    subtest: 'Penalaran Umum',
    puSubgroup: 'Deduktif',
    topicId: 'pu-deduktif',
    topic: 'Penalaran Deduktif',
    difficulty: 'HOTS',
    question:
      'Premis 1: Jika peserta lolos seleksi administrasi, maka ia mengikuti tes wawancara.\nPremis 2: Jika ia mengikuti tes wawancara, maka ia memperoleh kartu evaluasi.\nPremis 3: Dini tidak memperoleh kartu evaluasi.\nSimpulan yang PALING tepat adalah...',
    options: [
      { label: 'A', text: 'Dini lolos seleksi administrasi namun tidak hadir wawancara.' },
      { label: 'B', text: 'Dini tidak lolos seleksi administrasi.' },
      { label: 'C', text: 'Dini mengikuti tes wawancara tetapi nilainya rendah.' },
      { label: 'D', text: 'Semua peserta memperoleh kartu evaluasi.' },
      { label: 'E', text: 'Tidak dapat disimpulkan status seleksi administrasi Dini.' },
    ],
    correctAnswer: 'B',
    structuredExplanation: {
      diketahui: ['p ⇒ q dan q ⇒ r, sehingga p ⇒ r.', 'Fakta: ¬r (Dini tidak memperoleh kartu evaluasi).'],
      ditanyakan: 'Simpulan yang sah dari ketiga premis.',
      alasanRumus: 'Gunakan silogisme hipotetis lalu Modus Tollens.',
      rumusLatex: '(p \\Rightarrow r) \\land \\neg r \\;\\therefore\\; \\neg p',
      langkahVertikal: [
        'Rantai: Lolos administrasi (p) ⇒ Wawancara (q) ⇒ Kartu evaluasi (r).',
        'Karena ¬r terjadi, maka ¬p pasti terjadi.',
      ],
      kesimpulan: 'Dini tidak lolos seleksi administrasi (B).',
    },
    quickTip: 'Rangkai semua premis menjadi satu panah panjang, lalu cocokkan fakta.',
  },

  // =====================================================================
  // PU — PENALARAN KUANTITATIF (+3)
  // =====================================================================
  {
    id: 'pu-kuant-ex-1',
    subtestId: 'penalaran-umum',
    subtest: 'Penalaran Umum',
    puSubgroup: 'Kuantitatif',
    topicId: 'pu-kuantitatif',
    topic: 'Penalaran Kuantitatif',
    difficulty: 'Mudah',
    question: 'Tentukan suku berikutnya dari pola bilangan: 3, 6, 11, 18, 27, ...',
    options: [
      { label: 'A', text: '35' },
      { label: 'B', text: '36' },
      { label: 'C', text: '38' },
      { label: 'D', text: '40' },
      { label: 'E', text: '42' },
    ],
    correctAnswer: 'C',
    structuredExplanation: {
      diketahui: ['Barisan: 3, 6, 11, 18, 27.'],
      ditanyakan: 'Suku ke-6.',
      alasanRumus: 'Cek selisih berurutan (pola bertingkat).',
      langkahVertikal: [
        '6 - 3 = +3',
        '11 - 6 = +5',
        '18 - 11 = +7',
        '27 - 18 = +9',
        'Selisih bertambah +2 setiap langkah, sehingga selisih berikutnya +11.',
        '27 + 11 = 38.',
      ],
      kesimpulan: 'Suku berikutnya adalah 38 (C).',
    },
    quickTip: 'Selalu tulis selisih antar suku tepat di bawah barisan.',
  },
  {
    id: 'pu-kuant-ex-2',
    subtestId: 'penalaran-umum',
    subtest: 'Penalaran Umum',
    puSubgroup: 'Kuantitatif',
    topicId: 'pu-kuantitatif',
    topic: 'Penalaran Kuantitatif',
    difficulty: 'Sedang',
    question:
      'Sebuah jaket seharga Rp200.000 mendapat diskon 20%, lalu didiskon tambahan 25% dari harga setelah diskon pertama. Harga akhir jaket tersebut adalah...',
    options: [
      { label: 'A', text: 'Rp110.000' },
      { label: 'B', text: 'Rp120.000' },
      { label: 'C', text: 'Rp125.000' },
      { label: 'D', text: 'Rp130.000' },
      { label: 'E', text: 'Rp140.000' },
    ],
    correctAnswer: 'B',
    structuredExplanation: {
      diketahui: ['Harga awal = Rp200.000', 'Diskon bertingkat: d₁ = 20%, d₂ = 25%'],
      ditanyakan: 'Harga akhir.',
      alasanRumus: 'Gunakan faktor pengali berurutan P_akhir = P₀ × (1 - d₁)(1 - d₂).',
      rumusLatex: 'P_{\\text{akhir}} = 200.000 \\times 0{,}8 \\times 0{,}75',
      langkahVertikal: [
        'Setelah diskon 20%: Rp200.000 × 0,8 = Rp160.000.',
        'Setelah diskon 25%: Rp160.000 × 0,75 = Rp120.000.',
      ],
      kesimpulan: 'Harga akhir jaket adalah Rp120.000 (B).',
    },
    quickTip: 'Diskon 20% + 25% TIDAK sama dengan 45%, melainkan 40% total.',
  },
  {
    id: 'pu-kuant-ex-3',
    subtestId: 'penalaran-umum',
    subtest: 'Penalaran Umum',
    puSubgroup: 'Kuantitatif',
    topicId: 'pu-kuantitatif',
    topic: 'Penalaran Kuantitatif',
    difficulty: 'HOTS',
    question:
      'Renovasi ruang kelas dapat diselesaikan oleh 8 pekerja dalam waktu 15 hari. Jika pimpinan proyek ingin pekerjaan selesai lebih cepat dengan menambah 4 pekerja (total 12 pekerja), berapa hari pekerjaan itu akan selesai?',
    options: [
      { label: 'A', text: '8 hari' },
      { label: 'B', text: '9 hari' },
      { label: 'C', text: '10 hari' },
      { label: 'D', text: '11 hari' },
      { label: 'E', text: '12 hari' },
    ],
    correctAnswer: 'C',
    structuredExplanation: {
      diketahui: ['n₁ = 8 pekerja, t₁ = 15 hari', 'n₂ = 8 + 4 = 12 pekerja'],
      ditanyakan: 'Waktu selesai t₂.',
      alasanRumus: 'Jumlah pekerja dan waktu berbanding terbalik: n₁ × t₁ = n₂ × t₂.',
      rumusLatex: '8 \\times 15 = 12 \\times t_2',
      langkahVertikal: [
        '120 = 12 × t₂',
        't₂ = 120 / 12 = 10 hari.',
      ],
      kesimpulan: 'Pekerjaan selesai dalam 10 hari (C).',
    },
    quickTip: 'Cek apakah soal menyebut "menjadi 12 pekerja" atau "ditambah 12 pekerja".',
  },

  // =====================================================================
  // PPU — MAKNA KATA (+3)
  // =====================================================================
  {
    id: 'ppu-mak-ex-1',
    subtestId: 'pengetahuan-pemahaman-umum',
    subtest: 'Pengetahuan dan Pemahaman Umum',
    topicId: 'ppu-makna',
    topic: 'Makna Kata, Sinonim & Asosiasi',
    difficulty: 'Mudah',
    question:
      'Sinonim paling tepat untuk kata "valid" dalam kalimat "Data survei tersebut sudah valid untuk dijadikan dasar kebijakan" adalah...',
    options: [
      { label: 'A', text: 'Sahih' },
      { label: 'B', text: 'Rumit' },
      { label: 'C', text: 'Sementara' },
      { label: 'D', text: 'Rahasia' },
      { label: 'E', text: 'Singkat' },
    ],
    correctAnswer: 'A',
    structuredExplanation: {
      diketahui: ['Kalimat konteks penelitian/kebijakan dengan kata "valid".'],
      ditanyakan: 'Sinonim yang tepat.',
      alasanRumus: 'Pilih kata dengan kelas kata adjektiva dan makna setara di KBBI.',
      langkahVertikal: [
        'Menurut KBBI, "valid" berarti sahih atau sesuai dengan cara yang semestinya.',
        'Uji substitusi: "Data survei tersebut sudah sahih..." tetap utuh maknanya.',
      ],
      kesimpulan: 'Jawaban yang benar adalah A.',
    },
    quickTip: 'Biasakan mengecek padanan istilah akademik di KBBI seperti sahih, mangkus, sangkil.',
  },
  {
    id: 'ppu-mak-ex-2',
    subtestId: 'pengetahuan-pemahaman-umum',
    subtest: 'Pengetahuan dan Pemahaman Umum',
    topicId: 'ppu-makna',
    topic: 'Makna Kata, Sinonim & Asosiasi',
    difficulty: 'Sedang',
    question: 'Manakah pasangan kata yang memiliki hubungan makna PALING SERUPA dengan "Termometer : Suhu"?',
    options: [
      { label: 'A', text: 'Sepatu : Kaki' },
      { label: 'B', text: 'Barometer : Tekanan Udara' },
      { label: 'C', text: 'Kertas : Pena' },
      { label: 'D', text: 'Dokter : Rumah Sakit' },
      { label: 'E', text: 'Kompor : Masakan' },
    ],
    correctAnswer: 'B',
    structuredExplanation: {
      diketahui: ['Termometer adalah alat untuk mengukur suhu.'],
      ditanyakan: 'Pasangan dengan relasi identik.',
      alasanRumus: 'Gunakan pola relasi "alat ukur : besaran yang diukur".',
      langkahVertikal: [
        'Barometer adalah alat ukur untuk tekanan udara.',
        'Opsi lain bukan hubungan alat ukur dan besaran.',
      ],
      kesimpulan: 'Jawaban yang benar adalah B.',
    },
    quickTip: 'Buat satu kalimat jembatan spesifik untuk pasangan kata soal.',
  },
  {
    id: 'ppu-mak-ex-3',
    subtestId: 'pengetahuan-pemahaman-umum',
    subtest: 'Pengetahuan dan Pemahaman Umum',
    topicId: 'ppu-makna',
    topic: 'Makna Kata, Sinonim & Asosiasi',
    difficulty: 'HOTS',
    question:
      'Frasa bercetak miring pada kalimat "Kritik pedas dari dewan juri membuat peserta segera memperbaiki karyanya" mengalami perubahan makna jenis...',
    options: [
      { label: 'A', text: 'Generalisasi (meluas)' },
      { label: 'B', text: 'Spesialisasi (menyempit)' },
      { label: 'C', text: 'Sinestesia' },
      { label: 'D', text: 'Ameliorasi' },
      { label: 'E', text: 'Eufemisme' },
    ],
    correctAnswer: 'C',
    structuredExplanation: {
      diketahui: ['Frasa: "kritik pedas" (indra pengecap dipakai untuk tanggapan pendengaran/lisan).'],
      ditanyakan: 'Jenis perubahan makna.',
      alasanRumus: 'Sinestesia terjadi ketika dua tanggapan indra dipertukarkan.',
      langkahVertikal: [
        '"Pedas" berasal dari indra pengecap.',
        '"Kritik" diterima oleh indra pendengaran/pemahaman.',
        'Pertukaran tanggapan antarindra disebut sinestesia.',
      ],
      kesimpulan: 'Jawaban yang benar adalah C.',
    },
    quickTip: 'Contoh klasik sinestesia: suara manis, wajah dingin, kata-kata tajam.',
  },

  // =====================================================================
  // PPU — STRUKTUR & AFIKSASI (+3)
  // =====================================================================
  {
    id: 'ppu-str-ex-1',
    subtestId: 'pengetahuan-pemahaman-umum',
    subtest: 'Pengetahuan dan Pemahaman Umum',
    topicId: 'ppu-struktur',
    topic: 'Afiksasi, Frasa & Hubungan Antarparagraf',
    difficulty: 'Mudah',
    question:
      'Kalimat inti dari "Pagi tadi, para peneliti muda di laboratorium biologi itu menemukan metode pengawetan baru." adalah...',
    options: [
      { label: 'A', text: 'Pagi tadi menemukan metode.' },
      { label: 'B', text: 'Para peneliti menemukan metode.' },
      { label: 'C', text: 'Laboratorium biologi itu baru.' },
      { label: 'D', text: 'Peneliti muda di laboratorium.' },
      { label: 'E', text: 'Metode pengawetan di laboratorium.' },
    ],
    correctAnswer: 'B',
    structuredExplanation: {
      diketahui: ['Keterangan waktu: Pagi tadi', 'Subjek inti: para peneliti', 'Predikat: menemukan', 'Objek inti: metode.'],
      ditanyakan: 'Kalimat inti (S-P-O).',
      alasanRumus: 'Buang keterangan waktu, tempat, dan perluasan atributif.',
      langkahVertikal: [
        'S = Para peneliti',
        'P = menemukan',
        'O = metode.',
      ],
      kesimpulan: 'Kalimat intinya adalah "Para peneliti menemukan metode." (B).',
    },
    quickTip: 'Kalimat inti selalu utuh secara makna dan hanya menyisakan unsur S–P (–O).',
  },
  {
    id: 'ppu-str-ex-2',
    subtestId: 'pengetahuan-pemahaman-umum',
    subtest: 'Pengetahuan dan Pemahaman Umum',
    topicId: 'ppu-struktur',
    topic: 'Afiksasi, Frasa & Hubungan Antarparagraf',
    difficulty: 'Sedang',
    question:
      'Kata "menghampiri" memiliki kesamaan fungsi makna imbuhan meN-i dengan kata pada kalimat mana?',
    options: [
      { label: 'A', text: 'Ayah membelikan adik tas sekolah baru.' },
      { label: 'B', text: 'Panitia mendatangi rumah warga untuk membagikan undangan.' },
      { label: 'C', text: 'Pelatih menjelaskan strategi pertandingan kepada tim.' },
      { label: 'D', text: 'Desainer itu memperindah ruang baca dengan lampu hangat.' },
      { label: 'E', text: 'Petugas merapikan arsip lama di lemari.' },
    ],
    correctAnswer: 'B',
    structuredExplanation: {
      diketahui: ['"menghampiri" = bergerak menuju/mendekati suatu lokasi atau objek (makna lokatif).'],
      ditanyakan: 'Kata dengan fungsi imbuhan meN-i serupa.',
      alasanRumus: 'Imbuhan meN-i yang menyatakan menuju lokasi sejajar dengan "mendatangi".',
      langkahVertikal: [
        '"membelikan" dan "menjelaskan" memakai meN-kan (benefaktif/kausatif).',
        '"mendatangi" bermakna menuju tempat tertentu (lokatif), identik dengan "menghampiri".',
      ],
      kesimpulan: 'Jawaban yang benar adalah B.',
    },
    quickTip: 'Bedakan meN-kan (melakukan untuk/membuat jadi) dan meN-i (menuju tempat/berulang).',
  },
  {
    id: 'ppu-str-ex-3',
    subtestId: 'pengetahuan-pemahaman-umum',
    subtest: 'Pengetahuan dan Pemahaman Umum',
    topicId: 'ppu-struktur',
    topic: 'Afiksasi, Frasa & Hubungan Antarparagraf',
    difficulty: 'HOTS',
    question:
      'Paragraf 1 menguraikan pesatnya pertumbuhan energi surya di wilayah perkotaan. Paragraf 2 diawali kalimat "Meski demikian, biaya penyimpanan baterai skala besar masih menjadi kendala utama." Hubungan kedua paragraf tersebut adalah...',
    options: [
      { label: 'A', text: 'Penambahan contoh pendukung.' },
      { label: 'B', text: 'Kronologi urutan waktu.' },
      { label: 'C', text: 'Pertentangan atau pembatasan argumen.' },
      { label: 'D', text: 'Pengulangan simpulan paragraf pertama.' },
      { label: 'E', text: 'Definisi istilah teknis.' },
    ],
    correctAnswer: 'C',
    structuredExplanation: {
      diketahui: ['Konjungsi pembuka paragraf 2: "Meski demikian".'],
      ditanyakan: 'Hubungan logis antarparagraf.',
      alasanRumus: '"Meski demikian", "namun", dan "sebaliknya" menandai hubungan pertentangan/pembatasan.',
      langkahVertikal: [
        'Paragraf 1 bernada positif (pertumbuhan pesat).',
        'Paragraf 2 memunculkan kendala (biaya baterai).',
        'Maka hubungan keduanya adalah pertentangan/pembatasan.',
      ],
      kesimpulan: 'Jawaban yang benar adalah C.',
    },
    quickTip: 'Perhatikan selalu konjungsi di awal kalimat pertama paragraf kedua.',
  },

  // =====================================================================
  // PBM — KALIMAT EFEKTIF (+3)
  // =====================================================================
  {
    id: 'pbm-ef-ex-1',
    subtestId: 'pemahaman-bacaan-menulis',
    subtest: 'Pemahaman Bacaan dan Menulis',
    topicId: 'pbm-efektif',
    topic: 'Kalimat Efektif & Kejelasan Subjek-Predikat',
    difficulty: 'Mudah',
    question: 'Manakah di bawah ini yang merupakan kalimat efektif?',
    options: [
      { label: 'A', text: 'Para siswa-siswa diminta berkumpul di lapangan.' },
      { label: 'B', text: 'Kami sangat bangga sekali atas prestasi tim sekolah.' },
      { label: 'C', text: 'Seluruh peserta wajib membawa kartu ujian asli.' },
      { label: 'D', text: 'Demi untuk kelancaran acara, hadirin harap tenang.' },
      { label: 'E', text: 'Peserta yang telah selesai supaya segera keluar ruangan.' },
    ],
    correctAnswer: 'C',
    structuredExplanation: {
      diketahui: ['Uji pleonasme dan kelengkapan S-P pada opsi A–E.'],
      ditanyakan: 'Kalimat paling efektif.',
      alasanRumus: 'Hindari bentuk jamak ganda, penguat ganda, dan preposisi ganda.',
      langkahVertikal: [
        'A: "Para siswa-siswa" mubazir.',
        'B: "sangat bangga sekali" mubazir.',
        'D: "Demi untuk" mubazir.',
        'E: tidak memiliki predikat utama yang jelas.',
        'C: S (Seluruh peserta) + P (wajib membawa) + O (kartu ujian asli).',
      ],
      kesimpulan: 'Kalimat efektif adalah C.',
    },
    quickTip: 'Hapus kata ganda yang memiliki fungsi makna sama.',
  },
  {
    id: 'pbm-ef-ex-2',
    subtestId: 'pemahaman-bacaan-menulis',
    subtest: 'Pemahaman Bacaan dan Menulis',
    topicId: 'pbm-efektif',
    topic: 'Kalimat Efektif & Kejelasan Subjek-Predikat',
    difficulty: 'Sedang',
    question:
      'Perbaikan paling tepat untuk kalimat "Walaupun anggaran terbatas, tetapi kegiatan bakti sosial tetap terlaksana dengan baik." adalah...',
    options: [
      { label: 'A', text: 'Walaupun anggaran terbatas, kegiatan bakti sosial tetap terlaksana dengan baik.' },
      { label: 'B', text: 'Walaupun anggaran terbatas, namun kegiatan bakti sosial tetap terlaksana.' },
      { label: 'C', text: 'Meskipun anggaran terbatas, tetapi kegiatan bakti sosial tetap terlaksana.' },
      { label: 'D', text: 'Anggaran terbatas tetapi walaupun demikian kegiatan tetap terlaksana.' },
      { label: 'E', text: 'Walaupun demikian anggaran terbatas tetapi tetap terlaksana.' },
    ],
    correctAnswer: 'A',
    structuredExplanation: {
      diketahui: ['Konjungsi ganda: "Walaupun ..., tetapi ...".'],
      ditanyakan: 'Perbaikan kalimat efektif.',
      alasanRumus: 'Dalam satu kalimat majemuk bertingkat cukup gunakan satu konjungsi pertentangan.',
      langkahVertikal: [
        'Hilangkan kata "tetapi" setelah koma.',
        'Hasilnya: "Walaupun anggaran terbatas, kegiatan bakti sosial tetap terlaksana dengan baik."',
      ],
      kesimpulan: 'Jawaban yang benar adalah A.',
    },
    quickTip: 'Pasangan "walaupun/meskipun ... tetapi/namun" selalu salah dalam PBM.',
  },
  {
    id: 'pbm-ef-ex-3',
    subtestId: 'pemahaman-bacaan-menulis',
    subtest: 'Pemahaman Bacaan dan Menulis',
    topicId: 'pbm-efektif',
    topic: 'Kalimat Efektif & Kejelasan Subjek-Predikat',
    difficulty: 'HOTS',
    question: 'Kalimat manakah yang memenuhi syarat keparalelan bentuk kata?',
    options: [
      { label: 'A', text: 'Tahap proyek meliputi perencanaan, pelaksanaan, dan mengevaluasi hasil.' },
      { label: 'B', text: 'Tahap proyek meliputi merencanakan, pelaksanaan, dan evaluasi hasil.' },
      { label: 'C', text: 'Tahap proyek meliputi perencanaan, pelaksanaan, dan evaluasi hasil.' },
      { label: 'D', text: 'Tahap proyek meliputi perencanaan, dilaksanakan, dan evaluasi hasil.' },
      { label: 'E', text: 'Tahap proyek meliputi rencana, melaksanakan, dan dievaluasi.' },
    ],
    correctAnswer: 'C',
    structuredExplanation: {
      diketahui: ['Tiga unsur perincian harus memiliki kelas kata setara.'],
      ditanyakan: 'Kalimat yang paralel.',
      alasanRumus: 'Nomina + Nomina + Nomina.',
      langkahVertikal: [
        'perencanaan (nomina), pelaksanaan (nomina), evaluasi (nomina).',
        'Semua unsur di opsi C berkelas kata nomina.',
      ],
      kesimpulan: 'Jawaban yang benar adalah C.',
    },
    quickTip: 'Cek akhiran/imbuhan semua kata dalam daftar perincian.',
  },

  // =====================================================================
  // PBM — EYD V & KATA BAKU (+3)
  // =====================================================================
  {
    id: 'pbm-eyd-ex-1',
    subtestId: 'pemahaman-bacaan-menulis',
    subtest: 'Pemahaman Bacaan dan Menulis',
    topicId: 'pbm-eyd',
    topic: 'EYD V, Tanda Baca & Kata Baku',
    difficulty: 'Mudah',
    question: 'Manakah deretan kata yang SELURUHNYA merupakan bentuk baku sesuai KBBI?',
    options: [
      { label: 'A', text: 'analisa, apotik, resiko' },
      { label: 'B', text: 'analisis, apotek, risiko' },
      { label: 'C', text: 'aktifitas, efektifitas, kwalitas' },
      { label: 'D', text: 'jadual, praktek, ijasah' },
      { label: 'E', text: 'nasehat, sekedar, antri' },
    ],
    correctAnswer: 'B',
    structuredExplanation: {
      diketahui: ['Perbandingan ejaan serapan baku vs tidak baku.'],
      ditanyakan: 'Kelompok seluruhnya baku.',
      alasanRumus: 'Gunakan bentuk standar KBBI: analisis, apotek, risiko, aktivitas, efektivitas, jadwal, praktik, ijazah, nasihat, sekadar, antre.',
      langkahVertikal: [
        'Opsi B seluruhnya baku.',
        'Opsi A, C, D, dan E memuat bentuk tidak baku.',
      ],
      kesimpulan: 'Jawaban yang benar adalah B.',
    },
    quickTip: 'Ingat trik cepat: "apoteker" → apotek, "aktif" → aktivitas, "is" bukan "isa" → analisis.',
  },
  {
    id: 'pbm-eyd-ex-2',
    subtestId: 'pemahaman-bacaan-menulis',
    subtest: 'Pemahaman Bacaan dan Menulis',
    topicId: 'pbm-eyd',
    topic: 'EYD V, Tanda Baca & Kata Baku',
    difficulty: 'Sedang',
    question: 'Penggunaan tanda koma yang TEPAT sesuai EYD V terdapat pada kalimat...',
    options: [
      { label: 'A', text: 'Dia tidak datang ke sekolah, karena sedang demam.' },
      { label: 'B', text: 'Ayah membaca koran sedangkan ibu menyiram tanaman.' },
      { label: 'C', text: 'Oleh karena itu, kita harus menjaga kebersihan lingkungan.' },
      { label: 'D', text: 'Kami membeli buku, pensil dan penghapus di koperasi.' },
      { label: 'E', text: 'Ibu mengatakan bahwa, besok akan ada kerja bakti.' },
    ],
    correctAnswer: 'C',
    structuredExplanation: {
      diketahui: ['Evaluasi aturan koma EYD V.'],
      ditanyakan: 'Kalimat dengan tanda koma tepat.',
      alasanRumus: 'Konjungsi antarkalimat wajib diikuti koma ("Oleh karena itu,").',
      langkahVertikal: [
        'A: tidak perlu koma sebelum "karena".',
        'B: wajib koma sebelum "sedangkan".',
        'D: wajib koma Oxford sebelum "dan" dalam perincian ≥3 unsur.',
        'E: tidak ada koma setelah "bahwa".',
        'C: tepat sesuai EYD V.',
      ],
      kesimpulan: 'Jawaban yang benar adalah C.',
    },
    quickTip: 'Wajib koma setelah: "Oleh karena itu,", "Namun,", "Selain itu,", "Sementara itu,".',
  },
  {
    id: 'pbm-eyd-ex-3',
    subtestId: 'pemahaman-bacaan-menulis',
    subtest: 'Pemahaman Bacaan dan Menulis',
    topicId: 'pbm-eyd',
    topic: 'EYD V, Tanda Baca & Kata Baku',
    difficulty: 'HOTS',
    question: 'Penulisan kata depan "di" dan awalan "di-" yang SELURUHNYA benar adalah...',
    options: [
      { label: 'A', text: 'Laporan itu disimpan dilemari atas.' },
      { label: 'B', text: 'Mereka berdiskusi di aula, lalu hasil rapat di tulis di papan.' },
      { label: 'C', text: 'Poster kegiatan dipasang di mading sekolah.' },
      { label: 'D', text: 'Peserta diharapkan hadir diantara pukul 07.00 hingga 08.00.' },
      { label: 'E', text: 'Barang bawaan di letakkan di depan pintu.' },
    ],
    correctAnswer: 'C',
    structuredExplanation: {
      diketahui: ['Aturan: "di" preposisi ditulis pisah, "di-" prefiks pasif ditulis gabung.'],
      ditanyakan: 'Kalimat seluruhnya tepat.',
      alasanRumus: '"dipasang" = pasif (gabung), "di mading" = tempat (pisah).',
      langkahVertikal: [
        'A: "dilemari" seharusnya "di lemari".',
        'B: "di tulis" seharusnya "ditulis".',
        'D: "diantara" seharusnya "di antara".',
        'E: "di letakkan" seharusnya "diletakkan".',
      ],
      kesimpulan: 'Jawaban yang benar adalah C.',
    },
    quickTip: 'Tes cepat: jika bisa diganti awalan "me-" (memasang), maka "di-" wajib digabung.',
  },

  // =====================================================================
  // PK — ALJABAR (+3)
  // =====================================================================
  {
    id: 'pk-alj-ex-1',
    subtestId: 'pengetahuan-kuantitatif',
    subtest: 'Pengetahuan Kuantitatif',
    topicId: 'pk-aljabar',
    topic: 'Persamaan Linear, Kuadrat & Sistem Aljabar',
    difficulty: 'Mudah',
    question:
      'Jika $x_1$ dan $x_2$ merupakan akar-akar dari persamaan kuadrat $x^2 - 7x + 12 = 0$, maka nilai $x_1^2 + x_2^2$ adalah...',
    options: [
      { label: 'A', text: '13' },
      { label: 'B', text: '24' },
      { label: 'C', text: '25' },
      { label: 'D', text: '37' },
      { label: 'E', text: '49' },
    ],
    correctAnswer: 'C',
    structuredExplanation: {
      diketahui: ['a = 1, b = -7, c = 12'],
      ditanyakan: 'Nilai x₁² + x₂².',
      alasanRumus: 'Gunakan rumus Vieta dan identitas kuadrat.',
      rumusLatex: 'x_1^2 + x_2^2 = (x_1 + x_2)^2 - 2x_1 x_2',
      langkahVertikal: [
        'x₁ + x₂ = -(-7)/1 = 7',
        'x₁ · x₂ = 12/1 = 12',
        'x₁² + x₂² = 7² - 2(12) = 49 - 24 = 25.',
      ],
      kesimpulan: 'Nilai x₁² + x₂² adalah 25 (C).',
    },
    quickTip: 'Gunakan identitas Vieta agar tidak membuang waktu memfaktorkan.',
  },
  {
    id: 'pk-alj-ex-2',
    subtestId: 'pengetahuan-kuantitatif',
    subtest: 'Pengetahuan Kuantitatif',
    topicId: 'pk-aljabar',
    topic: 'Persamaan Linear, Kuadrat & Sistem Aljabar',
    difficulty: 'Sedang',
    question: 'Jika $a - b = 5$ dan $a^2 - b^2 = 45$, maka nilai dari $a + b$ adalah...',
    options: [
      { label: 'A', text: '7' },
      { label: 'B', text: '8' },
      { label: 'C', text: '9' },
      { label: 'D', text: '10' },
      { label: 'E', text: '12' },
    ],
    correctAnswer: 'C',
    structuredExplanation: {
      diketahui: ['a - b = 5', 'a² - b² = 45'],
      ditanyakan: 'Nilai a + b.',
      alasanRumus: 'Identitas selisih dua kuadrat.',
      rumusLatex: 'a^2 - b^2 = (a - b)(a + b)',
      langkahVertikal: [
        '45 = 5(a + b)',
        'a + b = 45 / 5 = 9.',
      ],
      kesimpulan: 'Nilai a + b adalah 9 (C).',
    },
    quickTip: 'Jika muncul a² - b², langsung pecah menjadi (a - b)(a + b).',
  },
  {
    id: 'pk-alj-ex-3',
    subtestId: 'pengetahuan-kuantitatif',
    subtest: 'Pengetahuan Kuantitatif',
    topicId: 'pk-aljabar',
    topic: 'Persamaan Linear, Kuadrat & Sistem Aljabar',
    difficulty: 'HOTS',
    question: 'Diketahui $f(x) = 3x - 4$ dan $g(x) = x + 2$. Nilai dari $(f \\circ g)(2)$ adalah...',
    options: [
      { label: 'A', text: '4' },
      { label: 'B', text: '6' },
      { label: 'C', text: '8' },
      { label: 'D', text: '10' },
      { label: 'E', text: '12' },
    ],
    correctAnswer: 'C',
    structuredExplanation: {
      diketahui: ['f(x) = 3x - 4', 'g(x) = x + 2'],
      ditanyakan: '(f ∘ g)(2) = f(g(2)).',
      alasanRumus: 'Substitusikan nilai ke fungsi dalam terlebih dahulu.',
      rumusLatex: 'f(g(2)) = f(2 + 2) = f(4)',
      langkahVertikal: [
        'g(2) = 2 + 2 = 4',
        'f(4) = 3(4) - 4 = 12 - 4 = 8.',
      ],
      kesimpulan: 'Nilai (f ∘ g)(2) adalah 8 (C).',
    },
    quickTip: 'Tidak perlu mencari rumus (f ∘ g)(x) umum jika yang diminta angka.',
  },

  // =====================================================================
  // PK — GEOMETRI & STATISTIKA (+3)
  // =====================================================================
  {
    id: 'pk-geo-ex-1',
    subtestId: 'pengetahuan-kuantitatif',
    subtest: 'Pengetahuan Kuantitatif',
    topicId: 'pk-geometri-statistika',
    topic: 'Geometri Sudut, Luas & Statistika',
    difficulty: 'Mudah',
    question:
      'Sebuah trapesium memiliki sisi sejajar sepanjang 8 cm dan 14 cm serta tinggi 6 cm. Luas trapesium tersebut adalah...',
    options: [
      { label: 'A', text: '48 cm²' },
      { label: 'B', text: '56 cm²' },
      { label: 'C', text: '66 cm²' },
      { label: 'D', text: '72 cm²' },
      { label: 'E', text: '84 cm²' },
    ],
    correctAnswer: 'C',
    structuredExplanation: {
      diketahui: ['a = 8 cm, b = 14 cm, t = 6 cm'],
      ditanyakan: 'Luas trapesium.',
      alasanRumus: 'L = ½ × (a + b) × t.',
      rumusLatex: 'L = \\frac{8 + 14}{2} \\times 6',
      langkahVertikal: [
        'L = (22 / 2) × 6',
        'L = 11 × 6 = 66 cm².',
      ],
      kesimpulan: 'Luas trapesium adalah 66 cm² (C).',
    },
    quickTip: 'Jumlahkan sisi sejajar dahulu, lalu bagi 2 dan kali tinggi.',
  },
  {
    id: 'pk-geo-ex-2',
    subtestId: 'pengetahuan-kuantitatif',
    subtest: 'Pengetahuan Kuantitatif',
    topicId: 'pk-geometri-statistika',
    topic: 'Geometri Sudut, Luas & Statistika',
    difficulty: 'Sedang',
    question:
      'Rata-rata nilai 5 siswa adalah 74. Kemudian 3 siswa baru bergabung dengan rata-rata nilai 82. Rata-rata nilai seluruh 8 siswa tersebut adalah...',
    options: [
      { label: 'A', text: '75' },
      { label: 'B', text: '76' },
      { label: 'C', text: '77' },
      { label: 'D', text: '78' },
      { label: 'E', text: '79' },
    ],
    correctAnswer: 'C',
    structuredExplanation: {
      diketahui: ['n₁ = 5, x̄₁ = 74', 'n₂ = 3, x̄₂ = 82'],
      ditanyakan: 'Rata-rata gabungan.',
      alasanRumus: 'Gunakan rumus rata-rata gabungan berbobot.',
      rumusLatex: '\\bar{x}_{\\text{gab}} = \\frac{5(74) + 3(82)}{5 + 3}',
      langkahVertikal: [
        '5 × 74 = 370',
        '3 × 82 = 246',
        'Total = 370 + 246 = 616',
        'x̄_gab = 616 / 8 = 77.',
      ],
      kesimpulan: 'Rata-rata gabungan adalah 77 (C).',
    },
    quickTip: 'Selalu hitung total nilai (n × x̄) dulu, jangan langsung dirata-rata.',
  },
  {
    id: 'pk-geo-ex-3',
    subtestId: 'pengetahuan-kuantitatif',
    subtest: 'Pengetahuan Kuantitatif',
    topicId: 'pk-geometri-statistika',
    topic: 'Geometri Sudut, Luas & Statistika',
    difficulty: 'HOTS',
    question:
      'Sebuah segitiga siku-siku memiliki panjang kedua sisi siku-sikunya 9 cm dan 12 cm. Panjang sisi miring (hipotenusa) segitiga tersebut adalah...',
    options: [
      { label: 'A', text: '13 cm' },
      { label: 'B', text: '14 cm' },
      { label: 'C', text: '15 cm' },
      { label: 'D', text: '16 cm' },
      { label: 'E', text: '18 cm' },
    ],
    correctAnswer: 'C',
    structuredExplanation: {
      diketahui: ['a = 9 cm, b = 12 cm'],
      ditanyakan: 'Panjang hipotenusa c.',
      alasanRumus: 'Teorema Pythagoras / kelipatan tripel (3, 4, 5).',
      rumusLatex: 'c = \\sqrt{9^2 + 12^2} = \\sqrt{81 + 144} = \\sqrt{225}',
      langkahVertikal: [
        '9 : 12 = 3 : 4 (dikalikan 3).',
        'Maka c = 5 × 3 = 15 cm.',
      ],
      kesimpulan: 'Panjang sisi miring adalah 15 cm (C).',
    },
    quickTip: 'Hafalkan tripel Pythagoras dasar (3,4,5) dan kelipatannya.',
  },

  // =====================================================================
  // LITERASI BAHASA INDONESIA — GAGASAN UTAMA (+3)
  // =====================================================================
  {
    id: 'li-gag-ex-1',
    subtestId: 'literasi-bahasa-indonesia',
    subtest: 'Literasi Bahasa Indonesia',
    topicId: 'li-gagasan',
    topic: 'Gagasan Utama & Simpulan Teks Panjang',
    difficulty: 'Mudah',
    question:
      'Bacalah teks berikut:\n"Penggunaan kantong belanja guna ulang di berbagai minimarket berhasil mengurangi timbulan sampah plastik sekali pakai hingga 30%. Selain menghemat biaya operasional pengadaan kantong, kebiasaan ini juga meningkatkan kesadaran lingkungan masyarakat perkotaan."\nGagasan utama paragraf tersebut adalah...',
    options: [
      { label: 'A', text: 'Harga kantong plastik sekali pakai di minimarket semakin mahal.' },
      { label: 'B', text: 'Manfaat penggunaan kantong belanja guna ulang terhadap lingkungan dan biaya.' },
      { label: 'C', text: 'Semua minimarket wajib menutup layanan kantong plastik besok.' },
      { label: 'D', text: 'Sampah rumah tangga hanya berasal dari kemasan plastik minimarket.' },
      { label: 'E', text: 'Masyarakat pedesaan tidak menggunakan kantong belanja guna ulang.' },
    ],
    correctAnswer: 'B',
    structuredExplanation: {
      diketahui: ['Paragraf menjelaskan penurunan sampah 30%, hemat biaya, dan meningkatnya kesadaran lingkungan.'],
      ditanyakan: 'Gagasan utama paragraf.',
      alasanRumus: 'Gagasan utama merangkum keseluruhan kalimat penjelas tanpa melebihkan klaim.',
      langkahVertikal: [
        'Opsi A, C, D, dan E menambah fakta yang tidak tertulis di paragraf.',
        'Opsi B merangkum dampak positif lingkungan sekaligus efisiensi biaya.',
      ],
      kesimpulan: 'Jawaban yang benar adalah B.',
    },
    quickTip: 'Eliminasi opsi yang memuat informasi di luar teks.',
  },
  {
    id: 'li-gag-ex-2',
    subtestId: 'literasi-bahasa-indonesia',
    subtest: 'Literasi Bahasa Indonesia',
    topicId: 'li-gagasan',
    topic: 'Gagasan Utama & Simpulan Teks Panjang',
    difficulty: 'Sedang',
    question:
      'Bacalah teks berikut:\n"Perpustakaan digital membuka akses buku pelajaran secara luas bagi siswa di daerah 3T. Namun, efektivitas pemanfaatannya tetap bergantung pada ketersediaan jaringan internet dan pendampingan literasi dari guru di sekolah."\nPernyataan yang PALING SESUAI dengan isi teks adalah...',
    options: [
      { label: 'A', text: 'Perpustakaan digital tidak memerlukan peran guru sama sekali.' },
      { label: 'B', text: 'Daerah 3T sudah memiliki jaringan internet berkecepatan tinggi di semua sekolah.' },
      { label: 'C', text: 'Keberhasilan perpustakaan digital dipengaruhi oleh infrastruktur internet dan peran guru.' },
      { label: 'D', text: 'Buku cetak sudah seluruhnya digantikan oleh buku digital.' },
      { label: 'E', text: 'Siswa daerah 3T dilarang mengakses buku digital dari sekolah.' },
    ],
    correctAnswer: 'C',
    structuredExplanation: {
      diketahui: ['Efektivitas perpustakaan digital bergantung pada internet dan pendampingan guru.'],
      ditanyakan: 'Pernyataan yang sesuai isi teks.',
      alasanRumus: 'Cocokkan langsung dengan kalimat tersurat pada bacaan.',
      langkahVertikal: [
        'Opsi C adalah parafrasa tepat dari kalimat kedua teks.',
      ],
      kesimpulan: 'Jawaban yang benar adalah C.',
    },
    quickTip: 'Jawaban benar biasanya memparafrase kalimat kunci di teks.',
  },
  {
    id: 'li-gag-ex-3',
    subtestId: 'literasi-bahasa-indonesia',
    subtest: 'Literasi Bahasa Indonesia',
    topicId: 'li-gagasan',
    topic: 'Gagasan Utama & Simpulan Teks Panjang',
    difficulty: 'HOTS',
    question:
      'Teks memaparkan sejarah kopi Nusantara, metode pengolahan pascapanen oleh petani lokal, serta peningkatan ekspor biji kopi spesialti ke Eropa dalam lima tahun terakhir. Judul yang PALING tepat untuk teks tersebut adalah...',
    options: [
      { label: 'A', text: 'Harga Secangkir Kopi di Kafe Eropa' },
      { label: 'B', text: 'Cara Menyeduh Kopi Hitam yang Benar' },
      { label: 'C', text: 'Perjalanan, Pengolahan, dan Daya Saing Ekspor Kopi Nusantara' },
      { label: 'D', text: 'Daftar Negara Pengimpor Teh Terbesar Dunia' },
      { label: 'E', text: 'Dampak Kafein terhadap Kualitas Tidur Malam' },
    ],
    correctAnswer: 'C',
    structuredExplanation: {
      diketahui: ['Tiga cakupan: sejarah, pengolahan pascapanen, dan pertumbuhan ekspor kopi Nusantara.'],
      ditanyakan: 'Judul paling representatif.',
      alasanRumus: 'Judul yang baik mencakup seluruh poin utama teks secara ringkas.',
      langkahVertikal: [
        'Opsi C memuat ketiga unsur utama secara seimbang dan padat.',
      ],
      kesimpulan: 'Jawaban yang benar adalah C.',
    },
    quickTip: 'Pilih judul yang tidak terlalu sempit dan tidak melenceng dari topik teks.',
  },

  // =====================================================================
  // LITERASI BAHASA INDONESIA — INFERENSI & SASTRA (+3)
  // =====================================================================
  {
    id: 'li-inf-ex-1',
    subtestId: 'literasi-bahasa-indonesia',
    subtest: 'Literasi Bahasa Indonesia',
    topicId: 'li-inferensi',
    topic: 'Inferensi, Sikap Penulis & Teks Sastra',
    difficulty: 'Mudah',
    question:
      'Bacalah kutipan:\n"Meski hujan deras mengguyur sepanjang malam, Budi tetap menyiapkan perahu kayunya sebelum fajar. Ia tak ingin para pelanggan pasar pagi pulang dengan tangan hampa."\nWatak tokoh Budi yang tergambar adalah...',
    options: [
      { label: 'A', text: 'Ceroboh dan tergesa-gesa' },
      { label: 'B', text: 'Bertanggung jawab dan gigih' },
      { label: 'C', text: 'Acuh tak acuh terhadap sekitar' },
      { label: 'D', text: 'Sombong terhadap pekerjaannya' },
      { label: 'E', text: 'Mudah menyerah oleh keadaan' },
    ],
    correctAnswer: 'B',
    structuredExplanation: {
      diketahui: ['Budi tetap bersiap sebelum fajar meski hujan deras demi memenuhi pelanggan.'],
      ditanyakan: 'Watak tokoh Budi.',
      alasanRumus: 'Simpulkan karakter tokoh dari tindakan dan motivasinya.',
      langkahVertikal: [
        'Tetap bekerja dalam cuaca buruk menunjukkan kegigihan.',
        'Memikirkan pelanggan menunjukkan tanggung jawab.',
      ],
      kesimpulan: 'Jawaban yang benar adalah B.',
    },
    quickTip: 'Perhatikan tindakan nyata tokoh, bukan hanya sifat yang tertulis langsung.',
  },
  {
    id: 'li-inf-ex-2',
    subtestId: 'literasi-bahasa-indonesia',
    subtest: 'Literasi Bahasa Indonesia',
    topicId: 'li-inferensi',
    topic: 'Inferensi, Sikap Penulis & Teks Sastra',
    difficulty: 'Sedang',
    question:
      'Bacalah kutipan:\n"Selama lima tahun terakhir, jumlah lulusan perguruan tinggi meningkat pesat, tetapi ketersediaan lapangan kerja formal belum tumbuh secepat itu."\nInferensi logis yang paling tepat dari pernyataan tersebut adalah...',
    options: [
      { label: 'A', text: 'Perguruan tinggi harus segera ditutup di seluruh wilayah.' },
      { label: 'B', text: 'Persaingan untuk memperoleh pekerjaan formal cenderung semakin ketat.' },
      { label: 'C', text: 'Tidak ada lagi perusahaan yang membuka lowongan kerja baru.' },
      { label: 'D', text: 'Semua lulusan pasti langsung bekerja di luar negeri.' },
      { label: 'E', text: 'Kualitas pendidikan tinggi menurun tepat 50%.' },
    ],
    correctAnswer: 'B',
    structuredExplanation: {
      diketahui: ['Pasokan lulusan naik pesat, sementara pertumbuhan lapangan kerja formal lebih lambat.'],
      ditanyakan: 'Inferensi logis terdekat.',
      alasanRumus: 'Jika jumlah pencari kerja tumbuh lebih cepat dari lowongan, persaingan meningkat.',
      langkahVertikal: [
        'Opsi A, C, D, dan E terlalu ekstrem.',
        'Opsi B logis dan moderat ("cenderung semakin ketat").',
      ],
      kesimpulan: 'Jawaban yang benar adalah B.',
    },
    quickTip: 'Inferensi yang sah adalah langkah logis terdekat tanpa kata ekstrem.',
  },
  {
    id: 'li-inf-ex-3',
    subtestId: 'literasi-bahasa-indonesia',
    subtest: 'Literasi Bahasa Indonesia',
    topicId: 'li-inferensi',
    topic: 'Inferensi, Sikap Penulis & Teks Sastra',
    difficulty: 'HOTS',
    question:
      'Bacalah teks:\n"Pemerintah memang telah membangun bendungan baru di wilayah selatan. Sayangnya, tanpa perbaikan saluran irigasi desa, manfaat air bendungan itu belum dirasakan petani secara merata."\nSikap penulis terhadap kebijakan tersebut adalah...',
    options: [
      { label: 'A', text: 'Memuji tanpa catatan.' },
      { label: 'B', text: 'Netral tanpa penilaian.' },
      { label: 'C', text: 'Kritis-evaluatif terhadap kelengkapan implementasi.' },
      { label: 'D', text: 'Menolak pembangunan bendungan sejak awal.' },
      { label: 'E', text: 'Tidak peduli terhadap sektor pertanian.' },
    ],
    correctAnswer: 'C',
    structuredExplanation: {
      diketahui: ['Penulis mengakui pembangunan bendungan ("memang telah"), lalu memberi catatan ("Sayangnya, ... belum dirasakan merata").'],
      ditanyakan: 'Sikap penulis.',
      alasanRumus: 'Kata transisi "Sayangnya" menandai kritik konstruktif terhadap kekurangan implementasi.',
      langkahVertikal: [
        'Penulis tidak menolak bendungan, namun menilai perlu perbaikan irigasi agar manfaat merata.',
      ],
      kesimpulan: 'Jawaban yang benar adalah C.',
    },
    quickTip: 'Kata penanda sikap penulis: "sayangnya", "seharusnya", "perlu", "di sisi lain".',
  },

  // =====================================================================
  // LITERASI BAHASA INGGRIS — MAIN IDEA (+3)
  // =====================================================================
  {
    id: 'le-main-ex-1',
    subtestId: 'literasi-bahasa-inggris',
    subtest: 'Literasi Bahasa Inggris',
    topicId: 'le-main-idea',
    topic: 'Main Idea, Purpose & Specific Detail',
    difficulty: 'Mudah',
    question:
      'Read the excerpt:\n"Urban rooftop gardens are transforming concrete skylines into productive green spaces. Besides supplying fresh vegetables to local residents, they help lower building temperatures and absorb rainwater during heavy storms."\nWhat is the main idea of the passage?',
    options: [
      { label: 'A', text: 'Heavy storms frequently damage apartment rooftops.' },
      { label: 'B', text: 'Vegetables grown on rooftops are cheaper than supermarket goods.' },
      { label: 'C', text: 'Urban rooftop gardens provide multiple practical and environmental benefits.' },
      { label: 'D', text: 'Concrete buildings should be replaced with wooden houses.' },
      { label: 'E', text: 'City residents rarely consume fresh vegetables.' },
    ],
    correctAnswer: 'C',
    structuredExplanation: {
      diketahui: ['Passage lists benefits: fresh food, cooler buildings, rainwater absorption.'],
      ditanyakan: 'Main idea of the passage.',
      alasanRumus: 'Choose an option that encompasses all supporting points without being too narrow.',
      langkahVertikal: [
        'Option C accurately summarizes both practical (food) and environmental (cooling, drainage) benefits.',
      ],
      kesimpulan: 'The correct answer is C.',
    },
    quickTip: 'Avoid choices that cover only a single minor detail.',
  },
  {
    id: 'le-main-ex-2',
    subtestId: 'literasi-bahasa-inggris',
    subtest: 'Literasi Bahasa Inggris',
    topicId: 'le-main-idea',
    topic: 'Main Idea, Purpose & Specific Detail',
    difficulty: 'Sedang',
    question:
      'In the sentence "To mitigate coastal flooding, engineers constructed permeable barriers along the shoreline," the word "mitigate" is closest in meaning to...',
    options: [
      { label: 'A', text: 'Accelerate' },
      { label: 'B', text: 'Reduce' },
      { label: 'C', text: 'Ignore' },
      { label: 'D', text: 'Measure' },
      { label: 'E', text: 'Celebrate' },
    ],
    correctAnswer: 'B',
    structuredExplanation: {
      diketahui: ['Engineers build barriers to deal with coastal flooding.'],
      ditanyakan: 'Closest meaning of "mitigate".',
      alasanRumus: 'Use context clues: barriers are meant to lessen the severity of floods.',
      langkahVertikal: [
        '"Mitigate" means make less severe, serious, or painful → reduce/alleviate.',
      ],
      kesimpulan: 'The correct answer is B.',
    },
    quickTip: 'Substitute your answer back into the sentence to check sense.',
  },
  {
    id: 'le-main-ex-3',
    subtestId: 'literasi-bahasa-inggris',
    subtest: 'Literasi Bahasa Inggris',
    topicId: 'le-main-idea',
    topic: 'Main Idea, Purpose & Specific Detail',
    difficulty: 'HOTS',
    question:
      'A science article begins by describing coral bleaching caused by warming oceans, then explains how researchers breed heat-tolerant coral species to restore reefs. The primary purpose of the article is to...',
    options: [
      { label: 'A', text: 'Entertain readers with fictional ocean stories.' },
      { label: 'B', text: 'Explain an environmental problem and a scientific approach to address it.' },
      { label: 'C', text: 'Persuade tourists to stop visiting coastal towns immediately.' },
      { label: 'D', text: 'Compare freshwater fish species across continents.' },
      { label: 'E', text: 'Criticize marine biologists for studying reefs.' },
    ],
    correctAnswer: 'B',
    structuredExplanation: {
      diketahui: ['Structure: problem (coral bleaching) → solution (heat-tolerant coral breeding).'],
      ditanyakan: 'Primary purpose of the article.',
      alasanRumus: 'Match the verb and structure (explain problem + solution).',
      langkahVertikal: [
        'Option B precisely reflects the problem-solution informative structure.',
      ],
      kesimpulan: 'The correct answer is B.',
    },
    quickTip: 'Map paragraph roles: cause, problem, example, or solution.',
  },

  // =====================================================================
  // LITERASI BAHASA INGGRIS — TONE & INFERENCE (+3)
  // =====================================================================
  {
    id: 'le-tone-ex-1',
    subtestId: 'literasi-bahasa-inggris',
    subtest: 'Literasi Bahasa Inggris',
    topicId: 'le-tone-inference',
    topic: 'Author Attitude, Inference & Paragraph Transition',
    difficulty: 'Mudah',
    question:
      'Read the sentence: "While artificial intelligence tutors show promising results in personalized math practice, human teachers remain essential for emotional support and critical dialogue."\nThe author’s tone is best described as...',
    options: [
      { label: 'A', text: 'Furious' },
      { label: 'B', text: 'Balanced' },
      { label: 'C', text: 'Sarcastic' },
      { label: 'D', text: 'Indifferent' },
      { label: 'E', text: 'Hostile' },
    ],
    correctAnswer: 'B',
    structuredExplanation: {
      diketahui: ['"While" introduces both positive (promising AI tutors) and limiting/essential perspectives (human teachers).'],
      ditanyakan: 'Author tone.',
      alasanRumus: 'Acknowledging strengths and limitations evenly reflects a balanced tone.',
      langkahVertikal: [
        'Positive cue: "promising results".',
        'Counterpoint: "human teachers remain essential".',
        'Overall tone: balanced/objective.',
      ],
      kesimpulan: 'The correct answer is B.',
    },
    quickTip: 'Contrast markers like "while" and "however" often signal a balanced view.',
  },
  {
    id: 'le-tone-ex-2',
    subtestId: 'literasi-bahasa-inggris',
    subtest: 'Literasi Bahasa Inggris',
    topicId: 'le-tone-inference',
    topic: 'Author Attitude, Inference & Paragraph Transition',
    difficulty: 'Sedang',
    question:
      'Read the excerpt: "Because the battery packs required rare minerals imported from overseas, the startup delayed launching its electric scooters until local suppliers could be secured."\nWhat can be inferred from the excerpt?',
    options: [
      { label: 'A', text: 'The startup never intends to sell electric scooters.' },
      { label: 'B', text: 'Reliance on imported components affected the company’s launch timeline.' },
      { label: 'C', text: 'Rare minerals are completely free in local markets.' },
      { label: 'D', text: 'Consumers refused to buy electric scooters.' },
      { label: 'E', text: 'Local suppliers already manufactured all batteries years ago.' },
    ],
    correctAnswer: 'B',
    structuredExplanation: {
      diketahui: ['Delay happened because rare minerals were imported from overseas.'],
      ditanyakan: 'Valid inference.',
      alasanRumus: 'Stay strictly grounded in the text without extreme leaps.',
      langkahVertikal: [
        'Option B accurately restates the logical implication without adding unverified claims.',
      ],
      kesimpulan: 'The correct answer is B.',
    },
    quickTip: 'Eliminate options with extreme words like "never" or "completely".',
  },
  {
    id: 'le-tone-ex-3',
    subtestId: 'literasi-bahasa-inggris',
    subtest: 'Literasi Bahasa Inggris',
    topicId: 'le-tone-inference',
    topic: 'Author Attitude, Inference & Paragraph Transition',
    difficulty: 'HOTS',
    question:
      'If a passage concludes with: "Following these promising pilot results in three schools, the education ministry plans to expand the coding curriculum nationwide next year," what will the next paragraph most likely discuss?',
    options: [
      { label: 'A', text: 'Ancient history of abacus calculations.' },
      { label: 'B', text: 'Strategies, timeline, or challenges for scaling the coding curriculum nationwide.' },
      { label: 'C', text: 'Unrelated changes to university sports scholarships.' },
      { label: 'D', text: 'How to repair broken classroom windows.' },
      { label: 'E', text: 'Reasons why pilot testing is no longer practiced in medicine.' },
    ],
    correctAnswer: 'B',
    structuredExplanation: {
      diketahui: ['Final sentence introduces plans to expand the coding curriculum nationwide.'],
      ditanyakan: 'Most likely topic of the following paragraph.',
      alasanRumus: 'The next paragraph logically continues the final idea of the current paragraph.',
      langkahVertikal: [
        'Focus: nationwide expansion of coding curriculum.',
        'Natural continuation: implementation plan, timeline, or potential hurdles.',
      ],
      kesimpulan: 'The correct answer is B.',
    },
    quickTip: 'To predict the next paragraph, always anchor on the last sentence.',
  },

  // =====================================================================
  // PENALARAN MATEMATIKA — PELUANG (+3)
  // =====================================================================
  {
    id: 'pm-pel-ex-1',
    subtestId: 'penalaran-matematika',
    subtest: 'Penalaran Matematika',
    topicId: 'pm-peluang',
    topic: 'Peluang, Kombinatorika & Kaidah Pencacahan',
    difficulty: 'Mudah',
    question:
      'Dua buah dadu bersisi enam dilempar bersamaan satu kali. Peluang munculnya jumlah mata dadu sama dengan 8 adalah...',
    options: [
      { label: 'A', text: '4/36' },
      { label: 'B', text: '5/36' },
      { label: 'C', text: '6/36' },
      { label: 'D', text: '7/36' },
      { label: 'E', text: '8/36' },
    ],
    correctAnswer: 'B',
    structuredExplanation: {
      diketahui: ['Ruang sampel dua dadu: n(S) = 6 × 6 = 36.'],
      ditanyakan: 'Peluang jumlah mata dadu = 8.',
      alasanRumus: 'P(A) = n(A) / n(S).',
      rumusLatex: 'P(A) = \\frac{5}{36}',
      langkahVertikal: [
        'Pasangan berjumlah 8: (2,6), (3,5), (4,4), (5,3), (6,2).',
        'Banyak kejadian n(A) = 5.',
        'Maka P(A) = 5/36.',
      ],
      kesimpulan: 'Peluangnya adalah 5/36 (B).',
    },
    quickTip: 'Jumlah dadu paling sering muncul adalah 7 (6 cara); 6 dan 8 masing-masing 5 cara.',
  },
  {
    id: 'pm-pel-ex-2',
    subtestId: 'penalaran-matematika',
    subtest: 'Penalaran Matematika',
    topicId: 'pm-peluang',
    topic: 'Peluang, Kombinatorika & Kaidah Pencacahan',
    difficulty: 'Sedang',
    question:
      'Dari 5 kandidat pengurus OSIS akan dipilih 3 orang untuk menduduki jabatan berbeda, yaitu ketua, sekretaris, dan bendahara. Banyak susunan pengurus yang mungkin terbentuk adalah...',
    options: [
      { label: 'A', text: '10 susunan' },
      { label: 'B', text: '15 susunan' },
      { label: 'C', text: '30 susunan' },
      { label: 'D', text: '60 susunan' },
      { label: 'E', text: '120 susunan' },
    ],
    correctAnswer: 'D',
    structuredExplanation: {
      diketahui: ['n = 5 kandidat, r = 3 jabatan berbeda (urutan penting).'],
      ditanyakan: 'Banyak susunan pengurus.',
      alasanRumus: 'Karena jabatan berbeda, urutan berpengaruh sehingga gunakan Permutasi.',
      rumusLatex: 'P(5, 3) = \\frac{5!}{(5 - 3)!} = 5 \\times 4 \\times 3',
      langkahVertikal: [
        'Pilihan ketua = 5 orang.',
        'Pilihan sekretaris = 4 orang.',
        'Pilihan bendahara = 3 orang.',
        'Total = 5 × 4 × 3 = 60 susunan.',
      ],
      kesimpulan: 'Terdapat 60 susunan pengurus (D).',
    },
    quickTip: 'Ada jabatan berbeda = Permutasi; tidak ada jabatan = Kombinasi.',
  },
  {
    id: 'pm-pel-ex-3',
    subtestId: 'penalaran-matematika',
    subtest: 'Penalaran Matematika',
    topicId: 'pm-peluang',
    topic: 'Peluang, Kombinatorika & Kaidah Pencacahan',
    difficulty: 'HOTS',
    question:
      'Sebuah kotak berisi 4 bola merah dan 6 bola biru. Jika dilakukan pengambilan 1 bola sebanyak 50 kali dengan pengembalian, frekuensi harapan terambilnya bola merah adalah...',
    options: [
      { label: 'A', text: '10 kali' },
      { label: 'B', text: '15 kali' },
      { label: 'C', text: '20 kali' },
      { label: 'D', text: '25 kali' },
      { label: 'E', text: '30 kali' },
    ],
    correctAnswer: 'C',
    structuredExplanation: {
      diketahui: ['Total bola = 4 + 6 = 10', 'n(Merah) = 4', 'Banyak percobaan N = 50'],
      ditanyakan: 'Frekuensi harapan bola merah.',
      alasanRumus: 'F_h = N × P(A).',
      rumusLatex: 'F_h = 50 \\times \\frac{4}{10}',
      langkahVertikal: [
        'P(Merah) = 4/10 = 0,4.',
        'F_h = 50 × 0,4 = 20 kali.',
      ],
      kesimpulan: 'Frekuensi harapan terambil bola merah adalah 20 kali (C).',
    },
    quickTip: 'Dengan pengembalian berarti peluang tetap konstan di setiap percobaan.',
  },

  // =====================================================================
  // PENALARAN MATEMATIKA — OPTIMASI (+3)
  // =====================================================================
  {
    id: 'pm-opt-ex-1',
    subtestId: 'penalaran-matematika',
    subtest: 'Penalaran Matematika',
    topicId: 'pm-optimasi',
    topic: 'Fungsi Kuadrat, Rasio & Geometri Terapan',
    difficulty: 'Mudah',
    question:
      'Tinggi sebuah bola (dalam meter) setelah $t$ detik dilempar ke atas dinyatakan oleh $h(t) = -5t^2 + 20t + 2$. Tinggi maksimum yang dicapai bola adalah...',
    options: [
      { label: 'A', text: '18 meter' },
      { label: 'B', text: '20 meter' },
      { label: 'C', text: '22 meter' },
      { label: 'D', text: '24 meter' },
      { label: 'E', text: '26 meter' },
    ],
    correctAnswer: 'C',
    structuredExplanation: {
      diketahui: ['a = -5, b = 20, c = 2'],
      ditanyakan: 'Nilai maksimum h(t).',
      alasanRumus: 'Titik puncak terjadi saat t = -b / (2a).',
      rumusLatex: 't = -\\frac{20}{2(-5)} = 2',
      langkahVertikal: [
        'Substitusi t = 2 ke h(t):',
        'h(2) = -5(2²) + 20(2) + 2',
        'h(2) = -20 + 40 + 2 = 22 meter.',
      ],
      kesimpulan: 'Tinggi maksimum bola adalah 22 meter (C).',
    },
    quickTip: 'Jangan berhenti di t = 2; masukkan kembali ke fungsi h(t).',
  },
  {
    id: 'pm-opt-ex-2',
    subtestId: 'penalaran-matematika',
    subtest: 'Penalaran Matematika',
    topicId: 'pm-optimasi',
    topic: 'Fungsi Kuadrat, Rasio & Geometri Terapan',
    difficulty: 'Sedang',
    question:
      'Tarif ojek daring menetapkan biaya Rp10.000 untuk 3 km pertama dan Rp3.000 untuk setiap 1 km berikutnya. Berapa total biaya perjalanan sejauh 11 km?',
    options: [
      { label: 'A', text: 'Rp28.000' },
      { label: 'B', text: 'Rp31.000' },
      { label: 'C', text: 'Rp34.000' },
      { label: 'D', text: 'Rp37.000' },
      { label: 'E', text: 'Rp43.000' },
    ],
    correctAnswer: 'C',
    structuredExplanation: {
      diketahui: ['Tarif 3 km awal = Rp10.000', 'Tarif per km berikutnya = Rp3.000', 'Total jarak = 11 km'],
      ditanyakan: 'Total biaya perjalanan.',
      alasanRumus: 'Total = Tarif awal + (Jarak kelebihan × Tarif per km).',
      rumusLatex: '\\text{Total} = 10.000 + (11 - 3) \\times 3.000',
      langkahVertikal: [
        'Kelebihan jarak = 11 - 3 = 8 km.',
        'Biaya tambahan = 8 × Rp3.000 = Rp24.000.',
        'Total = Rp10.000 + Rp24.000 = Rp34.000.',
      ],
      kesimpulan: 'Total biaya adalah Rp34.000 (C).',
    },
    quickTip: 'Selalu kurangi dulu jarak awal (3 km) sebelum mengalikan tarif per km.',
  },
  {
    id: 'pm-opt-ex-3',
    subtestId: 'penalaran-matematika',
    subtest: 'Penalaran Matematika',
    topicId: 'pm-optimasi',
    topic: 'Fungsi Kuadrat, Rasio & Geometri Terapan',
    difficulty: 'HOTS',
    question:
      'Sebuah tangki air berbentuk balok berukuran panjang 100 cm, lebar 50 cm, dan tinggi 60 cm. Jika tangki diisi air menggunakan keran berdebit 15 liter/menit hingga penuh, waktu yang diperlukan adalah...',
    options: [
      { label: 'A', text: '12 menit' },
      { label: 'B', text: '15 menit' },
      { label: 'C', text: '18 menit' },
      { label: 'D', text: '20 menit' },
      { label: 'E', text: '25 menit' },
    ],
    correctAnswer: 'D',
    structuredExplanation: {
      diketahui: ['p = 100 cm, l = 50 cm, t = 60 cm', 'Debit Q = 15 L/menit'],
      ditanyakan: 'Waktu pengisian penuh.',
      alasanRumus: 'Konversi cm³ ke liter (1 L = 1.000 cm³), lalu Waktu = Volume / Debit.',
      rumusLatex: 'V = \\frac{100 \\times 50 \\times 60}{1.000} = 300\\text{ L}',
      langkahVertikal: [
        'Volume = 300.000 cm³ = 300 liter.',
        'Waktu = 300 / 15 = 20 menit.',
      ],
      kesimpulan: 'Waktu pengisian tangki adalah 20 menit (D).',
    },
    quickTip: 'Ingat selalu: 1.000 cm³ = 1 dm³ = 1 liter.',
  },
];
