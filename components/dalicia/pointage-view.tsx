'use client';

import { useMemo, useState } from 'react';
import { MapPin, Pause, Play, Plus, Square, Trash2 } from 'lucide-react';
import { useDalicia } from '@/lib/dalicia-store';
import { formatDateFr, formatDurationHM, formatDurationHMS, todayIso } from '@/lib/dalicia-format';
import type { TimeEntry } from '@/lib/dalicia-types';
import { ConfirmDialog } from './confirm-dialog';
import { ModalShell } from './ui-primitives';

export function PointageView() {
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

  const availableProjects = useMemo(
    () =>
      isBoss
        ? state.projects
        : state.projects.filter(
            (p) => p.memberIds.includes(currentUser.id) || p.managerId === currentUser.id
          ),
    [state.projects, isBoss, currentUser.id]
  );

  const [selectedProjectId, setSelectedProjectId] = useState(
    availableProjects[0]?.id ?? state.projects[0]?.id ?? ''
  );
  const [phaseName, setPhaseName] = useState('Salle de bain');
  const [taskName, setTaskName] = useState('Intervention sur chantier');
  const [manualOpen, setManualOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<TimeEntry | null>(null);

  // Manual entry fields
  const [manualDate, setManualDate] = useState(todayIso());
  const [manualStart, setManualStart] = useState('08:00');
  const [manualEnd, setManualEnd] = useState('12:00');
  const [manualProjectId, setManualProjectId] = useState(
    availableProjects[0]?.id ?? state.projects[0]?.id ?? ''
  );
  const [manualPhase, setManualPhase] = useState('Intervention');
  const [manualTask, setManualTask] = useState('');
  const [manualWorkerId, setManualWorkerId] = useState(currentUser.id);

  const visibleEntries = useMemo(
    () =>
      isBoss
        ? state.timeEntries
        : state.timeEntries.filter((e) => e.workerId === currentUser.id),
    [state.timeEntries, isBoss, currentUser.id]
  );

  const active = state.timeEntries.find(
    (e) => e.workerId === currentUser.id && (e.status === 'En cours' || e.status === 'En pause')
  );
  const activeProject = state.projects.find((p) => p.id === (active?.projectId ?? selectedProjectId));
  const totalSec = visibleEntries.reduce((s, e) => s + e.durationSeconds, 0);

  const handleSaveManual = () => {
    const [sh, sm] = manualStart.split(':').map(Number);
    const [eh, em] = manualEnd.split(':').map(Number);
    const diffMin = Math.max(15, (eh * 60 + em) - (sh * 60 + sm));
    addManualTimeEntry({
      projectId: manualProjectId || selectedProjectId,
      phaseName: manualPhase.trim() || 'Intervention',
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
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[28px] font-extrabold tracking-[-0.03em] text-ink">Pointage mobile</h1>
          <p className="mt-0.5 text-sm text-ink-muted">
            {isBoss
              ? 'Chronométrez vos heures et supervisez l’ensemble des pointages de l’équipe.'
              : `Espace personnel de ${currentUser.name} — pointez votre temps sur vos chantiers.`}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setManualProjectId(availableProjects[0]?.id ?? state.projects[0]?.id ?? '');
            setManualWorkerId(currentUser.id);
            setManualOpen(true);
          }}
          className="inline-flex h-10 items-center gap-1.5 self-start rounded-lg border border-line bg-white px-4 text-xs font-semibold text-ink hover:bg-mist whitespace-nowrap"
        >
          <Plus className="h-4 w-4" /> Saisir des heures
        </button>
      </div>

      <div className="grid min-w-0 grid-cols-1 items-start gap-5 lg:grid-cols-[360px_1fr]">
        {/* Dark mobile timer card bound to currentUser */}
        <section className="w-full min-w-0 overflow-hidden rounded-[22px] bg-ink p-4 text-white shadow-xl sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs text-white/60">Bonjour {currentUser.name.split(' ')[0]}</p>
              <h2 className="text-xl font-bold tracking-[-0.02em]">Pointage</h2>
            </div>
            <span
              style={{ backgroundColor: currentUser.color }}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
            >
              {currentUser.initials}
            </span>
          </div>

          <div className="mt-4 min-w-0 rounded-2xl border border-white/15 bg-white/[0.08] p-4 backdrop-blur-md">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className={active?.status === 'En cours' ? 'font-semibold text-[#3ad195]' : 'text-white/65'}>
                {active?.status === 'En cours'
                  ? 'Encodage en cours'
                  : active?.status === 'En pause'
                  ? 'En pause'
                  : 'Aucun pointage actif'}
              </span>
              {active && <span className="text-white/65 tabular">Démarré à {active.startTime}</span>}
            </div>
            <p className="mt-2 break-all font-mono text-[32px] font-bold leading-none tracking-[-0.03em] tabular sm:text-[42px]">
              {formatDurationHMS(active?.durationSeconds ?? 0)}
            </p>
            <div className="mt-4 min-w-0 border-t border-white/10 pt-3">
              <p className="truncate text-sm font-bold text-white">{activeProject?.name ?? '—'}</p>
              <p className="truncate text-xs text-white/65">
                {activeProject ? `${activeProject.address}, ${activeProject.city}` : ''}
              </p>
            </div>
            {!active && (
              <div className="mt-4 space-y-2">
                <select
                  value={selectedProjectId}
                  onChange={(e) => setSelectedProjectId(e.target.value)}
                  className="h-10 w-full rounded-xl border border-white/15 bg-white/10 px-2.5 text-xs text-white outline-none"
                >
                  {(availableProjects.length > 0 ? availableProjects : state.projects).map((p) => (
                    <option key={p.id} value={p.id} className="text-ink">
                      {p.name}
                    </option>
                  ))}
                </select>
                <input
                  value={phaseName}
                  onChange={(e) => setPhaseName(e.target.value)}
                  placeholder="Lot / Phase"
                  className="h-10 w-full rounded-xl border border-white/15 bg-white/10 px-2.5 text-xs text-white placeholder:text-white/50 outline-none"
                />
                <input
                  value={taskName}
                  onChange={(e) => setTaskName(e.target.value)}
                  placeholder="Tâche réalisée"
                  className="h-10 w-full rounded-xl border border-white/15 bg-white/10 px-2.5 text-xs text-white placeholder:text-white/50 outline-none"
                />
              </div>
            )}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            {active ? (
              <>
                <button
                  type="button"
                  onClick={() => pauseOrResumeTimer(active.id)}
                  className="inline-flex h-11 min-w-0 items-center justify-center gap-1.5 rounded-full bg-white px-3 text-sm font-bold text-[#0f172a] hover:bg-white/90"
                >
                  {active.status === 'En cours' ? (
                    <>
                      <Pause className="h-4 w-4 shrink-0" /> <span className="truncate">Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 shrink-0" /> <span className="truncate">Reprendre</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => stopTimer(active.id)}
                  className="inline-flex h-11 min-w-0 items-center justify-center gap-1.5 rounded-full bg-sun px-3 text-sm font-bold hover:bg-sun-hover"
                >
                  <Square className="h-4 w-4 shrink-0 fill-current" /> <span className="truncate">Terminer</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() =>
                  startTimer(
                    selectedProjectId || availableProjects[0]?.id || state.projects[0]?.id,
                    phaseName || 'Chantier',
                    taskName || 'Intervention'
                  )
                }
                className="col-span-2 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-sun text-sm font-bold hover:bg-sun-hover"
              >
                <Play className="h-4 w-4 fill-current" /> Démarrer le pointage
              </button>
            )}
          </div>

          <div className="mt-4 flex items-center gap-2 text-xs text-[#9aa9bc]">
            <MapPin className="h-4 w-4 text-[#f5c533]" /> Pointage rattaché à {currentUser.name}
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-white/10 pt-4">
            <div>
              <p className="text-[11px] text-[#9aa9bc]">Aujourd’hui</p>
              <p className="font-mono text-lg font-bold text-white tabular">
                {formatDurationHM(active?.durationSeconds ?? 0)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#9aa9bc]">Total affiché</p>
              <p className="font-mono text-lg font-bold text-white tabular">{formatDurationHM(totalSec)}</p>
            </div>
          </div>
        </section>

        {/* Entries list */}
        <section className="surface-card min-w-0 overflow-hidden rounded-2xl p-4 sm:p-6">
          <h2 className="text-[17px] font-bold text-ink">
            {isBoss ? 'Historique équipe' : 'Mes heures enregistrées'}
          </h2>
          <div className="mt-4 space-y-2.5">
            {visibleEntries.length === 0 ? (
              <p className="py-10 text-center text-sm text-ink-muted">
                Aucun pointage enregistré pour le moment.
              </p>
            ) : (
              visibleEntries.map((entry) => (
                <div
                  key={entry.id}
                  className={`flex items-center gap-2.5 rounded-2xl border px-3 py-3 sm:gap-3 sm:px-4 ${
                    entry.status === 'En cours'
                      ? 'border-[#10b981]/50 bg-[#10b981]/10'
                      : 'border-line bg-[var(--bg-surface-solid)]'
                  }`}
                >
                  <span
                    style={{ backgroundColor: `${entry.workerColor}25`, color: entry.workerColor }}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold"
                  >
                    {entry.workerInitials}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-bold text-ink sm:text-[13.5px]">{entry.task}</p>
                    <p className="truncate text-[11.5px] text-ink-muted sm:text-xs">
                      {entry.workerName} · {entry.projectName}
                    </p>
                    <p className="text-[11px] text-ink-muted tabular sm:hidden">
                      {formatDateFr(entry.date)} · {entry.startTime}–{entry.endTime ?? 'en cours'}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="hidden text-[11px] text-ink-muted tabular sm:block">
                      {entry.startTime} – {entry.endTime ?? 'en cours'}
                    </p>
                    <p className="font-mono text-[13px] font-bold text-ink tabular sm:text-sm">
                      {formatDurationHMS(entry.durationSeconds)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(entry)}
                    className="shrink-0 rounded-full p-1.5 text-ink-muted hover:bg-[#fcebeb] hover:text-[#b43636]"
                    aria-label="Supprimer pointage"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {manualOpen && (
        <ModalShell title="Saisir des heures" onClose={() => setManualOpen(false)} maxWidth="max-w-md">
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
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </label>
            )}
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-ink">Chantier</span>
              <select
                value={manualProjectId}
                onChange={(e) => setManualProjectId(e.target.value)}
                className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm outline-none"
              >
                {(availableProjects.length > 0 ? availableProjects : state.projects).map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-ink">Date</span>
              <input type="date" value={manualDate} onChange={(e) => setManualDate(e.target.value)} className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm outline-none" />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-ink">Début</span>
                <input type="time" value={manualStart} onChange={(e) => setManualStart(e.target.value)} className="h-10 w-full rounded-lg border border-line px-3 font-mono text-sm outline-none" />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-ink">Fin</span>
                <input type="time" value={manualEnd} onChange={(e) => setManualEnd(e.target.value)} className="h-10 w-full rounded-lg border border-line px-3 font-mono text-sm outline-none" />
              </label>
            </div>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-ink">Phase</span>
              <input value={manualPhase} onChange={(e) => setManualPhase(e.target.value)} className="h-10 w-full rounded-lg border border-line px-3 text-sm outline-none" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-ink">Tâche</span>
              <input value={manualTask} onChange={(e) => setManualTask(e.target.value)} placeholder="Ex. Pose faïence murale" className="h-10 w-full rounded-lg border border-line px-3 text-sm outline-none" />
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setManualOpen(false)} className="rounded-lg border border-line px-4 py-2 text-xs font-semibold text-ink-muted">Annuler</button>
              <button type="button" onClick={handleSaveManual} className="rounded-lg bg-sun px-4 py-2 text-xs font-bold text-ink hover:bg-sun-hover">Ajouter</button>
            </div>
          </div>
        </ModalShell>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Supprimer ce pointage ?"
        description="Cette saisie horaire sera retirée définitivement."
        confirmLabel="Supprimer"
        onConfirm={() => {
          if (deleteTarget) deleteTimeEntry(deleteTarget.id);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
