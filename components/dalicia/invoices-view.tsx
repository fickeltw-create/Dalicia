'use client';

import { useMemo, useState } from 'react';
import { Plus, Search, Trash2 } from 'lucide-react';
import { useDalicia } from '@/lib/dalicia-store';
import { formatDateFr, formatMoney, todayIso } from '@/lib/dalicia-format';
import type { DocumentKind, InvoiceStatus } from '@/lib/dalicia-types';
import { ModalShell, StatusTag, statusToneFor } from './ui-primitives';

const KIND_META: Record<DocumentKind, { title: string; cta: string; subtitle: string }> = {
  invoice: {
    title: 'Factures',
    cta: 'Créer une facture',
    subtitle: 'Suivez vos acomptes, situations et soldes en temps réel.',
  },
  'credit-note': {
    title: 'Factures d’avoir',
    cta: 'Créer un avoir',
    subtitle: 'Émettez des avoirs et régularisations liés à vos factures.',
  },
  'purchase-order': {
    title: 'Bons de commande',
    cta: 'Nouveau bon',
    subtitle: 'Centralisez vos commandes fournisseurs par chantier.',
  },
  'delivery-note': {
    title: 'Bons de livraison',
    cta: 'Nouveau bon',
    subtitle: 'Archivez vos réceptions de matériaux sur chantier.',
  },
};

