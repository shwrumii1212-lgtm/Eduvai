import {
  AdminQuotaConfig,
  EduvaiAppState,
  PackagePlan,
  PackageTier,
} from '../types/eduvai';

import { HERO_STUDENT_URL } from './visualAssets';

export { HERO_STUDENT_URL };

export const EDUVAI_LOGO_URL =
  '/assets/aistudio/file_0000000002d882118cea56309610c2d7_cfbc18ac.png';

export const DEFAULT_ADMIN_CONFIG: AdminQuotaConfig = {
  freeAiLimit: 5,
  freePracticeLimit: 5,
  freeTryOutLimit: 2,
  liteAiLimit: 15,
  liteTryOutLimit: 5,
  growAiLimit: 40,
  growTryOutLimit: 8,
  intensiveAiLimit: 0, // 0 = Unlimited
  intensiveTryOutLimit: 12,
};

export function getPackagePlans(adminConfig: AdminQuotaConfig = DEFAULT_ADMIN_CONFIG): PackagePlan[] {
  const cfg = { ...DEFAULT_ADMIN_CONFIG, ...adminConfig };
  const intensiveAiLabel =
    cfg.intensiveAiLimit <= 0
      ? 'AI Study Assistant Unlimited (Model Sama)'
      : `AI Study Assistant (${cfg.intensiveAiLimit}x tanya)`;

  return [
    {
      id: 'FREE',
      name: 'EDUVAI FREE',
      displayName: 'EDUVAI FREE',
      tagline: 'Mulai gratis dengan fitur inti belajar UTBK',
      priceMonthly: 0,
      priceFormatted: 'Gratis',
      features: [
        'Materi gratis & topik dasar 7 subtes UTBK',
        `Bank Soal & latihan terbatas (${cfg.freePracticeLimit}x sesi)`,
        `${cfg.freeTryOutLimit}x Try Out UTBK (periode Free Trial)`,
        `AI Learning Assistant (${cfg.freeAiLimit}x tanya, kualitas sama)`,
      ],
      quotas: {
        aiLimit: cfg.freeAiLimit,
        practiceLimit: cfg.freePracticeLimit,
        tryOutLimit: cfg.freeTryOutLimit,
        diagnosticAccess: false,
        premiumMaterialsAccess: false,
        exclusiveEvaluationAccess: false,
        liveClassZoomMonthly: 0,
        groupMentoringZoomMonthly: 0,
        personalMentoringZoomMonthly: 0,
        recordedMentoringAccess: false,
        priorityConsult: false,
      },
    },
    {
      id: 'LITE',
      name: 'EDUVAI LITE',
      displayName: 'EDUVAI LITE',
      tagline: 'Belajar mandiri dengan bantuan AI',
      priceMonthly: 25000,
      priceFormatted: 'Rp25.000',
      features: [
        'Diagnostic Test 20 Soal & analisis awal',
        `AI Assistant (${cfg.liteAiLimit}x tanya · kualitas AI penuh)`,
        'Materi & latihan premium HOTS 7 subtes tanpa batas',
        'Rekomendasi materi & Study Plan otomatis',
        `${cfg.liteTryOutLimit}x Try Out per bulan (periode 30 hari)`,
      ],
      quotas: {
        aiLimit: cfg.liteAiLimit,
        practiceLimit: 'unlimited',
        tryOutLimit: cfg.liteTryOutLimit,
        diagnosticAccess: true,
        premiumMaterialsAccess: true,
        exclusiveEvaluationAccess: false,
        liveClassZoomMonthly: 0,
        groupMentoringZoomMonthly: 0,
        personalMentoringZoomMonthly: 0,
        recordedMentoringAccess: true,
        priorityConsult: false,
      },
    },
    {
      id: 'GROW',
      name: 'EDUVAI GROW',
      displayName: 'EDUVAI GROW',
      tagline: 'Belajar terarah dengan kelas Zoom',
      priceMonthly: 50000,
      priceFormatted: 'Rp50.000',
      popular: true,
      features: [
        'Semua fitur EDUVAI LITE (Diagnostic & Materi Premium)',
        `${cfg.growTryOutLimit}x Try Out per bulan (periode 30 hari)`,
        '2x Live Class Zoom / bulan',
        '1x Group Mentoring Zoom / bulan',
        `Evaluasi IRT Eksklusif & AI Assistant (${cfg.growAiLimit}x tanya)`,
      ],
      quotas: {
        aiLimit: cfg.growAiLimit,
        practiceLimit: 'unlimited',
        tryOutLimit: cfg.growTryOutLimit,
        diagnosticAccess: true,
        premiumMaterialsAccess: true,
        exclusiveEvaluationAccess: true,
        liveClassZoomMonthly: 2,
        groupMentoringZoomMonthly: 1,
        personalMentoringZoomMonthly: 0,
        recordedMentoringAccess: true,
        priorityConsult: false,
      },
    },
    {
      id: 'INTENSIVE',
      name: 'EDUVAI INTENSIVE',
      displayName: 'EDUVAI INTENSIVE',
      tagline: 'Persiapan intensif dengan pendampingan 1-on-1',
      priceMonthly: 75000,
      priceFormatted: 'Rp75.000',
      features: [
        'Semua fitur EDUVAI GROW + prioritas konsultasi PTN',
        `${cfg.intensiveTryOutLimit}x Try Out per bulan (periode 30 hari)`,
        '4x Live Class Zoom / bulan',
        '2x Group Mentoring Zoom & 1x Personal Mentoring 1-on-1 Zoom',
        intensiveAiLabel,
      ],
      quotas: {
        aiLimit: cfg.intensiveAiLimit <= 0 ? 'unlimited' : cfg.intensiveAiLimit,
        practiceLimit: 'unlimited',
        tryOutLimit: cfg.intensiveTryOutLimit,
        diagnosticAccess: true,
        premiumMaterialsAccess: true,
        exclusiveEvaluationAccess: true,
        liveClassZoomMonthly: 4,
        groupMentoringZoomMonthly: 2,
        personalMentoringZoomMonthly: 1,
        recordedMentoringAccess: true,
        priorityConsult: true,
      },
    },
  ];
}

