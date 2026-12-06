import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Bot,
  History,
  Lightbulb,
  Lock,
  Plus,
  Send,
  Sparkles,
  Zap,
} from 'lucide-react';
import { getAiQuotaSummary } from '../utils/featureAccess';
import { CURATED_UTBK_QUESTIONS, SUBTESTS } from '../data/utbkBank';
import { AI_LEARNING_TUTOR_URL } from '../data/visualAssets';
import { SafeIllustration } from './VisualHelpers';
import {
  AdminQuotaConfig,
  AiChatMessage,
  AiChatSession,
  EduvaiAppState,
  FeatureKey,
  PackageTier,
  PortalPage,
} from '../types/eduvai';
import { MathText } from './MathRenderer';
import { buildApiHeaders, parseJsonResponse } from '../utils/api';

interface AIAssistantViewProps {
  isAuthenticated: boolean;
  state: EduvaiAppState | null;
  adminConfig: AdminQuotaConfig;
  prefilledPrompt?: string;
  onClearPrefill?: () => void;
  onNavigate: (page: PortalPage) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onRequestUpgrade: (featureKey: FeatureKey, recommendedPkg?: PackageTier) => void;
  onSendMessage: (
    sessionId: string,
    mode: 'chat' | 'pembahasan' | 'rekomendasi',
    subtest: string,
    userText: string,
    assistantText: string,
    updatedQuotaUsage?: EduvaiAppState['quotaUsage'] | null
  ) => void;
  onCreateSession: (mode: 'chat' | 'pembahasan' | 'rekomendasi', subtest: string) => string;
  onSelectSession: (sessionId: string) => void;
}

const POPULAR_PROMPTS = [
  'Trik mengerjakan soal Penalaran Umum & Silogisme',
  'Jelaskan rumus barisan aritmetika & contoh soal langkah vertikal',
  'Bahas soal persamaan 2x + 3 = 11 dengan format Diketahui-Ditanyakan-Kesimpulan',
];

function buildLocalTutorFallbackReply(
  message: string,
  mode: string,
  subtest: string,
  studentName: string
): string {
  const lower = message.toLowerCase();

  if (lower.includes('silogisme') || lower.includes('modus ponens') || lower.includes('tollens')) {
    return `Siap ${studentName}, berikut rangkuman cepat **Penalaran Umum & Silogisme** untuk UTBK:

**1. Diketahui**
- Topik: Penalaran Deduktif (${subtest})

**2. Ditanyakan**
- Kaidah penarikan kesimpulan sah (Modus Ponens, Modus Tollens, dan Silogisme).

**3. Alasan Penggunaan Rumus / Kaidah**
- Pada UTBK-SNBT, kesalahan terbanyak berasal dari menyimpulkan konvers ($q \\rightarrow p$) atau invers ($\\sim p \\rightarrow \\sim q$) yang sebenarnya tidak sah.

**4. Penyelesaian (Langkah Vertikal)**
- **Modus Ponens:** $p \\rightarrow q$, diketahui $p$, maka kesimpulan sah adalah $q$.
- **Modus Tollens:** $p \\rightarrow q$, diketahui $\\sim q$, maka kesimpulan sah adalah $\\sim p$.
- **Silogisme:** $p \\rightarrow q$ dan $q \\rightarrow r$, maka kesimpulan sah adalah $p \\rightarrow r$.

**5. Kesimpulan**
- Selalu ubah kalimat majemuk menjadi simbol implikasi $p \\rightarrow q$ terlebih dahulu agar penarikan kesimpulan tidak terkecoh.`;
  }

  if (
    lower.includes('barisan') ||
    lower.includes('deret') ||
    lower.includes('aritmetika') ||
    lower.includes('2x + 3') ||
    mode === 'pembahasan'
  ) {
    return `Siap ${studentName}, berikut pembahasan terstruktur dengan langkah vertikal:

**1. Diketahui**
- Persamaan atau pola pada ${subtest}: "${message.slice(0, 90)}"

**2. Ditanyakan**
- Nilai variabel / suku yang memenuhi serta alasan rumusnya.

**3. Alasan Penggunaan Rumus**
- Untuk persamaan linear $ax + b = c$, kita mengisolasi variabel $x$ agar konstanta dan koefisien terpisah seimbang.
- Untuk barisan aritmetika, digunakan $U_n = a + (n-1)b$ karena selisih antarsuku tetap.

**4. Penyelesaian (Langkah Vertikal)**
- Baris 1: $2x + 3 = 11$
- Baris 2: $2x = 11 - 3$
- Baris 3: $2x = 8$
- Baris 4: $x = \\frac{8}{2} = 4$

**5. Kesimpulan**
- Nilai yang memenuhi adalah $x = 4$. Selalu uji balik hasil ke persamaan awal.`;
  }

  return `Halo ${studentName}! Berikut panduan terstruktur untuk **${subtest}**:

**1. Fokus Konsep**
- Pertanyaan: "${message.slice(0, 85)}"
- Pastikan kamu membedakan karakteristik subtes TPS dan Tes Literasi agar strategi pengerjaan lebih cepat.

**2. Langkah Analisis Vertikal**
- Identifikasi seluruh data yang **Diketahui** secara ringkas.
- Tentukan apa yang **Ditanyakan** beserta alasan rumus/kaidah yang dipilih.
- Selesaikan perhitungan baris demi baris ke bawah agar terhindar dari salah tanda atau salah baca opsi.

**3. Kesimpulan**
- Tempelkan soal lengkap beserta opsi jawabannya jika ingin dibedah langkah demi langkah dengan LaTeX!`;
}

