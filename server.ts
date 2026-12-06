import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const nodeRequire = createRequire(import.meta.url);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const isVercelRuntime = Boolean(
  process.env.VERCEL || process.env.VERCEL_ENV || process.env.AWS_LAMBDA_FUNCTION_NAME
);

app.set('trust proxy', true);
app.use(express.json({ limit: '4mb' }));

interface UserRecord {
  id: string;
  phone: string | null;
  email: string | null;
  password_hash: string;
  role: 'student' | 'admin';
  name: string;
  phone_verified: number;
  is_active: number;
  created_at: string;
}

interface OtpRecord {
  phone: string;
  code_hash: string;
  expires_at: string;
  attempts: number;
  last_sent_at: string;
  verified_at: string | null;
}

type PersistenceMode = 'redis-kv' | 'sqlite' | 'ephemeral-tmp';

const DEFAULT_ADMIN_CONFIG = {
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

type AdminConfigShape = typeof DEFAULT_ADMIN_CONFIG;

function normalizeIndonesianPhone(raw: string): string {
  const cleaned = String(raw ?? '')
    .trim()
    .replace(/[\s\-().]/g, '');
  if (cleaned.startsWith('+62')) {
    return '0' + cleaned.slice(3);
  }
  if (cleaned.startsWith('62')) {
    return '0' + cleaned.slice(2);
  }
  return cleaned;
}

function isValidIndonesianPhone(raw: string): boolean {
  const normalized = normalizeIndonesianPhone(raw);
  return /^08[1-9][0-9]{7,11}$/.test(normalized);
}

function toE164IndonesianPhone(raw: string): string {
  const normalized = normalizeIndonesianPhone(raw);
  return normalized.startsWith('0') ? `+62${normalized.slice(1)}` : `+${normalized}`;
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, key] = stored.split(':');
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(key, 'hex'), Buffer.from(derived, 'hex'));
}

function hashSessionToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function buildSeedState(params: {
  id: string;
  role: 'student' | 'admin';
  name: string;
  phone: string;
  phoneVerified?: boolean;
  email?: string;
  school: string;
  targetPtn: string;
  targetMajor: string;
  activePackage: 'FREE' | 'LITE' | 'GROW' | 'INTENSIVE';
  populated?: boolean;
}) {
  const initials = params.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase() ?? '')
    .join('');

  const now = new Date();
  const ends = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const endsFormatted = ends.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return {
    student: {
      id: params.id,
      role: params.role,
      name: params.name,
      phone: normalizeIndonesianPhone(params.phone),
      phoneVerified: Boolean(params.phoneVerified),
      email: params.email ?? '',
      school: params.school,
      targetPtn: params.targetPtn,
      targetMajor: params.targetMajor,
      targetScore: 720,
      activePackage: params.activePackage,
      packageExpiresAt:
        params.activePackage === 'FREE' ? 'Akun Gratis Aktif' : endsFormatted,
      subscriptionStartedAt: now.toISOString(),
      subscriptionEndsAt: ends.toISOString(),
      avatarInitials: initials || 'ED',
      profileCompleted: true,
    },
    onboarding: {
      profileCompleted: true,
      diagnosticCompleted: Boolean(params.populated),
      diagnosticReviewed: Boolean(params.populated),
      studyPlanCreated: Boolean(params.populated),
      firstPracticeDone: Boolean(params.populated),
    },
    quotaUsage: {
      aiUsed: params.populated ? 4 : 0,
      practiceUsed: params.populated ? 3 : 0,
      tryOutUsed: params.populated ? 2 : 0,
      diagnosticUsed: params.populated ? 1 : 0,
      liveClassUsed: params.populated ? 1 : 0,
      groupMentoringUsed: params.populated ? 1 : 0,
      personalMentoringUsed: 0,
    },
    tryOutAttempts: params.populated
      ? [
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
        ]
      : [],
    activeTryOutAutosave: null,
    activeResultId: params.populated ? 'attempt-seed-2' : null,
    studyTasks: params.populated
      ? [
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
        ]
      : [],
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
        enrolled: Boolean(params.populated),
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
        dateLabel: 'Video Rekaman Gratis',
        timeLabel: 'Durasi 45 Menit',
        status: 'recorded',
        enrolled: true,
        summary:
          'Rekaman mentoring pengenalan pola silogisme ponens, tollens, dan evaluasi argumen induktif UTBK.',
      },
    ],
    mentoringBookings: [
      {
        id: 'mb-rec-1',
        type: 'Video Rekaman',
        mentorName: 'Kak Rafi Pratama',
        mentorCampus: 'Kedokteran UI',
        dateLabel: 'Tersedia Kapan Saja',
        timeLabel: '35 Menit · Akses Gratis',
        topic: 'Strategi Pemetaan 7 Subtes UTBK-SNBT 2026 & Manajemen Waktu 195 Menit',
        status: 'Tersedia',
      },
      ...(params.populated
        ? [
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
          ]
        : []),
    ],
    questionProgress: params.populated
      ? {
          'pk-1': { selected: 'C', isCorrect: true, bookmarked: false },
          'pu-ded-1': { selected: 'B', isCorrect: true, bookmarked: true },
        }
      : {},
    aiSessions: [
      {
        id: `ai-init-${params.id}`,
        title: 'Konsultasi Belajar UTBK',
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
    diagnosticResult: params.populated
      ? {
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
        }
      : null,
    notifications: [
      {
        id: `n-1-${params.id}`,
        title: params.populated
          ? 'Live Class Penalaran Matematika dimulai pukul 10.00 WIB'
          : `Selamat datang di EDUVAI, ${params.name}!`,
        description: params.populated
          ? 'Kak Nadia Larasati siap membahas strategi peluang dan optimasi kuadrat.'
          : params.activePackage === 'FREE'
          ? 'Mulai belajar gratis dengan Bank Soal 7 Subtes, AI Tutor, Try Out, dan Video Mentoring Rekaman.'
          : 'Lengkapi checklist onboarding dan kerjakan Diagnostic Test 20 soal pertamamu.',
        timeAgo: 'Baru saja',
        read: false,
        category: params.populated ? 'jadwal' : 'sistem',
        targetPage: params.populated
          ? 'live-class'
          : params.activePackage === 'FREE'
          ? 'question-bank'
          : 'diagnostic-test',
      },
    ],
    monthlyTrend: params.populated
      ? [
          { month: 'Sep', score: 678 },
          { month: 'Okt', score: 696 },
          { month: 'Nov', score: 718 },
          { month: 'Des', score: 736 },
        ]
      : [],
    settings: {
      studyReminder: true,
      tryoutTimerSound: true,
      emailDigest: true,
      dailyTargetMinutes: 90,
    },
  };
}

const DEMO_SEEDS = [
  {
    id: 'user-free-demo',
    phone: '081100001111',
    email: 'free@eduvai.id',
    password: 'eduvai2026',
    role: 'student' as const,
    name: 'Bima Pratama',
    school: 'SMAN 5 Surabaya',
    targetPtn: 'Universitas Airlangga (UNAIR)',
    targetMajor: 'Sistem Informasi',
    activePackage: 'FREE' as const,
    phoneVerified: true,
    populated: false,
  },
  {
    id: 'user-grow-demo',
    phone: '081200002222',
    email: 'amanda@eduvai.id',
    password: 'eduvai2026',
    role: 'student' as const,
    name: 'Amanda Putri',
    school: 'SMAN 3 Bandung',
    targetPtn: 'Institut Teknologi Bandung (ITB)',
    targetMajor: 'Teknik Informatika (STEI-K)',
    activePackage: 'GROW' as const,
    phoneVerified: true,
    populated: true,
  },
  {
    id: 'user-admin-demo',
    phone: '081300003333',
    email: 'admin@eduvai.id',
    password: 'admin2026',
    role: 'admin' as const,
    name: 'Admin EDUVAI',
    school: 'Tim Akademik EDUVAI',
    targetPtn: 'Pengelola Platform UTBK',
    targetMajor: 'Administrasi Kuota & Kurikulum',
    activePackage: 'INTENSIVE' as const,
    phoneVerified: true,
    populated: true,
  },
];

interface EduvaiStore {
  mode: PersistenceMode;
  init: () => Promise<void>;
  getUserByPhone: (phone: string) => Promise<UserRecord | null>;
  getUserByEmail: (email: string) => Promise<UserRecord | null>;
  getUserById: (id: string) => Promise<UserRecord | null>;
  listAllUsersWithStates: () => Promise<Array<{ user: UserRecord; state: any }>>;
  createUserWithState: (user: UserRecord, state: any) => Promise<void>;
  getUserState: (userId: string) => Promise<any | null>;
  saveUserState: (userId: string, state: any) => Promise<void>;
  createSession: (rawToken: string, userId: string) => Promise<void>;
  getSessionUserId: (rawToken: string) => Promise<string | null>;
  deleteSession: (rawToken: string) => Promise<void>;
  getOtp: (phone: string) => Promise<OtpRecord | null>;
  upsertOtp: (record: OtpRecord) => Promise<void>;
  incrementOtpAttempts: (phone: string) => Promise<void>;
  markOtpVerified: (phone: string, verifiedAt: string) => Promise<void>;
  deleteOtp: (phone: string) => Promise<void>;
  getAdminConfig: () => Promise<AdminConfigShape>;
  saveAdminConfig: (config: AdminConfigShape) => Promise<void>;
}

function getRedisCredentials(): { url: string; token: string } | null {
  const url = String(
    process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL ?? ''
  ).trim();
  const token = String(
    process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN ?? ''
  ).trim();
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ''), token };
}

