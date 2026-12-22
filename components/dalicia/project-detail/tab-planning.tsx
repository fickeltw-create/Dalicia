'use client';

import { useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Diamond, Plus, Trash2 } from 'lucide-react';
import type { Project, ProjectPhase } from '@/lib/dalicia-types';
import { useDalicia } from '@/lib/dalicia-store';
import { ConfirmDialog } from '../confirm-dialog';
import { ModalShell } from '../ui-primitives';

const DAYS = Array.from({ length: 42 }, (_, i) => {
  const date = new Date('2026-08-17T12:00:00');
  date.setDate(date.getDate() + i);
  const letters = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
  return {
    index: i,
    dayNum: date.getDate(),
    letter: letters[date.getDay()],
    isWeekend: date.getDay() === 0 || date.getDay() === 6,
    isToday: i === 9, // 26 août
  };
});

const PHASE_COLORS = ['#159a6c', '#2779bd', '#6b5ce7', '#e5b522', '#dc4a4a'];

export function TabPlanning({ project }: { project: Project }) {
  const { state, shiftPhase, toggleTask, addPhase, updatePhase, deletePhase } = useDalicia();
  const [phaseModalOpen, setPhaseModalOpen] = useState(false);
  const [editingPhase, setEditingPhase] = useState<ProjectPhase | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProjectPhase | null>(null);

  const [phaseName, setPhaseName] = useState('');
  const [phaseColor, setPhaseColor] = useState('#2779bd');
  const [phaseAssignee, setPhaseAssignee] = useState('');
  const [phaseStartDay, setPhaseStartDay] = useState('10');
  const [phaseDuration, setPhaseDuration] = useState('7');

  const phases = state.phases.filter((ph) => ph.projectId === project.id);
  const tasks = state.tasks.filter((tk) => tk.projectId === project.id);
  const members = project.memberIds
    .map((id) => state.team.find((t) => t.id === id))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));

  const openCreate = () => {
    setEditingPhase(null);
    setPhaseName('');
    setPhaseColor('#2779bd');
    setPhaseAssignee(members[0]?.id ?? state.team[0]?.id ?? 'tm-kb');
    setPhaseStartDay('10');
    setPhaseDuration('7');
    setPhaseModalOpen(true);
  };

  const openEdit = (ph: ProjectPhase) => {
    setEditingPhase(ph);
    setPhaseName(ph.name);
    setPhaseColor(ph.color);
    setPhaseAssignee(ph.assigneeId);
    setPhaseStartDay(String(ph.startDay));
    setPhaseDuration(String(ph.durationDays));
    setPhaseModalOpen(true);
  };

  const handleSavePhase = () => {
    if (!phaseName.trim()) return;
    const startDay = Math.max(0, Math.min(40, Number(phaseStartDay) || 0));
    const durationDays = Math.max(1, Math.min(42 - startDay, Number(phaseDuration) || 1));
    if (editingPhase) {
      updatePhase(editingPhase.id, {
        name: phaseName.trim(),
        color: phaseColor,
        assigneeId: phaseAssignee,
        startDay,
        durationDays,
      });
    } else {
      addPhase({
        projectId: project.id,
        name: phaseName.trim(),
        startDay,
        durationDays,
        color: phaseColor,
        assigneeId: phaseAssignee || members[0]?.id || 'tm-kb',
      });
    }
    setPhaseModalOpen(false);
    setEditingPhase(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-ink-muted">
          Utilisez les flèches pour décaler une phase ou cliquez sur sa barre pour la modifier / supprimer.
        </p>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-sun px-3.5 text-xs font-bold text-ink hover:bg-sun-hover"
        >
          <Plus className="h-3.5 w-3.5" /> Ajouter une phase
        </button>
      </div>

      <section className="surface-card overflow-hidden rounded-xl">
        <div className="overflow-x-auto">
          <div className="min-w-[1120px]">
            {/* Month Header */}
            <div className="grid grid-cols-[200px_1fr] border-b border-line bg-[#fafbfc]">
              <div className="border-r border-line px-4 py-2 text-xs font-semibold text-ink-muted" />
              <div className="grid grid-cols-[15fr_27fr] text-center text-xs font-semibold text-ink-muted">
                <div className="border-r border-line py-1.5">août 2026</div>
                <div className="py-1.5">septembre 2026</div>
              </div>
            </div>

            {/* Day Numbers */}
            <div className="grid grid-cols-[200px_1fr] border-b border-line bg-[#fafbfc]">
              <div className="border-r border-line" />
              <div className="grid grid-cols-[repeat(42,minmax(0,1fr))]">
                {DAYS.map((d) => (
                  <div
                    key={d.index}
                    className={`flex flex-col items-center py-1 text-[10px] tabular ${
                      d.isWeekend ? 'bg-mist/70 text-ink-muted/70' : 'text-ink-muted'
                    }`}
                  >
                    <span>{d.letter}</span>
                    <span
                      className={`mt-0.5 flex h-4 w-4 items-center justify-center rounded-full font-semibold ${
                        d.isToday ? 'bg-[#e0483d] text-white' : ''
                      }`}
                    >
                      {d.dayNum}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Phases row */}
            <div className="relative grid grid-cols-[200px_1fr] border-b border-line">
              <div className="flex items-center border-r border-line px-4 py-4 text-[13px] font-semibold text-ink">
                Phases de chantier
              </div>
              <div className="relative min-h-[116px]">
                <div className="pointer-events-none absolute inset-0 grid grid-cols-[repeat(42,minmax(0,1fr))]">
                  {DAYS.map((d) => (
                    <div
                      key={d.index}
                      className={`border-r border-line/40 ${d.isWeekend ? 'bg-mist/50' : ''}`}
                    />
                  ))}
                </div>
                <div
                  className="pointer-events-none absolute bottom-0 top-0 z-10 w-[2px] bg-[#e0483d]/70"
                  style={{ left: `${(9.5 / 42) * 100}%` }}
                />

                <div className="relative z-10 space-y-2 py-3">
                  {phases.map((ph) => {
                    const leftPct = (ph.startDay / 42) * 100;
                    const widthPct = (ph.durationDays / 42) * 100;
                    return (
                      <div key={ph.id} className="relative h-8">
                        <div
                          className="group absolute flex h-8 items-center gap-1.5 rounded-md bg-ink px-2 text-xs font-semibold text-white shadow-sm transition-all"
                          style={{ left: `${leftPct}%`, width: `${widthPct}%`, minWidth: '140px' }}
                        >
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: ph.color }}
                          />
                          <button
                            type="button"
                            onClick={() => openEdit(ph)}
                            className="flex-1 truncate text-left hover:underline"
                          >
                            {ph.name}
                          </button>
                          <button
                            type="button"
                            aria-label={`Avancer ${ph.name}`}
                            onClick={() => shiftPhase(ph.id, -1)}
                            className="rounded p-0.5 text-white/70 hover:bg-white/15 hover:text-white"
                          >
                            <ChevronLeft className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Décaler ${ph.name}`}
                            onClick={() => shiftPhase(ph.id, 1)}
                            className="rounded p-0.5 text-white/70 hover:bg-white/15 hover:text-white"
                          >
                            <ChevronRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  <div className="absolute right-4 top-3 flex items-center gap-1.5 text-xs font-bold text-ink">
                    <Diamond className="h-3.5 w-3.5 fill-ink text-ink" /> Réception
                  </div>
                </div>
              </div>
            </div>

            {/* Tasks row */}
            <div className="grid grid-cols-[200px_1fr] border-b border-line">
              <div className="flex items-center border-r border-line px-4 py-4 text-[13px] font-semibold text-ink">
                Tâches
              </div>
              <div className="relative flex flex-wrap items-center gap-2 px-3 py-3">
                {tasks.map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => toggleTask(task.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition ${
                      task.done
                        ? 'border-[#bde6d5] bg-[#e6f6ef] text-[#117a55] line-through'
                        : 'border-line bg-white text-ink hover:bg-mist'
                    }`}
                  >
                    <span
                      className={`flex h-3.5 w-3.5 items-center justify-center rounded-full border ${
                        task.done
                          ? 'border-[#159a6c] bg-[#159a6c] text-white'
                          : 'border-[#b9c4d1]'
                      }`}
                    >
                      {task.done && <Check className="h-2.5 w-2.5" />}
                    </span>
                    {task.title}
                  </button>
                ))}
              </div>
            </div>

            {/* Workers rows */}
            {members.map((member) => {
              const memberPhases = phases.filter((ph) => ph.assigneeId === member.id);
              const memberHours = memberPhases.reduce((s, ph) => s + ph.durationDays * 7, 0);
              return (
                <div
                  key={member.id}
                  className="grid grid-cols-[200px_1fr] border-b border-line last:border-b-0"
                >
                  <div className="flex items-center gap-2.5 border-r border-line px-4 py-3.5">
                    <span
                      style={{ backgroundColor: member.color }}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
                    >
                      {member.initials}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-bold text-ink">{member.name}</p>
                      <p className="text-[11px] text-ink-muted tabular">
                        Heures planifiées : {memberHours}h
                      </p>
                    </div>
                  </div>
                  <div className="relative flex min-h-[60px] items-center">
                    <div className="pointer-events-none absolute inset-0 grid grid-cols-[repeat(42,minmax(0,1fr))]">
                      {DAYS.map((d) => (
                        <div
                          key={d.index}
                          className={`border-r border-line/40 ${d.isWeekend ? 'bg-mist/50' : ''}`}
                        />
                      ))}
                    </div>
                    <div
                      className="pointer-events-none absolute bottom-0 top-0 z-10 w-[2px] bg-[#e0483d]/70"
                      style={{ left: `${(9.5 / 42) * 100}%` }}
                    />
                    {memberPhases.map((ph) => (
                      <button
                        key={ph.id}
                        type="button"
                        onClick={() => openEdit(ph)}
                        className="absolute z-10 flex h-10 flex-col justify-center overflow-hidden rounded-md border border-line bg-white px-2.5 text-left shadow-sm hover:border-[#111e31]"
                        style={{
                          left: `${(ph.startDay / 42) * 100}%`,
                          width: `${(ph.durationDays / 42) * 100}%`,
                          minWidth: '115px',
                          borderLeft: `3px solid ${ph.color}`,
                        }}
                      >
                        <span className="truncate text-[11.5px] font-bold text-ink">{ph.name}</span>
                        <span className="text-[10px] text-ink-muted tabular">08:00 – 17:00</span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {phaseModalOpen && (
        <ModalShell
          title={editingPhase ? 'Modifier la phase' : 'Ajouter une phase'}
          onClose={() => setPhaseModalOpen(false)}
          maxWidth="max-w-md"
        >
          <div className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-ink">Nom de la phase</span>
              <input
                value={phaseName}
                onChange={(e) => setPhaseName(e.target.value)}
                placeholder="Ex. Menuiseries intérieures"
                className="h-10 w-full rounded-lg border border-line px-3 text-sm outline-none focus:border-[#2779bd]"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-ink">Responsable</span>
              <select
                value={phaseAssignee}
                onChange={(e) => setPhaseAssignee(e.target.value)}
                className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm outline-none"
              >
                {state.team.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-ink">Jour de départ (0-40)</span>
                <input
                  type="number"
                  min={0}
                  max={40}
                  value={phaseStartDay}
                  onChange={(e) => setPhaseStartDay(e.target.value)}
                  className="h-10 w-full rounded-lg border border-line px-3 font-mono text-sm outline-none"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-ink">Durée (jours)</span>
                <input
                  type="number"
                  min={1}
                  max={42}
                  value={phaseDuration}
                  onChange={(e) => setPhaseDuration(e.target.value)}
                  className="h-10 w-full rounded-lg border border-line px-3 font-mono text-sm outline-none"
                />
              </label>
            </div>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-ink">Couleur</span>
              <div className="flex gap-2">
                {PHASE_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setPhaseColor(c)}
                    className={`h-8 w-8 rounded-full border-2 ${
                      phaseColor === c ? 'border-ink scale-110' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </label>
            <div className="flex items-center justify-between gap-2 border-t border-line pt-3">
              {editingPhase ? (
                <button
                  type="button"
                  onClick={() => {
                    setDeleteTarget(editingPhase);
                    setPhaseModalOpen(false);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-line px-3 py-2 text-xs font-semibold text-[#b43636] hover:bg-[#fcebeb]"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Supprimer
                </button>
              ) : (
                <span />
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setPhaseModalOpen(false)}
                  className="rounded-lg border border-line px-4 py-2 text-xs font-semibold text-ink-muted"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={handleSavePhase}
                  className="rounded-lg bg-sun px-4 py-2 text-xs font-bold text-ink hover:bg-sun-hover"
                >
                  Enregistrer
                </button>
              </div>
            </div>
          </div>
        </ModalShell>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Supprimer la phase « ${deleteTarget?.name ?? ''} » ?`}
        description="Cette phase sera retirée du planning du chantier."
        confirmLabel="Supprimer"
        onConfirm={() => {
          if (deleteTarget) deletePhase(deleteTarget.id);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
