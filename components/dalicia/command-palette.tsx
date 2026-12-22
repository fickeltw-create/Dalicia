'use client';

import { useEffect, useMemo, useState } from 'react';
import { Building2, FileText, Package, Plus, Search, UsersRound, X } from 'lucide-react';
import { useDalicia } from '@/lib/dalicia-store';
import type { NavPage } from '@/lib/dalicia-types';
import { formatMoney } from '@/lib/dalicia-format';

export function CommandPalette({
  onClose,
  onNavigate,
  onSelectProject,
  onCreateQuote,
}: {
  onClose: () => void;
  onNavigate: (page: NavPage) => void;
  onSelectProject: (projectId: string) => void;
  onCreateQuote: () => void;
}) {
  const { state } = useDalicia();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const q = query.trim().toLowerCase();

  const matchingProjects = useMemo(
    () => state.projects.filter((p) => !q || `${p.name} ${p.address} ${p.clientName}`.toLowerCase().includes(q)).slice(0, 4),
    [state.projects, q]
  );

  const matchingQuotes = useMemo(
    () => state.quotes.filter((item) => !q || `${item.number} ${item.clientName} ${item.title}`.toLowerCase().includes(q)).slice(0, 4),
    [state.quotes, q]
  );

  const matchingContacts = useMemo(
    () => state.contacts.filter((c) => !q || `${c.name} ${c.city} ${c.email}`.toLowerCase().includes(q)).slice(0, 3),
    [state.contacts, q]
  );

  const matchingProducts = useMemo(
    () => state.catalog.filter((p) => !q || `${p.reference} ${p.title} ${p.category}`.toLowerCase().includes(q)).slice(0, 3),
    [state.catalog, q]
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#111e31]/50 p-4 pt-[10vh] backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-xl border border-line bg-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <Search className="h-4 w-4 text-ink-muted" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un chantier, devis, contact, ouvrage..."
            className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink-muted"
          />
          <button type="button" onClick={onClose} className="rounded-md p-1 text-ink-muted hover:bg-mist hover:text-ink">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3 space-y-4">
          {!q && (
            <div>
              <p className="px-2 pb-1.5 text-[11px] font-semibold text-ink-muted">Actions rapides</p>
              <div className="grid gap-1 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onCreateQuote();
                  }}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-ink hover:bg-mist"
                >
                  <Plus className="h-4 w-4 text-[#d97706]" /> Créer un devis
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigate('pointage');
                  }}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-ink hover:bg-mist"
                >
                  <Building2 className="h-4 w-4 text-[#2779bd]" /> Ouvrir le pointage mobile
                </button>
              </div>
            </div>
          )}

          {matchingProjects.length > 0 && (
            <div>
              <p className="px-2 pb-1.5 text-[11px] font-semibold text-ink-muted">Chantiers</p>
              {matchingProjects.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => {
                    onSelectProject(project.id);
                    onClose();
                  }}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-mist"
                >
                  <Building2 className="h-4 w-4 shrink-0 text-ink-muted" />
                  <span className="flex-1 truncate text-sm font-medium text-ink">{project.name}</span>
                  <span className="text-xs text-ink-muted">{project.city}</span>
                </button>
              ))}
            </div>
          )}

          {matchingQuotes.length > 0 && (
            <div>
              <p className="px-2 pb-1.5 text-[11px] font-semibold text-ink-muted">Devis</p>
              {matchingQuotes.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onNavigate('quotes');
                    onClose();
                  }}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-mist"
                >
                  <FileText className="h-4 w-4 shrink-0 text-ink-muted" />
                  <span className="font-mono text-xs text-ink-muted tabular">{item.number}</span>
                  <span className="flex-1 truncate text-sm font-medium text-ink">{item.clientName}</span>
                  <span className="font-mono text-xs font-semibold text-ink tabular">{formatMoney(item.totalTtcCents)}</span>
                </button>
              ))}
            </div>
          )}

          {matchingContacts.length > 0 && (
            <div>
              <p className="px-2 pb-1.5 text-[11px] font-semibold text-ink-muted">Contacts</p>
              {matchingContacts.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    onNavigate('contacts');
                    onClose();
                  }}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-mist"
                >
                  <UsersRound className="h-4 w-4 shrink-0 text-ink-muted" />
                  <span className="flex-1 truncate text-sm font-medium text-ink">{c.name}</span>
                  <span className="text-xs text-ink-muted">{c.type}</span>
                </button>
              ))}
            </div>
          )}

          {matchingProducts.length > 0 && (
            <div>
              <p className="px-2 pb-1.5 text-[11px] font-semibold text-ink-muted">Bibliothèque d’ouvrages</p>
              {matchingProducts.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    onNavigate('catalog');
                    onClose();
                  }}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-mist"
                >
                  <Package className="h-4 w-4 shrink-0 text-ink-muted" />
                  <span className="font-mono text-xs text-ink-muted">{p.reference}</span>
                  <span className="flex-1 truncate text-sm font-medium text-ink">{p.title}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
