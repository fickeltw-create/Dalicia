'use client';

import { useMemo, useRef, useState } from 'react';
import { Camera, Filter, LayoutGrid, List, Plus, Search } from 'lucide-react';
import { useDalicia } from '@/lib/dalicia-store';
import { fileToPersistentDataUrl, formatDateMediumFr, todayIso } from '@/lib/dalicia-format';
import type { ProjectStatus } from '@/lib/dalicia-types';
import { ImageWithFallback, ModalShell } from './ui-primitives';

const COVER_PRESETS = [
  '/images/project-lyon.jpg',
  '/images/project-facade.jpg',
  '/images/project-villa.jpg',
  '/images/site-bathroom.jpg',
  '/images/site-drywall.jpg',
];

export function ProjectsView({ onSelectProject }: { onSelectProject: (id: string) => void }) {
  const { state, isBoss, currentUser, addProject, notify } = useDalicia();
  const [statusFilter, setStatusFilter] = useState<'En cours' | 'Terminés' | 'Tous'>('En cours');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const [newName, setNewName] = useState('');
  const [newClientId, setNewClientId] = useState(
    state.contacts.find((c) => c.type !== 'Fournisseur')?.id ?? state.contacts[0]?.id ?? ''
  );
  const [newAddress, setNewAddress] = useState('');
  const [newCity, setNewCity] = useState('69006 Lyon');
  const [newStartDate, setNewStartDate] = useState(todayIso());
  const [newEndDate, setNewEndDate] = useState('2026-11-30');
  const [newStatus, setNewStatus] = useState<ProjectStatus>('En cours');
  const [newBudget, setNewBudget] = useState('15000');
  const [newManagerId, setNewManagerId] = useState(state.team[1]?.id ?? state.team[0]?.id ?? '');
  const [newMemberIds, setNewMemberIds] = useState<string[]>(
    state.team.filter((m) => m.accountRole === 'worker').slice(0, 2).map((m) => m.id)
  );
  const [newImage, setNewImage] = useState('/images/project-lyon.jpg');
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.projects.filter((p) => {
      if (!isBoss && !p.memberIds.includes(currentUser.id) && p.managerId !== currentUser.id) {
        return false;
      }
      if (statusFilter === 'En cours' && (p.status === 'Terminé' || p.status === 'Archivé')) return false;
      if (statusFilter === 'Terminés' && p.status !== 'Terminé') return false;
      if (!q) return true;
      return `${p.name} ${p.address} ${p.city} ${p.clientName}`.toLowerCase().includes(q);
    });
  }, [state.projects, statusFilter, search, isBoss, currentUser.id]);

  const toggleMember = (id: string) => {
    setNewMemberIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await fileToPersistentDataUrl(file, 960);
      setNewImage(dataUrl);
      notify('Photo de couverture ajoutée');
    } catch {
      notify('Impossible de lire la photo', 'warning');
    } finally {
      e.target.value = '';
    }
  };

  const handleCreate = () => {
    if (!newName.trim()) {
      notify('Indiquez un nom de chantier', 'warning');
      return;
    }
    if (newEndDate < newStartDate) {
      notify('La date de fin doit suivre la date de début', 'warning');
      return;
    }
    const client = state.contacts.find((c) => c.id === newClientId);
    const created = addProject({
      name: newName.trim(),
      clientId: client?.id ?? 'c-custom',
      clientName: client?.name ?? 'Client',
      address: newAddress.trim() || 'Adresse à préciser',
      city: newCity.trim() || 'Lyon',
      startDate: newStartDate,
      endDate: newEndDate,
      progress: 0,
      status: newStatus,
      image: newImage,
      managerId: newManagerId || state.team[0]?.id || 'tm-jd',
      memberIds: newMemberIds.includes(newManagerId)
        ? newMemberIds
        : [newManagerId, ...newMemberIds].filter(Boolean),
      accentColor: '#2779bd',
      budgetHtCents: Math.round((Number(newBudget) || 0) * 100),
      laborCostCents: 0,
      subcontractCostCents: 0,
      otherCostCents: 0,
    });
    setNewName('');
    setNewAddress('');
    setNewImage('/images/project-lyon.jpg');
    setModalOpen(false);
    onSelectProject(created.id);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[28px] font-extrabold tracking-[-0.03em] text-ink">
            {isBoss ? 'Chantiers' : 'Mes chantiers'}
          </h1>
          {!isBoss && (
            <p className="text-xs text-ink-muted">
              Chantiers assignés à {currentUser.name}
            </p>
          )}
        </div>
        {isBoss && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex h-10 items-center gap-2 self-start rounded-lg bg-sun px-4 text-[13.5px] font-bold text-ink hover:bg-sun-hover whitespace-nowrap"
          >
            <Plus className="h-4 w-4" /> Ajouter
          </button>
        )}
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 rounded-full bg-mist p-1">
            {(['En cours', 'Terminés', 'Tous'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`rounded-full px-3 py-1.5 text-[12px] font-semibold transition whitespace-nowrap sm:px-3.5 sm:text-[12.5px] ${
                  statusFilter === tab ? 'bg-[var(--bg-surface-solid)] text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center gap-1 rounded-full bg-mist p-1">
            <button
              type="button"
              onClick={() => setView('grid')}
              aria-label="Vue grille"
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[12px] font-semibold transition sm:px-3 sm:text-[12.5px] ${
                view === 'grid' ? 'bg-[var(--bg-surface-solid)] text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Grille</span>
            </button>
            <button
              type="button"
              onClick={() => setView('list')}
              aria-label="Vue liste"
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[12px] font-semibold transition sm:px-3 sm:text-[12.5px] ${
                view === 'list' ? 'bg-[var(--bg-surface-solid)] text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
              }`}
            >
              <List className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Liste</span>
            </button>
          </div>
        </div>

        <div className="flex flex-1 items-center gap-2">
          <button
            type="button"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-line bg-white text-ink-muted hover:bg-mist"
            aria-label="Filtrer"
          >
            <Filter className="h-4 w-4" />
          </button>
          <label className="flex h-10 flex-1 items-center gap-2 rounded-lg border border-line bg-white px-3">
            <Search className="h-4 w-4 shrink-0 text-ink-muted" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Recherchez par titre du chantier, client, ville ou code postal..."
              className="w-full bg-transparent text-[13px] text-ink outline-none placeholder:text-ink-muted"
            />
          </label>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="surface-card rounded-xl p-12 text-center text-sm text-ink-muted">
          Aucun chantier à afficher pour ce filtre.
        </div>
      ) : view === 'grid' ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((project) => {
            const members = project.memberIds
              .map((id) => state.team.find((t) => t.id === id))
              .filter(Boolean);
            return (
              <button
                key={project.id}
                type="button"
                onClick={() => onSelectProject(project.id)}
                className="surface-card surface-card-hover group flex items-center gap-4 overflow-hidden rounded-xl p-3 text-left"
              >
                <div className="h-[108px] w-[116px] shrink-0 overflow-hidden rounded-lg bg-mist">
                  <ImageWithFallback
                    src={project.image}
                    alt={project.name}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0 flex-1 py-1">
                  <h2 className="truncate text-[15px] font-bold tracking-[-0.015em] text-ink">
                    {project.name}
                  </h2>
                  <p className="mt-1 truncate text-[12px] text-ink-muted">
                    {project.address}, {project.city}
                  </p>
                  <p className="mt-1 truncate text-[11px] font-medium text-ink tabular">
                    {formatDateMediumFr(project.startDate)} – {formatDateMediumFr(project.endDate)}
                  </p>
                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <div className="flex -space-x-1.5">
                      {members.slice(0, 4).map((m) => (
                        <span
                          key={m!.id}
                          style={{ backgroundColor: m!.color }}
                          title={m!.name}
                          className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-white text-[9.5px] font-bold text-white"
                        >
                          {m!.initials}
                        </span>
                      ))}
                    </div>
                    <span className="font-mono text-[11.5px] font-semibold text-ink-muted tabular">
                      {project.progress}%
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <section className="surface-card overflow-hidden rounded-xl">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-[13.5px]">
              <thead className="border-b border-line bg-[#fafbfc] text-[12px] font-semibold text-ink-muted">
                <tr>
                  <th className="px-5 py-3">Chantier</th>
                  <th className="px-5 py-3">Client</th>
                  <th className="px-5 py-3">Adresse</th>
                  <th className="px-5 py-3">Période</th>
                  <th className="px-5 py-3 text-right">Avancement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((project) => (
                  <tr
                    key={project.id}
                    onClick={() => onSelectProject(project.id)}
                    className="cursor-pointer transition hover:bg-mist/50"
                  >
                    <td className="px-5 py-3.5 font-bold text-ink">{project.name}</td>
                    <td className="px-5 py-3.5 text-ink-muted">{project.clientName}</td>
                    <td className="px-5 py-3.5 text-ink-muted">
                      {project.address}, {project.city}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-ink-muted tabular">
                      {formatDateMediumFr(project.startDate)} – {formatDateMediumFr(project.endDate)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2.5">
                        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-mist">
                          <div
                            className="h-full rounded-full bg-[#159a6c]"
                            style={{ width: `${project.progress}%` }}
                          />
                        </div>
                        <span className="font-mono text-xs font-bold text-ink tabular">
                          {project.progress}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {modalOpen && (
        <ModalShell title="Ajouter un chantier" onClose={() => setModalOpen(false)} maxWidth="max-w-xl">
          <div className="space-y-4">
            {/* Cover photo upload + presets */}
            <div className="space-y-2">
              <span className="block text-xs font-semibold text-ink">Photo de couverture</span>
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg border border-line bg-mist">
                  <ImageWithFallback src={newImage} alt="Aperçu chantier" className="h-full w-full object-cover" />
                </div>
                <div className="flex flex-1 flex-wrap items-center gap-2">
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
                    <Camera className="h-3.5 w-3.5" /> Importer une photo
                  </button>
                  <div className="flex items-center gap-1.5">
                    {COVER_PRESETS.map((src) => (
                      <button
                        key={src}
                        type="button"
                        onClick={() => setNewImage(src)}
                        className={`h-9 w-9 overflow-hidden rounded-md border-2 ${
                          newImage === src ? 'border-[#111e31]' : 'border-transparent'
                        }`}
                      >
                        <ImageWithFallback src={src} alt="Modèle" className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-ink">Nom du chantier</span>
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Ex. Rénovation cuisine Girard"
                className="h-10 w-full rounded-lg border border-line px-3 text-sm outline-none focus:border-[#2779bd]"
              />
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-ink">Client</span>
                <select
                  value={newClientId}
                  onChange={(e) => setNewClientId(e.target.value)}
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
                <span className="mb-1.5 block text-xs font-semibold text-ink">Statut initial</span>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as ProjectStatus)}
                  className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm outline-none"
                >
                  <option value="En cours">En cours</option>
                  <option value="En retard">En retard</option>
                  <option value="Terminé">Terminé</option>
                </select>
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-ink">Date de début</span>
                <input
                  type="date"
                  value={newStartDate}
                  onChange={(e) => setNewStartDate(e.target.value)}
                  className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm outline-none focus:border-[#2779bd]"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-ink">Date de fin prévue</span>
                <input
                  type="date"
                  value={newEndDate}
                  onChange={(e) => setNewEndDate(e.target.value)}
                  className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm outline-none focus:border-[#2779bd]"
                />
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-ink">Adresse</span>
                <input
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
                  placeholder="14 avenue Foch"
                  className="h-10 w-full rounded-lg border border-line px-3 text-sm outline-none"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-ink">Ville</span>
                <input
                  value={newCity}
                  onChange={(e) => setNewCity(e.target.value)}
                  className="h-10 w-full rounded-lg border border-line px-3 text-sm outline-none"
                />
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-ink">Budget estimé HT (€)</span>
                <input
                  value={newBudget}
                  onChange={(e) => setNewBudget(e.target.value)}
                  inputMode="decimal"
                  className="h-10 w-full rounded-lg border border-line px-3 font-mono text-sm outline-none"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-ink">Chef de chantier</span>
                <select
                  value={newManagerId}
                  onChange={(e) => setNewManagerId(e.target.value)}
                  className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm outline-none"
                >
                  {state.team.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-semibold text-ink">Ouvriers affectés</span>
              <div className="flex flex-wrap gap-2">
                {state.team.map((m) => {
                  const selected = newMemberIds.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => toggleMember(m.id)}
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
                onClick={() => setModalOpen(false)}
                className="rounded-lg border border-line px-4 py-2 text-sm font-semibold text-ink-muted hover:bg-mist"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleCreate}
                className="rounded-lg bg-sun px-4 py-2 text-sm font-bold text-ink hover:bg-sun-hover"
              >
                Créer le chantier
              </button>
            </div>
          </div>
        </ModalShell>
      )}
    </div>
  );
}
