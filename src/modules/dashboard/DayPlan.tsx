import { useEffect, useState } from 'react';
import { NOTION_WEEKLY_TIME_BLOCK } from '../../data/notionGrowthData';
import { Card } from '../../components/ui';

const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;

const KINDS = [
  { id: 'study', label: 'Study', color: '#2348D6', match: /🧪|📖/u },
  { id: 'college', label: 'College', color: '#8C9AD9', match: /🏫|College/u },
  { id: 'work', label: 'Work and content', color: '#0E8A65', match: /💻|💼|🎬/u },
  { id: 'body', label: 'Fitness', color: '#E08A00', match: /💪|🥊/u }
];
const REST = { id: 'rest', label: 'Rest', color: 'var(--track)', match: /./ };

const toMinutes = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};

/** The planner writes afternoon hours as 1:00, 2:00…, so roll them past noon. */
function blocksFor(day: (typeof DAYS)[number]) {
  let last = 0;
  const after = (t: string) => {
    let v = toMinutes(t);
    while (v < last) v += 720;
    last = v;
    return v;
  };
  return NOTION_WEEKLY_TIME_BLOCK.map((row) => {
    const [a, b] = row.time.split('–');
    const start = after(a);
    const end = b ? after(b) : start;
    const raw = row[day];
    return {
      start,
      end,
      time: row.time,
      title: raw.replace(/^[\p{Extended_Pictographic}\uFE0F\s]+/u, ''),
      kind: KINDS.find((k) => k.match.test(raw)) ?? REST
    };
  });
}

export function DayPlan({ onOpen }: { onOpen: () => void }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  const blocks = blocksFor(DAYS[now.getDay()]);
  const timed = blocks.filter((b) => b.end > b.start);
  const first = timed[0].start;
  const span = timed[timed.length - 1].end - first;
  const mins = now.getHours() * 60 + now.getMinutes();
  const current = timed.find((b) => mins >= b.start && mins < b.end);
  const next = timed.find((b) => b.start > mins);
  const asleep = !current && !next;
  const marker = Math.min(100, Math.max(0, ((mins - first) / span) * 100));

  return (
    <Card onClick={onOpen}>
      <p className="text-sm text-[var(--text-muted)]">
        {current ? `Now, ${current.time}` : asleep ? 'Day finished' : `Starts at ${next!.time.split('–')[0]}`}
      </p>
      <h2 className="text-2xl font-bold leading-tight mt-0.5">
        {current?.title ?? (asleep ? 'Time to sleep' : next!.title)}
      </h2>

      <div className="relative mt-4" aria-hidden="true">
        <div className="flex h-3 gap-px rounded-full overflow-hidden">
          {timed.map((b) => (
            <div key={b.start} style={{ flexGrow: b.end - b.start, flexBasis: 0, background: b.kind.color }} />
          ))}
        </div>
        {mins >= first && mins <= first + span && (
          <div className="absolute -top-1 -bottom-1 w-0.5 rounded-full bg-[var(--text)]" style={{ left: `${marker}%` }} />
        )}
      </div>
      <div className="flex justify-between text-xs text-[var(--text-muted)] mt-1.5 tabular-nums">
        <span>5:30 AM</span>
        <span>10:00 PM</span>
      </div>

      <div className="flex flex-wrap gap-x-3 gap-y-1 mt-3 text-xs text-[var(--text-muted)]">
        {KINDS.map((k) => (
          <span key={k.id} className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-sm" style={{ background: k.color }} />
            {k.label}
          </span>
        ))}
      </div>

      {current && next && (
        <p className="text-sm mt-3 pt-3 border-t border-[var(--border)]">
          <span className="text-[var(--text-muted)]">Next at {next.time.split('–')[0]}:</span> {next.title}
        </p>
      )}
    </Card>
  );
}
