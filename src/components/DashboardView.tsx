import React, { useState } from 'react';
import {
  ArrowRight,
  BarChart2,
  BookOpen,
  Bot,
  Calendar,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Crown,
  Lightbulb,
  Lock,
  LogIn,
  Stethoscope,
  Trophy,
  UserPlus,
  Users,
  Video,
} from 'lucide-react';
import { getPackagePlans, getTryOutQuotaSummary } from '../data/eduvaiData';
import {
  DASHBOARD_ACHIEVEMENT_URL,
  EMPTY_STATE_STUDY_URL,
} from '../data/visualAssets';
import { SafeIllustration } from './VisualHelpers';
import { canAccessFeature, getAiQuotaSummary } from '../utils/featureAccess';
import {
  AdminQuotaConfig,
  EduvaiAppState,
  FeatureKey,
  PackageTier,
  PortalPage,
} from '../types/eduvai';

interface DashboardViewProps {
  isAuthenticated: boolean;
  state: EduvaiAppState | null;
  adminConfig: AdminQuotaConfig;
  onNavigate: (page: PortalPage) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onRequestUpgrade: (featureKey: FeatureKey, recommendedPkg?: PackageTier) => void;
  onQuotaExhaustedRedirect: (title: string, message: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  isAuthenticated,
  state,
  adminConfig,
  onNavigate,
  onOpenAuth,
  onRequestUpgrade,
  onQuotaExhaustedRedirect,
}) => {
  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null);

  // Empty state before login — never show dummy Amanda personal data to unauthenticated visitors
  if (!isAuthenticated || !state) {
    return (
      <div className="space-y-6">
        <div className="rounded-3xl bg-gradient-to-br from-[#142B4A] via-[#1B3961] to-[#1674C8] text-white p-6 sm:p-9 shadow-lg border border-[#234572]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-white/15 border border-white/20 text-xs font-semibold text-[#F2B84B]">
                <Lock className="w-3.5 h-3.5" />
                <span>Area Personal Siswa · Free Trial Tersedia</span>
              </div>
              <h1 className="font-heading text-2xl sm:text-3xl font-extrabold leading-tight">
                Masuk atau Daftar Gratis untuk Melihat Progress UTBK Pribadimu
              </h1>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                Mulai gratis tanpa wajib beli paket! Dapatkan akses Materi Gratis, Bank Soal
                terbatas, Try Out sesuai kuota gratis, AI Learning Assistant (kualitas penuh), serta
                Video Mentoring Rekaman.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onOpenAuth('register')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#F2B84B] hover:bg-[#e5aa3b] text-[#142B4A] font-bold text-sm cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Daftar Akun Gratis</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-sm border border-white/25 cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Login Akun</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <SafeIllustration
                src={DASHBOARD_ACHIEVEMENT_URL}
                alt="Ilustrasi target akademik dan pencapaian persiapan UTBK siswa"
                aspectClass="aspect-[4/3]"
                className="border-white/25 shadow-xl"
              />
            </div>
          </div>
        </div>

        {/* Preview of Free vs Premium Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              badge: 'FREE' as const,
              title: 'Bank Soal & 7 Subtes Resmi',
              desc: 'TPS (PU, PPU, PBM, PK) dan Tes Literasi (Lit. Indonesia, Lit. Inggris, PM) terpisah rapi.',
              action: () => onNavigate('question-bank'),
              cta: 'Lihat 7 Subtes UTBK',
            },
            {
              badge: 'FREE' as const,
              title: 'Try Out 160 Soal (195 Menit)',
              desc: 'Simulasi penuh atau latihan per subtes dengan pembahasan vertikal LaTeX.',
              action: () => onNavigate('try-out-center'),
              cta: 'Lihat Preview Try Out',
            },
            {
              badge: 'PREMIUM' as const,
              title: 'Diagnostic Test 20 Soal',
              desc: 'Pemetaan kemampuan awal 7 subtes dan rekomendasi Study Plan otomatis (LITE+).',
              action: () => onNavigate('diagnostic-test'),
              cta: 'Lihat Preview Diagnostic',
            },
          ].map((card) => (
            <div
              key={card.title}
              className="bg-white rounded-2xl border border-[#C3D7ED] p-6 flex flex-col justify-between gap-4 shadow-sm"
            >
              <div>
                <span
                  className={`inline-block px-2.5 py-0.5 rounded-md text-[10px] font-extrabold mb-2.5 ${
                    card.badge === 'FREE'
                      ? 'bg-[#DCFCE7] border border-[#86EFAC] text-[#065F46]'
                      : 'bg-[#FDF1D0] border border-[#E5B852] text-[#7A4E0B]'
                  }`}
                >
                  {card.badge}
                </span>
                <h2 className="font-heading font-bold text-base text-[#142B4A]">{card.title}</h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                  {card.desc}
                </p>
              </div>
              <button
                type="button"
                onClick={card.action}
                className="text-xs font-bold text-[#1674C8] hover:underline text-left cursor-pointer"
              >
                {card.cta} →
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const plans = getPackagePlans(adminConfig);
  const activePlan =
    plans.find((p) => p.id === state.student.activePackage) ?? plans[0];
  const tryOutQuota = getTryOutQuotaSummary(state, adminConfig);
  const aiQuota = getAiQuotaSummary(state, adminConfig);
  const isFree = state.student.activePackage === 'FREE';
  const hasDiagnosticAccess = canAccessFeature(state.student.activePackage, 'diagnostic_test');
  const hasLiveZoomAccess = canAccessFeature(state.student.activePackage, 'live_class_zoom');

  const avgScore =
    state.tryOutAttempts.length > 0
      ? Math.round(
          state.tryOutAttempts.reduce((sum, a) => sum + a.score, 0) /
            state.tryOutAttempts.length
        )
      : state.diagnosticResult?.baselineScore ?? 0;

  // Onboarding Checklist tailored cleanly for Free Trial vs Paid packages
  const onboardingSteps = isFree
    ? [
        {
          id: 'profile',
          label: 'Lengkapi profil & target PTN',
          badge: 'FREE' as const,
          locked: false,
          done: state.onboarding.profileCompleted,
          action: () => onNavigate('profile'),
        },
        {
          id: 'practice',
          label: 'Coba materi & soal gratis subtes',
          badge: 'FREE' as const,
          locked: false,
          done:
            state.onboarding.firstPracticeDone ||
            Object.keys(state.questionProgress).length > 0,
          action: () => onNavigate('question-bank'),
        },
        {
          id: 'ai',
          label: 'Tanya AI Learning Assistant',
          badge: 'FREE' as const,
          locked: false,
          done: state.quotaUsage.aiUsed > 0,
          action: () => onNavigate('ai-learning'),
        },
        {
          id: 'mentoring-rec',
          label: 'Tonton video mentoring rekaman',
          badge: 'FREE' as const,
          locked: false,
          done: state.mentoringBookings.length > 0,
          action: () => onNavigate('mentoring'),
        },
        {
          id: 'tryout',
          label: 'Kerjakan Try Out (kuota gratis)',
          badge: 'FREE' as const,
          locked: false,
          done: state.tryOutAttempts.length > 0,
          action: () => onNavigate('try-out-center'),
        },
      ]
    : [
        {
          id: 'profile',
          label: 'Lengkapi profil & target PTN',
          badge: 'FREE' as const,
          locked: false,
          done: state.onboarding.profileCompleted,
          action: () => onNavigate('profile'),
        },
        {
          id: 'diag',
          label: 'Kerjakan Diagnostic Test (20 soal)',
          badge: 'PREMIUM' as const,
          locked: !hasDiagnosticAccess,
          done: state.onboarding.diagnosticCompleted,
          action: () =>
            hasDiagnosticAccess
              ? onNavigate('diagnostic-test')
              : onRequestUpgrade('diagnostic_test', 'LITE'),
        },
        {
          id: 'review',
          label: 'Lihat hasil & analisis kemampuan',
          badge: 'PREMIUM' as const,
          locked: !hasDiagnosticAccess,
          done: state.onboarding.diagnosticReviewed,
          action: () =>
            hasDiagnosticAccess
              ? onNavigate('diagnostic-test')
              : onRequestUpgrade('diagnostic_test', 'LITE'),
        },
        {
          id: 'plan',
          label: 'Buat Study Plan mingguan',
          badge: 'FREE' as const,
          locked: false,
          done: state.onboarding.studyPlanCreated || state.studyTasks.length > 0,
          action: () => onNavigate('study-plan'),
        },
        {
          id: 'practice',
          label: 'Mulai latihan subtes atau Try Out',
          badge: 'FREE' as const,
          locked: false,
          done:
            state.onboarding.firstPracticeDone ||
            Object.keys(state.questionProgress).length > 0 ||
            state.tryOutAttempts.length > 0,
          action: () => onNavigate('question-bank'),
        },
      ];

  const onboardingDoneCount = onboardingSteps.filter((s) => s.done).length;
  const onboardingPct = Math.round((onboardingDoneCount / onboardingSteps.length) * 100);

  const completedTasks = state.studyTasks.filter((t) => t.completed).length;
  const totalTasks = state.studyTasks.length || 1;
  const readinessPct =
    state.tryOutAttempts.length === 0 && !state.diagnosticResult
      ? Math.round((onboardingDoneCount / onboardingSteps.length) * 40)
      : Math.min(
          98,
          Math.max(
            30,
            Math.round(
              45 +
                (completedTasks / totalTasks) * 20 +
                Math.min(30, (avgScore / Math.max(1, state.student.targetScore)) * 30)
            )
          )
        );

  const recommendedSubtest =
    state.diagnosticResult?.weakestSubtest ?? 'Penalaran Matematika';

  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (readinessPct / 100) * circumference;

  const trend = state.monthlyTrend;
  const minVal = 600;
  const maxVal = 800;
  const chartW = 240;
  const chartH = 92;
  const points = trend.map((item, i) => {
    const x =
      trend.length === 1
        ? chartW / 2
        : 18 + (i / (trend.length - 1)) * (chartW - 36);
    const y = chartH - 18 - ((item.score - minVal) / (maxVal - minVal)) * (chartH - 34);
    return { ...item, x, y };
  });

  return (
    <div className="space-y-6">
      {/* Greeting Header Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 bg-[#DCEAF9] border border-[#9EC3EA] rounded-2xl p-6 flex flex-col justify-center shadow-xs">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#142B4A] tracking-tight">
              Halo, {state.student.name}! 👋
            </h1>
            <span
              className={`px-2.5 py-0.5 rounded-lg text-[11px] font-extrabold ${
                isFree
                  ? 'bg-[#DCFCE7] text-[#065F46] border border-[#86EFAC]'
                  : 'bg-[#142B4A] text-[#F2B84B]'
              }`}
            >
              {isFree ? 'FREE TRIAL' : `EDUVAI ${state.student.activePackage}`}
            </span>
          </div>
          <p className="text-[#1E293B] text-sm sm:text-base mt-1.5">
            Target PTN: <span className="font-bold text-[#142B4A]">{state.student.targetPtn}</span>{' '}
            · {state.student.targetMajor}
          </p>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-gradient-to-br from-[#142B4A] to-[#1E4476] text-white p-4 sm:p-5 flex items-center justify-between gap-4 shadow-sm border border-[#234572]">
          <div className="space-y-1.5 min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#F2B84B]">
              <Trophy className="w-3.5 h-3.5 shrink-0" />
              <span>Target Akademik</span>
            </div>
            <div className="font-heading font-bold text-base sm:text-lg leading-tight">
              {onboardingDoneCount === onboardingSteps.length
                ? 'Progres belajarmu konsisten!'
                : 'Ayo selesaikan langkah awalmu!'}
            </div>
            <p className="text-xs text-[#BAE0FF]">
              {isFree
                ? `Materi dasar, AI Tutor, Try Out, & video rekaman aktif.`
                : `Paket ${state.student.activePackage} aktif hingga ${state.student.packageExpiresAt}.`}
            </p>
          </div>
          <div className="w-28 sm:w-32 shrink-0">
            <SafeIllustration
              src={DASHBOARD_ACHIEVEMENT_URL}
              alt="Ilustrasi target dan pencapaian belajar EDUVAI"
              aspectClass="aspect-[4/3]"
              className="border-white/25"
            />
          </div>
        </div>
      </div>

      {/* 4 KPI Cards: Paket Aktif, Skor Estimasi, Kuota Try Out, Kuota AI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('subscription')}
          className="bg-white hover:border-[#1674C8] rounded-2xl p-5 border border-[#C3D7ED] shadow-sm flex items-center gap-4 text-left transition-all cursor-pointer"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#FDF1D0] border border-[#E5B852] text-[#B87D14] flex items-center justify-center shrink-0">
            <Crown className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-slate-500 font-medium">Paket Aktif</div>
            <div className="font-heading text-base font-extrabold text-[#142B4A] truncate">
              {activePlan.displayName}
            </div>
            <div className="text-[11px] text-slate-600 mt-0.5">
              {state.student.packageExpiresAt}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('try-out-result')}
          className="bg-white hover:border-[#1674C8] rounded-2xl p-5 border border-[#C3D7ED] shadow-sm flex items-center gap-4 text-left transition-all cursor-pointer"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#DCEAF9] border border-[#9EC3EA] text-[#1674C8] flex items-center justify-center shrink-0">
            <BarChart2 className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-slate-500 font-medium">Estimasi Skor Rata-rata</div>
            <div className="font-heading text-2xl font-extrabold text-[#142B4A] font-mono-num">
              {avgScore > 0 ? avgScore : '—'}
            </div>
            <div className="text-[11px] text-slate-600 mt-0.5">
              {state.tryOutAttempts.length > 0
                ? 'Estimasi internal EDUVAI'
                : 'Kerjakan Try Out pertama'}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() =>
            tryOutQuota.isExceeded
              ? onQuotaExhaustedRedirect(
                  isFree
                    ? `Kuota Try Out Free Trial Habis (${tryOutQuota.label})`
                    : `Kuota Try Out EDUVAI ${state.student.activePackage} Habis`,
                  isFree
                    ? `Semua ${tryOutQuota.limit} kuota Try Out Free Trial Anda telah terpakai. Silakan pilih paket EDUVAI (LITE 5x/bln, GROW 8x/bln, atau INTENSIVE 12x/bln) untuk melanjutkan Try Out.`
                    : `Semua ${tryOutQuota.limit} kuota Try Out periode 30 hari Anda telah terpakai. Upgrade atau perpanjang paket EDUVAI untuk melanjutkan.`
                )
              : onNavigate('try-out-center')
          }
          className={`rounded-2xl p-5 border shadow-sm flex items-center gap-4 text-left transition-all cursor-pointer ${
            tryOutQuota.isExceeded
              ? 'bg-[#FDF1D0] border-[#E5B852] hover:border-[#142B4A]'
              : 'bg-white border-[#C3D7ED] hover:border-[#1674C8]'
          }`}
        >
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border ${
              tryOutQuota.isExceeded
                ? 'bg-white border-[#E5B852] text-[#B87D14]'
                : 'bg-[#DCFCE7] border-[#86EFAC] text-[#059669]'
            }`}
          >
            <ClipboardCheck className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-slate-500 font-medium">Sisa Kuota Try Out</div>
            <div className="font-heading text-base font-extrabold text-[#142B4A] font-mono-num">
              {tryOutQuota.label}
            </div>
            <div className="text-[11px] text-slate-600 mt-0.5">
              {tryOutQuota.isExceeded
                ? 'Kuota habis · Pilih paket EDUVAI →'
                : `Terpakai ${tryOutQuota.used}/${tryOutQuota.limit} (${isFree ? 'Free Trial' : '30 hari'})`}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() =>
            aiQuota.isExceeded
              ? onRequestUpgrade('ai_assistant', isFree ? 'LITE' : 'GROW')
              : onNavigate('ai-learning')
          }
          className={`rounded-2xl p-5 border shadow-sm flex items-center gap-4 text-left transition-all cursor-pointer ${
            aiQuota.isExceeded
              ? 'bg-[#FDF1D0] border-[#E5B852] hover:border-[#142B4A]'
              : 'bg-white border-[#C3D7ED] hover:border-[#1674C8]'
          }`}
        >
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border ${
              aiQuota.isExceeded
                ? 'bg-white border-[#E5B852] text-[#B87D14]'
                : 'bg-[#DCEAF9] border-[#9EC3EA] text-[#1674C8]'
            }`}
          >
            <Bot className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-slate-500 font-medium">Sisa Kuota AI Assistant</div>
            <div className="font-heading text-base font-extrabold text-[#142B4A] font-mono-num">
              {aiQuota.limit === 'unlimited' ? 'Unlimited' : aiQuota.label}
            </div>
            <div className="text-[11px] text-slate-600 mt-0.5">
              {aiQuota.isExceeded
                ? 'Kuota AI habis · Upgrade kuota →'
                : 'Kualitas & model AI penuh'}
            </div>
          </div>
        </button>
      </div>

      {tryOutQuota.isExceeded && (
        <div className="rounded-2xl bg-[#FEF6E2] border border-[#F2B84B] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-start gap-3 text-sm text-[#142B4A]">
            <Lock className="w-5 h-5 text-[#D99B26] shrink-0 mt-0.5" />
            <div>
              <div className="font-heading font-bold">
                Kuota Try Out {isFree ? 'Free Trial' : activePlan.displayName} Habis ({tryOutQuota.label})
              </div>
              <p className="text-xs sm:text-sm text-slate-700 mt-0.5">
                {isFree
                  ? `Semua ${tryOutQuota.limit} kuota Try Out Free Trial Anda telah terpakai. Pilih paket EDUVAI (LITE 5x/bln, GROW 8x/bln, atau INTENSIVE 12x/bln) untuk melanjutkan Try Out.`
                  : `Semua ${tryOutQuota.limit} kuota Try Out periode 30 hari Anda telah terpakai. Upgrade atau perpanjang langganan pada halaman pilihan paket EDUVAI.`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              onQuotaExhaustedRedirect(
                isFree
                  ? `Kuota Try Out Free Trial Habis (${tryOutQuota.label})`
                  : `Kuota Try Out EDUVAI ${state.student.activePackage} Habis`,
                isFree
                  ? `Semua ${tryOutQuota.limit} kuota Try Out Free Trial Anda telah terpakai. Pilih paket berbayar EDUVAI di bawah ini untuk melanjutkan simulasi Try Out.`
                  : `Semua ${tryOutQuota.limit} kuota Try Out periode 30 hari Anda telah terpakai. Upgrade atau perpanjang paket di bawah ini.`
              )
            }
            className="px-4 py-2.5 rounded-xl bg-[#142B4A] hover:bg-[#1E3B63] text-white text-xs font-bold shrink-0 cursor-pointer"
          >
            Pilih Paket EDUVAI →
          </button>
        </div>
      )}

      {/* Onboarding Checklist Card + Non-Pushy Free Overview */}
      <div className="bg-white rounded-2xl border border-[#C3D7ED] p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-base font-bold text-[#142B4A]">
              Panduan Memulai Persiapan UTBK ({onboardingDoneCount}/{onboardingSteps.length})
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Mulai belajar gratis langsung tanpa wajib berlangganan. Upgrade kapan saja saat siap.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-32 h-2.5 rounded-full bg-[#DCEAF9] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#1674C8] transition-all"
                style={{ width: `${onboardingPct}%` }}
              />
            </div>
            <span className="font-mono-num text-xs font-bold text-[#1674C8]">
              {onboardingPct}%
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {onboardingSteps.map((step, idx) => (
            <button
              key={step.id}
              type="button"
              onClick={step.action}
              className={`p-3.5 rounded-xl border text-left flex flex-col justify-between gap-2 transition-all cursor-pointer ${
                step.done
                  ? 'bg-[#DCFCE7] border-[#7FD8A2] text-[#065F46]'
                  : 'bg-[#DCEAF9] hover:bg-[#CFE3F8] border-[#9EC3EA] text-[#142B4A]'
              }`}
            >
              <div className="flex items-start gap-2">
                {step.done ? (
                  <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-4 h-4 text-[#1674C8] shrink-0 mt-0.5" />
                )}
                <div className="text-xs font-semibold leading-snug">
                  {idx + 1}. {step.label}
                </div>
              </div>
              <span
                className={`self-start px-1.5 py-0.5 rounded text-[9px] font-extrabold ${
                  step.badge === 'FREE'
                    ? 'bg-white/90 text-[#065F46] border border-[#86EFAC]'
                    : 'bg-[#FDF1D0] text-[#7A4E0B] border border-[#E5B852]'
                }`}
              >
                {step.badge}
              </span>
            </button>
          ))}
        </div>

        {isFree && (
          <div className="pt-2.5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="text-[#334155]">
              <span className="font-semibold text-[#142B4A]">Ringkasan Kuota Free Trial:</span>{' '}
              Latihan Soal{' '}
              <strong className="font-mono-num text-[#1674C8]">
                {Math.max(0, adminConfig.freePracticeLimit - state.quotaUsage.practiceUsed)}/
                {adminConfig.freePracticeLimit}
              </strong>{' '}
              · Try Out{' '}
              <strong className="font-mono-num text-[#1674C8]">
                {tryOutQuota.label}
              </strong>{' '}
              · AI Assistant{' '}
              <strong className="font-mono-num text-[#1674C8]">
                {aiQuota.limit === 'unlimited' ? '∞' : `${aiQuota.remaining}/${aiQuota.limit}`}
              </strong>{' '}
              · Video Rekaman <strong className="text-[#065F46]">Gratis</strong>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('subscription')}
              className="text-xs font-semibold text-[#1674C8] hover:underline text-left cursor-pointer shrink-0"
            >
              Lihat Paket Berbayar (Opsional) →
            </button>
          </div>
        )}
      </div>

      {/* Middle Row: Progress Persiapan UTBK & Jadwal Terdekat */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#C3D7ED] p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading text-base sm:text-lg font-bold text-[#142B4A]">
              Progress Persiapan UTBK
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('progress-tracker')}
              className="text-xs font-semibold text-[#1674C8] hover:underline cursor-pointer"
            >
              Detail Progress →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
            <div className="sm:col-span-6 flex items-center gap-5">
              <div className="relative w-28 h-28 shrink-0">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r={radius} fill="none" stroke="#DCEAF9" strokeWidth="10" />
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke="#1674C8"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="font-heading text-xl font-extrabold text-[#142B4A] font-mono-num">
                    {readinessPct}%
                  </span>
                </div>
              </div>

              <div>
                <div className="text-xs font-medium text-slate-500">Target Skor</div>
                <div className="font-heading text-2xl font-extrabold text-[#142B4A] font-mono-num">
                  &gt; {state.student.targetScore}
                </div>
                <div className="text-[11px] text-slate-600 mt-1">
                  Skala estimasi internal EDUVAI
                </div>
              </div>
            </div>

            <div className="sm:col-span-6 bg-[#DCEAF9] rounded-2xl p-3.5 border border-[#9EC3EA]">
              {points.length === 0 ? (
                <div className="flex items-center gap-3 py-1">
                  <div className="w-20 shrink-0">
                    <SafeIllustration
                      src={EMPTY_STATE_STUDY_URL}
                      alt="Belum ada grafik tren skor Try Out"
                      aspectClass="aspect-[4/3]"
                      className="bg-white border-[#9EC3EA]"
                    />
                  </div>
                  <div className="text-left">
                    <div className="text-xs font-bold text-[#142B4A]">Belum Ada Tren Skor</div>
                    <p className="text-[11px] text-[#334155] mt-0.5 leading-snug">
                      Selesaikan Try Out pertama agar grafik perkembangan muncul di sini.
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                    <span>Tren Skor Estimasi</span>
                    <span className="font-mono-num font-semibold text-[#1674C8]">
                      {hoveredPoint !== null
                        ? `${points[hoveredPoint].month}: ${points[hoveredPoint].score}`
                        : `Terbaru: ${points[points.length - 1]?.score}`}
                    </span>
                  </div>
                  <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-24 overflow-visible">
                    {points.length > 1 && (
                      <polyline
                        fill="none"
                        stroke="#1674C8"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points={points.map((p) => `${p.x},${p.y}`).join(' ')}
                      />
                    )}
                    {points.map((pt, idx) => (
                      <g key={pt.month}>
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={hoveredPoint === idx ? 5.5 : 4}
                          fill={hoveredPoint === idx ? '#F2B84B' : '#1674C8'}
                          stroke="#FFFFFF"
                          strokeWidth="2"
                          className="cursor-pointer transition-all"
                          onMouseEnter={() => setHoveredPoint(idx)}
                          onMouseLeave={() => setHoveredPoint(null)}
                        />
                        <text
                          x={pt.x}
                          y={chartH - 2}
                          textAnchor="middle"
                          className="text-[10px] fill-slate-500 font-medium"
                        >
                          {pt.month}
                        </text>
                      </g>
                    ))}
                  </svg>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Jadwal & Agenda */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#C3D7ED] p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading text-base sm:text-lg font-bold text-[#142B4A]">
              Jadwal Belajar Terdekat
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('study-plan')}
              className="text-xs font-semibold text-[#1674C8] hover:underline cursor-pointer"
            >
              Lihat Semua →
            </button>
          </div>

          {state.studyTasks.length === 0 ? (
            <div className="p-4 rounded-2xl bg-[#DCEAF9] border border-[#9EC3EA] flex items-center gap-3.5">
              <div className="w-24 shrink-0">
                <SafeIllustration
                  src={EMPTY_STATE_STUDY_URL}
                  alt="Study Plan belum dibuat"
                  aspectClass="aspect-[4/3]"
                  className="bg-white border-[#9EC3EA]"
                />
              </div>
              <div className="space-y-2 text-left">
                <div className="text-xs font-bold text-[#142B4A]">
                  Study Plan Belum Dibuat
                </div>
                <p className="text-[11px] text-[#334155] leading-snug">
                  {hasDiagnosticAccess
                    ? 'Kerjakan Diagnostic Test 20 soal untuk jadwal otomatis.'
                    : 'Susun target mingguanmu di Study Plan.'}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    onNavigate(hasDiagnosticAccess ? 'diagnostic-test' : 'study-plan')
                  }
                  className="px-3.5 py-1.5 rounded-xl bg-[#1674C8] text-white text-xs font-semibold cursor-pointer"
                >
                  {hasDiagnosticAccess ? 'Mulai Diagnostic →' : 'Buat Study Plan →'}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {state.studyTasks.slice(0, 2).map((task) => (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => onNavigate('study-plan')}
                  className="w-full p-3.5 rounded-xl bg-[#DCEAF9] hover:bg-[#CFE3F8] border border-[#9EC3EA] flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-white text-[#1674C8] border border-[#B9D1EA] flex items-center justify-center shrink-0">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-mono-num text-xs font-bold text-[#142B4A]">
                        {task.day} · {task.timeSlot}
                      </div>
                      <div className="text-xs text-[#334155] truncate">{task.title}</div>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-[#1674C8] shrink-0">Detail</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Row: Rekomendasi Belajar & Akses Cepat with FREE / PREMIUM / LOCKED tags */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 bg-[#DCEAF9] rounded-2xl border border-[#9EC3EA] p-6 shadow-sm flex items-center justify-between gap-5">
          <div className="space-y-3">
            <h2 className="font-heading text-base sm:text-lg font-bold text-[#142B4A]">
              Rekomendasi Belajar
            </h2>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-white border border-[#B9D1EA] text-[#1674C8] flex items-center justify-center shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
              <p className="text-sm text-[#142B4A] leading-relaxed">
                {state.diagnosticResult ? (
                  <>
                    Subtes prioritas yang perlu ditingkatkan:{' '}
                    <span className="font-bold text-[#1674C8]">{recommendedSubtest}</span>
                  </>
                ) : isFree ? (
                  <>
                    Mulai berlatih gratis di <strong>Bank Soal 7 Subtes</strong> atau konsultasi soal
                    sulit bersama <strong>AI Study Assistant</strong>.
                  </>
                ) : (
                  <>
                    Ikuti <strong>Diagnostic Test 20 Soal</strong> untuk memetakan subtes prioritasmu.
                  </>
                )}
              </p>
            </div>
            <div className="pt-1 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  onNavigate(
                    state.diagnosticResult || isFree ? 'question-bank' : 'diagnostic-test'
                  )
                }
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#142B4A] hover:bg-[#1E3B63] text-white text-xs font-semibold transition-all cursor-pointer active:scale-[0.98]"
              >
                <span>
                  {state.diagnosticResult
                    ? 'Latih Subtes Prioritas'
                    : isFree
                    ? 'Buka Materi & Soal Gratis'
                    : 'Mulai Diagnostic Test'}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              {isFree && (
                <button
                  type="button"
                  onClick={() => onRequestUpgrade('diagnostic_test', 'LITE')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#FDF1D0] hover:bg-[#FCE6AE] border border-[#E5B852] text-[#7A4E0B] text-xs font-bold cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5 text-[#B87D14]" />
                  <span>Diagnostic Test (PREMIUM)</span>
                </button>
              )}
            </div>
          </div>

          <div className="hidden sm:flex w-20 h-20 rounded-2xl bg-[#FDF1D0] border border-[#E5B852] items-center justify-center shrink-0 shadow-xs">
            <Lightbulb className="w-10 h-10 text-[#C6891B]" />
          </div>
        </div>

        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#C3D7ED] p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading text-base sm:text-lg font-bold text-[#142B4A]">
              Akses Cepat Fitur
            </h2>
            <span className="text-[11px] text-slate-600">
              Label <strong className="text-[#065F46]">FREE</strong> &{' '}
              <strong className="text-[#7A4E0B]">PREMIUM</strong>
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {[
              {
                label: 'AI Tutor',
                icon: Bot,
                page: 'ai-learning' as PortalPage,
                badge: 'FREE' as const,
                locked: false,
                feature: 'ai_assistant' as FeatureKey,
              },
              {
                label: 'Try Out',
                icon: ClipboardCheck,
                page: 'try-out-center' as PortalPage,
                badge: 'FREE' as const,
                locked: false,
                feature: 'try_out' as FeatureKey,
              },
              {
                label: 'Diagnostic',
                icon: Stethoscope,
                page: 'diagnostic-test' as PortalPage,
                badge: 'PREMIUM' as const,
                locked: !hasDiagnosticAccess,
                feature: 'diagnostic_test' as FeatureKey,
              },
              {
                label: 'Live Zoom',
                icon: Video,
                page: 'live-class' as PortalPage,
                badge: 'PREMIUM' as const,
                locked: !hasLiveZoomAccess,
                feature: 'live_class_zoom' as FeatureKey,
              },
              {
                label: 'Mentoring',
                icon: Users,
                page: 'mentoring' as PortalPage,
                badge: 'FREE' as const,
                locked: false,
                feature: 'recorded_mentoring' as FeatureKey,
              },
            ].map((sc) => {
              const Icon = sc.icon;
              return (
                <button
                  key={sc.label}
                  type="button"
                  onClick={() =>
                    sc.locked ? onRequestUpgrade(sc.feature) : onNavigate(sc.page)
                  }
                  className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 text-center transition-all cursor-pointer group ${
                    sc.locked
                      ? 'bg-[#FDF1D0]/60 hover:bg-[#FDF1D0] border-[#E5B852]'
                      : 'bg-[#DCEAF9] hover:bg-[#CEE2F7] border-[#9EC3EA]'
                  }`}
                >
                  <span
                    className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold inline-flex items-center gap-0.5 ${
                      sc.locked
                        ? 'bg-[#142B4A] text-[#F2B84B]'
                        : sc.badge === 'PREMIUM'
                        ? 'bg-[#1674C8] text-white'
                        : 'bg-[#DCFCE7] border border-[#86EFAC] text-[#065F46]'
                    }`}
                  >
                    {sc.locked && <Lock className="w-2.5 h-2.5" />}
                    <span>{sc.locked ? 'LOCKED' : sc.badge}</span>
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-white border border-[#B9D1EA] group-hover:bg-[#1674C8] text-[#1674C8] group-hover:text-white flex items-center justify-center shadow-2xs transition-colors">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[11px] font-semibold text-[#142B4A] leading-tight">
                    {sc.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
