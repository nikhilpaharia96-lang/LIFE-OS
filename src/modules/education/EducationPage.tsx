import React, { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import {
  Plus,
  FlaskConical,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Trash2,
  Edit3,
  BookOpen,
  AlertTriangle,
  FileText,
  CalendarDays,
  Award,
  RefreshCw
} from 'lucide-react';
import { db } from '../../db/database';
import { formatDate, formatDuration, todayISO, uid } from '../../utils/format';
import { Badge, Button, Card, EmptyState, Modal, SectionHeader, StatCard, Tabs } from '../../components/ui';
import { useToast } from '../../components/ui/Toast';
import type {
  AcademicNote,
  ExamRecord,
  Semester,
  StudySession,
  Subject,
  SyllabusTopic,
  TopicConfidence
} from '../../types';

type EduTab = 'overview' | 'syllabus' | 'study' | 'notes' | 'practicals' | 'exams';

const CONFIDENCE_META: Record<TopicConfidence, { label: string; tone: 'green' | 'yellow' | 'red'; dot: string; next: TopicConfidence }> = {
  green: { label: 'Strong', tone: 'green', dot: 'bg-emerald-500', next: 'yellow' },
  yellow: { label: 'Needs Revision', tone: 'yellow', dot: 'bg-amber-500', next: 'red' },
  red: { label: 'Weak', tone: 'red', dot: 'bg-rose-500', next: 'green' }
};

export function EducationPage() {
  const { showToast } = useToast();
  const semesters = useLiveQuery(() => db.semesters.toArray(), []) ?? [];
  const subjects = useLiveQuery(() => db.subjects.toArray(), []) ?? [];
  const topics = useLiveQuery(() => db.syllabusTopics.toArray(), []) ?? [];
  const sessions = useLiveQuery(() => db.studySessions.toArray(), []) ?? [];
  const notes = useLiveQuery(() => db.academicNotes.toArray(), []) ?? [];
  const exams = useLiveQuery(() => db.exams.toArray(), []) ?? [];

  const [tab, setTab] = useState<EduTab>('overview');
  const [selectedSem, setSelectedSem] = useState<string>('');
  const [selectedSub, setSelectedSub] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | TopicConfidence>('ALL');

  // Study timer
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerSubject, setTimerSubject] = useState('');
  const [timerTopic, setTimerTopic] = useState('');

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => setTimerSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  const currentSem = useMemo(
    () => semesters.find((s) => s.id === selectedSem) ?? semesters.find((s) => s.isCurrent) ?? semesters[0],
    [semesters, selectedSem]
  );

  const semSubjects = useMemo(
    () => (currentSem ? subjects.filter((s) => s.semesterId === currentSem.id) : subjects),
    [subjects, currentSem]
  );

  const subjectMap = useMemo(() => Object.fromEntries(subjects.map((s) => [s.id, s])), [subjects]);

  // Modals
  const [semModal, setSemModal] = useState(false);
  const [semForm, setSemForm] = useState<Partial<Semester>>({});
  const [subModal, setSubModal] = useState(false);
  const [subForm, setSubForm] = useState<Partial<Subject>>({});
  const [topicModal, setTopicModal] = useState(false);
  const [topicForm, setTopicForm] = useState<Partial<SyllabusTopic>>({});
  const [sessionModal, setSessionModal] = useState(false);
  const [sessionForm, setSessionForm] = useState<Partial<StudySession>>({});
  const [noteModal, setNoteModal] = useState(false);
  const [noteForm, setNoteForm] = useState<Partial<AcademicNote>>({});
  const [examModal, setExamModal] = useState(false);
  const [examForm, setExamForm] = useState<Partial<ExamRecord>>({});

  // Stats
  const stats = useMemo(() => {
    const green = topics.filter((t) => t.status === 'green').length;
    const yellow = topics.filter((t) => t.status === 'yellow').length;
    const red = topics.filter((t) => t.status === 'red').length;
    const totalMins = sessions.reduce((s, x) => s + x.durationMinutes, 0);
    const mocks = exams.filter((e) => e.kind === 'mock' && e.maxMarks && typeof e.scoredMarks === 'number');
    const avgPct = mocks.length
      ? Math.round(mocks.reduce((s, e) => s + ((e.scoredMarks! / e.maxMarks!) * 100), 0) / mocks.length)
      : 0;
    return { green, yellow, red, totalMins, avgPct };
  }, [topics, sessions, exams]);

  const subjectStudyChart = useMemo(
    () =>
      semSubjects.map((sub) => ({
        name: sub.code || sub.name.slice(0, 8),
        hours: Number((sessions.filter((s) => s.subjectId === sub.id).reduce((sum, x) => sum + x.durationMinutes, 0) / 60).toFixed(1))
      })),
    [semSubjects, sessions]
  );

  const filteredTopics = useMemo(
    () =>
      topics.filter((t) => {
        if (selectedSub !== 'ALL' && t.subjectId !== selectedSub) return false;
        if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;
        return true;
      }),
    [topics, selectedSub, statusFilter]
  );

  const saveTimerSession = async () => {
    const mins = Math.max(1, Math.round(timerSeconds / 60));
    const sid = timerSubject || semSubjects[0]?.id || subjects[0]?.id;
    if (!sid) {
      showToast('Add a subject first', 'error');
      return;
    }
    await db.studySessions.add({
      id: uid('ss'),
      subjectId: sid,
      topicTitle: timerTopic.trim() || undefined,
      date: todayISO(),
      durationMinutes: mins,
      focusRating: 4,
      notes: 'Logged via live study timer.',
      createdAt: new Date().toISOString()
    });
    setTimerRunning(false);
    setTimerSeconds(0);
    setTimerTopic('');
    showToast(`Saved ${mins}m study session!`);
  };

  const formatTimer = (sec: number) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div>
      <SectionHeader
        title="Education & Chemistry HQ"
        subtitle={currentSem ? `${currentSem.name} • ${currentSem.term}` : 'Manage semesters, syllabus, PYQs & exams'}
        action={
          <>
            <select
              className="input-field !py-2 !text-xs sm:!text-sm w-auto"
              value={currentSem?.id || ''}
              onChange={(e) => setSelectedSem(e.target.value)}
            >
              {semesters.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            <Button variant="outline" size="sm" onClick={() => { setSemForm({ isCurrent: false, term: 'B.Sc Chemistry Major' }); setSemModal(true); }}>
              + Semester
            </Button>
            <Button size="sm" onClick={() => { setSubForm({ semesterId: currentSem?.id || '', branch: 'Organic', credits: 4 }); setSubModal(true); }}>
              + Subject
            </Button>
          </>
        }
      />

      <Tabs
        active={tab}
        onChange={setTab}
        items={[
          { id: 'overview', label: 'Overview' },
          { id: 'syllabus', label: 'Syllabus Tracker', count: topics.length },
          { id: 'study', label: 'Study Timer & Logs', count: sessions.length },
          { id: 'notes', label: 'Notes & PYQs', count: notes.filter((n) => n.type !== 'practical').length },
          { id: 'practicals', label: 'Practicals', count: notes.filter((n) => n.type === 'practical').length },
          { id: 'exams', label: 'Exams & Marks', count: exams.length }
        ]}
      />

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <StatCard label="Strong (GREEN)" value={stats.green} sub="Mastered topics" icon={CheckCircle2} accent="green" />
            <StatCard label="Needs Revision (YELLOW)" value={stats.yellow} sub="Revise soon" icon={RefreshCw} accent="amber" />
            <StatCard label="Weak (RED)" value={stats.red} sub="Priority focus" icon={AlertTriangle} accent="rose" />
            <StatCard label="Mock Test Avg" value={stats.avgPct ? `${stats.avgPct}%` : '—'} sub={formatDuration(stats.totalMins) + ' studied'} icon={Award} accent="blue" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-bold">Subjects ({semSubjects.length})</h3>
                <Button size="sm" variant="secondary" onClick={() => { setTopicForm({ subjectId: semSubjects[0]?.id || '', unit: 'Unit 1', status: 'yellow', completed: false, revisionCount: 0 }); setTopicModal(true); }}>
                  <Plus className="w-3.5 h-3.5" /> Topic
                </Button>
              </div>
              {semSubjects.length === 0 ? (
                <p className="text-sm text-[var(--text-muted)] py-6 text-center">Add your semester subjects to begin tracking.</p>
              ) : (
                <div className="space-y-2.5">
                  {semSubjects.map((sub) => {
                    const st = topics.filter((t) => t.subjectId === sub.id);
                    const g = st.filter((t) => t.status === 'green').length;
                    const y = st.filter((t) => t.status === 'yellow').length;
                    const r = st.filter((t) => t.status === 'red').length;
                    return (
                      <div key={sub.id} className="p-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/50">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <Badge tone="blue">{sub.code}</Badge>
                              <span className="text-xs text-[var(--text-muted)]">{sub.branch} • {sub.credits} cr</span>
                            </div>
                            <p className="text-sm font-bold mt-1">{sub.name}</p>
                            {sub.professor && <p className="text-[11px] text-[var(--text-muted)]">{sub.professor}</p>}
                          </div>
                          <div className="flex gap-1">
                            <button onClick={() => { setSubForm({ ...sub }); setSubModal(true); }} className="p-1.5 rounded-lg hover:bg-[var(--surface)] text-[var(--text-muted)] cursor-pointer"><Edit3 className="w-3.5 h-3.5" /></button>
                            <button onClick={() => db.subjects.delete(sub.id)} className="p-1.5 rounded-lg hover:bg-rose-500/10 text-[var(--text-muted)] hover:text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 mt-2.5 text-[11px] font-semibold">
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">{g} Green</span>
                          <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300">{y} Yellow</span>
                          <span className="px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-700 dark:text-rose-300">{r} Red</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>

            <Card>
              <h3 className="text-base font-bold mb-1">Study Hours by Subject</h3>
              <p className="text-xs text-[var(--text-muted)] mb-4">Calculated live from logged study sessions</p>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={subjectStudyChart} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: '12px', background: '#0B1F4D', color: '#fff', border: 'none', fontSize: '12px' }} />
                    <Bar dataKey="hours" name="Hours" fill="#1266F1" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 pt-3 border-t border-[var(--border)]">
                <h4 className="text-xs font-bold uppercase tracking-wide text-rose-600 dark:text-rose-400 mb-2">
                  Weak Topics Needing Rescue ({stats.red})
                </h4>
                <div className="space-y-1.5">
                  {topics.filter((t) => t.status === 'red').slice(0, 4).map((t) => (
                    <div key={t.id} className="flex items-center justify-between text-xs p-2 rounded-xl bg-rose-500/8">
                      <span className="font-medium truncate pr-2">{t.title}</span>
                      <button
                        onClick={() => db.syllabusTopics.update(t.id, { status: 'yellow', revisionCount: t.revisionCount + 1, lastRevised: todayISO() })}
                        className="shrink-0 text-[11px] font-bold text-[#1266F1] dark:text-[#38A1FF] cursor-pointer"
                      >
                        Mark Revised →
                      </button>
                    </div>
                  ))}
                  {stats.red === 0 && <p className="text-xs text-emerald-600">Zero weak topics! Keep revising.</p>}
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* SYLLABUS TRACKER */}
      {tab === 'syllabus' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 justify-between">
            <div className="flex flex-wrap gap-2">
              <select className="input-field !w-auto !py-2 !text-xs" value={selectedSub} onChange={(e) => setSelectedSub(e.target.value)}>
                <option value="ALL">All Subjects</option>
                {subjects.map((s) => <option key={s.id} value={s.id}>{s.code} — {s.name}</option>)}
              </select>
              {(['ALL', 'red', 'yellow', 'green'] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                    statusFilter === st
                      ? 'bg-[#1266F1] text-white border-[#1266F1]'
                      : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)]'
                  }`}
                >
                  {st === 'ALL' ? 'All' : CONFIDENCE_META[st].label}
                </button>
              ))}
            </div>
            <Button size="sm" onClick={() => { setTopicForm({ subjectId: subjects[0]?.id || '', unit: 'Unit 1', status: 'yellow', completed: false, revisionCount: 0 }); setTopicModal(true); }}>
              <Plus className="w-4 h-4" /> Add Topic
            </Button>
          </div>

          {filteredTopics.length === 0 ? (
            <EmptyState icon={FlaskConical} title="No syllabus topics match" description="Add unit-wise Chemistry topics and color-code them GREEN, YELLOW, or RED." />
          ) : (
            <div className="space-y-2.5">
              {filteredTopics.map((t) => {
                const meta = CONFIDENCE_META[t.status];
                const sub = subjectMap[t.subjectId];
                return (
                  <Card key={t.id} className="p-3.5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          <Badge tone="slate">{sub?.code || 'SUB'} • {t.unit}</Badge>
                          <button
                            onClick={() => db.syllabusTopics.update(t.id, { status: meta.next })}
                            title="Tap to cycle status"
                            className="cursor-pointer"
                          >
                            <Badge tone={meta.tone}>
                              <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
                              {meta.label}
                            </Badge>
                          </button>
                          {t.pyqImportant && <Badge tone="purple">PYQ Imp</Badge>}
                        </div>
                        <p className={`text-sm font-bold ${t.completed ? 'text-[var(--text)]' : 'text-[var(--text)]'}`}>{t.title}</p>
                        {t.notes && <p className="text-xs text-[var(--text-muted)] mt-0.5">{t.notes}</p>}
                        <p className="text-[11px] text-[var(--text-muted)] mt-1">
                          Revisions: <strong>{t.revisionCount}</strong>{t.lastRevised ? ` • Last revised ${formatDate(t.lastRevised, { day: 'numeric', month: 'short' })}` : ''}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            db.syllabusTopics.update(t.id, { revisionCount: t.revisionCount + 1, lastRevised: todayISO(), completed: true });
                            showToast('Revision logged!');
                          }}
                        >
                          <RefreshCw className="w-3.5 h-3.5" /> +Revise
                        </Button>
                        <button onClick={() => { setTopicForm({ ...t }); setTopicModal(true); }} className="p-2 rounded-xl hover:bg-[var(--surface-muted)] text-[var(--text-muted)] cursor-pointer"><Edit3 className="w-3.5 h-3.5" /></button>
                        <button onClick={() => db.syllabusTopics.delete(t.id)} className="p-2 rounded-xl hover:bg-rose-500/10 text-[var(--text-muted)] hover:text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* STUDY TIMER & SESSIONS */}
      {tab === 'study' && (
        <div className="space-y-4">
          <Card className="bg-gradient-to-br from-[#0B1F4D] to-[#1266F1] text-white border-none">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-widest text-blue-200 font-semibold">Live Study Focus Timer</p>
                <p className="text-4xl sm:text-5xl font-black tabular-nums tracking-tight mt-1">{formatTimer(timerSeconds)}</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 flex-1 md:max-w-md">
                <select
                  className="rounded-xl px-3 py-2 bg-white/12 border border-white/20 text-white text-sm outline-none"
                  value={timerSubject || semSubjects[0]?.id || ''}
                  onChange={(e) => setTimerSubject(e.target.value)}
                >
                  {subjects.map((s) => <option key={s.id} value={s.id} className="text-slate-900">{s.name}</option>)}
                </select>
                <input
                  className="rounded-xl px-3 py-2 bg-white/12 border border-white/20 text-white placeholder:text-blue-200/70 text-sm outline-none flex-1"
                  placeholder="Topic..."
                  value={timerTopic}
                  onChange={(e) => setTimerTopic(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setTimerRunning((r) => !r)}
                  className="px-4 py-2.5 rounded-xl bg-white text-[#0B1F4D] font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {timerRunning ? <><Pause className="w-4 h-4" /> Pause</> : <><Play className="w-4 h-4" /> Start</>}
                </button>
                {timerSeconds > 0 && (
                  <>
                    <button onClick={saveTimerSession} className="px-3.5 py-2.5 rounded-xl bg-emerald-500 text-white font-semibold text-sm cursor-pointer">
                      Save
                    </button>
                    <button onClick={() => { setTimerRunning(false); setTimerSeconds(0); }} className="p-2.5 rounded-xl bg-white/15 hover:bg-white/25 cursor-pointer" title="Reset">
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            </div>
          </Card>

          <div className="flex justify-between items-center">
            <h3 className="text-base font-bold">Session History ({sessions.length})</h3>
            <Button size="sm" onClick={() => { setSessionForm({ subjectId: subjects[0]?.id || '', date: todayISO(), durationMinutes: 60, focusRating: 4 }); setSessionModal(true); }}>
              <Plus className="w-4 h-4" /> Manual Log
            </Button>
          </div>

          <div className="space-y-2">
            {[...sessions].sort((a, b) => b.date.localeCompare(a.date)).map((s) => (
              <Card key={s.id} className="p-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Badge tone="blue">{subjectMap[s.subjectId]?.code || 'Study'}</Badge>
                    <span className="text-xs text-[var(--text-muted)]">{formatDate(s.date)}</span>
                    <span className="text-xs text-amber-500">{'★'.repeat(s.focusRating)}</span>
                  </div>
                  <p className="text-sm font-bold mt-1 truncate">{s.topicTitle || subjectMap[s.subjectId]?.name || 'Study Session'}</p>
                  {s.notes && <p className="text-xs text-[var(--text-muted)]">{s.notes}</p>}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-sm font-bold tabular-nums text-[#1266F1] dark:text-[#38A1FF]">{formatDuration(s.durationMinutes)}</span>
                  <button onClick={() => db.studySessions.delete(s.id)} className="p-1.5 rounded-lg hover:bg-rose-500/10 text-[var(--text-muted)] hover:text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* NOTES & PYQs / PRACTICALS */}
      {(tab === 'notes' || tab === 'practicals') && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-base font-bold">{tab === 'practicals' ? 'Lab Practical Records' : 'Study Notes & PYQs'}</h3>
            <Button size="sm" onClick={() => { setNoteForm({ subjectId: subjects[0]?.id || '', type: tab === 'practicals' ? 'practical' : 'pyq', solved: false }); setNoteModal(true); }}>
              <Plus className="w-4 h-4" /> Add {tab === 'practicals' ? 'Practical' : 'Note / PYQ'}
            </Button>
          </div>
          {notes.filter((n) => (tab === 'practicals' ? n.type === 'practical' : n.type !== 'practical')).length === 0 ? (
            <EmptyState icon={FileText} title="No entries yet" description="Save key formulas, Previous Year Questions, or Chemistry lab records offline." />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {notes
                .filter((n) => (tab === 'practicals' ? n.type === 'practical' : n.type !== 'practical'))
                .map((n) => (
                  <Card key={n.id} className="flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap gap-1.5">
                        <Badge tone={n.type === 'pyq' ? 'purple' : n.type === 'practical' ? 'cyan' : 'blue'}>
                          {n.type.toUpperCase()}
                        </Badge>
                        <Badge tone="slate">{subjectMap[n.subjectId]?.code || 'SUB'}</Badge>
                        {n.yearOrExp && <Badge tone="yellow">{n.yearOrExp}</Badge>}
                      </div>
                      <div className="flex gap-1">
                        <button onClick={() => { setNoteForm({ ...n }); setNoteModal(true); }} className="p-1.5 rounded-lg hover:bg-[var(--surface-muted)] text-[var(--text-muted)] cursor-pointer"><Edit3 className="w-3.5 h-3.5" /></button>
                        <button onClick={() => db.academicNotes.delete(n.id)} className="p-1.5 rounded-lg hover:bg-rose-500/10 text-[var(--text-muted)] hover:text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </div>
                    <h4 className="text-sm font-bold leading-snug">{n.title}</h4>
                    <p className="text-xs text-[var(--text-muted)] whitespace-pre-line">{n.content}</p>
                    <div className="flex items-center justify-between pt-2 border-t border-[var(--border)] mt-auto">
                      <span className="text-[11px] text-[var(--text-muted)]">{n.tags || 'General'}</span>
                      <button
                        onClick={() => db.academicNotes.update(n.id, { solved: !n.solved, updatedAt: new Date().toISOString() })}
                        className="cursor-pointer"
                      >
                        <Badge tone={n.solved ? 'green' : 'slate'}>{n.solved ? 'Mastered' : 'Mark Solved'}</Badge>
                      </button>
                    </div>
                  </Card>
                ))}
            </div>
          )}
        </div>
      )}

      {/* EXAMS & MOCK TESTS */}
      {tab === 'exams' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-base font-bold">Exam Timetable &amp; Mock Marks</h3>
            <Button size="sm" onClick={() => { setExamForm({ subjectId: subjects[0]?.id || '', kind: 'exam', date: todayISO(), maxMarks: 50, status: 'upcoming' }); setExamModal(true); }}>
              <Plus className="w-4 h-4" /> Add Exam / Mock
            </Button>
          </div>
          {exams.length === 0 ? (
            <EmptyState icon={CalendarDays} title="No exams scheduled" description="Track exam dates, venues, mock tests, and marks." />
          ) : (
            <div className="space-y-2.5">
              {[...exams].sort((a, b) => a.date.localeCompare(b.date)).map((ex) => {
                const pct = ex.maxMarks && typeof ex.scoredMarks === 'number' ? Math.round((ex.scoredMarks / ex.maxMarks) * 100) : null;
                return (
                  <Card key={ex.id} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap gap-1.5 mb-1">
                        <Badge tone={ex.kind === 'exam' ? 'red' : 'blue'}>{ex.kind === 'exam' ? 'Exam' : 'Mock Test'}</Badge>
                        <Badge tone="slate">{subjectMap[ex.subjectId]?.code || 'SUB'}</Badge>
                        <Badge tone={ex.status === 'completed' ? 'green' : 'yellow'}>{ex.status}</Badge>
                      </div>
                      <h4 className="text-sm font-bold">{ex.title}</h4>
                      <p className="text-xs text-[var(--text-muted)]">
                        {formatDate(ex.date)}{ex.time ? ` • ${ex.time}` : ''}{ex.venue ? ` • ${ex.venue}` : ''}
                      </p>
                      {ex.notes && <p className="text-xs text-[var(--text-muted)] mt-0.5">{ex.notes}</p>}
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      {pct !== null && (
                        <div className="text-right">
                          <p className="text-base font-bold tabular-nums text-[#1266F1] dark:text-[#38A1FF]">{ex.scoredMarks}/{ex.maxMarks}</p>
                          <p className="text-[11px] font-semibold text-emerald-600">{pct}%</p>
                        </div>
                      )}
                      <button onClick={() => { setExamForm({ ...ex }); setExamModal(true); }} className="p-2 rounded-xl hover:bg-[var(--surface-muted)] text-[var(--text-muted)] cursor-pointer"><Edit3 className="w-3.5 h-3.5" /></button>
                      <button onClick={() => db.exams.delete(ex.id)} className="p-2 rounded-xl hover:bg-rose-500/10 text-[var(--text-muted)] hover:text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* MODALS */}
      <Modal open={semModal} onClose={() => setSemModal(false)} title="Add Semester">
        <form className="space-y-3" onSubmit={async (e) => {
          e.preventDefault();
          if (!semForm.name?.trim()) return;
          const id = uid('sem');
          await db.semesters.add({ id, name: semForm.name.trim(), term: semForm.term || 'B.Sc Chemistry Major', isCurrent: Boolean(semForm.isCurrent), targetSGPA: Number(semForm.targetSGPA || 0) || undefined });
          setSelectedSem(id);
          setSemModal(false);
          showToast('Semester created');
        }}>
          <div><label className="input-label">Semester Name</label><input className="input-field" placeholder="e.g., 5th Semester" value={semForm.name || ''} onChange={(e) => setSemForm({ ...semForm, name: e.target.value })} required /></div>
          <div><label className="input-label">Degree / Term</label><input className="input-field" value={semForm.term || ''} onChange={(e) => setSemForm({ ...semForm, term: e.target.value })} /></div>
          <div><label className="input-label">Target SGPA</label><input type="number" step="0.1" className="input-field" value={semForm.targetSGPA || ''} onChange={(e) => setSemForm({ ...semForm, targetSGPA: Number(e.target.value) })} /></div>
          <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setSemModal(false)}>Cancel</Button><Button type="submit">Save</Button></div>
        </form>
      </Modal>

      <Modal open={subModal} onClose={() => setSubModal(false)} title={subForm.id ? 'Edit Subject' : 'Add Subject'}>
        <form className="space-y-3" onSubmit={async (e) => {
          e.preventDefault();
          if (!subForm.name?.trim()) return;
          if (subForm.id) {
            await db.subjects.update(subForm.id, subForm);
            showToast('Subject updated');
          } else {
            await db.subjects.add({
              id: uid('sub'),
              semesterId: subForm.semesterId || currentSem?.id || '',
              code: subForm.code?.trim() || 'CHEM',
              name: subForm.name.trim(),
              branch: (subForm.branch || 'Organic') as Subject['branch'],
              credits: Number(subForm.credits || 4),
              professor: subForm.professor
            });
            showToast('Subject added');
          }
          setSubModal(false);
        }}>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="input-label">Code</label><input className="input-field" placeholder="CHEM-405" value={subForm.code || ''} onChange={(e) => setSubForm({ ...subForm, code: e.target.value })} required /></div>
            <div><label className="input-label">Branch</label><select className="input-field" value={subForm.branch || 'Organic'} onChange={(e) => setSubForm({ ...subForm, branch: e.target.value as Subject['branch'] })}><option>Organic</option><option>Inorganic</option><option>Physical</option><option>Analytical</option><option>Elective</option><option>Practical</option></select></div>
          </div>
          <div><label className="input-label">Subject Name</label><input className="input-field" value={subForm.name || ''} onChange={(e) => setSubForm({ ...subForm, name: e.target.value })} required /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="input-label">Credits</label><input type="number" className="input-field" value={subForm.credits || 4} onChange={(e) => setSubForm({ ...subForm, credits: Number(e.target.value) })} /></div>
            <div><label className="input-label">Professor</label><input className="input-field" value={subForm.professor || ''} onChange={(e) => setSubForm({ ...subForm, professor: e.target.value })} /></div>
          </div>
          <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setSubModal(false)}>Cancel</Button><Button type="submit">Save Subject</Button></div>
        </form>
      </Modal>

      <Modal open={topicModal} onClose={() => setTopicModal(false)} title={topicForm.id ? 'Edit Syllabus Topic' : 'Add Syllabus Topic'}>
        <form className="space-y-3" onSubmit={async (e) => {
          e.preventDefault();
          if (!topicForm.title?.trim()) return;
          if (topicForm.id) {
            await db.syllabusTopics.update(topicForm.id, topicForm);
            showToast('Topic updated');
          } else {
            await db.syllabusTopics.add({
              id: uid('top'),
              subjectId: topicForm.subjectId || subjects[0]?.id || '',
              unit: topicForm.unit || 'Unit 1',
              title: topicForm.title.trim(),
              status: (topicForm.status || 'yellow') as TopicConfidence,
              completed: Boolean(topicForm.completed),
              revisionCount: Number(topicForm.revisionCount || 0),
              pyqImportant: Boolean(topicForm.pyqImportant),
              notes: topicForm.notes
            });
            showToast('Topic added');
          }
          setTopicModal(false);
        }}>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="input-label">Subject</label><select className="input-field" value={topicForm.subjectId || ''} onChange={(e) => setTopicForm({ ...topicForm, subjectId: e.target.value })}>{subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
            <div><label className="input-label">Unit</label><input className="input-field" placeholder="Unit 1" value={topicForm.unit || ''} onChange={(e) => setTopicForm({ ...topicForm, unit: e.target.value })} /></div>
          </div>
          <div><label className="input-label">Topic Title</label><input className="input-field" value={topicForm.title || ''} onChange={(e) => setTopicForm({ ...topicForm, title: e.target.value })} required /></div>
          <div>
            <label className="input-label">Confidence Status</label>
            <select className="input-field" value={topicForm.status || 'yellow'} onChange={(e) => setTopicForm({ ...topicForm, status: e.target.value as TopicConfidence })}>
              <option value="green">GREEN — Strong</option>
              <option value="yellow">YELLOW — Needs Revision</option>
              <option value="red">RED — Weak</option>
            </select>
          </div>
          <label className="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" checked={Boolean(topicForm.pyqImportant)} onChange={(e) => setTopicForm({ ...topicForm, pyqImportant: e.target.checked })} className="w-4 h-4 accent-[#1266F1]" /> Frequently asked in PYQs</label>
          <div><label className="input-label">Notes</label><textarea className="input-field min-h-[60px]" value={topicForm.notes || ''} onChange={(e) => setTopicForm({ ...topicForm, notes: e.target.value })} /></div>
          <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setTopicModal(false)}>Cancel</Button><Button type="submit">Save Topic</Button></div>
        </form>
      </Modal>

      <Modal open={sessionModal} onClose={() => setSessionModal(false)} title="Log Study Session">
        <form className="space-y-3" onSubmit={async (e) => {
          e.preventDefault();
          await db.studySessions.add({
            id: uid('ss'),
            subjectId: sessionForm.subjectId || subjects[0]?.id || '',
            topicTitle: sessionForm.topicTitle,
            date: sessionForm.date || todayISO(),
            durationMinutes: Number(sessionForm.durationMinutes || 45),
            focusRating: Number(sessionForm.focusRating || 4),
            notes: sessionForm.notes,
            createdAt: new Date().toISOString()
          });
          setSessionModal(false);
          showToast('Study session logged');
        }}>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="input-label">Subject</label><select className="input-field" value={sessionForm.subjectId || ''} onChange={(e) => setSessionForm({ ...sessionForm, subjectId: e.target.value })}>{subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
            <div><label className="input-label">Duration (mins)</label><input type="number" className="input-field" value={sessionForm.durationMinutes || 45} onChange={(e) => setSessionForm({ ...sessionForm, durationMinutes: Number(e.target.value) })} /></div>
          </div>
          <div><label className="input-label">Topic</label><input className="input-field" value={sessionForm.topicTitle || ''} onChange={(e) => setSessionForm({ ...sessionForm, topicTitle: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="input-label">Date</label><input type="date" className="input-field" value={sessionForm.date || todayISO()} onChange={(e) => setSessionForm({ ...sessionForm, date: e.target.value })} /></div>
            <div><label className="input-label">Focus (1-5)</label><input type="number" min={1} max={5} className="input-field" value={sessionForm.focusRating || 4} onChange={(e) => setSessionForm({ ...sessionForm, focusRating: Number(e.target.value) })} /></div>
          </div>
          <div><label className="input-label">Notes</label><textarea className="input-field" value={sessionForm.notes || ''} onChange={(e) => setSessionForm({ ...sessionForm, notes: e.target.value })} /></div>
          <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setSessionModal(false)}>Cancel</Button><Button type="submit">Save Session</Button></div>
        </form>
      </Modal>

      <Modal open={noteModal} onClose={() => setNoteModal(false)} title={noteForm.id ? 'Edit Academic Record' : 'Add Note / PYQ / Practical'}>
        <form className="space-y-3" onSubmit={async (e) => {
          e.preventDefault();
          if (!noteForm.title?.trim()) return;
          const now = new Date().toISOString();
          if (noteForm.id) {
            await db.academicNotes.update(noteForm.id, { ...noteForm, updatedAt: now });
          } else {
            await db.academicNotes.add({
              id: uid('an'),
              subjectId: noteForm.subjectId || subjects[0]?.id || '',
              type: (noteForm.type || 'note') as AcademicNote['type'],
              title: noteForm.title.trim(),
              yearOrExp: noteForm.yearOrExp,
              content: noteForm.content || '',
              tags: noteForm.tags,
              solved: Boolean(noteForm.solved),
              createdAt: now,
              updatedAt: now
            });
          }
          setNoteModal(false);
          showToast('Saved academic record');
        }}>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="input-label">Type</label><select className="input-field" value={noteForm.type || 'note'} onChange={(e) => setNoteForm({ ...noteForm, type: e.target.value as AcademicNote['type'] })}><option value="note">Study Note</option><option value="pyq">PYQ</option><option value="practical">Practical Record</option></select></div>
            <div><label className="input-label">Subject</label><select className="input-field" value={noteForm.subjectId || ''} onChange={(e) => setNoteForm({ ...noteForm, subjectId: e.target.value })}>{subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
          </div>
          <div><label className="input-label">Title / Question</label><input className="input-field" value={noteForm.title || ''} onChange={(e) => setNoteForm({ ...noteForm, title: e.target.value })} required /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="input-label">Year / Lab Exp #</label><input className="input-field" placeholder="e.g., 2024 PYQ / Exp #4" value={noteForm.yearOrExp || ''} onChange={(e) => setNoteForm({ ...noteForm, yearOrExp: e.target.value })} /></div>
            <div><label className="input-label">Tags</label><input className="input-field" placeholder="mechanism,5-marks" value={noteForm.tags || ''} onChange={(e) => setNoteForm({ ...noteForm, tags: e.target.value })} /></div>
          </div>
          <div><label className="input-label">Content / Answer / Observations</label><textarea className="input-field min-h-[110px]" value={noteForm.content || ''} onChange={(e) => setNoteForm({ ...noteForm, content: e.target.value })} /></div>
          <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setNoteModal(false)}>Cancel</Button><Button type="submit">Save</Button></div>
        </form>
      </Modal>

      <Modal open={examModal} onClose={() => setExamModal(false)} title={examForm.id ? 'Edit Exam / Mock' : 'Add Exam / Mock Test'}>
        <form className="space-y-3" onSubmit={async (e) => {
          e.preventDefault();
          if (!examForm.title?.trim()) return;
          if (examForm.id) {
            await db.exams.update(examForm.id, examForm);
          } else {
            await db.exams.add({
              id: uid('ex'),
              subjectId: examForm.subjectId || subjects[0]?.id || '',
              kind: (examForm.kind || 'exam') as ExamRecord['kind'],
              title: examForm.title.trim(),
              date: examForm.date || todayISO(),
              time: examForm.time,
              venue: examForm.venue,
              maxMarks: examForm.maxMarks ? Number(examForm.maxMarks) : undefined,
              scoredMarks: examForm.scoredMarks !== undefined && `${examForm.scoredMarks}` !== '' ? Number(examForm.scoredMarks) : undefined,
              status: (examForm.status || 'upcoming') as ExamRecord['status'],
              notes: examForm.notes
            });
          }
          setExamModal(false);
          showToast('Saved exam record');
        }}>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="input-label">Type</label><select className="input-field" value={examForm.kind || 'exam'} onChange={(e) => setExamForm({ ...examForm, kind: e.target.value as ExamRecord['kind'] })}><option value="exam">Exam Timetable</option><option value="mock">Mock Test</option></select></div>
            <div><label className="input-label">Subject</label><select className="input-field" value={examForm.subjectId || ''} onChange={(e) => setExamForm({ ...examForm, subjectId: e.target.value })}>{subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
          </div>
          <div><label className="input-label">Title</label><input className="input-field" value={examForm.title || ''} onChange={(e) => setExamForm({ ...examForm, title: e.target.value })} required /></div>
          <div className="grid grid-cols-3 gap-2">
            <div><label className="input-label">Date</label><input type="date" className="input-field" value={examForm.date || todayISO()} onChange={(e) => setExamForm({ ...examForm, date: e.target.value })} /></div>
            <div><label className="input-label">Time</label><input className="input-field" placeholder="10:00 AM" value={examForm.time || ''} onChange={(e) => setExamForm({ ...examForm, time: e.target.value })} /></div>
            <div><label className="input-label">Venue</label><input className="input-field" placeholder="Hall A" value={examForm.venue || ''} onChange={(e) => setExamForm({ ...examForm, venue: e.target.value })} /></div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div><label className="input-label">Max Marks</label><input type="number" className="input-field" value={examForm.maxMarks ?? ''} onChange={(e) => setExamForm({ ...examForm, maxMarks: Number(e.target.value) })} /></div>
            <div><label className="input-label">Scored</label><input type="number" className="input-field" value={examForm.scoredMarks ?? ''} onChange={(e) => setExamForm({ ...examForm, scoredMarks: e.target.value === '' ? undefined : Number(e.target.value) })} /></div>
            <div><label className="input-label">Status</label><select className="input-field" value={examForm.status || 'upcoming'} onChange={(e) => setExamForm({ ...examForm, status: e.target.value as ExamRecord['status'] })}><option value="upcoming">Upcoming</option><option value="completed">Completed</option></select></div>
          </div>
          <div><label className="input-label">Notes</label><textarea className="input-field" value={examForm.notes || ''} onChange={(e) => setExamForm({ ...examForm, notes: e.target.value })} /></div>
          <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setExamModal(false)}>Cancel</Button><Button type="submit">Save</Button></div>
        </form>
      </Modal>
    </div>
  );
}
