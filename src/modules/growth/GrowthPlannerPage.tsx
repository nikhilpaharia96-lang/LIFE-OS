import React, { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  Clock,
  Sparkles,
  Flame,
  Calendar,
  AlertTriangle,
  RefreshCw,
  ShieldAlert,
  Ban,
  Trophy,
  Wrench
} from 'lucide-react';
import { db } from '../../db/database';
import { syncNotionGrowthPlanner } from '../../db/notionSync';
import {
  NOTION_DEFAULT_HABITS,
  NOTION_DEFAULT_NOT_TODO,
  NOTION_DEFAULT_SUCCESS_LIST,
  NOTION_HORIZON_GOALS,
  NOTION_LIFE_DREAMS,
  NOTION_MILLIONAIRE_PLAN,
  NOTION_REVISION_PLAN,
  NOTION_SEM4_EXAMS,
  NOTION_WEEKLY_TARGETS,
  NOTION_WEEKLY_TIME_BLOCK
} from '../../data/notionGrowthData';
import { currentWeekKey, formatDate, todayISO, uid } from '../../utils/format';
import { Badge, Button, Card, Modal, SectionHeader, Tabs } from '../../components/ui';
import { useToast } from '../../components/ui/Toast';
import type { DailyActionPlan, HabitTrackerItem, ProblemNote } from '../../types';

type GpTab = 'action' | 'habits' | 'timetable' | 'roadmap' | 'problems';

