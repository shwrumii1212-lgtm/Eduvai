import React from 'react';
import { ArrowRight, Crown, Lock, Sparkles, X } from 'lucide-react';
import { FEATURE_ACCESS_RULES } from '../utils/featureAccess';
import { FeatureKey, PackageTier } from '../types/eduvai';

interface UpgradeModalProps {
  open: boolean;
  featureKey: FeatureKey | null;
  customTitle?: string;
  customDescription?: string;
  recommendedPackageOverride?: PackageTier;
  activePackage: PackageTier;
  isAuthenticated: boolean;
  onClose: () => void;
  onProceedToUpgrade: (recommendedPkg: PackageTier) => void;
}

const PACKAGE_PRICE_TEXT: Record<PackageTier, string> = {
  FREE: 'Gratis',
  LITE: 'Rp25.000 / bulan',
  GROW: 'Rp50.000 / bulan',
  INTENSIVE: 'Rp75.000 / bulan',
};

const PACKAGE_HIGHLIGHTS: Record<PackageTier, string[]> = {
  FREE: [],
  LITE: [
    'Diagnostic Test 20 Soal & Analisis 7 Subtes',
    'Bank Soal & Materi Premium HOTS Tanpa Batas',
    '5x Try Out per bulan (periode 30 hari)',
    'Kuota AI Learning Assistant lebih besar (15x)',
  ],
  GROW: [
    '8x Try Out per bulan (periode 30 hari)',
    '2x Live Class Zoom & 1x Group Mentoring Zoom / bln',
    'Evaluasi IRT Mendalam & Progress Tracker Eksklusif',
    'Semua fitur EDUVAI LITE + kuota AI lebih besar (40x)',
  ],
  INTENSIVE: [
    '12x Try Out per bulan (periode 30 hari)',
    '4x Live Class Zoom & 2x Group Mentoring Zoom / bln',
    '1x Personal Mentoring 1-on-1 Zoom & Prioritas Konsultasi',
    'Kuota AI Assistant Tertinggi / Unlimited',
  ],
};

export const UpgradeModal: React.FC<UpgradeModalProps> = ({
  open,
  featureKey,
  customTitle,
  customDescription,
  recommendedPackageOverride,
  activePackage,
  isAuthenticated,
  onClose,
  onProceedToUpgrade,
}) => {
  if (!open) return null;

  const rule = featureKey ? FEATURE_ACCESS_RULES[featureKey] : null;
  const recommendedPkg: PackageTier =
    recommendedPackageOverride ?? rule?.recommendedPackage ?? 'LITE';
  const title = customTitle ?? rule?.label ?? 'Fitur Premium EDUVAI';
  const description =
    customDescription ??
    rule?.lockedDescription ??
    'Upgrade paket EDUVAI untuk membuka akses penuh fitur ini.';

  return (
    <div
      className="fixed inset-0 z-50 bg-[#142B4A]/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upgrade-modal-title"
    >
      <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        <div className="bg-gradient-to-r from-[#142B4A] to-[#1D4378] text-white p-6 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
              <Crown className="w-6 h-6 text-[#F2B84B]" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#F2B84B] text-[#142B4A] text-[10px] font-extrabold tracking-wide uppercase">
                <Lock className="w-3 h-3" />
                <span>PREMIUM · LOCKED ({activePackage})</span>
              </div>
              <h2
                id="upgrade-modal-title"
                className="font-heading text-lg sm:text-xl font-extrabold mt-2 leading-snug"
              >
                {title}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            aria-label="Tutup pop-up upgrade"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <p className="text-sm text-slate-600 leading-relaxed">{description}</p>

          <div className="rounded-2xl bg-[#DCEAF9] border border-[#9EC3EA] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#1674C8]" />
                <span className="font-heading font-bold text-sm text-[#142B4A]">
                  Rekomendasi: EDUVAI {recommendedPkg}
                </span>
              </div>
              <span className="font-mono-num text-xs font-extrabold text-[#065F46] bg-[#DCFCE7] border border-[#86EFAC] px-2.5 py-1 rounded-lg">
                {PACKAGE_PRICE_TEXT[recommendedPkg]}
              </span>
            </div>

            <ul className="space-y-1.5 text-xs text-[#142B4A]">
              {(PACKAGE_HIGHLIGHTS[recommendedPkg] ?? []).map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#1674C8] mt-1.5 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="text-[11px] text-slate-500">
            Catatan: Akun <strong>Free Trial</strong> tetap dapat mengakses Materi Gratis, Bank Soal
            dasar, Latihan Terbatas, Try Out sesuai kuota, AI Assistant (kualitas AI sama), dan
            Video Mentoring Rekaman.
          </div>

          <div className="flex flex-col-reverse sm:flex-row items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto flex-1 py-2.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-[#142B4A] cursor-pointer"
            >
              Lanjut Belajar Gratis
            </button>
            <button
              type="button"
              onClick={() => onProceedToUpgrade(recommendedPkg)}
              className="w-full sm:w-auto flex-1 py-2.5 px-4 rounded-xl bg-[#1674C8] hover:bg-[#125FA4] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{isAuthenticated ? `Lihat Paket ${recommendedPkg}` : 'Daftar / Upgrade Paket'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
