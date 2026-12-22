'use client';

import { useMemo, useState } from 'react';
import { Check, FilePlus2, Plus, Settings2 } from 'lucide-react';
import type { ProgressLot, Project } from '@/lib/dalicia-types';
import { useDalicia } from '@/lib/dalicia-store';
import { formatDateFr, formatMoney, todayIso } from '@/lib/dalicia-format';
import { StatusTag, statusToneFor } from '../ui-primitives';

const DEFAULT_LOTS: ProgressLot[] = [
  { id: 'lot-1', description: 'Démolition et préparation', quantityLabel: '1 forfait', amountHtCents: 250600, previousPct: 100, currentPct: 0 },
  { id: 'lot-2', description: 'Plâtrerie et isolation', quantityLabel: '1 forfait', amountHtCents: 528000, previousPct: 60, currentPct: 40 },
  { id: 'lot-3', description: 'Salle de bain', quantityLabel: '1 forfait', amountHtCents: 439600, previousPct: 0, currentPct: 80 },
  { id: 'lot-4', description: 'Revêtements de sol', quantityLabel: '1 forfait', amountHtCents: 719400, previousPct: 0, currentPct: 50 },
  { id: 'lot-5', description: 'Peinture', quantityLabel: '1 forfait', amountHtCents: 702000, previousPct: 0, currentPct: 0 },
];

