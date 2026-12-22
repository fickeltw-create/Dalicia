'use client';

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { SEED_STATE } from './dalicia-seed';
import type {
  BillingDocument,
  CatalogProduct,
  ClosureReport,
  CompanyProfile,
  Contact,
  DaliciaState,
  DocumentEvent,
  DocumentKind,
  Expense,
  ExpenseStatus,
  InvoiceStatus,
  Opportunity,
  ProgressBilling,
  Project,
  ProjectFile,
  ProjectFolder,
  ProjectMessage,
  ProjectPhase,
  ProjectStatus,
  ProjectTask,
  Quote,
  QuoteStatus,
  TeamMember,
  TimeEntry,
} from './dalicia-types';
import { formatDateFr, getInitials, nowTimeHHMM, todayIso } from './dalicia-format';

const STORAGE_KEY = 'dalicia_workspace_v3';

type ToastMessage = { id: string; text: string; tone?: 'success' | 'info' | 'warning' };

type DaliciaContextValue = {
  state: DaliciaState;
  currentUser: TeamMember;
  isBoss: boolean;
  hydrated: boolean;
  toasts: ToastMessage[];
  notify: (text: string, tone?: 'success' | 'info' | 'warning') => void;
  dismissToast: (id: string) => void;
  resetDemoData: () => void;

  // Auth / User switcher
  switchUser: (userId: string) => void;
  addTeamMember: (member: Omit<TeamMember, 'id' | 'initials'>) => TeamMember;
  updateTeamMember: (id: string, patch: Partial<TeamMember>) => void;
  deleteTeamMember: (id: string) => void;

  // Company
  updateCompany: (patch: Partial<CompanyProfile>) => void;

  // Quotes
  addQuote: (quote: Omit<Quote, 'id' | 'number'>) => Quote;
  updateQuote: (id: string, patch: Partial<Quote>) => void;
  updateQuoteStatus: (id: string, status: QuoteStatus) => void;
  deleteQuote: (id: string) => void;
  sendQuote: (id: string, channel: 'email' | 'sms' | 'link', recipient: string) => void;
  signQuote: (id: string, signatureDataUrl: string, signerName: string) => void;
  declineQuote: (id: string, reason?: string) => void;
  convertQuoteToInvoice: (quoteId: string) => BillingDocument | null;
  convertQuoteToProject: (quoteId: string) => Project | null;

  // Billing documents
  addDocument: (doc: Omit<BillingDocument, 'id' | 'number'>) => BillingDocument;
  updateDocument: (id: string, patch: Partial<BillingDocument>) => void;
  updateDocumentStatus: (id: string, status: InvoiceStatus) => void;
  deleteDocument: (id: string) => void;
  sendDocument: (id: string, channel: 'email' | 'sms' | 'link', recipient: string) => void;
  signDocument: (id: string, signatureDataUrl: string, signerName: string) => void;

  // Catalog
  saveCatalogProduct: (product: CatalogProduct) => void;
  importCatalogProducts: (products: CatalogProduct[]) => void;
  deleteCatalogProducts: (ids: string[]) => void;
  addCatalogTaxonomy: (kind: 'section' | 'category' | 'unit' | 'vat', value: string | number) => void;
  removeCatalogTaxonomy: (kind: 'section' | 'category' | 'unit' | 'vat', value: string | number) => void;

  // Projects
  addProject: (project: Omit<Project, 'id'>) => Project;
  updateProject: (id: string, patch: Partial<Project>) => void;
  updateProjectStatus: (id: string, status: ProjectStatus) => void;
  deleteProject: (id: string) => void;

  // Phases & Tasks
  shiftPhase: (phaseId: string, deltaDays: number) => void;
  addPhase: (phase: Omit<ProjectPhase, 'id'>) => void;
  updatePhase: (phaseId: string, patch: Partial<ProjectPhase>) => void;
  deletePhase: (phaseId: string) => void;
  toggleTask: (taskId: string) => void;
  addTask: (task: Omit<ProjectTask, 'id'>) => void;
  updateTask: (taskId: string, patch: Partial<ProjectTask>) => void;
  deleteTask: (taskId: string) => void;

  // Messages
  addMessage: (projectId: string, text: string, attachmentUrl?: string, attachmentName?: string) => void;

  // Files & Folders
  addFolder: (projectId: string, name: string) => void;
  deleteFolder: (folderId: string) => void;
  addFile: (file: Omit<ProjectFile, 'id'>) => void;
  deleteFile: (fileId: string) => void;

  // Progress billings
  addProgressBilling: (pb: Omit<ProgressBilling, 'id' | 'number'>) => ProgressBilling;
  invoiceProgressBilling: (id: string) => void;

  // Closure reports (PV)
  createClosureReportForProject: (projectId: string) => ClosureReport;
  sendClosureReport: (id: string, channel?: 'email' | 'sms' | 'link', recipient?: string) => void;
  toggleClosureLotStatus: (reportId: string, lotId: string) => void;
  signClosureReport: (
    reportId: string,
    payload: { withReserves: boolean; reservesText: string; signatureDataUrl: string }
  ) => void;

  // Expenses
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  updateExpense: (id: string, patch: Partial<Expense>) => void;
  updateExpenseStatus: (id: string, status: ExpenseStatus) => void;
  deleteExpense: (id: string) => void;

  // Contacts
  addContact: (contact: Omit<Contact, 'id' | 'initials'>) => void;
  updateContact: (id: string, patch: Partial<Contact>) => void;
  deleteContact: (id: string) => void;

  // Time entries (Pointage)
  startTimer: (projectId: string, phaseName: string, task: string) => void;
  pauseOrResumeTimer: (entryId: string) => void;
  stopTimer: (entryId: string) => void;
  addManualTimeEntry: (entry: {
    projectId: string;
    phaseName: string;
    task: string;
    workerId?: string;
    date: string;
    startTime: string;
    endTime: string;
    durationSeconds: number;
  }) => void;
  deleteTimeEntry: (entryId: string) => void;

  // Opportunities
  addOpportunity: (op: Omit<Opportunity, 'id'>) => void;
  updateOpportunity: (id: string, patch: Partial<Opportunity>) => void;
  moveOpportunity: (id: string, stage: Opportunity['stage']) => void;
  deleteOpportunity: (id: string) => void;
};

