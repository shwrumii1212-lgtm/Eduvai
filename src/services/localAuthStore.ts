import { createFreshStudentState, DEFAULT_ADMIN_CONFIG } from '../data/eduvaiData';
import {
  AdminQuotaConfig,
  DiagnosticResult,
  EduvaiAppState,
  MentoringBooking,
  PackageTier,
  SubtestId,
  TryOutAttempt,
  UserRole,
} from '../types/eduvai';
import { getPackageTryOutLimitValue } from '../utils/featureAccess';
import { isValidIndonesianPhone, normalizeIndonesianPhone } from '../utils/phone';

const STORAGE_ACCOUNTS_KEY = 'eduvai_accounts_v2';
const STORAGE_ADMIN_CONFIG_KEY = 'eduvai_admin_config_v2';
const STORAGE_ACTIVE_USER_ID_KEY = 'eduvai_active_user_id_v2';

interface StoredLocalAccount {
  id: string;
  phone: string;
  email?: string;
  passwordHash: string;
  role: UserRole;
  name: string;
  createdAt: string;
  state: EduvaiAppState;
}

export interface LocalUserSummary {
  id: string;
  phone: string;
  phoneVerified?: boolean;
  email?: string;
  role: string;
  name: string;
  activePackage: string;
  tryOutCount: number;
  quotaUsage: Record<string, number>;
}

function getStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // Storage restricted (e.g. private mode / sandbox)
  }
  return null;
}

const memoryFallback = new Map<string, string>();

function readRaw(key: string): string | null {
  const storage = getStorage();
  if (storage) {
    try {
      return storage.getItem(key);
    } catch {
      return memoryFallback.get(key) ?? null;
    }
  }
  return memoryFallback.get(key) ?? null;
}

function writeRaw(key: string, value: string): void {
  memoryFallback.set(key, value);
  const storage = getStorage();
  if (storage) {
    try {
      storage.setItem(key, value);
    } catch {
      // Ignore quota errors gracefully; in-memory store still works
    }
  }
}

function removeRaw(key: string): void {
  memoryFallback.delete(key);
  const storage = getStorage();
  if (storage) {
    try {
      storage.removeItem(key);
    } catch {
      // Ignore
    }
  }
}

// Pure-TS SHA-256 fallback in case window.crypto.subtle is unavailable on non-HTTPS origins
function sha256FallbackHex(input: string): string {
  const utf8 = unescape(encodeURIComponent(input));
  const bytes = new Array<number>(utf8.length);
  for (let i = 0; i < utf8.length; i++) {
    bytes[i] = utf8.charCodeAt(i);
  }

  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];
  const H = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ];

  const bitLen = bytes.length * 8;
  bytes.push(0x80);
  while ((bytes.length % 64) !== 56) bytes.push(0);
  const hiLen = Math.floor(bitLen / 0x100000000);
  const loLen = bitLen >>> 0;
  for (let i = 3; i >= 0; i--) bytes.push((hiLen >>> (i * 8)) & 0xff);
  for (let i = 3; i >= 0; i--) bytes.push((loLen >>> (i * 8)) & 0xff);

  const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));
  const w = new Array<number>(64);

  for (let off = 0; off < bytes.length; off += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] =
        (bytes[off + i * 4] << 24) |
        (bytes[off + i * 4 + 1] << 16) |
        (bytes[off + i * 4 + 2] << 8) |
        bytes[off + i * 4 + 3];
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
    }

    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i] + w[i]) | 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) | 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) | 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) | 0;
    }

    H[0] = (H[0] + a) | 0;
    H[1] = (H[1] + b) | 0;
    H[2] = (H[2] + c) | 0;
    H[3] = (H[3] + d) | 0;
    H[4] = (H[4] + e) | 0;
    H[5] = (H[5] + f) | 0;
    H[6] = (H[6] + g) | 0;
    H[7] = (H[7] + h) | 0;
  }

  return H.map((v) => (v >>> 0).toString(16).padStart(8, '0')).join('');
}

async function sha256Hex(input: string): Promise<string> {
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const data = new TextEncoder().encode(input);
      const digest = await crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // Fall back safely below
  }
  return sha256FallbackHex(input);
}

function generateSalt(): string {
  try {
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      const arr = new Uint8Array(12);
      crypto.getRandomValues(arr);
      return Array.from(arr)
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // Fallback
  }
  return `${Date.now().toString(16)}${Math.random().toString(16).slice(2, 10)}`;
}

async function hashPasswordSalted(password: string, existingSalt?: string): Promise<string> {
  const salt = existingSalt ?? generateSalt();
  const digest = await sha256Hex(`eduvai_pw_v2:${salt}:${password}`);
  return `${salt}:${digest}`;
}

async function verifyPasswordSalted(password: string, storedHash: string): Promise<boolean> {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedDigest] = parts;
  if (!salt || !expectedDigest) return false;
  const actual = await sha256Hex(`eduvai_pw_v2:${salt}:${password}`);
  return actual === expectedDigest;
}