export function TabAvancements({ project }: { project: Project }) {
  const { state, currentUser, addProgressBilling, invoiceProgressBilling } = useDalicia();
  const [creating, setCreating] = useState(false);

  const list = useMemo(
    () => state.progressBillings.filter((pb) => pb.projectId === project.id),
    [state.progressBillings, project.id]
  );

  const linkedQuote = state.quotes.find((q) => q.projectId === project.id);

  const [lots, setLots] = useState<ProgressLot[]>(() => {
    const latest = list[0];
    if (latest) {
      return latest.lots.map((l) => ({
        ...l,
        previousPct: Math.min(100, l.previousPct + l.currentPct),
        currentPct: 0,
      }));
    }
    return DEFAULT_LOTS;
  });

  const newTotalHt = useMemo(
    () => lots.reduce((sum, l) => sum + Math.round((l.amountHtCents * l.currentPct) / 100), 0),
    [lots]
  );

  const updatePct = (lotId: string, raw: string) => {
    const val = Math.max(0, Math.min(100, Number(raw) || 0));
    setLots((prev) =>
      prev.map((l) => {
        if (l.id !== lotId) return l;
        const maxRemaining = Math.max(0, 100 - l.previousPct);
        return { ...l, currentPct: Math.min(maxRemaining, val) };
      })
    );
  };

  const handleSave = () => {
    addProgressBilling({
      projectId: project.id,
      date: todayIso(),
      createdBy: currentUser.name,
      createdByInitials: currentUser.initials,
      quoteNumber: linkedQuote?.number ?? '2026047',
      totalHtCents: newTotalHt,
      status: 'Validé',
      invoiceStatus: 'À facturer',
      lots,
    });
    setCreating(false);
  };

  if (creating) {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold tracking-[-0.02em] text-ink">
            Nouvel état d’avancement
          </h2>
          <span className="text-xs font-medium text-ink-muted">
            Devis référence : <strong className="font-mono text-ink">{linkedQuote?.number ?? '2026047'}</strong>
          </span>
        </div>

        <section className="surface-card overflow-hidden rounded-xl">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-[13px]">
              <thead className="border-b border-line bg-[#fafbfc] text-[12px] font-semibold text-ink-muted">
                <tr>
                  <th className="px-5 py-3">Description</th>
                  <th className="px-4 py-3">Quantités</th>
                  <th className="px-4 py-3 text-right">Montant HT</th>
                  <th className="px-4 py-3 text-center">Cumuls précédents</th>
                  <th className="bg-[#2c3440] px-4 py-3 text-center text-white">
                    <span className="inline-flex items-center gap-1.5">
                      Nouvel avancement <Settings2 className="h-3.5 w-3.5 opacity-75" />
                    </span>
                  </th>
                  <th className="px-5 py-3 text-right">Total cumulé</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {lots.map((lot) => {
                  const prevAmount = Math.round((lot.amountHtCents * lot.previousPct) / 100);
                  const newAmount = Math.round((lot.amountHtCents * lot.currentPct) / 100);
                  const cumulPct = Math.min(100, lot.previousPct + lot.currentPct);
                  const cumulAmount = prevAmount + newAmount;

                  return (
                    <tr key={lot.id}>
                      <td className="px-5 py-3.5 font-semibold text-ink">{lot.description}</td>
                      <td className="px-4 py-3.5 text-ink-muted">{lot.quantityLabel}</td>
                      <td className="px-4 py-3.5 text-right font-mono text-ink tabular">
                        {formatMoney(lot.amountHtCents)}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-center gap-2">
                          <span className="inline-flex h-8 w-16 items-center justify-end rounded-md border border-line bg-mist/60 px-2 font-mono text-xs text-ink-muted tabular">
                            {lot.previousPct} %
                          </span>
                          <span className="w-20 text-right font-mono text-xs text-ink-muted tabular">
                            {formatMoney(prevAmount)}
                          </span>
                        </div>
                      </td>
                      <td className="bg-[#f5f7f9] px-4 py-3.5">
                        <div className="flex items-center justify-center gap-2">
                          <div className="flex h-9 w-[76px] items-center rounded-md border-2 border-[#f5c533] bg-white px-2">
                            <input
                              type="number"
                              min={0}
                              max={100 - lot.previousPct}
                              value={lot.currentPct}
                              onChange={(e) => updatePct(lot.id, e.target.value)}
                              className="w-full bg-transparent text-right font-mono text-xs font-bold text-ink tabular outline-none"
                            />
                            <span className="ml-1 text-[11px] font-semibold text-ink-muted">%</span>
                          </div>
                          <span className="w-24 text-right font-mono text-xs font-bold text-ink tabular">
                            {formatMoney(newAmount)}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <span className="inline-flex h-8 w-16 items-center justify-end rounded-md border border-line bg-white px-2 font-mono text-xs font-semibold text-ink tabular">
                            {cumulPct} %
                          </span>
                          <span className="w-20 text-right font-mono text-xs font-semibold text-ink tabular">
                            {formatMoney(cumulAmount)}
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Footer summary bar matching Screenshot 5 */}
        <div className="surface-card flex flex-col items-start justify-between gap-4 rounded-xl p-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs text-ink-muted">
              Référence du devis :{' '}
              <span className="ml-1 inline-flex rounded-full bg-[#d9f3e7] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#117a55]">
                {linkedQuote?.number ?? '2026047'}
              </span>
            </p>
            <p className="mt-1.5 text-sm text-ink-muted">
              Total de la situation HT :{' '}
              <strong className="ml-1 font-mono text-xl font-extrabold text-ink tabular">
                {formatMoney(newTotalHt)}
              </strong>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCreating(false)}
              className="rounded-lg border border-line bg-white px-4 py-2 text-sm font-semibold text-ink-muted hover:bg-mist"
            >
              Annuler
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="rounded-lg bg-sun px-5 py-2 text-sm font-bold text-ink hover:bg-sun-hover"
            >
              Créer
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-[19px] font-extrabold tracking-[-0.02em] text-ink">États d’avancement</h2>
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-sun px-4 text-[13.5px] font-bold text-ink hover:bg-sun-hover"
        >
          <Check className="h-4 w-4" /> Nouveau
        </button>
      </div>

      <section className="surface-card overflow-hidden rounded-xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-[13.5px]">
            <thead className="border-b border-line bg-[#fafbfc] text-[12px] font-semibold text-ink-muted">
              <tr>
                <th className="px-5 py-3">Numéro</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Créé par</th>
                <th className="px-4 py-3">Devis</th>
                <th className="px-4 py-3 text-right">Total HT</th>
                <th className="px-4 py-3 text-center">Statut</th>
                <th className="px-5 py-3 text-right">Facture</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {list.map((pb) => (
                <tr key={pb.id} className="hover:bg-mist/40">
                  <td className="px-5 py-3.5 font-mono font-bold text-ink tabular">{pb.number}</td>
                  <td className="px-4 py-3.5 text-ink tabular">{formatDateFr(pb.date)}</td>
                  <td className="px-4 py-3.5">
                    <span className="inline-flex items-center gap-2 font-medium text-ink">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#fef3d0] text-[10px] font-bold text-[#9c6205]">
                        {pb.createdByInitials}
                      </span>
                      {pb.createdBy}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="inline-flex items-center rounded-full bg-[#d9f3e7] px-2.5 py-0.5 font-mono text-xs font-bold text-[#117a55] tabular">
                      {pb.quoteNumber}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono font-bold text-ink tabular">
                    {formatMoney(pb.totalHtCents)}
                  </td>
                  <td className="px-4 py-3.5 text-center">
                    <StatusTag label={pb.status} tone={statusToneFor(pb.status)} />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {pb.invoiceStatus === 'À facturer' ? (
                      <button
                        type="button"
                        onClick={() => invoiceProgressBilling(pb.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-line bg-white px-2.5 py-1 text-xs font-semibold text-ink hover:bg-mist"
                      >
                        <FilePlus2 className="h-3.5 w-3.5" /> Facturer
                      </button>
                    ) : (
                      <StatusTag label={pb.invoiceStatus} tone={statusToneFor(pb.invoiceStatus)} />
                    )}
                  </td>
                </tr>
              ))}
              {list.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-14 text-center text-sm text-ink-muted">
                    Aucun état d’avancement sur ce chantier.
                    <div className="mt-3">
                      <button
                        type="button"
                        onClick={() => setCreating(true)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-sun px-3.5 py-2 text-xs font-bold text-ink hover:bg-sun-hover"
                      >
                        <Plus className="h-3.5 w-3.5" /> Créer le premier état
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