export function getTryOutQuotaSummary(
  state: EduvaiAppState,
  adminConfig: AdminQuotaConfig = DEFAULT_ADMIN_CONFIG
) {
  const plans = getPackagePlans(adminConfig);
  const activePlan =
    plans.find((p) => p.id === state.student.activePackage) ?? plans[0];
  const limit = activePlan.quotas.tryOutLimit;
  const used = Math.max(0, state.quotaUsage.tryOutUsed);
  const remaining = Math.max(0, limit - used);
  const isExceeded = remaining <= 0;

  let daysRemaining = 30;
  if (state.student.subscriptionEndsAt) {
    const diffMs = new Date(state.student.subscriptionEndsAt).getTime() - Date.now();
    daysRemaining = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
  }

  return {
    limit,
    used,
    remaining,
    isExceeded,
    daysRemaining,
    label: `${remaining} dari ${limit} Try Out tersisa`,
    activePlan,
  };
}

export const MENTORS = [
  {
    name: 'Kak Nadia Larasati',
    campus: 'Alumni STEI-K ITB · Skor UTBK 784',
    specialty: 'Penalaran Matematika & Pengetahuan Kuantitatif',
    rating: '4.9',
    slots: ['Selasa, 16:00 - 17:00', 'Kamis, 19:00 - 20:00', 'Sabtu, 10:00 - 11:00'],
  },
  {
    name: 'Kak Rafi Pratama',
    campus: 'Mahasiswa Kedokteran UI · Skor UTBK 776',
    specialty: 'Penalaran Umum & Strategi SNBT',
    rating: '4.9',
    slots: ['Rabu, 15:30 - 16:30', 'Jumat, 19:30 - 20:30', 'Minggu, 13:00 - 14:00'],
  },
  {
    name: 'Kak Bagas Wijaya',
    campus: 'Alumni Ilmu Komputer UGM · Skor UTBK 768',
    specialty: 'Literasi Bahasa Inggris, PPU & PBM',
    rating: '4.8',
    slots: ['Senin, 16:30 - 17:30', 'Kamis, 16:00 - 17:00', 'Sabtu, 14:00 - 15:00'],
  },
];

