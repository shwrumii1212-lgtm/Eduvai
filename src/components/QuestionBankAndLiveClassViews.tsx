import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  Bookmark,
  BookOpen,
  Bot,
  Calendar,
  CheckCircle2,
  ChevronRight,
  FolderOpen,
  Layers,
  Lightbulb,
  ListChecks,
  Lock,
  PlayCircle,
  Search,
  Send,
  Sparkles,
  Users,
  Video,
  X,
  XCircle,
} from 'lucide-react';
import { getPackagePlans } from '../data/eduvaiData';
import { TOPIC_MATERIALS } from '../data/topicMaterials';
import {
  getAbilityCategory,
  getQuestionsBySubtest,
  getQuestionsByTopic,
  SUBTEST_SPECS,
} from '../data/utbkBank';
import {
  AdminQuotaConfig,
  DifficultyLevel,
  EduvaiAppState,
  FeatureKey,
  LiveClassSession,
  PackageTier,
  PortalPage,
  SubtestGroup,
  SubtestId,
  SubtestSpec,
} from '../types/eduvai';
import { canAccessFeature } from '../utils/featureAccess';
import { MathText, StructuredExplanationCard } from './MathRenderer';
import {
  EMPTY_STATE_STUDY_URL,
  LANDING_STUDY_URL,
  MENTORING_LIVE_CLASS_URL,
} from '../data/visualAssets';
import { EmptyStatePanel, SafeIllustration } from './VisualHelpers';

interface QuestionBankViewProps {
  isAuthenticated: boolean;
  state: EduvaiAppState | null;
  adminConfig: AdminQuotaConfig;
  onStartPracticeSession: (
    subtestId: SubtestId,
    topicTitle: string,
    isPremiumTopic: boolean
  ) => Promise<{ ok: boolean; error?: string; code?: string }>;
  onCompletePracticeSession: (payload: {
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
  }) => Promise<{ ok: boolean; error?: string; code?: string; state?: EduvaiAppState }>;
  onAnswerQuestion: (questionId: string, selected: string, isCorrect: boolean) => void;
  onToggleBookmark: (questionId: string) => void;
  onAskAi: (prompt: string) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onNavigate: (page: PortalPage) => void;
  onRequestUpgrade: (featureKey: FeatureKey, recommendedPkg?: PackageTier) => void;
}

const CATEGORY_METADATA: Record<
  SubtestGroup,
  {
    title: string;
    subtitle: string;
    description: string;
    difficulty: string;
  }
> = {
  TPS: {
    title: 'TPS (Tes Potensi Skolastik)',
    subtitle: 'Kategori Utama Penalaran & Pemahaman Dasar',
    description:
      'Menguji kemampuan kognitif umum: Penalaran Umum, Pengetahuan & Pemahaman Umum, Pemahaman Bacaan & Menulis, dan Pengetahuan Kuantitatif.',
    difficulty: 'Mudah – HOTS',
  },
  'Tes Literasi': {
    title: 'TES LITERASI',
    subtitle: 'Kategori Utama Literasi Bahasa & Matematika Kontekstual',
    description:
      'Menguji pemahaman teks berbahasa Indonesia, bacaan akademik Bahasa Inggris, serta pemodelan Penalaran Matematika berbasis konteks nyata.',
    difficulty: 'Sedang – HOTS',
  },
};

function isTopicPremium(subtestId: SubtestId, topicId: string, topicIndex: number): boolean {
  if (subtestId === 'penalaran-umum') {
    // Induktif & Deduktif terbuka GRATIS; Kuantitatif (HOTS) khusus paket berbayar
    return topicId === 'pu-kuantitatif';
  }
  // Topik dasar pertama terbuka GRATIS di semua subtes; topik lanjutan/HOTS bertanda PREMIUM
  return topicIndex > 0;
}

function getTopicDifficultySummary(topicId: string, fallback: DifficultyLevel): string {
  const qs = getQuestionsByTopic(topicId);
  if (qs.length === 0) return fallback;
  const levels = Array.from(new Set(qs.map((q) => q.difficulty)));
  if (levels.length === 1) return levels[0];
  const order: DifficultyLevel[] = ['Mudah', 'Sedang', 'HOTS'];
  const sorted = levels.sort((a, b) => order.indexOf(a) - order.indexOf(b));
  return `${sorted[0]} – ${sorted[sorted.length - 1]}`;
}

function renderStackedDifficulty(label: string): React.ReactNode {
  const match = label.match(/^(.+?)\s*[–-]\s*(.+)$/);
  if (!match) return <span>{label}</span>;
  return (
    <span className="inline-flex flex-col items-center leading-tight">
      <span>{match[1]} –</span>
      <span>{match[2]}</span>
    </span>
  );
}

