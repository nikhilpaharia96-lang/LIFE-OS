import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  Plus,
  Code2,
  Briefcase,
  FolderKanban,
  FileSpreadsheet,
  ExternalLink,
  Trash2,
  Edit3,
  CheckCircle2,
  IndianRupee,
  ArrowRight
} from 'lucide-react';
import { db } from '../../db/database';
import { formatDate, formatINR, offsetDateISO, todayISO, uid } from '../../utils/format';
import { Badge, Button, Card, EmptyState, Modal, SectionHeader, StatCard, Tabs } from '../../components/ui';
import { useToast } from '../../components/ui/Toast';
import type {
  ClientLead,
  DevProject,
  LeadStage,
  QuotationPayment,
  RoadmapStep,
  SkillItem
} from '../../types';

type BizTab = 'skills' | 'roadmap' | 'projects' | 'crm' | 'billing';

export function SkillsBusinessPage() {
  const { showToast } = useToast();
  const skills = useLiveQuery(() => db.skills.toArray(), []) ?? [];
  const roadmap = useLiveQuery(() => db.roadmapSteps.toArray(), []) ?? [];
  const projects = useLiveQuery(() => db.projects.toArray(), []) ?? [];
  const clients = useLiveQuery(() => db.clients.toArray(), []) ?? [];
  const quotations = useLiveQuery(() => db.quotations.toArray(), []) ?? [];

  const [tab, setTab] = useState<BizTab>('skills');

  const [skillModal, setSkillModal] = useState(false);
  const [skillForm, setSkillForm] = useState<Partial<SkillItem>>({});
  const [roadModal, setRoadModal] = useState(false);
  const [roadForm, setRoadForm] = useState<Partial<RoadmapStep>>({});
  const [projModal, setProjModal] = useState(false);
  const [projForm, setProjForm] = useState<Partial<DevProject>>({});
  const [clientModal, setClientModal] = useState(false);
  const [clientForm, setClientForm] = useState<Partial<ClientLead>>({});
  const [quoteModal, setQuoteModal] = useState(false);
  const [quoteForm, setQuoteForm] = useState<Partial<QuotationPayment>>({});

  const bizStats = useMemo(() => {
    const paidTotal = quotations.filter((q) => q.status === 'paid').reduce((s, q) => s + q.amount, 0);
    const pendingTotal = quotations
      .filter((q) => q.type === 'invoice' && (q.status === 'pending' || q.status === 'overdue'))
      .reduce((s, q) => s + q.amount, 0);
    const pipelineValue = clients
      .filter((c) => ['lead', 'contacted', 'proposal', 'active'].includes(c.stage))
      .reduce((s, c) => s + c.estimatedValue, 0);
    return { paidTotal, pendingTotal, pipelineValue, portfolioCount: projects.filter((p) => p.featuredInPortfolio).length };
  }, [quotations, clients, projects]);

  const markPaidAndSync = async (q: QuotationPayment) => {
    const now = new Date().toISOString();
    const today = todayISO();
    await db.quotations.update(q.id, { status: 'paid', paidDate: today, syncedToFinance: true });
    if (!q.syncedToFinance) {
      await db.transactions.add({
        id: uid('tx'),
        type: 'income',
        amount: q.amount,
        category: 'Freelancing',
        title: `${q.clientName} — ${q.projectTitle}`,
        date: today,
        account: 'Business',
        isBusiness: true,
        notes: 'Auto-recorded from paid invoice.',
        createdAt: now
      });
    }
    showToast(`Marked paid & added ${formatINR(q.amount)} to Finance!`);
  };

  return (
    <div>
      <SectionHeader
        title="Skills & Business HQ"
        subtitle="Real proof-of-work tracking, portfolio projects & freelance CRM (INR)"
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <StatCard label="Revenue Collected" value={formatINR(bizStats.paidTotal, true)} icon={IndianRupee} accent="green" />
        <StatCard label="Outstanding Invoices" value={formatINR(bizStats.pendingTotal, true)} icon={FileSpreadsheet} accent="amber" />
        <StatCard label="CRM Pipeline" value={formatINR(bizStats.pipelineValue, true)} sub={`${clients.length} clients/leads`} icon={Briefcase} accent="blue" />
        <StatCard label="Portfolio Builds" value={bizStats.portfolioCount} sub={`${skills.length} tracked skills`} icon={Code2} accent="purple" />
      </div>

      <Tabs
        active={tab}
        onChange={setTab}
        items={[
          { id: 'skills', label: 'Skills & Proof', count: skills.length },
          { id: 'roadmap', label: 'Roadmap', count: roadmap.length },
          { id: 'projects', label: 'Projects & Portfolio', count: projects.length },
          { id: 'crm', label: 'Freelance CRM', count: clients.length },
          { id: 'billing', label: 'Quotes & Payments', count: quotations.length }
        ]}
      />

      {/* SKILLS */}
      {tab === 'skills' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-xs text-[var(--text-muted)]">Tracked by real shipped achievements — no fake percentages.</p>
            <Button size="sm" onClick={() => { setSkillForm({ area: 'Frontend', stage: 'Practicing' }); setSkillModal(true); }}>
              <Plus className="w-4 h-4" /> Add Skill
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {skills.map((sk) => (
              <Card key={sk.id} className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex gap-1.5 mb-1">
                      <Badge tone="blue">{sk.area}</Badge>
                      <Badge tone={sk.stage === 'Production' ? 'green' : sk.stage === 'Shipped' ? 'cyan' : 'yellow'}>
                        {sk.stage}
                      </Badge>
                    </div>
                    <h3 className="text-base font-bold">{sk.name}</h3>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => { setSkillForm({ ...sk }); setSkillModal(true); }} className="p-1.5 rounded-lg hover:bg-[var(--surface-muted)] text-[var(--text-muted)] cursor-pointer"><Edit3 className="w-3.5 h-3.5" /></button>
                    <button onClick={() => db.skills.delete(sk.id)} className="p-1.5 rounded-lg hover:bg-rose-500/10 text-[var(--text-muted)] hover:text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-[var(--surface-muted)]/60 text-xs text-[var(--text)]">
                  <span className="font-bold text-[#1266F1] dark:text-[#38A1FF] block mb-0.5">Practical Achievements</span>
                  {sk.practicalAchievements || 'Add concrete builds you shipped with this skill.'}
                </div>
                {sk.resources && <p className="text-[11px] text-[var(--text-muted)]">Resources: {sk.resources}</p>}
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* ROADMAP */}
      {tab === 'roadmap' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <Button size="sm" onClick={() => { setRoadForm({ phase: `Phase ${roadmap.length + 1}`, status: 'planned' }); setRoadModal(true); }}>
              <Plus className="w-4 h-4" /> Add Milestone
            </Button>
          </div>
          {roadmap.map((step) => (
            <Card key={step.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Badge tone="blue">{step.phase}</Badge>
                  <Badge tone={step.status === 'completed' ? 'green' : step.status === 'learning' ? 'yellow' : 'slate'}>{step.status}</Badge>
                  {step.targetDate && <span className="text-[11px] text-[var(--text-muted)]">Target: {formatDate(step.targetDate)}</span>}
                </div>
                <h4 className="text-sm font-bold">{step.title}</h4>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">{step.description}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <Button size="sm" variant="secondary" onClick={() => {
                  const next = step.status === 'planned' ? 'learning' : step.status === 'learning' ? 'completed' : 'planned';
                  db.roadmapSteps.update(step.id, { status: next });
                }}>
                  <ArrowRight className="w-3.5 h-3.5" /> Advance
                </Button>
                <button onClick={() => { setRoadForm({ ...step }); setRoadModal(true); }} className="p-2 rounded-xl hover:bg-[var(--surface-muted)] text-[var(--text-muted)] cursor-pointer"><Edit3 className="w-3.5 h-3.5" /></button>
                <button onClick={() => db.roadmapSteps.delete(step.id)} className="p-2 rounded-xl hover:bg-rose-500/10 text-[var(--text-muted)] hover:text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* PROJECTS & PORTFOLIO */}
      {tab === 'projects' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button size="sm" onClick={() => { setProjForm({ type: 'Personal', status: 'building', featuredInPortfolio: false }); setProjModal(true); }}>
              <Plus className="w-4 h-4" /> New Project
            </Button>
          </div>
          {projects.length === 0 ? (
            <EmptyState icon={FolderKanban} title="No projects yet" description="Track personal builds, SaaS ideas & client projects." />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {projects.map((p) => (
                <Card key={p.id} className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      <Badge tone="blue">{p.type}</Badge>
                      <Badge tone={p.status === 'live' ? 'green' : p.status === 'building' ? 'yellow' : 'slate'}>{p.status}</Badge>
                      {p.featuredInPortfolio && <Badge tone="purple">Portfolio</Badge>}
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => { setProjForm({ ...p }); setProjModal(true); }} className="p-1.5 rounded-lg hover:bg-[var(--surface-muted)] text-[var(--text-muted)] cursor-pointer"><Edit3 className="w-3.5 h-3.5" /></button>
                      <button onClick={() => db.projects.delete(p.id)} className="p-1.5 rounded-lg hover:bg-rose-500/10 text-[var(--text-muted)] hover:text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                  <h3 className="text-base font-bold">{p.name}</h3>
                  <p className="text-xs text-[var(--text-muted)]">{p.description}</p>
                  <p className="text-[11px] font-semibold text-[#1266F1] dark:text-[#38A1FF]">{p.techStack}</p>
                  {(p.liveUrl || p.repoUrl) && (
                    <div className="flex gap-3 pt-1">
                      {p.liveUrl && <a href={p.liveUrl} target="_blank" rel="noreferrer" className="text-xs font-semibold inline-flex items-center gap-1 hover:underline"><ExternalLink className="w-3 h-3" /> Live</a>}
                      {p.repoUrl && <a href={p.repoUrl} target="_blank" rel="noreferrer" className="text-xs font-semibold inline-flex items-center gap-1 hover:underline"><ExternalLink className="w-3 h-3" /> Repo</a>}
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* FREELANCING CRM */}
      {tab === 'crm' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button size="sm" onClick={() => { setClientForm({ stage: 'lead', source: 'Referral', estimatedValue: 10000 }); setClientModal(true); }}>
              <Plus className="w-4 h-4" /> Add Lead / Client
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {clients.map((c) => (
              <Card key={c.id} className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex gap-1.5 mb-1">
                      <Badge tone={c.stage === 'active' || c.stage === 'completed' ? 'green' : c.stage === 'proposal' ? 'purple' : c.stage === 'lost' ? 'red' : 'blue'}>
                        {c.stage.toUpperCase()}
                      </Badge>
                      <Badge tone="slate">{c.source}</Badge>
                    </div>
                    <h3 className="text-base font-bold">{c.company || c.name}</h3>
                    <p className="text-xs text-[var(--text-muted)]">{c.name} • {c.contact}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold tabular-nums text-emerald-600 dark:text-emerald-400">{formatINR(c.estimatedValue)}</p>
                    <div className="flex justify-end gap-1 mt-1">
                      <button onClick={() => { setClientForm({ ...c }); setClientModal(true); }} className="p-1.5 rounded-lg hover:bg-[var(--surface-muted)] text-[var(--text-muted)] cursor-pointer"><Edit3 className="w-3.5 h-3.5" /></button>
                      <button onClick={() => db.clients.delete(c.id)} className="p-1.5 rounded-lg hover:bg-rose-500/10 text-[var(--text-muted)] hover:text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                </div>
                {c.notes && <p className="text-xs text-[var(--text-muted)]">{c.notes}</p>}
                {c.nextFollowUp && <p className="text-[11px] font-medium text-[#1266F1] dark:text-[#38A1FF]">Follow-up: {formatDate(c.nextFollowUp)}</p>}
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* QUOTATIONS & PAYMENTS */}
      {tab === 'billing' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button size="sm" onClick={() => { setQuoteForm({ type: 'quotation', status: 'draft', issueDate: todayISO(), dueDate: offsetDateISO(14) }); setQuoteModal(true); }}>
              <Plus className="w-4 h-4" /> New Quote / Invoice
            </Button>
          </div>
          <div className="space-y-2.5">
            {quotations.map((q) => (
              <Card key={q.id} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap gap-1.5 mb-1">
                    <Badge tone={q.type === 'invoice' ? 'blue' : 'purple'}>{q.type.toUpperCase()}</Badge>
                    <Badge tone={q.status === 'paid' ? 'green' : q.status === 'overdue' ? 'red' : q.status === 'pending' ? 'yellow' : 'slate'}>{q.status}</Badge>
                    {q.syncedToFinance && <Badge tone="green">In Finance</Badge>}
                  </div>
                  <h4 className="text-sm font-bold">{q.projectTitle}</h4>
                  <p className="text-xs text-[var(--text-muted)]">{q.clientName} • Due {formatDate(q.dueDate)}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-base font-bold tabular-nums mr-1">{formatINR(q.amount)}</span>
                  {q.status !== 'paid' && (
                    <Button size="sm" variant="secondary" onClick={() => markPaidAndSync(q)}>
                      <CheckCircle2 className="w-3.5 h-3.5" /> Mark Paid
                    </Button>
                  )}
                  <button onClick={() => { setQuoteForm({ ...q }); setQuoteModal(true); }} className="p-2 rounded-xl hover:bg-[var(--surface-muted)] text-[var(--text-muted)] cursor-pointer"><Edit3 className="w-3.5 h-3.5" /></button>
                  <button onClick={() => db.quotations.delete(q.id)} className="p-2 rounded-xl hover:bg-rose-500/10 text-[var(--text-muted)] hover:text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* MODALS */}
      <Modal open={skillModal} onClose={() => setSkillModal(false)} title={skillForm.id ? 'Edit Skill' : 'Add Skill'}>
        <form className="space-y-3" onSubmit={async (e) => {
          e.preventDefault();
          if (!skillForm.name?.trim()) return;
          const now = new Date().toISOString();
          if (skillForm.id) await db.skills.update(skillForm.id, { ...skillForm, updatedAt: now });
          else await db.skills.add({ id: uid('sk'), name: skillForm.name.trim(), area: (skillForm.area || 'Frontend') as SkillItem['area'], stage: (skillForm.stage || 'Practicing') as SkillItem['stage'], practicalAchievements: skillForm.practicalAchievements || '', resources: skillForm.resources, updatedAt: now });
          setSkillModal(false); showToast('Skill saved');
        }}>
          <div><label className="input-label">Skill Name</label><input className="input-field" value={skillForm.name || ''} onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })} required /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="input-label">Area</label><select className="input-field" value={skillForm.area || 'Frontend'} onChange={(e) => setSkillForm({ ...skillForm, area: e.target.value as SkillItem['area'] })}><option>Frontend</option><option>Backend</option><option>Database</option><option>DevOps</option><option>Mobile/PWA</option><option>Tools</option><option>Soft Skills</option></select></div>
            <div><label className="input-label">Stage</label><select className="input-field" value={skillForm.stage || 'Practicing'} onChange={(e) => setSkillForm({ ...skillForm, stage: e.target.value as SkillItem['stage'] })}><option>Exploring</option><option>Practicing</option><option>Shipped</option><option>Production</option></select></div>
          </div>
          <div><label className="input-label">Practical Achievements (Proof)</label><textarea className="input-field min-h-[80px]" placeholder="What real things did you build or solve?" value={skillForm.practicalAchievements || ''} onChange={(e) => setSkillForm({ ...skillForm, practicalAchievements: e.target.value })} required /></div>
          <div><label className="input-label">Learning Resources</label><input className="input-field" value={skillForm.resources || ''} onChange={(e) => setSkillForm({ ...skillForm, resources: e.target.value })} /></div>
          <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setSkillModal(false)}>Cancel</Button><Button type="submit">Save</Button></div>
        </form>
      </Modal>

      <Modal open={roadModal} onClose={() => setRoadModal(false)} title="Roadmap Milestone">
        <form className="space-y-3" onSubmit={async (e) => {
          e.preventDefault();
          if (!roadForm.title?.trim()) return;
          if (roadForm.id) await db.roadmapSteps.update(roadForm.id, roadForm);
          else await db.roadmapSteps.add({ id: uid('rm'), phase: roadForm.phase || 'Phase', title: roadForm.title.trim(), description: roadForm.description || '', status: (roadForm.status || 'planned') as RoadmapStep['status'], targetDate: roadForm.targetDate });
          setRoadModal(false); showToast('Milestone saved');
        }}>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="input-label">Phase</label><input className="input-field" value={roadForm.phase || ''} onChange={(e) => setRoadForm({ ...roadForm, phase: e.target.value })} /></div>
            <div><label className="input-label">Status</label><select className="input-field" value={roadForm.status || 'planned'} onChange={(e) => setRoadForm({ ...roadForm, status: e.target.value as RoadmapStep['status'] })}><option value="planned">Planned</option><option value="learning">Learning</option><option value="completed">Completed</option></select></div>
          </div>
          <div><label className="input-label">Title</label><input className="input-field" value={roadForm.title || ''} onChange={(e) => setRoadForm({ ...roadForm, title: e.target.value })} required /></div>
          <div><label className="input-label">Target Date</label><input type="date" className="input-field" value={roadForm.targetDate || ''} onChange={(e) => setRoadForm({ ...roadForm, targetDate: e.target.value })} /></div>
          <div><label className="input-label">Description</label><textarea className="input-field" value={roadForm.description || ''} onChange={(e) => setRoadForm({ ...roadForm, description: e.target.value })} /></div>
          <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setRoadModal(false)}>Cancel</Button><Button type="submit">Save</Button></div>
        </form>
      </Modal>

      <Modal open={projModal} onClose={() => setProjModal(false)} title={projForm.id ? 'Edit Project' : 'New Project'}>
        <form className="space-y-3" onSubmit={async (e) => {
          e.preventDefault();
          if (!projForm.name?.trim()) return;
          const now = new Date().toISOString();
          if (projForm.id) await db.projects.update(projForm.id, { ...projForm, updatedAt: now });
          else await db.projects.add({ id: uid('proj'), name: projForm.name.trim(), type: (projForm.type || 'Personal') as DevProject['type'], techStack: projForm.techStack || '', status: (projForm.status || 'building') as DevProject['status'], description: projForm.description || '', featuredInPortfolio: Boolean(projForm.featuredInPortfolio), liveUrl: projForm.liveUrl, repoUrl: projForm.repoUrl, updatedAt: now });
          setProjModal(false); showToast('Project saved');
        }}>
          <div><label className="input-label">Project Name</label><input className="input-field" value={projForm.name || ''} onChange={(e) => setProjForm({ ...projForm, name: e.target.value })} required /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="input-label">Type</label><select className="input-field" value={projForm.type || 'Personal'} onChange={(e) => setProjForm({ ...projForm, type: e.target.value as DevProject['type'] })}><option>Personal</option><option>Portfolio</option><option>Client</option><option>SaaS</option><option>Open Source</option></select></div>
            <div><label className="input-label">Status</label><select className="input-field" value={projForm.status || 'building'} onChange={(e) => setProjForm({ ...projForm, status: e.target.value as DevProject['status'] })}><option value="idea">Idea</option><option value="building">Building</option><option value="live">Live</option><option value="maintenance">Maintenance</option><option value="archived">Archived</option></select></div>
          </div>
          <div><label className="input-label">Tech Stack</label><input className="input-field" placeholder="React, TypeScript, Tailwind, Node" value={projForm.techStack || ''} onChange={(e) => setProjForm({ ...projForm, techStack: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="input-label">Live URL</label><input className="input-field" value={projForm.liveUrl || ''} onChange={(e) => setProjForm({ ...projForm, liveUrl: e.target.value })} /></div>
            <div><label className="input-label">Repo URL</label><input className="input-field" value={projForm.repoUrl || ''} onChange={(e) => setProjForm({ ...projForm, repoUrl: e.target.value })} /></div>
          </div>
          <label className="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" checked={Boolean(projForm.featuredInPortfolio)} onChange={(e) => setProjForm({ ...projForm, featuredInPortfolio: e.target.checked })} className="w-4 h-4 accent-[#1266F1]" /> Featured in Portfolio</label>
          <div><label className="input-label">Description</label><textarea className="input-field" value={projForm.description || ''} onChange={(e) => setProjForm({ ...projForm, description: e.target.value })} /></div>
          <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setProjModal(false)}>Cancel</Button><Button type="submit">Save</Button></div>
        </form>
      </Modal>

      <Modal open={clientModal} onClose={() => setClientModal(false)} title={clientForm.id ? 'Edit Lead / Client' : 'Add Lead / Client'}>
        <form className="space-y-3" onSubmit={async (e) => {
          e.preventDefault();
          if (!clientForm.name?.trim()) return;
          const now = new Date().toISOString();
          if (clientForm.id) await db.clients.update(clientForm.id, { ...clientForm, updatedAt: now });
          else await db.clients.add({ id: uid('cl'), name: clientForm.name.trim(), company: clientForm.company, contact: clientForm.contact || '', source: clientForm.source || 'Referral', stage: (clientForm.stage || 'lead') as LeadStage, estimatedValue: Number(clientForm.estimatedValue || 0), nextFollowUp: clientForm.nextFollowUp, notes: clientForm.notes, createdAt: now, updatedAt: now });
          setClientModal(false); showToast('Client saved');
        }}>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="input-label">Contact Name</label><input className="input-field" value={clientForm.name || ''} onChange={(e) => setClientForm({ ...clientForm, name: e.target.value })} required /></div>
            <div><label className="input-label">Business / Company</label><input className="input-field" value={clientForm.company || ''} onChange={(e) => setClientForm({ ...clientForm, company: e.target.value })} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="input-label">Phone / Email</label><input className="input-field" value={clientForm.contact || ''} onChange={(e) => setClientForm({ ...clientForm, contact: e.target.value })} /></div>
            <div><label className="input-label">Lead Source</label><input className="input-field" value={clientForm.source || ''} onChange={(e) => setClientForm({ ...clientForm, source: e.target.value })} /></div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div><label className="input-label">Stage</label><select className="input-field" value={clientForm.stage || 'lead'} onChange={(e) => setClientForm({ ...clientForm, stage: e.target.value as LeadStage })}><option value="lead">Lead</option><option value="contacted">Contacted</option><option value="proposal">Proposal</option><option value="active">Active</option><option value="completed">Completed</option><option value="lost">Lost</option></select></div>
            <div><label className="input-label">Value (₹)</label><input type="number" className="input-field" value={clientForm.estimatedValue ?? ''} onChange={(e) => setClientForm({ ...clientForm, estimatedValue: Number(e.target.value) })} /></div>
            <div><label className="input-label">Follow-up</label><input type="date" className="input-field" value={clientForm.nextFollowUp || ''} onChange={(e) => setClientForm({ ...clientForm, nextFollowUp: e.target.value })} /></div>
          </div>
          <div><label className="input-label">Notes</label><textarea className="input-field" value={clientForm.notes || ''} onChange={(e) => setClientForm({ ...clientForm, notes: e.target.value })} /></div>
          <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setClientModal(false)}>Cancel</Button><Button type="submit">Save</Button></div>
        </form>
      </Modal>

      <Modal open={quoteModal} onClose={() => setQuoteModal(false)} title="Quotation / Invoice (INR)">
        <form className="space-y-3" onSubmit={async (e) => {
          e.preventDefault();
          if (!quoteForm.projectTitle?.trim() || !quoteForm.clientName?.trim()) return;
          if (quoteForm.id) await db.quotations.update(quoteForm.id, quoteForm);
          else await db.quotations.add({ id: uid('q'), clientId: quoteForm.clientId, clientName: quoteForm.clientName.trim(), projectTitle: quoteForm.projectTitle.trim(), type: (quoteForm.type || 'quotation') as QuotationPayment['type'], amount: Number(quoteForm.amount || 0), status: (quoteForm.status || 'draft') as QuotationPayment['status'], issueDate: quoteForm.issueDate || todayISO(), dueDate: quoteForm.dueDate || offsetDateISO(14), notes: quoteForm.notes });
          setQuoteModal(false); showToast('Saved quote/invoice');
        }}>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="input-label">Type</label><select className="input-field" value={quoteForm.type || 'quotation'} onChange={(e) => setQuoteForm({ ...quoteForm, type: e.target.value as QuotationPayment['type'] })}><option value="quotation">Quotation</option><option value="invoice">Invoice</option></select></div>
            <div><label className="input-label">Status</label><select className="input-field" value={quoteForm.status || 'draft'} onChange={(e) => setQuoteForm({ ...quoteForm, status: e.target.value as QuotationPayment['status'] })}><option value="draft">Draft</option><option value="sent">Sent</option><option value="accepted">Accepted</option><option value="pending">Pending</option><option value="paid">Paid</option><option value="overdue">Overdue</option></select></div>
          </div>
          <div><label className="input-label">Client Name</label><input className="input-field" list="crm-clients" value={quoteForm.clientName || ''} onChange={(e) => setQuoteForm({ ...quoteForm, clientName: e.target.value })} required /><datalist id="crm-clients">{clients.map((c) => <option key={c.id} value={c.company || c.name} />)}</datalist></div>
          <div><label className="input-label">Project / Service</label><input className="input-field" value={quoteForm.projectTitle || ''} onChange={(e) => setQuoteForm({ ...quoteForm, projectTitle: e.target.value })} required /></div>
          <div className="grid grid-cols-3 gap-2">
            <div><label className="input-label">Amount (₹)</label><input type="number" className="input-field" value={quoteForm.amount ?? ''} onChange={(e) => setQuoteForm({ ...quoteForm, amount: Number(e.target.value) })} required /></div>
            <div><label className="input-label">Issue</label><input type="date" className="input-field" value={quoteForm.issueDate || todayISO()} onChange={(e) => setQuoteForm({ ...quoteForm, issueDate: e.target.value })} /></div>
            <div><label className="input-label">Due</label><input type="date" className="input-field" value={quoteForm.dueDate || offsetDateISO(14)} onChange={(e) => setQuoteForm({ ...quoteForm, dueDate: e.target.value })} /></div>
          </div>
          <div><label className="input-label">Notes</label><textarea className="input-field" value={quoteForm.notes || ''} onChange={(e) => setQuoteForm({ ...quoteForm, notes: e.target.value })} /></div>
          <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setQuoteModal(false)}>Cancel</Button><Button type="submit">Save</Button></div>
        </form>
      </Modal>
    </div>
  );
}
