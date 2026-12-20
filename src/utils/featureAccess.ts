import {
  AccessBadge,
  AdminQuotaConfig,
  EduvaiAppState,
  FeatureKey,
  PackageTier,
} from '../types/eduvai';

export interface FeatureRule {
  key: FeatureKey;
  label: string;
  badge: AccessBadge;
  allowedPackages: PackageTier[];
  recommendedPackage: PackageTier;
  lockedDescription: string;
}

export const FEATURE_ACCESS_RULES: Record<FeatureKey, FeatureRule> = {
  free_materials: {
    key: 'free_materials',
    label: 'Materi Dasar Gratis',
    badge: 'FREE',
    allowedPackages: ['FREE', 'LITE', 'GROW', 'INTENSIVE'],
    recommendedPackage: 'FREE',
    lockedDescription: 'Tersedia gratis untuk semua pengguna EDUVAI.',
  },
  limited_bank_soal: {
    key: 'limited_bank_soal',
    label: 'Bank Soal & Latihan Terbatas',
    badge: 'FREE',
    allowedPackages: ['FREE', 'LITE', 'GROW', 'INTENSIVE'],
    recommendedPackage: 'LITE',
    lockedDescription:
      'Kuota latihan Bank Soal Free Trial Anda sudah habis. Upgrade ke EDUVAI LITE untuk latihan tanpa batas.',
  },
  try_out: {
    key: 'try_out',
    label: 'Try Out UTBK-SNBT',
    badge: 'FREE',
    allowedPackages: ['FREE', 'LITE', 'GROW', 'INTENSIVE'],
    recommendedPackage: 'LITE',
    lockedDescription:
      'Kuota Try Out Anda sudah habis. Upgrade ke paket LITE (5x/bln), GROW (8x/bln), atau INTENSIVE (12x/bln) untuk melanjutkan Try Out.',
  },
  ai_assistant: {
    key: 'ai_assistant',
    label: 'AI Learning Assistant',
    badge: 'FREE',
    allowedPackages: ['FREE', 'LITE', 'GROW', 'INTENSIVE'],
    recommendedPackage: 'LITE',
    lockedDescription:
      'Semua paket memakai kualitas & model AI yang sama. Upgrade paket untuk mendapatkan kuota tanya AI lebih besar.',
  },
  recorded_mentoring: {
    key: 'recorded_mentoring',
    label: 'Video Mentoring Rekaman',
    badge: 'PREMIUM',
    allowedPackages: ['LITE', 'GROW', 'INTENSIVE'],
    recommendedPackage: 'LITE',
    lockedDescription:
      'Video rekaman mentoring strategi UTBK tersedia pada paket EDUVAI LITE, GROW, dan INTENSIVE.',
  },
  diagnostic_test: {
    key: 'diagnostic_test',
    label: 'Diagnostic Test 20 Soal',
    badge: 'PREMIUM',
    allowedPackages: ['LITE', 'GROW', 'INTENSIVE'],
    recommendedPackage: 'LITE',
    lockedDescription:
      'Pemetaan kemampuan dasar 7 subtes TPS & Tes Literasi beserta penyusunan Study Plan otomatis tersedia mulai dari paket EDUVAI LITE.',
  },
  premium_materials: {
    key: 'premium_materials',
    label: 'Materi & Latihan HOTS Premium',
    badge: 'PREMIUM',
    allowedPackages: ['LITE', 'GROW', 'INTENSIVE'],
    recommendedPackage: 'LITE',
    lockedDescription:
      'Topik lanjutan/HOTS di seluruh 7 subtes dan mode latihan tanpa batas tersedia pada paket EDUVAI LITE, GROW, dan INTENSIVE.',
  },
  live_class_zoom: {
    key: 'live_class_zoom',
    label: 'Live Class Zoom Interaktif',
    badge: 'PREMIUM',
    allowedPackages: ['GROW', 'INTENSIVE'],
    recommendedPackage: 'GROW',
    lockedDescription:
      'Ikuti sesi kelas interaktif tatap muka via Zoom bersama mentor alumni UI, ITB, & UGM pada paket EDUVAI GROW (2x/bln) atau INTENSIVE (4x/bln).',
  },
  group_mentoring_zoom: {
    key: 'group_mentoring_zoom',
    label: 'Group Mentoring Zoom',
    badge: 'PREMIUM',
    allowedPackages: ['GROW', 'INTENSIVE'],
    recommendedPackage: 'GROW',
    lockedDescription:
      'Diskusi kelompok kecil secara langsung via Zoom untuk bedah soal & strategi PTN tersedia pada paket EDUVAI GROW dan INTENSIVE.',
  },
  personal_mentoring_zoom: {
    key: 'personal_mentoring_zoom',
    label: 'Personal Mentoring 1-on-1 Zoom',
    badge: 'PREMIUM',
    allowedPackages: ['INTENSIVE'],
    recommendedPackage: 'INTENSIVE',
    lockedDescription:
      'Pendampingan eksklusif 1-on-1 langsung bersama mentor via Zoom & prioritas konsultasi PTN tersedia khusus pada paket EDUVAI INTENSIVE.',
  },
  exclusive_evaluation: {
    key: 'exclusive_evaluation',
    label: 'Evaluasi IRT & Pendampingan Eksklusif',
    badge: 'PREMIUM',
    allowedPackages: ['GROW', 'INTENSIVE'],
    recommendedPackage: 'GROW',
    lockedDescription:
      'Analisis kelemahan IRT mendalam lintas 7 subtes, proyeksi peluang PTN, serta pendampingan evaluasi eksklusif tersedia pada paket EDUVAI GROW & INTENSIVE.',
  },
};

export function canAccessFeature(pkg: PackageTier | undefined, feature: FeatureKey): boolean {
  const tier: PackageTier = pkg ?? 'FREE';
  return FEATURE_ACCESS_RULES[feature].allowedPackages.includes(tier);
}

export function getPackageAiLimitValue(
  pkg: PackageTier,
  adminConfig: AdminQuotaConfig
): number | 'unlimited' {
  if (pkg === 'LITE') return adminConfig.liteAiLimit;
  if (pkg === 'GROW') return adminConfig.growAiLimit;
  if (pkg === 'INTENSIVE') {
    return adminConfig.intensiveAiLimit <= 0 ? 'unlimited' : adminConfig.intensiveAiLimit;
  }
  return adminConfig.freeAiLimit;
}

export function getPackageTryOutLimitValue(
  pkg: PackageTier,
  adminConfig: AdminQuotaConfig
): number {
  if (pkg === 'LITE') return adminConfig.liteTryOutLimit;
  if (pkg === 'GROW') return adminConfig.growTryOutLimit;
  if (pkg === 'INTENSIVE') return adminConfig.intensiveTryOutLimit;
  return adminConfig.freeTryOutLimit;
}

export function getAiQuotaSummary(state: EduvaiAppState, adminConfig: AdminQuotaConfig) {
  const limit = getPackageAiLimitValue(state.student.activePackage, adminConfig);
  const used = Math.max(0, state.quotaUsage.aiUsed);
  if (limit === 'unlimited') {
    return {
      limit: 'unlimited' as const,
      used,
      remaining: 'unlimited' as const,
      isExceeded: false,
      label: 'Unlimited · Kualitas AI Penuh',
    };
  }
  const remaining = Math.max(0, limit - used);
  return {
    limit,
    used,
    remaining,
    isExceeded: remaining <= 0,
    label: `${remaining} dari ${limit} tanya AI tersisa`,
  };
}
