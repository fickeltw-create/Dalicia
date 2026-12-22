'use client';

import { useMemo, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { useDalicia } from '@/lib/dalicia-store';
import { addDaysIso, formatMoney, todayIso } from '@/lib/dalicia-format';
import type { Quote, QuoteLine } from '@/lib/dalicia-types';
import { ModalShell } from './ui-primitives';

export function CreateQuoteModal({
  onClose,
  initialTitle = '',
  initialClientName = '',
  initialLines,
  editingQuote,
}: {
  onClose: () => void;
  initialTitle?: string;
  initialClientName?: string;
  initialLines?: QuoteLine[];
  editingQuote?: Quote;
}) {
  const { state, currentUser, addQuote, updateQuote } = useDalicia();

  const defaultClientId = useMemo(() => {
    if (editingQuote) return editingQuote.clientId;
    if (initialClientName) {
      const matched = state.contacts.find(
        (c) => c.name.toLowerCase() === initialClientName.toLowerCase()
      );
      if (matched) return matched.id;
    }
    return state.contacts.find((c) => c.type !== 'Fournisseur')?.id ?? state.contacts[0]?.id ?? '';
  }, [editingQuote, initialClientName, state.contacts]);

  const [clientId, setClientId] = useState(defaultClientId);
  const [projectId, setProjectId] = useState(editingQuote?.projectId ?? '');
  const [title, setTitle] = useState(editingQuote?.title ?? initialTitle);
  const [date, setDate] = useState(editingQuote?.date ?? todayIso());
  const [validUntil, setValidUntil] = useState(
    editingQuote?.validUntil ?? addDaysIso(todayIso(), state.company.quoteValidityDays)
  );
  const [vatRate, setVatRate] = useState(editingQuote?.vatRate ?? state.company.defaultVatRate);
  const [lines, setLines] = useState<QuoteLine[]>(
    editingQuote?.lines?.length
      ? editingQuote.lines.map((l) => ({ ...l }))
      : initialLines && initialLines.length
      ? initialLines
      : [
          {
            id: `ql-${Date.now()}`,
            description: 'Préparation et protection du chantier',
            quantity: 1,
            unit: 'forfait',
            unitPriceCents: 120000,
            vatRate: state.company.defaultVatRate,
          },
        ]
  );
  const [error, setError] = useState('');

  const totalHtCents = useMemo(
    () => lines.reduce((sum, l) => sum + Math.round(l.quantity * l.unitPriceCents), 0),
    [lines]
  );
  const totalTtcCents = Math.round(totalHtCents * (1 + vatRate / 100));

  const addEmptyLine = () => {
    setLines((prev) => [
      ...prev,
      {
        id: `ql-${Date.now()}-${prev.length}`,
        description: '',
        quantity: 1,
        unit: 'm²',
        unitPriceCents: 0,
        vatRate,
      },
    ]);
  };

  const addFromCatalog = (productId: string) => {
    const product = state.catalog.find((p) => p.id === productId);
    if (!product) return;
    setLines((prev) => [
      ...prev,
      {
        id: `ql-${Date.now()}-${prev.length}`,
        reference: product.reference,
        description: product.title,
        quantity: product.defaultQty,
        unit: product.unit,
        unitPriceCents: product.salePriceCents ?? 0,
        vatRate: product.vatRate,
      },
    ]);
  };

  const submit = () => {
    if (!title.trim()) {
      setError('Indiquez un titre pour le devis.');
      return;
    }
    if (lines.length === 0) {
      setError('Ajoutez au moins une ligne au devis.');
      return;
    }
    const client = state.contacts.find((c) => c.id === clientId);
    const project = state.projects.find((p) => p.id === projectId);
    const payload = {
      date,
      validUntil,
      clientId: client?.id ?? editingQuote?.clientId ?? 'c-custom',
      clientName: client?.name ?? editingQuote?.clientName ?? (initialClientName || 'Client'),
      owner: editingQuote?.owner ?? currentUser.name,
      title: title.trim(),
      projectId: project?.id,
      projectName: project?.name,
      totalHtCents,
      vatRate,
      totalTtcCents,
      lines,
    };

    if (editingQuote) {
      updateQuote(editingQuote.id, payload);
    } else {
      addQuote({ ...payload, status: 'Brouillon' });
    }
    onClose();
  };

  return (
    <ModalShell
      title={editingQuote ? `Modifier le devis #${editingQuote.number}` : 'Créer un devis'}
      subtitle="Ajoutez des lignes libres ou piochez dans votre bibliothèque d’ouvrages."
      onClose={onClose}
      maxWidth="max-w-3xl"
    >
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-ink">Client</span>
            <select
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm text-ink outline-none focus:border-[#2779bd]"
            >
              {state.contacts
                .filter((c) => c.type !== 'Fournisseur')
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-ink">Chantier lié (optionnel)</span>
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm text-ink outline-none focus:border-[#2779bd]"
            >
              <option value="">Aucun chantier lié</option>
              {state.projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-ink">Titre du devis</span>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex. Rénovation salle de bain complète"
              className="h-10 w-full rounded-lg border border-line px-3 text-sm text-ink outline-none focus:border-[#2779bd]"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-ink">TVA par défaut</span>
            <select
              value={vatRate}
              onChange={(e) => setVatRate(Number(e.target.value))}
              className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm text-ink outline-none focus:border-[#2779bd]"
            >
              {state.vatRates.map((rate) => (
                <option key={rate} value={rate}>
                  {rate} %
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-ink">Date d’émission</span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm text-ink outline-none focus:border-[#2779bd]"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-ink">Valable jusqu’au</span>
            <input
              type="date"
              value={validUntil}
              onChange={(e) => setValidUntil(e.target.value)}
              className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm text-ink outline-none focus:border-[#2779bd]"
            />
          </label>
        </div>

        {/* Lines */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-ink">Postes du devis</span>
            <div className="flex items-center gap-2">
              <select
                aria-label="Ajouter depuis la bibliothèque"
                defaultValue=""
                onChange={(e) => {
                  if (e.target.value) {
                    addFromCatalog(e.target.value);
                    e.target.value = '';
                  }
                }}
                className="h-8 rounded-lg border border-line bg-white px-2.5 text-xs font-medium text-ink outline-none"
              >
                <option value="">+ Bibliothèque d’ouvrages</option>
                {state.catalog.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.reference} — {p.title}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={addEmptyLine}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-line px-2.5 text-xs font-semibold text-ink hover:bg-mist"
              >
                <Plus className="h-3.5 w-3.5" /> Ligne libre
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border border-line">
            <table className="w-full min-w-[540px] text-left text-xs">
              <thead className="bg-mist text-ink-muted">
                <tr>
                  <th className="px-3 py-2 font-semibold">Description</th>
                  <th className="w-20 px-2 py-2 font-semibold">Qté</th>
                  <th className="w-24 px-2 py-2 font-semibold">Unité</th>
                  <th className="w-28 px-2 py-2 text-right font-semibold">PU HT (€)</th>
                  <th className="w-28 px-3 py-2 text-right font-semibold">Total HT</th>
                  <th className="w-9 px-2 py-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {lines.map((line) => (
                  <tr key={line.id}>
                    <td className="px-2 py-2">
                      <input
                        value={line.description}
                        onChange={(e) =>
                          setLines((prev) =>
                            prev.map((l) => (l.id === line.id ? { ...l, description: e.target.value } : l))
                          )
                        }
                        placeholder="Désignation de la prestation"
                        className="h-8 w-full rounded border border-transparent px-2 text-xs text-ink outline-none hover:border-line focus:border-[#2779bd]"
                      />
                    </td>
                    <td className="px-2 py-2">
                      <input
                        type="number"
                        min={0}
                        step="0.5"
                        value={line.quantity}
                        onChange={(e) =>
                          setLines((prev) =>
                            prev.map((l) =>
                              l.id === line.id ? { ...l, quantity: Number(e.target.value) || 0 } : l
                            )
                          )
                        }
                        className="h-8 w-full rounded border border-line px-2 font-mono text-xs text-ink tabular outline-none focus:border-[#2779bd]"
                      />
                    </td>
                    <td className="px-2 py-2">
                      <select
                        value={line.unit}
                        onChange={(e) =>
                          setLines((prev) =>
                            prev.map((l) => (l.id === line.id ? { ...l, unit: e.target.value } : l))
                          )
                        }
                        className="h-8 w-full rounded border border-line bg-white px-1.5 text-xs text-ink outline-none"
                      >
                        {state.catalogUnits.map((u) => (
                          <option key={u} value={u}>
                            {u}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-2 py-2">
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        value={line.unitPriceCents / 100}
                        onChange={(e) =>
                          setLines((prev) =>
                            prev.map((l) =>
                              l.id === line.id
                                ? { ...l, unitPriceCents: Math.round((Number(e.target.value) || 0) * 100) }
                                : l
                            )
                          )
                        }
                        className="h-8 w-full rounded border border-line px-2 text-right font-mono text-xs text-ink tabular outline-none focus:border-[#2779bd]"
                      />
                    </td>
                    <td className="px-3 py-2 text-right font-mono font-semibold text-ink tabular">
                      {formatMoney(Math.round(line.quantity * line.unitPriceCents))}
                    </td>
                    <td className="px-2 py-2 text-center">
                      <button
                        type="button"
                        aria-label="Supprimer la ligne"
                        onClick={() => setLines((prev) => prev.filter((l) => l.id !== line.id))}
                        className="rounded p-1 text-ink-muted hover:bg-mist hover:text-[#b43636]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Totals */}
        <div className="flex flex-col items-end gap-1 rounded-lg bg-mist/70 px-4 py-3 text-sm">
          <div className="flex w-60 justify-between text-ink-muted">
            <span>Total HT</span>
            <span className="font-mono font-semibold text-ink tabular">{formatMoney(totalHtCents)}</span>
          </div>
          <div className="flex w-60 justify-between text-ink-muted">
            <span>TVA ({vatRate} %)</span>
            <span className="font-mono tabular">{formatMoney(totalTtcCents - totalHtCents)}</span>
          </div>
          <div className="mt-1 flex w-60 justify-between border-t border-line pt-1.5 text-base font-bold text-ink">
            <span>Total TTC</span>
            <span className="font-mono tabular">{formatMoney(totalTtcCents)}</span>
          </div>
        </div>

        {error && <p className="rounded-lg bg-[#fcebeb] px-3 py-2 text-xs font-medium text-[#b43636]">{error}</p>}

        <div className="flex justify-end gap-2 border-t border-line pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-line bg-white px-4 py-2 text-sm font-semibold text-ink-muted hover:bg-mist"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={submit}
            className="inline-flex items-center gap-2 rounded-lg bg-sun px-4 py-2 text-sm font-bold text-ink transition hover:bg-sun-hover"
          >
            {editingQuote ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {editingQuote ? 'Mettre à jour' : 'Enregistrer le devis'}
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
