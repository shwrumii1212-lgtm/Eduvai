export interface TopicSubModule {
  title: string;
  description: string;
  points: string[];
}

export interface TopicWorkedExample {
  question: string;
  steps: string[];
  answer: string;
}

export interface TopicMaterialContent {
  topicId: string;
  subModules: TopicSubModule[];
  formulasOrPatterns: { label: string; content: string }[];
  workedExample: TopicWorkedExample;
  examTraps: string[];
}

export const TOPIC_MATERIALS: Record<string, TopicMaterialContent> = {
  // =====================================================================
  // 1. PENALARAN UMUM (PU)
  // =====================================================================
  'pu-induktif': {
    topicId: 'pu-induktif',
    subModules: [
      {
        title: 'Generalisasi & Analogi Induktif',
        description:
          'Menarik kesimpulan umum dari beberapa kasus khusus atau membandingkan dua situasi yang memiliki kemiripan relevan.',
        points: [
          'Pastikan sampel data cukup mewakili populasi sebelum menyimpulkan.',
          'Gunakan kata moderat seperti "cenderung", "berpotensi", atau "sebagian besar".',
          'Hindari klaim absolut seperti "semua", "pasti", atau "tidak pernah" kecuali tertulis eksplisit.',
        ],
      },
      {
        title: 'Hubungan Sebab–Akibat',
        description:
          'Membedakan korelasi (kejadian bersamaan) dari kausalitas (satu faktor benar-benar menyebabkan faktor lain).',
        points: [
          'Cek urutan waktu: penyebab selalu mendahului akibat.',
          'Waspadai faktor ketiga (variabel perancu) yang memengaruhi dua kejadian sekaligus.',
          'Uji apakah menghilangkan penyebab juga menghilangkan akibat.',
        ],
      },
      {
        title: 'Memperkuat & Memperlemah Argumen',
        description:
          'Menilai pernyataan baru yang mendukung atau melemahkan hubungan antara premis dan kesimpulan teks.',
        points: [
          'Argumen diperkuat jika opsi menambah bukti relevan atau menyingkirkan penyebab lain.',
          'Argumen diperlemah jika opsi menunjukkan kasus pengecualian atau penyebab alternatif.',
          'Fokus hanya pada kesimpulan utama penulis, bukan detail pinggiran.',
        ],
      },
    ],
    formulasOrPatterns: [
      { label: 'Pola Memperkuat', content: 'Premis + Bukti Baru Searah \\Rightarrow Klaim Lebih Meyakinkan' },
      { label: 'Pola Memperlemah', content: 'Premis + Bukti Alternatif/Pengecualian \\Rightarrow Klaim Meragukan' },
      { label: 'Aturan Kualitas Data', content: 'Korelasi \\neq Kausalitas (cek variabel ketiga sebelum menyimpulkan)' },
    ],
    workedExample: {
      question:
        'Survei menunjukkan kota dengan banyak taman kota memiliki tingkat stres warga lebih rendah. Pernyataan manakah yang PALING MEMPERLEMAH kesimpulan bahwa taman kota menurunkan stres?',
      steps: [
        'Identifikasi klaim: keberadaan taman kota menyebabkan stres warga menurun.',
        'Cari faktor alternatif yang dapat menjelaskan dua fakta tersebut secara bersamaan.',
        'Jika kota bertaman umumnya memiliki jam kerja lebih singkat dan fasilitas kesehatan lebih baik, faktor lain tersebut melemahkan klaim kausal langsung.',
      ],
      answer: 'Pilih opsi yang menyebut adanya faktor ketiga (pendapatan/jam kerja/fasilitas kota) sebagai penyebab sebenarnya.',
    },
    examTraps: [
      'Opsi yang mengulang kalimat teks namun tidak memperkuat/memperlemah hubungan sebab-akibat.',
      'Menyimpulkan sesuatu yang hanya berlaku untuk sebagian kecil sampel sebagai kebenaran mutlak.',
      'Menganggap peristiwa yang terjadi berurutan otomatis saling menyebabkan.',
    ],
  },

  'pu-deduktif': {
    topicId: 'pu-deduktif',
    subModules: [
      {
        title: 'Modus Ponens & Modus Tollens',
        description:
          'Dua kaidah penarikan kesimpulan paling sering muncul dari premis implikasi "Jika p, maka q".',
        points: [
          'Modus Ponens: Jika $p \\Rightarrow q$ dan $p$ terjadi, maka $q$ pasti terjadi.',
          'Modus Tollens: Jika $p \\Rightarrow q$ dan $\\neg q$ terjadi, maka $\\neg p$ pasti terjadi.',
          'Jika hanya diketahui $q$ terjadi atau $\\neg p$ terjadi, TIDAK dapat ditarik kesimpulan pasti.',
        ],
      },
      {
        title: 'Silogisme Kategoris & Rantai Implikasi',
        description:
          'Menggabungkan dua atau lebih premis berjenjang untuk memperoleh simpulan yang sah.',
        points: [
          'Ubah semua kalimat ke bentuk simbol ($A \\Rightarrow B$, $B \\Rightarrow C$) agar mudah dirangkai.',
          'Jika premis memuat "sebagian", kesimpulan silogisme tidak boleh menggunakan kata "semua".',
          'Gunakan diagram Venn mental untuk pernyataan "semua", "sebagian", dan "tidak ada".',
        ],
      },
      {
        title: 'Ekuivalensi & Negasi Implikasi',
        description:
          'Mengubah bentuk pernyataan logika tanpa mengubah nilai kebenarannya, atau mencari pengingkaran tepat.',
        points: [
          'Implikasi $p \\Rightarrow q$ ekuivalen dengan $\\neg p \\lor q$ dan kontraposisinya $\\neg q \\Rightarrow \\neg p$.',
          'Negasi dari "Jika $p$ maka $q$" adalah "$p$ dan tidak $q$" ($p \\land \\neg q$).',
          'Negasi "Semua $A$ adalah $B$" adalah "Ada/Sebagian $A$ yang bukan $B$".',
        ],
      },
    ],
    formulasOrPatterns: [
      { label: 'Modus Ponens', content: '(p \\Rightarrow q) \\land p \\;\\therefore\\; q' },
      { label: 'Modus Tollens', content: '(p \\Rightarrow q) \\land \\neg q \\;\\therefore\\; \\neg p' },
      { label: 'Kontraposisi', content: 'p \\Rightarrow q \\;\\equiv\\; \\neg q \\Rightarrow \\neg p' },
      { label: 'Negasi Implikasi', content: '\\neg(p \\Rightarrow q) \\;\\equiv\\; p \\land \\neg q' },
    ],
    workedExample: {
      question:
        'Jika hujan turun, jalanan basah. Jika jalanan basah, kendaraan melambat. Ternyata kendaraan tidak melambat. Apa simpulan yang sah?',
      steps: [
        'Rangkai silogisme: Hujan ($p$) $\\Rightarrow$ Jalanan basah ($q$) $\\Rightarrow$ Melambat ($r$). Diperoleh $p \\Rightarrow r$.',
        'Premis faktual: Kendaraan tidak melambat ($\\neg r$).',
        'Terapkan Modus Tollens: dari $p \\Rightarrow r$ dan $\\neg r$, maka $\\neg p$ (hujan tidak turun).',
      ],
      answer: 'Hujan tidak turun (dan jalanan tidak basah).',
    },
    examTraps: [
      'Menyimpulkan dari $p \\Rightarrow q$ dan $\\neg p$ bahwa $\\neg q$ (ini sesat pikir / fallacy denying the antecedent).',
      'Menyimpulkan dari $p \\Rightarrow q$ dan $q$ bahwa $p$ (affirming the consequent).',
      'Mengubah kata "sebagian" pada premis menjadi "semua" pada simpulan.',
    ],
  },

  'pu-kuantitatif': {
    topicId: 'pu-kuantitatif',
    subModules: [
      {
        title: 'Pola Barisan & Deret Bilangan',
        description:
          'Menemukan suku berikutnya atau suku hilang pada pola aritmetika, geometri, bertingkat, dan lompat.',
        points: [
          'Cek selisih berurutan (tingkat-1). Jika belum tetap, cek selisih tingkat-2.',
          'Jika angka melompat naik-turun, uji pola selang-seling (suku ganjil dan genap terpisah).',
          'Waspadai pola perkalian, kuadrat ($n^2$), kubik ($n^3$), dan Fibonacci.',
        ],
      },
      {
        title: 'Persentase & Perubahan Relatif',
        description:
          'Menghitung kenaikan, penurunan, diskon bertingkat, dan perbandingan cepat tanpa kalkulator.',
        points: [
          'Persentase perubahan selalu memakai nilai AWAL sebagai penyebut.',
          'Diskon bertingkat $a\\%$ lalu $b\\%$ bukan $(a+b)\\%$, melainkan harga akhir $\\times (1-a)(1-b)$.',
          'Konversi pecahan cepat: $\\frac{1}{4}=25\\%$, $\\frac{1}{5}=20\\%$, $\\frac{1}{8}=12{,}5\\%$.',
        ],
      },
      {
        title: 'Perbandingan Senilai & Berbalik Nilai',
        description:
          'Menyelesaikan masalah pekerja-waktu, jarak-kecepatan, dan rasio campuran dengan tepat.',
        points: [
          'Senilai: jika satu besaran naik, besaran lain ikut naik ($\\frac{x_1}{y_1}=\\frac{x_2}{y_2}$).',
          'Berbalik nilai: jika pekerja bertambah, waktu selesai berkurang ($x_1 y_1 = x_2 y_2$).',
          'Selalu samakan satuan (menit vs jam, meter vs kilometer) sebelum menghitung.',
        ],
      },
    ],
    formulasOrPatterns: [
      { label: 'Persen Perubahan', content: '\\%\\Delta = \\frac{\\text{Akhir} - \\text{Awal}}{\\text{Awal}} \\times 100\\%' },
      { label: 'Perbandingan Berbalik', content: 'n_1 \\times t_1 = n_2 \\times t_2' },
      { label: 'Diskon Bertingkat', content: 'P_{\\text{akhir}} = P_0 \\cdot (1 - d_1)(1 - d_2)' },
    ],
    workedExample: {
      question:
        'Sebuah pekerjaan selesai oleh 6 orang dalam 12 hari. Jika ditambah 3 pekerja lagi, berapa hari pekerjaan selesai?',
      steps: [
        'Total pekerja baru: $n_2 = 6 + 3 = 9$ orang.',
        'Perbandingan berbalik nilai: $n_1 \\cdot t_1 = n_2 \\cdot t_2$.',
        '$6 \\times 12 = 9 \\times t_2 \\Rightarrow 72 = 9 t_2 \\Rightarrow t_2 = 8$ hari.',
      ],
      answer: '8 hari.',
    },
    examTraps: [
      'Menjumlahkan langsung "ditambah 3 pekerja" sebagai $n_2=3$ alih-alih $6+3=9$.',
      'Membagi kenaikan harga dengan harga akhir, bukan harga awal.',
      'Lupa mengalikan faktor pada diskon ganda (misal 20% + 10% = 28%, bukan 30%).',
    ],
  },

  // =====================================================================
  // 2. PENGETAHUAN DAN PEMAHAMAN UMUM (PPU)
  // =====================================================================
  'ppu-makna': {
    topicId: 'ppu-makna',
    subModules: [
      {
        title: 'Makna Denotatif vs Konotatif',
        description:
          'Membedakan makna sebenarnya sesuai kamus (denotatif) dan makna kiasan/emosional yang bergantung konteks.',
        points: [
          'Denotatif: lugas, objektif, cocok untuk teks ilmiah (mis. "tangan kanan" = anggota tubuh).',
          'Konotatif: kiasan/tambahan rasa (mis. "tangan kanan" = orang kepercayaan).',
          'Tentukan makna berdasarkan kalimat sebelum dan sesudah kata target.',
        ],
      },
      {
        title: 'Sinonim, Antonim & Relasi Makna',
        description:
          'Menguji kecocokan padanan kata berdasarkan nuansa makna dan kelas kata yang sama.',
        points: [
          'Padanan kata wajib memiliki kelas kata setara (verba dengan verba, nomina dengan nomina).',
          'Coba substitusi langsung opsi jawaban ke dalam kalimat rumpang.',
          'Kenali hubungan asosiasi kata: sebab-akibat, alat-fungsi, bagian-keseluruhan.',
        ],
      },
      {
        title: 'Pergeseran & Perluasan Makna',
        description:
          'Memahami perubahan makna kata dalam bahasa Indonesia modern (meluas, menyempit, asosiasi, sinestesia).',
        points: [
          'Meluas (generalisasi): cakupan makna kini lebih luas (mis. "ibu", "bapak").',
          'Menyempit (spesialisasi): makna makin khusus (mis. "sarjana", "pendeta").',
          'Sinestesia: pertukaran tanggapan dua indra (mis. "suara manis", "kata-kata pedas").',
        ],
      },
    ],
    formulasOrPatterns: [
      { label: 'Uji Substitusi', content: 'Kelas Kata Opsi = Kelas Kata Asli + Konteks Tetap Utuh' },
      { label: 'Analogi Pasangan', content: 'A : B = C : D (pastikan urutan & jenis relasi identik)' },
      { label: 'Perbedaan Nuansa', content: 'Cek makna positif/netral/negatif sebelum memilih sinonim' },
    ],
    workedExample: {
      question:
        'Kata "mangkus" paling dekat maknanya dengan kata mana pada kalimat: "Program tersebut dinilai mangkus dalam menekan angka pengangguran."',
      steps: [
        'Analisis konteks: "menekan angka pengangguran" menunjukkan program mencapai hasil yang ditargetkan.',
        'Kelas kata: adjektiva (kata sifat).',
        'Menurut KBBI, "mangkus" berarti berhasil guna atau efektif.',
      ],
      answer: 'Efektif (berhasil guna).',
    },
    examTraps: [
      'Memilih kata yang mirip secara bunyi tetapi berbeda makna di KBBI.',
      'Tidak memeriksa apakah kata pengganti membuat kalimat menjadi tidak baku secara kelas kata.',
      'Tertukar antara hubungan "bagian : keseluruhan" dan "keseluruhan : bagian".',
    ],
  },

  'ppu-struktur': {
    topicId: 'ppu-struktur',
    subModules: [
      {
        title: 'Afiksasi & Kesamaan Pola Imbuhan',
        description:
          'Menganalisis makna dan fungsi imbuhan seperti meN-kan, meN-i, peN-an, ter-, dan se-nya.',
        points: [
          'Imbuhan meN-kan umumnya kausatif/benefaktif ("membelikan adik buku").',
          'Imbuhan meN-i umumnya lokatif/berulang ("menghampiri", "memukuli").',
          'Pasangkan fungsi makna yang identik, bukan sekadar huruf imbuhannya sama.',
        ],
      },
      {
        title: 'Frasa & Pola Kalimat Inti',
        description:
          'Mengidentifikasi inti frasa (hukum D-M) dan menyederhanakan kalimat majemuk menjadi kalimat inti (S-P).',
        points: [
          'Hukum D-M: unsur Diterangkan di depan, Menerangkan di belakang ("rumah besar").',
          'Kalimat inti hanya memuat Subjek dan Predikat (plus Objek jika verba transitif).',
          'Buang keterangan waktu/tempat/cara untuk menemukan pola dasar kalimat.',
        ],
      },
      {
        title: 'Kohesi & Hubungan Antarparagraf',
        description:
          'Memahami rujukan kata ganti (anafora/katafora) dan fungsi logis sebuah paragraf terhadap paragraf lain.',
        points: [
          'Rujukan "tersebut", "hal itu", dan "mereka" selalu menunjuk nomina/gagasan di kalimat sebelumnya.',
          'Paragraf lanjutan dapat berfungsi memperinci, membandingkan, menentang, atau menyimpulkan.',
          'Cek konjungsi antarkalimat seperti "sebaliknya", "oleh karena itu", dan "selain itu".',
        ],
      },
    ],
    formulasOrPatterns: [
      { label: 'Pola Imbuhan', content: 'meN-kan (membuat jadi / untuk orang lain) \\neq meN-i (berulang / tempat)' },
      { label: 'Reduksi Kalimat Inti', content: 'Kalimat Panjang - Keterangan - Anak Kalimat = S + P (+ O)' },
      { label: 'Hubungan Paragraf', content: 'Cek kalimat pertama paragraf kedua untuk melihat transisi gagasan' },
    ],
    workedExample: {
      question:
        'Bentukan kata "pekerjaan" (hasil bekerja) memiliki kesamaan makna imbuhan peN-an dengan kata apa?',
      steps: [
        'Identifikasi makna "pekerjaan": menyatakan hal/hasil/sesuatu yang dikerjakan.',
        'Bandingkan dengan kandidat seperti "perumahan" (kumpulan/tempat rumah) vs "pendidikan" (proses/hal mendidik) vs "penemuan" (hasil menemukan).',
        'Kata "penemuan" dan "pembangunan" (dalam arti hasil) memiliki pola makna hasil yang paling sejajar.',
      ],
      answer: 'Sesuaikan dengan fungsi makna (proses vs tempat vs hasil) pada konteks kalimat.',
    },
    examTraps: [
      'Menyamakan dua kata hanya karena keduanya berawalan "ter-" padahal satu bermakna "paling" dan satu bermakna "tidak sengaja".',
      'Mengira subjek kalimat inti berada di dalam klausa keterangan atau setelah kata "yang".',
      'Mengabaikan perbedaan konjungsi penambahan dan pertentangan antarparagraf.',
    ],
  },

  // =====================================================================
  // 3. PEMAHAMAN BACAAN DAN MENULIS (PBM)
  // =====================================================================
  'pbm-efektif': {
    topicId: 'pbm-efektif',
    subModules: [
      {
        title: 'Kejelasan Subjek & Predikat',
        description:
          'Memastikan setiap kalimat memiliki struktur minimal S + P yang tidak rusak oleh preposisi atau konjungsi.',
        points: [
          'Jangan letakkan kata depan ("bagi", "di", "dalam", "kepada") di depan subjek.',
          'Kata "yang" mengubah predikat menjadi perluasan subjek; pastikan masih ada predikat utama.',
          'Satu kalimat tunggal tidak boleh memuat dua konjungsi berpasangan ("Walaupun..., tetapi...").',
        ],
      },
      {
        title: 'Kehematan & Anti-Pleonasme',
        description:
          'Menghilangkan pengulangan makna atau kata mubazir agar kalimat ringkas dan tepat sasaran.',
        points: [
          'Hindari bentuk ganda: "para siswa-siswa", "sangat besar sekali", "naik ke atas", "agar supaya".',
          'Pilih verba langsung dibanding bentuk panjang ("melakukan penelitian" → "meneliti").',
          'Hindari pengulangan kata subjek bila tidak diperlukan secara makna.',
        ],
      },
      {
        title: 'Keparalelan & Kelogisan Kalimat',
        description:
          'Menjaga kesetaraan bentuk kata dalam perincian dan memastikan makna kalimat masuk akal.',
        points: [
          'Jika unsur pertama berupa nomina ("pemilihan"), unsur berikutnya juga harus nomina ("penilaian", bukan "menilai").',
          'Subjek harus selaras dengan predikat ("Waktu dan tempat kami persilakan" → tidak logis).',
          'Pastikan rujukan predikat pasif dan aktif konsisten.',
        ],
      },
    ],
    formulasOrPatterns: [
      { label: 'Struktur Minimal', content: 'Kalimat Efektif = Subjek (tanpa preposisi) + Predikat Jelas' },
      { label: 'Konjungsi Bertingkat', content: 'Gunakan salah satu: "Walaupun ..., ..." ATAU "..., tetapi ..."' },
      { label: 'Prinsip Paralel', content: 'A (nomina), B (nomina), dan C (nomina)' },
    ],
    workedExample: {
      question:
        'Perbaiki kalimat: "Bagi seluruh peserta diharapkan segera memasuki ruangan ujian."',
      steps: [
        'Cek subjek: "Bagi seluruh peserta" didahului preposisi "bagi" sehingga berubah menjadi keterangan.',
        'Akibatnya kalimat kehilangan subjek dan tidak efektif.',
        'Hapus kata "Bagi" agar "Seluruh peserta" menjadi subjek jelas.',
      ],
      answer: '"Seluruh peserta diharapkan segera memasuki ruangan ujian."',
    },
    examTraps: [
      'Menggabungkan dua konjungsi ("Meskipun hujan, namun acara tetap jalan").',
      'Menganggap kalimat panjang dan berbunga-bunga lebih efektif daripada kalimat ringkas.',
      'Memakai bentuk tidak sejajar dalam daftar (misal: "mencuci, memasak, dan kebersihan rumah").',
    ],
  },

  'pbm-eyd': {
    topicId: 'pbm-eyd',
    subModules: [
      {
        title: 'Aturan Tanda Koma (EYD V)',
        description:
          'Penempatan koma sebelum konjungsi intrakalimat, sesudah konjungsi antarkalimat, dan pada anak kalimat.',
        points: [
          'Wajib koma sebelum: "tetapi", "melainkan", "sedangkan".',
          'Wajib koma setelah konjungsi antarkalimat: "Oleh karena itu,", "Namun,", "Selain itu,".',
          'Jika anak kalimat di DEPAN induk kalimat, pakai koma; jika di BELAKANG, tanpa koma sebelum "karena/agar".',
        ],
      },
      {
        title: 'Huruf Kapital & Kata Depan',
        description:
          'Membedakan penulisan preposisi "di/ke" (dipisah) dari awalan pasif "di-" (digabung) serta kapitalisasi geografi.',
        points: [
          '"di" penunjuk tempat/waktu ditulis pisah ("di sekolah", "di atas").',
          '"di-" pembentuk kata kerja pasif ditulis serangkai ("dibaca", "ditulis").',
          'Nama geografi diikuti nama diri ditulis kapital ("Pulau Jawa"), namun tanpa nama diri huruf kecil ("menyeberangi pulau").',
        ],
      },
      {
        title: 'Kata Baku & Serapan',
        description:
          'Daftar kata baku yang paling sering diujikan di PBM berdasarkan KBBI.',
        points: [
          'Baku: analisis, apotek, risiko, aktivitas, efektivitas, kualitas, jadwal, praktik, ijazah.',
          'Tidak baku: analisa, apotik, resiko, aktifitas, efektifitas, kwalitas, jadual, praktek, ijasah.',
          'Perhatikan kata hubung baku: "sehingga" (bukan "maka dari itu"), "daripada" hanya untuk perbandingan.',
        ],
      },
    ],
    formulasOrPatterns: [
      { label: 'Preposisi vs Prefiks', content: 'di + tempat = pisah ("di rumah") | di + verba = gabung ("dilihat")' },
      { label: 'Koma Anak Kalimat', content: 'Anak Kalimat, Induk Kalimat  |  Induk Kalimat + karena + Anak Kalimat' },
      { label: 'Koma Pertentangan', content: 'Klausa 1, sedangkan/melainkan/tetapi + Klausa 2' },
    ],
    workedExample: {
      question:
        'Manakah penulisan yang sesuai EYD V: "Dia tetap hadir diacara itu meskipun cuaca buruk."',
      steps: [
        '"diacara" merupakan preposisi tempat/kegiatan sehingga wajib dipisah menjadi "di acara".',
        'Anak kalimat "meskipun cuaca buruk" berada di belakang induk kalimat, sehingga tidak memerlukan koma sebelumnya.',
        'Semua huruf kapital sudah tepat di awal kalimat.',
      ],
      answer: '"Dia tetap hadir di acara itu meskipun cuaca buruk."',
    },
    examTraps: [
      'Menulis koma sebelum "karena" atau "sehingga" ketika anak kalimat ada di belakang.',
      'Menulis "diantaranya", "disamping", atau "dibawah" serangkai padahal menunjuk posisi/tempat.',
      'Tertukar antara "aktifitas" (salah) dan "aktivitas" (benar), atau "analisa" vs "analisis".',
    ],
  },

  // =====================================================================
  // 4. PENGETAHUAN KUANTITATIF (PK)
  // =====================================================================
  'pk-aljabar': {
    topicId: 'pk-aljabar',
    subModules: [
      {
        title: 'Identitas Aljabar & Pemfaktoran Cepat',
        description:
          'Menyederhanakan bentuk kuadrat dan pecahan aljabar tanpa menguraikan secara panjang.',
        points: [
          'Selisih dua kuadrat: $a^2 - b^2 = (a - b)(a + b)$.',
          'Kuadrat sempurna: $(a \\pm b)^2 = a^2 \\pm 2ab + b^2$.',
          'Manfaatkan pemfaktoran untuk mencoret faktor sama di pembilang dan penyebut.',
        ],
      },
      {
        title: 'Akar Persamaan Kuadrat (Vieta)',
        description:
          'Menghitung jumlah, hasil kali, dan kombinasi akar tanpa harus mencari nilai $x_1, x_2$ satu per satu.',
        points: [
          'Untuk $ax^2 + bx + c = 0$: $x_1 + x_2 = -\\frac{b}{a}$ dan $x_1 \\cdot x_2 = \\frac{c}{a}$.',
          'Jumlah kuadrat akar: $x_1^2 + x_2^2 = (x_1 + x_2)^2 - 2x_1 x_2$.',
          'Cek diskriminan $D = b^2 - 4ac$ untuk menentukan jenis akar.',
        ],
      },
      {
        title: 'Fungsi, SPLDV & Kecukupan Data',
        description:
          'Menilai kecukupan informasi (1) dan (2) serta membandingkan kuantitas $P$ dan $Q$.',
        points: [
          'Untuk soal kecukupan data, uji pernyataan (1) saja dulu, lalu (2) saja secara terpisah.',
          'Jangan lupa uji bilangan negatif, nol, dan pecahan selain bilangan bulat positif.',
          'Untuk sistem 2 variabel, dua persamaan independen biasanya sudah cukup.',
        ],
      },
    ],
    formulasOrPatterns: [
      { label: 'Selisih Kuadrat', content: 'a^2 - b^2 = (a - b)(a + b)' },
      { label: 'Rumus Vieta', content: 'x_1 + x_2 = -\\frac{b}{a}, \\quad x_1 x_2 = \\frac{c}{a}' },
      { label: 'Diskriminan', content: 'D = b^2 - 4ac \\; (D>0: \\text{2 akar real beda})' },
    ],
    workedExample: {
      question:
        'Jika $x_1$ dan $x_2$ adalah akar-akar dari $x^2 - 5x + 6 = 0$, tentukan nilai $x_1^2 + x_2^2$.',
      steps: [
        'Dari persamaan: $a=1, b=-5, c=6$.',
        'Rumus Vieta: $x_1 + x_2 = 5$ dan $x_1 x_2 = 6$.',
        '$x_1^2 + x_2^2 = (x_1 + x_2)^2 - 2x_1 x_2 = 5^2 - 2(6) = 25 - 12 = 13$.',
      ],
      answer: '13.',
    },
    examTraps: [
      'Lupa tanda negatif pada rumus jumlah akar $x_1 + x_2 = -\\frac{b}{a}$.',
      'Menganggap $(a + b)^2 = a^2 + b^2$ (lupa suku tengah $+2ab$).',
      'Pada soal kecukupan data, hanya menguji bilangan positif sehingga melewatkan kemungkinan $x$ negatif.',
    ],
  },

  'pk-geometri-statistika': {
    topicId: 'pk-geometri-statistika',
    subModules: [
      {
        title: 'Sifat Sudut, Segitiga & Lingkaran',
        description:
          'Hubungan sudut garis sejajar, Pythagoras, kesebangunan, serta sudut pusat/keliling lingkaran.',
        points: [
          'Jumlah sudut dalam segitiga selalu $180^\\circ$; sudut luar sama dengan jumlah dua sudut dalam non-berdampingan.',
          'Tripel Pythagoras cepat: $(3,4,5)$, $(5,12,13)$, $(8,15,17)$, $(7,24,25)$.',
          'Sudut pusat lingkaran = $2 \\times$ sudut keliling yang menghadap busur yang sama.',
        ],
      },
      {
        title: 'Luas Bangun Datar & Bangun Ruang',
        description:
          'Strategi menghitung daerah diarsir menggunakan selisih luas dan perbandingan skala.',
        points: [
          'Luas daerah arsir = Luas bangun luar $-$ Luas bangun dalam yang tidak diarsir.',
          'Jika panjang sisi diperbesar $k$ kali, luas berubah $k^2$ kali dan volume berubah $k^3$ kali.',
          'Luas trapesium = $\\frac{a + b}{2} \\times t$.',
        ],
      },
      {
        title: 'Statistika: Mean, Median & Modus',
        description:
          'Mengolah rata-rata gabungan, median data terurut, dan pengaruh perubahan data terhadap ukuran pemusatan.',
        points: [
          'Rata-rata gabungan: $\\bar{x}_{\\text{gab}} = \\frac{n_1 \\bar{x}_1 + n_2 \\bar{x}_2}{n_1 + n_2}$.',
          'Median wajib dihitung setelah data diurutkan dari terkecil ke terbesar.',
          'Jika seluruh data ditambah $k$, mean & median ikut naik $k$, tetapi jangkauan/simpangan baku tetap.',
        ],
      },
    ],
    formulasOrPatterns: [
      { label: 'Rata-rata Gabungan', content: '\\bar{x}_{\\text{gab}} = \\frac{n_1 \\bar{x}_1 + n_2 \\bar{x}_2}{n_1 + n_2}' },
      { label: 'Pythagoras', content: 'a^2 + b^2 = c^2' },
      { label: 'Skala Luas & Volume', content: '\\frac{L_2}{L_1} = k^2, \\quad \\frac{V_2}{V_1} = k^3' },
    ],
    workedExample: {
      question:
        'Rata-rata nilai 4 siswa adalah 75. Setelah 1 siswa baru bergabung, rata-ratanya menjadi 78. Berapa nilai siswa baru tersebut?',
      steps: [
        'Total nilai awal (4 siswa): $4 \\times 75 = 300$.',
        'Total nilai baru (5 siswa): $5 \\times 78 = 390$.',
        'Nilai siswa baru: $390 - 300 = 90$.',
      ],
      answer: '90.',
    },
    examTraps: [
      'Menghitung rata-rata gabungan dengan merata-ratakan dua nilai $\\bar{x}$ tanpa mengalikan jumlah data ($n_1, n_2$).',
      'Mencari median sebelum mengurutkan data terlebih dahulu.',
      'Tertukar antara jari-jari ($r$) dan diameter ($d = 2r$) pada rumus luas lingkaran.',
    ],
  },

  // =====================================================================
  // 5. LITERASI BAHASA INDONESIA
  // =====================================================================
  'li-gagasan': {
    topicId: 'li-gagasan',
    subModules: [
      {
        title: 'Ide Pokok & Kalimat Utama',
        description:
          'Menentukan inti bahasan paragraf pada pola deduktif (awal), induktif (akhir), atau campuran.',
        points: [
          'Cek kalimat pertama terlebih dahulu, lalu bandingkan dengan kalimat terakhir.',
          'Kalimat penjelas umumnya berisi contoh, data angka, atau kata rujukan ("hal tersebut", "selain itu").',
          'Ide pokok harus merangkum keseluruhan paragraf, tidak terlalu sempit.',
        ],
      },
      {
        title: 'Informasi Tersurat & Pernyataan Sesuai',
        description:
          'Memverifikasi ketepatan fakta, angka, tahun, dan hubungan sebab-akibat langsung dalam bacaan.',
        points: [
          'Gunakan teknik scanning untuk mencari kata kunci, angka, atau nama tokoh.',
          'Waspadai substitusi kata seperti "menurun" diubah menjadi "meningkat" atau "sebagian" menjadi "semua".',
          'Eliminasi opsi yang mengandung informasi benar di dunia nyata tetapi tidak disebut di teks.',
        ],
      },
      {
        title: 'Simpulan Teks Panjang & Judul Tepat',
        description:
          'Merangkum benang merah lintas paragraf menjadi satu simpulan atau judul padat.',
        points: [
          'Judul yang baik bersifat singkat, mencakup seluruh teks, dan tidak berupa kalimat pernyataan panjang.',
          'Simpulan harus menyatukan gagasan paragraf awal, isi, dan penutup.',
          'Hindari judul yang hanya menggambarkan satu paragraf.',
        ],
      },
    ],
    formulasOrPatterns: [
      { label: 'Alur Scanning Cepat', content: 'Baca Pertanyaan \\Rightarrow Tandai Kata Kunci \\Rightarrow Cari di Teks' },
      { label: 'Cek Akurasi Opsi', content: 'Tersurat = Ada Bukti Langsung + Tanpa Melebihkan Klaim' },
    ],
    workedExample: {
      question:
        'Paragraf membahas kenaikan penggunaan transportasi publik, pengurangan emisi karbon, dan efisiensi waktu tempuh di kota besar. Apa gagasan utamanya?',
      steps: [
        'Identifikasi benang merah dari tiga fakta: semuanya dampak positif transportasi publik.',
        'Saring opsi yang terlalu sempit (hanya menyebut emisi karbon saja).',
        'Pilih opsi yang merangkum manfaat penggunaan transportasi publik di kota besar.',
      ],
      answer: 'Manfaat/dampak positif peningkatan penggunaan transportasi publik di kota besar.',
    },
    examTraps: [
      'Membaca seluruh teks panjang dari awal tanpa melihat pertanyaan lebih dahulu (membuang waktu).',
      'Memilih opsi yang terdengar benar secara umum namun tidak tercantum di dalam bacaan.',
      'Tertarik pada opsi yang terlalu spesifik pada satu contoh di tengah paragraf.',
    ],
  },

  'li-inferensi': {
    topicId: 'li-inferensi',
    subModules: [
      {
        title: 'Inferensi & Implikasi Logis',
        description:
          'Menarik kesimpulan tersirat yang didukung oleh fakta-fakta eksplisit dalam teks.',
        points: [
          'Inferensi yang sah adalah lompatan logis terdekat dari premis teks.',
          'Hindari pernyataan spekulatif tentang masa depan tanpa dukungan data bacaan.',
          'Gunakan penanda logis: "mengimplikasikan bahwa", "dapat diduga", "cenderung".',
        ],
      },
      {
        title: 'Sikap, Nada & Tujuan Penulis',
        description:
          'Menilai apakah penulis bersikap objektif, kritis, optimistis, atau persuasif terhadap topik.',
        points: [
          'Perhatikan pilihan kata (diksi) bernuansa positif, netral, atau negatif.',
          'Teks laporan/sains umumnya bernada objektif-informatif.',
          'Teks opini/editorial sering menggunakan modalitas ("seharusnya", "perlu segera").',
        ],
      },
      {
        title: 'Analisis Teks Sastra & Konflik',
        description:
          'Mengidentifikasi watak tokoh, latar suasana, amanat, dan penyebab konflik dalam kutipan fiksi.',
        points: [
          'Nilai watak tokoh melalui dialog, tindakan, dan reaksi tokoh lain.',
          'Bedakan konflik batin (pertentangan dalam diri) dari konflik eksternal (antar tokoh/lingkungan).',
          'Amanat selalu relevan dengan penyelesaian masalah utama kutipan.',
        ],
      },
    ],
    formulasOrPatterns: [
      { label: 'Batas Inferensi', content: 'Inferensi Valid = Premis Teks + Logika Langsung (tanpa asumsi liar)' },
      { label: 'Identifikasi Sikap', content: 'Diksi Netral = Informatif | Diksi Emosional = Kritis/Persuasif' },
    ],
    workedExample: {
      question:
        'Teks menyebut: "Meski anggaran pendidikan dinaikkan, pemerataan guru di daerah terpencil belum membaik." Apa sikap tersirat penulis?',
      steps: [
        'Kata hubung "Meski" menunjukkan kontras antara harapan (kenaikan anggaran) dan kenyataan.',
        'Penulis menyoroti bahwa masalah utama tidak hanya soal dana, tetapi juga pemerataan.',
        'Nada penulis bersifat kritis-evaluatif, bukan sekadar memuji kebijakan.',
      ],
      answer: 'Kritis/evaluatif terhadap efektivitas pemerataan anggaran pendidikan.',
    },
    examTraps: [
      'Memilih opsi dengan kata ekstrem ("pasti gagal", "satu-satunya solusi", "tidak berguna sama sekali").',
      'Mencampuradukkan opini pribadi pembaca dengan sikap sebenarnya dari penulis.',
      'Menyimpulkan amanat teks sastra hanya dari satu kalimat dialog tanpa melihat konteks konflik.',
    ],
  },

  // =====================================================================
  // 6. LITERASI BAHASA INGGRIS
  // =====================================================================
  'le-main-idea': {
    topicId: 'le-main-idea',
    subModules: [
      {
        title: 'Main Idea & Best Title',
        description:
          'Menangkap gagasan utama bacaan akademik maupun populer dalam bahasa Inggris.',
        points: [
          'Read the first sentence of each paragraph (topic sentences) to map the structure.',
          'Eliminate answers that are TOO NARROW (one detail only) or TOO BROAD (outside text scope).',
          'Match the dominant repeated topic keyword in the passage.',
        ],
      },
      {
        title: 'Author’s Purpose & Organization',
        description:
          'Mengidentifikasi tujuan utama teks (inform, argue, compare, explain cause-effect, propose solution).',
        points: [
          'Look at opening verbs/structure: problem → solution, hypothesis → evidence, contrast → conclusion.',
          'Informative science texts usually aim to "explain", "describe", or "present findings".',
          'Persuasive texts aim to "argue", "urge", or "advocate".',
        ],
      },
      {
        title: 'Specific Detail & Vocabulary in Context',
        description:
          'Menemukan informasi eksplisit (paraphrased) dan menebak makna kata berdasarkan petunjuk konteks.',
        points: [
          'Correct answers usually paraphrase words from the text rather than copying them word-for-word.',
          'For vocabulary questions, read the sentence BEFORE and AFTER the target word.',
          'Plug your chosen synonym back into the sentence to verify tone and grammar.',
        ],
      },
    ],
    formulasOrPatterns: [
      { label: 'Goldilocks Rule', content: 'Main Idea \\neq Too Narrow \\;\\land\\; \\neq Too Broad' },
      { label: 'Context Clue Words', content: 'such as (example) | however (contrast) | means/refers to (definition)' },
    ],
    workedExample: {
      question:
        'What is the meaning of "resilient" in: "Despite severe droughts, the resilient crops survived and produced steady yields."',
      steps: [
        'Clue word "Despite severe droughts" signals contrast with surviving.',
        'The crops endured harsh conditions and stayed productive.',
        'Best synonym: tough, adaptable, or able to recover quickly.',
      ],
      answer: 'Able to withstand or recover quickly from difficult conditions.',
    },
    examTraps: [
      'Falling for word-matching traps where exact words from the text are rearranged to mean the opposite.',
      'Picking a common dictionary meaning of a word that does not fit the academic context.',
      'Confusing the purpose of a single paragraph with the purpose of the entire passage.',
    ],
  },

  'le-tone-inference': {
    topicId: 'le-tone-inference',
    subModules: [
      {
        title: 'Author Attitude & Tone',
        description:
          'Mengenali sikap emosional atau intelektual penulis terhadap isu (objective, skeptical, cautious, optimistic).',
        points: [
          'Watch adjectives & adverbs: "promising", "flawed", "alarming", "arguably", "merely".',
          'Balanced hedging ("may", "suggests", "while some argue") indicates a cautious or neutral tone.',
          'Strong negative words signal skepticism or disapproval.',
        ],
      },
      {
        title: 'Logical Inference',
        description:
          'Menjawab pertanyaan "What can be inferred / implied from the passage?" berbasis bukti teks.',
        points: [
          'A valid inference must be 100% supported by facts in the text even if not stated verbatim.',
          'Beware extreme qualifiers: "always", "never", "all", "only", "impossible".',
          'Look for safe hedging in correct choices: "likely", "may", "can", "tend to".',
        ],
      },
      {
        title: 'Paragraph Transition & Preceding/Following Paragraph',
        description:
          'Memprediksi topik paragraf sebelum atau sesudah teks serta peran kalimat transisi.',
        points: [
          'To predict the PRECEDING paragraph, read the first 1–2 sentences carefully.',
          'To predict the FOLLOWING paragraph, read the last 1–2 sentences carefully.',
          'Transitions like "however", "in contrast", and "therefore" signal logical shifts.',
        ],
      },
    ],
    formulasOrPatterns: [
      { label: 'Preceding / Following', content: 'First Sentence \\rightarrow Before | Last Sentence \\rightarrow After' },
      { label: 'Safe Inference Tone', content: 'Prefer "suggests/may/likely" over "always/never/proves"' },
    ],
    workedExample: {
      question:
        'If a passage ends with: "Therefore, researchers are now testing biodegradable packaging in coastal cities," what will the next paragraph most likely discuss?',
      steps: [
        'Look at the last sentence focus: "testing biodegradable packaging in coastal cities".',
        'A logical continuation presents the testing process, challenges, or early results.',
      ],
      answer: 'The design, implementation, or results of testing biodegradable packaging in coastal cities.',
    },
    examTraps: [
      'Selecting an inference that sounds reasonable in real life but has zero textual support.',
      'Assuming a neutral/cautious author is "angry" or "enthusiastic".',
      'Ignoring contrast markers like "yet", "although", and "nevertheless".',
    ],
  },

  // =====================================================================
  // 7. PENALARAN MATEMATIKA (PM)
  // =====================================================================
  'pm-peluang': {
    topicId: 'pm-peluang',
    subModules: [
      {
        title: 'Kaidah Pencacahan (Aturan Perkalian & Penjumlahan)',
        description:
          'Menghitung banyak kemungkinan susunan rute, kode PIN, atau pemilihan bertahap.',
        points: [
          'Aturan perkalian (DAN): kejadian terjadi berurutan/simultan ($m \\times n$).',
          'Aturan penjumlahan (ATAU): kejadian saling lepas / alternatif ($m + n$).',
          'Isi slot yang memiliki syarat paling ketat terlebih dahulu.',
        ],
      },
      {
        title: 'Permutasi vs Kombinasi',
        description:
          'Memilih metode perhitungan sesuai apakah urutan posisi memengaruhi hasil.',
        points: [
          'Permutasi: urutan PENTING (jabatan ketua-wakil, nomor antrean, kata sandi).',
          'Kombinasi: urutan TIDAK penting (memilih panitia, mengambil bola sekaligus, jabat tangan).',
          'Permutasi siklik ($n$ objek melingkar): $(n - 1)!$.',
        ],
      },
      {
        title: 'Peluang, Komplemen & Frekuensi Harapan',
        description:
          'Menghitung peluang kejadian tunggal, majemuk, serta cara cepat memakai peluang komplemen.',
        points: [
          'Peluang: $P(A) = \\frac{n(A)}{n(S)}$, selalu bernilai $0 \\le P(A) \\le 1$.',
          'Komplemen ("minimal 1"): $P(\\text{minimal 1}) = 1 - P(\\text{tidak ada sama sekali})$.',
          'Frekuensi harapan dari $N$ percobaan: $F_h = N \\times P(A)$.',
        ],
      },
    ],
    formulasOrPatterns: [
      { label: 'Permutasi', content: 'P(n, r) = \\frac{n!}{(n - r)!}' },
      { label: 'Kombinasi', content: 'C(n, r) = \\frac{n!}{r!(n - r)!}' },
      { label: 'Peluang Komplemen', content: 'P(A^c) = 1 - P(A), \\quad F_h = N \\cdot P(A)' },
    ],
    workedExample: {
      question:
        'Dari 5 siswa akan dipilih 3 orang untuk membentuk tim diskusi tanpa membedakan jabatan. Berapa banyak cara pemilihan?',
      steps: [
        'Urutan tidak memengaruhi susunan tim, sehingga gunakan Kombinasi.',
        '$C(5, 3) = \\frac{5!}{3!(5-3)!} = \\frac{5 \\times 4}{2 \\times 1} = 10$.',
      ],
      answer: '10 cara.',
    },
    examTraps: [
      'Memakai permutasi padahal soal memilih tim tanpa jabatan (atau sebaliknya).',
      'Lupa mengurangi dengan $1 - P(\\text{komplemen})$ pada soal "paling sedikit satu".',
      'Salah menghitung pengambilan "tanpa pengembalian" (penyebut berkurang 1 di pengambilan kedua).',
    ],
  },

  'pm-optimasi': {
    topicId: 'pm-optimasi',
    subModules: [
      {
        title: 'Fungsi Kuadrat & Nilai Maksimum/Minimum',
        description:
          'Memodelkan keuntungan maksimum, tinggi maksimum proyektil, atau luas maksimum pagar.',
        points: [
          'Untuk $f(x) = ax^2 + bx + c$, titik puncak tercapai di $x = -\\frac{b}{2a}$.',
          'Jika $a < 0$ diperoleh nilai maksimum; jika $a > 0$ diperoleh nilai minimum.',
          'Substitusikan kembali nilai $x$ ke $f(x)$ untuk mendapatkan nilai ekstremnya.',
        ],
      },
      {
        title: 'Pemodelan Linear, Tarif & Rasio Terapan',
        description:
          'Mengubah cerita tarif ojek/parkir, bunga, diskon, atau kecepatan rata-rata menjadi persamaan matematika.',
        points: [
          'Model tarif bertingkat: Total = Biaya awal + (kelebihan jarak/waktu $\\times$ tarif per satuan).',
          'Kecepatan rata-rata = $\\frac{\\text{Total Jarak}}{\\text{Total Waktu}}$, bukan rata-rata dua angka kecepatan.',
          'Periksa kembali apakah soal menanyakan nilai $x$, nilai biaya total, atau selisih.',
        ],
      },
      {
        title: 'Geometri Terapan & Optimasi Ruang',
        description:
          'Aplikasi luas permukaan, volume tabung/balok/kerucut, dan jarak terdekat dalam konteks nyata.',
        points: [
          'Volume prisma/tabung = Luas alas $\\times$ tinggi.',
          'Volume limas/kerucut = $\\frac{1}{3} \\times$ Luas alas $\\times$ tinggi.',
          'Hati-hati konversi satuan liter ($1\\text{ L} = 1\\text{ dm}^3 = 1000\\text{ cm}^3$).',
        ],
      },
    ],
    formulasOrPatterns: [
      { label: 'Sumbu Simetri Puncak', content: 'x_{\\text{puncak}} = -\\frac{b}{2a}' },
      { label: 'Kecepatan Rata-rata', content: 'v_{\\text{rata}} = \\frac{S_{\\text{total}}}{t_{\\text{total}}}' },
      { label: 'Konversi Volume', content: '1\\text{ m}^3 = 1.000\\text{ L}, \\quad 1\\text{ L} = 1.000\\text{ cm}^3' },
    ],
    workedExample: {
      question:
        'Keuntungan harian (dalam juta rupiah) dimodelkan oleh $U(x) = -2x^2 + 16x - 10$. Berapa keuntungan maksimumnya?',
      steps: [
        'Identifikasi $a = -2$, $b = 16$, $c = -10$.',
        'Nilai $x$ saat maksimum: $x = -\\frac{16}{2(-2)} = 4$.',
        'Substitusi $x = 4$: $U(4) = -2(16) + 16(4) - 10 = -32 + 64 - 10 = 22$ juta rupiah.',
      ],
      answer: 'Rp22 juta.',
    },
    examTraps: [
      'Berhenti di $x_{\\text{puncak}}$ padahal yang ditanyakan adalah nilai maksimum $f(x_{\\text{puncak}})$.',
      'Lupa mengonversi satuan waktu (menit ↔ jam) atau satuan volume ($\\text{cm}^3$ ↔ liter).',
      'Menghitung rata-rata kecepatan pergi-pulang dengan $\\frac{v_1 + v_2}{2}$.',
    ],
  },
};