export function createFreshStudentState(params: {
  id: string;
  name: string;
  phone: string;
  phoneVerified?: boolean;
  email?: string;
  school: string;
  targetPtn: string;
  targetMajor: string;
  activePackage?: PackageTier;
  role?: 'student' | 'admin';
}): EduvaiAppState {
  const initials = params.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase() ?? '')
    .join('');

  const now = new Date();
  const ends = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const pkg = params.activePackage ?? 'FREE';
  const endsFormatted = ends.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return {
    student: {
      id: params.id,
      role: params.role ?? 'student',
      name: params.name,
      phone: params.phone,
      phoneVerified: params.phoneVerified ?? false,
      email: params.email ?? '',
      school: params.school,
      targetPtn: params.targetPtn,
      targetMajor: params.targetMajor,
      targetScore: 700,
      activePackage: pkg,
      packageExpiresAt: pkg !== 'FREE' ? endsFormatted : 'Akun Gratis Aktif',
      subscriptionStartedAt: now.toISOString(),
      subscriptionEndsAt: ends.toISOString(),
      avatarInitials: initials || 'ED',
      profileCompleted: Boolean(params.school && params.targetPtn),
    },
    onboarding: {
      profileCompleted: Boolean(params.school && params.targetPtn),
      diagnosticCompleted: false,
      diagnosticReviewed: false,
      studyPlanCreated: false,
      firstPracticeDone: false,
    },
    quotaUsage: {
      aiUsed: 0,
      practiceUsed: 0,
      tryOutUsed: 0,
      diagnosticUsed: 0,
      liveClassUsed: 0,
      groupMentoringUsed: 0,
      personalMentoringUsed: 0,
    },
    tryOutAttempts: [],
    activeTryOutAutosave: null,
    activeResultId: null,
    studyTasks: [],
    liveClasses: [
      {
        id: 'lc-1',
        title: 'Live Class Penalaran Matematika: Peluang & Optimasi Kuadrat',
        subtest: 'Penalaran Matematika',
        mentorName: 'Kak Nadia Larasati',
        mentorCampus: 'Alumni STEI-K ITB',
        dateLabel: 'Hari Ini',
        timeLabel: '10.00 - 11.30 WIB',
        status: 'live',
        enrolled: false,
        summary:
          'Strategi cepat menyelesaikan soal HOTS kombinatorika dan fungsi kuadrat pada Tes Literasi UTBK.',
        zoomLink: 'https://zoom.us/j/eduvai-live-pm',
      },
      {
        id: 'lc-2',
        title: 'Bedah Soal HOTS Literasi Bahasa Inggris & Inference',
        subtest: 'Literasi Bahasa Inggris',
        mentorName: 'Kak Bagas Wijaya',
        mentorCampus: 'Alumni Ilmu Komputer UGM',
        dateLabel: 'Kamis, 19 Nov',
        timeLabel: '19.00 - 20.30 WIB',
        status: 'upcoming',
        enrolled: false,
        summary:
          'Teknik skimming teks akademik panjang dan identifikasi author attitude secara akurat.',
      },
      {
        id: 'lc-3',
        title: 'Rekaman Masterclass: Silogisme Deduktif & Penalaran Induktif',
        subtest: 'Penalaran Umum',
        mentorName: 'Kak Rafi Pratama',
        mentorCampus: 'Kedokteran UI',
        dateLabel: 'Video Rekaman',
        timeLabel: 'Durasi 45 Menit',
        status: 'recorded',
        enrolled: pkg !== 'FREE',
        summary:
          'Rekaman mentoring pengenalan pola silogisme ponens, tollens, dan evaluasi argumen induktif UTBK.',
      },
    ],
    mentoringBookings:
      pkg === 'FREE'
        ? []
        : [
            {
              id: 'mb-rec-1',
              type: 'Video Rekaman',
              mentorName: 'Kak Rafi Pratama',
              mentorCampus: 'Kedokteran UI',
              dateLabel: 'Tersedia Kapan Saja',
              timeLabel: '35 Menit',
              topic: 'Strategi Pemetaan 7 Subtes UTBK-SNBT 2026 & Manajemen Waktu 195 Menit',
              status: 'Tersedia',
            },
          ],
    questionProgress: {},
    aiSessions: [
      {
        id: `ai-init-${params.id}`,
        title: 'Konsultasi Awal UTBK',
        mode: 'chat',
        subtest: 'Penalaran Matematika',
        updatedAt: 'Baru saja',
        messages: [
          {
            id: 'm1',
            role: 'assistant',
            text: `Halo, ${params.name}! Selamat datang di AI Study Assistant EDUVAI. Tanyakan materi subtes UTBK apa saja, atau tempel soal hitungan untuk mendapatkan pembahasan terstruktur (Diketahui → Ditanyakan → Penyelesaian Vertikal → Kesimpulan).`,
            timestamp: '09:00',
          },
        ],
      },
    ],
    activeAiSessionId: `ai-init-${params.id}`,
    diagnosticResult: null,
    notifications: [
      {
        id: `n-welcome-${params.id}`,
        title: `Selamat datang di EDUVAI, ${params.name}!`,
        description:
          pkg === 'FREE'
            ? 'Mulai belajar gratis dengan Materi & Bank Soal 7 Subtes, AI Study Assistant, dan Try Out.'
            : 'Mulai langkah pertamamu dengan mengerjakan Diagnostic Test 20 soal untuk memetakan kemampuan awal.',
        timeAgo: 'Baru saja',
        read: false,
        category: 'sistem',
        targetPage: pkg === 'FREE' ? 'question-bank' : 'diagnostic-test',
      },
    ],
    monthlyTrend: [],
    settings: {
      studyReminder: true,
      tryoutTimerSound: true,
      emailDigest: true,
      dailyTargetMinutes: 90,
    },
  };
}
