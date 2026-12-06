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

import {
  bookLocalMentoring,
  completeLocalDiagnostic,
  completeLocalPractice,
  completeLocalTryOut,
  enrollLocalLiveClass,
  logoutLocalAccount,
  restoreLocalSession,
  saveLocalUserState,
  startLocalPractice,
  startLocalTryOut,
  updateLocalSubscription,
} from './services/localAuthStore';

export default function App() {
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

  useEffect(() => {
    let active = true;
    restoreLocalSession()
      .then(({ state: restoredState, adminConfig: loadedConfig }) => {
        if (!active) return;
        setAdminConfig(loadedConfig);
        if (restoredState) {
          setState(restoredState);
          setViewMode('portal');
        }
      })
      .catch(() => {
        if (!active) return;
        setState(null);
      })
      .finally(() => {
        if (active) setBootLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const persistStateLocally = useCallback(async (nextState: EduvaiAppState) => {
    setSaveStatus('saving');
    try {
      await saveLocalUserState(nextState);
      setSaveStatus('saved');
    } catch {
      setSaveStatus('error');
    }
  }, []);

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
          void persistStateLocally(next);
        } else {
          setSaveStatus('saving');
          saveTimerRef.current = window.setTimeout(() => {
            void persistStateLocally(next);
          }, 250);
        }

        return next;
      });
    },
    [persistStateLocally]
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
    setAdminConfig(payload.adminConfig);

    let finalState = payload.state;
    let targetPage: PortalPage = 'dashboard';

    if (
      payload.preselectedPackage &&
      payload.preselectedPackage !== 'FREE' &&
      payload.state.student.activePackage !== payload.preselectedPackage
    ) {
      const updated = await updateLocalSubscription(
        payload.state.student.id,
        'change',
        payload.preselectedPackage
      );
      if (updated) {
        finalState = updated;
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
    logoutLocalAccount();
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
    if (!state) return false;
    setSaveStatus('saving');
    const res = await completeLocalDiagnostic(state.student.id, result);
    if (!res.ok || !res.state) {
      setSaveStatus('saved');
      if (res.code === 'PREMIUM_REQUIRED') {
        handleRequestUpgrade('diagnostic_test', 'LITE');
      }
      return false;
    }
    setState(res.state);
    setSaveStatus('saved');
    return true;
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
    if (!state) {
      return { ok: false, error: 'Silakan login terlebih dahulu.' };
    }
    const res = await startLocalTryOut(state.student.id);
    if (res.state) {
      setState(res.state);
    }
    return {
      ok: res.ok,
      error: res.error,
      code: res.code,
    };
  };

  const handleCompleteTryOut = async (
    attempt: TryOutAttempt
  ): Promise<{ ok: boolean; error?: string; code?: string }> => {
    if (!state) return { ok: false, error: 'Silakan login terlebih dahulu.' };
    cancelPendingSave();
    setSaveStatus('saving');
    const res = await completeLocalTryOut(state.student.id, attempt);
    if (!res.ok || !res.state) {
      setSaveStatus('saved');
      return {
        ok: false,
        error: res.error ?? 'Gagal menyimpan hasil Try Out atau kuota telah habis.',
        code: res.code,
      };
    }
    setState(res.state);
    setSaveStatus('saved');
    setActivePage('try-out-result');
    return { ok: true };
  };

  const handleSubscriptionUpdate = async (
    action: 'change' | 'renew',
    targetPackage?: PackageTier
  ) => {
    if (!state) return;
    cancelPendingSave();
    setSaveStatus('saving');
    const nextState = await updateLocalSubscription(state.student.id, action, targetPackage);
    if (nextState) {
      setState(nextState);
      setSubscriptionNotice(null);
      setSaveStatus('saved');
    } else {
      setSaveStatus('error');
    }
  };

  const handleStartPracticeSession = async (
    subtestId: SubtestId,
    topicTitle: string,
    isPremiumTopic: boolean
  ): Promise<{ ok: boolean; error?: string; code?: string }> => {
    if (!state) {
      return { ok: false, error: 'Silakan login terlebih dahulu.' };
    }
    return startLocalPractice(state.student.id, subtestId, topicTitle, isPremiumTopic);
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
    if (!state) {
      return { ok: false, error: 'Silakan login terlebih dahulu.' };
    }
    cancelPendingSave();
    setSaveStatus('saving');
    const res = await completeLocalPractice(state.student.id, payload);
    if (!res.ok || !res.state) {
      setSaveStatus('saved');
      return {
        ok: false,
        error: res.error ?? 'Gagal menyimpan hasil latihan.',
        code: res.code,
      };
    }
    setState(res.state);
    setSaveStatus('saved');
    return { ok: true, state: res.state };
  };

  const handleLiveClassEnroll = async (classId: string): Promise<boolean> => {
    if (!state) return false;
    setSaveStatus('saving');
    const nextState = await enrollLocalLiveClass(state.student.id, classId);
    if (!nextState) {
      setSaveStatus('saved');
      return false;
    }
    setState(nextState);
    setSaveStatus('saved');
    return true;
  };

  const handleBookMentoring = async (
    booking: Omit<MentoringBooking, 'id' | 'status'>
  ): Promise<boolean> => {
    if (!state) return false;
    setSaveStatus('saving');
    const nextState = await bookLocalMentoring(state.student.id, booking);
    if (!nextState) {
      setSaveStatus('saved');
      return false;
    }
    setState(nextState);
    setSaveStatus('saved');
    return true;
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
    void persistStateLocally(nextState);
    setActivePage('dashboard');
  };

  if (bootLoading) {
    return (
      <div className="min-h-screen bg-[#EDF3FA] flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl border border-slate-200 px-8 py-6 text-center shadow-sm">
          <div className="font-heading font-bold text-[#142B4A]">Memuat Sesi EDUVAI...</div>
          <p className="text-xs text-slate-500 mt-1">
            Menyiapkan data dan progres belajarmu.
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
