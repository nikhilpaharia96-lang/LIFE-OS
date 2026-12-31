import { uid } from './format';
import type { WorkoutExerciseEntry, WorkoutLog } from '../types';

/**
 * Lightweight offline CSV importer supporting exports from Strong, Hevy & FitNotes
 * (inspired by openGym's data portability design).
 */
export function parseWorkoutCSV(csvText: string): WorkoutLog[] {
  const lines = csvText
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) throw new Error('CSV appears empty.');

  const splitRow = (row: string): string[] => {
    const out: string[] = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < row.length; i++) {
      const ch = row[i];
      if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === ',' && !inQuotes) {
        out.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  };

  const headers = splitRow(lines[0]).map((h) => h.toLowerCase());
  const col = (...names: string[]) => headers.findIndex((h) => names.some((n) => h.includes(n)));

  const dateIdx = col('date', 'start_time');
  const titleIdx = col('workout name', 'title');
  const exIdx = col('exercise');
  const wtIdx = col('weight');
  const repIdx = col('reps');

  if (dateIdx === -1 || exIdx === -1) {
    throw new Error('Could not recognize CSV headers. Supported: Strong, Hevy, FitNotes exports.');
  }

  const grouped = new Map<string, { date: string; title: string; sets: Map<string, { count: number; maxW: number; reps: string }> }>();

  for (let i = 1; i < lines.length; i++) {
    const cells = splitRow(lines[i]);
    const rawDate = (cells[dateIdx] || '').slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) continue;
    const title = (titleIdx >= 0 && cells[titleIdx]) || 'Imported Workout';
    const exName = cells[exIdx] || '';
    if (!exName) continue;
    const key = `${rawDate}__${title}`;
    if (!grouped.has(key)) grouped.set(key, { date: rawDate, title, sets: new Map() });
    const g = grouped.get(key)!;
    const wt = wtIdx >= 0 ? parseFloat(cells[wtIdx]) || 0 : 0;
    const reps = repIdx >= 0 ? cells[repIdx] || '10' : '10';
    const prev = g.sets.get(exName) || { count: 0, maxW: 0, reps };
    g.sets.set(exName, { count: prev.count + 1, maxW: Math.max(prev.maxW, wt), reps });
  }

  const workouts: WorkoutLog[] = [];
  for (const g of grouped.values()) {
    const exercises: WorkoutExerciseEntry[] = Array.from(g.sets.entries()).map(([name, info]) => ({
      exerciseName: name,
      sets: info.count,
      reps: info.reps,
      weightKg: info.maxW
    }));
    workouts.push({
      id: uid('w'),
      title: g.title,
      date: g.date,
      durationMinutes: 45,
      type: 'Strength',
      intensity: 'Moderate',
      exercises,
      notes: 'Imported from CSV'
    });
  }

  if (workouts.length === 0) throw new Error('No valid workout rows found in CSV.');
  return workouts;
}
