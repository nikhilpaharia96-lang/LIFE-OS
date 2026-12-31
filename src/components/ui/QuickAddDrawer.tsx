import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  CheckSquare,
  Target,
  TrendingDown,
  TrendingUp,
  BookOpen,
  Dumbbell,
  NotebookPen
} from 'lucide-react';
import { db } from '../../db/database';
import { todayISO, uid, safeNumber } from '../../utils/format';
import { Modal, Button } from './index';
import { useToast } from './Toast';
import type { GoalCategory, Priority, TaskCategory } from '../../types';

export type QuickAddType = 'task' | 'goal' | 'expense' | 'income' | 'study' | 'workout' | 'log';

interface QuickAddDrawerProps {
  open: boolean;
  type: QuickAddType | null;
  onClose: () => void;
  onSelectType: (type: QuickAddType) => void;
}

const ACTION_META: { id: QuickAddType; label: string; icon: React.ComponentType<{ className?: string }>; color: string }[] = [
  { id: 'task', label: 'Add Task', icon: CheckSquare, color: 'text-[#1266F1] bg-[#1266F1]/10' },
  { id: 'goal', label: 'Add Goal', icon: Target, color: 'text-violet-600 bg-violet-500/10' },
  { id: 'expense', label: 'Add Expense', icon: TrendingDown, color: 'text-rose-600 bg-rose-500/10' },
  { id: 'income', label: 'Add Income', icon: TrendingUp, color: 'text-emerald-600 bg-emerald-500/10' },
  { id: 'study', label: 'Study Session', icon: BookOpen, color: 'text-sky-600 bg-sky-500/10' },
  { id: 'workout', label: 'Add Workout', icon: Dumbbell, color: 'text-amber-600 bg-amber-500/10' },
  { id: 'log', label: 'Daily Log', icon: NotebookPen, color: 'text-indigo-600 bg-indigo-500/10' }
];

