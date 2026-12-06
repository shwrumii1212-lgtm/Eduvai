import React, { useEffect, useState } from 'react';
import {
  Bell,
  Check,
  CreditCard,
  RotateCcw,
  Save,
  Settings,
  ShieldCheck,
  User,
  Users,
} from 'lucide-react';
import { getPackagePlans, getTryOutQuotaSummary } from '../data/eduvaiData';
import { fetchAllCloudUsersForAdmin, saveCloudAdminConfig } from '../services/firebaseSync';
import {
  AdminQuotaConfig,
  EduvaiAppState,
  PackageTier,
  PortalPage,
  StudentProfile,
} from '../types/eduvai';
import { EMPTY_STATE_STUDY_URL } from '../data/visualAssets';
import { EmptyStatePanel } from './VisualHelpers';

interface ProfileViewProps {
  student: StudentProfile;
  onUpdateProfile: (updates: Partial<StudentProfile>) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ student, onUpdateProfile }) => {
  const [form, setForm] = useState(student);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setForm(student);
  }, [student]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const initials = form.name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase() ?? '')
      .join('');
    onUpdateProfile({
      ...form,
      avatarInitials: initials || 'ED',
      profileCompleted: Boolean(form.name.trim() && form.school.trim() && form.targetPtn.trim()),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="bg-white rounded-2xl border border-[#C3D7ED] p-6 flex items-center gap-4 shadow-sm">
        <div className="w-14 h-14 rounded-2xl bg-[#142B4A] text-[#F2B84B] font-heading font-bold text-xl flex items-center justify-center shrink-0">
          {student.avatarInitials}
        </div>
        <div>
          <h1 className="font-heading text-xl font-bold text-[#142B4A]">Profil Siswa</h1>
          <p className="text-sm text-[#475569]">
            Data profil dan target PTN tersimpan otomatis ke database akunmu.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white rounded-2xl border border-[#C3D7ED] p-6 space-y-4 shadow-sm"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#142B4A] mb-1">
              Nama Lengkap
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-[#B9D1EA] bg-[#F8FBFF] text-sm focus:outline-none focus:border-[#1674C8]"
            />
          </div>
          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <label className="block text-xs font-semibold text-[#142B4A]">
                Nomor HP (Akun Utama)
              </label>
              {student.phoneVerified && (
                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#DCFCE7] text-[#065F46] border border-[#86EFAC]">
                  Terverifikasi SMS
                </span>
              )}
            </div>
            <input
              type="tel"
              value={form.phone}
              disabled
              className="w-full px-4 py-2.5 rounded-xl border border-[#C3D7ED] bg-[#DCEAF9]/55 text-[#334155] font-mono-num text-sm"
            />
            <p className="mt-1 text-[11px] text-[#475569]">
              Terhubung permanen (1 Nomor HP hanya untuk 1 Akun EDUVAI).
            </p>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#142B4A] mb-1">
              Email (Opsional)
            </label>
            <input
              type="email"
              value={form.email ?? ''}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="nama@email.com"
              className="w-full px-4 py-2.5 rounded-xl border border-[#B9D1EA] bg-[#F8FBFF] text-sm focus:outline-none focus:border-[#1674C8]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#142B4A] mb-1">
              Asal Sekolah (SMA/SMK/MA)
            </label>
            <input
              type="text"
              value={form.school}
              onChange={(e) => setForm({ ...form, school: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-[#B9D1EA] bg-[#F8FBFF] text-sm focus:outline-none focus:border-[#1674C8]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#142B4A] mb-1">
              Target Skor Estimasi
            </label>
            <input
              type="number"
              value={form.targetScore}
              onChange={(e) => setForm({ ...form, targetScore: Number(e.target.value) })}
              className="w-full px-4 py-2.5 rounded-xl border border-[#B9D1EA] bg-[#F8FBFF] text-sm font-mono-num focus:outline-none focus:border-[#1674C8]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#142B4A] mb-1">
              Target PTN Utama
            </label>
            <input
              type="text"
              value={form.targetPtn}
              onChange={(e) => setForm({ ...form, targetPtn: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-[#B9D1EA] bg-[#F8FBFF] text-sm focus:outline-none focus:border-[#1674C8]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#142B4A] mb-1">
              Program Studi Impian
            </label>
            <input
              type="text"
              value={form.targetMajor}
              onChange={(e) => setForm({ ...form, targetMajor: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-[#B9D1EA] bg-[#F8FBFF] text-sm focus:outline-none focus:border-[#1674C8]"
            />
          </div>
        </div>

        <div className="pt-2 flex items-center justify-between gap-3">
          {saved ? (
            <span className="text-xs font-semibold text-[#065F46] bg-[#DCFCE7] border border-[#86EFAC] px-3 py-1 rounded-lg flex items-center gap-1.5">
              <Check className="w-4 h-4" /> Perubahan profil tersimpan di server!
            </span>
          ) : (
            <span className="text-xs text-[#475569]">
              Inisial avatar: <strong className="text-[#142B4A]">{student.avatarInitials}</strong>
            </span>
          )}
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#1674C8] hover:bg-[#125FA4] text-white text-sm font-semibold flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Simpan Profil</span>
          </button>
        </div>
      </form>
    </div>
  );
};

interface SubscriptionViewProps {
  state: EduvaiAppState | null;
  adminConfig: AdminQuotaConfig;
  quotaRedirectNotice?: { title: string; message: string } | null;
  onDismissNotice?: () => void;
  onChangePackage: (pkg: PackageTier) => void;
  onRenewSubscription: () => void;
  onOpenAuth?: (mode: 'login' | 'register', preselectedPackage?: PackageTier) => void;
}

export const SubscriptionView: React.FC<SubscriptionViewProps> = ({
  state,
  adminConfig,
  quotaRedirectNotice,
  onDismissNotice,
  onChangePackage,
  onRenewSubscription,
  onOpenAuth,
}) => {
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const plans = getPackagePlans(adminConfig);
  const activePkg: PackageTier = state?.student.activePackage ?? 'FREE';
  const tryOutQuota = state ? getTryOutQuotaSummary(state, adminConfig) : null;

  const handleSelect = (pkg: PackageTier) => {
    if (!state) {
      onOpenAuth?.('register', pkg);
      return;
    }
    onChangePackage(pkg);
    setStatusBanner(
      `Paket berhasil diubah ke EDUVAI ${pkg} untuk periode 30 hari baru! Seluruh akses sesuai paket langsung terbuka otomatis.`
    );
    setTimeout(() => setStatusBanner(null), 5000);
  };

  const handleRenew = () => {
    if (!state || !tryOutQuota) return;
    onRenewSubscription();
    setStatusBanner(
      `Langganan EDUVAI ${activePkg} diperpanjang 30 hari! Kuota Try Out kembali penuh (${tryOutQuota.limit} dari ${tryOutQuota.limit} Try Out tersisa).`
    );
    setTimeout(() => setStatusBanner(null), 4000);
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#DCEAF9] rounded-2xl border border-[#9EC3EA] p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-white border border-[#9EC3EA] text-[#1674C8] flex items-center justify-center shrink-0">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-heading text-xl font-extrabold text-[#142B4A]">
              Pilihan Paket & Langganan EDUVAI
            </h1>
            <p className="text-xs sm:text-sm text-[#334155]">
              {!state ? (
                'Pilih paket berbayar untuk membuka seluruh Bank Soal HOTS, Try Out, Live Class Zoom, dan Mentoring.'
              ) : (
                <>
                  Paket saat ini:{' '}
                  <span className="font-bold text-[#1674C8]">EDUVAI {activePkg}</span> ·{' '}
                  {activePkg === 'FREE'
                    ? 'Akun Gratis Aktif — Upgrade untuk membuka semua fitur terkunci'
                    : `Berlaku hingga ${state.student.packageExpiresAt} (${tryOutQuota?.daysRemaining ?? 30} hari tersisa)`}
                </>
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {tryOutQuota && (
            <div className="px-4 py-2 rounded-xl bg-white border border-[#9EC3EA] text-xs font-semibold text-[#142B4A] font-mono-num">
              {tryOutQuota.label}
            </div>
          )}
          {state && activePkg !== 'FREE' && (
            <button
              type="button"
              onClick={handleRenew}
              className="px-4 py-2 rounded-xl bg-[#142B4A] hover:bg-[#1E3B63] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Perpanjang Periode 30 Hari</span>
            </button>
          )}
        </div>
      </div>

      {quotaRedirectNotice && (
        <div className="px-5 py-4 rounded-2xl bg-[#FDF1D0] border border-[#E5B852] flex items-start justify-between gap-4 shadow-xs">
          <div className="space-y-1 text-[#142B4A]">
            <div className="font-heading font-bold text-sm">{quotaRedirectNotice.title}</div>
            <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
              {quotaRedirectNotice.message}
            </p>
          </div>
          {onDismissNotice && (
            <button
              type="button"
              onClick={onDismissNotice}
              className="px-2.5 py-1 rounded-lg bg-white hover:bg-slate-50 border border-[#E5B852] text-xs font-semibold text-[#142B4A] shrink-0 cursor-pointer"
            >
              Tutup
            </button>
          )}
        </div>
      )}

      {statusBanner && (
        <div className="px-4 py-3 rounded-xl bg-[#DCFCE7] border border-[#86EFAC] text-xs sm:text-sm font-semibold text-[#065F46]">
          {statusBanner}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 items-stretch">
        {plans.map((plan) => {
          const isCurrent = Boolean(state) && activePkg === plan.id;
          const headerTone =
            plan.id === 'FREE'
              ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#142B4A]'
              : plan.id === 'LITE'
              ? 'bg-[#DCEAF9] border-[#9EC3EA] text-[#142B4A]'
              : plan.id === 'GROW'
              ? 'bg-[#142B4A] border-[#142B4A] text-white'
              : 'bg-[#FDF1D0] border-[#E5B852] text-[#142B4A]';

          return (
            <div
              key={plan.id}
              className={`rounded-2xl overflow-hidden flex flex-col justify-between transition-all bg-white ${
                isCurrent
                  ? 'border-2 border-[#1674C8] shadow-md'
                  : 'border border-[#C3D7ED] shadow-sm'
              }`}
            >
              <div>
                <div className={`p-5 border-b ${headerTone}`}>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-heading text-base font-extrabold">{plan.name}</h2>
                    {isCurrent && (
                      <span className="px-2.5 py-0.5 rounded-lg bg-white text-[#1674C8] text-[11px] font-bold">
                        Aktif
                      </span>
                    )}
                  </div>
                  <p
                    className={`text-xs mt-1 ${
                      plan.id === 'GROW' ? 'text-slate-300' : 'text-[#475569]'
                    }`}
                  >
                    {plan.tagline}
                  </p>

                  <div className="mt-3">
                    <span
                      className={`font-heading text-2xl font-extrabold font-mono-num ${
                        plan.id === 'GROW' ? 'text-[#F2B84B]' : 'text-emerald-700'
                      }`}
                    >
                      {plan.priceFormatted}
                    </span>
                    {plan.priceMonthly > 0 && (
                      <span
                        className={`text-xs ${
                          plan.id === 'GROW' ? 'text-slate-300' : 'text-[#475569]'
                        }`}
                      >
                        {' '}
                        / bulan
                      </span>
                    )}
                  </div>
                </div>

                <ul className="p-5 space-y-2">
                  {plan.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2 text-xs text-[#334155] leading-snug"
                    >
                      <Check className="w-4 h-4 text-[#1674C8] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-5 pt-0">
                <button
                  type="button"
                  disabled={isCurrent}
                  onClick={() => handleSelect(plan.id)}
                  className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isCurrent
                      ? 'bg-[#DCEAF9] text-[#1674C8] cursor-default'
                      : 'bg-[#1674C8] hover:bg-[#125FA4] text-white'
                  }`}
                >
                  {isCurrent
                    ? 'Paket Aktif'
                    : !state
                    ? plan.id === 'FREE'
                      ? 'Daftar Akun Gratis'
                      : `Pilih ${plan.name}`
                    : plan.id === 'FREE'
                    ? 'Kembali ke Gratis'
                    : `Aktifkan ${plan.name}`}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface NotificationsViewProps {
  state: EduvaiAppState;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onNavigate: (page: PortalPage) => void;
}

export const NotificationsView: React.FC<NotificationsViewProps> = ({
  state,
  onMarkRead,
  onMarkAllRead,
  onNavigate,
}) => {
  return (
    <div className="max-w-3xl space-y-5">
      <div className="bg-white rounded-2xl border border-[#C3D7ED] p-6 flex items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#DCEAF9] border border-[#9EC3EA] text-[#1674C8] flex items-center justify-center">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-heading text-xl font-bold text-[#142B4A]">Notifikasi Belajar</h1>
            <p className="text-xs text-[#475569]">
              Pengingat kelas, hasil Try Out, dan informasi kuota akunmu.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onMarkAllRead}
          className="px-3.5 py-2 rounded-xl bg-[#DCEAF9] border border-[#9EC3EA] hover:bg-[#CFE3F8] text-[#142B4A] text-xs font-semibold cursor-pointer"
        >
          Tandai Semua Dibaca
        </button>
      </div>

      {state.notifications.length === 0 ? (
        <EmptyStatePanel
          imageSrc={EMPTY_STATE_STUDY_URL}
          imageAlt="Ilustrasi notifikasi belajar EDUVAI"
          title="Belum Ada Notifikasi Baru"
          description="Pengingat kelas Live Zoom, hasil Try Out, dan pembaruan kuota belajarmu akan muncul di sini."
          className="bg-white border-[#B9D1EA] shadow-sm"
        />
      ) : (
        <div className="bg-white rounded-2xl border border-[#C3D7ED] divide-y divide-[#DCEAF9] shadow-sm overflow-hidden">
          {state.notifications.map((n) => (
            <div
              key={n.id}
              className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                n.read ? 'bg-white' : 'bg-[#DCEAF9]/65'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  {!n.read && <span className="w-2 h-2 rounded-full bg-[#1674C8]" />}
                  <span className="font-semibold text-sm text-[#142B4A]">{n.title}</span>
                </div>
                <p className="text-xs text-[#334155] mt-1">{n.description}</p>
                <div className="text-[11px] text-[#64748B] mt-1">{n.timeAgo}</div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {!n.read && (
                  <button
                    type="button"
                    onClick={() => onMarkRead(n.id)}
                    className="px-3 py-1.5 rounded-lg border border-[#B9D1EA] bg-white text-xs font-medium text-[#334155] hover:bg-[#DCEAF9]/50 cursor-pointer"
                  >
                    Tandai Dibaca
                  </button>
                )}
                {n.targetPage && (
                  <button
                    type="button"
                    onClick={() => {
                      onMarkRead(n.id);
                      onNavigate(n.targetPage!);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#1674C8] hover:bg-[#125FA4] text-white text-xs font-semibold cursor-pointer"
                  >
                    Buka →
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

interface SettingsViewProps {
  state: EduvaiAppState;
  onUpdateSettings: (updates: Partial<EduvaiAppState['settings']>) => void;
  onResetProgress: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  state,
  onUpdateSettings,
  onResetProgress,
}) => {
  return (
    <div className="max-w-3xl space-y-6">
      <div className="bg-white rounded-2xl border border-[#C3D7ED] p-6 flex items-center gap-3.5 shadow-sm">
        <div className="w-11 h-11 rounded-2xl bg-[#DCEAF9] border border-[#9EC3EA] text-[#1674C8] flex items-center justify-center">
          <Settings className="w-5 h-5" />
        </div>
        <div>
          <h1 className="font-heading text-xl font-bold text-[#142B4A]">Pengaturan Belajar</h1>
          <p className="text-xs text-[#475569]">
            Atur preferensi pengingat, audio timer Try Out, dan target waktu harian.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#C3D7ED] p-6 space-y-5 shadow-sm">
        {[
          {
            key: 'studyReminder' as const,
            title: 'Pengingat Jadwal Study Plan',
            desc: 'Aktifkan notifikasi otomatis saat ada agenda latihan atau mentoring.',
          },
          {
            key: 'tryoutTimerSound' as const,
            title: 'Peringatan Waktu Try Out (5 Menit Terakhir)',
            desc: 'Tampilkan indikator visual tegas saat waktu ujian hampir habis.',
          },
          {
            key: 'emailDigest' as const,
            title: 'Ringkasan Progress Mingguan',
            desc: 'Catat laporan perkembangan 7 subtes setiap akhir pekan.',
          },
        ].map((item) => {
          const checked = state.settings[item.key];
          return (
            <div
              key={item.key}
              className="flex items-center justify-between gap-4 pb-4 border-b border-[#DCEAF9] last:border-b-0 last:pb-0"
            >
              <div>
                <div className="font-semibold text-sm text-[#142B4A]">{item.title}</div>
                <div className="text-xs text-[#475569] mt-0.5">{item.desc}</div>
              </div>
              <button
                type="button"
                onClick={() => onUpdateSettings({ [item.key]: !checked })}
                className={`w-12 h-7 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
                  checked ? 'bg-[#1674C8]' : 'bg-slate-300'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white transition-transform ${
                    checked ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          );
        })}

        <div className="pt-2 border-t border-[#DCEAF9] flex items-center justify-between gap-4">
          <div>
            <div className="font-semibold text-sm text-[#142B4A]">Target Belajar Harian</div>
            <div className="text-xs text-[#475569]">Durasi fokus ideal per hari</div>
          </div>
          <select
            value={state.settings.dailyTargetMinutes}
            onChange={(e) =>
              onUpdateSettings({ dailyTargetMinutes: Number(e.target.value) })
            }
            className="px-3.5 py-2 rounded-xl border border-[#B9D1EA] bg-[#F8FBFF] text-xs font-semibold text-[#142B4A]"
          >
            <option value={60}>60 menit / hari</option>
            <option value={90}>90 menit / hari</option>
            <option value={120}>120 menit / hari</option>
            <option value={180}>180 menit / hari</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#C3D7ED] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div>
          <div className="font-semibold text-sm text-[#142B4A]">
            Reset Progres Belajar Akun Ini
          </div>
          <div className="text-xs text-[#475569]">
            Mengatur ulang riwayat Diagnostic, Study Plan, dan Try Out pada akun aktif menjadi awal
            baru.
          </div>
        </div>
        <button
          type="button"
          onClick={onResetProgress}
          className="px-4 py-2.5 rounded-xl border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold flex items-center gap-2 shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Progres</span>
        </button>
      </div>
    </div>
  );
};

interface AdminPanelViewProps {
  authToken: string;
  authMode?: 'firebase' | 'server' | null;
  adminConfig: AdminQuotaConfig;
  onUpdateAdminConfig: (next: AdminQuotaConfig) => void;
}

export const AdminPanelView: React.FC<AdminPanelViewProps> = ({
  authToken,
  authMode,
  adminConfig,
  onUpdateAdminConfig,
}) => {
  const [form, setForm] = useState<AdminQuotaConfig>(adminConfig);
  const [usersList, setUsersList] = useState<
    {
      id: string;
      phone: string;
      phoneVerified?: boolean;
      email?: string;
      role: string;
      name: string;
      activePackage: string;
      tryOutCount: number;
      quotaUsage: Record<string, number>;
    }[]
  >([]);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    setForm(adminConfig);
  }, [adminConfig]);

  useEffect(() => {
    if (authMode === 'firebase') {
      fetchAllCloudUsersForAdmin()
        .then((users) => setUsersList(users))
        .catch(() => {});
      return;
    }
    if (!authToken) return;
    fetch('/api/admin/overview', {
      headers: { Authorization: `Bearer ${authToken}` },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.users) setUsersList(data.users);
      })
      .catch(() => {});
  }, [authToken, authMode]);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg('');
    try {
      if (authMode === 'firebase') {
        const saved = await saveCloudAdminConfig(form);
        onUpdateAdminConfig(saved);
        setStatusMsg(
          'Konfigurasi kuota seluruh paket (FREE, LITE, GROW, INTENSIVE) berhasil disimpan ke Cloud Firestore.'
        );
        return;
      }
      const res = await fetch('/api/admin/config', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok && data.adminConfig) {
        onUpdateAdminConfig(data.adminConfig);
        setStatusMsg(
          'Konfigurasi kuota seluruh paket (FREE, LITE, GROW, INTENSIVE) berhasil disimpan ke database server.'
        );
      } else {
        setStatusMsg(data.error ?? 'Gagal memperbarui kuota.');
      }
    } catch {
      setStatusMsg('Gagal menyimpan konfigurasi kuota.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#DCEAF9] rounded-2xl border border-[#9EC3EA] p-6 flex items-center gap-3.5 shadow-sm">
        <div className="w-12 h-12 rounded-2xl bg-[#142B4A] text-[#F2B84B] flex items-center justify-center shrink-0">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-heading text-xl font-extrabold text-[#142B4A]">
            Admin Panel — Pengaturan Kuota Semua Paket (FREE, LITE, GROW, INTENSIVE)
          </h1>
          <p className="text-xs sm:text-sm text-[#334155]">
            Atur batas kuota AI Assistant, Bank Soal, dan Try Out per paket langsung di database
            SQLite tanpa mengubah kualitas model AI.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSaveConfig}
        className="bg-white rounded-2xl border border-[#C3D7ED] p-6 space-y-6 shadow-sm"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* FREE */}
          <div className="p-4 rounded-2xl bg-[#DCFCE7]/55 border border-[#86EFAC] space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-heading font-bold text-sm text-[#142B4A]">
                EDUVAI FREE TRIAL
              </h2>
              <span className="px-2 py-0.5 rounded-md bg-[#DCFCE7] border border-[#86EFAC] text-[#065F46] text-[10px] font-bold">
                FREE
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { key: 'freeAiLimit' as const, label: 'Kuota AI (x)' },
                { key: 'freePracticeLimit' as const, label: 'Latihan Soal (x)' },
                { key: 'freeTryOutLimit' as const, label: 'Kuota Try Out (x)' },
              ].map((field) => (
                <div key={field.key}>
                  <label className="block text-[11px] font-semibold text-[#142B4A] mb-1">
                    {field.label}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={form[field.key]}
                    onChange={(e) =>
                      setForm({ ...form, [field.key]: Math.max(1, Number(e.target.value) || 1) })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#86EFAC] bg-white text-sm font-mono-num font-bold text-[#142B4A]"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* LITE */}
          <div className="p-4 rounded-2xl bg-[#DCEAF9] border border-[#9EC3EA] space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-heading font-bold text-sm text-[#142B4A]">
                EDUVAI LITE (Rp25.000/bln)
              </h2>
              <span className="px-2 py-0.5 rounded-md bg-white border border-[#9EC3EA] text-[#1674C8] text-[10px] font-bold">
                LITE
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#142B4A] mb-1">
                  Kuota AI Bulanan (x)
                </label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={form.liteAiLimit}
                  onChange={(e) =>
                    setForm({ ...form, liteAiLimit: Math.max(1, Number(e.target.value) || 1) })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#9EC3EA] bg-white text-sm font-mono-num font-bold text-[#142B4A]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#142B4A] mb-1">
                  Kuota Try Out / bln
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={form.liteTryOutLimit}
                  onChange={(e) =>
                    setForm({ ...form, liteTryOutLimit: Math.max(1, Number(e.target.value) || 5) })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#9EC3EA] bg-white text-sm font-mono-num font-bold text-[#142B4A]"
                />
              </div>
            </div>
          </div>

          {/* GROW */}
          <div className="p-4 rounded-2xl bg-[#D2E4F8] border border-[#7DB0E6] space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-heading font-bold text-sm text-[#142B4A]">
                EDUVAI GROW (Rp50.000/bln)
              </h2>
              <span className="px-2 py-0.5 rounded-md bg-[#1674C8] text-white text-[10px] font-bold">
                GROW
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#142B4A] mb-1">
                  Kuota AI Bulanan (x)
                </label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={form.growAiLimit}
                  onChange={(e) =>
                    setForm({ ...form, growAiLimit: Math.max(1, Number(e.target.value) || 1) })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#7DB0E6] bg-white text-sm font-mono-num font-bold text-[#142B4A]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#142B4A] mb-1">
                  Kuota Try Out / bln
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={form.growTryOutLimit}
                  onChange={(e) =>
                    setForm({ ...form, growTryOutLimit: Math.max(1, Number(e.target.value) || 8) })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#7DB0E6] bg-white text-sm font-mono-num font-bold text-[#142B4A]"
                />
              </div>
            </div>
          </div>

          {/* INTENSIVE */}
          <div className="p-4 rounded-2xl bg-[#FDF1D0] border border-[#E5B852] space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-heading font-bold text-sm text-[#142B4A]">
                EDUVAI INTENSIVE (Rp75.000/bln)
              </h2>
              <span className="px-2 py-0.5 rounded-md bg-[#142B4A] text-[#F2B84B] text-[10px] font-bold">
                INTENSIVE
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#142B4A] mb-1">
                  Kuota AI (0 = Unlimited)
                </label>
                <input
                  type="number"
                  min={0}
                  max={1000}
                  value={form.intensiveAiLimit}
                  onChange={(e) =>
                    setForm({ ...form, intensiveAiLimit: Math.max(0, Number(e.target.value) || 0) })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#E5B852] bg-white text-sm font-mono-num font-bold text-[#142B4A]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#142B4A] mb-1">
                  Kuota Try Out / bln
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={form.intensiveTryOutLimit}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      intensiveTryOutLimit: Math.max(1, Number(e.target.value) || 12),
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#E5B852] bg-white text-sm font-mono-num font-bold text-[#142B4A]"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          {statusMsg ? (
            <span className="text-xs font-semibold text-[#065F46] bg-[#DCFCE7] border border-[#86EFAC] px-3 py-1.5 rounded-lg">
              {statusMsg}
            </span>
          ) : (
            <span className="text-xs text-[#475569]">
              Catatan: Kuota AI Intensive bernilai 0 berarti tanpa batas (Unlimited). Semua paket
              tetap memakai kualitas model AI yang sama.
            </span>
          )}
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-xl bg-[#142B4A] hover:bg-[#1E3B63] text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Menyimpan...' : 'Simpan Pengaturan Kuota'}</span>
          </button>
        </div>
      </form>

      <div className="bg-white rounded-2xl border border-[#C3D7ED] p-6 space-y-4 shadow-sm">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-[#1674C8]" />
          <h2 className="font-heading font-bold text-base text-[#142B4A]">
            Daftar Akun Terdaftar di Database ({usersList.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2.5 pr-4">Nama & Nomor HP</th>
                <th className="py-2.5 pr-4">Role</th>
                <th className="py-2.5 pr-4">Paket</th>
                <th className="py-2.5 pr-4">Try Out</th>
                <th className="py-2.5">Penggunaan Kuota (AI / Latihan / TO)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {usersList.map((u) => (
                <tr key={u.id}>
                  <td className="py-3 pr-4">
                    <div className="font-semibold text-[#142B4A]">{u.name}</div>
                    <div className="text-slate-600 font-mono-num flex items-center gap-1.5">
                      <span>{u.phone || u.email || '-'}</span>
                      {u.phoneVerified && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-50 text-emerald-700">
                          OTP OK
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 pr-4 capitalize">{u.role}</td>
                  <td className="py-3 pr-4 font-bold text-[#1674C8]">{u.activePackage}</td>
                  <td className="py-3 pr-4 font-mono-num">{u.tryOutCount}</td>
                  <td className="py-3 font-mono-num text-slate-600">
                    {u.quotaUsage?.aiUsed ?? 0} / {u.quotaUsage?.practiceUsed ?? 0} /{' '}
                    {u.quotaUsage?.tryOutUsed ?? 0}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
