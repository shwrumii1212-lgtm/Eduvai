export type PackageTier = 'FREE' | 'LITE' | 'GROW' | 'INTENSIVE';

export type UserRole = 'student' | 'admin';

export type PortalPage =
  | 'dashboard'
  | 'ai-learning'
  | 'diagnostic-test'
  | 'study-plan'
  | 'try-out-center'
  | 'try-out-result'
  | 'question-bank'
  | 'live-class'
  | 'mentoring'
  | 'progress-tracker'
  | 'profile'
  | 'subscription'
  | 'notifications'
  | 'settings'
  | 'admin-panel';

export type SubtestGroup = 'TPS' | 'Tes Literasi';

export type SubtestId =
  | 'penalaran-umum'
  | 'pengetahuan-pemahaman-umum'
  | 'pemahaman-bacaan-menulis'
  | 'pengetahuan-kuantitatif'
  | 'literasi-bahasa-indonesia'
  | 'literasi-bahasa-inggris'
  | 'penalaran-matematika';

export type SubtestName =
  | 'Penalaran Umum'
  | 'Pengetahuan dan Pemahaman Umum'
  | 'Pemahaman Bacaan dan Menulis'
  | 'Pengetahuan Kuantitatif'
  | 'Literasi Bahasa Indonesia'
  | 'Literasi Bahasa Inggris'
  | 'Penalaran Matematika';

export type DifficultyLevel = 'Mudah' | 'Sedang' | 'HOTS';

export type AbilityCategory =
  | 'Perlu Ditingkatkan'
  | 'Cukup'
  | 'Baik'
  | 'Sangat Baik';

export interface SubtestSpec {
  id: SubtestId;
  name: SubtestName;
  shortName: string;
  group: SubtestGroup;
  officialQuestionCount: number;
  officialDurationMinutes: number;
  breakdownNote?: string;
  description: string;
  keyMaterials: string[];
  difficultySummary: string;
  topics: {
    id: string;
    title: string;
    summary: string;
    materialNote: string;
    difficulty: DifficultyLevel;
  }[];
}

export interface StructuredExplanation {
  diketahui: string[];
  ditanyakan: string;
  alasanRumus: string;
  rumusLatex?: string;
  langkahVertikal: string[];
  kesimpulan: string;
}

export interface UtbkQuestion {
  id: string;
  subtestId: SubtestId;
  subtest: SubtestName;
  puSubgroup?: 'Induktif' | 'Deduktif' | 'Kuantitatif';
  topicId: string;
  topic: string;
  difficulty: DifficultyLevel;
  question: string;
  options: { label: 'A' | 'B' | 'C' | 'D' | 'E'; text: string }[];
  correctAnswer: 'A' | 'B' | 'C' | 'D' | 'E';
  structuredExplanation: StructuredExplanation;
  quickTip: string;
}

export type AccessBadge = 'FREE' | 'PREMIUM';

export type FeatureKey =
  | 'free_materials'
  | 'limited_bank_soal'
  | 'try_out'
  | 'ai_assistant'
  | 'recorded_mentoring'
  | 'diagnostic_test'
  | 'premium_materials'
  | 'live_class_zoom'
  | 'group_mentoring_zoom'
  | 'personal_mentoring_zoom'
  | 'exclusive_evaluation';

export interface PackagePlan {
  id: PackageTier;
  name: string;
  displayName: string;
  tagline: string;
  priceMonthly: number;
  priceFormatted: string;
  popular?: boolean;
  features: string[];
  quotas: {
    aiLimit: number | 'unlimited';
    practiceLimit: number | 'unlimited';
    tryOutLimit: number;
    diagnosticAccess: boolean;
    premiumMaterialsAccess: boolean;
    exclusiveEvaluationAccess: boolean;
    liveClassZoomMonthly: number;
    groupMentoringZoomMonthly: number;
    personalMentoringZoomMonthly: number;
    recordedMentoringAccess: boolean;
    priorityConsult: boolean;
  };
}

export interface AdminQuotaConfig {
  freeAiLimit: number;
  freePracticeLimit: number;
  freeTryOutLimit: number;
  liteAiLimit: number;
  liteTryOutLimit: number;
  growAiLimit: number;
  growTryOutLimit: number;
  intensiveAiLimit: number; // 0 = Unlimited
  intensiveTryOutLimit: number;
}

export interface StudentProfile {
  id: string;
  role: UserRole;
  name: string;
  phone: string;
  phoneVerified?: boolean;
  email?: string;
  school: string;
  targetPtn: string;
  targetMajor: string;
  targetScore: number;
  activePackage: PackageTier;
  packageExpiresAt: string;
  subscriptionStartedAt?: string;
  subscriptionEndsAt?: string;
  avatarInitials: string;
  profileCompleted: boolean;
}

