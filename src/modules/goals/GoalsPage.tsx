import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Plus, Target, Edit3, Trash2, CheckCircle2 } from 'lucide-react';
import { db } from '../../db/database';
import { formatDate, offsetDateISO, uid } from '../../utils/format';
import { Badge, Button, Card, ConfirmDialog, EmptyState, Modal, SectionHeader, Tabs } from '../../components/ui';
import { useToast } from '../../components/ui/Toast';
import type { Goal, GoalCategory } from '../../types';

const GOAL_CATS: GoalCategory[] = ['Education', 'Career & Dev', 'Fitness', 'YouTube', 'Finance', 'Travel & Life'];

const emptyGoal = (): Partial<Goal> => ({
  title: '',
  category: 'Education',
  horizon: 'Quarterly',
  targetDate: offsetDateISO(90),
  progress: 0,
  metricLabel: '',
  status: 'active',
  notes: ''
});

export function GoalsPage() {
  const { showToast } = useToast();
  const goals = useLiveQuery(() => db.goals.toArray(), []) ?? [];
  const tasks = useLiveQuery(() => db.tasks.toArray(), []) ?? [];

  const [tab, setTab] = useState<'active' | 'completed' | 'all'>('active');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Partial<Goal>>(emptyGoal());
  const [deleting, setDeleting] = useState<Goal | null>(null);

  const filtered = useMemo(
    () =>
      goals
        .filter((g) => (tab === 'all' ? true : g.status === tab))
        .sort((a, b) => (a.targetDate || '9999').localeCompare(b.targetDate || '9999')),
    [goals, tab]
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing.title?.trim()) return;
    const now = new Date().toISOString();
    const prog = Math.min(100, Math.max(0, Number(editing.progress || 0)));
    const status = prog === 100 ? 'completed' : editing.status || 'active';

    if (editing.id) {
      await db.goals.update(editing.id, { ...editing, title: editing.title.trim(), progress: prog, status, updatedAt: now });
      showToast('Goal updated');
    } else {
      await db.goals.add({
        id: uid('goal'),
        title: editing.title.trim(),
        category: (editing.category || 'Education') as GoalCategory,
        horizon: (editing.horizon || 'Quarterly') as Goal['horizon'],
        targetDate: editing.targetDate || offsetDateISO(90),
        progress: prog,
        metricLabel: editing.metricLabel?.trim() || undefined,
        status,
        notes: editing.notes?.trim() || undefined,
        createdAt: now,
        updatedAt: now
      });
      showToast('Goal added');
    }
    setModalOpen(false);
  };

  return (
    <div>
      <SectionHeader
        title="Life Goals"
        subtitle="Aligned with your 5 priorities & long-term millionaire vision"
        action={
          <Button onClick={() => { setEditing(emptyGoal()); setModalOpen(true); }}>
            <Plus className="w-4 h-4" /> New Goal
          </Button>
        }
      />

      <Tabs
        active={tab}
        onChange={setTab}
        items={[
          { id: 'active', label: 'Active', count: goals.filter((g) => g.status === 'active').length },
          { id: 'completed', label: 'Completed', count: goals.filter((g) => g.status === 'completed').length },
          { id: 'all', label: 'All', count: goals.length }
        ]}
      />

      {filtered.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No goals here yet"
          description="Set measurable targets across education, web dev, fitness, YouTube, finance & travel."
          action={<Button onClick={() => { setEditing(emptyGoal()); setModalOpen(true); }}><Plus className="w-4 h-4" /> Add Goal</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((g) => {
            const linked = tasks.filter((t) => t.goalId === g.id);
            const done = linked.filter((t) => t.status === 'completed').length;
            return (
              <Card key={g.id} className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    <Badge tone="blue">{g.category}</Badge>
                    <Badge tone="slate">{g.horizon}</Badge>
                    {g.status === 'completed' && <Badge tone="green"><CheckCircle2 className="w-3 h-3" /> Done</Badge>}
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => { setEditing({ ...g }); setModalOpen(true); }} className="p-1.5 rounded-lg hover:bg-[var(--surface-muted)] text-[var(--text-muted)] cursor-pointer"><Edit3 className="w-3.5 h-3.5" /></button>
                    <button onClick={() => setDeleting(g)} className="p-1.5 rounded-lg hover:bg-rose-500/10 text-[var(--text-muted)] hover:text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
                <div>
                  <h3 className="text-base font-bold text-[var(--text)]">{g.title}</h3>
                  {g.notes && <p className="text-xs text-[var(--text-muted)] mt-1">{g.notes}</p>}
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-[var(--text-muted)]">{g.metricLabel || `${done}/${linked.length} linked tasks done`}</span>
                    <span className="font-bold tabular-nums text-[#2348D6] dark:text-[#5B7CFA]">{g.progress}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={g.progress}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      db.goals.update(g.id, { progress: val, status: val === 100 ? 'completed' : 'active', updatedAt: new Date().toISOString() });
                    }}
                    className="w-full accent-[#2348D6] cursor-pointer"
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] pt-1 border-t border-[var(--border)]">
                  <span>Target: {formatDate(g.targetDate)}</span>
                  <span>{linked.length} linked tasks</span>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing.id ? 'Edit Goal' : 'Create Goal'}>
        <form onSubmit={handleSave} className="space-y-3.5">
          <div>
            <label className="input-label">Goal Title</label>
            <input className="input-field" value={editing.title || ''} onChange={(e) => setEditing({ ...editing, title: e.target.value })} required autoFocus />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="input-label">Category</label>
              <select className="input-field" value={editing.category || 'Education'} onChange={(e) => setEditing({ ...editing, category: e.target.value as GoalCategory })}>
                {GOAL_CATS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="input-label">Horizon</label>
              <select className="input-field" value={editing.horizon || 'Quarterly'} onChange={(e) => setEditing({ ...editing, horizon: e.target.value as Goal['horizon'] })}>
                <option>Quarterly</option>
                <option>Yearly</option>
                <option>5-Year</option>
                <option>Lifetime</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="input-label">Target Date</label>
              <input type="date" className="input-field" value={editing.targetDate || ''} onChange={(e) => setEditing({ ...editing, targetDate: e.target.value })} />
            </div>
            <div>
              <label className="input-label">Progress ({editing.progress || 0}%)</label>
              <input type="range" min={0} max={100} className="w-full accent-[#2348D6] mt-2" value={editing.progress || 0} onChange={(e) => setEditing({ ...editing, progress: Number(e.target.value) })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="input-label">Milestone Metric</label>
              <input className="input-field" value={editing.metricLabel || ''} onChange={(e) => setEditing({ ...editing, metricLabel: e.target.value })} placeholder="e.g., 8.5 SGPA / ₹25k/mo" />
            </div>
            <div>
              <label className="input-label">Status</label>
              <select className="input-field" value={editing.status || 'active'} onChange={(e) => setEditing({ ...editing, status: e.target.value as Goal['status'] })}>
                <option value="active">Active</option>
                <option value="paused">Paused</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>
          <div>
            <label className="input-label">Notes &amp; Strategy</label>
            <textarea className="input-field min-h-[70px]" value={editing.notes || ''} onChange={(e) => setEditing({ ...editing, notes: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">{editing.id ? 'Save Goal' : 'Create Goal'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete Goal"
        message={`Remove "${deleting?.title}"? Linked tasks will remain in your Task Manager.`}
        onCancel={() => setDeleting(null)}
        onConfirm={async () => {
          if (deleting) {
            await db.goals.delete(deleting.id);
            showToast('Goal deleted', 'info');
            setDeleting(null);
          }
        }}
      />
    </div>
  );
}
