import React, { useMemo, useState } from 'react';
import BODY_PATHS from '../../data/bodyPaths';

interface BodyView {
  vb: string;
  p: Record<string, string[]>;
}

interface BodyPathsShape {
  male: { front: BodyView; back: BodyView };
}

const DATA = BODY_PATHS as unknown as BodyPathsShape;

const INERT = new Set(['head', 'hair', 'neck', 'hands', 'feet', 'knees', 'ankles', 'tibialis']);

const MUSCLE_LABELS: Record<string, string> = {
  chest: 'Chest',
  deltoids: 'Shoulders',
  biceps: 'Biceps',
  triceps: 'Triceps',
  forearm: 'Forearms',
  abs: 'Abs & Core',
  obliques: 'Obliques',
  serratus: 'Serratus',
  quadriceps: 'Quads',
  'hip-flexors': 'Hip Flexors',
  hamstring: 'Hamstrings',
  gluteal: 'Glutes',
  calves: 'Calves',
  'upper-back': 'Upper Back / Lats',
  'lower-back': 'Lower Back',
  trapezius: 'Traps',
  adductors: 'Adductors'
};

interface MuscleBodyMapProps {
  /** Sets trained per normalized MuscleMap key in recent window */
  muscleSets: Record<string, number>;
  selectedMuscle?: string | null;
  onSelectMuscle?: (muscle: string | null) => void;
}

function heatColor(sets: number): string {
  if (!sets || sets <= 0) return 'rgba(148,163,184,0.28)';
  if (sets <= 3) return '#38A1FF';
  if (sets <= 7) return '#1266F1';
  if (sets <= 12) return '#F59E0B';
  return '#EF4444';
}

export function MuscleBodyMap({ muscleSets, selectedMuscle, onSelectMuscle }: MuscleBodyMapProps) {
  const [hovered, setHovered] = useState<string | null>(null);
  const active = hovered || selectedMuscle;

  const totalSets = useMemo(
    () => Object.values(muscleSets).reduce((a, b) => a + b, 0),
    [muscleSets]
  );

  const renderSide = (side: 'front' | 'back', label: string) => {
    const view = DATA.male[side];
    return (
      <div className="flex flex-col items-center">
        <span className="text-[11px] font-bold uppercase tracking-widest text-[var(--text-muted)] mb-2">
          {label}
        </span>
        <svg
          viewBox={view.vb}
          className="w-full max-w-[175px] sm:max-w-[205px] h-auto select-none"
          role="img"
          aria-label={`${label} muscle map`}
        >
          {Object.entries(view.p).map(([key, paths]) => {
            const isInert = INERT.has(key);
            if (isInert) {
              return (
                <g key={key}>
                  {paths.map((d, i) => (
                    <path
                      key={i}
                      d={d}
                      fill="currentColor"
                      className="text-slate-300/70 dark:text-slate-700/80"
                    />
                  ))}
                </g>
              );
            }
            const sets = muscleSets[key] ?? 0;
            const isSelected = active === key;
            return (
              <g
                key={key}
                onMouseEnter={() => setHovered(key)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => onSelectMuscle?.(selectedMuscle === key ? null : key)}
                className="cursor-pointer transition-opacity duration-150"
                style={{ opacity: active && !isSelected ? 0.58 : 1 }}
              >
                {paths.map((d, i) => (
                  <path
                    key={i}
                    d={d}
                    fill={heatColor(sets)}
                    stroke={isSelected ? '#FFFFFF' : 'rgba(11,31,77,0.22)'}
                    strokeWidth={isSelected ? 4 : 1.5}
                  />
                ))}
              </g>
            );
          })}
        </svg>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:gap-6 items-center justify-items-center py-2">
        {renderSide('front', 'Front')}
        {renderSide('back', 'Back')}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--border)] text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-700" /> Rested</span>
          <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#38A1FF]" /> 1–3 sets</span>
          <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#1266F1]" /> 4–7 sets</span>
          <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> 8–12 sets</span>
          <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Heavy (13+)</span>
        </div>
        <div className="font-semibold text-[var(--text)]">
          {active ? (
            <span>
              {MUSCLE_LABELS[active] || active}: <strong className="text-[#1266F1] dark:text-[#38A1FF] tabular-nums">{muscleSets[active] || 0} sets</strong>
            </span>
          ) : (
            <span className="text-[var(--text-muted)] tabular-nums">{totalSets} sets (7 days)</span>
          )}
        </div>
      </div>
    </div>
  );
}
