import React, { Suspense, useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from './db/database';
import { ensureSeeded } from './db/seed';
import { useTheme } from './hooks/useTheme';
import { usePWAInstall } from './hooks/usePWAInstall';
import { ToastProvider, useToast } from './components/ui/Toast';
import { AppShell } from './components/layout/AppShell';
import { PinLockScreen } from './components/ui/PinLockScreen';
import { QuickAddDrawer, type QuickAddType } from './components/ui/QuickAddDrawer';
import { DashboardPage } from './modules/dashboard/DashboardPage';
import type { RouteId } from './types';

// Lazy-load secondary modules for ultra-fast Android cold start
const GrowthPlannerPage = React.lazy(() => import('./modules/growth/GrowthPlannerPage').then((m) => ({ default: m.GrowthPlannerPage })));
const TasksPage = React.lazy(() => import('./modules/tasks/TasksPage').then((m) => ({ default: m.TasksPage })));
const GoalsPage = React.lazy(() => import('./modules/goals/GoalsPage').then((m) => ({ default: m.GoalsPage })));
const EducationPage = React.lazy(() => import('./modules/education/EducationPage').then((m) => ({ default: m.EducationPage })));
const SkillsBusinessPage = React.lazy(() => import('./modules/skills/SkillsBusinessPage').then((m) => ({ default: m.SkillsBusinessPage })));
const FinancePage = React.lazy(() => import('./modules/finance/FinancePage').then((m) => ({ default: m.FinancePage })));
const FitnessPage = React.lazy(() => import('./modules/fitness/FitnessPage').then((m) => ({ default: m.FitnessPage })));
const YouTubePage = React.lazy(() => import('./modules/youtube/YouTubePage').then((m) => ({ default: m.YouTubePage })));
const LifeFreedomPage = React.lazy(() => import('./modules/life/LifeFreedomPage').then((m) => ({ default: m.LifeFreedomPage })));
const ReviewsPage = React.lazy(() => import('./modules/reviews/ReviewsPage').then((m) => ({ default: m.ReviewsPage })));
const SettingsPage = React.lazy(() => import('./modules/settings/SettingsPage').then((m) => ({ default: m.SettingsPage })));

const VALID_ROUTES: RouteId[] = [
  'dashboard', 'growth', 'tasks', 'goals', 'education', 'skills',
  'finance', 'fitness', 'youtube', 'life', 'reviews', 'settings'
];

function getInitialRoute(): RouteId {
  const hash = window.location.hash.replace('#', '') as RouteId;
  return VALID_ROUTES.includes(hash) ? hash : 'dashboard';
}

function ModuleLoader() {
  return (
    <div className="space-y-4 animate-pulse py-4">
      <div className="h-8 w-56 rounded-xl bg-slate-200 dark:bg-slate-800" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-24 rounded-2xl bg-slate-200/80 dark:bg-slate-800/80" />
        ))}
      </div>
      <div className="h-64 rounded-2xl bg-slate-200/60 dark:bg-slate-800/60" />
    </div>
  );
}