function createRedisKvStore(creds: { url: string; token: string }): EduvaiStore {
  const execCmd = async <T = any>(cmd: (string | number)[]): Promise<T> => {
    const res = await fetch(creds.url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${creds.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(cmd),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) {
      throw new Error(`Redis REST HTTP ${res.status}`);
    }
    const payload = (await res.json()) as { result?: T; error?: string };
    if (payload.error) {
      throw new Error(payload.error);
    }
    return payload.result as T;
  };

  const execPipeline = async (cmds: (string | number)[][]): Promise<any[]> => {
    const res = await fetch(`${creds.url}/pipeline`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${creds.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(cmds),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) {
      throw new Error(`Redis Pipeline HTTP ${res.status}`);
    }
    const results = (await res.json()) as Array<{ result?: any; error?: string }>;
    return results.map((item) => {
      if (item?.error) throw new Error(item.error);
      return item?.result;
    });
  };

  const KEY_USER = (id: string) => `eduvai:user:id:${id}`;
  const KEY_PHONE = (phone: string) => `eduvai:user:phone:${phone}`;
  const KEY_EMAIL = (email: string) => `eduvai:user:email:${email.toLowerCase()}`;
  const KEY_USERS_SET = 'eduvai:users:all';
  const KEY_STATE = (id: string) => `eduvai:state:${id}`;
  const KEY_SESSION = (hash: string) => `eduvai:session:${hash}`;
  const KEY_OTP = (phone: string) => `eduvai:otp:${phone}`;
  const KEY_CONFIG = 'eduvai:config:quotas';

  const getUserById = async (id: string): Promise<UserRecord | null> => {
    const raw = await execCmd<string | null>(['GET', KEY_USER(id)]);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as UserRecord;
    } catch {
      return null;
    }
  };

  const store: EduvaiStore = {
    mode: 'redis-kv',
    async init() {
      const existingConfig = await execCmd<string | null>(['GET', KEY_CONFIG]);
      if (!existingConfig) {
        await execCmd(['SET', KEY_CONFIG, JSON.stringify(DEFAULT_ADMIN_CONFIG)]);
      }

      for (const s of DEMO_SEEDS) {
        const existingId = await execCmd<string | null>(['GET', KEY_PHONE(s.phone)]);
        const existingById = existingId ? null : await getUserById(s.id);
        if (!existingId && !existingById) {
          const now = new Date().toISOString();
          const user: UserRecord = {
            id: s.id,
            phone: s.phone,
            email: s.email,
            password_hash: hashPassword(s.password),
            role: s.role,
            name: s.name,
            phone_verified: s.phoneVerified ? 1 : 0,
            is_active: 1,
            created_at: now,
          };
          const state = buildSeedState(s);
          await execPipeline([
            ['SET', KEY_USER(user.id), JSON.stringify(user)],
            ['SET', KEY_PHONE(s.phone), user.id],
            ['SET', KEY_EMAIL(s.email), user.id],
            ['SADD', KEY_USERS_SET, user.id],
            ['SET', KEY_STATE(user.id), JSON.stringify(state)],
          ]);
        }
      }
    },
    async getUserByPhone(phone) {
      const uid = await execCmd<string | null>(['GET', KEY_PHONE(phone)]);
      if (!uid) return null;
      return getUserById(uid);
    },
    async getUserByEmail(email) {
      const uid = await execCmd<string | null>(['GET', KEY_EMAIL(email)]);
      if (!uid) return null;
      return getUserById(uid);
    },
    getUserById,
    async listAllUsersWithStates() {
      const ids = (await execCmd<string[]>(['SMEMBERS', KEY_USERS_SET])) ?? [];
      if (ids.length === 0) return [];
      const usersRaw = await execCmd<(string | null)[]>([
        'MGET',
        ...ids.map((id) => KEY_USER(id)),
      ]);
      const statesRaw = await execCmd<(string | null)[]>([
        'MGET',
        ...ids.map((id) => KEY_STATE(id)),
      ]);
      const items: Array<{ user: UserRecord; state: any }> = [];
      for (let i = 0; i < ids.length; i++) {
        const uRaw = usersRaw[i];
        if (!uRaw) continue;
        try {
          const user = JSON.parse(uRaw) as UserRecord;
          const state = statesRaw[i] ? JSON.parse(statesRaw[i]!) : null;
          items.push({ user, state });
        } catch {
          // Ignore malformed entry
        }
      }
      items.sort((a, b) => b.user.created_at.localeCompare(a.user.created_at));
      return items;
    },
    async createUserWithState(user, state) {
      if (user.phone) {
        const claimed = await execCmd<number>(['SETNX', KEY_PHONE(user.phone), user.id]);
        if (claimed !== 1) {
          throw new Error('PHONE_EXISTS');
        }
      }
      const cmds: (string | number)[][] = [
        ['SET', KEY_USER(user.id), JSON.stringify(user)],
        ['SADD', KEY_USERS_SET, user.id],
        ['SET', KEY_STATE(user.id), JSON.stringify(state)],
      ];
      if (user.email) {
        cmds.push(['SET', KEY_EMAIL(user.email), user.id]);
      }
      await execPipeline(cmds);
    },
    async getUserState(userId) {
      const raw = await execCmd<string | null>(['GET', KEY_STATE(userId)]);
      if (!raw) return null;
      try {
        return JSON.parse(raw);
      } catch {
        return null;
      }
    },
    async saveUserState(userId, state) {
      await execCmd(['SET', KEY_STATE(userId), JSON.stringify(state)]);
    },
    async createSession(rawToken, userId) {
      const hash = hashSessionToken(rawToken);
      await execCmd(['SET', KEY_SESSION(hash), userId, 'EX', 60 * 60 * 24 * 30]);
    },
    async getSessionUserId(rawToken) {
      const hash = hashSessionToken(rawToken);
      const uid = await execCmd<string | null>(['GET', KEY_SESSION(hash)]);
      return uid ?? null;
    },
    async deleteSession(rawToken) {
      const hash = hashSessionToken(rawToken);
      await execCmd(['DEL', KEY_SESSION(hash)]);
    },
    async getOtp(phone) {
      const raw = await execCmd<string | null>(['GET', KEY_OTP(phone)]);
      if (!raw) return null;
      try {
        return JSON.parse(raw) as OtpRecord;
      } catch {
        return null;
      }
    },
    async upsertOtp(record) {
      await execCmd(['SET', KEY_OTP(record.phone), JSON.stringify(record), 'EX', 600]);
    },
    async incrementOtpAttempts(phone) {
      const existing = await store.getOtp(phone);
      if (!existing) return;
      existing.attempts += 1;
      await execCmd(['SET', KEY_OTP(phone), JSON.stringify(existing), 'EX', 600]);
    },
    async markOtpVerified(phone, verifiedAt) {
      const existing = await store.getOtp(phone);
      if (!existing) return;
      existing.verified_at = verifiedAt;
      await execCmd(['SET', KEY_OTP(phone), JSON.stringify(existing), 'EX', 600]);
    },
    async deleteOtp(phone) {
      await execCmd(['DEL', KEY_OTP(phone)]);
    },
    async getAdminConfig() {
      const raw = await execCmd<string | null>(['GET', KEY_CONFIG]);
      if (!raw) return { ...DEFAULT_ADMIN_CONFIG };
      try {
        return { ...DEFAULT_ADMIN_CONFIG, ...JSON.parse(raw) };
      } catch {
        return { ...DEFAULT_ADMIN_CONFIG };
      }
    },
    async saveAdminConfig(config) {
      await execCmd(['SET', KEY_CONFIG, JSON.stringify(config)]);
    },
  };

  return store;
}

function tryLoadSqliteModule(): { DatabaseSync: any } | null {
  try {
    const modName = ['node', 'sqlite'].join(':');
    const mod = nodeRequire(modName);
    if (mod && typeof mod.DatabaseSync === 'function') {
      return mod;
    }
    return null;
  } catch {
    return null;
  }
}

function createSqliteStore(DatabaseSyncCtor: any): EduvaiStore {
  let db: any = null;

  const getConfigSync = (): AdminConfigShape => {
    const row = db
      .prepare('SELECT value_json FROM admin_config WHERE key = ?')
      .get('quotas') as { value_json?: string } | undefined;
    if (!row?.value_json) {
      db.prepare('INSERT OR REPLACE INTO admin_config (key, value_json) VALUES (?, ?)').run(
        'quotas',
        JSON.stringify(DEFAULT_ADMIN_CONFIG)
      );
      return { ...DEFAULT_ADMIN_CONFIG };
    }
    try {
      return { ...DEFAULT_ADMIN_CONFIG, ...JSON.parse(row.value_json) };
    } catch {
      return { ...DEFAULT_ADMIN_CONFIG };
    }
  };

  return {
    mode: 'sqlite',
    async init() {
      const dataDir = path.resolve(__dirname, 'data');
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      const dbPath = path.join(dataDir, 'eduvai.db');
      db = new DatabaseSyncCtor(dbPath);

      db.exec(`
        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          phone TEXT UNIQUE,
          email TEXT UNIQUE,
          password_hash TEXT NOT NULL,
          role TEXT NOT NULL DEFAULT 'student',
          name TEXT NOT NULL,
          phone_verified INTEGER NOT NULL DEFAULT 0,
          is_active INTEGER NOT NULL DEFAULT 1,
          created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS otp_verifications (
          phone TEXT PRIMARY KEY,
          code_hash TEXT NOT NULL,
          expires_at TEXT NOT NULL,
          attempts INTEGER NOT NULL DEFAULT 0,
          last_sent_at TEXT NOT NULL,
          verified_at TEXT
        );

        CREATE TABLE IF NOT EXISTS sessions (
          token TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          created_at TEXT NOT NULL,
          FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS user_states (
          user_id TEXT PRIMARY KEY,
          state_json TEXT NOT NULL,
          updated_at TEXT NOT NULL,
          FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS admin_config (
          key TEXT PRIMARY KEY,
          value_json TEXT NOT NULL
        );
      `);

      // Migrate users table if needed
      const columns = db.prepare('PRAGMA table_info(users)').all() as { name: string }[];
      const hasPhone = columns.some((c) => c.name === 'phone');
      const hasPhoneVerified = columns.some((c) => c.name === 'phone_verified');
      const hasIsActive = columns.some((c) => c.name === 'is_active');
      if (!hasPhone || !hasPhoneVerified || !hasIsActive) {
        db.exec('PRAGMA foreign_keys = OFF;');
        db.exec('BEGIN IMMEDIATE;');
        try {
          db.exec(`
            CREATE TABLE users_v2 (
              id TEXT PRIMARY KEY,
              phone TEXT UNIQUE,
              email TEXT UNIQUE,
              password_hash TEXT NOT NULL,
              role TEXT NOT NULL DEFAULT 'student',
              name TEXT NOT NULL,
              phone_verified INTEGER NOT NULL DEFAULT 0,
              is_active INTEGER NOT NULL DEFAULT 1,
              created_at TEXT NOT NULL
            );

            INSERT INTO users_v2 (id, phone, email, password_hash, role, name, phone_verified, is_active, created_at)
            SELECT id, NULL, email, password_hash, role, name, 0, 1, created_at FROM users;

            DROP TABLE users;
            ALTER TABLE users_v2 RENAME TO users;
          `);
          db.exec('COMMIT;');
        } catch (err) {
          db.exec('ROLLBACK;');
          db.exec('PRAGMA foreign_keys = ON;');
          throw err;
        }
      }
      db.exec('PRAGMA foreign_keys = ON;');

      // Ensure freeTryOutLimit = 2 migration
      const migrated = db
        .prepare('SELECT value_json FROM admin_config WHERE key = ?')
        .get('migration_free_tryout_2') as { value_json?: string } | undefined;
      if (!migrated?.value_json) {
        const currentCfg = getConfigSync();
        const updated = { ...DEFAULT_ADMIN_CONFIG, ...currentCfg, freeTryOutLimit: 2 };
        db.prepare('INSERT OR REPLACE INTO admin_config (key, value_json) VALUES (?, ?)').run(
          'quotas',
          JSON.stringify(updated)
        );
        db.prepare('INSERT OR REPLACE INTO admin_config (key, value_json) VALUES (?, ?)').run(
          'migration_free_tryout_2',
          JSON.stringify({ doneAt: new Date().toISOString(), freeTryOutLimit: 2 })
        );
      }

      // Seed demo users
      const insertUser = db.prepare(
        'INSERT OR IGNORE INTO users (id, phone, email, password_hash, role, name, phone_verified, is_active, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)'
      );
      const insertState = db.prepare(
        'INSERT OR IGNORE INTO user_states (user_id, state_json, updated_at) VALUES (?, ?, ?)'
      );

      for (const s of DEMO_SEEDS) {
        const existing = db
          .prepare('SELECT id, phone FROM users WHERE id = ? OR phone = ? OR email = ?')
          .get(s.id, s.phone, s.email) as { id: string; phone: string | null } | undefined;

        if (!existing) {
          const now = new Date().toISOString();
          insertUser.run(
            s.id,
            s.phone,
            s.email,
            hashPassword(s.password),
            s.role,
            s.name,
            s.phoneVerified ? 1 : 0,
            now
          );
          insertState.run(s.id, JSON.stringify(buildSeedState(s)), now);
        } else if (!existing.phone) {
          db.prepare('UPDATE users SET phone = ?, phone_verified = 1 WHERE id = ?').run(
            s.phone,
            existing.id
          );
          const stateRow = db
            .prepare('SELECT state_json FROM user_states WHERE user_id = ?')
            .get(existing.id) as { state_json?: string } | undefined;
          if (stateRow?.state_json) {
            try {
              const parsed = JSON.parse(stateRow.state_json);
              if (parsed?.student) {
                parsed.student.phone = s.phone;
                parsed.student.phoneVerified = true;
                db.prepare('UPDATE user_states SET state_json = ? WHERE user_id = ?').run(
                  JSON.stringify(parsed),
                  existing.id
                );
              }
            } catch {
              // ignore
            }
          }
        }
      }
    },
    async getUserByPhone(phone) {
      const row = db
        .prepare(
          'SELECT id, phone, email, password_hash, role, name, phone_verified, is_active, created_at FROM users WHERE phone = ?'
        )
        .get(phone) as UserRecord | undefined;
      return row ?? null;
    },
    async getUserByEmail(email) {
      const row = db
        .prepare(
          'SELECT id, phone, email, password_hash, role, name, phone_verified, is_active, created_at FROM users WHERE email = ?'
        )
        .get(email.toLowerCase()) as UserRecord | undefined;
      return row ?? null;
    },
    async getUserById(id) {
      const row = db
        .prepare(
          'SELECT id, phone, email, password_hash, role, name, phone_verified, is_active, created_at FROM users WHERE id = ?'
        )
        .get(id) as UserRecord | undefined;
      return row ?? null;
    },
    async listAllUsersWithStates() {
      const rows = db
        .prepare(
          `SELECT u.id, u.phone, u.phone_verified, u.email, u.password_hash, u.role, u.name, u.is_active, u.created_at, s.state_json
           FROM users u
           LEFT JOIN user_states s ON s.user_id = u.id
           ORDER BY u.created_at DESC`
        )
        .all() as (UserRecord & { state_json?: string })[];
      return rows.map((r) => ({
        user: {
          id: r.id,
          phone: r.phone,
          email: r.email,
          password_hash: r.password_hash,
          role: r.role,
          name: r.name,
          phone_verified: r.phone_verified,
          is_active: r.is_active,
          created_at: r.created_at,
        },
        state: r.state_json ? JSON.parse(r.state_json) : null,
      }));
    },
    async createUserWithState(user, state) {
      db.exec('BEGIN IMMEDIATE;');
      try {
        db.prepare(
          'INSERT INTO users (id, phone, email, password_hash, role, name, phone_verified, is_active, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
        ).run(
          user.id,
          user.phone,
          user.email,
          user.password_hash,
          user.role,
          user.name,
          user.phone_verified,
          user.is_active,
          user.created_at
        );
        db.prepare(
          'INSERT INTO user_states (user_id, state_json, updated_at) VALUES (?, ?, ?)'
        ).run(user.id, JSON.stringify(state), user.created_at);
        db.exec('COMMIT;');
      } catch (err) {
        db.exec('ROLLBACK;');
        throw err;
      }
    },
    async getUserState(userId) {
      const row = db
        .prepare('SELECT state_json FROM user_states WHERE user_id = ?')
        .get(userId) as { state_json?: string } | undefined;
      return row?.state_json ? JSON.parse(row.state_json) : null;
    },
    async saveUserState(userId, state) {
      db.prepare(
        'INSERT OR REPLACE INTO user_states (user_id, state_json, updated_at) VALUES (?, ?, ?)'
      ).run(userId, JSON.stringify(state), new Date().toISOString());
    },
    async createSession(rawToken, userId) {
      const hash = hashSessionToken(rawToken);
      db.prepare('INSERT INTO sessions (token, user_id, created_at) VALUES (?, ?, ?)').run(
        hash,
        userId,
        new Date().toISOString()
      );
    },
    async getSessionUserId(rawToken) {
      const hash = hashSessionToken(rawToken);
      const row = db
        .prepare('SELECT user_id FROM sessions WHERE token = ? OR token = ?')
        .get(hash, rawToken) as { user_id?: string } | undefined;
      return row?.user_id ?? null;
    },
    async deleteSession(rawToken) {
      const hash = hashSessionToken(rawToken);
      db.prepare('DELETE FROM sessions WHERE token = ? OR token = ?').run(hash, rawToken);
    },
    async getOtp(phone) {
      const row = db
        .prepare(
          'SELECT phone, code_hash, expires_at, attempts, last_sent_at, verified_at FROM otp_verifications WHERE phone = ?'
        )
        .get(phone) as OtpRecord | undefined;
      return row ?? null;
    },
    async upsertOtp(record) {
      db.prepare(
        `INSERT OR REPLACE INTO otp_verifications
         (phone, code_hash, expires_at, attempts, last_sent_at, verified_at)
         VALUES (?, ?, ?, ?, ?, ?)`
      ).run(
        record.phone,
        record.code_hash,
        record.expires_at,
        record.attempts,
        record.last_sent_at,
        record.verified_at
      );
    },
    async incrementOtpAttempts(phone) {
      db.prepare('UPDATE otp_verifications SET attempts = attempts + 1 WHERE phone = ?').run(
        phone
      );
    },
    async markOtpVerified(phone, verifiedAt) {
      db.prepare('UPDATE otp_verifications SET verified_at = ? WHERE phone = ?').run(
        verifiedAt,
        phone
      );
    },
    async deleteOtp(phone) {
      db.prepare('DELETE FROM otp_verifications WHERE phone = ?').run(phone);
    },
    async getAdminConfig() {
      return getConfigSync();
    },
    async saveAdminConfig(config) {
      db.prepare('INSERT OR REPLACE INTO admin_config (key, value_json) VALUES (?, ?)').run(
        'quotas',
        JSON.stringify(config)
      );
    },
  };
}

function createJsonFileStore(): EduvaiStore {
  const baseDir = isVercelRuntime
    ? path.join('/tmp', 'eduvai-data')
    : path.resolve(__dirname, 'data');
  const filePath = path.join(baseDir, 'eduvai-store.json');

  interface StoreSnapshot {
    users: Record<string, UserRecord>;
    states: Record<string, any>;
    sessions: Record<string, { userId: string; createdAt: string }>;
    otps: Record<string, OtpRecord>;
    adminConfig: AdminConfigShape;
  }

  let cache: StoreSnapshot | null = null;

  const ensureLoaded = (): StoreSnapshot => {
    if (cache) return cache;
    try {
      if (fs.existsSync(filePath)) {
        const raw = fs.readFileSync(filePath, 'utf8');
        const parsed = JSON.parse(raw) as Partial<StoreSnapshot>;
        cache = {
          users: parsed.users ?? {},
          states: parsed.states ?? {},
          sessions: parsed.sessions ?? {},
          otps: parsed.otps ?? {},
          adminConfig: { ...DEFAULT_ADMIN_CONFIG, ...(parsed.adminConfig ?? {}) },
        };
        return cache;
      }
    } catch {
      // Rebuild fresh snapshot if corrupted
    }
    cache = {
      users: {},
      states: {},
      sessions: {},
      otps: {},
      adminConfig: { ...DEFAULT_ADMIN_CONFIG },
    };
    return cache;
  };

  const flush = () => {
    if (!cache) return;
    try {
      if (!fs.existsSync(baseDir)) {
        fs.mkdirSync(baseDir, { recursive: true });
      }
      const tmpFile = `${filePath}.${process.pid}.tmp`;
      fs.writeFileSync(tmpFile, JSON.stringify(cache), 'utf8');
      fs.renameSync(tmpFile, filePath);
    } catch {
      // Ignore write failure in strictly read-only environments; memory cache stays active
    }
  };

  return {
    mode: 'ephemeral-tmp',
    async init() {
      const snap = ensureLoaded();
      let dirty = false;
      for (const s of DEMO_SEEDS) {
        const already = Object.values(snap.users).find(
          (u) => u.id === s.id || u.phone === s.phone || u.email === s.email
        );
        if (!already) {
          const now = new Date().toISOString();
          snap.users[s.id] = {
            id: s.id,
            phone: s.phone,
            email: s.email,
            password_hash: hashPassword(s.password),
            role: s.role,
            name: s.name,
            phone_verified: s.phoneVerified ? 1 : 0,
            is_active: 1,
            created_at: now,
          };
          snap.states[s.id] = buildSeedState(s);
          dirty = true;
        }
      }
      if (dirty || !fs.existsSync(filePath)) {
        flush();
      }
    },
    async getUserByPhone(phone) {
      const snap = ensureLoaded();
      return Object.values(snap.users).find((u) => u.phone === phone) ?? null;
    },
    async getUserByEmail(email) {
      const snap = ensureLoaded();
      const target = email.toLowerCase();
      return (
        Object.values(snap.users).find((u) => u.email?.toLowerCase() === target) ?? null
      );
    },
    async getUserById(id) {
      const snap = ensureLoaded();
      return snap.users[id] ?? null;
    },
    async listAllUsersWithStates() {
      const snap = ensureLoaded();
      return Object.values(snap.users)
        .sort((a, b) => b.created_at.localeCompare(a.created_at))
        .map((user) => ({
          user,
          state: snap.states[user.id] ?? null,
        }));
    },
    async createUserWithState(user, state) {
      const snap = ensureLoaded();
      if (user.phone && Object.values(snap.users).some((u) => u.phone === user.phone)) {
        throw new Error('PHONE_EXISTS');
      }
      snap.users[user.id] = user;
      snap.states[user.id] = state;
      flush();
    },
    async getUserState(userId) {
      const snap = ensureLoaded();
      return snap.states[userId] ?? null;
    },
    async saveUserState(userId, state) {
      const snap = ensureLoaded();
      snap.states[userId] = state;
      flush();
    },
    async createSession(rawToken, userId) {
      const snap = ensureLoaded();
      snap.sessions[hashSessionToken(rawToken)] = {
        userId,
        createdAt: new Date().toISOString(),
      };
      flush();
    },
    async getSessionUserId(rawToken) {
      const snap = ensureLoaded();
      return snap.sessions[hashSessionToken(rawToken)]?.userId ?? null;
    },
    async deleteSession(rawToken) {
      const snap = ensureLoaded();
      delete snap.sessions[hashSessionToken(rawToken)];
      flush();
    },
    async getOtp(phone) {
      const snap = ensureLoaded();
      return snap.otps[phone] ?? null;
    },
    async upsertOtp(record) {
      const snap = ensureLoaded();
      snap.otps[record.phone] = record;
      flush();
    },
    async incrementOtpAttempts(phone) {
      const snap = ensureLoaded();
      if (snap.otps[phone]) {
        snap.otps[phone].attempts += 1;
        flush();
      }
    },
    async markOtpVerified(phone, verifiedAt) {
      const snap = ensureLoaded();
      if (snap.otps[phone]) {
        snap.otps[phone].verified_at = verifiedAt;
        flush();
      }
    },
    async deleteOtp(phone) {
      const snap = ensureLoaded();
      delete snap.otps[phone];
      flush();
    },
    async getAdminConfig() {
      const snap = ensureLoaded();
      return { ...DEFAULT_ADMIN_CONFIG, ...snap.adminConfig };
    },
    async saveAdminConfig(config) {
      const snap = ensureLoaded();
      snap.adminConfig = { ...DEFAULT_ADMIN_CONFIG, ...config };
      flush();
    },
  };
}

function createStore(): EduvaiStore {
  const redisCreds = getRedisCredentials();
  if (redisCreds) {
    return createRedisKvStore(redisCreds);
  }
  if (!isVercelRuntime) {
    const sqliteMod = tryLoadSqliteModule();
    if (sqliteMod) {
      return createSqliteStore(sqliteMod.DatabaseSync);
    }
  }
  return createJsonFileStore();
}

const store = createStore();
let initPromise: Promise<void> | null = null;

async function ensureStoreReady(): Promise<void> {
  if (!initPromise) {
    initPromise = store.init().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

// Initialize store lazily before any /api/* request
app.use('/api', async (_req, res, next) => {
  try {
    await ensureStoreReady();
    next();
  } catch (err) {
    console.error('Store initialization error:', err);
    res.status(500).json({ error: 'Database layanan sedang menyiapkan koneksi. Coba lagi sebentar.' });
  }
});

function isPrivateOrLoopbackHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '::1' ||
    host === '0.0.0.0' ||
    host.endsWith('.local')
  ) {
    return true;
  }
  const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const [, a, b] = ipv4Match.map(Number);
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
  }
  return false;
}

