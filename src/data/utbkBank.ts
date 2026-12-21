import {
  AbilityCategory,
  SubtestId,
  SubtestName,
  SubtestSpec,
  UtbkQuestion,
} from '../types/eduvai';
import { EXTRA_BANK_QUESTIONS } from './extraBankQuestions';
import { EXTRA_LIT_ENG_QUESTIONS } from './extraLitEngQuestions';
import { EXTRA_LIT_INDO_QUESTIONS } from './extraLitIndoQuestions';
import { EXTRA_PK_PM_QUESTIONS } from './extraPkPmQuestions';
import { EXTRA_PPU_PBM_QUESTIONS } from './extraPpuPbmQuestions';
import { EXTRA_PU_QUESTIONS } from './extraPuQuestions';
import { LIT_ENG_QUESTIONS } from './questionsLitEng';
import { LIT_INDO_QUESTIONS } from './questionsLitIndo';
import { PK_PM_QUESTIONS } from './questionsPkPm';
import { PPU_PBM_QUESTIONS } from './questionsPpuPbm';
import { PU_QUESTIONS } from './questionsPu';

export const SUBTEST_SPECS: SubtestSpec[] = [
  {
    id: 'penalaran-umum',
    name: 'Penalaran Umum',
    shortName: 'PU',
    group: 'TPS',
    officialQuestionCount: 30,
    officialDurationMinutes: 30,
    breakdownNote: 'Penalaran Induktif · Penalaran Deduktif · Penalaran Kuantitatif',
    description:
      'Mengukur kemampuan berpikir logis melalui penalaran induktif, deduktif (silogisme), serta pola bilangan dan hubungan kuantitatif dasar.',
    keyMaterials: ['Penalaran Induktif', 'Penalaran Deduktif', 'Penalaran Kuantitatif'],
    difficultySummary: 'Mudah – HOTS',
    topics: [
      {
        id: 'pu-induktif',
        title: 'Penalaran Induktif',
        summary: 'Generalisasi fakta, hubungan sebab-akibat, serta memperkuat dan memperlemah argumen.',
        materialNote:
          'Penalaran induktif menarik kesimpulan umum dari data atau pola kasus khusus. Periksa relevansi bukti terhadap klaim agar tidak terjebak asumsi di luar teks.',
        difficulty: 'Sedang',
      },
      {
        id: 'pu-deduktif',
        title: 'Penalaran Deduktif',
        summary: 'Modus ponens, modus tollens, silogisme kategoris, dan ekuivalensi logika.',
        materialNote:
          'Gunakan aturan logika formal: jika $p \\Rightarrow q$ benar dan $p$ benar, maka $q$ pasti benar. Kontraposisi $\\neg q \\Rightarrow \\neg p$ ekuivalen dengan $p \\Rightarrow q$.',
        difficulty: 'Sedang',
      },
      {
        id: 'pu-kuantitatif',
        title: 'Penalaran Kuantitatif',
        summary: 'Deret angka, perbandingan cepat, persentase, dan membaca pola kuantitatif.',
        materialNote:
          'Untuk pola bilangan bertingkat, cek selisih tingkat-1 dan tingkat-2. Untuk persentase perubahan, gunakan basis awal sebagai penyebut.',
        difficulty: 'HOTS',
      },
    ],
  },
  {
    id: 'pengetahuan-pemahaman-umum',
    name: 'Pengetahuan dan Pemahaman Umum',
    shortName: 'PPU',
    group: 'TPS',
    officialQuestionCount: 20,
    officialDurationMinutes: 15,
    description:
      'Menguji keluasan kosakata, makna kata kontekstual, relasi makna, asosiasi kata, serta pemahaman struktur gagasan dalam teks singkat.',
    keyMaterials: ['Makna Kontekstual', 'Imbuhan & Afiksasi', 'Kohesi & Asosiasi Kata'],
    difficultySummary: 'Mudah – HOTS',
    topics: [
      {
        id: 'ppu-makna',
        title: 'Makna Kata, Sinonim & Asosiasi',
        summary: 'Menentukan makna denotatif/konotatif dan kata berpasangan tepat dalam kalimat.',
        materialNote:
          'Uji kata pengganti langsung ke dalam kalimat rumpang untuk memastikan ketepatan kelas kata (nomina, verba, adjektiva) dan konteks.',
        difficulty: 'Sedang',
      },
      {
        id: 'ppu-struktur',
        title: 'Afiksasi, Frasa & Hubungan Antarparagraf',
        summary: 'Analisis pembentukan kata berimbuhan dan koherensi kalimat penjelas.',
        materialNote:
          'Perhatikan kesamaan fungsi imbuhan (misal meN-kan vs meN-i) dan rujukan kata ganti pada kalimat sebelumnya.',
        difficulty: 'HOTS',
      },
    ],
  },
  {
    id: 'pemahaman-bacaan-menulis',
    name: 'Pemahaman Bacaan dan Menulis',
    shortName: 'PBM',
    group: 'TPS',
    officialQuestionCount: 20,
    officialDurationMinutes: 25,
    description:
      'Menilai ketepatan penggunaan EYD V, kalimat efektif, tanda baca, ejaan kata baku, serta perbaikan struktur kalimat.',
    keyMaterials: ['EYD V & Tanda Baca', 'Kalimat Efektif', 'Kata Baku & Konjungsi'],
    difficultySummary: 'Mudah – HOTS',
    topics: [
      {
        id: 'pbm-efektif',
        title: 'Kalimat Efektif & Kejelasan Subjek-Predikat',
        summary: 'Mengeliminasi pleonasme, konjungsi ganda, dan kalimat tak bersubjek.',
        materialNote:
          'Kalimat efektif minimal memiliki Subjek dan Predikat jelas tanpa preposisi di depan subjek (seperti "Bagi siswa..." di awal kalimat).',
        difficulty: 'Sedang',
      },
      {
        id: 'pbm-eyd',
        title: 'EYD V, Tanda Baca & Kata Baku',
        summary: 'Penulisan huruf kapital, tanda koma sebelum konjungsi, dan kata serapan baku.',
        materialNote:
          'Gunakan koma sebelum konjungsi pertentangan intrakalimat ("sedangkan", "melainkan", "tetapi") dan hindari tanda koma sebelum "karena" jika anak kalimat di belakang.',
        difficulty: 'HOTS',
      },
    ],
  },
  {
    id: 'pengetahuan-kuantitatif',
    name: 'Pengetahuan Kuantitatif',
    shortName: 'PK',
    group: 'TPS',
    officialQuestionCount: 20,
    officialDurationMinutes: 20,
    description:
      'Mengukur penguasaan konsep matematika dasar: aljabar, fungsi, geometri bidang, statistika, serta kecukupan data.',
    keyMaterials: ['Aljabar & Persamaan', 'Geometri Bidang', 'Statistika & Kecukupan Data'],
    difficultySummary: 'Mudah – HOTS',
    topics: [
      {
        id: 'pk-aljabar',
        title: 'Persamaan Linear, Kuadrat & Sistem Aljabar',
        summary: 'Manipulasi aljabar cepat, akar persamaan kuadrat, dan pertidaksamaan.',
        materialNote:
          'Gunakan identitas aljabar $a^2 - b^2 = (a-b)(a+b)$ serta rumus jumlah/hasil kali akar $x_1 + x_2 = -\\frac{b}{a}$ untuk mempercepat hitungan.',
        difficulty: 'Sedang',
      },
      {
        id: 'pk-geometri-statistika',
        title: 'Geometri Sudut, Luas & Statistika',
        summary: 'Sifat segitiga, lingkaran, rata-rata gabungan, dan median data.',
        materialNote:
          'Untuk rata-rata gabungan, gunakan konsep jumlah nilai total: $\\Sigma x = n \\cdot \\bar{x}$.',
        difficulty: 'HOTS',
      },
    ],
  },
  {
    id: 'literasi-bahasa-indonesia',
    name: 'Literasi Bahasa Indonesia',
    shortName: 'Lit. Indonesia',
    group: 'Tes Literasi',
    officialQuestionCount: 30,
    officialDurationMinutes: 43,
    description:
      'Menguji kemampuan memahami informasi tersurat maupun tersirat, simpulan bacaan panjang, dan evaluasi teks ilmiah/sastra berbahasa Indonesia.',
    keyMaterials: ['Ide Pokok & Simpulan', 'Informasi Tersirat', 'Evaluasi Teks Ilmiah'],
    difficultySummary: 'Sedang – HOTS',
    topics: [
      {
        id: 'li-gagasan',
        title: 'Gagasan Utama & Simpulan Teks Panjang',
        summary: 'Menemukan inti paragraf dan pernyataan yang paling sesuai isi teks.',
        materialNote:
          'Baca pertanyaan lebih dahulu, lalu pindai kata kunci pada kalimat awal dan akhir tiap paragraf.',
        difficulty: 'Sedang',
      },
      {
        id: 'li-inferensi',
        title: 'Inferensi, Sikap Penulis & Teks Sastra',
        summary: 'Menafsirkan implikasi data, konflik kutipan novel, dan relevansi argumen.',
        materialNote:
          'Simpulan tersirat harus tetap berakar pada premis dalam teks dan tidak boleh menggunakan klaim ekstrem ("selalu", "tidak mungkin").',
        difficulty: 'HOTS',
      },
    ],
  },
  {
    id: 'literasi-bahasa-inggris',
    name: 'Literasi Bahasa Inggris',
    shortName: 'Lit. Inggris',
    group: 'Tes Literasi',
    officialQuestionCount: 20,
    officialDurationMinutes: 20,
    description:
      'Menguji pemahaman bacaan akademik dan populer berbahasa Inggris: main idea, inference, tone, vocabulary in context, dan purpose of text.',
    keyMaterials: ['Main Idea & Purpose', 'Inference & Tone', 'Vocabulary in Context'],
    difficultySummary: 'Sedang – HOTS',
    topics: [
      {
        id: 'le-main-idea',
        title: 'Main Idea, Purpose & Specific Detail',
        summary: 'Skimming struktur paragraf bahasa Inggris untuk menangkap tujuan utama teks.',
        materialNote:
          'Waspadai opsi jawaban yang terlalu sempit (hanya membahas satu contoh) atau terlalu luas di luar konteks teks.',
        difficulty: 'Sedang',
      },
      {
        id: 'le-tone-inference',
        title: 'Author Attitude, Inference & Paragraph Transition',
        summary: 'Menilai nada sikap penulis dan kesimpulan logis berbasis bukti teks.',
        materialNote:
          'Perhatikan kata transisi seperti "however", "nevertheless", dan "while" untuk mengidentifikasi sikap seimbang atau kritis penulis.',
        difficulty: 'HOTS',
      },
    ],
  },
  {
    id: 'penalaran-matematika',
    name: 'Penalaran Matematika',
    shortName: 'PM',
    group: 'Tes Literasi',
    officialQuestionCount: 20,
    officialDurationMinutes: 42,
    description:
      'Menguji kemampuan memodelkan masalah kontekstual kehidupan nyata menggunakan konsep matematika: peluang, fungsi, geometri ruang, dan optimasi.',
    keyMaterials: ['Pemodelan Fungsi & Optimasi', 'Peluang & Kombinatorika', 'Geometri Kontekstual'],
    difficultySummary: 'HOTS',
    topics: [
      {
        id: 'pm-peluang',
        title: 'Peluang, Kombinatorika & Kaidah Pencacahan',
        summary: 'Permutasi, kombinasi tim, peluang kejadian bersyarat, dan frekuensi harapan.',
        materialNote:
          'Bedakan urutan penting (Permutasi $P(n,r)$) dan urutan tidak penting (Kombinasi $C(n,r) = \\frac{n!}{r!(n-r)!}$).',
        difficulty: 'HOTS',
      },
      {
        id: 'pm-optimasi',
        title: 'Fungsi Kuadrat, Rasio & Geometri Terapan',
        summary: 'Nilai maksimum/minimum kontekstual, skala bangun, dan laju perubahan.',
        materialNote:
          'Titik ekstrem fungsi kuadrat $f(t) = at^2 + bt + c$ dicapai saat $t = -\\frac{b}{2a}$.',
        difficulty: 'HOTS',
      },
    ],
  },
];