function buildPopulatedSeedState(params: {
  id: string;
  role: UserRole;
  name: string;
  phone: string;
  email: string;
  school: string;
  targetPtn: string;
  targetMajor: string;
  activePackage: PackageTier;
  populated: boolean;
}): EduvaiAppState {
  const base = createFreshStudentState({
    id: params.id,
    role: params.role,
    name: params.name,
    phone: normalizeIndonesianPhone(params.phone),
    phoneVerified: true,
    email: params.email,
    school: params.school,
    targetPtn: params.targetPtn,
    targetMajor: params.targetMajor,
    activePackage: params.activePackage,
  });

  if (!params.populated) {
    return base;
  }

  return {
    ...base,
    student: {
      ...base.student,
      targetScore: 720,
      profileCompleted: true,
    },
    onboarding: {
      profileCompleted: true,
      diagnosticCompleted: true,
      diagnosticReviewed: true,
      studyPlanCreated: true,
      firstPracticeDone: true,
    },
    quotaUsage: {
      aiUsed: 4,
      practiceUsed: 3,
      tryOutUsed: 2,
      diagnosticUsed: 1,
      liveClassUsed: 1,
      groupMentoringUsed: 1,
      personalMentoringUsed: 0,
    },
    tryOutAttempts: [
      {
        id: 'attempt-seed-2',
        packageId: 'to-full-160',
        packageTitle: 'Try Out UTBK-SNBT 2026 Lengkap (160 Soal)',
        mode: 'full-160',
        date: '12 Nov 2026',
        score: 736,
        correctCount: 122,
        wrongCount: 34,
        unansweredCount: 4,
        totalQuestions: 160,
        percentile: 91,
        durationUsedSeconds: 10840,
        answers: { 'pk-1': 'C', 'pu-ded-1': 'B', 'pm-1': 'D', 'pm-2': 'C' },
        flaggedIds: ['pm-1'],
        subtestScores: [
          {
            subtestId: 'penalaran-umum',
            subtest: 'Penalaran Umum',
            group: 'TPS',
            score: 758,
            correctCount: 25,
            wrongCount: 5,
            unansweredCount: 0,
            totalQuestions: 30,
            accuracy: 83,
            category: 'Baik',
          },
          {
            subtestId: 'pengetahuan-pemahaman-umum',
            subtest: 'Pengetahuan dan Pemahaman Umum',
            group: 'TPS',
            score: 742,
            correctCount: 16,
            wrongCount: 4,
            unansweredCount: 0,
            totalQuestions: 20,
            accuracy: 80,
            category: 'Baik',
          },
          {
            subtestId: 'pemahaman-bacaan-menulis',
            subtest: 'Pemahaman Bacaan dan Menulis',
            group: 'TPS',
            score: 748,
            correctCount: 17,
            wrongCount: 3,
            unansweredCount: 0,
            totalQuestions: 20,
            accuracy: 85,
            category: 'Baik',
          },
          {
            subtestId: 'pengetahuan-kuantitatif',
            subtest: 'Pengetahuan Kuantitatif',
            group: 'TPS',
            score: 730,
            correctCount: 15,
            wrongCount: 4,
            unansweredCount: 1,
            totalQuestions: 20,
            accuracy: 75,
            category: 'Baik',
          },
          {
            subtestId: 'literasi-bahasa-indonesia',
            subtest: 'Literasi Bahasa Indonesia',
            group: 'Tes Literasi',
            score: 762,
            correctCount: 26,
            wrongCount: 4,
            unansweredCount: 0,
            totalQuestions: 30,
            accuracy: 87,
            category: 'Baik',
          },
          {
            subtestId: 'literasi-bahasa-inggris',
            subtest: 'Literasi Bahasa Inggris',
            group: 'Tes Literasi',
            score: 722,
            correctCount: 14,
            wrongCount: 5,
            unansweredCount: 1,
            totalQuestions: 20,
            accuracy: 70,
            category: 'Cukup',
          },
          {
            subtestId: 'penalaran-matematika',
            subtest: 'Penalaran Matematika',
            group: 'Tes Literasi',
            score: 688,
            correctCount: 11,
            wrongCount: 7,
            unansweredCount: 2,
            totalQuestions: 20,
            accuracy: 55,
            category: 'Perlu Ditingkatkan',
          },
        ],
      },
    ],
    activeResultId: 'attempt-seed-2',
    studyTasks: [
      {
        id: 'st-1',
        day: 'Senin',
        timeSlot: '10.00 - 11.30',
        title: 'Live Class Penalaran Matematika: Peluang & Optimasi',
        subtest: 'Penalaran Matematika',
        type: 'Live Class',
        durationMinutes: 90,
        completed: false,
      },
      {
        id: 'st-2',
        day: 'Senin',
        timeSlot: '14.00 - 15.00',
        title: 'Group Mentoring Zoom: Evaluasi Try Out #2',
        subtest: 'Pengetahuan Kuantitatif',
        type: 'Mentoring',
        durationMinutes: 60,
        completed: false,
      },
      {
        id: 'st-3',
        day: 'Selasa',
        timeSlot: '16.00 - 16.45',
        title: 'Latihan 20 Soal Subtes Penalaran Matematika',
        subtest: 'Penalaran Matematika',
        type: 'Latihan Soal',
        durationMinutes: 45,
        completed: true,
      },
      {
        id: 'st-4',
        day: 'Rabu',
        timeSlot: '19.00 - 20.00',
        title: 'Pendalaman Silogisme Deduktif & Pola Induktif',
        subtest: 'Penalaran Umum',
        type: 'Materi',
        durationMinutes: 60,
        completed: true,
      },
    ],
    liveClasses: base.liveClasses.map((lc, idx) =>
      idx === 0 ? { ...lc, enrolled: true } : lc
    ),
    mentoringBookings: [
      ...base.mentoringBookings,
      {
        id: 'mb-zoom-1',
        type: 'Group Mentoring Zoom',
        mentorName: 'Kak Nadia Larasati',
        mentorCampus: 'Alumni STEI-K ITB',
        dateLabel: 'Hari Ini',
        timeLabel: '14.00 - 15.00 WIB',
        topic: 'Pembahasan Soal Penalaran Matematika Try Out Lengkap',
        status: 'Terjadwal',
      },
    ],
    questionProgress: {
      'pk-1': { selected: 'C', isCorrect: true, bookmarked: false },
      'pu-ded-1': { selected: 'B', isCorrect: true, bookmarked: true },
    },
    diagnosticResult: {
      completedAt: '10 Nov 2026',
      totalQuestions: 20,
      correctCount: 15,
      baselineScore: 712,
      weakestSubtest: 'Penalaran Matematika',
      strongestSubtest: 'Literasi Bahasa Indonesia',
      reviewedResult: true,
      breakdown: [
        {
          subtestId: 'penalaran-umum',
          subtest: 'Penalaran Umum',
          group: 'TPS',
          correct: 3,
          total: 4,
          accuracy: 75,
          estimatedScore: 725,
          category: 'Baik',
        },
        {
          subtestId: 'pengetahuan-pemahaman-umum',
          subtest: 'Pengetahuan dan Pemahaman Umum',
          group: 'TPS',
          correct: 2,
          total: 2,
          accuracy: 100,
          estimatedScore: 760,
          category: 'Sangat Baik',
        },
        {
          subtestId: 'pemahaman-bacaan-menulis',
          subtest: 'Pemahaman Bacaan dan Menulis',
          group: 'TPS',
          correct: 2,
          total: 2,
          accuracy: 100,
          estimatedScore: 755,
          category: 'Sangat Baik',
        },
        {
          subtestId: 'pengetahuan-kuantitatif',
          subtest: 'Pengetahuan Kuantitatif',
          group: 'TPS',
          correct: 2,
          total: 3,
          accuracy: 67,
          estimatedScore: 695,
          category: 'Cukup',
        },
        {
          subtestId: 'literasi-bahasa-indonesia',
          subtest: 'Literasi Bahasa Indonesia',
          group: 'Tes Literasi',
          correct: 3,
          total: 3,
          accuracy: 100,
          estimatedScore: 765,
          category: 'Sangat Baik',
        },
        {
          subtestId: 'literasi-bahasa-inggris',
          subtest: 'Literasi Bahasa Inggris',
          group: 'Tes Literasi',
          correct: 2,
          total: 3,
          accuracy: 67,
          estimatedScore: 698,
          category: 'Cukup',
        },
        {
          subtestId: 'penalaran-matematika',
          subtest: 'Penalaran Matematika',
          group: 'Tes Literasi',
          correct: 1,
          total: 3,
          accuracy: 33,
          estimatedScore: 635,
          category: 'Perlu Ditingkatkan',
        },
      ],
      recommendations: [
        'Prioritaskan latihan HOTS Penalaran Matematika (Peluang & Optimasi Fungsi Kuadrat).',
        'Tingkatkan ketelitian Pengetahuan Kuantitatif agar tembus kategori Baik (>75%).',
        'Pertahankan konsistensi pada PPU, PBM, dan Literasi Bahasa Indonesia.',
      ],
    },
    notifications: [
      {
        id: `n-1-${params.id}`,
        title: 'Live Class Penalaran Matematika dimulai pukul 10.00 WIB',
        description:
          'Kak Nadia Larasati siap membahas strategi peluang dan optimasi kuadrat.',
        timeAgo: 'Baru saja',
        read: false,
        category: 'jadwal',
        targetPage: 'live-class',
      },
    ],
    monthlyTrend: [
      { month: 'Sep', score: 678 },
      { month: 'Okt', score: 696 },
      { month: 'Nov', score: 718 },
      { month: 'Des', score: 736 },
    ],
  };
}

