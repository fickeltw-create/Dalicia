'use client';

import { useState } from 'react';
import { Archive, ArrowLeft, Check, Pencil, Plus } from 'lucide-react';
import type { Project, ProjectTab } from '@/lib/dalicia-types';
import { useDalicia } from '@/lib/dalicia-store';
import { ModalShell, StatusTag, statusToneFor } from '../ui-primitives';
import { TabInformations } from './tab-informations';
import { TabRentabilite } from './tab-rentabilite';
import { TabPlanning } from './tab-planning';
import { TabFichiers } from './tab-fichiers';
import { TabFeuillesTemps } from './tab-feuilles-temps';
import { TabAvancements } from './tab-avancements';
import { TabPV } from './tab-pv';

const PROJECT_TABS: Array<{ key: ProjectTab; label: string }> = [
  { key: 'informations', label: 'Informations' },
  { key: 'rentabilite', label: 'Rentabilité' },
  { key: 'planning', label: 'Planning' },
  { key: 'taches', label: 'Tâches' },
  { key: 'fichiers', label: 'Fichiers' },
  { key: 'feuilles-temps', label: 'Feuilles de temps' },
  { key: 'avancements', label: 'États d’avancement' },
  { key: 'pv', label: 'PV de réception' },
];

export function ProjectDetailView({
  project,
  initialTab = 'informations',
  onBack,
  onCreateQuote,
}: {
  project: Project;
  initialTab?: ProjectTab;
  onBack: () => void;
  onCreateQuote: () => void;
}) {
  const { state, updateProject, updateProjectStatus, toggleTask, addTask } = useDalicia();
  const [tab, setTab] = useState<ProjectTab>(initialTab);
  const [editOpen, setEditOpen] = useState(false);
  const [editName, setEditName] = useState(project.name);
  const [editAddress, setEditAddress] = useState(project.address);
  const [editProgress, setEditProgress] = useState(String(project.progress));
  const [newTaskTitle, setNewTaskTitle] = useState('');

  const projectTasks = state.tasks.filter((t) => t.projectId === project.id);

  const handleSaveEdit = () => {
    updateProject(project.id, {
      name: editName.trim() || project.name,
      address: editAddress.trim() || project.address,
      progress: Math.max(0, Math.min(100, Number(editProgress) || 0)),
    });
    setEditOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Header matching screenshots */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="no-print inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Retour
          </button>
          <div className="mt-1 flex flex-wrap items-center gap-2.5">
            <h1 className="text-[28px] font-extrabold tracking-[-0.03em] text-ink">
              {project.name}
            </h1>
            <StatusTag label={project.status} tone={statusToneFor(project.status)} />
          </div>
        </div>

        <div className="no-print flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              updateProjectStatus(project.id, project.status === 'Archivé' ? 'En cours' : 'Archivé')
            }
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-white px-4 text-[13px] font-semibold text-ink hover:bg-mist"
          >
            <Archive className="h-4 w-4" />
            {project.status === 'Archivé' ? 'Restaurer' : 'Archiver'}
          </button>
          <button
            type="button"
            onClick={() => {
              setEditName(project.name);
              setEditAddress(project.address);
              setEditProgress(String(project.progress));
              setEditOpen(true);
            }}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-sun px-4 text-[13px] font-bold text-ink hover:bg-sun-hover"
          >
            <Pencil className="h-4 w-4" /> Modifier
          </button>
        </div>
      </div>

      {/* 8 Sub-navigation Tabs */}
      <div className="no-print overflow-x-auto pb-1">
        <div className="inline-flex items-center gap-1 rounded-lg bg-mist p-1">
          {PROJECT_TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`rounded-md px-3.5 py-2 text-[12.5px] font-semibold transition whitespace-nowrap shrink-0 ${
                tab === t.key
                  ? 'bg-white text-ink shadow-sm'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Active Tab Content */}
      {tab === 'informations' && (
        <TabInformations
          project={project}
          onEdit={() => {
            setEditName(project.name);
            setEditAddress(project.address);
            setEditProgress(String(project.progress));
            setEditOpen(true);
          }}
        />
      )}
      {tab === 'rentabilite' && <TabRentabilite project={project} onCreateQuote={onCreateQuote} />}
      {tab === 'planning' && <TabPlanning project={project} />}
      {tab === 'taches' && (
        <section className="surface-card max-w-3xl rounded-xl p-6">
          <h2 className="text-[17px] font-bold text-ink">Tâches du chantier</h2>
          <div className="mt-4 flex gap-2">
            <input
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && newTaskTitle.trim()) {
                  addTask({
                    projectId: project.id,
                    title: newTaskTitle.trim(),
                    assigneeId: project.managerId,
                    dayOffset: 10,
                    dueDate: project.endDate,
                    done: false,
                    priority: 'Normale',
                  });
                  setNewTaskTitle('');
                }
              }}
              placeholder="Ajouter une tâche..."
              className="h-10 flex-1 rounded-lg border border-line px-3 text-sm outline-none focus:border-[#2779bd]"
            />
            <button
              type="button"
              onClick={() => {
                if (!newTaskTitle.trim()) return;
                addTask({
                  projectId: project.id,
                  title: newTaskTitle.trim(),
                  assigneeId: project.managerId,
                  dayOffset: 10,
                  dueDate: project.endDate,
                  done: false,
                  priority: 'Normale',
                });
                setNewTaskTitle('');
              }}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-sun px-4 text-xs font-bold text-ink hover:bg-sun-hover"
            >
              <Plus className="h-4 w-4" /> Ajouter
            </button>
          </div>
          <div className="mt-4 divide-y divide-line">
            {projectTasks.map((task) => {
              const assignee = state.team.find((m) => m.id === task.assigneeId);
              return (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => toggleTask(task.id)}
                  className="flex w-full items-center gap-3 py-3 text-left hover:bg-mist/40"
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                      task.done
                        ? 'border-[#159a6c] bg-[#159a6c] text-white'
                        : 'border-[#c5d0db]'
                    }`}
                  >
                    {task.done && <Check className="h-3 w-3" />}
                  </span>
                  <span
                    className={`flex-1 text-sm font-medium ${
                      task.done ? 'text-ink-muted line-through' : 'text-ink'
                    }`}
                  >
                    {task.title}
                  </span>
                  {assignee && (
                    <span
                      style={{ backgroundColor: assignee.color }}
                      className="flex h-6 w-6 items-center justify-center rounded-full text-[9.5px] font-bold text-white"
                    >
                      {assignee.initials}
                    </span>
                  )}
                </button>
              );
            })}
            {projectTasks.length === 0 && (
              <p className="py-8 text-center text-sm text-ink-muted">Aucune tâche sur ce chantier.</p>
            )}
          </div>
        </section>
      )}
      {tab === 'fichiers' && <TabFichiers project={project} />}
      {tab === 'feuilles-temps' && <TabFeuillesTemps project={project} />}
      {tab === 'avancements' && <TabAvancements project={project} />}
      {tab === 'pv' && <TabPV project={project} />}

      {editOpen && (
        <ModalShell title="Modifier le chantier" onClose={() => setEditOpen(false)} maxWidth="max-w-md">
          <div className="space-y-4">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-ink">Nom du chantier</span>
              <input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="h-10 w-full rounded-lg border border-line px-3 text-sm outline-none"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-ink">Adresse</span>
              <input
                value={editAddress}
                onChange={(e) => setEditAddress(e.target.value)}
                className="h-10 w-full rounded-lg border border-line px-3 text-sm outline-none"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-ink">Avancement (%)</span>
              <input
                type="number"
                min={0}
                max={100}
                value={editProgress}
                onChange={(e) => setEditProgress(e.target.value)}
                className="h-10 w-full rounded-lg border border-line px-3 font-mono text-sm outline-none"
              />
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="rounded-lg border border-line px-4 py-2 text-xs font-semibold text-ink-muted"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                className="rounded-lg bg-sun px-4 py-2 text-xs font-bold text-ink hover:bg-sun-hover"
              >
                Enregistrer
              </button>
            </div>
          </div>
        </ModalShell>
      )}
    </div>
  );
}
