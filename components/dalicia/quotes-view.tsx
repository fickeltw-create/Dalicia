'use client';

import { useMemo, useState } from 'react';
import {
  Building2,
  FilePlus2,
  Filter,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useDalicia } from '@/lib/dalicia-store';
import { formatDateFr, formatMoney } from '@/lib/dalicia-format';
import type { Quote, QuoteStatus } from '@/lib/dalicia-types';
import { ModalShell, StatusTag, statusToneFor } from './ui-primitives';

const TABS: Array<'Tous les statuts' | QuoteStatus> = [
  'Tous les statuts',
  'Brouillon',
  'Envoyé',
  'Accepté',
  'Décliné',
];

export function QuotesView({
  onCreate,
  onOpenTemplates,
  onOpenProject,
}: {
  onCreate: () => void;
  onOpenTemplates: () => void;
  onOpenProject: (id: string) => void;
}) {
  const { state, updateQuoteStatus, deleteQuote, convertQuoteToInvoice, convertQuoteToProject } = useDalicia();
  const [statusFilter, setStatusFilter] = useState<'Tous les statuts' | QuoteStatus>('Tous les statuts');
  const [search, setSearch] = useState('');
  const [selectedQuote, setSelectedQuote] = useState<Quote | null>(null);
  const [sortDesc, setSortDesc] = useState(true);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...state.quotes]
      .filter((item) => {
        if (statusFilter !== 'Tous les statuts' && item.status !== statusFilter) return false;
        if (!q) return true;
        return `${item.number} ${item.clientName} ${item.title} ${item.projectName ?? ''}`
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => (sortDesc ? b.number.localeCompare(a.number) : a.number.localeCompare(b.number)));
  }, [state.quotes, statusFilter, search, sortDesc]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <h1 className="text-[28px] font-extrabold tracking-[-0.03em] text-ink">Devis</h1>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenTemplates}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#c8bef2] bg-white px-4 text-[13.5px] font-semibold text-[#5b47c7] transition hover:bg-[#f6f4ff] whitespace-nowrap"
          >
            <Sparkles className="h-4 w-4" /> Modèles express
          </button>
          <button
            type="button"
            onClick={onCreate}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-sun px-4 text-[13.5px] font-bold text-ink transition hover:bg-sun-hover whitespace-nowrap"
          >
            <Plus className="h-4 w-4" /> Créer un devis
          </button>
        </div>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <div className="flex items-center gap-1 overflow-x-auto rounded-lg bg-mist p-1">
          {TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`rounded-md px-3.5 py-1.5 text-[12.5px] font-semibold transition whitespace-nowrap shrink-0 ${
                statusFilter === tab
                  ? 'bg-white text-ink shadow-sm'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-lg border border-line bg-white px-3 text-sm lg:w-[340px]">
            <Search className="h-4 w-4 shrink-0 text-ink-muted" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher par numéro, titre, nom du client..."
              className="w-full bg-transparent text-[13px] text-ink outline-none placeholder:text-ink-muted"
            />
          </label>
          <button
            type="button"
            onClick={() => setSortDesc((v) => !v)}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-line bg-white px-3.5 text-[13px] font-semibold text-ink hover:bg-mist whitespace-nowrap"
          >
            <Filter className="h-3.5 w-3.5" /> {sortDesc ? 'Plus récents' : 'Plus anciens'}
          </button>
        </div>
      </div>

      {/* Table */}
      <section className="surface-card overflow-hidden rounded-xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left">
            <thead className="border-b border-line bg-[#fafbfc] text-[12px] font-semibold text-ink-muted">
              <tr>
                <th className="px-5 py-3">Numéro</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Contact</th>
                <th className="px-5 py-3">Titre / Chantier</th>
                <th className="px-5 py-3 text-right">Total TTC</th>
                <th className="px-5 py-3 text-right">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-[13.5px]">
              {filtered.map((q) => (
                <tr
                  key={q.id}
                  onClick={() => setSelectedQuote(q)}
                  className="cursor-pointer transition hover:bg-mist/50"
                >
                  <td className="px-5 py-3.5 font-mono font-bold text-ink tabular">{q.number}</td>
                  <td className="px-5 py-3.5 tabular">
                    <span className="block font-medium text-ink">{formatDateFr(q.date)}</span>
                    <span className="block text-[11px] text-ink-muted">{formatDateFr(q.validUntil)}</span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="block font-semibold text-ink">{q.clientName}</span>
                    <span className="block text-[11.5px] text-ink-muted">Responsable : {q.owner}</span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="block font-medium text-ink">{q.title}</span>
                    <span className="block text-[11.5px] text-ink-muted">
                      {q.projectName ?? '—'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono font-bold text-ink tabular">
                    {formatMoney(q.totalTtcCents)}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <StatusTag label={q.status} tone={statusToneFor(q.status)} />
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-14 text-center text-sm text-ink-muted">
                    Aucun devis ne correspond à votre filtre.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Detail modal */}
      {selectedQuote && (
        <ModalShell
          title={`Devis #${selectedQuote.number}`}
          subtitle={`${selectedQuote.clientName} · Créé le ${formatDateFr(selectedQuote.date)}`}
          onClose={() => setSelectedQuote(null)}
          maxWidth="max-w-2xl"
        >
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-mist/70 p-4">
              <div>
                <p className="text-sm font-bold text-ink">{selectedQuote.title}</p>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Valable jusqu’au {formatDateFr(selectedQuote.validUntil)} · TVA {selectedQuote.vatRate} %
                </p>
              </div>
              <p className="font-mono text-xl font-bold text-ink tabular">
                {formatMoney(selectedQuote.totalTtcCents)}
              </p>
            </div>

            <div>
              <span className="mb-2 block text-xs font-semibold text-ink">Changer le statut</span>
              <div className="flex flex-wrap gap-2">
                {(['Brouillon', 'Envoyé', 'Accepté', 'Décliné'] as QuoteStatus[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      updateQuoteStatus(selectedQuote.id, s);
                      setSelectedQuote({ ...selectedQuote, status: s });
                    }}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      selectedQuote.status === s
                        ? 'border-ink bg-ink text-white'
                        : 'border-line bg-white text-ink hover:bg-mist'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {selectedQuote.lines.length > 0 && (
              <div className="overflow-x-auto rounded-lg border border-line">
                <table className="w-full text-left text-xs">
                  <thead className="bg-mist text-ink-muted">
                    <tr>
                      <th className="px-3 py-2 font-semibold">Poste</th>
                      <th className="px-3 py-2 text-right font-semibold">Quantité</th>
                      <th className="px-3 py-2 text-right font-semibold">Total HT</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {selectedQuote.lines.map((l) => (
                      <tr key={l.id}>
                        <td className="px-3 py-2 font-medium text-ink">{l.description}</td>
                        <td className="px-3 py-2 text-right font-mono text-ink-muted tabular">
                          {l.quantity} {l.unit}
                        </td>
                        <td className="px-3 py-2 text-right font-mono font-semibold text-ink tabular">
                          {formatMoney(Math.round(l.quantity * l.unitPriceCents))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
              <button
                type="button"
                onClick={() => {
                  deleteQuote(selectedQuote.id);
                  setSelectedQuote(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-xs font-semibold text-[#b43636] hover:bg-[#fcebeb]"
              >
                <Trash2 className="h-3.5 w-3.5" /> Supprimer
              </button>
              <div className="flex flex-wrap gap-2">
                {selectedQuote.projectId ? (
                  <button
                    type="button"
                    onClick={() => {
                      const pid = selectedQuote.projectId!;
                      setSelectedQuote(null);
                      onOpenProject(pid);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3.5 py-2 text-xs font-semibold text-ink hover:bg-mist"
                  >
                    <Building2 className="h-3.5 w-3.5" /> Ouvrir le chantier
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      const p = convertQuoteToProject(selectedQuote.id);
                      if (p) setSelectedQuote(null);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3.5 py-2 text-xs font-semibold text-ink hover:bg-mist"
                  >
                    <Building2 className="h-3.5 w-3.5" /> Créer le chantier
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    convertQuoteToInvoice(selectedQuote.id);
                    setSelectedQuote(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-sun px-3.5 py-2 text-xs font-bold text-ink hover:bg-sun-hover"
                >
                  <FilePlus2 className="h-3.5 w-3.5" /> Convertir en facture
                </button>
              </div>
            </div>
          </div>
        </ModalShell>
      )}
    </div>
  );
}