const DAY_KEYS: (keyof HabitTrackerItem['days'])[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const MOODS: { level: 1 | 2 | 3 | 4 | 5; emoji: string; label: string }[] = [
  { level: 1, emoji: '😔', label: 'Very Sad' },
  { level: 2, emoji: '🙁', label: 'Unhappy' },
  { level: 3, emoji: '😐', label: 'Okay' },
  { level: 4, emoji: '😃', label: 'Happy' },
  { level: 5, emoji: '😇', label: 'Extremely Happy' }
];

export function GrowthPlannerPage() {
  const { showToast } = useToast();
  const weekKey = currentWeekKey();
  const [tab, setTab] = useState<GpTab>('action');
  const [planDate, setPlanDate] = useState(todayISO());
  const [syncing, setSyncing] = useState(false);

  const habits = useLiveQuery(() => db.habits.where('weekKey').equals(weekKey).toArray(), [weekKey]) ?? [];
  const savedPlan = useLiveQuery(() => db.actionPlans.get(planDate), [planDate]);
  const problems = useLiveQuery(() => db.problems.toArray(), []) ?? [];

  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitTarget, setNewHabitTarget] = useState(6);
  const [habitModal, setHabitModal] = useState(false);
  const [probModal, setProbModal] = useState(false);
  const [probForm, setProbForm] = useState<Partial<ProblemNote>>({});
  const [newSuccess, setNewSuccess] = useState('');
  const [newNotTodo, setNewNotTodo] = useState('');
  const [revChecks, setRevChecks] = useState<Record<string, boolean>>(() => {
    try { return JSON.parse(localStorage.getItem('life_os_sem4_rev_plan') || '{}'); } catch { return {}; }
  });

  // Auto-create default habits for the current week if empty
  useEffect(() => {
    db.habits.where('weekKey').equals(weekKey).count().then(async (cnt) => {
      if (cnt === 0) {
        const defaults: HabitTrackerItem[] = NOTION_DEFAULT_HABITS.map((h, i) => ({
          id: `hab_${weekKey}_${i + 1}`,
          name: h.name,
          weekKey,
          target: h.target,
          days: { Mon: false, Tue: false, Wed: false, Thu: false, Fri: false, Sat: false, Sun: false },
          order: i
        }));
        await db.habits.bulkPut(defaults);
      }
    });
  }, [weekKey]);

  const plan: DailyActionPlan = useMemo(
    () =>
      savedPlan ?? {
        date: planDate,
        mood: 4,
        successList: NOTION_DEFAULT_SUCCESS_LIST.map((text) => ({ text, done: false })),
        notToDoList: NOTION_DEFAULT_NOT_TODO.map((text) => ({ text, done: false })),
        gratitude: ['', '', ''],
        makeTodayGreat: ['', '', ''],
        affirmations: ['', '', ''],
        lifePurpose: '',
        updatedAt: new Date().toISOString()
      },
    [savedPlan, planDate]
  );

  const updatePlan = async (patch: Partial<DailyActionPlan>) => {
    await db.actionPlans.put({
      ...plan,
      ...patch,
      date: planDate,
      updatedAt: new Date().toISOString()
    });
  };

  const toggleHabitDay = async (h: HabitTrackerItem, day: keyof HabitTrackerItem['days']) => {
    await db.habits.update(h.id, {
      days: { ...h.days, [day]: !h.days[day] }
    });
  };

  const sortedHabits = useMemo(
    () => [...habits].sort((a, b) => (a.order ?? 99) - (b.order ?? 99)),
    [habits]
  );

  const weeklyHabitPct = useMemo(() => {
    if (!sortedHabits.length) return 0;
    const totalTarget = sortedHabits.reduce((s, h) => s + h.target, 0);
    const totalDone = sortedHabits.reduce(
      (s, h) => s + DAY_KEYS.filter((d) => h.days[d]).length,
      0
    );
    return totalTarget > 0 ? Math.min(100, Math.round((totalDone / totalTarget) * 100)) : 0;
  }, [sortedHabits]);

  const handleNotionSync = async () => {
    setSyncing(true);
    try {
      const res = await syncNotionGrowthPlanner();
      showToast(`Synced ${res.importedCount} items from Notion GROWTH PLANNER (1)!`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Sync failed', 'error');
    } finally {
      setSyncing(false);
    }
  };

  const isExamModeWindow = planDate >= '2027-04-16' && planDate <= '2027-05-30';
  const todayColIdx = new Date().getDay(); // 0=Sun..6=Sat
  const dayColMap = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;
  const activeColKey = dayColMap[todayColIdx];

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Growth Planner (Notion Synced)"
        subtitle="Today Action Plan • Weekly Habits • 5:30 AM–10 PM Time Block • 5-Year Millionaire Plan"
        action={
          <Button size="sm" variant="secondary" onClick={handleNotionSync} disabled={syncing}>
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
            {syncing ? 'Syncing...' : 'Sync Notion Data'}
          </Button>
        }
      />

      {isExamModeWindow && (
        <div className="life-card p-3.5 bg-rose-500/10 border-rose-500/30 flex items-center gap-3 text-xs sm:text-sm">
          <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0" />
          <div>
            <strong className="text-rose-700 dark:text-rose-300">EXAM MODE ACTIVE (16 April – 30 May 2027):</strong>{' '}
            Naya project aur video band. Roz 5–6 ghante padhai, halka workout, neend poori!
          </div>
        </div>
      )}

      <Tabs
        active={tab}
        onChange={setTab}
        items={[
          { id: 'action', label: 'Today Action Plan' },
          { id: 'habits', label: `Habits (${weeklyHabitPct}%)`, count: sortedHabits.length },
          { id: 'timetable', label: 'Weekly Time Block' },
          { id: 'roadmap', label: 'Dreams, 5-Yr & Exams' },
          { id: 'problems', label: 'Problem Solver', count: problems.filter((p) => !p.resolved).length }
        ]}
      />

      {/* TODAY ACTION PLAN */}
      {tab === 'action' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#1266F1]" />
              <input
                type="date"
                className="input-field !w-auto !py-2 !text-sm"
                value={planDate}
                onChange={(e) => setPlanDate(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs font-semibold text-[var(--text-muted)] mr-1">Happiness:</span>
              {MOODS.map((m) => (
                <button
                  key={m.level}
                  onClick={() => updatePlan({ mood: m.level })}
                  title={m.label}
                  className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center transition-all cursor-pointer ${
                    plan.mood === m.level
                      ? 'bg-[#1266F1]/20 ring-2 ring-[#1266F1] scale-110'
                      : 'bg-[var(--surface)] border border-[var(--border)] opacity-70 hover:opacity-100'
                  }`}
                >
                  {m.emoji}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* SUCCESS LIST */}
            <Card className="space-y-3 border-emerald-500/20">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                  <Trophy className="w-4 h-4" /> SUCCESS LIST
                </h3>
                <Badge tone="green">
                  {plan.successList.filter((i) => i.done).length}/{plan.successList.length}
                </Badge>
              </div>
              <div className="space-y-1.5">
                {plan.successList.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2 p-2 rounded-xl bg-emerald-500/8">
                    <button
                      onClick={() => {
                        const next = plan.successList.map((x, i) => (i === idx ? { ...x, done: !x.done } : x));
                        updatePlan({ successList: next });
                      }}
                      className="cursor-pointer shrink-0"
                    >
                      {item.done ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <Circle className="w-4 h-4 text-emerald-500/70" />}
                    </button>
                    <span className={`text-sm flex-1 ${item.done ? 'line-through opacity-60' : ''}`}>{item.text}</span>
                    <button
                      onClick={() => updatePlan({ successList: plan.successList.filter((_, i) => i !== idx) })}
                      className="text-[var(--text-muted)] hover:text-rose-500 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newSuccess.trim()) return;
                  updatePlan({ successList: [...plan.successList, { text: newSuccess.trim(), done: false }] });
                  setNewSuccess('');
                }}
                className="flex gap-2"
              >
                <input className="input-field !py-1.5 !text-xs" placeholder="Add success habit..." value={newSuccess} onChange={(e) => setNewSuccess(e.target.value)} />
                <Button size="sm" type="submit">+</Button>
              </form>
            </Card>

            {/* NOT TO-DO LIST */}
            <Card className="space-y-3 border-rose-500/20">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-rose-700 dark:text-rose-300 flex items-center gap-1.5">
                  <Ban className="w-4 h-4" /> NOT TO-DO LIST
                </h3>
                <Badge tone="red">
                  {plan.notToDoList.filter((i) => i.done).length}/{plan.notToDoList.length} Avoided
                </Badge>
              </div>
              <div className="space-y-1.5">
                {plan.notToDoList.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2 p-2 rounded-xl bg-rose-500/8">
                    <button
                      onClick={() => {
                        const next = plan.notToDoList.map((x, i) => (i === idx ? { ...x, done: !x.done } : x));
                        updatePlan({ notToDoList: next });
                      }}
                      className="cursor-pointer shrink-0"
                    >
                      {item.done ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <ShieldAlert className="w-4 h-4 text-rose-500/80" />}
                    </button>
                    <span className={`text-sm flex-1 ${item.done ? 'line-through opacity-60' : ''}`}>{item.text}</span>
                    <button
                      onClick={() => updatePlan({ notToDoList: plan.notToDoList.filter((_, i) => i !== idx) })}
                      className="text-[var(--text-muted)] hover:text-rose-500 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newNotTodo.trim()) return;
                  updatePlan({ notToDoList: [...plan.notToDoList, { text: newNotTodo.trim(), done: false }] });
                  setNewNotTodo('');
                }}
                className="flex gap-2"
              >
                <input className="input-field !py-1.5 !text-xs" placeholder="Add distraction to avoid..." value={newNotTodo} onChange={(e) => setNewNotTodo(e.target.value)} />
                <Button size="sm" variant="danger" type="submit">+</Button>
              </form>
            </Card>
          </div>

          {/* Morning Mindset Prompts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="space-y-2.5">
              <h3 className="text-sm font-bold">🙏 I am grateful for (3 things)</h3>
              {[0, 1, 2].map((i) => (
                <input
                  key={i}
                  className="input-field !py-2 !text-sm"
                  placeholder={`${i + 1}. Something you're thankful for...`}
                  value={plan.gratitude[i] || ''}
                  onChange={(e) => {
                    const next = [...plan.gratitude];
                    next[i] = e.target.value;
                    updatePlan({ gratitude: next });
                  }}
                />
              ))}
            </Card>
            <Card className="space-y-2.5">
              <h3 className="text-sm font-bold">🔮 What would make today great?</h3>
              {[0, 1, 2].map((i) => (
                <input
                  key={i}
                  className="input-field !py-2 !text-sm"
                  placeholder={`${i + 1}. Action that wins today...`}
                  value={plan.makeTodayGreat[i] || ''}
                  onChange={(e) => {
                    const next = [...plan.makeTodayGreat];
                    next[i] = e.target.value;
                    updatePlan({ makeTodayGreat: next });
                  }}
                />
              ))}
            </Card>
            <Card className="space-y-2.5">
              <h3 className="text-sm font-bold">✨ Daily Affirmations. I am…</h3>
              {[0, 1, 2].map((i) => (
                <input
                  key={i}
                  className="input-field !py-2 !text-sm"
                  placeholder={`${i + 1}. I am disciplined, focused...`}
                  value={plan.affirmations[i] || ''}
                  onChange={(e) => {
                    const next = [...plan.affirmations];
                    next[i] = e.target.value;
                    updatePlan({ affirmations: next });
                  }}
                />
              ))}
            </Card>
            <Card className="space-y-2.5">
              <h3 className="text-sm font-bold">😇 What is My Life Purpose?</h3>
              <textarea
                className="input-field min-h-[120px] !text-sm"
                placeholder="Write it every morning and read it once at night..."
                value={plan.lifePurpose}
                onChange={(e) => updatePlan({ lifePurpose: e.target.value })}
              />
            </Card>
          </div>
        </div>
      )}

      {/* WEEKLY HABIT TRACKER */}
      {tab === 'habits' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold flex items-center gap-2">
                <Flame className="w-4 h-4 text-amber-500" /> Habit Tracker — {weekKey}
              </h3>
              <p className="text-xs text-[var(--text-muted)]">Overall weekly completion: <strong>{weeklyHabitPct}%</strong></p>
            </div>
            <Button size="sm" onClick={() => setHabitModal(true)}>
              <Plus className="w-4 h-4" /> Add Habit
            </Button>
          </div>

          <Card className="overflow-x-auto !p-0">
            <table className="w-full min-w-[620px] text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  <th className="text-left px-4 py-3 font-semibold">Habit</th>
                  {DAY_KEYS.map((d) => (
                    <th key={d} className="px-2 py-3 text-center font-semibold">{d}</th>
                  ))}
                  <th className="px-3 py-3 text-center font-semibold">Done</th>
                  <th className="px-2 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {sortedHabits.map((h) => {
                  const doneCount = DAY_KEYS.filter((d) => h.days[d]).length;
                  const hit = doneCount >= h.target;
                  return (
                    <tr key={h.id} className="border-b border-[var(--border)] last:border-none hover:bg-[var(--surface-muted)]/40">
                      <td className="px-4 py-3 font-semibold whitespace-nowrap">{h.name}</td>
                      {DAY_KEYS.map((d) => (
                        <td key={d} className="px-2 py-3 text-center">
                          <button
                            onClick={() => toggleHabitDay(h, d)}
                            className={`w-7 h-7 rounded-lg inline-flex items-center justify-center transition-all cursor-pointer ${
                              h.days[d]
                                ? 'bg-[#1266F1] text-white shadow-sm'
                                : 'bg-[var(--surface-muted)] text-transparent hover:border hover:border-[#1266F1]/40'
                            }`}
                          >
                            ✓
                          </button>
                        </td>
                      ))}
                      <td className="px-3 py-3 text-center">
                        <Badge tone={hit ? 'green' : 'blue'}>{doneCount}/{h.target}</Badge>
                      </td>
                      <td className="px-2 py-3 text-right">
                        <button onClick={() => db.habits.delete(h.id)} className="p-1.5 text-[var(--text-muted)] hover:text-rose-500 cursor-pointer">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Card>

          <Card className="p-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2">Hafte ka Target</h4>
            <div className="flex flex-wrap gap-2">
              {NOTION_WEEKLY_TARGETS.map((t) => (
                <Badge key={t} tone="cyan">{t}</Badge>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* WEEKLY TIME BLOCK */}
      {tab === 'timetable' && (
        <div className="space-y-4">
          <div className="life-card p-3.5 bg-blue-500/8 border-[#1266F1]/25 flex items-center justify-between flex-wrap gap-2 text-xs">
            <span className="flex items-center gap-2 font-semibold">
              <Clock className="w-4 h-4 text-[#1266F1]" /> Daily Routine: 5:30 AM → 10:00 PM (Today column highlighted)
            </span>
            <Badge tone="blue">Exam Mode: 16 Apr – 30 May 2027</Badge>
          </div>
          <Card className="overflow-x-auto !p-0">
            <table className="w-full min-w-[780px] text-xs">
              <thead>
                <tr className="bg-[#0B1F4D] text-white">
                  <th className="px-3 py-2.5 text-left font-bold sticky left-0 bg-[#0B1F4D]">Time</th>
                  {(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const).map((col) => (
                    <th key={col} className={`px-2.5 py-2.5 text-left font-bold uppercase ${activeColKey === col ? 'bg-[#1266F1]' : ''}`}>
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {NOTION_WEEKLY_TIME_BLOCK.map((row) => (
                  <tr key={row.time} className="border-b border-[var(--border)] last:border-none">
                    <td className="px-3 py-2 font-bold tabular-nums whitespace-nowrap sticky left-0 bg-[var(--surface)] border-r border-[var(--border)]">
                      {row.time}
                    </td>
                    {(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const).map((col) => (
                      <td
                        key={col}
                        className={`px-2.5 py-2 whitespace-nowrap ${
                          activeColKey === col ? 'bg-[#1266F1]/8 font-semibold' : ''
                        }`}
                      >
                        {row[col]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      )}

      {/* DREAMS, 5-YR MILLIONAIRE PLAN & SEM 4 EXAMS */}
      {tab === 'roadmap' && (
        <div className="space-y-4">
          <Card>
            <h3 className="text-base font-bold flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-[#1266F1]" /> My Life Dreams
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {NOTION_LIFE_DREAMS.map((d) => (
                <div key={d} className="p-2.5 rounded-xl bg-[var(--surface-muted)]/60 text-sm font-medium">
                  {d}
                </div>
              ))}
            </div>
          </Card>

          <Card className="overflow-x-auto">
            <h3 className="text-base font-bold mb-1">💰 Millionaire: 5 Saal ka Plan</h3>
            <p className="text-xs text-[var(--text-muted)] mb-3">
              Why: freedom, security, doosron ki help, apni sharton par life. Save 20% of every earning!
            </p>
            <table className="w-full min-w-[520px] text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] text-left text-[var(--text-muted)]">
                  <th className="py-2 pr-3">Saal (Age)</th>
                  <th className="py-2 pr-3">Target / Month</th>
                  <th className="py-2">Focus</th>
                </tr>
              </thead>
              <tbody>
                {NOTION_MILLIONAIRE_PLAN.map((row) => (
                  <tr key={row.yearAge} className="border-b border-[var(--border)] last:border-none">
                    <td className="py-2.5 pr-3 font-bold whitespace-nowrap">{row.yearAge}</td>
                    <td className="py-2.5 pr-3 font-bold text-emerald-600 dark:text-emerald-400 tabular-nums whitespace-nowrap">{row.monthlyTarget}</td>
                    <td className="py-2.5 text-[var(--text-muted)]">{row.focus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {([
              { title: '🗓️ 1 Year Goals', list: NOTION_HORIZON_GOALS.year, tone: 'green' as const },
              { title: '🏆 3 Month Goals', list: NOTION_HORIZON_GOALS.quarter, tone: 'yellow' as const },
              { title: '🏅 Month Goals', list: NOTION_HORIZON_GOALS.month, tone: 'blue' as const },
              { title: '🎖️ Week Goals', list: NOTION_HORIZON_GOALS.week, tone: 'purple' as const }
            ]).map((sec) => (
              <Card key={sec.title} className="space-y-2">
                <Badge tone={sec.tone}>{sec.title}</Badge>
                <ul className="space-y-1.5 text-sm pt-1">
                  {sec.list.map((g) => (
                    <li key={g} className="flex items-start gap-2">
                      <span className="text-[#1266F1] mt-0.5">•</span>
                      <span>{g}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>

          <Card className="space-y-3">
            <h3 className="text-base font-bold">📝 Sem 4 Exam Routine (May 2027)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {NOTION_SEM4_EXAMS.map((ex) => (
                <div key={ex.code} className="p-3 rounded-xl bg-[var(--surface-muted)]/60 flex items-center justify-between gap-2">
                  <div>
                    <Badge tone="red">{ex.code}</Badge>
                    <p className="text-sm font-bold mt-1">{ex.paper}</p>
                    <p className="text-[11px] text-[var(--text-muted)]">{ex.time}</p>
                  </div>
                  <span className="text-xs font-bold tabular-nums shrink-0">{formatDate(ex.date, { day: 'numeric', month: 'short' })}</span>
                </div>
              ))}
            </div>
            <div className="pt-2 border-t border-[var(--border)]">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2">📚 Revision Plan (Jan–May 2027)</h4>
              <div className="space-y-1.5">
                {NOTION_REVISION_PLAN.map((rp) => {
                  const done = Boolean(revChecks[rp.id]);
                  return (
                    <button
                      key={rp.id}
                      onClick={() => {
                        const next = { ...revChecks, [rp.id]: !done };
                        setRevChecks(next);
                        localStorage.setItem('life_os_sem4_rev_plan', JSON.stringify(next));
                      }}
                      className="w-full flex items-start gap-2 text-left text-xs p-2 rounded-xl hover:bg-[var(--surface-muted)]/60 cursor-pointer"
                    >
                      {done ? <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> : <Circle className="w-4 h-4 text-[var(--text-muted)] shrink-0" />}
                      <span className={done ? 'line-through opacity-60' : ''}>
                        <strong>{rp.period}:</strong> {rp.task}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* PROBLEM SOLVING SYSTEM */}
      {tab === 'problems' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-base font-bold flex items-center gap-2">
              <Wrench className="w-4 h-4 text-violet-500" /> Problem Solving System
            </h3>
            <Button size="sm" onClick={() => { setProbForm({ date: todayISO(), resolved: false }); setProbModal(true); }}>
              <Plus className="w-4 h-4" /> Log Problem
            </Button>
          </div>
          {problems.length === 0 ? (
            <Card className="p-8 text-center text-sm text-[var(--text-muted)]">
              No active problems logged. Whenever you feel stuck, break it into: <strong>What → Why → How to Solve</strong>.
            </Card>
          ) : (
            <div className="space-y-3">
              {[...problems].sort((a, b) => b.date.localeCompare(a.date)).map((p) => (
                <Card key={p.id} className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex gap-2 items-center">
                      <Badge tone={p.resolved ? 'green' : 'purple'}>{p.resolved ? 'Solved' : 'Active'}</Badge>
                      <span className="text-xs text-[var(--text-muted)]">{formatDate(p.date)}</span>
                    </div>
                    <div className="flex gap-1.5">
                      <Button size="sm" variant="secondary" onClick={() => db.problems.update(p.id, { resolved: !p.resolved })}>
                        {p.resolved ? 'Reopen' : 'Mark Solved'}
                      </Button>
                      <button onClick={() => db.problems.delete(p.id)} className="p-1.5 text-[var(--text-muted)] hover:text-rose-500 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-rose-500/8"><strong className="block mb-0.5 text-rose-700 dark:text-rose-300">WHAT IS THE PROBLEM?</strong>{p.problem}</div>
                    <div className="p-2.5 rounded-xl bg-amber-500/8"><strong className="block mb-0.5 text-amber-800 dark:text-amber-300">WHY IT HAPPENED?</strong>{p.whyHappened || '—'}</div>
                    <div className="p-2.5 rounded-xl bg-emerald-500/8"><strong className="block mb-0.5 text-emerald-700 dark:text-emerald-300">HOW TO SOLVE IT?</strong>{p.solution || '—'}</div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Add Habit Modal */}
      <Modal open={habitModal} onClose={() => setHabitModal(false)} title="Add Weekly Habit">
        <form className="space-y-3" onSubmit={async (e) => {
          e.preventDefault();
          if (!newHabitName.trim()) return;
          await db.habits.add({
            id: uid('hab'),
            name: newHabitName.trim(),
            weekKey,
            target: Math.min(7, Math.max(1, newHabitTarget)),
            days: { Mon: false, Tue: false, Wed: false, Thu: false, Fri: false, Sat: false, Sun: false },
            order: habits.length
          });
          setNewHabitName('');
          setHabitModal(false);
          showToast('Habit added');
        }}>
          <div><label className="input-label">Habit Name</label><input className="input-field" placeholder="e.g., 📖 Read 20 min" value={newHabitName} onChange={(e) => setNewHabitName(e.target.value)} required autoFocus /></div>
          <div><label className="input-label">Weekly Target (days/week)</label><input type="number" min={1} max={7} className="input-field" value={newHabitTarget} onChange={(e) => setNewHabitTarget(Number(e.target.value))} /></div>
          <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setHabitModal(false)}>Cancel</Button><Button type="submit">Save Habit</Button></div>
        </form>
      </Modal>

      {/* Problem Modal */}
      <Modal open={probModal} onClose={() => setProbModal(false)} title="Problem Solving Entry">
        <form className="space-y-3" onSubmit={async (e) => {
          e.preventDefault();
          if (!probForm.problem?.trim()) return;
          await db.problems.add({
            id: uid('prob'),
            date: probForm.date || todayISO(),
            problem: probForm.problem.trim(),
            whyHappened: probForm.whyHappened || '',
            solution: probForm.solution || '',
            resolved: false
          });
          setProbModal(false);
          showToast('Logged in Problem Solver');
        }}>
          <div><label className="input-label">What is the problem?</label><textarea className="input-field" value={probForm.problem || ''} onChange={(e) => setProbForm({ ...probForm, problem: e.target.value })} required autoFocus /></div>
          <div><label className="input-label">Why it happened?</label><textarea className="input-field" value={probForm.whyHappened || ''} onChange={(e) => setProbForm({ ...probForm, whyHappened: e.target.value })} /></div>
          <div><label className="input-label">How can you solve it?</label><textarea className="input-field" value={probForm.solution || ''} onChange={(e) => setProbForm({ ...probForm, solution: e.target.value })} /></div>
          <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setProbModal(false)}>Cancel</Button><Button type="submit">Save</Button></div>
        </form>
      </Modal>
    </div>
  );
}
