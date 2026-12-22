'use client';

import { useMemo } from 'react';
import { MapPin, Pause, Play, Square } from 'lucide-react';
import type { Project } from '@/lib/dalicia-types';
import { useDalicia } from '@/lib/dalicia-store';
import { formatDateLongFr, formatDurationHM, formatDurationHMS } from '@/lib/dalicia-format';

export function TabFeuillesTemps({ project }: { project: Project }) {
  const { state, startTimer, pauseOrResumeTimer, stopTimer } = useDalicia();

  const entries = useMemo(
    () => state.timeEntries.filter((e) => e.projectId === project.id),
    [state.timeEntries, project.id]
  );

  const active = entries.find((e) => e.status === 'En cours' || e.status === 'En pause');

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

  return (
    <div className="grid gap-5 xl:grid-cols-[320px_1fr] items-start">
      {/* Left: Live Pointage card (inspired by mobile screenshot) */}
      <section className="rounded-2xl bg-ink p-5 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[11px] font-medium text-[#9aa9bc]">Bonjour Sofiane</p>
            <h2 className="text-lg font-extrabold tracking-[-0.02em]">Pointage</h2>
          </div>
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#fef3d0] text-[11px] font-bold text-[#9c6205]">
            SM
          </span>
        </div>

        <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.06] p-4">
          <div className="flex items-center justify-between text-[11px]">
            <span className={active?.status === 'En cours' ? 'font-semibold text-[#3ad195]' : 'text-[#9aa9bc]'}>
              {active?.status === 'En cours'
                ? 'Encodage en cours'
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
          {active && (
            <div className="mt-2.5 space-y-1 text-[11px] text-[#c2cddb]">
              <p className="rounded bg-white/[0.08] px-2 py-1">{active.phaseName}</p>
              <p className="rounded bg-white/[0.08] px-2 py-1">{active.task}</p>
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
              onClick={() => startTimer(project.id, 'Salle de bain', 'Intervention chantier')}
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
        <h2 className="text-[17px] font-bold text-ink">Feuilles de temps</h2>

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
                            {entry.projectName} – {entry.phaseName}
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
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