// 160 Unique, Verified UTBK-SNBT 2026 Questions (No Duplicates, Full Vertical Explanations)
export const CURATED_UTBK_QUESTIONS: UtbkQuestion[] = [
  ...PU_QUESTIONS,
  ...PPU_PBM_QUESTIONS,
  ...PK_PM_QUESTIONS,
  ...LIT_INDO_QUESTIONS,
  ...LIT_ENG_QUESTIONS,
];

// Expanded Bank Soal pool (30 unique questions per topic folder × 15 folders = 450 total)
// Official Try Out (CURATED_UTBK_QUESTIONS) stays strictly at 160 unique questions.
export const ALL_BANK_QUESTIONS: UtbkQuestion[] = [
  ...CURATED_UTBK_QUESTIONS,
  ...EXTRA_BANK_QUESTIONS,
  ...EXTRA_PU_QUESTIONS,
  ...EXTRA_PPU_PBM_QUESTIONS,
  ...EXTRA_PK_PM_QUESTIONS,
  ...EXTRA_LIT_INDO_QUESTIONS,
  ...EXTRA_LIT_ENG_QUESTIONS,
];

export function getQuestionsBySubtest(subtestId: SubtestId): UtbkQuestion[] {
  return ALL_BANK_QUESTIONS.filter((q) => q.subtestId === subtestId);
}

