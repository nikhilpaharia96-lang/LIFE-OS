import React from 'react';
import { X } from 'lucide-react';

export function Card({
  children,
  className = '',
  onClick
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={`life-card p-4 sm:p-5 ${onClick ? 'cursor-pointer active:scale-[0.99]' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
  size?: 'sm' | 'md' | 'lg' | 'icon';
}) {
  const variants: Record<string, string> = {
    primary: 'bg-[#1266F1] hover:bg-[#0E56CC] text-white shadow-sm shadow-[#1266F1]/25 active:scale-[0.98]',
    secondary: 'bg-[#1266F1]/10 hover:bg-[#1266F1]/16 text-[#1266F1] dark:bg-[#38A1FF]/15 dark:text-[#38A1FF] dark:hover:bg-[#38A1FF]/25',
    outline: 'border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-muted)] text-[var(--text)]',
    ghost: 'hover:bg-[var(--surface-muted)] text-[var(--text-muted)] hover:text-[var(--text)]',
    danger: 'bg-rose-600 hover:bg-rose-700 text-white active:scale-[0.98]'
  };
  const sizes: Record<string, string> = {
    sm: 'px-3 py-1.5 text-xs rounded-xl',
    md: 'px-4 py-2.5 text-sm rounded-xl',
    lg: 'px-5 py-3 text-base rounded-2xl',
    icon: 'p-2 rounded-xl'
  };
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-all duration-150 disabled:opacity-50 disabled:pointer-events-none cursor-pointer ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Badge({
  children,
  tone = 'blue',
  className = ''
}: {
  children: React.ReactNode;
  tone?: 'blue' | 'green' | 'yellow' | 'red' | 'slate' | 'purple' | 'cyan';
  className?: string;
}) {
  const tones: Record<string, string> = {
    blue: 'bg-[#1266F1]/12 text-[#1266F1] dark:bg-[#38A1FF]/18 dark:text-[#60B4FF]',
    cyan: 'bg-sky-500/12 text-sky-700 dark:text-sky-300',
    green: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
    yellow: 'bg-amber-500/15 text-amber-800 dark:text-amber-300',
    red: 'bg-rose-500/12 text-rose-700 dark:text-rose-300',
    purple: 'bg-violet-500/12 text-violet-700 dark:text-violet-300',
    slate: 'bg-slate-500/12 text-slate-600 dark:text-slate-300'
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}

export function SectionHeader({
  title,
  subtitle,
  action
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
      <div>
        <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight text-[var(--text)]">{title}</h1>
        {subtitle && <p className="text-sm text-[var(--text-muted)] mt-0.5">{subtitle}</p>}
      </div>
      {action && <div className="flex items-center gap-2 shrink-0 flex-wrap">{action}</div>}
    </div>
  );
}

export function Tabs<T extends string>({
  items,
  active,
  onChange
}: {
  items: { id: T; label: string; count?: number }[];
  active: T;
  onChange: (id: T) => void;
}) {
  return (
    <div className="mb-5 -mx-1 px-1 overflow-x-auto no-scrollbar">
      <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-[var(--surface-muted)]/85 border border-[var(--border)] min-w-max">
        {items.map((tab) => {
          const isActive = tab.id === active;
          return (
            <button
              key={tab.id}
              onClick={() => onChange(tab.id)}
              className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-[13px] font-semibold transition-all duration-200 cursor-pointer ${
                isActive
                  ? 'bg-[var(--surface)] text-[#1266F1] dark:text-[#60B4FF] shadow-sm shadow-[#0B1F4D]/8 ring-1 ring-[var(--border)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              {tab.label}
              {typeof tab.count === 'number' && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] leading-none font-bold tabular-nums ${
                    isActive
                      ? 'bg-[#1266F1]/12 text-[#1266F1] dark:bg-[#38A1FF]/20 dark:text-[#60B4FF]'
                      : 'bg-slate-500/12 text-[var(--text-muted)]'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-lg'
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div
        className="absolute inset-0 bg-[#050914]/65 glass animate-fade-in"
        onClick={onClose}
      />
      <div
        className={`relative w-full ${maxWidth} max-h-[92vh] flex flex-col bg-[var(--surface)] border border-[var(--border-strong)] rounded-t-[28px] sm:rounded-[28px] shadow-2xl animate-sheet-up sm:animate-slide-up overflow-hidden`}
      >
        {/* Native-feeling mobile bottom sheet drag handle */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0">
          <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>
        <div className="flex items-start justify-between gap-3 px-5 py-3.5 sm:py-4 border-b border-[var(--border)] shrink-0">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-[var(--text)]">{title}</h2>
            {subtitle && <p className="text-xs text-[var(--text-muted)] mt-0.5">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-[var(--surface-muted)] text-[var(--text-muted)] transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-4 pb-safe">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Delete',
  onConfirm,
  onCancel,
  requireText
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  requireText?: string;
}) {
  const [typed, setTyped] = React.useState('');
  React.useEffect(() => {
    if (open) setTyped('');
  }, [open]);

  const canConfirm = !requireText || typed.trim().toUpperCase() === requireText.toUpperCase();

  return (
    <Modal open={open} onClose={onCancel} title={title} maxWidth="max-w-md">
      <p className="text-sm text-[var(--text-muted)] leading-relaxed">{message}</p>
      {requireText && (
        <div className="mt-4">
          <label className="input-label">Type {requireText} to confirm</label>
          <input
            className="input-field"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder={requireText}
            autoFocus
          />
        </div>
      )}
      <div className="flex justify-end gap-2 mt-5">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="danger" disabled={!canConfirm} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="life-card flex flex-col items-center justify-center text-center py-12 px-6">
      <div className="w-12 h-12 rounded-2xl bg-[#1266F1]/10 text-[#1266F1] dark:bg-[#38A1FF]/15 dark:text-[#38A1FF] flex items-center justify-center mb-3">
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="text-base font-bold text-[var(--text)]">{title}</h3>
      <p className="text-sm text-[var(--text-muted)] max-w-sm mt-1 mb-4">{description}</p>
      {action}
    </div>
  );
}

export function ProgressRing({
  value,
  size = 76,
  strokeWidth = 7,
  color = '#1266F1',
  label
}: {
  value: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  label?: string;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (clamped / 100) * circ;
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          className="text-slate-200 dark:text-slate-800"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.55s cubic-bezier(0.16, 1, 0.3, 1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-base font-bold tabular-nums leading-none text-[var(--text)]">{clamped}%</span>
        {label && <span className="text-[9px] font-medium text-[var(--text-muted)] mt-0.5">{label}</span>}
      </div>
    </div>
  );
}

export function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  accent = 'blue'
}: {
  label: string;
  value: string | number;
  sub?: string;
  icon: React.ComponentType<{ className?: string }>;
  accent?: 'blue' | 'green' | 'amber' | 'rose' | 'purple' | 'cyan';
}) {
  const accents: Record<string, string> = {
    blue: 'bg-[#1266F1]/12 text-[#1266F1] ring-[#1266F1]/15 dark:bg-[#38A1FF]/18 dark:text-[#60B4FF] dark:ring-[#38A1FF]/20',
    green: 'bg-emerald-500/12 text-emerald-600 ring-emerald-500/15 dark:text-emerald-400',
    amber: 'bg-amber-500/12 text-amber-600 ring-amber-500/15 dark:text-amber-400',
    rose: 'bg-rose-500/12 text-rose-600 ring-rose-500/15 dark:text-rose-400',
    purple: 'bg-violet-500/12 text-violet-600 ring-violet-500/15 dark:text-violet-400',
    cyan: 'bg-sky-500/12 text-sky-600 ring-sky-500/15 dark:text-sky-400'
  };
  return (
    <Card className="flex items-start justify-between gap-3 relative overflow-hidden">
      <div className="min-w-0 relative">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)] leading-tight">{label}</p>
        <p className="text-xl sm:text-2xl font-extrabold tracking-tight tabular-nums text-[var(--text)] mt-1 truncate">
          {value}
        </p>
        {sub && <p className="text-[11px] text-[var(--text-muted)] mt-1 truncate">{sub}</p>}
      </div>
      <div className={`w-10 h-10 rounded-2xl ring-1 flex items-center justify-center shrink-0 ${accents[accent]}`}>
        <Icon className="w-5 h-5" />
      </div>
    </Card>
  );
}
