import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Plus, NotebookPen, Scale, Trash2, Edit3 } from 'lucide-react';
import { db } from '../../db/database';
import { currentMonthISO, currentQuarterKey, currentWeekKey, formatDate, todayISO, uid } from '../../utils/format';
import { Badge, Button, Card, EmptyState, Modal, SectionHeader, Tabs } from '../../components/ui';
import { useToast } from '../../components/ui/Toast';
import type { DecisionEntry, ReviewEntry, ReviewPeriod } from '../../types';

const defaultPeriodKey = (p: ReviewPeriod): string => {
  if (p === 'daily') return todayISO();
  if (p === 'weekly') return currentWeekKey();
  if (p === 'monthly') return currentMonthISO();
  if (p === 'quarterly') return currentQuarterKey();
  return String(new Date().getFullYear());
};

export function ReviewsPage() {
  const { showToast } = useToast();
  const reviews = useLiveQuery(() => db.reviews.toArray(), []) ?? [];
  const decisions = useLiveQuery(() => db.decisions.toArray(), []) ?? [];

  const [tab, setTab] = useState<'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly' | 'decisions'>('daily');
  const [revModal, setRevModal] = useState(false);
  const [revForm, setRevForm] = useState<Partial<ReviewEntry>>({});
  const [decModal, setDecModal] = useState(false);
  const [decForm, setDecForm] = useState<Partial<DecisionEntry>>({});

  const visibleReviews = useMemo(
    () =>
      reviews
        .filter((r) => r.period === tab)
        .sort((a, b) => b.periodKey.localeCompare(a.periodKey)),
    [reviews, tab]
  );

  const openNewReview = (period: ReviewPeriod) => {
    setRevForm({
      period,
      periodKey: defaultPeriodKey(period),
      mood: 4,
      energy: 4,
      accomplished: '',
      learned: '',
      wentWrong: '',
      toImprove: '',
      prioritiesTomorrow: '',
      gratitude: ''
    });
    setRevModal(true);
  };

  return (
    <div>
      <SectionHeader
        title="Daily Log & Reviews"
        subtitle="Clarity through reflection — daily to yearly + Decision Journal"
        action={
          tab === 'decisions' ? (
            <Button size="sm" onClick={() => { setDecForm({ date: todayISO(), status: 'active' }); setDecModal(true); }}>
              <Plus className="w-4 h-4" /> Log Decision
            </Button>
          ) : (
            <Button size="sm" onClick={() => openNewReview(tab)}>
              <Plus className="w-4 h-4" /> New {tab.charAt(0).toUpperCase() + tab.slice(1)} Entry
            </Button>
          )
        }
      />

      <Tabs
        active={tab}
        onChange={setTab}
        items={[
          { id: 'daily', label: 'Daily Log', count: reviews.filter((r) => r.period === 'daily').length },
          { id: 'weekly', label: 'Weekly', count: reviews.filter((r) => r.period === 'weekly').length },
          { id: 'monthly', label: 'Monthly', count: reviews.filter((r) => r.period === 'monthly').length },
          { id: 'quarterly', label: 'Quarterly', count: reviews.filter((r) => r.period === 'quarterly').length },
          { id: 'yearly', label: 'Yearly', count: reviews.filter((r) => r.period === 'yearly').length },
          { id: 'decisions', label: 'Decision Journal', count: decisions.length }
        ]}
      />

      {tab === 'decisions' ? (
        decisions.length === 0 ? (
          <EmptyState icon={Scale} title="No decisions logged" description="Record key life, career & money decisions to sharpen your judgement over decades." />
        ) : (
          <div className="space-y-3">
            {[...decisions].sort((a, b) => b.date.localeCompare(a.date)).map((d) => (
              <Card key={d.id} className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex gap-1.5 mb-1">
                      <Badge tone={d.status === 'reviewed' ? 'green' : 'blue'}>{d.status}</Badge>
                      <span className="text-xs text-[var(--text-muted)]">{formatDate(d.date)}</span>
                    </div>
                    <h3 className="text-base font-bold">{d.title}</h3>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => { setDecForm({ ...d }); setDecModal(true); }} className="p-1.5 text-[var(--text-muted)] hover:bg-[var(--surface-muted)] rounded-lg cursor-pointer"><Edit3 className="w-3.5 h-3.5" /></button>
                    <button onClick={() => db.decisions.delete(d.id)} className="p-1.5 text-[var(--text-muted)] hover:text-rose-600 rounded-lg cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                  <div className="p-2.5 rounded-xl bg-[var(--surface-muted)]/60"><strong className="block mb-0.5">Context</strong>{d.context}</div>
                  <div className="p-2.5 rounded-xl bg-[var(--surface-muted)]/60"><strong className="block mb-0.5">Options Considered</strong>{d.optionsConsidered}</div>
                  <div className="p-2.5 rounded-xl bg-[#1266F1]/8"><strong className="block mb-0.5 text-[#1266F1] dark:text-[#38A1FF]">Decision Made</strong>{d.decisionMade}</div>
                  <div className="p-2.5 rounded-xl bg-emerald-500/8"><strong className="block mb-0.5 text-emerald-700 dark:text-emerald-300">Expected Outcome</strong>{d.expectedOutcome}</div>
                </div>
                {d.actualOutcome && <p className="text-xs text-[var(--text-muted)]"><strong>Actual Outcome:</strong> {d.actualOutcome}</p>}
              </Card>
            ))}
          </div>
        )
      ) : visibleReviews.length === 0 ? (
        <EmptyState
          icon={NotebookPen}
          title={`No ${tab} reviews yet`}
          description="Reflect honestly on wins, lessons, mistakes, and tomorrow's priorities."
          action={<Button onClick={() => openNewReview(tab)}><Plus className="w-4 h-4" /> Write Entry</Button>}
        />
      ) : (
        <div className="space-y-3.5">
          {visibleReviews.map((r) => (
            <Card key={r.id} className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="blue">{r.periodKey}</Badge>
                  {r.mood && <Badge tone="green">Mood {r.mood}/5</Badge>}
                  {r.energy && <Badge tone="purple">Energy {r.energy}/5</Badge>}
                </div>
                <div className="flex gap-1">
                  <button onClick={() => { setRevForm({ ...r }); setRevModal(true); }} className="p-1.5 text-[var(--text-muted)] hover:bg-[var(--surface-muted)] rounded-lg cursor-pointer"><Edit3 className="w-3.5 h-3.5" /></button>
                  <button onClick={() => db.reviews.delete(r.id)} className="p-1.5 text-[var(--text-muted)] hover:text-rose-600 rounded-lg cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                <div className="p-3 rounded-xl bg-emerald-500/8"><strong className="text-emerald-700 dark:text-emerald-300 block mb-0.5">What did I accomplish?</strong>{r.accomplished || '—'}</div>
                <div className="p-3 rounded-xl bg-[#1266F1]/8"><strong className="text-[#1266F1] dark:text-[#38A1FF] block mb-0.5">What did I learn?</strong>{r.learned || '—'}</div>
                <div className="p-3 rounded-xl bg-rose-500/8"><strong className="text-rose-700 dark:text-rose-300 block mb-0.5">What went wrong?</strong>{r.wentWrong || '—'}</div>
                <div className="p-3 rounded-xl bg-amber-500/10"><strong className="text-amber-800 dark:text-amber-300 block mb-0.5">What should I improve?</strong>{r.toImprove || '—'}</div>
              </div>
              <div className="p-3 rounded-xl bg-[var(--surface-muted)]/70 text-xs">
                <strong className="block mb-0.5">Priorities next {r.period === 'daily' ? '(Tomorrow)' : ''}</strong>
                {r.prioritiesTomorrow || '—'}
              </div>
              {r.gratitude && <p className="text-xs italic text-[var(--text-muted)]">Gratitude: {r.gratitude}</p>}
            </Card>
          ))}
        </div>
      )}

      <Modal open={revModal} onClose={() => setRevModal(false)} title={`${(revForm.period || 'daily').toUpperCase()} Review`} maxWidth="max-w-xl">
        <form className="space-y-3" onSubmit={async (e) => {
          e.preventDefault();
          const now = new Date().toISOString();
          if (revForm.id) await db.reviews.update(revForm.id, { ...revForm, updatedAt: now });
          else await db.reviews.add({
            id: uid('rev'),
            period: (revForm.period || 'daily') as ReviewPeriod,
            periodKey: revForm.periodKey || todayISO(),
            mood: Number(revForm.mood || 4),
            energy: Number(revForm.energy || 4),
            accomplished: revForm.accomplished || '',
            learned: revForm.learned || '',
            wentWrong: revForm.wentWrong || '',
            toImprove: revForm.toImprove || '',
            prioritiesTomorrow: revForm.prioritiesTomorrow || '',
            gratitude: revForm.gratitude,
            createdAt: now,
            updatedAt: now
          });
          setRevModal(false); showToast('Review saved');
        }}>
          <div className="grid grid-cols-3 gap-2">
            <div><label className="input-label">Period Key</label><input className="input-field" value={revForm.periodKey || ''} onChange={(e) => setRevForm({ ...revForm, periodKey: e.target.value })} required /></div>
            <div><label className="input-label">Mood (1-5)</label><input type="number" min={1} max={5} className="input-field" value={revForm.mood ?? 4} onChange={(e) => setRevForm({ ...revForm, mood: Number(e.target.value) })} /></div>
            <div><label className="input-label">Energy (1-5)</label><input type="number" min={1} max={5} className="input-field" value={revForm.energy ?? 4} onChange={(e) => setRevForm({ ...revForm, energy: Number(e.target.value) })} /></div>
          </div>
          <div><label className="input-label">What did I accomplish?</label><textarea className="input-field min-h-[60px]" value={revForm.accomplished || ''} onChange={(e) => setRevForm({ ...revForm, accomplished: e.target.value })} /></div>
          <div><label className="input-label">What did I learn?</label><textarea className="input-field min-h-[60px]" value={revForm.learned || ''} onChange={(e) => setRevForm({ ...revForm, learned: e.target.value })} /></div>
          <div><label className="input-label">What went wrong?</label><textarea className="input-field min-h-[55px]" value={revForm.wentWrong || ''} onChange={(e) => setRevForm({ ...revForm, wentWrong: e.target.value })} /></div>
          <div><label className="input-label">What should I improve?</label><textarea className="input-field min-h-[55px]" value={revForm.toImprove || ''} onChange={(e) => setRevForm({ ...revForm, toImprove: e.target.value })} /></div>
          <div><label className="input-label">What are my priorities tomorrow / next period?</label><textarea className="input-field min-h-[60px]" value={revForm.prioritiesTomorrow || ''} onChange={(e) => setRevForm({ ...revForm, prioritiesTomorrow: e.target.value })} /></div>
          <div><label className="input-label">Gratitude / Highlight (Optional)</label><input className="input-field" value={revForm.gratitude || ''} onChange={(e) => setRevForm({ ...revForm, gratitude: e.target.value })} /></div>
          <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setRevModal(false)}>Cancel</Button><Button type="submit">Save Review</Button></div>
        </form>
      </Modal>

      <Modal open={decModal} onClose={() => setDecModal(false)} title="Decision Journal Entry" maxWidth="max-w-xl">
        <form className="space-y-3" onSubmit={async (e) => {
          e.preventDefault();
          if (!decForm.title?.trim()) return;
          if (decForm.id) await db.decisions.update(decForm.id, decForm);
          else await db.decisions.add({ id: uid('dec'), date: decForm.date || todayISO(), title: decForm.title.trim(), context: decForm.context || '', optionsConsidered: decForm.optionsConsidered || '', decisionMade: decForm.decisionMade || '', expectedOutcome: decForm.expectedOutcome || '', actualOutcome: decForm.actualOutcome, status: (decForm.status || 'active') as DecisionEntry['status'] });
          setDecModal(false); showToast('Decision recorded');
        }}>
          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2"><label className="input-label">Decision Title</label><input className="input-field" value={decForm.title || ''} onChange={(e) => setDecForm({ ...decForm, title: e.target.value })} required /></div>
            <div><label className="input-label">Date</label><input type="date" className="input-field" value={decForm.date || todayISO()} onChange={(e) => setDecForm({ ...decForm, date: e.target.value })} /></div>
          </div>
          <div><label className="input-label">Context</label><textarea className="input-field" value={decForm.context || ''} onChange={(e) => setDecForm({ ...decForm, context: e.target.value })} /></div>
          <div><label className="input-label">Options Considered</label><textarea className="input-field" value={decForm.optionsConsidered || ''} onChange={(e) => setDecForm({ ...decForm, optionsConsidered: e.target.value })} /></div>
          <div><label className="input-label">Decision Made</label><textarea className="input-field" value={decForm.decisionMade || ''} onChange={(e) => setDecForm({ ...decForm, decisionMade: e.target.value })} /></div>
          <div><label className="input-label">Expected Outcome</label><textarea className="input-field" value={decForm.expectedOutcome || ''} onChange={(e) => setDecForm({ ...decForm, expectedOutcome: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="input-label">Status</label><select className="input-field" value={decForm.status || 'active'} onChange={(e) => setDecForm({ ...decForm, status: e.target.value as DecisionEntry['status'] })}><option value="active">Active</option><option value="reviewed">Reviewed</option></select></div>
            <div><label className="input-label">Actual Outcome (later)</label><input className="input-field" value={decForm.actualOutcome || ''} onChange={(e) => setDecForm({ ...decForm, actualOutcome: e.target.value })} /></div>
          </div>
          <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setDecModal(false)}>Cancel</Button><Button type="submit">Save Decision</Button></div>
        </form>
      </Modal>
    </div>
  );
}
