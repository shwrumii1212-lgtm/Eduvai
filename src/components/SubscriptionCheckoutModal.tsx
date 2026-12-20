import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  Clock,
  Copy,
  Landmark,
  Loader2,
  ShieldCheck,
  Smartphone,
  Wallet,
  X,
} from 'lucide-react';
import { PackagePlan } from '../types/eduvai';

export type PaymentCategory = 'ewallet' | 'bank';

export interface PaymentMethodDef {
  id: string;
  name: string;
  category: PaymentCategory;
  subtitle: string;
  shortLabel: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder?: string;
  accountLabel: string;
  accountNumber: string;
  accountHolder: string;
  stepsMobile: string[];
  stepsAtm?: string[];
}

export const PAYMENT_METHODS: PaymentMethodDef[] = [
  {
    id: 'qris',
    name: 'QRIS',
    category: 'ewallet',
    subtitle: 'GoPay, OVO, DANA, ShopeePay & semua m-Banking',
    shortLabel: 'QRIS',
    badgeBg: 'bg-white',
    badgeText: 'text-[#142B4A]',
    badgeBorder: 'border-slate-300',
    accountLabel: 'Kode Merchant NMID',
    accountNumber: 'ID1026040588210',
    accountHolder: 'EDUVAI Indonesia',
    stepsMobile: [
      'Buka aplikasi E-Wallet atau m-Banking yang mendukung QRIS.',
      'Pilih menu Scan / Bayar, lalu arahkan kamera ke kode QR di atas.',
      'Pastikan nominal dan nama merchant EDUVAI Indonesia sesuai, lalu selesaikan pembayaran.',
    ],
  },
  {
    id: 'gopay',
    name: 'GoPay',
    category: 'ewallet',
    subtitle: 'Bayar instan melalui aplikasi Gojek / GoPay',
    shortLabel: 'GoPay',
    badgeBg: 'bg-[#00AED6]',
    badgeText: 'text-white',
    accountLabel: 'Nomor Tujuan GoPay',
    accountNumber: '0812-3456-7890',
    accountHolder: 'EDUVAI Indonesia',
    stepsMobile: [
      'Buka aplikasi Gojek atau GoPay, lalu pilih menu Bayar / Transfer.',
      'Masukkan nomor GoPay tujuan atau konfirmasi tagihan yang muncul.',
      'Masukkan PIN GoPay untuk menyelesaikan pembayaran.',
    ],
  },
  {
    id: 'ovo',
    name: 'OVO',
    category: 'ewallet',
    subtitle: 'Konfirmasi cepat langsung di aplikasi OVO',
    shortLabel: 'OVO',
    badgeBg: 'bg-[#4C3494]',
    badgeText: 'text-white',
    accountLabel: 'Nomor Tujuan OVO',
    accountNumber: '0812-3456-7890',
    accountHolder: 'EDUVAI Indonesia',
    stepsMobile: [
      'Buka aplikasi OVO, lalu pilih menu Transfer ke Sesama OVO.',
      'Masukkan nomor tujuan 0812-3456-7890 dan nominal sesuai tagihan.',
      'Konfirmasi nama penerima EDUVAI Indonesia dan masukkan PIN OVO.',
    ],
  },
  {
    id: 'dana',
    name: 'DANA',
    category: 'ewallet',
    subtitle: 'Pembayaran praktis tanpa biaya tambahan',
    shortLabel: 'DANA',
    badgeBg: 'bg-[#108EE9]',
    badgeText: 'text-white',
    accountLabel: 'Nomor Tujuan DANA',
    accountNumber: '0812-3456-7890',
    accountHolder: 'EDUVAI Indonesia',
    stepsMobile: [
      'Buka aplikasi DANA, lalu pilih menu Kirim.',
      'Masukkan nomor 0812-3456-7890 dan nominal sesuai total tagihan.',
      'Periksa detail transaksi lalu masukkan PIN DANA.',
    ],
  },
  {
    id: 'shopeepay',
    name: 'ShopeePay',
    category: 'ewallet',
    subtitle: 'Terhubung dengan aplikasi Shopee / ShopeePay',
    shortLabel: 'SPay',
    badgeBg: 'bg-[#EE4D2D]',
    badgeText: 'text-white',
    accountLabel: 'Nomor Tujuan ShopeePay',
    accountNumber: '0812-3456-7890',
    accountHolder: 'EDUVAI Indonesia',
    stepsMobile: [
      'Buka aplikasi Shopee atau ShopeePay, pilih menu Transfer / Bayar.',
      'Masukkan nomor tujuan 0812-3456-7890 dan nominal sesuai tagihan.',
      'Konfirmasi pembayaran dengan PIN ShopeePay.',
    ],
  },
  {
    id: 'bca',
    name: 'BCA Virtual Account',
    category: 'bank',
    subtitle: 'm-BCA, myBCA, KlikBCA & ATM BCA',
    shortLabel: 'BCA',
    badgeBg: 'bg-[#005CAA]',
    badgeText: 'text-white',
    accountLabel: 'Nomor Virtual Account',
    accountNumber: '8801 0812 3456 7890',
    accountHolder: 'EDUVAI Indonesia',
    stepsMobile: [
      'Buka aplikasi m-BCA atau myBCA, lalu pilih m-Transfer → BCA Virtual Account.',
      'Tempel nomor Virtual Account di atas lalu tekan Send / Lanjut.',
      'Pastikan nama EDUVAI Indonesia dan nominal sudah sesuai, lalu masukkan PIN.',
    ],
    stepsAtm: [
      'Masukkan kartu ATM BCA dan PIN, pilih Transaksi Lainnya → Transfer → ke Rekening BCA Virtual Account.',
      'Masukkan nomor Virtual Account di atas, lalu tekan Benar.',
      'Periksa rincian tagihan EDUVAI Indonesia dan konfirmasi pembayaran.',
    ],
  },
  {
    id: 'mandiri',
    name: 'Mandiri Virtual Account',
    category: 'bank',
    subtitle: "Livin' by Mandiri & ATM Mandiri",
    shortLabel: 'MDR',
    badgeBg: 'bg-[#003D79]',
    badgeText: 'text-[#F6C42D]',
    accountLabel: 'Nomor Virtual Account',
    accountNumber: '8902 0812 3456 7890',
    accountHolder: 'EDUVAI Indonesia',
    stepsMobile: [
      "Buka aplikasi Livin' by Mandiri, pilih menu Bayar → Multipayment.",
      'Masukkan kode/nomor Virtual Account di atas dan periksa tagihan.',
      'Konfirmasi nominal sesuai tagihan lalu masukkan PIN.',
    ],
    stepsAtm: [
      'Pilih menu Bayar/Beli → Lainnya → Multi Payment.',
      'Masukkan nomor Virtual Account di atas dan tekan Benar.',
      'Konfirmasi rincian pembayaran untuk EDUVAI Indonesia.',
    ],
  },
  {
    id: 'bni',
    name: 'BNI Virtual Account',
    category: 'bank',
    subtitle: 'BNI Mobile, wondr by BNI & ATM BNI',
    shortLabel: 'BNI',
    badgeBg: 'bg-[#F15A22]',
    badgeText: 'text-white',
    accountLabel: 'Nomor Virtual Account',
    accountNumber: '8810 0812 3456 7890',
    accountHolder: 'EDUVAI Indonesia',
    stepsMobile: [
      'Buka BNI Mobile Banking atau wondr by BNI, pilih Transfer → Virtual Account Billing.',
      'Masukkan nomor Virtual Account di atas dan periksa nama EDUVAI Indonesia.',
      'Masukkan password transaksi untuk menyelesaikan pembayaran.',
    ],
    stepsAtm: [
      'Pilih Menu Lain → Transfer → Virtual Account Billing.',
      'Masukkan nomor Virtual Account di atas.',
      'Konfirmasi jumlah tagihan lalu tekan Ya.',
    ],
  },
  {
    id: 'bri',
    name: 'BRI Virtual Account',
    category: 'bank',
    subtitle: 'BRImo & ATM BRI',
    shortLabel: 'BRI',
    badgeBg: 'bg-[#00529C]',
    badgeText: 'text-white',
    accountLabel: 'Nomor Virtual Account',
    accountNumber: '8820 0812 3456 7890',
    accountHolder: 'EDUVAI Indonesia',
    stepsMobile: [
      'Buka aplikasi BRImo, pilih menu Tagihan → BRIVA.',
      'Masukkan nomor BRIVA di atas lalu pilih Lanjutkan.',
      'Pastikan nominal sesuai, lalu masukkan PIN BRImo.',
    ],
    stepsAtm: [
      'Pilih Transaksi Lain → Pembayaran → Lainnya → BRIVA.',
      'Masukkan nomor BRIVA di atas lalu tekan Benar.',
      'Konfirmasi detail tagihan lalu tekan Ya.',
    ],
  },
  {
    id: 'bsi',
    name: 'BSI Virtual Account',
    category: 'bank',
    subtitle: 'BYOND by BSI, BSI Mobile & ATM BSI',
    shortLabel: 'BSI',
    badgeBg: 'bg-[#00A39D]',
    badgeText: 'text-white',
    accountLabel: 'Nomor Virtual Account',
    accountNumber: '8830 0812 3456 7890',
    accountHolder: 'EDUVAI Indonesia',
    stepsMobile: [
      'Buka aplikasi BYOND by BSI / BSI Mobile, pilih menu Bayar → E-Commerce / Edukasi.',
      'Masukkan nomor Virtual Account di atas lalu tekan Selanjutnya.',
      'Periksa tagihan EDUVAI Indonesia lalu masukkan PIN.',
    ],
    stepsAtm: [
      'Pilih menu Pembayaran/Pembelian → Akademik/Institusi.',
      'Masukkan nomor Virtual Account di atas.',
      'Konfirmasi nominal lalu selesaikan transaksi.',
    ],
  },
];

