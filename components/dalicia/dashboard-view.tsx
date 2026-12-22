'use client';

import { useMemo, useState } from 'react';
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
  Calculator,
  ChevronDown,
  ExternalLink,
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

  const chartData = useMemo(() => {
    const source = year === '2026' ? MONTHLY_REVENUE_2026 : MONTHLY_REVENUE_2025;
    return source.map((item) => {
      const total = item.paid + item.pending + item.overdue;
      return {
        ...item,
        total,
        totalLabel: total > 0 ? `${(total / 1000).toFixed(1).replace('.', ',')}k€` : '- €',
      };
    });
  }, [year]);

  const totals = useMemo(() => {
    const paid = chartData.reduce((s, m) => s + m.paid, 0);
    const pending = chartData.reduce((s, m) => s + m.pending, 0);
    const overdue = chartData.reduce((s, m) => s + m.overdue, 0);
    return { paid, pending, overdue, total: paid + pending + overdue };
  }, [chartData]);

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

  const firstName = state.company.managerName.split(' ')[0] || 'Julien';

  return (
    <div className="space-y-6">
      {/* Greeting & Sub-tabs */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[28px] font-extrabold tracking-[-0.03em] text-ink">
            Bonjour {firstName}
          </h1>
          <div className="mt-3 inline-flex items-center gap-1 rounded-lg bg-mist p-1">
            <button
              type="button"
              onClick={() => setSubTab('overview')}
              className={`rounded-md px-3.5 py-1.5 text-[13px] font-semibold transition whitespace-nowrap ${
                subTab === 'overview'
                  ? 'bg-white text-ink shadow-sm'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Vue d’ensemble
            </button>
            <button
              type="button"
              onClick={() => setSubTab('financial')}
              className={`rounded-md px-3.5 py-1.5 text-[13px] font-semibold transition whitespace-nowrap ${
                subTab === 'financial'
                  ? 'bg-white text-ink shadow-sm'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Rapport financier
            </button>
          </div>
        </div>
      </div>

      {subTab === 'overview' ? (
        <div className="grid gap-5 xl:grid-cols-[1.5fr_0.95fr] items-start">
          {/* LEFT COLUMN */}
          <div className="space-y-5">
            {/* 3 Quick action cards */}
            <div className="grid gap-3 sm:grid-cols-3">
              <button
                type="button"
                onClick={onCreateQuote}
                className="surface-card surface-card-hover flex flex-col items-center justify-center gap-2.5 rounded-xl px-4 py-6 text-center"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#f3f6f9] text-ink">
                  <Calculator className="h-5 w-5" strokeWidth={1.65} />
                </span>
                <span className="text-[13.5px] font-bold text-ink">Créer un devis</span>
              </button>
              <button
                type="button"
                onClick={onCreateInvoice}
                className="surface-card surface-card-hover flex flex-col items-center justify-center gap-2.5 rounded-xl px-4 py-6 text-center"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#f3f6f9] text-ink">
                  <FilePlus2 className="h-5 w-5" strokeWidth={1.65} />
                </span>
                <span className="text-[13.5px] font-bold text-ink">Créer une facture</span>
              </button>
              <button
                type="button"
                onClick={onCreateExpense}
                className="surface-card surface-card-hover flex flex-col items-center justify-center gap-2.5 rounded-xl px-4 py-6 text-center"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#f3f6f9] text-ink">
                  <Receipt className="h-5 w-5" strokeWidth={1.65} />
                </span>
                <span className="text-[13.5px] font-bold text-ink">Créer une dépense</span>
              </button>
            </div>

            {/* Revenue Card */}
            <section className="surface-card rounded-xl p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-2.5">
                  <TrendingUp className="mt-1 h-4 w-4 text-ink-muted" />
                  <div>
                    <h2 className="text-[17px] font-bold tracking-[-0.02em] text-ink">Revenus</h2>
                    <p className="mt-0.5 text-xs text-ink-muted tabular">
                      {formatMoney(totals.total * 100)} facturés, dont {formatMoney(totals.overdue * 100)} en impayés
                    </p>
                  </div>
                </div>
                <div className="relative">
                  <select
                    aria-label="Année"
                    value={year}
                    onChange={(e) => setYear(e.target.value as '2026' | '2025')}
                    className="h-9 appearance-none rounded-lg border border-line bg-white pl-3 pr-8 text-[13px] font-semibold text-ink outline-none transition hover:border-[#c8d2dd]"
                  >
                    <option value="2026">2026</option>
                    <option value="2025">2025</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-2.5 h-4 w-4 text-ink-muted" />
                </div>
              </div>

              {/* 4 Summary Metric Blocks */}
              <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-lg bg-[#eceff2] px-3.5 py-2.5">
                  <p className="text-[11px] font-medium text-[#526071]">Revenus</p>
                  <p className="mt-0.5 font-mono text-[15px] font-bold text-ink tabular">
                    {formatMoney(totals.total * 100)}
                  </p>
                </div>
                <div className="rounded-lg bg-[#d9f3e7] px-3.5 py-2.5">
                  <p className="text-[11px] font-medium text-[#117a55]">Revenus payés</p>
                  <p className="mt-0.5 font-mono text-[15px] font-bold text-[#0e6b4a] tabular">
                    {formatMoney(totals.paid * 100)}
                  </p>
                </div>
                <div className="rounded-lg bg-[#fef3d0] px-3.5 py-2.5">
                  <p className="text-[11px] font-medium text-[#996507]">Revenus à venir</p>
                  <p className="mt-0.5 font-mono text-[15px] font-bold text-[#8a5804] tabular">
                    {formatMoney(totals.pending * 100)}
                  </p>
                </div>
                <div className="rounded-lg bg-[#fbe1e1] px-3.5 py-2.5">
                  <p className="text-[11px] font-medium text-[#b43636]">Impayés</p>
                  <p className="mt-0.5 font-mono text-[15px] font-bold text-[#9e2828] tabular">
                    {formatMoney(totals.overdue * 100)}
                  </p>
                </div>
              </div>

              {/* Stacked Bar Chart */}
              <div className="mt-6 h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 24, right: 6, left: -12, bottom: 0 }} barCategoryGap="24%">
                    <CartesianGrid vertical={false} stroke="#edf1f5" strokeDasharray="3 3" />
                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#5b697a', fontSize: 11.5 }}
                    />
                    <YAxis hide domain={[0, 50000]} />
                    <Tooltip
                      cursor={{ fill: 'rgba(17, 30, 49, 0.04)' }}
                      formatter={(value: number, name: string) => [
                        formatMoney(value * 100, false),
                        name === 'paid' ? 'Payés' : name === 'pending' ? 'À venir' : 'Impayés',
                      ]}
                      contentStyle={{
                        borderRadius: '10px',
                        border: '1px solid #e4e9ee',
                        boxShadow: '0 8px 24px -10px rgba(17,30,49,0.16)',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="paid" stackId="a" fill="#18a572" radius={[0, 0, 4, 4]} />
                    <Bar dataKey="pending" stackId="a" fill="#f5c533" />
                    <Bar dataKey="overdue" stackId="a" fill="#ef5b5b" radius={[4, 4, 0, 0]}>
                      <LabelList
                        dataKey="totalLabel"
                        position="top"
                        style={{ fill: '#4b5868', fontSize: '10.5px', fontWeight: 600 }}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-5 border-t border-line pt-3 text-xs text-ink-muted">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#18a572]" /> Revenus payés
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#f5c533]" /> Revenus à venir
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#ef5b5b]" /> Impayés
                </span>
              </div>
            </section>

            {/* Derniers impayés */}
            <section className="surface-card rounded-xl p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="mt-0.5 h-4 w-4 text-[#b43636]" />
                  <div>
                    <h2 className="text-[16px] font-bold text-ink">Derniers impayés</h2>
                    <p className="text-xs text-ink-muted tabular">
                      {overdueInvoices.length} facture(s) · {formatMoney(overdueTotal)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('invoices')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-mist whitespace-nowrap"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Voir tout
                </button>
              </div>

              <div className="mt-4 divide-y divide-line">
                {overdueInvoices.length === 0 ? (
                  <p className="py-6 text-center text-sm text-ink-muted">
                    Aucune facture impayée actuellement.
                  </p>
                ) : (
                  overdueInvoices.map((inv) => (
                    <div key={inv.id} className="flex items-center justify-between gap-4 py-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs text-ink-muted">
                          <span className="font-mono font-semibold text-ink tabular">{inv.number}</span>
                          <span aria-hidden="true">·</span>
                          <span>Éch. {formatDateFr(inv.dueDate)}</span>
                        </div>
                        <p className="mt-0.5 truncate text-[13.5px] font-semibold text-ink">
                          {inv.clientName}
                        </p>
                        <p className="truncate text-xs text-ink-muted">{inv.title}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-mono text-[13.5px] font-bold text-ink tabular">
                          {formatMoney(inv.totalTtcCents)}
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
          <div className="space-y-5">
            {/* Devis en attente */}
            <section className="surface-card rounded-xl p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <Calculator className="mt-0.5 h-4 w-4 text-ink-muted" />
                  <div>
                    <h2 className="text-[16px] font-bold text-ink">Devis en attente</h2>
                    <p className="text-xs text-ink-muted tabular">
                      {pendingQuotes.length} devis · {formatMoney(pendingQuotesTotal)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('quotes')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-mist whitespace-nowrap"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Voir tout
                </button>
              </div>

              <div className="mt-4 divide-y divide-line">
                {pendingQuotes.slice(0, 5).map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => onNavigate('quotes')}
                    className="flex w-full items-center justify-between gap-3 py-3 text-left transition hover:bg-mist/40"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-[11.5px] font-semibold text-ink tabular">{q.number}</p>
                      <p className="truncate text-[13px] font-semibold text-ink">{q.clientName}</p>
                      <p className="text-[11px] text-ink-muted tabular">{formatDateFr(q.date)}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-mono text-[13px] font-bold text-ink tabular">
                        {formatMoney(q.totalTtcCents)}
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
            <section className="surface-card rounded-xl p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <FolderOpen className="mt-0.5 h-4 w-4 text-ink-muted" />
                  <div>
                    <h2 className="text-[16px] font-bold text-ink">Chantiers en cours</h2>
                    <p className="text-xs text-ink-muted">{activeProjects.length} chantier(s) actifs</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('projects')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-mist whitespace-nowrap"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Voir tout
                </button>
              </div>

              <div className="mt-4 divide-y divide-line">
                {activeProjects.slice(0, 5).map((project) => (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => onOpenProject(project.id)}
                    className="flex w-full items-center justify-between gap-3 py-3 text-left transition hover:bg-mist/40"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-ink">
                        {project.name}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-ink-muted tabular">
                        {formatDateFr(project.startDate)} – {formatDateFr(project.endDate)} · {project.address}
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
        /* Rapport financier sub-tab */
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="surface-card rounded-xl p-5">
              <p className="text-xs font-medium text-ink-muted">CA facturé {year}</p>
              <p className="mt-2 font-mono text-2xl font-bold text-ink tabular">
                {formatMoney(totals.total * 100)}
              </p>
              <p className="mt-1 text-xs text-[#117a55]">+14,2 % vs N-1</p>
            </div>
            <div className="surface-card rounded-xl p-5">
              <p className="text-xs font-medium text-ink-muted">Dépenses engagées (HT)</p>
              <p className="mt-2 font-mono text-2xl font-bold text-ink tabular">
                {formatMoney(expensesTotalHt)}
              </p>
              <p className="mt-1 text-xs text-ink-muted">{state.expenses.length} écritures</p>
            </div>
            <div className="surface-card rounded-xl p-5">
              <p className="text-xs font-medium text-ink-muted">Devis signés (HT)</p>
              <p className="mt-2 font-mono text-2xl font-bold text-ink tabular">
                {formatMoney(
                  state.quotes
                    .filter((q) => q.status === 'Accepté')
                    .reduce((s, q) => s + q.totalHtCents, 0)
                )}
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                {state.quotes.filter((q) => q.status === 'Accepté').length} devis acceptés
              </p>
            </div>
            <div className="surface-card rounded-xl p-5">
              <p className="text-xs font-medium text-ink-muted">Taux de signature</p>
              <p className="mt-2 font-mono text-2xl font-bold text-[#117a55] tabular">
                {state.quotes.length
                  ? `${Math.round(
                      (state.quotes.filter((q) => q.status === 'Accepté').length / state.quotes.length) * 100
                    )} %`
                  : '0 %'}
              </p>
              <p className="mt-1 text-xs text-ink-muted">Sur {state.quotes.length} propositions</p>
            </div>
          </div>

          <section className="surface-card overflow-hidden rounded-xl">
            <div className="border-b border-line px-6 py-4">
              <h2 className="text-[15px] font-bold text-ink">Ventilation mensuelle des revenus ({year})</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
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
                      <td className="px-6 py-2.5 text-right font-mono text-[#117a55] tabular">
                        {formatMoney(row.paid * 100)}
                      </td>
                      <td className="px-6 py-2.5 text-right font-mono text-[#9c6205] tabular">
                        {formatMoney(row.pending * 100)}
                      </td>
                      <td className="px-6 py-2.5 text-right font-mono text-[#b43636] tabular">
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