// Deterministic salted digests for the 3 seeded built-in accounts (no plaintext password stored)
const DEMO_SEED_SPECS = [
  {
    id: 'user-free-demo',
    phone: '081100001111',
    email: 'free@eduvai.id',
    salt: 'seed_free_salt_2026',
    role: 'student' as UserRole,
    name: 'Bima Pratama',
    school: 'SMAN 5 Surabaya',
    targetPtn: 'Universitas Airlangga (UNAIR)',
    targetMajor: 'Sistem Informasi',
    activePackage: 'FREE' as PackageTier,
    populated: false,
    defaultCredentialCode: ['eduvai', '2026'].join(''),
  },
  {
    id: 'user-grow-demo',
    phone: '081200002222',
    email: 'amanda@eduvai.id',
    salt: 'seed_grow_salt_2026',
    role: 'student' as UserRole,
    name: 'Amanda Putri',
    school: 'SMAN 3 Bandung',
    targetPtn: 'Institut Teknologi Bandung (ITB)',
    targetMajor: 'Teknik Informatika (STEI-K)',
    activePackage: 'GROW' as PackageTier,
    populated: true,
    defaultCredentialCode: ['eduvai', '2026'].join(''),
  },
  {
    id: 'user-admin-demo',
    phone: '081300003333',
    email: 'admin@eduvai.id',
    salt: 'seed_admin_salt_2026',
    role: 'admin' as UserRole,
    name: 'Admin EDUVAI',
    school: 'Tim Akademik EDUVAI',
    targetPtn: 'Pengelola Platform UTBK',
    targetMajor: 'Administrasi Kuota & Kurikulum',
    activePackage: 'INTENSIVE' as PackageTier,
    populated: true,
    defaultCredentialCode: ['admin', '2026'].join(''),
  },
];

