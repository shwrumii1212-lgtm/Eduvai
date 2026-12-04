import React, { useMemo, useState } from 'react';
import {
  Bell,
  BookOpen,
  Bot,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  CreditCard,
  Home,
  LayoutDashboard,
  LineChart,
  LogIn,
  LogOut,
  Menu,
  Search,
  Settings,
  ShieldCheck,
  Stethoscope,
  User,
  UserPlus,
  Users,
  Video,
  X,
} from 'lucide-react';
import { EduvaiLogo } from './EduvaiLogo';
import { EduvaiAppState, FeatureKey, PortalPage } from '../types/eduvai';
import { canAccessFeature } from '../utils/featureAccess';

interface PortalLayoutProps {
  isAuthenticated: boolean;
  state: EduvaiAppState | null;
  saveStatus: 'saved' | 'saving' | 'error';
  activePage: PortalPage;
  onNavigate: (page: PortalPage) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onBackToLanding: () => void;
  onLogout: () => void;
  onMarkAllNotificationsRead: () => void;
  children: React.ReactNode;
}

const PRIMARY_NAV: {
  id: PortalPage;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  featureCheck?: FeatureKey;
  badgeType?: 'FREE' | 'PREMIUM';
}[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'question-bank', label: 'Bank Soal & Subtes', icon: BookOpen, badgeType: 'FREE' },
  {
    id: 'diagnostic-test',
    label: 'Diagnostic Test',
    icon: Stethoscope,
    featureCheck: 'diagnostic_test',
    badgeType: 'PREMIUM',
  },
  { id: 'study-plan', label: 'Study Plan', icon: Calendar, badgeType: 'FREE' },
  { id: 'try-out-center', label: 'Try Out Center', icon: ClipboardCheck, badgeType: 'FREE' },
  { id: 'ai-learning', label: 'AI Learning', icon: Bot, badgeType: 'FREE' },
  {
    id: 'live-class',
    label: 'Live Class',
    icon: Video,
    featureCheck: 'live_class_zoom',
    badgeType: 'PREMIUM',
  },
  { id: 'mentoring', label: 'Mentoring', icon: Users, badgeType: 'FREE' },
  { id: 'progress-tracker', label: 'Progress Tracker', icon: LineChart, badgeType: 'FREE' },
];

const SEARCH_ENTRIES: { label: string; keywords: string; page: PortalPage }[] = [
  { label: 'Dashboard Siswa', keywords: 'beranda ringkasan onboarding jadwal', page: 'dashboard' },
  { label: 'Bank Soal & 7 Subtes Resmi', keywords: 'tps literasi pu ppu pbm pk pm', page: 'question-bank' },
  { label: 'Diagnostic Test (20 Soal)', keywords: 'tes awal analisis kelemahan subtes', page: 'diagnostic-test' },
  { label: 'Study Plan & Kalender', keywords: 'jadwal target mingguan checklist', page: 'study-plan' },
  { label: 'Try Out Center (160 Soal / 195 Menit)', keywords: 'simulasi ujian utbk timer subtes', page: 'try-out-center' },
  { label: 'Hasil & Evaluasi Try Out', keywords: 'skor estimasi irt kategori kemampuan', page: 'try-out-result' },
  { label: 'AI Study Assistant', keywords: 'chat tutor pembahasan latex rumus', page: 'ai-learning' },
  { label: 'Live Class Zoom & Rekaman', keywords: 'kelas mentor zoom rekaman', page: 'live-class' },
  { label: 'Intensive Mentoring', keywords: 'video rekaman group personal zoom', page: 'mentoring' },
  { label: 'Progress Tracker', keywords: 'grafik perkembangan target ptn', page: 'progress-tracker' },
];

