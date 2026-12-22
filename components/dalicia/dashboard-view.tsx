'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertCircle,
  ArrowUpRight,
  Calculator,
  ChevronDown,
  FilePlus2,
  FolderOpen,
  Receipt,
  TrendingUp,
} from 'lucide-react';
import { useDalicia } from '@/lib/dalicia-store';
import { MONTHLY_REVENUE_2025, MONTHLY_REVENUE_2026 } from '@/lib/dalicia-seed';
import { formatDateFr, formatMoney } from '@/lib/dalicia-format';
import type { NavPage } from '@/lib/dalicia-types';
import { StatusTag, statusToneFor } from './ui-primitives';

const SHORT_MONTH_MAP: Record<string, string> = {
  'janv.': 'J',
  'févr.': 'F',
  mars: 'M',
  'avr.': 'A',
  mai: 'M',
  juin: 'J',
  'juil.': 'J',
  'août': 'A',
  'sept.': 'S',
  'oct.': 'O',
  'nov.': 'N',
  'déc.': 'D',
};

function formatCompactEuro(cents: number): string {
  const euros = cents / 100;
  if (euros >= 1000) {
    const val = (euros / 1000).toFixed(euros % 1000 === 0 ? 0 : 1).replace('.', ',');
    return `${val} k€`;
  }
  return `${Math.round(euros)} €`;
}