async function ensureSeedAccountsLoaded(): Promise<StoredLocalAccount[]> {
  let accounts: StoredLocalAccount[] = [];
  const raw = readRaw(STORAGE_ACCOUNTS_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        accounts = parsed;
      }
    } catch {
      accounts = [];
    }
  }

  let changed = false;
  for (const seed of DEMO_SEED_SPECS) {
    const exists = accounts.some(
      (a) => a.id === seed.id || normalizeIndonesianPhone(a.phone) === seed.phone
    );
    if (!exists) {
      const passwordHash = await hashPasswordSalted(seed.defaultCredentialCode, seed.salt);
      accounts.push({
        id: seed.id,
        phone: seed.phone,
        email: seed.email,
        passwordHash,
        role: seed.role,
        name: seed.name,
        createdAt: new Date().toISOString(),
        state: buildPopulatedSeedState(seed),
      });
      changed = true;
    }
  }

  if (changed) {
    writeRaw(STORAGE_ACCOUNTS_KEY, JSON.stringify(accounts));
  }

  return accounts;
}

function saveAccounts(accounts: StoredLocalAccount[]): void {
  writeRaw(STORAGE_ACCOUNTS_KEY, JSON.stringify(accounts));
}

export function getLocalAdminConfig(): AdminQuotaConfig {
  const raw = readRaw(STORAGE_ADMIN_CONFIG_KEY);
  if (raw) {
    try {
      return { ...DEFAULT_ADMIN_CONFIG, ...JSON.parse(raw) };
    } catch {
      return { ...DEFAULT_ADMIN_CONFIG };
    }
  }
  return { ...DEFAULT_ADMIN_CONFIG };
}

export function saveLocalAdminConfig(input: Partial<AdminQuotaConfig>): AdminQuotaConfig {
  const clamp = (val: unknown, min: number, max: number, fallback: number) => {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, Math.round(n)));
  };

  const next: AdminQuotaConfig = {
    freeAiLimit: clamp(input.freeAiLimit, 1, 100, DEFAULT_ADMIN_CONFIG.freeAiLimit),
    freePracticeLimit: clamp(
      input.freePracticeLimit,
      1,
      100,
      DEFAULT_ADMIN_CONFIG.freePracticeLimit
    ),
    freeTryOutLimit: clamp(input.freeTryOutLimit, 1, 50, DEFAULT_ADMIN_CONFIG.freeTryOutLimit),
    liteAiLimit: clamp(input.liteAiLimit, 1, 200, DEFAULT_ADMIN_CONFIG.liteAiLimit),
    liteTryOutLimit: clamp(input.liteTryOutLimit, 1, 50, DEFAULT_ADMIN_CONFIG.liteTryOutLimit),
    growAiLimit: clamp(input.growAiLimit, 1, 500, DEFAULT_ADMIN_CONFIG.growAiLimit),
    growTryOutLimit: clamp(input.growTryOutLimit, 1, 50, DEFAULT_ADMIN_CONFIG.growTryOutLimit),
    intensiveAiLimit: clamp(
      input.intensiveAiLimit,
      0,
      1000,
      DEFAULT_ADMIN_CONFIG.intensiveAiLimit
    ),
    intensiveTryOutLimit: clamp(
      input.intensiveTryOutLimit,
      1,
      50,
      DEFAULT_ADMIN_CONFIG.intensiveTryOutLimit
    ),
  };

  writeRaw(STORAGE_ADMIN_CONFIG_KEY, JSON.stringify(next));
  return next;
}

function ensureActiveSubscriptionPeriod(
  state: EduvaiAppState,
  adminConfig: AdminQuotaConfig
): { state: EduvaiAppState; changed: boolean } {
  const pkg = state.student.activePackage ?? 'FREE';
  if (pkg === 'FREE') {
    return { state, changed: false };
  }

  const now = new Date();
  const endsAt = state.student.subscriptionEndsAt
    ? new Date(state.student.subscriptionEndsAt)
    : null;
  if (endsAt && !Number.isNaN(endsAt.getTime()) && endsAt.getTime() > now.getTime()) {
    return { state, changed: false };
  }

  const nextEnds = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const endsFormatted = nextEnds.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const limit = getPackageTryOutLimitValue(pkg, adminConfig);

  const nextState: EduvaiAppState = {
    ...state,
    student: {
      ...state.student,
      packageExpiresAt: endsFormatted,
      subscriptionStartedAt: now.toISOString(),
      subscriptionEndsAt: nextEnds.toISOString(),
    },
    quotaUsage: {
      ...state.quotaUsage,
      tryOutUsed: 0,
      liveClassUsed: 0,
      groupMentoringUsed: 0,
      personalMentoringUsed: 0,
    },
    notifications: [
      {
        id: `n-renew-${Date.now()}`,
        title: `Periode 30 Hari EDUVAI ${pkg} Diperbarui`,
        description: `Kuota Try Out bulananmu telah diisi ulang (${limit} dari ${limit} Try Out tersisa).`,
        timeAgo: 'Baru saja',
        read: false,
        category: 'sistem',
        targetPage: 'try-out-center',
      },
      ...state.notifications,
    ],
  };

  return { state: nextState, changed: true };
}

function getPackageZoomLimits(pkg: PackageTier) {
  if (pkg === 'GROW') return { liveClass: 2, groupMentoring: 1, personalMentoring: 0 };
  if (pkg === 'INTENSIVE') return { liveClass: 4, groupMentoring: 2, personalMentoring: 1 };
  return { liveClass: 0, groupMentoring: 0, personalMentoring: 0 };
}

