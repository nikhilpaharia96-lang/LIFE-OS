import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import {
  Plus,
  TrendingUp,
  TrendingDown,
  Wallet,
  PiggyBank,
  Trash2,
  Edit3,
  Briefcase,
  Target,
  Scale,
  Download
} from 'lucide-react';
import { db } from '../../db/database';
import {
  currentMonthISO,
  downloadFile,
  formatDate,
  formatINR,
  monthLabel,
  offsetDateISO,
  todayISO,
  uid
} from '../../utils/format';
import { Badge, Button, Card, EmptyState, Modal, SectionHeader, StatCard, Tabs } from '../../components/ui';
import { useToast } from '../../components/ui/Toast';
import type {
  FinanceTransaction,
  FinancialGoal,
  MonthlyBudget,
  NetWorthItem,
  TransactionType
} from '../../types';

type FinTab = 'overview' | 'transactions' | 'budgets' | 'goals' | 'business';

const PIE_COLORS = ['#2348D6', '#5B7CFA', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

export function FinancePage() {
  const { showToast } = useToast();
  const transactions = useLiveQuery(() => db.transactions.toArray(), []) ?? [];
  const budgets = useLiveQuery(() => db.budgets.toArray(), []) ?? [];
  const finGoals = useLiveQuery(() => db.financialGoals.toArray(), []) ?? [];
  const netWorthItems = useLiveQuery(() => db.netWorthItems.toArray(), []) ?? [];
  const quotations = useLiveQuery(() => db.quotations.toArray(), []) ?? [];

  const [tab, setTab] = useState<FinTab>('overview');
  const [selectedMonth, setSelectedMonth] = useState(currentMonthISO());
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');

  const [txModal, setTxModal] = useState(false);
  const [txForm, setTxForm] = useState<Partial<FinanceTransaction>>({});
  const [budgetModal, setBudgetModal] = useState(false);
  const [budgetForm, setBudgetForm] = useState<Partial<MonthlyBudget>>({});
  const [goalModal, setGoalModal] = useState(false);
  const [goalForm, setGoalForm] = useState<Partial<FinancialGoal>>({});
  const [nwModal, setNwModal] = useState(false);
  const [nwForm, setNwForm] = useState<Partial<NetWorthItem>>({});

  const monthTx = useMemo(
    () => transactions.filter((t) => t.date.startsWith(selectedMonth)),
    [transactions, selectedMonth]
  );

  const totals = useMemo(() => {
    const income = monthTx.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expense = monthTx.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const savings = monthTx.filter((t) => t.type === 'savings').reduce((s, t) => s + t.amount, 0);
    const bizRevenue = transactions.filter((t) => t.isBusiness && t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const bizExpense = transactions.filter((t) => t.isBusiness && t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const outstanding = quotations
      .filter((q) => q.type === 'invoice' && (q.status === 'pending' || q.status === 'overdue'))
      .reduce((s, q) => s + q.amount, 0);
    const assets = netWorthItems.filter((i) => i.kind === 'asset').reduce((s, i) => s + i.amount, 0);
    const liabilities = netWorthItems.filter((i) => i.kind === 'liability').reduce((s, i) => s + i.amount, 0);
    return {
      income,
      expense,
      savings,
      netCashflow: income - expense,
      bizRevenue,
      bizExpense,
      bizProfit: bizRevenue - bizExpense,
      outstanding,
      assets,
      liabilities,
      netWorth: assets - liabilities
    };
  }, [monthTx, transactions, quotations, netWorthItems]);

  const monthlySeries = useMemo(() => {
    const monthsSet = new Set<string>();
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      monthsSet.add(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
    }
    return Array.from(monthsSet).map((m) => {
      const list = transactions.filter((t) => t.date.startsWith(m));
      return {
        month: monthLabel(m),
        income: list.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0),
        expense: list.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
        savings: list.filter((t) => t.type === 'savings').reduce((s, t) => s + t.amount, 0)
      };
    });
  }, [transactions]);

  const expenseBreakdown = useMemo(() => {
    const map: Record<string, number> = {};
    monthTx
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        map[t.category] = (map[t.category] || 0) + t.amount;
      });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [monthTx]);

  const monthBudgets = useMemo(
    () => budgets.filter((b) => b.month === selectedMonth),
    [budgets, selectedMonth]
  );

  const visibleTx = useMemo(
    () =>
      [...transactions]
        .filter((t) => (typeFilter === 'all' ? true : t.type === typeFilter))
        .sort((a, b) => b.date.localeCompare(a.date)),
    [transactions, typeFilter]
  );

  return (
    <div>
      <SectionHeader
        title="Finance"
        subtitle="Income, spending, savings and net worth"
        action={
          <>
            <input
              type="month"
              className="input-field !py-2 !text-xs w-auto"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
            />
            <Button size="sm" variant="outline" onClick={() => {
              const rows = [
                ['Date', 'Type', 'Category', 'Title', 'Amount (INR)', 'Account', 'Business', 'Notes'],
                ...[...transactions].sort((a, b) => b.date.localeCompare(a.date)).map((t) => [
                  t.date, t.type, t.category, t.title, String(t.amount), t.account, t.isBusiness ? 'Yes' : 'No', t.notes || ''
                ])
              ].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
              downloadFile(`nikhil-finance-${todayISO()}.csv`, rows, 'text/csv;charset=utf-8');
              showToast('Exported transactions CSV!');
            }}>
              <Download className="w-3.5 h-3.5" /> CSV
            </Button>
            <Button size="sm" onClick={() => { setTxForm({ type: 'expense', date: todayISO(), account: 'UPI', category: 'Food & Mess' }); setTxModal(true); }}>
              <Plus className="w-4 h-4" /> Transaction
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <StatCard label="Month Income" value={formatINR(totals.income)} icon={TrendingUp} accent="green" />
        <StatCard label="Month Expenses" value={formatINR(totals.expense)} icon={TrendingDown} accent="rose" />
        <StatCard label="Month Savings" value={formatINR(totals.savings)} sub={`Surplus: ${formatINR(totals.netCashflow)}`} icon={PiggyBank} accent="blue" />
        <StatCard label="Net Worth" value={formatINR(totals.netWorth)} sub={`Pending: ${formatINR(totals.outstanding)}`} icon={Wallet} accent="purple" />
      </div>

      <Tabs
        active={tab}
        onChange={setTab}
        items={[
          { id: 'overview', label: 'Analytics' },
          { id: 'transactions', label: 'Transactions', count: transactions.length },
          { id: 'budgets', label: 'Monthly Budgets', count: monthBudgets.length },
          { id: 'goals', label: 'Goals & Net Worth' },
          { id: 'business', label: 'Business Profit' }
        ]}
      />

      {/* OVERVIEW / CHARTS */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          <Card className="lg:col-span-3">
            <h3 className="text-base font-bold mb-1">6-Month Income vs Expenses vs Savings</h3>
            <p className="text-xs text-[var(--text-muted)] mb-4">All amounts in Indian Rupees (₹)</p>
            {!monthlySeries.some((m) => Object.values(m).some((v) => typeof v === 'number' && v > 0)) ? (
              <p className="text-sm text-[var(--text-muted)] py-6">Add your first transaction and the chart shows up here.</p>
            ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlySeries} margin={{ top: 4, right: 4, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v >= 1000 ? `${v / 1000}k` : v}`} />
                  <Tooltip
                    formatter={(val: number) => formatINR(val)}
                    contentStyle={{ borderRadius: '12px', background: '#14213D', color: '#fff', border: 'none', fontSize: '12px' }}
                  />
                  <Bar dataKey="income" name="Income" fill="#10B981" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="expense" name="Expense" fill="#EF4444" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="savings" name="Savings" fill="#2348D6" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            )}
          </Card>

          <Card className="lg:col-span-2">
            <h3 className="text-base font-bold mb-1">Expense Breakdown</h3>
            <p className="text-xs text-[var(--text-muted)] mb-3">{monthLabel(selectedMonth)}</p>
            {expenseBreakdown.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)] text-center py-14">No expenses logged this month.</p>
            ) : (
              <>
                <div className="h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={expenseBreakdown} dataKey="value" nameKey="name" innerRadius={42} outerRadius={68} paddingAngle={3}>
                        {expenseBreakdown.map((_, idx) => (
                          <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(val: number) => formatINR(val)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-1.5 mt-2">
                  {expenseBreakdown.map((item, idx) => (
                    <div key={item.name} className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ background: PIE_COLORS[idx % PIE_COLORS.length] }} />
                        {item.name}
                      </span>
                      <span className="font-bold tabular-nums">{formatINR(item.value)}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </Card>
        </div>
      )}

      {/* TRANSACTIONS */}
      {tab === 'transactions' && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {(['all', 'income', 'expense', 'savings'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize border cursor-pointer ${
                  typeFilter === t ? 'bg-[#2348D6] text-white border-[#2348D6]' : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          {visibleTx.length === 0 ? (
            <EmptyState icon={Wallet} title="No transactions yet" description="Record income, expenses & savings in INR." />
          ) : (
            <div className="space-y-2">
              {visibleTx.map((tx) => (
                <Card key={tx.id} className="p-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge tone={tx.type === 'income' ? 'green' : tx.type === 'expense' ? 'red' : 'blue'}>{tx.type}</Badge>
                      <Badge tone="slate">{tx.category}</Badge>
                      <span className="text-[11px] text-[var(--text-muted)]">{tx.account} • {formatDate(tx.date, { day: 'numeric', month: 'short' })}</span>
                      {tx.isBusiness && <Badge tone="purple">Biz</Badge>}
                    </div>
                    <p className="text-sm font-bold mt-1 truncate">{tx.title}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`text-sm sm:text-base font-bold tabular-nums ${
                      tx.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : tx.type === 'expense' ? 'text-rose-600 dark:text-rose-400' : 'text-[#2348D6] dark:text-[#5B7CFA]'
                    }`}>
                      {tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : ''}{formatINR(tx.amount)}
                    </span>
                    <button onClick={() => { setTxForm({ ...tx }); setTxModal(true); }} className="p-1.5 rounded-lg hover:bg-[var(--surface-muted)] text-[var(--text-muted)] cursor-pointer"><Edit3 className="w-3.5 h-3.5" /></button>
                    <button onClick={() => db.transactions.delete(tx.id)} className="p-1.5 rounded-lg hover:bg-rose-500/10 text-[var(--text-muted)] hover:text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* BUDGETS */}
      {tab === 'budgets' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-xs text-[var(--text-muted)]">Budgets for {monthLabel(selectedMonth)}</p>
            <Button size="sm" onClick={() => { setBudgetForm({ month: selectedMonth, category: 'Food & Mess', limitAmount: 3000 }); setBudgetModal(true); }}>
              <Plus className="w-4 h-4" /> Set Budget
            </Button>
          </div>
          {monthBudgets.length === 0 ? (
            <EmptyState icon={Wallet} title="No budgets set for this month" description="Control spending with clear INR category limits." />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {monthBudgets.map((b) => {
                const spent = monthTx.filter((t) => t.type === 'expense' && t.category === b.category).reduce((s, t) => s + t.amount, 0);
                const pct = b.limitAmount > 0 ? Math.round((spent / b.limitAmount) * 100) : 0;
                const over = spent > b.limitAmount;
                return (
                  <Card key={b.id} className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold">{b.category}</h4>
                      <div className="flex items-center gap-1">
                        <Badge tone={over ? 'red' : pct > 80 ? 'yellow' : 'green'}>{pct}%</Badge>
                        <button onClick={() => db.budgets.delete(b.id)} className="p-1.5 rounded-lg hover:bg-rose-500/10 text-[var(--text-muted)] hover:text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </div>
                    <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${over ? 'bg-rose-500' : pct > 80 ? 'bg-amber-500' : 'bg-[#2348D6]'}`}
                        style={{ width: `${Math.min(100, pct)}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-[var(--text-muted)] tabular-nums">
                      <span>Spent: <strong className={over ? 'text-rose-600' : ''}>{formatINR(spent)}</strong></span>
                      <span>Limit: <strong>{formatINR(b.limitAmount)}</strong></span>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* GOALS & NET WORTH */}
      {tab === 'goals' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold flex items-center gap-2"><Target className="w-4 h-4 text-[#2348D6]" /> Financial Goals</h3>
              <Button size="sm" onClick={() => { setGoalForm({ category: 'Emergency', targetDate: offsetDateISO(180), currentAmount: 0 }); setGoalModal(true); }}>+ Goal</Button>
            </div>
            {finGoals.map((g) => {
              const pct = g.targetAmount > 0 ? Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 1000) / 10) : 0;
              return (
                <Card key={g.id} className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Badge tone="blue">{g.category}</Badge>
                      <h4 className="text-sm font-bold mt-1">{g.title}</h4>
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => { setGoalForm({ ...g }); setGoalModal(true); }} className="p-1.5 rounded-lg hover:bg-[var(--surface-muted)] text-[var(--text-muted)] cursor-pointer"><Edit3 className="w-3.5 h-3.5" /></button>
                      <button onClick={() => db.financialGoals.delete(g.id)} className="p-1.5 rounded-lg hover:bg-rose-500/10 text-[var(--text-muted)] hover:text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-[#2348D6] to-emerald-500" style={{ width: `${Math.max(1, pct)}%` }} />
                  </div>
                  <div className="flex justify-between text-xs tabular-nums">
                    <span className="font-semibold">{formatINR(g.currentAmount)} / {formatINR(g.targetAmount, true)}</span>
                    <span className="text-[#2348D6] dark:text-[#5B7CFA] font-bold">{pct}%</span>
                  </div>
                </Card>
              );
            })}
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold flex items-center gap-2"><Scale className="w-4 h-4 text-emerald-500" /> Net Worth Items</h3>
              <Button size="sm" onClick={() => { setNwForm({ kind: 'asset', category: 'Cash & Bank', amount: 0 }); setNwModal(true); }}>+ Item</Button>
            </div>
            <Card className="bg-gradient-to-br from-[#14213D] to-[#2348D6] text-white border-none">
              <p className="text-xs text-blue-200 font-semibold">Current Net Worth</p>
              <p className="text-3xl font-black tabular-nums mt-1">{formatINR(totals.netWorth)}</p>
              <div className="flex gap-4 text-xs text-blue-100 mt-2 tabular-nums">
                <span>Assets: {formatINR(totals.assets)}</span>
                <span>Liabilities: {formatINR(totals.liabilities)}</span>
              </div>
            </Card>
            {netWorthItems.map((nw) => (
              <Card key={nw.id} className="p-3.5 flex items-center justify-between gap-2">
                <div>
                  <Badge tone={nw.kind === 'asset' ? 'green' : 'red'}>{nw.kind}</Badge>
                  <p className="text-sm font-bold mt-1">{nw.name}</p>
                  <p className="text-[11px] text-[var(--text-muted)]">{nw.category}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold tabular-nums">{formatINR(nw.amount)}</span>
                  <button onClick={() => { setNwForm({ ...nw }); setNwModal(true); }} className="p-1.5 rounded-lg hover:bg-[var(--surface-muted)] text-[var(--text-muted)] cursor-pointer"><Edit3 className="w-3.5 h-3.5" /></button>
                  <button onClick={() => db.netWorthItems.delete(nw.id)} className="p-1.5 rounded-lg hover:bg-rose-500/10 text-[var(--text-muted)] hover:text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* BUSINESS PROFIT */}
      {tab === 'business' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <StatCard label="Business Revenue" value={formatINR(totals.bizRevenue)} icon={Briefcase} accent="green" />
            <StatCard label="Business Expenses" value={formatINR(totals.bizExpense)} icon={TrendingDown} accent="rose" />
            <StatCard label="Net Profit" value={formatINR(totals.bizProfit)} icon={TrendingUp} accent="blue" />
            <StatCard label="Outstanding Payments" value={formatINR(totals.outstanding)} icon={Wallet} accent="amber" />
          </div>
          <Card>
            <h3 className="text-base font-bold mb-3">Business Transactions</h3>
            <div className="space-y-2">
              {transactions.filter((t) => t.isBusiness).length === 0 ? (
                <p className="text-sm text-[var(--text-muted)] py-6 text-center">Mark transactions as &ldquo;Business&rdquo; to track freelance profit automatically.</p>
              ) : (
                transactions
                  .filter((t) => t.isBusiness)
                  .sort((a, b) => b.date.localeCompare(a.date))
                  .map((tx) => (
                    <div key={tx.id} className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--surface-muted)]/60">
                      <div>
                        <p className="text-sm font-semibold">{tx.title}</p>
                        <p className="text-[11px] text-[var(--text-muted)]">{tx.category} • {formatDate(tx.date)}</p>
                      </div>
                      <span className={`font-bold tabular-nums text-sm ${tx.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {tx.type === 'income' ? '+' : '-'}{formatINR(tx.amount)}
                      </span>
                    </div>
                  ))
              )}
            </div>
          </Card>
        </div>
      )}

      {/* MODALS */}
      <Modal open={txModal} onClose={() => setTxModal(false)} title={txForm.id ? 'Edit Transaction' : 'New Transaction (INR)'}>
        <form className="space-y-3" onSubmit={async (e) => {
          e.preventDefault();
          if (!txForm.title?.trim() || !txForm.amount) return;
          if (txForm.id) await db.transactions.update(txForm.id, { ...txForm, amount: Number(txForm.amount) });
          else await db.transactions.add({
            id: uid('tx'),
            type: (txForm.type || 'expense') as TransactionType,
            amount: Number(txForm.amount),
            category: txForm.category || 'General',
            title: txForm.title.trim(),
            date: txForm.date || todayISO(),
            account: (txForm.account || 'UPI') as FinanceTransaction['account'],
            isBusiness: Boolean(txForm.isBusiness),
            notes: txForm.notes,
            createdAt: new Date().toISOString()
          });
          setTxModal(false); showToast('Transaction saved');
        }}>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="input-label">Type</label><select className="input-field" value={txForm.type || 'expense'} onChange={(e) => setTxForm({ ...txForm, type: e.target.value as TransactionType })}><option value="income">Income</option><option value="expense">Expense</option><option value="savings">Savings</option></select></div>
            <div><label className="input-label">Amount (₹)</label><input type="number" step="0.01" className="input-field tabular-nums" value={txForm.amount ?? ''} onChange={(e) => setTxForm({ ...txForm, amount: Number(e.target.value) })} required /></div>
          </div>
          <div><label className="input-label">Title</label><input className="input-field" value={txForm.title || ''} onChange={(e) => setTxForm({ ...txForm, title: e.target.value })} required /></div>
          <div className="grid grid-cols-3 gap-2">
            <div><label className="input-label">Category</label><input className="input-field" list="tx-cats" value={txForm.category || ''} onChange={(e) => setTxForm({ ...txForm, category: e.target.value })} /><datalist id="tx-cats"><option>Freelancing</option><option>Tutoring</option><option>YouTube</option><option>Food & Mess</option><option>Education</option><option>Transport</option><option>Fitness</option><option>Software & Tools</option><option>Emergency Fund</option><option>Travel</option></datalist></div>
            <div><label className="input-label">Account</label><select className="input-field" value={txForm.account || 'UPI'} onChange={(e) => setTxForm({ ...txForm, account: e.target.value as FinanceTransaction['account'] })}><option>UPI</option><option>Bank</option><option>Cash</option><option>Business</option><option>Investments</option></select></div>
            <div><label className="input-label">Date</label><input type="date" className="input-field" value={txForm.date || todayISO()} onChange={(e) => setTxForm({ ...txForm, date: e.target.value })} /></div>
          </div>
          <label className="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" checked={Boolean(txForm.isBusiness)} onChange={(e) => setTxForm({ ...txForm, isBusiness: e.target.checked })} className="w-4 h-4 accent-[#2348D6]" /> Business revenue / expense</label>
          <div><label className="input-label">Notes</label><textarea className="input-field" value={txForm.notes || ''} onChange={(e) => setTxForm({ ...txForm, notes: e.target.value })} /></div>
          <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setTxModal(false)}>Cancel</Button><Button type="submit">Save</Button></div>
        </form>
      </Modal>

      <Modal open={budgetModal} onClose={() => setBudgetModal(false)} title="Set Monthly Budget">
        <form className="space-y-3" onSubmit={async (e) => {
          e.preventDefault();
          if (!budgetForm.category?.trim() || !budgetForm.limitAmount) return;
          await db.budgets.add({ id: uid('b'), month: budgetForm.month || selectedMonth, category: budgetForm.category.trim(), limitAmount: Number(budgetForm.limitAmount) });
          setBudgetModal(false); showToast('Budget saved');
        }}>
          <div><label className="input-label">Category</label><input className="input-field" value={budgetForm.category || ''} onChange={(e) => setBudgetForm({ ...budgetForm, category: e.target.value })} required /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="input-label">Month</label><input type="month" className="input-field" value={budgetForm.month || selectedMonth} onChange={(e) => setBudgetForm({ ...budgetForm, month: e.target.value })} /></div>
            <div><label className="input-label">Limit (₹)</label><input type="number" className="input-field" value={budgetForm.limitAmount ?? ''} onChange={(e) => setBudgetForm({ ...budgetForm, limitAmount: Number(e.target.value) })} required /></div>
          </div>
          <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setBudgetModal(false)}>Cancel</Button><Button type="submit">Save Budget</Button></div>
        </form>
      </Modal>

      <Modal open={goalModal} onClose={() => setGoalModal(false)} title="Financial Goal (INR)">
        <form className="space-y-3" onSubmit={async (e) => {
          e.preventDefault();
          if (!goalForm.title?.trim()) return;
          if (goalForm.id) await db.financialGoals.update(goalForm.id, { ...goalForm, targetAmount: Number(goalForm.targetAmount), currentAmount: Number(goalForm.currentAmount) });
          else await db.financialGoals.add({ id: uid('fg'), title: goalForm.title.trim(), category: (goalForm.category || 'Emergency') as FinancialGoal['category'], targetAmount: Number(goalForm.targetAmount || 0), currentAmount: Number(goalForm.currentAmount || 0), targetDate: goalForm.targetDate || offsetDateISO(180), notes: goalForm.notes });
          setGoalModal(false); showToast('Financial goal saved');
        }}>
          <div><label className="input-label">Title</label><input className="input-field" value={goalForm.title || ''} onChange={(e) => setGoalForm({ ...goalForm, title: e.target.value })} required /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="input-label">Category</label><select className="input-field" value={goalForm.category || 'Emergency'} onChange={(e) => setGoalForm({ ...goalForm, category: e.target.value as FinancialGoal['category'] })}><option>Emergency</option><option>Gear</option><option>Education</option><option>Travel</option><option>Wealth</option><option>Business</option></select></div>
            <div><label className="input-label">Target Date</label><input type="date" className="input-field" value={goalForm.targetDate || ''} onChange={(e) => setGoalForm({ ...goalForm, targetDate: e.target.value })} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="input-label">Current (₹)</label><input type="number" className="input-field" value={goalForm.currentAmount ?? 0} onChange={(e) => setGoalForm({ ...goalForm, currentAmount: Number(e.target.value) })} /></div>
            <div><label className="input-label">Target (₹)</label><input type="number" className="input-field" value={goalForm.targetAmount ?? 0} onChange={(e) => setGoalForm({ ...goalForm, targetAmount: Number(e.target.value) })} required /></div>
          </div>
          <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setGoalModal(false)}>Cancel</Button><Button type="submit">Save Goal</Button></div>
        </form>
      </Modal>

      <Modal open={nwModal} onClose={() => setNwModal(false)} title="Net Worth Item">
        <form className="space-y-3" onSubmit={async (e) => {
          e.preventDefault();
          if (!nwForm.name?.trim()) return;
          const now = new Date().toISOString();
          if (nwForm.id) await db.netWorthItems.update(nwForm.id, { ...nwForm, amount: Number(nwForm.amount), updatedAt: now });
          else await db.netWorthItems.add({ id: uid('nw'), name: nwForm.name.trim(), kind: (nwForm.kind || 'asset') as NetWorthItem['kind'], category: nwForm.category || 'Cash & Bank', amount: Number(nwForm.amount || 0), updatedAt: now });
          setNwModal(false); showToast('Net worth item saved');
        }}>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="input-label">Type</label><select className="input-field" value={nwForm.kind || 'asset'} onChange={(e) => setNwForm({ ...nwForm, kind: e.target.value as NetWorthItem['kind'] })}><option value="asset">Asset (+)</option><option value="liability">Liability (-)</option></select></div>
            <div><label className="input-label">Amount (₹)</label><input type="number" className="input-field" value={nwForm.amount ?? 0} onChange={(e) => setNwForm({ ...nwForm, amount: Number(e.target.value) })} required /></div>
          </div>
          <div><label className="input-label">Name</label><input className="input-field" value={nwForm.name || ''} onChange={(e) => setNwForm({ ...nwForm, name: e.target.value })} required /></div>
          <div><label className="input-label">Category</label><input className="input-field" placeholder="Cash & Bank / Investments / Business / Debt" value={nwForm.category || ''} onChange={(e) => setNwForm({ ...nwForm, category: e.target.value })} /></div>
          <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setNwModal(false)}>Cancel</Button><Button type="submit">Save</Button></div>
        </form>
      </Modal>
    </div>
  );
}
