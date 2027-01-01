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
  Download,
  ShieldCheck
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
import { Card } from '../../components/ui';
import { DayPlan } from './DayPlan';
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

  const studyStreak = useMemo(() => computeStreak(studySessions.map((s) => s.date)), [studySessions]);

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
    { type: 'task', label: 'Task', icon: Plus, tone: 'bg-[#2348D6]/10 text-[#2348D6]' },
    { type: 'goal', label: 'Goal', icon: Target, tone: 'bg-violet-500/12 text-violet-600 dark:text-violet-400' },
    { type: 'expense', label: 'Expense', icon: TrendingDown, tone: 'bg-rose-500/12 text-rose-600 dark:text-rose-400' },
    { type: 'income', label: 'Income', icon: TrendingUp, tone: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400' },
    { type: 'study', label: 'Study', icon: BookOpen, tone: 'bg-sky-500/12 text-sky-600 dark:text-sky-400' },
    { type: 'workout', label: 'Workout', icon: Dumbbell, tone: 'bg-amber-500/12 text-amber-600 dark:text-amber-400' },
    { type: 'log', label: 'Daily Log', icon: NotebookPen, tone: 'bg-indigo-500/12 text-indigo-600 dark:text-indigo-400' }
  ];

  const firstName = (profile?.name || 'Nikhil').split(' ')[0];
  const focus = mitTask && !bigThree.some((t) => t.id === mitTask.id) ? [mitTask, ...bigThree].slice(0, 3) : bigThree;
  const hasWeekData = weeklyChart.some((d) => d.studyHrs > 0 || d.tasksDone > 0);
  const linkClass = 'text-sm font-semibold text-[var(--accent)] cursor-pointer';

  return (
    <div className="space-y-4">
      <header className="pb-1">
        <h1 className="text-[28px] sm:text-3xl font-bold leading-tight">
          {getGreeting()}, {firstName}
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          {formatDate(today, { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
        {(overdueCount > 0 || weakTopicsCount > 0) && (
          <div className="flex flex-wrap gap-x-4 mt-2">
            {overdueCount > 0 && (
              <button onClick={() => onNavigate('tasks')} className="text-sm font-semibold text-rose-700 dark:text-rose-300 cursor-pointer">
                {overdueCount} overdue {overdueCount === 1 ? 'task' : 'tasks'}
              </button>
            )}
            {weakTopicsCount > 0 && (
              <button onClick={() => onNavigate('education')} className="text-sm font-semibold text-rose-700 dark:text-rose-300 cursor-pointer">
                {weakTopicsCount} weak {weakTopicsCount === 1 ? 'topic' : 'topics'}
              </button>
            )}
          </div>
        )}
      </header>

      <DayPlan onOpen={() => onNavigate('growth')} />

      <div className="life-card grid grid-cols-3 divide-x divide-[var(--border)] text-center">
        {[
          { route: 'growth' as RouteId, value: `${habitStats.doneToday}/${habitStats.total}`, label: 'Habits today' },
          { route: 'education' as RouteId, value: nextExam ? `${nextExam.daysLeft}` : 'None', label: nextExam ? 'Days to exam' : 'Upcoming exams' },
          { route: 'education' as RouteId, value: formatDuration(studyTodayMins), label: studyStreak > 0 ? `Study, ${studyStreak} day streak` : 'Studied today' }
        ].map((s) => (
          <button key={s.label} onClick={() => onNavigate(s.route)} className="py-3.5 px-1 cursor-pointer">
            <span className="block text-2xl font-bold tabular-nums font-[family-name:var(--font-display)]">{s.value}</span>
            <span className="block text-xs text-[var(--text-muted)] mt-0.5">{s.label}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <Card>
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-lg font-bold">Today&apos;s top three</h2>
            <button onClick={() => onQuickAdd('task')} className={linkClass}>Add task</button>
          </div>
          {focus.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)] py-3">Star up to three tasks in Tasks and they show up here.</p>
          ) : (
            <div className="divide-y divide-[var(--border)]">
              {focus.map((t) => {
                const done = t.status === 'completed';
                return (
                  <button key={t.id} onClick={() => toggleTask(t)} aria-pressed={done} className="w-full flex items-start gap-3 py-3 text-left cursor-pointer">
                    {done ? (
                      <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                    ) : (
                      <Circle className="w-6 h-6 text-[var(--text-muted)] shrink-0" />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className={`block text-[15px] font-medium leading-snug ${done ? 'line-through text-[var(--text-muted)]' : ''}`}>{t.title}</span>
                      <span className="block text-xs text-[var(--text-muted)] mt-0.5">{t.category}, {formatRelativeDate(t.dueDate).toLowerCase()}</span>
                    </span>
                    {t.isMIT && <Star className="w-4 h-4 mt-1 text-amber-500 fill-amber-500 shrink-0" aria-label="Most important" />}
                  </button>
                );
              })}
            </div>
          )}
        </Card>

        <Card>
          <h2 className="text-lg font-bold mb-1">Coming up</h2>
          {upcomingEvents.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)] py-3">No exams or deadlines scheduled.</p>
          ) : (
            <div className="divide-y divide-[var(--border)]">
              {upcomingEvents.slice(0, 4).map((ev) => (
                <button key={ev.id} onClick={() => onNavigate(ev.route)} className="w-full flex gap-3 py-3 text-left cursor-pointer">
                  <span className="w-12 shrink-0 text-sm font-semibold tabular-nums text-[var(--accent)]">
                    {formatDate(ev.date, { day: 'numeric', month: 'short' })}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[15px] leading-snug line-clamp-2">{ev.title}</span>
                    <span className="block text-xs text-[var(--text-muted)] mt-0.5">{ev.kind}</span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="hidden lg:flex flex-wrap gap-2">
        {quickActions.map((qa) => (
          <button key={qa.type} onClick={() => onQuickAdd(qa.type)} className="life-card px-3.5 py-2 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer">
            <qa.icon className="w-4 h-4" /> {qa.label}
          </button>
        ))}
      </div>

      {/* Android Install Banner */}
      {canInstall && (
        <div className="life-card p-3.5 flex items-center justify-between gap-3 bg-[#2348D6]/8 border-[#2348D6]/25">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#2348D6] text-white flex items-center justify-center shrink-0">
              <Download className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold truncate">Install Life OS on your phone</p>
              <p className="text-xs text-[var(--text-muted)] truncate">One-tap home screen access &amp; offline mode</p>
            </div>
          </div>
          <button onClick={onInstall} className="shrink-0 px-3.5 py-2 rounded-xl bg-[#2348D6] text-white text-xs font-semibold cursor-pointer">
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
          <button onClick={quickBackupNow} className="shrink-0 text-xs font-bold text-[#2348D6] dark:text-[#5B7CFA] hover:underline cursor-pointer">
            Export JSON
          </button>
        </div>
      )}

      <Card>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-bold">Goals</h2>
          <button onClick={() => onNavigate('goals')} className={linkClass}>All {goals.length}</button>
        </div>
        {goals.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)] py-3">No active goals yet. Add one from Goals.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
            {[...goals].sort((a, b) => a.targetDate.localeCompare(b.targetDate)).slice(0, 4).map((g) => (
              <button key={g.id} onClick={() => onNavigate('goals')} className="py-2.5 text-left cursor-pointer">
                <span className="flex justify-between gap-3 text-[15px]">
                  <span className="truncate">{g.title}</span>
                  <span className="text-sm text-[var(--text-muted)] tabular-nums shrink-0">{g.progress}%</span>
                </span>
                <span className="block h-1.5 rounded-full bg-[var(--track)] mt-2 overflow-hidden">
                  <span className="block h-full rounded-full bg-[#2348D6]" style={{ width: `${Math.min(100, Math.max(0, g.progress))}%` }} />
                </span>
              </button>
            ))}
          </div>
        )}
      </Card>

      <Card>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold">Money this month</h2>
          <button onClick={() => onNavigate('finance')} className={linkClass}>Open finance</button>
        </div>
        <dl className="grid grid-cols-3 gap-2">
          {[
            ['Income', financeStats.income],
            ['Spent', financeStats.expense],
            ['Saved', financeStats.savings]
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-[var(--text-muted)]">{label}</dt>
              <dd className="text-xl font-bold tabular-nums">{formatINR(value as number, true)}</dd>
            </div>
          ))}
        </dl>
        <p className="text-sm text-[var(--text-muted)] mt-3">
          Net worth {formatINR(financeStats.netWorth, true)}
          {financeStats.pendingInvoices > 0 && `, ${formatINR(financeStats.pendingInvoices)} pending`}
        </p>
      </Card>

      <Card>
        <h2 className="text-lg font-bold">Last 7 days</h2>
        {!hasWeekData ? (
          <p className="text-sm text-[var(--text-muted)] mt-1">Log a study session or finish a task and your week shows up here.</p>
        ) : (
          <>
            <p className="text-xs text-[var(--text-muted)] mb-3">Blue is study hours, green is tasks done</p>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyChart} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                  <CartesianGrid stroke="rgba(148,163,184,0.2)" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="studyHrs" name="Study hours" fill="#2348D6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="tasksDone" name="Tasks done" fill="#0E8A65" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