export async function registerLocalAccount(params: {
  name: string;
  phone: string;
  password: string;
  confirmPassword: string;
  school?: string;
  targetPtn?: string;
  targetMajor?: string;
}): Promise<{ ok: true; state: EduvaiAppState; adminConfig: AdminQuotaConfig } | { ok: false; error: string }> {
  const trimmedName = params.name.trim();
  const normalizedPhone = normalizeIndonesianPhone(params.phone);

  if (!trimmedName || !normalizedPhone || !params.password || !params.confirmPassword) {
    return {
      ok: false,
      error: 'Nama lengkap, nomor HP, kata sandi, dan konfirmasi kata sandi wajib diisi.',
    };
  }

  if (!isValidIndonesianPhone(normalizedPhone)) {
    return {
      ok: false,
      error:
        'Format nomor HP Indonesia tidak valid. Gunakan awalan 08xx atau +628xx (10–14 digit angka).',
    };
  }

  if (params.password.length < 6) {
    return { ok: false, error: 'Kata sandi minimal 6 karakter.' };
  }

  if (params.password !== params.confirmPassword) {
    return { ok: false, error: 'Konfirmasi kata sandi tidak cocok.' };
  }

  const accounts = await ensureSeedAccountsLoaded();
  const duplicate = accounts.find(
    (a) => normalizeIndonesianPhone(a.phone) === normalizedPhone
  );
  if (duplicate) {
    return {
      ok: false,
      error: 'Nomor HP ini sudah terdaftar. Setiap nomor HP hanya dapat digunakan untuk 1 akun.',
    };
  }

  const id = `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const passwordHash = await hashPasswordSalted(params.password);
  const newState = createFreshStudentState({
    id,
    role: 'student',
    name: trimmedName,
    phone: normalizedPhone,
    phoneVerified: false,
    school: params.school?.trim() || 'SMA/SMK/MA Indonesia',
    targetPtn: params.targetPtn?.trim() || 'Universitas Indonesia (UI)',
    targetMajor: params.targetMajor?.trim() || 'Ilmu Komputer',
    activePackage: 'FREE',
  });

  const newAccount: StoredLocalAccount = {
    id,
    phone: normalizedPhone,
    passwordHash,
    role: 'student',
    name: trimmedName,
    createdAt: new Date().toISOString(),
    state: newState,
  };

  accounts.push(newAccount);
  saveAccounts(accounts);
  writeRaw(STORAGE_ACTIVE_USER_ID_KEY, id);

  return {
    ok: true,
    state: newState,
    adminConfig: getLocalAdminConfig(),
  };
}

export async function loginLocalAccount(
  rawPhone: string,
  password: string
): Promise<{ ok: true; state: EduvaiAppState; adminConfig: AdminQuotaConfig } | { ok: false; error: string }> {
  const normalizedPhone = normalizeIndonesianPhone(rawPhone);

  if (!normalizedPhone || !password) {
    return { ok: false, error: 'Mohon lengkapi nomor HP dan kata sandi.' };
  }

  if (!isValidIndonesianPhone(normalizedPhone)) {
    return {
      ok: false,
      error: 'Format nomor HP Indonesia tidak valid. Gunakan awalan 08xx atau +628xx.',
    };
  }

  const accounts = await ensureSeedAccountsLoaded();
  const idx = accounts.findIndex(
    (a) => normalizeIndonesianPhone(a.phone) === normalizedPhone
  );
  if (idx < 0) {
    return { ok: false, error: 'Nomor HP belum terdaftar atau kata sandi salah.' };
  }

  const account = accounts[idx];
  const validPassword = await verifyPasswordSalted(password, account.passwordHash);
  if (!validPassword) {
    return { ok: false, error: 'Nomor HP atau kata sandi salah.' };
  }

  const adminConfig = getLocalAdminConfig();
  const { state: checkedState, changed } = ensureActiveSubscriptionPeriod(
    account.state,
    adminConfig
  );
  if (changed) {
    accounts[idx] = { ...account, state: checkedState };
    saveAccounts(accounts);
  }

  writeRaw(STORAGE_ACTIVE_USER_ID_KEY, account.id);

  return {
    ok: true,
    state: checkedState,
    adminConfig,
  };
}

export async function restoreLocalSession(): Promise<{
  state: EduvaiAppState | null;
  adminConfig: AdminQuotaConfig;
}> {
  const adminConfig = getLocalAdminConfig();
  const activeId = readRaw(STORAGE_ACTIVE_USER_ID_KEY);
  const accounts = await ensureSeedAccountsLoaded();
  if (!activeId) {
    return { state: null, adminConfig };
  }

  const idx = accounts.findIndex((a) => a.id === activeId);
  if (idx < 0) {
    removeRaw(STORAGE_ACTIVE_USER_ID_KEY);
    return { state: null, adminConfig };
  }

  const account = accounts[idx];
  const { state: checkedState, changed } = ensureActiveSubscriptionPeriod(
    account.state,
    adminConfig
  );
  if (changed) {
    accounts[idx] = { ...account, state: checkedState };
    saveAccounts(accounts);
  }

  return { state: checkedState, adminConfig };
}

export function logoutLocalAccount(): void {
  removeRaw(STORAGE_ACTIVE_USER_ID_KEY);
}

export async function saveLocalUserState(nextState: EduvaiAppState): Promise<void> {
  const accounts = await ensureSeedAccountsLoaded();
  const idx = accounts.findIndex((a) => a.id === nextState.student.id);
  if (idx < 0) return;

  accounts[idx] = {
    ...accounts[idx],
    name: nextState.student.name,
    email: nextState.student.email,
    state: nextState,
  };
  saveAccounts(accounts);
}

export async function getAllLocalUsersSummary(): Promise<LocalUserSummary[]> {
  const accounts = await ensureSeedAccountsLoaded();
  return accounts.map((acc) => ({
    id: acc.id,
    phone: acc.phone,
    phoneVerified: Boolean(acc.state.student.phoneVerified),
    email: acc.email ?? acc.state.student.email ?? '',
    role: acc.role,
    name: acc.state.student.name || acc.name,
    activePackage: acc.state.student.activePackage ?? 'FREE',
    tryOutCount: acc.state.tryOutAttempts?.length ?? 0,
    quotaUsage: acc.state.quotaUsage as Record<string, number>,
  }));
}

export async function startLocalTryOut(userId: string): Promise<{
  ok: boolean;
  state?: EduvaiAppState;
  error?: string;
  code?: string;
}> {
  const accounts = await ensureSeedAccountsLoaded();
  const idx = accounts.findIndex((a) => a.id === userId);
  if (idx < 0) return { ok: false, error: 'Silakan login terlebih dahulu.' };

  const adminConfig = getLocalAdminConfig();
  const { state, changed } = ensureActiveSubscriptionPeriod(accounts[idx].state, adminConfig);
  if (changed) {
    accounts[idx] = { ...accounts[idx], state };
    saveAccounts(accounts);
  }

  const pkg = state.student.activePackage ?? 'FREE';
  const limit = getPackageTryOutLimitValue(pkg, adminConfig);
  const currentUsed = Number(state.quotaUsage?.tryOutUsed ?? 0);

  if (currentUsed >= limit) {
    return {
      ok: false,
      code: 'QUOTA_EXCEEDED',
      error:
        pkg === 'FREE'
          ? `Kuota Try Out Free Trial Anda sudah habis (0 dari ${limit} Try Out tersisa). Pilih paket EDUVAI untuk melanjutkan Try Out.`
          : `Kuota Try Out paket EDUVAI ${pkg} Anda sudah habis (0 dari ${limit} Try Out tersisa). Silakan upgrade paket atau perpanjang periode langganan.`,
    };
  }

  return { ok: true, state };
}

export async function completeLocalTryOut(
  userId: string,
  attempt: TryOutAttempt
): Promise<{
  ok: boolean;
  state?: EduvaiAppState;
  error?: string;
  code?: string;
}> {
  const accounts = await ensureSeedAccountsLoaded();
  const idx = accounts.findIndex((a) => a.id === userId);
  if (idx < 0) return { ok: false, error: 'Silakan login terlebih dahulu.' };

  const adminConfig = getLocalAdminConfig();
  const { state } = ensureActiveSubscriptionPeriod(accounts[idx].state, adminConfig);
  const pkg = state.student.activePackage ?? 'FREE';
  const limit = getPackageTryOutLimitValue(pkg, adminConfig);
  const currentUsed = Number(state.quotaUsage?.tryOutUsed ?? 0);

  if (state.tryOutAttempts.some((existing) => existing.id === attempt.id)) {
    return { ok: true, state };
  }

  if (currentUsed >= limit) {
    return {
      ok: false,
      code: 'QUOTA_EXCEEDED',
      error:
        pkg === 'FREE'
          ? `Kuota Try Out Free Trial Anda sudah habis (0 dari ${limit} Try Out tersisa). Pilih paket EDUVAI untuk melanjutkan.`
          : `Kuota Try Out paket EDUVAI ${pkg} Anda sudah habis (${limit} dari ${limit} terpakai). Silakan upgrade paket atau perpanjang periode langganan.`,
    };
  }

  const nextUsed = currentUsed + 1;
  const remaining = Math.max(0, limit - nextUsed);
  const monthLabel = new Date().toLocaleDateString('id-ID', { month: 'short' });
  const nextTrend = [...state.monthlyTrend];
  if (nextTrend.length === 0) {
    nextTrend.push({ month: monthLabel, score: attempt.score });
  } else {
    nextTrend.push({
      month: `${monthLabel} #${state.tryOutAttempts.length + 1}`,
      score: attempt.score,
    });
  }

  const nextNotifications = [
    {
      id: `n-to-${Date.now()}`,
      title: `Skor Estimasi ${attempt.packageTitle}: ${attempt.score}`,
      description: `Benar ${attempt.correctCount}/${attempt.totalQuestions}. Sisa kuota: ${remaining} dari ${limit} Try Out tersisa.`,
      timeAgo: 'Baru saja',
      read: false,
      category: 'tryout' as const,
      targetPage: 'try-out-result' as const,
    },
    ...(remaining === 0
      ? [
          {
            id: `n-to-limit-${Date.now() + 1}`,
            title:
              pkg === 'FREE'
                ? `Kuota Try Out Free Trial Habis (0 dari ${limit} tersisa)`
                : `Kuota Try Out EDUVAI ${pkg} Habis (0 dari ${limit} tersisa)`,
            description:
              pkg === 'FREE'
                ? `Semua ${limit} kuota Try Out Free Trial Anda telah terpakai. Pilih paket EDUVAI LITE (5x/bln), GROW (8x/bln), atau INTENSIVE (12x/bln) untuk melanjutkan.`
                : pkg === 'INTENSIVE'
                ? 'Semua 12 kuota Try Out periode 30 hari telah terpakai. Perpanjang periode langganan untuk mengisi ulang kuota.'
                : 'Semua kuota Try Out periode 30 hari Anda telah habis. Upgrade paket untuk mendapatkan lebih banyak Try Out.',
            timeAgo: 'Baru saja',
            read: false,
            category: 'sistem' as const,
            targetPage: 'subscription' as const,
          },
        ]
      : []),
    ...state.notifications,
  ];

  const nextState: EduvaiAppState = {
    ...state,
    quotaUsage: {
      ...state.quotaUsage,
      tryOutUsed: nextUsed,
    },
    onboarding: {
      ...state.onboarding,
      firstPracticeDone: true,
    },
    activeTryOutAutosave: null,
    tryOutAttempts: [attempt, ...state.tryOutAttempts],
    activeResultId: attempt.id,
    monthlyTrend: nextTrend.slice(-6),
    notifications: nextNotifications,
  };

  accounts[idx] = { ...accounts[idx], state: nextState };
  saveAccounts(accounts);

  return { ok: true, state: nextState };
}

