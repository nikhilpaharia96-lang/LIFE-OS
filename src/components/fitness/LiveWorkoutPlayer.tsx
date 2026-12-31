import React, { useEffect, useMemo, useState } from 'react';
import { Check, Plus, Timer, Trash2, Trophy, X, SkipForward, Info } from 'lucide-react';
import { OPENGYM_EXERCISES } from '../../data/openGymExercises';
import type { RoutineDay } from '../../data/openGymRoutines';
import { db } from '../../db/database';
import { todayISO, uid } from '../../utils/format';
import { Badge, Button, Modal } from '../ui';
import { useToast } from '../ui/Toast';

type SetKind = 'W' | 'N' | 'D' | 'F'; // Warmup, Normal, Drop, Failure

interface LiveSet {
  kind: SetKind;
  weightKg: string;
  reps: string;
  done: boolean;
}

interface LiveBlock {
  exerciseId: string;
  name: string;
  targetMuscle: string;
  timed?: boolean;
  instructions: string[];
  sets: LiveSet[];
}

interface LiveWorkoutPlayerProps {
  open: boolean;
  routine: RoutineDay | null;
  onClose: () => void;
  onSaved: () => void;
}

const KIND_LABELS: Record<SetKind, { label: string; color: string; next: SetKind }> = {
  W: { label: 'W', color: 'bg-amber-500/20 text-amber-700 dark:text-amber-300', next: 'N' },
  N: { label: 'N', color: 'bg-[#1266F1]/15 text-[#1266F1] dark:text-[#60B4FF]', next: 'D' },
  D: { label: 'D', color: 'bg-violet-500/20 text-violet-700 dark:text-violet-300', next: 'F' },
  F: { label: 'F', color: 'bg-rose-500/20 text-rose-700 dark:text-rose-300', next: 'W' }
};

function epley1RM(weight: number, reps: number): number {
  if (weight <= 0 || reps <= 0) return 0;
  if (reps === 1) return Math.round(weight);
  return Math.round(weight * (1 + reps / 30));
}