function getSmsOtpProviderConfig(): {
  configured: boolean;
  provider: 'twilio' | 'fonnte' | 'webhook' | null;
} {
  const provider = String(process.env.SMS_OTP_PROVIDER ?? '')
    .trim()
    .toLowerCase();

  if (provider === 'twilio') {
    const sid = String(process.env.TWILIO_ACCOUNT_SID ?? '').trim();
    const token = String(process.env.TWILIO_AUTH_TOKEN ?? '').trim();
    const from = String(process.env.TWILIO_PHONE_NUMBER ?? '').trim();
    if (sid && token && from) {
      return { configured: true, provider: 'twilio' };
    }
  }

  if (provider === 'fonnte') {
    const key = String(process.env.FONNTE_API_KEY ?? '').trim();
    if (key) {
      return { configured: true, provider: 'fonnte' };
    }
  }

  if (provider === 'webhook') {
    const rawUrl = String(process.env.SMS_WEBHOOK_URL ?? '').trim();
    if (rawUrl) {
      try {
        const parsed = new URL(rawUrl);
        if (
          (parsed.protocol === 'https:' || parsed.protocol === 'http:') &&
          !isPrivateOrLoopbackHost(parsed.hostname)
        ) {
          return { configured: true, provider: 'webhook' };
        }
      } catch {
        // Invalid URL -> treat as unconfigured
      }
    }
  }

  return { configured: false, provider: null };
}

