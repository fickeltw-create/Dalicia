'use client';

import { useRef, useState } from 'react';
import {
  Briefcase,
  Check,
  Database,
  FilePlus2,
  Globe,
  HardHat,
  ImagePlus,
  LogIn,
  Pencil,
  Plus,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
  UsersRound,
} from 'lucide-react';
import { useDalicia } from '@/lib/dalicia-store';
import { fileToPersistentDataUrl, formatDateFr, formatMoney } from '@/lib/dalicia-format';
import type { Opportunity, QuoteLine, TeamMember, UserRole } from '@/lib/dalicia-types';
import { ConfirmDialog } from './confirm-dialog';
import { ImageWithFallback, ModalShell, StatusTag, statusToneFor } from './ui-primitives';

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

export function OpportunitiesView({
  onConvertToQuote,
}: {
  onConvertToQuote?: (op: Opportunity) => void;
}) {
  const { state, currentUser, moveOpportunity, addOpportunity, updateOpportunity, deleteOpportunity } = useDalicia();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Opportunity | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Opportunity | null>(null);

  const [title, setTitle] = useState('');
  const [clientName, setClientName] = useState('');
  const [valueEur, setValueEur] = useState('15000');
  const [expectedDate, setExpectedDate] = useState('2026-11-30');
  const [stage, setStage] = useState<Opportunity['stage']>('Nouveau');
  const [notes, setNotes] = useState('');

  const openCreate = () => {
    setEditing(null);
    setTitle('');
    setClientName('');
    setValueEur('15000');
    setExpectedDate('2026-11-30');
    setStage('Nouveau');
    setNotes('');
    setModalOpen(true);
  };

  const openEdit = (op: Opportunity) => {
    setEditing(op);
    setTitle(op.title);
    setClientName(op.clientName);
    setValueEur(String(Math.round(op.valueHtCents / 100)));
    setExpectedDate(op.expectedDate);
    setStage(op.stage);
    setNotes(op.notes ?? '');
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!title.trim()) return;
    const payload = {
      title: title.trim(),
      clientName: clientName.trim() || 'Nouveau prospect',
      stage,
      valueHtCents: Math.round((Number(valueEur) || 0) * 100),
      expectedDate,
      owner: editing?.owner ?? currentUser.name,
      notes: notes.trim() || undefined,
    };
    if (editing) {
      updateOpportunity(editing.id, payload);
    } else {
      addOpportunity(payload);
    }
    setModalOpen(false);
    setEditing(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[28px] font-extrabold tracking-[-0.03em] text-ink">Opportunités</h1>
          <p className="mt-0.5 text-sm text-ink-muted">
            Suivez vos prospects et transformez une opportunité en devis en un clic.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 items-center gap-1.5 self-start rounded-lg bg-sun px-4 text-xs font-bold text-ink hover:bg-sun-hover whitespace-nowrap"
        >
          <Plus className="h-4 w-4" /> Nouvelle opportunité
        </button>
      </div>

      <div className="grid gap-3 overflow-x-auto pb-2 md:grid-cols-3 xl:grid-cols-5">
        {STAGES.map((st) => {
          const items = state.opportunities.filter((o) => o.stage === st);
          const stageTotal = items.reduce((s, o) => s + o.valueHtCents, 0);
          return (
            <div key={st} className="rounded-xl bg-mist/70 p-3">
              <div className="mb-3 flex items-center justify-between px-1">
                <h2 className="text-xs font-bold text-ink">{st}</h2>
                <span className="font-mono text-[11px] font-semibold text-ink-muted tabular">
                  {formatMoney(stageTotal, false)}
                </span>
              </div>
              <div className="space-y-2.5">
                {items.map((op) => (
                  <div key={op.id} className="surface-card rounded-lg p-3">
                    <div className="flex items-start justify-between gap-1">
                      <p className="text-[13px] font-bold text-ink">{op.title}</p>
                      <div className="flex shrink-0 items-center">
                        <button
                          type="button"
                          onClick={() => openEdit(op)}
                          className="rounded p-1 text-ink-muted hover:bg-mist hover:text-ink"
                          aria-label="Modifier"
                        >
                          <Pencil className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(op)}
                          className="rounded p-1 text-ink-muted hover:bg-[#fcebeb] hover:text-[#b43636]"
                          aria-label="Supprimer"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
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
                    {onConvertToQuote && (
                      <button
                        type="button"
                        onClick={() => onConvertToQuote(op)}
                        className="mt-2 inline-flex h-7 w-full items-center justify-center gap-1 rounded border border-line bg-white text-[11px] font-semibold text-ink hover:bg-mist"
                      >
                        <FilePlus2 className="h-3 w-3" /> Convertir en devis
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {modalOpen && (
        <ModalShell
          title={editing ? 'Modifier l’opportunité' : 'Nouvelle opportunité'}
          onClose={() => setModalOpen(false)}
          maxWidth="max-w-md"
        >
          <div className="space-y-4">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-ink">Titre du projet</span>
              <input value={title} onChange={(e) => setTitle(e.target.value)} className="h-10 w-full rounded-lg border border-line px-3 text-sm outline-none" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-ink">Client / Prospect</span>
              <input value={clientName} onChange={(e) => setClientName(e.target.value)} className="h-10 w-full rounded-lg border border-line px-3 text-sm outline-none" />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-ink">Montant estimé HT (€)</span>
                <input type="number" value={valueEur} onChange={(e) => setValueEur(e.target.value)} className="h-10 w-full rounded-lg border border-line px-3 font-mono text-sm outline-none" />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-ink">Date prévue</span>
                <input type="date" value={expectedDate} onChange={(e) => setExpectedDate(e.target.value)} className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm outline-none" />
              </label>
            </div>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-ink">Étape</span>
              <select value={stage} onChange={(e) => setStage(e.target.value as Opportunity['stage'])} className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm outline-none">
                {STAGES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-ink">Notes</span>
              <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none" />
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-line px-4 py-2 text-xs font-semibold text-ink-muted">Annuler</button>
              <button type="button" onClick={handleSave} className="rounded-lg bg-sun px-4 py-2 text-xs font-bold text-ink hover:bg-sun-hover">Enregistrer</button>
            </div>
          </div>
        </ModalShell>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Supprimer « ${deleteTarget?.title ?? ''} » ?`}
        description="Cette opportunité sera retirée définitivement du pipeline."
        confirmLabel="Supprimer"
        onConfirm={() => {
          if (deleteTarget) deleteOpportunity(deleteTarget.id);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export function MessagesInboxView({ onOpenProject }: { onOpenProject: (id: string) => void }) {
  const { state, isBoss, currentUser, addMessage, notify } = useDalicia();
  const visibleProjects = isBoss
    ? state.projects
    : state.projects.filter((p) => p.memberIds.includes(currentUser.id) || p.managerId === currentUser.id);
  const [selectedProjectId, setSelectedProjectId] = useState(
    visibleProjects[0]?.id ?? state.projects[0]?.id ?? ''
  );
  const [draft, setDraft] = useState('');
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const messages = state.messages.filter((m) => m.projectId === selectedProjectId);

  const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedProjectId) return;
    try {
      const dataUrl = await fileToPersistentDataUrl(file, 960);
      addMessage(selectedProjectId, draft.trim() || `Photo : ${file.name}`, dataUrl, file.name);
      setDraft('');
      notify('Photo envoyée dans le fil');
    } catch {
      notify('Impossible d’envoyer la photo', 'warning');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-[28px] font-extrabold tracking-[-0.03em] text-ink">Messages</h1>
      <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
        <section className="surface-card divide-y divide-line overflow-hidden rounded-xl">
          {(visibleProjects.length > 0 ? visibleProjects : state.projects).map((p) => {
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
                    {m.attachmentUrl && (
                      <div className="mt-2 overflow-hidden rounded-lg border border-line">
                        <ImageWithFallback
                          src={m.attachmentUrl}
                          alt={m.attachmentName ?? 'Photo'}
                          className="h-40 w-full object-cover"
                        />
                      </div>
                    )}
                    <p className="mt-1 text-[10px] text-ink-muted">{m.timestamp}</p>
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="flex items-center gap-2 border-t border-line pt-3">
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handlePhoto}
            />
            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-line bg-white text-ink-muted hover:bg-mist hover:text-ink"
              aria-label="Joindre une photo"
            >
              <ImagePlus className="h-4 w-4" />
            </button>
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
  const { state, isBoss, currentUser, toggleTask, addTask, deleteTask } = useDalicia();
  const [title, setTitle] = useState('');
  const [projectId, setProjectId] = useState(state.projects[0]?.id ?? '');
  const [assigneeId, setAssigneeId] = useState(currentUser.id);

  const visibleTasks = isBoss
    ? state.tasks
    : state.tasks.filter(
        (t) =>
          t.assigneeId === currentUser.id ||
          state.projects.some(
            (p) => p.id === t.projectId && (p.memberIds.includes(currentUser.id) || p.managerId === currentUser.id)
          )
      );

  return (
    <div className="space-y-5">
      <h1 className="text-[28px] font-extrabold tracking-[-0.03em] text-ink">
        {isBoss ? 'Tâches' : 'Mes tâches'}
      </h1>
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
        {isBoss && (
          <select
            value={assigneeId}
            onChange={(e) => setAssigneeId(e.target.value)}
            className="h-10 rounded-lg border border-line bg-white px-3 text-sm outline-none"
          >
            {state.team.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        )}
        <button
          type="button"
          onClick={() => {
            if (!title.trim()) return;
            addTask({
              projectId,
              title: title.trim(),
              assigneeId: isBoss ? assigneeId : currentUser.id,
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
        {visibleTasks.map((task) => {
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
                  title={assignee.name}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white"
                >
                  {assignee.initials}
                </span>
              )}
              <button
                type="button"
                onClick={() => deleteTask(task.id)}
                className="rounded-lg p-1.5 text-ink-muted hover:bg-[#fcebeb] hover:text-[#b43636]"
                aria-label="Supprimer tâche"
              >
                <Trash2 className="h-4 w-4" />
              </button>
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

const TEAM_COLORS = ['#2779bd', '#159a6c', '#e5a319', '#6b5ce7', '#c9342b', '#0f766e'];

export function SettingsView({
  isBillingOnly = false,
  onSwitchAccount,
}: {
  isBillingOnly?: boolean;
  onSwitchAccount?: (member: TeamMember) => void;
}) {
  const {
    state,
    currentUser,
    isBoss,
    updateCompany,
    resetDemoData,
    addTeamMember,
    updateTeamMember,
    deleteTeamMember,
    switchUser,
  } = useDalicia();
  const [form, setForm] = useState(state.company);
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
  const [deleteMemberTarget, setDeleteMemberTarget] = useState<TeamMember | null>(null);

  const [mName, setMName] = useState('');
  const [mRole, setMRole] = useState('Ouvrier polyvalent');
  const [mAccountRole, setMAccountRole] = useState<UserRole>('worker');
  const [mEmail, setMEmail] = useState('');
  const [mPhone, setMPhone] = useState('');
  const [mPin, setMPin] = useState('0000');
  const [mRate, setMRate] = useState('42');
  const [mColor, setMColor] = useState(TEAM_COLORS[0]);

  const openAddMember = () => {
    setEditingMember(null);
    setMName('');
    setMRole('Ouvrier qualifié');
    setMAccountRole('worker');
    setMEmail('');
    setMPhone('');
    setMPin('5555');
    setMRate('42');
    setMColor(TEAM_COLORS[state.team.length % TEAM_COLORS.length]);
    setMemberModalOpen(true);
  };

  const openEditMember = (m: TeamMember) => {
    setEditingMember(m);
    setMName(m.name);
    setMRole(m.role);
    setMAccountRole(m.accountRole);
    setMEmail(m.email);
    setMPhone(m.phone ?? '');
    setMPin(m.pin ?? '');
    setMRate(String(Math.round(m.hourlyRateCents / 100)));
    setMColor(m.color);
    setMemberModalOpen(true);
  };

  const handleSaveMember = () => {
    if (!mName.trim()) return;
    const payload = {
      name: mName.trim(),
      role: mRole.trim() || 'Ouvrier',
      accountRole: mAccountRole,
      email: mEmail.trim() || `${mName.trim().toLowerCase().replace(/\s+/g, '.')}@durand-renovation.fr`,
      phone: mPhone.trim() || undefined,
      pin: mPin.trim() || undefined,
      hourlyRateCents: Math.round((Number(mRate) || 40) * 100),
      color: mColor,
      weeklyCapacityHours: 35,
    };
    if (editingMember) {
      updateTeamMember(editingMember.id, payload);
    } else {
      addTeamMember(payload);
    }
    setMemberModalOpen(false);
    setEditingMember(null);
  };

  return (
    <div className="max-w-4xl space-y-6">
      <h1 className="text-[28px] font-bold tracking-[-0.035em] text-ink sm:text-[30px]">
        {isBillingOnly ? 'Paramètres de facturation' : 'Paramètres'}
      </h1>

      <section className="surface-card space-y-4 rounded-2xl p-5 sm:p-6">
        <h2 className="text-base font-bold tracking-[-0.015em] text-ink">Informations entreprise</h2>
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
        {isBoss && (
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => updateCompany(form)}
              className="rounded-lg bg-sun px-5 py-2 text-sm font-bold text-ink hover:bg-sun-hover"
            >
              Enregistrer les paramètres
            </button>
          </div>
        )}
      </section>

      {!isBillingOnly && (
        <section className="surface-card space-y-4 rounded-xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <UsersRound className="h-5 w-5 text-ink" />
              <div>
                <h2 className="text-base font-bold text-ink">Équipe & Comptes ouvriers</h2>
                <p className="text-xs text-ink-muted">
                  Créez un compte par ouvrier pour qu’il puisse pointer ses heures et suivre ses chantiers.
                </p>
              </div>
            </div>
            {isBoss && (
              <button
                type="button"
                onClick={openAddMember}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-sun px-3.5 text-xs font-bold text-ink hover:bg-sun-hover"
              >
                <Plus className="h-3.5 w-3.5" /> Créer un compte
              </button>
            )}
          </div>

          <div className="divide-y divide-line">
            {state.team.map((member) => {
              const active = member.id === currentUser.id;
              return (
                <div key={member.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      style={{ backgroundColor: member.color }}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
                    >
                      {member.initials}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-ink">{member.name}</span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10.5px] font-bold ${
                            member.accountRole === 'boss'
                              ? 'bg-[#fef7d8] text-[#8a6500]'
                              : 'bg-[#e6f3fc] text-[#1f629a]'
                          }`}
                        >
                          {member.accountRole === 'boss' ? (
                            <Briefcase className="h-3 w-3" />
                          ) : (
                            <HardHat className="h-3 w-3" />
                          )}
                          {member.accountRole === 'boss' ? 'Gérant' : 'Ouvrier'}
                        </span>
                      </div>
                      <p className="truncate text-xs text-ink-muted">
                        {member.role} · {member.email}
                        {member.pin ? ` · PIN ${member.pin}` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {!active ? (
                      <button
                        type="button"
                        onClick={() => {
                          switchUser(member.id);
                          onSwitchAccount?.(member);
                        }}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-line bg-white px-2.5 text-xs font-semibold text-ink hover:bg-mist"
                      >
                        <LogIn className="h-3.5 w-3.5" /> Tester ce compte
                      </button>
                    ) : (
                      <span className="rounded-lg bg-ink px-2.5 py-1 text-[11px] font-bold text-[#f5c533]">
                        Connecté
                      </span>
                    )}
                    {isBoss && (
                      <>
                        <button
                          type="button"
                          onClick={() => openEditMember(member)}
                          className="rounded-lg p-1.5 text-ink-muted hover:bg-mist hover:text-ink"
                          aria-label="Modifier compte"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        {!active && (
                          <button
                            type="button"
                            onClick={() => setDeleteMemberTarget(member)}
                            className="rounded-lg p-1.5 text-ink-muted hover:bg-[#fcebeb] hover:text-[#b43636]"
                            aria-label="Supprimer compte"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {isBoss && (
        <section className="surface-card rounded-xl p-6">
          <div className="flex items-start gap-3">
            <Database className="mt-0.5 h-5 w-5 text-[#2779bd]" />
            <div className="flex-1">
              <h2 className="text-sm font-bold text-ink">Stockage & migration base de données</h2>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                Vos modifications sont sauvegardées localement dans le navigateur. La structure de données est prête pour migrer vers Neon Postgres à l’étape suivante.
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
      )}

      {memberModalOpen && (
        <ModalShell
          title={editingMember ? 'Modifier le compte' : 'Nouveau compte collaborateur'}
          onClose={() => setMemberModalOpen(false)}
          maxWidth="max-w-md"
        >
          <div className="space-y-4">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-ink">Nom complet</span>
              <input value={mName} onChange={(e) => setMName(e.target.value)} placeholder="Ex. Nicolas Fabre" className="h-10 w-full rounded-lg border border-line px-3 text-sm outline-none" />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-ink">Rôle d’accès</span>
                <select value={mAccountRole} onChange={(e) => setMAccountRole(e.target.value as UserRole)} className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm outline-none">
                  <option value="worker">Ouvrier (Pointage & Chantiers)</option>
                  <option value="boss">Gérant (Accès complet)</option>
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-ink">Métier / Poste</span>
                <input value={mRole} onChange={(e) => setMRole(e.target.value)} className="h-10 w-full rounded-lg border border-line px-3 text-sm outline-none" />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-ink">E-mail</span>
                <input type="email" value={mEmail} onChange={(e) => setMEmail(e.target.value)} className="h-10 w-full rounded-lg border border-line px-3 text-sm outline-none" />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-ink">Téléphone</span>
                <input type="tel" value={mPhone} onChange={(e) => setMPhone(e.target.value)} className="h-10 w-full rounded-lg border border-line px-3 text-sm outline-none" />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-ink">Code PIN (optionnel)</span>
                <input maxLength={6} value={mPin} onChange={(e) => setMPin(e.target.value)} className="h-10 w-full rounded-lg border border-line px-3 font-mono text-sm outline-none" />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-ink">Taux horaire (€ HT)</span>
                <input type="number" value={mRate} onChange={(e) => setMRate(e.target.value)} className="h-10 w-full rounded-lg border border-line px-3 font-mono text-sm outline-none" />
              </label>
            </div>
            <div>
              <span className="mb-1.5 block text-xs font-semibold text-ink">Couleur avatar</span>
              <div className="flex gap-2">
                {TEAM_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setMColor(c)}
                    style={{ backgroundColor: c }}
                    className={`h-7 w-7 rounded-full border-2 ${mColor === c ? 'border-ink scale-110' : 'border-transparent'}`}
                  />
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setMemberModalOpen(false)} className="rounded-lg border border-line px-4 py-2 text-xs font-semibold text-ink-muted">Annuler</button>
              <button type="button" onClick={handleSaveMember} className="rounded-lg bg-sun px-4 py-2 text-xs font-bold text-ink hover:bg-sun-hover">Enregistrer</button>
            </div>
          </div>
        </ModalShell>
      )}

      <ConfirmDialog
        open={Boolean(deleteMemberTarget)}
        title={`Supprimer le compte ${deleteMemberTarget?.name ?? ''} ?`}
        description="Ce collaborateur ne pourra plus se connecter à l’espace équipe."
        confirmLabel="Supprimer"
        onConfirm={() => {
          if (deleteMemberTarget) deleteTeamMember(deleteMemberTarget.id);
        }}
        onCancel={() => setDeleteMemberTarget(null)}
      />
    </div>
  );
}
