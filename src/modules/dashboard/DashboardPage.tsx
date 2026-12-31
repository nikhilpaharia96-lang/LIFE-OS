import React, { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import {
  CheckCircle2,
  Circle,
  Star,
  Plus,
  Target,
  TrendingUp,
  TrendingDown,
  BookOpen,
  Dumbbell,
  NotebookPen,
  CalendarClock,
  ArrowRight,
  Sparkles,
  Wallet,
  Download,
  FlaskConical,
  AlertTriangle,
  Flame,
  ShieldCheck,
  Rocket
} from 'lucide-react';
import { db, exportFullBackup } from '../../db/database';
import {
  currentMonthISO,
  currentWeekKey,
  downloadFile,
  formatDate,
  formatDuration,
  formatINR,
  formatRelativeDate,
  getGreeting,
  offsetDateISO,
  todayISO
} from '../../utils/format';
import { Badge, Card, ProgressRing } from '../../components/ui';
import { useToast } from '../../components/ui/Toast';
import type { HabitTrackerItem, RouteId, Task } from '../../types';
import type { QuickAddType } from '../../components/ui/QuickAddDrawer';

interface DashboardProps {
  onNavigate: (r: RouteId) => void;
  onQuickAdd: (type: QuickAddType) => void;
  canInstall: boolean;
  onInstall: () => void;
}

const WEEKDAY_KEYS: (keyof HabitTrackerItem['days'])[] = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function computeStreak(dates: string[]): number {
  const unique = new Set(dates);
  let streak = 0;
  let offset = unique.has(todayISO()) ? 0 : -1;
  while (unique.has(offsetDateISO(offset))) {
    streak++;
    offset--;
  }
  return streak;
}

export function DashboardPage({ onNavigate, onQuickAdd, canInstall, onInstall }: DashboardProps) {
  const { showToast } = useToast();
  const today = todayISO();
  const month = currentMonthISO();
  const weekKey = currentWeekKey();
  const todayDayKey = WEEKDAY_KEYS[new Date().getDay()];

  const profile = useLiveQuery(() => db.settings.get('profile'), []);
  const tasks = useLiveQuery(() => db.tasks.toArray(), []) ?? [];
  const goals = useLiveQuery(() => db.goals.where('status').equals('active').toArray(), []) ?? [];
  const studySessions = useLiveQuery(() => db.studySessions.toArray(), []) ?? [];
  const workouts = useLiveQuery(() => db.workouts.toArray(), []) ?? [];
  const habits = useLiveQuery(() => db.habits.where('weekKey').equals(weekKey).toArray(), [weekKey]) ?? [];
  const exams = useLiveQuery(() => db.exams.where('status').equals('upcoming').toArray(), []) ?? [];
  const transactions = useLiveQuery(() => db.transactions.toArray(), []) ?? [];
  const netWorthItems = useLiveQuery(() => db.netWorthItems.toArray(), []) ?? [];
  const topics = useLiveQuery(() => db.syllabusTopics.toArray(), []) ?? [];
  const quotations = useLiveQuery(() => db.quotations.toArray(), []) ?? [];
  const videos = useLiveQuery(() => db.videos.toArray(), []) ?? [];

  const todayTasks = useMemo(() => tasks.filter((t) => t.dueDate === today), [tasks, today]);
  const bigThree = useMemo(() => tasks.filter((t) => t.isBigThree && (t.dueDate === today || t.status !== 'completed')).slice(0, 3), [tasks, today]);
  const mitTask = useMemo(() => tasks.find((t) => t.isMIT && t.status !== 'completed') ?? bigThree.find((t) => t.status !== 'completed'), [tasks, bigThree]);
  const overdueCount = useMemo(() => tasks.filter((t) => t.dueDate < today && t.status !== 'completed').length, [tasks, today]);

  const dailyProgress = useMemo(() => {
    const scope = todayTasks.length > 0 ? todayTasks : bigThree;
    if (scope.length === 0) return 0;
    const done = scope.filter((t) => t.status === 'completed').length;
    return Math.round((done / scope.length) * 100);
  }, [todayTasks, bigThree]);

  const studyStreak = useMemo(() => computeStreak(studySessions.map((s) => s.date)), [studySessions]);
  const workoutStreak = useMemo(() => computeStreak(workouts.map((w) => w.date)), [workouts]);

  const habitStats = useMemo(() => {
    if (!habits.length) return { doneToday: 0, total: 0, pct: 0 };
    const doneToday = habits.filter((h) => h.days[todayDayKey]).length;
    return { doneToday, total: habits.length, pct: Math.round((doneToday / habits.length) * 100) };
  }, [habits, todayDayKey]);

  const nextExam = useMemo(() => {
    const future = exams.filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date));
    if (!future.length) return null;
    const ex = future[0];
    const diffMs = new Date(ex.date + 'T00:00:00').getTime() - new Date(today + 'T00:00:00').getTime();
    const daysLeft = Math.max(0, Math.round(diffMs / 86400000));
    return { ...ex, daysLeft };
  }, [exams, today]);

  const needsBackup = useMemo(() => {
    if (!profile) return false;
    if (!profile.lastBackupAt) return true;
    const ageDays = (Date.now() - new Date(profile.lastBackupAt).getTime()) / 86400000;
    return ageDays > 14;
  }, [profile]);

  const weakTopicsCount = useMemo(() => topics.filter((t) => t.status === 'red').length, [topics]);
  const studyTodayMins = useMemo(
    () => studySessions.filter((s) => s.date === today).reduce((sum, s) => sum + s.durationMinutes, 0),
    [studySessions, today]
  );

  const weeklyChart = useMemo(() => {
    const days: { label: string; studyHrs: number; tasksDone: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const iso = offsetDateISO(-i);
      const dt = new Date(iso + 'T00:00:00');
      const label = dt.toLocaleDateString('en-IN', { weekday: 'short' });
      const studyHrs = Number(
        (studySessions.filter((s) => s.date === iso).reduce((sum, s) => sum + s.durationMinutes, 0) / 60).toFixed(1)
      );
      const tasksDone = tasks.filter(
        (t) => t.status === 'completed' && ((t.completedAt?.slice(0, 10) ?? t.dueDate) === iso)
      ).length;
      days.push({ label, studyHrs, tasksDone });
    }
    return days;
  }, [studySessions, tasks]);

  const financeStats = useMemo(() => {
    const monthTx = transactions.filter((t) => t.date.startsWith(month));
    const income = monthTx.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expense = monthTx.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const savings = monthTx.filter((t) => t.type === 'savings').reduce((s, t) => s + t.amount, 0);
    const assets = netWorthItems.filter((n) => n.kind === 'asset').reduce((s, n) => s + n.amount, 0);
    const liabilities = netWorthItems.filter((n) => n.kind === 'liability').reduce((s, n) => s + n.amount, 0);
    const pendingInvoices = quotations
      .filter((q) => q.type === 'invoice' && (q.status === 'pending' || q.status === 'overdue'))
      .reduce((s, q) => s + q.amount, 0);
    return { income, expense, savings, netWorth: assets - liabilities, pendingInvoices };
  }, [transactions, netWorthItems, quotations, month]);

  const upcomingEvents = useMemo(() => {
    const list: { id: string; title: string; date: string; kind: string; route: RouteId; tone: 'blue' | 'purple' | 'yellow' | 'red' }[] = [];
    exams.forEach((e) =>
      list.push({ id: e.id, title: e.title, date: e.date, kind: e.kind === 'mock' ? 'Mock Test' : 'Exam', route: 'education', tone: 'red' })
    );
    videos
      .filter((v) => v.stage !== 'published' && v.scheduledDate)
      .forEach((v) => list.push({ id: v.id, title: v.title, date: v.scheduledDate!, kind: 'YouTube', route: 'youtube', tone: 'purple' }));
    tasks
      .filter((t) => t.status !== 'completed' && t.dueDate >= today && !t.isBigThree)
      .slice(0, 4)
      .forEach((t) => list.push({ id: t.id, title: t.title, date: t.dueDate, kind: t.category, route: 'tasks', tone: 'blue' }));
    return list.sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);
  }, [exams, videos, tasks, today]);

  const toggleTask = async (task: Task) => {
    const now = new Date().toISOString();
    const done = task.status === 'completed';
    await db.tasks.update(task.id, {
      status: done ? 'todo' : 'completed',
      completedAt: done ? undefined : now,
      updatedAt: now
    });
  };

  const quickBackupNow = async () => {
    const payload = await exportFullBackup();
    downloadFile(`nikhil-life-os-backup-${today}.json`, JSON.stringify(payload, null, 2));
    showToast('Backup JSON downloaded! Save it to Google Drive.');
  };

  const quickActions: { type: QuickAddType; label: string; icon: React.ComponentType<{ className?: string }>; tone: string }[] = [
    { type: 'task', label: 'Task', icon: Plus, tone: 'bg-[#1266F1]/10 text-[#1266F1]' },
    { type: 'goal', label: 'Goal', icon: Target, tone: 'bg-violet-500/12 text-violet-600 dark:text-violet-400' },
    { type: 'expense', label: 'Expense', icon: TrendingDown, tone: 'bg-rose-500/12 text-rose-600 dark:text-rose-400' },
    { type: 'income', label: 'Income', icon: TrendingUp, tone: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400' },
    { type: 'study', label: 'Study', icon: BookOpen, tone: 'bg-sky-500/12 text-sky-600 dark:text-sky-400' },
    { type: 'workout', label: 'Workout', icon: Dumbbell, tone: 'bg-amber-500/12 text-amber-600 dark:text-amber-400' },
    { type: 'log', label: 'Daily Log', icon: NotebookPen, tone: 'bg-indigo-500/12 text-indigo-600 dark:text-indigo-400' }
  ];

  const firstName = (profile?.name || 'Nikhil').split(' ')[0];

  return (
    <div className="space-y-5">
      {/* Hero Command Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1F4D] via-[#0F3580] to-[#1266F1] text-white p-5 sm:p-7 shadow-xl shadow-[#0B1F4D]/20">
        <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-[#38A1FF]/25 blur-3xl pointer-events-none" />
        <div className="absolute -left-12 -bottom-16 w-48 h-48 rounded-full bg-indigo-400/20 blur-3xl pointer-events-none" />

        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/12 text-[11px] font-semibold tracking-wide text-blue-100">
              <Sparkles className="w-3 h-3 text-[#38A1FF]" />
              {formatDate(today, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              {getGreeting()}, {firstName}.
            </h1>
            <p className="text-xs sm:text-sm text-blue-100/80">
              {profile?.tagline || 'Design Your Life. Build Your Future. Own Your Freedom.'}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <span className="px-2.5 py-1 rounded-xl bg-white/10 text-[11px] font-semibold">
                Net Worth: <strong className="tabular-nums">{formatINR(financeStats.netWorth, true)}</strong>
              </span>
              <span className="px-2.5 py-1 rounded-xl bg-white/10 text-[11px] font-semibold">
                Study Today: <strong className="tabular-nums">{formatDuration(studyTodayMins)}</strong>
              </span>
              {studyStreak > 0 && (
                <span className="px-2.5 py-1 rounded-xl bg-emerald-500/25 border border-emerald-300/25 text-[11px] font-semibold inline-flex items-center gap-1">
                  <Flame className="w-3 h-3 text-amber-300" /> {studyStreak}d Study
                </span>
              )}
              {weakTopicsCount > 0 && (
                <button
                  onClick={() => onNavigate('education')}
                  className="px-2.5 py-1 rounded-xl bg-rose-500/25 hover:bg-rose-500/35 border border-rose-300/25 text-[11px] font-semibold text-rose-100 inline-flex items-center gap-1 cursor-pointer"
                >
                  <AlertTriangle className="w-3 h-3" /> {weakTopicsCount} Weak
                </button>
              )}
              {overdueCount > 0 && (
                <button
                  onClick={() => onNavigate('tasks')}
                  className="px-2.5 py-1 rounded-xl bg-amber-500/25 hover:bg-amber-500/35 border border-amber-300/25 text-[11px] font-semibold text-amber-100 cursor-pointer"
                >
                  {overdueCount} Overdue
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="bg-white/10 border border-white/15 rounded-2xl p-3 flex items-center gap-3">
              <ProgressRing value={dailyProgress} size={72} strokeWidth={6} color="#38A1FF" />
              <div className="text-xs">
                <p className="font-bold text-white">Daily Progress</p>
                <p className="text-blue-100/75 mt-0.5 tabular-nums">
                  {todayTasks.filter((t) => t.status === 'completed').length}/{todayTasks.length} tasks
                </p>
                <button
                  onClick={() => onNavigate('growth')}
                  className="text-[#7BC4FF] font-semibold mt-1 inline-flex items-center gap-0.5 hover:underline cursor-pointer"
                >
                  Planner <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Live Pulse Strip: Exam Countdown, Habits Today & Streaks */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Card onClick={() => onNavigate('growth')} className="p-3.5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wide">Today&apos;s Habits</p>
            <p className="text-lg font-bold tabular-nums mt-0.5">{habitStats.doneToday}/{habitStats.total} done</p>
            <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 mt-1.5 w-32 overflow-hidden">
              <div className="h-full rounded-full bg-[#1266F1] transition-all" style={{ width: `${habitStats.pct}%` }} />
            </div>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-[#1266F1]/10 text-[#1266F1] flex items-center justify-center shrink-0">
            <Rocket className="w-5 h-5" />
          </div>
        </Card>

        <Card onClick={() => onNavigate('education')} className="p-3.5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wide">Next Exam Countdown</p>
            {nextExam ? (
              <>
                <p className="text-lg font-bold tabular-nums mt-0.5 text-rose-600 dark:text-rose-400">
                  {nextExam.daysLeft} days left
                </p>
                <p className="text-[11px] text-[var(--text-muted)] truncate">{nextExam.title}</p>
              </>
            ) : (
              <p className="text-sm font-semibold text-[var(--text-muted)] mt-1">No upcoming exams</p>
            )}
          </div>
          <div className="w-10 h-10 rounded-2xl bg-rose-500/12 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <CalendarClock className="w-5 h-5" />
          </div>
        </Card>

        <Card onClick={() => onNavigate('fitness')} className="p-3.5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wide">Consistency Streaks</p>
            <p className="text-lg font-bold tabular-nums mt-0.5">
              {studyStreak}d study • {workoutStreak}d gym
            </p>
            <p className="text-[11px] text-[var(--text-muted)]">Don&apos;t break the chain</p>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-amber-500/12 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Flame className="w-5 h-5" />
          </div>
        </Card>
      </div>

      {/* Android Install Banner */}
      {canInstall && (
        <div className="life-card p-3.5 flex items-center justify-between gap-3 bg-[#1266F1]/8 border-[#1266F1]/25">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#1266F1] text-white flex items-center justify-center shrink-0">
              <Download className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold truncate">Install Life OS on your phone</p>
              <p className="text-xs text-[var(--text-muted)] truncate">One-tap home screen access &amp; offline mode</p>
            </div>
          </div>
          <button onClick={onInstall} className="shrink-0 px-3.5 py-2 rounded-xl bg-[#1266F1] text-white text-xs font-semibold cursor-pointer">
            Install
          </button>
        </div>
      )}

      {/* Backup Reminder Banner */}
      {needsBackup && (
        <div className="life-card p-3 flex items-center justify-between gap-3 bg-amber-500/8 border-amber-500/25">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
            <p className="text-xs text-[var(--text)] truncate">
              {profile?.lastBackupAt ? 'Over 14 days since your last backup.' : 'Save a JSON backup copy to Google Drive.'}
            </p>
          </div>
          <button onClick={quickBackupNow} className="shrink-0 text-xs font-bold text-[#1266F1] dark:text-[#38A1FF] hover:underline cursor-pointer">
            Export JSON
          </button>
        </div>
      )}

      {/* Quick Actions */}
      <div className="overflow-x-auto no-scrollbar -mx-1 px-1">
        <div className="flex sm:grid sm:grid-cols-7 gap-2 min-w-max sm:min-w-0">
          {quickActions.map((qa) => {
            const Icon = qa.icon;
            return (
              <button
                key={qa.type}
                onClick={() => onQuickAdd(qa.type)}
                className="life-card px-3.5 py-3 flex flex-col items-center gap-1.5 min-w-[82px] sm:min-w-0 hover:border-[#1266F1]/40 active:scale-95 transition-all cursor-pointer"
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${qa.tone}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-[11px] font-semibold text-[var(--text)] whitespace-nowrap">{qa.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* MIT Spotlight + Today's Big 3 */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <Card className="lg:col-span-2 flex flex-col justify-between bg-gradient-to-br from-[#F0F6FF] to-white dark:from-[#0F1E3D] dark:to-[#0D1528] border-[#1266F1]/20">
          <div>
            <div className="flex items-center justify-between mb-3">
              <Badge tone="blue">
                <Star className="w-3 h-3 fill-current" /> Most Important Task
              </Badge>
              <button onClick={() => onNavigate('tasks')} className="text-xs font-semibold text-[#1266F1] dark:text-[#38A1FF] cursor-pointer">
                Manage
              </button>
            </div>
            {mitTask ? (
              <div className="space-y-2">
                <h2 className="text-lg font-bold leading-snug text-[var(--text)]">{mitTask.title}</h2>
                {mitTask.notes && <p className="text-xs text-[var(--text-muted)]">{mitTask.notes}</p>}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <Badge tone="slate">{mitTask.category}</Badge>
                  <Badge tone={mitTask.priority === 'urgent' ? 'red' : mitTask.priority === 'high' ? 'yellow' : 'blue'}>
                    {mitTask.priority}
                  </Badge>
                  <span className="text-[11px] text-[var(--text-muted)]">{formatRelativeDate(mitTask.dueDate)}</span>
                </div>
              </div>
            ) : (
              <p className="text-sm text-[var(--text-muted)] py-3">
                All major tasks cleared! Pin your next Most Important Task in Tasks.
              </p>
            )}
          </div>
          {mitTask && (
            <button
              onClick={() => toggleTask(mitTask)}
              className="mt-4 w-full py-2.5 rounded-xl bg-[#1266F1] hover:bg-[#0E56CC] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              {mitTask.status === 'completed' ? 'Completed' : 'Mark MIT Done'}
            </button>
          )}
        </Card>

        <Card className="lg:col-span-3">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-base font-bold text-[var(--text)]">Today&apos;s Big 3</h2>
              <p className="text-xs text-[var(--text-muted)]">Win these three to win the day</p>
            </div>
            <button
              onClick={() => onQuickAdd('task')}
              className="text-xs font-semibold text-[#1266F1] dark:text-[#38A1FF] inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
          <div className="space-y-2">
            {bigThree.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)] py-4 text-center">
                No Big 3 tasks pinned yet. Star tasks in the Task Manager.
              </p>
            ) : (
              bigThree.map((t) => {
                const done = t.status === 'completed';
                return (
                  <button
                    key={t.id}
                    onClick={() => toggleTask(t)}
                    className={`w-full flex items-center gap-3 p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      done
                        ? 'bg-emerald-500/5 border-emerald-500/20 opacity-75'
                        : 'bg-[var(--surface-muted)]/60 border-[var(--border)] hover:border-[#1266F1]/35'
                    }`}
                  >
                    {done ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                    ) : (
                      <Circle className="w-5 h-5 text-[var(--text-muted)] shrink-0" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className={`text-sm font-semibold truncate ${done ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text)]'}`}>
                        {t.title}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)]">{t.category} • {formatRelativeDate(t.dueDate)}</p>
                    </div>
                    {t.isMIT && <Star className="w-4 h-4 text-amber-500 fill-amber-500 shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </Card>
      </div>

      {/* Financial Snapshot */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card onClick={() => onNavigate('finance')}>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-medium text-[var(--text-muted)]">Month Income</span>
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-lg sm:text-xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
            {formatINR(financeStats.income)}
          </p>
          <p className="text-[11px] text-[var(--text-muted)] mt-1">
            Pending: {formatINR(financeStats.pendingInvoices)}
          </p>
        </Card>
        <Card onClick={() => onNavigate('finance')}>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-medium text-[var(--text-muted)]">Month Expenses</span>
            <TrendingDown className="w-4 h-4 text-rose-500" />
          </div>
          <p className="text-lg sm:text-xl font-bold tabular-nums text-rose-600 dark:text-rose-400">
            {formatINR(financeStats.expense)}
          </p>
          <p className="text-[11px] text-[var(--text-muted)] mt-1">
            Surplus: {formatINR(financeStats.income - financeStats.expense)}
          </p>
        </Card>
        <Card onClick={() => onNavigate('finance')}>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-medium text-[var(--text-muted)]">Month Savings</span>
            <Wallet className="w-4 h-4 text-[#1266F1]" />
          </div>
          <p className="text-lg sm:text-xl font-bold tabular-nums text-[#1266F1] dark:text-[#38A1FF]">
            {formatINR(financeStats.savings)}
          </p>
          <p className="text-[11px] text-[var(--text-muted)] mt-1">
            Net Worth: {formatINR(financeStats.netWorth, true)}
          </p>
        </Card>
        <Card onClick={() => onNavigate('education')}>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-medium text-[var(--text-muted)]">Chemistry Status</span>
            <FlaskConical className="w-4 h-4 text-sky-500" />
          </div>
          <p className="text-lg sm:text-xl font-bold tabular-nums">
            {topics.filter((t) => t.status === 'green').length}/{topics.length} Strong
          </p>
          <p className="text-[11px] text-[var(--text-muted)] mt-1">
            {topics.filter((t) => t.status === 'yellow').length} Revise • {weakTopicsCount} Weak
          </p>
        </Card>
      </div>

      {/* Weekly Productivity Chart + Upcoming Events */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <Card className="lg:col-span-3">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold">Weekly Productivity</h2>
              <p className="text-xs text-[var(--text-muted)]">Live study hours &amp; completed tasks (last 7 days)</p>
            </div>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyChart} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '14px',
                    border: '1px solid rgba(148,163,184,0.25)',
                    background: 'rgba(11,31,77,0.95)',
                    color: '#fff',
                    fontSize: '12px'
                  }}
                />
                <Bar dataKey="studyHrs" name="Study Hrs" fill="#1266F1" radius={[6, 6, 0, 0]} />
                <Bar dataKey="tasksDone" name="Tasks Done" fill="#38A1FF" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-[#1266F1] dark:text-[#38A1FF]" />
              <h2 className="text-base font-bold">Upcoming Events</h2>
            </div>
          </div>
          {upcomingEvents.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)] py-8 text-center">No upcoming exams or deadlines.</p>
          ) : (
            <div className="space-y-2.5">
              {upcomingEvents.map((ev) => (
                <button
                  key={ev.id}
                  onClick={() => onNavigate(ev.route)}
                  className="w-full flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[var(--surface-muted)]/60 hover:bg-[var(--surface-muted)] text-left transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">{ev.title}</p>
                    <p className="text-[11px] text-[var(--text-muted)]">{formatRelativeDate(ev.date)}</p>
                  </div>
                  <Badge tone={ev.tone}>{ev.kind}</Badge>
                </button>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Active Goals */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold">Active Life Goals</h2>
            <p className="text-xs text-[var(--text-muted)]">Long-term north star: {profile?.longTermDream || 'Become a millionaire'}</p>
          </div>
          <button
            onClick={() => onNavigate('goals')}
            className="text-xs font-semibold text-[#1266F1] dark:text-[#38A1FF] inline-flex items-center gap-1 cursor-pointer"
          >
            All Goals <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        {goals.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)] text-center py-6">No active goals yet. Create your first goal.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {goals.slice(0, 6).map((g) => (
              <div
                key={g.id}
                onClick={() => onNavigate('goals')}
                className="p-3.5 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/40 hover:border-[#1266F1]/35 transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <Badge tone="blue">{g.category}</Badge>
                  <span className="text-xs font-bold tabular-nums text-[#1266F1] dark:text-[#38A1FF]">{g.progress}%</span>
                </div>
                <p className="text-sm font-bold leading-snug line-clamp-2">{g.title}</p>
                <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 mt-3 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#1266F1] to-[#38A1FF] transition-all duration-500"
                    style={{ width: `${Math.min(100, Math.max(0, g.progress))}%` }}
                  />
                </div>
                <p className="text-[11px] text-[var(--text-muted)] mt-2 flex items-center justify-between">
                  <span>{g.metricLabel || g.horizon}</span>
                  <span>{formatDate(g.targetDate, { day: 'numeric', month: 'short' })}</span>
                </p>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