async function sendSmsOtpMessage(
  normalizedPhone: string,
  otpCode: string
): Promise<{ sent: boolean; error?: string }> {
  const cfg = getSmsOtpProviderConfig();
  if (!cfg.configured || !cfg.provider) {
    return { sent: false, error: 'OTP_NOT_CONFIGURED' };
  }

  const messageText = `Kode OTP EDUVAI Anda: ${otpCode}. Berlaku selama 5 menit. Jangan bagikan kode ini kepada siapa pun.`;

  if (cfg.provider === 'twilio') {
    const sid = process.env.TWILIO_ACCOUNT_SID!.trim();
    const token = process.env.TWILIO_AUTH_TOKEN!.trim();
    const from = process.env.TWILIO_PHONE_NUMBER!.trim();
    const to = toE164IndonesianPhone(normalizedPhone);
    const body = new URLSearchParams({ To: to, From: from, Body: messageText });
    const auth = Buffer.from(`${sid}:${token}`).toString('base64');
    const resp = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(sid)}/Messages.json`,
      {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: body.toString(),
        signal: AbortSignal.timeout(10000),
      }
    );
    if (!resp.ok) {
      return { sent: false, error: `Gateway SMS merespons status ${resp.status}.` };
    }
    return { sent: true };
  }

  if (cfg.provider === 'fonnte') {
    const key = process.env.FONNTE_API_KEY!.trim();
    const form = new URLSearchParams({
      target: normalizedPhone,
      message: messageText,
    });
    const resp = await fetch('https://api.fonnte.com/send', {
      method: 'POST',
      headers: {
        Authorization: key,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: form.toString(),
      signal: AbortSignal.timeout(10000),
    });
    if (!resp.ok) {
      return { sent: false, error: `Gateway SMS merespons status ${resp.status}.` };
    }
    return { sent: true };
  }

  const webhookUrl = new URL(process.env.SMS_WEBHOOK_URL!.trim());
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const webhookToken = String(process.env.SMS_WEBHOOK_TOKEN ?? '').trim();
  if (webhookToken) {
    headers.Authorization = `Bearer ${webhookToken}`;
  }
  const resp = await fetch(webhookUrl.toString(), {
    method: 'POST',
    headers,
    body: JSON.stringify({
      phone: normalizedPhone,
      e164Phone: toE164IndonesianPhone(normalizedPhone),
      message: messageText,
      otpCode,
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!resp.ok) {
    return { sent: false, error: `Webhook SMS merespons status ${resp.status}.` };
  }
  return { sent: true };
}

function isHttpsRequest(req: express.Request): boolean {
  if (req.secure) return true;
  const proto = String(req.headers['x-forwarded-proto'] ?? '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  return proto === 'https';
}

function parseCookies(req: express.Request): Record<string, string> {
  const header = String(req.headers.cookie ?? '');
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const part of header.split(';')) {
    const eqIdx = part.indexOf('=');
    if (eqIdx <= 0) continue;
    const k = part.slice(0, eqIdx).trim();
    const v = part.slice(eqIdx + 1).trim();
    try {
      out[k] = decodeURIComponent(v);
    } catch {
      out[k] = v;
    }
  }
  return out;
}

function setSessionCookie(req: express.Request, res: express.Response, token: string) {
  const parts = [
    `eduvai_session=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'Max-Age=2592000',
  ];
  if (isHttpsRequest(req)) {
    parts.push('SameSite=None', 'Secure', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function clearSessionCookie(req: express.Request, res: express.Response) {
  const parts = [
    'eduvai_session=',
    'Path=/',
    'HttpOnly',
    'Max-Age=0',
  ];
  if (isHttpsRequest(req)) {
    parts.push('SameSite=None', 'Secure', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function isCookieRequestOriginTrusted(req: express.Request): boolean {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return true;
  }
  if (req.headers['x-requested-with'] === 'XMLHttpRequest') {
    return true;
  }
  const origin = String(req.headers.origin ?? '').trim();
  const host = String(req.headers['x-forwarded-host'] ?? req.headers.host ?? '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  if (!origin || !host) return false;
  try {
    return new URL(origin).host.toLowerCase() === host;
  } catch {
    return false;
  }
}

function extractRequestToken(req: express.Request): {
  token: string;
  fromCookie: boolean;
} {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim();
    if (bearer) return { token: bearer, fromCookie: false };
  }
  const cookies = parseCookies(req);
  const cookieToken = cookies.eduvai_session?.trim() ?? '';
  if (cookieToken) {
    return { token: cookieToken, fromCookie: true };
  }
  return { token: '', fromCookie: false };
}

async function getAuthenticatedUser(req: express.Request): Promise<{
  id: string;
  phone: string;
  phoneVerified: boolean;
  email: string;
  role: 'student' | 'admin';
  name: string;
} | null> {
  const { token, fromCookie } = extractRequestToken(req);
  if (!token) return null;
  if (fromCookie && !isCookieRequestOriginTrusted(req)) {
    return null;
  }
  const userId = await store.getSessionUserId(token);
  if (!userId) return null;
  const userRow = await store.getUserById(userId);
  if (!userRow || userRow.is_active === 0) return null;
  return {
    id: userRow.id,
    phone: userRow.phone ?? '',
    phoneVerified: Boolean(userRow.phone_verified),
    email: userRow.email ?? '',
    role: userRow.role,
    name: userRow.name,
  };
}

// Public Config Endpoint
app.get('/api/config', async (_req, res) => {
  try {
    const adminConfig = await store.getAdminConfig();
    res.json({ adminConfig, persistenceMode: store.mode });
  } catch (err) {
    console.error('Config error:', err);
    res.json({ adminConfig: DEFAULT_ADMIN_CONFIG, persistenceMode: store.mode });
  }
});

// Check SMS OTP Configuration Status (Truthful - never fakes availability)
app.get('/api/auth/otp/status', (_req, res) => {
  const cfg = getSmsOtpProviderConfig();
  res.json({
    configured: cfg.configured,
    provider: cfg.provider,
  });
});

// Request SMS OTP Before Account Activation
app.post('/api/auth/otp/request', async (req, res) => {
  try {
    const rawPhone = String(req.body?.phone ?? '');
    if (!rawPhone.trim()) {
      res.status(400).json({ error: 'Nomor HP wajib diisi untuk meminta kode OTP.' });
      return;
    }
    if (!isValidIndonesianPhone(rawPhone)) {
      res.status(400).json({
        error:
          'Format nomor HP Indonesia tidak valid. Gunakan awalan 08xx atau +628xx (10–14 digit).',
      });
      return;
    }

    const normalizedPhone = normalizeIndonesianPhone(rawPhone);
    const existingUser = await store.getUserByPhone(normalizedPhone);
    if (existingUser) {
      res.status(409).json({
        error: 'Nomor HP sudah terdaftar. Satu nomor HP hanya dapat digunakan untuk satu akun.',
      });
      return;
    }

    const cfg = getSmsOtpProviderConfig();
    if (!cfg.configured) {
      res.status(503).json({
        configured: false,
        code: 'OTP_NOT_CONFIGURED',
        error:
          'Layanan SMS OTP belum dikonfigurasi pada server. Tidak ada kode OTP palsu yang diterbitkan.',
      });
      return;
    }

    const existingOtp = await store.getOtp(normalizedPhone);
    if (existingOtp?.last_sent_at) {
      const elapsedMs = Date.now() - Date.parse(existingOtp.last_sent_at);
      if (!Number.isNaN(elapsedMs) && elapsedMs < 60_000) {
        const waitSec = Math.ceil((60_000 - elapsedMs) / 1000);
        res.status(429).json({
          error: `Mohon tunggu ${waitSec} detik sebelum mengirim ulang kode OTP.`,
        });
        return;
      }
    }

    const otpCode = String(crypto.randomInt(100000, 1000000));
    const dispatchResult = await sendSmsOtpMessage(normalizedPhone, otpCode);
    if (!dispatchResult.sent) {
      res.status(502).json({
        error: dispatchResult.error ?? 'Gagal mengirim SMS OTP melalui gateway.',
      });
      return;
    }

    const now = new Date();
    const expiresAt = new Date(now.getTime() + 5 * 60 * 1000);
    await store.upsertOtp({
      phone: normalizedPhone,
      code_hash: hashPassword(otpCode),
      expires_at: expiresAt.toISOString(),
      attempts: 0,
      last_sent_at: now.toISOString(),
      verified_at: null,
    });

    res.json({
      ok: true,
      configured: true,
      expiresInSeconds: 300,
      message: `Kode OTP 6 digit telah dikirim via SMS ke ${normalizedPhone}.`,
    });
  } catch (err) {
    console.error('OTP request error:', err);
    res.status(500).json({ error: 'Gagal memproses permintaan OTP SMS.' });
  }
});

// Verify SMS OTP Code
app.post('/api/auth/otp/verify', async (req, res) => {
  try {
    const rawPhone = String(req.body?.phone ?? '');
    const code = String(req.body?.code ?? '').trim();

    if (!isValidIndonesianPhone(rawPhone)) {
      res.status(400).json({ error: 'Format nomor HP Indonesia tidak valid.' });
      return;
    }
    if (!/^\d{6}$/.test(code)) {
      res.status(400).json({ error: 'Kode OTP harus terdiri dari 6 digit angka.' });
      return;
    }

    const cfg = getSmsOtpProviderConfig();
    if (!cfg.configured) {
      res.status(503).json({
        configured: false,
        code: 'OTP_NOT_CONFIGURED',
        error: 'Layanan SMS OTP belum dikonfigurasi pada server.',
      });
      return;
    }

    const normalizedPhone = normalizeIndonesianPhone(rawPhone);
    const otpRow = await store.getOtp(normalizedPhone);
    if (!otpRow) {
      res.status(400).json({ error: 'Kode OTP belum diminta atau sudah kedaluwarsa.' });
      return;
    }

    if (Date.now() > Date.parse(otpRow.expires_at)) {
      res.status(400).json({ error: 'Kode OTP sudah kedaluwarsa. Silakan minta kode baru.' });
      return;
    }

    if (otpRow.attempts >= 5) {
      res.status(429).json({
        error: 'Terlalu banyak percobaan OTP salah. Silakan minta kode OTP baru.',
      });
      return;
    }

    if (!verifyPassword(code, otpRow.code_hash)) {
      await store.incrementOtpAttempts(normalizedPhone);
      res.status(400).json({ error: 'Kode OTP tidak sesuai.' });
      return;
    }

    await store.markOtpVerified(normalizedPhone, new Date().toISOString());
    res.json({ ok: true, verified: true });
  } catch (err) {
    console.error('OTP verify error:', err);
    res.status(500).json({ error: 'Gagal memverifikasi kode OTP.' });
  }
});

// Register New Free Account (Phone Number Primary Identity)
app.post('/api/auth/register', async (req, res) => {
  try {
    const {
      name,
      phone,
      password,
      confirmPassword,
      otpCode,
      email,
      school = 'SMA/SMK/MA Indonesia',
      targetPtn = 'Universitas Indonesia (UI)',
      targetMajor = 'Ilmu Komputer',
    } = req.body ?? {};

    if (!name || !String(name).trim()) {
      res.status(400).json({ error: 'Nama lengkap wajib diisi.' });
      return;
    }

    if (!phone || !String(phone).trim()) {
      res.status(400).json({ error: 'Nomor HP aktif wajib diisi.' });
      return;
    }

    if (!isValidIndonesianPhone(String(phone))) {
      res.status(400).json({
        error:
          'Format nomor HP Indonesia tidak valid. Gunakan awalan 08xx atau +628xx (10–14 digit angka).',
      });
      return;
    }

    if (!password || String(password).length < 6) {
      res.status(400).json({ error: 'Kata sandi minimal 6 karakter.' });
      return;
    }

    if (confirmPassword === undefined || !String(confirmPassword)) {
      res.status(400).json({ error: 'Konfirmasi kata sandi wajib diisi.' });
      return;
    }

    if (String(password) !== String(confirmPassword)) {
      res.status(400).json({ error: 'Konfirmasi kata sandi tidak cocok.' });
      return;
    }

    const normalizedPhone = normalizeIndonesianPhone(String(phone));
    const existingPhone = await store.getUserByPhone(normalizedPhone);
    if (existingPhone) {
      res.status(409).json({
        error: 'Nomor HP sudah terdaftar. Satu nomor HP hanya dapat digunakan untuk satu akun.',
      });
      return;
    }

    const cleanedEmail =
      email && String(email).trim() ? String(email).trim().toLowerCase() : null;
    if (cleanedEmail) {
      const existingEmail = await store.getUserByEmail(cleanedEmail);
      if (existingEmail) {
        res.status(409).json({ error: 'Email tersebut sudah terhubung dengan akun lain.' });
        return;
      }
    }

    const otpCfg = getSmsOtpProviderConfig();
    let phoneVerified = false;

    if (otpCfg.configured) {
      const otpRow = await store.getOtp(normalizedPhone);

      if (!otpRow || Date.now() > Date.parse(otpRow.expires_at)) {
        res.status(400).json({
          code: 'OTP_REQUIRED',
          error: 'Silakan minta dan verifikasi kode OTP SMS sebelum mengaktifkan akun.',
        });
        return;
      }

      if (otpRow.verified_at) {
        phoneVerified = true;
      } else {
        const trimmedOtp = String(otpCode ?? '').trim();
        if (!/^\d{6}$/.test(trimmedOtp)) {
          res.status(400).json({
            code: 'OTP_REQUIRED',
            error: 'Masukkan 6 digit kode OTP SMS untuk verifikasi nomor HP.',
          });
          return;
        }
        if (otpRow.attempts >= 5) {
          res.status(429).json({
            error: 'Terlalu banyak percobaan OTP salah. Silakan minta kode OTP baru.',
          });
          return;
        }
        if (!verifyPassword(trimmedOtp, otpRow.code_hash)) {
          await store.incrementOtpAttempts(normalizedPhone);
          res.status(400).json({ error: 'Kode OTP SMS tidak sesuai.' });
          return;
        }
        phoneVerified = true;
      }

      await store.deleteOtp(normalizedPhone);
    }

    const userId = `user-${crypto.randomUUID()}`;
    const now = new Date().toISOString();

    const userRecord: UserRecord = {
      id: userId,
      phone: normalizedPhone,
      email: cleanedEmail,
      password_hash: hashPassword(String(password)),
      role: 'student',
      name: String(name).trim(),
      phone_verified: phoneVerified ? 1 : 0,
      is_active: 1,
      created_at: now,
    };

    const initialState = buildSeedState({
      id: userId,
      role: 'student',
      name: String(name).trim(),
      phone: normalizedPhone,
      phoneVerified,
      email: cleanedEmail ?? '',
      school: String(school).trim() || 'SMA/SMK/MA Indonesia',
      targetPtn: String(targetPtn).trim() || 'Universitas Indonesia (UI)',
      targetMajor: String(targetMajor).trim() || 'Ilmu Komputer',
      activePackage: 'FREE',
      populated: false,
    });

    try {
      await store.createUserWithState(userRecord, initialState);
    } catch (createErr: any) {
      if (
        String(createErr?.message ?? '').includes('PHONE_EXISTS') ||
        String(createErr?.message ?? '').includes('UNIQUE constraint')
      ) {
        res.status(409).json({
          error: 'Nomor HP sudah terdaftar. Satu nomor HP hanya dapat digunakan untuk satu akun.',
        });
        return;
      }
      throw createErr;
    }

    const token = crypto.randomBytes(32).toString('hex');
    await store.createSession(token, userId);
    setSessionCookie(req, res, token);

    res.json({
      token,
      state: initialState,
      adminConfig: await store.getAdminConfig(),
      otpStatus: otpCfg.configured ? 'verified' : 'unconfigured',
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Gagal mendaftarkan akun baru.' });
  }
});

function getPackageTryOutLimit(pkg: string, adminConfig: AdminConfigShape): number {
  if (pkg === 'LITE') return Number(adminConfig.liteTryOutLimit ?? 5);
  if (pkg === 'GROW') return Number(adminConfig.growTryOutLimit ?? 8);
  if (pkg === 'INTENSIVE') return Number(adminConfig.intensiveTryOutLimit ?? 12);
  return Number(adminConfig.freeTryOutLimit ?? 2);
}

function getPackageAiLimit(
  pkg: string,
  adminConfig: AdminConfigShape
): number | 'unlimited' {
  if (pkg === 'LITE') return Number(adminConfig.liteAiLimit ?? 15);
  if (pkg === 'GROW') return Number(adminConfig.growAiLimit ?? 40);
  if (pkg === 'INTENSIVE') {
    const val = Number(adminConfig.intensiveAiLimit ?? 0);
    return val <= 0 ? 'unlimited' : val;
  }
  return Number(adminConfig.freeAiLimit ?? 5);
}

function getPackageZoomLimits(pkg: string) {
  if (pkg === 'INTENSIVE') {
    return { liveClass: 4, groupMentoring: 2, personalMentoring: 1 };
  }
  if (pkg === 'GROW') {
    return { liveClass: 2, groupMentoring: 1, personalMentoring: 0 };
  }
  return { liveClass: 0, groupMentoring: 0, personalMentoring: 0 };
}

async function ensureActiveSubscriptionPeriod(
  userId: string,
  state: any,
  adminConfig: AdminConfigShape
) {
  if (!state?.student) return state;
  const pkg = state.student.activePackage ?? 'FREE';
  const now = new Date();
  const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
  let changed = false;

  if (!state.student.subscriptionStartedAt || !state.student.subscriptionEndsAt) {
    const ends = new Date(now.getTime() + thirtyDaysMs);
    state.student.subscriptionStartedAt = now.toISOString();
    state.student.subscriptionEndsAt = ends.toISOString();
    if (pkg !== 'FREE') {
      state.student.packageExpiresAt = ends.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    }
    changed = true;
  } else if (pkg !== 'FREE') {
    const endTime = new Date(state.student.subscriptionEndsAt).getTime();
    if (!Number.isNaN(endTime) && now.getTime() >= endTime) {
      const nextEnds = new Date(now.getTime() + thirtyDaysMs);
      const nextFormatted = nextEnds.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
      const limit = getPackageTryOutLimit(pkg, adminConfig);
      state.student.subscriptionStartedAt = now.toISOString();
      state.student.subscriptionEndsAt = nextEnds.toISOString();
      state.student.packageExpiresAt = nextFormatted;
      state.quotaUsage = {
        ...(state.quotaUsage ?? {}),
        tryOutUsed: 0,
        liveClassUsed: 0,
        groupMentoringUsed: 0,
        personalMentoringUsed: 0,
      };
      state.notifications = [
        {
          id: `n-renew-${Date.now()}`,
          title: `Periode 30 Hari EDUVAI ${pkg} Diperbarui`,
          description: `Kuota Try Out bulanan Anda telah diperbarui (${limit} dari ${limit} Try Out tersisa).`,
          timeAgo: 'Baru saja',
          read: false,
          category: 'sistem',
          targetPage: 'try-out-center',
        },
        ...(Array.isArray(state.notifications) ? state.notifications : []),
      ];
      changed = true;
    }
  }

  if (changed) {
    await store.saveUserState(userId, state);
  }
  return state;
}

// Login (Phone Number + Password)
app.post('/api/auth/login', async (req, res) => {
  try {
    const { phone, password } = req.body ?? {};
    if (!phone || !String(phone).trim() || !password) {
      res.status(400).json({ error: 'Nomor HP dan kata sandi wajib diisi.' });
      return;
    }

    if (!isValidIndonesianPhone(String(phone))) {
      res.status(400).json({
        error:
          'Format nomor HP Indonesia tidak valid. Gunakan awalan 08xx atau +628xx (10–14 digit).',
      });
      return;
    }

    const normalizedPhone = normalizeIndonesianPhone(String(phone));
    const userRow = await store.getUserByPhone(normalizedPhone);

    if (!userRow || !verifyPassword(String(password), userRow.password_hash)) {
      res.status(401).json({ error: 'Nomor HP belum terdaftar atau kata sandi salah.' });
      return;
    }

    if (userRow.is_active === 0) {
      res.status(403).json({
        error: 'Akun belum diaktifkan. Selesaikan verifikasi OTP SMS terlebih dahulu.',
      });
      return;
    }

    const rawState = await store.getUserState(userRow.id);
    const token = crypto.randomBytes(32).toString('hex');
    await store.createSession(token, userRow.id);
    setSessionCookie(req, res, token);

    const adminConfig = await store.getAdminConfig();
    if (rawState?.student) {
      rawState.student.phone = userRow.phone ?? rawState.student.phone ?? normalizedPhone;
      rawState.student.phoneVerified = Boolean(userRow.phone_verified);
      rawState.student.email = userRow.email ?? rawState.student.email ?? '';
    }
    const state = rawState
      ? await ensureActiveSubscriptionPeriod(userRow.id, rawState, adminConfig)
      : null;

    res.json({
      token,
      state,
      adminConfig,
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Gagal memproses login.' });
  }
});

// Get Current Authenticated User State
app.get('/api/auth/me', async (req, res) => {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      res.status(401).json({ error: 'Sesi tidak valid atau sudah berakhir.' });
      return;
    }
    const parsed = await store.getUserState(user.id);
    if (!parsed) {
      res.status(404).json({ error: 'Data akun tidak ditemukan.' });
      return;
    }
    const adminConfig = await store.getAdminConfig();
    if (parsed?.student) {
      parsed.student.phone = user.phone || parsed.student.phone || '';
      parsed.student.phoneVerified = user.phoneVerified;
      parsed.student.email = user.email || parsed.student.email || '';
    }
    const state = await ensureActiveSubscriptionPeriod(user.id, parsed, adminConfig);
    res.json({
      state,
      adminConfig,
    });
  } catch (err) {
    console.error('Auth me error:', err);
    res.status(500).json({ error: 'Gagal memuat sesi akun.' });
  }
});

// Logout
app.post('/api/auth/logout', async (req, res) => {
  try {
    const { token } = extractRequestToken(req);
    if (token) {
      await store.deleteSession(token);
    }
    clearSessionCookie(req, res);
    res.json({ ok: true });
  } catch (err) {
    console.error('Logout error:', err);
    clearSessionCookie(req, res);
    res.json({ ok: true });
  }
});

// Persistent Autosave / State Update per User Account
// Preserves server-authoritative quotaUsage, activePackage, subscription dates, and tryOutAttempts
app.put('/api/user/state', async (req, res) => {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    const incomingState = req.body?.state;
    if (!incomingState || typeof incomingState !== 'object') {
      res.status(400).json({ error: 'State payload invalid' });
      return;
    }

    const existingState = await store.getUserState(user.id);

    // Enforce account identity, role, subscription tier, and quota integrity server-side
    const safeState = {
      ...incomingState,
      student: {
        ...incomingState.student,
        id: user.id,
        role: user.role,
        phone: user.phone || existingState?.student?.phone || '',
        phoneVerified: user.phoneVerified,
        activePackage:
          existingState?.student?.activePackage ?? incomingState.student?.activePackage ?? 'FREE',
        packageExpiresAt:
          existingState?.student?.packageExpiresAt ?? incomingState.student?.packageExpiresAt,
        subscriptionStartedAt:
          existingState?.student?.subscriptionStartedAt ??
          incomingState.student?.subscriptionStartedAt,
        subscriptionEndsAt:
          existingState?.student?.subscriptionEndsAt ?? incomingState.student?.subscriptionEndsAt,
      },
      quotaUsage: existingState?.quotaUsage ?? incomingState.quotaUsage,
      tryOutAttempts: existingState?.tryOutAttempts ?? incomingState.tryOutAttempts ?? [],
    };

    const now = new Date().toISOString();
    await store.saveUserState(user.id, safeState);

    res.json({ ok: true, updatedAt: now, state: safeState });
  } catch (err) {
    console.error('Save state error:', err);
    res.status(500).json({ error: 'Gagal menyimpan data ke database.' });
  }
});

// Start / Resume Try Out Validation (Checks remaining Try Out quota WITHOUT deducting quota)
app.post('/api/tryout/start', async (req, res) => {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Silakan login terlebih dahulu.' });
    return;
  }

  try {
    const rawState = await store.getUserState(user.id);
    if (!rawState) {
      res.status(404).json({ error: 'Data akun tidak ditemukan.' });
      return;
    }

    const adminConfig = await store.getAdminConfig();
    const state = await ensureActiveSubscriptionPeriod(user.id, rawState, adminConfig);

    const pkg = state.student.activePackage ?? 'FREE';
    const limit = getPackageTryOutLimit(pkg, adminConfig);
    const currentUsed = Number(state.quotaUsage?.tryOutUsed ?? 0);
    const remaining = Math.max(0, limit - currentUsed);

    if (currentUsed >= limit) {
      const recommendedPackage =
        pkg === 'FREE' ? 'LITE' : pkg === 'LITE' ? 'GROW' : 'INTENSIVE';
      res.status(403).json({
        code: 'QUOTA_EXCEEDED',
        recommendedPackage,
        remaining: 0,
        limit,
        error:
          pkg === 'FREE'
            ? `Kuota Try Out Free Trial Anda sudah habis (0 dari ${limit} Try Out tersisa). Pilih paket EDUVAI untuk melanjutkan Try Out.`
            : `Kuota Try Out paket EDUVAI ${pkg} Anda sudah habis (0 dari ${limit} Try Out tersisa). Silakan upgrade paket atau perpanjang periode langganan.`,
      });
      return;
    }

    res.json({ ok: true, state, remaining, limit });
  } catch (err) {
    console.error('Start Try Out error:', err);
    res.status(500).json({ error: 'Gagal memeriksa kuota Try Out.' });
  }
});

// Complete & Submit Try Out (Enforces quota limit and deducts exactly 1 Try Out quota ONLY upon submission)
app.post('/api/tryout/complete', async (req, res) => {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Silakan login terlebih dahulu.' });
    return;
  }

  try {
    const attempt = req.body?.attempt;
    if (!attempt || !attempt.id) {
      res.status(400).json({ error: 'Data hasil Try Out tidak valid.' });
      return;
    }

    const rawState = await store.getUserState(user.id);
    if (!rawState) {
      res.status(404).json({ error: 'Data akun tidak ditemukan.' });
      return;
    }

    const adminConfig = await store.getAdminConfig();
    const state = await ensureActiveSubscriptionPeriod(user.id, rawState, adminConfig);

    const pkg = state.student.activePackage ?? 'FREE';
    const limit = getPackageTryOutLimit(pkg, adminConfig);
    const currentUsed = Number(state.quotaUsage?.tryOutUsed ?? 0);

    // Idempotency guard: prevent duplicate submission of the exact same attempt ID
    if (
      Array.isArray(state.tryOutAttempts) &&
      state.tryOutAttempts.some((existing: any) => existing.id === attempt.id)
    ) {
      res.json({
        ok: true,
        state,
        remaining: Math.max(0, limit - currentUsed),
        limit,
      });
      return;
    }

    if (currentUsed >= limit) {
      const recommendedPackage =
        pkg === 'FREE' ? 'LITE' : pkg === 'LITE' ? 'GROW' : 'INTENSIVE';
      res.status(403).json({
        code: 'QUOTA_EXCEEDED',
        recommendedPackage,
        remaining: 0,
        limit,
        error:
          pkg === 'FREE'
            ? `Kuota Try Out Free Trial Anda sudah habis (0 dari ${limit} Try Out tersisa). Pilih paket EDUVAI untuk melanjutkan.`
            : `Kuota Try Out paket EDUVAI ${pkg} Anda sudah habis (${limit} dari ${limit} terpakai). Silakan upgrade paket atau perpanjang periode langganan.`,
      });
      return;
    }

    const nextUsed = currentUsed + 1;
    const remaining = Math.max(0, limit - nextUsed);

    const monthLabel = new Date().toLocaleDateString('id-ID', { month: 'short' });
    const nextTrend = Array.isArray(state.monthlyTrend) ? [...state.monthlyTrend] : [];
    const prevCount = Array.isArray(state.tryOutAttempts) ? state.tryOutAttempts.length : 0;
    if (nextTrend.length === 0) {
      nextTrend.push({ month: monthLabel, score: attempt.score });
    } else {
      nextTrend.push({ month: `${monthLabel} #${prevCount + 1}`, score: attempt.score });
    }

    const nextNotifications = [
      {
        id: `n-to-${Date.now()}`,
        title: `Skor Estimasi ${attempt.packageTitle}: ${attempt.score}`,
        description: `Benar ${attempt.correctCount}/${attempt.totalQuestions}. Sisa kuota: ${remaining} dari ${limit} Try Out tersisa.`,
        timeAgo: 'Baru saja',
        read: false,
        category: 'tryout',
        targetPage: 'try-out-result',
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
              category: 'sistem',
              targetPage: 'subscription',
            },
          ]
        : []),
      ...(Array.isArray(state.notifications) ? state.notifications : []),
    ];

    const nextState = {
      ...state,
      quotaUsage: {
        ...(state.quotaUsage ?? {}),
        tryOutUsed: nextUsed,
      },
      onboarding: {
        ...(state.onboarding ?? {}),
        firstPracticeDone: true,
      },
      activeTryOutAutosave: null,
      tryOutAttempts: [
        attempt,
        ...(Array.isArray(state.tryOutAttempts) ? state.tryOutAttempts : []),
      ],
      activeResultId: attempt.id,
      monthlyTrend: nextTrend.slice(-6),
      notifications: nextNotifications,
    };

    await store.saveUserState(user.id, nextState);
    res.json({ ok: true, state: nextState, remaining, limit });
  } catch (err) {
    console.error('Complete Try Out error:', err);
    res.status(500).json({ error: 'Gagal menyimpan hasil Try Out ke server.' });
  }
});

// Start Bank Soal Practice Session
app.post('/api/practice/start', async (req, res) => {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Silakan login terlebih dahulu.' });
    return;
  }

  try {
    const { isPremiumTopic = false } = req.body ?? {};
    const rawState = await store.getUserState(user.id);
    if (!rawState) {
      res.status(404).json({ error: 'Data akun tidak ditemukan.' });
      return;
    }

    const adminConfig = await store.getAdminConfig();
    const state = await ensureActiveSubscriptionPeriod(user.id, rawState, adminConfig);
    const pkg = state.student.activePackage ?? 'FREE';

    if (pkg === 'FREE' && isPremiumTopic) {
      res.status(403).json({
        code: 'PREMIUM_REQUIRED',
        recommendedPackage: 'LITE',
        error:
          'Bank soal dan materi ini memerlukan paket berbayar EDUVAI (LITE, GROW, atau INTENSIVE).',
      });
      return;
    }

    const used = Number(state.quotaUsage?.practiceUsed ?? 0);
    const limit = Number(adminConfig.freePracticeLimit ?? 5);

    if (pkg === 'FREE' && used >= limit) {
      res.status(403).json({
        code: 'QUOTA_EXCEEDED',
        recommendedPackage: 'LITE',
        error: `Kuota latihan gratis Anda telah habis (${used}/${limit}). Klik Unlock untuk berlangganan paket berbayar.`,
      });
      return;
    }

    res.json({
      ok: true,
      state,
      remaining: pkg === 'FREE' ? Math.max(0, limit - used) : null,
      limit: pkg === 'FREE' ? limit : null,
    });
  } catch (err) {
    console.error('Practice start error:', err);
    res.status(500).json({ error: 'Gagal memeriksa akses sesi latihan.' });
  }
});