export interface TryOutSubtestScore {
  subtestId: SubtestId;
  subtest: SubtestName;
  group: SubtestGroup;
  score: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  totalQuestions: number;
  accuracy: number;
  category: AbilityCategory;
}

export interface TryOutAttempt {
  id: string;
  packageId: string;
  packageTitle: string;
  mode: 'full-160' | 'subtest';
  subtestId?: SubtestId;
  date: string;
  score: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  totalQuestions: number;
  percentile: number;
  durationUsedSeconds: number;
  answers: Record<string, 'A' | 'B' | 'C' | 'D' | 'E' | null>;
  flaggedIds: string[];
  questionSnapshotIds?: string[];
  subtestScores: TryOutSubtestScore[];
}

export interface TryOutAutosave {
  packageId: string;
  packageTitle: string;
  mode: 'full-160' | 'subtest';
  subtestId?: SubtestId;
  questionIds: string[];
  currentIdx: number;
  answers: Record<string, 'A' | 'B' | 'C' | 'D' | 'E' | null>;
  flaggedIds: string[];
  secondsLeft: number;
  savedAt: string;
}

export interface StudyTask {
  id: string;
  day: 'Senin' | 'Selasa' | 'Rabu' | 'Kamis' | 'Jumat' | 'Sabtu' | 'Minggu';
  timeSlot: string;
  title: string;
  subtest: SubtestName;
  type: 'Materi' | 'Latihan Soal' | 'Try Out' | 'Live Class' | 'Mentoring';
  durationMinutes: number;
  completed: boolean;
}

export interface LiveClassSession {
  id: string;
  title: string;
  subtest: SubtestName;
  mentorName: string;
  mentorCampus: string;
  dateLabel: string;
  timeLabel: string;
  status: 'upcoming' | 'live' | 'recorded';
  enrolled: boolean;
  summary: string;
  zoomLink?: string;
}

export interface MentoringBooking {
  id: string;
  type: 'Video Rekaman' | 'Group Mentoring Zoom' | 'Personal Mentoring Zoom';
  mentorName: string;
  mentorCampus: string;
  dateLabel: string;
  timeLabel: string;
  topic: string;
  status: 'Terjadwal' | 'Tersedia' | 'Selesai';
}

export interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export interface AiChatSession {
  id: string;
  title: string;
  mode: 'chat' | 'pembahasan' | 'rekomendasi';
  subtest: string;
  updatedAt: string;
  messages: AiChatMessage[];
}

export interface AppNotification {
  id: string;
  title: string;
  description: string;
  timeAgo: string;
  read: boolean;
  category: 'jadwal' | 'tryout' | 'ai' | 'sistem';
  targetPage?: PortalPage;
}

export interface DiagnosticResult {
  completedAt: string;
  totalQuestions: number;
  correctCount: number;
  baselineScore: number;
  weakestSubtest: SubtestName;
  strongestSubtest: SubtestName;
  reviewedResult: boolean;
  breakdown: {
    subtestId: SubtestId;
    subtest: SubtestName;
    group: SubtestGroup;
    correct: number;
    total: number;
    accuracy: number;
    estimatedScore: number;
    category: AbilityCategory;
  }[];
  recommendations: string[];
}

export interface OnboardingState {
  profileCompleted: boolean;
  diagnosticCompleted: boolean;
  diagnosticReviewed: boolean;
  studyPlanCreated: boolean;
  firstPracticeDone: boolean;
}

export interface EduvaiAppState {
  student: StudentProfile;
  onboarding: OnboardingState;
  quotaUsage: {
    aiUsed: number;
    practiceUsed: number;
    tryOutUsed: number;
    diagnosticUsed: number;
    liveClassUsed: number;
    groupMentoringUsed: number;
    personalMentoringUsed: number;
  };
  tryOutAttempts: TryOutAttempt[];
  activeTryOutAutosave: TryOutAutosave | null;
  activeResultId: string | null;
  studyTasks: StudyTask[];
  liveClasses: LiveClassSession[];
  mentoringBookings: MentoringBooking[];
  questionProgress: Record<
    string,
    { selected: string; isCorrect: boolean; bookmarked: boolean }
  >;
  aiSessions: AiChatSession[];
  activeAiSessionId: string;
  diagnosticResult: DiagnosticResult | null;
  notifications: AppNotification[];
  monthlyTrend: { month: string; score: number }[];
  settings: {
    studyReminder: boolean;
    tryoutTimerSound: boolean;
    emailDigest: boolean;
    dailyTargetMinutes: number;
  };
}