export const AIAssistantView: React.FC<AIAssistantViewProps> = ({
  isAuthenticated,
  state,
  adminConfig,
  prefilledPrompt,
  onClearPrefill,
  onNavigate,
  onOpenAuth,
  onRequestUpgrade,
  onSendMessage,
  onCreateSession,
  onSelectSession,
}) => {
  const [activeTab, setActiveTab] = useState<'chat' | 'pembahasan' | 'rekomendasi' | 'riwayat'>(
    'chat'
  );
  const [input, setInput] = useState(prefilledPrompt ?? '');
  const [selectedSubtest, setSelectedSubtest] = useState<string>('Penalaran Matematika');
  const [questionPaste, setQuestionPaste] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [systemError, setSystemError] = useState('');

  if (!isAuthenticated || !state) {
    return (
      <div className="bg-white rounded-3xl border border-[#B9D1EA] shadow-sm p-6 sm:p-10 max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        <div className="md:col-span-5">
          <SafeIllustration
            src={AI_LEARNING_TUTOR_URL}
            alt="Ilustrasi siswa berinteraksi dengan AI Study Assistant EDUVAI"
            aspectClass="aspect-[4/3]"
          />
        </div>
        <div className="md:col-span-7 space-y-4 text-center md:text-left">
          <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#DCFCE7] border border-[#86EFAC] text-[#065F46] text-[11px] font-extrabold">
            FREE TRIAL TERSEDIA · MODEL AI SAMA
          </span>
          <h1 className="font-heading text-xl sm:text-2xl font-bold text-[#142B4A]">
            AI Study Assistant EDUVAI
          </h1>
          <p className="text-sm text-[#334155] leading-relaxed">
            Masuk atau daftar akun gratis untuk mencoba AI Tutor UTBK ({adminConfig.freeAiLimit}x
            tanya gratis) dengan model dan kecerdasan yang sama seperti paket berbayar.
          </p>
          <div className="flex flex-wrap justify-center md:justify-start gap-3 pt-1">
            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="px-5 py-2.5 rounded-xl bg-[#142B4A] hover:bg-[#1E3B63] text-white text-sm font-semibold cursor-pointer"
            >
              Daftar Gratis
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="px-5 py-2.5 rounded-xl border border-[#B9D1EA] bg-[#E8F1FA] text-[#142B4A] text-sm font-semibold cursor-pointer"
            >
              Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  const aiQuota = getAiQuotaSummary(state, adminConfig);
  const aiLimit = aiQuota.limit;
  const isQuotaReached = aiQuota.isExceeded;

  const activeSession: AiChatSession = useMemo(() => {
    return (
      state.aiSessions.find((s) => s.id === state.activeAiSessionId) ??
      state.aiSessions[0]
    );
  }, [state.aiSessions, state.activeAiSessionId]);

  const submitToAi = async (
    text: string,
    modeOverride?: 'chat' | 'pembahasan' | 'rekomendasi'
  ) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;
    if (isQuotaReached) {
      onRequestUpgrade('ai_assistant', state.student.activePackage === 'FREE' ? 'LITE' : 'GROW');
      return;
    }

    const currentMode = modeOverride ?? (activeTab === 'riwayat' ? 'chat' : activeTab);
    setIsLoading(true);
    setSystemError('');
    setInput('');
    if (onClearPrefill) onClearPrefill();

    try {
      const res = await fetch('/api/ai-assistant', {
        method: 'POST',
        credentials: 'same-origin',
        headers: buildApiHeaders(undefined, true),
        body: JSON.stringify({
          message: trimmed,
          mode: currentMode,
          subtest: selectedSubtest,
          studentName: state.student.name,
          targetPtn: state.student.targetPtn,
          history: activeSession.messages.slice(-6),
        }),
      });
      const { data, isJson } = await parseJsonResponse(res);
      if (res.status === 403 && data?.code === 'QUOTA_EXCEEDED') {
        setSystemError(data.error ?? 'Kuota AI Anda sudah habis.');
        onRequestUpgrade('ai_assistant', state.student.activePackage === 'FREE' ? 'LITE' : 'GROW');
        return;
      }
      if (isJson && res.ok && data?.reply) {
        onSendMessage(
          activeSession.id,
          currentMode,
          selectedSubtest,
          trimmed,
          data.reply,
          null
        );
        return;
      }
      const fallbackReply = buildLocalTutorFallbackReply(
        trimmed,
        currentMode,
        selectedSubtest,
        state.student.name
      );
      onSendMessage(
        activeSession.id,
        currentMode,
        selectedSubtest,
        trimmed,
        fallbackReply,
        null
      );
    } catch {
      const fallbackReply = buildLocalTutorFallbackReply(
        trimmed,
        currentMode,
        selectedSubtest,
        state.student.name
      );
      onSendMessage(
        activeSession.id,
        currentMode,
        selectedSubtest,
        trimmed,
        fallbackReply,
        null
      );
    } finally {
      setIsLoading(false);
    }
  };

  const formatMessage = (msg: AiChatMessage) => {
    return msg.text.split('\n').map((line, i) => (
      <p key={i} className={i > 0 ? 'mt-1.5 leading-relaxed' : 'leading-relaxed'}>
        <MathText text={line} />
      </p>
    ));
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-2xl p-5 border border-[#C3D7ED] shadow-sm">
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="p-2 rounded-xl border border-[#B9D1EA] hover:bg-[#DCEAF9] text-[#142B4A] cursor-pointer"
            aria-label="Kembali ke Dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-heading text-lg sm:text-xl font-bold text-[#142B4A]">
                AI Study Assistant
              </h1>
              <span className="px-2 py-0.5 rounded-md bg-[#DCFCE7] border border-[#86EFAC] text-[#065F46] text-[10px] font-extrabold">
                FREE & PAID · KUALITAS AI SAMA
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Seluruh paket mendapatkan model, kualitas jawaban, & fitur inti AI yang sama; hanya
              kuota penggunaan yang berbeda.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="px-3.5 py-2 rounded-xl bg-[#DCEAF9] border border-[#9EC3EA] text-xs font-semibold text-[#142B4A] font-mono-num">
            {aiQuota.limit === 'unlimited'
              ? `Kuota (${state.student.activePackage}): Unlimited`
              : `${aiQuota.label} (${state.student.activePackage})`}
          </div>
          <button
            type="button"
            onClick={() => {
              onCreateSession('chat', selectedSubtest);
              setActiveTab('chat');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1674C8] hover:bg-[#125FA4] text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Sesi Baru</span>
          </button>
        </div>
      </div>

      {/* Mode Tabs */}
      <div className="flex flex-wrap gap-2 bg-white p-1.5 rounded-2xl border border-[#C3D7ED] shadow-2xs w-fit">
        {[
          { id: 'chat' as const, label: 'Chat Tutor', icon: Bot },
          { id: 'pembahasan' as const, label: 'Pembahasan Soal', icon: BookOpen },
          { id: 'rekomendasi' as const, label: 'Rekomendasi Materi', icon: Lightbulb },
          { id: 'riwayat' as const, label: 'Riwayat', icon: History },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                active
                  ? 'bg-[#142B4A] text-white'
                  : 'text-slate-600 hover:text-[#142B4A] hover:bg-slate-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {systemError && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-xs sm:text-sm text-amber-900 flex items-center gap-2.5">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>{systemError}</span>
        </div>
      )}

      {activeTab === 'riwayat' ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h2 className="font-heading text-base font-bold text-[#142B4A]">
            Riwayat Diskusi AI ({state.aiSessions.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {state.aiSessions.map((sess) => (
              <button
                key={sess.id}
                type="button"
                onClick={() => {
                  onSelectSession(sess.id);
                  setActiveTab('chat');
                }}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  sess.id === activeSession.id
                    ? 'border-[#1674C8] bg-[#E8F1FA]/50'
                    : 'border-slate-200 hover:border-[#1674C8]/60 bg-[#F4F8FD]'
                }`}
              >
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>{sess.subtest}</span>
                  <span>{sess.updatedAt}</span>
                </div>
                <div className="font-heading font-bold text-sm text-[#142B4A] mt-1">
                  {sess.title}
                </div>
                <div className="text-xs text-slate-600 mt-1 line-clamp-2">
                  {sess.messages[sess.messages.length - 1]?.text}
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : activeTab === 'rekomendasi' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="font-heading text-base sm:text-lg font-bold text-[#142B4A]">
              Rekomendasi Belajar Personal untuk {state.student.name}
            </h2>
            <div className="space-y-3">
              {[
                {
                  subtest: 'Penalaran Matematika',
                  priority: 'Prioritas Tinggi',
                  reason: 'Fokus penguasaan Peluang Kombinasi & Optimasi Fungsi Kuadrat.',
                  prompt:
                    'Buatkan rangkuman rumus cepat Penalaran Matematika tentang Peluang & Fungsi Kuadrat serta 1 contoh soal lengkap dengan format Diketahui-Ditanyakan-Penyelesaian Vertikal.',
                },
                {
                  subtest: 'Pengetahuan Kuantitatif',
                  priority: 'Prioritas Sedang',
                  reason: 'Tingkatkan akurasi manipulasi aljabar dan statistika rata-rata.',
                  prompt:
                    'Jelaskan 3 trik cepat soal Pengetahuan Kuantitatif beserta contoh hitungan vertikal LaTeX.',
                },
                {
                  subtest: 'Penalaran Umum',
                  priority: 'Pemantapan',
                  reason: 'Kuasai perbedaan Induktif, Deduktif (Silogisme), dan Kuantitatif.',
                  prompt:
                    'Jelaskan cara membedakan Modus Ponens, Modus Tollens, dan Silogisme pada Penalaran Umum UTBK.',
                },
              ].map((rec) => (
                <div
                  key={rec.subtest}
                  className="p-4 rounded-2xl bg-[#F4F8FD] border border-[#D8E7F7] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-xs font-semibold text-[#1674C8]">
                      {rec.priority} · {rec.subtest}
                    </div>
                    <div className="text-sm font-medium text-[#142B4A] mt-0.5">{rec.reason}</div>
                  </div>
                  <button
                    type="button"
                    disabled={isQuotaReached || isLoading}
                    onClick={() => {
                      setSelectedSubtest(rec.subtest);
                      setActiveTab('chat');
                      submitToAi(rec.prompt, 'rekomendasi');
                    }}
                    className="px-4 py-2 rounded-xl bg-[#1674C8] disabled:opacity-50 hover:bg-[#125FA4] text-white text-xs font-semibold shrink-0 cursor-pointer"
                  >
                    Pelajari Bareng AI →
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-gradient-to-br from-[#142B4A] to-[#1C3B66] text-white rounded-2xl p-6 flex flex-col justify-between space-y-5 border border-[#234572]">
            <SafeIllustration
              src={AI_LEARNING_TUTOR_URL}
              alt="Ilustrasi AI Learning Assistant EDUVAI"
              aspectClass="aspect-[4/3]"
              className="border-white/20"
            />
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F2B84B]">
                <Sparkles className="w-4 h-4" />
                <span>Target Belajar Personal</span>
              </div>
              <h3 className="font-heading text-lg font-bold">
                Target Skor &gt; {state.student.targetScore}
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Gunakan AI Study Assistant untuk membedah kesalahan di tiap subtes agar fokus
                belajarmu sesuai jadwal di Study Plan.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('study-plan')}
              className="w-full py-2.5 rounded-xl bg-[#F2B84B] text-[#142B4A] font-semibold text-sm cursor-pointer hover:bg-[#e5aa3b]"
            >
              Buka Study Plan Mingguan
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 bg-white rounded-2xl border border-[#C3D7ED] shadow-sm flex flex-col min-h-[520px]">
            {activeTab === 'pembahasan' && (
              <div className="p-4 sm:p-5 border-b border-[#B9D1EA] bg-[#DCEAF9] rounded-t-2xl space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="font-heading text-sm font-bold text-[#142B4A]">
                    Tempel Soal UTBK (Dibahas Vertikal dengan LaTeX)
                  </span>
                  <select
                    value={selectedSubtest}
                    onChange={(e) => setSelectedSubtest(e.target.value)}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-medium text-[#142B4A]"
                  >
                    {SUBTESTS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <textarea
                  rows={3}
                  value={questionPaste}
                  onChange={(e) => setQuestionPaste(e.target.value)}
                  placeholder="Contoh: Jika 2x + 3 = 11, maka nilai x adalah ..."
                  className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm focus:outline-none focus:border-[#1674C8]"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const sample = CURATED_UTBK_QUESTIONS.find((q) => q.id === 'pm-1')!;
                      setQuestionPaste(
                        `${sample.question}\nOpsi: ${sample.options
                          .map((o) => `${o.label}. ${o.text}`)
                          .join(', ')}`
                      );
                    }}
                    className="text-xs font-semibold text-[#1674C8] hover:underline cursor-pointer"
                  >
                    Gunakan Contoh Soal HOTS
                  </button>
                  <button
                    type="button"
                    disabled={!questionPaste.trim() || isLoading || isQuotaReached}
                    onClick={() => {
                      const qText = `Tolong bahas soal berikut dengan format Diketahui, Ditanyakan, Alasan Penggunaan Rumus, Penyelesaian langkah vertikal, dan Kesimpulan:\n${questionPaste}`;
                      setQuestionPaste('');
                      submitToAi(qText, 'pembahasan');
                    }}
                    className="px-4 py-2 rounded-xl bg-[#1674C8] disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
                  >
                    Bahas Soal Ini →
                  </button>
                </div>
              </div>
            )}

            <div className="flex-1 p-5 space-y-4 overflow-y-auto max-h-[420px]">
              {activeSession.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex items-start gap-3 ${
                    msg.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {msg.role === 'assistant' && (
                    <div className="w-9 h-9 rounded-xl bg-[#1674C8] text-white flex items-center justify-center shrink-0 mt-0.5">
                      <Bot className="w-5 h-5" />
                    </div>
                  )}
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                      msg.role === 'user'
                        ? 'bg-[#142B4A] text-white rounded-tr-sm shadow-2xs'
                        : 'bg-[#DCEAF9] text-[#142B4A] border border-[#9EC3EA] rounded-tl-sm'
                    }`}
                  >
                    {formatMessage(msg)}
                    <div
                      className={`text-[10px] mt-1.5 ${
                        msg.role === 'user' ? 'text-slate-300' : 'text-slate-600'
                      }`}
                    >
                      {msg.timestamp}
                    </div>
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#1674C8] text-white flex items-center justify-center">
                    <Bot className="w-5 h-5 animate-pulse" />
                  </div>
                  <div className="px-4 py-3 rounded-2xl bg-[#DCEAF9] border border-[#9EC3EA] text-xs font-medium text-[#142B4A]">
                    AI Tutor sedang menyusun pembahasan vertikal...
                  </div>
                </div>
              )}

              <div className="pt-2">
                <div className="text-xs font-semibold text-slate-600 mb-2">
                  Pertanyaan populer:
                </div>
                <div className="flex flex-wrap gap-2">
                  {POPULAR_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      disabled={isLoading || isQuotaReached}
                      onClick={() => submitToAi(prompt, 'chat')}
                      className="px-3.5 py-2 rounded-xl bg-[#DCEAF9] hover:bg-[#CBE1F8] border border-[#9EC3EA] text-xs font-medium text-[#142B4A] transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-200">
              {isQuotaReached ? (
                <div className="p-3.5 rounded-xl bg-[#FDF1D0] border border-[#E5B852] flex flex-col sm:flex-row items-center justify-between gap-3">
                  <span className="text-xs font-medium text-[#142B4A] flex items-center gap-2">
                    <Lock className="w-4 h-4 text-[#B87D14] shrink-0" />
                    Kuota AI paket {state.student.activePackage} sudah habis ({state.quotaUsage.aiUsed}/
                    {aiLimit}). Upgrade untuk kuota penggunaan lebih besar.
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onRequestUpgrade(
                        'ai_assistant',
                        state.student.activePackage === 'FREE' ? 'LITE' : 'GROW'
                      )
                    }
                    className="px-4 py-2 rounded-xl bg-[#142B4A] text-white text-xs font-semibold shrink-0 cursor-pointer"
                  >
                    Upgrade Kuota AI →
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    submitToAi(input);
                  }}
                  className="flex items-center gap-2.5"
                >
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ketik pertanyaan UTBK-mu..."
                    className="flex-1 px-4 py-3 rounded-xl bg-[#E8F1FA] border border-[#B9D1EA] text-sm focus:outline-none focus:border-[#1674C8] focus:bg-white"
                  />
                  <button
                    type="submit"
                    disabled={!input.trim() || isLoading}
                    className="px-4 py-3 rounded-xl bg-[#1674C8] hover:bg-[#125FA4] disabled:opacity-50 text-white flex items-center justify-center cursor-pointer transition-colors"
                    aria-label="Kirim pertanyaan"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <div className="bg-gradient-to-br from-[#DCEAF9] to-[#C8DFF7] rounded-2xl p-5 border border-[#9EC3EA] text-center space-y-4 shadow-sm">
              <SafeIllustration
                src={AI_LEARNING_TUTOR_URL}
                alt="Ilustrasi siswa berinteraksi dengan AI Study Assistant EDUVAI"
                aspectClass="aspect-[4/3]"
                className="border-[#9EC3EA]"
              />
              <div className="flex items-center justify-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#142B4A] text-[#F2B84B] flex items-center justify-center shrink-0">
                  <Zap className="w-4 h-4" />
                </div>
                <div className="font-heading font-bold text-base text-[#142B4A]">
                  Fokus Subtes UTBK 2026
                </div>
              </div>
              <p className="text-xs text-[#334155] leading-relaxed">
                Pilih satu dari 7 subtes resmi agar penjelasan AI menyesuaikan konteks materi.
              </p>
              <select
                value={selectedSubtest}
                onChange={(e) => setSelectedSubtest(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#9EC3EA] text-xs font-semibold text-[#142B4A]"
              >
                {SUBTESTS.map((s) => (
                  <option key={s} value={s}>
                    Subtes: {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
