import React, { useCallback, useEffect, useRef, useState } from 'react';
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

import { buildApiHeaders, parseJsonResponse } from './utils/api';

export default function App() {
  const [authToken, setAuthToken] = useState<string>('');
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

  const cancelPendingSave = () => {
    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
  };

  // Load public admin config + restore authenticated session from HttpOnly cookie on mount
  useEffect(() => {
    let active = true;

    fetch('/api/config', {
      credentials: 'same-origin',
      headers: buildApiHeaders(),
    })
      .then(async (r) => {
        if (!r.ok) return null;
        const { data, isJson } = await parseJsonResponse(r);
        return isJson ? data : null;
      })
      .then((data) => {
        if (active && data?.adminConfig) {
          setAdminConfig(data.adminConfig);
        }
      })
      .catch(() => {});

    fetch('/api/auth/me', {
      credentials: 'same-origin',
      headers: buildApiHeaders(),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('Not signed in');
        const { data, isJson } = await parseJsonResponse(res);
        if (!isJson || !data) throw new Error('Invalid response');
        return data;
      })
      .then((data) => {
        if (!active) return;
        if (data?.state) {
          setState(data.state);
          setViewMode('portal');
        }
        if (data?.adminConfig) {
          setAdminConfig(data.adminConfig);
        }
      })
      .catch(() => {
        if (!active) return;
        setAuthToken('');
        setState(null);
      })
      .finally(() => {
        if (active) setBootLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const persistStateToServer = useCallback(
    async (nextState: EduvaiAppState, tokenOverride?: string) => {
      const token = tokenOverride ?? authToken;
      if (!token && !nextState) return;
      setSaveStatus('saving');
      try {
        const res = await fetch('/api/user/state', {
          method: 'PUT',
          credentials: 'same-origin',
          headers: buildApiHeaders(token, true),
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
    [authToken]
  );

  // Centralized state updater with automatic persistent SQLite sync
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

  const isAuthenticated = Boolean(state);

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
    token: string;
    state: EduvaiAppState;
    adminConfig: AdminQuotaConfig;
    preselectedPackage?: PackageTier;
  }) => {
    setAuthToken(payload.token);
    setAdminConfig(payload.adminConfig);

    let finalState = payload.state;
    let targetPage: PortalPage = 'dashboard';

    if (
      payload.preselectedPackage &&
      payload.preselectedPackage !== 'FREE' &&
      payload.state.student.activePackage !== payload.preselectedPackage
    ) {
      try {
        const res = await fetch('/api/subscription/update', {
          method: 'POST',
          credentials: 'same-origin',
          headers: buildApiHeaders(payload.token, true),
          body: JSON.stringify({
            action: 'change',
            targetPackage: payload.preselectedPackage,
          }),
        });
        if (res.ok) {
          const { data: updated } = await parseJsonResponse(res);
          if (updated?.state) finalState = updated.state;
        }
      } catch {
        // fallback to existing state if offline
      }
      targetPage = 'subscription';
    }

    setState(finalState);
    setAuthModal({ open: false, mode: 'login' });
    setActivePage(targetPage);
    setViewMode('portal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = async () => {
    cancelPendingSave();
    fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'same-origin',
      headers: buildApiHeaders(authToken),
    }).catch(() => {});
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
    updateStudentState((prev) => ({
      ...prev,
      activeAiSessionId: newId,
      aiSessions: [
        {
          id: newId,
          title: `Diskusi ${subtest}`,
          mode,
          subtest,
          updatedAt: 'Baru saja',
          messages: [
            {
              id: `welcome-${Date.now()}`,
              role: 'assistant',
              text: `Halo, ${prev.student.name}! Sesi baru untuk ${subtest} siap. Ketik pertanyaan atau tempel soal UTBK untuk mendapatkan pembahasan vertikal dengan LaTeX.`,
              timestamp: new Date().toLocaleTimeString('id-ID', {
                hour: '2-digit',
                minute: '2-digit',
              }),
            },
          ],
        },
        ...prev.aiSessions,
      ],
    }));
    return newId;
  };

  const handleCompleteDiagnostic = async (
    result: DiagnosticResult
  ): Promise<boolean> => {
    if (!isAuthenticated) return false;
    setSaveStatus('saving');
    try {
      const res = await fetch('/api/diagnostic/complete', {
        method: 'POST',
        credentials: 'same-origin',
        headers: buildApiHeaders(authToken, true),
        body: JSON.stringify({ result }),
      });
      const { data } = await parseJsonResponse(res);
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
    setActivePage('study-plan');
  };

  const handleSaveTryOutAutosave = (autosave: TryOutAutosave | null) => {
    updateStudentState((prev) => ({
      ...prev,
      activeTryOutAutosave: autosave,
    }));
  };

  const handleStartTryOut = async (): Promise<{
    ok: boolean;
    error?: string;
    code?: string;
  }> => {
    if (!isAuthenticated) {
      return { ok: false, error: 'Silakan login terlebih dahulu.' };
    }
    try {
      const res = await fetch('/api/tryout/start', {
        method: 'POST',
        credentials: 'same-origin',
        headers: buildApiHeaders(authToken, true),
      });
      const { data } = await parseJsonResponse(res);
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
    if (!isAuthenticated) return { ok: false, error: 'Silakan login terlebih dahulu.' };
    cancelPendingSave();
    setSaveStatus('saving');
    try {
      const res = await fetch('/api/tryout/complete', {
        method: 'POST',
        credentials: 'same-origin',
        headers: buildApiHeaders(authToken, true),
        body: JSON.stringify({ attempt }),
      });
      const { data } = await parseJsonResponse(res);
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
    if (!isAuthenticated) return;
    cancelPendingSave();
    setSaveStatus('saving');
    try {
      const res = await fetch('/api/subscription/update', {
        method: 'POST',
        credentials: 'same-origin',
        headers: buildApiHeaders(authToken, true),
        body: JSON.stringify({ action, targetPackage }),
      });
      const { data } = await parseJsonResponse(res);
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
    if (!isAuthenticated) {
      return { ok: false, error: 'Silakan login terlebih dahulu.' };
    }
    try {
      const res = await fetch('/api/practice/start', {
        method: 'POST',
        credentials: 'same-origin',
        headers: buildApiHeaders(authToken, true),
        body: JSON.stringify({ subtestId, topicTitle, isPremiumTopic }),
      });
      const { data } = await parseJsonResponse(res);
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
    if (!isAuthenticated) {
      return { ok: false, error: 'Silakan login terlebih dahulu.' };
    }
    cancelPendingSave();
    setSaveStatus('saving');
    try {
      const res = await fetch('/api/practice/complete', {
        method: 'POST',
        credentials: 'same-origin',
        headers: buildApiHeaders(authToken, true),
        body: JSON.stringify(payload),
      });
      const { data } = await parseJsonResponse(res);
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
    if (!isAuthenticated) return false;
    setSaveStatus('saving');
    try {
      const res = await fetch('/api/live-class/enroll', {
        method: 'POST',
        credentials: 'same-origin',
        headers: buildApiHeaders(authToken, true),
        body: JSON.stringify({ classId }),
      });
      const { data } = await parseJsonResponse(res);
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
    if (!isAuthenticated) return false;
    setSaveStatus('saving');
    try {
      const res = await fetch('/api/mentoring/book', {
        method: 'POST',
        credentials: 'same-origin',
        headers: buildApiHeaders(authToken, true),
        body: JSON.stringify({ booking }),
      });
      const { data } = await parseJsonResponse(res);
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
          onMarkAllNotificationsRead={() =>
            updateStudentState((prev) => ({
              ...prev,
              notifications: prev.notifications.map((n) => ({ ...n, read: true })),
            }))
          }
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
              onToggleTask={(taskId) =>
                updateStudentState((prev) => ({
                  ...prev,
                  studyTasks: prev.studyTasks.map((t) =>
                    t.id === taskId ? { ...t, completed: !t.completed } : t
                  ),
                }))
              }
              onAddTask={(task: Omit<StudyTask, 'id'>) =>
                updateStudentState(
                  (prev) => ({
                    ...prev,
                    onboarding: { ...prev.onboarding, studyPlanCreated: true },
                    studyTasks: [...prev.studyTasks, { ...task, id: `st-${Date.now()}` }],
                  }),
                  true
                )
              }
              onDeleteTask={(taskId) =>
                updateStudentState((prev) => ({
                  ...prev,
                  studyTasks: prev.studyTasks.filter((t) => t.id !== taskId),
                }))
              }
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
              onAnswerQuestion={(questionId, selected, isCorrect) =>
                updateStudentState((prev) => ({
                  ...prev,
                  onboarding: { ...prev.onboarding, firstPracticeDone: true },
                  questionProgress: {
                    ...prev.questionProgress,
                    [questionId]: {
                      selected,
                      isCorrect,
                      bookmarked: prev.questionProgress[questionId]?.bookmarked ?? false,
                    },
                  },
                }))
              }
              onToggleBookmark={(questionId) =>
                updateStudentState((prev) => ({
                  ...prev,
                  questionProgress: {
                    ...prev.questionProgress,
                    [questionId]: {
                      selected: prev.questionProgress[questionId]?.selected ?? '',
                      isCorrect: prev.questionProgress[questionId]?.isCorrect ?? false,
                      bookmarked: !prev.questionProgress[questionId]?.bookmarked,
                    },
                  },
                }))
              }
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
              onMarkRead={(id) =>
                updateStudentState((prev) => ({
                  ...prev,
                  notifications: prev.notifications.map((n) =>
                    n.id === id ? { ...n, read: true } : n
                  ),
                }))
              }
              onMarkAllRead={() =>
                updateStudentState((prev) => ({
                  ...prev,
                  notifications: prev.notifications.map((n) => ({ ...n, read: true })),
                }))
              }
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
