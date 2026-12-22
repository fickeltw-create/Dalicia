'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useDalicia } from '@/lib/dalicia-store';
import { ModalShell } from './ui-primitives';

const DAYS = Array.from({ length: 28 }, (_, i) => {
  const date = new Date('2026-08-24T12:00:00');
  date.setDate(date.getDate() + i);
  const letters = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
  return {
    index: i,
    dayNum: date.getDate(),
    letter: letters[date.getDay()],
    isWeekend: date.getDay() === 0 || date.getDay() === 6,
    isToday: i === 2,
  };
});

export function PlanningView({ onOpenProject }: { onOpenProject: (id: string) => void }) {
  const { state, shiftPhase, addPhase } = useDalicia();
  const [modalOpen, setModalOpen] = useState(false);
  const [projectId, setProjectId] = useState(state.projects[0]?.id ?? '');
  const [phaseName, setPhaseName] = useState('');
  const [assigneeId, setAssigneeId] = useState(state.team[1]?.id ?? state.team[0]?.id ?? '');

  const handleAdd = () => {
    if (!phaseName.trim() || !projectId) return;
    addPhase({
      projectId,
      name: phaseName.trim(),
      startDay: 4,
      durationDays: 7,
      color: '#2779bd',
      assigneeId,
    });
    setPhaseName('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[28px] font-extrabold tracking-[-0.03em] text-ink">
            Planning production
          </h1>
          <p className="mt-0.5 text-sm text-ink-muted">
            Visualisez et décalez les phases de tous vos chantiers actifs.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex h-10 items-center gap-2 self-start rounded-lg bg-sun px-4 text-[13.5px] font-bold text-ink hover:bg-sun-hover whitespace-nowrap"
        >
          <Plus className="h-4 w-4" /> Ajouter une phase
        </button>
      </div>

      <section className="surface-card overflow-hidden rounded-xl">
        <div className="overflow-x-auto">
          <div className="min-w-[980px]">
            <div className="grid grid-cols-[220px_1fr] border-b border-line bg-[#fafbfc]">
              <div className="border-r border-line px-4 py-2.5 text-xs font-semibold text-ink-muted">
                Chantiers & phases
              </div>
              <div className="grid grid-cols-[repeat(28,minmax(0,1fr))]">
                {DAYS.map((d) => (
                  <div
                    key={d.index}
                    className={`flex flex-col items-center py-1.5 text-[10px] tabular ${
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

            {state.projects.slice(0, 5).map((project) => {
              const phases = state.phases.filter((ph) => ph.projectId === project.id);
              return (
                <div
                  key={project.id}
                  className="grid grid-cols-[220px_1fr] border-b border-line last:border-b-0"
                >
                  <button
                    type="button"
                    onClick={() => onOpenProject(project.id)}
                    className="flex flex-col justify-center border-r border-line px-4 py-4 text-left hover:bg-mist/50"
                  >
                    <span className="truncate text-[13.5px] font-bold text-ink">{project.name}</span>
                    <span className="text-[11px] text-ink-muted">{project.city}</span>
                  </button>
                  <div className="relative min-h-[78px] py-2">
                    <div className="pointer-events-none absolute inset-0 grid grid-cols-[repeat(28,minmax(0,1fr))]">
                      {DAYS.map((d) => (
                        <div
                          key={d.index}
                          className={`border-r border-line/40 ${d.isWeekend ? 'bg-mist/50' : ''}`}
                        />
                      ))}
                    </div>
                    <div
                      className="pointer-events-none absolute bottom-0 top-0 z-10 w-[2px] bg-[#e0483d]/70"
                      style={{ left: `${(2.5 / 28) * 100}%` }}
                    />

                    <div className="relative z-10 space-y-1.5">
                      {phases.length === 0 ? (
                        <p className="px-4 py-4 text-xs text-ink-muted">Aucune phase planifiée</p>
                      ) : (
                        phases.map((ph) => {
                          const leftPct = (Math.min(24, ph.startDay) / 28) * 100;
                          const widthPct = (Math.min(18, ph.durationDays) / 28) * 100;
                          return (
                            <div key={ph.id} className="relative h-7">
                              <div
                                className="absolute flex h-7 items-center gap-1 rounded-md bg-ink px-2 text-[11.5px] font-semibold text-white"
                                style={{ left: `${leftPct}%`, width: `${widthPct}%`, minWidth: '125px' }}
                              >
                                <span
                                  className="h-2 w-2 shrink-0 rounded-full"
                                  style={{ backgroundColor: ph.color }}
                                />
                                <span className="flex-1 truncate">{ph.name}</span>
                                <button
                                  type="button"
                                  onClick={() => shiftPhase(ph.id, -1)}
                                  className="rounded p-0.5 text-white/70 hover:bg-white/15 hover:text-white"
                                >
                                  <ChevronLeft className="h-3 w-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => shiftPhase(ph.id, 1)}
                                  className="rounded p-0.5 text-white/70 hover:bg-white/15 hover:text-white"
                                >
                                  <ChevronRight className="h-3 w-3" />
                                </button>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {modalOpen && (
        <ModalShell title="Ajouter une phase" onClose={() => setModalOpen(false)} maxWidth="max-w-md">
          <div className="space-y-4">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-ink">Chantier</span>
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm outline-none"
              >
                {state.projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-ink">Intitulé</span>
              <input
                value={phaseName}
                onChange={(e) => setPhaseName(e.target.value)}
                placeholder="Ex. Pose menuiseries"
                className="h-10 w-full rounded-lg border border-line px-3 text-sm outline-none"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-ink">Responsable</span>
              <select
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm outline-none"
              >
                {state.team.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-line px-4 py-2 text-xs font-semibold text-ink-muted">
                Annuler
              </button>
              <button type="button" onClick={handleAdd} className="rounded-lg bg-sun px-4 py-2 text-xs font-bold text-ink hover:bg-sun-hover">
                Ajouter
              </button>
            </div>
          </div>
        </ModalShell>
      )}
    </div>
  );
}
