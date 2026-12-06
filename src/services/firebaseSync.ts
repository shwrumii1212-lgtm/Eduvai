import { signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  type DocumentSnapshot,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { createFreshStudentState, DEFAULT_ADMIN_CONFIG } from '../data/eduvaiData';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import {
  hashNormalizedPhone,
  isSyntheticPhoneAuthEmail,
  isValidIndonesianPhone,
  normalizeIndonesianPhone,
} from '../utils/phone';
import {
  AdminQuotaConfig,
  AiChatSession,
  AppNotification,
  DiagnosticResult,
  EduvaiAppState,
  MentoringBooking,
  PackageTier,
  StudyTask,
  TryOutAttempt,
  TryOutAutosave,
} from '../types/eduvai';

const ADMIN_BOOTSTRAP_EMAIL = 'shwrumii1212@gmail.com';

function sanitizeId(raw: string): string {
  const cleaned = String(raw || '')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 128);
  return cleaned || `doc_${Date.now()}`;
}

export function getPackageTryOutLimit(pkg: PackageTier, cfg: AdminQuotaConfig): number {
  if (pkg === 'LITE') return Number(cfg.liteTryOutLimit ?? 5);
  if (pkg === 'GROW') return Number(cfg.growTryOutLimit ?? 8);
  if (pkg === 'INTENSIVE') return Number(cfg.intensiveTryOutLimit ?? 12);
  return Number(cfg.freeTryOutLimit ?? 2);
}

export function getPackageZoomLimits(pkg: PackageTier) {
  if (pkg === 'INTENSIVE') {
    return { liveClass: 4, groupMentoring: 2, personalMentoring: 1 };
  }
  if (pkg === 'GROW') {
    return { liveClass: 2, groupMentoring: 1, personalMentoring: 0 };
  }
  return { liveClass: 0, groupMentoring: 0, personalMentoring: 0 };
}

export async function fetchCloudAdminConfig(): Promise<AdminQuotaConfig> {
  const path = 'config/quotas';
  try {
    const snap = await getDoc(doc(db, 'config', 'quotas'));
    if (!snap.exists()) return DEFAULT_ADMIN_CONFIG;
    const data = snap.data();
    return {
      freeAiLimit: Number(data.freeAiLimit ?? DEFAULT_ADMIN_CONFIG.freeAiLimit),
      freePracticeLimit: Number(data.freePracticeLimit ?? DEFAULT_ADMIN_CONFIG.freePracticeLimit),
      freeTryOutLimit: Number(data.freeTryOutLimit ?? DEFAULT_ADMIN_CONFIG.freeTryOutLimit),
      liteAiLimit: Number(data.liteAiLimit ?? DEFAULT_ADMIN_CONFIG.liteAiLimit),
      liteTryOutLimit: Number(data.liteTryOutLimit ?? DEFAULT_ADMIN_CONFIG.liteTryOutLimit),
      growAiLimit: Number(data.growAiLimit ?? DEFAULT_ADMIN_CONFIG.growAiLimit),
      growTryOutLimit: Number(data.growTryOutLimit ?? DEFAULT_ADMIN_CONFIG.growTryOutLimit),
      intensiveAiLimit: Number(data.intensiveAiLimit ?? DEFAULT_ADMIN_CONFIG.intensiveAiLimit),
      intensiveTryOutLimit: Number(
        data.intensiveTryOutLimit ?? DEFAULT_ADMIN_CONFIG.intensiveTryOutLimit
      ),
    };
  } catch (error) {
    console.warn('Unable to read cloud admin config, using defaults:', error);
    return DEFAULT_ADMIN_CONFIG;
  }
}