function LifeOSApp() {
  const { showToast } = useToast();
  const { theme, setTheme } = useTheme('system');
  const { canInstall, isInstalled, isOnline, installApp } = usePWAInstall();

  const [ready, setReady] = useState(false);
  const [initError, setInitError] = useState<string | null>(null);
  const [route, setRouteState] = useState<RouteId>(getInitialRoute);
  const [locked, setLocked] = useState(true);
  const [quickOpen, setQuickOpen] = useState(false);
  const [quickType, setQuickType] = useState<QuickAddType | null>(null);

  const profile = useLiveQuery(() => db.settings.get('profile'), []);

  const setRoute = (next: RouteId) => {
    setRouteState(next);
    window.history.replaceState(null, '', next === 'dashboard' ? window.location.pathname : `#${next}`);
  };

  useEffect(() => {
    const onHash = () => setRouteState(getInitialRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    ensureSeeded()
      .then(() => setReady(true))
      .catch((err) => {
        setInitError(err instanceof Error ? err.message : 'Failed to initialize IndexedDB storage.');
        setReady(true);
      });
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [route]);

  // Auto-lock when app returns from background on Android (if PIN enabled & away > 3 min)
  useEffect(() => {
    if (!profile?.pinEnabled) return;
    let hiddenAt = 0;
    const onVis = () => {
      if (document.hidden) {
        hiddenAt = Date.now();
      } else if (hiddenAt && Date.now() - hiddenAt > 3 * 60 * 1000) {
        setLocked(true);
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [profile?.pinEnabled]);

  const openQuickAdd = (type?: QuickAddType) => {
    setQuickType(type ?? null);
    setQuickOpen(true);
  };

  const toggleTheme = () => {
    const isDarkNow =
      theme === 'dark' ||
      (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    setTheme(isDarkNow ? 'light' : 'dark');
  };

  const handleInstall = async () => {
    const ok = await installApp();
    if (ok) showToast('Life OS installed on your home screen!');
  };

  if (!ready) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#0B1F4D] text-white gap-4">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#1266F1] to-[#38A1FF] flex items-center justify-center font-black text-2xl shadow-2xl animate-pulse">
          N
        </div>
        <div className="text-center">
          <p className="font-bold tracking-tight">NIKHIL PAHARIA — LIFE OS</p>
          <p className="text-xs text-blue-200/70 mt-0.5">Loading your private offline vault...</p>
        </div>
      </div>
    );
  }

  if (initError) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#F7F9FC] dark:bg-[#060B18]">
        <div className="life-card max-w-md p-6 text-center space-y-3">
          <h1 className="text-lg font-bold text-rose-600">Storage Error</h1>
          <p className="text-sm text-[var(--text-muted)]">{initError}</p>
          <button onClick={() => window.location.reload()} className="px-4 py-2 rounded-xl bg-[#1266F1] text-white text-sm font-semibold">
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (profile?.pinEnabled && profile.pinHash && profile.pinSalt && locked) {
    return (
      <PinLockScreen
        name={profile.name}
        pinHash={profile.pinHash}
        pinSalt={profile.pinSalt}
        onUnlock={() => setLocked(false)}
      />
    );
  }

  const renderPage = () => {
    switch (route) {
      case 'dashboard':
        return (
          <DashboardPage
            onNavigate={setRoute}
            onQuickAdd={openQuickAdd}
            canInstall={canInstall}
            onInstall={handleInstall}
          />
        );
      case 'growth':
        return <GrowthPlannerPage />;
      case 'tasks':
        return <TasksPage />;
      case 'goals':
        return <GoalsPage />;
      case 'education':
        return <EducationPage />;
      case 'skills':
        return <SkillsBusinessPage />;
      case 'finance':
        return <FinancePage />;
      case 'fitness':
        return <FitnessPage />;
      case 'youtube':
        return <YouTubePage />;
      case 'life':
        return <LifeFreedomPage />;
      case 'reviews':
        return <ReviewsPage />;
      case 'settings':
        return (
          <SettingsPage
            theme={theme}
            onSetTheme={setTheme}
            canInstall={canInstall}
            isInstalled={isInstalled}
            onInstall={handleInstall}
            onLockNow={() => setLocked(true)}
          />
        );
      default:
        return null;
    }
  };

  return (
    <AppShell
      route={route}
      onNavigate={setRoute}
      onQuickAdd={openQuickAdd}
      theme={theme}
      onToggleTheme={toggleTheme}
      isOnline={isOnline}
      canInstall={canInstall}
      onInstall={handleInstall}
      pinEnabled={Boolean(profile?.pinEnabled)}
      onLockNow={() => setLocked(true)}
    >
      <Suspense fallback={<ModuleLoader />}>{renderPage()}</Suspense>
      <QuickAddDrawer
        open={quickOpen}
        type={quickType}
        onClose={() => setQuickOpen(false)}
        onSelectType={(t) => setQuickType(t || null)}
      />
    </AppShell>
  );
}

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || 'Unexpected error' };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#F7F9FC] dark:bg-[#060B18]">
          <div className="life-card max-w-md p-6 text-center space-y-3">
            <h1 className="text-lg font-bold text-rose-600">Something went wrong</h1>
            <p className="text-xs text-[var(--text-muted)]">{this.state.message}</p>
            <button onClick={() => window.location.reload()} className="px-4 py-2 rounded-xl bg-[#1266F1] text-white text-sm font-semibold">
              Reload Life OS
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <LifeOSApp />
      </ToastProvider>
    </ErrorBoundary>
  );
}
