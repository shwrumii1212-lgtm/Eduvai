import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Phone,
  School,
  ShieldCheck,
  Target,
  User,
  X,
} from 'lucide-react';
import { EduvaiLogo } from './EduvaiLogo';
import { AdminQuotaConfig, EduvaiAppState, PackageTier } from '../types/eduvai';
import { isValidIndonesianPhone, normalizeIndonesianPhone } from '../utils/phone';

interface AuthModalProps {
  initialMode: 'login' | 'register';
  preselectedPackage?: PackageTier;
  onClose: () => void;
  onAuthSuccess: (payload: {
    token: string;
    state: EduvaiAppState;
    adminConfig: AdminQuotaConfig;
    preselectedPackage?: PackageTier;
  }) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  initialMode,
  preselectedPackage,
  onClose,
  onAuthSuccess,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [phone, setPhone] = useState('081100001111');
  const [password, setPassword] = useState('eduvai2026');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [name, setName] = useState('');
  const [school, setSchool] = useState('');
  const [targetPtn, setTargetPtn] = useState('Institut Teknologi Bandung (ITB)');
  const [targetMajor, setTargetMajor] = useState('Teknik Informatika (STEI-K)');

  const [otpConfigured, setOtpConfigured] = useState<boolean | null>(null);
  const [otpProvider, setOtpProvider] = useState<string | null>(null);
  const [otpRequested, setOtpRequested] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpCooldown, setOtpCooldown] = useState(0);
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [otpNotice, setOtpNotice] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let cancelled = false;
    fetch('/api/auth/otp/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return;
        setOtpConfigured(Boolean(data?.configured));
        setOtpProvider(data?.provider ?? null);
      })
      .catch(() => {
        if (!cancelled) setOtpConfigured(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (otpCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setOtpCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [otpCooldown]);

  const resetOtpFlow = () => {
    setOtpRequested(false);
    setOtpVerified(false);
    setOtpCode('');
    setOtpNotice('');
  };

  const handleRequestOtp = async () => {
    setErrorMsg('');
    setOtpNotice('');

    if (!phone.trim()) {
      setErrorMsg('Masukkan nomor HP aktif terlebih dahulu.');
      return;
    }
    if (!isValidIndonesianPhone(phone)) {
      setErrorMsg(
        'Format nomor HP Indonesia tidak valid. Gunakan awalan 08xx atau +628xx (10–14 digit).'
      );
      return;
    }

    setOtpSending(true);
    try {
      const res = await fetch('/api/auth/otp/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: normalizeIndonesianPhone(phone) }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data?.code === 'OTP_NOT_CONFIGURED') {
          setOtpConfigured(false);
        }
        setErrorMsg(data?.error ?? 'Gagal mengirim kode OTP SMS.');
        return;
      }
      setOtpRequested(true);
      setOtpVerified(false);
      setOtpCooldown(60);
      setOtpNotice(data?.message ?? 'Kode OTP 6 digit telah dikirim via SMS.');
    } catch {
      setErrorMsg('Koneksi ke server gagal saat mengirim OTP.');
    } finally {
      setOtpSending(false);
    }
  };

  const handleVerifyOtp = async () => {
    setErrorMsg('');
    setOtpNotice('');
    const trimmed = otpCode.trim();
    if (!/^\d{6}$/.test(trimmed)) {
      setErrorMsg('Masukkan 6 digit kode OTP yang diterima melalui SMS.');
      return;
    }

    setOtpVerifying(true);
    try {
      const res = await fetch('/api/auth/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: normalizeIndonesianPhone(phone),
          code: trimmed,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.error ?? 'Kode OTP tidak sesuai.');
        return;
      }
      setOtpVerified(true);
      setOtpNotice('Nomor HP berhasil diverifikasi melalui SMS OTP.');
    } catch {
      setErrorMsg('Koneksi ke server gagal saat memverifikasi OTP.');
    } finally {
      setOtpVerifying(false);
    }
  };

  const submitLogin = async (loginPhone: string, loginPass: string) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: normalizeIndonesianPhone(loginPhone),
          password: loginPass,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? 'Nomor HP atau kata sandi salah.');
        return;
      }
      onAuthSuccess({
        token: data.token,
        state: data.state,
        adminConfig: data.adminConfig,
        preselectedPackage,
      });
    } catch {
      setErrorMsg('Koneksi ke server gagal. Pastikan server berjalan.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (mode === 'login') {
      if (!phone.trim() || !password) {
        setErrorMsg('Mohon lengkapi nomor HP dan kata sandi.');
        return;
      }
      if (!isValidIndonesianPhone(phone)) {
        setErrorMsg(
          'Format nomor HP Indonesia tidak valid. Gunakan awalan 08xx atau +628xx (10–14 digit).'
        );
        return;
      }
      await submitLogin(phone, password);
      return;
    }

    if (!name.trim() || !phone.trim() || !password || !confirmPassword) {
      setErrorMsg('Nama lengkap, nomor HP, kata sandi, dan konfirmasi kata sandi wajib diisi.');
      return;
    }

    if (!isValidIndonesianPhone(phone)) {
      setErrorMsg(
        'Format nomor HP Indonesia tidak valid. Gunakan awalan 08xx atau +628xx (10–14 digit angka).'
      );
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Kata sandi minimal 6 karakter.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Konfirmasi kata sandi tidak cocok dengan kata sandi.');
      return;
    }

    if (otpConfigured && !otpVerified && !/^\d{6}$/.test(otpCode.trim())) {
      setErrorMsg('Silakan minta dan verifikasi kode OTP SMS sebelum mengaktifkan akun.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          phone: normalizeIndonesianPhone(phone),
          password,
          confirmPassword,
          otpCode: otpConfigured ? otpCode.trim() : undefined,
          school: school.trim() || 'SMA/SMK/MA Indonesia',
          targetPtn: targetPtn.trim() || 'Universitas Indonesia (UI)',
          targetMajor: targetMajor.trim() || 'Ilmu Komputer',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? 'Gagal mendaftarkan akun.');
        return;
      }
      onAuthSuccess({
        token: data.token,
        state: data.state,
        adminConfig: data.adminConfig,
        preselectedPackage,
      });
    } catch {
      setErrorMsg('Koneksi ke server gagal.');
    } finally {
      setLoading(false);
    }
  };

  const phoneTrimmed = phone.trim();
  const phoneValid = phoneTrimmed.length > 0 && isValidIndonesianPhone(phoneTrimmed);
  const confirmMismatch =
    mode === 'register' && confirmPassword.length > 0 && password !== confirmPassword;

  return (
    <div className="fixed inset-0 z-50 bg-[#142B4A]/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-[#B9D1EA] my-auto">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <EduvaiLogo size="sm" />
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-[#E8F1FA] text-slate-600 cursor-pointer"
            aria-label="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#DCEAF9] border border-[#B9D1EA]">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMsg('');
              setShowPassword(false);
              setShowConfirmPassword(false);
              if (!phone.trim()) setPhone('081100001111');
              if (!password) setPassword('eduvai2026');
            }}
            className={`py-2.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
              mode === 'login'
                ? 'bg-[#142B4A] text-white shadow-xs'
                : 'text-[#142B4A]/75 hover:text-[#142B4A]'
            }`}
          >
            Masuk Akun
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setPhone('');
              setPassword('');
              setConfirmPassword('');
              setShowPassword(false);
              setShowConfirmPassword(false);
              resetOtpFlow();
              setErrorMsg('');
            }}
            className={`py-2.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
              mode === 'register'
                ? 'bg-[#142B4A] text-white shadow-xs'
                : 'text-[#142B4A]/75 hover:text-[#142B4A]'
            }`}
          >
            Daftar Akun Gratis
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === 'login' ? (
            <>
              <div className="rounded-2xl bg-[#DCEAF9] border border-[#9EC3EA] p-4 space-y-2.5">
                <div className="text-xs font-bold text-[#142B4A]">
                  Akun Uji Cepat (Masuk dengan Nomor HP Terdaftar)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => submitLogin('081100001111', 'eduvai2026')}
                    className="p-2.5 rounded-xl bg-white hover:border-[#1674C8] border border-slate-200 text-left cursor-pointer"
                  >
                    <div className="text-xs font-bold text-[#142B4A]">Siswa Free</div>
                    <div className="text-[11px] font-mono-num text-slate-500">081100001111</div>
                  </button>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => submitLogin('081200002222', 'eduvai2026')}
                    className="p-2.5 rounded-xl bg-white hover:border-[#1674C8] border border-slate-200 text-left cursor-pointer"
                  >
                    <div className="text-xs font-bold text-[#1674C8]">Siswa GROW</div>
                    <div className="text-[11px] font-mono-num text-slate-500">081200002222</div>
                  </button>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => submitLogin('081300003333', 'admin2026')}
                    className="p-2.5 rounded-xl bg-white hover:border-[#1674C8] border border-slate-200 text-left cursor-pointer"
                  >
                    <div className="text-xs font-bold text-[#D99B26]">Admin EDUVAI</div>
                    <div className="text-[11px] font-mono-num text-slate-500">081300003333</div>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#142B4A] mb-1.5">
                  Nomor HP Terdaftar
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm font-mono-num focus:outline-none focus:border-[#1674C8]"
                    placeholder="081234567890 atau +6281234567890"
                  />
                </div>
                {phoneTrimmed.length > 0 && !phoneValid && (
                  <p className="mt-1 text-[11px] text-amber-700">
                    Gunakan format nomor HP Indonesia (contoh: 081234567890 atau +6281234567890).
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#142B4A] mb-1.5">
                  Kata Sandi
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#1674C8]"
                    placeholder="Masukkan kata sandi"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-[#142B4A] cursor-pointer"
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="rounded-2xl bg-[#DCEAF9] border border-[#9EC3EA] p-3.5 text-xs text-[#142B4A]">
                Pendaftaran <strong>100% Gratis</strong> menggunakan nomor HP aktif Indonesia. Akun
                barumu langsung aktif pada paket <strong>EDUVAI FREE</strong> dengan riwayat belajar
                tersimpan permanen.
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#142B4A] mb-1">
                    Nama Lengkap
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#1674C8]"
                      placeholder="Contoh: Nadia Putri"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#142B4A] mb-1">
                    Nomor HP Aktif (Indonesia)
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        resetOtpFlow();
                      }}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm font-mono-num focus:outline-none focus:border-[#1674C8]"
                      placeholder="081234567890"
                    />
                  </div>
                  {phoneTrimmed.length > 0 && (
                    <p
                      className={`mt-1 text-[11px] ${
                        phoneValid ? 'text-emerald-700' : 'text-rose-600'
                      }`}
                    >
                      {phoneValid
                        ? `Format valid (${normalizeIndonesianPhone(phoneTrimmed)}) · 1 nomor = 1 akun`
                        : 'Gunakan awalan 08xx atau +628xx (10–14 digit angka).'}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#142B4A] mb-1">
                    Kata Sandi
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-9 pr-10 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#1674C8]"
                      placeholder="Minimal 6 karakter"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-[#142B4A] cursor-pointer"
                      aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#142B4A] mb-1">
                    Konfirmasi Kata Sandi
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className={`w-full pl-9 pr-10 py-2.5 rounded-xl border text-sm focus:outline-none ${
                        confirmMismatch
                          ? 'border-rose-400 focus:border-rose-500'
                          : 'border-slate-300 focus:border-[#1674C8]'
                      }`}
                      placeholder="Ulangi kata sandi"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-[#142B4A] cursor-pointer"
                      aria-label={
                        showConfirmPassword
                          ? 'Sembunyikan konfirmasi kata sandi'
                          : 'Tampilkan konfirmasi kata sandi'
                      }
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {confirmMismatch && (
                    <p className="mt-1 text-[11px] text-rose-600">Kata sandi belum cocok.</p>
                  )}
                </div>
              </div>

              {/* Verifikasi OTP SMS tampil otomatis jika gateway SMS sudah dikonfigurasi di server */}
              {otpConfigured === true && (
                <div className="rounded-2xl bg-[#F4F8FD] border border-[#C9DDF6] p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#142B4A]">
                      <ShieldCheck className="w-4 h-4 text-[#1674C8]" />
                      <span>Verifikasi OTP SMS ({otpProvider?.toUpperCase()})</span>
                    </div>
                    {otpVerified && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Terverifikasi
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={otpSending || otpCooldown > 0 || !phoneValid}
                      onClick={handleRequestOtp}
                      className="px-3.5 py-2 rounded-xl bg-[#1674C8] hover:bg-[#125FA4] disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
                    >
                      {otpSending
                        ? 'Mengirim SMS...'
                        : otpCooldown > 0
                        ? `Kirim Ulang (${otpCooldown}d)`
                        : otpRequested
                        ? 'Kirim Ulang OTP'
                        : 'Kirim Kode OTP SMS'}
                    </button>

                    {otpRequested && !otpVerified && (
                      <>
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                          placeholder="6 digit OTP"
                          className="w-32 px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm font-mono-num tracking-widest text-center focus:outline-none focus:border-[#1674C8]"
                        />
                        <button
                          type="button"
                          disabled={otpVerifying || otpCode.length !== 6}
                          onClick={handleVerifyOtp}
                          className="px-3.5 py-2 rounded-xl bg-[#142B4A] hover:bg-[#1E3B63] disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
                        >
                          {otpVerifying ? 'Memeriksa...' : 'Verifikasi OTP'}
                        </button>
                      </>
                    )}
                  </div>

                  {otpNotice && (
                    <div className="text-[11px] font-medium text-emerald-700">{otpNotice}</div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#142B4A] mb-1">
                    Asal Sekolah
                  </label>
                  <div className="relative">
                    <School className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={school}
                      onChange={(e) => setSchool(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#1674C8]"
                      placeholder="SMAN 1 Jakarta"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#142B4A] mb-1">
                    Target PTN
                  </label>
                  <div className="relative">
                    <Target className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={targetPtn}
                      onChange={(e) => setTargetPtn(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#1674C8]"
                      placeholder="ITB / UI / UGM"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#142B4A] mb-1">
                    Jurusan Impian
                  </label>
                  <input
                    type="text"
                    value={targetMajor}
                    onChange={(e) => setTargetMajor(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-[#1674C8]"
                    placeholder="Teknik Informatika"
                  />
                </div>
              </div>
            </>
          )}

          {errorMsg && (
            <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#142B4A] hover:bg-[#1E3B63] disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.98]"
          >
            <span>
              {loading
                ? 'Memproses...'
                : mode === 'login'
                ? 'Masuk ke Student Dashboard'
                : 'Daftar Gratis & Mulai Belajar'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