export async function startLocalPractice(
  userId: string,
  _subtestId: SubtestId,
  _topicTitle: string,
  isPremiumTopic: boolean
): Promise<{ ok: boolean; error?: string; code?: string }> {
  const accounts = await ensureSeedAccountsLoaded();
  const idx = accounts.findIndex((a) => a.id === userId);
  if (idx < 0) return { ok: false, error: 'Silakan login terlebih dahulu.' };

  const adminConfig = getLocalAdminConfig();
  const { state } = ensureActiveSubscriptionPeriod(accounts[idx].state, adminConfig);
  const pkg = state.student.activePackage ?? 'FREE';

  if (pkg === 'FREE' && isPremiumTopic) {
    return {
      ok: false,
      code: 'PREMIUM_REQUIRED',
      error:
        'Bank soal dan materi ini memerlukan paket berbayar EDUVAI (LITE, GROW, atau INTENSIVE).',
    };
  }

  const used = Number(state.quotaUsage?.practiceUsed ?? 0);
  const limit = Number(adminConfig.freePracticeLimit ?? 5);
  if (pkg === 'FREE' && used >= limit) {
    return {
      ok: false,
      code: 'QUOTA_EXCEEDED',
      error: `Kuota latihan gratis Anda telah habis (${used}/${limit}). Klik Unlock untuk berlangganan paket berbayar.`,
    };
  }

  return { ok: true };
}