const BrandLogoBadge: React.FC<{
  method: PaymentMethodDef;
  size?: 'sm' | 'md';
}> = ({ method, size = 'md' }) => {
  const sizeClass =
    size === 'sm'
      ? 'h-7 min-w-[44px] px-2 text-[10px] rounded-md'
      : 'h-9 min-w-[54px] px-2.5 text-[11px] rounded-lg';

  return (
    <span
      className={`inline-flex items-center justify-center font-extrabold tracking-tight shrink-0 select-none ${sizeClass} ${method.badgeBg} ${method.badgeText} ${
        method.badgeBorder ? `border ${method.badgeBorder}` : 'shadow-2xs'
      }`}
    >
      {method.shortLabel}
    </span>
  );
};

/** Compact, structured payment brand grid shown below package cards (Landing & Subscription pages). */
export const PaymentMethodsShowcase: React.FC<{ className?: string }> = ({ className = '' }) => {
  const ewallets = PAYMENT_METHODS.filter((m) => m.category === 'ewallet');
  const banks = PAYMENT_METHODS.filter((m) => m.category === 'bank');

  return (
    <div
      className={`bg-white rounded-2xl border border-[#C3D7ED] p-5 sm:p-6 shadow-xs space-y-4 ${className}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-xl bg-[#DCEAF9] border border-[#9EC3EA] text-[#1674C8] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </span>
          <div>
            <h3 className="font-heading text-sm font-bold text-[#142B4A]">
              Metode Pembayaran Langganan
            </h3>
            <p className="text-[11px] text-[#475569]">
              Mendukung pembayaran instan via E-Wallet, QRIS, dan Transfer Bank (Virtual Account).
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        <div className="p-3.5 rounded-xl bg-[#F4F8FD] border border-[#D8E7F7] flex flex-col gap-2.5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#475569] uppercase tracking-wide">
            <Wallet className="w-3.5 h-3.5 text-[#1674C8]" />
            <span>E-Wallet & QRIS</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {ewallets.map((m) => (
              <BrandLogoBadge key={m.id} method={m} size="sm" />
            ))}
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-[#F4F8FD] border border-[#D8E7F7] flex flex-col gap-2.5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#475569] uppercase tracking-wide">
            <Landmark className="w-3.5 h-3.5 text-[#1674C8]" />
            <span>Transfer Bank (Virtual Account)</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {banks.map((m) => (
              <BrandLogoBadge key={m.id} method={m} size="sm" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/** Clean geometric QR matrix SVG for QRIS checkout preview. */
const QrisCodePreview: React.FC<{ seed: string }> = ({ seed }) => {
  const modules = useMemo(() => {
    const size = 21;
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
      hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
    }
    const isFinder = (r: number, c: number) =>
      (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);

    const cells: Array<{ r: number; c: number }> = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (isFinder(r, c)) {
          const lr = r >= size - 7 ? r - (size - 7) : r;
          const lc = c >= size - 7 ? c - (size - 7) : c;
          const border = lr === 0 || lr === 6 || lc === 0 || lc === 6;
          const center = lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4;
          if (border || center) cells.push({ r, c });
        } else {
          hash = (hash * 1664525 + 1013904223) >>> 0;
          if ((hash & 7) < 4) cells.push({ r, c });
        }
      }
    }
    return cells;
  }, [seed]);

  return (
    <div className="mx-auto w-fit rounded-2xl border border-slate-200 bg-white p-4 shadow-xs text-center space-y-2">
      <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-2">
        <span className="font-heading text-xs font-black tracking-wider text-[#142B4A]">
          QRIS
        </span>
        <span className="text-[10px] font-semibold text-slate-500">EDUVAI Indonesia</span>
      </div>
      <svg
        viewBox="0 0 21 21"
        className="w-36 h-36 mx-auto"
        role="img"
        aria-label="Kode QR pembayaran QRIS EDUVAI"
      >
        <rect width="21" height="21" fill="#FFFFFF" />
        {modules.map((cell) => (
          <rect
            key={`${cell.r}-${cell.c}`}
            x={cell.c}
            y={cell.r}
            width="1"
            height="1"
            fill="#142B4A"
          />
        ))}
      </svg>
      <div className="text-[10px] font-mono-num text-slate-500">NMID: ID1026040588210</div>
    </div>
  );
};

interface SubscriptionCheckoutModalProps {
  open: boolean;
  mode: 'upgrade' | 'renew';
  plan: PackagePlan | null;
  customerName: string;
  customerPhone: string;
  onClose: () => void;
  onSuccess: (methodLabel: string) => void;
}

export const SubscriptionCheckoutModal: React.FC<SubscriptionCheckoutModalProps> = ({
  open,
  mode,
  plan,
  customerName,
  customerPhone,
  onClose,
  onSuccess,
}) => {
  const [step, setStep] = useState<'select' | 'pay'>('select');
  const [selectedMethodId, setSelectedMethodId] = useState<string>('qris');
  const [payerPhone, setPayerPhone] = useState<string>(customerPhone);
  const [copiedField, setCopiedField] = useState<'account' | 'amount' | null>(null);
  const [guideTab, setGuideTab] = useState<'mobile' | 'atm'>('mobile');
  const [verifying, setVerifying] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(24 * 60 * 60 - 1);

  const invoiceCode = useMemo(() => {
    const suffix = String(plan?.id ?? 'EDU').slice(0, 3).toUpperCase();
    const digits = (customerPhone.replace(/\D/g, '').slice(-4) || '2026');
    return `INV-EDU-${suffix}-${digits}`;
  }, [plan?.id, customerPhone]);

  useEffect(() => {
    if (open) {
      setStep('select');
      setCopiedField(null);
      setGuideTab('mobile');
      setVerifying(false);
      setPayerPhone(customerPhone);
      setSecondsLeft(24 * 60 * 60 - 1);
    }
  }, [open, customerPhone, plan?.id]);

  useEffect(() => {
    if (!open || step !== 'pay') return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [open, step]);

  if (!open || !plan) return null;

  const selectedMethod =
    PAYMENT_METHODS.find((m) => m.id === selectedMethodId) ?? PAYMENT_METHODS[0];
  const ewallets = PAYMENT_METHODS.filter((m) => m.category === 'ewallet');
  const banks = PAYMENT_METHODS.filter((m) => m.category === 'bank');

  const formatTimer = (totalSec: number) => {
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
  };

  const handleCopy = (value: string, field: 'account' | 'amount') => {
    void navigator.clipboard?.writeText(value);
    setCopiedField(field);
    window.setTimeout(() => setCopiedField(null), 1800);
  };

  const handleVerifyPayment = () => {
    setVerifying(true);
    window.setTimeout(() => {
      setVerifying(false);
      const label =
        selectedMethod.category === 'ewallet'
          ? selectedMethod.id === 'qris'
            ? 'QRIS'
            : `E-Wallet · ${selectedMethod.name}`
          : `Transfer Bank · ${selectedMethod.name}`;
      onSuccess(label);
    }, 550);
  };

  const renderMethodRow = (method: PaymentMethodDef) => {
    const active = selectedMethodId === method.id;
    return (
      <button
        key={method.id}
        type="button"
        onClick={() => setSelectedMethodId(method.id)}
        className={`w-full px-3.5 py-3 flex items-center gap-3 text-left transition-colors cursor-pointer ${
          active ? 'bg-[#F0F7FF]' : 'bg-white hover:bg-slate-50'
        }`}
      >
        <BrandLogoBadge method={method} />
        <div className="min-w-0 flex-1">
          <div className="text-xs sm:text-sm font-bold text-[#142B4A] truncate">
            {method.name}
          </div>
          <div className="text-[11px] text-slate-500 truncate">{method.subtitle}</div>
        </div>
        <span
          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
            active ? 'border-[#1674C8] bg-[#1674C8]' : 'border-slate-300 bg-white'
          }`}
        >
          {active && <span className="w-2 h-2 rounded-full bg-white" />}
        </span>
      </button>
    );
  };

  const activeSteps =
    guideTab === 'atm' && selectedMethod.stepsAtm
      ? selectedMethod.stepsAtm
      : selectedMethod.stepsMobile;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#142B4A]/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
    >
      <div className="bg-white rounded-3xl max-w-lg w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-[#C3D7ED]">
        {/* Top Bar */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0 bg-white">
          <div className="flex items-center gap-2.5 min-w-0">
            {step === 'pay' && (
              <button
                type="button"
                onClick={() => setStep('select')}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-[#142B4A] cursor-pointer"
                aria-label="Kembali pilih metode pembayaran"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div className="min-w-0">
              <h2
                id="checkout-modal-title"
                className="font-heading text-base sm:text-lg font-extrabold text-[#142B4A] truncate"
              >
                {step === 'select'
                  ? mode === 'renew'
                    ? 'Perpanjang Langganan'
                    : 'Pembayaran Langganan'
                  : 'Selesaikan Pembayaran'}
              </h2>
              <p className="text-[11px] text-slate-500 font-mono-num truncate">
                {invoiceCode} · {customerName}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 cursor-pointer shrink-0"
            aria-label="Tutup checkout"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 bg-[#F8FBFF]">
          {step === 'select' ? (
            <>
              {/* Plan Summary Receipt */}
              <div className="bg-white rounded-2xl border border-[#C3D7ED] overflow-hidden shadow-2xs">
                <div className="px-4 py-3.5 bg-[#DCEAF9]/70 border-b border-[#C3D7ED] flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-semibold text-[#1674C8]">
                      {mode === 'renew' ? 'Perpanjangan Paket' : 'Paket Dipilih'}
                    </div>
                    <div className="font-heading text-base font-extrabold text-[#142B4A]">
                      {plan.name}
                    </div>
                    <div className="text-[11px] text-[#475569]">Masa aktif 30 hari penuh</div>
                  </div>
                  <div className="text-right font-mono-num">
                    <div className="font-heading text-lg font-extrabold text-[#142B4A]">
                      {plan.priceFormatted}
                    </div>
                    <div className="text-[11px] text-[#475569]">/ 30 hari</div>
                  </div>
                </div>
                <div className="px-4 py-3 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Harga langganan</span>
                    <span className="font-mono-num font-medium text-[#142B4A]">
                      {plan.priceFormatted}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Biaya layanan</span>
                    <span className="font-semibold text-emerald-700">Gratis</span>
                  </div>
                  <div className="pt-2 mt-1 border-t border-dashed border-slate-200 flex items-center justify-between font-bold text-[#142B4A]">
                    <span>Total Tagihan</span>
                    <span className="font-mono-num text-sm text-[#1674C8]">
                      {plan.priceFormatted}
                    </span>
                  </div>
                </div>
              </div>

              {/* Payment Method List — E-Wallet & QRIS */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 px-1 text-xs font-bold text-[#142B4A]">
                  <Wallet className="w-3.5 h-3.5 text-[#1674C8]" />
                  <span>E-Wallet & QRIS</span>
                </div>
                <div className="bg-white rounded-2xl border border-[#C3D7ED] overflow-hidden divide-y divide-slate-100 shadow-2xs">
                  {ewallets.map(renderMethodRow)}
                </div>
              </div>

              {/* Payment Method List — Transfer Bank (Virtual Account) */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 px-1 text-xs font-bold text-[#142B4A]">
                  <Landmark className="w-3.5 h-3.5 text-[#1674C8]" />
                  <span>Transfer Bank (Virtual Account)</span>
                </div>
                <div className="bg-white rounded-2xl border border-[#C3D7ED] overflow-hidden divide-y divide-slate-100 shadow-2xs">
                  {banks.map(renderMethodRow)}
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Countdown Banner */}
              <div className="rounded-2xl bg-[#FDF1D0] border border-[#E5B852] px-4 py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#7A4E0B]">
                  <Clock className="w-4 h-4 shrink-0" />
                  <span>Batas waktu pembayaran</span>
                </div>
                <span className="font-mono-num text-sm font-extrabold text-[#142B4A] bg-white px-2.5 py-1 rounded-lg border border-[#E5B852]">
                  {formatTimer(secondsLeft)}
                </span>
              </div>

              {/* Payment Instruction Card */}
              <div className="bg-white rounded-2xl border border-[#C3D7ED] p-4 sm:p-5 space-y-4 shadow-2xs">
                <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3 min-w-0">
                    <BrandLogoBadge method={selectedMethod} />
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#142B4A] truncate">
                        {selectedMethod.name}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {selectedMethod.accountHolder}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep('select')}
                    className="inline-flex items-center gap-0.5 text-xs font-bold text-[#1674C8] hover:underline shrink-0 cursor-pointer"
                  >
                    <span>Ganti</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Amount Row */}
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] text-slate-500">Total Tagihan</div>
                    <div className="font-heading text-xl font-extrabold text-[#142B4A] font-mono-num">
                      {plan.priceFormatted}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(String(plan.priceMonthly), 'amount')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F4F8FD] hover:bg-[#DCEAF9] border border-[#B9D1EA] text-[11px] font-bold text-[#142B4A] cursor-pointer"
                  >
                    {copiedField === 'amount' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedField === 'amount' ? 'Tersalin' : 'Salin Nominal'}</span>
                  </button>
                </div>

                {/* QRIS or Destination Account */}
                {selectedMethod.id === 'qris' ? (
                  <QrisCodePreview seed={`${invoiceCode}-${plan.priceMonthly}`} />
                ) : (
                  <div className="rounded-xl bg-[#F4F8FD] border border-[#B9D1EA] p-3.5 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-[11px] font-medium text-slate-500">
                          {selectedMethod.accountLabel}
                        </div>
                        <div className="font-mono-num text-base sm:text-lg font-extrabold text-[#142B4A] tracking-wide mt-0.5 truncate">
                          {selectedMethod.accountNumber}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(
                            selectedMethod.accountNumber.replace(/\s+/g, ''),
                            'account'
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-[#DCEAF9] border border-[#B9D1EA] text-xs font-bold text-[#1674C8] shrink-0 cursor-pointer"
                      >
                        {copiedField === 'account' ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{copiedField === 'account' ? 'Tersalin' : 'Salin'}</span>
                      </button>
                    </div>

                    {selectedMethod.category === 'ewallet' && (
                      <div className="pt-2 border-t border-[#D8E7F7]">
                        <label className="flex items-center gap-1.5 text-[11px] font-semibold text-[#475569] mb-1">
                          <Smartphone className="w-3.5 h-3.5 text-[#1674C8]" />
                          <span>Nomor HP {selectedMethod.name} Pengirim (Opsional)</span>
                        </label>
                        <input
                          type="tel"
                          value={payerPhone}
                          onChange={(e) => setPayerPhone(e.target.value)}
                          placeholder="08xxxxxxxxxx"
                          className="w-full px-3 py-2 rounded-xl border border-[#B9D1EA] bg-white text-xs text-[#142B4A] focus:outline-none focus:border-[#1674C8]"
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* How to Pay Steps */}
                <div className="space-y-2.5 pt-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-bold text-[#142B4A]">Cara Pembayaran</div>
                    {selectedMethod.stepsAtm && (
                      <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-[11px] font-semibold">
                        <button
                          type="button"
                          onClick={() => setGuideTab('mobile')}
                          className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                            guideTab === 'mobile'
                              ? 'bg-white text-[#142B4A] shadow-2xs'
                              : 'text-slate-500'
                          }`}
                        >
                          m-Banking
                        </button>
                        <button
                          type="button"
                          onClick={() => setGuideTab('atm')}
                          className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                            guideTab === 'atm'
                              ? 'bg-white text-[#142B4A] shadow-2xs'
                              : 'text-slate-500'
                          }`}
                        >
                          ATM
                        </button>
                      </div>
                    )}
                  </div>

                  <ol className="space-y-2">
                    {activeSteps.map((text, idx) => (
                      <li key={text} className="flex items-start gap-2.5 text-xs text-[#334155]">
                        <span className="w-5 h-5 rounded-full bg-[#DCEAF9] text-[#1674C8] font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span className="leading-relaxed">{text}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Sticky Footer CTA */}
        <div className="px-5 sm:px-6 py-4 border-t border-slate-200 bg-white shrink-0 space-y-2.5">
          {step === 'select' ? (
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="text-[11px] text-slate-500 truncate">
                  {selectedMethod.name}
                </div>
                <div className="font-heading text-lg font-extrabold text-[#142B4A] font-mono-num">
                  {plan.priceFormatted}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setStep('pay')}
                className="px-5 sm:px-6 py-3 rounded-xl bg-[#1674C8] hover:bg-[#125FA4] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 shrink-0 cursor-pointer shadow-sm"
              >
                <span>Lanjut Bayar</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                disabled={verifying}
                onClick={() => setStep('select')}
                className="py-3 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-[#142B4A] cursor-pointer disabled:opacity-60"
              >
                Ganti Metode
              </button>
              <button
                type="button"
                disabled={verifying}
                onClick={handleVerifyPayment}
                className="flex-1 py-3 px-5 rounded-xl bg-[#142B4A] hover:bg-[#1E3B63] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-80"
              >
                {verifying ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Memverifikasi...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4 text-[#F2B84B]" />
                    <span>Saya Sudah Bayar</span>
                  </>
                )}
              </button>
            </div>
          )}

          <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Paket langsung aktif otomatis setelah pembayaran dikonfirmasi</span>
          </div>
        </div>
      </div>
    </div>
  );
};
