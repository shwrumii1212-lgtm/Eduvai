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
  User as UserIcon,
  X,
} from 'lucide-react';
import {
  createUserWithEmailAndPassword,
  deleteUser,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { EduvaiLogo } from './EduvaiLogo';
import { activeFirebaseProjectId, auth, googleProvider } from '../firebase';
import {
  authenticateAndBindCloudAccount,
  fetchCloudAdminConfig,
} from '../services/firebaseSync';
import { AdminQuotaConfig, EduvaiAppState, PackageTier } from '../types/eduvai';
import {
  isValidIndonesianPhone,
  normalizeIndonesianPhone,
  phoneToFirebaseEmail,
} from '../utils/phone';

interface AuthModalProps {
  initialMode: 'login' | 'register';
  preselectedPackage?: PackageTier;
  pendingFirebaseUser?: User | null;
  onGoogleAuthStateChange?: (inProgress: boolean) => void;
  onClearPendingFirebaseUser?: () => void;
  onClose: () => void;
  onAuthSuccess: (payload: {
    authMode: 'firebase' | 'server';
    firebaseUid?: string;
    token: string;
    state: EduvaiAppState;
    adminConfig: AdminQuotaConfig;
    preselectedPackage?: PackageTier;
  }) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  initialMode,
  preselectedPackage,
  pendingFirebaseUser = null,
  onGoogleAuthStateChange,
  onClearPendingFirebaseUser,
  onClose,
  onAuthSuccess,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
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
  const [googleLoading, setGoogleLoading] = useState(false);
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

  const handleBindPendingFirebasePhone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingFirebaseUser) return;
    setErrorMsg('');

    if (!phone.trim()) {
      setErrorMsg('Masukkan nomor HP aktif Indonesia untuk menghubungkan akunmu.');
      return;
    }
    if (!isValidIndonesianPhone(phone)) {
      setErrorMsg(
        'Format nomor HP Indonesia tidak valid. Gunakan awalan 08xx atau +628xx (10–14 digit).'
      );
      return;
    }

    setGoogleLoading(true);
    onGoogleAuthStateChange?.(true);
    try {
      const cloudConfig = await fetchCloudAdminConfig();
      const res = await authenticateAndBindCloudAccount({
        firebaseUser: pendingFirebaseUser,
        rawPhone: phone,
        adminConfig: cloudConfig,
      });
      if (!res.ok) {
        setErrorMsg(res.error);
        if (!auth.currentUser) {
          onClearPendingFirebaseUser?.();
        }
        return;
      }
      onClearPendingFirebaseUser?.();
      await onAuthSuccess({
        authMode: 'firebase',
        firebaseUid: pendingFirebaseUser.uid,
        token: '',
        state: res.state,
        adminConfig: cloudConfig,
        preselectedPackage,
      });
    } catch {
      setErrorMsg('Gagal menghubungkan Nomor HP ke akun cloud. Silakan coba lagi.');
    } finally {
      setGoogleLoading(false);
      onGoogleAuthStateChange?.(false);
    }
  };

  const handleGoogleAuth = async () => {
    setErrorMsg('');
    if (!phone.trim()) {
      setErrorMsg(
        'Masukkan Nomor HP aktif terlebih dahulu sebelum melanjutkan dengan Google (1 Nomor HP = 1 Akun).'
      );
      return;
    }
    if (!isValidIndonesianPhone(phone)) {
      setErrorMsg(
        'Format nomor HP Indonesia tidak valid. Gunakan awalan 08xx atau +628xx (10–14 digit angka).'
      );
      return;
    }

    setGoogleLoading(true);
    onGoogleAuthStateChange?.(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const cloudConfig = await fetchCloudAdminConfig();
      const res = await authenticateAndBindCloudAccount({
        firebaseUser: cred.user,
        rawPhone: phone,
        adminConfig: cloudConfig,
        registrationProfile:
          mode === 'register'
            ? {
                name: name.trim() || undefined,
                school: school.trim() || undefined,
                targetPtn: targetPtn.trim() || undefined,
                targetMajor: targetMajor.trim() || undefined,
              }
            : undefined,
      });
      if (!res.ok) {
        setErrorMsg(res.error);
        return;
      }
      await onAuthSuccess({
        authMode: 'firebase',
        firebaseUid: cred.user.uid,
        token: '',
        state: res.state,
        adminConfig: cloudConfig,
        preselectedPackage,
      });
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setErrorMsg('Login Google dibatalkan. Silakan coba lagi.');
      } else if (code === 'auth/popup-blocked') {
        setErrorMsg('Popup login diblokir browser. Izinkan popup lalu coba lagi.');
      } else if (code === 'auth/unauthorized-domain') {
        const currentHost = typeof window !== 'undefined' ? window.location.hostname : 'domain ini';
        setErrorMsg(
          `Domain "${currentHost}" belum terdaftar di Firebase Authorized Domains (project: ${activeFirebaseProjectId}). Tambahkan "${currentHost}" pada Firebase Console → Authentication → Settings → Authorized domains.`
        );
      } else {
        setErrorMsg('Gagal menghubungkan akun Google & Nomor HP. Silakan coba lagi.');
      }
    } finally {
      setGoogleLoading(false);
      onGoogleAuthStateChange?.(false);
    }
  };

  const loginWithCloudPhonePassword = async (
    normalizedPhone: string,
    loginPass: string,
    hadServer401: boolean
  ) => {
    onGoogleAuthStateChange?.(true);
    try {
      const cred = await signInWithEmailAndPassword(
        auth,
        phoneToFirebaseEmail(normalizedPhone),
        loginPass
      );
      const cloudConfig = await fetchCloudAdminConfig();
      const bindRes = await authenticateAndBindCloudAccount({
        firebaseUser: cred.user,
        rawPhone: normalizedPhone,
        adminConfig: cloudConfig,
      });
      if (!bindRes.ok) {
        setErrorMsg(bindRes.error);
        return;
      }
      await onAuthSuccess({
        authMode: 'firebase',
        firebaseUid: cred.user.uid,
        token: '',
        state: bindRes.state,
        adminConfig: cloudConfig,
        preselectedPackage,
      });
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/operation-not-allowed') {
        if (hadServer401) {
          setErrorMsg('Nomor HP atau kata sandi salah.');
        } else {
          setErrorMsg(
            `Login Nomor HP Cloud belum diaktifkan. Buka Firebase Console (${activeFirebaseProjectId}) → Authentication → Sign-in method → aktifkan Email/Password.`
          );
        }
      } else if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found'
      ) {
        setErrorMsg('Nomor HP atau kata sandi salah, atau akun belum terdaftar.');
      } else if (code === 'auth/too-many-requests') {
        setErrorMsg('Terlalu banyak percobaan login. Silakan tunggu beberapa saat lalu coba lagi.');
      } else {
        setErrorMsg('Gagal masuk dengan Nomor HP di Cloud. Silakan coba lagi.');
      }
    } finally {
      onGoogleAuthStateChange?.(false);
    }
  };

  const submitLogin = async (loginPhone: string, loginPass: string) => {
    const normalizedPhone = normalizeIndonesianPhone(loginPhone);
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: normalizedPhone,
          password: loginPass,
        }),
      });
      const contentType = res.headers.get('content-type') ?? '';
      if (!contentType.includes('application/json')) {
        await loginWithCloudPhonePassword(normalizedPhone, loginPass, false);
        return;
      }
      const data = await res.json();
      if (res.status === 401) {
        await loginWithCloudPhonePassword(normalizedPhone, loginPass, true);
        return;
      }
      if (!res.ok) {
        setErrorMsg(data.error ?? 'Nomor HP atau kata sandi salah.');
        return;
      }
      await onAuthSuccess({
        authMode: 'server',
        token: data.token,
        state: data.state,
        adminConfig: data.adminConfig,
        preselectedPackage,
      });
    } catch {
      await loginWithCloudPhonePassword(normalizedPhone, loginPass, false);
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

    const normalizedPhone = normalizeIndonesianPhone(phone);
    setLoading(true);
    onGoogleAuthStateChange?.(true);
    try {
      const cred = await createUserWithEmailAndPassword(
        auth,
        phoneToFirebaseEmail(normalizedPhone),
        password
      );
      await updateProfile(cred.user, { displayName: name.trim() }).catch(() => {});
      const cloudConfig = await fetchCloudAdminConfig();
      const bindRes = await authenticateAndBindCloudAccount({
        firebaseUser: cred.user,
        rawPhone: normalizedPhone,
        adminConfig: cloudConfig,
        registrationProfile: {
          name: name.trim(),
          school: school.trim() || 'SMA/SMK/MA Indonesia',
          targetPtn: targetPtn.trim() || 'Universitas Indonesia (UI)',
          targetMajor: targetMajor.trim() || 'Ilmu Komputer',
        },
      });
      if (!bindRes.ok) {
        await deleteUser(cred.user).catch(() => {});
        await signOut(auth).catch(() => {});
        setErrorMsg(bindRes.error);
        return;
      }
      await onAuthSuccess({
        authMode: 'firebase',
        firebaseUid: cred.user.uid,
        token: '',
        state: bindRes.state,
        adminConfig: cloudConfig,
        preselectedPackage,
      });
    } catch (cloudErr: unknown) {
      const cloudCode = (cloudErr as { code?: string })?.code ?? '';
      if (cloudCode === 'auth/email-already-in-use') {
        setErrorMsg(
          'Nomor HP sudah terdaftar. Satu nomor HP hanya dapat digunakan untuk satu akun. Silakan masuk di tab Masuk Akun.'
        );
        return;
      }
      if (cloudCode === 'auth/weak-password') {
        setErrorMsg('Kata sandi minimal 6 karakter.');
        return;
      }

      if (cloudCode === 'auth/operation-not-allowed') {
        try {
          const res = await fetch('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              name: name.trim(),
              phone: normalizedPhone,
              password,
              confirmPassword,
              otpCode: otpConfigured ? otpCode.trim() : undefined,
              school: school.trim() || 'SMA/SMK/MA Indonesia',
              targetPtn: targetPtn.trim() || 'Universitas Indonesia (UI)',
              targetMajor: targetMajor.trim() || 'Ilmu Komputer',
            }),
          });
          const contentType = res.headers.get('content-type') ?? '';
          if (!contentType.includes('application/json')) {
            setErrorMsg(
              `Registrasi Nomor HP Cloud belum diaktifkan. Buka Firebase Console (${activeFirebaseProjectId}) → Authentication → Sign-in method → aktifkan Email/Password.`
            );
            return;
          }
          const data = await res.json();
          if (!res.ok) {
            setErrorMsg(data.error ?? 'Gagal mendaftarkan akun.');
            return;
          }
          await onAuthSuccess({
            authMode: 'server',
            token: data.token,
            state: data.state,
            adminConfig: data.adminConfig,
            preselectedPackage,
          });
          return;
        } catch {
          setErrorMsg(
            `Registrasi Nomor HP Cloud belum diaktifkan. Buka Firebase Console (${activeFirebaseProjectId}) → Authentication → Sign-in method → aktifkan Email/Password.`
          );
          return;
        }
      }

      setErrorMsg('Gagal mendaftarkan akun ke Cloud. Silakan coba lagi.');
    } finally {
      onGoogleAuthStateChange?.(false);
      setLoading(false);
    }
  };

  const phoneTrimmed = phone.trim();
  const phoneValid = phoneTrimmed.length > 0 && isValidIndonesianPhone(phoneTrimmed);
  const confirmMismatch =
    mode === 'register' && confirmPassword.length > 0 && password !== confirmPassword;

  const handleCloseModal = () => {
    if (pendingFirebaseUser) {
      void signOut(auth).catch(() => {});
      onClearPendingFirebaseUser?.();
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#142B4A]/55 backdrop-blur-xs flex items-center justify-center p-3.5 sm:p-4 overflow-y-auto">
      <div
        className={`bg-white rounded-2xl sm:rounded-3xl w-full p-5 sm:p-7 shadow-2xl border border-[#B9D1EA] my-auto transition-all ${
          pendingFirebaseUser || mode === 'login' ? 'max-w-md' : 'max-w-xl'
        }`}
      >
        <div className="flex items-center justify-between pb-3.5 sm:pb-4 border-b border-slate-200">
          <EduvaiLogo size="sm" />
          <button
            type="button"
            onClick={handleCloseModal}
            className="p-2 rounded-xl hover:bg-[#E8F1FA] text-slate-600 cursor-pointer"
            aria-label="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {pendingFirebaseUser ? (
          <form onSubmit={handleBindPendingFirebasePhone} className="mt-4 space-y-4">
            <div className="rounded-2xl bg-[#DCEAF9] border border-[#9EC3EA] p-3.5 text-xs text-[#142B4A] space-y-1">
              <div className="font-bold">Lengkapi Nomor HP untuk Akun Cloud</div>
              <p className="text-[#334155] leading-relaxed">
                Akun <strong>{pendingFirebaseUser.email}</strong> wajib terhubung dengan{' '}
                <strong>1 Nomor HP Indonesia</strong> yang unik (1 Nomor HP hanya untuk 1 Akun).
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#142B4A] mb-1.5">
                Nomor HP Aktif (Indonesia)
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
                    : 'Gunakan format nomor HP Indonesia (contoh: 081234567890).'}
                </p>
              )}
            </div>

            {errorMsg && (
              <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5">
                {errorMsg}
              </div>
            )}

            <div className="space-y-2">
              <button
                type="submit"
                disabled={googleLoading}
                className="w-full py-3 rounded-xl bg-[#142B4A] hover:bg-[#1E3B63] disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <span>{googleLoading ? 'Menghubungkan...' : 'Hubungkan Nomor HP & Masuk'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  void signOut(auth).catch(() => {});
                  onClearPendingFirebaseUser?.();
                  setErrorMsg('');
                }}
                className="w-full py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Ganti Akun Google
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="mt-4 sm:mt-5 grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#DCEAF9] border border-[#B9D1EA]">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg('');
                  setShowPassword(false);
                  setShowConfirmPassword(false);
                }}
                className={`py-2.5 px-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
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
                className={`py-2.5 px-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  mode === 'register'
                    ? 'bg-[#142B4A] text-white shadow-xs'
                    : 'text-[#142B4A]/75 hover:text-[#142B4A]'
                }`}
              >
                Daftar Akun Gratis
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              {mode === 'login' ? (
                <>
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
                        placeholder="081234567890"
                      />
                    </div>
                    {phoneTrimmed.length > 0 && !phoneValid && (
                      <p className="mt-1 text-[11px] text-amber-700">
                        Gunakan format nomor HP Indonesia (contoh: 081234567890).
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
                    <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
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
                disabled={loading || googleLoading}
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

            <div className="mt-4 space-y-2.5">
              <div className="flex items-center gap-3 text-[11px] text-slate-400 font-medium">
                <div className="flex-1 h-px bg-slate-200" />
                <span>atau sinkron cloud lintas perangkat</span>
                <div className="flex-1 h-px bg-slate-200" />
              </div>

              <button
                type="button"
                disabled={googleLoading || loading}
                onClick={() => void handleGoogleAuth()}
                className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-[#EAF2FC] border border-[#9EC3EA] text-[#142B4A] font-semibold text-xs sm:text-sm flex items-center justify-center gap-2.5 shadow-xs transition-all cursor-pointer disabled:opacity-60"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.09.74-2.49 1.18-4.22 1.18-3.23 0-5.97-2.18-6.95-5.12H1.05v3.14C3.09 21.23 7.22 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.05 14.05A7.18 7.18 0 0 1 4.66 12c0-.71.13-1.4.39-2.05V6.81H1.05A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.05 5.19l4-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.19 15.3 0 12 0 7.22 0 3.09 2.77 1.05 6.81l4 3.14c.98-2.94 3.72-5.2 6.95-5.2Z"
                  />
                </svg>
                <span>
                  {googleLoading
                    ? 'Menghubungkan Akun Cloud...'
                    : mode === 'login'
                    ? 'Masuk dengan Google (Wajib Nomor HP)'
                    : 'Daftar dengan Google (Wajib Nomor HP)'}
                </span>
              </button>
              <p className="text-[11px] text-center text-slate-500">
                Isi kolom Nomor HP di atas terlebih dahulu · 1 Nomor HP hanya untuk 1 Akun.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
