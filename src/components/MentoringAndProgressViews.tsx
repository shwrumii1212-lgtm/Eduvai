import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Info,
  LineChart,
  Lock,
  PlayCircle,
  Star,
  Target,
  TrendingUp,
  Users,
  Video,
  X,
} from 'lucide-react';
import { getPackagePlans, MENTORS } from '../data/eduvaiData';
import { getAbilityCategory, SUBTEST_SPECS } from '../data/utbkBank';
import {
  EduvaiAppState,
  FeatureKey,
  MentoringBooking,
  PackageTier,
  PortalPage,
} from '../types/eduvai';
import { canAccessFeature } from '../utils/featureAccess';
import {
  DASHBOARD_ACHIEVEMENT_URL,
  LANDING_STUDY_URL,
  MENTORING_LIVE_CLASS_URL,
} from '../data/visualAssets';
import { SafeIllustration } from './VisualHelpers';

interface MentoringViewProps {
  isAuthenticated: boolean;
  state: EduvaiAppState | null;
  onBookMentoring: (booking: Omit<MentoringBooking, 'id' | 'status'>) => Promise<boolean>;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onNavigate: (page: PortalPage) => void;
  onRequestUpgrade: (featureKey: FeatureKey, recommendedPkg?: PackageTier) => void;
}

const RECORDED_MENTORING_LIBRARY = [
  {
    id: 'rec-ment-1',
    title: 'Strategi Pemetaan 7 Subtes UTBK-SNBT 2026 & Manajemen Waktu 195 Menit',
    mentorName: 'Kak Rafi Pratama',
    mentorCampus: 'Kedokteran UI · Skor 776',
    duration: '35 Menit',
    takeaways: [
      'Alokasi waktu ideal tiap subtes (PU 30m, PPU 15m, PBM 25m, PK 20m, Lit. Indo 43m, Lit. Ing 20m, PM 42m).',
      'Teknik menandai soal sulit (Ragu-ragu) agar tidak kehabisan waktu di 20 soal terakhir.',
    ],
  },
  {
    id: 'rec-ment-2',
    title: 'Bedah Pola Soal HOTS Penalaran Matematika & Fungsi Kuadrat',
    mentorName: 'Kak Nadia Larasati',
    mentorCampus: 'Alumni STEI-K ITB · Skor 784',
    duration: '42 Menit',
    takeaways: [
      'Menyusun model matematika vertikal: Diketahui → Ditanyakan → Rumus → Langkah Vertikal.',
      'Kesalahan paling sering siswa saat membaca soal peluang bersyarat & kombinatorika.',
    ],
  },
];