const DaliciaContext = createContext<DaliciaContextValue | null>(null);

function nextDocPrefix(kind: DocumentKind): string {
  if (kind === 'invoice') return 'F2026';
  if (kind === 'credit-note') return 'AV2026';
  if (kind === 'purchase-order') return 'BC2026';
  return 'BL2026';
}

function makeEvent(kind: DocumentEvent['kind'], label: string, detail?: string): DocumentEvent {
  return {
    id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    kind,
    label,
    detail,
    timestamp: `${formatDateFr(todayIso())} à ${nowTimeHHMM()}`,
  };
}

export function DaliciaProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DaliciaState>(SEED_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((text: string, tone: 'success' | 'info' | 'warning' = 'success') => {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY) ?? window.localStorage.getItem('dalicia_workspace_v2');
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<DaliciaState>;
        if (parsed && Array.isArray(parsed.quotes) && Array.isArray(parsed.projects)) {
          const mergedTeam = (parsed.team ?? SEED_STATE.team).map((m) => {
            const isLegacyJulien = m.id === 'tm-jd' && m.name === 'Julien Durand';
            return {
              ...m,
              name: isLegacyJulien ? 'Alain Durand' : m.name,
              initials: isLegacyJulien ? 'AD' : m.initials,
              accountRole: m.accountRole ?? (m.id === 'tm-jd' ? 'boss' : 'worker'),
              email: isLegacyJulien
                ? 'alain@durand-renovation.fr'
                : m.email ?? `${m.name.toLowerCase().replace(/\s+/g, '.')}@durand-renovation.fr`,
            };
          });
          const rawCompany = parsed.company ?? SEED_STATE.company;
          const migratedCompany =
            rawCompany.managerName === 'Julien Durand'
              ? { ...rawCompany, managerName: 'Alain Durand' }
              : rawCompany;
          const migratedQuotes = (parsed.quotes ?? SEED_STATE.quotes).map((q) =>
            q.owner === 'Julien D.' ? { ...q, owner: 'Alain D.' } : q
          );
          const migratedMessages = (parsed.messages ?? SEED_STATE.messages).map((msg) =>
            msg.author === 'Julien Durand'
              ? { ...msg, author: 'Alain Durand', authorInitials: 'AD' }
              : msg
          );
          const migratedProgress = (parsed.progressBillings ?? SEED_STATE.progressBillings).map(
            (pb) =>
              pb.createdBy === 'Julien Durand'
                ? { ...pb, createdBy: 'Alain Durand', createdByInitials: 'AD' }
                : pb
          );
          const migratedOpps = (parsed.opportunities ?? SEED_STATE.opportunities).map((op) =>
            op.owner === 'Julien D.' ? { ...op, owner: 'Alain D.' } : op
          );
          setState({
            ...SEED_STATE,
            ...parsed,
            company: migratedCompany,
            quotes: migratedQuotes,
            messages: migratedMessages,
            progressBillings: migratedProgress,
            opportunities: migratedOpps,
            currentUserId: parsed.currentUserId ?? SEED_STATE.currentUserId,
            team: mergedTeam,
          });
        }
      }
    } catch {
      // ignore corrupted storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      notify('Stockage local presque plein — utilisez des photos plus légères', 'warning');
    }
  }, [state, hydrated, notify]);

  // Global 1s live timer tick
  useEffect(() => {
    const hasActive = state.timeEntries.some((entry) => entry.status === 'En cours');
    if (!hasActive) return;
    const interval = window.setInterval(() => {
      setState((prev) => ({
        ...prev,
        timeEntries: prev.timeEntries.map((entry) =>
          entry.status === 'En cours'
            ? { ...entry, durationSeconds: entry.durationSeconds + 1 }
            : entry
        ),
      }));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [state.timeEntries]);

  const currentUser =
    state.team.find((m) => m.id === state.currentUserId) ?? state.team[0] ?? SEED_STATE.team[0];
  const isBoss = currentUser.accountRole === 'boss';

  const resetDemoData = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem('dalicia_workspace_v2');
    setState(SEED_STATE);
    notify('Données de démonstration réinitialisées', 'info');
  }, [notify]);

  const switchUser = useCallback((userId: string) => {
    const target = state.team.find((m) => m.id === userId);
    if (!target) return;
    setState((prev) => ({ ...prev, currentUserId: userId }));
    notify(`Connecté en tant que ${target.name} (${target.accountRole === 'boss' ? 'Gérant' : 'Ouvrier'})`, 'info');
  }, [state.team, notify]);

  const addTeamMember = useCallback((member: Omit<TeamMember, 'id' | 'initials'>): TeamMember => {
    const created: TeamMember = {
      ...member,
      id: `tm-${Date.now()}`,
      initials: getInitials(member.name),
    };
    setState((prev) => ({ ...prev, team: [...prev.team, created] }));
    notify(`Compte ${created.name} créé`);
    return created;
  }, [notify]);

  const updateTeamMember = useCallback((id: string, patch: Partial<TeamMember>) => {
    setState((prev) => ({
      ...prev,
      team: prev.team.map((m) =>
        m.id === id ? { ...m, ...patch, initials: patch.name ? getInitials(patch.name) : m.initials } : m
      ),
    }));
    notify('Membre mis à jour');
  }, [notify]);

  const deleteTeamMember = useCallback((id: string) => {
    if (id === state.currentUserId) {
      notify('Impossible de supprimer le compte actif', 'warning');
      return;
    }
    setState((prev) => ({ ...prev, team: prev.team.filter((m) => m.id !== id) }));
    notify('Compte supprimé', 'info');
  }, [state.currentUserId, notify]);

  const updateCompany = useCallback((patch: Partial<CompanyProfile>) => {
    setState((prev) => ({ ...prev, company: { ...prev.company, ...patch } }));
    notify('Paramètres enregistrés');
  }, [notify]);

  const addQuote = useCallback((quote: Omit<Quote, 'id' | 'number'>): Quote => {
    const maxNum = state.quotes.reduce((max, q) => Math.max(max, Number(q.number) || 0), 2026062);
    const created: Quote = {
      ...quote,
      id: `q-${Date.now()}`,
      number: String(maxNum + 1),
      events: [makeEvent('created', 'Création du devis')],
    };
    setState((prev) => ({ ...prev, quotes: [created, ...prev.quotes] }));
    notify(`Devis ${created.number} créé`);
    return created;
  }, [state.quotes, notify]);

  const updateQuote = useCallback((id: string, patch: Partial<Quote>) => {
    setState((prev) => ({
      ...prev,
      quotes: prev.quotes.map((q) =>
        q.id === id
          ? {
              ...q,
              ...patch,
              events: [makeEvent('updated', 'Devis modifié'), ...(q.events ?? [])],
            }
          : q
      ),
    }));
    notify('Devis mis à jour');
  }, [notify]);

  const updateQuoteStatus = useCallback((id: string, status: QuoteStatus) => {
    setState((prev) => ({
      ...prev,
      quotes: prev.quotes.map((q) => (q.id === id ? { ...q, status } : q)),
    }));
    notify(`Statut devis : ${status}`);
  }, [notify]);

  const deleteQuote = useCallback((id: string) => {
    setState((prev) => ({ ...prev, quotes: prev.quotes.filter((q) => q.id !== id) }));
    notify('Devis supprimé', 'info');
  }, [notify]);

  const sendQuote = useCallback((id: string, channel: 'email' | 'sms' | 'link', recipient: string) => {
    const label =
      channel === 'email'
        ? 'Devis envoyé par e-mail'
        : channel === 'sms'
        ? 'Lien de signature envoyé par SMS'
        : 'Lien de signature copié';
    setState((prev) => ({
      ...prev,
      quotes: prev.quotes.map((q) =>
        q.id === id
          ? {
              ...q,
              status: q.status === 'Brouillon' ? 'Envoyé' : q.status,
              events: [makeEvent('sent', label, recipient), ...(q.events ?? [])],
            }
          : q
      ),
    }));
    notify(label);
  }, [notify]);

  const signQuote = useCallback((id: string, signatureDataUrl: string, signerName: string) => {
    const signedAt = `${formatDateFr(todayIso())} à ${nowTimeHHMM()}`;
    setState((prev) => ({
      ...prev,
      quotes: prev.quotes.map((q) =>
        q.id === id
          ? {
              ...q,
              status: 'Accepté',
              signatureDataUrl,
              signedAt,
              events: [makeEvent('signed', 'Devis signé électroniquement', `Par ${signerName}`), ...(q.events ?? [])],
            }
          : q
      ),
    }));
    notify('Devis signé et accepté !');
  }, [notify]);

  const declineQuote = useCallback((id: string, reason?: string) => {
    setState((prev) => ({
      ...prev,
      quotes: prev.quotes.map((q) =>
        q.id === id
          ? {
              ...q,
              status: 'Décliné',
              events: [makeEvent('updated', 'Devis refusé par le client', reason), ...(q.events ?? [])],
            }
          : q
      ),
    }));
    notify('Devis marqué comme décliné', 'info');
  }, [notify]);

  const addDocument = useCallback((doc: Omit<BillingDocument, 'id' | 'number'>): BillingDocument => {
    const prefix = nextDocPrefix(doc.kind);
    const seq = 120 + state.documents.filter((d) => d.kind === doc.kind).length + 1;
    const created: BillingDocument = {
      ...doc,
      id: `doc-${Date.now()}`,
      number: `${prefix}${String(seq).padStart(3, '0')}`,
      events: [makeEvent('created', 'Document créé')],
    };
    setState((prev) => ({ ...prev, documents: [created, ...prev.documents] }));
    notify(`Document ${created.number} créé`);
    return created;
  }, [state.documents, notify]);

  const updateDocument = useCallback((id: string, patch: Partial<BillingDocument>) => {
    setState((prev) => ({
      ...prev,
      documents: prev.documents.map((d) => (d.id === id ? { ...d, ...patch } : d)),
    }));
    notify('Document mis à jour');
  }, [notify]);

  const sendDocument = useCallback((id: string, channel: 'email' | 'sms' | 'link', recipient: string) => {
    const label =
      channel === 'email'
        ? 'Facture envoyée par e-mail'
        : channel === 'sms'
        ? 'Lien facture envoyé par SMS'
        : 'Lien facture copié';
    setState((prev) => ({
      ...prev,
      documents: prev.documents.map((d) =>
        d.id === id
          ? {
              ...d,
              status: d.status === 'Brouillon' ? 'Envoyé' : d.status,
              events: [makeEvent('sent', label, recipient), ...(d.events ?? [])],
            }
          : d
      ),
    }));
    notify(label);
  }, [notify]);

  const signDocument = useCallback((id: string, signatureDataUrl: string, signerName: string) => {
    const signedAt = `${formatDateFr(todayIso())} à ${nowTimeHHMM()}`;
    setState((prev) => ({
      ...prev,
      documents: prev.documents.map((d) =>
        d.id === id
          ? {
              ...d,
              signatureDataUrl,
              signedAt,
              events: [makeEvent('signed', 'Bon pour accord signé', `Par ${signerName}`), ...(d.events ?? [])],
            }
          : d
      ),
    }));
    notify('Document signé par le client !');
  }, [notify]);

  const convertQuoteToInvoice = useCallback((quoteId: string): BillingDocument | null => {
    const quote = state.quotes.find((q) => q.id === quoteId);
    if (!quote) return null;
    const contact = state.contacts.find((c) => c.id === quote.clientId);
    return addDocument({
      kind: 'invoice',
      date: todayIso(),
      dueDate: '2026-10-25',
      clientName: quote.clientName,
      clientEmail: contact?.email,
      clientPhone: contact?.phone,
      title: quote.title,
      projectId: quote.projectId,
      projectName: quote.projectName,
      quoteNumber: quote.number,
      totalHtCents: quote.totalHtCents,
      totalTtcCents: quote.totalTtcCents,
      status: 'Envoyé',
    });
  }, [state.quotes, state.contacts, addDocument]);

  const convertQuoteToProject = useCallback((quoteId: string): Project | null => {
    const quote = state.quotes.find((q) => q.id === quoteId);
    if (!quote) return null;
    const contact = state.contacts.find((c) => c.id === quote.clientId);
    const created: Project = {
      id: `p-${Date.now()}`,
      name: quote.title.slice(0, 36),
      clientId: quote.clientId,
      clientName: quote.clientName,
      address: contact?.address || 'Adresse à compléter',
      city: contact?.city || 'Lyon',
      startDate: todayIso(),
      endDate: '2026-11-30',
      progress: 0,
      status: 'En cours',
      image: '/images/project-lyon.jpg',
      managerId: 'tm-kb',
      memberIds: ['tm-kb', 'tm-tl'],
      accentColor: '#2779bd',
      budgetHtCents: quote.totalHtCents,
      laborCostCents: 0,
      subcontractCostCents: 0,
      otherCostCents: 0,
    };
    setState((prev) => ({
      ...prev,
      projects: [created, ...prev.projects],
      quotes: prev.quotes.map((q) =>
        q.id === quoteId ? { ...q, status: 'Accepté', projectId: created.id, projectName: created.name } : q
      ),
    }));
    notify(`Chantier « ${created.name} » créé`);
    return created;
  }, [state.quotes, state.contacts, notify]);

  const updateDocumentStatus = useCallback((id: string, status: InvoiceStatus) => {
    setState((prev) => ({
      ...prev,
      documents: prev.documents.map((d) => (d.id === id ? { ...d, status } : d)),
    }));
    notify(`Statut mis à jour : ${status}`);
  }, [notify]);

  const deleteDocument = useCallback((id: string) => {
    setState((prev) => ({ ...prev, documents: prev.documents.filter((d) => d.id !== id) }));
    notify('Document supprimé', 'info');
  }, [notify]);

  const saveCatalogProduct = useCallback((product: CatalogProduct) => {
    setState((prev) => {
      const exists = prev.catalog.some((item) => item.id === product.id);
      return {
        ...prev,
        catalog: exists
          ? prev.catalog.map((item) => (item.id === product.id ? product : item))
          : [product, ...prev.catalog],
      };
    });
    notify(`Produit ${product.reference} enregistré`);
  }, [notify]);

  const importCatalogProducts = useCallback((products: CatalogProduct[]) => {
    setState((prev) => ({ ...prev, catalog: [...products, ...prev.catalog] }));
    notify(`${products.length} produit(s) importé(s)`);
  }, [notify]);

  const deleteCatalogProducts = useCallback((ids: string[]) => {
    const idSet = new Set(ids);
    setState((prev) => ({ ...prev, catalog: prev.catalog.filter((item) => !idSet.has(item.id)) }));
    notify(`${ids.length} élément(s) supprimé(s)`, 'info');
  }, [notify]);

  const addCatalogTaxonomy = useCallback((kind: 'section' | 'category' | 'unit' | 'vat', value: string | number) => {
    setState((prev) => {
      if (kind === 'section' && typeof value === 'string' && !prev.catalogSections.includes(value)) {
        return { ...prev, catalogSections: [...prev.catalogSections, value] };
      }
      if (kind === 'category' && typeof value === 'string' && !prev.catalogCategories.includes(value)) {
        return { ...prev, catalogCategories: [...prev.catalogCategories, value] };
      }
      if (kind === 'unit' && typeof value === 'string' && !prev.catalogUnits.includes(value)) {
        return { ...prev, catalogUnits: [...prev.catalogUnits, value] };
      }
      if (kind === 'vat' && typeof value === 'number' && !prev.vatRates.includes(value)) {
        return { ...prev, vatRates: [...prev.vatRates, value].sort((a, b) => a - b) };
      }
      return prev;
    });
    notify('Élément ajouté');
  }, [notify]);

  const removeCatalogTaxonomy = useCallback((kind: 'section' | 'category' | 'unit' | 'vat', value: string | number) => {
    setState((prev) => {
      if (kind === 'section') return { ...prev, catalogSections: prev.catalogSections.filter((x) => x !== value) };
      if (kind === 'category') return { ...prev, catalogCategories: prev.catalogCategories.filter((x) => x !== value) };
      if (kind === 'unit') return { ...prev, catalogUnits: prev.catalogUnits.filter((x) => x !== value) };
      return { ...prev, vatRates: prev.vatRates.filter((x) => x !== value) };
    });
    notify('Élément supprimé', 'info');
  }, [notify]);

  const addProject = useCallback((project: Omit<Project, 'id'>): Project => {
    const created: Project = { ...project, id: `p-${Date.now()}` };
    setState((prev) => ({
      ...prev,
      projects: [created, ...prev.projects],
      folders: [
        ...prev.folders,
        { id: `fld-photos-${created.id}`, projectId: created.id, name: 'Photos chantier' },
        { id: `fld-plans-${created.id}`, projectId: created.id, name: 'Plans' },
        { id: `fld-docs-${created.id}`, projectId: created.id, name: 'Devis et factures' },
      ],
    }));
    notify(`Chantier « ${created.name} » ajouté`);
    return created;
  }, [notify]);

  const updateProject = useCallback((id: string, patch: Partial<Project>) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
    notify('Chantier mis à jour');
  }, [notify]);

  const updateProjectStatus = useCallback((id: string, status: ProjectStatus) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === id ? { ...p, status } : p)),
    }));
    notify(`Statut chantier : ${status}`);
  }, [notify]);

  const deleteProject = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== id),
      phases: prev.phases.filter((ph) => ph.projectId !== id),
      tasks: prev.tasks.filter((tk) => tk.projectId !== id),
      messages: prev.messages.filter((m) => m.projectId !== id),
      folders: prev.folders.filter((f) => f.projectId !== id),
      files: prev.files.filter((f) => f.projectId !== id),
      progressBillings: prev.progressBillings.filter((pb) => pb.projectId !== id),
      closureReports: prev.closureReports.filter((pv) => pv.projectId !== id),
      timeEntries: prev.timeEntries.filter((te) => te.projectId !== id),
    }));
    notify('Chantier supprimé définitivement', 'info');
  }, [notify]);

  const shiftPhase = useCallback((phaseId: string, deltaDays: number) => {
    setState((prev) => ({
      ...prev,
      phases: prev.phases.map((ph) =>
        ph.id === phaseId
          ? { ...ph, startDay: Math.max(0, Math.min(41 - ph.durationDays, ph.startDay + deltaDays)) }
          : ph
      ),
    }));
    notify('Planning mis à jour');
  }, [notify]);

  const addPhase = useCallback((phase: Omit<ProjectPhase, 'id'>) => {
    setState((prev) => ({
      ...prev,
      phases: [...prev.phases, { ...phase, id: `ph-${Date.now()}` }],
    }));
    notify('Phase ajoutée au planning');
  }, [notify]);

  const updatePhase = useCallback((phaseId: string, patch: Partial<ProjectPhase>) => {
    setState((prev) => ({
      ...prev,
      phases: prev.phases.map((ph) => (ph.id === phaseId ? { ...ph, ...patch } : ph)),
    }));
    notify('Phase mise à jour');
  }, [notify]);

  const deletePhase = useCallback((phaseId: string) => {
    setState((prev) => ({ ...prev, phases: prev.phases.filter((ph) => ph.id !== phaseId) }));
    notify('Phase supprimée', 'info');
  }, [notify]);

  const toggleTask = useCallback((taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)),
    }));
  }, []);

  const addTask = useCallback((task: Omit<ProjectTask, 'id'>) => {
    setState((prev) => ({
      ...prev,
      tasks: [{ ...task, id: `tk-${Date.now()}` }, ...prev.tasks],
    }));
    notify('Tâche ajoutée');
  }, [notify]);

  const updateTask = useCallback((taskId: string, patch: Partial<ProjectTask>) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, ...patch } : t)),
    }));
    notify('Tâche mise à jour');
  }, [notify]);

  const deleteTask = useCallback((taskId: string) => {
    setState((prev) => ({ ...prev, tasks: prev.tasks.filter((t) => t.id !== taskId) }));
    notify('Tâche supprimée', 'info');
  }, [notify]);

  const addMessage = useCallback((projectId: string, text: string, attachmentUrl?: string, attachmentName?: string) => {
    const newMsg: ProjectMessage = {
      id: `msg-${Date.now()}`,
      projectId,
      author: currentUser.name,
      authorInitials: currentUser.initials,
      authorColor: currentUser.color,
      isSelf: true,
      text,
      timestamp: `${formatDateFr(todayIso())} ${nowTimeHHMM()}`,
      attachmentUrl,
      attachmentName,
    };
    setState((prev) => ({ ...prev, messages: [...prev.messages, newMsg] }));
  }, [currentUser]);

  const addFolder = useCallback((projectId: string, name: string) => {
    const created: ProjectFolder = { id: `fld-${Date.now()}`, projectId, name };
    setState((prev) => ({ ...prev, folders: [...prev.folders, created] }));
    notify(`Dossier « ${name} » créé`);
  }, [notify]);

  const deleteFolder = useCallback((folderId: string) => {
    setState((prev) => ({
      ...prev,
      folders: prev.folders.filter((f) => f.id !== folderId),
      files: prev.files.filter((f) => f.folderId !== folderId),
    }));
    notify('Dossier supprimé', 'info');
  }, [notify]);

  const addFile = useCallback((file: Omit<ProjectFile, 'id'>) => {
    setState((prev) => ({
      ...prev,
      files: [{ ...file, id: `f-${Date.now()}` }, ...prev.files],
    }));
    notify(`Fichier « ${file.name} » ajouté`);
  }, [notify]);

  const deleteFile = useCallback((fileId: string) => {
    setState((prev) => ({ ...prev, files: prev.files.filter((f) => f.id !== fileId) }));
    notify('Fichier supprimé', 'info');
  }, [notify]);

  const addProgressBilling = useCallback((pb: Omit<ProgressBilling, 'id' | 'number'>): ProgressBilling => {
    const idx = state.progressBillings.filter((item) => item.projectId === pb.projectId).length + 1;
    const created: ProgressBilling = {
      ...pb,
      id: `av-${Date.now()}`,
      number: `AV-2026-48-${idx}`,
    };
    setState((prev) => ({ ...prev, progressBillings: [created, ...prev.progressBillings] }));
    notify(`État d’avancement ${created.number} créé`);
    return created;
  }, [state.progressBillings, notify]);

  const invoiceProgressBilling = useCallback((id: string) => {
    const pb = state.progressBillings.find((item) => item.id === id);
    if (!pb) return;
    const project = state.projects.find((p) => p.id === pb.projectId);
    const contact = state.contacts.find((c) => c.id === project?.clientId);
    setState((prev) => ({
      ...prev,
      progressBillings: prev.progressBillings.map((item) =>
        item.id === id ? { ...item, status: 'Facturé', invoiceStatus: 'Envoyé' } : item
      ),
    }));
    addDocument({
      kind: 'invoice',
      date: todayIso(),
      dueDate: '2026-10-25',
      clientName: project?.clientName ?? 'Client chantier',
      clientEmail: contact?.email,
      clientPhone: contact?.phone,
      title: `Situation ${pb.number} : ${project?.name ?? ''}`,
      projectId: pb.projectId,
      projectName: project?.name,
      quoteNumber: pb.quoteNumber,
      totalHtCents: pb.totalHtCents,
      totalTtcCents: Math.round(pb.totalHtCents * 1.1),
      status: 'Envoyé',
    });
  }, [state.progressBillings, state.projects, state.contacts, addDocument]);

  const createClosureReportForProject = useCallback((projectId: string): ClosureReport => {
    const project = state.projects.find((p) => p.id === projectId);
    const contact = state.contacts.find((c) => c.id === project?.clientId);
    const quote = state.quotes.find((q) => q.projectId === projectId);
    const seq = 15 + state.closureReports.length;
    const amountHt = quote?.totalHtCents ?? project?.budgetHtCents ?? 0;
    const created: ClosureReport = {
      id: `pv-${Date.now()}`,
      projectId,
      number: `PV-2026-${String(seq).padStart(3, '0')}`,
      createdDate: todayIso(),
      status: 'En attente de signature',
      clientName: contact?.name ?? project?.clientName ?? 'Client',
      clientAddress: project ? `${project.address}, ${project.city}` : '',
      clientEmail: contact?.email ?? '',
      clientPhone: contact?.phone ?? '',
      quoteRef: quote
        ? `Devis n° ${quote.number} du ${formatDateFr(quote.date)}`
        : 'Marché chantier',
      workPeriod: project
        ? `Du ${formatDateFr(project.startDate)} au ${formatDateFr(project.endDate)}`
        : '—',
      amountHtCents: amountHt,
      amountTtcCents: Math.round(amountHt * 1.1),
      vatRate: quote?.vatRate ?? 10,
      reservesText: '',
      signatureDataUrl: null,
      signedAt: null,
      lots:
        quote && quote.lines.length > 0
          ? quote.lines.map((l, i) => ({
              id: `pvl-${Date.now()}-${i}`,
              description: l.description,
              amountHtCents: Math.round(l.quantity * l.unitPriceCents),
              status: 'Conforme' as const,
            }))
          : [{ id: `pvl-${Date.now()}`, description: project?.name ?? 'Travaux globaux', amountHtCents: amountHt, status: 'Conforme' }],
      events: [makeEvent('created', 'Création du procès-verbal')],
    };
    setState((prev) => ({ ...prev, closureReports: [created, ...prev.closureReports] }));
    notify(`PV ${created.number} généré`);
    return created;
  }, [state.projects, state.contacts, state.quotes, state.closureReports.length, notify]);

  const sendClosureReport = useCallback((id: string, channel: 'email' | 'sms' | 'link' = 'email', recipient?: string) => {
    const label =
      channel === 'sms'
        ? 'Lien PV envoyé par SMS'
        : channel === 'link'
        ? 'Lien de signature copié'
        : 'Email envoyé';
    setState((prev) => ({
      ...prev,
      closureReports: prev.closureReports.map((pv) =>
        pv.id === id
          ? {
              ...pv,
              events: [makeEvent('sent', label, recipient ?? pv.clientEmail), ...pv.events],
            }
          : pv
      ),
    }));
    notify(label);
  }, [notify]);

  const toggleClosureLotStatus = useCallback((reportId: string, lotId: string) => {
    setState((prev) => ({
      ...prev,
      closureReports: prev.closureReports.map((pv) =>
        pv.id === reportId
          ? {
              ...pv,
              lots: pv.lots.map((l) =>
                l.id === lotId ? { ...l, status: l.status === 'Conforme' ? 'Réserve' : 'Conforme' } : l
              ),
            }
          : pv
      ),
    }));
  }, []);

  const signClosureReport = useCallback((
    reportId: string,
    payload: { withReserves: boolean; reservesText: string; signatureDataUrl: string }
  ) => {
    const ts = `${formatDateFr(todayIso())} à ${nowTimeHHMM()}`;
    setState((prev) => ({
      ...prev,
      closureReports: prev.closureReports.map((pv) =>
        pv.id === reportId
          ? {
              ...pv,
              status: payload.withReserves ? 'Signé avec réserves' : 'Signé sans réserve',
              reservesText: payload.reservesText,
              signatureDataUrl: payload.signatureDataUrl,
              signedAt: ts,
              events: [
                makeEvent(
                  'signed',
                  payload.withReserves ? 'PV signé avec réserves' : 'PV signé sans réserve',
                  `Signé électroniquement par ${pv.clientName}`
                ),
                ...pv.events,
              ],
            }
          : pv
      ),
    }));
    notify('PV de réception signé et archivé');
  }, [notify]);

  const addExpense = useCallback((expense: Omit<Expense, 'id'>) => {
    setState((prev) => ({
      ...prev,
      expenses: [{ ...expense, id: `exp-${Date.now()}` }, ...prev.expenses],
    }));
    notify('Dépense ajoutée');
  }, [notify]);

  const updateExpense = useCallback((id: string, patch: Partial<Expense>) => {
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    }));
    notify('Dépense mise à jour');
  }, [notify]);

  const updateExpenseStatus = useCallback((id: string, status: ExpenseStatus) => {
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.map((e) => (e.id === id ? { ...e, status } : e)),
    }));
    notify(`Dépense marquée : ${status}`);
  }, [notify]);

  const deleteExpense = useCallback((id: string) => {
    setState((prev) => ({ ...prev, expenses: prev.expenses.filter((e) => e.id !== id) }));
    notify('Dépense supprimée', 'info');
  }, [notify]);

  const addContact = useCallback((contact: Omit<Contact, 'id' | 'initials'>) => {
    setState((prev) => ({
      ...prev,
      contacts: [{ ...contact, id: `c-${Date.now()}`, initials: getInitials(contact.name) }, ...prev.contacts],
    }));
    notify(`Contact « ${contact.name} » créé`);
  }, [notify]);

  const updateContact = useCallback((id: string, patch: Partial<Contact>) => {
    setState((prev) => ({
      ...prev,
      contacts: prev.contacts.map((c) =>
        c.id === id ? { ...c, ...patch, initials: patch.name ? getInitials(patch.name) : c.initials } : c
      ),
    }));
    notify('Contact mis à jour');
  }, [notify]);

  const deleteContact = useCallback((id: string) => {
    setState((prev) => ({ ...prev, contacts: prev.contacts.filter((c) => c.id !== id) }));
    notify('Contact supprimé', 'info');
  }, [notify]);

  const startTimer = useCallback((projectId: string, phaseName: string, task: string) => {
    const project = state.projects.find((p) => p.id === projectId);
    const created: TimeEntry = {
      id: `te-${Date.now()}`,
      projectId,
      projectName: project?.name ?? 'Chantier',
      phaseName,
      task,
      workerId: currentUser.id,
      workerName: currentUser.name,
      workerInitials: currentUser.initials,
      workerColor: currentUser.color,
      date: todayIso(),
      startTime: nowTimeHHMM(),
      endTime: null,
      durationSeconds: 0,
      status: 'En cours',
    };
    setState((prev) => ({
      ...prev,
      timeEntries: [
        created,
        ...prev.timeEntries.map((e) =>
          e.workerId === currentUser.id && e.status === 'En cours'
            ? { ...e, status: 'Terminée' as const, endTime: nowTimeHHMM() }
            : e
        ),
      ],
    }));
    notify(`Pointage démarré pour ${currentUser.name}`);
  }, [state.projects, currentUser, notify]);

  const pauseOrResumeTimer = useCallback((entryId: string) => {
    setState((prev) => ({
      ...prev,
      timeEntries: prev.timeEntries.map((e) =>
        e.id === entryId ? { ...e, status: e.status === 'En cours' ? 'En pause' : 'En cours' } : e
      ),
    }));
  }, []);

  const stopTimer = useCallback((entryId: string) => {
    setState((prev) => ({
      ...prev,
      timeEntries: prev.timeEntries.map((e) =>
        e.id === entryId ? { ...e, status: 'Terminée', endTime: nowTimeHHMM() } : e
      ),
    }));
    notify('Pointage terminé et enregistré');
  }, [notify]);

  const addManualTimeEntry = useCallback((entry: {
    projectId: string;
    phaseName: string;
    task: string;
    workerId?: string;
    date: string;
    startTime: string;
    endTime: string;
    durationSeconds: number;
  }) => {
    const project = state.projects.find((p) => p.id === entry.projectId);
    const worker = state.team.find((m) => m.id === (entry.workerId ?? currentUser.id)) ?? currentUser;
    const created: TimeEntry = {
      id: `te-${Date.now()}`,
      projectId: entry.projectId,
      projectName: project?.name ?? 'Chantier',
      phaseName: entry.phaseName || 'Intervention',
      task: entry.task,
      workerId: worker.id,
      workerName: worker.name,
      workerInitials: worker.initials,
      workerColor: worker.color,
      date: entry.date,
      startTime: entry.startTime,
      endTime: entry.endTime,
      durationSeconds: entry.durationSeconds,
      status: 'Terminée',
    };
    setState((prev) => ({ ...prev, timeEntries: [created, ...prev.timeEntries] }));
    notify('Heures ajoutées manuellement');
  }, [state.projects, state.team, currentUser, notify]);

  const deleteTimeEntry = useCallback((entryId: string) => {
    setState((prev) => ({ ...prev, timeEntries: prev.timeEntries.filter((e) => e.id !== entryId) }));
    notify('Saisie supprimée', 'info');
  }, [notify]);

  const addOpportunity = useCallback((op: Omit<Opportunity, 'id'>) => {
    setState((prev) => ({ ...prev, opportunities: [{ ...op, id: `op-${Date.now()}` }, ...prev.opportunities] }));
    notify('Opportunité créée');
  }, [notify]);

  const updateOpportunity = useCallback((id: string, patch: Partial<Opportunity>) => {
    setState((prev) => ({
      ...prev,
      opportunities: prev.opportunities.map((o) => (o.id === id ? { ...o, ...patch } : o)),
    }));
    notify('Opportunité mise à jour');
  }, [notify]);

  const moveOpportunity = useCallback((id: string, stage: Opportunity['stage']) => {
    setState((prev) => ({
      ...prev,
      opportunities: prev.opportunities.map((o) => (o.id === id ? { ...o, stage } : o)),
    }));
  }, []);

  const deleteOpportunity = useCallback((id: string) => {
    setState((prev) => ({ ...prev, opportunities: prev.opportunities.filter((o) => o.id !== id) }));
    notify('Opportunité supprimée', 'info');
  }, [notify]);

  return (
    <DaliciaContext.Provider
      value={{
        state,
        currentUser,
        isBoss,
        hydrated,
        toasts,
        notify,
        dismissToast,
        resetDemoData,
        switchUser,
        addTeamMember,
        updateTeamMember,
        deleteTeamMember,
        updateCompany,
        addQuote,
        updateQuote,
        updateQuoteStatus,
        deleteQuote,
        sendQuote,
        signQuote,
        declineQuote,
        convertQuoteToInvoice,
        convertQuoteToProject,
        addDocument,
        updateDocument,
        updateDocumentStatus,
        deleteDocument,
        sendDocument,
        signDocument,
        saveCatalogProduct,
        importCatalogProducts,
        deleteCatalogProducts,
        addCatalogTaxonomy,
        removeCatalogTaxonomy,
        addProject,
        updateProject,
        updateProjectStatus,
        deleteProject,
        shiftPhase,
        addPhase,
        updatePhase,
        deletePhase,
        toggleTask,
        addTask,
        updateTask,
        deleteTask,
        addMessage,
        addFolder,
        deleteFolder,
        addFile,
        deleteFile,
        addProgressBilling,
        invoiceProgressBilling,
        createClosureReportForProject,
        sendClosureReport,
        toggleClosureLotStatus,
        signClosureReport,
        addExpense,
        updateExpense,
        updateExpenseStatus,
        deleteExpense,
        addContact,
        updateContact,
        deleteContact,
        startTimer,
        pauseOrResumeTimer,
        stopTimer,
        addManualTimeEntry,
        deleteTimeEntry,
        addOpportunity,
        updateOpportunity,
        moveOpportunity,
        deleteOpportunity,
      }}
    >
      {children}
    </DaliciaContext.Provider>
  );
}

export function useDalicia(): DaliciaContextValue {
  const ctx = useContext(DaliciaContext);
  if (!ctx) throw new Error('useDalicia must be used inside DaliciaProvider');
  return ctx;
}
