'use client';

import { useRef, useState } from 'react';
import { Download, FileText, Folder, Image as ImageIcon, Plus, Trash2, X } from 'lucide-react';
import type { Project, ProjectFile } from '@/lib/dalicia-types';
import { useDalicia } from '@/lib/dalicia-store';
import { fileToPersistentDataUrl, formatDateMediumFr, todayIso } from '@/lib/dalicia-format';
import { ConfirmDialog } from '../confirm-dialog';
import { ImageWithFallback, ModalShell } from '../ui-primitives';

export function TabFichiers({ project }: { project: Project }) {
  const { state, isBoss, addFolder, deleteFolder, addFile, deleteFile, notify } = useDalicia();
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [folderModalOpen, setFolderModalOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [lightboxFile, setLightboxFile] = useState<ProjectFile | null>(null);
  const [deleteFileTarget, setDeleteFileTarget] = useState<ProjectFile | null>(null);
  const [deleteFolderTarget, setDeleteFolderTarget] = useState<{ id: string; name: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const folders = state.folders.filter((f) => f.projectId === project.id);
  const allProjectFiles = state.files.filter((f) => f.projectId === project.id);
  const currentFolder = folders.find((f) => f.id === currentFolderId);

  const visibleFiles = currentFolderId
    ? allProjectFiles.filter((f) => f.folderId === currentFolderId)
    : allProjectFiles.filter((f) => f.folderId === null);

  const isPhotoGallery = Boolean(currentFolder && currentFolder.name.toLowerCase().includes('photo'));

  const handleUploadChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    for (const file of files) {
      const isImg = file.type.startsWith('image/');
      try {
        const dataUrl = await fileToPersistentDataUrl(file, 1024);
        const extRaw = file.name.split('.').pop()?.toLowerCase();
        const ext: ProjectFile['ext'] =
          extRaw === 'png'
            ? 'png'
            : extRaw === 'xlsx' || extRaw === 'xls'
            ? 'xlsx'
            : isImg
            ? 'jpeg'
            : 'pdf';
        addFile({
          projectId: project.id,
          folderId: currentFolderId,
          name: file.name,
          ext,
          date: formatDateMediumFr(todayIso()),
          sizeLabel: `${Math.max(12, Math.round(file.size / 1024))} Ko`,
          url: dataUrl,
        });
      } catch {
        notify(`Impossible d’importer ${file.name}`, 'warning');
      }
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm">
          <button
            type="button"
            onClick={() => setCurrentFolderId(null)}
            className={`font-semibold ${currentFolder ? 'text-ink-muted hover:text-ink' : 'text-ink'}`}
          >
            Accueil
          </button>
          {currentFolder && (
            <>
              <span className="text-ink-muted">/</span>
              <span className="font-bold text-ink">{currentFolder.name}</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFolderModalOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-white px-3.5 text-xs font-semibold text-ink hover:bg-mist"
          >
            <Plus className="h-3.5 w-3.5" /> Ajouter un dossier
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-sun px-3.5 text-xs font-bold text-ink hover:bg-sun-hover"
          >
            <Plus className="h-3.5 w-3.5" /> Ajouter un fichier / photo
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            className="hidden"
            onChange={handleUploadChange}
          />
        </div>
      </div>

      {/* Folder cards at root */}
      {!currentFolderId && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {folders.map((folder) => {
            const count = allProjectFiles.filter((f) => f.folderId === folder.id).length;
            return (
              <div
                key={folder.id}
                className="surface-card surface-card-hover group relative flex items-center gap-3.5 rounded-xl p-4 text-left"
              >
                <button
                  type="button"
                  onClick={() => setCurrentFolderId(folder.id)}
                  className="flex min-w-0 flex-1 items-center gap-3.5 text-left"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-mist text-ink">
                    <Folder className="h-5 w-5" strokeWidth={1.7} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[13.5px] font-bold text-ink">{folder.name}</p>
                    <p className="text-xs text-ink-muted tabular">{count} élément(s)</p>
                  </div>
                </button>
                {isBoss && (
                  <button
                    type="button"
                    onClick={() => setDeleteFolderTarget({ id: folder.id, name: folder.name })}
                    className="rounded-lg p-1.5 text-ink-muted opacity-70 hover:bg-[#fcebeb] hover:text-[#b43636] hover:opacity-100"
                    aria-label={`Supprimer ${folder.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Photo Gallery OR File List */}
      {isPhotoGallery ? (
        visibleFiles.length === 0 ? (
          <div className="surface-card rounded-xl p-12 text-center text-sm text-ink-muted">
            Aucune photo dans ce dossier. Cliquez sur « Ajouter un fichier / photo ».
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {visibleFiles.map((file) => (
              <div
                key={file.id}
                className="surface-card surface-card-hover overflow-hidden rounded-xl text-left"
              >
                <button
                  type="button"
                  onClick={() => setLightboxFile(file)}
                  className="block h-44 w-full overflow-hidden bg-mist"
                >
                  <ImageWithFallback
                    src={file.url}
                    alt={file.name}
                    className="h-full w-full object-cover"
                  />
                </button>
                <div className="flex items-start justify-between gap-2 p-3">
                  <div className="flex min-w-0 items-start gap-2">
                    <ImageIcon className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" />
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-bold text-ink">{file.name}</p>
                      <p className="text-[11px] text-ink-muted">
                        {file.date} · {file.ext}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-0.5">
                    {file.url && (
                      <a
                        href={file.url}
                        download={file.name}
                        className="rounded p-1 text-ink-muted hover:bg-mist hover:text-ink"
                        aria-label="Télécharger"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => setDeleteFileTarget(file)}
                      className="rounded p-1 text-ink-muted hover:bg-[#fcebeb] hover:text-[#b43636]"
                      aria-label="Supprimer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <section className="surface-card divide-y divide-line overflow-hidden rounded-xl">
          {visibleFiles.length === 0 ? (
            <p className="py-12 text-center text-sm text-ink-muted">
              Ce dossier est vide. Cliquez sur « Ajouter un fichier / photo » pour importer un document.
            </p>
          ) : (
            visibleFiles.map((file) => (
              <div
                key={file.id}
                className="flex items-center gap-4 px-5 py-3.5 transition hover:bg-mist/50"
              >
                <button
                  type="button"
                  onClick={() => file.url && (file.ext === 'jpeg' || file.ext === 'png') && setLightboxFile(file)}
                  className="flex min-w-0 flex-1 items-center gap-4 text-left"
                >
                  {file.url && (file.ext === 'jpeg' || file.ext === 'png') ? (
                    <div className="h-10 w-10 shrink-0 overflow-hidden rounded-md border border-line">
                      <ImageWithFallback src={file.url} alt={file.name} className="h-full w-full object-cover" />
                    </div>
                  ) : (
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#fcebeb] text-[10px] font-extrabold uppercase text-[#c9342b]">
                      <FileText className="h-5 w-5" />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] font-semibold text-ink">{file.name}</p>
                    <p className="text-[11px] text-ink-muted">{file.sizeLabel}</p>
                  </div>
                </button>
                <span className="hidden text-xs text-ink-muted sm:inline">{file.date}</span>
                <span className="w-10 text-right font-mono text-xs text-ink-muted">{file.ext}</span>
                <div className="flex items-center gap-1">
                  {file.url && (
                    <a
                      href={file.url}
                      download={file.name}
                      className="rounded-lg p-1.5 text-ink-muted hover:bg-mist hover:text-ink"
                      aria-label="Télécharger"
                    >
                      <Download className="h-4 w-4" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setDeleteFileTarget(file)}
                    className="rounded-lg p-1.5 text-ink-muted hover:bg-[#fcebeb] hover:text-[#b43636]"
                    aria-label="Supprimer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {/* New folder modal */}
      {folderModalOpen && (
        <ModalShell title="Ajouter un dossier" onClose={() => setFolderModalOpen(false)} maxWidth="max-w-sm">
          <div className="space-y-4">
            <input
              autoFocus
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="Nom du dossier..."
              className="h-10 w-full rounded-lg border border-line px-3 text-sm outline-none focus:border-[#2779bd]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setFolderModalOpen(false)}
                className="rounded-lg border border-line px-4 py-2 text-xs font-semibold text-ink-muted"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!newFolderName.trim()) return;
                  addFolder(project.id, newFolderName.trim());
                  setNewFolderName('');
                  setFolderModalOpen(false);
                }}
                className="rounded-lg bg-sun px-4 py-2 text-xs font-bold text-ink hover:bg-sun-hover"
              >
                Créer
              </button>
            </div>
          </div>
        </ModalShell>
      )}

      {/* Lightbox */}
      {lightboxFile && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/85 p-6 backdrop-blur-sm"
          onClick={() => setLightboxFile(null)}
        >
          <button
            type="button"
            aria-label="Fermer"
            onClick={() => setLightboxFile(null)}
            className="absolute right-5 top-5 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>
          <div
            className="max-h-[85vh] max-w-4xl overflow-hidden rounded-xl bg-white p-2 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <ImageWithFallback
              src={lightboxFile.url}
              alt={lightboxFile.name}
              className="max-h-[75vh] w-full rounded-lg object-contain"
            />
            <p className="px-3 py-2 text-sm font-semibold text-ink">
              {lightboxFile.name}{' '}
              <span className="ml-2 font-normal text-ink-muted">{lightboxFile.date}</span>
            </p>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteFileTarget)}
        title={`Supprimer « ${deleteFileTarget?.name ?? ''} » ?`}
        description="Le fichier sera retiré définitivement du dossier chantier."
        confirmLabel="Supprimer"
        onConfirm={() => {
          if (deleteFileTarget) deleteFile(deleteFileTarget.id);
        }}
        onCancel={() => setDeleteFileTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteFolderTarget)}
        title={`Supprimer le dossier « ${deleteFolderTarget?.name ?? ''} » ?`}
        description="Les fichiers contenus dans ce dossier seront également supprimés."
        confirmLabel="Supprimer"
        onConfirm={() => {
          if (deleteFolderTarget) deleteFolder(deleteFolderTarget.id);
        }}
        onCancel={() => setDeleteFolderTarget(null)}
      />
    </div>
  );
}
