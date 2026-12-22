'use client';

import { useMemo, useRef, useState } from 'react';
import {
  Bold,
  Camera,
  Download,
  Italic,
  Layers,
  Link2,
  List,
  Plus,
  Search,
  Trash2,
  Underline,
  Upload,
  X,
} from 'lucide-react';
import { useDalicia } from '@/lib/dalicia-store';
import { downloadCsv, fileToPersistentDataUrl, formatMoney } from '@/lib/dalicia-format';
import type { CatalogComponent, CatalogProduct } from '@/lib/dalicia-types';
import { ConfirmDialog } from './confirm-dialog';
import { ImageWithFallback, ModalShell } from './ui-primitives';

type CatalogTab = 'produits' | 'sections' | 'categories' | 'unites' | 'tva';

export function CatalogView() {
  const {
    state,
    saveCatalogProduct,
    importCatalogProducts,
    deleteCatalogProducts,
    addCatalogTaxonomy,
    removeCatalogTaxonomy,
    notify,
  } = useDalicia();
  const [tab, setTab] = useState<CatalogTab>('produits');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Toutes');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [editing, setEditing] = useState<CatalogProduct | null>(null);
  const [newTaxValue, setNewTaxValue] = useState('');
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.catalog.filter((p) => {
      if (categoryFilter !== 'Toutes' && p.category !== categoryFilter) return false;
      if (!q) return true;
      return `${p.reference} ${p.title} ${p.description} ${p.category}`.toLowerCase().includes(q);
    });
  }, [state.catalog, search, categoryFilter]);

  const toggleAll = () => {
    if (selectedIds.length === filtered.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filtered.map((i) => i.id));
    }
  };

  const toggleOne = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleExport = () => {
    downloadCsv(
      'dalicia-catalogue.csv',
      ['Référence', 'Titre', 'Catégorie', 'Prix achat (€)', 'Prix vente (€)', 'Qté défaut', 'Unité', 'TVA (%)'],
      state.catalog.map((p) => [
        p.reference,
        p.title,
        p.category,
        p.purchasePriceCents !== null ? (p.purchasePriceCents / 100).toFixed(2) : '',
        p.salePriceCents !== null ? (p.salePriceCents / 100).toFixed(2) : '',
        p.defaultQty,
        p.unit,
        p.vatRate,
      ])
    );
    notify('Catalogue exporté en CSV');
  };

  const handleImportCsv = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const lines = text
        .replace(/^\uFEFF/, '')
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length < 2) {
        notify('Fichier CSV vide ou sans lignes de données', 'warning');
        return;
      }
      const sep = lines[0].includes(';') ? ';' : ',';
      const parsed: CatalogProduct[] = [];
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(sep).map((c) => c.replace(/^"|"$/g, '').trim());
        if (!cols[1] && !cols[0]) continue;
        const parseEur = (v?: string) => {
          if (!v) return null;
          const n = Number(v.replace(',', '.').replace(/[^\d.-]/g, ''));
          return Number.isFinite(n) ? Math.round(n * 100) : null;
        };
        parsed.push({
          id: `cat-imp-${Date.now()}-${i}`,
          reference: cols[0] || `IMP-${i}`,
          title: cols[1] || cols[0] || 'Produit importé',
          description: '',
          category: cols[2] || state.catalogCategories[0] || 'Autre',
          isComposed: false,
          purchasePriceCents: parseEur(cols[3]),
          salePriceCents: parseEur(cols[4]) ?? 0,
          defaultQty: Number((cols[5] || '1').replace(',', '.')) || 1,
          unit: cols[6] || 'u',
          vatRate: Number((cols[7] || '10').replace(',', '.')) || 10,
          components: [],
        });
      }
      if (parsed.length === 0) {
        notify('Aucun produit valide détecté dans le CSV', 'warning');
      } else {
        importCatalogProducts(parsed);
      }
    } catch {
      notify('Impossible de lire le fichier CSV', 'warning');
    } finally {
      e.target.value = '';
    }
  };

  const startNewProduct = () => {
    setEditing({
      id: `cat-${Date.now()}`,
      reference: `OUV-${String(state.catalog.length + 21).padStart(3, '0')}`,
      title: '',
      description: '',
      category: state.catalogCategories[0] ?? 'Plâtrerie',
      isComposed: false,
      purchasePriceCents: 0,
      salePriceCents: 0,
      defaultQty: 1,
      unit: 'm²',
      vatRate: 10,
      components: [],
    });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <h1 className="text-[28px] font-extrabold tracking-[-0.03em] text-ink">Produits</h1>
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={importInputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={handleImportCsv}
          />
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-white px-3.5 text-[13px] font-semibold text-ink hover:bg-mist whitespace-nowrap"
          >
            <Download className="h-4 w-4" /> Exporter
          </button>
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-white px-3.5 text-[13px] font-semibold text-ink hover:bg-mist whitespace-nowrap"
          >
            <Upload className="h-4 w-4" /> Importer CSV
          </button>
          <button
            type="button"
            onClick={startNewProduct}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-sun px-4 text-[13.5px] font-bold text-ink hover:bg-sun-hover whitespace-nowrap"
          >
            <Plus className="h-4 w-4" /> Ajouter
          </button>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-lg bg-mist p-1">
        {(
          [
            ['produits', 'Produits'],
            ['sections', 'Sections'],
            ['categories', 'Catégories'],
            ['unites', 'Unités'],
            ['tva', 'Taux de TVA'],
          ] as Array<[CatalogTab, string]>
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`rounded-md px-3.5 py-1.5 text-[12.5px] font-semibold transition whitespace-nowrap shrink-0 ${
              tab === key ? 'bg-white text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'produits' ? (
        <>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="flex h-10 flex-1 items-center gap-2 rounded-lg border border-line bg-white px-3">
              <Search className="h-4 w-4 shrink-0 text-ink-muted" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Recherchez par titre, référence ou description"
                className="w-full bg-transparent text-[13px] text-ink outline-none placeholder:text-ink-muted"
              />
            </label>
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-ink-muted" />
              <select
                aria-label="Filtrer par catégorie"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="h-10 rounded-lg border border-line bg-white px-3 text-[13px] font-semibold text-ink outline-none"
              >
                <option value="Toutes">Toutes les catégories</option>
                {state.catalogCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <section className="surface-card overflow-hidden rounded-xl">
            <div className="flex items-center justify-between border-b border-line px-5 py-3 text-xs text-ink-muted">
              <div className="flex items-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-ink">
                  <input
                    type="checkbox"
                    checked={filtered.length > 0 && selectedIds.length === filtered.length}
                    onChange={toggleAll}
                    className="h-4 w-4 rounded border-line accent-[#111e31]"
                  />
                  Tout sélectionner
                </label>
                <span aria-hidden="true">|</span>
                <span className="tabular">Éléments sélectionnés {selectedIds.length}</span>
              </div>
              {selectedIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setConfirmBulkDelete(true)}
                  className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-semibold text-[#b43636] hover:bg-[#fcebeb]"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Supprimer
                </button>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left">
                <thead className="border-b border-line bg-[#fafbfc] text-[11.5px] font-semibold text-ink-muted">
                  <tr>
                    <th className="w-10 px-4 py-3" />
                    <th className="px-4 py-3">Référence</th>
                    <th className="px-4 py-3">Titre</th>
                    <th className="px-4 py-3">Catégorie</th>
                    <th className="px-4 py-3 text-right">Prix d’achat</th>
                    <th className="px-4 py-3 text-right">Prix</th>
                    <th className="px-4 py-3 text-right">Quantité par défaut</th>
                    <th className="px-4 py-3">Unité</th>
                    <th className="px-4 py-3 text-right">TVA par défaut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line text-[13px]">
                  {filtered.map((item) => (
                    <tr
                      key={item.id}
                      onClick={() => setEditing(item)}
                      className="cursor-pointer transition hover:bg-mist/50"
                    >
                      <td
                        className="px-4 py-3"
                        onClick={(e) => {
                          e.stopPropagation();
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(item.id)}
                          onChange={() => toggleOne(item.id)}
                          className="h-4 w-4 rounded border-line accent-[#111e31]"
                        />
                      </td>
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-ink tabular">
                        {item.reference}
                      </td>
                      <td className="px-4 py-3 font-medium text-ink">
                        <span className="inline-flex items-center gap-2">
                          {item.title}
                          {item.isComposed && (
                            <List className="h-3.5 w-3.5 text-ink-muted" aria-label="Ouvrage composé" />
                          )}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-ink-muted">{item.category}</td>
                      <td className="px-4 py-3 text-right font-mono text-ink-muted tabular">
                        {item.purchasePriceCents !== null ? formatMoney(item.purchasePriceCents) : '-'}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-semibold text-ink tabular">
                        {item.salePriceCents !== null ? formatMoney(item.salePriceCents) : '-'}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-ink tabular">
                        {item.defaultQty}
                      </td>
                      <td className="px-4 py-3 text-ink-muted">{item.unit}</td>
                      <td className="px-4 py-3 text-right font-mono text-ink tabular">{item.vatRate}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      ) : (
        <section className="surface-card max-w-2xl rounded-xl p-6">
          <h2 className="text-base font-bold text-ink">
            {tab === 'sections'
              ? 'Sections du catalogue'
              : tab === 'categories'
              ? 'Catégories'
              : tab === 'unites'
              ? 'Unités de mesure'
              : 'Taux de TVA'}
          </h2>
          <div className="mt-4 flex gap-2">
            <input
              value={newTaxValue}
              onChange={(e) => setNewTaxValue(e.target.value)}
              placeholder={tab === 'tva' ? 'Ex. 15' : 'Nouvel élément...'}
              className="h-10 flex-1 rounded-lg border border-line px-3 text-sm outline-none focus:border-[#2779bd]"
            />
            <button
              type="button"
              onClick={() => {
                if (!newTaxValue.trim()) return;
                if (tab === 'tva') addCatalogTaxonomy('vat', Number(newTaxValue.replace(',', '.')));
                else if (tab === 'sections') addCatalogTaxonomy('section', newTaxValue.trim());
                else if (tab === 'categories') addCatalogTaxonomy('category', newTaxValue.trim());
                else addCatalogTaxonomy('unit', newTaxValue.trim());
                setNewTaxValue('');
              }}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-sun px-4 text-sm font-bold text-ink hover:bg-sun-hover"
            >
              <Plus className="h-4 w-4" /> Ajouter
            </button>
          </div>
          <div className="mt-4 divide-y divide-line">
            {(tab === 'sections'
              ? state.catalogSections
              : tab === 'categories'
              ? state.catalogCategories
              : tab === 'unites'
              ? state.catalogUnits
              : state.vatRates
            ).map((entry) => (
              <div key={String(entry)} className="flex items-center justify-between py-3 text-sm font-medium text-ink">
                <span>{tab === 'tva' ? `${entry} %` : entry}</span>
                <button
                  type="button"
                  onClick={() =>
                    removeCatalogTaxonomy(
                      tab === 'tva' ? 'vat' : tab === 'sections' ? 'section' : tab === 'categories' ? 'category' : 'unit',
                      entry
                    )
                  }
                  className="rounded-lg p-1.5 text-ink-muted hover:bg-[#fcebeb] hover:text-[#b43636]"
                  aria-label={`Supprimer ${entry}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {editing && (
        <ProductEditorModal
          product={editing}
          categories={state.catalogCategories}
          units={state.catalogUnits}
          vatRates={state.vatRates}
          onClose={() => setEditing(null)}
          onSave={(prod) => {
            saveCatalogProduct(prod);
            setEditing(null);
          }}
        />
      )}

      <ConfirmDialog
        open={confirmBulkDelete}
        title={`Supprimer ${selectedIds.length} produit(s) ?`}
        description="Ces articles seront définitivement retirés de votre bibliothèque d’ouvrages."
        confirmLabel="Supprimer"
        onConfirm={() => {
          deleteCatalogProducts(selectedIds);
          setSelectedIds([]);
        }}
        onCancel={() => setConfirmBulkDelete(false)}
      />
    </div>
  );
}

function ProductEditorModal({
  product,
  categories,
  units,
  vatRates,
  onClose,
  onSave,
}: {
  product: CatalogProduct;
  categories: string[];
  units: string[];
  vatRates: number[];
  onClose: () => void;
  onSave: (p: CatalogProduct) => void;
}) {
  const { notify } = useDalicia();
  const [draft, setDraft] = useState<CatalogProduct>({ ...product, components: [...product.components] });
  const [newCompName, setNewCompName] = useState('');
  const [newCompQty, setNewCompQty] = useState('1');
  const [newCompPrice, setNewCompPrice] = useState('');
  const imgInputRef = useRef<HTMLInputElement | null>(null);

  const composedCost = useMemo(
    () =>
      draft.components.reduce(
        (sum, c) => sum + Math.round(c.quantity * c.unitPriceCents),
        0
      ),
    [draft.components]
  );

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await fileToPersistentDataUrl(file, 720);
      setDraft((prev) => ({ ...prev, image: dataUrl }));
      notify('Photo du produit ajoutée');
    } catch {
      notify('Impossible de charger cette image', 'warning');
    } finally {
      e.target.value = '';
    }
  };

  const addComponent = () => {
    if (!newCompName.trim()) return;
    const comp: CatalogComponent = {
      id: `cp-${Date.now()}`,
      name: newCompName.trim(),
      quantity: Number(newCompQty.replace(',', '.')) || 1,
      unit: 'u',
      unitPriceCents: Math.round((Number(newCompPrice.replace(',', '.')) || 0) * 100),
    };
    setDraft((prev) => ({ ...prev, components: [...prev.components, comp] }));
    setNewCompName('');
    setNewCompPrice('');
  };

  return (
    <ModalShell title="Modifier le produit" onClose={onClose} maxWidth="max-w-xl">
      <div className="space-y-5">
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-ink">
          <input
            type="checkbox"
            checked={draft.isComposed}
            onChange={(e) => setDraft((prev) => ({ ...prev, isComposed: e.target.checked }))}
            className="h-4 w-4 rounded border-line accent-[#111e31]"
          />
          Ouvrage composé
        </label>

        <div className="grid gap-4 sm:grid-cols-[130px_1fr]">
          <div className="group relative overflow-hidden rounded-lg border border-line bg-mist">
            <input
              ref={imgInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageUpload}
            />
            <ImageWithFallback
              src={draft.image}
              alt={draft.title || 'Ouvrage'}
              className="h-[130px] w-full object-cover"
            />
            <button
              type="button"
              onClick={() => imgInputRef.current?.click()}
              className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 bg-slate-950/65 py-1.5 text-[11px] font-semibold text-white transition hover:bg-slate-950/80"
            >
              <Camera className="h-3.5 w-3.5" /> Photo
            </button>
          </div>
          <div className="space-y-3">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-ink-muted">Référence</span>
              <input
                value={draft.reference}
                onChange={(e) => setDraft((prev) => ({ ...prev, reference: e.target.value }))}
                className="h-10 w-full rounded-lg border border-line px-3 font-mono text-sm font-semibold text-ink outline-none focus:border-[#2779bd]"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-ink-muted">Titre</span>
              <input
                value={draft.title}
                onChange={(e) => setDraft((prev) => ({ ...prev, title: e.target.value }))}
                className="h-10 w-full rounded-lg border border-line px-3 text-sm font-semibold text-ink outline-none focus:border-[#2779bd]"
              />
            </label>
          </div>
        </div>

        {/* Description */}
        <div>
          <span className="mb-1 block text-xs font-medium text-ink-muted">Description</span>
          <div className="overflow-hidden rounded-lg border border-line">
            <div className="flex items-center gap-1 border-b border-line bg-[#fafbfc] px-2.5 py-1.5 text-ink-muted">
              <Bold className="h-3.5 w-3.5" />
              <Italic className="ml-2 h-3.5 w-3.5" />
              <Underline className="ml-2 h-3.5 w-3.5" />
              <List className="ml-3 h-3.5 w-3.5" />
              <Link2 className="ml-2 h-3.5 w-3.5" />
            </div>
            <textarea
              rows={3}
              value={draft.description}
              onChange={(e) => setDraft((prev) => ({ ...prev, description: e.target.value }))}
              className="w-full resize-none px-3 py-2.5 text-sm text-ink outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-ink-muted">Catégorie</span>
            <select
              value={draft.category}
              onChange={(e) => setDraft((prev) => ({ ...prev, category: e.target.value }))}
              className="h-10 w-full rounded-lg border border-line bg-white px-2.5 text-xs font-semibold text-ink outline-none"
            >
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-ink-muted">Qté par défaut</span>
            <input
              type="number"
              value={draft.defaultQty}
              onChange={(e) => setDraft((prev) => ({ ...prev, defaultQty: Number(e.target.value) || 1 }))}
              className="h-10 w-full rounded-lg border border-line px-3 font-mono text-sm tabular outline-none"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-ink-muted">Unité</span>
            <select
              value={draft.unit}
              onChange={(e) => setDraft((prev) => ({ ...prev, unit: e.target.value }))}
              className="h-10 w-full rounded-lg border border-line bg-white px-2.5 text-sm text-ink outline-none"
            >
              {units.map((u) => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-ink-muted">Taux TVA</span>
            <select
              value={draft.vatRate}
              onChange={(e) => setDraft((prev) => ({ ...prev, vatRate: Number(e.target.value) }))}
              className="h-10 w-full rounded-lg border border-line bg-white px-2.5 text-sm text-ink outline-none"
            >
              {vatRates.map((r) => (
                <option key={r} value={r}>{r}%</option>
              ))}
            </select>
          </label>
        </div>

        {draft.isComposed ? (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-ink">Composants de l’ouvrage</span>
              <span className="font-mono text-xs font-bold text-ink tabular">
                Coût de revient : {formatMoney(composedCost)}
              </span>
            </div>

            {draft.components.map((comp, idx) => (
              <div key={comp.id}>
                <span className="mb-1 block text-[11px] font-medium text-ink-muted">Ouvrage {idx + 1}</span>
                <div className="flex items-center gap-2 rounded-lg border border-line bg-white px-3 py-2.5">
                  <span className="flex-1 truncate text-[13px] font-semibold text-ink">{comp.name}</span>
                  <span className="shrink-0 text-[11.5px] text-ink-muted tabular">
                    {comp.quantity} {comp.unit} × {formatMoney(comp.unitPriceCents)}
                  </span>
                  <span className="w-16 shrink-0 text-right font-mono text-[13px] font-bold text-ink tabular">
                    {formatMoney(Math.round(comp.quantity * comp.unitPriceCents))}
                  </span>
                  <button
                    type="button"
                    aria-label="Retirer composant"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        components: prev.components.filter((c) => c.id !== comp.id),
                      }))
                    }
                    className="rounded p-1 text-ink-muted hover:bg-mist hover:text-[#b43636]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}

            <div className="grid gap-2 pt-1 sm:grid-cols-[1fr_72px_96px_auto]">
              <input
                value={newCompName}
                onChange={(e) => setNewCompName(e.target.value)}
                placeholder="Ajouter un composant..."
                className="h-9 rounded-lg border border-line px-3 text-xs outline-none focus:border-[#2779bd]"
              />
              <input
                value={newCompQty}
                onChange={(e) => setNewCompQty(e.target.value)}
                placeholder="Qté"
                className="h-9 rounded-lg border border-line px-2 font-mono text-xs outline-none"
              />
              <input
                value={newCompPrice}
                onChange={(e) => setNewCompPrice(e.target.value)}
                placeholder="PU €"
                className="h-9 rounded-lg border border-line px-2 font-mono text-xs outline-none"
              />
              <button
                type="button"
                onClick={addComponent}
                className="inline-flex h-9 items-center justify-center gap-1 rounded-lg border border-line bg-white px-3 text-xs font-semibold text-ink hover:bg-mist"
              >
                <Plus className="h-3.5 w-3.5" /> Ajouter
              </button>
            </div>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-ink-muted">Prix d’achat HT (€)</span>
              <input
                type="number"
                step="0.01"
                value={draft.purchasePriceCents !== null ? draft.purchasePriceCents / 100 : ''}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    purchasePriceCents: Math.round((Number(e.target.value) || 0) * 100),
                  }))
                }
                className="h-10 w-full rounded-lg border border-line px-3 font-mono text-sm tabular outline-none"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-ink-muted">Prix de vente HT (€)</span>
              <input
                type="number"
                step="0.01"
                value={draft.salePriceCents !== null ? draft.salePriceCents / 100 : ''}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    salePriceCents: Math.round((Number(e.target.value) || 0) * 100),
                  }))
                }
                className="h-10 w-full rounded-lg border border-line px-3 font-mono text-sm tabular outline-none"
              />
            </label>
          </div>
        )}

        <div className="flex justify-end gap-2 border-t border-line pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-line px-4 py-2 text-sm font-semibold text-ink-muted hover:bg-mist"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={() => onSave(draft)}
            className="rounded-lg bg-sun px-4 py-2 text-sm font-bold text-ink hover:bg-sun-hover"
          >
            Enregistrer
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