export function BillingDocumentsView({
  kind,
  initialModalOpen = false,
  onClearModalFlag,
}: {
  kind: DocumentKind;
  initialModalOpen?: boolean;
  onClearModalFlag?: () => void;
}) {
  const { state, addDocument, updateDocumentStatus, deleteDocument } = useDalicia();
  const [filter, setFilter] = useState<'Tous' | InvoiceStatus>('Tous');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(initialModalOpen);

  const [clientName, setClientName] = useState(state.contacts[0]?.name ?? '');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [projectId, setProjectId] = useState('');

  const meta = KIND_META[kind];

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.documents.filter((d) => {
      if (d.kind !== kind) return false;
      if (filter !== 'Tous' && d.status !== filter) return false;
      if (!q) return true;
      return `${d.number} ${d.clientName} ${d.title} ${d.projectName ?? ''}`.toLowerCase().includes(q);
    });
  }, [state.documents, kind, filter, search]);

  const totalTtc = useMemo(() => rows.reduce((s, r) => s + r.totalTtcCents, 0), [rows]);

  const closeModal = () => {
    setModalOpen(false);
    onClearModalFlag?.();
  };

  const handleCreate = () => {
    const ht = Math.round((Number(amount.replace(',', '.')) || 0) * 100);
    if (!title.trim() || ht <= 0) return;
    const project = state.projects.find((p) => p.id === projectId);
    addDocument({
      kind,
      date: todayIso(),
      dueDate: '2026-10-25',
      clientName: clientName.trim() || 'Client',
      title: title.trim(),
      projectId: project?.id,
      projectName: project?.name,
      totalHtCents: ht,
      totalTtcCents: Math.round(ht * 1.1),
      status: 'Envoyé',
    });
    setTitle('');
    setAmount('');
    closeModal();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[28px] font-extrabold tracking-[-0.03em] text-ink">{meta.title}</h1>
          <p className="mt-0.5 text-sm text-ink-muted">{meta.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex h-10 items-center gap-2 self-start rounded-lg bg-sun px-4 text-[13.5px] font-bold text-ink transition hover:bg-sun-hover whitespace-nowrap"
        >
          <Plus className="h-4 w-4" /> {meta.cta}
        </button>
      </div>

      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <div className="flex items-center gap-1 overflow-x-auto rounded-lg bg-mist p-1">
          {(['Tous', 'Brouillon', 'Envoyé', 'Payé', 'Impayé'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-md px-3.5 py-1.5 text-[12.5px] font-semibold transition whitespace-nowrap ${
                filter === tab ? 'bg-white text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden text-xs font-medium text-ink-muted sm:inline tabular">
            Total affiché : <strong className="font-mono text-ink">{formatMoney(totalTtc)}</strong>
          </span>
          <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-lg border border-line bg-white px-3 lg:w-72">
            <Search className="h-4 w-4 shrink-0 text-ink-muted" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher..."
              className="w-full bg-transparent text-[13px] text-ink outline-none placeholder:text-ink-muted"
            />
          </label>
        </div>
      </div>

      <section className="surface-card overflow-hidden rounded-xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left">
            <thead className="border-b border-line bg-[#fafbfc] text-[12px] font-semibold text-ink-muted">
              <tr>
                <th className="px-5 py-3">Numéro</th>
                <th className="px-5 py-3">Date / Échéance</th>
                <th className="px-5 py-3">Tiers</th>
                <th className="px-5 py-3">Objet</th>
                <th className="px-5 py-3 text-right">Total TTC</th>
                <th className="px-5 py-3 text-right">Statut</th>
                <th className="w-12 px-3 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-[13.5px]">
              {rows.map((doc) => (
                <tr key={doc.id} className="hover:bg-mist/40">
                  <td className="px-5 py-3.5 font-mono font-bold text-ink tabular">{doc.number}</td>
                  <td className="px-5 py-3.5 tabular">
                    <span className="block font-medium text-ink">{formatDateFr(doc.date)}</span>
                    <span className="block text-[11px] text-ink-muted">Éch. {formatDateFr(doc.dueDate)}</span>
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-ink">{doc.clientName}</td>
                  <td className="px-5 py-3.5">
                    <span className="block text-ink">{doc.title}</span>
                    {doc.projectName && (
                      <span className="block text-[11.5px] text-ink-muted">{doc.projectName}</span>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono font-bold text-ink tabular">
                    {formatMoney(doc.totalTtcCents)}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <select
                      aria-label={`Statut de ${doc.number}`}
                      value={doc.status}
                      onChange={(e) => updateDocumentStatus(doc.id, e.target.value as InvoiceStatus)}
                      className="rounded-md border border-transparent bg-transparent text-xs font-semibold outline-none hover:border-line"
                    >
                      <option value="Brouillon">Brouillon</option>
                      <option value="Envoyé">Envoyé</option>
                      <option value="Payé">Payé</option>
                      <option value="Impayé">Impayé</option>
                    </select>
                    <div className="mt-0.5">
                      <StatusTag label={doc.status} tone={statusToneFor(doc.status)} />
                    </div>
                  </td>
                  <td className="px-3 py-3.5 text-right">
                    <button
                      type="button"
                      aria-label="Supprimer"
                      onClick={() => deleteDocument(doc.id)}
                      className="rounded p-1.5 text-ink-muted hover:bg-[#fcebeb] hover:text-[#b43636]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-14 text-center text-sm text-ink-muted">
                    Aucun document trouvé dans cette vue.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {modalOpen && (
        <ModalShell title={meta.cta} onClose={closeModal} maxWidth="max-w-lg">
          <div className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-ink">Client / Fournisseur</span>
              <input
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                list="dalicia-contacts-list"
                className="h-10 w-full rounded-lg border border-line px-3 text-sm outline-none focus:border-[#2779bd]"
              />
              <datalist id="dalicia-contacts-list">
                {state.contacts.map((c) => (
                  <option key={c.id} value={c.name} />
                ))}
              </datalist>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-ink">Objet</span>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex. Acompte 30 % travaux"
                className="h-10 w-full rounded-lg border border-line px-3 text-sm outline-none focus:border-[#2779bd]"
              />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-ink">Montant HT (€)</span>
                <input
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  inputMode="decimal"
                  placeholder="2500.00"
                  className="h-10 w-full rounded-lg border border-line px-3 font-mono text-sm outline-none focus:border-[#2779bd]"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-ink">Chantier lié</span>
                <select
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm outline-none"
                >
                  <option value="">Aucun</option>
                  {state.projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="flex justify-end gap-2 border-t border-line pt-4">
              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg border border-line px-4 py-2 text-sm font-semibold text-ink-muted hover:bg-mist"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleCreate}
                className="rounded-lg bg-sun px-4 py-2 text-sm font-bold text-ink hover:bg-sun-hover"
              >
                Enregistrer
              </button>
            </div>
          </div>
        </ModalShell>
      )}
    </div>
  );
}