// Complete & Submit Bank Soal Practice Session
app.post('/api/practice/complete', async (req, res) => {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Silakan login terlebih dahulu.' });
    return;
  }

  try {
    const {
      isPremiumTopic = false,
      subtestName = 'Bank Soal',
      topicTitle = 'Latihan Topik',
      correctCount = 0,
      totalQuestions = 0,
      questionProgressUpdates,
    } = req.body ?? {};

    const rawState = await store.getUserState(user.id);
    if (!rawState) {
      res.status(404).json({ error: 'Data akun tidak ditemukan.' });
      return;
    }

    const adminConfig = await store.getAdminConfig();
    const state = await ensureActiveSubscriptionPeriod(user.id, rawState, adminConfig);
    const pkg = state.student.activePackage ?? 'FREE';

    if (pkg === 'FREE' && isPremiumTopic) {
      res.status(403).json({
        code: 'PREMIUM_REQUIRED',
        recommendedPackage: 'LITE',
        error:
          'Bank soal ini memerlukan paket berbayar EDUVAI (LITE, GROW, atau INTENSIVE).',
      });
      return;
    }

    const currentUsed = Number(state.quotaUsage?.practiceUsed ?? 0);
    const limit = Number(adminConfig.freePracticeLimit ?? 5);

    if (pkg === 'FREE' && currentUsed >= limit) {
      res.status(403).json({
        code: 'QUOTA_EXCEEDED',
        recommendedPackage: 'LITE',
        error: `Kuota latihan gratis Anda telah habis (${currentUsed}/${limit}). Klik Unlock untuk berlangganan paket berbayar.`,
      });
      return;
    }

    const nextUsed = currentUsed + 1;
    const remaining = pkg === 'FREE' ? Math.max(0, limit - nextUsed) : null;

    const mergedProgress = {
      ...(state.questionProgress ?? {}),
      ...(questionProgressUpdates && typeof questionProgressUpdates === 'object'
        ? questionProgressUpdates
        : {}),
    };

    const nextNotifications = [
      {
        id: `n-prac-${Date.now()}`,
        title: `Latihan Selesai: ${topicTitle}`,
        description: `${subtestName} · Skor benar ${correctCount}/${totalQuestions}.${
          pkg === 'FREE'
            ? ` Sisa kuota latihan gratis: ${remaining} dari ${limit} sesi.`
            : ' Progres tersimpan otomatis.'
        }`,
        timeAgo: 'Baru saja',
        read: false,
        category: 'sistem',
        targetPage: 'question-bank',
      },
      ...(Array.isArray(state.notifications) ? state.notifications : []),
    ];

    const nextState = {
      ...state,
      quotaUsage: {
        ...(state.quotaUsage ?? {}),
        practiceUsed: nextUsed,
      },
      onboarding: {
        ...(state.onboarding ?? {}),
        firstPracticeDone: true,
      },
      questionProgress: mergedProgress,
      notifications: nextNotifications,
    };

    await store.saveUserState(user.id, nextState);
    res.json({ ok: true, state: nextState, remaining, limit });
  } catch (err) {
    console.error('Practice complete error:', err);
    res.status(500).json({ error: 'Gagal menyimpan hasil pengiriman latihan.' });
  }
});

