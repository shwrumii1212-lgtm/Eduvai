import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Bot,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Flag,
  Info,
  Lock,
  Pause,
  Play,
  Save,
  XCircle,
} from 'lucide-react';
import { getTryOutQuotaSummary } from '../data/eduvaiData';
import {
  buildFullTryOut160,
  buildSubtestQuestionSet,
  getAbilityCategory,
  SUBTEST_SPECS,
} from '../data/utbkBank';
import {
  AdminQuotaConfig,
  EduvaiAppState,
  FeatureKey,
  PackageTier,
  PortalPage,
  SubtestId,
  TryOutAttempt,
  TryOutAutosave,
  UtbkQuestion,
} from '../types/eduvai';
import { canAccessFeature } from '../utils/featureAccess';
import { MathText, StructuredExplanationCard } from './MathRenderer';
import { EMPTY_STATE_STUDY_URL, TRYOUT_EXAM_FOCUS_URL } from '../data/visualAssets';
import { EmptyStatePanel, SafeIllustration } from './VisualHelpers';

interface TryOutCenterViewProps {
  isAuthenticated: boolean;
  state: EduvaiAppState | null;
  adminConfig: AdminQuotaConfig;
  onSaveAutosave: (autosave: TryOutAutosave | null) => void;
  onStartTryOut: () => Promise<{ ok: boolean; error?: string; code?: string }>;
  onCompleteTryOut: (
    attempt: TryOutAttempt
  ) => Promise<{ ok: boolean; error?: string; code?: string }>;
  onViewResult: (attemptId: string) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onNavigate: (page: PortalPage) => void;
  onRequestUpgrade: (featureKey: FeatureKey, recommendedPkg?: PackageTier) => void;
  onQuotaExhaustedRedirect: (title: string, message: string) => void;
}

