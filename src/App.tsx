import React, { useEffect, useState } from 'react';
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
import { GrowthPlannerPage } from './modules/growth/GrowthPlannerPage';
import { TasksPage } from './modules/tasks/TasksPage';
import { GoalsPage } from './modules/goals/GoalsPage';
import { EducationPage } from './modules/education/EducationPage';
import { SkillsBusinessPage } from './modules/skills/SkillsBusinessPage';
import { FinancePage } from './modules/finance/FinancePage';
import { FitnessPage } from './modules/fitness/FitnessPage';
import { YouTubePage } from './modules/youtube/YouTubePage';
import { LifeFreedomPage } from './modules/life/LifeFreedomPage';
import { ReviewsPage } from './modules/reviews/ReviewsPage';
import { SettingsPage } from './modules/settings/SettingsPage';
import type { RouteId } from './types';

function LifeOSApp() {
  const { showToast } = useToast();
  const { theme, setTheme } = useTheme('system');
  const { canInstall, isInstalled, isOnline, installApp } = usePWAInstall();

  const [ready, setReady] = useState(false);
  const [initError, setInitError] = useState<string | null>(null);
  const [route, setRoute] = useState<RouteId>('dashboard');
  const [locked, setLocked] = useState(true);
  const [quickOpen, setQuickOpen] = useState(false);
  const [quickType, setQuickType] = useState<QuickAddType | null>(null);

  const profile = useLiveQuery(() => db.settings.get('profile'), []);

  useEffect(() => {
    ensureSeeded()
      .then(() => setReady(true))
      .catch((err) => {
        setInitError(err instanceof Error ? err.message : 'Failed to initialize IndexedDB storage.');
        setReady(true);
      });
  }, []);

  // Scroll to top smoothly when switching modules
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [route]);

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
          <p className="text-xs text-[var(--text-muted)]">Make sure private browsing is disabled and IndexedDB is enabled in your browser.</p>
          <button onClick={() => window.location.reload()} className="px-4 py-2 rounded-xl bg-[#1266F1] text-white text-sm font-semibold">
            Retry
          </button>
        </div>
      </div>
    );
  }

  // PIN Lock Gate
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
      {renderPage()}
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
