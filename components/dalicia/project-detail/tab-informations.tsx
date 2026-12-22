'use client';

import { useRef, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  ImagePlus,
  MessageSquare,
  Minus,
  Pencil,
  Plus,
  Send,
} from 'lucide-react';
import type { Project } from '@/lib/dalicia-types';
import { useDalicia } from '@/lib/dalicia-store';
import { fileToPersistentDataUrl, formatDateLongFr } from '@/lib/dalicia-format';
import { ImageWithFallback } from '../ui-primitives';

export function TabInformations({
  project,
  onEdit,
}: {
  project: Project;
  onEdit: () => void;
}) {
  const { state, isBoss, addMessage, notify } = useDalicia();
  const [zoom, setZoom] = useState(1);
  const [draft, setDraft] = useState('');
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const messages = state.messages.filter((m) => m.projectId === project.id);
  const manager = state.team.find((t) => t.id === project.managerId);
  const workers = project.memberIds
    .map((id) => state.team.find((t) => t.id === id))
    .filter((m): m is NonNullable<typeof m> => Boolean(m) && m!.id !== project.managerId);

  const handleSend = () => {
    if (!draft.trim()) return;
    addMessage(project.id, draft.trim());
    setDraft('');
  };

  const handleAttachPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await fileToPersistentDataUrl(file, 960);
      addMessage(
        project.id,
        draft.trim() || `Photo envoyée : ${file.name}`,
        dataUrl,
        file.name
      );
      setDraft('');
      notify('Photo ajoutée au fil de chantier');
    } catch {
      notify('Impossible d’ajouter la photo', 'warning');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="grid gap-5 xl:grid-cols-[1.05fr_0.95fr] items-start">
      {/* Left: Informations Card */}
      <section className="surface-card rounded-xl p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-[17px] font-bold text-ink">
            <CheckCircle2 className="h-[18px] w-[18px] text-ink-muted" />
            Informations
          </h2>
          {isBoss && (
            <button
              type="button"
              onClick={onEdit}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-xs font-semibold text-ink hover:bg-mist"
            >
              <Pencil className="h-3.5 w-3.5" /> Modifier
            </button>
          )}
        </div>

        {/* Zoomable Site Visual */}
        <div className="relative mt-4 h-[230px] overflow-hidden rounded-xl border border-line bg-mist">
          <div
            className="h-full w-full transition-transform duration-200"
            style={{ transform: `scale(${zoom})` }}
          >
            <ImageWithFallback
              src={project.image}
              alt={project.name}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/60 to-transparent" />
          <span className="absolute bottom-3 left-3 text-xs font-semibold text-white">
            {project.address}
          </span>
          <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg bg-white/95 text-[#b43636] shadow">
            <Compass className="h-4 w-4" />
          </span>
          <div className="absolute bottom-3 right-3 flex flex-col overflow-hidden rounded-lg border border-line bg-white shadow">
            <button
              type="button"
              aria-label="Zoom avant"
              onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
              className="flex h-7 w-7 items-center justify-center border-b border-line text-ink hover:bg-mist"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="Zoom arrière"
              onClick={() => setZoom((z) => Math.max(1, Number((z - 0.15).toFixed(2))))}
              className="flex h-7 w-7 items-center justify-center text-ink hover:bg-mist"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Metadata rows */}
        <dl className="mt-5 divide-y divide-line text-[13.5px]">
          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="text-ink-muted">Adresse</dt>
            <dd className="text-right font-semibold text-ink">
              {project.address}, {project.city}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="text-ink-muted">Client</dt>
            <dd className="text-right font-semibold text-ink">{project.clientName}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="text-ink-muted">Dates</dt>
            <dd className="text-right font-semibold text-ink tabular">
              {formatDateLongFr(project.startDate).replace(/^\w+\s/, '')} →{' '}
              {formatDateLongFr(project.endDate).replace(/^\w+\s/, '')}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="text-ink-muted">Responsable</dt>
            <dd className="flex items-center gap-2 font-semibold text-ink">
              {manager && (
                <>
                  <span
                    style={{ backgroundColor: manager.color }}
                    className="flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold text-white"
                  >
                    {manager.initials}
                  </span>
                  {manager.name}
                </>
              )}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="text-ink-muted">Ouvriers</dt>
            <dd className="flex items-center gap-2 font-semibold text-ink">
              <span className="flex -space-x-1.5">
                {workers.map((w) => (
                  <span
                    key={w.id}
                    style={{ backgroundColor: w.color }}
                    className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-white text-[9.5px] font-bold text-white"
                  >
                    {w.initials}
                  </span>
                ))}
              </span>
              <span className="text-[12.5px]">
                {workers.map((w) => w.name.split(' ')[0]).join(', ') || 'Aucun'}
              </span>
            </dd>
          </div>
        </dl>
      </section>

      {/* Right: Derniers messages (Chat Thread) */}
      <section className="surface-card flex min-h-[480px] flex-col rounded-xl p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-[17px] font-bold text-ink">
          <MessageSquare className="h-[18px] w-[18px] text-ink-muted" />
          Derniers messages
        </h2>

        <div className="mt-4 flex-1 space-y-4 overflow-y-auto pr-1">
          {messages.length === 0 ? (
            <p className="py-12 text-center text-sm text-ink-muted">
              Aucun message sur ce chantier. Écrivez la première note d’équipe ci-dessous.
            </p>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${msg.isSelf ? 'justify-end' : 'justify-start'}`}
              >
                {!msg.isSelf && (
                  <span
                    style={{ backgroundColor: msg.authorColor }}
                    className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white"
                  >
                    {msg.authorInitials}
                  </span>
                )}
                <div className={`max-w-[82%] ${msg.isSelf ? 'items-end text-right' : 'items-start'}`}>
                  <div
                    className={`rounded-xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                      msg.isSelf
                        ? 'bg-[#e8edf2] text-ink'
                        : 'border border-line bg-[#fafbfc] text-ink'
                    }`}
                  >
                    <p>{msg.text}</p>
                    {msg.attachmentUrl && (
                      <div className="mt-2.5 overflow-hidden rounded-lg border border-line">
                        <ImageWithFallback
                          src={msg.attachmentUrl}
                          alt={msg.attachmentName ?? 'Pièce jointe'}
                          className="h-44 w-full object-cover"
                        />
                      </div>
                    )}
                  </div>
                  <p className="mt-1 text-[10.5px] text-ink-muted tabular">
                    {msg.author} · {msg.timestamp}
                  </p>
                </div>
                {msg.isSelf && (
                  <span
                    style={{ backgroundColor: msg.authorColor }}
                    className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white"
                  >
                    {msg.authorInitials}
                  </span>
                )}
              </div>
            ))
          )}
        </div>

        {/* Input box with real persistent image upload */}
        <div className="mt-4 rounded-xl border border-line bg-[#fafbfc] p-2">
          <input
            ref={photoInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleAttachPhoto}
          />
          <textarea
            rows={2}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Tapez ici..."
            className="w-full resize-none bg-transparent px-2 py-1 text-[13px] text-ink outline-none placeholder:text-ink-muted"
          />
          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-ink-muted hover:bg-mist hover:text-ink"
            >
              <ImagePlus className="h-3.5 w-3.5" /> Joindre une photo
            </button>
            <button
              type="button"
              onClick={handleSend}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-ink px-3.5 text-xs font-semibold text-white transition hover:bg-ink-hover"
            >
              <Send className="h-3 w-3" /> Envoyer
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