export function QuickAddDrawer({ open, type, onClose, onSelectType }: QuickAddDrawerProps) {
  const { showToast } = useToast();
  const subjects = useLiveQuery(() => db.subjects.toArray(), []) ?? [];
  const goals = useLiveQuery(() => db.goals.where('status').equals('active').toArray(), []) ?? [];

  // Shared form state
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Education');
  const [priority, setPriority] = useState<Priority>('medium');
  const [date, setDate] = useState(todayISO());
  const [duration, setDuration] = useState('45');
  const [subjectId, setSubjectId] = useState('');
  const [goalId, setGoalId] = useState('');
  const [isBigThree, setIsBigThree] = useState(false);
  const [notes, setNotes] = useState('');
  const [learned, setLearned] = useState('');
  const [prioritiesTomorrow, setPrioritiesTomorrow] = useState('');
  const [account, setAccount] = useState<'UPI' | 'Bank' | 'Cash' | 'Business'>('UPI');
  const [horizon, setHorizon] = useState<'Quarterly' | 'Yearly' | '5-Year' | 'Lifetime'>('Quarterly');
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setTitle('');
    setAmount('');
    setNotes('');
    setLearned('');
    setPrioritiesTomorrow('');
    setDate(todayISO());
    setDuration('45');
    setIsBigThree(false);
    setGoalId('');
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!type) return;
    setSaving(true);
    const now = new Date().toISOString();
    try {
      if (type === 'task') {
        if (!title.trim()) throw new Error('Task name is required');
        await db.tasks.add({
          id: uid('task'),
          title: title.trim(),
          category: category as TaskCategory,
          priority,
          status: 'todo',
          dueDate: date,
          goalId: goalId || undefined,
          isBigThree,
          notes: notes.trim() || undefined,
          createdAt: now,
          updatedAt: now
        });
        showToast('Task added to central database');
      } else if (type === 'goal') {
        if (!title.trim()) throw new Error('Goal title is required');
        await db.goals.add({
          id: uid('goal'),
          title: title.trim(),
          category: (['Education', 'Career & Dev', 'Fitness', 'YouTube', 'Finance', 'Travel & Life'].includes(category)
            ? category
            : 'Education') as GoalCategory,
          horizon,
          targetDate: date,
          progress: 0,
          status: 'active',
          notes: notes.trim() || undefined,
          createdAt: now,
          updatedAt: now
        });
        showToast('Goal created');
      } else if (type === 'expense' || type === 'income') {
        const amt = safeNumber(amount);
        if (!title.trim() || amt <= 0) throw new Error('Enter a valid title and INR amount');
        await db.transactions.add({
          id: uid('tx'),
          type,
          amount: amt,
          category: category || (type === 'income' ? 'Freelancing' : 'Food & Mess'),
          title: title.trim(),
          date,
          account,
          isBusiness: account === 'Business' || category === 'Freelancing',
          notes: notes.trim() || undefined,
          createdAt: now
        });
        showToast(`${type === 'income' ? 'Income' : 'Expense'} saved`);
      } else if (type === 'study') {
        const mins = Math.max(1, Math.round(safeNumber(duration, 45)));
        const sid = subjectId || subjects[0]?.id;
        if (!sid) throw new Error('Create a subject in Education first');
        await db.studySessions.add({
          id: uid('ss'),
          subjectId: sid,
          topicTitle: title.trim() || undefined,
          date,
          durationMinutes: mins,
          focusRating: 4,
          notes: notes.trim() || undefined,
          createdAt: now
        });
        showToast(`Logged ${mins}m study session`);
      } else if (type === 'workout') {
        const mins = Math.max(1, Math.round(safeNumber(duration, 45)));
        await db.workouts.add({
          id: uid('w'),
          title: title.trim() || 'Quick Training Session',
          date,
          durationMinutes: mins,
          type: 'Strength',
          intensity: 'Moderate',
          exercises: [],
          notes: notes.trim() || undefined
        });
        showToast('Workout logged');
      } else if (type === 'log') {
        const existing = await db.reviews.where({ period: 'daily', periodKey: date }).first();
        if (existing) {
          await db.reviews.update(existing.id, {
            accomplished: title.trim() || existing.accomplished,
            learned: learned.trim() || existing.learned,
            prioritiesTomorrow: prioritiesTomorrow.trim() || existing.prioritiesTomorrow,
            toImprove: notes.trim() || existing.toImprove,
            updatedAt: now
          });
        } else {
          await db.reviews.add({
            id: uid('rev'),
            period: 'daily',
            periodKey: date,
            mood: 4,
            energy: 4,
            accomplished: title.trim(),
            learned: learned.trim(),
            wentWrong: '',
            toImprove: notes.trim(),
            prioritiesTomorrow: prioritiesTomorrow.trim(),
            createdAt: now,
            updatedAt: now
          });
        }
        showToast('Daily log saved');
      }
      handleClose();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not save entry', 'error');
    } finally {
      setSaving(false);
    }
  };

  const activeMeta = ACTION_META.find((a) => a.id === type);

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={activeMeta ? activeMeta.label : 'Quick Action'}
      subtitle="Save instantly to your local Life OS database"
    >
      {!type ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 py-1">
          {ACTION_META.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => {
                  resetForm();
                  if (item.id === 'expense') setCategory('Food & Mess');
                  else if (item.id === 'income') setCategory('Freelancing');
                  else setCategory('Education');
                  onSelectType(item.id);
                }}
                className="flex flex-col items-center gap-2 p-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/60 hover:bg-[var(--surface-muted)] active:scale-95 transition-all cursor-pointer"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-xs font-semibold text-[var(--text)]">{item.label}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {type === 'log' ? (
            <>
              <div>
                <label className="input-label">Date</label>
                <input type="date" className="input-field" value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
              <div>
                <label className="input-label">What did I accomplish?</label>
                <textarea className="input-field min-h-[72px]" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Key wins from today..." required />
              </div>
              <div>
                <label className="input-label">What did I learn?</label>
                <textarea className="input-field min-h-[60px]" value={learned} onChange={(e) => setLearned(e.target.value)} placeholder="Insights or lessons..." />
              </div>
              <div>
                <label className="input-label">Priorities tomorrow</label>
                <textarea className="input-field min-h-[60px]" value={prioritiesTomorrow} onChange={(e) => setPrioritiesTomorrow(e.target.value)} placeholder="Top 3 focus items tomorrow..." />
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="input-label">
                  {type === 'study' ? 'Topic Studied' : type === 'workout' ? 'Workout Title' : 'Title'}
                </label>
                <input
                  className="input-field"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={
                    type === 'task'
                      ? 'e.g., Solve 10 Thermodynamics numericals'
                      : type === 'expense'
                      ? 'e.g., High-protein groceries'
                      : type === 'income'
                      ? 'e.g., Client website advance'
                      : 'Enter title...'
                  }
                  required={type !== 'study'}
                  autoFocus
                />
              </div>

              {(type === 'expense' || type === 'income') && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="input-label">Amount (₹ INR)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="1"
                      className="input-field tabular-nums"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="500"
                      required
                    />
                  </div>
                  <div>
                    <label className="input-label">Account</label>
                    <select className="input-field" value={account} onChange={(e) => setAccount(e.target.value as 'UPI' | 'Bank' | 'Cash' | 'Business')}>
                      <option value="UPI">UPI</option>
                      <option value="Bank">Bank</option>
                      <option value="Cash">Cash</option>
                      <option value="Business">Business</option>
                    </select>
                  </div>
                </div>
              )}

              {(type === 'study' || type === 'workout') && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="input-label">Duration (mins)</label>
                    <input type="number" min="1" className="input-field tabular-nums" value={duration} onChange={(e) => setDuration(e.target.value)} />
                  </div>
                  {type === 'study' ? (
                    <div>
                      <label className="input-label">Subject</label>
                      <select className="input-field" value={subjectId || subjects[0]?.id || ''} onChange={(e) => setSubjectId(e.target.value)}>
                        {subjects.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div>
                      <label className="input-label">Date</label>
                      <input type="date" className="input-field" value={date} onChange={(e) => setDate(e.target.value)} />
                    </div>
                  )}
                </div>
              )}

              {(type === 'task' || type === 'goal' || type === 'expense' || type === 'income') && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="input-label">Category</label>
                    <select className="input-field" value={category} onChange={(e) => setCategory(e.target.value)}>
                      {type === 'expense' ? (
                        <>
                          <option>Food & Mess</option>
                          <option>Education</option>
                          <option>Transport</option>
                          <option>Fitness</option>
                          <option>Software & Tools</option>
                          <option>Travel</option>
                          <option>Personal</option>
                        </>
                      ) : type === 'income' ? (
                        <>
                          <option>Freelancing</option>
                          <option>Tutoring</option>
                          <option>YouTube</option>
                          <option>Scholarship</option>
                          <option>Business</option>
                          <option>Other</option>
                        </>
                      ) : (
                        <>
                          <option>Education</option>
                          <option>Career & Dev</option>
                          {type === 'task' && <option>Freelancing</option>}
                          <option>Fitness</option>
                          <option>YouTube</option>
                          <option>Finance</option>
                          <option>{type === 'goal' ? 'Travel & Life' : 'Personal'}</option>
                        </>
                      )}
                    </select>
                  </div>
                  <div>
                    <label className="input-label">{type === 'goal' ? 'Target Date' : 'Date'}</label>
                    <input type="date" className="input-field" value={date} onChange={(e) => setDate(e.target.value)} />
                  </div>
                </div>
              )}

              {type === 'task' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="input-label">Priority</label>
                    <select className="input-field" value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>
                  <div>
                    <label className="input-label">Link Goal</label>
                    <select className="input-field" value={goalId} onChange={(e) => setGoalId(e.target.value)}>
                      <option value="">None</option>
                      {goals.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {type === 'goal' && (
                <div>
                  <label className="input-label">Horizon</label>
                  <select className="input-field" value={horizon} onChange={(e) => setHorizon(e.target.value as 'Quarterly' | 'Yearly' | '5-Year' | 'Lifetime')}>
                    <option value="Quarterly">Quarterly</option>
                    <option value="Yearly">Yearly</option>
                    <option value="5-Year">5-Year</option>
                    <option value="Lifetime">Lifetime</option>
                  </select>
                </div>
              )}

              {type === 'task' && (
                <label className="flex items-center gap-2 text-sm text-[var(--text)] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isBigThree}
                    onChange={(e) => setIsBigThree(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#1266F1]"
                  />
                  Pin to Today&apos;s Big 3
                </label>
              )}

              <div>
                <label className="input-label">Notes (Optional)</label>
                <textarea className="input-field min-h-[60px]" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Quick details..." />
              </div>
            </>
          )}

          <div className="flex items-center justify-between gap-2 pt-2">
            <Button variant="ghost" size="sm" onClick={() => onSelectType(null as unknown as QuickAddType)}>
              All Actions
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save'}
              </Button>
            </div>
          </div>
        </form>
      )}
    </Modal>
  );
}