export async function saveCloudAdminConfig(
  nextConfig: AdminQuotaConfig
): Promise<AdminQuotaConfig> {
  const path = 'config/quotas';
  const clamped: AdminQuotaConfig = {
    freeAiLimit: Math.max(1, Math.min(100, Math.round(nextConfig.freeAiLimit))),
    freePracticeLimit: Math.max(1, Math.min(100, Math.round(nextConfig.freePracticeLimit))),
    freeTryOutLimit: Math.max(1, Math.min(50, Math.round(nextConfig.freeTryOutLimit))),
    liteAiLimit: Math.max(1, Math.min(200, Math.round(nextConfig.liteAiLimit))),
    liteTryOutLimit: Math.max(1, Math.min(50, Math.round(nextConfig.liteTryOutLimit))),
    growAiLimit: Math.max(1, Math.min(500, Math.round(nextConfig.growAiLimit))),
    growTryOutLimit: Math.max(1, Math.min(50, Math.round(nextConfig.growTryOutLimit))),
    intensiveAiLimit: Math.max(0, Math.min(1000, Math.round(nextConfig.intensiveAiLimit))),
    intensiveTryOutLimit: Math.max(1, Math.min(50, Math.round(nextConfig.intensiveTryOutLimit))),
  };
  try {
    await setDoc(doc(db, 'config', 'quotas'), {
      ...clamped,
      updatedAt: serverTimestamp(),
    });
    return clamped;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchAllCloudUsersForAdmin(): Promise<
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
> {
  const path = 'users';
  try {
    const q = query(collection(db, 'users'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        phone: String(data.phone ?? ''),
        phoneVerified: Boolean(data.phoneVerified),
        email: String(data.email ?? ''),
        role: String(data.role ?? 'student'),
        name: String(data.name ?? 'Siswa EDUVAI'),
        activePackage: String(data.activePackage ?? 'FREE'),
        tryOutCount: Number(data.quotaUsage?.tryOutUsed ?? 0),
        quotaUsage: (data.quotaUsage ?? {}) as Record<string, number>,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

async function hydrateCloudAccountFromSnap(
  uid: string,
  firebaseUser: User,
  userSnap: DocumentSnapshot,
  adminConfig: AdminQuotaConfig
): Promise<EduvaiAppState> {
  const userPath = `users/${uid}`;
  const userData = userSnap.data() ?? {};
  const baseTemplate = createFreshStudentState({
    id: uid,
    role: (userData.role as 'student' | 'admin') ?? 'student',
    name: String(userData.name ?? 'Siswa EDUVAI'),
    phone: String(userData.phone ?? ''),
    phoneVerified: Boolean(userData.phoneVerified),
    email: String(
      userData.email ?? (isSyntheticPhoneAuthEmail(firebaseUser.email) ? '' : firebaseUser.email ?? '')
    ),
    school: String(userData.school ?? 'SMA/SMK/MA Indonesia'),
    targetPtn: String(userData.targetPtn ?? 'Universitas Indonesia (UI)'),
    targetMajor: String(userData.targetMajor ?? 'Ilmu Komputer'),
    activePackage: (userData.activePackage as PackageTier) ?? 'FREE',
  });

  // Load bounded subcollections in parallel
  const [attemptsSnap, tasksSnap, aiSnap, notifSnap, bookingsSnap, appDataSnap] =
    await Promise.all([
      getDocs(
        query(
          collection(db, 'users', uid, 'tryOutAttempts'),
          where('uid', '==', uid),
          orderBy('createdAt', 'desc'),
          limit(50)
        )
      ).catch((error) => handleFirestoreError(error, OperationType.LIST, `${userPath}/tryOutAttempts`)),
      getDocs(
        query(
          collection(db, 'users', uid, 'studyTasks'),
          where('uid', '==', uid),
          orderBy('createdAt', 'desc'),
          limit(100)
        )
      ).catch((error) => handleFirestoreError(error, OperationType.LIST, `${userPath}/studyTasks`)),
      getDocs(
        query(
          collection(db, 'users', uid, 'aiSessions'),
          where('uid', '==', uid),
          orderBy('updatedAt', 'desc'),
          limit(30)
        )
      ).catch((error) => handleFirestoreError(error, OperationType.LIST, `${userPath}/aiSessions`)),
      getDocs(
        query(
          collection(db, 'users', uid, 'notifications'),
          where('uid', '==', uid),
          orderBy('createdAt', 'desc'),
          limit(50)
        )
      ).catch((error) => handleFirestoreError(error, OperationType.LIST, `${userPath}/notifications`)),
      getDocs(
        query(
          collection(db, 'users', uid, 'mentoringBookings'),
          where('uid', '==', uid),
          orderBy('createdAt', 'desc'),
          limit(50)
        )
      ).catch((error) =>
        handleFirestoreError(error, OperationType.LIST, `${userPath}/mentoringBookings`)
      ),
      getDocs(
        query(
          collection(db, 'users', uid, 'appData'),
          where('uid', '==', uid),
          limit(10)
        )
      ).catch((error) => handleFirestoreError(error, OperationType.LIST, `${userPath}/appData`)),
    ]);

  let activeTryOutAutosave: TryOutAutosave | null = null;
  let diagnosticResult: DiagnosticResult | null = null;
  let questionProgress: EduvaiAppState['questionProgress'] = {};

  appDataSnap.forEach((docSnap) => {
    const data = docSnap.data();
    if (docSnap.id === 'autosave' && data.payload) {
      activeTryOutAutosave = data.payload as TryOutAutosave;
    } else if (docSnap.id === 'diagnostic' && data.payload) {
      diagnosticResult = data.payload as DiagnosticResult;
    } else if (docSnap.id === 'questionProgress' && data.payload) {
      questionProgress = data.payload as EduvaiAppState['questionProgress'];
    }
  });

  const enrolledIds: string[] = Array.isArray(userData.enrolledLiveClassIds)
    ? userData.enrolledLiveClassIds
    : ['lc-3'];

  const tryOutAttempts: TryOutAttempt[] = attemptsSnap.docs.map((d) => {
    const a = d.data();
    return {
      id: String(a.id ?? d.id),
      packageId: String(a.packageId ?? ''),
      packageTitle: String(a.packageTitle ?? ''),
      mode: a.mode === 'subtest' ? 'subtest' : 'full-160',
      ...(a.subtestId ? { subtestId: a.subtestId } : {}),
      date: String(a.date ?? ''),
      score: Number(a.score ?? 0),
      correctCount: Number(a.correctCount ?? 0),
      wrongCount: Number(a.wrongCount ?? 0),
      unansweredCount: Number(a.unansweredCount ?? 0),
      totalQuestions: Number(a.totalQuestions ?? 0),
      percentile: Number(a.percentile ?? 0),
      durationUsedSeconds: Number(a.durationUsedSeconds ?? 0),
      answers: (a.answers ?? {}) as TryOutAttempt['answers'],
      flaggedIds: Array.isArray(a.flaggedIds) ? a.flaggedIds : [],
      ...(Array.isArray(a.questionSnapshotIds)
        ? { questionSnapshotIds: a.questionSnapshotIds }
        : {}),
      subtestScores: Array.isArray(a.subtestScores) ? a.subtestScores : [],
    };
  });

  const studyTasks: StudyTask[] = tasksSnap.docs.map((d) => {
    const t = d.data();
    return {
      id: String(t.id ?? d.id),
      day: t.day,
      timeSlot: String(t.timeSlot ?? ''),
      title: String(t.title ?? ''),
      subtest: t.subtest,
      type: t.type,
      durationMinutes: Number(t.durationMinutes ?? 45),
      completed: Boolean(t.completed),
    };
  });

  const aiSessions: AiChatSession[] =
    aiSnap.docs.length > 0
      ? aiSnap.docs.map((d) => {
          const s = d.data();
          return {
            id: String(s.id ?? d.id),
            title: String(s.title ?? 'Diskusi UTBK'),
            mode: (s.mode as AiChatSession['mode']) ?? 'chat',
            subtest: String(s.subtest ?? 'Penalaran Matematika'),
            updatedAt: String(s.updatedAtLabel ?? 'Baru saja'),
            messages: Array.isArray(s.messages) ? s.messages : [],
          };
        })
      : baseTemplate.aiSessions;

  const notifications: AppNotification[] = notifSnap.docs.map((d) => {
    const n = d.data();
    return {
      id: String(n.id ?? d.id),
      title: String(n.title ?? ''),
      description: String(n.description ?? ''),
      timeAgo: String(n.timeAgo ?? 'Baru saja'),
      read: Boolean(n.read),
      category: (n.category as AppNotification['category']) ?? 'sistem',
      ...(n.targetPage ? { targetPage: n.targetPage } : {}),
    };
  });

  const mentoringBookings: MentoringBooking[] =
    bookingsSnap.docs.length > 0
      ? bookingsSnap.docs.map((d) => {
          const b = d.data();
          return {
            id: String(b.id ?? d.id),
            type: b.type,
            mentorName: String(b.mentorName ?? ''),
            mentorCampus: String(b.mentorCampus ?? ''),
            dateLabel: String(b.dateLabel ?? ''),
            timeLabel: String(b.timeLabel ?? ''),
            topic: String(b.topic ?? ''),
            status: b.status,
          };
        })
      : baseTemplate.mentoringBookings;

  let hydrated: EduvaiAppState = {
    student: {
      ...baseTemplate.student,
      targetScore: Number(userData.targetScore ?? 700),
      packageExpiresAt: String(userData.packageExpiresAt ?? baseTemplate.student.packageExpiresAt),
      subscriptionStartedAt: String(
        userData.subscriptionStartedAt ?? baseTemplate.student.subscriptionStartedAt
      ),
      subscriptionEndsAt: String(
        userData.subscriptionEndsAt ?? baseTemplate.student.subscriptionEndsAt
      ),
      avatarInitials: String(userData.avatarInitials ?? baseTemplate.student.avatarInitials),
      profileCompleted: Boolean(userData.profileCompleted),
    },
    onboarding: {
      ...baseTemplate.onboarding,
      ...(userData.onboarding ?? {}),
    },
    quotaUsage: {
      ...baseTemplate.quotaUsage,
      ...(userData.quotaUsage ?? {}),
    },
    tryOutAttempts,
    activeTryOutAutosave,
    activeResultId: userData.activeResultId ? String(userData.activeResultId) : null,
    studyTasks,
    liveClasses: baseTemplate.liveClasses.map((lc) => ({
      ...lc,
      enrolled: lc.status === 'recorded' || enrolledIds.includes(lc.id),
    })),
    mentoringBookings,
    questionProgress,
    aiSessions,
    activeAiSessionId: String(
      userData.activeAiSessionId || aiSessions[0]?.id || baseTemplate.activeAiSessionId
    ),
    diagnosticResult,
    notifications,
    monthlyTrend: Array.isArray(userData.monthlyTrend) ? userData.monthlyTrend : [],
    settings: {
      ...baseTemplate.settings,
      ...(userData.settings ?? {}),
    },
  };

  // Auto-renew 30-day cycle if expired for paid packages
  const pkg = hydrated.student.activePackage;
  if (pkg !== 'FREE' && hydrated.student.subscriptionEndsAt) {
    const endMs = new Date(hydrated.student.subscriptionEndsAt).getTime();
    if (!Number.isNaN(endMs) && Date.now() >= endMs) {
      const now = new Date();
      const nextEnds = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      const nextFormatted = nextEnds.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
      const limitVal = getPackageTryOutLimit(pkg, adminConfig);
      const resetQuota = {
        ...hydrated.quotaUsage,
        tryOutUsed: 0,
        liveClassUsed: 0,
        groupMentoringUsed: 0,
        personalMentoringUsed: 0,
      };
      const renewNotif: AppNotification = {
        id: `n-renew-${Date.now()}`,
        title: `Periode 30 Hari EDUVAI ${pkg} Diperbarui`,
        description: `Kuota Try Out bulanan Anda telah diperbarui (${limitVal} dari ${limitVal} Try Out tersisa).`,
        timeAgo: 'Baru saja',
        read: false,
        category: 'sistem',
        targetPage: 'try-out-center',
      };
      try {
        await updateDoc(doc(db, 'users', uid), {
          packageExpiresAt: nextFormatted,
          subscriptionStartedAt: now.toISOString(),
          subscriptionEndsAt: nextEnds.toISOString(),
          quotaUsage: resetQuota,
          updatedAt: serverTimestamp(),
        });
        await addCloudNotification(uid, renewNotif);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, userPath);
      }
      hydrated = {
        ...hydrated,
        student: {
          ...hydrated.student,
          packageExpiresAt: nextFormatted,
          subscriptionStartedAt: now.toISOString(),
          subscriptionEndsAt: nextEnds.toISOString(),
        },
        quotaUsage: resetQuota,
        notifications: [renewNotif, ...hydrated.notifications],
      };
    }
  }

  return hydrated;
}

export async function hydrateExistingCloudUserAccount(
  firebaseUser: User,
  adminConfig: AdminQuotaConfig
): Promise<{ status: 'ready'; state: EduvaiAppState } | { status: 'needs_phone' }> {
  const uid = sanitizeId(firebaseUser.uid);
  const userPath = `users/${uid}`;

  let userSnap;
  try {
    userSnap = await getDoc(doc(db, 'users', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  if (!userSnap.exists()) {
    return { status: 'needs_phone' };
  }

  const userData = userSnap.data();
  const normalized = normalizeIndonesianPhone(String(userData.phone ?? ''));
  const hasValidPhone = isValidIndonesianPhone(normalized);
  if (!hasValidPhone) {
    return { status: 'needs_phone' };
  }

  const state = await hydrateCloudAccountFromSnap(uid, firebaseUser, userSnap, adminConfig);
  return { status: 'ready', state };
}

export async function authenticateAndBindCloudAccount(params: {
  firebaseUser: User;
  rawPhone: string;
  adminConfig: AdminQuotaConfig;
  registrationProfile?: {
    name?: string;
    school?: string;
    targetPtn?: string;
    targetMajor?: string;
  };
}): Promise<{ ok: true; state: EduvaiAppState } | { ok: false; error: string }> {
  const { firebaseUser, rawPhone, adminConfig, registrationProfile } = params;
  const normalizedPhone = normalizeIndonesianPhone(rawPhone);
  if (!isValidIndonesianPhone(normalizedPhone)) {
    return {
      ok: false,
      error:
        'Format nomor HP Indonesia tidak valid. Gunakan awalan 08xx atau +628xx (10–14 digit angka).',
    };
  }

  const uid = sanitizeId(firebaseUser.uid);
  const userPath = `users/${uid}`;
  const phoneHash = await hashNormalizedPhone(normalizedPhone);
  const claimPath = `phoneClaims/${phoneHash}`;

  let userSnap;
  try {
    userSnap = await getDoc(doc(db, 'users', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  let claimSnap;
  try {
    claimSnap = await getDoc(doc(db, 'phoneClaims', phoneHash));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, claimPath);
  }

  if (userSnap.exists()) {
    const userData = userSnap.data();
    const existingPhone = normalizeIndonesianPhone(String(userData.phone ?? ''));
    const hasExistingPhone = isValidIndonesianPhone(existingPhone);

    if (hasExistingPhone) {
      if (existingPhone !== normalizedPhone) {
        await signOut(auth).catch(() => {});
        return {
          ok: false,
          error:
            'Nomor HP yang dimasukkan tidak sesuai dengan Nomor HP yang terdaftar pada akun ini. Satu akun EDUVAI terhubung permanen dengan satu nomor HP.',
        };
      }

      if (!claimSnap.exists()) {
        try {
          await setDoc(doc(db, 'phoneClaims', phoneHash), {
            uid,
            createdAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, claimPath);
        }
      }

      const state = await hydrateCloudAccountFromSnap(uid, firebaseUser, userSnap, adminConfig);
      return { ok: true, state };
    }

    if (claimSnap.exists() && claimSnap.data()?.uid !== uid) {
      await signOut(auth).catch(() => {});
      return {
        ok: false,
        error: `Nomor HP ${normalizedPhone} sudah terdaftar pada akun lain. Satu nomor HP hanya dapat digunakan untuk satu akun.`,
      };
    }

    try {
      const batch = writeBatch(db);
      if (!claimSnap.exists()) {
        batch.set(doc(db, 'phoneClaims', phoneHash), {
          uid,
          createdAt: serverTimestamp(),
        });
      }
      batch.update(doc(db, 'users', uid), {
        phone: normalizedPhone,
        phoneHash,
        phoneVerified: false,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      userSnap = await getDoc(doc(db, 'users', uid));
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, userPath);
    }

    const state = await hydrateCloudAccountFromSnap(uid, firebaseUser, userSnap, adminConfig);
    return { ok: true, state };
  }

  if (claimSnap.exists() && claimSnap.data()?.uid !== uid) {
    await signOut(auth).catch(() => {});
    return {
      ok: false,
      error: `Nomor HP ${normalizedPhone} sudah terdaftar pada akun lain. Satu nomor HP hanya dapat digunakan untuk satu akun.`,
    };
  }

  const isBootstrapAdmin =
    firebaseUser.email?.toLowerCase() === ADMIN_BOOTSTRAP_EMAIL && firebaseUser.emailVerified;

  const fresh = createFreshStudentState({
    id: uid,
    role: isBootstrapAdmin ? 'admin' : 'student',
    name: (
      registrationProfile?.name?.trim() ||
      firebaseUser.displayName ||
      firebaseUser.email?.split('@')[0] ||
      'Siswa EDUVAI'
    ).slice(0, 100),
    phone: normalizedPhone,
    phoneVerified: false,
    email: isSyntheticPhoneAuthEmail(firebaseUser.email)
      ? ''
      : (firebaseUser.email || '').slice(0, 150),
    school: (registrationProfile?.school?.trim() || 'SMA/SMK/MA Indonesia').slice(0, 120),
    targetPtn: (registrationProfile?.targetPtn?.trim() || 'Universitas Indonesia (UI)').slice(
      0,
      120
    ),
    targetMajor: (registrationProfile?.targetMajor?.trim() || 'Ilmu Komputer').slice(0, 120),
    activePackage: 'FREE',
  });

  const userDocPayload = {
    uid,
    role: fresh.student.role,
    name: fresh.student.name,
    phone: normalizedPhone,
    phoneHash,
    phoneVerified: false,
    email: fresh.student.email ?? '',
    school: fresh.student.school,
    targetPtn: fresh.student.targetPtn,
    targetMajor: fresh.student.targetMajor,
    targetScore: Math.round(fresh.student.targetScore),
    activePackage: fresh.student.activePackage,
    packageExpiresAt: fresh.student.packageExpiresAt,
    subscriptionStartedAt: fresh.student.subscriptionStartedAt ?? new Date().toISOString(),
    subscriptionEndsAt: fresh.student.subscriptionEndsAt ?? new Date().toISOString(),
    avatarInitials: fresh.student.avatarInitials.slice(0, 4),
    profileCompleted: fresh.student.profileCompleted,
    activeResultId: '',
    activeAiSessionId: fresh.activeAiSessionId,
    onboarding: fresh.onboarding,
    quotaUsage: fresh.quotaUsage,
    settings: fresh.settings,
    monthlyTrend: fresh.monthlyTrend,
    enrolledLiveClassIds: fresh.liveClasses.filter((c) => c.enrolled).map((c) => c.id),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    // Batch 1: atomically claim phoneHash + create user root doc (satisfies getAfter rule)
    const rootBatch = writeBatch(db);
    if (!claimSnap.exists()) {
      rootBatch.set(doc(db, 'phoneClaims', phoneHash), {
        uid,
        createdAt: serverTimestamp(),
      });
    }
    rootBatch.set(doc(db, 'users', uid), userDocPayload);
    await rootBatch.commit();

    // Batch 2: seed subcollections once /users/{uid} exists on server
    const subBatch = writeBatch(db);
    for (const sess of fresh.aiSessions) {
      const sId = sanitizeId(sess.id);
      subBatch.set(doc(db, 'users', uid, 'aiSessions', sId), {
        uid,
        id: sId,
        title: sess.title.slice(0, 120),
        mode: sess.mode,
        subtest: sess.subtest.slice(0, 80),
        updatedAtLabel: sess.updatedAt.slice(0, 40),
        messages: sess.messages.slice(-100),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const notif of fresh.notifications) {
      const nId = sanitizeId(notif.id);
      const notifDoc: Record<string, unknown> = {
        uid,
        id: nId,
        title: notif.title.slice(0, 140),
        description: notif.description.slice(0, 400),
        timeAgo: notif.timeAgo.slice(0, 40),
        read: notif.read,
        category: notif.category,
        createdAt: serverTimestamp(),
      };
      if (notif.targetPage) notifDoc.targetPage = notif.targetPage;
      subBatch.set(doc(db, 'users', uid, 'notifications', nId), notifDoc);
    }
    for (const booking of fresh.mentoringBookings) {
      const bId = sanitizeId(booking.id);
      subBatch.set(doc(db, 'users', uid, 'mentoringBookings', bId), {
        uid,
        id: bId,
        type: booking.type,
        mentorName: booking.mentorName.slice(0, 100),
        mentorCampus: booking.mentorCampus.slice(0, 100),
        dateLabel: booking.dateLabel.slice(0, 40),
        timeLabel: booking.timeLabel.slice(0, 40),
        topic: booking.topic.slice(0, 160),
        status: booking.status,
        createdAt: serverTimestamp(),
      });
    }
    await subBatch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, userPath);
  }

  return { ok: true, state: fresh };
}

export async function addCloudNotification(uid: string, notif: AppNotification) {
  const safeUid = sanitizeId(uid);
  const nId = sanitizeId(notif.id);
  const path = `users/${safeUid}/notifications/${nId}`;
  const docData: Record<string, unknown> = {
    uid: safeUid,
    id: nId,
    title: notif.title.slice(0, 140),
    description: notif.description.slice(0, 400),
    timeAgo: notif.timeAgo.slice(0, 40),
    read: Boolean(notif.read),
    category: notif.category,
    createdAt: serverTimestamp(),
  };
  if (notif.targetPage) docData.targetPage = notif.targetPage;
  try {
    await setDoc(doc(db, 'users', safeUid, 'notifications', nId), docData);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function syncCloudProfileAndSettings(uid: string, state: EduvaiAppState) {
  const safeUid = sanitizeId(uid);
  const path = `users/${safeUid}`;
  const payload = {
    name: (state.student.name || 'Siswa EDUVAI').slice(0, 100),
    school: (state.student.school || '').slice(0, 120),
    targetPtn: (state.student.targetPtn || '').slice(0, 120),
    targetMajor: (state.student.targetMajor || '').slice(0, 120),
    targetScore: Math.max(100, Math.min(1000, Math.round(state.student.targetScore || 700))),
    avatarInitials: (state.student.avatarInitials || 'ED').slice(0, 4),
    profileCompleted: Boolean(state.student.profileCompleted),
    onboarding: state.onboarding,
    settings: {
      ...state.settings,
      dailyTargetMinutes: Math.max(
        10,
        Math.min(720, Math.round(state.settings.dailyTargetMinutes || 90))
      ),
    },
    activeResultId: state.activeResultId ? String(state.activeResultId).slice(0, 128) : '',
    activeAiSessionId: String(state.activeAiSessionId || '').slice(0, 128),
    enrolledLiveClassIds: state.liveClasses.filter((c) => c.enrolled).map((c) => c.id).slice(0, 50),
    updatedAt: serverTimestamp(),
  };
  try {
    await updateDoc(doc(db, 'users', safeUid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function syncCloudAutosave(uid: string, autosave: TryOutAutosave | null) {
  const safeUid = sanitizeId(uid);
  const path = `users/${safeUid}/appData/autosave`;
  try {
    if (!autosave) {
      await deleteDoc(doc(db, 'users', safeUid, 'appData', 'autosave'));
    } else {
      await setDoc(doc(db, 'users', safeUid, 'appData', 'autosave'), {
        uid: safeUid,
        kind: 'autosave',
        payload: autosave,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function syncCloudQuestionProgress(
  uid: string,
  progress: EduvaiAppState['questionProgress']
) {
  const safeUid = sanitizeId(uid);
  const path = `users/${safeUid}/appData/questionProgress`;
  try {
    await setDoc(doc(db, 'users', safeUid, 'appData', 'questionProgress'), {
      uid: safeUid,
      kind: 'questionProgress',
      payload: progress,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function submitCloudTryOutComplete(
  uid: string,
  state: EduvaiAppState,
  attempt: TryOutAttempt,
  adminConfig: AdminQuotaConfig
): Promise<{ ok: boolean; state?: EduvaiAppState; error?: string; code?: string }> {
  const safeUid = sanitizeId(uid);
  const pkg = state.student.activePackage;
  const limitVal = getPackageTryOutLimit(pkg, adminConfig);
  const currentUsed = Number(state.quotaUsage.tryOutUsed ?? 0);

  if (state.tryOutAttempts.some((a) => a.id === attempt.id)) {
    return { ok: true, state };
  }

  if (currentUsed >= limitVal) {
    return {
      ok: false,
      code: 'QUOTA_EXCEEDED',
      error:
        pkg === 'FREE'
          ? `Kuota Try Out Free Trial Anda sudah habis (0 dari ${limitVal} Try Out tersisa). Pilih paket EDUVAI untuk melanjutkan.`
          : `Kuota Try Out paket EDUVAI ${pkg} Anda sudah habis (${limitVal} dari ${limitVal} terpakai). Silakan upgrade paket atau perpanjang periode langganan.`,
    };
  }

  const nextUsed = currentUsed + 1;
  const remaining = Math.max(0, limitVal - nextUsed);
  const monthLabel = new Date().toLocaleDateString('id-ID', { month: 'short' });
  const nextTrend = [...state.monthlyTrend];
  if (nextTrend.length === 0) {
    nextTrend.push({ month: monthLabel, score: attempt.score });
  } else {
    nextTrend.push({
      month: `${monthLabel} #${state.tryOutAttempts.length + 1}`,
      score: attempt.score,
    });
  }
  const boundedTrend = nextTrend.slice(-12);

  const attemptId = sanitizeId(attempt.id);
  const attemptDoc: Record<string, unknown> = {
    uid: safeUid,
    id: attemptId,
    packageId: attempt.packageId.slice(0, 64),
    packageTitle: attempt.packageTitle.slice(0, 120),
    mode: attempt.mode,
    date: attempt.date.slice(0, 40),
    score: Number(attempt.score),
    correctCount: Math.max(0, Math.round(attempt.correctCount)),
    wrongCount: Math.max(0, Math.round(attempt.wrongCount)),
    unansweredCount: Math.max(0, Math.round(attempt.unansweredCount)),
    totalQuestions: Math.max(1, Math.round(attempt.totalQuestions)),
    percentile: Number(attempt.percentile),
    durationUsedSeconds: Math.max(0, Math.round(attempt.durationUsedSeconds)),
    answers: attempt.answers,
    flaggedIds: attempt.flaggedIds.slice(0, 300),
    subtestScores: attempt.subtestScores.slice(0, 10),
    createdAt: serverTimestamp(),
  };
  if (attempt.subtestId) attemptDoc.subtestId = attempt.subtestId;
  if (Array.isArray(attempt.questionSnapshotIds)) {
    attemptDoc.questionSnapshotIds = attempt.questionSnapshotIds.slice(0, 300);
  }

  const notif: AppNotification = {
    id: `n-to-${Date.now()}`,
    title: `Skor Estimasi ${attempt.packageTitle}: ${attempt.score}`,
    description: `Benar ${attempt.correctCount}/${attempt.totalQuestions}. Sisa kuota: ${remaining} dari ${limitVal} Try Out tersisa.`,
    timeAgo: 'Baru saja',
    read: false,
    category: 'tryout',
    targetPage: 'try-out-result',
  };

  const nextQuotaUsage = {
    ...state.quotaUsage,
    tryOutUsed: nextUsed,
  };
  const nextOnboarding = {
    ...state.onboarding,
    firstPracticeDone: true,
  };

  try {
    await setDoc(doc(db, 'users', safeUid, 'tryOutAttempts', attemptId), attemptDoc);
    await updateDoc(doc(db, 'users', safeUid), {
      quotaUsage: nextQuotaUsage,
      onboarding: nextOnboarding,
      monthlyTrend: boundedTrend,
      activeResultId: attemptId,
      updatedAt: serverTimestamp(),
    });
    await syncCloudAutosave(safeUid, null);
    await addCloudNotification(safeUid, notif);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${safeUid}/tryOutAttempts/${attemptId}`);
  }

  const nextState: EduvaiAppState = {
    ...state,
    quotaUsage: nextQuotaUsage,
    onboarding: nextOnboarding,
    activeTryOutAutosave: null,
    tryOutAttempts: [{ ...attempt, id: attemptId }, ...state.tryOutAttempts],
    activeResultId: attemptId,
    monthlyTrend: boundedTrend,
    notifications: [notif, ...state.notifications],
  };

  return { ok: true, state: nextState };
}

export async function submitCloudPracticeComplete(
  uid: string,
  state: EduvaiAppState,
  adminConfig: AdminQuotaConfig,
  payload: {
    subtestName: string;
    topicTitle: string;
    isPremiumTopic: boolean;
    correctCount: number;
    totalQuestions: number;
    questionProgressUpdates: Record<
      string,
      { selected: string; isCorrect: boolean; bookmarked: boolean }
    >;
  }
): Promise<{ ok: boolean; state?: EduvaiAppState; error?: string; code?: string }> {
  const safeUid = sanitizeId(uid);
  const pkg = state.student.activePackage;
  if (pkg === 'FREE' && payload.isPremiumTopic) {
    return {
      ok: false,
      code: 'PREMIUM_REQUIRED',
      error: 'Bank soal ini memerlukan paket berbayar EDUVAI (LITE, GROW, atau INTENSIVE).',
    };
  }
  const currentUsed = Number(state.quotaUsage.practiceUsed ?? 0);
  const limitVal = Number(adminConfig.freePracticeLimit ?? 5);
  if (pkg === 'FREE' && currentUsed >= limitVal) {
    return {
      ok: false,
      code: 'QUOTA_EXCEEDED',
      error: `Kuota latihan gratis Anda telah habis (${currentUsed}/${limitVal}). Klik Unlock untuk berlangganan paket berbayar.`,
    };
  }

  const nextUsed = currentUsed + 1;
  const remaining = Math.max(0, limitVal - nextUsed);
  const nextQuotaUsage = {
    ...state.quotaUsage,
    practiceUsed: nextUsed,
  };
  const nextOnboarding = {
    ...state.onboarding,
    firstPracticeDone: true,
  };
  const mergedProgress = {
    ...state.questionProgress,
    ...payload.questionProgressUpdates,
  };
  const notif: AppNotification = {
    id: `n-prac-${Date.now()}`,
    title: `Latihan Selesai: ${payload.topicTitle}`,
    description: `${payload.subtestName} · Skor benar ${payload.correctCount}/${payload.totalQuestions}.${
      pkg === 'FREE'
        ? ` Sisa kuota latihan gratis: ${remaining} dari ${limitVal} sesi.`
        : ' Progres tersimpan otomatis di cloud.'
    }`,
    timeAgo: 'Baru saja',
    read: false,
    category: 'sistem',
    targetPage: 'question-bank',
  };

  try {
    await updateDoc(doc(db, 'users', safeUid), {
      quotaUsage: nextQuotaUsage,
      onboarding: nextOnboarding,
      updatedAt: serverTimestamp(),
    });
    await syncCloudQuestionProgress(safeUid, mergedProgress);
    await addCloudNotification(safeUid, notif);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${safeUid}`);
  }

  return {
    ok: true,
    state: {
      ...state,
      quotaUsage: nextQuotaUsage,
      onboarding: nextOnboarding,
      questionProgress: mergedProgress,
      notifications: [notif, ...state.notifications],
    },
  };
}

export async function submitCloudDiagnosticComplete(
  uid: string,
  state: EduvaiAppState,
  result: DiagnosticResult
): Promise<EduvaiAppState> {
  const safeUid = sanitizeId(uid);
  const nextQuotaUsage = {
    ...state.quotaUsage,
    diagnosticUsed: Number(state.quotaUsage.diagnosticUsed ?? 0) + 1,
  };
  const nextOnboarding = {
    ...state.onboarding,
    diagnosticCompleted: true,
    diagnosticReviewed: true,
  };
  const notif: AppNotification = {
    id: `n-diag-${Date.now()}`,
    title: 'Hasil Diagnostic Test 20 Soal Selesai',
    description: `Skor estimasi awal: ${result.baselineScore}. Fokus utama: ${result.weakestSubtest}.`,
    timeAgo: 'Baru saja',
    read: false,
    category: 'ai',
    targetPage: 'study-plan',
  };

  try {
    await setDoc(doc(db, 'users', safeUid, 'appData', 'diagnostic'), {
      uid: safeUid,
      kind: 'diagnostic',
      payload: result,
      updatedAt: serverTimestamp(),
    });
    await updateDoc(doc(db, 'users', safeUid), {
      quotaUsage: nextQuotaUsage,
      onboarding: nextOnboarding,
      updatedAt: serverTimestamp(),
    });
    await addCloudNotification(safeUid, notif);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${safeUid}/appData/diagnostic`);
  }

  return {
    ...state,
    quotaUsage: nextQuotaUsage,
    onboarding: nextOnboarding,
    diagnosticResult: result,
    notifications: [notif, ...state.notifications],
  };
}

export async function updateCloudSubscription(
  uid: string,
  state: EduvaiAppState,
  adminConfig: AdminQuotaConfig,
  action: 'change' | 'renew',
  targetPackage?: PackageTier
): Promise<EduvaiAppState> {
  const safeUid = sanitizeId(uid);
  const validPackages: PackageTier[] = ['FREE', 'LITE', 'GROW', 'INTENSIVE'];
  const nextPkg: PackageTier =
    action === 'renew'
      ? state.student.activePackage
      : targetPackage && validPackages.includes(targetPackage)
      ? targetPackage
      : state.student.activePackage;

  const now = new Date();
  const ends = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const endsFormatted = ends.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const packageExpiresAt = nextPkg === 'FREE' ? 'Akun Gratis Aktif' : endsFormatted;
  const nextLimit = getPackageTryOutLimit(nextPkg, adminConfig);
  const nextQuotaUsage = {
    ...state.quotaUsage,
    tryOutUsed: 0,
    liveClassUsed: 0,
    groupMentoringUsed: 0,
    personalMentoringUsed: 0,
  };
  const notif: AppNotification = {
    id: `n-sub-${Date.now()}`,
    title:
      action === 'renew'
        ? `Langganan EDUVAI ${nextPkg} Diperpanjang 30 Hari`
        : `Paket Aktif Diubah ke EDUVAI ${nextPkg}`,
    description: `Kuota Try Out periode 30 hari aktif: ${nextLimit} dari ${nextLimit} Try Out tersisa.`,
    timeAgo: 'Baru saja',
    read: false,
    category: 'sistem',
    targetPage: 'try-out-center',
  };

  try {
    await updateDoc(doc(db, 'users', safeUid), {
      activePackage: nextPkg,
      packageExpiresAt,
      subscriptionStartedAt: now.toISOString(),
      subscriptionEndsAt: ends.toISOString(),
      quotaUsage: nextQuotaUsage,
      updatedAt: serverTimestamp(),
    });
    await addCloudNotification(safeUid, notif);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${safeUid}`);
  }

  return {
    ...state,
    student: {
      ...state.student,
      activePackage: nextPkg,
      packageExpiresAt,
      subscriptionStartedAt: now.toISOString(),
      subscriptionEndsAt: ends.toISOString(),
    },
    quotaUsage: nextQuotaUsage,
    notifications: [notif, ...state.notifications],
  };
}

export async function saveCloudAiSession(uid: string, sess: AiChatSession, isNew: boolean) {
  const safeUid = sanitizeId(uid);
  const sId = sanitizeId(sess.id);
  const path = `users/${safeUid}/aiSessions/${sId}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'users', safeUid, 'aiSessions', sId), {
        uid: safeUid,
        id: sId,
        title: sess.title.slice(0, 120),
        mode: sess.mode,
        subtest: sess.subtest.slice(0, 80),
        updatedAtLabel: sess.updatedAt.slice(0, 40),
        messages: sess.messages.slice(-100),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'users', safeUid, 'aiSessions', sId), {
        title: sess.title.slice(0, 120),
        mode: sess.mode,
        subtest: sess.subtest.slice(0, 80),
        updatedAtLabel: sess.updatedAt.slice(0, 40),
        messages: sess.messages.slice(-100),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function syncCloudAiQuotaIncrement(uid: string, nextQuotaUsage: EduvaiAppState['quotaUsage']) {
  const safeUid = sanitizeId(uid);
  try {
    await updateDoc(doc(db, 'users', safeUid), {
      quotaUsage: nextQuotaUsage,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${safeUid}`);
  }
}

export async function saveCloudStudyTask(uid: string, task: StudyTask, isNew: boolean) {
  const safeUid = sanitizeId(uid);
  const tId = sanitizeId(task.id);
  const path = `users/${safeUid}/studyTasks/${tId}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'users', safeUid, 'studyTasks', tId), {
        uid: safeUid,
        id: tId,
        day: task.day,
        timeSlot: task.timeSlot.slice(0, 40),
        title: task.title.slice(0, 160),
        subtest: task.subtest.slice(0, 80),
        type: task.type,
        durationMinutes: Math.max(5, Math.min(600, Math.round(task.durationMinutes || 45))),
        completed: Boolean(task.completed),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'users', safeUid, 'studyTasks', tId), {
        day: task.day,
        timeSlot: task.timeSlot.slice(0, 40),
        title: task.title.slice(0, 160),
        subtest: task.subtest.slice(0, 80),
        type: task.type,
        durationMinutes: Math.max(5, Math.min(600, Math.round(task.durationMinutes || 45))),
        completed: Boolean(task.completed),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCloudStudyTask(uid: string, taskId: string) {
  const safeUid = sanitizeId(uid);
  const tId = sanitizeId(taskId);
  try {
    await deleteDoc(doc(db, 'users', safeUid, 'studyTasks', tId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${safeUid}/studyTasks/${tId}`);
  }
}

export async function markCloudNotificationsRead(uid: string, notifIds: string[]) {
  const safeUid = sanitizeId(uid);
  if (notifIds.length === 0) return;
  try {
    const batch = writeBatch(db);
    for (const id of notifIds.slice(0, 50)) {
      batch.update(doc(db, 'users', safeUid, 'notifications', sanitizeId(id)), { read: true });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${safeUid}/notifications`);
  }
}

export async function enrollCloudLiveClass(
  uid: string,
  state: EduvaiAppState,
  classId: string
): Promise<EduvaiAppState | null> {
  const safeUid = sanitizeId(uid);
  const zoomLimits = getPackageZoomLimits(state.student.activePackage);
  if (zoomLimits.liveClass <= 0) return null;
  const used = Number(state.quotaUsage.liveClassUsed ?? 0);
  if (used >= zoomLimits.liveClass) return null;

  const nextLiveClasses = state.liveClasses.map((c) =>
    c.id === classId ? { ...c, enrolled: true } : c
  );
  const nextQuotaUsage = {
    ...state.quotaUsage,
    liveClassUsed: used + 1,
  };
  try {
    await updateDoc(doc(db, 'users', safeUid), {
      quotaUsage: nextQuotaUsage,
      enrolledLiveClassIds: nextLiveClasses.filter((c) => c.enrolled).map((c) => c.id),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${safeUid}`);
  }

  return {
    ...state,
    quotaUsage: nextQuotaUsage,
    liveClasses: nextLiveClasses,
  };
}

export async function bookCloudMentoring(
  uid: string,
  state: EduvaiAppState,
  booking: Omit<MentoringBooking, 'id' | 'status'>
): Promise<EduvaiAppState | null> {
  const safeUid = sanitizeId(uid);
  const zoomLimits = getPackageZoomLimits(state.student.activePackage);
  const isPersonal = booking.type === 'Personal Mentoring Zoom';
  const isGroup = booking.type === 'Group Mentoring Zoom';
  const groupUsed = Number(state.quotaUsage.groupMentoringUsed ?? 0);
  const personalUsed = Number(state.quotaUsage.personalMentoringUsed ?? 0);

  if (isGroup && (zoomLimits.groupMentoring <= 0 || groupUsed >= zoomLimits.groupMentoring)) {
    return null;
  }
  if (
    isPersonal &&
    (zoomLimits.personalMentoring <= 0 || personalUsed >= zoomLimits.personalMentoring)
  ) {
    return null;
  }

  const bId = `mb-${Date.now()}`;
  const newBooking: MentoringBooking = {
    ...booking,
    id: bId,
    status: 'Terjadwal',
  };
  const nextQuotaUsage = {
    ...state.quotaUsage,
    groupMentoringUsed: isGroup ? groupUsed + 1 : groupUsed,
    personalMentoringUsed: isPersonal ? personalUsed + 1 : personalUsed,
  };
  const notif: AppNotification = {
    id: `n-ment-${Date.now()}`,
    title: `${booking.type} Terjadwal`,
    description: `${booking.mentorName} · ${booking.dateLabel} ${booking.timeLabel}`,
    timeAgo: 'Baru saja',
    read: false,
    category: 'jadwal',
    targetPage: 'mentoring',
  };

  try {
    await setDoc(doc(db, 'users', safeUid, 'mentoringBookings', bId), {
      uid: safeUid,
      id: bId,
      type: newBooking.type,
      mentorName: newBooking.mentorName.slice(0, 100),
      mentorCampus: newBooking.mentorCampus.slice(0, 100),
      dateLabel: newBooking.dateLabel.slice(0, 40),
      timeLabel: newBooking.timeLabel.slice(0, 40),
      topic: newBooking.topic.slice(0, 160),
      status: newBooking.status,
      createdAt: serverTimestamp(),
    });
    await updateDoc(doc(db, 'users', safeUid), {
      quotaUsage: nextQuotaUsage,
      updatedAt: serverTimestamp(),
    });
    await addCloudNotification(safeUid, notif);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${safeUid}/mentoringBookings/${bId}`);
  }

  return {
    ...state,
    quotaUsage: nextQuotaUsage,
    mentoringBookings: [newBooking, ...state.mentoringBookings],
    notifications: [notif, ...state.notifications],
  };
}