export const PortalLayout: React.FC<PortalLayoutProps> = ({
  isAuthenticated,
  state,
  saveStatus,
  activePage,
  onNavigate,
  onOpenAuth,
  onBackToLanding,
  onLogout,
  onMarkAllNotificationsRead,
  children,
}) => {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const unreadCount = state ? state.notifications.filter((n) => !n.read).length : 0;

  const filteredSearch = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return SEARCH_ENTRIES.filter(
      (item) =>
        item.label.toLowerCase().includes(q) || item.keywords.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [searchQuery]);

  const handleSelectNav = (page: PortalPage) => {
    onNavigate(page);
    setMobileDrawerOpen(false);
    setNotifOpen(false);
    setProfileMenuOpen(false);
  };

  const activePkg = state?.student.activePackage ?? 'FREE';

  const renderSidebarLinks = () => (
    <div className="flex flex-col h-full">
      <div className="p-5 pb-4">
        <button
          type="button"
          onClick={onBackToLanding}
          className="w-full flex justify-center cursor-pointer"
          title="Kembali ke Beranda EDUVAI"
        >
          <EduvaiLogo variant="on-dark" size="sm" className="w-full" />
        </button>
      </div>

      {/* ONLY Primary Learning Navigation in Sidebar (#6) */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {PRIMARY_NAV.map((item) => {
          const Icon = item.icon;
          const isActive =
            activePage === item.id ||
            (item.id === 'try-out-center' && activePage === 'try-out-result');
          const isLocked = item.featureCheck
            ? !canAccessFeature(activePkg, item.featureCheck)
            : false;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectNav(item.id)}
              className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#1674C8] text-white shadow-sm'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.badgeType === 'PREMIUM' && isLocked && (
                <span className="px-1.5 py-0.5 rounded bg-[#F2B84B]/20 text-[#F2B84B] text-[9px] font-bold tracking-wide shrink-0">
                  PRO
                </span>
              )}
            </button>
          );
        })}

        {isAuthenticated && state?.student.role === 'admin' && (
          <>
            <div className="my-3 border-t border-white/15" />
            <button
              type="button"
              onClick={() => handleSelectNav('admin-panel')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                activePage === 'admin-panel'
                  ? 'bg-[#F2B84B] text-[#142B4A] font-bold shadow-sm'
                  : 'text-[#F2B84B] hover:bg-white/10'
              }`}
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span className="truncate">Admin Kuota</span>
            </button>
          </>
        )}
      </nav>

      <div className="p-3 border-t border-white/15">
        <button
          type="button"
          onClick={onBackToLanding}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-all cursor-pointer"
        >
          <Home className="w-4 h-4 shrink-0" />
          <span>Beranda Publik</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#E7EFF8] flex text-[#142B4A]">
      {/* Desktop Navy Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[#142B4A] text-white z-30 shadow-lg">
        {renderSidebarLinks()}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#142B4A]/60 backdrop-blur-xs"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#142B4A] text-white h-full z-10 shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg bg-white/10 text-white hover:bg-white/20 cursor-pointer"
              aria-label="Tutup Navigasi"
            >
              <X className="w-5 h-5" />
            </button>
            {renderSidebarLinks()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-[#C5D8ED] px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 shadow-[0_2px_10px_-6px_rgba(20,43,74,0.12)]">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#B9D1EA] text-[#142B4A] hover:bg-[#E8F1FA] cursor-pointer shrink-0"
              aria-label="Buka Menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#1674C8] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari subtes atau fitur belajar..."
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#E8F1FA] border border-[#B9D1EA] text-sm text-[#142B4A] placeholder:text-slate-500 focus:outline-none focus:border-[#1674C8] focus:bg-white transition-colors"
              />
              {filteredSearch.length > 0 && (
                <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl border border-slate-200 shadow-xl py-2 z-40">
                  {filteredSearch.map((item) => (
                    <button
                      key={item.page}
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        handleSelectNav(item.page);
                      }}
                      className="w-full px-4 py-2 text-left text-sm hover:bg-[#E8F1FA] text-[#142B4A] flex items-center justify-between cursor-pointer"
                    >
                      <span className="font-medium">{item.label}</span>
                      <span className="text-xs text-[#1674C8]">Buka →</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            {isAuthenticated && state ? (
              <>
                <span className="hidden md:inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                  <CheckCircle2
                    className={`w-3.5 h-3.5 ${
                      saveStatus === 'error'
                        ? 'text-rose-500'
                        : saveStatus === 'saving'
                        ? 'text-amber-500'
                        : 'text-emerald-600'
                    }`}
                  />
                  <span>
                    {saveStatus === 'saving'
                      ? 'Menyimpan...'
                      : saveStatus === 'error'
                      ? 'Gagal sinkronisasi'
                      : 'Tersimpan di server'}
                  </span>
                </span>

                <button
                  type="button"
                  onClick={() => handleSelectNav('subscription')}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#DCEAF9] hover:bg-[#CDE1F7] border border-[#ADCBE9] text-[#142B4A] text-xs font-semibold transition-colors cursor-pointer"
                >
                  <span className="text-[#1674C8] font-bold">
                    EDUVAI {state.student.activePackage}
                  </span>
                </button>

                {/* Notifications Popover */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen((prev) => !prev);
                      setProfileMenuOpen(false);
                    }}
                    className="relative p-2.5 rounded-xl border border-[#B9D1EA] bg-white hover:bg-[#E8F1FA] text-[#142B4A] cursor-pointer"
                    aria-label="Notifikasi"
                  >
                    <Bell className="w-4 h-4" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#F2B84B] text-[#142B4A] text-[10px] font-bold flex items-center justify-center">
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  {notifOpen && (
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-slate-200 shadow-xl p-4 z-40 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-heading font-bold text-sm text-[#142B4A]">
                          Notifikasi
                        </span>
                        <button
                          type="button"
                          onClick={onMarkAllNotificationsRead}
                          className="text-xs text-[#1674C8] font-medium hover:underline cursor-pointer"
                        >
                          Tandai semua dibaca
                        </button>
                      </div>
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {state.notifications.slice(0, 4).map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => handleSelectNav(n.targetPage ?? 'notifications')}
                            className={`w-full text-left p-2.5 rounded-xl border transition-colors cursor-pointer ${
                              n.read
                                ? 'bg-white border-slate-100 hover:bg-slate-50'
                                : 'bg-[#E8F1FA]/60 border-[#D4E4F7] hover:bg-[#E8F1FA]'
                            }`}
                          >
                            <div className="text-xs font-semibold text-[#142B4A]">{n.title}</div>
                            <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">
                              {n.description}
                            </div>
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSelectNav('notifications')}
                        className="w-full py-2 rounded-xl bg-[#F4F8FD] hover:bg-[#E8F1FA] text-xs font-semibold text-[#142B4A] cursor-pointer"
                      >
                        Lihat Semua Notifikasi
                      </button>
                    </div>
                  )}
                </div>

                {/* User Photo/Name Dropdown containing Profile, Subscription, Notifications, Settings, Logout (#6) */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen((prev) => !prev);
                      setNotifOpen(false);
                    }}
                    className="flex items-center gap-2 pl-1.5 pr-2.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 cursor-pointer"
                  >
                    <div className="w-7 h-7 rounded-lg bg-[#142B4A] text-white text-xs font-bold flex items-center justify-center">
                      {state.student.avatarInitials}
                    </div>
                    <span className="hidden sm:inline text-xs font-semibold text-[#142B4A] max-w-[110px] truncate">
                      {state.student.name}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  {profileMenuOpen && (
                    <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl border border-slate-200 shadow-xl py-2 z-40">
                      <div className="px-4 py-2.5 border-b border-slate-100">
                        <div className="font-heading font-bold text-sm text-[#142B4A]">
                          {state.student.name}
                        </div>
                        <div className="text-xs text-slate-500 font-mono-num truncate">
                          {state.student.phone || state.student.email}
                        </div>
                        <div className="text-[11px] font-semibold text-[#1674C8] mt-0.5">
                          Paket {state.student.activePackage} ·{' '}
                          {state.student.role === 'admin' ? 'Admin' : 'Siswa'}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSelectNav('profile')}
                        className="w-full px-4 py-2 text-left text-xs font-medium text-[#142B4A] hover:bg-[#F4F8FD] flex items-center gap-2.5 cursor-pointer"
                      >
                        <User className="w-3.5 h-3.5 text-[#1674C8]" />
                        <span>My Profile</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectNav('subscription')}
                        className="w-full px-4 py-2 text-left text-xs font-medium text-[#142B4A] hover:bg-[#F4F8FD] flex items-center gap-2.5 cursor-pointer"
                      >
                        <CreditCard className="w-3.5 h-3.5 text-[#1674C8]" />
                        <span>My Subscription</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectNav('notifications')}
                        className="w-full px-4 py-2 text-left text-xs font-medium text-[#142B4A] hover:bg-[#F4F8FD] flex items-center justify-between cursor-pointer"
                      >
                        <span className="flex items-center gap-2.5">
                          <Bell className="w-3.5 h-3.5 text-[#1674C8]" />
                          <span>Notifications</span>
                        </span>
                        {unreadCount > 0 && (
                          <span className="px-1.5 py-0.5 rounded bg-[#F2B84B] text-[#142B4A] text-[10px] font-bold">
                            {unreadCount}
                          </span>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectNav('settings')}
                        className="w-full px-4 py-2 text-left text-xs font-medium text-[#142B4A] hover:bg-[#F4F8FD] flex items-center gap-2.5 cursor-pointer"
                      >
                        <Settings className="w-3.5 h-3.5 text-[#1674C8]" />
                        <span>Settings</span>
                      </button>

                      <div className="my-1 border-t border-slate-100" />
                      <button
                        type="button"
                        onClick={onLogout}
                        className="w-full px-4 py-2 text-left text-xs font-semibold text-rose-600 hover:bg-rose-50 flex items-center gap-2.5 cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Logout</span>
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-[#142B4A] cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Login</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('register')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#142B4A] hover:bg-[#1E3B63] text-xs font-semibold text-white cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Daftar Gratis</span>
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-20 lg:pb-8 max-w-[1400px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Compact Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#C5D8ED] px-2 py-1.5 grid grid-cols-5 gap-1 shadow-[0_-4px_12px_-6px_rgba(20,43,74,0.12)]">
        {[
          { id: 'dashboard' as PortalPage, label: 'Dashboard', icon: LayoutDashboard },
          { id: 'question-bank' as PortalPage, label: 'Subtes', icon: BookOpen },
          { id: 'try-out-center' as PortalPage, label: 'Try Out', icon: ClipboardCheck },
          { id: 'ai-learning' as PortalPage, label: 'AI Tutor', icon: Bot },
          { id: 'mentoring' as PortalPage, label: 'Mentoring', icon: Users },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activePage === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleSelectNav(tab.id)}
              className={`flex flex-col items-center justify-center py-1 rounded-lg text-[10px] font-medium cursor-pointer ${
                active ? 'text-[#1674C8] bg-[#DCEAF9] font-semibold' : 'text-slate-500'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
