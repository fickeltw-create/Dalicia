'use client';

import { useState } from 'react';
import { MapPin, Pause, Play, Square } from 'lucide-react';
import { useDalicia } from '@/lib/dalicia-store';
import { formatDurationHM, formatDurationHMS } from '@/lib/dalicia-format';

export function PointageView() {
  const { state, startTimer, pauseOrResumeTimer, stopTimer } = useDalicia();
  const [selectedProjectId, setSelectedProjectId] = useState(state.projects[0]?.id ?? '');
  const [phaseName, setPhaseName] = useState('Salle de bain');
  const [taskName, setTaskName] = useState('Pose du receveur et de la paroi de douche');

  const active = state.timeEntries.find((e) => e.status === 'En cours' || e.status === 'En pause');
  const activeProject = state.projects.find((p) => p.id === (active?.projectId ?? selectedProjectId));
  const totalSec = state.timeEntries.reduce((s, e) => s + e.durationSeconds, 0);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-[28px] font-extrabold tracking-[-0.03em] text-ink">Pointage mobile</h1>
        <p className="mt-0.5 text-sm text-ink-muted">
          Chronométrez les heures terrain en direct et alimentez automatiquement la rentabilité des chantiers.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[360px_1fr] items-start">
        {/* Smartphone-inspired sleek card */}
        <section className="rounded-2xl bg-ink p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-[#9aa9bc]">Bonjour Sofiane</p>
              <h2 className="text-xl font-extrabold tracking-[-0.02em]">Pointage</h2>
            </div>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#fef3d0] text-xs font-bold text-[#9c6205]">
              SM
            </span>
          </div>

          <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.06] p-4">
            <div className="flex items-center justify-between text-xs">
              <span className={active?.status === 'En cours' ? 'font-semibold text-[#3ad195]' : 'text-[#9aa9bc]'}>
                {active?.status === 'En cours'
                  ? 'Encodage en cours'
                  : active?.status === 'En pause'
                  ? 'En pause'
                  : 'Aucun pointage actif'}
              </span>
              {active && <span className="text-[#9aa9bc] tabular">Démarré à {active.startTime}</span>}
            </div>
            <p className="mt-2 font-mono text-[42px] font-bold leading-none tracking-[-0.03em] tabular">
              {formatDurationHMS(active?.durationSeconds ?? 0)}
            </p>
            <div className="mt-4 border-t border-white/10 pt-3">
              <p className="text-sm font-bold text-white">{activeProject?.name ?? '—'}</p>
              <p className="text-xs text-[#9aa9bc]">
                {activeProject ? `${activeProject.address}, ${activeProject.city}` : ''}
              </p>
            </div>
            {!active && (
              <div className="mt-4 space-y-2">
                <select
                  value={selectedProjectId}
                  onChange={(e) => setSelectedProjectId(e.target.value)}
                  className="h-9 w-full rounded-lg border border-white/15 bg-white/10 px-2.5 text-xs text-white outline-none"
                >
                  {state.projects.map((p) => (
                    <option key={p.id} value={p.id} className="text-ink">
                      {p.name}
                    </option>
                  ))}
                </select>
                <input
                  value={phaseName}
                  onChange={(e) => setPhaseName(e.target.value)}
                  placeholder="Lot / Phase"
                  className="h-9 w-full rounded-lg border border-white/15 bg-white/10 px-2.5 text-xs text-white placeholder:text-white/50 outline-none"
                />
                <input
                  value={taskName}
                  onChange={(e) => setTaskName(e.target.value)}
                  placeholder="Tâche réalisée"
                  className="h-9 w-full rounded-lg border border-white/15 bg-white/10 px-2.5 text-xs text-white placeholder:text-white/50 outline-none"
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
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-white text-sm font-bold text-ink hover:bg-mist"
                >
                  {active.status === 'En cours' ? (
                    <>
                      <Pause className="h-4 w-4" /> Pause
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" /> Reprendre
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => stopTimer(active.id)}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-sun text-sm font-bold text-ink hover:bg-sun-hover"
                >
                  <Square className="h-4 w-4 fill-current" /> Terminer
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => startTimer(selectedProjectId, phaseName || 'Chantier', taskName || 'Intervention')}
                className="col-span-2 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-sun text-sm font-bold text-ink hover:bg-sun-hover"
              >
                <Play className="h-4 w-4 fill-current" /> Démarrer le pointage
              </button>
            )}
          </div>

          <div className="mt-4 flex items-center gap-2 text-xs text-[#9aa9bc]">
            <MapPin className="h-4 w-4 text-[#f5c533]" /> Pointage localisé sur le chantier
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-white/10 pt-4">
            <div>
              <p className="text-[11px] text-[#9aa9bc]">Aujourd’hui</p>
              <p className="font-mono text-lg font-bold text-white tabular">
                {formatDurationHM(active?.durationSeconds ?? 0)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#9aa9bc]">Cette semaine</p>
              <p className="font-mono text-lg font-bold text-white tabular">{formatDurationHM(totalSec)}</p>
            </div>
          </div>
        </section>

        {/* Recent entries */}
        <section className="surface-card rounded-xl p-5 sm:p-6">
          <h2 className="text-[17px] font-bold text-ink">Historique récent des heures</h2>
          <div className="mt-4 space-y-2.5">
            {state.timeEntries.map((entry) => (
              <div
                key={entry.id}
                className={`flex items-center gap-3 rounded-xl border px-4 py-3 ${
                  entry.status === 'En cours' ? 'border-[#18a572] bg-[#f3fbf7]' : 'border-line bg-[#fafbfc]'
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
                    {entry.workerName} · {entry.projectName}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-[11px] text-ink-muted tabular">
                    {entry.startTime} – {entry.endTime ?? 'en cours'}
                  </p>
                  <p className="font-mono text-sm font-bold text-ink tabular">
                    {formatDurationHMS(entry.durationSeconds)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
