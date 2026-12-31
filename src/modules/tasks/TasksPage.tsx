import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  Plus,
  Search,
  CheckCircle2,
  Circle,
  Star,
  Flame,
  Edit3,
  Trash2,
  CheckSquare,
  Clock
} from 'lucide-react';
import { db } from '../../db/database';
import { formatRelativeDate, todayISO, uid } from '../../utils/format';
import { Badge, Button, Card, ConfirmDialog, EmptyState, Modal, SectionHeader, Tabs } from '../../components/ui';
import { useToast } from '../../components/ui/Toast';
import type { Priority, Task, TaskCategory, TaskStatus } from '../../types';

type TaskView = 'today' | 'upcoming' | 'overdue' | 'completed' | 'category' | 'all';

const CATEGORIES: TaskCategory[] = [
  'Education',
  'Career & Dev',
  'Freelancing',
  'Fitness',
  'YouTube',
  'Finance',
  'Personal'
];

const emptyTask = (): Partial<Task> => ({
  title: '',
  category: 'Education',
  priority: 'medium',
  status: 'todo',
  dueDate: todayISO(),
  isBigThree: false,
  isMIT: false,
  notes: ''
});

export function TasksPage() {
  const { showToast } = useToast();
  const today = todayISO();

  const tasks = useLiveQuery(() => db.tasks.toArray(), []) ?? [];
  const goals = useLiveQuery(() => db.goals.toArray(), []) ?? [];
  const projects = useLiveQuery(() => db.projects.toArray(), []) ?? [];

  const [view, setView] = useState<TaskView>('today');
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<string>('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Partial<Task>>(emptyTask());
  const [deleting, setDeleting] = useState<Task | null>(null);

  const counts = useMemo(() => ({
    today: tasks.filter((t) => t.dueDate === today && t.status !== 'completed').length,
    upcoming: tasks.filter((t) => t.dueDate > today && t.status !== 'completed').length,
    overdue: tasks.filter((t) => t.dueDate < today && t.status !== 'completed').length,
    completed: tasks.filter((t) => t.status === 'completed').length,
    all: tasks.length
  }), [tasks, today]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks
      .filter((t) => {
        if (view === 'today' && t.dueDate !== today) return false;
        if (view === 'upcoming' && !(t.dueDate > today && t.status !== 'completed')) return false;
        if (view === 'overdue' && !(t.dueDate < today && t.status !== 'completed')) return false;
        if (view === 'completed' && t.status !== 'completed') return false;
        if (catFilter !== 'ALL' && t.category !== catFilter) return false;
        if (q && !`${t.title} ${t.category} ${t.notes || ''}`.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => {
        if ((a.status === 'completed') !== (b.status === 'completed')) return a.status === 'completed' ? 1 : -1;
        if (a.isMIT !== b.isMIT) return a.isMIT ? -1 : 1;
        if (a.isBigThree !== b.isBigThree) return a.isBigThree ? -1 : 1;
        const pOrder: Record<Priority, number> = { urgent: 0, high: 1, medium: 2, low: 3 };
        if (pOrder[a.priority] !== pOrder[b.priority]) return pOrder[a.priority] - pOrder[b.priority];
        return a.dueDate.localeCompare(b.dueDate);
      });
  }, [tasks, view, catFilter, search, today]);

  const goalMap = useMemo(() => Object.fromEntries(goals.map((g) => [g.id, g.title])), [goals]);
  const projMap = useMemo(() => Object.fromEntries(projects.map((p) => [p.id, p.name])), [projects]);

  const openCreate = () => {
    setEditing(emptyTask());
    setModalOpen(true);
  };

  const openEdit = (t: Task) => {
    setEditing({ ...t });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing.title?.trim()) {
      showToast('Task name is required', 'error');
      return;
    }
    const now = new Date().toISOString();
    // Keep only one MIT at a time
    if (editing.isMIT) {
      const prevMITs = tasks.filter((t) => t.isMIT && t.id !== editing.id);
      for (const m of prevMITs) {
        await db.tasks.update(m.id, { isMIT: false });
      }
    }
    if (editing.id) {
      await db.tasks.update(editing.id, {
        ...editing,
        title: editing.title.trim(),
        completedAt: editing.status === 'completed' ? (editing.completedAt || now) : undefined,
        updatedAt: now
      });
      showToast('Task updated');
    } else {
      await db.tasks.add({
        id: uid('task'),
        title: editing.title.trim(),
        category: (editing.category || 'Personal') as TaskCategory,
        priority: (editing.priority || 'medium') as Priority,
        status: (editing.status || 'todo') as TaskStatus,
        dueDate: editing.dueDate || today,
        goalId: editing.goalId || undefined,
        projectId: editing.projectId || undefined,
        isBigThree: Boolean(editing.isBigThree),
        isMIT: Boolean(editing.isMIT),
        notes: editing.notes?.trim() || undefined,
        completedAt: editing.status === 'completed' ? now : undefined,
        createdAt: now,
        updatedAt: now
      });
      showToast('Task created');
    }
    setModalOpen(false);
  };

  const toggleDone = async (t: Task) => {
    const now = new Date().toISOString();
    const done = t.status === 'completed';
    await db.tasks.update(t.id, {
      status: done ? 'todo' : 'completed',
      completedAt: done ? undefined : now,
      updatedAt: now
    });
  };

  const toggleBigThree = async (t: Task) => {
    await db.tasks.update(t.id, { isBigThree: !t.isBigThree, updatedAt: new Date().toISOString() });
  };

  const toggleMIT = async (t: Task) => {
    const next = !t.isMIT;
    if (next) {
      for (const other of tasks.filter((x) => x.isMIT && x.id !== t.id)) {
        await db.tasks.update(other.id, { isMIT: false });
      }
    }
    await db.tasks.update(t.id, { isMIT: next, isBigThree: next ? true : t.isBigThree, updatedAt: new Date().toISOString() });
    showToast(next ? 'Pinned as Most Important Task' : 'Removed MIT pin', 'info');
  };

  const priorityTone = (p: Priority): 'red' | 'yellow' | 'blue' | 'slate' => {
    if (p === 'urgent') return 'red';
    if (p === 'high') return 'yellow';
    if (p === 'medium') return 'blue';
    return 'slate';
  };

  const renderTaskRow = (t: Task) => {
    const done = t.status === 'completed';
    const isOverdue = !done && t.dueDate < today;
    return (
      <div
        key={t.id}
        className={`life-card p-3.5 flex items-start gap-3 transition-all ${
          done ? 'opacity-65' : isOverdue ? 'border-rose-500/30' : ''
        }`}
      >
        <button onClick={() => toggleDone(t)} className="mt-0.5 shrink-0 cursor-pointer" aria-label="Toggle complete">
          {done ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
          ) : (
            <Circle className="w-5 h-5 text-[var(--text-muted)] hover:text-[#1266F1]" />
          )}
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className={`text-sm font-semibold leading-snug ${done ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text)]'}`}>
              {t.title}
            </p>
            <div className="flex items-center gap-0.5 shrink-0">
              <button
                onClick={() => toggleMIT(t)}
                className={`p-1.5 rounded-lg hover:bg-[var(--surface-muted)] cursor-pointer ${t.isMIT ? 'text-amber-500' : 'text-[var(--text-muted)]'}`}
                title="Set as Most Important Task"
              >
                <Star className={`w-3.5 h-3.5 ${t.isMIT ? 'fill-amber-500' : ''}`} />
              </button>
              <button
                onClick={() => toggleBigThree(t)}
                className={`p-1.5 rounded-lg hover:bg-[var(--surface-muted)] cursor-pointer ${t.isBigThree ? 'text-[#1266F1]' : 'text-[var(--text-muted)]'}`}
                title="Toggle Big 3"
              >
                <Flame className={`w-3.5 h-3.5 ${t.isBigThree ? 'fill-[#1266F1]/25' : ''}`} />
              </button>
              <button
                onClick={() => openEdit(t)}
                className="p-1.5 rounded-lg hover:bg-[var(--surface-muted)] text-[var(--text-muted)] cursor-pointer"
                title="Edit"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setDeleting(t)}
                className="p-1.5 rounded-lg hover:bg-rose-500/10 text-[var(--text-muted)] hover:text-rose-600 cursor-pointer"
                title="Delete"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          {t.notes && <p className="text-xs text-[var(--text-muted)] mt-1 line-clamp-2">{t.notes}</p>}
          <div className="flex flex-wrap items-center gap-1.5 mt-2">
            <Badge tone={priorityTone(t.priority)}>{t.priority}</Badge>
            <Badge tone="slate">{t.category}</Badge>
            {t.status === 'in_progress' && <Badge tone="cyan">In Progress</Badge>}
            <span className={`inline-flex items-center gap-1 text-[11px] font-medium ${isOverdue ? 'text-rose-600 dark:text-rose-400' : 'text-[var(--text-muted)]'}`}>
              <Clock className="w-3 h-3" /> {formatRelativeDate(t.dueDate)}
            </span>
            {t.goalId && goalMap[t.goalId] && (
              <span className="text-[11px] text-[#1266F1] dark:text-[#38A1FF] font-medium truncate max-w-[180px]">
                Goal: {goalMap[t.goalId]}
              </span>
            )}
            {t.projectId && projMap[t.projectId] && (
              <span className="text-[11px] text-violet-600 dark:text-violet-400 font-medium truncate max-w-[180px]">
                Project: {projMap[t.projectId]}
              </span>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div>
      <SectionHeader
        title="Task Manager"
        subtitle="Single central task database linked across goals & projects"
        action={
          <Button onClick={openCreate}>
            <Plus className="w-4 h-4" /> New Task
          </Button>
        }
      />

      <Tabs
        active={view}
        onChange={setView}
        items={[
          { id: 'today', label: 'Today', count: counts.today },
          { id: 'upcoming', label: 'Upcoming', count: counts.upcoming },
          { id: 'overdue', label: 'Overdue', count: counts.overdue },
          { id: 'completed', label: 'Completed', count: counts.completed },
          { id: 'category', label: 'By Category' },
          { id: 'all', label: 'All', count: counts.all }
        ]}
      />

      <div className="flex flex-col sm:flex-row gap-2.5 mb-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            className="input-field pl-10"
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="input-field sm:w-48" value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
          <option value="ALL">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No tasks in this view"
          description="Keep your head clear by capturing every important action in one central database."
          action={
            <Button onClick={openCreate}>
              <Plus className="w-4 h-4" /> Add Task
            </Button>
          }
        />
      ) : view === 'category' ? (
        <div className="space-y-5">
          {CATEGORIES.map((cat) => {
            const list = filtered.filter((t) => t.category === cat);
            if (list.length === 0) return null;
            return (
              <div key={cat}>
                <div className="flex items-center gap-2 mb-2.5">
                  <h3 className="text-sm font-bold text-[var(--text)]">{cat}</h3>
                  <Badge tone="blue">{list.length}</Badge>
                </div>
                <div className="space-y-2.5">{list.map(renderTaskRow)}</div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-2.5">{filtered.map(renderTaskRow)}</div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing.id ? 'Edit Task' : 'New Task'}
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div>
            <label className="input-label">Task Name</label>
            <input
              className="input-field"
              value={editing.title || ''}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              placeholder="What needs to get done?"
              required
              autoFocus
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="input-label">Category</label>
              <select
                className="input-field"
                value={editing.category || 'Education'}
                onChange={(e) => setEditing({ ...editing, category: e.target.value as TaskCategory })}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="input-label">Priority</label>
              <select
                className="input-field"
                value={editing.priority || 'medium'}
                onChange={(e) => setEditing({ ...editing, priority: e.target.value as Priority })}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="input-label">Status</label>
              <select
                className="input-field"
                value={editing.status || 'todo'}
                onChange={(e) => setEditing({ ...editing, status: e.target.value as TaskStatus })}
              >
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div>
              <label className="input-label">Due Date</label>
              <input
                type="date"
                className="input-field"
                value={editing.dueDate || today}
                onChange={(e) => setEditing({ ...editing, dueDate: e.target.value })}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="input-label">Related Goal</label>
              <select
                className="input-field"
                value={editing.goalId || ''}
                onChange={(e) => setEditing({ ...editing, goalId: e.target.value })}
              >
                <option value="">None</option>
                {goals.map((g) => (
                  <option key={g.id} value={g.id}>{g.title}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="input-label">Related Project</label>
              <select
                className="input-field"
                value={editing.projectId || ''}
                onChange={(e) => setEditing({ ...editing, projectId: e.target.value })}
              >
                <option value="">None</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex flex-wrap gap-5 pt-1">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.isBigThree)}
                onChange={(e) => setEditing({ ...editing, isBigThree: e.target.checked })}
                className="w-4 h-4 accent-[#1266F1]"
              />
              Today&apos;s Big 3
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.isMIT)}
                onChange={(e) => setEditing({ ...editing, isMIT: e.target.checked, isBigThree: e.target.checked ? true : editing.isBigThree })}
                className="w-4 h-4 accent-amber-500"
              />
              Most Important Task (MIT)
            </label>
          </div>
          <div>
            <label className="input-label">Notes</label>
            <textarea
              className="input-field min-h-[72px]"
              value={editing.notes || ''}
              onChange={(e) => setEditing({ ...editing, notes: e.target.value })}
              placeholder="Extra details, links, or checklist..."
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">{editing.id ? 'Update Task' : 'Create Task'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete Task"
        message={`Delete "${deleting?.title}"? This action cannot be undone.`}
        onCancel={() => setDeleting(null)}
        onConfirm={async () => {
          if (deleting) {
            await db.tasks.delete(deleting.id);
            showToast('Task deleted', 'info');
            setDeleting(null);
          }
        }}
      />
    </div>
  );
}