export const QuestionBankView: React.FC<QuestionBankViewProps> = ({
  isAuthenticated,
  state,
  adminConfig,
  onStartPracticeSession,
  onCompletePracticeSession,
  onAnswerQuestion,
  onToggleBookmark,
  onAskAi,
  onOpenAuth,
  onNavigate,
}) => {
  // 5-Stage Hierarchical Folder State:
  // Level 0: Root (TPS & TES LITERASI)
  // Level 1: Category Folder (TPS | TES LITERASI)
  // Level 2: Subtest Folder (7 Subtes)
  // Level 3: Topic Folder (Materi/Topik -> Daftar Bank Soal)
  // Level 4: Active Practice Session / Evaluation Summary
  const [selectedGroup, setSelectedGroup] = useState<SubtestGroup | null>(null);
  const [selectedSubtest, setSelectedSubtest] = useState<SubtestSpec | null>(null);
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [practiceStarted, setPracticeStarted] = useState(false);

  const [sessionAnswers, setSessionAnswers] = useState<Record<string, string>>({});
  const [sessionSubmitted, setSessionSubmitted] = useState<{
    correctCount: number;
    totalQuestions: number;
    accuracy: number;
  } | null>(null);
  const [submittingPractice, setSubmittingPractice] = useState(false);

  const [difficultyFilter, setDifficultyFilter] = useState<'Semua' | DifficultyLevel>('Semua');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [openExplanationIds, setOpenExplanationIds] = useState<Record<string, boolean>>({});
  const [quotaWarning, setQuotaWarning] = useState('');
  const [activeMaterialTab, setActiveMaterialTab] = useState<
    'materi' | 'rumus' | 'contoh' | 'tips'
  >('materi');
  const [selectedBankSetId, setSelectedBankSetId] = useState<
    'all' | 'set-1' | 'set-2' | 'set-3'
  >('all');

  const activePkg: PackageTier = state?.student.activePackage ?? 'FREE';
  const isFree = !state || activePkg === 'FREE';
  const hasPremiumMaterials =
    isAuthenticated && canAccessFeature(activePkg, 'premium_materials');
  const practiceLimit = adminConfig.freePracticeLimit;
  const practiceUsed = state?.quotaUsage.practiceUsed ?? 0;
  const practiceRemaining = Math.max(0, practiceLimit - practiceUsed);

  const tpsSubtests = useMemo(() => SUBTEST_SPECS.filter((s) => s.group === 'TPS'), []);
  const literasiSubtests = useMemo(
    () => SUBTEST_SPECS.filter((s) => s.group === 'Tes Literasi'),
    []
  );

  const tpsQuestionCount = useMemo(
    () => tpsSubtests.reduce((acc, s) => acc + getQuestionsBySubtest(s.id).length, 0),
    [tpsSubtests]
  );
  const literasiQuestionCount = useMemo(
    () => literasiSubtests.reduce((acc, s) => acc + getQuestionsBySubtest(s.id).length, 0),
    [literasiSubtests]
  );

  const selectedTopicObj = useMemo(() => {
    if (!selectedSubtest || !selectedTopicId) return null;
    const idx = selectedSubtest.topics.findIndex((t) => t.id === selectedTopicId);
    if (idx === -1) return null;
    const topic = selectedSubtest.topics[idx];
    return { ...topic, index: idx };
  }, [selectedSubtest, selectedTopicId]);

  const topicQuestionsAll = useMemo(() => {
    if (!selectedTopicId) return [];
    return getQuestionsByTopic(selectedTopicId);
  }, [selectedTopicId]);

  const topicBankSets = useMemo(() => {
    const rank: Record<DifficultyLevel, number> = { Mudah: 0, Sedang: 1, HOTS: 2 };
    const sorted = [...topicQuestionsAll].sort(
      (a, b) => rank[a.difficulty] - rank[b.difficulty]
    );
    const total = sorted.length;
    const setSize = Math.min(15, total);
    const part1 = sorted.slice(0, setSize);
    const midStart = Math.max(0, Math.floor((total - setSize) / 2));
    const part2 = sorted.slice(midStart, midStart + setSize);
    const part3 = sorted.slice(Math.max(0, total - setSize));

    const summarizeDiff = (items: typeof sorted) => {
      const diffs = Array.from(new Set(items.map((q) => q.difficulty)));
      if (diffs.length === 0) return '-';
      if (diffs.length === 1) return diffs[0];
      return `${diffs[0]} – ${diffs[diffs.length - 1]}`;
    };

    return [
      {
        id: 'set-1' as const,
        label: 'Paket 1',
        title: 'Konsep Dasar & Pemahaman',
        description:
          'Latihan pemanasan bertahap untuk menguasai konsep inti dan pola soal dasar pada topik ini.',
        questions: part1,
        difficultyLabel: summarizeDiff(part1),
      },
      {
        id: 'set-2' as const,
        label: 'Paket 2',
        title: 'Penerapan & Penalaran',
        description:
          'Menguji ketepatan menerapkan konsep, analisis konteks, serta strategi pemecahan soal menengah.',
        questions: part2,
        difficultyLabel: summarizeDiff(part2),
      },
      {
        id: 'set-3' as const,
        label: 'Paket 3',
        title: 'Tantangan HOTS & Analisis',
        description:
          'Kumpulan soal tingkat lanjut dan aplikasi kontekstual untuk mematangkan skor UTBK-SNBT.',
        questions: part3,
        difficultyLabel: summarizeDiff(part3),
      },
      {
        id: 'all' as const,
        label: 'Lengkap',
        title: 'Bank Soal Lengkap',
        description:
          'Seluruh soal terkurasi pada folder topik ini lengkap dengan pembahasan langkah vertikal.',
        questions: topicQuestionsAll,
        difficultyLabel: summarizeDiff(sorted),
      },
    ].filter((s) => s.questions.length > 0);
  }, [topicQuestionsAll]);

  const activeSetObj = useMemo(
    () => topicBankSets.find((s) => s.id === selectedBankSetId) ?? topicBankSets[topicBankSets.length - 1],
    [topicBankSets, selectedBankSetId]
  );

  const activeSetQuestions = useMemo(
    () => activeSetObj?.questions ?? topicQuestionsAll,
    [activeSetObj, topicQuestionsAll]
  );

  const activePracticeQuestions = useMemo(() => {
    if (!practiceStarted || !selectedTopicId) return [];
    return activeSetQuestions.filter((q) => {
      if (difficultyFilter !== 'Semua' && q.difficulty !== difficultyFilter) return false;
      if (onlyBookmarked && !state?.questionProgress[q.id]?.bookmarked) return false;
      if (searchText.trim()) {
        const s = searchText.toLowerCase();
        if (
          !q.question.toLowerCase().includes(s) &&
          !q.topic.toLowerCase().includes(s)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [
    practiceStarted,
    selectedTopicId,
    activeSetQuestions,
    difficultyFilter,
    onlyBookmarked,
    searchText,
    state?.questionProgress,
  ]);

  const goRoot = () => {
    setSelectedGroup(null);
    setSelectedSubtest(null);
    setSelectedTopicId(null);
    setPracticeStarted(false);
    setSessionSubmitted(null);
    setSessionAnswers({});
    setQuotaWarning('');
  };

  const openCategory = (group: SubtestGroup) => {
    setSelectedGroup(group);
    setSelectedSubtest(null);
    setSelectedTopicId(null);
    setPracticeStarted(false);
    setSessionSubmitted(null);
    setSessionAnswers({});
    setQuotaWarning('');
  };

  const openSubtest = (spec: SubtestSpec) => {
    setSelectedGroup(spec.group);
    setSelectedSubtest(spec);
    setSelectedTopicId(null);
    setPracticeStarted(false);
    setSessionSubmitted(null);
    setSessionAnswers({});
    setQuotaWarning('');
  };

  const openTopic = (topicId: string) => {
    setSelectedTopicId(topicId);
    setSelectedBankSetId('all');
    setActiveMaterialTab('materi');
    setPracticeStarted(false);
    setSessionSubmitted(null);
    setSessionAnswers({});
    setDifficultyFilter('Semua');
    setOnlyBookmarked(false);
    setSearchText('');
    setQuotaWarning('');
  };

  const handleUnlockDirect = () => {
    onNavigate('subscription');
  };

  const handleStartBankPractice = async (setId: 'all' | 'set-1' | 'set-2' | 'set-3' = 'all') => {
    if (!selectedSubtest || !selectedTopicObj) return;
    setSelectedBankSetId(setId);

    const premiumFlag = isTopicPremium(
      selectedSubtest.id,
      selectedTopicObj.id,
      selectedTopicObj.index
    );

    if (premiumFlag && !hasPremiumMaterials) {
      handleUnlockDirect();
      return;
    }

    if (!isAuthenticated || !state) {
      onOpenAuth('register');
      return;
    }

    if (isFree && practiceRemaining <= 0) {
      setQuotaWarning(
        `Kuota latihan gratis Anda telah habis (${practiceUsed}/${practiceLimit} sesi). Klik Unlock untuk membuka akses penuh dengan paket berbayar EDUVAI.`
      );
      return;
    }

    const res = await onStartPracticeSession(
      selectedSubtest.id,
      selectedTopicObj.title,
      premiumFlag
    );

    if (!res.ok) {
      if (res.code === 'PREMIUM_REQUIRED') {
        handleUnlockDirect();
        return;
      }
      setQuotaWarning(
        res.error ??
          `Kuota latihan gratis Anda telah habis (${practiceUsed}/${practiceLimit}). Klik Unlock untuk berlangganan paket berbayar.`
      );
      return;
    }

    setQuotaWarning('');
    setSessionAnswers({});
    setSessionSubmitted(null);
    setOpenExplanationIds({});
    setDifficultyFilter('Semua');
    setOnlyBookmarked(false);
    setSearchText('');
    setPracticeStarted(true);
  };

  const handleSubmitPractice = async () => {
    if (!selectedSubtest || !selectedTopicObj || activeSetQuestions.length === 0) return;
    setSubmittingPractice(true);

    let correctCount = 0;
    const progressUpdates: Record<
      string,
      { selected: string; isCorrect: boolean; bookmarked: boolean }
    > = {};

    activeSetQuestions.forEach((q) => {
      const picked =
        sessionAnswers[q.id] ?? state?.questionProgress[q.id]?.selected ?? '';
      const isCorrect = picked === q.correctAnswer;
      if (isCorrect) correctCount++;
      if (picked) {
        progressUpdates[q.id] = {
          selected: picked,
          isCorrect,
          bookmarked: state?.questionProgress[q.id]?.bookmarked ?? false,
        };
      }
    });

    const premiumFlag = isTopicPremium(
      selectedSubtest.id,
      selectedTopicObj.id,
      selectedTopicObj.index
    );

    const res = await onCompletePracticeSession({
      subtestId: selectedSubtest.id,
      subtestName: selectedSubtest.name,
      topicId: selectedTopicObj.id,
      topicTitle: `${selectedTopicObj.title}${activeSetObj && activeSetObj.id !== 'all' ? ` · ${activeSetObj.label}` : ''}`,
      isPremiumTopic: premiumFlag,
      correctCount,
      totalQuestions: activeSetQuestions.length,
      questionProgressUpdates: progressUpdates,
    });

    setSubmittingPractice(false);

    if (!res.ok) {
      setQuotaWarning(
        res.error ??
          'Gagal mengirim hasil latihan. Pastikan kuota masih tersedia atau klik Unlock.'
      );
      return;
    }

    const accuracy = Math.round((correctCount / activeSetQuestions.length) * 100);
    setSessionSubmitted({
      correctCount,
      totalQuestions: activeSetQuestions.length,
      accuracy,
    });
  };

  const renderBreadcrumbAndQuota = (
    backLabel: string,
    onBack: () => void,
    crumbs: { label: string; onClick?: () => void }[]
  ) => (
    <div className="bg-white rounded-2xl border border-[#C3D7ED] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#B9D1EA] bg-[#DCEAF9]/50 hover:bg-[#DCEAF9] hover:border-[#1674C8] text-[#142B4A] text-xs font-semibold transition-colors cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{backLabel}</span>
        </button>

        <nav aria-label="Breadcrumb Bank Soal" className="flex flex-wrap items-center gap-1.5 text-xs">
          {crumbs.map((c, idx) => {
            const isLast = idx === crumbs.length - 1;
            return (
              <React.Fragment key={c.label}>
                {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
                {c.onClick && !isLast ? (
                  <button
                    type="button"
                    onClick={c.onClick}
                    className="font-semibold text-[#1674C8] hover:underline cursor-pointer"
                  >
                    {c.label}
                  </button>
                ) : (
                  <span
                    className={`font-bold ${
                      isLast ? 'text-[#142B4A]' : 'text-[#475569]'
                    }`}
                  >
                    {c.label}
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </nav>
      </div>

      <div className="px-3.5 py-2 rounded-xl bg-[#DCEAF9] border border-[#9EC3EA] flex items-center justify-between sm:justify-end gap-3 shrink-0">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#334155]">
            Kuota Latihan
          </div>
          <div className="font-heading font-bold text-xs sm:text-sm text-[#142B4A] font-mono-num">
            {!isAuthenticated
              ? `Free: ${practiceLimit}x Setelah Daftar`
              : isFree
              ? `Sisa ${practiceRemaining} / ${practiceLimit} Sesi`
              : 'Unlimited (Paket Aktif)'}
          </div>
        </div>
        {isFree && isAuthenticated && practiceRemaining <= 0 && (
          <button
            type="button"
            onClick={handleUnlockDirect}
            className="px-3 py-1.5 rounded-lg bg-[#142B4A] hover:bg-[#1E3B63] text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            <Lock className="w-3 h-3 text-[#F2B84B]" />
            <span>Unlock</span>
          </button>
        )}
      </div>
    </div>
  );

  // Shared uniform Subtest Card renderer used on Level 0 & Level 1
  const renderUniformSubtestCard = (spec: SubtestSpec) => {
    const actualCount = getQuestionsBySubtest(spec.id).length;
    return (
      <div
        key={spec.id}
        className="h-full bg-white rounded-2xl border border-[#C3D7ED] hover:border-[#1674C8] p-6 shadow-sm flex flex-col justify-between gap-5 transition-all"
      >
        <div className="space-y-3.5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#DCEAF9] border border-[#9EC3EA] text-[#1674C8] flex items-center justify-center shrink-0">
                <FolderOpen className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#1674C8]">
                  {spec.group === 'TPS' ? 'TPS' : 'TES LITERASI'} · {spec.shortName}
                </div>
                <h3 className="font-heading font-bold text-base text-[#142B4A] leading-snug">
                  {spec.name}
                </h3>
              </div>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-[#475569] leading-relaxed min-h-[42px]">
            {spec.description}
          </p>

          <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-[#EAF2FC] border border-[#B9D1EA] text-center">
            <div>
              <div className="text-[10px] font-semibold text-[#475569]">Jumlah Soal</div>
              <div className="font-heading font-bold text-xs text-[#142B4A] font-mono-num mt-0.5">
                {actualCount} Soal
              </div>
            </div>
            <div className="border-l border-[#B9D1EA] pl-2">
              <div className="text-[10px] font-semibold text-[#475569]">Kesulitan</div>
              <div className="font-heading font-bold text-xs text-[#142B4A] mt-0.5 leading-tight">
                {renderStackedDifficulty(spec.difficultySummary)}
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => openSubtest(spec)}
          className="w-full py-2.5 px-4 rounded-xl bg-[#1674C8] hover:bg-[#125FA4] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <span>Buka Subtes</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  };

  // =========================================================================
  // LEVEL 4: ACTIVE PRACTICE SESSION OR EVALUATION SUMMARY
  // =========================================================================
  if (practiceStarted && selectedSubtest && selectedTopicObj) {
    const premiumFlag = isTopicPremium(
      selectedSubtest.id,
      selectedTopicObj.id,
      selectedTopicObj.index
    );
    const totalCount = activeSetQuestions.length;
    const answeredCount = activeSetQuestions.filter((q) =>
      Boolean(sessionAnswers[q.id] ?? state?.questionProgress[q.id]?.selected)
    ).length;

    return (
      <div className="space-y-6">
        {renderBreadcrumbAndQuota(
          sessionSubmitted ? 'Kembali ke Daftar Bank Soal' : 'Keluar Tanpa Mengurangi Kuota',
          () => {
            setPracticeStarted(false);
            setSessionSubmitted(null);
          },
          [
            { label: 'BANK SOAL', onClick: goRoot },
            {
              label: selectedSubtest.group === 'TPS' ? 'TPS' : 'TES LITERASI',
              onClick: () => openCategory(selectedSubtest.group),
            },
            { label: selectedSubtest.name, onClick: () => openSubtest(selectedSubtest) },
            {
              label: selectedTopicObj.title,
              onClick: () => {
                setPracticeStarted(false);
                setSessionSubmitted(null);
              },
            },
            { label: activeSetObj ? `${activeSetObj.label} · ${activeSetObj.title}` : 'Latihan Aktif' },
          ]
        )}

        {/* Active Practice Header */}
        <div className="bg-[#DCEAF9] rounded-2xl border border-[#9EC3EA] p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold border ${
                  premiumFlag
                    ? 'bg-[#FDF1D0] border-[#E5B852] text-[#7A4E0B]'
                    : 'bg-[#DCFCE7] border-[#86EFAC] text-[#065F46]'
                }`}
              >
                {premiumFlag ? 'PREMIUM' : 'FREE'}
              </span>
              {activeSetObj && (
                <span className="px-2.5 py-0.5 rounded-md bg-[#142B4A] text-white text-[10px] font-bold">
                  {activeSetObj.label}: {activeSetObj.title}
                </span>
              )}
              <span className="px-2.5 py-0.5 rounded-md bg-white border border-[#9EC3EA] text-[#142B4A] text-[10px] font-bold font-mono-num">
                {totalCount} Soal Tersedia
              </span>
              <span className="px-2.5 py-0.5 rounded-md bg-white border border-[#9EC3EA] text-[#1674C8] text-[10px] font-bold">
                {activeSetObj?.difficultyLabel ??
                  getTopicDifficultySummary(selectedTopicObj.id, selectedTopicObj.difficulty)}
              </span>
            </div>
            <h1 className="font-heading text-lg sm:text-xl font-extrabold text-[#142B4A]">
              Bank Soal: {selectedTopicObj.title}
            </h1>
            <p className="text-xs sm:text-sm text-[#334155]">
              {activeSetObj?.description ?? selectedTopicObj.summary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Cari kata kunci soal..."
                className="pl-8 pr-3 py-2 rounded-xl border border-[#9EC3EA] bg-white text-xs focus:outline-none focus:border-[#1674C8]"
              />
            </div>
            <button
              type="button"
              onClick={() => setOnlyBookmarked((prev) => !prev)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border cursor-pointer ${
                onlyBookmarked
                  ? 'bg-[#FDF1D0] border-[#E5B852] text-[#7A4E0B]'
                  : 'bg-white border-[#9EC3EA] text-[#334155]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>Tersimpan</span>
            </button>
          </div>
        </div>

        {/* Evaluation Result Summary after Submission */}
        {sessionSubmitted && (
          <div className="bg-white rounded-2xl border-2 border-emerald-500 p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-[#DCFCE7] border border-[#86EFAC] text-[#065F46] flex items-center justify-center shrink-0">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                    Latihan Berhasil Dikirim & Tersimpan
                  </div>
                  <h2 className="font-heading text-xl font-extrabold text-[#142B4A]">
                    Skor Evaluasi: {sessionSubmitted.correctCount} / {sessionSubmitted.totalQuestions} Benar (
                    {sessionSubmitted.accuracy}%)
                  </h2>
                  <p className="text-xs text-[#475569] mt-0.5">
                    Kategori Penguasaan: <strong>{getAbilityCategory(sessionSubmitted.accuracy)}</strong>
                    {isFree
                      ? ` · Sisa kuota latihan gratis: ${practiceRemaining} dari ${practiceLimit} sesi.`
                      : ' · Progres latihan disimpan ke database.'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setPracticeStarted(false);
                  setSessionSubmitted(null);
                }}
                className="px-4 py-2.5 rounded-xl bg-[#142B4A] hover:bg-[#1E3B63] text-white text-xs font-bold shrink-0 cursor-pointer"
              >
                Kembali ke Folder Topik
              </button>
            </div>
          </div>
        )}

        {/* Quota Warning inside Session if submit fails */}
        {quotaWarning && (
          <div className="rounded-2xl bg-[#FDF1D0] border border-[#E5B852] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
            <div className="flex items-start gap-2.5 text-sm text-[#142B4A]">
              <AlertTriangle className="w-5 h-5 text-[#9A6B12] shrink-0 mt-0.5" />
              <span>{quotaWarning}</span>
            </div>
            <button
              type="button"
              onClick={handleUnlockDirect}
              className="px-4 py-2.5 rounded-xl bg-[#142B4A] text-white text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 text-[#F2B84B]" />
              <span>Unlock</span>
            </button>
          </div>
        )}

        {/* Filter Bar */}
        <div className="bg-white rounded-2xl border border-[#C3D7ED] p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-[#142B4A] mr-1">Filter Kesulitan:</span>
            {(['Semua', 'Mudah', 'Sedang', 'HOTS'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setDifficultyFilter(lvl)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                  difficultyFilter === lvl
                    ? 'bg-[#1674C8] text-white'
                    : 'bg-[#DCEAF9] text-[#142B4A] hover:bg-[#CFE3F8]'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
          <div className="text-xs font-semibold text-[#475569] font-mono-num">
            Terjawab: <span className="text-[#142B4A] font-bold">{answeredCount}</span> / {totalCount} soal
          </div>
        </div>

        {/* Question List */}
        {activePracticeQuestions.length === 0 ? (
          <EmptyStatePanel
            imageSrc={EMPTY_STATE_STUDY_URL}
            imageAlt="Ilustrasi pencarian soal UTBK EDUVAI"
            title="Soal Tidak Ditemukan"
            description="Tidak ada soal yang cocok dengan filter pencarian saat ini."
            actionLabel="Reset Filter Soal"
            onAction={() => {
              setDifficultyFilter('Semua');
              setOnlyBookmarked(false);
              setSearchText('');
            }}
            className="bg-white border-[#B9D1EA]"
          />
        ) : (
          <div className="space-y-4">
            {activePracticeQuestions.map((q, idx) => {
              const prog = state?.questionProgress[q.id];
              const activePicked = sessionAnswers[q.id] ?? prog?.selected;
              const showExp = openExplanationIds[q.id] ?? Boolean(activePicked);

              return (
                <div
                  key={q.id}
                  className="bg-white rounded-2xl border border-[#C3D7ED] p-6 space-y-4 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-[#DCEAF9] border border-[#9EC3EA] text-[#1674C8] text-xs font-bold font-mono-num">
                        Soal #{idx + 1} · {q.subtest}
                      </span>
                      {q.puSubgroup && (
                        <span className="px-2.5 py-1 rounded-lg bg-[#EAF2FC] border border-[#C3D7ED] text-[#142B4A] text-xs font-semibold">
                          {q.puSubgroup}
                        </span>
                      )}
                      <span className="px-2.5 py-1 rounded-lg bg-[#FDF1D0] border border-[#E5B852] text-[#7A4E0B] text-xs font-semibold">
                        {q.difficulty}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleBookmark(q.id)}
                      className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                        prog?.bookmarked
                          ? 'bg-[#FDF1D0] border-[#E5B852] text-[#9A6B12]'
                          : 'border-[#C3D7ED] text-slate-400 hover:text-[#142B4A]'
                      }`}
                      aria-label="Simpan soal"
                    >
                      <Bookmark className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="text-sm sm:text-base font-medium text-[#142B4A] leading-relaxed whitespace-pre-line">
                    <MathText text={q.question} />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {q.options.map((opt) => {
                      const isPicked = activePicked === opt.label;
                      const isCorrectOpt = q.correctAnswer === opt.label;
                      let cls =
                        'border-[#C3D7ED] bg-[#F8FBFF] hover:border-[#1674C8] text-[#142B4A]';
                      if (activePicked) {
                        if (isCorrectOpt) {
                          cls = 'border-emerald-500 bg-[#DCFCE7] text-[#065F46] font-semibold';
                        } else if (isPicked && !isCorrectOpt) {
                          cls = 'border-rose-400 bg-rose-50 text-rose-900';
                        }
                      }

                      return (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => {
                            setSessionAnswers((prev) => ({ ...prev, [q.id]: opt.label }));
                            onAnswerQuestion(q.id, opt.label, opt.label === q.correctAnswer);
                            setOpenExplanationIds((prev) => ({ ...prev, [q.id]: true }));
                          }}
                          className={`p-3.5 rounded-xl border text-left flex items-center gap-3 text-sm transition-all cursor-pointer ${cls}`}
                        >
                          <span className="w-7 h-7 rounded-lg bg-white border border-[#B9D1EA] flex items-center justify-center font-bold text-xs shrink-0">
                            {opt.label}
                          </span>
                          <span className="flex-1">
                            <MathText text={opt.text} />
                          </span>
                          {activePicked && isCorrectOpt && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          )}
                          {activePicked && isPicked && !isCorrectOpt && (
                            <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenExplanationIds((prev) => ({ ...prev, [q.id]: !showExp }))
                      }
                      className="text-xs font-semibold text-[#1674C8] hover:underline cursor-pointer"
                    >
                      {showExp ? 'Sembunyikan Pembahasan' : 'Lihat Pembahasan Terstruktur →'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onAskAi(
                          `Tolong bahas soal ${q.subtest} ini secara vertikal (Diketahui, Ditanyakan, Alasan Rumus, Penyelesaian, Kesimpulan): "${q.question}"`
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#DCEAF9] border border-[#9EC3EA] hover:bg-[#CFE3F8] text-[#142B4A] text-xs font-semibold cursor-pointer"
                    >
                      <Bot className="w-3.5 h-3.5 text-[#1674C8]" />
                      <span>Bedah dengan AI Tutor</span>
                    </button>
                  </div>

                  {showExp && (
                    <StructuredExplanationCard
                      correctAnswer={q.correctAnswer}
                      explanation={q.structuredExplanation}
                      quickTip={q.quickTip}
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Submit Practice Bar (Quota Deducted ONLY Here!) */}
        {!sessionSubmitted && (
          <div className="bg-white rounded-2xl border border-[#9EC3EA] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
            <div>
              <h3 className="font-heading font-bold text-base text-[#142B4A]">
                Selesai Mengerjakan Bank Soal?
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Terjawab <strong className="font-mono-num">{answeredCount}</strong> dari{' '}
                <strong className="font-mono-num">{totalCount}</strong> soal.{' '}
                {isFree
                  ? 'Kuota latihan gratis hanya berkurang 1 sesi saat Anda mengirim hasil latihan ini.'
                  : 'Hasil evaluasi akan tersimpan otomatis di akunmu.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setPracticeStarted(false);
                  setSessionSubmitted(null);
                }}
                className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-[#142B4A] text-xs font-semibold cursor-pointer"
              >
                Keluar Tanpa Kurangi Kuota
              </button>
              <button
                type="button"
                disabled={submittingPractice}
                onClick={() => void handleSubmitPractice()}
                className="px-5 py-2.5 rounded-xl bg-[#1674C8] hover:bg-[#125FA4] disabled:opacity-60 text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>
                  {submittingPractice ? 'Mengirim Hasil...' : 'Selesai & Kirim Latihan'}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // LEVEL 3: TOPIC BANK SOAL LIST (INSIDE SELECTED SUBTEST -> TOPIC FOLDER)
  // =========================================================================
  if (selectedSubtest && selectedTopicObj) {
    const actualCount = topicQuestionsAll.length;
    const premiumFlag = isTopicPremium(
      selectedSubtest.id,
      selectedTopicObj.id,
      selectedTopicObj.index
    );
    const lockedByPlan = premiumFlag && !hasPremiumMaterials;
    const lockedByQuota = !premiumFlag && isFree && isAuthenticated && practiceRemaining <= 0;
    const isCardLocked = lockedByPlan || lockedByQuota;
    const diffSummary = getTopicDifficultySummary(
      selectedTopicObj.id,
      selectedTopicObj.difficulty
    );

    const solvedInTopic = topicQuestionsAll.filter((q) =>
      Boolean(state?.questionProgress[q.id]?.selected)
    ).length;
    const topicMaterial = TOPIC_MATERIALS[selectedTopicObj.id];

    return (
      <div className="space-y-6">
        {renderBreadcrumbAndQuota(`Kembali ke ${selectedSubtest.name}`, () => setSelectedTopicId(null), [
          { label: 'BANK SOAL', onClick: goRoot },
          {
            label: selectedSubtest.group === 'TPS' ? 'TPS' : 'TES LITERASI',
            onClick: () => openCategory(selectedSubtest.group),
          },
          { label: selectedSubtest.name, onClick: () => openSubtest(selectedSubtest) },
          { label: selectedTopicObj.title },
        ])}

        {/* Folder Description Header + Rich Study Material Module */}
        <div className="bg-[#DCEAF9] rounded-2xl border border-[#9EC3EA] p-6 space-y-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-md bg-white border border-[#9EC3EA] text-[#142B4A] text-[10px] font-bold font-mono-num">
                {actualCount} Soal
              </span>
              <span className="px-2.5 py-0.5 rounded-md bg-white border border-[#9EC3EA] text-[#1674C8] text-[10px] font-bold">
                {diffSummary}
              </span>
              {topicMaterial && (
                <span className="px-2.5 py-0.5 rounded-md bg-[#142B4A] text-white text-[10px] font-bold">
                  {topicMaterial.subModules.length} Modul Materi
                </span>
              )}
            </div>
            <span className="text-xs font-semibold text-[#334155] font-mono-num">
              Dikerjakan: {solvedInTopic} / {actualCount} Soal
            </span>
          </div>

          <div>
            <h1 className="font-heading text-xl font-extrabold text-[#142B4A]">
              {selectedTopicObj.title}
            </h1>
            <p className="text-xs sm:text-sm text-[#334155] mt-1">
              {selectedTopicObj.summary}
            </p>
          </div>

          {/* Interactive Material Tabs */}
          {topicMaterial ? (
            <div className="bg-white rounded-2xl border border-[#9EC3EA] overflow-hidden shadow-2xs">
              <div className="flex flex-wrap gap-1 p-2 bg-[#F4F8FD] border-b border-[#D8E7F7]">
                {[
                  { id: 'materi' as const, label: 'Materi Inti', icon: BookOpen },
                  { id: 'rumus' as const, label: 'Rumus & Pola', icon: ListChecks },
                  { id: 'contoh' as const, label: 'Contoh Soal', icon: Sparkles },
                  { id: 'tips' as const, label: 'Tips & Jebakan', icon: Lightbulb },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = activeMaterialTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveMaterialTab(tab.id)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        active
                          ? 'bg-[#142B4A] text-white shadow-2xs'
                          : 'text-[#334155] hover:bg-[#DCEAF9]/70 hover:text-[#142B4A]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="p-4 sm:p-5">
                {activeMaterialTab === 'materi' && (
                  <div className="space-y-4">
                    <div className="p-3.5 rounded-xl bg-[#EAF2FC] border border-[#B9D1EA] text-xs sm:text-sm text-[#142B4A] leading-relaxed">
                      <span className="font-bold">Ringkasan Konsep Kunci: </span>
                      <MathText text={selectedTopicObj.materialNote} />
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
                      {topicMaterial.subModules.map((mod, idx) => (
                        <div
                          key={mod.title}
                          className="p-4 rounded-xl bg-[#F8FBFF] border border-[#C3D7ED] space-y-2"
                        >
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded-lg bg-[#1674C8] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                              {idx + 1}
                            </span>
                            <h3 className="font-heading text-xs sm:text-sm font-bold text-[#142B4A] leading-snug">
                              <MathText text={mod.title} />
                            </h3>
                          </div>
                          <p className="text-xs text-[#475569] leading-relaxed">
                            <MathText text={mod.description} />
                          </p>
                          <ul className="space-y-1.5 pt-1">
                            {mod.points.map((pt) => (
                              <li
                                key={pt}
                                className="flex items-start gap-2 text-xs text-[#334155] leading-relaxed"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#1674C8] shrink-0 mt-0.5" />
                                <span>
                                  <MathText text={pt} />
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeMaterialTab === 'rumus' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {topicMaterial.formulasOrPatterns.map((item) => (
                      <div
                        key={item.label}
                        className="p-4 rounded-xl bg-[#EAF2FC] border border-[#9EC3EA] space-y-1.5"
                      >
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#1674C8]">
                          {item.label}
                        </div>
                        <div className="text-xs sm:text-sm font-semibold text-[#142B4A] leading-relaxed">
                          <MathText text={`$${item.content}$`} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeMaterialTab === 'contoh' && (
                  <div className="space-y-3.5">
                    <div className="p-4 rounded-xl bg-[#F8FBFF] border border-[#C3D7ED] space-y-2">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#1674C8]">
                        Contoh Kasus
                      </div>
                      <p className="text-xs sm:text-sm font-medium text-[#142B4A] leading-relaxed">
                        <MathText text={topicMaterial.workedExample.question} />
                      </p>
                    </div>
                    <div className="p-4 rounded-xl bg-[#EAF2FC] border border-[#9EC3EA] space-y-2">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#142B4A]">
                        Langkah Penyelesaian
                      </div>
                      <ol className="space-y-1.5">
                        {topicMaterial.workedExample.steps.map((st, idx) => (
                          <li
                            key={st}
                            className="flex items-start gap-2.5 text-xs sm:text-sm text-[#334155]"
                          >
                            <span className="w-5 h-5 rounded-full bg-white border border-[#9EC3EA] text-[#1674C8] font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                              {idx + 1}
                            </span>
                            <span className="leading-relaxed">
                              <MathText text={st} />
                            </span>
                          </li>
                        ))}
                      </ol>
                      <div className="pt-2 mt-1 border-t border-[#B9D1EA] text-xs sm:text-sm font-bold text-[#065F46]">
                        Kesimpulan: <MathText text={topicMaterial.workedExample.answer} />
                      </div>
                    </div>
                  </div>
                )}

                {activeMaterialTab === 'tips' && (
                  <div className="space-y-2.5">
                    {topicMaterial.examTraps.map((trap, idx) => (
                      <div
                        key={trap}
                        className="p-3.5 rounded-xl bg-[#FDF1D0]/70 border border-[#E5B852] flex items-start gap-3"
                      >
                        <span className="w-6 h-6 rounded-lg bg-[#142B4A] text-[#F2B84B] font-bold text-xs flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <div className="text-xs sm:text-sm text-[#142B4A] leading-relaxed">
                          <MathText text={trap} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-white border border-[#9EC3EA] space-y-1">
              <div className="text-xs font-bold text-[#142B4A]">Ringkasan Konsep Kunci:</div>
              <div className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                <MathText text={selectedTopicObj.materialNote} />
              </div>
            </div>
          )}
        </div>

        {(quotaWarning || lockedByQuota) && (
          <div className="rounded-2xl bg-[#FDF1D0] border border-[#E5B852] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
            <div className="flex items-start gap-2.5 text-sm text-[#142B4A]">
              <AlertTriangle className="w-5 h-5 text-[#9A6B12] shrink-0 mt-0.5" />
              <span>
                {quotaWarning ||
                  `Kuota latihan gratis Anda telah habis (${practiceUsed}/${practiceLimit} sesi). Fitur penuh memerlukan paket berbayar EDUVAI.`}
              </span>
            </div>
            <button
              type="button"
              onClick={handleUnlockDirect}
              className="px-4 py-2.5 rounded-xl bg-[#142B4A] hover:bg-[#1E3B63] text-white text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 text-[#F2B84B]" />
              <span>Unlock</span>
            </button>
          </div>
        )}

        {/* Daftar Bank Soal di dalam Folder Topik (4 Paket Latihan Terstruktur) */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-heading text-base sm:text-lg font-bold text-[#142B4A]">
              Daftar Bank Soal ({selectedTopicObj.title})
            </h2>
            <span className="text-xs font-semibold text-[#475569] font-mono-num">
              {topicBankSets.length} Paket Latihan · Total {actualCount} Soal
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {topicBankSets.map((bankSet) => {
              const solvedCount = bankSet.questions.filter((q) =>
                Boolean(state?.questionProgress[q.id]?.selected)
              ).length;
              const isAllSet = bankSet.id === 'all';
              const progressPct = Math.round(
                (solvedCount / Math.max(1, bankSet.questions.length)) * 100
              );

              return (
                <div
                  key={bankSet.id}
                  className={`h-full bg-white rounded-2xl border p-6 shadow-sm flex flex-col justify-between gap-5 transition-all ${
                    isAllSet
                      ? 'border-[#1674C8]/60 hover:border-[#1674C8]'
                      : 'border-[#C3D7ED] hover:border-[#1674C8]'
                  }`}
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold ${
                          isAllSet
                            ? 'bg-[#142B4A] text-[#F2B84B]'
                            : 'bg-[#DCEAF9] text-[#1674C8]'
                        }`}
                      >
                        {bankSet.label}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-semibold text-[#475569] font-mono-num">
                          {solvedCount}/{bankSet.questions.length} selesai
                        </span>
                        {isCardLocked && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#142B4A] text-white text-[10px] font-bold">
                            <Lock className="w-2.5 h-2.5 text-[#F2B84B]" />
                            LOCKED
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div
                        className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${
                          isAllSet
                            ? 'bg-[#142B4A] border-[#142B4A] text-[#F2B84B]'
                            : 'bg-[#DCEAF9] border-[#9EC3EA] text-[#1674C8]'
                        }`}
                      >
                        <BookOpen className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#1674C8]">
                          {selectedSubtest.shortName} · {selectedTopicObj.title}
                        </div>
                        <h3 className="font-heading font-bold text-base text-[#142B4A] leading-snug">
                          {bankSet.title}
                        </h3>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                      {bankSet.description}
                    </p>

                    <div className="space-y-1.5">
                      <div className="w-full h-1.5 rounded-full bg-[#DCEAF9] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#1674C8] transition-all"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-[#EAF2FC] border border-[#B9D1EA] text-center">
                      <div>
                        <div className="text-[10px] font-semibold text-[#475569]">Jumlah Soal</div>
                        <div className="font-heading font-bold text-xs text-[#142B4A] font-mono-num mt-0.5">
                          {bankSet.questions.length} Soal
                        </div>
                      </div>
                      <div className="border-l border-[#B9D1EA] pl-2">
                        <div className="text-[10px] font-semibold text-[#475569]">Kesulitan</div>
                        <div className="font-heading font-bold text-xs text-[#142B4A] mt-0.5 leading-tight">
                          {renderStackedDifficulty(bankSet.difficultyLabel)}
                        </div>
                      </div>
                    </div>

                    {lockedByPlan && (
                      <p className="text-xs font-medium text-[#7A4E0B] bg-[#FDF1D0] border border-[#E5B852] rounded-xl px-3 py-2">
                        Fitur ini memerlukan paket berbayar EDUVAI (LITE, GROW, atau INTENSIVE).
                      </p>
                    )}
                  </div>

                  {isCardLocked ? (
                    <button
                      type="button"
                      onClick={handleUnlockDirect}
                      className="w-full py-2.5 px-4 rounded-xl bg-[#142B4A] hover:bg-[#1E3B63] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <Lock className="w-3.5 h-3.5 text-[#F2B84B]" />
                      <span>Unlock</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void handleStartBankPractice(bankSet.id)}
                      className={`w-full py-2.5 px-4 rounded-xl text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                        isAllSet
                          ? 'bg-[#142B4A] hover:bg-[#1E3B63]'
                          : 'bg-[#1674C8] hover:bg-[#125FA4]'
                      }`}
                    >
                      <span>Mulai {bankSet.label} ({bankSet.questions.length} Soal)</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  // =========================================================================
  // LEVEL 2: SUBTEST TOPIC / MATERIAL FOLDERS (INSIDE SELECTED SUBTEST)
  // =========================================================================
  if (selectedSubtest) {
    const subtestActualCount = getQuestionsBySubtest(selectedSubtest.id).length;

    return (
      <div className="space-y-6">
        {renderBreadcrumbAndQuota(
          `Kembali ke ${selectedSubtest.group === 'TPS' ? 'TPS' : 'TES LITERASI'}`,
          () => setSelectedSubtest(null),
          [
            { label: 'BANK SOAL', onClick: goRoot },
            {
              label: selectedSubtest.group === 'TPS' ? 'TPS' : 'TES LITERASI',
              onClick: () => openCategory(selectedSubtest.group),
            },
            { label: selectedSubtest.name },
          ]
        )}

        {/* Subtest Description Header */}
        <div className="bg-[#DCEAF9] rounded-2xl border border-[#9EC3EA] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-md bg-white border border-[#9EC3EA] text-[#1674C8] text-[10px] font-bold uppercase">
                {selectedSubtest.group === 'TPS' ? 'TPS' : 'TES LITERASI'} · {selectedSubtest.shortName}
              </span>
              <span className="px-2.5 py-0.5 rounded-md bg-white border border-[#9EC3EA] text-[#142B4A] text-[10px] font-bold font-mono-num">
                {subtestActualCount} Soal
              </span>
              <span className="px-2.5 py-0.5 rounded-md bg-[#FDF1D0] border border-[#E5B852] text-[#7A4E0B] text-[10px] font-bold">
                {selectedSubtest.difficultySummary}
              </span>
            </div>
            <h1 className="font-heading text-xl font-extrabold text-[#142B4A]">
              {selectedSubtest.name}
            </h1>
            <p className="text-xs sm:text-sm text-[#334155]">{selectedSubtest.description}</p>
          </div>
        </div>

        {/* Topic Folders Grid */}
        <section className="space-y-3">
          <h2 className="font-heading text-base sm:text-lg font-bold text-[#142B4A]">
            Pilih Folder Materi / Topik
          </h2>

          <div
            className={`grid grid-cols-1 gap-4 ${
              selectedSubtest.topics.length >= 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'
            }`}
          >
            {selectedSubtest.topics.map((topic, topicIdx) => {
              const actualTopicCount = getQuestionsByTopic(topic.id).length;
              const premiumFlag = isTopicPremium(selectedSubtest.id, topic.id, topicIdx);
              const isLocked = premiumFlag && !hasPremiumMaterials;
              const diffSummary = getTopicDifficultySummary(topic.id, topic.difficulty);

              return (
                <div
                  key={topic.id}
                  className="h-full bg-white rounded-2xl border border-[#C3D7ED] hover:border-[#1674C8] p-6 shadow-sm flex flex-col justify-between gap-5 transition-all"
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold border ${
                          premiumFlag
                            ? 'bg-[#FDF1D0] border-[#E5B852] text-[#7A4E0B]'
                            : 'bg-[#DCFCE7] border-[#86EFAC] text-[#065F46]'
                        }`}
                      >
                        {premiumFlag ? 'PREMIUM' : 'FREE'}
                      </span>
                      {isLocked && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#142B4A] text-white text-[10px] font-bold">
                          <Lock className="w-2.5 h-2.5 text-[#F2B84B]" />
                          LOCKED
                        </span>
                      )}
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="w-11 h-11 rounded-xl bg-[#DCEAF9] border border-[#9EC3EA] text-[#1674C8] flex items-center justify-center shrink-0">
                        <FolderOpen className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#1674C8]">
                          {selectedSubtest.shortName}
                        </div>
                        <h3 className="font-heading font-bold text-base text-[#142B4A] leading-snug">
                          {topic.title}
                        </h3>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-[#475569] leading-relaxed min-h-[40px]">
                      {topic.summary}
                    </p>

                    <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-[#EAF2FC] border border-[#B9D1EA] text-center">
                      <div>
                        <div className="text-[10px] font-semibold text-[#475569]">Jumlah Soal</div>
                        <div className="font-heading font-bold text-xs text-[#142B4A] font-mono-num mt-0.5">
                          {actualTopicCount} Soal
                        </div>
                      </div>
                      <div className="border-x border-[#B9D1EA] px-1">
                        <div className="text-[10px] font-semibold text-[#475569]">Kesulitan</div>
                        <div className="font-heading font-bold text-xs text-[#142B4A] mt-0.5 leading-tight">
                          {renderStackedDifficulty(diffSummary)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] font-semibold text-[#475569]">Status</div>
                        <div
                          className={`font-heading font-bold text-xs mt-0.5 ${
                            premiumFlag ? 'text-[#9A6B12]' : 'text-emerald-700'
                          }`}
                        >
                          {premiumFlag ? 'Premium' : 'Free'}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openTopic(topic.id)}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-[#1674C8] hover:bg-[#125FA4] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <span>Buka Folder Topik</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    {isLocked && (
                      <button
                        type="button"
                        onClick={handleUnlockDirect}
                        className="py-2.5 px-4 rounded-xl bg-[#142B4A] hover:bg-[#1E3B63] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
                      >
                        <Lock className="w-3.5 h-3.5 text-[#F2B84B]" />
                        <span>Unlock</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  // =========================================================================
  // LEVEL 1: SELECTED CATEGORY FOLDER (TPS OR TES LITERASI)
  // =========================================================================
  if (selectedGroup) {
    const groupMeta = CATEGORY_METADATA[selectedGroup];
    const subtests = selectedGroup === 'TPS' ? tpsSubtests : literasiSubtests;
    const totalGroupQuestions =
      selectedGroup === 'TPS' ? tpsQuestionCount : literasiQuestionCount;

    return (
      <div className="space-y-6">
        {renderBreadcrumbAndQuota('Kembali ke Bank Soal', goRoot, [
          { label: 'BANK SOAL', onClick: goRoot },
          { label: selectedGroup === 'TPS' ? 'TPS' : 'TES LITERASI' },
        ])}

        <div className="bg-[#DCEAF9] rounded-2xl border border-[#9EC3EA] p-6 space-y-2 shadow-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md bg-white border border-[#9EC3EA] text-[#142B4A] text-[10px] font-bold font-mono-num">
              {totalGroupQuestions} Soal
            </span>
            <span className="px-2.5 py-0.5 rounded-md bg-[#FDF1D0] border border-[#E5B852] text-[#7A4E0B] text-[10px] font-bold">
              {groupMeta.difficulty}
            </span>
          </div>
          <h1 className="font-heading text-xl font-extrabold text-[#142B4A]">
            {groupMeta.title}
          </h1>
          <p className="text-xs sm:text-sm text-[#334155]">{groupMeta.description}</p>
        </div>

        <div
          className={`grid grid-cols-1 gap-4 ${
            subtests.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'
          }`}
        >
          {subtests.map(renderUniformSubtestCard)}
        </div>
      </div>
    );
  }

  // =========================================================================
  // LEVEL 0: BANK SOAL ROOT (2 KATEGORI UTAMA: TPS & TES LITERASI)
  // =========================================================================
  return (
    <div className="space-y-7">
      {renderBreadcrumbAndQuota('Kembali ke Dashboard', () => onNavigate('dashboard'), [
        { label: 'BANK SOAL' },
      ])}

      {/* Hero Header */}
      <div className="bg-[#DCEAF9] rounded-2xl border border-[#9EC3EA] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-white border border-[#9EC3EA] text-[#1674C8] flex items-center justify-center shrink-0 shadow-2xs">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-heading text-xl font-extrabold text-[#142B4A]">
              Bank Soal & Materi UTBK-SNBT 2026
            </h1>
            <p className="text-xs sm:text-sm text-[#334155] mt-0.5">
              Jelajahi kategori TPS dan TES LITERASI, pilih subtes, buka folder topik, dan mulai
              latihan terstruktur.
            </p>
          </div>
        </div>
      </div>

      {isFree && isAuthenticated && practiceRemaining <= 0 && (
        <div className="rounded-2xl bg-[#FDF1D0] border border-[#E5B852] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-start gap-2.5 text-sm text-[#142B4A]">
            <AlertTriangle className="w-5 h-5 text-[#9A6B12] shrink-0 mt-0.5" />
            <span>
              Kuota latihan gratis Anda telah habis ({practiceUsed}/{practiceLimit} sesi). Fitur
              latihan tanpa batas memerlukan paket berbayar EDUVAI.
            </span>
          </div>
          <button
            type="button"
            onClick={handleUnlockDirect}
            className="px-4 py-2.5 rounded-xl bg-[#142B4A] hover:bg-[#1E3B63] text-white text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5 text-[#F2B84B]" />
            <span>Unlock</span>
          </button>
        </div>
      )}

      {/* Main Category Folder Cards: TPS & TES LITERASI */}
      <section className="space-y-3">
        <h2 className="font-heading text-lg font-bold text-[#142B4A]">
          Kategori Utama Bank Soal
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(['TPS', 'Tes Literasi'] as SubtestGroup[]).map((group) => {
            const meta = CATEGORY_METADATA[group];
            const totalQ = group === 'TPS' ? tpsQuestionCount : literasiQuestionCount;
            return (
              <div
                key={group}
                className="h-full bg-white rounded-2xl border border-[#C3D7ED] hover:border-[#1674C8] p-6 shadow-sm flex flex-col justify-between gap-5 transition-all"
              >
                <div className="space-y-3.5">
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 rounded-xl bg-[#DCEAF9] border border-[#9EC3EA] text-[#1674C8] flex items-center justify-center shrink-0">
                      <Layers className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#1674C8]">
                        {meta.subtitle}
                      </div>
                      <h3 className="font-heading font-bold text-base sm:text-lg text-[#142B4A]">
                        {meta.title}
                      </h3>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-[#475569] leading-relaxed min-h-[42px]">
                    {meta.description}
                  </p>

                  <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-[#EAF2FC] border border-[#B9D1EA] text-center">
                    <div>
                      <div className="text-[10px] font-semibold text-[#475569]">Jumlah Soal</div>
                      <div className="font-heading font-bold text-xs text-[#142B4A] font-mono-num mt-0.5">
                        {totalQ} Soal
                      </div>
                    </div>
                    <div className="border-l border-[#B9D1EA] pl-2">
                      <div className="text-[10px] font-semibold text-[#475569]">Kesulitan</div>
                      <div className="font-heading font-bold text-xs text-[#142B4A] mt-0.5 leading-tight">
                        {renderStackedDifficulty(meta.difficulty)}
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openCategory(group)}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#142B4A] hover:bg-[#1E3B63] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Buka Kategori {group === 'TPS' ? 'TPS' : 'TES LITERASI'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

interface LiveClassViewProps {
  isAuthenticated: boolean;
  state: EduvaiAppState | null;
  onToggleEnroll: (classId: string) => Promise<boolean>;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onNavigate: (page: PortalPage) => void;
  onRequestUpgrade: (featureKey: FeatureKey, recommendedPkg?: PackageTier) => void;
}

export const LiveClassView: React.FC<LiveClassViewProps> = ({
  isAuthenticated,
  state,
  onToggleEnroll,
  onOpenAuth,
  onNavigate,
  onRequestUpgrade,
}) => {
  const [activeVideoModal, setActiveVideoModal] = useState<LiveClassSession | null>(null);
  const [zoomNotice, setZoomNotice] = useState('');

  const plans = getPackagePlans();
  const activePkg = state?.student.activePackage ?? 'FREE';
  const activePlan = plans.find((p) => p.id === activePkg) ?? plans[0];

  const hasZoomLiveAccess = activePlan.quotas.liveClassZoomMonthly > 0;
  const zoomUsed = state?.quotaUsage.liveClassUsed ?? 0;
  const zoomRemaining = Math.max(0, activePlan.quotas.liveClassZoomMonthly - zoomUsed);

  const classes: LiveClassSession[] = state?.liveClasses ?? [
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
      enrolled: activePlan.quotas.recordedMentoringAccess,
      summary:
        'Rekaman mentoring pengenalan pola silogisme ponens, tollens, dan evaluasi argumen induktif UTBK.',
    },
  ];

  const hasRecordedAccess = activePlan.quotas.recordedMentoringAccess;

  const handleAction = async (lc: LiveClassSession) => {
    if (lc.status === 'recorded') {
      if (!isAuthenticated || !state) {
        onOpenAuth('register');
        return;
      }
      if (!hasRecordedAccess) {
        onRequestUpgrade('recorded_mentoring', 'LITE');
        return;
      }
      setActiveVideoModal(lc);
      return;
    }

    if (!isAuthenticated || !state) {
      onOpenAuth('register');
      return;
    }

    if (!hasZoomLiveAccess) {
      onNavigate('subscription');
      return;
    }

    if (!lc.enrolled && zoomRemaining <= 0) {
      setZoomNotice('Kuota Live Class Zoom bulananmu telah habis.');
      onRequestUpgrade('live_class_zoom', 'INTENSIVE');
      return;
    }

    if (!lc.enrolled) {
      const ok = await onToggleEnroll(lc.id);
      if (!ok) {
        setZoomNotice('Kuota Live Class Zoom bulananmu telah habis.');
        onRequestUpgrade('live_class_zoom', 'INTENSIVE');
        return;
      }
    }
    setZoomNotice(
      `Berhasil terdaftar di "${lc.title}". Link Zoom sesi telah aktif untuk akun ${state.student.name}.`
    );
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#DCEAF9] rounded-2xl border border-[#9EC3EA] p-6 flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-sm">
        <div className="flex items-center gap-4 flex-1">
          <div className="w-12 h-12 rounded-2xl bg-white border border-[#9EC3EA] text-[#1674C8] flex items-center justify-center shrink-0 shadow-2xs">
            <Video className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <div>
              <h1 className="font-heading text-xl font-extrabold text-[#142B4A]">
                Live Class Interaktif & Video Rekaman
              </h1>
            </div>
            <div className="inline-block bg-white rounded-xl border border-[#9EC3EA] px-3.5 py-2">
              <div className="text-[11px] font-medium text-[#475569]">Kuota Live Class Zoom</div>
              <div className="font-heading font-bold text-sm text-[#142B4A] font-mono-num">
                {hasZoomLiveAccess
                  ? `Sisa ${zoomRemaining} / ${activePlan.quotas.liveClassZoomMonthly} Sesi`
                  : 'Tersedia di GROW & INTENSIVE'}
              </div>
            </div>
          </div>
        </div>

        <SafeIllustration
          src={MENTORING_LIVE_CLASS_URL}
          alt="Live Class Zoom interaktif bersama mentor PTN"
          aspectClass="aspect-[16/9]"
          className="w-full md:w-56 shrink-0 border-[#9EC3EA]"
        />
      </div>

      {zoomNotice && (
        <div className="p-4 rounded-2xl bg-[#DCFCE7] border border-[#86EFAC] text-xs sm:text-sm font-medium text-[#065F46] flex items-center justify-between gap-3">
          <span>{zoomNotice}</span>
          <button
            type="button"
            onClick={() => setZoomNotice('')}
            className="text-emerald-700 hover:text-emerald-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {!hasZoomLiveAccess && (
        <div className="rounded-2xl bg-[#FDF1D0] border border-[#E5B852] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-[#9A6B12] shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-[#334155]">
              {hasRecordedAccess ? (
                <>
                  Kamu dapat menonton{' '}
                  <strong className="text-[#142B4A]">Video Rekaman Masterclass</strong> di bawah
                  ini. Ingin tanya jawab langsung di Zoom? Pilih paket berbayar{' '}
                  <strong className="text-[#1674C8]">EDUVAI GROW</strong>.
                </>
              ) : (
                <>
                  Video Rekaman Masterclass tersedia mulai paket{' '}
                  <strong className="text-[#142B4A]">EDUVAI LITE</strong>, dan sesi tanya jawab
                  langsung di Zoom tersedia pada paket{' '}
                  <strong className="text-[#1674C8]">EDUVAI GROW & INTENSIVE</strong>.
                </>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('subscription')}
            className="px-4 py-2 rounded-xl bg-[#142B4A] hover:bg-[#1E3B63] text-white text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5 text-[#F2B84B]" />
            <span>Unlock</span>
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {classes.map((lc) => {
          const isRecorded = lc.status === 'recorded';
          const lockedByPlan = isRecorded
            ? !isAuthenticated || !hasRecordedAccess
            : !isAuthenticated || !hasZoomLiveAccess;
          return (
            <div
              key={lc.id}
              className="h-full bg-white rounded-2xl border border-[#C3D7ED] p-6 flex flex-col justify-between gap-4 shadow-sm"
            >
              <div className="space-y-3.5">
                <SafeIllustration
                  src={isRecorded ? LANDING_STUDY_URL : MENTORING_LIVE_CLASS_URL}
                  alt={lc.title}
                  aspectClass="aspect-[16/9]"
                  className="border-[#B9D1EA]"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold border bg-[#FDF1D0] border-[#E5B852] text-[#7A4E0B]">
                      PREMIUM
                    </span>
                    {lockedByPlan && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#142B4A] text-white text-[10px] font-bold">
                        <Lock className="w-2.5 h-2.5 text-[#F2B84B]" />
                        LOCKED
                      </span>
                    )}
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                        lc.status === 'live'
                          ? 'bg-rose-100 text-rose-700'
                          : lc.status === 'recorded'
                          ? 'bg-[#DCFCE7] text-[#065F46]'
                          : 'bg-[#DCEAF9] text-[#1674C8]'
                      }`}
                    >
                      {lc.status === 'live'
                        ? 'LIVE ZOOM'
                        : lc.status === 'recorded'
                        ? 'REKAMAN'
                        : 'JADWAL ZOOM'}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-[#475569]">{lc.subtest}</span>
                </div>

                <h2 className="font-heading font-bold text-base text-[#142B4A] leading-snug">
                  {lc.title}
                </h2>
                <p className="text-xs text-[#475569] leading-relaxed">{lc.summary}</p>

                <div className="p-3 rounded-xl bg-[#DCEAF9] border border-[#9EC3EA] space-y-1 text-xs">
                  <div className="flex items-center gap-2 font-semibold text-[#142B4A]">
                    <Users className="w-3.5 h-3.5 text-[#1674C8]" />
                    <span>
                      {lc.mentorName} ({lc.mentorCampus})
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[#475569] font-mono-num">
                    <Calendar className="w-3.5 h-3.5 text-[#1674C8]" />
                    <span>
                      {lc.dateLabel} · {lc.timeLabel}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => void handleAction(lc)}
                className={`w-full py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                  lockedByPlan
                    ? 'bg-[#142B4A] hover:bg-[#1E3B63] text-white font-bold'
                    : isRecorded
                    ? 'bg-[#1674C8] hover:bg-[#125FA4] text-white'
                    : lc.enrolled
                    ? 'bg-[#142B4A] text-white'
                    : 'bg-[#1674C8] hover:bg-[#125FA4] text-white'
                }`}
              >
                {lockedByPlan ? (
                  <>
                    <Lock className="w-3.5 h-3.5 text-[#F2B84B]" />
                    <span>Unlock</span>
                  </>
                ) : isRecorded ? (
                  <>
                    <PlayCircle className="w-4 h-4" />
                    <span>Putar Video Rekaman</span>
                  </>
                ) : lc.enrolled ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-[#F2B84B]" />
                    <span>Terdaftar · Buka Info Zoom</span>
                  </>
                ) : (
                  <>
                    <Video className="w-4 h-4" />
                    <span>Daftar Sesi Live Zoom</span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* Recorded Video Player Modal */}
      {activeVideoModal && (
        <div className="fixed inset-0 z-50 bg-[#142B4A]/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-7 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-[#1674C8]">
                  VIDEO REKAMAN · {activeVideoModal.subtest}
                </div>
                <h3 className="font-heading text-lg font-extrabold text-[#142B4A] mt-0.5">
                  {activeVideoModal.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideoModal(null)}
                className="p-2 rounded-xl hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#142B4A] text-white p-8 flex flex-col items-center justify-center text-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-[#1674C8] flex items-center justify-center shadow-lg">
                <PlayCircle className="w-9 h-9 text-white" />
              </div>
              <div className="font-heading font-bold text-base">
                Rekaman Bersama {activeVideoModal.mentorName}
              </div>
              <p className="text-xs text-slate-300 max-w-md">{activeVideoModal.summary}</p>
              <div className="text-[11px] font-mono-num text-[#F2B84B]">
                {activeVideoModal.timeLabel}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#F4F8FD] border border-[#D8E7F7] text-xs text-slate-700 space-y-1.5">
              <div className="font-bold text-[#142B4A]">Poin Kunci Pembahasan Video:</div>
              <p>
                1. Pisahkan premis syarat cukup ($p \Rightarrow q$) dari negasinya ($\neg q \Rightarrow \neg p$).
              </p>
              <p>
                2. Hindari kesimpulan absolut di luar pernyataan teks pada soal Penalaran Induktif.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