export function DashboardView({
  onNavigate,
  onOpenProject,
  onCreateQuote,
  onCreateInvoice,
  onCreateExpense,
}: {
  onNavigate: (page: NavPage) => void;
  onOpenProject: (id: string) => void;
  onCreateQuote: () => void;
  onCreateInvoice: () => void;
  onCreateExpense: () => void;
}) {
  const { state } = useDalicia();
  const [subTab, setSubTab] = useState<'overview' | 'financial'>('overview');
  const [year, setYear] = useState<'2026' | '2025'>('2026');
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 640px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const chartData = useMemo(() => {
    const source = year === '2026' ? MONTHLY_REVENUE_2026 : MONTHLY_REVENUE_2025;
    return source.map((item) => {
      const total = item.paid + item.pending + item.overdue;
      return {
        ...item,
        shortMonth: SHORT_MONTH_MAP[item.month] ?? item.month.slice(0, 1).toUpperCase(),
        total,
        totalLabel: total > 0 ? `${(total / 1000).toFixed(0)}k` : '',
      };
    });
  }, [year]);

  const totals = useMemo(() => {
    const paid = chartData.reduce((s, m) => s + m.paid, 0);
    const pending = chartData.reduce((s, m) => s + m.pending, 0);
    const overdue = chartData.reduce((s, m) => s + m.overdue, 0);
    return { paid, pending, overdue, total: paid + pending + overdue };
  }, [chartData]);

  const maxMonthly = useMemo(
    () => Math.max(50000, ...chartData.map((m) => Math.ceil((m.total * 1.18) / 5000) * 5000)),
    [chartData]
  );

  const pendingQuotes = useMemo(
    () => state.quotes.filter((q) => q.status === 'Envoyé'),
    [state.quotes]
  );
  const pendingQuotesTotal = useMemo(
    () => pendingQuotes.reduce((s, q) => s + q.totalTtcCents, 0),
    [pendingQuotes]
  );

  const overdueInvoices = useMemo(
    () => state.documents.filter((d) => d.kind === 'invoice' && d.status === 'Impayé'),
    [state.documents]
  );
  const overdueTotal = useMemo(
    () => overdueInvoices.reduce((s, d) => s + d.totalTtcCents, 0),
    [overdueInvoices]
  );

  const activeProjects = useMemo(
    () => state.projects.filter((p) => p.status === 'En cours' || p.status === 'En retard'),
    [state.projects]
  );

  const expensesTotalHt = useMemo(
    () => state.expenses.reduce((s, e) => s + e.totalHtCents, 0),
    [state.expenses]
  );

  const acceptedQuotes = useMemo(
    () => state.quotes.filter((q) => q.status === 'Accepté'),
    [state.quotes]
  );
  const acceptedQuotesTotal = useMemo(
    () => acceptedQuotes.reduce((s, q) => s + q.totalHtCents, 0),
    [acceptedQuotes]
  );
  const signRate = state.quotes.length
    ? Math.round((acceptedQuotes.length / state.quotes.length) * 100)
    : 0;

  const firstName = state.company.managerName.split(' ')[0] || 'Alain';

  return (
    <div className="w-full min-w-0 space-y-5 overflow-x-clip sm:space-y-6">
      {/* Greeting & Sub-tabs */}
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="truncate text-[28px] font-bold leading-tight tracking-[-0.04em] text-ink sm:text-[32px]">
            Bonjour {firstName}
          </h1>
          <div className="mt-3 inline-flex max-w-full items-center gap-1 rounded-full bg-mist p-1 ring-1 ring-inset ring-white/10">
            <button
              type="button"
              onClick={() => setSubTab('overview')}
              className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition-all ${
                subTab === 'overview'
                  ? 'bg-[var(--bg-surface-solid)] text-ink shadow-sm'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Vue d’ensemble
            </button>
            <button
              type="button"
              onClick={() => setSubTab('financial')}
              className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition-all ${
                subTab === 'financial'
                  ? 'bg-[var(--bg-surface-solid)] text-ink shadow-sm'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Rapport financier
            </button>
          </div>
        </div>
      </div>

      {subTab === 'overview' ? (
        <div className="grid w-full min-w-0 grid-cols-1 items-start gap-4 sm:gap-5 xl:grid-cols-[1.5fr_0.95fr]">
          {/* LEFT COLUMN */}
          <div className="min-w-0 space-y-4 sm:space-y-5">
            {/* 3 Quick action cards — compact 3-column Liquid Glass tiles */}
            <div className="grid w-full min-w-0 grid-cols-3 gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={onCreateQuote}
                className="surface-card surface-card-hover flex min-w-0 flex-col items-center justify-center gap-2 rounded-[20px] px-2 py-3.5 text-center sm:gap-2.5 sm:px-4 sm:py-5"
              >
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-[13px] sm:h-11 sm:w-11"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-bg)' }}
                >
                  <Calculator className="h-[19px] w-[19px] sm:h-5 sm:w-5" strokeWidth={1.8} />
                </span>
                <span className="truncate text-[11.5px] font-semibold leading-tight tracking-[-0.01em] text-ink sm:text-[13.5px]">
                  <span className="sm:hidden">Devis</span>
                  <span className="hidden sm:inline">Créer un devis</span>
                </span>
              </button>
              <button
                type="button"
                onClick={onCreateInvoice}
                className="surface-card surface-card-hover flex min-w-0 flex-col items-center justify-center gap-2 rounded-[20px] px-2 py-3.5 text-center sm:gap-2.5 sm:px-4 sm:py-5"
              >
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-[13px] sm:h-11 sm:w-11"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-bg)' }}
                >
                  <FilePlus2 className="h-[19px] w-[19px] sm:h-5 sm:w-5" strokeWidth={1.8} />
                </span>
                <span className="truncate text-[11.5px] font-semibold leading-tight tracking-[-0.01em] text-ink sm:text-[13.5px]">
                  <span className="sm:hidden">Facture</span>
                  <span className="hidden sm:inline">Créer une facture</span>
                </span>
              </button>
              <button
                type="button"
                onClick={onCreateExpense}
                className="surface-card surface-card-hover flex min-w-0 flex-col items-center justify-center gap-2 rounded-[20px] px-2 py-3.5 text-center sm:gap-2.5 sm:px-4 sm:py-5"
              >
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-[13px] sm:h-11 sm:w-11"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-bg)' }}
                >
                  <Receipt className="h-[19px] w-[19px] sm:h-5 sm:w-5" strokeWidth={1.8} />
                </span>
                <span className="truncate text-[11.5px] font-semibold leading-tight tracking-[-0.01em] text-ink sm:text-[13.5px]">
                  <span className="sm:hidden">Dépense</span>
                  <span className="hidden sm:inline">Créer une dépense</span>
                </span>
              </button>
            </div>

            {/* Revenue Card — Optical Liquid Glass */}
            <section className="surface-card w-full min-w-0 overflow-hidden rounded-[22px] p-4 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-2.5">
                  <span
                    className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px]"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-bg)' }}
                  >
                    <TrendingUp className="h-4 w-4" strokeWidth={2} />
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-[17px] font-bold tracking-[-0.02em] text-ink">Revenus</h2>
                    <p className="mt-0.5 truncate text-[12px] text-ink-muted tabular">
                      {formatCompactEuro(totals.total * 100)} facturés ·{' '}
                      <span style={{ color: 'var(--kpi-rose-text)' }}>
                        {formatCompactEuro(totals.overdue * 100)} impayés
                      </span>
                    </p>
                  </div>
                </div>
                <div className="relative shrink-0">
                  <select
                    aria-label="Année"
                    value={year}
                    onChange={(e) => setYear(e.target.value as '2026' | '2025')}
                    className="h-9 appearance-none rounded-full border border-line bg-mist pl-3.5 pr-8 text-[12.5px] font-semibold text-ink outline-none"
                  >
                    <option value="2026">2026</option>
                    <option value="2025">2025</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-2.5 h-4 w-4 text-ink-muted" />
                </div>
              </div>

              {/* 4 Optical Liquid Glass KPI Blocks — zero opaque pastel stickers */}
              <div className="mt-4 grid w-full min-w-0 grid-cols-2 gap-2 sm:mt-5 sm:gap-2.5 lg:grid-cols-4">
                <div
                  className="min-w-0 rounded-2xl border px-3 py-2.5 backdrop-blur-md sm:px-3.5 sm:py-3"
                  style={{
                    backgroundColor: 'var(--kpi-neutral-bg)',
                    borderColor: 'var(--kpi-neutral-border)',
                  }}
                >
                  <div className="flex items-center gap-1.5">
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: 'var(--accent-bg)' }}
                    />
                    <span className="truncate text-[11px] font-medium text-ink-muted">Revenus</span>
                  </div>
                  <p className="mt-1 truncate font-mono text-[15px] font-bold tracking-[-0.02em] text-ink tabular sm:text-[16px]">
                    {isDesktop
                      ? formatMoney(totals.total * 100)
                      : formatCompactEuro(totals.total * 100)}
                  </p>
                </div>

                <div
                  className="min-w-0 rounded-2xl border px-3 py-2.5 backdrop-blur-md sm:px-3.5 sm:py-3"
                  style={{
                    backgroundColor: 'var(--kpi-emerald-bg)',
                    borderColor: 'var(--kpi-emerald-border)',
                  }}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#10b981]" />
                    <span
                      className="truncate text-[11px] font-medium"
                      style={{ color: 'var(--kpi-emerald-text)' }}
                    >
                      Payés
                    </span>
                  </div>
                  <p
                    className="mt-1 truncate font-mono text-[15px] font-bold tracking-[-0.02em] tabular sm:text-[16px]"
                    style={{ color: 'var(--kpi-emerald-text)' }}
                  >
                    {isDesktop
                      ? formatMoney(totals.paid * 100)
                      : formatCompactEuro(totals.paid * 100)}
                  </p>
                </div>

                <div
                  className="min-w-0 rounded-2xl border px-3 py-2.5 backdrop-blur-md sm:px-3.5 sm:py-3"
                  style={{
                    backgroundColor: 'var(--kpi-amber-bg)',
                    borderColor: 'var(--kpi-amber-border)',
                  }}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#f59e0b]" />
                    <span
                      className="truncate text-[11px] font-medium"
                      style={{ color: 'var(--kpi-amber-text)' }}
                    >
                      À venir
                    </span>
                  </div>
                  <p
                    className="mt-1 truncate font-mono text-[15px] font-bold tracking-[-0.02em] tabular sm:text-[16px]"
                    style={{ color: 'var(--kpi-amber-text)' }}
                  >
                    {isDesktop
                      ? formatMoney(totals.pending * 100)
                      : formatCompactEuro(totals.pending * 100)}
                  </p>
                </div>

                <div
                  className="min-w-0 rounded-2xl border px-3 py-2.5 backdrop-blur-md sm:px-3.5 sm:py-3"
                  style={{
                    backgroundColor: 'var(--kpi-rose-bg)',
                    borderColor: 'var(--kpi-rose-border)',
                  }}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#f43f5e]" />
                    <span
                      className="truncate text-[11px] font-medium"
                      style={{ color: 'var(--kpi-rose-text)' }}
                    >
                      Impayés
                    </span>
                  </div>
                  <p
                    className="mt-1 truncate font-mono text-[15px] font-bold tracking-[-0.02em] tabular sm:text-[16px]"
                    style={{ color: 'var(--kpi-rose-text)' }}
                  >
                    {isDesktop
                      ? formatMoney(totals.overdue * 100)
                      : formatCompactEuro(totals.overdue * 100)}
                  </p>
                </div>
              </div>

              {/* Clean Responsive Stacked Bar Chart — zero overflow, theme-aware */}
              <div className="mt-5 h-[200px] w-full min-w-0 overflow-hidden sm:mt-6 sm:h-[248px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    margin={
                      isDesktop
                        ? { top: 20, right: 6, left: 6, bottom: 0 }
                        : { top: 8, right: 2, left: 2, bottom: 0 }
                    }
                    barCategoryGap={isDesktop ? '24%' : '22%'}
                  >
                    <defs>
                      <linearGradient id="daliciaPaidGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#34d399" />
                        <stop offset="100%" stopColor="#059669" />
                      </linearGradient>
                      <linearGradient id="daliciaPendingGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#fcd34d" />
                        <stop offset="100%" stopColor="#d97706" />
                      </linearGradient>
                      <linearGradient id="daliciaOverdueGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#fb7185" />
                        <stop offset="100%" stopColor="#e11d48" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      vertical={false}
                      stroke="var(--chart-grid)"
                      strokeDasharray="3 4"
                    />
                    <XAxis
                      dataKey={isDesktop ? 'month' : 'shortMonth'}
                      axisLine={false}
                      tickLine={false}
                      interval={0}
                      tick={{ fill: 'var(--chart-tick)', fontSize: isDesktop ? 11.5 : 10.5, fontWeight: 500 }}
                      dy={6}
                    />
                    <YAxis hide domain={[0, maxMonthly]} />
                    <Tooltip
                      wrapperStyle={{ outline: 'none' }}
                      cursor={{ fill: 'var(--chart-cursor)', radius: 8 }}
                      labelFormatter={(_label, payload) => {
                        const row = payload?.[0]?.payload as { month?: string } | undefined;
                        return row?.month ? `${row.month} ${year}` : year;
                      }}
                      formatter={(value: number, name: string) => [
                        formatMoney(value * 100, false),
                        name === 'paid' ? 'Payés' : name === 'pending' ? 'À venir' : 'Impayés',
                      ]}
                      contentStyle={{
                        backgroundColor: 'var(--chart-tooltip-bg)',
                        borderRadius: '14px',
                        border: '1px solid var(--chart-tooltip-border)',
                        backdropFilter: 'blur(16px)',
                        boxShadow: '0 12px 32px -12px rgba(0, 0, 0, 0.25)',
                        color: 'var(--text-ink)',
                        fontSize: '12px',
                      }}
                      itemStyle={{ color: 'var(--text-ink)' }}
                      labelStyle={{ color: 'var(--text-ink-muted)', fontWeight: 600, marginBottom: 4 }}
                    />
                    <Bar dataKey="paid" stackId="a" fill="url(#daliciaPaidGrad)" radius={[4, 4, 4, 4]} />
                    <Bar dataKey="pending" stackId="a" fill="url(#daliciaPendingGrad)" radius={[3, 3, 3, 3]} />
                    <Bar dataKey="overdue" stackId="a" fill="url(#daliciaOverdueGrad)" radius={[4, 4, 0, 0]}>
                      {isDesktop && (
                        <LabelList
                          dataKey="totalLabel"
                          position="top"
                          offset={6}
                          style={{
                            fill: 'var(--chart-tick)',
                            fontSize: '10.5px',
                            fontWeight: 600,
                          }}
                        />
                      )}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-3 text-[11.5px] text-ink-muted sm:text-xs">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#10b981]" /> Payés
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#f59e0b]" /> À venir
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#f43f5e]" /> Impayés
                </span>
              </div>
            </section>

            {/* Derniers impayés */}
            <section className="surface-card w-full min-w-0 overflow-hidden rounded-[22px] p-4 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-2.5">
                  <span
                    className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px]"
                    style={{ backgroundColor: 'var(--kpi-rose-bg)', color: 'var(--kpi-rose-text)' }}
                  >
                    <AlertCircle className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="truncate text-[16px] font-bold text-ink">Derniers impayés</h2>
                    <p className="truncate text-xs text-ink-muted tabular">
                      {overdueInvoices.length} facture(s) · {formatCompactEuro(overdueTotal)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('invoices')}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full border border-line bg-mist px-3 py-1.5 text-[11.5px] font-semibold text-ink transition hover:opacity-85 whitespace-nowrap"
                >
                  Voir <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mt-3 divide-y divide-line">
                {overdueInvoices.length === 0 ? (
                  <p className="py-6 text-center text-sm text-ink-muted">
                    Aucune facture impayée actuellement.
                  </p>
                ) : (
                  overdueInvoices.map((inv) => (
                    <div key={inv.id} className="flex min-w-0 items-center justify-between gap-3 py-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 text-[11.5px] text-ink-muted">
                          <span className="font-mono font-semibold text-ink tabular">{inv.number}</span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">Éch. {formatDateFr(inv.dueDate)}</span>
                        </div>
                        <p className="mt-0.5 truncate text-[13.5px] font-semibold text-ink">
                          {inv.clientName}
                        </p>
                        <p className="truncate text-xs text-ink-muted">{inv.title}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-mono text-[13.5px] font-bold text-ink tabular">
                          {formatCompactEuro(inv.totalTtcCents)}
                        </p>
                        <div className="mt-1">
                          <StatusTag label="Impayé" tone="rose" />
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN */}
          <div className="min-w-0 space-y-4 sm:space-y-5">
            {/* Devis en attente */}
            <section className="surface-card w-full min-w-0 overflow-hidden rounded-[22px] p-4 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-2.5">
                  <span
                    className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px]"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-bg)' }}
                  >
                    <Calculator className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="truncate text-[16px] font-bold text-ink">Devis en attente</h2>
                    <p className="truncate text-xs text-ink-muted tabular">
                      {pendingQuotes.length} devis · {formatCompactEuro(pendingQuotesTotal)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('quotes')}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full border border-line bg-mist px-3 py-1.5 text-[11.5px] font-semibold text-ink transition hover:opacity-85 whitespace-nowrap"
                >
                  Voir <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mt-3 divide-y divide-line">
                {pendingQuotes.slice(0, 5).map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => onNavigate('quotes')}
                    className="flex w-full min-w-0 items-center justify-between gap-3 py-3 text-left transition hover:opacity-80"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-[11.5px] font-semibold text-ink tabular">{q.number}</p>
                      <p className="truncate text-[13px] font-semibold text-ink">{q.clientName}</p>
                      <p className="text-[11px] text-ink-muted tabular">{formatDateFr(q.date)}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-mono text-[13px] font-bold text-ink tabular">
                        {formatCompactEuro(q.totalTtcCents)}
                      </p>
                      <div className="mt-1">
                        <StatusTag label={q.status} tone={statusToneFor(q.status)} />
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* Chantiers en cours */}
            <section className="surface-card w-full min-w-0 overflow-hidden rounded-[22px] p-4 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-2.5">
                  <span
                    className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px]"
                    style={{ backgroundColor: 'var(--kpi-emerald-bg)', color: 'var(--kpi-emerald-text)' }}
                  >
                    <FolderOpen className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="truncate text-[16px] font-bold text-ink">Chantiers en cours</h2>
                    <p className="truncate text-xs text-ink-muted">{activeProjects.length} chantier(s) actifs</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('projects')}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full border border-line bg-mist px-3 py-1.5 text-[11.5px] font-semibold text-ink transition hover:opacity-85 whitespace-nowrap"
                >
                  Voir <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mt-3 divide-y divide-line">
                {activeProjects.slice(0, 5).map((project) => (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => onOpenProject(project.id)}
                    className="flex w-full min-w-0 items-center justify-between gap-3 py-3 text-left transition hover:opacity-80"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-semibold text-ink">
                        {project.name}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-ink-muted tabular">
                        {formatDateFr(project.startDate)} – {formatDateFr(project.endDate)}
                      </p>
                    </div>
                    <div className="shrink-0">
                      <StatusTag label={project.status} tone={statusToneFor(project.status)} />
                    </div>
                  </button>
                ))}
              </div>
            </section>
          </div>
        </div>
      ) : (
        /* Rapport financier sub-tab — Liquid Glass & mobile-first */
        <div className="min-w-0 space-y-4 sm:space-y-5">
          <div className="grid w-full min-w-0 grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
            <div className="surface-card min-w-0 rounded-[20px] p-4 sm:p-5">
              <p className="truncate text-[11.5px] font-medium text-ink-muted">CA facturé {year}</p>
              <p className="mt-1.5 truncate font-mono text-[18px] font-bold tracking-[-0.02em] text-ink tabular sm:text-2xl">
                {isDesktop
                  ? formatMoney(totals.total * 100)
                  : formatCompactEuro(totals.total * 100)}
              </p>
              <p className="mt-1 text-[11.5px] font-semibold" style={{ color: 'var(--kpi-emerald-text)' }}>
                +14,2 % vs N-1
              </p>
            </div>
            <div className="surface-card min-w-0 rounded-[20px] p-4 sm:p-5">
              <p className="truncate text-[11.5px] font-medium text-ink-muted">Dépenses (HT)</p>
              <p className="mt-1.5 truncate font-mono text-[18px] font-bold tracking-[-0.02em] text-ink tabular sm:text-2xl">
                {isDesktop
                  ? formatMoney(expensesTotalHt)
                  : formatCompactEuro(expensesTotalHt)}
              </p>
              <p className="mt-1 text-[11.5px] text-ink-muted">{state.expenses.length} écritures</p>
            </div>
            <div className="surface-card min-w-0 rounded-[20px] p-4 sm:p-5">
              <p className="truncate text-[11.5px] font-medium text-ink-muted">Devis signés (HT)</p>
              <p className="mt-1.5 truncate font-mono text-[18px] font-bold tracking-[-0.02em] text-ink tabular sm:text-2xl">
                {isDesktop
                  ? formatMoney(acceptedQuotesTotal)
                  : formatCompactEuro(acceptedQuotesTotal)}
              </p>
              <p className="mt-1 text-[11.5px] text-ink-muted">
                {acceptedQuotes.length} acceptés
              </p>
            </div>
            <div className="surface-card min-w-0 rounded-[20px] p-4 sm:p-5">
              <p className="truncate text-[11.5px] font-medium text-ink-muted">Taux de signature</p>
              <p
                className="mt-1.5 truncate font-mono text-[18px] font-bold tracking-[-0.02em] tabular sm:text-2xl"
                style={{ color: 'var(--kpi-emerald-text)' }}
              >
                {signRate} %
              </p>
              <p className="mt-1 text-[11.5px] text-ink-muted">
                Sur {state.quotes.length} devis
              </p>
            </div>
          </div>

          <section className="surface-card w-full min-w-0 overflow-hidden rounded-[22px]">
            <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3.5 sm:px-6 sm:py-4">
              <h2 className="truncate text-[15px] font-bold text-ink">
                Ventilation mensuelle ({year})
              </h2>
              <span className="shrink-0 font-mono text-[12px] font-semibold text-ink-muted tabular">
                {formatCompactEuro(totals.total * 100)}
              </span>
            </div>

            {/* Mobile stacked month breakdown (sm:hidden) — zero horizontal scrolling */}
            <div className="divide-y divide-line sm:hidden">
              {chartData.map((row) => (
                <div key={row.month} className="space-y-1.5 px-4 py-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[13.5px] font-bold capitalize text-ink">{row.month}</span>
                    <span className="font-mono text-[13.5px] font-bold text-ink tabular">
                      {formatCompactEuro(row.total * 100)}
                    </span>
                  </div>
                  {row.total > 0 ? (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] tabular">
                      <span style={{ color: 'var(--kpi-emerald-text)' }}>
                        Payés {formatCompactEuro(row.paid * 100)}
                      </span>
                      {row.pending > 0 && (
                        <span style={{ color: 'var(--kpi-amber-text)' }}>
                          À venir {formatCompactEuro(row.pending * 100)}
                        </span>
                      )}
                      {row.overdue > 0 && (
                        <span style={{ color: 'var(--kpi-rose-text)' }}>
                          Impayés {formatCompactEuro(row.overdue * 100)}
                        </span>
                      )}
                    </div>
                  ) : (
                    <p className="text-[11px] text-ink-muted">Aucune facturation</p>
                  )}
                </div>
              ))}
            </div>

            {/* Desktop table */}
            <div className="hidden overflow-x-auto sm:block">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="bg-mist text-xs font-semibold text-ink-muted">
                  <tr>
                    <th className="px-6 py-3">Mois</th>
                    <th className="px-6 py-3 text-right">Payés</th>
                    <th className="px-6 py-3 text-right">À venir</th>
                    <th className="px-6 py-3 text-right">Impayés</th>
                    <th className="px-6 py-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {chartData.map((row) => (
                    <tr key={row.month} className="hover:bg-mist/40">
                      <td className="px-6 py-2.5 font-medium capitalize text-ink">{row.month}</td>
                      <td
                        className="px-6 py-2.5 text-right font-mono tabular"
                        style={{ color: 'var(--kpi-emerald-text)' }}
                      >
                        {formatMoney(row.paid * 100)}
                      </td>
                      <td
                        className="px-6 py-2.5 text-right font-mono tabular"
                        style={{ color: 'var(--kpi-amber-text)' }}
                      >
                        {formatMoney(row.pending * 100)}
                      </td>
                      <td
                        className="px-6 py-2.5 text-right font-mono tabular"
                        style={{ color: 'var(--kpi-rose-text)' }}
                      >
                        {formatMoney(row.overdue * 100)}
                      </td>
                      <td className="px-6 py-2.5 text-right font-mono font-bold text-ink tabular">
                        {formatMoney(row.total * 100)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
