import React, { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { AuthModal } from './components/AuthModal';
import { AIAssistantView } from './components/AIAssistantView';
import {
  AdminPanelView,
  NotificationsView,
  ProfileView,
  SettingsView,
  SubscriptionView,
} from './components/AccountViews';
import { DashboardView } from './components/DashboardView';
import {
  DiagnosticTestView,
  StudyPlanView,
} from './components/DiagnosticAndStudyPlanViews';
import { LandingPage } from './components/LandingPage';
import {
  MentoringView,
  ProgressTrackerView,
} from './components/MentoringAndProgressViews';
import { PortalLayout } from './components/PortalLayout';
import {
  LiveClassView,
  QuestionBankView,
} from './components/QuestionBankAndLiveClassViews';
import { TryOutCenterView, TryOutResultView } from './components/TryOutViews';
import { UpgradeModal } from './components/UpgradeModal';
import {
  createFreshStudentState,
  DEFAULT_ADMIN_CONFIG,
} from './data/eduvaiData';
import { auth } from './firebase';
import {
  bookCloudMentoring,
  deleteCloudStudyTask,
  enrollCloudLiveClass,
  fetchCloudAdminConfig,
  getPackageTryOutLimit,
  hydrateExistingCloudUserAccount,
  markCloudNotificationsRead,
  saveCloudAiSession,
  saveCloudStudyTask,
  submitCloudDiagnosticComplete,
  submitCloudPracticeComplete,
  submitCloudTryOutComplete,
  syncCloudAiQuotaIncrement,
  syncCloudAutosave,
  syncCloudProfileAndSettings,
  syncCloudQuestionProgress,
  updateCloudSubscription,
} from './services/firebaseSync';
import {
  AdminQuotaConfig,
  DiagnosticResult,
  EduvaiAppState,
  FeatureKey,
  MentoringBooking,
  PackageTier,
  PortalPage,
  StudentProfile,
  StudyTask,
  SubtestId,
  TryOutAttempt,
  TryOutAutosave,
} from './types/eduvai';
import { isSyntheticPhoneAuthEmail } from './utils/phone';

export default function App() {
  const [authToken, setAuthToken] = useState<string>('');
  const [authMode, setAuthMode] = useState<'firebase' | 'server' | null>(null);
  const [firebaseUid, setFirebaseUid] = useState<string>('');
  const [pendingFirebaseUser, setPendingFirebaseUser] = useState<User | null>(null);
  const [state, setState] = useState<EduvaiAppState | null>(null);
  const [adminConfig, setAdminConfig] = useState<AdminQuotaConfig>(DEFAULT_ADMIN_CONFIG);
  const [bootLoading, setBootLoading] = useState<boolean>(true);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved');

  const [viewMode, setViewMode] = useState<'landing' | 'portal'>('landing');
  const [activePage, setActivePage] = useState<PortalPage>('dashboard');
  const [authModal, setAuthModal] = useState<{
    open: boolean;
    mode: 'login' | 'register';
    preselectedPackage?: PackageTier;
  }>({ open: false, mode: 'login' });
  const [upgradeModal, setUpgradeModal] = useState<{
    open: boolean;
    featureKey: FeatureKey | null;
    recommendedPackage?: PackageTier;
  }>({ open: false, featureKey: null });
  const [subscriptionNotice, setSubscriptionNotice] = useState<{
    title: string;
    message: string;
  } | null>(null);
  const [aiPrefillPrompt, setAiPrefillPrompt] = useState<string>('');

  const saveTimerRef = useRef<number | null>(null);
  const authSuccessLockRef = useRef<boolean>(false);

  const cancelPendingSave = () => {
    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
  };

  // Load config + restore either Firebase Cloud session (cross-device) or Server SQLite session on mount
  useEffect(() => {
    let active = true;
    let resolvedConfig = DEFAULT_ADMIN_CONFIG;

    const loadConfigs = Promise.all([
      fetchCloudAdminConfig().catch(() => null),
      fetch('/api/config')
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => data?.adminConfig ?? null)
        .catch(() => null),
    ]).then(([cloudCfg, serverCfg]) => {
      resolvedConfig = cloudCfg ?? serverCfg ?? DEFAULT_ADMIN_CONFIG;
      if (active) setAdminConfig(resolvedConfig);
      return resolvedConfig;
    });

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!active) return;
      if (authSuccessLockRef.current) return;

      const cfg = await loadConfigs;
      if (!active) return;

      const isCloudPhoneUser = Boolean(
        fbUser?.providerData.some((p) => p.providerId === 'password') &&
          isSyntheticPhoneAuthEmail(fbUser?.email)
      );

      if (fbUser && (fbUser.emailVerified || isCloudPhoneUser)) {
        try {
          const result = await hydrateExistingCloudUserAccount(fbUser, cfg);
          if (!active) return;
          if (result.status === 'needs_phone') {
            setPendingFirebaseUser(fbUser);
            setAuthModal({ open: true, mode: 'register' });
            setAuthMode(null);
            setFirebaseUid('');
            setState(null);
            setViewMode('landing');
          } else {
            setPendingFirebaseUser(null);
            setAuthMode('firebase');
            setFirebaseUid(fbUser.uid);
            setState(result.state);
            setViewMode('portal');
          }
        } catch (err) {
          console.error('Failed to hydrate cloud account:', err);
        } finally {
          if (active) setBootLoading(false);
        }
        return;
      }

      if (active) {
        setPendingFirebaseUser(null);
        setBootLoading(false);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const persistStateToServer = useCallback(
    async (
      nextState: EduvaiAppState,
      tokenOverride?: string,
      modeOverride?: 'firebase' | 'server' | null,
      uidOverride?: string
    ) => {
      const effectiveMode = modeOverride ?? authMode;
      const effectiveUid = uidOverride ?? firebaseUid;

      if (effectiveMode === 'firebase' && effectiveUid) {
        setSaveStatus('saving');
        try {
          await syncCloudProfileAndSettings(effectiveUid, nextState);
          setSaveStatus('saved');
        } catch {
          setSaveStatus('error');
        }
        return;
      }

      const token = tokenOverride ?? authToken;
      if (!token) return;
      setSaveStatus('saving');
      try {
        const res = await fetch('/api/user/state', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ state: nextState }),
        });
        if (!res.ok) {
          setSaveStatus('error');
          return;
        }
        setSaveStatus('saved');
      } catch {
        setSaveStatus('error');
      }
    },
    [authMode, firebaseUid, authToken]
  );

  // Centralized state updater with automatic persistent cloud/server sync
  const updateStudentState = useCallback(
    (updater: (prev: EduvaiAppState) => EduvaiAppState, immediate = false) => {
      setState((prev) => {
        if (!prev) return prev;
        const next = updater(prev);

        if (saveTimerRef.current) {
          window.clearTimeout(saveTimerRef.current);
          saveTimerRef.current = null;
        }

        if (immediate) {
          void persistStateToServer(next);
        } else {
          setSaveStatus('saving');
          saveTimerRef.current = window.setTimeout(() => {
            void persistStateToServer(next);
          }, 450);
        }

        return next;
      });
    },
    [persistStateToServer]
  );

  const isAuthenticated = Boolean(state && (authMode === 'firebase' || authToken));

  const handleOpenAuth = (
    mode: 'login' | 'register',
    preselectedPackage?: PackageTier
  ) => {
    setAuthModal({ open: true, mode, preselectedPackage });
  };

  const handleRequestUpgrade = (
    featureKey: FeatureKey,
    recommendedPkg?: PackageTier
  ) => {
    setUpgradeModal({
      open: true,
      featureKey,
      recommendedPackage: recommendedPkg,
    });
  };

  const handleRedirectQuotaExhausted = (title: string, message: string) => {
    setSubscriptionNotice({ title, message });
    setActivePage('subscription');
    setViewMode('portal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAuthSuccess = async (payload: {
    authMode: 'firebase' | 'server';
    firebaseUid?: string;
    token: string;
    state: EduvaiAppState;
    adminConfig: AdminQuotaConfig;
    preselectedPackage?: PackageTier;
  }) => {
    authSuccessLockRef.current = true;
    setAdminConfig(payload.adminConfig);

    let finalState = payload.state;
    let targetPage: PortalPage = 'dashboard';

    if (payload.authMode === 'firebase' && payload.firebaseUid) {
      setPendingFirebaseUser(null);
      setAuthMode('firebase');
      setFirebaseUid(payload.firebaseUid);
      setAuthToken('');

      if (
        payload.preselectedPackage &&
        payload.preselectedPackage !== 'FREE' &&
        payload.state.student.activePackage !== payload.preselectedPackage
      ) {
        try {
          finalState = await updateCloudSubscription(
            payload.firebaseUid,
            payload.state,
            payload.adminConfig,
            'change',
            payload.preselectedPackage
          );
        } catch {
          // keep existing state
        }
        targetPage = 'subscription';
      }
    } else {
      setPendingFirebaseUser(null);
      setAuthMode('server');
      setFirebaseUid('');
      setAuthToken(payload.token);

      if (
        payload.preselectedPackage &&
        payload.preselectedPackage !== 'FREE' &&
        payload.state.student.activePackage !== payload.preselectedPackage
      ) {
        try {
          const res = await fetch('/api/subscription/update', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${payload.token}`,
            },
            body: JSON.stringify({
              action: 'change',
              targetPackage: payload.preselectedPackage,
            }),
          });
          if (res.ok) {
            const updated = await res.json();
            if (updated?.state) finalState = updated.state;
          }
        } catch {
          // fallback to existing state if offline
        }
        targetPage = 'subscription';
      }
    }

    setState(finalState);
    setAuthModal({ open: false, mode: 'login' });
    setActivePage(targetPage);
    setViewMode('portal');
    setBootLoading(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.setTimeout(() => {
      authSuccessLockRef.current = false;
    }, 300);
  };

  const handleLogout = async () => {
    cancelPendingSave();
    if (authMode === 'firebase') {
      try {
        await signOut(auth);
      } catch {
        // ignore
      }
    }
    if (authToken) {
      fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
      }).catch(() => {});
    }
    setPendingFirebaseUser(null);
    setAuthMode(null);
    setFirebaseUid('');
    setAuthToken('');
    setState(null);
    setSubscriptionNotice(null);
    setViewMode('landing');
    setActivePage('dashboard');
  };

  const handleEnterPortal = (page?: PortalPage) => {
    setActivePage(page ?? 'dashboard');
    setViewMode('portal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAiSendMessage = (
    sessionId: string,
    mode: 'chat' | 'pembahasan' | 'rekomendasi',
    subtest: string,
    userText: string,
    assistantText: string,
    updatedQuotaUsage?: EduvaiAppState['quotaUsage'] | null
  ) => {
    const nowTime = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });

    if (authMode === 'firebase' && firebaseUid && state) {
      const nextQuota = updatedQuotaUsage ?? {
        ...state.quotaUsage,
        aiUsed: state.quotaUsage.aiUsed + 1,
      };
      let updatedSess: EduvaiAppState['aiSessions'][number] | null = null;
      const nextSessions = state.aiSessions.map((sess) => {
        if (sess.id !== sessionId) return sess;
        const nextTitle =
          sess.messages.length <= 1 ? userText.slice(0, 42) : sess.title;
        updatedSess = {
          ...sess,
          mode,
          subtest,
          title: nextTitle,
          updatedAt: 'Baru saja',
          messages: [
            ...sess.messages,
            {
              id: `u-${Date.now()}`,
              role: 'user',
              text: userText,
              timestamp: nowTime,
            },
            {
              id: `a-${Date.now() + 1}`,
              role: 'assistant',
              text: assistantText,
              timestamp: nowTime,
            },
          ],
        };
        return updatedSess;
      });
      setState((prev) =>
        prev ? { ...prev, quotaUsage: nextQuota, aiSessions: nextSessions } : prev
      );
      setSaveStatus('saving');
      Promise.all([
        updatedSess ? saveCloudAiSession(firebaseUid, updatedSess, false) : Promise.resolve(),
        syncCloudAiQuotaIncrement(firebaseUid, nextQuota),
      ])
        .then(() => setSaveStatus('saved'))
        .catch(() => setSaveStatus('error'));
      return;
    }

    updateStudentState(
      (prev) => ({
        ...prev,
        quotaUsage: updatedQuotaUsage ?? {
          ...prev.quotaUsage,
          aiUsed: prev.quotaUsage.aiUsed + 1,
        },
        aiSessions: prev.aiSessions.map((sess) => {
          if (sess.id !== sessionId) return sess;
          const nextTitle =
            sess.messages.length <= 1 ? userText.slice(0, 42) : sess.title;
          return {
            ...sess,
            mode,
            subtest,
            title: nextTitle,
            updatedAt: 'Baru saja',
            messages: [
              ...sess.messages,
              {
                id: `u-${Date.now()}`,
                role: 'user',
                text: userText,
                timestamp: nowTime,
              },
              {
                id: `a-${Date.now() + 1}`,
                role: 'assistant',
                text: assistantText,
                timestamp: nowTime,
              },
            ],
          };
        }),
      }),
      true
    );
  };

  const handleCreateAiSession = (
    mode: 'chat' | 'pembahasan' | 'rekomendasi',
    subtest: string
  ) => {
    const newId = `ai-session-${Date.now()}`;
    const newSession = {
      id: newId,
      title: `Diskusi ${subtest}`,
      mode,
      subtest,
      updatedAt: 'Baru saja',
      messages: [
        {
          id: `welcome-${Date.now()}`,
          role: 'assistant' as const,
          text: `Halo, ${state?.student.name ?? 'Siswa'}! Sesi baru untuk ${subtest} siap. Ketik pertanyaan atau tempel soal UTBK untuk mendapatkan pembahasan vertikal dengan LaTeX.`,
          timestamp: new Date().toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        },
      ],
    };

    updateStudentState((prev) => ({
      ...prev,
      activeAiSessionId: newId,
      aiSessions: [newSession, ...prev.aiSessions],
    }));
    if (authMode === 'firebase' && firebaseUid) {
      void saveCloudAiSession(firebaseUid, newSession, true).catch(() => {});
    }
    return newId;
  };

  const handleCompleteDiagnostic = async (
    result: DiagnosticResult
  ): Promise<boolean> => {
    if (authMode === 'firebase' && firebaseUid && state) {
      if (state.student.activePackage === 'FREE') {
        handleRequestUpgrade('diagnostic_test', 'LITE');
        return false;
      }
      setSaveStatus('saving');
      try {
        const nextState = await submitCloudDiagnosticComplete(firebaseUid, state, result);
        setState(nextState);
        setSaveStatus('saved');
        return true;
      } catch {
        setSaveStatus('error');
        return false;
      }
    }

    if (!authToken) return false;
    setSaveStatus('saving');
    try {
      const res = await fetch('/api/diagnostic/complete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ result }),
      });
      const data = await res.json();
      if (!res.ok || !data?.state) {
        setSaveStatus('saved');
        if (data?.code === 'PREMIUM_REQUIRED') {
          handleRequestUpgrade('diagnostic_test', 'LITE');
        }
        return false;
      }
      setState(data.state);
      setSaveStatus('saved');
      return true;
    } catch {
      setSaveStatus('error');
      return false;
    }
  };

  const handleGenerateStudyPlanFromDiagnostic = (result: DiagnosticResult) => {
    const weakest = result.weakestSubtest;
    const secondWeakest =
      [...result.breakdown].sort((a, b) => a.accuracy - b.accuracy)[1]?.subtest ??
      'Pengetahuan Kuantitatif';

    const generatedTasks: StudyTask[] = [
      {
        id: `st-diag-1-${Date.now()}`,
        day: 'Senin',
        timeSlot: '16.00 - 17.00',
        title: `Pendalaman Konsep & Bank Soal ${weakest}`,
        subtest: weakest,
        type: 'Latihan Soal',
        durationMinutes: 60,
        completed: false,
      },
      {
        id: `st-diag-2-${Date.now() + 1}`,
        day: 'Rabu',
        timeSlot: '19.00 - 20.00',
        title: `Latihan Terfokus ${secondWeakest}`,
        subtest: secondWeakest,
        type: 'Materi',
        durationMinutes: 60,
        completed: false,
      },
      {
        id: `st-diag-3-${Date.now() + 2}`,
        day: 'Sabtu',
        timeSlot: '09.00 - 11.00',
        title: 'Evaluasi Try Out & Pembahasan AI Tutor',
        subtest: weakest,
        type: 'Try Out',
        durationMinutes: 120,
        completed: false,
      },
    ];

    updateStudentState(
      (prev) => ({
        ...prev,
        onboarding: {
          ...prev.onboarding,
          studyPlanCreated: true,
          diagnosticReviewed: true,
        },
        studyTasks: [...generatedTasks, ...prev.studyTasks],
      }),
      true
    );
    if (authMode === 'firebase' && firebaseUid) {
      generatedTasks.forEach((task) => {
        void saveCloudStudyTask(firebaseUid, task, true).catch(() => {});
      });
    }
    setActivePage('study-plan');
  };

  const handleSaveTryOutAutosave = (autosave: TryOutAutosave | null) => {
    updateStudentState((prev) => ({
      ...prev,
      activeTryOutAutosave: autosave,
    }));
    if (authMode === 'firebase' && firebaseUid) {
      void syncCloudAutosave(firebaseUid, autosave).catch(() => {});
    }
  };

  const handleStartTryOut = async (): Promise<{
    ok: boolean;
    error?: string;
    code?: string;
  }> => {
    if (authMode === 'firebase' && state) {
      const pkg = state.student.activePackage;
      const limitVal = getPackageTryOutLimit(pkg, adminConfig);
      const used = Number(state.quotaUsage.tryOutUsed ?? 0);
      if (used >= limitVal) {
        return {
          ok: false,
          code: 'QUOTA_EXCEEDED',
          error:
            pkg === 'FREE'
              ? `Kuota Try Out Free Trial Anda sudah habis (0 dari ${limitVal} Try Out tersisa). Pilih paket EDUVAI untuk melanjutkan Try Out.`
              : `Kuota Try Out paket EDUVAI ${pkg} Anda sudah habis (0 dari ${limitVal} Try Out tersisa). Silakan upgrade paket atau perpanjang periode langganan.`,
        };
      }
      return { ok: true };
    }

    if (!authToken) {
      return { ok: false, error: 'Silakan login terlebih dahulu.' };
    }
    try {
      const res = await fetch('/api/tryout/start', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        return {
          ok: false,
          error: data?.error ?? 'Kuota Try Out Anda sudah habis.',
          code: data?.code,
        };
      }
      if (data?.state) {
        setState(data.state);
      }
      return { ok: true };
    } catch {
      return { ok: false, error: 'Koneksi ke server gagal.' };
    }
  };

  const handleCompleteTryOut = async (
    attempt: TryOutAttempt
  ): Promise<{ ok: boolean; error?: string; code?: string }> => {
    if (authMode === 'firebase' && firebaseUid && state) {
      cancelPendingSave();
      setSaveStatus('saving');
      try {
        const res = await submitCloudTryOutComplete(firebaseUid, state, attempt, adminConfig);
        if (!res.ok || !res.state) {
          setSaveStatus('saved');
          return { ok: false, error: res.error, code: res.code };
        }
        setState(res.state);
        setSaveStatus('saved');
        setActivePage('try-out-result');
        return { ok: true };
      } catch {
        setSaveStatus('error');
        return { ok: false, error: 'Gagal menyimpan hasil Try Out ke cloud.' };
      }
    }

    if (!authToken) return { ok: false, error: 'Silakan login terlebih dahulu.' };
    cancelPendingSave();
    setSaveStatus('saving');
    try {
      const res = await fetch('/api/tryout/complete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ attempt }),
      });
      const data = await res.json();
      if (!res.ok || !data?.state) {
        setSaveStatus('saved');
        return {
          ok: false,
          error: data?.error ?? 'Gagal mengirim Try Out atau kuota telah habis.',
          code: data?.code,
        };
      }
      setState(data.state);
      setSaveStatus('saved');
      setActivePage('try-out-result');
      return { ok: true };
    } catch {
      setSaveStatus('error');
      return { ok: false, error: 'Koneksi ke server gagal.' };
    }
  };

  const handleSubscriptionUpdate = async (
    action: 'change' | 'renew',
    targetPackage?: PackageTier
  ) => {
    if (authMode === 'firebase' && firebaseUid && state) {
      cancelPendingSave();
      setSaveStatus('saving');
      try {
        const nextState = await updateCloudSubscription(
          firebaseUid,
          state,
          adminConfig,
          action,
          targetPackage
        );
        setState(nextState);
        setSubscriptionNotice(null);
        setSaveStatus('saved');
      } catch {
        setSaveStatus('error');
      }
      return;
    }

    if (!authToken) return;
    cancelPendingSave();
    setSaveStatus('saving');
    try {
      const res = await fetch('/api/subscription/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ action, targetPackage }),
      });
      const data = await res.json();
      if (res.ok && data?.state) {
        setState(data.state);
        setSubscriptionNotice(null);
        setSaveStatus('saved');
      } else {
        setSaveStatus('error');
      }
    } catch {
      setSaveStatus('error');
    }
  };

  const handleStartPracticeSession = async (
    subtestId: SubtestId,
    topicTitle: string,
    isPremiumTopic: boolean
  ): Promise<{ ok: boolean; error?: string; code?: string }> => {
    if (authMode === 'firebase' && state) {
      const pkg = state.student.activePackage;
      if (pkg === 'FREE' && isPremiumTopic) {
        return {
          ok: false,
          code: 'PREMIUM_REQUIRED',
          error:
            'Bank soal dan materi ini memerlukan paket berbayar EDUVAI (LITE, GROW, atau INTENSIVE).',
        };
      }
      const used = Number(state.quotaUsage.practiceUsed ?? 0);
      const limitVal = Number(adminConfig.freePracticeLimit ?? 5);
      if (pkg === 'FREE' && used >= limitVal) {
        return {
          ok: false,
          code: 'QUOTA_EXCEEDED',
          error: `Kuota latihan gratis Anda telah habis (${used}/${limitVal}). Klik Unlock untuk berlangganan paket berbayar.`,
        };
      }
      return { ok: true };
    }

    if (!authToken) {
      return { ok: false, error: 'Silakan login terlebih dahulu.' };
    }
    try {
      const res = await fetch('/api/practice/start', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ subtestId, topicTitle, isPremiumTopic }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        return {
          ok: false,
          error: data?.error ?? 'Gagal memulai sesi latihan.',
          code: data?.code,
        };
      }
      return { ok: true };
    } catch {
      return { ok: false, error: 'Koneksi ke server gagal.' };
    }
  };

  const handleCompletePracticeSession = async (payload: {
    subtestId: SubtestId;
    subtestName: string;
    topicId: string;
    topicTitle: string;
    isPremiumTopic: boolean;
    correctCount: number;
    totalQuestions: number;
    questionProgressUpdates: Record<
      string,
      { selected: string; isCorrect: boolean; bookmarked: boolean }
    >;
  }): Promise<{ ok: boolean; error?: string; code?: string; state?: EduvaiAppState }> => {
    if (authMode === 'firebase' && firebaseUid && state) {
      cancelPendingSave();
      setSaveStatus('saving');
      try {
        const res = await submitCloudPracticeComplete(firebaseUid, state, adminConfig, payload);
        if (!res.ok || !res.state) {
          setSaveStatus('saved');
          return { ok: false, error: res.error, code: res.code };
        }
        setState(res.state);
        setSaveStatus('saved');
        return { ok: true, state: res.state };
      } catch {
        setSaveStatus('error');
        return { ok: false, error: 'Gagal menyimpan hasil latihan ke cloud.' };
      }
    }

    if (!authToken) {
      return { ok: false, error: 'Silakan login terlebih dahulu.' };
    }
    cancelPendingSave();
    setSaveStatus('saving');
    try {
      const res = await fetch('/api/practice/complete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data?.state) {
        setSaveStatus('saved');
        return {
          ok: false,
          error: data?.error ?? 'Gagal menyimpan hasil latihan.',
          code: data?.code,
        };
      }
      setState(data.state);
      setSaveStatus('saved');
      return { ok: true, state: data.state };
    } catch {
      setSaveStatus('error');
      return { ok: false, error: 'Koneksi ke server gagal.' };
    }
  };

  const handleLiveClassEnroll = async (classId: string): Promise<boolean> => {
    if (authMode === 'firebase' && firebaseUid && state) {
      setSaveStatus('saving');
      try {
        const nextState = await enrollCloudLiveClass(firebaseUid, state, classId);
        if (!nextState) {
          setSaveStatus('saved');
          return false;
        }
        setState(nextState);
        setSaveStatus('saved');
        return true;
      } catch {
        setSaveStatus('error');
        return false;
      }
    }

    if (!authToken) return false;
    setSaveStatus('saving');
    try {
      const res = await fetch('/api/live-class/enroll', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ classId }),
      });
      const data = await res.json();
      if (!res.ok || !data?.state) {
        setSaveStatus('saved');
        return false;
      }
      setState(data.state);
      setSaveStatus('saved');
      return true;
    } catch {
      setSaveStatus('error');
      return false;
    }
  };

  const handleBookMentoring = async (
    booking: Omit<MentoringBooking, 'id' | 'status'>
  ): Promise<boolean> => {
    if (authMode === 'firebase' && firebaseUid && state) {
      setSaveStatus('saving');
      try {
        const nextState = await bookCloudMentoring(firebaseUid, state, booking);
        if (!nextState) {
          setSaveStatus('saved');
          return false;
        }
        setState(nextState);
        setSaveStatus('saved');
        return true;
      } catch {
        setSaveStatus('error');
        return false;
      }
    }

    if (!authToken) return false;
    setSaveStatus('saving');
    try {
      const res = await fetch('/api/mentoring/book', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ booking }),
      });
      const data = await res.json();
      if (!res.ok || !data?.state) {
        setSaveStatus('saved');
        return false;
      }
      setState(data.state);
      setSaveStatus('saved');
      return true;
    } catch {
      setSaveStatus('error');
      return false;
    }
  };

  const handleAskAiWithPrompt = (prompt: string) => {
    setAiPrefillPrompt(prompt);
    setActivePage('ai-learning');
  };

  const handleResetProgress = () => {
    if (!state) return;
    cancelPendingSave();
    const fresh = createFreshStudentState({
      id: state.student.id,
      role: state.student.role,
      name: state.student.name,
      phone: state.student.phone,
      phoneVerified: state.student.phoneVerified,
      email: state.student.email,
      school: state.student.school,
      targetPtn: state.student.targetPtn,
      targetMajor: state.student.targetMajor,
      activePackage: state.student.activePackage,
    });
    const nextState: EduvaiAppState = {
      ...fresh,
      student: {
        ...fresh.student,
        packageExpiresAt: state.student.packageExpiresAt,
        subscriptionStartedAt: state.student.subscriptionStartedAt,
        subscriptionEndsAt: state.student.subscriptionEndsAt,
      },
      quotaUsage: state.quotaUsage,
      tryOutAttempts: state.tryOutAttempts,
    };
    setState(nextState);
    void persistStateToServer(nextState);
    if (authMode === 'firebase' && firebaseUid) {
      void syncCloudAutosave(firebaseUid, null).catch(() => {});
      void syncCloudQuestionProgress(firebaseUid, {}).catch(() => {});
    }
    setActivePage('dashboard');
  };

  if (bootLoading) {
    return (
      <div className="min-h-screen bg-[#EDF3FA] flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl border border-slate-200 px-8 py-6 text-center shadow-sm">
          <div className="font-heading font-bold text-[#142B4A]">Memuat Sesi EDUVAI...</div>
          <p className="text-xs text-slate-500 mt-1">
            Menghubungkan data akunmu dengan database server.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      {viewMode === 'landing' ? (
        <LandingPage
          isAuthenticated={isAuthenticated}
          adminConfig={adminConfig}
          onOpenAuth={handleOpenAuth}
          onEnterPortal={handleEnterPortal}
        />
      ) : (
        <PortalLayout
          isAuthenticated={isAuthenticated}
          state={state}
          saveStatus={saveStatus}
          activePage={activePage}
          onNavigate={(page) => {
            setActivePage(page);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenAuth={(mode) => handleOpenAuth(mode)}
          onBackToLanding={() => setViewMode('landing')}
          onLogout={handleLogout}
          onMarkAllNotificationsRead={() => {
            if (authMode === 'firebase' && firebaseUid && state) {
              const unreadIds = state.notifications.filter((n) => !n.read).map((n) => n.id);
              void markCloudNotificationsRead(firebaseUid, unreadIds).catch(() => {});
            }
            updateStudentState((prev) => ({
              ...prev,
              notifications: prev.notifications.map((n) => ({ ...n, read: true })),
            }));
          }}
        >
          {activePage === 'dashboard' && (
            <DashboardView
              isAuthenticated={isAuthenticated}
              state={state}
              adminConfig={adminConfig}
              onNavigate={setActivePage}
              onOpenAuth={(mode) => handleOpenAuth(mode)}
              onRequestUpgrade={handleRequestUpgrade}
              onQuotaExhaustedRedirect={handleRedirectQuotaExhausted}
            />
          )}

          {activePage === 'ai-learning' && (
            <AIAssistantView
              isAuthenticated={isAuthenticated}
              authToken={authToken}
              state={state}
              adminConfig={adminConfig}
              prefilledPrompt={aiPrefillPrompt}
              onClearPrefill={() => setAiPrefillPrompt('')}
              onNavigate={setActivePage}
              onOpenAuth={(mode) => handleOpenAuth(mode)}
              onRequestUpgrade={handleRequestUpgrade}
              onSendMessage={handleAiSendMessage}
              onCreateSession={handleCreateAiSession}
              onSelectSession={(id) =>
                updateStudentState((prev) => ({ ...prev, activeAiSessionId: id }))
              }
            />
          )}

          {activePage === 'diagnostic-test' && (
            <DiagnosticTestView
              isAuthenticated={isAuthenticated}
              state={state}
              adminConfig={adminConfig}
              onCompleteDiagnostic={handleCompleteDiagnostic}
              onGenerateStudyPlanFromDiagnostic={handleGenerateStudyPlanFromDiagnostic}
              onOpenAuth={(mode) => handleOpenAuth(mode)}
              onNavigate={setActivePage}
              onRequestUpgrade={handleRequestUpgrade}
            />
          )}

          {activePage === 'study-plan' && (
            <StudyPlanView
              isAuthenticated={isAuthenticated}
              state={state}
              onOpenAuth={(mode) => handleOpenAuth(mode)}
              onToggleTask={(taskId) => {
                if (authMode === 'firebase' && firebaseUid && state) {
                  const found = state.studyTasks.find((t) => t.id === taskId);
                  if (found) {
                    void saveCloudStudyTask(
                      firebaseUid,
                      { ...found, completed: !found.completed },
                      false
                    ).catch(() => {});
                  }
                }
                updateStudentState((prev) => ({
                  ...prev,
                  studyTasks: prev.studyTasks.map((t) =>
                    t.id === taskId ? { ...t, completed: !t.completed } : t
                  ),
                }));
              }}
              onAddTask={(task: Omit<StudyTask, 'id'>) => {
                const newTask: StudyTask = { ...task, id: `st-${Date.now()}` };
                if (authMode === 'firebase' && firebaseUid) {
                  void saveCloudStudyTask(firebaseUid, newTask, true).catch(() => {});
                }
                updateStudentState(
                  (prev) => ({
                    ...prev,
                    onboarding: { ...prev.onboarding, studyPlanCreated: true },
                    studyTasks: [...prev.studyTasks, newTask],
                  }),
                  true
                );
              }}
              onDeleteTask={(taskId) => {
                if (authMode === 'firebase' && firebaseUid) {
                  void deleteCloudStudyTask(firebaseUid, taskId).catch(() => {});
                }
                updateStudentState((prev) => ({
                  ...prev,
                  studyTasks: prev.studyTasks.filter((t) => t.id !== taskId),
                }));
              }}
            />
          )}

          {activePage === 'try-out-center' && (
            <TryOutCenterView
              isAuthenticated={isAuthenticated}
              state={state}
              adminConfig={adminConfig}
              onSaveAutosave={handleSaveTryOutAutosave}
              onStartTryOut={handleStartTryOut}
              onCompleteTryOut={handleCompleteTryOut}
              onViewResult={(attemptId) => {
                updateStudentState((prev) => ({ ...prev, activeResultId: attemptId }));
                setActivePage('try-out-result');
              }}
              onOpenAuth={(mode) => handleOpenAuth(mode)}
              onNavigate={setActivePage}
              onRequestUpgrade={handleRequestUpgrade}
              onQuotaExhaustedRedirect={handleRedirectQuotaExhausted}
            />
          )}

          {activePage === 'try-out-result' && (
            <TryOutResultView
              state={state}
              adminConfig={adminConfig}
              onAskAiAboutQuestion={handleAskAiWithPrompt}
              onNavigate={setActivePage}
              onRequestUpgrade={handleRequestUpgrade}
              onQuotaExhaustedRedirect={handleRedirectQuotaExhausted}
            />
          )}

          {activePage === 'question-bank' && (
            <QuestionBankView
              isAuthenticated={isAuthenticated}
              state={state}
              adminConfig={adminConfig}
              onStartPracticeSession={handleStartPracticeSession}
              onCompletePracticeSession={handleCompletePracticeSession}
              onAnswerQuestion={(questionId, selected, isCorrect) => {
                updateStudentState((prev) => {
                  const nextProgress = {
                    ...prev.questionProgress,
                    [questionId]: {
                      selected,
                      isCorrect,
                      bookmarked: prev.questionProgress[questionId]?.bookmarked ?? false,
                    },
                  };
                  if (authMode === 'firebase' && firebaseUid) {
                    void syncCloudQuestionProgress(firebaseUid, nextProgress).catch(() => {});
                  }
                  return {
                    ...prev,
                    onboarding: { ...prev.onboarding, firstPracticeDone: true },
                    questionProgress: nextProgress,
                  };
                });
              }}
              onToggleBookmark={(questionId) => {
                updateStudentState((prev) => {
                  const nextProgress = {
                    ...prev.questionProgress,
                    [questionId]: {
                      selected: prev.questionProgress[questionId]?.selected ?? '',
                      isCorrect: prev.questionProgress[questionId]?.isCorrect ?? false,
                      bookmarked: !prev.questionProgress[questionId]?.bookmarked,
                    },
                  };
                  if (authMode === 'firebase' && firebaseUid) {
                    void syncCloudQuestionProgress(firebaseUid, nextProgress).catch(() => {});
                  }
                  return {
                    ...prev,
                    questionProgress: nextProgress,
                  };
                });
              }}
              onAskAi={handleAskAiWithPrompt}
              onOpenAuth={(mode) => handleOpenAuth(mode)}
              onNavigate={setActivePage}
              onRequestUpgrade={handleRequestUpgrade}
            />
          )}

          {activePage === 'live-class' && (
            <LiveClassView
              isAuthenticated={isAuthenticated}
              state={state}
              onToggleEnroll={handleLiveClassEnroll}
              onOpenAuth={(mode) => handleOpenAuth(mode)}
              onNavigate={setActivePage}
              onRequestUpgrade={handleRequestUpgrade}
            />
          )}

          {activePage === 'mentoring' && (
            <MentoringView
              isAuthenticated={isAuthenticated}
              state={state}
              onBookMentoring={handleBookMentoring}
              onOpenAuth={(mode) => handleOpenAuth(mode)}
              onNavigate={setActivePage}
              onRequestUpgrade={handleRequestUpgrade}
            />
          )}

          {activePage === 'progress-tracker' && (
            <ProgressTrackerView
              isAuthenticated={isAuthenticated}
              state={state}
              onUpdateTargetScore={(newTarget) =>
                updateStudentState(
                  (prev) => ({
                    ...prev,
                    student: { ...prev.student, targetScore: newTarget },
                  }),
                  true
                )
              }
              onOpenAuth={(mode) => handleOpenAuth(mode)}
              onNavigate={setActivePage}
              onRequestUpgrade={handleRequestUpgrade}
            />
          )}

          {activePage === 'profile' && state && (
            <ProfileView
              student={state.student}
              onUpdateProfile={(updates: Partial<StudentProfile>) =>
                updateStudentState(
                  (prev) => ({
                    ...prev,
                    onboarding: {
                      ...prev.onboarding,
                      profileCompleted: updates.profileCompleted ?? prev.onboarding.profileCompleted,
                    },
                    student: { ...prev.student, ...updates },
                  }),
                  true
                )
              }
            />
          )}

          {activePage === 'subscription' && (
            <SubscriptionView
              state={state}
              adminConfig={adminConfig}
              quotaRedirectNotice={subscriptionNotice}
              onDismissNotice={() => setSubscriptionNotice(null)}
              onChangePackage={(pkg) => void handleSubscriptionUpdate('change', pkg)}
              onRenewSubscription={() => void handleSubscriptionUpdate('renew')}
              onOpenAuth={handleOpenAuth}
            />
          )}

          {activePage === 'notifications' && state && (
            <NotificationsView
              state={state}
              onMarkRead={(id) => {
                if (authMode === 'firebase' && firebaseUid) {
                  void markCloudNotificationsRead(firebaseUid, [id]).catch(() => {});
                }
                updateStudentState((prev) => ({
                  ...prev,
                  notifications: prev.notifications.map((n) =>
                    n.id === id ? { ...n, read: true } : n
                  ),
                }));
              }}
              onMarkAllRead={() => {
                if (authMode === 'firebase' && firebaseUid) {
                  const unreadIds = state.notifications.filter((n) => !n.read).map((n) => n.id);
                  void markCloudNotificationsRead(firebaseUid, unreadIds).catch(() => {});
                }
                updateStudentState((prev) => ({
                  ...prev,
                  notifications: prev.notifications.map((n) => ({ ...n, read: true })),
                }));
              }}
              onNavigate={setActivePage}
            />
          )}

          {activePage === 'settings' && state && (
            <SettingsView
              state={state}
              onUpdateSettings={(updates) =>
                updateStudentState(
                  (prev) => ({
                    ...prev,
                    settings: { ...prev.settings, ...updates },
                  }),
                  true
                )
              }
              onResetProgress={handleResetProgress}
            />
          )}

          {activePage === 'admin-panel' && state?.student.role === 'admin' && (
            <AdminPanelView
              authToken={authToken}
              authMode={authMode}
              adminConfig={adminConfig}
              onUpdateAdminConfig={(next) => setAdminConfig(next)}
            />
          )}
        </PortalLayout>
      )}

      {authModal.open && (
        <AuthModal
          initialMode={authModal.mode}
          preselectedPackage={authModal.preselectedPackage}
          pendingFirebaseUser={pendingFirebaseUser}
          onGoogleAuthStateChange={(inProgress) => {
            authSuccessLockRef.current = inProgress;
          }}
          onClearPendingFirebaseUser={() => setPendingFirebaseUser(null)}
          onClose={() => setAuthModal({ ...authModal, open: false })}
          onAuthSuccess={handleAuthSuccess}
        />
      )}

      <UpgradeModal
        open={upgradeModal.open}
        featureKey={upgradeModal.featureKey}
        recommendedPackageOverride={upgradeModal.recommendedPackage}
        activePackage={state?.student.activePackage ?? 'FREE'}
        isAuthenticated={isAuthenticated}
        onClose={() => setUpgradeModal({ open: false, featureKey: null })}
        onProceedToUpgrade={(recommendedPkg) => {
          setUpgradeModal({ open: false, featureKey: null });
          if (isAuthenticated) {
            setActivePage('subscription');
            setViewMode('portal');
          } else {
            handleOpenAuth('register', recommendedPkg);
          }
        }}
      />
    </>
  );
}