// Complete Diagnostic Test (PREMIUM ONLY: LITE, GROW, INTENSIVE)
app.post('/api/diagnostic/complete', async (req, res) => {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Silakan login terlebih dahulu.' });
    return;
  }

  try {
    const { result } = req.body ?? {};
    if (!result) {
      res.status(400).json({ error: 'Data hasil Diagnostic Test tidak valid.' });
      return;
    }

    const rawState = await store.getUserState(user.id);
    if (!rawState) {
      res.status(404).json({ error: 'Data akun tidak ditemukan.' });
      return;
    }

    const adminConfig = await store.getAdminConfig();
    const state = await ensureActiveSubscriptionPeriod(user.id, rawState, adminConfig);
    const pkg = state.student.activePackage ?? 'FREE';

    if (pkg === 'FREE') {
      res.status(403).json({
        code: 'PREMIUM_REQUIRED',
        recommendedPackage: 'LITE',
        error:
          'Diagnostic Test 20 Soal merupakan fitur PREMIUM. Upgrade ke EDUVAI LITE, GROW, atau INTENSIVE untuk mengaksesnya.',
      });
      return;
    }

    const nextState = {
      ...state,
      quotaUsage: {
        ...(state.quotaUsage ?? {}),
        diagnosticUsed: Number(state.quotaUsage?.diagnosticUsed ?? 0) + 1,
      },
      onboarding: {
        ...(state.onboarding ?? {}),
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
        ...(Array.isArray(state.notifications) ? state.notifications : []),
      ],
    };

    await store.saveUserState(user.id, nextState);
    res.json({ ok: true, state: nextState });
  } catch (err) {
    console.error('Complete Diagnostic error:', err);
    res.status(500).json({ error: 'Gagal menyimpan hasil Diagnostic Test.' });
  }
});

