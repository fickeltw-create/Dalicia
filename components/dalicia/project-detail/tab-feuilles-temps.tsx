'use client';

import { useMemo, useState } from 'react';
import { MapPin, Pause, Play, Plus, Square, Trash2 } from 'lucide-react';
import type { Project, TimeEntry } from '@/lib/dalicia-types';
import { useDalicia } from '@/lib/dalicia-store';
import { formatDateLongFr, formatDurationHM, formatDurationHMS, todayIso } from '@/lib/dalicia-format';
import { ConfirmDialog } from '../confirm-dialog';
import { ModalShell } from '../ui-primitives';

export function TabFeuillesTemps({ project }: { project: Project }) {
  const {
    state,
    currentUser,
    isBoss,
    startTimer,
    pauseOrResumeTimer,
    stopTimer,
    addManualTimeEntry,
    deleteTimeEntry,
  } = useDalicia();
  const [manualOpen, setManualOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<TimeEntry | null>(null);

  const projectPhases = state.phases.filter((p) => p.projectId === project.id);
  const [selectedPhase, setSelectedPhase] = useState(projectPhases[0]?.name ?? 'Intervention chantier');
  const [taskLabel, setTaskLabel] = useState('Pose et finition');

  // Manual entry form
  const [manualDate, setManualDate] = useState(todayIso());
  const [manualStart, setManualStart] = useState('08:00');
  const [manualEnd, setManualEnd] = useState('12:00');
  const [manualTask, setManualTask] = useState('');
  const [manualPhase, setManualPhase] = useState(projectPhases[0]?.name ?? 'Intervention');
  const [manualWorkerId, setManualWorkerId] = useState(currentUser.id);

  const entries = useMemo(
    () =>
      state.timeEntries.filter(
        (e) => e.projectId === project.id && (isBoss || e.workerId === currentUser.id)
      ),
    [state.timeEntries, project.id, isBoss, currentUser.id]
  );

  const active = entries.find(
    (e) => e.workerId === currentUser.id && (e.status === 'En cours' || e.status === 'En pause')
  );

  const grouped = useMemo(() => {
    const map = new Map<string, typeof entries>();
    for (const entry of entries) {
      const list = map.get(entry.date) ?? [];
      list.push(entry);
      map.set(entry.date, list);
    }
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [entries]);

  const totalWeekSec = entries.reduce((s, e) => s + e.durationSeconds, 0);

  const handleSaveManual = () => {
    const [sh, sm] = manualStart.split(':').map(Number);
    const [eh, em] = manualEnd.split(':').map(Number);
    const diffMin = Math.max(15, (eh * 60 + em) - (sh * 60 + sm));
    addManualTimeEntry({
      projectId: project.id,
      phaseName: manualPhase || 'Intervention',
      task: manualTask.trim() || 'Intervention chantier',
      workerId: isBoss ? manualWorkerId : currentUser.id,
      date: manualDate,
      startTime: manualStart,
      endTime: manualEnd,
      durationSeconds: diffMin * 60,
    });
    setManualTask('');
    setManualOpen(false);
  };

  return (
    <div className="grid gap-5 xl:grid-cols-[320px_1fr] items-start">
      {/* Left: Live Pointage card for active user */}
      <section className="rounded-2xl bg-ink p-5 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[11px] font-medium text-[#9aa9bc]">
              Bonjour {currentUser.name.split(' ')[0]}
            </p>
            <h2 className="text-lg font-extrabold tracking-[-0.02em]">Pointage</h2>
          </div>
          <span
            style={{ backgroundColor: currentUser.color }}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-bold text-white"
          >
            {currentUser.initials}
          </span>
        </div>

        <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.06] p-4">
          <div className="flex items-center justify-between text-[11px]">
            <span className={active?.status === 'En cours' ? 'font-semibold text-[#3ad195]' : 'text-[#9aa9bc]'}>
              {active?.status === 'En cours'
                ? 'Pointage en cours'
                : active?.status === 'En pause'
                ? 'En pause'
                : 'Prêt à pointer'}
            </span>
            {active && <span className="text-[#9aa9bc] tabular">Commencé à {active.startTime}</span>}
          </div>
          <p className="mt-2 font-mono text-[34px] font-bold tracking-[-0.02em] text-white tabular">
            {formatDurationHMS(active?.durationSeconds ?? 0)}
          </p>
          <p className="mt-2 text-xs font-semibold text-white">{project.name}</p>
          <p className="text-[11px] text-[#9aa9bc]">
            {project.address}, {project.city}
          </p>

          {active ? (
            <div className="mt-2.5 space-y-1 text-[11px] text-[#c2cddb]">
              <p className="rounded bg-white/[0.08] px-2 py-1">{active.phaseName}</p>
              <p className="rounded bg-white/[0.08] px-2 py-1">{active.task}</p>
            </div>
          ) : (
            <div className="mt-3 space-y-2">
              <select
                value={selectedPhase}
                onChange={(e) => setSelectedPhase(e.target.value)}
                className="h-8 w-full rounded-md border border-white/15 bg-white/10 px-2 text-xs text-white outline-none"
              >
                {projectPhases.length > 0 ? (
                  projectPhases.map((p) => (
                    <option key={p.id} value={p.name} className="text-ink">
                      {p.name}
                    </option>
                  ))
                ) : (
                  <option value="Intervention chantier" className="text-ink">
                    Intervention chantier
                  </option>
                )}
              </select>
              <input
                value={taskLabel}
                onChange={(e) => setTaskLabel(e.target.value)}
                placeholder="Tâche effectuée..."
                className="h-8 w-full rounded-md border border-white/15 bg-white/10 px-2 text-xs text-white placeholder:text-white/50 outline-none"
              />
            </div>
          )}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          {active ? (
            <>
              <button
                type="button"
                onClick={() => pauseOrResumeTimer(active.id)}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-white text-xs font-bold text-ink hover:bg-mist"
              >
                {active.status === 'En cours' ? (
                  <>
                    <Pause className="h-3.5 w-3.5" /> Pause
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" /> Reprendre
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => stopTimer(active.id)}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-sun text-xs font-bold text-ink hover:bg-sun-hover"
              >
                <Square className="h-3.5 w-3.5 fill-current" /> Terminer
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() =>
                startTimer(project.id, selectedPhase || 'Intervention', taskLabel.trim() || 'Intervention chantier')
              }
              className="col-span-2 inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-sun text-xs font-bold text-ink hover:bg-sun-hover"
            >
              <Play className="h-3.5 w-3.5 fill-current" /> Démarrer le pointage
            </button>
          )}
        </div>

        <div className="mt-4 flex items-center gap-1.5 text-[11px] text-[#9aa9bc]">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#f5c533]" />
          Pointage localisé sur le chantier
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-white/10 pt-3">
          <div>
            <p className="text-[10.5px] text-[#9aa9bc]">Aujourd’hui</p>
            <p className="font-mono text-base font-bold text-white tabular">
              {formatDurationHM(active?.durationSeconds ?? 0)}
            </p>
          </div>
          <div>
            <p className="text-[10.5px] text-[#9aa9bc]">Total chantier</p>
            <p className="font-mono text-base font-bold text-white tabular">
              {formatDurationHM(totalWeekSec)}
            </p>
          </div>
        </div>
      </section>

      {/* Right: Grouped timesheet list */}
      <section className="surface-card rounded-xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[17px] font-bold text-ink">Feuilles de temps</h2>
            <p className="text-xs text-ink-muted">
              {isBoss ? 'Toutes les heures de l’équipe' : `Vos heures pointées (${currentUser.name})`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setManualWorkerId(currentUser.id);
              setManualOpen(true);
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-xs font-semibold text-ink hover:bg-mist"
          >
            <Plus className="h-3.5 w-3.5" /> Saisir des heures
          </button>
        </div>

        <div className="mt-4 space-y-6">
          {grouped.length === 0 ? (
            <p className="py-10 text-center text-sm text-ink-muted">
              Aucune heure pointée sur ce chantier pour le moment.
            </p>
          ) : (
            grouped.map(([date, items]) => (
              <div key={date}>
                <h3 className="mb-2.5 text-xs font-semibold capitalize text-ink-muted">
                  {formatDateLongFr(date)}
                </h3>
                <div className="space-y-2">
                  {items.map((entry) => {
                    const isRunning = entry.status === 'En cours';
                    const canDelete = isBoss || entry.workerId === currentUser.id;
                    return (
                      <div
                        key={entry.id}
                        className={`flex items-center gap-3.5 rounded-xl border px-4 py-3 transition ${
                          isRunning
                            ? 'border-[#18a572] bg-[#f3fbf7]'
                            : 'border-line bg-[#f6f8fa]'
                        }`}
                      >
                        <span
                          style={{ backgroundColor: `${entry.workerColor}25`, color: entry.workerColor }}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold"
                        >
                          {entry.workerInitials}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13.5px] font-bold text-ink">{entry.task}</p>
                          <p className="truncate text-xs text-ink-muted">
                            {entry.workerName} · {entry.phaseName}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="text-[11px] text-ink-muted tabular">
                            {entry.startTime} – {entry.endTime ?? 'en cours'}
                          </p>
                          <p className="font-mono text-[14px] font-bold text-ink tabular">
                            {formatDurationHMS(entry.durationSeconds)}
                          </p>
                        </div>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(entry)}
                            className="rounded-lg p-1.5 text-ink-muted hover:bg-[#fcebeb] hover:text-[#b43636]"
                            aria-label="Supprimer la saisie"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {manualOpen && (
        <ModalShell title="Saisir des heures manuellement" onClose={() => setManualOpen(false)} maxWidth="max-w-md">
          <div className="space-y-4">
            {isBoss && (
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-ink">Collaborateur</span>
                <select
                  value={manualWorkerId}
                  onChange={(e) => setManualWorkerId(e.target.value)}
                  className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm outline-none"
                >
                  {state.team.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-ink">Date</span>
              <input
                type="date"
                value={manualDate}
                onChange={(e) => setManualDate(e.target.value)}
                className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm outline-none"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-ink">Début</span>
                <input
                  type="time"
                  value={manualStart}
                  onChange={(e) => setManualStart(e.target.value)}
                  className="h-10 w-full rounded-lg border border-line px-3 font-mono text-sm outline-none"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-ink">Fin</span>
                <input
                  type="time"
                  value={manualEnd}
                  onChange={(e) => setManualEnd(e.target.value)}
                  className="h-10 w-full rounded-lg border border-line px-3 font-mono text-sm outline-none"
                />
              </label>
            </div>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-ink">Phase</span>
              <input
                value={manualPhase}
                onChange={(e) => setManualPhase(e.target.value)}
                placeholder="Ex. Plâtrerie"
                className="h-10 w-full rounded-lg border border-line px-3 text-sm outline-none"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-ink">Tâche réalisée</span>
              <input
                value={manualTask}
                onChange={(e) => setManualTask(e.target.value)}
                placeholder="Ex. Pose doublage murs"
                className="h-10 w-full rounded-lg border border-line px-3 text-sm outline-none"
              />
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setManualOpen(false)}
                className="rounded-lg border border-line px-4 py-2 text-xs font-semibold text-ink-muted"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleSaveManual}
                className="rounded-lg bg-sun px-4 py-2 text-xs font-bold text-ink hover:bg-sun-hover"
              >
                Ajouter
              </button>
            </div>
          </div>
        </ModalShell>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Supprimer cette saisie d’heures ?"
        description="Cette entrée sera retirée définitivement de la feuille de temps."
        confirmLabel="Supprimer"
        onConfirm={() => {
          if (deleteTarget) deleteTimeEntry(deleteTarget.id);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
