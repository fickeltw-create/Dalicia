'use client';

import { useState } from 'react';
import {
  Check,
  Database,
  Globe,
  Plus,
  RotateCcw,
  Send,
  Sparkles,
} from 'lucide-react';
import { useDalicia } from '@/lib/dalicia-store';
import { formatDateFr, formatMoney } from '@/lib/dalicia-format';
import type { Opportunity, QuoteLine } from '@/lib/dalicia-types';
import { StatusTag, statusToneFor } from './ui-primitives';

const QUOTE_TEMPLATES: Array<{ name: string; desc: string; lines: QuoteLine[] }> = [
  {
    name: 'Salle de bain complète (6–8 m²)',
    desc: 'Dépose, étanchéité, douche à l’italienne, carrelage 60×60 et faïence.',
    lines: [
      { id: 'tpl-1', description: 'Dépose anciens sanitaires et évacuation', quantity: 1, unit: 'forfait', unitPriceCents: 145000, vatRate: 10 },
      { id: 'tpl-2', description: 'Plomberie et receveur extraplat', quantity: 1, unit: 'forfait', unitPriceCents: 380000, vatRate: 10 },
      { id: 'tpl-3', description: 'Carrelage grès cérame 60×60 posé', quantity: 8, unit: 'm²', unitPriceCents: 8600, vatRate: 10 },
      { id: 'tpl-4', description: 'Faïence murale 30×60 posée', quantity: 22, unit: 'm²', unitPriceCents: 7900, vatRate: 10 },
    ],
  },
  {
    name: 'Rénovation appartement T3/T4',
    desc: 'Démolition, plâtrerie BA13, isolation acoustique, sols parquet et peinture.',
    lines: [
      { id: 'tpl-5', description: 'Démolition et préparation chantier', quantity: 1, unit: 'forfait', unitPriceCents: 250000, vatRate: 10 },
      { id: 'tpl-6', description: 'Cloisons placo BA13 sur ossature 72/48', quantity: 65, unit: 'm²', unitPriceCents: 6400, vatRate: 10 },
      { id: 'tpl-7', description: 'Parquet chêne contrecollé posé', quantity: 75, unit: 'm²', unitPriceCents: 9200, vatRate: 10 },
      { id: 'tpl-8', description: 'Peinture murs et plafonds, 2 couches', quantity: 180, unit: 'm²', unitPriceCents: 3800, vatRate: 10 },
    ],
  },
  {
    name: 'Peinture intérieure maison',
    desc: 'Protection, préparation enduit et 2 couches acrylique velours.',
    lines: [
      { id: 'tpl-9', description: 'Protection sols et menuiseries', quantity: 1, unit: 'forfait', unitPriceCents: 65000, vatRate: 10 },
      { id: 'tpl-10', description: 'Peinture murs et plafonds, 2 couches', quantity: 160, unit: 'm²', unitPriceCents: 3800, vatRate: 10 },
    ],
  },
];