// Enroll Live Class Zoom (GROW & INTENSIVE only)
app.post('/api/live-class/enroll', async (req, res) => {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Silakan login terlebih dahulu.' });
    return;
  }

  try {
    const { classId } = req.body ?? {};
    const rawState = await store.getUserState(user.id);
    if (!rawState) {
      res.status(404).json({ error: 'Data akun tidak ditemukan.' });
      return;
    }

    const adminConfig = await store.getAdminConfig();
    const state = await ensureActiveSubscriptionPeriod(user.id, rawState, adminConfig);
    const pkg = state.student.activePackage ?? 'FREE';
    const zoomLimits = getPackageZoomLimits(pkg);

    if (zoomLimits.liveClass <= 0) {
      res.status(403).json({
        code: 'PREMIUM_REQUIRED',
        recommendedPackage: 'GROW',
        error: 'Live Class Zoom khusus untuk paket EDUVAI GROW dan EDUVAI INTENSIVE.',
      });
      return;
    }

    const used = Number(state.quotaUsage?.liveClassUsed ?? 0);
    if (used >= zoomLimits.liveClass) {
      res.status(403).json({
        code: 'QUOTA_EXCEEDED',
        recommendedPackage: 'INTENSIVE',
        error: `Kuota Live Class Zoom bulanan Anda habis (${used}/${zoomLimits.liveClass}).`,
      });
      return;
    }

    const nextState = {
      ...state,
      quotaUsage: {
        ...(state.quotaUsage ?? {}),
        liveClassUsed: used + 1,
      },
      liveClasses: (Array.isArray(state.liveClasses) ? state.liveClasses : []).map((c: any) =>
        c.id === classId ? { ...c, enrolled: true } : c
      ),
    };

    await store.saveUserState(user.id, nextState);
    res.json({ ok: true, state: nextState });
  } catch (err) {
    console.error('Live class enroll error:', err);
    res.status(500).json({ error: 'Gagal mendaftar sesi Live Class Zoom.' });
  }
});

// Book Mentoring Zoom (Group: GROW & INTENSIVE; Personal 1-on-1: INTENSIVE only)
app.post('/api/mentoring/book', async (req, res) => {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Silakan login terlebih dahulu.' });
    return;
  }

  try {
    const booking = req.body?.booking;
    if (!booking || !booking.type || !booking.topic) {
      res.status(400).json({ error: 'Data jadwal mentoring tidak lengkap.' });
      return;
    }

    const rawState = await store.getUserState(user.id);
    if (!rawState) {
      res.status(404).json({ error: 'Data akun tidak ditemukan.' });
      return;
    }

    const adminConfig = await store.getAdminConfig();
    const state = await ensureActiveSubscriptionPeriod(user.id, rawState, adminConfig);
    const pkg = state.student.activePackage ?? 'FREE';
    const zoomLimits = getPackageZoomLimits(pkg);

    const isPersonal = booking.type === 'Personal Mentoring Zoom';
    const isGroup = booking.type === 'Group Mentoring Zoom';

    if (isGroup && zoomLimits.groupMentoring <= 0) {
      res.status(403).json({
        code: 'PREMIUM_REQUIRED',
        recommendedPackage: 'GROW',
        error: 'Group Mentoring Zoom khusus paket EDUVAI GROW dan EDUVAI INTENSIVE.',
      });
      return;
    }
    if (isPersonal && zoomLimits.personalMentoring <= 0) {
      res.status(403).json({
        code: 'PREMIUM_REQUIRED',
        recommendedPackage: 'INTENSIVE',
        error: 'Personal Mentoring 1-on-1 Zoom khusus paket EDUVAI INTENSIVE.',
      });
      return;
    }

    const groupUsed = Number(state.quotaUsage?.groupMentoringUsed ?? 0);
    const personalUsed = Number(state.quotaUsage?.personalMentoringUsed ?? 0);
    if (isGroup && groupUsed >= zoomLimits.groupMentoring) {
      res.status(403).json({
        code: 'QUOTA_EXCEEDED',
        recommendedPackage: 'INTENSIVE',
        error: `Kuota Group Mentoring Zoom bulan ini habis (${groupUsed}/${zoomLimits.groupMentoring}).`,
      });
      return;
    }
    if (isPersonal && personalUsed >= zoomLimits.personalMentoring) {
      res.status(403).json({
        code: 'QUOTA_EXCEEDED',
        recommendedPackage: 'INTENSIVE',
        error: `Kuota Personal Mentoring Zoom bulan ini habis (${personalUsed}/${zoomLimits.personalMentoring}).`,
      });
      return;
    }

    const newBooking = {
      ...booking,
      id: `mb-${Date.now()}`,
      status: 'Terjadwal',
    };

    const nextState = {
      ...state,
      quotaUsage: {
        ...(state.quotaUsage ?? {}),
        groupMentoringUsed: isGroup ? groupUsed + 1 : groupUsed,
        personalMentoringUsed: isPersonal ? personalUsed + 1 : personalUsed,
      },
      mentoringBookings: [
        newBooking,
        ...(Array.isArray(state.mentoringBookings) ? state.mentoringBookings : []),
      ],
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
        ...(Array.isArray(state.notifications) ? state.notifications : []),
      ],
    };

    await store.saveUserState(user.id, nextState);
    res.json({ ok: true, state: nextState });
  } catch (err) {
    console.error('Mentoring book error:', err);
    res.status(500).json({ error: 'Gagal menjadwalkan mentoring Zoom.' });
  }
});

