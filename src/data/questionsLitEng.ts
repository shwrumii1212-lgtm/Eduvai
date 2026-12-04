import { UtbkQuestion } from '../types/eduvai';

export const LIT_ENG_QUESTIONS: UtbkQuestion[] = [
  // =========================================================================
  // LITERASI BAHASA INGGRIS — MAIN IDEA, PURPOSE & SPECIFIC DETAIL (10 Soal Unik)
  // =========================================================================
  {
    id: 'le-main-1',
    subtestId: 'literasi-bahasa-inggris',
    subtest: 'Literasi Bahasa Inggris',
    topicId: 'le-main-idea',
    topic: 'Main Idea, Purpose & Specific Detail',
    difficulty: 'Sedang',
    question:
      'Read the text: "Spaced repetition strengthens long-term memory by reviewing concepts right before the brain forgets them. Compared to cramming overnight, spacing study sessions across weeks yields higher retention with less total fatigue." What can be inferred from the passage?',
    options: [
      { label: 'A', text: 'Cramming overnight guarantees superior exam results.' },
      { label: 'B', text: 'Distributed practice is more efficient for memory retention than cramming.' },
      { label: 'C', text: 'Spaced repetition significantly increases total study fatigue.' },
      { label: 'D', text: 'Long-term memory cannot be strengthened through study schedules.' },
      { label: 'E', text: 'Reviewing concepts before forgetting is scientifically impossible.' },
    ],
    correctAnswer: 'B',
    structuredExplanation: {
      diketahui: [
        'Teks membandingkan "spaced repetition" (sesi belajar terdistribusi lintas minggu) dengan "cramming overnight".',
        'Hasil: "higher retention with less total fatigue".',
      ],
      ditanyakan: 'Inferensi logis yang sesuai dengan isi bacaan.',
      alasanRumus:
        'Cocokkan sinonim parafrase: "spacing study sessions" = "distributed practice", "yields higher retention" = "more efficient for memory retention".',
      langkahVertikal: [
        'Opsi A, C, D, dan E bertentangan langsung dengan informasi dalam teks.',
        'Opsi B memparafrasekan pernyataan kedua dengan akurat.',
      ],
      kesimpulan: 'Inferensi yang tepat adalah opsi B.',
    },
    quickTip: 'Cari parafrase ide inti tanpa mengubah arah makna ("higher retention" → "more efficient").',
  },
  {
    id: 'le-main-2',
    subtestId: 'literasi-bahasa-inggris',
    subtest: 'Literasi Bahasa Inggris',
    topicId: 'le-main-idea',
    topic: 'Main Idea, Purpose & Specific Detail',
    difficulty: 'Mudah',
    question:
      'Read the passage: "Urban vertical gardens transform concrete building walls into living ecosystems. Apart from lowering ambient city temperatures by up to 4°C during summer afternoons, these green facades absorb fine particulate air pollution and provide habitats for urban pollinators." What is the main idea of the passage?',
    options: [
      { label: 'A', text: 'Concrete walls are more durable than brick facades.' },
      { label: 'B', text: 'Urban vertical gardens deliver multiple environmental benefits to cities.' },
      { label: 'C', text: 'Summer afternoons in cities are too cold for pollinators.' },
      { label: 'D', text: 'All buildings are legally required to install green roofs.' },
      { label: 'E', text: 'Particulate air pollution is caused primarily by garden plants.' },
    ],
    correctAnswer: 'B',
    structuredExplanation: {
      diketahui: [
        'Kalimat 1: vertical gardens mengubah dinding beton menjadi ekosistem hidup.',
        'Kalimat 2: menurunkan suhu hingga 4°C, menyerap polusi udara, dan menjadi habitat penyerbuk.',
      ],
      ditanyakan: 'Gagasan utama (main idea) paragraf.',
      alasanRumus:
        'Main idea merangkum kalimat topik ditambah deretan bukti pendukungnya secara proporsional.',
      langkahVertikal: [
        'Tiga manfaat lingkungan disebutkan secara konkret dalam teks.',
        'Opsi B merangkum seluruh manfaat tersebut tanpa melebih-lebihkan.',
      ],
      kesimpulan: 'Main idea bacaan tersebut adalah opsi B.',
    },
    quickTip: 'Hindari opsi yang memakai kata ekstrem tidak berdasar seperti "All buildings" atau "legally required".',
  },
  {
    id: 'le-main-3',
    subtestId: 'literasi-bahasa-inggris',
    subtest: 'Literasi Bahasa Inggris',
    topicId: 'le-main-idea',
    topic: 'Main Idea, Purpose & Specific Detail',
    difficulty: 'Sedang',
    question:
      'Read the excerpt: "Unlike traditional incandescent bulbs that lose nearly 90% of their electrical energy as heat, modern LED lamps convert most electricity directly into visible light. As a result, households switching to LED lighting can cut lighting electricity consumption by over 70%." According to the text, why are LED lamps more energy-efficient?',
    options: [
      { label: 'A', text: 'They convert almost 90% of electricity into heat.' },
      { label: 'B', text: 'They require twice as much voltage as incandescent bulbs.' },
      { label: 'C', text: 'They convert most electrical input directly into visible light rather than heat.' },
      { label: 'D', text: 'They only operate during daylight hours.' },
      { label: 'E', text: 'They eliminate the need for household electricity grids.' },
    ],
    correctAnswer: 'C',
    structuredExplanation: {
      diketahui: ['Lampu pijar membuang 90% energi menjadi panas, sedangkan LED mengubah sebagian besar listrik langsung menjadi cahaya tampak.'],
      ditanyakan: 'Alasan spesifik efisiensi energi lampu LED.',
      alasanRumus: 'Pertanyaan "According to the text" dijawab langsung dari detail tersurat.',
      langkahVertikal: [
        'Kalimat pertama menyatakan secara eksplisit: "LED lamps convert most electricity directly into visible light".',
        'Opsi C mencocokkan detail tersebut secara persis.',
      ],
      kesimpulan: 'Alasan efisiensi lampu LED adalah opsi C.',
    },
    quickTip: 'Untuk soal specific detail, pindai kata kunci pertanyaan ("why", "LED", "heat") langsung di teks.',
  },
  {
    id: 'le-main-4',
    subtestId: 'literasi-bahasa-inggris',
    subtest: 'Literasi Bahasa Inggris',
    topicId: 'le-main-idea',
    topic: 'Main Idea, Purpose & Specific Detail',
    difficulty: 'Sedang',
    question:
      'Read the text: "Sleep researchers emphasize that checking bright smartphone screens within thirty minutes of bedtime delays melatonin secretion. Consequently, adolescents who leave phones outside the bedroom fall asleep faster and report better morning focus." What is the primary purpose of this passage?',
    options: [
      { label: 'A', text: 'To advertise a new brand of smartphone screen protectors' },
      { label: 'B', text: 'To explain how late-night screen exposure affects sleep and focus' },
      { label: 'C', text: 'To criticize schools for starting classes at noon' },
      { label: 'D', text: 'To prove that melatonin is unnecessary for teenagers' },
      { label: 'E', text: 'To encourage students to use social media late at night' },
    ],
    correctAnswer: 'B',
    structuredExplanation: {
      diketahui: ['Teks membahas dampak layar ponsel sebelum tidur terhadap melatonin dan fokus pagi remaja.'],
      ditanyakan: 'Tujuan utama penulisan teks (purpose).',
      alasanRumus:
        'Teks informatif ilmiah umumnya bertujuan menjelaskan hubungan sebab-akibat ("to explain how...").',
      langkahVertikal: [
        'Teks memaparkan penyebab (layar ponsel terang) → mekanisme (menunda melatonin) → dampak (cepat tidur & fokus pagi lebih baik jika ponsel dijauhkan).',
        'Opsi B paling tepat merumuskan tujuan penjelasan tersebut.',
      ],
      kesimpulan: 'Tujuan utama bacaan tersebut adalah opsi B.',
    },
    quickTip: 'Cocokkan kata kerja tujuan ("explain", "compare", "persuade") dengan struktur paragraf.',
  },
  {
    id: 'le-main-5',
    subtestId: 'literasi-bahasa-inggris',
    subtest: 'Literasi Bahasa Inggris',
    topicId: 'le-main-idea',
    topic: 'Main Idea, Purpose & Specific Detail',
    difficulty: 'Sedang',
    question:
      'Read the sentence: "Although bilingualism requires the brain to manage two linguistic systems simultaneously, studies confirm that regular bilingual speakers exhibit stronger executive control when switching between complex tasks." In this sentence, the word "simultaneously" is closest in meaning to ...',
    options: [
      { label: 'A', text: 'Separately' },
      { label: 'B', text: 'At the same time' },
      { label: 'C', text: 'Reluctantly' },
      { label: 'D', text: 'Once a year' },
      { label: 'E', text: 'Accidentally' },
    ],
    correctAnswer: 'B',
    structuredExplanation: {
      diketahui: ['Kata target: "simultaneously" dalam konteks mengelola dua sistem bahasa.'],
      ditanyakan: 'Sinonim kata "simultaneously".',
      alasanRumus:
        'Kata "simultaneous" berarti serentak atau terjadi pada waktu yang bersamaan.',
      langkahVertikal: [
        '"Managing two linguistic systems simultaneously" = mengelola dua sistem bahasa pada saat bersamaan.',
        'Padanan tepat adalah "At the same time" (opsi B).',
      ],
      kesimpulan: 'Arti kata "simultaneously" yang paling dekat adalah opsi B.',
    },
    quickTip: 'Perhatikan konteks frasa "two systems" yang memberi petunjuk tentang aktivitas ganda dalam satu waktu.',
  },
  {
    id: 'le-main-6',
    subtestId: 'literasi-bahasa-inggris',
    subtest: 'Literasi Bahasa Inggris',
    topicId: 'le-main-idea',
    topic: 'Main Idea, Purpose & Specific Detail',
    difficulty: 'Mudah',
    question:
      'Read the short notice: "Library Quiet Study Zone: Group discussions and voice calls are strictly prohibited on Floor 3. Students needing collaborative space may reserve soundproof booths on Floor 2 via the campus portal." Where should students go if they want to work on a group presentation?',
    options: [
      { label: 'A', text: 'Floor 3 Quiet Zone' },
      { label: 'B', text: 'Soundproof booths on Floor 2' },
      { label: 'C', text: 'The outdoor parking lot' },
      { label: 'D', text: 'Any silent reading cubicle on Floor 3' },
      { label: 'E', text: 'Voice calls are banned on every floor' },
    ],
    correctAnswer: 'B',
    structuredExplanation: {
      diketahui: ['Pengumuman perpustakaan membedakan Floor 3 (zona tenang) dan Floor 2 (bilik kedap suara untuk kolaborasi).'],
      ditanyakan: 'Lokasi yang tepat untuk diskusi/presentasi kelompok.',
      alasanRumus:
        'Cocokkan kata kunci "group presentation" dengan "collaborative space" dalam pengumuman.',
      langkahVertikal: [
        'Floor 3 melarang diskusi kelompok.',
        'Untuk kerja kolaboratif, teks menyarankan memesan soundproof booths di Floor 2.',
      ],
      kesimpulan: 'Lokasi yang tepat adalah soundproof booths on Floor 2 (opsi B).',
    },
    quickTip: 'Dalam teks fungsional, cocokan kata "group" dengan padanannya seperti "collaborative".',
  },
  {
    id: 'le-main-7',
    subtestId: 'literasi-bahasa-inggris',
    subtest: 'Literasi Bahasa Inggris',
    topicId: 'le-main-idea',
    topic: 'Main Idea, Purpose & Specific Detail',
    difficulty: 'Sedang',
    question:
      'Read the passage: "Microplastics are tiny polymer fragments measuring less than five millimeters across. Because wastewater filters cannot always trap particles this small, microplastics frequently enter rivers and oceans, where marine organisms mistake them for food." Which statement is NOT TRUE according to the passage?',
    options: [
      { label: 'A', text: 'Microplastics measure under five millimeters in size.' },
      { label: 'B', text: 'Some tiny particles escape wastewater filtration systems.' },
      { label: 'C', text: 'Microplastics can reach both rivers and marine waters.' },
      { label: 'D', text: 'Wastewater filters successfully capture 100% of microplastics.' },
      { label: 'E', text: 'Marine creatures sometimes confuse microplastics with food.' },
    ],
    correctAnswer: 'D',
    structuredExplanation: {
      diketahui: ['Teks menyebut "wastewater filters cannot always trap particles this small".'],
      ditanyakan: 'Pernyataan yang SALAH (NOT TRUE) berdasarkan teks.',
      alasanRumus:
        'Pernyataan yang menafikan keterbatasan ("cannot always trap" diubah menjadi "100% capture") bertentangan langsung dengan teks.',
      langkahVertikal: [
        'Opsi A, B, C, E sesuai persis dengan bacaan.',
        'Opsi D mengklaim filter menangkap 100% mikroplastik, padahal teks menyatakan filter tidak selalu mampu menjebaknya.',
      ],
      kesimpulan: 'Pernyataan yang tidak benar adalah opsi D.',
    },
    quickTip: 'Pada soal NOT TRUE, cari klaim absolut ("100%", "always", "never") yang menyalahi pernyataan teks.',
  },
  {
    id: 'le-main-8',
    subtestId: 'literasi-bahasa-inggris',
    subtest: 'Literasi Bahasa Inggris',
    topicId: 'le-main-idea',
    topic: 'Main Idea, Purpose & Specific Detail',
    difficulty: 'HOTS',
    question:
      'Read the text: "Mangrove forests act as natural coastal shields. Their dense root networks dissipate wave energy during tropical storms, reducing shoreline erosion by more than half while also storing four times more carbon per hectare than terrestrial rainforests." What makes mangrove forests uniquely valuable according to the text?',
    options: [
      { label: 'A', text: 'They grow only in desert climates far from coastal storms.' },
      { label: 'B', text: 'They combine coastal storm protection with exceptional carbon storage capacity.' },
      { label: 'C', text: 'They store four times less carbon than terrestrial rainforests.' },
      { label: 'D', text: 'They accelerate shoreline erosion to create new beaches.' },
      { label: 'E', text: 'Their roots are too sparse to weaken tropical storm waves.' },
    ],
    correctAnswer: 'B',
    structuredExplanation: {
      diketahui: [
        'Fungsi 1: meredam energi gelombang badai dan menekan erosi pantai lebih dari separuh.',
        'Fungsi 2: menyimpan karbon empat kali lebih banyak per hektare dibanding hutan hujan daratan.',
      ],
      ditanyakan: 'Keunggulan unik hutan mangrove berdasarkan isi bacaan.',
      alasanRumus:
        'Sintesis kedua keunggulan utama yang dihubungkan dengan kata "while also".',
      langkahVertikal: [
        'Opsi A, C, D, dan E membalik fakta teks.',
        'Opsi B menggabungkan perlindungan pesisir dan kapasitas simpan karbon tinggi secara akurat.',
      ],
      kesimpulan: 'Nilai unik hutan mangrove menurut teks adalah opsi B.',
    },
    quickTip: 'Perhatikan penghubung aditif seperti "while also" untuk menangkap dua poin penting sekaligus.',
  },
  {
    id: 'le-main-9',
    subtestId: 'literasi-bahasa-inggris',
    subtest: 'Literasi Bahasa Inggris',
    topicId: 'le-main-idea',
    topic: 'Main Idea, Purpose & Specific Detail',
    difficulty: 'Sedang',
    question:
      'Read the excerpt: "Public libraries in several Nordic cities have evolved beyond lending printed books. Today, they also provide 3D printers, language-exchange clubs, and quiet coworking desks free of charge, turning them into inclusive civic hubs." In the last clause, the pronoun "them" refers to ...',
    options: [
      { label: 'A', text: 'Nordic cities' },
      { label: 'B', text: '3D printers' },
      { label: 'C', text: 'Public libraries' },
      { label: 'D', text: 'Printed books' },
      { label: 'E', text: 'Coworking desks' },
    ],
    correctAnswer: 'C',
    structuredExplanation: {
      diketahui: ['Kalimat pertama memiliki subjek jamak "Public libraries".', 'Kalimat kedua memakai "they" dan "them".'],
      ditanyakan: 'Rujukan pronomina "them".',
      alasanRumus:
        'Pronomina "they/them" merujuk pada subjek utama kalimat yang sedang bertransformasi menjadi "inclusive civic hubs".',
      langkahVertikal: [
        'Yang diubah menjadi "inclusive civic hubs" (pusat komunitas warga yang inklusif) adalah perpustakaan umum.',
        'Jadi "them" merujuk pada "Public libraries".',
      ],
      kesimpulan: 'Kata ganti "them" merujuk pada opsi C.',
    },
    quickTip: 'Uji dengan mengganti kata ganti ("them") memakai kandidat nomina untuk melihat kecocokan maknanya.',
  },
  {
    id: 'le-main-10',
    subtestId: 'literasi-bahasa-inggris',
    subtest: 'Literasi Bahasa Inggris',
    topicId: 'le-main-idea',
    topic: 'Main Idea, Purpose & Specific Detail',
    difficulty: 'HOTS',
    question:
      'Read the abstract summary: "Between 2018 and 2024, solar microgrids installed across 42 remote island villages cut diesel generator use by 64% and extended reliable evening electricity for school study centers from 3 hours to 11 hours daily." Which conclusion best summarizes the outcome of the project?',
    options: [
      { label: 'A', text: 'Diesel fuel consumption increased after solar microgrids arrived.' },
      { label: 'B', text: 'Remote school study centers lost access to evening lighting.' },
      { label: 'C', text: 'Clean solar energy significantly reduced fossil fuel reliance while expanding study hours.' },
      { label: 'D', text: 'Only cities with large populations can benefit from solar microgrids.' },
      { label: 'E', text: 'Electricity availability dropped from 11 hours to 3 hours per day.' },
    ],
    correctAnswer: 'C',
    structuredExplanation: {
      diketahui: [
        'Penggunaan generator diesel turun 64%.',
        'Akses listrik malam untuk pusat belajar meningkat dari 3 jam menjadi 11 jam per hari.',
      ],
      ditanyakan: 'Ringkasan hasil proyek yang paling akurat.',
      alasanRumus:
        'Gabungkan penurunan ketergantungan diesel ("reduced fossil fuel reliance") dengan kenaikan jam belajar malam ("expanding study hours").',
      langkahVertikal: [
        'Opsi A, B, D, dan E menyalahi arah perubahan angka dalam data.',
        'Opsi C merangkum kedua capaian secara tepat.',
      ],
      kesimpulan: 'Ringkasan terbaik adalah opsi C.',
    },
    quickTip: 'Perhatikan arah naik-turun angka (from 3 to 11; cut by 64%) agar tidak terkecoh opsi yang terbalik.',
  },

  // =========================================================================
  // LITERASI BAHASA INGGRIS — AUTHOR ATTITUDE, INFERENCE & TRANSITION (10 Soal Unik)
  // =========================================================================
  {
    id: 'le-tone-1',
    subtestId: 'literasi-bahasa-inggris',
    subtest: 'Literasi Bahasa Inggris',
    topicId: 'le-tone-inference',
    topic: 'Author Attitude, Inference & Paragraph Transition',
    difficulty: 'HOTS',
    question:
      '"While digital simulations cannot replace hands-on laboratory discipline, integrating interactive analytics noticeably accelerates students’ conceptual mastery." The author’s attitude toward digital analytics in education is ...',
    options: [
      { label: 'A', text: 'Completely dismissive' },
      { label: 'B', text: 'Cautiously optimistic' },
      { label: 'C', text: 'Indifferent and detached' },
      { label: 'D', text: 'Strongly hostile' },
      { label: 'E', text: 'Overly sarcastic' },
    ],
    correctAnswer: 'B',
    structuredExplanation: {
      diketahui: [
        'Klausa 1 ("While ... cannot replace"): mengakui batasan teknologi digital.',
        'Klausa 2 ("noticeably accelerates mastery"): menekankan manfaat positifnya.',
      ],
      ditanyakan: 'Sikap penulis (author’s attitude) terhadap analitik digital.',
      alasanRumus:
        'Pola konsesif "While [keterbatasan], [keunggulan]" mencerminkan pandangan yang realistis sekaligus optimis terukur.',
      langkahVertikal: [
        'Tidak menolak sepenuhnya (opsi A dan D salah).',
        'Tidak apatis atau sarkastik (opsi C dan E salah).',
        'Opsi B ("Cautiously optimistic") paling tepat.',
      ],
      kesimpulan: 'Sikap penulis adalah cautiously optimistic (opsi B).',
    },
    quickTip: 'Struktur kalimat "While [limitation], [benefit]" hampir selalu menggambarkan sikap cautious optimism.',
  },
  {
    id: 'le-tone-2',
    subtestId: 'literasi-bahasa-inggris',
    subtest: 'Literasi Bahasa Inggris',
    topicId: 'le-tone-inference',
    topic: 'Author Attitude, Inference & Paragraph Transition',
    difficulty: 'Sedang',
    question:
      '"High-speed trains demand massive upfront capital; _____, once operational, they often stimulate regional tourism and relieve highway congestion for decades." Which transition word BEST fills the blank?',
    options: [
      { label: 'A', text: 'similarly' },
      { label: 'B', text: 'nevertheless' },
      { label: 'C', text: 'therefore' },
      { label: 'D', text: 'for instance' },
      { label: 'E', text: 'in short' },
    ],
    correctAnswer: 'B',
    structuredExplanation: {
      diketahui: [
        'Klausa 1: biaya awal sangat besar (sisi negatif/tantangan).',
        'Klausa 2: memicu pariwisata regional dan mengurai kemacetan puluhan tahun (sisi positif).',
      ],
      ditanyakan: 'Kata transisi logis di antara dua klausa kontras.',
      alasanRumus:
        'Untuk menghubungkan dua gagasan yang berlawanan arah (biaya berat vs manfaat jangka panjang), digunakan penanda kontras.',
      langkahVertikal: [
        '"Similarly" (kesamaan), "therefore" (akibat), "for instance" (contoh), dan "in short" (ringkasan) tidak tepat.',
        '"Nevertheless" (meskipun demikian) menandai kontras secara akurat.',
      ],
      kesimpulan: 'Transisi yang paling tepat adalah "nevertheless" (opsi B).',
    },
    quickTip: 'Tentukan terlebih dahulu muatan positif/negatif kedua klausa sebelum memilih kata transisi.',
  },
  {
    id: 'le-tone-3',
    subtestId: 'literasi-bahasa-inggris',
    subtest: 'Literasi Bahasa Inggris',
    topicId: 'le-tone-inference',
    topic: 'Author Attitude, Inference & Paragraph Transition',
    difficulty: 'HOTS',
    question:
      'Read the paragraph: "When automated grading tools first appeared, critics feared teachers would lose personal insight into student writing. Yet recent classroom surveys reveal that saving four hours weekly on routine scoring allows educators to hold longer one-on-one feedback conferences with struggling learners." What does the passage imply about automated grading tools?',
    options: [
      { label: 'A', text: 'They force teachers to stop speaking with students individually.' },
      { label: 'B', text: 'When used to handle routine tasks, they can actually enrich personal teacher-student mentoring.' },
      { label: 'C', text: 'They completely eliminate the role of classroom educators.' },
      { label: 'D', text: 'Critics were entirely right that student feedback disappeared.' },
      { label: 'E', text: 'Routine scoring takes teachers less than five minutes per semester.' },
    ],
    correctAnswer: 'B',
    structuredExplanation: {
      diketahui: [
        'Kekhawatiran awal: guru kehilangan wawasan personal.',
        'Fakta survei: penghematan waktu 4 jam/minggu dipakai untuk diskusi feedback 1-on-1 lebih lama.',
      ],
      ditanyakan: 'Implikasi logis mengenai dampak alat penilaian otomatis.',
      alasanRumus:
        'Kata "Yet" membalik kekhawatiran awal menjadi bukti bahwa efisiensi waktu justru memperkuat interaksi personal.',
      langkahVertikal: [
        'Waktu yang dihemat tidak membuat guru menjauh, justru memperpanjang sesi konsultasi individu.',
        'Opsi B memparafrasekan implikasi tersebut dengan presisi.',
      ],
      kesimpulan: 'Implikasi yang tepat adalah opsi B.',
    },
    quickTip: 'Perhatikan kata "Yet" yang sering memperkenalkan bukti kebalikan dari asumsi awal.',
  },
  {
    id: 'le-tone-4',
    subtestId: 'literasi-bahasa-inggris',
    subtest: 'Literasi Bahasa Inggris',
    topicId: 'le-tone-inference',
    topic: 'Author Attitude, Inference & Paragraph Transition',
    difficulty: 'HOTS',
    question:
      'Paragraph 1 of an essay describes how rising ocean temperatures stress coral reefs and trigger bleaching events. Paragraph 2 begins: "Fortunately, marine biologists have identified heat-tolerant coral strains capable of surviving warmer waters." What topic will the REST of Paragraph 2 MOST LIKELY discuss?',
    options: [
      { label: 'A', text: 'The history of deep-sea oil drilling in the 19th century' },
      { label: 'B', text: 'How scientists propagate and transplant resilient corals to restore damaged reefs' },
      { label: 'C', text: 'Why freshwater lakes freeze during polar winters' },
      { label: 'D', text: 'Tourist ticket prices at coastal amusement parks' },
      { label: 'E', text: 'Why coral reefs have never existed in tropical oceans' },
    ],
    correctAnswer: 'B',
    structuredExplanation: {
      diketahui: ['Kalimat pembuka Paragraf 2 memperkenalkan "heat-tolerant coral strains" dengan nada optimis ("Fortunately").'],
      ditanyakan: 'Prediksi lanjutan paragraf (paragraph continuation).',
      alasanRumus:
        'Prediksi paragraf harus mengikuti benang merah kalimat terakhir/pembuka yang diberikan tanpa melompat ke topik asing.',
      langkahVertikal: [
        'Opsi A, C, D, dan E keluar dari topik restorasi terumbu karang.',
        'Opsi B melanjutkan langsung topik karang tahan panas menuju metode budidaya dan pemulihan terumbu.',
      ],
      kesimpulan: 'Topik lanjutan yang paling logis adalah opsi B.',
    },
    quickTip: 'Untuk soal prediksi lanjutan, fokus pada kata kunci terbaru di kalimat akhir penggalan.',
  },
  {
    id: 'le-tone-5',
    subtestId: 'literasi-bahasa-inggris',
    subtest: 'Literasi Bahasa Inggris',
    topicId: 'le-tone-inference',
    topic: 'Author Attitude, Inference & Paragraph Transition',
    difficulty: 'Sedang',
    question:
      '"Claiming that a single viral study proves an entire medical theory is not only premature; it undermines genuine scientific inquiry." What is the tone of the author in this sentence?',
    options: [
      { label: 'A', text: 'Playful and humorous' },
      { label: 'B', text: 'Critical and cautionary' },
      { label: 'C', text: 'Nostalgic and sentimental' },
      { label: 'D', text: 'Overjoyed and celebratory' },
      { label: 'E', text: 'Confused and uncertain' },
    ],
    correctAnswer: 'B',
    structuredExplanation: {
      diketahui: ['Penulis memakai diksi tegas: "premature" dan "undermines genuine scientific inquiry".'],
      ditanyakan: 'Nada bicara (tone) penulis.',
      alasanRumus:
        'Pilihan kata evaluatif negatif ("premature", "undermines") menunjukkan kritik sekaligus peringatan terhadap penarikan kesimpulan terburu-buru.',
      langkahVertikal: [
        'Tidak ada unsur humor, nostalgia, ataupun kebingungan.',
        'Opsi B ("Critical and cautionary") sesuai langsung dengan diksi penulis.',
      ],
      kesimpulan: 'Tone penulis adalah critical and cautionary (opsi B).',
    },
    quickTip: 'Amati kata sifat dan kata kerja bernilai kuat ("premature", "undermines") untuk membaca nada penulis.',
  },
  {
    id: 'le-tone-6',
    subtestId: 'literasi-bahasa-inggris',
    subtest: 'Literasi Bahasa Inggris',
    topicId: 'le-tone-inference',
    topic: 'Author Attitude, Inference & Paragraph Transition',
    difficulty: 'HOTS',
    question:
      'Read the text: "Although many travelers purchase bottled water out of habit, municipal tap water in the city passes 120 daily safety checks, whereas bottled water is tested far less frequently and generates millions of discarded plastic bottles each month." Why does the author compare municipal tap water with bottled water?',
    options: [
      { label: 'A', text: 'To persuade readers to buy larger cases of bottled plastic water' },
      { label: 'B', text: 'To challenge the assumption that bottled water is always safer and highlight plastic waste' },
      { label: 'C', text: 'To prove that city tap water undergoes zero safety testing' },
      { label: 'D', text: 'To promote tourism in coastal desert towns' },
      { label: 'E', text: 'To show that plastic bottles decompose within two days' },
    ],
    correctAnswer: 'B',
    structuredExplanation: {
      diketahui: [
        'Air keran kota melewati 120 uji keamanan harian.',
        'Air kemasan lebih jarang diuji dan menghasilkan jutaan sampah botol plastik setiap bulan.',
      ],
      ditanyakan: 'Tujuan retoris penulis membandingkan kedua sumber air.',
      alasanRumus:
        'Pertanyaan "Why does the author compare..." menanyakan fungsi argumen di balik fakta.',
      langkahVertikal: [
        'Penulis membongkar kebiasaan turis yang mengira air kemasan pasti lebih aman.',
        'Sekaligus menyoroti masalah limbah plastik yang ditimbulkan.',
      ],
      kesimpulan: 'Tujuan retoris perbandingan tersebut adalah opsi B.',
    },
    quickTip: 'Bedakan antara isi data ("120 checks") dengan maksud argumen penulis memaparkan data tersebut.',
  },
  {
    id: 'le-tone-7',
    subtestId: 'literasi-bahasa-inggris',
    subtest: 'Literasi Bahasa Inggris',
    topicId: 'le-tone-inference',
    topic: 'Author Attitude, Inference & Paragraph Transition',
    difficulty: 'Sedang',
    question:
      'Read the passage: "Early electric cars in the 1900s failed to dominate roads largely because heavy lead-acid batteries limited driving range to roughly 30 kilometers per charge. Once inexpensive gasoline stations expanded nationwide, internal-combustion vehicles quickly took over." Which factor was most decisive in sidelining early electric cars?',
    options: [
      { label: 'A', text: 'Electric motors were noisier than steam engines.' },
      { label: 'B', text: 'Limited battery range combined with the rapid growth of fuel stations for gasoline cars.' },
      { label: 'C', text: 'Consumers refused to drive cars capable of 30 kilometers per charge on highways that did not exist.' },
      { label: 'D', text: 'Lead-acid batteries weighed nothing and caused cars to float.' },
      { label: 'E', text: 'Gasoline was unavailable until the year 2000.' },
    ],
    correctAnswer: 'B',
    structuredExplanation: {
      diketahui: [
        'Baterai timbal-asam berat membatasi jarak tempuh ~30 km.',
        'SPBU bensin murah berkembang pesat secara nasional.',
      ],
      ditanyakan: 'Faktor penentu tergesernya mobil listrik awal abad ke-20.',
      alasanRumus:
        'Gabungkan penyebab internal ("limited driving range") dan pemicu eksternal ("gasoline stations expanded").',
      langkahVertikal: [
        'Kedua kalimat menjelaskan kombinasi keterbatasan baterai dan ekspansi infrastruktur bensin.',
        'Opsi B merangkum keduanya secara akurat.',
      ],
      kesimpulan: 'Faktor penentunya adalah opsi B.',
    },
    quickTip: 'Jika dua kalimat menyajikan dua penyebab beruntun ("largely because... Once..."), jawaban lengkap mencakup keduanya.',
  },
  {
    id: 'le-tone-8',
    subtestId: 'literasi-bahasa-inggris',
    subtest: 'Literasi Bahasa Inggris',
    topicId: 'le-tone-inference',
    topic: 'Author Attitude, Inference & Paragraph Transition',
    difficulty: 'HOTS',
    question:
      '"To say that memorization plays no role in mathematics is misleading; however, relying solely on memorized formulas without grasping why they work leaves students helpless when exam problems twist familiar scenarios." What does the author advise students to do?',
    options: [
      { label: 'A', text: 'Avoid memorizing any formulas or multiplication tables.' },
      { label: 'B', text: 'Pair essential formula recall with deep conceptual understanding of why formulas apply.' },
      { label: 'C', text: 'Skip exam problems whenever scenarios look unfamiliar.' },
      { label: 'D', text: 'Memorize answers rather than solving problems.' },
      { label: 'E', text: 'Study only history instead of mathematics.' },
    ],
    correctAnswer: 'B',
    structuredExplanation: {
      diketahui: [
        'Menghafal tetap berperan, tetapi mengandalkan hafalan semata tanpa memahami konsep membuat siswa buntu pada soal variasi.',
      ],
      ditanyakan: 'Saran implisit penulis bagi siswa.',
      alasanRumus:
        'Penulis menolak dua ekstrem (tanpa hafalan sama sekali maupun hafalan buta) → solusi seimbang antara hafalan dan pemahaman konsep.',
      langkahVertikal: [
        'Opsi A menolak hafalan sepenuhnya (bertentangan dengan klausa pertama).',
        'Opsi B memadukan formula recall + conceptual understanding.',
      ],
      kesimpulan: 'Saran yang sesuai dengan pandangan penulis adalah opsi B.',
    },
    quickTip: 'Pola argumen "X plays a role; however, relying solely on X..." selalu mengarah ke solusi gabungan.',
  },
  {
    id: 'le-tone-9',
    subtestId: 'literasi-bahasa-inggris',
    subtest: 'Literasi Bahasa Inggris',
    topicId: 'le-tone-inference',
    topic: 'Author Attitude, Inference & Paragraph Transition',
    difficulty: 'Sedang',
    question:
      'In the sentence "Community bike-sharing programs thrive only when protected lanes make cycling feel safe for everyday commuters, not merely daring athletes," the word "daring" most nearly means ...',
    options: [
      { label: 'A', text: 'Fearful' },
      { label: 'B', text: 'Bold and risk-taking' },
      { label: 'C', text: 'Exhausted' },
      { label: 'D', text: 'Injured' },
      { label: 'E', text: 'Careless and lazy' },
    ],
    correctAnswer: 'B',
    structuredExplanation: {
      diketahui: ['"daring athletes" dikontraskan dengan warga biasa yang ingin merasa aman ("feel safe").'],
      ditanyakan: 'Makna kata "daring" dalam konteks kalimat.',
      alasanRumus:
        'Kontras antara orang yang butuh jalur aman vs "daring athletes" menunjukkan sifat berani mengambil risiko di jalan raya.',
      langkahVertikal: [
        '"Daring" = adventurous, bold, brave enough to take risks.',
        'Opsi B ("Bold and risk-taking") paling akurat.',
      ],
      kesimpulan: 'Makna paling dekat dengan "daring" adalah opsi B.',
    },
    quickTip: 'Manfaatkan frasa kontras ("safe for X, not merely Y") untuk menebak makna kata Y.',
  },
  {
    id: 'le-tone-10',
    subtestId: 'literasi-bahasa-inggris',
    subtest: 'Literasi Bahasa Inggris',
    topicId: 'le-tone-inference',
    topic: 'Author Attitude, Inference & Paragraph Transition',
    difficulty: 'HOTS',
    question:
      'Read two viewpoints: "Author A argues that mandatory coding classes in high school build vital algorithmic thinking for any career. Author B counters that forcing every school to teach coding without first upgrading teacher training and lab hardware will widen inequality between urban and rural schools." How does Author B relate to Author A’s argument?',
    options: [
      { label: 'A', text: 'Author B denies that algorithmic thinking has any value in modern careers.' },
      { label: 'B', text: 'Author B raises practical equity concerns about implementing the mandate without infrastructure readiness.' },
      { label: 'C', text: 'Author B insists that rural schools already have superior computer labs compared to urban schools.' },
      { label: 'D', text: 'Author B agrees to ban all technology from high school classrooms.' },
      { label: 'E', text: 'Author B claims teachers need no training to teach programming.' },
    ],
    correctAnswer: 'B',
    structuredExplanation: {
      diketahui: [
        'Penulis A: coding wajib membangun berpikir algoritmik.',
        'Penulis B: kewajiban tanpa pelatihan guru dan perangkat keras akan memperlebar ketimpangan kota-desa.',
      ],
      ditanyakan: 'Hubungan sanggahan Penulis B terhadap argumen Penulis A.',
      alasanRumus:
        'Penulis B tidak menolak manfaat berpikir algoritmik secara konseptual, melainkan mengkritisi kesiapan implementasi dan ketimpangan fasilitas.',
      langkahVertikal: [
        'Opsi A, C, D, dan E memelintir posisi Penulis B.',
        'Opsi B menangkap fokus Penulis B pada isu kesiapan infrastruktur dan pemerataan (equity).',
      ],
      kesimpulan: 'Hubungan pandangan kedua penulis yang tepat adalah opsi B.',
    },
    quickTip: 'Dalam soal dua teks/pendapat, pisahkan kritik atas tujuan vs kritik atas cara pelaksanaannya.',
  },
];
