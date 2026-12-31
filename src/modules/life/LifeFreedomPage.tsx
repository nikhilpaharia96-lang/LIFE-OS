import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Plus, Compass, MapPin, BookMarked, Sparkles, Trash2, Edit3, Trophy } from 'lucide-react';
import { db } from '../../db/database';
import { formatDate, formatINR, todayISO, uid } from '../../utils/format';
import { Badge, Button, Card, Modal, SectionHeader, StatCard, Tabs } from '../../components/ui';
import { useToast } from '../../components/ui/Toast';
import type { BookResource, DreamAchievement, TravelExpense, TravelPlace } from '../../types';

export function LifeFreedomPage() {
  const { showToast } = useToast();
  const places = useLiveQuery(() => db.travelPlaces.toArray(), []) ?? [];
  const expenses = useLiveQuery(() => db.travelExpenses.toArray(), []) ?? [];
  const books = useLiveQuery(() => db.books.toArray(), []) ?? [];
  const dreams = useLiveQuery(() => db.dreams.toArray(), []) ?? [];

  const [tab, setTab] = useState<'travel' | 'expenses' | 'books' | 'dreams'>('travel');

  const [placeModal, setPlaceModal] = useState(false);
  const [placeForm, setPlaceForm] = useState<Partial<TravelPlace>>({});
  const [expModal, setExpModal] = useState(false);
  const [expForm, setExpForm] = useState<Partial<TravelExpense>>({});
  const [bookModal, setBookModal] = useState(false);
  const [bookForm, setBookForm] = useState<Partial<BookResource>>({});
  const [dreamModal, setDreamModal] = useState(false);
  const [dreamForm, setDreamForm] = useState<Partial<DreamAchievement>>({});

  const totalTravelSpent = useMemo(() => expenses.reduce((s, e) => s + e.amount, 0), [expenses]);

  return (
    <div>
      <SectionHeader
        title="Life & Freedom"
        subtitle="Travel bucket list, experiences, books, achievements & long-term dreams"
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <StatCard label="Places Visited" value={`${places.filter((p) => p.status === 'visited').length}/${places.length}`} icon={MapPin} accent="green" />
        <StatCard label="Travel Spent" value={formatINR(totalTravelSpent, true)} icon={Compass} accent="cyan" />
        <StatCard label="Books Finished" value={books.filter((b) => b.status === 'completed').length} icon={BookMarked} accent="blue" />
        <StatCard label="Achievements" value={dreams.filter((d) => d.kind === 'achievement').length} icon={Trophy} accent="amber" />
      </div>

      <Tabs
        active={tab}
        onChange={setTab}
        items={[
          { id: 'travel', label: 'Travel Bucket List', count: places.length },
          { id: 'expenses', label: 'Travel Expenses', count: expenses.length },
          { id: 'books', label: 'Books & Resources', count: books.length },
          { id: 'dreams', label: 'Dreams & Achievements', count: dreams.length }
        ]}
      />

      {tab === 'travel' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <Button size="sm" onClick={() => { setPlaceForm({ region: 'Northeast India', status: 'bucket', estimatedBudget: 10000, actualSpent: 0 }); setPlaceModal(true); }}>
              <Plus className="w-4 h-4" /> Add Place
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {places.map((p) => (
              <Card key={p.id} className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex gap-1.5 mb-1">
                      <Badge tone={p.status === 'visited' ? 'green' : p.status === 'planned' ? 'blue' : 'slate'}>{p.status}</Badge>
                      <Badge tone="cyan">{p.region}</Badge>
                    </div>
                    <h3 className="text-base font-bold">{p.place}</h3>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => { setPlaceForm({ ...p }); setPlaceModal(true); }} className="p-1.5 rounded-lg hover:bg-[var(--surface-muted)] text-[var(--text-muted)] cursor-pointer"><Edit3 className="w-3.5 h-3.5" /></button>
                    <button onClick={() => db.travelPlaces.delete(p.id)} className="p-1.5 rounded-lg hover:bg-rose-500/10 text-[var(--text-muted)] hover:text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
                {p.experience && <p className="text-xs text-[var(--text-muted)]">{p.experience}</p>}
                <div className="flex justify-between text-xs pt-2 border-t border-[var(--border)] tabular-nums">
                  <span>Budget: <strong>{formatINR(p.estimatedBudget)}</strong></span>
                  <span>Spent: <strong>{formatINR(p.actualSpent)}</strong></span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === 'expenses' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <Button size="sm" onClick={() => { setExpForm({ category: 'Transport', date: todayISO() }); setExpModal(true); }}><Plus className="w-4 h-4" /> Log Expense</Button>
          </div>
          {expenses.sort((a, b) => b.date.localeCompare(a.date)).map((ex) => (
            <Card key={ex.id} className="p-3.5 flex items-center justify-between gap-2">
              <div>
                <div className="flex gap-1.5 mb-0.5">
                  <Badge tone="cyan">{ex.category}</Badge>
                  <span className="text-xs text-[var(--text-muted)]">{formatDate(ex.date)}</span>
                </div>
                <p className="text-sm font-bold">{ex.tripName}</p>
                {ex.notes && <p className="text-xs text-[var(--text-muted)]">{ex.notes}</p>}
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold tabular-nums">{formatINR(ex.amount)}</span>
                <button onClick={() => db.travelExpenses.delete(ex.id)} className="p-1.5 text-[var(--text-muted)] hover:text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === 'books' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <Button size="sm" onClick={() => { setBookForm({ kind: 'Book', status: 'queued', category: 'Growth' }); setBookModal(true); }}><Plus className="w-4 h-4" /> Add Resource</Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {books.map((b) => (
              <Card key={b.id} className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex gap-1.5 mb-1">
                      <Badge tone={b.status === 'completed' ? 'green' : b.status === 'reading' ? 'blue' : 'slate'}>{b.status}</Badge>
                      <Badge tone="purple">{b.kind}</Badge>
                    </div>
                    <h4 className="text-base font-bold">{b.title}</h4>
                    <p className="text-xs text-[var(--text-muted)]">{b.author} • {b.category}</p>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => { setBookForm({ ...b }); setBookModal(true); }} className="p-1.5 rounded-lg hover:bg-[var(--surface-muted)] text-[var(--text-muted)] cursor-pointer"><Edit3 className="w-3.5 h-3.5" /></button>
                    <button onClick={() => db.books.delete(b.id)} className="p-1.5 rounded-lg hover:bg-rose-500/10 text-[var(--text-muted)] hover:text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
                {b.takeaways && <p className="text-xs text-[var(--text-muted)] bg-[var(--surface-muted)]/60 p-2.5 rounded-xl">{b.takeaways}</p>}
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === 'dreams' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <Button size="sm" onClick={() => { setDreamForm({ kind: 'dream', category: 'Wealth', achieved: false }); setDreamModal(true); }}><Plus className="w-4 h-4" /> Add Dream / Win</Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {dreams.map((d) => (
              <Card key={d.id} className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex gap-1.5">
                    <Badge tone={d.kind === 'achievement' ? 'green' : 'blue'}>
                      {d.kind === 'achievement' ? <><Trophy className="w-3 h-3" /> Achievement</> : <><Sparkles className="w-3 h-3" /> Dream</>}
                    </Badge>
                    <Badge tone="slate">{d.category}</Badge>
                  </div>
                  <button onClick={() => db.dreams.delete(d.id)} className="p-1.5 text-[var(--text-muted)] hover:text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
                <h4 className="text-base font-bold">{d.title}</h4>
                <p className="text-xs text-[var(--text-muted)]">{d.description}</p>
                {d.date && <p className="text-[11px] text-[var(--text-muted)]">{formatDate(d.date)}</p>}
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* MODALS */}
      <Modal open={placeModal} onClose={() => setPlaceModal(false)} title="Travel Place">
        <form className="space-y-3" onSubmit={async (e) => {
          e.preventDefault();
          if (!placeForm.place?.trim()) return;
          if (placeForm.id) await db.travelPlaces.update(placeForm.id, placeForm);
          else await db.travelPlaces.add({ id: uid('tr'), place: placeForm.place.trim(), region: (placeForm.region || 'Northeast India') as TravelPlace['region'], status: (placeForm.status || 'bucket') as TravelPlace['status'], estimatedBudget: Number(placeForm.estimatedBudget || 0), actualSpent: Number(placeForm.actualSpent || 0), plannedDate: placeForm.plannedDate, experience: placeForm.experience });
          setPlaceModal(false); showToast('Place saved');
        }}>
          <div><label className="input-label">Destination</label><input className="input-field" value={placeForm.place || ''} onChange={(e) => setPlaceForm({ ...placeForm, place: e.target.value })} required /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="input-label">Region</label><select className="input-field" value={placeForm.region || 'Northeast India'} onChange={(e) => setPlaceForm({ ...placeForm, region: e.target.value as TravelPlace['region'] })}><option>Assam</option><option>Northeast India</option><option>India</option><option>International</option></select></div>
            <div><label className="input-label">Status</label><select className="input-field" value={placeForm.status || 'bucket'} onChange={(e) => setPlaceForm({ ...placeForm, status: e.target.value as TravelPlace['status'] })}><option value="bucket">Bucket List</option><option value="planned">Planned</option><option value="visited">Visited</option></select></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="input-label">Est. Budget (₹)</label><input type="number" className="input-field" value={placeForm.estimatedBudget ?? 0} onChange={(e) => setPlaceForm({ ...placeForm, estimatedBudget: Number(e.target.value) })} /></div>
            <div><label className="input-label">Actual Spent (₹)</label><input type="number" className="input-field" value={placeForm.actualSpent ?? 0} onChange={(e) => setPlaceForm({ ...placeForm, actualSpent: Number(e.target.value) })} /></div>
          </div>
          <div><label className="input-label">Experience / Notes</label><textarea className="input-field" value={placeForm.experience || ''} onChange={(e) => setPlaceForm({ ...placeForm, experience: e.target.value })} /></div>
          <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setPlaceModal(false)}>Cancel</Button><Button type="submit">Save</Button></div>
        </form>
      </Modal>

      <Modal open={expModal} onClose={() => setExpModal(false)} title="Travel Expense (INR)">
        <form className="space-y-3" onSubmit={async (e) => {
          e.preventDefault();
          if (!expForm.tripName?.trim()) return;
          await db.travelExpenses.add({ id: uid('te'), tripName: expForm.tripName.trim(), category: (expForm.category || 'Transport') as TravelExpense['category'], amount: Number(expForm.amount || 0), date: expForm.date || todayISO(), notes: expForm.notes });
          setExpModal(false); showToast('Expense saved');
        }}>
          <div><label className="input-label">Trip Name</label><input className="input-field" value={expForm.tripName || ''} onChange={(e) => setExpForm({ ...expForm, tripName: e.target.value })} required /></div>
          <div className="grid grid-cols-3 gap-2">
            <div><label className="input-label">Category</label><select className="input-field" value={expForm.category || 'Transport'} onChange={(e) => setExpForm({ ...expForm, category: e.target.value as TravelExpense['category'] })}><option>Transport</option><option>Stay</option><option>Food</option><option>Activity</option><option>Gear</option><option>Other</option></select></div>
            <div><label className="input-label">Amount (₹)</label><input type="number" className="input-field" value={expForm.amount ?? ''} onChange={(e) => setExpForm({ ...expForm, amount: Number(e.target.value) })} required /></div>
            <div><label className="input-label">Date</label><input type="date" className="input-field" value={expForm.date || todayISO()} onChange={(e) => setExpForm({ ...expForm, date: e.target.value })} /></div>
          </div>
          <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setExpModal(false)}>Cancel</Button><Button type="submit">Save</Button></div>
        </form>
      </Modal>

      <Modal open={bookModal} onClose={() => setBookModal(false)} title="Book / Learning Resource">
        <form className="space-y-3" onSubmit={async (e) => {
          e.preventDefault();
          if (!bookForm.title?.trim()) return;
          const now = new Date().toISOString();
          if (bookForm.id) await db.books.update(bookForm.id, { ...bookForm, updatedAt: now });
          else await db.books.add({ id: uid('bk'), title: bookForm.title.trim(), author: bookForm.author || '', kind: (bookForm.kind || 'Book') as BookResource['kind'], category: bookForm.category || 'Growth', status: (bookForm.status || 'queued') as BookResource['status'], takeaways: bookForm.takeaways, updatedAt: now });
          setBookModal(false); showToast('Resource saved');
        }}>
          <div><label className="input-label">Title</label><input className="input-field" value={bookForm.title || ''} onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })} required /></div>
          <div className="grid grid-cols-3 gap-2">
            <div><label className="input-label">Author</label><input className="input-field" value={bookForm.author || ''} onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })} /></div>
            <div><label className="input-label">Kind</label><select className="input-field" value={bookForm.kind || 'Book'} onChange={(e) => setBookForm({ ...bookForm, kind: e.target.value as BookResource['kind'] })}><option>Book</option><option>Course</option><option>Article</option><option>Podcast</option><option>Video</option></select></div>
            <div><label className="input-label">Status</label><select className="input-field" value={bookForm.status || 'queued'} onChange={(e) => setBookForm({ ...bookForm, status: e.target.value as BookResource['status'] })}><option value="queued">Queued</option><option value="reading">Reading</option><option value="completed">Completed</option></select></div>
          </div>
          <div><label className="input-label">Key Takeaways</label><textarea className="input-field min-h-[80px]" value={bookForm.takeaways || ''} onChange={(e) => setBookForm({ ...bookForm, takeaways: e.target.value })} /></div>
          <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setBookModal(false)}>Cancel</Button><Button type="submit">Save</Button></div>
        </form>
      </Modal>

      <Modal open={dreamModal} onClose={() => setDreamModal(false)} title="Dream / Life Achievement">
        <form className="space-y-3" onSubmit={async (e) => {
          e.preventDefault();
          if (!dreamForm.title?.trim()) return;
          await db.dreams.add({ id: uid('dr'), kind: (dreamForm.kind || 'dream') as DreamAchievement['kind'], title: dreamForm.title.trim(), category: dreamForm.category || 'Life', date: dreamForm.date || todayISO(), description: dreamForm.description || '', achieved: dreamForm.kind === 'achievement' });
          setDreamModal(false); showToast('Saved!');
        }}>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="input-label">Type</label><select className="input-field" value={dreamForm.kind || 'dream'} onChange={(e) => setDreamForm({ ...dreamForm, kind: e.target.value as DreamAchievement['kind'] })}><option value="dream">Long-Term Dream</option><option value="achievement">Life Achievement</option></select></div>
            <div><label className="input-label">Category</label><input className="input-field" value={dreamForm.category || ''} onChange={(e) => setDreamForm({ ...dreamForm, category: e.target.value })} /></div>
          </div>
          <div><label className="input-label">Title</label><input className="input-field" value={dreamForm.title || ''} onChange={(e) => setDreamForm({ ...dreamForm, title: e.target.value })} required /></div>
          <div><label className="input-label">Description</label><textarea className="input-field" value={dreamForm.description || ''} onChange={(e) => setDreamForm({ ...dreamForm, description: e.target.value })} /></div>
          <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setDreamModal(false)}>Cancel</Button><Button type="submit">Save</Button></div>
        </form>
      </Modal>
    </div>
  );
}