export const TryOutCenterView: React.FC<TryOutCenterViewProps> = ({
  isAuthenticated,
  state,
  adminConfig,
  onSaveAutosave,
  onStartTryOut,
  onCompleteTryOut,
  onViewResult,
  onOpenAuth,
  onNavigate,
  onQuotaExhaustedRedirect,
}) => {
  const [activeExam, setActiveExam] = useState<{
    packageId: string;
    packageTitle: string;
    mode: 'full-160' | 'subtest';
    subtestId?: SubtestId;
    questions: UtbkQuestion[];
    totalDurationSeconds: number;
  } | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, 'A' | 'B' | 'C' | 'D' | 'E' | null>>({});
  const [flaggedIds, setFlaggedIds] = useState<string[]>([]);
  const [secondsLeft, setSecondsLeft] = useState(195 * 60);
  const [isPaused, setIsPaused] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [startingTryOut, setStartingTryOut] = useState(false);
  const [startError, setStartError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const allQuestionsPool = useMemo(() => buildFullTryOut160(), []);

  useEffect(() => {
    if (!activeExam || isPaused) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [activeExam, isPaused]);

  // Autosave progress to persistent backend state periodically and on key changes
  useEffect(() => {
    if (!activeExam || !isAuthenticated) return;
    const timeout = setTimeout(() => {
      onSaveAutosave({
        packageId: activeExam.packageId,
        packageTitle: activeExam.packageTitle,
        mode: activeExam.mode,
        subtestId: activeExam.subtestId,
        questionIds: activeExam.questions.map((q) => q.id),
        currentIdx,
        answers,
        flaggedIds,
        secondsLeft,
        savedAt: new Date().toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      });
    }, 800);
    return () => clearTimeout(timeout);
  }, [activeExam, currentIdx, answers, flaggedIds]);

  const formatTimer = (totalSec: number) => {
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    return [hrs, mins, secs].map((v) => String(v).padStart(2, '0')).join(':');
  };

  if (!isAuthenticated || !state) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-3xl border border-[#B9D1EA] p-6 sm:p-9 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#DCEAF9] border border-[#9EC3EA] text-[#142B4A] text-xs font-bold">
              <ClipboardCheck className="w-4 h-4 text-[#1674C8]" />
              <span>SIMULASI RESMI 7 SUBTES</span>
            </div>
            <h1 className="font-heading text-xl sm:text-2xl font-extrabold text-[#142B4A]">
              Try Out Center UTBK-SNBT 2026 (160 Soal · 195 Menit)
            </h1>
            <p className="text-sm text-[#334155] leading-relaxed">
              Simulasi penuh 7 subtes resmi (TPS 90 soal & Tes Literasi 70 soal) serta mode latihan
              per subtes. Masuk atau daftar akun gratis untuk memulai dan menyimpan hasil evaluasi
              ke server.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className="px-5 py-2.5 rounded-xl bg-[#142B4A] hover:bg-[#1E3B63] text-white text-sm font-semibold cursor-pointer shadow-xs"
              >
                Daftar Gratis ({adminConfig.freeTryOutLimit}x Try Out)
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="px-5 py-2.5 rounded-xl bg-[#DCEAF9] border border-[#9EC3EA] hover:bg-[#CFE3F8] text-[#142B4A] text-sm font-semibold cursor-pointer"
              >
                Login
              </button>
            </div>
          </div>
          <div className="md:col-span-5">
            <SafeIllustration
              src={TRYOUT_EXAM_FOCUS_URL}
              alt="Simulasi ujian komputer Try Out UTBK EDUVAI"
              aspectClass="aspect-[4/3]"
            />
          </div>
        </div>
      </div>
    );
  }

  const tryOutQuota = getTryOutQuotaSummary(state, adminConfig);
  const quotaExceeded = tryOutQuota.isExceeded;
  const isFree = state.student.activePackage === 'FREE';

  const redirectToPackagesWithNotice = (customMsg?: string) => {
    const title = isFree
      ? `Kuota Try Out Free Trial Habis (${tryOutQuota.label})`
      : `Kuota Try Out EDUVAI ${state.student.activePackage} Habis (${tryOutQuota.label})`;
    const msg =
      customMsg ??
      (isFree
        ? `Semua ${tryOutQuota.limit} kuota Try Out Free Trial Anda telah terpakai. Silakan pilih paket EDUVAI (LITE 5x/bln, GROW 8x/bln, atau INTENSIVE 12x/bln) untuk melanjutkan Try Out.`
        : `Semua ${tryOutQuota.limit} kuota Try Out periode 30 hari Anda telah terpakai. Silakan pilih atau perpanjang paket EDUVAI untuk melanjutkan.`);
    onQuotaExhaustedRedirect(title, msg);
  };

  const verifyQuotaBeforeStart = async (): Promise<boolean> => {
    setStartError('');
    if (quotaExceeded) {
      redirectToPackagesWithNotice();
      return false;
    }
    setStartingTryOut(true);
    const check = await onStartTryOut();
    setStartingTryOut(false);
    if (!check.ok) {
      if (check.code === 'QUOTA_EXCEEDED') {
        redirectToPackagesWithNotice(check.error);
      } else {
        setStartError(check.error ?? 'Gagal memulai Try Out.');
      }
      return false;
    }
    return true;
  };

  const startFull160 = async () => {
    if (startingTryOut) return;
    const allowed = await verifyQuotaBeforeStart();
    if (!allowed) return;
    const qs = buildFullTryOut160();
    setActiveExam({
      packageId: 'to-full-160',
      packageTitle: 'Try Out UTBK-SNBT 2026 Lengkap (160 Soal)',
      mode: 'full-160',
      questions: qs,
      totalDurationSeconds: 195 * 60,
    });
    setCurrentIdx(0);
    setAnswers({});
    setFlaggedIds([]);
    setSecondsLeft(195 * 60);
    setIsPaused(false);
    setShowSubmitConfirm(false);
  };

  const startSubtestDrill = async (subId: SubtestId) => {
    if (startingTryOut) return;
    const allowed = await verifyQuotaBeforeStart();
    if (!allowed) return;
    const spec = SUBTEST_SPECS.find((s) => s.id === subId)!;
    const qs = buildSubtestQuestionSet(subId, spec.officialQuestionCount);
    setActiveExam({
      packageId: `to-sub-${subId}`,
      packageTitle: `Latihan Subtes: ${spec.name} (${spec.officialQuestionCount} Soal)`,
      mode: 'subtest',
      subtestId: subId,
      questions: qs,
      totalDurationSeconds: spec.officialDurationMinutes * 60,
    });
    setCurrentIdx(0);
    setAnswers({});
    setFlaggedIds([]);
    setSecondsLeft(spec.officialDurationMinutes * 60);
    setIsPaused(false);
    setShowSubmitConfirm(false);
  };

  const resumeAutosaved = async (save: TryOutAutosave) => {
    if (startingTryOut) return;
    const allowed = await verifyQuotaBeforeStart();
    if (!allowed) return;
    const poolMap = new Map(allQuestionsPool.map((q) => [q.id, q]));
    const qs = save.questionIds
      .map((id) => poolMap.get(id))
      .filter((q): q is UtbkQuestion => Boolean(q));
    if (qs.length === 0) return;

    setActiveExam({
      packageId: save.packageId,
      packageTitle: save.packageTitle,
      mode: save.mode,
      subtestId: save.subtestId,
      questions: qs,
      totalDurationSeconds: save.mode === 'full-160' ? 195 * 60 : 30 * 60,
    });
    setCurrentIdx(Math.min(save.currentIdx, qs.length - 1));
    setAnswers(save.answers);
    setFlaggedIds(save.flaggedIds);
    setSecondsLeft(save.secondsLeft);
    setIsPaused(false);
  };

  const finalizeSubmit = async () => {
    if (!activeExam || submitting) return;
    setSubmitting(true);
    setSubmitError('');

    let correctCount = 0;
    let wrongCount = 0;
    let unansweredCount = 0;

    const specsToScore =
      activeExam.mode === 'full-160'
        ? SUBTEST_SPECS
        : SUBTEST_SPECS.filter((s) => s.id === activeExam.subtestId);

    const subtestScores = specsToScore.map((spec) => {
      const subQs = activeExam.questions.filter((q) => q.subtestId === spec.id);
      let sCorrect = 0;
      let sWrong = 0;
      let sEmpty = 0;
      subQs.forEach((q) => {
        const ans = answers[q.id];
        if (!ans) {
          sEmpty += 1;
          unansweredCount += 1;
        } else if (ans === q.correctAnswer) {
          sCorrect += 1;
          correctCount += 1;
        } else {
          sWrong += 1;
          wrongCount += 1;
        }
      });
      const total = subQs.length || 1;
      const accuracy = Math.round((sCorrect / total) * 100);
      return {
        subtestId: spec.id,
        subtest: spec.name,
        group: spec.group,
        score: Math.round(500 + (accuracy / 100) * 280),
        correctCount: sCorrect,
        wrongCount: sWrong,
        unansweredCount: sEmpty,
        totalQuestions: total,
        accuracy,
        category: getAbilityCategory(accuracy),
      };
    });

    const totalQ = activeExam.questions.length || 1;
    const rawRatio = correctCount / totalQ;
    const score = Math.round(500 + rawRatio * 285);
    const percentile = Math.min(99, Math.max(25, Math.round(35 + rawRatio * 62)));

    const newAttempt: TryOutAttempt = {
      id: `attempt-${Date.now()}`,
      packageId: activeExam.packageId,
      packageTitle: activeExam.packageTitle,
      mode: activeExam.mode,
      subtestId: activeExam.subtestId,
      date: new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      score,
      correctCount,
      wrongCount,
      unansweredCount,
      totalQuestions: totalQ,
      percentile,
      durationUsedSeconds: Math.max(10, activeExam.totalDurationSeconds - secondsLeft),
      answers,
      flaggedIds,
      questionSnapshotIds: activeExam.questions.slice(0, 20).map((q) => q.id),
      subtestScores,
    };

    const res = await onCompleteTryOut(newAttempt);
    setSubmitting(false);
    if (res.ok) {
      setActiveExam(null);
      setShowSubmitConfirm(false);
    } else if (res.code === 'QUOTA_EXCEEDED') {
      setShowSubmitConfirm(false);
      setActiveExam(null);
      redirectToPackagesWithNotice(res.error);
    } else {
      setSubmitError(res.error ?? 'Gagal mengirim Try Out atau kuota telah habis.');
    }
  };

  if (activeExam && activeExam.questions.length > 0) {
    const q = activeExam.questions[currentIdx];
    const currentAns = answers[q.id] ?? null;
    const isFlagged = flaggedIds.includes(q.id);

    // Quick subtest section anchors for 160-question navigation
    const subtestAnchors =
      activeExam.mode === 'full-160'
        ? SUBTEST_SPECS.map((spec) => ({
            spec,
            startIdx: activeExam.questions.findIndex((item) => item.subtestId === spec.id),
          }))
        : [];

    // Show windowed 20 pills around currentIdx so 160 pills stay neat and scannable
    const windowStart = Math.floor(currentIdx / 20) * 20;
    const windowEnd = Math.min(activeExam.questions.length, windowStart + 20);
    const visibleQuestions = activeExam.questions.slice(windowStart, windowEnd);

    return (
      <div className="space-y-5">
        {/* CBT Header */}
        <div className="bg-white rounded-2xl border border-[#C3D7ED] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowExitConfirm(true)}
              className="px-3 py-2 rounded-xl border border-[#B9D1EA] bg-[#DCEAF9]/55 hover:bg-[#DCEAF9] text-[#142B4A] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              aria-label="Keluar atau Batalkan Simulasi"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
            <div>
              <h1 className="font-heading text-base sm:text-lg font-bold text-[#142B4A]">
                {activeExam.packageTitle}
              </h1>
              <div className="text-xs text-[#475569]">
                Soal {currentIdx + 1} dari {activeExam.questions.length} · {q.subtest}
                {q.puSubgroup ? ` (${q.puSubgroup})` : ''}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-[#065F46] bg-[#DCFCE7] border border-[#86EFAC] px-2.5 py-1 rounded-lg font-semibold">
              <Save className="w-3.5 h-3.5" /> Autosave aktif
            </span>
            <div className="px-3.5 py-2 rounded-xl bg-[#DCEAF9] border border-[#9EC3EA] font-mono-num text-sm font-bold text-[#142B4A] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#1674C8]" />
              <span>{formatTimer(secondsLeft)}</span>
            </div>
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              className="p-2.5 rounded-xl border border-[#C3D7ED] bg-white hover:bg-[#DCEAF9] text-[#142B4A] cursor-pointer"
              title={isPaused ? 'Lanjutkan' : 'Jeda'}
            >
              {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setShowSubmitConfirm(true)}
              className="px-4 py-2 rounded-xl bg-[#142B4A] hover:bg-[#1E3B63] text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              Selesai & Submit
            </button>
          </div>
        </div>

        {/* Subtest Switcher Bar in 160-Question Mode */}
        {subtestAnchors.length > 0 && (
          <div className="bg-white rounded-2xl border border-[#C3D7ED] p-3 flex flex-wrap gap-1.5 shadow-xs">
            {subtestAnchors.map(({ spec, startIdx }) => {
              const isActiveSub = q.subtestId === spec.id;
              return (
                <button
                  key={spec.id}
                  type="button"
                  onClick={() => setCurrentIdx(Math.max(0, startIdx))}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isActiveSub
                      ? 'bg-[#1674C8] text-white shadow-xs'
                      : 'bg-[#DCEAF9] border border-[#9EC3EA] text-[#142B4A] hover:bg-[#CFE3F8]'
                  }`}
                >
                  {spec.shortName} ({spec.officialQuestionCount})
                </button>
              );
            })}
          </div>
        )}

        {/* Question Number Pills (Windowed 20 per page for clean 160-question navigation) */}
        <div className="bg-white rounded-2xl border border-[#C3D7ED] p-4 flex items-center gap-2 overflow-x-auto shadow-xs">
          <button
            type="button"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            className="p-1.5 rounded-lg border border-[#C3D7ED] hover:bg-[#DCEAF9] disabled:opacity-40 cursor-pointer shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-1.5">
            {visibleQuestions.map((item, offset) => {
              const idx = windowStart + offset;
              const isCurrent = idx === currentIdx;
              const isAnswered = Boolean(answers[item.id]);
              const flagged = flaggedIds.includes(item.id);

              let cls = 'bg-white border-[#C3D7ED] text-[#334155] hover:border-[#1674C8]';
              if (isCurrent) {
                cls = 'bg-[#1674C8] border-[#1674C8] text-white font-bold shadow-xs';
              } else if (flagged) {
                cls = 'bg-[#FDF1D0] border-[#E5B852] text-[#7A4E0B] font-semibold';
              } else if (isAnswered) {
                cls = 'bg-[#DCEAF9] border-[#9EC3EA] text-[#142B4A] font-semibold';
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`w-8 h-8 rounded-full border text-xs flex items-center justify-center shrink-0 transition-all cursor-pointer font-mono-num ${cls}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={currentIdx === activeExam.questions.length - 1}
            onClick={() =>
              setCurrentIdx((i) => Math.min(activeExam.questions.length - 1, i + 1))
            }
            className="p-1.5 rounded-lg border border-[#C3D7ED] hover:bg-[#DCEAF9] disabled:opacity-40 cursor-pointer shrink-0 ml-auto"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Question Card */}
        {isPaused ? (
          <div className="bg-white rounded-2xl border border-[#C3D7ED] p-12 text-center space-y-4 shadow-sm">
            <h2 className="font-heading text-lg font-bold text-[#142B4A]">
              Simulasi Sedang Dijeda
            </h2>
            <p className="text-sm text-[#475569]">
              Progres jawaban tersimpan otomatis. Klik lanjutkan untuk meneruskan ujian.
            </p>
            <button
              type="button"
              onClick={() => setIsPaused(false)}
              className="px-6 py-2.5 rounded-xl bg-[#1674C8] hover:bg-[#125FA4] text-white text-sm font-semibold cursor-pointer"
            >
              Lanjutkan Simulasi
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-[#C3D7ED] p-6 sm:p-8 space-y-6 shadow-sm">
            <div className="space-y-2">
              <div className="inline-block px-2.5 py-1 rounded-lg bg-[#DCEAF9] border border-[#9EC3EA] text-xs font-bold text-[#142B4A]">
                {q.subtest} · {q.topic} · {q.difficulty}
              </div>
              <p className="text-base sm:text-lg font-medium text-[#142B4A] leading-relaxed">
                <MathText text={q.question} />
              </p>
            </div>

            <div className="space-y-2.5">
              {q.options.map((opt) => {
                const selected = currentAns === opt.label;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() =>
                      setAnswers((prev) => ({ ...prev, [q.id]: opt.label }))
                    }
                    className={`w-full px-4 py-3.5 rounded-xl border text-left flex items-center gap-3.5 transition-all cursor-pointer ${
                      selected
                        ? 'border-[#1674C8] bg-[#DCEAF9] text-[#142B4A] font-semibold shadow-2xs'
                        : 'border-[#C3D7ED] bg-[#F8FBFF] hover:bg-[#DCEAF9]/55 text-[#1E293B]'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-full border text-xs font-bold flex items-center justify-center shrink-0 ${
                        selected
                          ? 'bg-[#1674C8] border-[#1674C8] text-white'
                          : 'bg-white border-[#B9D1EA] text-[#142B4A]'
                      }`}
                    >
                      {opt.label}
                    </span>
                    <span className="text-sm sm:text-base">
                      <MathText text={opt.text} />
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
              <label className="inline-flex items-center gap-2 text-sm text-slate-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isFlagged}
                  onChange={() =>
                    setFlaggedIds((prev) =>
                      prev.includes(q.id)
                        ? prev.filter((id) => id !== q.id)
                        : [...prev, q.id]
                    )
                  }
                  className="w-4 h-4 rounded accent-[#F2B84B]"
                />
                <Flag className="w-3.5 h-3.5 text-[#D99B26]" />
                <span>Ragu-ragu</span>
              </label>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-[#142B4A] disabled:opacity-40 cursor-pointer"
                >
                  Sebelumnya
                </button>
                {currentIdx < activeExam.questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentIdx((i) => i + 1)}
                    className="px-5 py-2.5 rounded-xl bg-[#1674C8] hover:bg-[#125FA4] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <span>Selanjutnya</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowSubmitConfirm(true)}
                    className="px-5 py-2.5 rounded-xl bg-[#142B4A] hover:bg-[#1E3B63] text-white text-sm font-semibold cursor-pointer"
                  >
                    Submit Try Out
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {showSubmitConfirm && (
          <div className="fixed inset-0 z-50 bg-[#142B4A]/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-[#B9D1EA]">
              <h3 className="font-heading text-lg font-bold text-[#142B4A]">
                Kumpulkan Jawaban Try Out?
              </h3>
              <p className="text-xs text-[#334155]">
                Mengumpulkan jawaban akan menggunakan <strong>1 kuota Try Out</strong> periode ini
                (tersisa {tryOutQuota.label}).
              </p>
              <div className="p-4 rounded-2xl bg-[#DCEAF9] border border-[#9EC3EA] space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600">Soal Terjawab:</span>
                  <span className="font-bold font-mono-num text-[#1674C8]">
                    {Object.values(answers).filter(Boolean).length} / {activeExam.questions.length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Ditandai Ragu-ragu:</span>
                  <span className="font-bold font-mono-num text-amber-600">
                    {flaggedIds.length}
                  </span>
                </div>
              </div>
              {submitError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                  {submitError}
                </div>
              )}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setShowSubmitConfirm(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-[#142B4A] cursor-pointer"
                >
                  Periksa Lagi
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={finalizeSubmit}
                  className="flex-1 py-2.5 rounded-xl bg-[#1674C8] hover:bg-[#125FA4] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
                >
                  {submitting ? 'Mengirim...' : 'Ya, Submit Sekarang'}
                </button>
              </div>
            </div>
          </div>
        )}

        {showExitConfirm && (
          <div className="fixed inset-0 z-50 bg-[#142B4A]/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200">
              <h3 className="font-heading text-lg font-bold text-[#142B4A]">
                Keluar atau Batalkan Try Out?
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Try Out yang belum selesai atau dibatalkan{' '}
                <strong className="text-[#142B4A]">tidak mengurangi kuota Try Out</strong> Anda.
              </p>
              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setShowExitConfirm(false);
                    setActiveExam(null);
                  }}
                  className="w-full py-2.5 rounded-xl bg-[#1674C8] hover:bg-[#125FA4] text-white text-xs sm:text-sm font-semibold cursor-pointer"
                >
                  Simpan Progres (Autosave) & Keluar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSaveAutosave(null);
                    setShowExitConfirm(false);
                    setActiveExam(null);
                  }}
                  className="w-full py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs sm:text-sm font-semibold cursor-pointer"
                >
                  Batalkan & Hapus Sesi (Kuota Tetap)
                </button>
                <button
                  type="button"
                  onClick={() => setShowExitConfirm(false)}
                  className="w-full py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold text-[#142B4A] cursor-pointer"
                >
                  Lanjutkan Mengerjakan
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-[#C3D7ED] p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#DCEAF9] border border-[#9EC3EA] text-[#1674C8] flex items-center justify-center shrink-0">
            <ClipboardCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-md bg-[#DCFCE7] border border-[#86EFAC] text-[#065F46] text-[10px] font-bold">
                FREE & PAID · KUOTA PAKET
              </span>
            </div>
            <h1 className="font-heading text-xl font-bold text-[#142B4A]">
              Try Out Center UTBK-SNBT 2026
            </h1>
            <p className="text-sm text-[#475569]">
              Simulasi Lengkap 160 Soal (195 Menit) serta Mode Latihan Terpisah Per Subtes.
            </p>
          </div>
        </div>
        <div className="px-4 py-2.5 rounded-xl bg-[#DCEAF9] border border-[#9EC3EA] text-xs font-semibold text-[#142B4A] font-mono-num shrink-0">
          <div>
            {isFree ? 'FREE TRIAL' : `EDUVAI ${state.student.activePackage}`}:{' '}
            <span className="text-[#1674C8] font-bold">{tryOutQuota.label}</span>
          </div>
          <div className="text-[11px] font-sans text-[#475569] mt-0.5">
            {isFree
              ? `Periode Free Trial · ${tryOutQuota.daysRemaining} hari tersisa`
              : `Periode 30 hari · ${tryOutQuota.daysRemaining} hari tersisa`}
          </div>
        </div>
      </div>

      {startError && (
        <div className="rounded-2xl bg-rose-50 border border-rose-300 px-4 py-3 text-xs sm:text-sm text-rose-800 font-medium">
          {startError}
        </div>
      )}

      {/* Autosave Resume Banner */}
      {state.activeTryOutAutosave && (
        <div className="rounded-2xl bg-[#DCEAF9] border border-[#1674C8] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
          <div className="text-sm text-[#142B4A]">
            <strong>Sesi Tersimpan Otomatis:</strong> {state.activeTryOutAutosave.packageTitle}{' '}
            (tersimpan pukul {state.activeTryOutAutosave.savedAt}).
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onSaveAutosave(null)}
              className="px-3.5 py-2 rounded-xl border border-[#B9D1EA] bg-white text-xs font-semibold text-[#334155] cursor-pointer"
            >
              Hapus
            </button>
            <button
              type="button"
              disabled={startingTryOut}
              onClick={() => void resumeAutosaved(state.activeTryOutAutosave!)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                quotaExceeded
                  ? 'bg-[#142B4A] text-white'
                  : 'bg-[#1674C8] text-white'
              }`}
            >
              {quotaExceeded ? 'Kuota Habis · Pilih Paket →' : 'Lanjutkan Simulasi →'}
            </button>
          </div>
        </div>
      )}

      {quotaExceeded && (
        <div className="rounded-2xl bg-[#FDF1D0] border border-[#E5B852] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-start gap-2.5 text-sm text-[#142B4A]">
            <Lock className="w-5 h-5 text-[#9A6B12] shrink-0 mt-0.5" />
            <div>
              <div className="font-bold">
                Kuota Try Out {isFree ? 'Free Trial' : `EDUVAI ${state.student.activePackage}`}{' '}
                Habis ({tryOutQuota.label})
              </div>
              <div className="text-xs sm:text-sm text-[#334155] mt-0.5">
                {isFree
                  ? `Semua ${tryOutQuota.limit} kuota Try Out Free Trial Anda telah terpakai. Pilih paket berbayar EDUVAI (LITE 5x/bln, GROW 8x/bln, atau INTENSIVE 12x/bln) untuk melanjutkan Try Out.`
                  : state.student.activePackage === 'INTENSIVE'
                  ? 'Semua 12 kuota Try Out periode 30 hari telah terpakai. Perpanjang periode langganan untuk mengisi ulang kuota Try Out.'
                  : `Semua ${tryOutQuota.limit} kuota Try Out paket EDUVAI ${state.student.activePackage} dalam periode 30 hari telah terpakai. Upgrade paket untuk mendapatkan kuota Try Out bulanan lebih besar.`}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => redirectToPackagesWithNotice()}
            className="px-4 py-2.5 rounded-xl bg-[#142B4A] hover:bg-[#1E3B63] text-white text-xs font-semibold shrink-0 cursor-pointer"
          >
            {state.student.activePackage === 'INTENSIVE'
              ? 'Perpanjang Langganan →'
              : 'Pilih Paket EDUVAI →'}
          </button>
        </div>
      )}

      {/* Official Full Try Out Card (160 Soal / 195 Menit) */}
      <div className="rounded-3xl bg-gradient-to-r from-[#142B4A] via-[#193A66] to-[#1674C8] text-white p-6 sm:p-8 shadow-md grid grid-cols-1 lg:grid-cols-12 gap-6 items-center border border-[#1E3B63]">
        <div className="lg:col-span-8 space-y-3.5">
          <div className="inline-block px-2.5 py-1 rounded-lg bg-white/15 border border-white/20 text-xs font-bold text-[#F2B84B]">
            SIMULASI RESMI LENGKAP · 7 SUBTES TERPISAH
          </div>
          <h2 className="font-heading text-xl sm:text-2xl font-extrabold">
            Try Out UTBK-SNBT 2026 Lengkap — 160 Soal (195 Menit)
          </h2>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
            TPS 90 Soal (PU 30 [10 Induktif, 10 Deduktif, 10 Kuantitatif], PPU 20, PBM 20, PK 20)
            + Tes Literasi 70 Soal (Lit. Indonesia 30, Lit. Inggris 20, Penalaran Matematika 20).
          </p>
          <div className="pt-1">
            <button
              type="button"
              disabled={startingTryOut}
              onClick={() => void startFull160()}
              className={`px-6 py-3.5 rounded-xl font-bold text-sm cursor-pointer transition-colors shadow-sm ${
                quotaExceeded
                  ? 'bg-white/15 hover:bg-white/25 text-[#F2B84B] border border-[#F2B84B]/60'
                  : 'bg-[#F2B84B] hover:bg-[#e5aa3b] text-[#142B4A]'
              }`}
            >
              {quotaExceeded ? 'Kuota Habis · Pilih Paket EDUVAI →' : 'Mulai Simulasi 160 Soal →'}
            </button>
          </div>
        </div>
        <div className="lg:col-span-4">
          <SafeIllustration
            src={TRYOUT_EXAM_FOCUS_URL}
            alt="Simulasi UTBK 160 soal EDUVAI"
            aspectClass="aspect-[16/9]"
            className="border-white/25 bg-[#1E3B63]"
          />
        </div>
      </div>

      {/* Individual Subtest Mode (7 Separated Subtests) */}
      <div className="space-y-4">
        <h2 className="font-heading text-lg font-bold text-[#142B4A]">
          Mode Latihan Per Subtes Resmi (Alokasi Waktu Masing-masing)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {SUBTEST_SPECS.map((spec) => (
            <div
              key={spec.id}
              className="bg-white rounded-2xl border border-[#C3D7ED] hover:border-[#1674C8] p-5 flex flex-col justify-between gap-4 shadow-sm transition-colors"
            >
              <div className="space-y-1.5">
                <div className="inline-block px-2 py-0.5 rounded-md bg-[#DCEAF9] text-xs font-bold text-[#1674C8]">
                  {spec.group} · {spec.officialQuestionCount} Soal · {spec.officialDurationMinutes}{' '}
                  Menit
                </div>
                <h3 className="font-heading font-bold text-base text-[#142B4A] pt-1">{spec.name}</h3>
                {spec.breakdownNote && (
                  <div className="text-[11px] font-medium text-[#475569]">
                    {spec.breakdownNote}
                  </div>
                )}
              </div>
              <button
                type="button"
                disabled={startingTryOut}
                onClick={() => void startSubtestDrill(spec.id)}
                className={`w-full py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer border ${
                  quotaExceeded
                    ? 'bg-[#FDF1D0] hover:bg-[#FCE6AE] text-[#7A4E0B] border-[#E5B852]'
                    : 'bg-[#DCEAF9] hover:bg-[#1674C8] text-[#142B4A] hover:text-white border-[#9EC3EA]'
                }`}
              >
                {quotaExceeded
                  ? 'Kuota Habis · Pilih Paket →'
                  : `Mulai Latihan ${spec.shortName} (${spec.officialQuestionCount} Soal) →`}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* History */}
      <div className="bg-white rounded-2xl border border-[#C3D7ED] p-6 space-y-4 shadow-sm">
        <h2 className="font-heading text-base font-bold text-[#142B4A]">
          Riwayat Try Out Selesai ({state.tryOutAttempts.length})
        </h2>
        {state.tryOutAttempts.length === 0 ? (
          <EmptyStatePanel
            imageSrc={EMPTY_STATE_STUDY_URL}
            imageAlt="Ilustrasi riwayat Try Out UTBK EDUVAI"
            title="Belum Ada Riwayat Try Out"
            description="Pilih Simulasi 160 Soal atau Mode Latihan Per Subtes di atas untuk mulai mencetak skor evaluasi pertamamu."
          />
        ) : (
          <div className="divide-y divide-[#DCEAF9]">
            {state.tryOutAttempts.map((att) => (
              <div
                key={att.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="font-semibold text-sm text-[#142B4A]">{att.packageTitle}</div>
                  <div className="text-xs text-[#475569] mt-0.5 font-mono-num">
                    {att.date} · Benar {att.correctCount}/{att.totalQuestions} · Salah{' '}
                    {att.wrongCount}
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-[11px] text-[#475569]">Estimasi Skor</div>
                    <div className="font-heading text-lg font-extrabold text-[#1674C8] font-mono-num">
                      {att.score}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onViewResult(att.id)}
                    className="px-4 py-2 rounded-xl bg-[#DCEAF9] border border-[#9EC3EA] hover:bg-[#CFE3F8] text-[#142B4A] text-xs font-bold cursor-pointer"
                  >
                    Evaluasi & Pembahasan
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface TryOutResultViewProps {
  state: EduvaiAppState | null;
  adminConfig: AdminQuotaConfig;
  onAskAiAboutQuestion: (prompt: string) => void;
  onNavigate: (page: PortalPage) => void;
  onRequestUpgrade: (featureKey: FeatureKey, recommendedPkg?: PackageTier) => void;
  onQuotaExhaustedRedirect: (title: string, message: string) => void;
}

export const TryOutResultView: React.FC<TryOutResultViewProps> = ({
  state,
  adminConfig,
  onAskAiAboutQuestion,
  onNavigate,
  onRequestUpgrade,
  onQuotaExhaustedRedirect,
}) => {
  const allPool = useMemo(() => buildFullTryOut160(), []);
  const attempt =
    state?.tryOutAttempts.find((a) => a.id === state.activeResultId) ??
    state?.tryOutAttempts[0];

  if (!state || !attempt) {
    return (
      <EmptyStatePanel
        imageSrc={TRYOUT_EXAM_FOCUS_URL}
        imageAlt="Ilustrasi evaluasi hasil Try Out UTBK"
        title="Belum Ada Hasil Try Out"
        description="Kerjakan simulasi Try Out terlebih dahulu untuk melihat estimasi skor IRT dan pembahasan vertikal terstruktur."
        actionLabel="Buka Try Out Center"
        onAction={() => onNavigate('try-out-center')}
        className="bg-white border-[#B9D1EA] shadow-sm"
      />
    );
  }

  const tryOutQuota = getTryOutQuotaSummary(state, adminConfig);
  const isFree = state.student.activePackage === 'FREE';
  const questionMap = new Map(allPool.map((q) => [q.id, q]));
  const reviewIds =
    attempt.questionSnapshotIds && attempt.questionSnapshotIds.length > 0
      ? attempt.questionSnapshotIds
      : Object.keys(attempt.answers);
  const questionsReviewed = reviewIds
    .map((id) => questionMap.get(id))
    .filter((q): q is UtbkQuestion => Boolean(q))
    .slice(0, 15);

  const accuracyPct = Math.round(
    (attempt.correctCount / Math.max(1, attempt.totalQuestions)) * 100
  );
  const overallCategory = getAbilityCategory(accuracyPct);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-[#C3D7ED] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('try-out-center')}
            className="p-2 rounded-xl border border-[#B9D1EA] bg-[#DCEAF9]/55 hover:bg-[#DCEAF9] text-[#142B4A] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="font-heading text-xl font-bold text-[#142B4A]">
              Evaluasi: {attempt.packageTitle}
            </h1>
            <p className="text-xs sm:text-sm text-[#475569]">
              Dikerjakan {attempt.date} · Akurasi {accuracyPct}% ({overallCategory}) ·{' '}
              <span className="font-semibold text-[#1674C8] font-mono-num">
                {tryOutQuota.label}
              </span>
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('try-out-center')}
          className="px-4 py-2.5 rounded-xl bg-[#142B4A] hover:bg-[#1E3B63] text-white text-xs font-semibold cursor-pointer"
        >
          Kembali ke Try Out Center
        </button>
      </div>

      {tryOutQuota.isExceeded && (
        <div className="rounded-2xl bg-[#FDF1D0] border border-[#E5B852] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-start gap-2.5 text-sm text-[#142B4A]">
            <Lock className="w-5 h-5 text-[#9A6B12] shrink-0 mt-0.5" />
            <div>
              <div className="font-bold">
                Kuota Try Out {isFree ? 'Free Trial' : `EDUVAI ${state.student.activePackage}`}{' '}
                Telah Habis ({tryOutQuota.label})
              </div>
              <div className="text-xs sm:text-sm text-[#334155] mt-0.5">
                {isFree
                  ? `Anda telah menyelesaikan seluruh ${tryOutQuota.limit} kuota Try Out Free Trial. Pilih paket EDUVAI (LITE 5x/bln, GROW 8x/bln, atau INTENSIVE 12x/bln) untuk Try Out berikutnya.`
                  : `Semua ${tryOutQuota.limit} kuota Try Out periode 30 hari Anda telah terpakai. Pilih atau perpanjang paket EDUVAI untuk melanjutkan.`}
              </div>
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
                  : `Semua ${tryOutQuota.limit} kuota Try Out periode 30 hari Anda telah terpakai. Pilih atau perpanjang paket EDUVAI di bawah ini.`
              )
            }
            className="px-4 py-2.5 rounded-xl bg-[#142B4A] hover:bg-[#1E3B63] text-white text-xs font-semibold shrink-0 cursor-pointer"
          >
            Pilih Paket EDUVAI →
          </button>
        </div>
      )}

      {/* Explicit Disclaimer (#13) */}
      <div className="p-4 rounded-2xl bg-[#DCEAF9] border border-[#9EC3EA] flex items-start gap-3 text-xs sm:text-sm text-[#142B4A]">
        <Info className="w-5 h-5 text-[#1674C8] shrink-0 mt-0.5" />
        <span>
          <strong>Disclaimer Skala Skor:</strong> Skor EDUVAI di bawah ini adalah{' '}
          <strong>estimasi internal berbasis simulasi IRT</strong> untuk mengevaluasi perkembangan
          belajar Anda, bukan skala nilai resmi panitia SNPMB.
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 bg-gradient-to-br from-[#142B4A] to-[#1D3E6B] text-white rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-300">Skor Akumulasi (Estimasi)</span>
            <Award className="w-6 h-6 text-[#F2B84B]" />
          </div>
          <div className="font-heading text-5xl font-extrabold font-mono-num">
            {attempt.score}
          </div>
          <div className="text-xs text-[#F2B84B] font-semibold">
            Kategori Kemampuan: {overallCategory}
          </div>
          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/15 text-center">
            <div>
              <div className="font-mono-num font-bold text-lg text-emerald-400">
                {attempt.correctCount}
              </div>
              <div className="text-[11px] text-slate-300">Benar</div>
            </div>
            <div>
              <div className="font-mono-num font-bold text-lg text-rose-400">
                {attempt.wrongCount}
              </div>
              <div className="text-[11px] text-slate-300">Salah</div>
            </div>
            <div>
              <div className="font-mono-num font-bold text-lg text-slate-300">
                {attempt.unansweredCount}
              </div>
              <div className="text-[11px] text-slate-300">Kosong</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 bg-white rounded-2xl border border-[#C3D7ED] p-6 space-y-4 shadow-sm">
          <h2 className="font-heading font-bold text-base text-[#142B4A]">
            Evaluasi Skor & Kategori Kemampuan Per Subtes
          </h2>
          <div className="space-y-3">
            {attempt.subtestScores.map((sub) => (
              <div key={sub.subtestId} className="space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                  <span className="font-medium text-[#142B4A]">
                    {sub.subtest}{' '}
                    <span className="text-[11px] text-[#475569]">({sub.group})</span>
                  </span>
                  <span className="font-mono-num font-semibold text-[#142B4A]">
                    Skor {sub.score} · {sub.accuracy}% ·{' '}
                    <span
                      className={
                        sub.category === 'Sangat Baik' || sub.category === 'Baik'
                          ? 'text-emerald-700'
                          : sub.category === 'Cukup'
                          ? 'text-[#1674C8]'
                          : 'text-[#9A6B12]'
                      }
                    >
                      {sub.category}
                    </span>
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[#DCEAF9] overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      sub.category === 'Sangat Baik' || sub.category === 'Baik'
                        ? 'bg-emerald-500'
                        : sub.category === 'Cukup'
                        ? 'bg-[#1674C8]'
                        : 'bg-[#F2B84B]'
                    }`}
                    style={{ width: `${Math.max(6, sub.accuracy)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Exclusive IRT Evaluation & PTN Guidance (PREMIUM: GROW / INTENSIVE) */}
      {(() => {
        const hasExclusive = canAccessFeature(state.student.activePackage, 'exclusive_evaluation');
        const weakest = [...attempt.subtestScores].sort((a, b) => a.accuracy - b.accuracy)[0];
        return (
          <div className="bg-white rounded-2xl border border-[#B9D1EA] p-6 space-y-3 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-md bg-[#FDF1D0] border border-[#E5B852] text-[#7A4E0B] text-[10px] font-bold">
                  PREMIUM
                </span>
                {!hasExclusive && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#142B4A] text-white text-[10px] font-bold">
                    <Lock className="w-2.5 h-2.5 text-[#F2B84B]" />
                    LOCKED
                  </span>
                )}
                <h2 className="font-heading font-bold text-base text-[#142B4A]">
                  Evaluasi IRT Mendalam & Rekomendasi Pendampingan Eksklusif
                </h2>
              </div>
              {!hasExclusive && (
                <button
                  type="button"
                  onClick={() => onRequestUpgrade('exclusive_evaluation', 'GROW')}
                  className="px-4 py-2 rounded-xl bg-[#142B4A] hover:bg-[#1E3B63] text-white text-xs font-semibold cursor-pointer"
                >
                  Buka Evaluasi Eksklusif
                </button>
              )}
            </div>

            {hasExclusive ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                <div className="p-4 rounded-xl bg-[#DCEAF9] border border-[#9EC3EA] space-y-1">
                  <div className="font-bold text-[#142B4A]">
                    Proyeksi Peluang {state.student.targetPtn}
                  </div>
                  <p className="text-[#334155]">
                    Skor estimasimu saat ini <strong>{attempt.score}</strong> (persentil{' '}
                    {attempt.percentile}%) dibanding target{' '}
                    <strong>{state.student.targetScore}</strong>. Fokuskan perbaikan pada{' '}
                    <strong className="text-[#1674C8]">{weakest?.subtest}</strong>.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#DCFCE7] border border-[#86EFAC] flex items-center justify-between gap-3">
                  <span className="text-xs text-[#142B4A] font-medium">
                    Bahas hasil Try Out ini bersama mentor alumni PTN melalui Zoom.
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate('mentoring')}
                    className="px-3.5 py-2 rounded-xl bg-[#1674C8] text-white text-xs font-bold shrink-0 cursor-pointer"
                  >
                    Booking Mentoring →
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-xs sm:text-sm text-[#334155] bg-[#FDF1D0]/70 border border-[#E5B852]/70 rounded-xl p-3.5">
                Skor estimasi, akurasi 7 subtes, dan pembahasan vertikal LaTeX terbuka penuh.
                Analisis gap target <strong>{state.student.targetPtn}</strong> serta pendampingan
                evaluasi eksklusif tersedia pada paket <strong>EDUVAI GROW & INTENSIVE</strong>.
              </p>
            )}
          </div>
        );
      })()}

      {/* Vertical LaTeX Pembahasan Soal (#2) */}
      <div className="bg-white rounded-2xl border border-[#C3D7ED] p-6 space-y-4 shadow-sm">
        <h2 className="font-heading font-bold text-base sm:text-lg text-[#142B4A]">
          Pembahasan Terstruktur (Diketahui → Ditanyakan → Penyelesaian Vertikal)
        </h2>
        <div className="space-y-5">
          {questionsReviewed.map((q, idx) => {
            const userAns = attempt.answers[q.id];
            const isCorrect = userAns === q.correctAnswer;
            return (
              <div
                key={q.id}
                className="p-5 rounded-2xl bg-[#DCEAF9]/75 border border-[#9EC3EA] space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-[#9EC3EA] text-xs font-bold text-[#1674C8]">
                    No. {idx + 1} · {q.subtest} · {q.topic}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold border ${
                      isCorrect
                        ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#065F46]'
                        : 'bg-rose-50 border-rose-300 text-rose-700'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" /> Benar ({userAns})
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4" /> Jawabanmu: {userAns ?? 'Kosong'} · Kunci:{' '}
                        {q.correctAnswer}
                      </>
                    )}
                  </span>
                </div>

                <p className="text-sm font-medium text-[#142B4A]">
                  <MathText text={q.question} />
                </p>

                <StructuredExplanationCard
                  correctAnswer={q.correctAnswer}
                  explanation={q.structuredExplanation}
                  quickTip={q.quickTip}
                />

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      onAskAiAboutQuestion(
                        `Tolong bahas soal ini secara vertikal dengan langkah Diketahui, Ditanyakan, Alasan Rumus, Penyelesaian, Kesimpulan: "${q.question}"`
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-[#DCEAF9] border border-[#9EC3EA] text-[#142B4A] text-xs font-semibold cursor-pointer"
                  >
                    <Bot className="w-3.5 h-3.5 text-[#1674C8]" />
                    <span>Tanya AI Tutor tentang soal ini</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
