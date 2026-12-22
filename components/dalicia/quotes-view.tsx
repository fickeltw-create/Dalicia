'use client';

import { useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  FilePlus2,
  Filter,
  Pencil,
  Plus,
  Printer,
  Search,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useDalicia } from '@/lib/dalicia-store';
import { formatDateFr, formatMoney } from '@/lib/dalicia-format';
import type { ExternalSignTarget, Quote, QuoteStatus } from '@/lib/dalicia-types';
import { ConfirmDialog } from './confirm-dialog';
import { CreateQuoteModal } from './create-quote-modal';
import { SendDocumentModal } from './send-document-modal';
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
  onPreviewPortal,
}: {
  onCreate: () => void;
  onOpenTemplates: () => void;
  onOpenProject: (id: string) => void;
  onPreviewPortal?: (target: ExternalSignTarget) => void;
}) {
  const {
    state,
    updateQuoteStatus,
    deleteQuote,
    sendQuote,
    convertQuoteToInvoice,
    convertQuoteToProject,
  } = useDalicia();
  const [statusFilter, setStatusFilter] = useState<'Tous les statuts' | QuoteStatus>('Tous les statuts');
  const [search, setSearch] = useState('');
  const [selectedQuoteId, setSelectedQuoteId] = useState<string | null>(null);
  const [editingQuote, setEditingQuote] = useState<Quote | null>(null);
  const [sendingQuote, setSendingQuote] = useState<Quote | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Quote | null>(null);
  const [sortDesc, setSortDesc] = useState(true);

  const selectedQuote = useMemo(
    () => (selectedQuoteId ? state.quotes.find((q) => q.id === selectedQuoteId) ?? null : null),
    [selectedQuoteId, state.quotes]
  );

  const selectedContact = useMemo(
    () =>
      selectedQuote
        ? state.contacts.find((c) => c.id === selectedQuote.clientId)
        : undefined,
    [selectedQuote, state.contacts]
  );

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
        <div className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-full bg-mist p-1">
          {TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition ${
                statusFilter === tab
                  ? 'bg-[var(--bg-surface-solid)] text-ink shadow-sm'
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

      {/* Mobile Quote Cards */}
      <div className="space-y-3 md:hidden">
        {filtered.map((q) => (
          <div
            key={q.id}
            onClick={() => setSelectedQuoteId(q.id)}
            className="surface-card cursor-pointer space-y-2.5 rounded-2xl p-4 active:scale-[0.99]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[13px] font-bold text-ink tabular">{q.number}</span>
              <StatusTag label={q.status} tone={statusToneFor(q.status)} />
            </div>
            <div className="min-w-0">
              <p className="truncate text-[14.5px] font-bold text-ink">{q.clientName}</p>
              <p className="truncate text-[12.5px] text-ink-muted">{q.title}</p>
            </div>
            <div className="flex items-center justify-between border-t border-line pt-2.5">
              <div>
                <p className="font-mono text-[15px] font-bold text-ink tabular">
                  {formatMoney(q.totalTtcCents)}
                </p>
                <p className="text-[11px] text-ink-muted tabular">{formatDateFr(q.date)}</p>
              </div>
              <div
                className="flex items-center gap-1"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  title="Envoyer par e-mail / SMS"
                  onClick={() => setSendingQuote(q)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-mist px-3 text-[12px] font-semibold text-ink"
                >
                  <Send className="h-3.5 w-3.5" /> Envoyer
                </button>
                <button
                  type="button"
                  title="Supprimer"
                  onClick={() => setDeleteTarget(q)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-mist text-ink-muted hover:text-[#b43636]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="surface-card rounded-2xl px-5 py-12 text-center text-sm text-ink-muted">
            Aucun devis ne correspond à votre filtre.
          </div>
        )}
      </div>

      {/* Desktop Table */}
      <section className="surface-card hidden overflow-hidden rounded-2xl md:block">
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
                <th className="w-24 px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-[13.5px]">
              {filtered.map((q) => (
                <tr
                  key={q.id}
                  onClick={() => setSelectedQuoteId(q.id)}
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
                  <td
                    className="px-4 py-3.5 text-right"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        title="Envoyer par e-mail / SMS"
                        onClick={() => setSendingQuote(q)}
                        className="rounded-lg p-1.5 text-ink-muted hover:bg-mist hover:text-ink"
                      >
                        <Send className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        title="Supprimer"
                        onClick={() => setDeleteTarget(q)}
                        className="rounded-lg p-1.5 text-ink-muted hover:bg-[#fcebeb] hover:text-[#b43636]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-14 text-center text-sm text-ink-muted">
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
          onClose={() => setSelectedQuoteId(null)}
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

            {/* Quick action toolbar */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSendingQuote(selectedQuote)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#111e31] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1d304b]"
              >
                <Send className="h-3.5 w-3.5" /> Envoyer (Email / SMS)
              </button>
              {onPreviewPortal && (
                <button
                  type="button"
                  onClick={() => {
                    const id = selectedQuote.id;
                    setSelectedQuoteId(null);
                    onPreviewPortal({ kind: 'quote', id });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-2 text-xs font-semibold text-ink hover:bg-mist"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Lien client
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setEditingQuote(selectedQuote);
                  setSelectedQuoteId(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-2 text-xs font-semibold text-ink hover:bg-mist"
              >
                <Pencil className="h-3.5 w-3.5" /> Modifier
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-2 text-xs font-semibold text-ink hover:bg-mist"
              >
                <Printer className="h-3.5 w-3.5" /> Imprimer
              </button>
            </div>

            <div>
              <span className="mb-2 block text-xs font-semibold text-ink">Changer le statut</span>
              <div className="flex flex-wrap gap-2">
                {(['Brouillon', 'Envoyé', 'Accepté', 'Décliné'] as QuoteStatus[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => updateQuoteStatus(selectedQuote.id, s)}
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

            {selectedQuote.signatureDataUrl && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#cfead9] bg-[#f4fbf6] p-3.5">
                <div className="flex items-center gap-2.5 text-xs text-[#15693a]">
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  <div>
                    <p className="font-bold">Signé électroniquement par le client</p>
                    <p>{selectedQuote.signedAt ?? 'Horodaté'}</p>
                  </div>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selectedQuote.signatureDataUrl}
                  alt="Signature client"
                  className="h-14 rounded-md border border-[#cfead9] bg-white p-1"
                />
              </div>
            )}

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

            {selectedQuote.events && selectedQuote.events.length > 0 && (
              <div className="space-y-2">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                  <Clock className="h-3.5 w-3.5 text-ink-muted" /> Historique du document
                </p>
                <div className="space-y-1.5 rounded-lg border border-line bg-[#fafbfc] p-3">
                  {selectedQuote.events.slice(0, 6).map((ev) => (
                    <div key={ev.id} className="flex items-start justify-between gap-2 text-xs">
                      <span className="font-medium text-ink">
                        {ev.label}
                        {ev.detail ? <span className="font-normal text-ink-muted"> — {ev.detail}</span> : null}
                      </span>
                      <span className="shrink-0 text-[11px] text-ink-muted">{ev.timestamp}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
              <button
                type="button"
                onClick={() => setDeleteTarget(selectedQuote)}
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
                      setSelectedQuoteId(null);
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
                      if (p) setSelectedQuoteId(null);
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
                    setSelectedQuoteId(null);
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

      {editingQuote && (
        <CreateQuoteModal
          editingQuote={editingQuote}
          onClose={() => setEditingQuote(null)}
        />
      )}

      {sendingQuote && (
        <SendDocumentModal
          open={true}
          onClose={() => setSendingQuote(null)}
          kind="quote"
          id={sendingQuote.id}
          number={sendingQuote.number}
          title={sendingQuote.title}
          clientName={sendingQuote.clientName}
          defaultEmail={
            state.contacts.find((c) => c.id === sendingQuote.clientId)?.email ??
            selectedContact?.email
          }
          defaultPhone={
            state.contacts.find((c) => c.id === sendingQuote.clientId)?.phone ??
            selectedContact?.phone
          }
          totalTtcCents={sendingQuote.totalTtcCents}
          onSent={(channel, recipient) => sendQuote(sendingQuote.id, channel, recipient)}
          onPreviewPortal={onPreviewPortal}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Supprimer le devis #${deleteTarget?.number ?? ''} ?`}
        description="Cette action est définitive. Le devis sera supprimé de votre liste."
        confirmLabel="Supprimer définitivement"
        onConfirm={() => {
          if (deleteTarget) {
            deleteQuote(deleteTarget.id);
            if (selectedQuoteId === deleteTarget.id) setSelectedQuoteId(null);
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
