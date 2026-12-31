import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import { Plus, Youtube, Eye, Users, Trash2, Edit3, ArrowRight, CheckCircle2, Film } from 'lucide-react';
import { db } from '../../db/database';
import { formatDate, todayISO, uid } from '../../utils/format';
import { Badge, Button, Card, EmptyState, Modal, SectionHeader, StatCard, Tabs } from '../../components/ui';
import { useToast } from '../../components/ui/Toast';
import type { ChannelSnapshot, VideoStage, YouTubeVideo } from '../../types';

const STAGES: VideoStage[] = ['idea', 'research', 'scripting', 'recording', 'editing', 'thumbnail', 'scheduled', 'published'];
const STAGE_LABELS: Record<VideoStage, string> = {
  idea: 'Idea',
  research: 'Research',
  scripting: 'Scripting',
  recording: 'Recording',
  editing: 'Editing',
  thumbnail: 'Thumbnail',
  scheduled: 'Scheduled',
  published: 'Published'
};

export function YouTubePage() {
  const { showToast } = useToast();
  const videos = useLiveQuery(() => db.videos.toArray(), []) ?? [];
  const snapshots = useLiveQuery(() => db.channelSnapshots.toArray(), []) ?? [];

  const [tab, setTab] = useState<'pipeline' | 'calendar' | 'published' | 'growth'>('pipeline');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<Partial<YouTubeVideo>>({});
  const [snapModal, setSnapModal] = useState(false);
  const [snapForm, setSnapForm] = useState<Partial<ChannelSnapshot>>({});

  const stats = useMemo(() => {
    const published = videos.filter((v) => v.stage === 'published');
    const latestSnap = [...snapshots].sort((a, b) => b.date.localeCompare(a.date))[0];
    const totalViews = published.reduce((s, v) => s + v.views, 0);
    return {
      subs: latestSnap?.subscribers ?? published.reduce((s, v) => s + v.subscribersGained, 0),
      views: latestSnap?.totalViews ?? totalViews,
      inPipeline: videos.filter((v) => v.stage !== 'published').length,
      publishedCount: published.length
    };
  }, [videos, snapshots]);

  const growthSeries = useMemo(
    () =>
      [...snapshots]
        .sort((a, b) => a.date.localeCompare(b.date))
        .map((s) => ({ date: formatDate(s.date, { day: 'numeric', month: 'short' }), subs: s.subscribers, views: s.totalViews })),
    [snapshots]
  );

  const advanceStage = async (v: YouTubeVideo) => {
    const idx = STAGES.indexOf(v.stage);
    if (idx >= STAGES.length - 1) return;
    const next = STAGES[idx + 1];
    await db.videos.update(v.id, {
      stage: next,
      publishedDate: next === 'published' ? todayISO() : v.publishedDate,
      editingDone: ['thumbnail', 'scheduled', 'published'].includes(next) ? true : v.editingDone,
      updatedAt: new Date().toISOString()
    });
    showToast(`Moved to ${STAGE_LABELS[next]}`);
  };

  return (
    <div>
      <SectionHeader
        title="YouTube & Content Studio"
        subtitle="Ideas, scripts, editing pipeline & audience growth tracker"
        action={
          <Button size="sm" onClick={() => { setForm({ stage: 'idea', series: 'Web Dev', editingDone: false, thumbnailDone: false, views: 0, likes: 0, comments: 0, subscribersGained: 0 }); setModalOpen(true); }}>
            <Plus className="w-4 h-4" /> New Video
          </Button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <StatCard label="Subscribers" value={stats.subs.toLocaleString('en-IN')} icon={Users} accent="blue" />
        <StatCard label="Total Views" value={stats.views.toLocaleString('en-IN')} icon={Eye} accent="purple" />
        <StatCard label="In Pipeline" value={stats.inPipeline} icon={Film} accent="amber" />
        <StatCard label="Published" value={stats.publishedCount} icon={Youtube} accent="rose" />
      </div>

      <Tabs
        active={tab}
        onChange={setTab}
        items={[
          { id: 'pipeline', label: 'Pipeline & Scripts', count: stats.inPipeline },
          { id: 'calendar', label: 'Content Calendar' },
          { id: 'published', label: 'Published Videos', count: stats.publishedCount },
          { id: 'growth', label: 'Channel Analytics' }
        ]}
      />

      {tab === 'pipeline' && (
        <div className="space-y-3">
          {videos.filter((v) => v.stage !== 'published').length === 0 ? (
            <EmptyState icon={Youtube} title="Pipeline is empty" description="Capture video ideas, research notes & scripts." />
          ) : (
            videos
              .filter((v) => v.stage !== 'published')
              .map((v) => (
                <Card key={v.id} className="space-y-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap gap-1.5 mb-1">
                        <Badge tone="blue">{STAGE_LABELS[v.stage]}</Badge>
                        <Badge tone="slate">{v.series}</Badge>
                        {v.scheduledDate && <span className="text-[11px] text-[var(--text-muted)]">Target: {formatDate(v.scheduledDate)}</span>}
                      </div>
                      <h3 className="text-base font-bold">{v.title}</h3>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <Button size="sm" variant="secondary" onClick={() => advanceStage(v)}>
                        <ArrowRight className="w-3.5 h-3.5" /> Next
                      </Button>
                      <button onClick={() => { setForm({ ...v }); setModalOpen(true); }} className="p-2 rounded-xl hover:bg-[var(--surface-muted)] text-[var(--text-muted)] cursor-pointer"><Edit3 className="w-3.5 h-3.5" /></button>
                      <button onClick={() => db.videos.delete(v.id)} className="p-2 rounded-xl hover:bg-rose-500/10 text-[var(--text-muted)] hover:text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                  {(v.researchNotes || v.script) && (
                    <div className="p-3 rounded-xl bg-[var(--surface-muted)]/60 text-xs text-[var(--text-muted)] space-y-1">
                      {v.researchNotes && <p><strong className="text-[var(--text)]">Research:</strong> {v.researchNotes}</p>}
                      {v.script && <p className="line-clamp-3 whitespace-pre-line"><strong className="text-[var(--text)]">Script:</strong> {v.script}</p>}
                    </div>
                  )}
                  <div className="flex items-center gap-4 text-xs">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input type="checkbox" checked={v.editingDone} onChange={(e) => db.videos.update(v.id, { editingDone: e.target.checked })} className="accent-[#1266F1]" />
                      Editing Done
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input type="checkbox" checked={v.thumbnailDone} onChange={(e) => db.videos.update(v.id, { thumbnailDone: e.target.checked })} className="accent-[#1266F1]" />
                      Thumbnail Ready
                    </label>
                  </div>
                </Card>
              ))
          )}
        </div>
      )}

      {tab === 'calendar' && (
        <div className="space-y-2.5">
          {videos
            .filter((v) => v.scheduledDate || v.publishedDate)
            .sort((a, b) => (a.scheduledDate || a.publishedDate || '').localeCompare(b.scheduledDate || b.publishedDate || ''))
            .map((v) => (
              <Card key={v.id} className="p-3.5 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[#1266F1] dark:text-[#38A1FF]">
                    {formatDate(v.scheduledDate || v.publishedDate)}
                  </p>
                  <p className="text-sm font-bold">{v.title}</p>
                  <p className="text-[11px] text-[var(--text-muted)]">{v.series}</p>
                </div>
                <Badge tone={v.stage === 'published' ? 'green' : 'purple'}>{STAGE_LABELS[v.stage]}</Badge>
              </Card>
            ))}
        </div>
      )}

      {tab === 'published' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {videos
            .filter((v) => v.stage === 'published')
            .sort((a, b) => (b.publishedDate || '').localeCompare(a.publishedDate || ''))
            .map((v) => (
              <Card key={v.id} className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Badge tone="green"><CheckCircle2 className="w-3 h-3" /> Published</Badge>
                    <h4 className="text-sm font-bold mt-1">{v.title}</h4>
                    <p className="text-[11px] text-[var(--text-muted)]">{v.series} • {formatDate(v.publishedDate)}</p>
                  </div>
                  <button onClick={() => { setForm({ ...v }); setModalOpen(true); }} className="p-1.5 rounded-lg hover:bg-[var(--surface-muted)] text-[var(--text-muted)] cursor-pointer"><Edit3 className="w-3.5 h-3.5" /></button>
                </div>
                <div className="grid grid-cols-4 gap-2 pt-2 border-t border-[var(--border)] text-center">
                  <div><p className="text-xs font-bold tabular-nums">{v.views}</p><p className="text-[10px] text-[var(--text-muted)]">Views</p></div>
                  <div><p className="text-xs font-bold tabular-nums">{v.likes}</p><p className="text-[10px] text-[var(--text-muted)]">Likes</p></div>
                  <div><p className="text-xs font-bold tabular-nums">{v.comments}</p><p className="text-[10px] text-[var(--text-muted)]">Comments</p></div>
                  <div><p className="text-xs font-bold tabular-nums text-emerald-600">+{v.subscribersGained}</p><p className="text-[10px] text-[var(--text-muted)]">Subs</p></div>
                </div>
              </Card>
            ))}
        </div>
      )}

      {tab === 'growth' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button size="sm" onClick={() => { setSnapForm({ date: todayISO(), subscribers: stats.subs, totalViews: stats.views }); setSnapModal(true); }}>
              <Plus className="w-4 h-4" /> Log Channel Snapshot
            </Button>
          </div>
          <Card>
            <h3 className="text-base font-bold mb-3">Subscriber Growth</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={growthSeries} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: '12px', background: '#0B1F4D', color: '#fff', border: 'none', fontSize: '12px' }} />
                  <Area type="monotone" dataKey="subs" name="Subscribers" stroke="#1266F1" fill="#38A1FF" fillOpacity={0.22} strokeWidth={3} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={form.id ? 'Edit Video' : 'New Video Idea'} maxWidth="max-w-xl">
        <form className="space-y-3" onSubmit={async (e) => {
          e.preventDefault();
          if (!form.title?.trim()) return;
          const now = new Date().toISOString();
          if (form.id) await db.videos.update(form.id, { ...form, updatedAt: now });
          else await db.videos.add({
            id: uid('vid'),
            title: form.title.trim(),
            series: form.series || 'General',
            stage: (form.stage || 'idea') as VideoStage,
            scheduledDate: form.scheduledDate,
            publishedDate: form.stage === 'published' ? (form.publishedDate || todayISO()) : form.publishedDate,
            researchNotes: form.researchNotes,
            script: form.script,
            editingDone: Boolean(form.editingDone),
            thumbnailDone: Boolean(form.thumbnailDone),
            views: Number(form.views || 0),
            likes: Number(form.likes || 0),
            comments: Number(form.comments || 0),
            subscribersGained: Number(form.subscribersGained || 0),
            createdAt: now,
            updatedAt: now
          });
          setModalOpen(false); showToast('Video saved');
        }}>
          <div><label className="input-label">Video Title</label><input className="input-field" value={form.title || ''} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></div>
          <div className="grid grid-cols-3 gap-2">
            <div><label className="input-label">Series</label><input className="input-field" value={form.series || ''} onChange={(e) => setForm({ ...form, series: e.target.value })} /></div>
            <div><label className="input-label">Stage</label><select className="input-field" value={form.stage || 'idea'} onChange={(e) => setForm({ ...form, stage: e.target.value as VideoStage })}>{STAGES.map((s) => <option key={s} value={s}>{STAGE_LABELS[s]}</option>)}</select></div>
            <div><label className="input-label">Target Date</label><input type="date" className="input-field" value={form.scheduledDate || ''} onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })} /></div>
          </div>
          <div><label className="input-label">Research Notes</label><textarea className="input-field min-h-[64px]" value={form.researchNotes || ''} onChange={(e) => setForm({ ...form, researchNotes: e.target.value })} /></div>
          <div><label className="input-label">Script</label><textarea className="input-field min-h-[110px]" value={form.script || ''} onChange={(e) => setForm({ ...form, script: e.target.value })} /></div>
          {form.stage === 'published' && (
            <div className="grid grid-cols-4 gap-2">
              <div><label className="input-label">Views</label><input type="number" className="input-field" value={form.views ?? 0} onChange={(e) => setForm({ ...form, views: Number(e.target.value) })} /></div>
              <div><label className="input-label">Likes</label><input type="number" className="input-field" value={form.likes ?? 0} onChange={(e) => setForm({ ...form, likes: Number(e.target.value) })} /></div>
              <div><label className="input-label">Comments</label><input type="number" className="input-field" value={form.comments ?? 0} onChange={(e) => setForm({ ...form, comments: Number(e.target.value) })} /></div>
              <div><label className="input-label">Subs +</label><input type="number" className="input-field" value={form.subscribersGained ?? 0} onChange={(e) => setForm({ ...form, subscribersGained: Number(e.target.value) })} /></div>
            </div>
          )}
          <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button><Button type="submit">Save Video</Button></div>
        </form>
      </Modal>

      <Modal open={snapModal} onClose={() => setSnapModal(false)} title="Log Channel Snapshot">
        <form className="space-y-3" onSubmit={async (e) => {
          e.preventDefault();
          await db.channelSnapshots.add({ id: uid('cs'), date: snapForm.date || todayISO(), subscribers: Number(snapForm.subscribers || 0), totalViews: Number(snapForm.totalViews || 0) });
          setSnapModal(false); showToast('Snapshot saved');
        }}>
          <div><label className="input-label">Date</label><input type="date" className="input-field" value={snapForm.date || todayISO()} onChange={(e) => setSnapForm({ ...snapForm, date: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="input-label">Subscribers</label><input type="number" className="input-field" value={snapForm.subscribers ?? 0} onChange={(e) => setSnapForm({ ...snapForm, subscribers: Number(e.target.value) })} /></div>
            <div><label className="input-label">Total Views</label><input type="number" className="input-field" value={snapForm.totalViews ?? 0} onChange={(e) => setSnapForm({ ...snapForm, totalViews: Number(e.target.value) })} /></div>
          </div>
          <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setSnapModal(false)}>Cancel</Button><Button type="submit">Save</Button></div>
        </form>
      </Modal>
    </div>
  );
}
