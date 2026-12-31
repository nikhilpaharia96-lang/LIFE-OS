import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/database';
import {
  LayoutDashboard,
  Rocket,
  CheckSquare,
  Target,
  FlaskConical,
  Code2,
  Wallet,
  Dumbbell,
  Youtube,
  Compass,
  NotebookPen,
  Settings,
  Search,
  Plus,
  Moon,
  Sun,
  WifiOff,
  Wifi,
  Download,
  Menu,
  X,
  Lock
} from 'lucide-react';
import type { RouteId } from '../../types';
import type { ThemeMode } from '../../hooks/useTheme';
import type { QuickAddType } from '../ui/QuickAddDrawer';

export const NAV_ITEMS: {
  id: RouteId;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  group: 'Core' | 'Growth' | 'System';
}[] = [
  { id: 'dashboard', label: 'Command Centre', shortLabel: 'Home', icon: LayoutDashboard, group: 'Core' },
  { id: 'growth', label: 'Growth Planner', shortLabel: 'Planner', icon: Rocket, group: 'Core' },
  { id: 'tasks', label: 'Tasks', shortLabel: 'Tasks', icon: CheckSquare, group: 'Core' },
  { id: 'goals', label: 'Goals', shortLabel: 'Goals', icon: Target, group: 'Core' },
  { id: 'education', label: 'Education (Chem)', shortLabel: 'Study', icon: FlaskConical, group: 'Growth' },
  { id: 'skills', label: 'Skills & Business', shortLabel: 'Business', icon: Code2, group: 'Growth' },
  { id: 'finance', label: 'Finance (INR)', shortLabel: 'Finance', icon: Wallet, group: 'Growth' },
  { id: 'fitness', label: 'Health & Fitness', shortLabel: 'Fitness', icon: Dumbbell, group: 'Growth' },
  { id: 'youtube', label: 'YouTube Studio', shortLabel: 'YouTube', icon: Youtube, group: 'Growth' },
  { id: 'life', label: 'Life & Freedom', shortLabel: 'Life', icon: Compass, group: 'Growth' },
  { id: 'reviews', label: 'Daily Log & Reviews', shortLabel: 'Reviews', icon: NotebookPen, group: 'System' },
  { id: 'settings', label: 'Settings & Backup', shortLabel: 'Settings', icon: Settings, group: 'System' }
];

const MOBILE_LEFT: RouteId[] = ['dashboard', 'growth'];
const MOBILE_RIGHT: RouteId[] = ['tasks'];
const MOBILE_PRIMARY: RouteId[] = [...MOBILE_LEFT, ...MOBILE_RIGHT];

interface AppShellProps {
  route: RouteId;
  onNavigate: (r: RouteId) => void;
  onQuickAdd: (type?: QuickAddType) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  isOnline: boolean;
  canInstall: boolean;
  onInstall: () => void;
  pinEnabled: boolean;
  onLockNow: () => void;
  children: React.ReactNode;
}