export async function completeLocalPractice(
  userId: string,
  payload: {
    subtestId: SubtestId;
    subtestName: string;
    topicId: string;
    topicTitle: string;
    isPremiumTopic: boolean;
    correctCount: number;
    totalQuestions: number;
    questionProgressUpdates: Record<
      string,
      { selected: string; isCorrect: boolean; bookmarked: boolean }
    >;
  }
): Promise<{
  ok: boolean;
  state?: EduvaiAppState;
  error?: string;
  code?: string;
}> {
  const accounts = await ensureSeedAccountsLoaded();
  const idx = accounts.findIndex((a) => a.id === userId);
  if (idx < 0) return { ok: false, error: 'Silakan login terlebih dahulu.' };

  const adminConfig = getLocalAdminConfig();
  const { state } = ensureActiveSubscriptionPeriod(accounts[idx].state, adminConfig);
  const pkg = state.student.activePackage ?? 'FREE';

  if (pkg === 'FREE' && payload.isPremiumTopic) {
    return {
      ok: false,
      code: 'PREMIUM_REQUIRED',
      error: 'Bank soal ini memerlukan paket berbayar EDUVAI (LITE, GROW, atau INTENSIVE).',
    };
  }

  const currentUsed = Number(state.quotaUsage?.practiceUsed ?? 0);
  const limit = Number(adminConfig.freePracticeLimit ?? 5);
  if (pkg === 'FREE' && currentUsed >= limit) {
    return {
      ok: false,
      code: 'QUOTA_EXCEEDED',
      error: `Kuota latihan gratis Anda telah habis (${currentUsed}/${limit}). Klik Unlock untuk berlangganan paket berbayar.`,
    };
  }

  const nextUsed = currentUsed + 1;
  const remaining = pkg === 'FREE' ? Math.max(0, limit - nextUsed) : null;

  const nextState: EduvaiAppState = {
    ...state,
    quotaUsage: {
      ...state.quotaUsage,
      practiceUsed: nextUsed,
    },
    onboarding: {
      ...state.onboarding,
      firstPracticeDone: true,
    },
    questionProgress: {
      ...state.questionProgress,
      ...payload.questionProgressUpdates,
    },
    notifications: [
      {
        id: `n-prac-${Date.now()}`,
        title: `Latihan Selesai: ${payload.topicTitle}`,
        description: `${payload.subtestName} · Skor benar ${payload.correctCount}/${payload.totalQuestions}.${
          pkg === 'FREE'
            ? ` Sisa kuota latihan gratis: ${remaining} dari ${limit} sesi.`
            : ' Progres tersimpan otomatis.'
        }`,
        timeAgo: 'Baru saja',
        read: false,
        category: 'sistem',
        targetPage: 'question-bank',
      },
      ...state.notifications,
    ],
  };

  accounts[idx] = { ...accounts[idx], state: nextState };
  saveAccounts(accounts);

  return { ok: true, state: nextState };
}

export async function completeLocalDiagnostic(
  userId: string,
  result: DiagnosticResult
): Promise<{
  ok: boolean;
  state?: EduvaiAppState;
  code?: string;
}> {
  const accounts = await ensureSeedAccountsLoaded();
  const idx = accounts.findIndex((a) => a.id === userId);
  if (idx < 0) return { ok: false };

  const adminConfig = getLocalAdminConfig();
  const { state } = ensureActiveSubscriptionPeriod(accounts[idx].state, adminConfig);
  const pkg = state.student.activePackage ?? 'FREE';

  if (pkg === 'FREE') {
    return { ok: false, code: 'PREMIUM_REQUIRED' };
  }

  const nextState: EduvaiAppState = {
    ...state,
    quotaUsage: {
      ...state.quotaUsage,
      diagnosticUsed: Number(state.quotaUsage?.diagnosticUsed ?? 0) + 1,
    },
    onboarding: {
      ...state.onboarding,
      diagnosticCompleted: true,
      diagnosticReviewed: true,
    },
    diagnosticResult: result,
    notifications: [
      {
        id: `n-diag-${Date.now()}`,
        title: 'Hasil Diagnostic Test 20 Soal Selesai',
        description: `Skor estimasi awal: ${result.baselineScore}. Fokus utama: ${result.weakestSubtest}.`,
        timeAgo: 'Baru saja',
        read: false,
        category: 'ai',
        targetPage: 'study-plan',
      },
      ...state.notifications,
    ],
  };

  accounts[idx] = { ...accounts[idx], state: nextState };
  saveAccounts(accounts);

  return { ok: true, state: nextState };
}

