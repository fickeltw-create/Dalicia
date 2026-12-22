'use client';

import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Pencil,
  Plus,
  Printer,
  Search,
  Send,
  Trash2,
} from 'lucide-react';
import { useDalicia } from '@/lib/dalicia-store';
import { formatDateFr, formatMoney, todayIso } from '@/lib/dalicia-format';
import type {
  BillingDocument,
  DocumentKind,
  ExternalSignTarget,
  InvoiceStatus,
} from '@/lib/dalicia-types';
import { ConfirmDialog } from './confirm-dialog';
import { SendDocumentModal } from './send-document-modal';
import { ModalShell, StatusTag, statusToneFor } from './ui-primitives';

const KIND_META: Record<DocumentKind, { title: string; cta: string; subtitle: string }> = {
  invoice: {
    title: 'Factures',
    cta: 'Créer une facture',
    subtitle: 'Suivez vos acomptes, situations et soldes, et envoyez-les par e-mail ou SMS.',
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
  onPreviewPortal,
}: {
  kind: DocumentKind;
  initialModalOpen?: boolean;
  onClearModalFlag?: () => void;
  onPreviewPortal?: (target: ExternalSignTarget) => void;
}) {
  const {
    state,
    addDocument,
    updateDocument,
    updateDocumentStatus,
    deleteDocument,
    sendDocument,
  } = useDalicia();
  const [filter, setFilter] = useState<'Tous' | InvoiceStatus>('Tous');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(initialModalOpen);
  const [editingDoc, setEditingDoc] = useState<BillingDocument | null>(null);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [sendingDoc, setSendingDoc] = useState<BillingDocument | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BillingDocument | null>(null);

  const [clientName, setClientName] = useState(state.contacts[0]?.name ?? '');
  const [clientEmail, setClientEmail] = useState(state.contacts[0]?.email ?? '');
  const [clientPhone, setClientPhone] = useState(state.contacts[0]?.phone ?? '');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState('2026-10-25');
  const [projectId, setProjectId] = useState('');

  const meta = KIND_META[kind];

  const selectedDoc = useMemo(
    () => (selectedDocId ? state.documents.find((d) => d.id === selectedDocId) ?? null : null),
    [selectedDocId, state.documents]
  );

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.documents.filter((d) => {
      if (d.kind !== kind) return false;
      if (filter !== 'Tous' && d.status !== filter) return false;
      if (!q) return true;
      return `${d.number} ${d.clientName} ${d.title} ${d.projectName ?? ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [state.documents, kind, filter, search]);

  const totalTtc = useMemo(() => rows.reduce((s, r) => s + r.totalTtcCents, 0), [rows]);

  const openCreate = () => {
    const c = state.contacts[0];
    setEditingDoc(null);
    setClientName(c?.name ?? '');
    setClientEmail(c?.email ?? '');
    setClientPhone(c?.phone ?? '');
    setTitle('');
    setAmount('');
    setDueDate('2026-10-25');
    setProjectId('');
    setModalOpen(true);
  };

  const openEdit = (doc: BillingDocument) => {
    const matched = state.contacts.find((c) => c.name === doc.clientName);
    setEditingDoc(doc);
    setClientName(doc.clientName);
    setClientEmail(doc.clientEmail ?? matched?.email ?? '');
    setClientPhone(doc.clientPhone ?? matched?.phone ?? '');
    setTitle(doc.title);
    setAmount((doc.totalHtCents / 100).toFixed(2));
    setDueDate(doc.dueDate);
    setProjectId(doc.projectId ?? '');
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingDoc(null);
    onClearModalFlag?.();
  };

  const handleSave = () => {
    const ht = Math.round((Number(amount.replace(',', '.')) || 0) * 100);
    if (!title.trim() || ht <= 0) return;
    const project = state.projects.find((p) => p.id === projectId);
    const matchedContact = state.contacts.find((c) => c.name === clientName.trim());
    const payload = {
      dueDate,
      clientName: clientName.trim() || 'Client',
      clientEmail: clientEmail.trim() || matchedContact?.email,
      clientPhone: clientPhone.trim() || matchedContact?.phone,
      title: title.trim(),
      projectId: project?.id,
      projectName: project?.name,
      totalHtCents: ht,
      totalTtcCents: Math.round(ht * 1.1),
    };
    if (editingDoc) {
      updateDocument(editingDoc.id, payload);
    } else {
      addDocument({
        ...payload,
        kind,
        date: todayIso(),
        status: 'Brouillon',
      });
    }
    closeModal();
  };

  const contactForDoc = (doc: BillingDocument) =>
    state.contacts.find((c) => c.name.toLowerCase() === doc.clientName.toLowerCase());

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[28px] font-extrabold tracking-[-0.03em] text-ink">{meta.title}</h1>
          <p className="mt-0.5 text-sm text-ink-muted">{meta.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 items-center gap-2 self-start rounded-lg bg-sun px-4 text-[13.5px] font-bold text-ink transition hover:bg-sun-hover whitespace-nowrap"
        >
          <Plus className="h-4 w-4" /> {meta.cta}
        </button>
      </div>

      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <div className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-full bg-mist p-1">
          {(['Tous', 'Brouillon', 'Envoyé', 'Payé', 'Impayé'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition ${
                filter === tab
                  ? 'bg-[var(--bg-surface-solid)] text-ink shadow-sm'
                  : 'text-ink-muted hover:text-ink'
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

      {/* Mobile Billing Cards */}
      <div className="space-y-3 md:hidden">
        {rows.map((doc) => (
          <div
            key={doc.id}
            onClick={() => setSelectedDocId(doc.id)}
            className="surface-card cursor-pointer space-y-2.5 rounded-2xl p-4 active:scale-[0.99]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[13px] font-bold text-ink tabular">{doc.number}</span>
              <StatusTag label={doc.status} tone={statusToneFor(doc.status)} />
            </div>
            <div className="min-w-0">
              <p className="truncate text-[14.5px] font-bold text-ink">{doc.clientName}</p>
              <p className="truncate text-[12.5px] text-ink-muted">{doc.title}</p>
            </div>
            <div className="flex items-center justify-between border-t border-line pt-2.5">
              <div>
                <p className="font-mono text-[15px] font-bold text-ink tabular">
                  {formatMoney(doc.totalTtcCents)}
                </p>
                <p className="text-[11px] text-ink-muted tabular">
                  Éch. {formatDateFr(doc.dueDate)}
                </p>
              </div>
              <div
                className="flex items-center gap-1"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  title="Envoyer par e-mail / SMS"
                  onClick={() => setSendingDoc(doc)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-mist px-3 text-[12px] font-semibold text-ink"
                >
                  <Send className="h-3.5 w-3.5" /> Envoyer
                </button>
                <button
                  type="button"
                  title="Supprimer"
                  onClick={() => setDeleteTarget(doc)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-mist text-ink-muted hover:text-[#b43636]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
        {rows.length === 0 && (
          <div className="surface-card rounded-2xl px-5 py-12 text-center text-sm text-ink-muted">
            Aucun document trouvé dans cette vue.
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
                <th className="px-5 py-3">Date / Échéance</th>
                <th className="px-5 py-3">Tiers</th>
                <th className="px-5 py-3">Objet</th>
                <th className="px-5 py-3 text-right">Total TTC</th>
                <th className="px-5 py-3 text-right">Statut</th>
                <th className="w-24 px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-[13.5px]">
              {rows.map((doc) => (
                <tr
                  key={doc.id}
                  onClick={() => setSelectedDocId(doc.id)}
                  className="cursor-pointer transition hover:bg-mist/50"
                >
                  <td className="px-5 py-3.5 font-mono font-bold text-ink tabular">{doc.number}</td>
                  <td className="px-5 py-3.5 tabular">
                    <span className="block font-medium text-ink">{formatDateFr(doc.date)}</span>
                    <span className="block text-[11px] text-ink-muted">
                      Éch. {formatDateFr(doc.dueDate)}
                    </span>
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
                    <StatusTag label={doc.status} tone={statusToneFor(doc.status)} />
                  </td>
                  <td
                    className="px-4 py-3.5 text-right"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        title="Envoyer par e-mail / SMS"
                        onClick={() => setSendingDoc(doc)}
                        className="rounded-lg p-1.5 text-ink-muted hover:bg-mist hover:text-ink"
                      >
                        <Send className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        title="Supprimer"
                        onClick={() => setDeleteTarget(doc)}
                        className="rounded-lg p-1.5 text-ink-muted hover:bg-[#fcebeb] hover:text-[#b43636]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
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

      {/* Detail modal */}
      {selectedDoc && (
        <ModalShell
          title={`${selectedDoc.number}`}
          subtitle={`${selectedDoc.clientName} · Émis le ${formatDateFr(selectedDoc.date)}`}
          onClose={() => setSelectedDocId(null)}
          maxWidth="max-w-2xl"
        >
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-mist/70 p-4">
              <div>
                <p className="text-sm font-bold text-ink">{selectedDoc.title}</p>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Échéance : {formatDateFr(selectedDoc.dueDate)}
                  {selectedDoc.projectName ? ` · ${selectedDoc.projectName}` : ''}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[11px] font-semibold uppercase text-ink-muted">Total TTC</p>
                <p className="font-mono text-xl font-bold text-ink tabular">
                  {formatMoney(selectedDoc.totalTtcCents)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSendingDoc(selectedDoc)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#111e31] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1d304b]"
              >
                <Send className="h-3.5 w-3.5" /> Envoyer (Email / SMS)
              </button>
              {onPreviewPortal && (
                <button
                  type="button"
                  onClick={() => {
                    const id = selectedDoc.id;
                    setSelectedDocId(null);
                    onPreviewPortal({ kind: 'invoice', id });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-2 text-xs font-semibold text-ink hover:bg-mist"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Lien client
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setSelectedDocId(null);
                  openEdit(selectedDoc);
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
              <span className="mb-2 block text-xs font-semibold text-ink">Statut de paiement</span>
              <div className="flex flex-wrap gap-2">
                {(['Brouillon', 'Envoyé', 'Payé', 'Impayé'] as InvoiceStatus[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => updateDocumentStatus(selectedDoc.id, s)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      selectedDoc.status === s
                        ? 'border-ink bg-ink text-white'
                        : 'border-line bg-white text-ink hover:bg-mist'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {selectedDoc.signatureDataUrl && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#cfead9] bg-[#f4fbf6] p-3.5">
                <div className="flex items-center gap-2.5 text-xs text-[#15693a]">
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  <div>
                    <p className="font-bold">Accusé de réception signé par le client</p>
                    <p>{selectedDoc.signedAt ?? 'Horodaté'}</p>
                  </div>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selectedDoc.signatureDataUrl}
                  alt="Signature client"
                  className="h-14 rounded-md border border-[#cfead9] bg-white p-1"
                />
              </div>
            )}

            {selectedDoc.events && selectedDoc.events.length > 0 && (
              <div className="space-y-2">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                  <Clock className="h-3.5 w-3.5 text-ink-muted" /> Historique d’envoi & suivi
                </p>
                <div className="space-y-1.5 rounded-lg border border-line bg-[#fafbfc] p-3">
                  {selectedDoc.events.slice(0, 6).map((ev) => (
                    <div key={ev.id} className="flex items-start justify-between gap-2 text-xs">
                      <span className="font-medium text-ink">
                        {ev.label}
                        {ev.detail ? (
                          <span className="font-normal text-ink-muted"> — {ev.detail}</span>
                        ) : null}
                      </span>
                      <span className="shrink-0 text-[11px] text-ink-muted">{ev.timestamp}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between border-t border-line pt-4">
              <button
                type="button"
                onClick={() => setDeleteTarget(selectedDoc)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-xs font-semibold text-[#b43636] hover:bg-[#fcebeb]"
              >
                <Trash2 className="h-3.5 w-3.5" /> Supprimer
              </button>
              <button
                type="button"
                onClick={() => setSelectedDocId(null)}
                className="rounded-lg bg-sun px-4 py-2 text-xs font-bold text-ink hover:bg-sun-hover"
              >
                Fermer
              </button>
            </div>
          </div>
        </ModalShell>
      )}

      {/* Create / Edit modal */}
      {modalOpen && (
        <ModalShell
          title={editingDoc ? `Modifier ${editingDoc.number}` : meta.cta}
          onClose={closeModal}
          maxWidth="max-w-lg"
        >
          <div className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-ink">Client / Fournisseur</span>
              <input
                value={clientName}
                onChange={(e) => {
                  const val = e.target.value;
                  setClientName(val);
                  const matched = state.contacts.find((c) => c.name === val);
                  if (matched) {
                    setClientEmail(matched.email);
                    setClientPhone(matched.phone);
                  }
                }}
                list="dalicia-contacts-list"
                className="h-10 w-full rounded-lg border border-line px-3 text-sm outline-none focus:border-[#2779bd]"
              />
              <datalist id="dalicia-contacts-list">
                {state.contacts.map((c) => (
                  <option key={c.id} value={c.name} />
                ))}
              </datalist>
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-ink">E-mail client</span>
                <input
                  type="email"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="client@exemple.fr"
                  className="h-10 w-full rounded-lg border border-line px-3 text-sm outline-none focus:border-[#2779bd]"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-ink">Téléphone (SMS)</span>
                <input
                  type="tel"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="06 12 34 56 78"
                  className="h-10 w-full rounded-lg border border-line px-3 text-sm outline-none focus:border-[#2779bd]"
                />
              </label>
            </div>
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
                <span className="mb-1.5 block text-xs font-semibold text-ink">Date d’échéance</span>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm outline-none focus:border-[#2779bd]"
                />
              </label>
            </div>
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
                onClick={handleSave}
                className="rounded-lg bg-sun px-4 py-2 text-sm font-bold text-ink hover:bg-sun-hover"
              >
                Enregistrer
              </button>
            </div>
          </div>
        </ModalShell>
      )}

      {sendingDoc && (
        <SendDocumentModal
          open={true}
          onClose={() => setSendingDoc(null)}
          kind="invoice"
          id={sendingDoc.id}
          number={sendingDoc.number}
          title={sendingDoc.title}
          clientName={sendingDoc.clientName}
          defaultEmail={sendingDoc.clientEmail ?? contactForDoc(sendingDoc)?.email}
          defaultPhone={sendingDoc.clientPhone ?? contactForDoc(sendingDoc)?.phone}
          totalTtcCents={sendingDoc.totalTtcCents}
          onSent={(channel, recipient) => sendDocument(sendingDoc.id, channel, recipient)}
          onPreviewPortal={onPreviewPortal}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Supprimer ${deleteTarget?.number ?? ''} ?`}
        description="Cette action est définitive. Le document sera retiré de votre historique."
        confirmLabel="Supprimer définitivement"
        onConfirm={() => {
          if (deleteTarget) {
            deleteDocument(deleteTarget.id);
            if (selectedDocId === deleteTarget.id) setSelectedDocId(null);
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