export function getQuestionsByTopic(topicId: string): UtbkQuestion[] {
  return ALL_BANK_QUESTIONS.filter((q) => q.topicId === topicId);
}

/**
 * Returns the exact 160-question UTBK-SNBT 2026 Full Try Out following official subtest breakdown:
 * PU: 30 (10 Induktif, 10 Deduktif, 10 Kuantitatif), PPU: 20, PBM: 20, PK: 20,
 * Lit Indo: 30, Lit Inggris: 20, PM: 20 -> Total 160 unique questions.
 */
export function buildFullTryOut160(): UtbkQuestion[] {
  const orderedSubtests: SubtestId[] = [
    'penalaran-umum',
    'pengetahuan-pemahaman-umum',
    'pemahaman-bacaan-menulis',
    'pengetahuan-kuantitatif',
    'literasi-bahasa-indonesia',
    'literasi-bahasa-inggris',
    'penalaran-matematika',
  ];

  const result: UtbkQuestion[] = [];
  for (const subId of orderedSubtests) {
    result.push(...CURATED_UTBK_QUESTIONS.filter((q) => q.subtestId === subId));
  }
  return result;
}

/**
 * Returns authentic unique questions for the specified subtest (official Try Out drill count).
 */
export function buildSubtestQuestionSet(
  subtestId: SubtestId,
  customCount?: number
): UtbkQuestion[] {
  const pool = CURATED_UTBK_QUESTIONS.filter((q) => q.subtestId === subtestId);
  if (typeof customCount === 'number' && customCount > 0) {
    return pool.slice(0, Math.min(customCount, pool.length));
  }
  return pool;
}

