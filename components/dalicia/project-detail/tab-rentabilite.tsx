'use client';

import { useMemo } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';
import { FileText, PieChart as PieIcon, Plus, Wallet } from 'lucide-react';
import type { Project } from '@/lib/dalicia-types';
import { useDalicia } from '@/lib/dalicia-store';
import { formatMoney } from '@/lib/dalicia-format';
import { StatusTag, statusToneFor } from '../ui-primitives';

export function TabRentabilite({
  project,
  onCreateQuote,
}: {
  project: Project;
  onCreateQuote: () => void;
}) {
  const { state } = useDalicia();

  const linkedQuotes = useMemo(
    () => state.quotes.filter((q) => q.projectId === project.id),
    [state.quotes, project.id]
  );

  const linkedInvoices = useMemo(
    () => state.documents.filter((d) => d.kind === 'invoice' && d.projectId === project.id),
    [state.documents, project.id]
  );

  const linkedExpenses = useMemo(
    () => state.expenses.filter((e) => e.projectId === project.id),
    [state.expenses, project.id]
  );

  const totalQuotedHt = linkedQuotes.length
    ? linkedQuotes.reduce((s, q) => s + q.totalHtCents, 0)
    : project.budgetHtCents;

  const purchaseInvoicesHt = linkedExpenses.reduce((s, e) => s + e.totalHtCents, 0);
  const totalExpensesHt =
    purchaseInvoicesHt + project.laborCostCents + project.subcontractCostCents + project.otherCostCents;
  const marginHt = totalQuotedHt - totalExpensesHt;
  const marginPct = totalQuotedHt > 0 ? (marginHt / totalQuotedHt) * 100 : 0;

  const billedHt = linkedInvoices.reduce((s, d) => s + d.totalHtCents, 0);
  const remainingHt = Math.max(0, totalQuotedHt - billedHt);
  const billedPct = totalQuotedHt > 0 ? Math.min(100, Math.round((billedHt / totalQuotedHt) * 100)) : 0;

  const paidHt = linkedInvoices.filter((d) => d.status === 'Payé').reduce((s, d) => s + d.totalHtCents, 0);
  const pendingHt = linkedInvoices.filter((d) => d.status === 'Envoyé').reduce((s, d) => s + d.totalHtCents, 0);
  const overdueHt = linkedInvoices.filter((d) => d.status === 'Impayé').reduce((s, d) => s + d.totalHtCents, 0);

  const donutData = [
    { name: 'Marge', value: Math.max(0, marginHt), color: '#18b07b' },
    { name: 'Dépenses', value: Math.max(0, totalExpensesHt), color: '#f59e2d' },
  ];

  return (
    <div className="grid gap-5 xl:grid-cols-[1.05fr_0.95fr] items-start">
      {/* Left: Donut & Detail */}
      <section className="surface-card rounded-xl p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-[17px] font-bold text-ink">
          <PieIcon className="h-[18px] w-[18px] text-ink-muted" />
          Rentabilité
        </h2>

        <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row">
          <div className="relative h-[196px] w-[196px] shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutData}
                  dataKey="value"
                  innerRadius={70}
                  outerRadius={90}
                  startAngle={90}
                  endAngle={-270}
                  strokeWidth={0}
                >
                  {donutData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-mono text-[26px] font-extrabold tracking-[-0.03em] text-ink tabular">
                {marginPct.toFixed(1).replace('.', ',')}%
              </span>
              <span className="text-[11px] font-medium text-ink-muted">Marge hypothétique</span>
            </div>
          </div>

          <div className="w-full flex-1 space-y-4">
            <div>
              <p className="text-xs text-ink-muted">Devisé HT</p>
              <p className="font-mono text-[22px] font-extrabold text-ink tabular">
                {formatMoney(totalQuotedHt)}
              </p>
            </div>
            <div>
              <p className="text-xs text-ink-muted">Dépenses HT</p>
              <p className="font-mono text-[22px] font-extrabold text-[#e68a19] tabular">
                {formatMoney(totalExpensesHt)}
              </p>
            </div>
            <div>
              <p className="text-xs text-ink-muted">Marge hypothétique HT</p>
              <p
                className={`font-mono text-[22px] font-extrabold tabular ${
                  marginHt >= 0 ? 'text-[#159a6c]' : 'text-[#b43636]'
                }`}
              >
                {formatMoney(marginHt)}
              </p>
            </div>
          </div>
        </div>

        {/* Detail breakdown */}
        <div className="mt-7 rounded-xl bg-[#f7f9fb] p-5">
          <h3 className="text-[15px] font-bold text-ink">Détail de la rentabilité</h3>

          <div className="mt-4 flex items-center justify-between text-sm font-bold text-ink">
            <span>Total devisé</span>
            <span className="font-mono tabular">{formatMoney(totalQuotedHt)}</span>
          </div>
          <div className="mt-2 space-y-1.5 text-xs text-ink-muted">
            {linkedQuotes.map((q) => (
              <div key={q.id} className="flex items-center justify-between gap-2">
                <span className="truncate">
                  {q.number} — {q.title}
                </span>
                <span className="shrink-0 font-mono text-ink tabular">{formatMoney(q.totalHtCents)}</span>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={onCreateQuote}
            className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-xs font-semibold text-ink hover:bg-mist"
          >
            <Plus className="h-3.5 w-3.5" /> Ajouter un devis
          </button>

          <div className="mt-6 flex items-center justify-between border-t border-line pt-4 text-sm font-bold text-ink">
            <span>Total des dépenses</span>
            <span className="font-mono tabular">{formatMoney(totalExpensesHt)}</span>
          </div>

          <div className="mt-2.5 divide-y divide-line/60 text-[13px]">
            <div className="flex items-center justify-between rounded-md bg-[#fef7dc] px-3 py-2">
              <span className="text-ink">Factures d’achat</span>
              <span className="font-mono font-semibold text-ink tabular">
                {formatMoney(purchaseInvoicesHt)}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-md bg-[#fef7dc]/70 px-3 py-2 mt-1">
              <span className="text-ink">Main d’œuvre</span>
              <span className="font-mono font-semibold text-ink tabular">
                {formatMoney(project.laborCostCents)}
              </span>
            </div>
            <div className="flex items-center justify-between px-3 py-2">
              <span className="text-ink-muted">Sous-traitance</span>
              <span className="font-mono text-ink tabular">
                {formatMoney(project.subcontractCostCents)}
              </span>
            </div>
            <div className="flex items-center justify-between px-3 py-2">
              <span className="text-ink-muted">Autres dépenses</span>
              <span className="font-mono text-ink tabular">{formatMoney(project.otherCostCents)}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Right: Facturation & Liquidités */}
      <div className="space-y-5">
        <section className="surface-card rounded-xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-[17px] font-bold text-ink">
              <FileText className="h-[18px] w-[18px] text-ink-muted" />
              Facturation (HT)
            </h2>
          </div>

          <div className="mt-5 grid grid-cols-2 divide-x divide-line text-center">
            <div className="pr-3">
              <p className="text-xs text-ink-muted">
                Déjà facturé <strong className="ml-1 rounded bg-mist px-1.5 py-0.5 font-mono text-ink">{billedPct}%</strong>
              </p>
              <p className="mt-1 font-mono text-[22px] font-extrabold text-ink tabular">
                {formatMoney(billedHt)}
              </p>
            </div>
            <div className="pl-3">
              <p className="text-xs text-ink-muted">Encore à facturer</p>
              <p className="mt-1 font-mono text-[22px] font-extrabold text-ink tabular">
                {formatMoney(remainingHt)}
              </p>
            </div>
          </div>

          <div className="mt-5 flex h-5 w-full overflow-hidden rounded-full bg-mist">
            {totalQuotedHt > 0 && (
              <>
                <div
                  className="bg-[#18a572]"
                  style={{ width: `${Math.min(100, (paidHt / totalQuotedHt) * 100)}%` }}
                />
                <div
                  className="stripe-pending"
                  style={{ width: `${Math.min(100, (pendingHt / totalQuotedHt) * 100)}%` }}
                />
                <div
                  className="bg-[#ef5b5b]"
                  style={{ width: `${Math.min(100, (overdueHt / totalQuotedHt) * 100)}%` }}
                />
              </>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-5 text-xs text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#18a572]" /> Paiement reçu
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#cbd4de]" /> Paiement en attente
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ef5b5b]" /> Impayé
            </span>
          </div>
        </section>

        <section className="surface-card rounded-xl p-5 sm:p-6">
          <h2 className="flex items-center gap-2 text-[17px] font-bold text-ink">
            <Wallet className="h-[18px] w-[18px] text-ink-muted" />
            Liquidités (HT)
          </h2>

          <div className="mt-4">
            <h3 className="text-[13px] font-bold text-ink">Entrées</h3>
            <div className="mt-2 divide-y divide-line">
              {linkedInvoices.length === 0 ? (
                <p className="py-3 text-xs text-ink-muted">Aucune facture émise sur ce chantier.</p>
              ) : (
                linkedInvoices.map((inv) => (
                  <div key={inv.id} className="flex items-center justify-between gap-2 py-2.5 text-[13px]">
                    <span className="truncate text-ink">
                      {inv.number} — {inv.title}
                    </span>
                    <StatusTag
                      label={inv.status === 'Payé' ? 'PAIEMENT REÇU' : inv.status.toUpperCase()}
                      tone={statusToneFor(inv.status)}
                    />
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-5">
            <h3 className="text-[13px] font-bold text-ink">Sorties</h3>
            <div className="mt-2 divide-y divide-line">
              {linkedExpenses.length === 0 ? (
                <p className="py-3 text-xs text-ink-muted">Aucune dépense enregistrée.</p>
              ) : (
                linkedExpenses.map((exp) => (
                  <div key={exp.id} className="flex items-center justify-between gap-2 py-2.5 text-[13px]">
                    <span className="truncate text-ink">
                      {exp.title} ({exp.supplier})
                    </span>
                    <StatusTag
                      label={exp.status === 'Payée' ? 'PAIEMENT EFFECTUÉ' : exp.status.toUpperCase()}
                      tone={statusToneFor(exp.status)}
                    />
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
