'use client';

import { useMemo, useState } from 'react';
import { Plus, Search, Trash2 } from 'lucide-react';
import { useDalicia } from '@/lib/dalicia-store';
import { formatDateFr, formatMoney, todayIso } from '@/lib/dalicia-format';
import type { Expense, ExpenseStatus } from '@/lib/dalicia-types';
import { ModalShell, StatusTag, statusToneFor } from './ui-primitives';

export function ExpensesView({
  initialModalOpen = false,
  onClearModalFlag,
}: {
  initialModalOpen?: boolean;
  onClearModalFlag?: () => void;
}) {
  const { state, addExpense, updateExpenseStatus, deleteExpense } = useDalicia();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Toutes' | ExpenseStatus>('Toutes');
  const [modalOpen, setModalOpen] = useState(initialModalOpen);

  const [supplier, setSupplier] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Expense['category']>('Matériaux');
  const [projectId, setProjectId] = useState(state.projects[0]?.id ?? '');
  const [amountHt, setAmountHt] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.expenses.filter((e) => {
      if (statusFilter !== 'Toutes' && e.status !== statusFilter) return false;
      if (!q) return true;
      return `${e.supplier} ${e.title} ${e.projectName} ${e.category}`.toLowerCase().includes(q);
    });
  }, [state.expenses, search, statusFilter]);

  const totalHt = useMemo(() => state.expenses.reduce((s, e) => s + e.totalHtCents, 0), [state.expenses]);
  const toValidateHt = useMemo(
    () => state.expenses.filter((e) => e.status === 'À valider' || e.status === 'Non payée').reduce((s, e) => s + e.totalHtCents, 0),
    [state.expenses]
  );

  const closeModal = () => {
    setModalOpen(false);
    onClearModalFlag?.();
  };

  const handleCreate = () => {
    const ht = Math.round((Number(amountHt.replace(',', '.')) || 0) * 100);
    if (!supplier.trim() || !title.trim() || ht <= 0) return;
    const project = state.projects.find((p) => p.id === projectId);
    addExpense({
      supplier: supplier.trim(),
      title: title.trim(),
      category,
      projectId: project?.id,
      projectName: project?.name ?? 'Frais généraux',
      date: todayIso(),
      totalHtCents: ht,
      totalTtcCents: Math.round(ht * 1.2),
      status: 'À valider',
    });
    setSupplier('');
    setTitle('');
    setAmountHt('');
    closeModal();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[28px] font-extrabold tracking-[-0.03em] text-ink">Dépenses</h1>
          <p className="mt-0.5 text-sm text-ink-muted">
            Centralisez vos factures fournisseurs et suivez leur impact sur la marge.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex h-10 items-center gap-2 self-start rounded-lg bg-sun px-4 text-[13.5px] font-bold text-ink hover:bg-sun-hover whitespace-nowrap"
        >
          <Plus className="h-4 w-4" /> Créer une dépense
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="surface-card rounded-xl p-5">
          <p className="text-xs font-medium text-ink-muted">Total dépenses (HT)</p>
          <p className="mt-1.5 font-mono text-2xl font-extrabold text-ink tabular">{formatMoney(totalHt)}</p>
        </div>
        <div className="surface-card rounded-xl p-5">
          <p className="text-xs font-medium text-ink-muted">À valider / Non payées</p>
          <p className="mt-1.5 font-mono text-2xl font-extrabold text-[#b43636] tabular">{formatMoney(toValidateHt)}</p>
        </div>
        <div className="surface-card rounded-xl p-5">
          <p className="text-xs font-medium text-ink-muted">Écritures</p>
          <p className="mt-1.5 font-mono text-2xl font-extrabold text-ink tabular">{state.expenses.length}</p>
        </div>
      </div>

      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <div className="flex items-center gap-1 overflow-x-auto rounded-lg bg-mist p-1">
          {(['Toutes', 'À valider', 'Validée', 'Payée', 'Non payée'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`rounded-md px-3 py-1.5 text-[12.5px] font-semibold transition whitespace-nowrap ${
                statusFilter === tab ? 'bg-white text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-lg border border-line bg-white px-3 lg:w-72">
          <Search className="h-4 w-4 shrink-0 text-ink-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher fournisseur, chantier..."
            className="w-full bg-transparent text-[13px] text-ink outline-none placeholder:text-ink-muted"
          />
        </label>
      </div>

      <section className="surface-card overflow-hidden rounded-xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-[13.5px]">
            <thead className="border-b border-line bg-[#fafbfc] text-[12px] font-semibold text-ink-muted">
              <tr>
                <th className="px-5 py-3">Fournisseur</th>
                <th className="px-4 py-3">Désignation</th>
                <th className="px-4 py-3">Chantier</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-right">Montant HT</th>
                <th className="px-4 py-3 text-right">Statut</th>
                <th className="w-12 px-3 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((exp) => (
                <tr key={exp.id} className="hover:bg-mist/40">
                  <td className="px-5 py-3.5 font-semibold text-ink">{exp.supplier}</td>
                  <td className="px-4 py-3.5">
                    <span className="block text-ink">{exp.title}</span>
                    <span className="text-[11px] text-ink-muted">{exp.category}</span>
                  </td>
                  <td className="px-4 py-3.5 text-ink-muted">{exp.projectName}</td>
                  <td className="px-4 py-3.5 text-ink-muted tabular">{formatDateFr(exp.date)}</td>
                  <td className="px-4 py-3.5 text-right font-mono font-bold text-ink tabular">
                    {formatMoney(exp.totalHtCents)}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <select
                      aria-label={`Statut de ${exp.title}`}
                      value={exp.status}
                      onChange={(e) => updateExpenseStatus(exp.id, e.target.value as ExpenseStatus)}
                      className="text-xs font-medium text-ink-muted outline-none"
                    >
                      <option value="À valider">À valider</option>
                      <option value="Validée">Validée</option>
                      <option value="Payée">Payée</option>
                      <option value="Non payée">Non payée</option>
                    </select>
                    <div className="mt-0.5">
                      <StatusTag label={exp.status} tone={statusToneFor(exp.status)} />
                    </div>
                  </td>
                  <td className="px-3 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => deleteExpense(exp.id)}
                      className="rounded p-1.5 text-ink-muted hover:bg-[#fcebeb] hover:text-[#b43636]"
                      aria-label="Supprimer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {modalOpen && (
        <ModalShell title="Créer une dépense" onClose={closeModal} maxWidth="max-w-lg">
          <div className="space-y-4">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-ink">Fournisseur</span>
              <input value={supplier} onChange={(e) => setSupplier(e.target.value)} placeholder="Ex. Point.P Lyon" className="h-10 w-full rounded-lg border border-line px-3 text-sm outline-none" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-ink">Désignation</span>
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex. Carrelage et colle" className="h-10 w-full rounded-lg border border-line px-3 text-sm outline-none" />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-ink">Catégorie</span>
                <select value={category} onChange={(e) => setCategory(e.target.value as Expense['category'])} className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm outline-none">
                  <option>Matériaux</option>
                  <option>Location</option>
                  <option>Sous-traitance</option>
                  <option>Outillage</option>
                  <option>Autre</option>
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-ink">Montant HT (€)</span>
                <input value={amountHt} onChange={(e) => setAmountHt(e.target.value)} inputMode="decimal" placeholder="1250.00" className="h-10 w-full rounded-lg border border-line px-3 font-mono text-sm outline-none" />
              </label>
            </div>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-ink">Chantier lié</span>
              <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm outline-none">
                {state.projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </label>
            <div className="flex justify-end gap-2 border-t border-line pt-4">
              <button type="button" onClick={closeModal} className="rounded-lg border border-line px-4 py-2 text-sm font-semibold text-ink-muted">Annuler</button>
              <button type="button" onClick={handleCreate} className="rounded-lg bg-sun px-4 py-2 text-sm font-bold text-ink hover:bg-sun-hover">Enregistrer</button>
            </div>
          </div>
        </ModalShell>
      )}
    </div>
  );
}