export function LiveWorkoutPlayer({ open, routine, onClose, onSaved }: LiveWorkoutPlayerProps) {
  const { showToast } = useToast();
  const [blocks, setBlocks] = useState<LiveBlock[]>([]);
  const [title, setTitle] = useState('');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [restSec, setRestSec] = useState(0);
  const [defaultRest, setDefaultRest] = useState(90);
  const [infoBlock, setInfoBlock] = useState<LiveBlock | null>(null);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!open || !routine) return;
    const exMap = Object.fromEntries(OPENGYM_EXERCISES.map((e) => [e.id, e]));
    setTitle(routine.name);
    setElapsedSec(0);
    setRestSec(0);
    setNotes('');
    setBlocks(
      routine.exercises.map((ref) => {
        const meta = exMap[ref.exerciseId];
        return {
          exerciseId: ref.exerciseId,
          name: meta ? meta.name.replace(/\b\w/g, (c) => c.toUpperCase()) : `Exercise ${ref.exerciseId}`,
          targetMuscle: meta?.target || 'full body',
          timed: ref.timed,
          instructions: meta?.instructions || [],
          sets: Array.from({ length: ref.sets }, () => ({
            kind: 'N',
            weightKg: '',
            reps: ref.timed ? `${ref.target}s` : String(ref.target),
            done: false
          }))
        };
      })
    );
  }, [open, routine]);

  // Workout elapsed clock
  useEffect(() => {
    if (!open) return;
    const id = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [open]);

  // Rest countdown timer
  useEffect(() => {
    if (restSec <= 0) return;
    const id = setInterval(() => {
      setRestSec((s) => {
        if (s === 1) {
          if ('vibrate' in navigator) navigator.vibrate?.([150, 80, 150]);
          showToast('Rest finished — next set!', 'info');
        }
        return Math.max(0, s - 1);
      });
    }, 1000);
    return () => clearInterval(id);
  }, [restSec, showToast]);

  const stats = useMemo(() => {
    let doneSets = 0;
    let volume = 0;
    let best1RM = 0;
    blocks.forEach((b) =>
      b.sets.forEach((s) => {
        if (s.done) {
          doneSets++;
          const w = parseFloat(s.weightKg) || 0;
          const r = parseFloat(s.reps) || 0;
          if (!b.timed && w > 0 && r > 0) {
            volume += w * r;
            best1RM = Math.max(best1RM, epley1RM(w, r));
          }
        }
      })
    );
    return { doneSets, volume: Math.round(volume), best1RM };
  }, [blocks]);

  const updateSet = (bIdx: number, sIdx: number, patch: Partial<LiveSet>) => {
    setBlocks((prev) =>
      prev.map((b, i) =>
        i !== bIdx
          ? b
          : {
              ...b,
              sets: b.sets.map((s, j) => (j !== sIdx ? s : { ...s, ...patch }))
            }
      )
    );
  };

  const toggleDone = (bIdx: number, sIdx: number) => {
    const current = blocks[bIdx].sets[sIdx].done;
    updateSet(bIdx, sIdx, { done: !current });
    if (!current) setRestSec(defaultRest);
  };

  const finishAndSave = async () => {
    const completedBlocks = blocks
      .map((b) => ({
        name: b.name,
        done: b.sets.filter((s) => s.done)
      }))
      .filter((b) => b.done.length > 0);

    const exercisesToSave =
      completedBlocks.length > 0
        ? completedBlocks.map((b) => {
            const topSet = b.done.reduce((best, s) =>
              (parseFloat(s.weightKg) || 0) >= (parseFloat(best.weightKg) || 0) ? s : best
            );
            return {
              exerciseName: b.name,
              sets: b.done.length,
              reps: topSet.reps || '10',
              weightKg: parseFloat(topSet.weightKg) || 0
            };
          })
        : blocks.map((b) => ({
            exerciseName: b.name,
            sets: b.sets.length,
            reps: b.sets[0]?.reps || '10',
            weightKg: parseFloat(b.sets[0]?.weightKg) || 0
          }));

    await db.workouts.add({
      id: uid('w'),
      title: title.trim() || 'openGym Workout',
      date: todayISO(),
      durationMinutes: Math.max(1, Math.round(elapsedSec / 60)),
      type: 'Strength',
      intensity: stats.volume > 2500 ? 'High' : 'Moderate',
      exercises: exercisesToSave,
      notes: [
        stats.volume > 0 ? `Volume: ${stats.volume.toLocaleString('en-IN')} kg` : '',
        stats.best1RM > 0 ? `Est. 1RM Peak: ${stats.best1RM} kg` : '',
        notes.trim()
      ]
        .filter(Boolean)
        .join(' • ')
    });

    showToast(`Workout saved! ${stats.doneSets} sets • ${stats.volume} kg volume`);
    onSaved();
    onClose();
  };

  const fmtTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] flex flex-col bg-[var(--bg)] text-[var(--text)] animate-fade-in">
      {/* Sticky Top Player Header */}
      <div className="sticky top-0 z-10 px-4 py-3 bg-[#0B1F4D] text-white flex items-center justify-between gap-2 shadow-md">
        <div className="min-w-0">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="bg-transparent font-bold text-base outline-none truncate w-full"
          />
          <p className="text-[11px] text-blue-200 tabular-nums">
            {fmtTime(elapsedSec)} • {stats.doneSets} sets done • {stats.volume.toLocaleString('en-IN')} kg vol
            {stats.best1RM > 0 && ` • PR 1RM ~${stats.best1RM}kg`}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button size="sm" className="!bg-emerald-500 hover:!bg-emerald-600" onClick={finishAndSave}>
            Finish
          </Button>
          <button onClick={onClose} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer" aria-label="Close player">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Live Rest Timer Banner */}
      {restSec > 0 && (
        <div className="px-4 py-2.5 bg-[#1266F1] text-white flex items-center justify-between text-xs font-semibold">
          <span className="flex items-center gap-2 tabular-nums">
            <Timer className="w-4 h-4 animate-pulse" /> Rest Timer: <strong className="text-sm">{fmtTime(restSec)}</strong>
          </span>
          <div className="flex items-center gap-1.5">
            <button onClick={() => setRestSec((s) => s + 15)} className="px-2 py-1 rounded-lg bg-white/20 cursor-pointer">+15s</button>
            <button onClick={() => setRestSec(0)} className="px-2 py-1 rounded-lg bg-white/20 inline-flex items-center gap-1 cursor-pointer">
              <SkipForward className="w-3 h-3" /> Skip
            </button>
          </div>
        </div>
      )}

      {/* Exercise Set Logger */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 max-w-2xl w-full mx-auto pb-20">
        <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
          <span>Auto Rest Timer:</span>
          <div className="flex gap-1.5">
            {[60, 90, 120, 180].map((sec) => (
              <button
                key={sec}
                onClick={() => setDefaultRest(sec)}
                className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${
                  defaultRest === sec ? 'bg-[#1266F1] text-white' : 'bg-[var(--surface)] border border-[var(--border)]'
                }`}
              >
                {sec}s
              </button>
            ))}
          </div>
        </div>

        {blocks.map((block, bIdx) => (
          <div key={`${block.exerciseId}_${bIdx}`} className="life-card p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-sm sm:text-base font-bold">{block.name}</h3>
                <Badge tone="blue" className="mt-1 capitalize">{block.targetMuscle}</Badge>
              </div>
              {block.instructions.length > 0 && (
                <button
                  onClick={() => setInfoBlock(block)}
                  className="p-2 rounded-xl bg-[var(--surface-muted)] text-[#1266F1] dark:text-[#38A1FF] cursor-pointer"
                  title="Form Instructions"
                >
                  <Info className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-12 gap-2 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] px-1">
              <span className="col-span-2">Set</span>
              <span className="col-span-4">Weight (kg)</span>
              <span className="col-span-4">{block.timed ? 'Time' : 'Reps'}</span>
              <span className="col-span-2 text-center">Done</span>
            </div>

            <div className="space-y-2">
              {block.sets.map((s, sIdx) => {
                const km = KIND_LABELS[s.kind];
                return (
                  <div
                    key={sIdx}
                    className={`grid grid-cols-12 gap-2 items-center p-1.5 rounded-xl transition-colors ${
                      s.done ? 'bg-emerald-500/10' : 'bg-[var(--surface-muted)]/50'
                    }`}
                  >
                    <div className="col-span-2 flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => updateSet(bIdx, sIdx, { kind: km.next })}
                        title="Tap to cycle: Warmup / Normal / Drop / Failure"
                        className={`w-7 h-7 rounded-lg text-[11px] font-bold cursor-pointer ${km.color}`}
                      >
                        {km.label === 'N' ? sIdx + 1 : km.label}
                      </button>
                    </div>
                    <div className="col-span-4">
                      <input
                        type="number"
                        step="0.5"
                        placeholder="BW"
                        value={s.weightKg}
                        onChange={(e) => updateSet(bIdx, sIdx, { weightKg: e.target.value })}
                        className="input-field !py-1.5 !text-sm tabular-nums"
                      />
                    </div>
                    <div className="col-span-4">
                      <input
                        value={s.reps}
                        onChange={(e) => updateSet(bIdx, sIdx, { reps: e.target.value })}
                        className="input-field !py-1.5 !text-sm tabular-nums"
                      />
                    </div>
                    <div className="col-span-2 flex items-center justify-center gap-1">
                      <button
                        type="button"
                        onClick={() => toggleDone(bIdx, sIdx)}
                        className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                          s.done ? 'bg-emerald-500 text-white shadow-sm' : 'bg-[var(--surface)] border border-[var(--border)] text-[var(--text-muted)]'
                        }`}
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-between items-center pt-1">
              <button
                type="button"
                onClick={() =>
                  setBlocks((prev) =>
                    prev.map((b, i) =>
                      i !== bIdx ? b : { ...b, sets: [...b.sets, { ...(b.sets[b.sets.length - 1] || { kind: 'N', weightKg: '', reps: '10' }), done: false }] }
                    )
                  )
                }
                className="text-xs font-semibold text-[#1266F1] dark:text-[#38A1FF] inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Set
              </button>
              {block.sets.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setBlocks((prev) =>
                      prev.map((b, i) => (i !== bIdx ? b : { ...b, sets: b.sets.slice(0, -1) }))
                    )
                  }
                  className="text-xs text-[var(--text-muted)] hover:text-rose-500 inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" /> Remove Set
                </button>
              )}
            </div>
          </div>
        ))}

        <div className="life-card p-4">
          <label className="input-label">Session Notes</label>
          <textarea
            className="input-field min-h-[64px]"
            placeholder="How did the session feel? Any PRs or form cues..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        <div className="flex items-center justify-center gap-2 text-xs text-[var(--text-muted)] pb-4">
          <Trophy className="w-3.5 h-3.5 text-amber-500" />
          Set types: <strong>W</strong> Warmup • <strong>1..N</strong> Working • <strong>D</strong> Drop • <strong>F</strong> Failure
        </div>
      </div>

      {/* Form Guide Modal */}
      <Modal
        open={Boolean(infoBlock)}
        onClose={() => setInfoBlock(null)}
        title={infoBlock?.name || 'Exercise Form'}
        subtitle={`Target: ${infoBlock?.targetMuscle || ''}`}
      >
        <ol className="space-y-2 text-sm text-[var(--text)] list-decimal list-inside leading-relaxed">
          {infoBlock?.instructions.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ol>
      </Modal>
    </div>
  );
}