/**
 * Returns 20 distinct foundational diagnostic questions balanced across all 7 UTBK subtests.
 */
export function buildDiagnostic20(): UtbkQuestion[] {
  const pick = (id: string) => CURATED_UTBK_QUESTIONS.find((q) => q.id === id);
  const selectedIds = [
    // PU (3: Induktif, Deduktif, Kuantitatif)
    'pu-ind-1',
    'pu-ded-1',
    'pu-kuant-1',
    // PPU (3)
    'ppu-mak-1',
    'ppu-mak-2',
    'ppu-str-1',
    // PBM (3)
    'pbm-ef-1',
    'pbm-ef-2',
    'pbm-eyd-1',
    // PK (3)
    'pk-alj-1',
    'pk-alj-2',
    'pk-geo-1',
    // Lit Indo (3)
    'li-gag-1',
    'li-gag-2',
    'li-inf-1',
    // Lit Inggris (2)
    'le-main-1',
    'le-tone-1',
    // PM (3)
    'pm-pel-1',
    'pm-opt-1',
    'pm-opt-2',
  ];

  return selectedIds
    .map(pick)
    .filter((q): q is UtbkQuestion => Boolean(q));
}

export function getAbilityCategory(accuracy: number): AbilityCategory {
  if (accuracy >= 88) return 'Sangat Baik';
  if (accuracy >= 75) return 'Baik';
  if (accuracy >= 60) return 'Cukup';
  return 'Perlu Ditingkatkan';
}

export const SUBTESTS: SubtestName[] = SUBTEST_SPECS.map((s) => s.name);