export function QuoteTemplatesView({
  onUseTemplate,
}: {
  onUseTemplate: (title: string, lines: QuoteLine[]) => void;
}) {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[28px] font-extrabold tracking-[-0.03em] text-ink">Modèles de devis express</h1>
        <p className="mt-0.5 text-sm text-ink-muted">
          Démarrez plus vite vos chiffrages avec des trames métier prêtes à personnaliser.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {QUOTE_TEMPLATES.map((tpl) => {
          const totalHt = tpl.lines.reduce((s, l) => s + Math.round(l.quantity * l.unitPriceCents), 0);
          return (
            <div key={tpl.name} className="surface-card flex flex-col justify-between rounded-xl p-5">
              <div>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#f2efff] text-[#5b47c7]">
                  <Sparkles className="h-4 w-4" />
                </span>
                <h2 className="mt-3 text-[16px] font-bold text-ink">{tpl.name}</h2>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">{tpl.desc}</p>
                <p className="mt-4 font-mono text-lg font-extrabold text-ink tabular">
                  {formatMoney(totalHt)} <span className="text-xs font-medium text-ink-muted">HT estimé</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => onUseTemplate(tpl.name, tpl.lines)}
                className="mt-5 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-sun text-xs font-bold text-ink hover:bg-sun-hover"
              >
                <Plus className="h-3.5 w-3.5" /> Utiliser ce modèle
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const STAGES: Opportunity['stage'][] = ['Nouveau', 'Visite planifiée', 'Devis envoyé', 'Négociation', 'Gagné'];

export function OpportunitiesView() {
  const { state, moveOpportunity, addOpportunity } = useDalicia();
  const [title, setTitle] = useState('');

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <h1 className="text-[28px] font-extrabold tracking-[-0.03em] text-ink">Opportunités</h1>
        <div className="flex gap-2">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Nouvelle opportunité..."
            className="h-10 rounded-lg border border-line bg-white px-3 text-sm outline-none"
          />
          <button
            type="button"
            onClick={() => {
              if (!title.trim()) return;
              addOpportunity({
                title: title.trim(),
                clientName: 'Nouveau prospect',
                stage: 'Nouveau',
                valueHtCents: 1500000,
                expectedDate: '2026-11-30',
                owner: 'Julien D.',
              });
              setTitle('');
            }}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-sun px-4 text-xs font-bold text-ink hover:bg-sun-hover whitespace-nowrap"
          >
            <Plus className="h-4 w-4" /> Ajouter
          </button>
        </div>
      </div>

      <div className="grid gap-3 overflow-x-auto pb-2 md:grid-cols-3 xl:grid-cols-5">
        {STAGES.map((stage) => {
          const items = state.opportunities.filter((o) => o.stage === stage);
          const stageTotal = items.reduce((s, o) => s + o.valueHtCents, 0);
          return (
            <div key={stage} className="rounded-xl bg-mist/70 p-3">
              <div className="mb-3 flex items-center justify-between px-1">
                <h2 className="text-xs font-bold text-ink">{stage}</h2>
                <span className="font-mono text-[11px] font-semibold text-ink-muted tabular">
                  {formatMoney(stageTotal, false)}
                </span>
              </div>
              <div className="space-y-2.5">
                {items.map((op) => (
                  <div key={op.id} className="surface-card rounded-lg p-3">
                    <p className="text-[13px] font-bold text-ink">{op.title}</p>
                    <p className="mt-0.5 text-xs text-ink-muted">{op.clientName}</p>
                    <p className="mt-2 font-mono text-xs font-bold text-ink tabular">
                      {formatMoney(op.valueHtCents, false)} HT
                    </p>
                    <select
                      aria-label="Déplacer étape"
                      value={op.stage}
                      onChange={(e) => moveOpportunity(op.id, e.target.value as Opportunity['stage'])}
                      className="mt-2 h-7 w-full rounded border border-line bg-[#fafbfc] px-1.5 text-[11px] text-ink outline-none"
                    >
                      {STAGES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function MessagesInboxView({ onOpenProject }: { onOpenProject: (id: string) => void }) {
  const { state, addMessage } = useDalicia();
  const [selectedProjectId, setSelectedProjectId] = useState(state.projects[0]?.id ?? '');
  const [draft, setDraft] = useState('');

  const messages = state.messages.filter((m) => m.projectId === selectedProjectId);

  return (
    <div className="space-y-5">
      <h1 className="text-[28px] font-extrabold tracking-[-0.03em] text-ink">Messages</h1>
      <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
        <section className="surface-card divide-y divide-line overflow-hidden rounded-xl">
          {state.projects.slice(0, 5).map((p) => {
            const count = state.messages.filter((m) => m.projectId === p.id).length;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedProjectId(p.id)}
                className={`flex w-full items-center justify-between gap-2 px-4 py-3 text-left transition ${
                  selectedProjectId === p.id ? 'bg-mist font-bold' : 'hover:bg-mist/40'
                }`}
              >
                <div className="min-w-0">
                  <p className="truncate text-[13.5px] text-ink">{p.name}</p>
                  <p className="truncate text-[11px] text-ink-muted">{p.clientName}</p>
                </div>
                {count > 0 && (
                  <span className="font-mono text-xs text-ink-muted tabular">{count}</span>
                )}
              </button>
            );
          })}
        </section>

        <section className="surface-card flex min-h-[420px] flex-col rounded-xl p-5">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <h2 className="text-[15px] font-bold text-ink">
              {state.projects.find((p) => p.id === selectedProjectId)?.name}
            </h2>
            <button
              type="button"
              onClick={() => onOpenProject(selectedProjectId)}
              className="text-xs font-semibold text-[#2779bd] hover:underline"
            >
              Ouvrir le chantier
            </button>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto py-4">
            {messages.length === 0 ? (
              <p className="py-12 text-center text-sm text-ink-muted">Aucun message sur ce chantier.</p>
            ) : (
              messages.map((m) => (
                <div key={m.id} className={`flex ${m.isSelf ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[78%] rounded-xl px-3.5 py-2.5 text-[13px] ${m.isSelf ? 'bg-[#e8edf2]' : 'border border-line bg-[#fafbfc]'}`}>
                    <p className="text-[11px] font-bold text-ink-muted">{m.author}</p>
                    <p className="mt-0.5 text-ink">{m.text}</p>
                    <p className="mt-1 text-[10px] text-ink-muted">{m.timestamp}</p>
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="flex gap-2 border-t border-line pt-3">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && draft.trim()) {
                  addMessage(selectedProjectId, draft.trim());
                  setDraft('');
                }
              }}
              placeholder="Écrire un message..."
              className="h-10 flex-1 rounded-lg border border-line px-3 text-sm outline-none"
            />
            <button
              type="button"
              onClick={() => {
                if (!draft.trim()) return;
                addMessage(selectedProjectId, draft.trim());
                setDraft('');
              }}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-ink px-4 text-xs font-semibold text-white hover:bg-ink-hover"
            >
              <Send className="h-3.5 w-3.5" /> Envoyer
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

export function TasksGlobalView({ onOpenProject }: { onOpenProject: (id: string) => void }) {
  const { state, toggleTask, addTask } = useDalicia();
  const [title, setTitle] = useState('');
  const [projectId, setProjectId] = useState(state.projects[0]?.id ?? '');

  return (
    <div className="space-y-5">
      <h1 className="text-[28px] font-extrabold tracking-[-0.03em] text-ink">Tâches</h1>
      <div className="flex flex-wrap gap-2">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ajouter une tâche..."
          className="h-10 min-w-[220px] flex-1 rounded-lg border border-line bg-white px-3 text-sm outline-none"
        />
        <select
          value={projectId}
          onChange={(e) => setProjectId(e.target.value)}
          className="h-10 rounded-lg border border-line bg-white px-3 text-sm outline-none"
        >
          {state.projects.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => {
            if (!title.trim()) return;
            addTask({
              projectId,
              title: title.trim(),
              assigneeId: 'tm-kb',
              dayOffset: 8,
              dueDate: '2026-10-02',
              done: false,
              priority: 'Normale',
            });
            setTitle('');
          }}
          className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-sun px-4 text-xs font-bold text-ink hover:bg-sun-hover"
        >
          <Plus className="h-4 w-4" /> Ajouter
        </button>
      </div>

      <section className="surface-card divide-y divide-line overflow-hidden rounded-xl">
        {state.tasks.map((task) => {
          const project = state.projects.find((p) => p.id === task.projectId);
          const assignee = state.team.find((t) => t.id === task.assigneeId);
          return (
            <div key={task.id} className="flex items-center gap-3 px-5 py-3.5 hover:bg-mist/40">
              <button
                type="button"
                onClick={() => toggleTask(task.id)}
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                  task.done ? 'border-[#159a6c] bg-[#159a6c] text-white' : 'border-[#c5d0db]'
                }`}
              >
                {task.done && <Check className="h-3 w-3" />}
              </button>
              <div className="min-w-0 flex-1">
                <p className={`text-sm font-semibold ${task.done ? 'text-ink-muted line-through' : 'text-ink'}`}>
                  {task.title}
                </p>
                {project && (
                  <button
                    type="button"
                    onClick={() => onOpenProject(project.id)}
                    className="text-xs text-ink-muted hover:text-ink hover:underline"
                  >
                    {project.name} · Éch. {formatDateFr(task.dueDate)}
                  </button>
                )}
              </div>
              <StatusTag label={task.priority} tone={task.priority === 'Haute' ? 'rose' : 'slate'} />
              {assignee && (
                <span
                  style={{ backgroundColor: assignee.color }}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white"
                >
                  {assignee.initials}
                </span>
              )}
            </div>
          );
        })}
      </section>
    </div>
  );
}

export function GlobalProfitabilityView({ onOpenProject }: { onOpenProject: (id: string) => void }) {
  const { state } = useDalicia();
  const rows = state.projects.map((p) => {
    const expHt = state.expenses.filter((e) => e.projectId === p.id).reduce((s, e) => s + e.totalHtCents, 0);
    const totalCost = expHt + p.laborCostCents + p.subcontractCostCents + p.otherCostCents;
    const margin = p.budgetHtCents - totalCost;
    const pct = p.budgetHtCents > 0 ? (margin / p.budgetHtCents) * 100 : 0;
    return { project: p, totalCost, margin, pct };
  });

  return (
    <div className="space-y-5">
      <h1 className="text-[28px] font-extrabold tracking-[-0.03em] text-ink">Rentabilité générale</h1>
      <section className="surface-card overflow-hidden rounded-xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-[13.5px]">
            <thead className="border-b border-line bg-[#fafbfc] text-[12px] font-semibold text-ink-muted">
              <tr>
                <th className="px-5 py-3">Chantier</th>
                <th className="px-4 py-3 text-right">Budget HT</th>
                <th className="px-4 py-3 text-right">Dépenses HT</th>
                <th className="px-4 py-3 text-right">Marge HT</th>
                <th className="px-5 py-3 text-right">Taux</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map(({ project, totalCost, margin, pct }) => (
                <tr key={project.id} onClick={() => onOpenProject(project.id)} className="cursor-pointer hover:bg-mist/50">
                  <td className="px-5 py-3.5 font-bold text-ink">{project.name}</td>
                  <td className="px-4 py-3.5 text-right font-mono tabular">{formatMoney(project.budgetHtCents)}</td>
                  <td className="px-4 py-3.5 text-right font-mono text-[#c9720e] tabular">{formatMoney(totalCost)}</td>
                  <td className="px-4 py-3.5 text-right font-mono font-bold text-[#117a55] tabular">{formatMoney(margin)}</td>
                  <td className="px-5 py-3.5 text-right">
                    <StatusTag label={`${pct.toFixed(1).replace('.', ',')} %`} tone={pct >= 20 ? 'emerald' : pct >= 10 ? 'amber' : 'rose'} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export function GlobalProgressBillingsView({
  onOpenProject,
}: {
  onOpenProject: (id: string, tab: 'avancements' | 'pv') => void;
}) {
  const { state } = useDalicia();
  return (
    <div className="space-y-5">
      <h1 className="text-[28px] font-extrabold tracking-[-0.03em] text-ink">États d’avancement</h1>
      <section className="surface-card overflow-hidden rounded-xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-[13.5px]">
            <thead className="border-b border-line bg-[#fafbfc] text-[12px] font-semibold text-ink-muted">
              <tr>
                <th className="px-5 py-3">Numéro</th>
                <th className="px-4 py-3">Chantier</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-right">Total HT</th>
                <th className="px-5 py-3 text-right">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {state.progressBillings.map((pb) => {
                const project = state.projects.find((p) => p.id === pb.projectId);
                return (
                  <tr
                    key={pb.id}
                    onClick={() => project && onOpenProject(project.id, 'avancements')}
                    className="cursor-pointer hover:bg-mist/50"
                  >
                    <td className="px-5 py-3.5 font-mono font-bold text-ink">{pb.number}</td>
                    <td className="px-4 py-3.5 font-semibold text-ink">{project?.name ?? 'Chantier'}</td>
                    <td className="px-4 py-3.5 text-ink-muted tabular">{formatDateFr(pb.date)}</td>
                    <td className="px-4 py-3.5 text-right font-mono font-bold tabular">{formatMoney(pb.totalHtCents)}</td>
                    <td className="px-5 py-3.5 text-right">
                      <StatusTag label={pb.status} tone={statusToneFor(pb.status)} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export function GlobalClosureReportsView({
  onOpenProject,
}: {
  onOpenProject: (id: string, tab: 'avancements' | 'pv') => void;
}) {
  const { state } = useDalicia();
  return (
    <div className="space-y-5">
      <h1 className="text-[28px] font-extrabold tracking-[-0.03em] text-ink">PV de réception</h1>
      <section className="surface-card overflow-hidden rounded-xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-[13.5px]">
            <thead className="border-b border-line bg-[#fafbfc] text-[12px] font-semibold text-ink-muted">
              <tr>
                <th className="px-5 py-3">Numéro</th>
                <th className="px-4 py-3">Chantier</th>
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3 text-right">Montant TTC</th>
                <th className="px-5 py-3 text-right">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {state.closureReports.map((pv) => {
                const project = state.projects.find((p) => p.id === pv.projectId);
                return (
                  <tr
                    key={pv.id}
                    onClick={() => project && onOpenProject(project.id, 'pv')}
                    className="cursor-pointer hover:bg-mist/50"
                  >
                    <td className="px-5 py-3.5 font-mono font-bold text-ink">{pv.number}</td>
                    <td className="px-4 py-3.5 font-semibold text-ink">{project?.name ?? 'Chantier'}</td>
                    <td className="px-4 py-3.5 text-ink-muted">{pv.clientName}</td>
                    <td className="px-4 py-3.5 text-right font-mono font-bold tabular">{formatMoney(pv.amountTtcCents)}</td>
                    <td className="px-5 py-3.5 text-right">
                      <StatusTag label={pv.status} tone={statusToneFor(pv.status)} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export function VisibilityView() {
  const { state } = useDalicia();
  return (
    <div className="space-y-5">
      <h1 className="text-[28px] font-extrabold tracking-[-0.03em] text-ink">Visibilité en ligne</h1>
      <div className="surface-card max-w-2xl rounded-xl p-6">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-ink text-[#f5c533]">
            <Globe className="h-6 w-6" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-ink">{state.company.name}</h2>
            <p className="text-sm text-ink-muted">{state.company.address}</p>
            <p className="mt-3 text-xs text-ink-muted">
              Votre vitrine professionnelle présente vos spécialités (Rénovation intérieure, Salle de bain, Plâtrerie, Carrelage, Peinture) et vos {state.projects.length} réalisations récentes.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SettingsView({ isBillingOnly = false }: { isBillingOnly?: boolean }) {
  const { state, updateCompany, resetDemoData } = useDalicia();
  const [form, setForm] = useState(state.company);

  return (
    <div className="space-y-5 max-w-2xl">
      <h1 className="text-[28px] font-extrabold tracking-[-0.03em] text-ink">
        {isBillingOnly ? 'Paramètres de facturation' : 'Paramètres'}
      </h1>

      <section className="surface-card space-y-4 rounded-xl p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-ink">Raison sociale</span>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="h-10 w-full rounded-lg border border-line px-3 text-sm outline-none" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-ink">SIRET</span>
            <input value={form.siret} onChange={(e) => setForm({ ...form, siret: e.target.value })} className="h-10 w-full rounded-lg border border-line px-3 font-mono text-sm outline-none" />
          </label>
        </div>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-ink">Adresse</span>
          <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="h-10 w-full rounded-lg border border-line px-3 text-sm outline-none" />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-ink">E-mail</span>
            <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="h-10 w-full rounded-lg border border-line px-3 text-sm outline-none" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-ink">TVA par défaut (%)</span>
            <input type="number" value={form.defaultVatRate} onChange={(e) => setForm({ ...form, defaultVatRate: Number(e.target.value) || 10 })} className="h-10 w-full rounded-lg border border-line px-3 font-mono text-sm outline-none" />
          </label>
        </div>
        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={() => updateCompany(form)}
            className="rounded-lg bg-sun px-5 py-2 text-sm font-bold text-ink hover:bg-sun-hover"
          >
            Enregistrer les paramètres
          </button>
        </div>
      </section>

      <section className="surface-card rounded-xl p-6">
        <div className="flex items-start gap-3">
          <Database className="mt-0.5 h-5 w-5 text-[#2779bd]" />
          <div className="flex-1">
            <h2 className="text-sm font-bold text-ink">Stockage & migration base de données</h2>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              Vos modifications sont actuellement sauvegardées localement dans le navigateur. La structure de données est déjà normalisée pour basculer vers Neon Postgres à l’étape suivante.
            </p>
            <button
              type="button"
              onClick={resetDemoData}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3.5 py-2 text-xs font-semibold text-ink hover:bg-mist"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Réinitialiser les données de démo
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
