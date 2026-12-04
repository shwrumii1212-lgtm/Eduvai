import React, { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Bot,
  Check,
  ChevronDown,
  ClipboardCheck,
  Clock,
  GraduationCap,
  Mail,
  Menu,
  Phone,
  PlayCircle,
  Puzzle,
  Sparkles,
  TrendingUp,
  Users,
  Video,
  X,
} from 'lucide-react';
import { EduvaiLogo } from './EduvaiLogo';
import { getPackagePlans } from '../data/eduvaiData';
import {
  AI_LEARNING_TUTOR_URL,
  HERO_STUDENT_URL,
  LANDING_STUDY_URL,
  MENTORING_LIVE_CLASS_URL,
  TRYOUT_EXAM_FOCUS_URL,
} from '../data/visualAssets';
import { SafeIllustration } from './VisualHelpers';
import { AdminQuotaConfig, PackageTier, PortalPage } from '../types/eduvai';

interface LandingPageProps {
  isAuthenticated: boolean;
  adminConfig: AdminQuotaConfig;
  onOpenAuth: (mode: 'login' | 'register', preselectedPackage?: PackageTier) => void;
  onEnterPortal: (page?: PortalPage) => void;
}

const FEATURE_PREVIEWS: {
  id: 'ai' | 'tryout' | 'live' | 'mentoring';
  label: string;
  title: string;
  description: string;
  highlights: string[];
  targetPage: PortalPage;
}[] = [
  {
    id: 'ai',
    label: 'AI Learning Assistant',
    title: 'Tanya Konsep & Bedah Soal UTBK dengan Langkah Vertikal LaTeX',
    description:
      'Bingung dengan soal Penalaran Matematika atau TPS? AI Tutor EDUVAI membimbingmu memahami soal dengan format Diketahui → Ditanyakan → Alasan Rumus → Penyelesaian Vertikal → Kesimpulan.',
    highlights: [
      'Kualitas & kecerdasan AI sama untuk akun Free Trial hingga Intensive',
      'Pembahasan rumus terstruktur vertikal menggunakan notasi LaTeX',
      'Kuota tanya AI disesuaikan paket, riwayat tersimpan otomatis per akun',
    ],
    targetPage: 'ai-learning',
  },
  {
    id: 'tryout',
    label: 'Try Out Center',
    title: 'Simulasi Resmi 160 Soal (195 Menit) + Latihan Per Subtes',
    description:
      'Ikuti Try Out UTBK-SNBT 2026 lengkap dengan 7 subtes resmi (TPS 90 soal & Tes Literasi 70 soal), atau pilih mode latihan per subtes lengkap dengan timer, autosave, dan evaluasi.',
    highlights: [
      'Struktur resmi: PU 30, PPU 20, PBM 20, PK 20, Lit. Indo 30, Lit. Inggris 20, PM 20',
      'Autosave jawaban ke database server agar progres aman saat refresh',
      'Evaluasi skor estimasi internal per subtes & kategori kemampuan',
    ],
    targetPage: 'try-out-center',
  },
  {
    id: 'live',
    label: 'Live Class',
    title: 'Kelas Interaktif Zoom & Video Rekaman Materi UTBK',
    description:
      'Pengguna Free dapat mengakses video rekaman pembelajaran terpilih, sedangkan pengguna paket GROW dan INTENSIVE dapat mengikuti Live Class Zoom interaktif bersama mentor PTN.',
    highlights: [
      'Video rekaman materi dasar tersedia untuk akun Free',
      'Live Class Zoom real-time khusus paket GROW & INTENSIVE',
      'Jadwal terintegrasi langsung ke Study Plan mingguan',
    ],
    targetPage: 'live-class',
  },
  {
    id: 'mentoring',
    label: 'Intensive Mentoring',
    title: 'Mentoring Video Rekaman Gratis & Sesi Zoom Langsung',
    description:
      'Dapatkan pendampingan belajar dari alumni UI, ITB, dan UGM. Akun gratis memperoleh video rekaman mentoring strategi PTN, sementara paket berbayar membuka Group & Personal Mentoring Zoom.',
    highlights: [
      'Video rekaman mentoring strategi UTBK gratis untuk semua siswa',
      'Group Mentoring Zoom & Personal 1-on-1 untuk paket berbayar',
      'Booking jadwal fleksibel sesuai kuota paket aktif',
    ],
    targetPage: 'mentoring',
  },
];

const TESTIMONIALS = [
  {
    name: 'Nabila Azzahra',
    accepted: 'Lolos STEI-K ITB 2025',
    beforeAfter: 'Estimasi Skor 582 → 754 UTBK-SNBT',
    quote:
      'Diagnostic Test 20 soal langsung menunjukkan kelemahan utamaku di Penalaran Matematika. Pembahasan langkah vertikalnya bikin rumus jauh lebih gampang dipahami.',
    initials: 'NA',
  },
  {
    name: 'Dimas Pratama',
    accepted: 'Lolos Pendidikan Dokter UI 2025',
    beforeAfter: 'Estimasi Skor 615 → 748 UTBK-SNBT',
    quote:
      'Simulasi 160 soal dalam 195 menit melatih stamina fokusku. Pemisahan 7 subtes di Bank Soal membuatku tidak lagi mencampur materi PPU, PBM, dan Literasi.',
    initials: 'DP',
  },
  {
    name: 'Kirana Dewi',
    accepted: 'Lolos Ilmu Komputer UGM 2025',
    beforeAfter: 'Estimasi Skor 568 → 731 UTBK-SNBT',
    quote:
      'Awalnya aku coba akun gratis untuk Bank Soal dan video rekaman mentoring. Setelah cocok dengan Study Plan-nya, aku upgrade ke GROW untuk ikut kelas Zoom.',
    initials: 'KD',
  },
];