// Change or Renew Subscription Package
app.post('/api/subscription/update', async (req, res) => {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Silakan login terlebih dahulu.' });
    return;
  }

  try {
    const { action = 'change', targetPackage } = req.body ?? {};
    const state = await store.getUserState(user.id);
    if (!state) {
      res.status(404).json({ error: 'Data akun tidak ditemukan.' });
      return;
    }

    const adminConfig = await store.getAdminConfig();
    const validPackages = ['FREE', 'LITE', 'GROW', 'INTENSIVE'];
    const nextPkg =
      action === 'renew'
        ? state.student.activePackage
        : validPackages.includes(targetPackage)
        ? targetPackage
        : state.student.activePackage;

    const now = new Date();
    const ends = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const endsFormatted = ends.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
    const nextLimit = getPackageTryOutLimit(nextPkg, adminConfig);

    const nextState = {
      ...state,
      student: {
        ...state.student,
        activePackage: nextPkg,
        packageExpiresAt: nextPkg === 'FREE' ? 'Akun Gratis Aktif' : endsFormatted,
        subscriptionStartedAt: now.toISOString(),
        subscriptionEndsAt: ends.toISOString(),
      },
      quotaUsage: {
        ...(state.quotaUsage ?? {}),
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
        ...(Array.isArray(state.notifications) ? state.notifications : []),
      ],
    };

    await store.saveUserState(user.id, nextState);
    res.json({ ok: true, state: nextState, adminConfig });
  } catch (err) {
    console.error('Subscription update error:', err);
    res.status(500).json({ error: 'Gagal memperbarui langganan.' });
  }
});

// Admin Endpoints: Configure Free Quotas & View Registered Accounts
app.get('/api/admin/overview', async (req, res) => {
  const user = await getAuthenticatedUser(req);
  if (!user || user.role !== 'admin') {
    res.status(403).json({ error: 'Akses khusus Admin EDUVAI.' });
    return;
  }

  try {
    const entries = await store.listAllUsersWithStates();
    const usersSummary = entries.map(({ user: r, state: parsed }) => ({
      id: r.id,
      phone: r.phone ?? parsed?.student?.phone ?? '',
      phoneVerified: Boolean(r.phone_verified),
      email: r.email ?? parsed?.student?.email ?? '',
      role: r.role,
      name: parsed?.student?.name ?? r.name,
      activePackage: parsed?.student?.activePackage ?? 'FREE',
      quotaUsage: parsed?.quotaUsage ?? {},
      tryOutCount: parsed?.tryOutAttempts?.length ?? 0,
    }));

    res.json({
      adminConfig: await store.getAdminConfig(),
      users: usersSummary,
      persistenceMode: store.mode,
    });
  } catch (err) {
    console.error('Admin overview error:', err);
    res.status(500).json({ error: 'Gagal memuat data admin.' });
  }
});

app.put('/api/admin/config', async (req, res) => {
  const user = await getAuthenticatedUser(req);
  if (!user || user.role !== 'admin') {
    res.status(403).json({ error: 'Akses khusus Admin EDUVAI.' });
    return;
  }

  const body = req.body ?? {};
  const clamp = (val: unknown, min: number, max: number, fallback: number) => {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, Math.round(n)));
  };

  const nextConfig: AdminConfigShape = {
    freeAiLimit: clamp(body.freeAiLimit, 1, 100, 5),
    freePracticeLimit: clamp(body.freePracticeLimit, 1, 100, 5),
    freeTryOutLimit: clamp(body.freeTryOutLimit, 1, 50, 2),
    liteAiLimit: clamp(body.liteAiLimit, 1, 200, 15),
    liteTryOutLimit: clamp(body.liteTryOutLimit, 1, 50, 5),
    growAiLimit: clamp(body.growAiLimit, 1, 500, 40),
    growTryOutLimit: clamp(body.growTryOutLimit, 1, 50, 8),
    intensiveAiLimit: clamp(body.intensiveAiLimit, 0, 1000, 0),
    intensiveTryOutLimit: clamp(body.intensiveTryOutLimit, 1, 50, 12),
  };

  await store.saveAdminConfig(nextConfig);
  res.json({ ok: true, adminConfig: nextConfig });
});

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function buildFallbackTutorReply(message: string, mode: string, studentName: string): string {
  const lower = message.toLowerCase();

  if (
    lower.includes('barisan') ||
    lower.includes('deret') ||
    lower.includes('2x + 3') ||
    mode === 'pembahasan'
  ) {
    return `Siap ${studentName}, berikut pembahasan terstruktur dengan langkah vertikal:

**1. Diketahui**
- Persamaan atau pola yang ditanyakan: "${message.slice(0, 90)}"

**2. Ditanyakan**
- Nilai variabel / suku yang memenuhi serta alasan rumusnya.

**3. Alasan Penggunaan Rumus**
- Untuk persamaan linear $ax + b = c$, kita mengisolasi variabel $x$ agar nilai konstanta dan koefisien terpisah secara seimbang.
- Untuk barisan aritmetika, digunakan $U_n = a + (n-1)b$ karena selisih antarsuku tetap.

**4. Penyelesaian (Langkah Vertikal)**
- Baris 1: $2x + 3 = 11$
- Baris 2: $2x = 11 - 3$
- Baris 3: $2x = 8$
- Baris 4: $x = \\frac{8}{2} = 4$

**5. Kesimpulan**
- Nilai yang memenuhi adalah $x = 4$. Selalu uji balik dengan substitusi ke persamaan awal.`;
  }

  return `Halo ${studentName}! Berikut panduan terstruktur untuk pertanyaanmu:

**1. Fokus Konsep**
- Pertanyaan: "${message.slice(0, 80)}"
- Pastikan kamu memisahkan subtes TPS (Penalaran Umum, PPU, PBM, Kuantitatif) dan Tes Literasi (Lit. Indonesia, Lit. Inggris, Penalaran Matematika).

**2. Strategi Langkah Vertikal**
- Identifikasi apa yang diketahui secara ringkas.
- Tentukan rumus/kaidah logika beserta alasannya sebelum menghitung.
- Kerjakan bertahap ke bawah agar terhindar dari salah tanda atau salah baca opsi.

Tempelkan soal lengkapmu di sini jika ingin dibedah baris demi baris dengan LaTeX!`;
}

app.post('/api/ai-assistant', async (req, res) => {
  try {
    const authUser = await getAuthenticatedUser(req);
    const {
      message,
      mode = 'chat',
      subtest = 'Penalaran Matematika',
      studentName = 'Siswa',
      targetPtn = 'PTN Impian',
      history = [],
    } = req.body ?? {};

    if (!message || typeof message !== 'string') {
      res.status(400).json({ error: 'Pertanyaan tidak boleh kosong.' });
      return;
    }

    const adminConfig = await store.getAdminConfig();
    let userState: any = null;
    if (authUser) {
      const rawState = await store.getUserState(authUser.id);
      if (rawState) {
        userState = await ensureActiveSubscriptionPeriod(authUser.id, rawState, adminConfig);
        const pkg = userState.student?.activePackage ?? 'FREE';
        const aiLimit = getPackageAiLimit(pkg, adminConfig);
        const currentUsed = Number(userState.quotaUsage?.aiUsed ?? 0);
        if (aiLimit !== 'unlimited' && currentUsed >= aiLimit) {
          res.status(403).json({
            code: 'QUOTA_EXCEEDED',
            error: `Kuota AI Learning Assistant paket EDUVAI ${pkg} Anda sudah habis (${currentUsed}/${aiLimit}). Upgrade paket untuk mendapatkan kuota lebih besar.`,
          });
          return;
        }
      }
    }

    const systemInstruction = `Kamu adalah EDUVAI AI Study Assistant, tutor UTBK-SNBT 2026 Indonesia yang ramah, presisi, dan terstruktur.
Profil siswa: Nama ${studentName}, target PTN ${targetPtn}. Mode aktif: ${mode}. Subtes fokus: ${subtest}.
ATURAN WAJIB PEMBAHASAN:
1. Untuk soal hitungan atau pembahasan soal, WAJIB gunakan format vertikal berurutan:
   - **1. Diketahui**
   - **2. Ditanyakan**
   - **3. Alasan Penggunaan Rumus / Metode**
   - **4. Penyelesaian (Langkah Vertikal)** — tulis tiap langkah perhitungan pada baris terpisah ke bawah (JANGAN memanjang ke kanan!). Pisahkan rumus, substitusi, penyederhanaan, dan hasil akhir.
   - **5. Kesimpulan**
2. Gunakan sintaks LaTeX ($...$ untuk inline dan $$...$$ untuk rumus utama).
3. Gunakan Bahasa Indonesia yang baik, benar, dan mudah dipahami siswa SMA/SMK/MA.`;

    const recentContext = Array.isArray(history)
      ? history
          .slice(-6)
          .map((item: { role?: string; text?: string }) =>
            `${item.role === 'user' ? 'Siswa' : 'Tutor'}: ${item.text ?? ''}`
          )
          .join('\n')
      : '';

    const fullPrompt = recentContext
      ? `Riwayat singkat:\n${recentContext}\n\nPertanyaan terbaru siswa:\n${message}`
      : message;

    let reply = '';
    let source: 'gemini' | 'local-tutor' = 'gemini';
    const ai = getGeminiClient();

    if (!ai) {
      reply = buildFallbackTutorReply(message, mode, studentName);
      source = 'local-tutor';
    } else {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: fullPrompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });
      reply = response.text?.trim() ?? '';
      if (!reply) {
        res.status(502).json({ error: 'Respons AI kosong. Kuota tidak dikurangi.' });
        return;
      }
    }

    // Increment AI quota ONLY after valid reply succeeds
    let updatedQuotaUsage = userState?.quotaUsage ?? null;
    if (authUser && userState) {
      const nextUsed = Number(userState.quotaUsage?.aiUsed ?? 0) + 1;
      updatedQuotaUsage = {
        ...(userState.quotaUsage ?? {}),
        aiUsed: nextUsed,
      };
      const nextState = {
        ...userState,
        quotaUsage: updatedQuotaUsage,
      };
      await store.saveUserState(authUser.id, nextState);
    }

    res.json({ reply, source, updatedQuotaUsage });
  } catch (err) {
    console.error('AI Assistant error:', err);
    res.status(503).json({
      error: 'Layanan AI sedang sibuk. Kuota belajar Anda tidak dikurangi.',
    });
  }
});

app.get('/api/health', async (_req, res) => {
  try {
    await ensureStoreReady();
    res.json({ ok: true, service: 'eduvai-server', db: store.mode });
  } catch {
    res.status(500).json({ ok: false, service: 'eduvai-server', db: store.mode });
  }
});

async function startServer() {
  await ensureStoreReady();
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EDUVAI server (${store.mode}) running on http://0.0.0.0:${PORT}`);
  });
}

if (!isVercelRuntime) {
  void startServer();
}

export { app };