export const MentoringView: React.FC<MentoringViewProps> = ({
  isAuthenticated,
  state,
  onBookMentoring,
  onOpenAuth,
  onRequestUpgrade,
}) => {
  const [sessionType, setSessionType] = useState<
    'Video Rekaman' | 'Group Mentoring Zoom' | 'Personal Mentoring Zoom'
  >('Video Rekaman');
  const [selectedMentorIdx, setSelectedMentorIdx] = useState(0);
  const [selectedSlot, setSelectedSlot] = useState(MENTORS[0].slots[0]);
  const [topic, setTopic] = useState('');
  const [bookedFeedback, setBookedFeedback] = useState('');
  const [playingVideo, setPlayingVideo] = useState<(typeof RECORDED_MENTORING_LIBRARY)[0] | null>(
    null
  );

  const plans = getPackagePlans();
  const activePkg = state?.student.activePackage ?? 'FREE';
  const activePlan = plans.find((p) => p.id === activePkg) ?? plans[0];

  const groupRemaining = Math.max(
    0,
    activePlan.quotas.groupMentoringZoomMonthly - (state?.quotaUsage.groupMentoringUsed ?? 0)
  );
  const personalRemaining = Math.max(
    0,
    activePlan.quotas.personalMentoringZoomMonthly -
      (state?.quotaUsage.personalMentoringUsed ?? 0)
  );

  const hasRecordedAccess = activePlan.quotas.recordedMentoringAccess;

  const isTypeLocked =
    sessionType === 'Video Rekaman'
      ? !hasRecordedAccess
      : sessionType === 'Group Mentoring Zoom'
      ? activePlan.quotas.groupMentoringZoomMonthly === 0
      : sessionType === 'Personal Mentoring Zoom'
      ? activePlan.quotas.personalMentoringZoomMonthly === 0
      : false;

  const isQuotaFull =
    sessionType === 'Group Mentoring Zoom'
      ? groupRemaining === 0 && activePlan.quotas.groupMentoringZoomMonthly > 0
      : sessionType === 'Personal Mentoring Zoom'
      ? personalRemaining === 0 && activePlan.quotas.personalMentoringZoomMonthly > 0
      : false;

  const mentor = MENTORS[selectedMentorIdx];

  const handleBookZoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated || !state) {
      onOpenAuth('register');
      return;
    }
    if (sessionType === 'Video Rekaman' || isTypeLocked || isQuotaFull || !topic.trim()) return;

    const [datePart, timePart] = selectedSlot.split(', ');
    const ok = await onBookMentoring({
      type: sessionType,
      mentorName: mentor.name,
      mentorCampus: mentor.campus,
      dateLabel: datePart,
      timeLabel: `${timePart} WIB`,
      topic: topic.trim(),
    });
    if (!ok) {
      onRequestUpgrade(
        sessionType === 'Personal Mentoring Zoom'
          ? 'personal_mentoring_zoom'
          : 'group_mentoring_zoom',
        sessionType === 'Personal Mentoring Zoom' ? 'INTENSIVE' : 'GROW'
      );
      return;
    }
    setTopic('');
    setBookedFeedback(
      `Berhasil menjadwalkan ${sessionType} dengan ${mentor.name} pada ${selectedSlot}!`
    );
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#DCEAF9] rounded-2xl border border-[#9EC3EA] p-6 flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-sm">
        <div className="flex items-center gap-4 flex-1">
          <div className="w-12 h-12 rounded-2xl bg-white border border-[#9EC3EA] text-[#1674C8] flex items-center justify-center shrink-0 shadow-2xs">
            <Users className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <div>
              <h1 className="font-heading text-xl font-extrabold text-[#142B4A]">
                Intensive Mentoring UTBK
              </h1>
              <p className="text-xs sm:text-sm text-[#334155] mt-0.5">
                Video Rekaman mentoring tersedia mulai paket LITE. Group & Personal Mentoring via
                Zoom tersedia pada paket GROW & INTENSIVE.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono-num">
              <div className="px-3 py-1.5 rounded-xl bg-white border border-[#9EC3EA]">
                <span className="text-[#475569]">Group Zoom:</span>{' '}
                <strong className="text-[#142B4A]">
                  {groupRemaining}/{activePlan.quotas.groupMentoringZoomMonthly}
                </strong>
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-white border border-[#9EC3EA]">
                <span className="text-[#475569]">Personal Zoom:</span>{' '}
                <strong className="text-[#142B4A]">
                  {personalRemaining}/{activePlan.quotas.personalMentoringZoomMonthly}
                </strong>
              </div>
            </div>
          </div>
        </div>

        <SafeIllustration
          src={MENTORING_LIVE_CLASS_URL}
          alt="Sesi mentoring interaktif bersama mentor alumni PTN"
          aspectClass="aspect-[16/9]"
          className="w-full md:w-56 shrink-0 border-[#9EC3EA]"
        />
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          {
            id: 'Video Rekaman' as const,
            title: 'Video Rekaman Mentoring',
            sub: 'Tersedia di Paket LITE, GROW & INTENSIVE',
            badge: 'PREMIUM' as const,
            locked: !hasRecordedAccess,
          },
          {
            id: 'Group Mentoring Zoom' as const,
            title: 'Group Mentoring Zoom',
            sub: 'Tersedia di Paket GROW (1x) & INTENSIVE (2x)',
            badge: 'PREMIUM' as const,
            locked: activePlan.quotas.groupMentoringZoomMonthly === 0,
          },
          {
            id: 'Personal Mentoring Zoom' as const,
            title: 'Personal Mentoring 1-on-1 Zoom',
            sub: 'Khusus Paket INTENSIVE (1x/bulan)',
            badge: 'PREMIUM' as const,
            locked: activePlan.quotas.personalMentoringZoomMonthly === 0,
          },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setSessionType(tab.id);
              setBookedFeedback('');
            }}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer shadow-xs ${
              sessionType === tab.id
                ? 'bg-[#142B4A] text-white border-[#142B4A] shadow-sm'
                : 'bg-white text-[#142B4A] border-[#C3D7ED] hover:border-[#1674C8]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold border bg-[#FDF1D0] border-[#E5B852] text-[#7A4E0B]">
                {tab.badge}
              </span>
              {tab.locked && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-800 text-[#F2B84B] text-[10px] font-bold">
                  <Lock className="w-2.5 h-2.5" />
                  LOCKED
                </span>
              )}
            </div>
            <div className="font-heading font-bold text-sm">{tab.title}</div>
            <div
              className={`text-xs mt-1 ${
                sessionType === tab.id ? 'text-[#BAE0FF]' : 'text-[#475569]'
              }`}
            >
              {tab.sub}
            </div>
          </button>
        ))}
      </div>

      {sessionType === 'Video Rekaman' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {RECORDED_MENTORING_LIBRARY.map((vid) => (
            <div
              key={vid.id}
              className={`bg-white rounded-2xl border p-6 flex flex-col justify-between gap-4 shadow-sm ${
                hasRecordedAccess ? 'border-[#C3D7ED]' : 'border-[#E5B852]'
              }`}
            >
              <div className="space-y-3.5">
                <SafeIllustration
                  src={vid.id === 'rec-ment-1' ? LANDING_STUDY_URL : MENTORING_LIVE_CLASS_URL}
                  alt={vid.title}
                  aspectClass="aspect-[16/9]"
                  className="border-[#B9D1EA]"
                />
                <div className="flex items-center justify-between text-xs">
                  <span className="px-2.5 py-1 rounded-lg bg-[#FDF1D0] border border-[#E5B852] text-[#7A4E0B] font-bold">
                    VIDEO REKAMAN · PREMIUM
                  </span>
                  <span className="font-mono-num font-semibold text-[#475569]">{vid.duration}</span>
                </div>
                <h2 className="font-heading font-bold text-base text-[#142B4A]">{vid.title}</h2>
                <div className="text-xs font-semibold text-[#1674C8]">
                  {vid.mentorName} · {vid.mentorCampus}
                </div>
                <ul className="space-y-1.5 text-xs text-[#334155]">
                  {vid.takeaways.map((t) => (
                    <li key={t} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (!isAuthenticated) {
                    onOpenAuth('register');
                    return;
                  }
                  if (!hasRecordedAccess) {
                    onRequestUpgrade('recorded_mentoring', 'LITE');
                    return;
                  }
                  setPlayingVideo(vid);
                }}
                className={`w-full py-2.5 rounded-xl text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer ${
                  !hasRecordedAccess
                    ? 'bg-[#142B4A] hover:bg-[#1E3B63]'
                    : 'bg-[#1674C8] hover:bg-[#125FA4]'
                }`}
              >
                {!hasRecordedAccess ? (
                  <>
                    <Lock className="w-3.5 h-3.5 text-[#F2B84B]" />
                    <span>Unlock</span>
                  </>
                ) : (
                  <>
                    <PlayCircle className="w-4 h-4" />
                    <span>Tonton Video Rekaman</span>
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-heading font-bold text-base text-[#142B4A]">
              Pilih Mentor PTN Top untuk Sesi Zoom
            </h2>
            {MENTORS.map((m, idx) => (
              <button
                key={m.name}
                type="button"
                onClick={() => {
                  setSelectedMentorIdx(idx);
                  setSelectedSlot(m.slots[0]);
                }}
                className={`w-full p-5 rounded-2xl border text-left transition-all cursor-pointer shadow-xs ${
                  selectedMentorIdx === idx
                    ? 'bg-[#DCEAF9] border-[#1674C8] shadow-sm'
                    : 'bg-white border-[#C3D7ED] hover:border-[#1674C8]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-heading font-bold text-base text-[#142B4A]">{m.name}</div>
                    <div className="text-xs text-[#1674C8] font-medium">{m.campus}</div>
                  </div>
                  <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#C3D7ED] text-xs font-bold text-[#142B4A]">
                    <Star className="w-3.5 h-3.5 text-[#F2B84B] fill-[#F2B84B]" />
                    <span>{m.rating}</span>
                  </div>
                </div>
                <div className="text-xs text-[#475569] mt-2">Fokus: {m.specialty}</div>
              </button>
            ))}
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#C3D7ED] p-6 space-y-4 h-fit shadow-sm">
            <h2 className="font-heading font-bold text-base text-[#142B4A]">
              Booking {sessionType}
            </h2>

            {!isAuthenticated || isTypeLocked || isQuotaFull ? (
              <div className="p-4 rounded-2xl bg-[#FDF1D0] border border-[#E5B852] space-y-3 text-xs text-[#142B4A]">
                <div className="flex items-start gap-2 font-semibold">
                  <Lock className="w-4 h-4 text-[#9A6B12] shrink-0 mt-0.5" />
                  <span>
                    {!isAuthenticated
                      ? 'Login atau daftar akun terlebih dahulu untuk menjadwalkan sesi Zoom.'
                      : isTypeLocked
                      ? `${sessionType} memerlukan paket ${
                          sessionType === 'Personal Mentoring Zoom'
                            ? 'EDUVAI INTENSIVE'
                            : 'EDUVAI GROW atau INTENSIVE'
                        }.`
                      : `Kuota ${sessionType} bulan ini telah terpakai habis.`}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      !isAuthenticated
                        ? onOpenAuth('register')
                        : onRequestUpgrade(
                            sessionType === 'Personal Mentoring Zoom'
                              ? 'personal_mentoring_zoom'
                              : 'group_mentoring_zoom',
                            sessionType === 'Personal Mentoring Zoom' ? 'INTENSIVE' : 'GROW'
                          )
                    }
                    className="px-4 py-2 rounded-xl bg-[#142B4A] hover:bg-[#1E3B63] text-white font-semibold cursor-pointer"
                  >
                    {!isAuthenticated ? 'Daftar / Login' : 'Lihat Penawaran Upgrade'}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={(e) => void handleBookZoom(e)} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#142B4A] mb-1.5">
                    Jadwal Zoom Tersedia ({mentor.name})
                  </label>
                  <div className="space-y-2">
                    {mentor.slots.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setSelectedSlot(slot)}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-left text-xs font-mono-num flex items-center justify-between cursor-pointer ${
                          selectedSlot === slot
                            ? 'border-[#1674C8] bg-[#DCEAF9] font-bold text-[#142B4A]'
                            : 'border-[#C3D7ED] bg-[#F8FBFF] hover:bg-[#DCEAF9]/50'
                        }`}
                      >
                        <span>{slot} WIB</span>
                        <Video className="w-3.5 h-3.5 text-[#1674C8]" />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#142B4A] mb-1.5">
                    Topik / Target Evaluasi Sesi
                  </label>
                  <textarea
                    rows={3}
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="Contoh: Bedah Try Out Penalaran Matematika & strategi target PTN"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#B9D1EA] bg-white text-sm focus:outline-none focus:border-[#1674C8]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={!topic.trim()}
                  className="w-full py-2.5 rounded-xl bg-[#1674C8] hover:bg-[#125FA4] disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                >
                  Konfirmasi Jadwal Zoom →
                </button>
              </form>
            )}

            {bookedFeedback && (
              <div className="p-3.5 rounded-xl bg-[#DCFCE7] border border-[#86EFAC] text-xs text-[#065F46] flex items-start gap-2 font-medium">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{bookedFeedback}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Existing Bookings List */}
      {isAuthenticated && state && state.mentoringBookings.length > 0 && (
        <div className="bg-white rounded-2xl border border-[#C3D7ED] p-6 space-y-3 shadow-sm">
          <h2 className="font-heading font-bold text-base text-[#142B4A]">
            Riwayat & Agenda Mentoring Akunmu
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {state.mentoringBookings.map((b) => (
              <div
                key={b.id}
                className="p-4 rounded-xl bg-[#DCEAF9] border border-[#9EC3EA] flex items-start justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-bold text-[#1674C8]">{b.type}</div>
                  <div className="font-semibold text-sm text-[#142B4A] mt-0.5">{b.topic}</div>
                  <div className="text-xs text-[#475569] mt-1 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>
                      {b.mentorName} · {b.dateLabel} · {b.timeLabel}
                    </span>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-[#DCFCE7] border border-[#86EFAC] text-[11px] font-bold text-[#065F46] shrink-0">
                  {b.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {playingVideo && (
        <div className="fixed inset-0 z-50 bg-[#142B4A]/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-emerald-600">VIDEO REKAMAN MENTORING</div>
                <h3 className="font-heading text-lg font-extrabold text-[#142B4A]">
                  {playingVideo.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPlayingVideo(null)}
                className="p-2 rounded-xl hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="rounded-2xl bg-[#142B4A] text-white p-8 text-center space-y-2">
              <PlayCircle className="w-12 h-12 text-[#F2B84B] mx-auto" />
              <div className="font-heading font-bold">
                {playingVideo.mentorName} ({playingVideo.mentorCampus})
              </div>
              <div className="text-xs text-slate-300">Durasi {playingVideo.duration}</div>
            </div>
            <div className="p-4 rounded-2xl bg-[#F4F8FD] border border-[#D8E7F7] space-y-1.5 text-xs text-[#142B4A]">
              <div className="font-bold">Ringkasan Materi Mentoring:</div>
              {playingVideo.takeaways.map((t) => (
                <p key={t}>• {t}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface ProgressTrackerViewProps {
  isAuthenticated: boolean;
  state: EduvaiAppState | null;
  onUpdateTargetScore: (newScore: number) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onNavigate: (page: PortalPage) => void;
  onRequestUpgrade: (featureKey: FeatureKey, recommendedPkg?: PackageTier) => void;
}

export const ProgressTrackerView: React.FC<ProgressTrackerViewProps> = ({
  isAuthenticated,
  state,
  onUpdateTargetScore,
  onOpenAuth,
  onNavigate,
  onRequestUpgrade,
}) => {
  const [targetInput, setTargetInput] = useState(String(state?.student.targetScore ?? 720));
  const [savedMsg, setSavedMsg] = useState(false);

  if (!isAuthenticated || !state) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-3xl border border-[#B9D1EA] p-6 sm:p-9 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#DCEAF9] border border-[#9EC3EA] text-[#142B4A] text-xs font-bold">
              <LineChart className="w-4 h-4 text-[#1674C8]" />
              <span>ANALISIS PERKEMBANGAN SKOR</span>
            </div>
            <h1 className="font-heading text-xl sm:text-2xl font-extrabold text-[#142B4A]">
              Progress Tracker 7 Subtes UTBK
            </h1>
            <p className="text-sm text-[#334155] leading-relaxed">
              Masuk atau daftar akun gratis untuk memantau grafik perkembangan skor estimasi dan
              kategori kemampuan di ketujuh subtes UTBK-SNBT.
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
              src={DASHBOARD_ACHIEVEMENT_URL}
              alt="Ilustrasi pencapaian target skor UTBK EDUVAI"
              aspectClass="aspect-[4/3]"
            />
          </div>
        </div>
      </div>
    );
  }

  const latestAttempt = state.tryOutAttempts[0];
  const subtestBreakdown = SUBTEST_SPECS.map((spec) => {
    const fromAttempt = latestAttempt?.subtestScores.find((s) => s.subtestId === spec.id);
    const fromDiag = state.diagnosticResult?.breakdown.find((b) => b.subtestId === spec.id);
    const accuracy = fromAttempt?.accuracy ?? fromDiag?.accuracy ?? 0;
    const score = fromAttempt?.score ?? fromDiag?.estimatedScore ?? 0;
    const category =
      fromAttempt?.category ?? fromDiag?.category ?? getAbilityCategory(accuracy);
    return {
      spec,
      accuracy,
      score,
      category,
      hasData: Boolean(fromAttempt || fromDiag),
    };
  });

  const handleSaveTarget = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Math.min(950, Math.max(500, Number(targetInput) || 700));
    onUpdateTargetScore(num);
    setTargetInput(String(num));
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2500);
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#DCEAF9] rounded-2xl border border-[#9EC3EA] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-white border border-[#9EC3EA] text-[#1674C8] flex items-center justify-center shrink-0">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-heading text-xl font-extrabold text-[#142B4A]">
              Progress Tracker & Evaluasi 7 Subtes
            </h1>
            <p className="text-xs sm:text-sm text-[#334155]">
              Pantau penguasaan tiap subtes TPS dan Tes Literasi menuju {state.student.targetPtn}.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('try-out-center')}
          className="px-4 py-2.5 rounded-xl bg-[#142B4A] hover:bg-[#1E3B63] text-white text-xs font-semibold shrink-0 cursor-pointer"
        >
          Kerjakan Try Out Baru →
        </button>
      </div>

      {/* Explicit SNPMB Score Disclaimer (#13) */}
      <div className="p-4 rounded-2xl bg-[#DCEAF9] border border-[#9EC3EA] flex items-start gap-3 text-xs sm:text-sm text-[#142B4A]">
        <Info className="w-5 h-5 text-[#1674C8] shrink-0 mt-0.5" />
        <span>
          <strong>Catatan Skala Penilaian:</strong> Angka skor akumulasi dan skor per subtes di
          platform EDUVAI merupakan <strong>estimasi internal</strong> berbasis akurasi & bobot
          latihan untuk membantu pemetaan belajar, bukan skala nilai resmi panitia SNPMB.
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-white rounded-2xl border border-[#C3D7ED] p-6 space-y-4 shadow-sm">
          <h2 className="font-heading font-bold text-base text-[#142B4A]">
            Penguasaan 7 Subtes Terpisah (TPS & Tes Literasi)
          </h2>
          <div className="space-y-3.5">
            {subtestBreakdown.map(({ spec, accuracy, score, category, hasData }) => (
              <div key={spec.id} className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                  <span className="font-semibold text-[#142B4A]">
                    {spec.name}{' '}
                    <span className="text-[11px] font-normal text-[#475569]">({spec.group})</span>
                  </span>
                  {hasData ? (
                    <span className="font-mono-num font-semibold text-[#142B4A]">
                      Skor {score} · {accuracy}% ·{' '}
                      <span
                        className={
                          category === 'Sangat Baik' || category === 'Baik'
                            ? 'text-emerald-700'
                            : category === 'Cukup'
                            ? 'text-[#1674C8]'
                            : 'text-[#9A6B12]'
                        }
                      >
                        {category}
                      </span>
                    </span>
                  ) : (
                    <span className="text-xs text-[#64748B]">Belum ada data tes</span>
                  )}
                </div>
                <div className="h-2.5 rounded-full bg-[#DCEAF9] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      !hasData
                        ? 'bg-[#B9D1EA]'
                        : category === 'Sangat Baik' || category === 'Baik'
                        ? 'bg-emerald-500'
                        : category === 'Cukup'
                        ? 'bg-[#1674C8]'
                        : 'bg-[#F2B84B]'
                    }`}
                    style={{ width: `${hasData ? Math.max(8, accuracy) : 4}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-5">
          <form
            onSubmit={handleSaveTarget}
            className="bg-white rounded-2xl border border-[#C3D7ED] p-6 space-y-4 shadow-sm"
          >
            <div className="flex items-center gap-2.5">
              <Target className="w-5 h-5 text-[#1674C8]" />
              <h2 className="font-heading font-bold text-base text-[#142B4A]">
                Target Skor Estimasi
              </h2>
            </div>
            <input
              type="number"
              min={500}
              max={950}
              value={targetInput}
              onChange={(e) => setTargetInput(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-[#B9D1EA] bg-[#F8FBFF] text-lg font-heading font-extrabold font-mono-num text-[#142B4A]"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#1674C8] hover:bg-[#125FA4] text-white text-xs font-bold cursor-pointer"
            >
              Simpan Target Skor
            </button>
            {savedMsg && (
              <div className="text-xs text-[#065F46] bg-[#DCFCE7] border border-[#86EFAC] rounded-lg px-3 py-1.5 font-medium">
                Target skor berhasil diperbarui & disimpan di server.
              </div>
            )}
          </form>

          <div className="bg-white rounded-2xl border border-[#C3D7ED] p-6 space-y-3 shadow-sm">
            <h3 className="font-heading font-bold text-sm text-[#142B4A]">
              Ringkasan Aktivitas Akun
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Try Out Selesai</span>
                <strong className="font-mono-num text-[#142B4A]">
                  {state.tryOutAttempts.length} Sesi
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Diagnostic Test 20 Soal</span>
                <strong className="font-mono-num text-[#142B4A]">
                  {state.diagnosticResult ? `Skor ${state.diagnosticResult.baselineScore}` : 'Belum'}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Soal Bank Soal Dijawab</span>
                <strong className="font-mono-num text-[#142B4A]">
                  {Object.keys(state.questionProgress).length} Soal
                </strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Exclusive IRT & Mentoring Evaluation Section (PREMIUM: GROW / INTENSIVE) */}
      {(() => {
        const hasExclusiveEval = canAccessFeature(state.student.activePackage, 'exclusive_evaluation');
        const currentScore =
          latestAttempt?.score ?? state.diagnosticResult?.baselineScore ?? 0;
        const scoreGap = state.student.targetScore - currentScore;
        const weakestSub = [...subtestBreakdown].sort((a, b) => a.accuracy - b.accuracy)[0];

        return (
          <div className="bg-white rounded-2xl border border-[#B9D1EA] p-6 space-y-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2.5 py-0.5 rounded-md bg-[#FDF1D0] border border-[#E5B852] text-[#7A4E0B] text-[10px] font-bold">
                    PREMIUM
                  </span>
                  {!hasExclusiveEval && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#142B4A] text-white text-[10px] font-bold">
                      <Lock className="w-2.5 h-2.5 text-[#F2B84B]" />
                      LOCKED
                    </span>
                  )}
                </div>
                <h2 className="font-heading font-bold text-base sm:text-lg text-[#142B4A]">
                  Evaluasi IRT Mendalam & Pendampingan Eksklusif
                </h2>
              </div>

              {!hasExclusiveEval && (
                <button
                  type="button"
                  onClick={() => onRequestUpgrade('exclusive_evaluation', 'GROW')}
                  className="px-4 py-2 rounded-xl bg-[#142B4A] hover:bg-[#1E3B63] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5 text-[#F2B84B]" />
                  <span>Buka Evaluasi Eksklusif</span>
                </button>
              )}
            </div>

            {hasExclusiveEval ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-[#DCEAF9] border border-[#9EC3EA] space-y-1">
                  <div className="text-[11px] font-semibold text-[#334155]">
                    Selisih Menuju Target PTN ({state.student.targetPtn})
                  </div>
                  <div className="font-heading font-extrabold text-xl text-[#142B4A] font-mono-num">
                    {currentScore > 0
                      ? scoreGap > 0
                        ? `-${scoreGap} poin lagi`
                        : `+${Math.abs(scoreGap)} poin di atas target`
                      : 'Kerjakan Try Out / Diagnostik'}
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-[#FDF1D0] border border-[#E5B852] space-y-1">
                  <div className="text-[11px] font-semibold text-[#7A4E0B]">
                    Prioritas Kenaikan Skor Tertinggi
                  </div>
                  <div className="font-heading font-bold text-sm text-[#142B4A]">
                    {weakestSub?.spec.name ?? 'Penalaran Matematika'}
                  </div>
                  <div className="text-xs text-[#334155]">
                    Fokuskan 2 sesi latihan/minggu untuk mendongkrak bobot skor IRT.
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-[#DCFCE7] border border-[#86EFAC] flex flex-col justify-between gap-2">
                  <div className="text-xs font-semibold text-[#142B4A]">
                    Konsultasikan hasil evaluasimu langsung dengan mentor PTN via Zoom.
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('mentoring')}
                    className="px-3.5 py-2 rounded-lg bg-[#1674C8] text-white text-xs font-bold self-start cursor-pointer"
                  >
                    Jadwalkan Mentoring →
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-5 rounded-xl bg-[#FDF1D0]/75 border border-[#E5B852] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                  Grafik dasar 7 subtes tetap terbuka gratis. Untuk membuka analisis gap peluang{' '}
                  <strong className="text-[#142B4A]">{state.student.targetPtn}</strong>, proyeksi
                  prioritas bobot IRT, dan pendampingan evaluasi mentor, tersedia pada paket{' '}
                  <strong className="text-[#1674C8]">EDUVAI GROW & INTENSIVE</strong>.
                </p>
                <button
                  type="button"
                  onClick={() => onRequestUpgrade('exclusive_evaluation', 'GROW')}
                  className="px-4 py-2.5 rounded-xl bg-[#1674C8] hover:bg-[#125FA4] text-white text-xs font-semibold shrink-0 cursor-pointer"
                >
                  Lihat Paket GROW →
                </button>
              </div>
            )}
          </div>
        );
      })()}
    </div>
  );
};