const FAQ_ITEMS = [
  {
    q: 'Apakah saya bisa mencoba EDUVAI secara gratis tanpa langsung membeli paket?',
    a: 'Ya! Kamu bisa menjelajahi halaman utama, pratinjau fitur, serta mendaftar akun Free Trial secara gratis. Akun Free Trial mendapatkan akses materi dasar terpilih, Bank Soal terbatas, Try Out sesuai kuota gratis, AI Assistant dengan kualitas penuh (kuota terbatas), dan Video Mentoring Rekaman.',
  },
  {
    q: 'Bagaimana struktur Try Out dan Bank Soal di EDUVAI?',
    a: 'EDUVAI mengikuti struktur resmi UTBK-SNBT 2026: TPS 90 soal (Penalaran Umum 30 soal [10 Induktif, 10 Deduktif, 10 Kuantitatif], PPU 20 soal, PBM 20 soal, Pengetahuan Kuantitatif 20 soal) dan Tes Literasi 70 soal (Literasi B. Indonesia 30 soal, Literasi B. Inggris 20 soal, Penalaran Matematika 20 soal). Total 160 soal dengan durasi 195 menit.',
  },
  {
    q: 'Apakah skor Try Out EDUVAI sama dengan skala resmi SNPMB?',
    a: 'Skor yang ditampilkan pada Try Out dan Diagnostic Test adalah estimasi internal EDUVAI untuk membantu mengukur kesiapan dan perkembangan belajar per subtes, bukan skala nilai resmi panitia SNPMB.',
  },
  {
    q: 'Apa perbedaan akses Free Trial dan Paket Berbayar (LITE, GROW, INTENSIVE)?',
    a: 'Free Trial mencakup materi dasar gratis, bank soal/latihan terbatas, Try Out gratis, AI Assistant (kualitas penuh, kuota terbatas), dan Video Rekaman Mentoring. Diagnostic Test 20 soal dan materi HOTS/unlimited dibuka mulai paket LITE (5x TO/bln), sedangkan Live Class Zoom & Group Mentoring Zoom dibuka di GROW (8x TO/bln), dan Personal Mentoring 1-on-1 serta AI unlimited di INTENSIVE (12x TO/bln).',
  },
  {
    q: 'Apakah data belajar dan jawaban Try Out aman jika halaman di-refresh?',
    a: 'Ya. Seluruh profil, hasil diagnostik, autosave Try Out, Study Plan, riwayat AI, dan kuota tersimpan di database server per akun secara persisten.',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  isAuthenticated,
  adminConfig,
  onOpenAuth,
  onEnterPortal,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeFeatureTab, setActiveFeatureTab] = useState<'ai' | 'tryout' | 'live' | 'mentoring'>('ai');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [legalModal, setLegalModal] = useState<'about' | 'terms' | 'privacy' | null>(null);

  const paidPlans = getPackagePlans(adminConfig).filter((p) => p.id !== 'FREE');

  const selectedPreview =
    FEATURE_PREVIEWS.find((f) => f.id === activeFeatureTab) ?? FEATURE_PREVIEWS[0];

  return (
    <div className="min-h-screen bg-[#EAF1F9] text-[#142B4A]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#C5D8ED] shadow-[0_2px_10px_-6px_rgba(20,43,74,0.1)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-6">
          <a href="#beranda" className="shrink-0 focus-visible:outline-none">
            <EduvaiLogo size="md" />
          </a>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#142B4A]/80">
            <a href="#beranda" className="hover:text-[#1674C8] transition-colors whitespace-nowrap shrink-0">
              Beranda
            </a>
            <a href="#fitur" className="hover:text-[#1674C8] transition-colors whitespace-nowrap shrink-0">
              Fitur
            </a>
            <a href="#paket" className="hover:text-[#1674C8] transition-colors whitespace-nowrap shrink-0">
              Paket
            </a>
            <a href="#cara-kerja" className="hover:text-[#1674C8] transition-colors whitespace-nowrap shrink-0">
              Tentang Kami
            </a>
            <a href="#faq" className="hover:text-[#1674C8] transition-colors whitespace-nowrap shrink-0">
              FAQ
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-3 shrink-0">
            {isAuthenticated ? (
              <button
                onClick={() => onEnterPortal('dashboard')}
                className="px-5 py-2.5 rounded-xl bg-[#142B4A] hover:bg-[#1C3B66] text-white text-sm font-semibold transition-all cursor-pointer active:scale-[0.98] whitespace-nowrap"
              >
                Buka Dashboard →
              </button>
            ) : (
              <>
                <button
                  onClick={() => onOpenAuth('login')}
                  className="px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#142B4A] text-sm font-semibold transition-all cursor-pointer active:scale-[0.98] whitespace-nowrap"
                >
                  Login
                </button>
                <button
                  onClick={() => onOpenAuth('register')}
                  className="px-5 py-2.5 rounded-xl bg-[#142B4A] hover:bg-[#1C3B66] text-white text-sm font-semibold shadow-sm transition-all cursor-pointer active:scale-[0.98] whitespace-nowrap"
                >
                  Daftar Gratis
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-xl border border-slate-200 text-[#142B4A] hover:bg-slate-100 cursor-pointer"
            aria-label="Buka Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
            <div className="flex flex-col gap-2 text-sm font-medium">
              <a href="#beranda" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg hover:bg-[#E8F1FA]">
                Beranda
              </a>
              <a href="#fitur" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg hover:bg-[#E8F1FA]">
                Fitur
              </a>
              <a href="#paket" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg hover:bg-[#E8F1FA]">
                Paket
              </a>
              <a href="#cara-kerja" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg hover:bg-[#E8F1FA]">
                Tentang Kami
              </a>
              <a href="#faq" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg hover:bg-[#E8F1FA]">
                FAQ
              </a>
            </div>
            <div className="pt-2 border-t border-slate-100 flex gap-3">
              {isAuthenticated ? (
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onEnterPortal('dashboard');
                  }}
                  className="w-full py-2.5 rounded-xl bg-[#142B4A] text-white text-sm font-semibold"
                >
                  Buka Dashboard
                </button>
              ) : (
                <>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenAuth('login');
                    }}
                    className="flex-1 py-2.5 rounded-xl border border-slate-300 text-[#142B4A] text-sm font-semibold"
                  >
                    Login
                  </button>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenAuth('register');
                    }}
                    className="flex-1 py-2.5 rounded-xl bg-[#142B4A] text-white text-sm font-semibold"
                  >
                    Daftar Gratis
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section id="beranda" className="pt-6 pb-10 sm:pt-8 sm:pb-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white via-[#E5F0FB] to-[#CFE3F8] border border-[#B5CEE9] shadow-[0_20px_50px_-24px_rgba(20,43,74,0.2)]">
            <svg
              className="absolute inset-x-0 bottom-0 w-full h-36 text-white/40 pointer-events-none"
              viewBox="0 0 1440 200"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                fill="currentColor"
                d="M0,128 C280,190 540,40 840,100 C1120,156 1300,72 1440,110 L1440,200 L0,200 Z"
              />
            </svg>

            <div className="relative grid grid-cols-1 lg:grid-cols-12 items-center gap-8 px-6 py-10 sm:px-10 sm:py-12 lg:px-14 lg:py-14">
              {/* Left Copy */}
              <div className="lg:col-span-6 space-y-6 z-10">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white/90 border border-[#E2ECF7] text-xs font-semibold text-[#142B4A] shadow-xs">
                  <Sparkles className="w-3.5 h-3.5 text-[#F2B84B]" />
                  <span>Persiapan UTBK-SNBT 2026 · Untuk Siswa SMA/SMK/MA</span>
                </div>

                <h1 className="font-heading text-3xl sm:text-4xl lg:text-[46px] font-extrabold leading-[1.14] tracking-tight text-[#142B4A] text-balance">
                  Persiapan UTBK Lebih Terarah, Raih{' '}
                  <span className="text-[#1674C8]">PTN Impianmu!</span>
                </h1>

                <p className="text-base sm:text-lg text-[#334155] leading-relaxed max-w-xl">
                  Layanan persiapan UTBK All-in-One melalui{' '}
                  <span className="font-semibold text-[#142B4A]">Intensive Mentoring</span> dan{' '}
                  <span className="font-semibold text-[#142B4A]">AI Learning</span>. Mulai gratis
                  tanpa wajib beli paket!
                </p>

                <div className="flex flex-wrap items-center gap-3.5 pt-1">
                  <button
                    onClick={() =>
                      isAuthenticated ? onEnterPortal('dashboard') : onOpenAuth('register')
                    }
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#142B4A] hover:bg-[#1E3B63] text-white font-semibold text-sm sm:text-base shadow-md shadow-[#142B4A]/20 transition-all cursor-pointer active:scale-[0.98]"
                  >
                    <span>Mulai Belajar Gratis</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <a
                    href="#paket"
                    className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-white hover:bg-[#F7F9FC] text-[#142B4A] border border-slate-300 font-semibold text-sm sm:text-base transition-all active:scale-[0.98]"
                  >
                    Lihat Paket
                  </a>
                  {!isAuthenticated && (
                    <button
                      type="button"
                      onClick={() => onEnterPortal('dashboard')}
                      className="text-xs sm:text-sm font-semibold text-[#1674C8] hover:underline cursor-pointer px-2 py-2"
                    >
                      Lihat Preview Dashboard →
                    </button>
                  )}
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-[#475569]">
                  <span>7 Subtes Resmi (160 Soal)</span>
                  <span aria-hidden="true">·</span>
                  <span>Free Trial ({adminConfig.freeTryOutLimit}x Try Out)</span>
                  <span aria-hidden="true">·</span>
                  <span>Mentor Alumni PTN</span>
                </div>
              </div>

              {/* Right SMA Student Photo & Floating Cards */}
              <div className="lg:col-span-6 relative flex justify-center lg:justify-end">
                <div className="relative w-full max-w-[500px]">
                  <div className="relative rounded-3xl overflow-hidden shadow-xl border-4 border-white/80 bg-[#E8F1FA]">
                    <img
                      src={HERO_STUDENT_URL}
                      alt="Siswa SMA berseragam sekolah sedang mempersiapkan UTBK-SNBT bersama EDUVAI"
                      className="w-full h-[320px] sm:h-[380px] object-cover object-top"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#142B4A]/20 via-transparent to-transparent pointer-events-none" />
                  </div>

                  {/* Floating Card 1: Progress Belajar */}
                  <div className="absolute -top-3 right-2 sm:-right-4 bg-white rounded-2xl p-3.5 sm:p-4 shadow-lg border border-slate-100 w-44 sm:w-48">
                    <div className="text-[11px] font-medium text-slate-500">Target Kesiapan</div>
                    <div className="mt-1 flex items-end justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-heading text-2xl font-bold text-[#142B4A] font-mono-num">
                          85%
                        </span>
                        <TrendingUp className="w-4 h-4 text-emerald-600" />
                      </div>
                      <div className="flex items-end gap-1 h-8">
                        <span className="w-2 h-3 rounded-t bg-[#BAE0FF]" />
                        <span className="w-2 h-5 rounded-t bg-[#6BB5F5]" />
                        <span className="w-2 h-6 rounded-t bg-[#1674C8]" />
                        <span className="w-2 h-8 rounded-t bg-emerald-500" />
                      </div>
                    </div>
                  </div>

                  {/* Floating Card 2: AI Assistant */}
                  <button
                    type="button"
                    onClick={() => {
                      document
                        .getElementById('eksplorasi-fitur')
                        ?.scrollIntoView({ behavior: 'smooth' });
                      setActiveFeatureTab('ai');
                    }}
                    className="absolute bottom-6 -left-2 sm:-left-6 bg-white hover:bg-[#F7F9FC] rounded-2xl p-3.5 shadow-lg border border-slate-100 flex items-center gap-3 transition-transform hover:-translate-y-0.5 cursor-pointer text-left"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#1674C8] text-white flex items-center justify-center shrink-0">
                      <Bot className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#142B4A]">AI Assistant</div>
                      <div className="text-[11px] text-slate-500">Siap membantu!</div>
                    </div>
                  </button>

                  <div className="hidden sm:block absolute bottom-3 right-4 bg-[#142B4A]/90 text-white px-3 py-1.5 rounded-xl text-xs font-medium shadow-md">
                    Your Dream, Our Support
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section: Tantangan dalam Persiapan UTBK? — Connected to EDUVAI Solutions (#8) */}
      <section className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#142B4A] text-balance">
              Tantangan dalam Persiapan UTBK & Solusi EDUVAI
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2">
              Setiap kendala siswa SMA/SMK/MA saat belajar UTBK dijawab langsung dengan fitur
              terarah di dalam platform EDUVAI.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: BarChart3,
                problem: 'Sulit menentukan prioritas belajar',
                problemDesc:
                  'Bingung harus mulai dari subtes TPS atau Tes Literasi karena belum tahu titik lemah sebenarnya.',
                solutionTitle: 'Solusi EDUVAI: Tes Diagnostik & Study Plan',
                solutionDesc:
                  'Diagnostic Test 20 soal memetakan kekuatan di 7 subtes dan langsung menyusun jadwal belajar prioritas.',
              },
              {
                icon: Puzzle,
                problem: 'Layanan belajar terpisah',
                problemDesc:
                  'Harus berpindah banyak aplikasi untuk bank soal, simulasi Try Out, tanya jawab rumus, dan kelas.',
                solutionTitle: 'Solusi EDUVAI: Ekosistem All-in-One',
                solutionDesc:
                  'Bank Soal 7 subtes TPS & Tes Literasi, Try Out 160 soal (195 menit), AI Tutor, Live Class, dan Mentoring dalam satu portal.',
              },
              {
                icon: Clock,
                problem: 'Kurang evaluasi dan pendampingan',
                problemDesc:
                  'Sering hanya melihat skor akhir tanpa tahu alasan penggunaan rumus maupun strategi pemilihan PTN.',
                solutionTitle: 'Solusi EDUVAI: Pembahasan Vertikal & Mentoring',
                solutionDesc:
                  'Pembahasan Diketahui–Ditanyakan–Penyelesaian Vertikal LaTeX plus video mentoring dan sesi Zoom bersama mentor.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.problem}
                  className="bg-white rounded-3xl border border-[#C3D7ED] p-6 sm:p-7 flex flex-col justify-between gap-5 shadow-[0_8px_24px_-12px_rgba(20,43,74,0.14)]"
                >
                  <div className="space-y-3">
                    <div className="w-12 h-12 rounded-2xl bg-[#DCEAF9] border border-[#9EC3EA] text-[#1674C8] flex items-center justify-center">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="font-heading text-base sm:text-lg font-bold text-[#142B4A]">
                      {item.problem}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {item.problemDesc}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#DCEAF9] border border-[#96BFE8] p-4 space-y-1">
                    <div className="text-xs font-bold text-[#1674C8]">{item.solutionTitle}</div>
                    <p className="text-xs text-[#142B4A] leading-relaxed font-medium">
                      {item.solutionDesc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section: Solusi Lengkap dari EDUVAI */}
      <section id="fitur" className="py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="rounded-3xl bg-gradient-to-r from-[#DCEAF9] via-[#E8F2FC] to-[#CFE3F8] border border-[#A9C8EB] p-8 sm:p-12 shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 space-y-4">
                <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#142B4A] text-balance">
                  Solusi Lengkap dari EDUVAI
                </h2>
                <p className="text-[#1E293B] text-sm sm:text-base leading-relaxed">
                  Belajar lebih cerdas dengan kombinasi{' '}
                  <span className="font-semibold text-[#1674C8]">AI Learning</span>, Bank Soal 7
                  Subtes resmi, Try Out 160 soal, kelas interaktif, dan mentoring berpengalaman.
                </p>
                <div className="pt-1">
                  <button
                    onClick={() =>
                      isAuthenticated ? onEnterPortal('dashboard') : onOpenAuth('register')
                    }
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#142B4A] hover:bg-[#1E3B63] text-white text-sm font-semibold transition-all cursor-pointer active:scale-[0.98]"
                  >
                    <span>Coba Fitur Gratis</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { icon: Bot, title: 'AI Learning Assistant', tab: 'ai' as const },
                  { icon: ClipboardCheck, title: 'Try Out 160 Soal', tab: 'tryout' as const },
                  { icon: Video, title: 'Live Class Zoom', tab: 'live' as const },
                  { icon: Users, title: 'Intensive Mentoring', tab: 'mentoring' as const },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => {
                        setActiveFeatureTab(item.tab);
                        document
                          .getElementById('eksplorasi-fitur')
                          ?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="bg-white hover:bg-[#FDF1D0]/45 rounded-2xl p-5 border border-[#B9D1EA] hover:border-[#1674C8] shadow-sm hover:shadow-md transition-all flex flex-col items-center text-center gap-3 cursor-pointer group"
                    >
                      <div className="w-12 h-12 rounded-2xl bg-[#DCEAF9] border border-[#9EC3EA] group-hover:bg-[#1674C8] text-[#1674C8] group-hover:text-white flex items-center justify-center transition-colors">
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="font-heading text-xs sm:text-sm font-semibold text-[#142B4A] leading-snug">
                        {item.title}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Feature Showcase (Free Preview without login) */}
      <section id="eksplorasi-fitur" className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#142B4A]">
                Pratinjau Fitur Pembelajaran EDUVAI
              </h2>
              <p className="text-slate-600 mt-1 text-sm sm:text-base">
                Jelajahi cara kerja tiap modul pembelajaran secara terbuka sebelum membuat akun.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 bg-white p-1.5 rounded-2xl border border-[#B9D1EA] shadow-2xs">
              {FEATURE_PREVIEWS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveFeatureTab(tab.id)}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    activeFeatureTab === tab.id
                      ? 'bg-[#1674C8] text-white shadow-xs'
                      : 'text-[#142B4A]/75 hover:text-[#142B4A] hover:bg-[#E8F1FA]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-[#B9D1EA] shadow-[0_12px_32px_-16px_rgba(20,43,74,0.16)] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-5">
              <h3 className="font-heading text-xl sm:text-2xl font-bold text-[#142B4A] leading-snug">
                {selectedPreview.title}
              </h3>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                {selectedPreview.description}
              </p>
              <ul className="space-y-3">
                {selectedPreview.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-3 text-sm text-[#142B4A]">
                    <span className="w-5 h-5 rounded-full bg-[#DCEAF9] border border-[#9EC3EA] text-[#1674C8] flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() =>
                    isAuthenticated
                      ? onEnterPortal(selectedPreview.targetPage)
                      : onOpenAuth('register')
                  }
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#1674C8] hover:bg-[#125FA4] text-white text-sm font-semibold transition-all cursor-pointer active:scale-[0.98]"
                >
                  <span>
                    {isAuthenticated
                      ? `Buka ${selectedPreview.label}`
                      : `Daftar Gratis & Coba ${selectedPreview.label}`}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              {activeFeatureTab === 'ai' && (
                <div className="rounded-2xl border border-[#9EC3EA] bg-[#DCEAF9] p-5 space-y-4">
                  <SafeIllustration
                    src={AI_LEARNING_TUTOR_URL}
                    alt="Ilustrasi siswa berinteraksi dengan AI Study Assistant EDUVAI"
                    aspectClass="aspect-[16/9]"
                    className="border-[#9EC3EA]"
                  />
                  <div className="bg-white rounded-2xl p-4 border border-[#B9D1EA] text-xs sm:text-sm text-[#142B4A] space-y-2 shadow-2xs">
                    <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                      <div className="w-7 h-7 rounded-lg bg-[#1674C8] text-white flex items-center justify-center">
                        <Bot className="w-4 h-4" />
                      </div>
                      <span className="font-bold text-xs text-[#142B4A]">
                        Contoh Pembahasan Vertikal AI Tutor
                      </span>
                    </div>
                    <div className="font-bold text-[#1674C8]">1. Diketahui: 2x + 3 = 11</div>
                    <div className="font-bold text-[#1674C8]">2. Ditanyakan: Nilai x</div>
                    <div className="pt-1 border-t border-slate-100 space-y-1 font-mono-num text-xs">
                      <div>2x + 3 = 11</div>
                      <div>2x = 11 - 3 = 8</div>
                      <div>x = 8 / 2 = 4</div>
                    </div>
                  </div>
                </div>
              )}

              {activeFeatureTab === 'tryout' && (
                <div className="rounded-2xl border border-[#9EC3EA] bg-[#DCEAF9] p-5 space-y-4">
                  <SafeIllustration
                    src={TRYOUT_EXAM_FOCUS_URL}
                    alt="Ilustrasi simulasi Try Out UTBK berbasis komputer di EDUVAI"
                    aspectClass="aspect-[16/9]"
                    className="border-[#9EC3EA]"
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-[#142B4A]">
                      Try Out UTBK-SNBT 2026 (160 Soal)
                    </span>
                    <span className="font-mono-num text-xs font-semibold px-2.5 py-1 rounded-lg bg-white border border-[#B9D1EA] text-[#142B4A]">
                      195 Menit
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-white p-3 rounded-xl border border-[#B9D1EA]">
                      <div className="font-bold text-[#142B4A]">TPS · 90 Soal</div>
                      <div className="text-slate-600 mt-0.5">PU (30) · PPU (20) · PBM (20) · PK (20)</div>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-[#B9D1EA]">
                      <div className="font-bold text-[#142B4A]">Literasi · 70 Soal</div>
                      <div className="text-slate-600 mt-0.5">Lit. Indo (30) · Ing (20) · PM (20)</div>
                    </div>
                  </div>
                </div>
              )}

              {activeFeatureTab === 'live' && (
                <div className="rounded-2xl border border-[#9EC3EA] bg-[#DCEAF9] p-5 space-y-4">
                  <SafeIllustration
                    src={MENTORING_LIVE_CLASS_URL}
                    alt="Kegiatan Live Class interaktif bersama mentor PTN"
                    aspectClass="aspect-[16/9]"
                    className="border-[#9EC3EA]"
                  />
                  <div className="rounded-2xl bg-[#142B4A] text-white p-5 flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="text-xs text-[#BAE0FF]">Mentor: Kak Nadia (STEI-K ITB)</div>
                      <div className="font-heading font-semibold text-sm sm:text-base">
                        Penalaran Matematika: Peluang & Optimasi
                      </div>
                      <div className="text-xs text-[#F2B84B] font-semibold">
                        Live Zoom Interaktif · GROW & INTENSIVE
                      </div>
                    </div>
                    <PlayCircle className="w-10 h-10 text-[#F2B84B] shrink-0" />
                  </div>
                </div>
              )}

              {activeFeatureTab === 'mentoring' && (
                <div className="rounded-2xl border border-[#9EC3EA] bg-[#DCEAF9] p-5 space-y-3.5">
                  <SafeIllustration
                    src={MENTORING_LIVE_CLASS_URL}
                    alt="Kegiatan pendampingan belajar dan mentoring UTBK bersama alumni PTN"
                    aspectClass="aspect-[16/9]"
                    className="border-[#9EC3EA]"
                  />
                  <div className="bg-[#DCFCE7] rounded-2xl p-3.5 border border-[#86EFAC]">
                    <div className="text-xs font-bold text-[#065F46]">FREE · Akun Free & LITE</div>
                    <div className="font-semibold text-sm text-[#142B4A] mt-0.5">
                      Video Rekaman Mentoring Strategi SNBT 2026
                    </div>
                  </div>
                  <div className="bg-[#FDF1D0] rounded-2xl p-3.5 border border-[#E5B852]">
                    <div className="text-xs font-bold text-[#7A4E0B]">
                      PREMIUM · Paket GROW & INTENSIVE
                    </div>
                    <div className="font-semibold text-sm text-[#142B4A] mt-0.5">
                      Group & Personal Mentoring Zoom 1-on-1 bersama Alumni PTN
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Section: Cara Kerja EDUVAI */}
      <section id="cara-kerja" className="py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-8">
              <div>
                <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#142B4A]">
                  Cara Kerja EDUVAI
                </h2>
                <p className="text-slate-600 mt-1.5 text-sm sm:text-base">
                  Alur belajar terstruktur dari registrasi gratis hingga siap menghadapi UTBK.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { step: '1', title: 'Daftar Gratis & Mulai Belajar' },
                  { step: '2', title: 'Latihan Bank Soal, AI & Try Out' },
                  { step: '3', title: 'Diagnostic Test & Study Plan (LITE+)' },
                  { step: '4', title: 'Live Class & Mentoring PTN' },
                ].map((item, idx) => (
                  <div
                    key={item.step}
                    className="relative bg-white rounded-2xl p-4 border border-[#C3D7ED] text-center flex flex-col items-center gap-3 shadow-xs"
                  >
                    <span className="w-10 h-10 rounded-full bg-[#1674C8] text-white font-heading font-bold text-base flex items-center justify-center shadow-xs">
                      {item.step}
                    </span>
                    <span className="text-xs sm:text-sm font-semibold text-[#142B4A] leading-snug">
                      {item.title}
                    </span>
                    {idx < 3 && (
                      <ArrowRight className="hidden sm:block w-4 h-4 text-[#1674C8] absolute -right-3 top-7 bg-[#EAF1F9] rounded-full" />
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-3xl bg-[#142B4A] p-4 shadow-xl border border-[#234572]">
                <div className="bg-white rounded-2xl overflow-hidden border border-[#B9D1EA]">
                  <div className="bg-[#142B4A] text-white px-4 py-2.5 flex items-center justify-between text-xs">
                    <span className="font-heading font-bold">Student Portal EDUVAI</span>
                    <span className="text-[#F2B84B] font-semibold">Akun Free Tersedia</span>
                  </div>
                  <div className="p-4 bg-[#DCEAF9] space-y-3.5 text-center">
                    <SafeIllustration
                      src={LANDING_STUDY_URL}
                      alt="Siswa SMA Indonesia sedang belajar persiapan UTBK bersama EDUVAI"
                      aspectClass="aspect-[16/9]"
                      className="border-[#9EC3EA]"
                    />
                    <div className="space-y-1.5 px-1">
                      <div className="font-heading font-bold text-base text-[#142B4A]">
                        Dashboard Personal Siswa SMA/SMK/MA
                      </div>
                      <p className="text-xs text-[#334155] leading-relaxed">
                        Profil, hasil Diagnostic Test, Study Plan, dan riwayat Try Out tampil otomatis
                        sesuai akun pribadimu setelah login.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        isAuthenticated ? onEnterPortal('dashboard') : onOpenAuth('login')
                      }
                      className="w-full py-2.5 rounded-xl bg-[#1674C8] hover:bg-[#125FA4] text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      {isAuthenticated ? 'Buka Dashboard Saya →' : 'Login / Daftar Gratis →'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section: Pricing Plans */}
      <section id="paket" className="py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#142B4A] text-balance">
              Pilih Paket yang Sesuai dengan Kebutuhanmu
            </h2>
            <p className="text-slate-600 mt-2 text-sm sm:text-base">
              Mulai dengan akun <strong>Gratis ({adminConfig.freePracticeLimit}x uji coba fitur)</strong>,
              lalu upgrade kapan saja bila membutuhkan kelas Zoom & kuota tanpa batas.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch">
            {paidPlans.map((plan) => (
              <div
                key={plan.id}
                className={`relative rounded-3xl bg-white flex flex-col justify-between transition-all overflow-visible ${
                  plan.popular
                    ? 'border-2 border-[#1674C8] shadow-xl shadow-[#1674C8]/15'
                    : 'border border-[#B9D1EA] shadow-sm hover:shadow-md'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-10 px-4 py-1 rounded-full bg-[#F2B84B] text-[#142B4A] text-xs font-bold shadow-xs whitespace-nowrap">
                    Paling Populer
                  </div>
                )}

                <div>
                  <div
                    className={`rounded-t-[22px] p-6 sm:p-7 pb-5 border-b ${
                      plan.id === 'GROW'
                        ? 'bg-[#142B4A] text-white border-[#1E3B63]'
                        : plan.id === 'INTENSIVE'
                        ? 'bg-[#FDF1D0] text-[#142B4A] border-[#E5B852]'
                        : 'bg-[#DCEAF9] text-[#142B4A] border-[#ADCBE9]'
                    }`}
                  >
                    <h3 className="font-heading text-lg font-extrabold tracking-tight">
                      {plan.displayName}
                    </h3>
                    <p
                      className={`text-xs sm:text-sm mt-1 ${
                        plan.id === 'GROW' ? 'text-[#BAE0FF]' : 'text-[#334155]'
                      }`}
                    >
                      {plan.tagline}
                    </p>

                    <div className="mt-4 flex items-baseline gap-1.5">
                      <span
                        className={`font-heading text-3xl font-extrabold font-mono-num ${
                          plan.id === 'GROW' ? 'text-[#F2B84B]' : 'text-[#059669]'
                        }`}
                      >
                        {plan.priceFormatted}
                      </span>
                      <span
                        className={`text-sm font-medium ${
                          plan.id === 'GROW' ? 'text-slate-300' : 'text-slate-600'
                        }`}
                      >
                        / bulan
                      </span>
                    </div>
                  </div>

                  <div className="p-6 sm:p-7 pt-5">
                    <ul className="space-y-3.5">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5 text-sm text-[#142B4A]">
                          <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="px-6 sm:px-7 pb-7">
                  <button
                    type="button"
                    onClick={() =>
                      isAuthenticated
                        ? onEnterPortal('subscription')
                        : onOpenAuth('register', plan.id)
                    }
                    className={`w-full py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer active:scale-[0.98] ${
                      plan.popular
                        ? 'bg-[#1674C8] hover:bg-[#125FA4] text-white shadow-sm'
                        : 'bg-[#DCEAF9] hover:bg-[#142B4A] text-[#142B4A] hover:text-white border border-[#9EC3EA]'
                    }`}
                  >
                    Pilih Paket
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 bg-[#DCEAF9] border border-[#96BFE8] rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
            <div className="text-sm text-[#142B4A]">
              <strong>Belum yakin?</strong> Daftar akun <strong>EDUVAI FREE TRIAL</strong> gratis
              dengan {adminConfig.freeAiLimit}x AI Assistant (kualitas penuh),{' '}
              {adminConfig.freePracticeLimit}x latihan Bank Soal dasar, {adminConfig.freeTryOutLimit}x
              Try Out, serta Video Rekaman Mentoring tanpa biaya.
            </div>
            <button
              type="button"
              onClick={() =>
                isAuthenticated ? onEnterPortal('dashboard') : onOpenAuth('register', 'FREE')
              }
              className="px-5 py-2.5 rounded-xl bg-[#142B4A] text-white text-xs sm:text-sm font-semibold shrink-0 cursor-pointer"
            >
              Buat Akun Gratis →
            </button>
          </div>
        </div>
      </section>

      {/* Section: Testimoni */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 bg-white border-y border-[#C5D8ED]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#142B4A]">
              Cerita Siswa Meraih PTN Impian
            </h2>
            <p className="text-slate-600 mt-2 text-sm sm:text-base">
              Persiapan terukur dari diagnostik awal hingga lolos seleksi PTN.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="rounded-2xl bg-[#DCEAF9] border border-[#A8C8EC] p-6 flex flex-col justify-between gap-5 shadow-2xs"
              >
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-[#1674C8] font-mono-num">
                    {t.beforeAfter}
                  </div>
                  <p className="text-sm text-[#142B4A] leading-relaxed">“{t.quote}”</p>
                </div>
                <div className="flex items-center gap-3 pt-3 border-t border-[#B5D1EE]">
                  <div className="w-10 h-10 rounded-full bg-[#142B4A] text-white font-heading font-bold text-xs flex items-center justify-center shrink-0">
                    {t.initials}
                  </div>
                  <div>
                    <div className="font-heading font-bold text-sm text-[#142B4A]">{t.name}</div>
                    <div className="text-xs text-[#334155]">{t.accepted}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section: FAQ */}
      <section id="faq" className="py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#142B4A]">
              Pertanyaan yang Sering Diajukan
            </h2>
          </div>

          <div className="space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={item.q} className="bg-white rounded-2xl border border-[#C3D7ED] overflow-hidden shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-[#E8F1FA] transition-colors"
                  >
                    <span className="font-heading font-semibold text-sm sm:text-base text-[#142B4A]">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-500 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180 text-[#1674C8]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-[#334155] leading-relaxed bg-[#E8F1FA]/55 border-t border-[#C9DDF6] pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-6">
        <div className="bg-gradient-to-b from-[#F4F8FD] to-[#E8F1FA] pt-10 pb-8 px-4 sm:px-6 lg:px-8 border-t border-slate-200/70">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#142B4A] leading-tight">
                Learn Smarter.
                <br />
                Prepare Better.
                <br />
                Reach <span className="text-[#1674C8]">Your PTN.</span>
              </h2>
            </div>
            <div className="flex items-center gap-6">
              <GraduationCap className="w-20 h-20 text-[#1674C8]/30 hidden sm:block" />
              <button
                type="button"
                onClick={() =>
                  isAuthenticated ? onEnterPortal('dashboard') : onOpenAuth('register')
                }
                className="px-6 py-3.5 rounded-xl bg-[#142B4A] hover:bg-[#1E3B63] text-white font-semibold text-sm shadow-md transition-all cursor-pointer"
              >
                Mulai Persiapan Gratis →
              </button>
            </div>
          </div>
        </div>

        <div className="bg-[#142B4A] text-white py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-5 space-y-4">
              <EduvaiLogo variant="on-dark" size="md" />
              <p className="text-sm text-slate-300 leading-relaxed max-w-sm">
                Layanan persiapan UTBK All-in-One melalui Intensive Mentoring dan AI Learning untuk
                meraih masa depan lebih baik.
              </p>
            </div>

            <div className="md:col-span-4 space-y-3">
              <h3 className="font-heading font-semibold text-sm text-white">Kontak Kami</h3>
              <ul className="space-y-2 text-sm text-slate-300">
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#F2B84B]" />
                  <span>info@eduvai.id</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#F2B84B]" />
                  <span>0812-3456-7890</span>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h3 className="font-heading font-semibold text-sm text-white">Tautan</h3>
              <ul className="space-y-2 text-sm text-slate-300">
                <li>
                  <button type="button" onClick={() => setLegalModal('about')} className="hover:text-white transition-colors cursor-pointer">
                    Tentang Kami
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => setLegalModal('terms')} className="hover:text-white transition-colors cursor-pointer">
                    Syarat Layanan
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => setLegalModal('privacy')} className="hover:text-white transition-colors cursor-pointer">
                    Kebijakan Privasi
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="max-w-7xl mx-auto mt-10 pt-6 border-t border-white/10 text-xs text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-2">
            <span>© 2026 EDUVAI Indonesia. Seluruh hak cipta dilindungi.</span>
            <span>All-in-One UTBK Preparation Platform</span>
          </div>
        </div>
      </footer>

      {legalModal && (
        <div className="fixed inset-0 z-50 bg-[#142B4A]/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-lg font-bold text-[#142B4A]">
                {legalModal === 'about'
                  ? 'Tentang EDUVAI'
                  : legalModal === 'terms'
                  ? 'Syarat Layanan EDUVAI'
                  : 'Kebijakan Privasi EDUVAI'}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              {legalModal === 'about' &&
                'EDUVAI adalah platform persiapan UTBK-SNBT 2026 All-in-One untuk siswa SMA/SMK/MA yang memadukan AI Learning Assistant, Bank Soal 7 Subtes, Simulasi Try Out 160 soal, Live Class, dan Intensive Mentoring.'}
              {legalModal === 'terms' &&
                'Pendaftaran akun EDUVAI gratis dan langsung mendapatkan kuota uji coba fitur. Skor Try Out merupakan estimasi internal EDUVAI untuk evaluasi belajar, bukan skala nilai resmi SNPMB.'}
              {legalModal === 'privacy' &&
                'Data profil, jawaban Try Out, Study Plan, dan riwayat AI disimpan secara terisolasi per akun di server EDUVAI dan tidak dibagikan ke pihak ketiga.'}
            </p>
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="px-5 py-2.5 rounded-xl bg-[#142B4A] text-white text-sm font-semibold cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
