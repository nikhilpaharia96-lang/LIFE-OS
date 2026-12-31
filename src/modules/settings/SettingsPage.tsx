import React, { useEffect, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  Download,
  Upload,
  Shield,
  Lock,
  Trash2,
  RefreshCw,
  Smartphone,
  CloudOff,
  Sun,
  Moon,
  Monitor
} from 'lucide-react';
import { db, exportFullBackup, getStorageSummary, importFullBackup, wipeAllData } from '../../db/database';
import { seedInitialData } from '../../db/seed';
import { downloadFile, formatDate, generateSalt, hashPin, todayISO } from '../../utils/format';
import { Badge, Button, Card, ConfirmDialog, SectionHeader } from '../../components/ui';
import { useToast } from '../../components/ui/Toast';
import type { LifeOSBackupPayload } from '../../types';
import type { ThemeMode } from '../../hooks/useTheme';

interface SettingsPageProps {
  theme: ThemeMode;
  onSetTheme: (t: ThemeMode) => void;
  canInstall: boolean;
  isInstalled: boolean;
  onInstall: () => void;
  onLockNow: () => void;
}

export function SettingsPage({ theme, onSetTheme, canInstall, isInstalled, onInstall, onLockNow }: SettingsPageProps) {
  const { showToast } = useToast();
  const profile = useLiveQuery(() => db.settings.get('profile'), []);
  const fileRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [education, setEducation] = useState('');
  const [location, setLocation] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [importMode, setImportMode] = useState<'replace' | 'merge'>('replace');
  const [wipeOpen, setWipeOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [summary, setSummary] = useState<{ table: string; count: number }[]>([]);

  useEffect(() => {
    if (profile) {
      setName(profile.name);
      setTagline(profile.tagline);
      setEducation(profile.education);
      setLocation(profile.location);
    }
    getStorageSummary().then(setSummary).catch(() => {});
  }, [profile]);

  const totalRecords = summary.reduce((s, r) => s + r.count, 0);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await db.settings.update('profile', { name: name.trim(), tagline: tagline.trim(), education: education.trim(), location: location.trim() });
    showToast('Profile updated');
  };

  const handleSetPin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{4}(\d{2})?$/.test(newPin)) {
      showToast('PIN must be 4 or 6 digits', 'error');
      return;
    }
    if (newPin !== confirmPin) {
      showToast('PINs do not match', 'error');
      return;
    }
    const salt = generateSalt();
    const hash = await hashPin(newPin, salt);
    await db.settings.update('profile', { pinEnabled: true, pinSalt: salt, pinHash: hash });
    setNewPin('');
    setConfirmPin('');
    showToast('PIN Lock enabled!');
  };

  const disablePin = async () => {
    await db.settings.update('profile', { pinEnabled: false, pinHash: undefined, pinSalt: undefined });
    showToast('PIN Lock disabled', 'info');
  };

  const handleExport = async () => {
    const payload = await exportFullBackup();
    const filename = `nikhil-life-os-backup-${todayISO()}.json`;
    downloadFile(filename, JSON.stringify(payload, null, 2));
    showToast('Full JSON backup downloaded!');
  };

  const handleImport = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as LifeOSBackupPayload;
      const res = await importFullBackup(parsed, importMode);
      const updatedSummary = await getStorageSummary();
      setSummary(updatedSummary);
      showToast(`Restored ${res.importedRecords} records across ${res.importedTables} tables`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Invalid JSON backup file', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Settings, Security & Backup"
        subtitle="100% private on-device IndexedDB • Zero cloud dependency • Zero subscriptions"
      />

      {/* Profile */}
      <Card>
        <h2 className="text-base font-bold mb-3">Personal Profile</h2>
        <form onSubmit={saveProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div><label className="input-label">Full Name</label><input className="input-field" value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div><label className="input-label">Location</label><input className="input-field" value={location} onChange={(e) => setLocation(e.target.value)} /></div>
          <div><label className="input-label">Education</label><input className="input-field" value={education} onChange={(e) => setEducation(e.target.value)} /></div>
          <div><label className="input-label">Tagline</label><input className="input-field" value={tagline} onChange={(e) => setTagline(e.target.value)} /></div>
          <div className="sm:col-span-2 flex justify-end">
            <Button type="submit" size="sm">Save Profile</Button>
          </div>
        </form>
      </Card>

      {/* Appearance */}
      <Card>
        <h2 className="text-base font-bold mb-3">Appearance</h2>
        <div className="grid grid-cols-3 gap-2.5 max-w-md">
          {([
            { id: 'light', label: 'Light', icon: Sun },
            { id: 'dark', label: 'Dark', icon: Moon },
            { id: 'system', label: 'System', icon: Monitor }
          ] as const).map((item) => {
            const Icon = item.icon;
            const active = theme === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSetTheme(item.id)}
                className={`flex flex-col items-center gap-1.5 py-3 rounded-2xl border text-xs font-semibold transition-all cursor-pointer ${
                  active ? 'bg-[#1266F1] text-white border-[#1266F1]' : 'bg-[var(--surface-muted)]/60 border-[var(--border)]'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Security PIN Lock */}
      <Card>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-[#1266F1]" />
            <h2 className="text-base font-bold">Private PIN Lock</h2>
          </div>
          <Badge tone={profile?.pinEnabled ? 'green' : 'slate'}>
            {profile?.pinEnabled ? 'Enabled' : 'Disabled'}
          </Badge>
        </div>
        <p className="text-xs text-[var(--text-muted)] mb-3">
          Lock your Life OS on your Android phone with a 4 or 6 digit PIN stored as a salted SHA-256 hash on this device.
        </p>
        <form onSubmit={handleSetPin} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
          <div>
            <label className="input-label">{profile?.pinEnabled ? 'New PIN' : 'Set PIN (4 or 6 digits)'}</label>
            <input type="password" inputMode="numeric" maxLength={6} className="input-field tracking-widest" value={newPin} onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))} placeholder="••••" />
          </div>
          <div>
            <label className="input-label">Confirm PIN</label>
            <input type="password" inputMode="numeric" maxLength={6} className="input-field tracking-widest" value={confirmPin} onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ''))} placeholder="••••" />
          </div>
          <Button type="submit">{profile?.pinEnabled ? 'Update PIN' : 'Enable PIN'}</Button>
        </form>
        {profile?.pinEnabled && (
          <div className="flex flex-wrap gap-2 mt-3">
            <Button size="sm" variant="secondary" onClick={onLockNow}><Lock className="w-3.5 h-3.5" /> Lock Now</Button>
            <Button size="sm" variant="outline" onClick={disablePin}>Disable PIN Lock</Button>
          </div>
        )}
      </Card>

      {/* JSON Backup & Restore */}
      <Card className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold">JSON Backup &amp; Restore</h2>
            <p className="text-xs text-[var(--text-muted)]">
              {totalRecords} total records stored locally • Last backup: {profile?.lastBackupAt ? formatDate(profile.lastBackupAt) : 'Not backed up yet'}
            </p>
          </div>
          <Button onClick={handleExport}><Download className="w-4 h-4" /> Export Full JSON</Button>
        </div>

        <div className="flex flex-wrap items-center gap-3 p-3.5 rounded-2xl bg-[var(--surface-muted)]/60 border border-[var(--border)]">
          <select className="input-field !w-auto !py-2 !text-xs" value={importMode} onChange={(e) => setImportMode(e.target.value as 'replace' | 'merge')}>
            <option value="replace">Replace all existing data</option>
            <option value="merge">Merge with existing data</option>
          </select>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleImport(f);
              e.target.value = '';
            }}
          />
          <Button variant="secondary" size="sm" onClick={() => fileRef.current?.click()}>
            <Upload className="w-4 h-4" /> Import JSON Backup
          </Button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          {summary.filter((s) => s.count > 0).map((s) => (
            <div key={s.table} className="px-3 py-2 rounded-xl bg-[var(--surface-muted)]/50 flex justify-between">
              <span className="text-[var(--text-muted)] truncate pr-1">{s.table}</span>
              <span className="font-bold tabular-nums">{s.count}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Android PWA Installation Card */}
      <Card className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-[#1266F1]" />
            <h2 className="text-base font-bold">Android Installation (Free PWA)</h2>
          </div>
          <Badge tone={isInstalled ? 'green' : 'blue'}>{isInstalled ? 'Installed' : 'Web Mode'}</Badge>
        </div>
        <ol className="text-xs text-[var(--text-muted)] space-y-1.5 list-decimal list-inside leading-relaxed">
          <li>Host the built <code className="px-1 rounded bg-[var(--surface-muted)]">dist/</code> folder for free on <strong>GitHub Pages</strong> or <strong>Cloudflare Pages</strong>.</li>
          <li>Open your HTTPS URL in <strong>Google Chrome</strong> on your Android phone.</li>
          <li>Tap the <strong>⋮ menu</strong> → <strong>Add to Home screen</strong> / <strong>Install app</strong>.</li>
          <li>Launch <strong>Life OS</strong> from your home screen — it opens full-screen, works <strong>100% offline</strong>, and saves all data privately on your phone.</li>
        </ol>
        {canInstall && (
          <Button onClick={onInstall} size="sm"><Download className="w-4 h-4" /> Install Now</Button>
        )}
      </Card>

      {/* Optional Future Cloud Sync Architecture */}
      <Card className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-slate-500/12 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
          <CloudOff className="w-4 h-4" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold">Optional Cloud-Sync Adapter (Future-Ready)</h3>
            <Badge tone="slate">Local-Only Active</Badge>
          </div>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Defined in <code className="px-1 rounded bg-[var(--surface-muted)]">src/db/syncAdapter.ts</code>. The app never requires a server, subscription, or Firebase. Later you can plug in encrypted WebDAV, CouchDB, Google Drive AppData, or Cloudflare R2 if you ever want multi-device sync.
          </p>
        </div>
      </Card>

      {/* Danger Zone */}
      <Card className="border-rose-500/25 space-y-3">
        <h2 className="text-base font-bold text-rose-600 dark:text-rose-400">Danger Zone</h2>
        <div className="flex flex-wrap gap-2.5">
          <Button variant="outline" size="sm" onClick={() => setResetOpen(true)}>
            <RefreshCw className="w-4 h-4" /> Restore Starter Demo Data
          </Button>
          <Button variant="danger" size="sm" onClick={() => setWipeOpen(true)}>
            <Trash2 className="w-4 h-4" /> Delete All Data
          </Button>
        </div>
      </Card>

      <ConfirmDialog
        open={resetOpen}
        title="Restore Starter Demo Data"
        message="This replaces your current data with the initial sample dataset for Nikhil Paharia — Life OS. Export a JSON backup first if you want to keep your entries."
        confirmLabel="Restore Demo"
        onCancel={() => setResetOpen(false)}
        onConfirm={async () => {
          await seedInitialData(true);
          setSummary(await getStorageSummary());
          setResetOpen(false);
          showToast('Starter data restored', 'info');
        }}
      />

      <ConfirmDialog
        open={wipeOpen}
        title="Delete All Local Data"
        message="This permanently wipes ALL tasks, notes, finance records, workouts, YouTube ideas, reviews, and goals from IndexedDB on this device. This cannot be undone without a JSON backup."
        confirmLabel="Permanently Delete"
        requireText="DELETE"
        onCancel={() => setWipeOpen(false)}
        onConfirm={async () => {
          await wipeAllData();
          setSummary(await getStorageSummary());
          setWipeOpen(false);
          showToast('All local data deleted', 'info');
        }}
      />
    </div>
  );
}
