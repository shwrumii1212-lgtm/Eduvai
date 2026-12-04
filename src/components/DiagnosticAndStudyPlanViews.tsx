import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Circle,
  Info,
  Lock,
  Plus,
  RotateCcw,
  Stethoscope,
  Target,
  Trash2,
} from 'lucide-react';
import { canAccessFeature } from '../utils/featureAccess';
import {
  buildDiagnostic20,
  getAbilityCategory,
  SUBTEST_SPECS,
  SUBTESTS,
} from '../data/utbkBank';
import {
  AdminQuotaConfig,
  DiagnosticResult,
  EduvaiAppState,
  FeatureKey,
  PackageTier,
  PortalPage,
  StudyTask,
  SubtestName,
} from '../types/eduvai';
import { MathText } from './MathRenderer';
import { EMPTY_STATE_STUDY_URL, TRYOUT_EXAM_FOCUS_URL } from '../data/visualAssets';
import { EmptyStatePanel, SafeIllustration } from './VisualHelpers';

interface DiagnosticTestViewProps {
  isAuthenticated: boolean;
  state: EduvaiAppState | null;
  adminConfig: AdminQuotaConfig;
  onCompleteDiagnostic: (result: DiagnosticResult) => Promise<boolean> | void;
  onGenerateStudyPlanFromDiagnostic: (result: DiagnosticResult) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onNavigate: (page: PortalPage) => void;
  onRequestUpgrade: (featureKey: FeatureKey, recommendedPkg?: PackageTier) => void;
}

