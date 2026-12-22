'use client';

import { useMemo, useRef, useState } from 'react';
import { Archive, ArrowLeft, Camera, Check, Pencil, Plus, Trash2 } from 'lucide-react';
import type { ExternalSignTarget, Project, ProjectStatus, ProjectTab } from '@/lib/dalicia-types';
import { useDalicia } from '@/lib/dalicia-store';
import { fileToPersistentDataUrl } from '@/lib/dalicia-format';
import { ConfirmDialog } from '../confirm-dialog';
import { ImageWithFallback, ModalShell, StatusTag, statusToneFor } from '../ui-primitives';
import { TabInformations } from './tab-informations';
import { TabRentabilite } from './tab-rentabilite';
import { TabPlanning } from './tab-planning';
import { TabFichiers } from './tab-fichiers';
import { TabFeuillesTemps } from './tab-feuilles-temps';
import { TabAvancements } from './tab-avancements';
import { TabPV } from './tab-pv';

const PROJECT_TABS: Array<{ key: ProjectTab; label: string; bossOnly?: boolean }> = [
  { key: 'informations', label: 'Informations' },
  { key: 'rentabilite', label: 'Rentabilité', bossOnly: true },
  { key: 'planning', label: 'Planning' },
  { key: 'taches', label: 'Tâches' },
  { key: 'fichiers', label: 'Fichiers' },
  { key: 'feuilles-temps', label: 'Feuilles de temps' },
  { key: 'avancements', label: 'États d’avancement', bossOnly: true },
  { key: 'pv', label: 'PV de réception' },
];