export function AppShell({
  route,
  onNavigate,
  onQuickAdd,
  theme,
  onToggleTheme,
  isOnline,
  canInstall,
  onInstall,
  pinEnabled,
  onLockNow,
  children
}: AppShellProps) {
  const [moreOpen, setMoreOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setCmdOpen(false);
        setMoreOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const liveTasks = useLiveQuery(async () => (cmdOpen ? db.tasks.toArray() : []), [cmdOpen]) ?? [];
  const liveGoals = useLiveQuery(async () => (cmdOpen ? db.goals.toArray() : []), [cmdOpen]) ?? [];
  const liveTopics = useLiveQuery(async () => (cmdOpen ? db.syllabusTopics.toArray() : []), [cmdOpen]) ?? [];
  const liveProjects = useLiveQuery(async () => (cmdOpen ? db.projects.toArray() : []), [cmdOpen]) ?? [];
  const liveClients = useLiveQuery(async () => (cmdOpen ? db.clients.toArray() : []), [cmdOpen]) ?? [];

  const cmdMatches = useMemo(() => {
    const q = cmdQuery.trim().toLowerCase();
    const pages = NAV_ITEMS.map((item) => ({
      id: `nav_${item.id}`,
      label: `Go to ${item.label}`,
      sub: 'Page',
      icon: item.icon,
      run: () => onNavigate(item.id)
    }));
    const quick: { id: string; label: string; sub: string; icon: React.ComponentType<{ className?: string }>; run: () => void }[] = [
      { id: 'qa_task', label: 'Quick Add: New Task', sub: 'Action', icon: Plus, run: () => onQuickAdd('task') },
      { id: 'qa_exp', label: 'Quick Add: Expense (INR)', sub: 'Action', icon: Plus, run: () => onQuickAdd('expense') },
      { id: 'qa_inc', label: 'Quick Add: Income (INR)', sub: 'Action', icon: Plus, run: () => onQuickAdd('income') },
      { id: 'qa_study', label: 'Quick Add: Study Session', sub: 'Action', icon: Plus, run: () => onQuickAdd('study') },
      { id: 'qa_workout', label: 'Quick Add: Workout', sub: 'Action', icon: Plus, run: () => onQuickAdd('workout') },
      { id: 'qa_log', label: 'Quick Add: Daily Log', sub: 'Action', icon: Plus, run: () => onQuickAdd('log') }
    ];
    if (!q) return [...quick, ...pages];
    const records: { id: string; label: string; sub: string; icon: React.ComponentType<{ className?: string }>; run: () => void }[] = [
      ...liveTasks.filter((t) => t.title.toLowerCase().includes(q)).slice(0, 5).map((t) => ({ id: `rec_t_${t.id}`, label: t.title, sub: `Task • ${t.category}`, icon: CheckSquare, run: () => onNavigate('tasks') })),
      ...liveGoals.filter((g) => g.title.toLowerCase().includes(q)).slice(0, 4).map((g) => ({ id: `rec_g_${g.id}`, label: g.title, sub: `Goal • ${g.progress}%`, icon: Target, run: () => onNavigate('goals') })),
      ...liveTopics.filter((tp) => tp.title.toLowerCase().includes(q)).slice(0, 4).map((tp) => ({ id: `rec_tp_${tp.id}`, label: tp.title, sub: `Chemistry • ${tp.status.toUpperCase()}`, icon: FlaskConical, run: () => onNavigate('education') })),
      ...liveProjects.filter((p) => p.name.toLowerCase().includes(q)).slice(0, 3).map((p) => ({ id: `rec_p_${p.id}`, label: p.name, sub: `Project • ${p.status}`, icon: Code2, run: () => onNavigate('skills') })),
      ...liveClients.filter((c) => `${c.name} ${c.company || ''}`.toLowerCase().includes(q)).slice(0, 3).map((c) => ({ id: `rec_c_${c.id}`, label: c.company || c.name, sub: `CRM • ${c.stage}`, icon: Code2, run: () => onNavigate('skills') }))
    ];
    return [...records, ...quick.filter((x) => x.label.toLowerCase().includes(q)), ...pages.filter((x) => x.label.toLowerCase().includes(q))];
  }, [cmdQuery, onNavigate, onQuickAdd, liveTasks, liveGoals, liveTopics, liveProjects, liveClients]);

  const currentNav = NAV_ITEMS.find((i) => i.id === route) ?? NAV_ITEMS[0];
  const isDark =
    theme === 'dark' ||
    (theme === 'system' && typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches);

  return (
    <div className="min-h-screen flex bg-[var(--bg)] text-[var(--text)]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 shrink-0 sticky top-0 h-screen bg-[#0B1F4D] text-white border-r border-white/10">
        <div className="px-5 pt-5 pb-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#1266F1] to-[#38A1FF] flex items-center justify-center shadow-lg shadow-[#1266F1]/40 font-black text-lg">
            N
          </div>
          <div className="min-w-0">
            <p className="font-bold text-sm tracking-tight truncate">NIKHIL PAHARIA</p>
            <p className="text-[10px] tracking-[0.18em] text-[#38A1FF] font-semibold uppercase">Life OS</p>
          </div>
        </div>

        <div className="px-4 mb-3">
          <button
            onClick={() => setCmdOpen(true)}
            className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/8 hover:bg-white/12 border border-white/10 text-xs text-blue-100/80 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5" /> Search or jump...
            </span>
            <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-[10px] font-mono">⌘K</kbd>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 space-y-5 pb-4">
          {(['Core', 'Growth', 'System'] as const).map((group) => (
            <div key={group}>
              <p className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-blue-200/45">
                {group}
              </p>
              <div className="space-y-0.5">
                {NAV_ITEMS.filter((i) => i.group === group).map((item) => {
                  const Icon = item.icon;
                  const active = route === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => onNavigate(item.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all cursor-pointer ${
                        active
                          ? 'bg-[#1266F1] text-white shadow-md shadow-[#1266F1]/30'
                          : 'text-blue-100/75 hover:bg-white/8 hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-2">
          {canInstall && (
            <button
              onClick={onInstall}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-[#38A1FF]/20 hover:bg-[#38A1FF]/30 text-[#7BC4FF] text-xs font-semibold transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Install App
            </button>
          )}
          <div className="flex items-center justify-between px-2 py-1 text-[11px] text-blue-200/70">
            <span className="flex items-center gap-1.5">
              {isOnline ? (
                <>
                  <Wifi className="w-3.5 h-3.5 text-emerald-400" /> Local + Ready
                </>
              ) : (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-amber-400" /> Offline Mode
                </>
              )}
            </span>
            <div className="flex items-center gap-1">
              {pinEnabled && (
                <button
                  onClick={onLockNow}
                  className="p-1.5 rounded-lg hover:bg-white/10 text-blue-200 cursor-pointer"
                  title="Lock Life OS"
                >
                  <Lock className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                onClick={onToggleTheme}
                className="p-1.5 rounded-lg hover:bg-white/10 text-blue-200 cursor-pointer"
                title="Toggle theme"
              >
                {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile & Tablet Top Bar */}
        <header className="lg:hidden sticky top-0 z-30 pt-safe glass bg-[var(--surface)]/85 border-b border-[var(--border)]">
          <div className="flex items-center justify-between px-4 h-14">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#0B1F4D] via-[#1266F1] to-[#38A1FF] text-white flex items-center justify-center font-black text-sm shadow-sm shrink-0">
                N
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold leading-tight truncate">{currentNav.shortLabel === 'Home' ? 'Life OS' : currentNav.label}</p>
                <p className="text-[10px] text-[var(--text-muted)] flex items-center gap-1">
                  {isOnline ? 'On-Device Vault' : 'Offline Mode'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCmdOpen(true)}
                className="p-2 rounded-xl hover:bg-[var(--surface-muted)] text-[var(--text-muted)]"
                aria-label="Search"
              >
                <Search className="w-4 h-4" />
              </button>
              <button
                onClick={onToggleTheme}
                className="p-2 rounded-xl hover:bg-[var(--surface-muted)] text-[var(--text-muted)]"
                aria-label="Toggle theme"
              >
                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              {pinEnabled && (
                <button
                  onClick={onLockNow}
                  className="p-2 rounded-xl hover:bg-[var(--surface-muted)] text-[var(--text-muted)]"
                  aria-label="Lock"
                >
                  <Lock className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Desktop floating quick-add strip */}
        <div className="hidden lg:flex items-center justify-end gap-2 px-8 pt-5 pb-0">
          {!isOnline && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 text-xs font-semibold">
              <WifiOff className="w-3.5 h-3.5" /> Working Offline
            </span>
          )}
          <button
            onClick={() => onQuickAdd()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1266F1] hover:bg-[#0E56CC] text-white text-xs font-semibold shadow-sm shadow-[#1266F1]/25 transition-all active:scale-95 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Quick Add
          </button>
        </div>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-32 lg:pb-12">
          <div key={route} className="animate-page-in">{children}</div>
        </main>
      </div>

      {/* Mobile Floating Pill Bottom Navigation with Center Quick-Add */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 px-3 pb-safe pointer-events-none">
        <div className="pointer-events-auto max-w-md mx-auto mb-2.5 rounded-[26px] glass bg-[var(--surface)]/88 border border-[var(--border-strong)] shadow-[0_12px_36px_-10px_rgba(11,31,77,0.28)] dark:shadow-[0_14px_40px_-8px_rgba(0,0,0,0.75)]">
          <div className="grid grid-cols-5 h-[62px] items-center px-1">
            {MOBILE_LEFT.map((id) => {
              const item = NAV_ITEMS.find((n) => n.id === id)!;
              const Icon = item.icon;
              const active = route === id;
              return (
                <button
                  key={id}
                  onClick={() => {
                    setMoreOpen(false);
                    onNavigate(id);
                  }}
                  className={`flex flex-col items-center justify-center gap-0.5 rounded-2xl py-1 transition-all active:scale-95 ${
                    active ? 'text-[#1266F1] dark:text-[#60B4FF]' : 'text-[var(--text-muted)]'
                  }`}
                >
                  <span className={`px-3 py-1 rounded-full transition-all ${active ? 'bg-[#1266F1]/14 dark:bg-[#38A1FF]/20' : ''}`}>
                    <Icon className="w-[18px] h-[18px]" />
                  </span>
                  <span className="text-[10px] font-bold leading-none">{item.shortLabel}</span>
                </button>
              );
            })}

            {/* Center Elevated Quick Add Trigger */}
            <div className="flex items-center justify-center">
              <button
                onClick={() => onQuickAdd()}
                aria-label="Quick Add"
                className="w-12 h-12 -mt-4 rounded-2xl bg-gradient-to-br from-[#1266F1] to-[#38A1FF] text-white flex items-center justify-center shadow-lg shadow-[#1266F1]/40 ring-4 ring-[var(--bg)] active:scale-90 transition-transform"
              >
                <Plus className="w-6 h-6" />
              </button>
            </div>

            {MOBILE_RIGHT.map((id) => {
              const item = NAV_ITEMS.find((n) => n.id === id)!;
              const Icon = item.icon;
              const active = route === id;
              return (
                <button
                  key={id}
                  onClick={() => {
                    setMoreOpen(false);
                    onNavigate(id);
                  }}
                  className={`flex flex-col items-center justify-center gap-0.5 rounded-2xl py-1 transition-all active:scale-95 ${
                    active ? 'text-[#1266F1] dark:text-[#60B4FF]' : 'text-[var(--text-muted)]'
                  }`}
                >
                  <span className={`px-3 py-1 rounded-full transition-all ${active ? 'bg-[#1266F1]/14 dark:bg-[#38A1FF]/20' : ''}`}>
                    <Icon className="w-[18px] h-[18px]" />
                  </span>
                  <span className="text-[10px] font-bold leading-none">{item.shortLabel}</span>
                </button>
              );
            })}

            <button
              onClick={() => setMoreOpen(true)}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-2xl py-1 transition-all active:scale-95 ${
                !MOBILE_PRIMARY.includes(route) || moreOpen
                  ? 'text-[#1266F1] dark:text-[#60B4FF]'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              <span
                className={`px-3 py-1 rounded-full transition-all ${
                  !MOBILE_PRIMARY.includes(route) ? 'bg-[#1266F1]/14 dark:bg-[#38A1FF]/20' : ''
                }`}
              >
                <Menu className="w-[18px] h-[18px]" />
              </span>
              <span className="text-[10px] font-bold leading-none">More</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile "More Modules" Drawer */}
      {moreOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex items-end">
          <div className="absolute inset-0 bg-[#060B18]/60 glass animate-fade-in" onClick={() => setMoreOpen(false)} />
          <div className="relative w-full bg-[var(--surface)] border-t border-[var(--border-strong)] rounded-t-[28px] p-5 pt-2.5 pb-safe animate-sheet-up max-h-[82vh] overflow-y-auto">
            <div className="flex justify-center mb-3">
              <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
            </div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold">All Modules</h3>
                <p className="text-xs text-[var(--text-muted)]">NIKHIL PAHARIA — LIFE OS</p>
              </div>
              <button onClick={() => setMoreOpen(false)} className="p-2 rounded-xl hover:bg-[var(--surface-muted)]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = route === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onNavigate(item.id);
                      setMoreOpen(false);
                    }}
                    className={`flex flex-col items-center gap-2 p-3.5 rounded-2xl border text-center transition-all active:scale-95 ${
                      active
                        ? 'bg-[#1266F1] text-white border-[#1266F1]'
                        : 'bg-[var(--surface-muted)]/60 border-[var(--border)] text-[var(--text)]'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-[11px] font-semibold leading-tight">{item.shortLabel}</span>
                  </button>
                );
              })}
            </div>
            {canInstall && (
              <button
                onClick={() => {
                  onInstall();
                  setMoreOpen(false);
                }}
                className="w-full mt-4 flex items-center justify-center gap-2 py-3 rounded-2xl bg-[#1266F1] text-white font-semibold text-sm"
              >
                <Download className="w-4 h-4" /> Install on Android Home Screen
              </button>
            )}
          </div>
        </div>
      )}

      {/* Raycast-style Command Palette */}
      {cmdOpen && (
        <div className="fixed inset-0 z-[60] flex items-start justify-center pt-[12vh] px-4">
          <div className="absolute inset-0 bg-[#060B18]/60 glass animate-fade-in" onClick={() => setCmdOpen(false)} />
          <div className="relative w-full max-w-md bg-[var(--surface)] border border-[var(--border)] rounded-2xl shadow-2xl overflow-hidden animate-slide-up">
            <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[var(--border)]">
              <Search className="w-4 h-4 text-[var(--text-muted)]" />
              <input
                autoFocus
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Jump to module or quick action..."
                className="flex-1 bg-transparent text-sm outline-none text-[var(--text)]"
              />
              <button onClick={() => setCmdOpen(false)} className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[var(--surface-muted)] text-[var(--text-muted)]">
                ESC
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto p-2 space-y-0.5">
              {cmdMatches.length === 0 ? (
                <p className="text-center text-xs text-[var(--text-muted)] py-6">No matching command</p>
              ) : (
                cmdMatches.map((m) => {
                  const Icon = m.icon;
                  return (
                    <button
                      key={m.id}
                      onClick={() => {
                        m.run();
                        setCmdOpen(false);
                        setCmdQuery('');
                      }}
                      className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-sm hover:bg-[var(--surface-muted)] text-left transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <Icon className="w-4 h-4 text-[#1266F1] dark:text-[#38A1FF] shrink-0" />
                        <span className="font-medium text-[var(--text)] truncate">{m.label}</span>
                      </span>
                      <span className="text-[10px] text-[var(--text-muted)] shrink-0">{m.sub}</span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