export const DiagnosticTestView: React.FC<DiagnosticTestViewProps> = ({
  isAuthenticated,
  state,
  onCompleteDiagnostic,
  onGenerateStudyPlanFromDiagnostic,
  onOpenAuth,
  onRequestUpgrade,
}) => {
  const [started, setStarted] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const diagnosticQuestions = useMemo(() => buildDiagnostic20(), []);

  if (!isAuthenticated || !state) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-3xl border border-[#B9D1EA] p-6 sm:p-9 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#FDF1D0] border border-[#E5B852] text-[#7A4E0B] text-[11px] font-extrabold">
              <Lock className="w-3.5 h-3.5" /> PREMIUM FEATURE (EDUVAI LITE+)
            </span>
            <h1 className="font-heading text-xl sm:text-2xl font-extrabold text-[#142B4A]">
              Diagnostic Test UTBK (20 Soal)
            </h1>
            <p className="text-sm text-[#334155] leading-relaxed">
              Evaluasi kemampuan dasar di seluruh kelompok subtes TPS dan Tes Literasi untuk
              menyusun Study Plan otomatis. Fitur ini tersedia mulai dari paket{' '}
              <strong>EDUVAI LITE</strong>.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className="px-5 py-2.5 rounded-xl bg-[#142B4A] hover:bg-[#1E3B63] text-white text-sm font-semibold cursor-pointer shadow-xs"
              >
                Daftar Akun Gratis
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
              alt="Diagnostic Test pemetaan kemampuan UTBK EDUVAI"
              aspectClass="aspect-[4/3]"
            />
          </div>
        </div>
      </div>
    );
  }

  const hasDiagnosticAccess = canAccessFeature(state.student.activePackage, 'diagnostic_test');

  if (!hasDiagnosticAccess) {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-2xl border border-[#B9D1EA] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm">
          <div className="flex items-start gap-4 flex-1">
            <div className="w-12 h-12 rounded-2xl bg-[#FDF1D0] border border-[#E5B852] text-[#9A6B12] flex items-center justify-center shrink-0">
              <Lock className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#FDF1D0] border border-[#E5B852] text-[#7A4E0B] text-[11px] font-extrabold">
                <Lock className="w-3 h-3" />
                <span>PREMIUM · LOCKED (AKUN {state.student.activePackage})</span>
              </div>
              <h1 className="font-heading text-xl sm:text-2xl font-extrabold text-[#142B4A]">
                Diagnostic Test 20 Soal & Pemetaan Kemampuan 7 Subtes
              </h1>
              <p className="text-xs sm:text-sm text-[#334155] max-w-2xl leading-relaxed">
                Pada akun <strong>Free Trial</strong>, kamu dapat mengakses Materi Gratis, Bank
                Soal Dasar, Try Out sesuai kuota gratis, AI Learning Assistant, dan Video Mentoring
                Rekaman. Diagnostic Test tersedia khusus mulai paket{' '}
                <strong className="text-[#1674C8]">EDUVAI LITE (Rp25.000/bulan)</strong>.
              </p>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => onRequestUpgrade('diagnostic_test', 'LITE')}
                  className="px-5 py-3 rounded-xl bg-[#1674C8] hover:bg-[#125FA4] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>Buka Akses Diagnostic</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <SafeIllustration
            src={TRYOUT_EXAM_FOCUS_URL}
            alt="Diagnostic Test UTBK EDUVAI"
            aspectClass="aspect-[4/3]"
            className="w-full md:w-56 shrink-0"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              title: 'Pemetaan 7 Subtes Resmi',
              desc: 'Mengukur baseline TPS (PU, PPU, PBM, PK) & Tes Literasi hanya dengan 20 soal terkalibrasi.',
            },
            {
              title: 'Analisis Kekuatan & Kelemahan',
              desc: 'Menentukan subtes prioritas yang paling berdampak pada kenaikan skor UTBK.',
            },
            {
              title: 'Study Plan Otomatis',
              desc: 'Langsung menghasilkan jadwal belajar mingguan personal berdasarkan hasil tes.',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="bg-[#DCEAF9]/75 rounded-2xl border border-[#9EC3EA] p-5 space-y-1.5 shadow-xs"
            >
              <div className="text-[10px] font-extrabold text-[#7A4E0B] uppercase">
                Tersedia di LITE / GROW / INTENSIVE
              </div>
              <h2 className="font-heading font-bold text-sm sm:text-base text-[#142B4A]">
                {item.title}
              </h2>
              <p className="text-xs text-[#334155] leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    let totalCorrect = 0;
    const breakdown = SUBTEST_SPECS.map((spec) => {
      const groupQs = diagnosticQuestions.filter((q) => q.subtestId === spec.id);
      let correct = 0;
      groupQs.forEach((q) => {
        if (answers[q.id] === q.correctAnswer) {
          correct += 1;
          totalCorrect += 1;
        }
      });
      const total = groupQs.length || 1;
      const accuracy = Math.round((correct / total) * 100);
      const estimatedScore = Math.round(510 + (accuracy / 100) * 265);
      return {
        subtestId: spec.id,
        subtest: spec.name,
        group: spec.group,
        correct,
        total,
        accuracy,
        estimatedScore,
        category: getAbilityCategory(accuracy),
      };
    });

    const sorted = [...breakdown].sort((a, b) => a.accuracy - b.accuracy);
    const baselineScore = Math.round(
      510 + (totalCorrect / Math.max(1, diagnosticQuestions.length)) * 270
    );

    const recommendations = [
      `Prioritas 1: Fokus pada ${sorted[0].subtest} (akurasi ${sorted[0].accuracy}% — kategori ${sorted[0].category}).`,
      `Prioritas 2: Tingkatkan latihan soal pada ${sorted[1].subtest} agar skor naik ke kategori Baik.`,
      `Pertahankan keunggulanmu pada ${sorted[sorted.length - 1].subtest} dengan latihan rutin mingguan.`,
    ];

    await onCompleteDiagnostic({
      completedAt: new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      totalQuestions: diagnosticQuestions.length,
      correctCount: totalCorrect,
      baselineScore,
      weakestSubtest: sorted[0].subtest,
      strongestSubtest: sorted[sorted.length - 1].subtest,
      reviewedResult: true,
      breakdown,
      recommendations,
    });
    setSubmitting(false);
    setStarted(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-2xl p-6 border border-[#C3D7ED] shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#DCEAF9] border border-[#9EC3EA] text-[#1674C8] flex items-center justify-center shrink-0">
            <Stethoscope className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-heading text-xl font-bold text-[#142B4A]">
                Diagnostic Test UTBK (20 Soal)
              </h1>
              <span className="px-2.5 py-0.5 rounded-md bg-[#DCEAF9] border border-[#9EC3EA] text-[#1674C8] text-[10px] font-extrabold">
                PREMIUM · AKTIF
              </span>
            </div>
            <p className="text-sm text-[#475569]">
              Mengukur kemampuan dasar seluruh 7 subtes TPS & Tes Literasi.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="px-3.5 py-2 rounded-xl bg-[#DCEAF9] border border-[#9EC3EA] text-xs font-semibold text-[#142B4A] font-mono-num">
            Akses {state.student.activePackage}: Unlimited
          </span>
          <button
            type="button"
            onClick={() => {
              setAnswers({});
              setStarted(true);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1674C8] hover:bg-[#125FA4] text-white text-sm font-semibold cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{state.diagnosticResult ? 'Ulangi Diagnostic (20 Soal)' : 'Mulai Tes (20 Soal)'}</span>
          </button>
        </div>
      </div>

      {started ? (
        <div className="bg-white rounded-2xl border border-[#C3D7ED] p-6 space-y-6 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#DCEAF9] pb-4">
            <h2 className="font-heading font-bold text-base text-[#142B4A]">
              20 Soal Diagnostik Kemampuan Dasar 7 Subtes
            </h2>
            <span className="text-xs font-mono-num font-semibold text-[#1674C8]">
              Terjawab {Object.keys(answers).length} / {diagnosticQuestions.length}
            </span>
          </div>

          <div className="space-y-6">
            {diagnosticQuestions.map((q, idx) => (
              <div
                key={q.id}
                className="p-5 rounded-2xl bg-[#DCEAF9]/75 border border-[#9EC3EA] space-y-3"
              >
                <div className="text-xs font-semibold text-[#1674C8]">
                  Soal {idx + 1} · {q.subtest}
                  {q.puSubgroup ? ` (${q.puSubgroup})` : ''}
                </div>
                <p className="text-sm font-medium text-[#142B4A]">
                  <MathText text={q.question} />
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt) => {
                    const checked = answers[q.id] === opt.label;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [q.id]: opt.label }))
                        }
                        className={`px-3.5 py-2.5 rounded-xl border text-left text-xs sm:text-sm transition-all cursor-pointer ${
                          checked
                            ? 'border-[#1674C8] bg-white text-[#142B4A] font-semibold shadow-xs'
                            : 'border-[#B9D1EA] bg-white/85 text-[#334155] hover:border-[#1674C8]'
                        }`}
                      >
                        <span className="font-bold mr-2">{opt.label}.</span>
                        <MathText text={opt.text} />
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setStarted(false)}
              className="px-5 py-2.5 rounded-xl border border-[#B9D1EA] text-sm font-semibold text-[#142B4A] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              className="px-6 py-2.5 rounded-xl bg-[#142B4A] hover:bg-[#1E3B63] text-white text-sm font-semibold cursor-pointer"
            >
              Selesai & Analisis 20 Soal →
            </button>
          </div>
        </div>
      ) : state.diagnosticResult ? (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 bg-white rounded-2xl border border-[#C3D7ED] p-6 space-y-5 shadow-sm">
              <div className="text-xs font-medium text-[#475569]">
                Terakhir dikerjakan: {state.diagnosticResult.completedAt} · Benar{' '}
                {state.diagnosticResult.correctCount}/{state.diagnosticResult.totalQuestions}
              </div>
              <div>
                <div className="text-sm text-[#475569]">Estimasi Skor Baseline UTBK</div>
                <div className="font-heading text-4xl font-extrabold text-[#142B4A] font-mono-num mt-1">
                  {state.diagnosticResult.baselineScore}
                </div>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-[#DCEAF9] text-sm">
                <div className="flex justify-between gap-2">
                  <span className="text-[#475569]">Kekuatan Utama:</span>
                  <span className="font-semibold text-emerald-700 text-right">
                    {state.diagnosticResult.strongestSubtest}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#475569]">Kelemahan / Prioritas:</span>
                  <span className="font-semibold text-[#1674C8] text-right">
                    {state.diagnosticResult.weakestSubtest}
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#DCEAF9] border border-[#9EC3EA] space-y-1.5">
                <div className="text-xs font-bold text-[#142B4A]">Rekomendasi Strategi:</div>
                <ul className="text-xs text-[#334155] space-y-1 list-disc pl-4">
                  {state.diagnosticResult.recommendations.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onGenerateStudyPlanFromDiagnostic(state.diagnosticResult!)}
                className="w-full py-3 rounded-xl bg-[#142B4A] hover:bg-[#1E3B63] text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Buat & Terapkan Study Plan Otomatis</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="lg:col-span-7 bg-white rounded-2xl border border-[#C3D7ED] p-6 space-y-4 shadow-sm">
              <h2 className="font-heading font-bold text-base text-[#142B4A]">
                Analisis Kemampuan 7 Subtes Resmi
              </h2>
              <div className="space-y-3.5">
                {state.diagnosticResult.breakdown.map((item) => (
                  <div key={item.subtestId} className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                      <span className="font-medium text-[#142B4A]">
                        {item.subtest}{' '}
                        <span className="text-[11px] text-[#475569]">({item.group})</span>
                      </span>
                      <span className="font-mono-num font-semibold text-[#142B4A]">
                        Skor {item.estimatedScore} · {item.accuracy}% ·{' '}
                        <span
                          className={
                            item.category === 'Sangat Baik' || item.category === 'Baik'
                              ? 'text-emerald-700'
                              : item.category === 'Cukup'
                              ? 'text-[#1674C8]'
                              : 'text-[#9A6B12]'
                          }
                        >
                          {item.category}
                        </span>
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#DCEAF9] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          item.category === 'Sangat Baik' || item.category === 'Baik'
                            ? 'bg-emerald-500'
                            : item.category === 'Cukup'
                            ? 'bg-[#1674C8]'
                            : 'bg-[#F2B84B]'
                        }`}
                        style={{ width: `${Math.max(8, item.accuracy)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 p-3 rounded-xl bg-[#DCEAF9] border border-[#9EC3EA] flex items-start gap-2 text-xs text-[#142B4A]">
                <Info className="w-4 h-4 text-[#1674C8] shrink-0 mt-0.5" />
                <span>
                  Catatan: Skor EDUVAI adalah estimasi internal untuk evaluasi belajar, bukan skala
                  nilai resmi SNPMB.
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <EmptyStatePanel
          imageSrc={TRYOUT_EXAM_FOCUS_URL}
          imageAlt="Ilustrasi Diagnostic Test UTBK EDUVAI"
          title="Kamu Belum Mengerjakan Diagnostic Test"
          description="Kerjakan 20 soal singkat lintas seluruh 7 subtes untuk mengetahui kekuatan, kelemahan, serta rekomendasi Study Plan otomatis."
          actionLabel="Mulai Diagnostic Test (20 Soal) →"
          onAction={() => {
            setAnswers({});
            setStarted(true);
          }}
          className="bg-white border-[#B9D1EA] shadow-sm"
        />
      )}
    </div>
  );
};

interface StudyPlanViewProps {
  isAuthenticated: boolean;
  state: EduvaiAppState | null;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onToggleTask: (taskId: string) => void;
  onAddTask: (task: Omit<StudyTask, 'id'>) => void;
  onDeleteTask: (taskId: string) => void;
}

const DAYS: StudyTask['day'][] = [
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
  'Minggu',
];

export const StudyPlanView: React.FC<StudyPlanViewProps> = ({
  isAuthenticated,
  state,
  onOpenAuth,
  onToggleTask,
  onAddTask,
  onDeleteTask,
}) => {
  const [selectedDay, setSelectedDay] = useState<'Semua' | StudyTask['day']>('Semua');
  const [newTitle, setNewTitle] = useState('');
  const [newDay, setNewDay] = useState<StudyTask['day']>('Jumat');
  const [newSubtest, setNewSubtest] = useState<SubtestName>('Penalaran Matematika');
  const [newTime, setNewTime] = useState('19.00 - 20.00');

  if (!isAuthenticated || !state) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-3xl border border-[#B9D1EA] p-6 sm:p-9 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#DCEAF9] border border-[#9EC3EA] text-[#142B4A] text-xs font-bold">
              <Calendar className="w-4 h-4 text-[#1674C8]" />
              <span>JADWAL BELAJAR PERSONAL</span>
            </div>
            <h1 className="font-heading text-xl sm:text-2xl font-extrabold text-[#142B4A]">
              Study Plan Mingguan
            </h1>
            <p className="text-sm text-[#334155] leading-relaxed">
              Masuk atau daftar gratis agar jadwal belajar mingguanmu tersimpan otomatis di
              database server per akun.
            </p>
            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="px-5 py-2.5 rounded-xl bg-[#142B4A] hover:bg-[#1E3B63] text-white text-sm font-semibold cursor-pointer shadow-xs"
            >
              Daftar Gratis
            </button>
          </div>
          <div className="md:col-span-5">
            <SafeIllustration
              src={EMPTY_STATE_STUDY_URL}
              alt="Ilustrasi jadwal Study Plan mingguan EDUVAI"
              aspectClass="aspect-[4/3]"
            />
          </div>
        </div>
      </div>
    );
  }

  const filteredTasks =
    selectedDay === 'Semua'
      ? state.studyTasks
      : state.studyTasks.filter((t) => t.day === selectedDay);

  const completedCount = state.studyTasks.filter((t) => t.completed).length;
  const pct =
    state.studyTasks.length > 0
      ? Math.round((completedCount / state.studyTasks.length) * 100)
      : 0;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddTask({
      day: newDay,
      timeSlot: newTime,
      title: newTitle.trim(),
      subtest: newSubtest,
      type: 'Latihan Soal',
      durationMinutes: 60,
      completed: false,
    });
    setNewTitle('');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-white rounded-2xl p-6 border border-[#C3D7ED] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#DCEAF9] border border-[#9EC3EA] text-[#1674C8] flex items-center justify-center shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-heading text-xl font-bold text-[#142B4A]">
                Study Plan Mingguan
              </h1>
              <p className="text-sm text-[#475569]">
                Jadwal belajar terstruktur menuju {state.student.targetMajor}.
              </p>
            </div>
          </div>
          <div className="text-left sm:text-right px-4 py-2 rounded-xl bg-[#DCEAF9] border border-[#9EC3EA]">
            <div className="text-[11px] font-semibold text-[#475569]">Penyelesaian Minggu Ini</div>
            <div className="font-heading text-xl font-extrabold text-[#1674C8] font-mono-num">
              {completedCount} / {state.studyTasks.length} ({pct}%)
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 bg-gradient-to-br from-[#142B4A] to-[#1D4070] text-white rounded-2xl p-6 flex items-center justify-between gap-4 shadow-sm">
          <div>
            <div className="text-xs text-slate-300">Target Skor Estimasi</div>
            <div className="font-heading text-2xl font-extrabold font-mono-num mt-0.5">
              &gt; {state.student.targetScore}
            </div>
            <div className="text-xs text-[#F2B84B] font-semibold mt-1">{state.student.targetPtn}</div>
          </div>
          <Target className="w-10 h-10 text-[#F2B84B] shrink-0" />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['Semua', ...DAYS] as const).map((day) => (
          <button
            key={day}
            type="button"
            onClick={() => setSelectedDay(day)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
              selectedDay === day
                ? 'bg-[#1674C8] border-[#1674C8] text-white shadow-xs'
                : 'bg-white border-[#C3D7ED] text-[#334155] hover:border-[#1674C8] hover:text-[#142B4A]'
            }`}
          >
            {day}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-white rounded-2xl border border-[#C3D7ED] p-6 space-y-3 shadow-sm">
          {filteredTasks.length === 0 ? (
            <EmptyStatePanel
              imageSrc={EMPTY_STATE_STUDY_URL}
              imageAlt="Ilustrasi agenda Study Plan kosong"
              title={`Belum Ada Agenda Hari ${selectedDay}`}
              description="Tambahkan target belajar di panel kanan atau buat jadwal otomatis dari hasil Diagnostic Test."
            />
          ) : (
            filteredTasks.map((task) => (
              <div
                key={task.id}
                className={`p-4 rounded-2xl border flex items-center justify-between gap-3 transition-colors ${
                  task.completed
                    ? 'bg-[#DCFCE7] border-[#86EFAC]'
                    : 'bg-[#DCEAF9] border-[#9EC3EA]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onToggleTask(task.id)}
                  className="flex items-start gap-3 text-left flex-1 cursor-pointer"
                >
                  {task.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-5 h-5 text-[#1674C8] shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="text-xs font-semibold text-[#475569] font-mono-num">
                      {task.day} · {task.timeSlot} · {task.subtest}
                    </div>
                    <div
                      className={`text-sm font-semibold mt-0.5 ${
                        task.completed ? 'line-through text-emerald-800/70' : 'text-[#142B4A]'
                      }`}
                    >
                      {task.title}
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteTask(task.id)}
                  className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                  aria-label="Hapus agenda"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        <form
          onSubmit={handleAdd}
          className="lg:col-span-4 bg-white rounded-2xl border border-[#C3D7ED] p-6 space-y-4 h-fit shadow-sm"
        >
          <h2 className="font-heading font-bold text-base text-[#142B4A]">
            Tambah Target Belajar
          </h2>
          <div>
            <label className="block text-xs font-semibold text-[#142B4A] mb-1">
              Materi / Aktivitas
            </label>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Contoh: Latihan 20 Soal PPU"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#B9D1EA] bg-[#F8FBFF] text-sm focus:outline-none focus:border-[#1674C8]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#142B4A] mb-1">Hari</label>
              <select
                value={newDay}
                onChange={(e) => setNewDay(e.target.value as StudyTask['day'])}
                className="w-full px-3 py-2.5 rounded-xl border border-[#B9D1EA] bg-[#F8FBFF] text-xs font-medium"
              >
                {DAYS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#142B4A] mb-1">Waktu</label>
              <input
                type="text"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#B9D1EA] bg-[#F8FBFF] text-xs font-mono-num"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#142B4A] mb-1">Subtes</label>
            <select
              value={newSubtest}
              onChange={(e) => setNewSubtest(e.target.value as SubtestName)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#B9D1EA] bg-[#F8FBFF] text-xs font-medium"
            >
              {SUBTESTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={!newTitle.trim()}
            className="w-full py-2.5 rounded-xl bg-[#1674C8] hover:bg-[#125FA4] disabled:opacity-50 text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah ke Jadwal</span>
          </button>
        </form>
      </div>
    </div>
  );
};