export function ProjectDetailView({
  project,
  initialTab = 'informations',
  onBack,
  onCreateQuote,
  onPreviewPortal,
}: {
  project: Project;
  initialTab?: ProjectTab;
  onBack: () => void;
  onCreateQuote: () => void;
  onPreviewPortal?: (target: ExternalSignTarget) => void;
}) {
  const {
    state,
    isBoss,
    updateProject,
    updateProjectStatus,
    deleteProject,
    toggleTask,
    addTask,
    deleteTask,
    notify,
  } = useDalicia();

  const visibleTabs = useMemo(
    () => PROJECT_TABS.filter((t) => isBoss || !t.bossOnly),
    [isBoss]
  );
  const [tab, setTab] = useState<ProjectTab>(
    !isBoss && (initialTab === 'rentabilite' || initialTab === 'avancements')
      ? 'informations'
      : initialTab
  );
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  // Edit form state
  const [editName, setEditName] = useState(project.name);
  const [editClientId, setEditClientId] = useState(project.clientId);
  const [editAddress, setEditAddress] = useState(project.address);
  const [editCity, setEditCity] = useState(project.city);
  const [editStartDate, setEditStartDate] = useState(project.startDate);
  const [editEndDate, setEditEndDate] = useState(project.endDate);
  const [editBudget, setEditBudget] = useState(String(Math.round(project.budgetHtCents / 100)));
  const [editProgress, setEditProgress] = useState(String(project.progress));
  const [editStatus, setEditStatus] = useState<ProjectStatus>(project.status);
  const [editManagerId, setEditManagerId] = useState(project.managerId);
  const [editMemberIds, setEditMemberIds] = useState<string[]>(project.memberIds);
  const [editImage, setEditImage] = useState(project.image);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  // Tasks state
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskAssignee, setNewTaskAssignee] = useState(project.managerId);

  const projectTasks = state.tasks.filter((t) => t.projectId === project.id);

  const openEditModal = () => {
    setEditName(project.name);
    setEditClientId(project.clientId);
    setEditAddress(project.address);
    setEditCity(project.city);
    setEditStartDate(project.startDate);
    setEditEndDate(project.endDate);
    setEditBudget(String(Math.round(project.budgetHtCents / 100)));
    setEditProgress(String(project.progress));
    setEditStatus(project.status);
    setEditManagerId(project.managerId);
    setEditMemberIds(project.memberIds);
    setEditImage(project.image);
    setEditOpen(true);
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await fileToPersistentDataUrl(file, 960);
      setEditImage(dataUrl);
      notify('Photo mise à jour');
    } catch {
      notify('Impossible de charger cette image', 'warning');
    } finally {
      e.target.value = '';
    }
  };

  const handleSaveEdit = () => {
    if (editEndDate < editStartDate) {
      notify('La date de fin doit suivre la date de début', 'warning');
      return;
    }
    const client = state.contacts.find((c) => c.id === editClientId);
    updateProject(project.id, {
      name: editName.trim() || project.name,
      clientId: client?.id ?? project.clientId,
      clientName: client?.name ?? project.clientName,
      address: editAddress.trim() || project.address,
      city: editCity.trim() || project.city,
      startDate: editStartDate,
      endDate: editEndDate,
      budgetHtCents: Math.round((Number(editBudget) || 0) * 100),
      progress: Math.max(0, Math.min(100, Number(editProgress) || 0)),
      status: editStatus,
      managerId: editManagerId,
      memberIds: editMemberIds.includes(editManagerId)
        ? editMemberIds
        : [editManagerId, ...editMemberIds],
      image: editImage,
    });
    setEditOpen(false);
  };

  const handleAddTask = () => {
    if (!newTaskTitle.trim()) return;
    addTask({
      projectId: project.id,
      title: newTaskTitle.trim(),
      assigneeId: newTaskAssignee || project.managerId,
      dayOffset: 10,
      dueDate: project.endDate,
      done: false,
      priority: 'Normale',
    });
    setNewTaskTitle('');
  };

  return (
    <div className="space-y-5">
      {/* Header */}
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

        {isBoss && (
          <div className="no-print flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#f2c7c4] bg-white px-3.5 text-[13px] font-semibold text-[#c9342b] hover:bg-[#fcebeb]"
            >
              <Trash2 className="h-4 w-4" /> Supprimer
            </button>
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
              onClick={openEditModal}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-sun px-4 text-[13px] font-bold text-ink hover:bg-sun-hover"
            >
              <Pencil className="h-4 w-4" /> Modifier
            </button>
          </div>
        )}
      </div>

      {/* Sub-navigation Tabs */}
      <div className="no-print overflow-x-auto pb-1">
        <div className="inline-flex items-center gap-1 rounded-lg bg-mist p-1">
          {visibleTabs.map((t) => (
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
        <TabInformations project={project} onEdit={openEditModal} />
      )}
      {tab === 'rentabilite' && isBoss && (
        <TabRentabilite project={project} onCreateQuote={onCreateQuote} />
      )}
      {tab === 'planning' && <TabPlanning project={project} />}
      {tab === 'taches' && (
        <section className="surface-card max-w-3xl rounded-xl p-6">
          <h2 className="text-[17px] font-bold text-ink">Tâches du chantier</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            <input
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAddTask();
              }}
              placeholder="Ajouter une tâche..."
              className="h-10 min-w-[200px] flex-1 rounded-lg border border-line px-3 text-sm outline-none focus:border-[#2779bd]"
            />
            <select
              aria-label="Assigner à"
              value={newTaskAssignee}
              onChange={(e) => setNewTaskAssignee(e.target.value)}
              className="h-10 rounded-lg border border-line bg-white px-2.5 text-xs font-semibold text-ink outline-none"
            >
              {state.team.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleAddTask}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-sun px-4 text-xs font-bold text-ink hover:bg-sun-hover"
            >
              <Plus className="h-4 w-4" /> Ajouter
            </button>
          </div>
          <div className="mt-4 divide-y divide-line">
            {projectTasks.map((task) => {
              const assignee = state.team.find((m) => m.id === task.assigneeId);
              return (
                <div
                  key={task.id}
                  className="flex items-center gap-3 py-3 hover:bg-mist/40"
                >
                  <button
                    type="button"
                    onClick={() => toggleTask(task.id)}
                    className="flex flex-1 items-center gap-3 text-left"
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
                  </button>
                  {assignee && (
                    <span
                      style={{ backgroundColor: assignee.color }}
                      title={assignee.name}
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[9.5px] font-bold text-white"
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
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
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
      {tab === 'avancements' && isBoss && <TabAvancements project={project} />}
      {tab === 'pv' && <TabPV project={project} onPreviewPortal={onPreviewPortal} />}

      {editOpen && (
        <ModalShell title="Modifier le chantier" onClose={() => setEditOpen(false)} maxWidth="max-w-xl">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-20 w-28 shrink-0 overflow-hidden rounded-lg border border-line bg-mist">
                <ImageWithFallback src={editImage} alt={editName} className="h-full w-full object-cover" />
              </div>
              <div>
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleCoverUpload}
                />
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-xs font-semibold text-ink hover:bg-mist"
                >
                  <Camera className="h-3.5 w-3.5" /> Changer la photo
                </button>
              </div>
            </div>

            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-ink">Nom du chantier</span>
              <input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="h-10 w-full rounded-lg border border-line px-3 text-sm outline-none"
              />
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-ink">Client</span>
                <select
                  value={editClientId}
                  onChange={(e) => setEditClientId(e.target.value)}
                  className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm outline-none"
                >
                  {state.contacts
                    .filter((c) => c.type !== 'Fournisseur')
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-ink">Statut</span>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as ProjectStatus)}
                  className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm outline-none"
                >
                  <option value="En cours">En cours</option>
                  <option value="En retard">En retard</option>
                  <option value="Terminé">Terminé</option>
                  <option value="Archivé">Archivé</option>
                </select>
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-ink">Date de début</span>
                <input
                  type="date"
                  value={editStartDate}
                  onChange={(e) => setEditStartDate(e.target.value)}
                  className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm outline-none"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-ink">Date de fin</span>
                <input
                  type="date"
                  value={editEndDate}
                  onChange={(e) => setEditEndDate(e.target.value)}
                  className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm outline-none"
                />
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-ink">Adresse</span>
                <input
                  value={editAddress}
                  onChange={(e) => setEditAddress(e.target.value)}
                  className="h-10 w-full rounded-lg border border-line px-3 text-sm outline-none"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-ink">Ville</span>
                <input
                  value={editCity}
                  onChange={(e) => setEditCity(e.target.value)}
                  className="h-10 w-full rounded-lg border border-line px-3 text-sm outline-none"
                />
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-ink">Budget HT (€)</span>
                <input
                  type="number"
                  value={editBudget}
                  onChange={(e) => setEditBudget(e.target.value)}
                  className="h-10 w-full rounded-lg border border-line px-3 font-mono text-sm outline-none"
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
            </div>

            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-ink">Responsable</span>
              <select
                value={editManagerId}
                onChange={(e) => setEditManagerId(e.target.value)}
                className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm outline-none"
              >
                {state.team.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </label>

            <div>
              <span className="mb-1.5 block text-xs font-semibold text-ink">Équipe affectée</span>
              <div className="flex flex-wrap gap-2">
                {state.team.map((m) => {
                  const selected = editMemberIds.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() =>
                        setEditMemberIds((prev) =>
                          prev.includes(m.id) ? prev.filter((x) => x !== m.id) : [...prev, m.id]
                        )
                      }
                      className={`inline-flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                        selected
                          ? 'border-[#111e31] bg-[#111e31] text-white'
                          : 'border-line bg-white text-ink hover:bg-mist'
                      }`}
                    >
                      <span
                        style={{ backgroundColor: m.color }}
                        className="flex h-5 w-5 items-center justify-center rounded-full text-[9px] font-bold text-white"
                      >
                        {m.initials}
                      </span>
                      {m.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-line pt-4">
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

      <ConfirmDialog
        open={deleteOpen}
        title={`Supprimer définitivement « ${project.name} » ?`}
        description="Toutes les phases, tâches, fichiers, messages, pointages, états d’avancement et PV liés à ce chantier seront définitivement supprimés."
        confirmLabel="Supprimer définitivement"
        onConfirm={() => {
          deleteProject(project.id);
          onBack();
        }}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  );
}
