import React, { useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import {
  Plus,
  Dumbbell,
  Shield,
  Activity,
  Moon,
  Trash2,
  Edit3,
  Trophy,
  Play,
  Upload,
  Search,
  Info,
  Flame,
  HeartPulse
} from 'lucide-react';
import { db } from '../../db/database';
import { OPENGYM_EXERCISES, type OpenGymExercise } from '../../data/openGymExercises';
import { OPENGYM_PLANS, type RoutineDay } from '../../data/openGymRoutines';
import { MuscleBodyMap } from '../../components/fitness/MuscleBodyMap';
import { LiveWorkoutPlayer } from '../../components/fitness/LiveWorkoutPlayer';
import { parseWorkoutCSV } from '../../utils/fitnessCsvImport';
import { formatDate, formatDuration, offsetDateISO, todayISO, uid } from '../../utils/format';
import { Badge, Button, Card, EmptyState, Modal, SectionHeader, StatCard, Tabs } from '../../components/ui';
import { useToast } from '../../components/ui/Toast';
import type {
  BodyMetric,
  ExerciseLibraryItem,
  FitnessGoal,
  NutritionSleepLog,
  SelfDefenceLog,
  WorkoutExerciseEntry,
  WorkoutLog
} from '../../types';

type FitTab = 'routines' | 'workouts' | 'muscles' | 'exercises' | 'selfdefence' | 'body' | 'nutrition';

/** Map openGym target muscle names to MuscleBodyMap SVG keys */
function normalizeMuscleKey(raw: string): string {
  const s = (raw || '').toLowerCase();
  if (s.includes('pector') || s.includes('chest')) return 'chest';
  if (s.includes('delt') || s.includes('shoulder')) return 'deltoids';
  if (s.includes('bicep')) return 'biceps';
  if (s.includes('tricep')) return 'triceps';
  if (s.includes('forearm') || s.includes('wrist')) return 'forearm';
  if (s.includes('abs') || s.includes('abdom') || s.includes('core')) return 'abs';
  if (s.includes('obliq')) return 'obliques';
  if (s.includes('serratus')) return 'serratus';
  if (s.includes('quad')) return 'quadriceps';
  if (s.includes('hamstr')) return 'hamstring';
  if (s.includes('glute')) return 'gluteal';
  if (s.includes('calv') || s.includes('gastro')) return 'calves';
  if (s.includes('lat') || s.includes('upper back') || s.includes('rhomboid')) return 'upper-back';
  if (s.includes('trap')) return 'trapezius';
  if (s.includes('lower back') || s.includes('spine') || s.includes('erector')) return 'lower-back';
  if (s.includes('hip')) return 'hip-flexors';
  if (s.includes('adduct')) return 'adductors';
  return 'chest';
}

function guessMuscleFromExerciseName(name: string): string {
  const n = name.toLowerCase();
  if (n.includes('bench') || n.includes('push-up') || n.includes('push up') || n.includes('chest') || n.includes('fly') || n.includes('dip')) return 'chest';
  if (n.includes('pull-up') || n.includes('pull up') || n.includes('pulldown') || n.includes('chin-up') || n.includes('lat') || n.includes('row') || n.includes('face pull')) return 'upper-back';
  if (n.includes('deadlift') || n.includes('rdl') || n.includes('romanian') || n.includes('hyperextension')) return 'hamstring';
  if (n.includes('squat') || n.includes('leg press') || n.includes('lunge') || n.includes('leg extension')) return 'quadriceps';
  if (n.includes('hip thrust') || n.includes('glute') || n.includes('bridge')) return 'gluteal';
  if (n.includes('calf')) return 'calves';
  if (n.includes('curl')) return 'biceps';
  if (n.includes('tricep') || n.includes('skull') || n.includes('pushdown')) return 'triceps';
  if (n.includes('overhead') || n.includes('shoulder') || n.includes('lateral') || n.includes('press')) return 'deltoids';
  if (n.includes('plank') || n.includes('crunch') || n.includes('sit-up') || n.includes('leg raise') || n.includes('knee raise') || n.includes('ab')) return 'abs';
  return 'chest';
}

export function FitnessPage() {
  const { showToast } = useToast();
  const csvRef = useRef<HTMLInputElement>(null);

  const workouts = useLiveQuery(() => db.workouts.toArray(), []) ?? [];
  const exercises = useLiveQuery(() => db.exercises.toArray(), []) ?? [];
  const defenceLogs = useLiveQuery(() => db.selfDefenceLogs.toArray(), []) ?? [];
  const bodyMetrics = useLiveQuery(() => db.bodyMetrics.toArray(), []) ?? [];
  const nutritionLogs = useLiveQuery(() => db.nutritionSleep.toArray(), []) ?? [];
  const fitGoals = useLiveQuery(() => db.fitnessGoals.toArray(), []) ?? [];

  const [tab, setTab] = useState<FitTab>('routines');
  const [liveRoutine, setLiveRoutine] = useState<RoutineDay | null>(null);
  const [selectedMuscle, setSelectedMuscle] = useState<string | null>(null);
  const [catalogueQuery, setCatalogueQuery] = useState('');
  const [inspectEx, setInspectEx] = useState<OpenGymExercise | null>(null);

  const [wModal, setWModal] = useState(false);
  const [wForm, setWForm] = useState<Partial<WorkoutLog>>({ exercises: [] });
  const [exRow, setExRow] = useState<WorkoutExerciseEntry>({ exerciseName: '', sets: 3, reps: '12', weightKg: 0 });
  const [eModal, setEModal] = useState(false);
  const [eForm, setEForm] = useState<Partial<ExerciseLibraryItem>>({});
  const [sdModal, setSdModal] = useState(false);
  const [sdForm, setSdForm] = useState<Partial<SelfDefenceLog>>({});
  const [bmModal, setBmModal] = useState(false);
  const [bmForm, setBmForm] = useState<Partial<BodyMetric>>({});
  const [nsModal, setNsModal] = useState(false);
  const [nsForm, setNsForm] = useState<Partial<NutritionSleepLog>>({});
  const [fgModal, setFgModal] = useState(false);
  const [fgForm, setFgForm] = useState<Partial<FitnessGoal>>({});

  const exNameMap = useMemo(
    () => Object.fromEntries(OPENGYM_EXERCISES.map((e) => [e.id, e])),
    []
  );

  // Live 7-day muscle heat map from real Dexie workouts
  const muscleSets7d = useMemo(() => {
    const cutoff = offsetDateISO(-7);
    const counts: Record<string, number> = {};
    const add = (key: string, n: number) => {
      const k = key.toLowerCase();
      counts[k] = (counts[k] || 0) + n;
    };
    workouts
      .filter((w) => w.date >= cutoff)
      .forEach((w) => {
        w.exercises.forEach((row) => {
          const match = OPENGYM_EXERCISES.find(
            (e) => e.name.toLowerCase() === row.exerciseName.toLowerCase()
          );
          if (match) {
            add(normalizeMuscleKey(match.target), row.sets);
            (match.secondaryMuscles || []).forEach((sm) => {
              add(normalizeMuscleKey(sm), Math.max(1, Math.round(row.sets * 0.5)));
            });
          } else {
            add(guessMuscleFromExerciseName(row.exerciseName), row.sets);
          }
        });
      });
    return counts;
  }, [workouts]);

  // Automatic PR & Estimated 1RM (Epley) leaderboard
  const prs = useMemo(() => {
    const best = new Map<string, { name: string; weight: number; reps: string; e1rm: number; date: string }>();
    workouts.forEach((w) => {
      w.exercises.forEach((ex) => {
        if (!ex.weightKg || ex.weightKg <= 0) return;
        const repNum = parseFloat(ex.reps) || 1;
        const e1rm = repNum === 1 ? Math.round(ex.weightKg) : Math.round(ex.weightKg * (1 + repNum / 30));
        const key = ex.exerciseName.toLowerCase();
        const prev = best.get(key);
        if (!prev || e1rm > prev.e1rm) {
          best.set(key, { name: ex.exerciseName, weight: ex.weightKg, reps: ex.reps, e1rm, date: w.date });
        }
      });
    });
    return Array.from(best.values()).sort((a, b) => b.e1rm - a.e1rm).slice(0, 12);
  }, [workouts]);

  const filteredCatalogue = useMemo(() => {
    const q = catalogueQuery.trim().toLowerCase();
    return OPENGYM_EXERCISES.filter((e) =>
      !q ? true : `${e.name} ${e.target} ${e.equipment} ${e.bodyPart}`.toLowerCase().includes(q)
    );
  }, [catalogueQuery]);

  const latestWeight = useMemo(() => {
    const sorted = [...bodyMetrics].filter((b) => b.weightKg).sort((a, b) => b.date.localeCompare(a.date));
    return sorted[0]?.weightKg;
  }, [bodyMetrics]);

  const weightSeries = useMemo(
    () =>
      [...bodyMetrics]
        .filter((b) => b.weightKg)
        .sort((a, b) => a.date.localeCompare(b.date))
        .map((b) => ({ date: formatDate(b.date, { day: 'numeric', month: 'short' }), weight: b.weightKg })),
    [bodyMetrics]
  );

  const avgSleep = useMemo(() => {
    const list = nutritionLogs.filter((n) => n.sleepHours);
    if (!list.length) return '—';
    return `${(list.reduce((s, n) => s + (n.sleepHours || 0), 0) / list.length).toFixed(1)}h`;
  }, [nutritionLogs]);

  const handleCSVImport = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = parseWorkoutCSV(text);
      await db.workouts.bulkAdd(parsed);
      showToast(`Imported ${parsed.length} workouts from CSV!`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to import CSV', 'error');
    }
  };

  const addCatalogueToLibrary = async (ex: OpenGymExercise) => {
    const mapGroup = (bp: string): ExerciseLibraryItem['muscleGroup'] => {
      const s = bp.toLowerCase();
      if (s.includes('chest')) return 'Chest';
      if (s.includes('back')) return 'Back';
      if (s.includes('leg')) return 'Legs';
      if (s.includes('shoulder')) return 'Shoulders';
      if (s.includes('arm')) return 'Arms';
      if (s.includes('waist')) return 'Core';
      if (s.includes('cardio')) return 'Cardio';
      return 'Self-Defence';
    };
    await db.exercises.add({
      id: uid('e'),
      name: ex.name.replace(/\b\w/g, (c) => c.toUpperCase()),
      muscleGroup: mapGroup(ex.bodyPart),
      equipment: ex.equipment,
      notes: ex.description
    });
    showToast(`Added "${ex.name}" to your library`);
  };

  return (
    <div>
      <SectionHeader
        title="Health, Fitness & openGym"
        subtitle="Integrated openGym routines, live workout player, MIT MuscleMap & self-defence"
        action={
          <>
            <input
              ref={csvRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleCSVImport(f);
                e.target.value = '';
              }}
            />
            <Button size="sm" variant="outline" onClick={() => csvRef.current?.click()} title="Import Strong / Hevy / FitNotes CSV">
              <Upload className="w-3.5 h-3.5" /> CSV Import
            </Button>
            <Button size="sm" onClick={() => setLiveRoutine({ key: 'quick', name: 'Freestyle Session', exercises: OPENGYM_PLANS[0].days[0].exercises })}>
              <Play className="w-3.5 h-3.5" /> Quick Workout
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <StatCard label="Workouts Logged" value={workouts.length} sub={`${prs.length} tracked PRs`} icon={Dumbbell} accent="blue" />
        <StatCard label="Self-Defence Sessions" value={defenceLogs.length} icon={Shield} accent="amber" />
        <StatCard label="Latest Weight" value={latestWeight ? `${latestWeight} kg` : '—'} icon={Activity} accent="green" />
        <StatCard label="Avg Sleep" value={avgSleep} icon={Moon} accent="purple" />
      </div>

      <Tabs
        active={tab}
        onChange={setTab}
        items={[
          { id: 'routines', label: 'openGym Routines', count: OPENGYM_PLANS.length },
          { id: 'muscles', label: 'Muscle Map & PRs' },
          { id: 'workouts', label: 'Workout History', count: workouts.length },
          { id: 'exercises', label: 'Exercise Catalogue', count: OPENGYM_EXERCISES.length + exercises.length },
          { id: 'selfdefence', label: 'Self-Defence', count: defenceLogs.length },
          { id: 'body', label: 'Weight & Body', count: bodyMetrics.length },
          { id: 'nutrition', label: 'Nutrition & Sleep', count: nutritionLogs.length }
        ]}
      />

      {/* OPENGYM STARTER ROUTINES */}
      {tab === 'routines' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {OPENGYM_PLANS.map((plan) => (
              <Card key={plan.id} className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap gap-1.5 mb-1.5">
                      <Badge tone={plan.goal === 'strength' ? 'red' : plan.goal === 'muscle' ? 'blue' : 'green'}>
                        {plan.goal}
                      </Badge>
                      <Badge tone="slate">{plan.level}</Badge>
                      <Badge tone="cyan">~{plan.durationMins} min</Badge>
                    </div>
                    <h3 className="text-base font-bold">{plan.title}</h3>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">{plan.description}</p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  {plan.days.map((day) => (
                    <div key={day.key} className="p-2.5 rounded-xl bg-[var(--surface-muted)]/60 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[var(--text)]">{day.name}</p>
                        <p className="text-[11px] text-[var(--text-muted)] truncate">
                          {day.exercises.length} exercises • {day.exercises.map((e) => exNameMap[e.exerciseId]?.name || e.exerciseId).slice(0, 2).join(', ')}...
                        </p>
                      </div>
                      <Button size="sm" onClick={() => setLiveRoutine(day)} className="shrink-0 !py-1.5 !px-3">
                        <Play className="w-3 h-3" /> Start
                      </Button>
                    </div>
                  ))}
                </div>

                <p className="text-[11px] text-[var(--text-muted)] pt-1 border-t border-[var(--border)] flex justify-between">
                  <span>Schedule: {plan.schedule}</span>
                  <span>openGym CC-BY-4.0</span>
                </p>
              </Card>
            ))}
          </div>

          <Card className="p-3.5 text-xs text-[var(--text-muted)] flex items-start gap-2.5">
            <HeartPulse className="w-4 h-4 text-[#1266F1] shrink-0 mt-0.5" />
            <span>
              Powered by <strong className="text-[var(--text)]">DuarteSantos8/openGym</strong> starter routines (CC-BY-4.0) &amp; exercise catalogue, and <strong className="text-[var(--text)]">melihcolpan/MuscleMap</strong> (MIT) SVG body geometry — running 100% offline inside your Life OS.
            </span>
          </Card>
        </div>
      )}

      {/* MUSCLE MAP & PRs */}
      {tab === 'muscles' && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          <Card className="lg:col-span-3">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="text-base font-bold">Interactive Muscle Recovery Map</h3>
                <p className="text-xs text-[var(--text-muted)]">Live heat map computed from sets trained in the last 7 days</p>
              </div>
              <Badge tone="blue"><Flame className="w-3 h-3" /> 7-Day Load</Badge>
            </div>
            <MuscleBodyMap
              muscleSets={muscleSets7d}
              selectedMuscle={selectedMuscle}
              onSelectMuscle={setSelectedMuscle}
            />
          </Card>

          <Card className="lg:col-span-2 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold">Personal Records (Est. 1RM)</h3>
                <p className="text-xs text-[var(--text-muted)]">Auto-detected via Epley formula</p>
              </div>
              <Trophy className="w-4 h-4 text-amber-500" />
            </div>
            {prs.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)] py-10 text-center">
                Log weighted sets using the Live Workout Player or manual log to track your PRs automatically.
              </p>
            ) : (
              <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                {prs.map((pr, i) => (
                  <div key={pr.name} className="p-2.5 rounded-xl bg-[var(--surface-muted)]/60 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate">
                        <span className="text-[var(--text-muted)] mr-1.5">#{i + 1}</span>
                        {pr.name}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)]">{pr.weight} kg × {pr.reps} • {formatDate(pr.date, { day: 'numeric', month: 'short' })}</p>
                    </div>
                    <Badge tone="blue">~{pr.e1rm} kg</Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* WORKOUT HISTORY */}
      {tab === 'workouts' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center flex-wrap gap-2">
            <h3 className="text-base font-bold">Workout Logs</h3>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => { setFgForm({ targetDate: offsetDateISO(90), achieved: false }); setFgModal(true); }}>+ Fitness Goal</Button>
              <Button size="sm" onClick={() => { setWForm({ title: '', date: todayISO(), durationMinutes: 45, type: 'Strength', intensity: 'Moderate', exercises: [] }); setWModal(true); }}><Plus className="w-4 h-4" /> Manual Log</Button>
            </div>
          </div>

          {fitGoals.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {fitGoals.map((fg) => (
                <Card key={fg.id} className="p-3.5 flex items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <Trophy className="w-3.5 h-3.5 text-amber-500" />
                      <span className="text-sm font-bold">{fg.title}</span>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">{fg.currentValue} → <strong>{fg.targetValue}</strong></p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => db.fitnessGoals.update(fg.id, { achieved: !fg.achieved })} className="cursor-pointer">
                      <Badge tone={fg.achieved ? 'green' : 'blue'}>{fg.achieved ? 'Achieved' : 'Active'}</Badge>
                    </button>
                    <button onClick={() => db.fitnessGoals.delete(fg.id)} className="p-1.5 text-[var(--text-muted)] hover:text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {workouts.length === 0 ? (
            <EmptyState icon={Dumbbell} title="No workouts logged" description="Start an openGym routine or record a manual workout." />
          ) : (
            <div className="space-y-3">
              {[...workouts].sort((a, b) => b.date.localeCompare(a.date)).map((w) => (
                <Card key={w.id} className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap gap-1.5 mb-1">
                        <Badge tone="blue">{w.type}</Badge>
                        <Badge tone={w.intensity === 'High' ? 'red' : w.intensity === 'Moderate' ? 'yellow' : 'green'}>{w.intensity}</Badge>
                        <span className="text-xs text-[var(--text-muted)]">{formatDate(w.date)} • {formatDuration(w.durationMinutes)}</span>
                      </div>
                      <h4 className="text-base font-bold">{w.title}</h4>
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => { setWForm({ ...w }); setWModal(true); }} className="p-1.5 rounded-lg hover:bg-[var(--surface-muted)] text-[var(--text-muted)] cursor-pointer"><Edit3 className="w-3.5 h-3.5" /></button>
                      <button onClick={() => db.workouts.delete(w.id)} className="p-1.5 rounded-lg hover:bg-rose-500/10 text-[var(--text-muted)] hover:text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                  {w.exercises.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {w.exercises.map((ex, i) => (
                        <div key={i} className="px-3 py-1.5 rounded-xl bg-[var(--surface-muted)]/60 flex justify-between text-xs">
                          <span className="font-medium truncate pr-2">{ex.exerciseName}</span>
                          <span className="tabular-nums font-bold shrink-0">{ex.sets}×{ex.reps}{ex.weightKg > 0 ? ` @${ex.weightKg}kg` : ''}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {w.notes && <p className="text-xs text-[var(--text-muted)]">{w.notes}</p>}
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* EXERCISE CATALOGUE & PERSONAL LIBRARY */}
      {tab === 'exercises' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-2 justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                className="input-field pl-10"
                placeholder="Search openGym catalogue (muscle, equipment, name)..."
                value={catalogueQuery}
                onChange={(e) => setCatalogueQuery(e.target.value)}
              />
            </div>
            <Button size="sm" onClick={() => { setEForm({ muscleGroup: 'Chest', equipment: 'Bodyweight' }); setEModal(true); }}>
              <Plus className="w-4 h-4" /> Custom Exercise
            </Button>
          </div>

          {exercises.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2">My Saved Library ({exercises.length})</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {exercises.map((ex) => (
                  <Card key={ex.id} className="p-3.5 flex items-start justify-between gap-2">
                    <div>
                      <Badge tone="blue">{ex.muscleGroup}</Badge>
                      <p className="text-sm font-bold mt-1">{ex.name}</p>
                      <p className="text-xs text-[var(--text-muted)]">{ex.equipment}</p>
                    </div>
                    <button onClick={() => db.exercises.delete(ex.id)} className="p-1.5 text-[var(--text-muted)] hover:text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                  </Card>
                ))}
              </div>
            </div>
          )}

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2">
              openGym Built-in Catalogue ({filteredCatalogue.length})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredCatalogue.map((ex) => (
                <Card key={ex.id} className="p-3.5 flex flex-col justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap gap-1 mb-1">
                      <Badge tone="cyan" className="capitalize">{ex.target}</Badge>
                      <Badge tone="slate" className="capitalize">{ex.equipment}</Badge>
                    </div>
                    <p className="text-sm font-bold capitalize">{ex.name}</p>
                    {ex.description && <p className="text-xs text-[var(--text-muted)] mt-1 line-clamp-2">{ex.description}</p>}
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[var(--border)]">
                    <button onClick={() => setInspectEx(ex)} className="text-xs font-semibold text-[#1266F1] dark:text-[#38A1FF] inline-flex items-center gap-1 cursor-pointer">
                      <Info className="w-3.5 h-3.5" /> Form Guide
                    </button>
                    <Button size="sm" variant="secondary" onClick={() => addCatalogueToLibrary(ex)}>+ Save</Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'selfdefence' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <Button size="sm" onClick={() => { setSdForm({ date: todayISO(), discipline: 'Boxing & Footwork', durationMinutes: 30 }); setSdModal(true); }}><Plus className="w-4 h-4" /> Log Session</Button>
          </div>
          {defenceLogs.length === 0 ? (
            <EmptyState icon={Shield} title="No self-defence sessions yet" description="Track boxing, footwork, grappling & situational drills." />
          ) : (
            [...defenceLogs].sort((a, b) => b.date.localeCompare(a.date)).map((sd) => (
              <Card key={sd.id} className="p-4 flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap gap-1.5 mb-1">
                    <Badge tone="yellow">{sd.discipline}</Badge>
                    <span className="text-xs text-[var(--text-muted)]">{formatDate(sd.date)} • {formatDuration(sd.durationMinutes)}</span>
                  </div>
                  <h4 className="text-sm font-bold">{sd.technique}</h4>
                  {sd.drillsCompleted && <p className="text-xs text-[var(--text-muted)] mt-0.5">Drills: {sd.drillsCompleted}</p>}
                  {sd.notes && <p className="text-xs text-[var(--text-muted)] mt-0.5">{sd.notes}</p>}
                </div>
                <button onClick={() => db.selfDefenceLogs.delete(sd.id)} className="p-1.5 text-[var(--text-muted)] hover:text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
              </Card>
            ))
          )}
        </div>
      )}

      {tab === 'body' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button size="sm" onClick={() => { setBmForm({ date: todayISO() }); setBmModal(true); }}><Plus className="w-4 h-4" /> Log Metrics</Button>
          </div>
          {weightSeries.length > 1 && (
            <Card>
              <h3 className="text-base font-bold mb-3">Body Weight Trend (kg)</h3>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={weightSeries} margin={{ top: 4, right: 12, left: -24, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" vertical={false} />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                    <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: '12px', background: '#0B1F4D', color: '#fff', border: 'none', fontSize: '12px' }} />
                    <Line type="monotone" dataKey="weight" stroke="#1266F1" strokeWidth={3} dot={{ r: 4, fill: '#38A1FF' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>
          )}
          <div className="space-y-2">
            {[...bodyMetrics].sort((a, b) => b.date.localeCompare(a.date)).map((b) => (
              <Card key={b.id} className="p-3.5 flex items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <span className="font-bold text-[var(--text)]">{formatDate(b.date)}</span>
                  {b.weightKg && <Badge tone="blue">{b.weightKg} kg</Badge>}
                  {b.chestCm && <span>Chest: {b.chestCm}cm</span>}
                  {b.waistCm && <span>Waist: {b.waistCm}cm</span>}
                  {b.armCm && <span>Arm: {b.armCm}cm</span>}
                </div>
                <button onClick={() => db.bodyMetrics.delete(b.id)} className="p-1.5 text-[var(--text-muted)] hover:text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === 'nutrition' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <Button size="sm" onClick={() => { setNsForm({ date: todayISO(), sleepHours: 7.5, sleepQuality: 4, waterLiters: 3 }); setNsModal(true); }}><Plus className="w-4 h-4" /> Log Day</Button>
          </div>
          {[...nutritionLogs].sort((a, b) => b.date.localeCompare(a.date)).map((ns) => (
            <Card key={ns.id} className="p-4 flex items-start justify-between gap-3">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold">{formatDate(ns.date)}</span>
                  {ns.calories && <Badge tone="blue">{ns.calories} kcal</Badge>}
                  {ns.proteinG && <Badge tone="green">{ns.proteinG}g protein</Badge>}
                  {ns.waterLiters && <Badge tone="cyan">{ns.waterLiters}L water</Badge>}
                  {ns.sleepHours && <Badge tone="purple">{ns.sleepHours}h sleep</Badge>}
                </div>
                {ns.mealsNotes && <p className="text-xs text-[var(--text-muted)]">{ns.mealsNotes}</p>}
              </div>
              <button onClick={() => db.nutritionSleep.delete(ns.id)} className="p-1.5 text-[var(--text-muted)] hover:text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
            </Card>
          ))}
        </div>
      )}

      {/* LIVE WORKOUT PLAYER (openGym style) */}
      <LiveWorkoutPlayer
        open={Boolean(liveRoutine)}
        routine={liveRoutine}
        onClose={() => setLiveRoutine(null)}
        onSaved={() => setTab('workouts')}
      />

      {/* Exercise Form Guide Modal */}
      <Modal
        open={Boolean(inspectEx)}
        onClose={() => setInspectEx(null)}
        title={inspectEx ? inspectEx.name.replace(/\b\w/g, (c) => c.toUpperCase()) : ''}
        subtitle={inspectEx ? `${inspectEx.target} • ${inspectEx.equipment}` : ''}
      >
        {inspectEx && (
          <div className="space-y-3">
            {inspectEx.description && <p className="text-xs text-[var(--text-muted)]">{inspectEx.description}</p>}
            {inspectEx.secondaryMuscles?.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                <span className="text-xs font-semibold">Secondary:</span>
                {inspectEx.secondaryMuscles.map((sm) => (
                  <Badge key={sm} tone="slate" className="capitalize">{sm}</Badge>
                ))}
              </div>
            )}
            <ol className="list-decimal list-inside space-y-1.5 text-sm leading-relaxed">
              {inspectEx.instructions.map((step, i) => <li key={i}>{step}</li>)}
            </ol>
          </div>
        )}
      </Modal>

      {/* EXISTING MODALS */}
      <Modal open={wModal} onClose={() => setWModal(false)} title={wForm.id ? 'Edit Workout' : 'Log Workout'}>
        <form className="space-y-3" onSubmit={async (e) => {
          e.preventDefault();
          if (!wForm.title?.trim()) return;
          if (wForm.id) await db.workouts.update(wForm.id, wForm);
          else await db.workouts.add({ id: uid('w'), title: wForm.title.trim(), date: wForm.date || todayISO(), durationMinutes: Number(wForm.durationMinutes || 45), type: (wForm.type || 'Strength') as WorkoutLog['type'], intensity: (wForm.intensity || 'Moderate') as WorkoutLog['intensity'], exercises: wForm.exercises || [], notes: wForm.notes });
          setWModal(false); showToast('Workout saved');
        }}>
          <div><label className="input-label">Workout Title</label><input className="input-field" value={wForm.title || ''} onChange={(e) => setWForm({ ...wForm, title: e.target.value })} required /></div>
          <div className="grid grid-cols-3 gap-2">
            <div><label className="input-label">Date</label><input type="date" className="input-field" value={wForm.date || todayISO()} onChange={(e) => setWForm({ ...wForm, date: e.target.value })} /></div>
            <div><label className="input-label">Mins</label><input type="number" className="input-field" value={wForm.durationMinutes || 45} onChange={(e) => setWForm({ ...wForm, durationMinutes: Number(e.target.value) })} /></div>
            <div><label className="input-label">Intensity</label><select className="input-field" value={wForm.intensity || 'Moderate'} onChange={(e) => setWForm({ ...wForm, intensity: e.target.value as WorkoutLog['intensity'] })}><option>Low</option><option>Moderate</option><option>High</option></select></div>
          </div>
          <div className="p-3 rounded-2xl bg-[var(--surface-muted)]/60 space-y-2">
            <label className="input-label">Add Exercise Set</label>
            <div className="grid grid-cols-4 gap-1.5">
              <input className="input-field col-span-2 !py-1.5 !text-xs" placeholder="Exercise" list="ex-lib" value={exRow.exerciseName} onChange={(e) => setExRow({ ...exRow, exerciseName: e.target.value })} />
              <datalist id="ex-lib">
                {exercises.map((ex) => <option key={ex.id} value={ex.name} />)}
                {OPENGYM_EXERCISES.map((ex) => <option key={ex.id} value={ex.name} />)}
              </datalist>
              <input type="number" className="input-field !py-1.5 !text-xs" placeholder="Sets" value={exRow.sets} onChange={(e) => setExRow({ ...exRow, sets: Number(e.target.value) })} />
              <input className="input-field !py-1.5 !text-xs" placeholder="Reps" value={exRow.reps} onChange={(e) => setExRow({ ...exRow, reps: e.target.value })} />
            </div>
            <div className="flex items-center gap-2">
              <input type="number" className="input-field !py-1.5 !text-xs w-28" placeholder="kg (0 BW)" value={exRow.weightKg} onChange={(e) => setExRow({ ...exRow, weightKg: Number(e.target.value) })} />
              <Button size="sm" variant="secondary" onClick={() => {
                if (!exRow.exerciseName.trim()) return;
                setWForm({ ...wForm, exercises: [...(wForm.exercises || []), { ...exRow }] });
                setExRow({ exerciseName: '', sets: 3, reps: '12', weightKg: 0 });
              }}>+ Add Row</Button>
            </div>
            {(wForm.exercises || []).map((row, idx) => (
              <div key={idx} className="flex justify-between items-center text-xs px-2 py-1 rounded bg-[var(--surface)]">
                <span>{row.exerciseName} — {row.sets}×{row.reps} {row.weightKg > 0 ? `@${row.weightKg}kg` : ''}</span>
                <button type="button" onClick={() => setWForm({ ...wForm, exercises: (wForm.exercises || []).filter((_, i) => i !== idx) })} className="text-rose-500">×</button>
              </div>
            ))}
          </div>
          <div><label className="input-label">Notes</label><textarea className="input-field" value={wForm.notes || ''} onChange={(e) => setWForm({ ...wForm, notes: e.target.value })} /></div>
          <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setWModal(false)}>Cancel</Button><Button type="submit">Save</Button></div>
        </form>
      </Modal>

      <Modal open={eModal} onClose={() => setEModal(false)} title="Add Custom Exercise">
        <form className="space-y-3" onSubmit={async (e) => {
          e.preventDefault();
          if (!eForm.name?.trim()) return;
          await db.exercises.add({ id: uid('e'), name: eForm.name.trim(), muscleGroup: (eForm.muscleGroup || 'Chest') as ExerciseLibraryItem['muscleGroup'], equipment: eForm.equipment || 'Bodyweight' });
          setEModal(false); showToast('Exercise added');
        }}>
          <div><label className="input-label">Exercise Name</label><input className="input-field" value={eForm.name || ''} onChange={(e) => setEForm({ ...eForm, name: e.target.value })} required /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="input-label">Muscle Group</label><select className="input-field" value={eForm.muscleGroup || 'Chest'} onChange={(e) => setEForm({ ...eForm, muscleGroup: e.target.value as ExerciseLibraryItem['muscleGroup'] })}><option>Chest</option><option>Back</option><option>Legs</option><option>Shoulders</option><option>Arms</option><option>Core</option><option>Cardio</option><option>Self-Defence</option></select></div>
            <div><label className="input-label">Equipment</label><input className="input-field" value={eForm.equipment || ''} onChange={(e) => setEForm({ ...eForm, equipment: e.target.value })} /></div>
          </div>
          <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setEModal(false)}>Cancel</Button><Button type="submit">Save</Button></div>
        </form>
      </Modal>

      <Modal open={sdModal} onClose={() => setSdModal(false)} title="Log Self-Defence Session">
        <form className="space-y-3" onSubmit={async (e) => {
          e.preventDefault();
          if (!sdForm.technique?.trim()) return;
          await db.selfDefenceLogs.add({ id: uid('sd'), date: sdForm.date || todayISO(), discipline: sdForm.discipline || 'Boxing', technique: sdForm.technique.trim(), durationMinutes: Number(sdForm.durationMinutes || 30), drillsCompleted: sdForm.drillsCompleted, notes: sdForm.notes });
          setSdModal(false); showToast('Self-defence session logged');
        }}>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="input-label">Discipline</label><input className="input-field" value={sdForm.discipline || ''} onChange={(e) => setSdForm({ ...sdForm, discipline: e.target.value })} /></div>
            <div><label className="input-label">Duration (mins)</label><input type="number" className="input-field" value={sdForm.durationMinutes || 30} onChange={(e) => setSdForm({ ...sdForm, durationMinutes: Number(e.target.value) })} /></div>
          </div>
          <div><label className="input-label">Technique Practiced</label><input className="input-field" value={sdForm.technique || ''} onChange={(e) => setSdForm({ ...sdForm, technique: e.target.value })} required /></div>
          <div><label className="input-label">Drills Completed</label><input className="input-field" value={sdForm.drillsCompleted || ''} onChange={(e) => setSdForm({ ...sdForm, drillsCompleted: e.target.value })} /></div>
          <div><label className="input-label">Date</label><input type="date" className="input-field" value={sdForm.date || todayISO()} onChange={(e) => setSdForm({ ...sdForm, date: e.target.value })} /></div>
          <div><label className="input-label">Notes</label><textarea className="input-field" value={sdForm.notes || ''} onChange={(e) => setSdForm({ ...sdForm, notes: e.target.value })} /></div>
          <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setSdModal(false)}>Cancel</Button><Button type="submit">Save</Button></div>
        </form>
      </Modal>

      <Modal open={bmModal} onClose={() => setBmModal(false)} title="Log Body Measurements">
        <form className="space-y-3" onSubmit={async (e) => {
          e.preventDefault();
          await db.bodyMetrics.add({ id: uid('bm'), date: bmForm.date || todayISO(), weightKg: bmForm.weightKg ? Number(bmForm.weightKg) : undefined, chestCm: bmForm.chestCm ? Number(bmForm.chestCm) : undefined, waistCm: bmForm.waistCm ? Number(bmForm.waistCm) : undefined, armCm: bmForm.armCm ? Number(bmForm.armCm) : undefined });
          setBmModal(false); showToast('Measurements saved');
        }}>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="input-label">Date</label><input type="date" className="input-field" value={bmForm.date || todayISO()} onChange={(e) => setBmForm({ ...bmForm, date: e.target.value })} /></div>
            <div><label className="input-label">Weight (kg)</label><input type="number" step="0.1" className="input-field" value={bmForm.weightKg ?? ''} onChange={(e) => setBmForm({ ...bmForm, weightKg: Number(e.target.value) })} /></div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div><label className="input-label">Chest (cm)</label><input type="number" step="0.1" className="input-field" value={bmForm.chestCm ?? ''} onChange={(e) => setBmForm({ ...bmForm, chestCm: Number(e.target.value) })} /></div>
            <div><label className="input-label">Waist (cm)</label><input type="number" step="0.1" className="input-field" value={bmForm.waistCm ?? ''} onChange={(e) => setBmForm({ ...bmForm, waistCm: Number(e.target.value) })} /></div>
            <div><label className="input-label">Arm (cm)</label><input type="number" step="0.1" className="input-field" value={bmForm.armCm ?? ''} onChange={(e) => setBmForm({ ...bmForm, armCm: Number(e.target.value) })} /></div>
          </div>
          <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setBmModal(false)}>Cancel</Button><Button type="submit">Save</Button></div>
        </form>
      </Modal>

      <Modal open={nsModal} onClose={() => setNsModal(false)} title="Log Nutrition & Sleep">
        <form className="space-y-3" onSubmit={async (e) => {
          e.preventDefault();
          await db.nutritionSleep.add({ id: uid('ns'), date: nsForm.date || todayISO(), calories: nsForm.calories ? Number(nsForm.calories) : undefined, proteinG: nsForm.proteinG ? Number(nsForm.proteinG) : undefined, waterLiters: nsForm.waterLiters ? Number(nsForm.waterLiters) : undefined, sleepHours: nsForm.sleepHours ? Number(nsForm.sleepHours) : undefined, mealsNotes: nsForm.mealsNotes });
          setNsModal(false); showToast('Logged nutrition & sleep');
        }}>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="input-label">Date</label><input type="date" className="input-field" value={nsForm.date || todayISO()} onChange={(e) => setNsForm({ ...nsForm, date: e.target.value })} /></div>
            <div><label className="input-label">Sleep (hrs)</label><input type="number" step="0.5" className="input-field" value={nsForm.sleepHours ?? ''} onChange={(e) => setNsForm({ ...nsForm, sleepHours: Number(e.target.value) })} /></div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div><label className="input-label">Calories</label><input type="number" className="input-field" value={nsForm.calories ?? ''} onChange={(e) => setNsForm({ ...nsForm, calories: Number(e.target.value) })} /></div>
            <div><label className="input-label">Protein (g)</label><input type="number" className="input-field" value={nsForm.proteinG ?? ''} onChange={(e) => setNsForm({ ...nsForm, proteinG: Number(e.target.value) })} /></div>
            <div><label className="input-label">Water (L)</label><input type="number" step="0.1" className="input-field" value={nsForm.waterLiters ?? ''} onChange={(e) => setNsForm({ ...nsForm, waterLiters: Number(e.target.value) })} /></div>
          </div>
          <div><label className="input-label">Meals Notes</label><textarea className="input-field" value={nsForm.mealsNotes || ''} onChange={(e) => setNsForm({ ...nsForm, mealsNotes: e.target.value })} /></div>
          <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setNsModal(false)}>Cancel</Button><Button type="submit">Save</Button></div>
        </form>
      </Modal>

      <Modal open={fgModal} onClose={() => setFgModal(false)} title="Add Fitness Goal">
        <form className="space-y-3" onSubmit={async (e) => {
          e.preventDefault();
          if (!fgForm.title?.trim()) return;
          await db.fitnessGoals.add({ id: uid('fitg'), title: fgForm.title.trim(), currentValue: fgForm.currentValue || '', targetValue: fgForm.targetValue || '', targetDate: fgForm.targetDate || offsetDateISO(90), achieved: false });
          setFgModal(false); showToast('Fitness goal added');
        }}>
          <div><label className="input-label">Goal</label><input className="input-field" value={fgForm.title || ''} onChange={(e) => setFgForm({ ...fgForm, title: e.target.value })} required /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="input-label">Current</label><input className="input-field" value={fgForm.currentValue || ''} onChange={(e) => setFgForm({ ...fgForm, currentValue: e.target.value })} /></div>
            <div><label className="input-label">Target</label><input className="input-field" value={fgForm.targetValue || ''} onChange={(e) => setFgForm({ ...fgForm, targetValue: e.target.value })} /></div>
          </div>
          <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setFgModal(false)}>Cancel</Button><Button type="submit">Save</Button></div>
        </form>
      </Modal>
    </div>
  );
}