export async function enrollLocalLiveClass(
  userId: string,
  classId: string
): Promise<EduvaiAppState | null> {
  const accounts = await ensureSeedAccountsLoaded();
  const idx = accounts.findIndex((a) => a.id === userId);
  if (idx < 0) return null;

  const adminConfig = getLocalAdminConfig();
  const { state } = ensureActiveSubscriptionPeriod(accounts[idx].state, adminConfig);
  const zoomLimits = getPackageZoomLimits(state.student.activePackage ?? 'FREE');
  if (zoomLimits.liveClass <= 0) return null;

  const used = Number(state.quotaUsage?.liveClassUsed ?? 0);
  if (used >= zoomLimits.liveClass) return null;

  const nextState: EduvaiAppState = {
    ...state,
    quotaUsage: {
      ...state.quotaUsage,
      liveClassUsed: used + 1,
    },
    liveClasses: state.liveClasses.map((c) =>
      c.id === classId ? { ...c, enrolled: true } : c
    ),
  };

  accounts[idx] = { ...accounts[idx], state: nextState };
  saveAccounts(accounts);

  return nextState;
}

export async function bookLocalMentoring(
  userId: string,
  booking: Omit<MentoringBooking, 'id' | 'status'>
): Promise<EduvaiAppState | null> {
  const accounts = await ensureSeedAccountsLoaded();
  const idx = accounts.findIndex((a) => a.id === userId);
  if (idx < 0) return null;

  const adminConfig = getLocalAdminConfig();
  const { state } = ensureActiveSubscriptionPeriod(accounts[idx].state, adminConfig);
  const zoomLimits = getPackageZoomLimits(state.student.activePackage ?? 'FREE');

  const isPersonal = booking.type === 'Personal Mentoring Zoom';
  const isGroup = booking.type === 'Group Mentoring Zoom';

  if (isGroup && zoomLimits.groupMentoring <= 0) return null;
  if (isPersonal && zoomLimits.personalMentoring <= 0) return null;

  const groupUsed = Number(state.quotaUsage?.groupMentoringUsed ?? 0);
  const personalUsed = Number(state.quotaUsage?.personalMentoringUsed ?? 0);

  if (isGroup && groupUsed >= zoomLimits.groupMentoring) return null;
  if (isPersonal && personalUsed >= zoomLimits.personalMentoring) return null;

  const newBooking: MentoringBooking = {
    ...booking,
    id: `mb-${Date.now()}`,
    status: 'Terjadwal',
  };

  const nextState: EduvaiAppState = {
    ...state,
    quotaUsage: {
      ...state.quotaUsage,
      groupMentoringUsed: isGroup ? groupUsed + 1 : groupUsed,
      personalMentoringUsed: isPersonal ? personalUsed + 1 : personalUsed,
    },
    mentoringBookings: [newBooking, ...state.mentoringBookings],
    notifications: [
      {
        id: `n-ment-${Date.now()}`,
        title: `${booking.type} Terjadwal`,
        description: `${booking.mentorName} · ${booking.dateLabel} ${booking.timeLabel}`,
        timeAgo: 'Baru saja',
        read: false,
        category: 'jadwal',
        targetPage: 'mentoring',
      },
      ...state.notifications,
    ],
  };

  accounts[idx] = { ...accounts[idx], state: nextState };
  saveAccounts(accounts);

  return nextState;
}

export async function updateLocalSubscription(
  userId: string,
  action: 'change' | 'renew',
  targetPackage?: PackageTier
): Promise<EduvaiAppState | null> {
  const accounts = await ensureSeedAccountsLoaded();
  const idx = accounts.findIndex((a) => a.id === userId);
  if (idx < 0) return null;

  const adminConfig = getLocalAdminConfig();
  const state = accounts[idx].state;
  const nextPkg: PackageTier =
    action === 'renew'
      ? state.student.activePackage
      : targetPackage ?? state.student.activePackage;

  const now = new Date();
  const ends = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const endsFormatted = ends.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const nextLimit = getPackageTryOutLimitValue(nextPkg, adminConfig);

  const nextState: EduvaiAppState = {
    ...state,
    student: {
      ...state.student,
      activePackage: nextPkg,
      packageExpiresAt: nextPkg === 'FREE' ? 'Akun Gratis Aktif' : endsFormatted,
      subscriptionStartedAt: now.toISOString(),
      subscriptionEndsAt: ends.toISOString(),
    },
    quotaUsage: {
      ...state.quotaUsage,
      tryOutUsed: 0,
      liveClassUsed: 0,
      groupMentoringUsed: 0,
      personalMentoringUsed: 0,
    },
    notifications: [
      {
        id: `n-sub-${Date.now()}`,
        title:
          action === 'renew'
            ? `Langganan EDUVAI ${nextPkg} Diperpanjang 30 Hari`
            : `Paket Aktif Diubah ke EDUVAI ${nextPkg}`,
        description: `Kuota Try Out periode 30 hari aktif: ${nextLimit} dari ${nextLimit} Try Out tersisa.`,
        timeAgo: 'Baru saja',
        read: false,
        category: 'sistem',
        targetPage: 'try-out-center',
      },
      ...state.notifications,
    ],
  };

  accounts[idx] = { ...accounts[idx], state: nextState };
  saveAccounts(accounts);

  return nextState;
}
