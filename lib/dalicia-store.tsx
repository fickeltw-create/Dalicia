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
  TimeEntry,
} from './dalicia-types';
import { getInitials, nowTimeHHMM, todayIso } from './dalicia-format';

const STORAGE_KEY = 'dalicia_workspace_v2';

type ToastMessage = { id: string; text: string; tone?: 'success' | 'info' | 'warning' };

type DaliciaContextValue = {
  state: DaliciaState;
  hydrated: boolean;
  toasts: ToastMessage[];
  notify: (text: string, tone?: 'success' | 'info' | 'warning') => void;
  dismissToast: (id: string) => void;
  resetDemoData: () => void;

  // Company
  updateCompany: (patch: Partial<CompanyProfile>) => void;

  // Quotes
  addQuote: (quote: Omit<Quote, 'id' | 'number'>) => Quote;
  updateQuoteStatus: (id: string, status: QuoteStatus) => void;
  deleteQuote: (id: string) => void;
  convertQuoteToInvoice: (quoteId: string) => BillingDocument | null;
  convertQuoteToProject: (quoteId: string) => Project | null;

  // Billing documents
  addDocument: (doc: Omit<BillingDocument, 'id' | 'number'>) => BillingDocument;
  updateDocumentStatus: (id: string, status: InvoiceStatus) => void;
  deleteDocument: (id: string) => void;

  // Catalog
  saveCatalogProduct: (product: CatalogProduct) => void;
  deleteCatalogProducts: (ids: string[]) => void;
  addCatalogTaxonomy: (kind: 'section' | 'category' | 'unit' | 'vat', value: string | number) => void;

  // Projects
  addProject: (project: Omit<Project, 'id'>) => Project;
  updateProject: (id: string, patch: Partial<Project>) => void;
  updateProjectStatus: (id: string, status: ProjectStatus) => void;

  // Phases & Tasks
  shiftPhase: (phaseId: string, deltaDays: number) => void;
  addPhase: (phase: Omit<ProjectPhase, 'id'>) => void;
  toggleTask: (taskId: string) => void;
  addTask: (task: Omit<ProjectTask, 'id'>) => void;

  // Messages
  addMessage: (projectId: string, text: string, attachmentUrl?: string, attachmentName?: string) => void;

  // Files & Folders
  addFolder: (projectId: string, name: string) => void;
  addFile: (file: Omit<ProjectFile, 'id'>) => void;

  // Progress billings
  addProgressBilling: (pb: Omit<ProgressBilling, 'id' | 'number'>) => ProgressBilling;
  invoiceProgressBilling: (id: string) => void;

  // Closure reports (PV)
  sendClosureReport: (id: string) => void;
  toggleClosureLotStatus: (reportId: string, lotId: string) => void;
  signClosureReport: (
    reportId: string,
    payload: { withReserves: boolean; reservesText: string; signatureDataUrl: string }
  ) => void;

  // Expenses
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  updateExpenseStatus: (id: string, status: ExpenseStatus) => void;
  deleteExpense: (id: string) => void;

  // Contacts
  addContact: (contact: Omit<Contact, 'id' | 'initials'>) => void;
  deleteContact: (id: string) => void;

  // Time entries (Pointage)
  startTimer: (projectId: string, phaseName: string, task: string) => void;
  pauseOrResumeTimer: (entryId: string) => void;
  stopTimer: (entryId: string) => void;
  tickActiveTimers: () => void;

  // Opportunities
  addOpportunity: (op: Omit<Opportunity, 'id'>) => void;
  moveOpportunity: (id: string, stage: Opportunity['stage']) => void;
};

const DaliciaContext = createContext<DaliciaContextValue | null>(null);

function nextDocPrefix(kind: DocumentKind): string {
  if (kind === 'invoice') return 'F2026';
  if (kind === 'credit-note') return 'AV2026';
  if (kind === 'purchase-order') return 'BC2026';
  return 'BL2026';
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
    }, 3200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<DaliciaState>;
        if (parsed && Array.isArray(parsed.quotes) && Array.isArray(parsed.projects)) {
          setState({ ...SEED_STATE, ...parsed });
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
      // ignore quota errors
    }
  }, [state, hydrated]);

  // Global 1s live timer tick for active Pointage entry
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

  const resetDemoData = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    setState(SEED_STATE);
    notify('Données de démonstration réinitialisées', 'info');
  }, [notify]);

  const updateCompany = useCallback((patch: Partial<CompanyProfile>) => {
    setState((prev) => ({ ...prev, company: { ...prev.company, ...patch } }));
    notify('Paramètres enregistrés');
  }, [notify]);

  const addQuote = useCallback((quote: Omit<Quote, 'id' | 'number'>): Quote => {
    const maxNum = state.quotes.reduce((max, q) => Math.max(max, Number(q.number) || 0), 2026062);
    const created: Quote = { ...quote, id: `q-${Date.now()}`, number: String(maxNum + 1) };
    setState((prev) => ({ ...prev, quotes: [created, ...prev.quotes] }));
    notify(`Devis ${created.number} créé`);
    return created;
  }, [state.quotes, notify]);

  const updateQuoteStatus = useCallback((id: string, status: QuoteStatus) => {
    setState((prev) => ({
      ...prev,
      quotes: prev.quotes.map((q) => (q.id === id ? { ...q, status } : q)),
    }));
    notify(`Statut mis à jour : ${status}`);
  }, [notify]);

  const deleteQuote = useCallback((id: string) => {
    setState((prev) => ({ ...prev, quotes: prev.quotes.filter((q) => q.id !== id) }));
    notify('Devis supprimé', 'info');
  }, [notify]);

  const addDocument = useCallback((doc: Omit<BillingDocument, 'id' | 'number'>): BillingDocument => {
    const prefix = nextDocPrefix(doc.kind);
    const seq = 120 + state.documents.filter((d) => d.kind === doc.kind).length + 1;
    const created: BillingDocument = { ...doc, id: `doc-${Date.now()}`, number: `${prefix}${String(seq).padStart(3, '0')}` };
    setState((prev) => ({ ...prev, documents: [created, ...prev.documents] }));
    notify(`Document ${created.number} créé`);
    return created;
  }, [state.documents, notify]);

  const convertQuoteToInvoice = useCallback((quoteId: string): BillingDocument | null => {
    const quote = state.quotes.find((q) => q.id === quoteId);
    if (!quote) return null;
    const doc = addDocument({
      kind: 'invoice',
      date: todayIso(),
      dueDate: '2026-10-25',
      clientName: quote.clientName,
      title: quote.title,
      projectId: quote.projectId,
      projectName: quote.projectName,
      quoteNumber: quote.number,
      totalHtCents: quote.totalHtCents,
      totalTtcCents: quote.totalTtcCents,
      status: 'Envoyé',
    });
    return doc;
  }, [state.quotes, addDocument]);

  const convertQuoteToProject = useCallback((quoteId: string): Project | null => {
    const quote = state.quotes.find((q) => q.id === quoteId);
    if (!quote) return null;
    const created: Project = {
      id: `p-${Date.now()}`,
      name: quote.title.slice(0, 32),
      clientId: quote.clientId,
      clientName: quote.clientName,
      address: 'Adresse à compléter',
      city: 'Lyon',
      startDate: todayIso(),
      endDate: '2026-11-30',
      progress: 5,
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
  }, [state.quotes, notify]);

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

  const addProject = useCallback((project: Omit<Project, 'id'>): Project => {
    const created: Project = { ...project, id: `p-${Date.now()}` };
    setState((prev) => ({ ...prev, projects: [created, ...prev.projects] }));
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

  const shiftPhase = useCallback((phaseId: string, deltaDays: number) => {
    setState((prev) => ({
      ...prev,
      phases: prev.phases.map((ph) =>
        ph.id === phaseId
          ? { ...ph, startDay: Math.max(0, Math.min(41 - ph.durationDays, ph.startDay + deltaDays)) }
          : ph
      ),
    }));
    notify('Vos modifications ont été enregistrées');
  }, [notify]);

  const addPhase = useCallback((phase: Omit<ProjectPhase, 'id'>) => {
    setState((prev) => ({
      ...prev,
      phases: [...prev.phases, { ...phase, id: `ph-${Date.now()}` }],
    }));
    notify('Phase ajoutée au planning');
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

  const addMessage = useCallback((projectId: string, text: string, attachmentUrl?: string, attachmentName?: string) => {
    const newMsg: ProjectMessage = {
      id: `msg-${Date.now()}`,
      projectId,
      author: state.company.managerName,
      authorInitials: getInitials(state.company.managerName),
      authorColor: '#111e31',
      isSelf: true,
      text,
      timestamp: `25/09/2026 ${nowTimeHHMM()}`,
      attachmentUrl,
      attachmentName,
    };
    setState((prev) => ({ ...prev, messages: [...prev.messages, newMsg] }));
  }, [state.company.managerName]);

  const addFolder = useCallback((projectId: string, name: string) => {
    const created: ProjectFolder = { id: `fld-${Date.now()}`, projectId, name };
    setState((prev) => ({ ...prev, folders: [...prev.folders, created] }));
    notify(`Dossier « ${name} » créé`);
  }, [notify]);

  const addFile = useCallback((file: Omit<ProjectFile, 'id'>) => {
    setState((prev) => ({
      ...prev,
      files: [{ ...file, id: `f-${Date.now()}` }, ...prev.files],
    }));
    notify(`Fichier « ${file.name} » ajouté`);
  }, [notify]);

  const addProgressBilling = useCallback((pb: Omit<ProgressBilling, 'id' | 'number'>): ProgressBilling => {
    const idx = state.progressBillings.filter((item) => item.projectId === pb.projectId).length + 1;
    const created: ProgressBilling = {
      ...pb,
      id: `av-${Date.now()}`,
      number: `AV-2026-48-${idx}`,
    };
    setState((prev) => ({
      ...prev,
      progressBillings: [created, ...prev.progressBillings],
    }));
    notify(`État d’avancement ${created.number} créé`);
    return created;
  }, [state.progressBillings, notify]);

  const invoiceProgressBilling = useCallback((id: string) => {
    const pb = state.progressBillings.find((item) => item.id === id);
    if (!pb) return;
    const project = state.projects.find((p) => p.id === pb.projectId);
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
      title: `Situation ${pb.number} : ${project?.name ?? ''}`,
      projectId: pb.projectId,
      projectName: project?.name,
      quoteNumber: pb.quoteNumber,
      totalHtCents: pb.totalHtCents,
      totalTtcCents: Math.round(pb.totalHtCents * 1.1),
      status: 'Envoyé',
    });
  }, [state.progressBillings, state.projects, addDocument]);

  const sendClosureReport = useCallback((id: string) => {
    const ts = `25 septembre 2026 à ${nowTimeHHMM()}`;
    setState((prev) => ({
      ...prev,
      closureReports: prev.closureReports.map((pv) =>
        pv.id === id
          ? {
              ...pv,
              events: [
                { id: `ev-${Date.now()}`, label: 'Email envoyé', detail: `Destinataire : ${pv.clientEmail}`, timestamp: ts, kind: 'sent' },
                ...pv.events,
              ],
            }
          : pv
      ),
    }));
    notify('PV de réception envoyé au client');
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
    const ts = `25 septembre 2026 à ${nowTimeHHMM()}`;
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
                {
                  id: `ev-${Date.now()}`,
                  label: payload.withReserves ? 'PV signé avec réserves' : 'PV signé sans réserve',
                  detail: `Signé électroniquement par ${pv.clientName}`,
                  timestamp: ts,
                  kind: 'signed',
                },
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
      workerId: 'tm-sm',
      workerName: 'Sofiane Mercier',
      workerInitials: 'SM',
      workerColor: '#d97706',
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
        ...prev.timeEntries.map((e) => (e.status === 'En cours' ? { ...e, status: 'Terminée' as const, endTime: nowTimeHHMM() } : e)),
      ],
    }));
    notify('Pointage démarré');
  }, [state.projects, notify]);

  const pauseOrResumeTimer = useCallback((entryId: string) => {
    setState((prev) => ({
      ...prev,
      timeEntries: prev.timeEntries.map((e) => {
        if (e.id !== entryId) return e;
        return { ...e, status: e.status === 'En cours' ? 'En pause' : 'En cours' };
      }),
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

  const tickActiveTimers = useCallback(() => {
    // Handled automatically by interval effect
  }, []);

  const addOpportunity = useCallback((op: Omit<Opportunity, 'id'>) => {
    setState((prev) => ({ ...prev, opportunities: [{ ...op, id: `op-${Date.now()}` }, ...prev.opportunities] }));
    notify('Opportunité créée');
  }, [notify]);

  const moveOpportunity = useCallback((id: string, stage: Opportunity['stage']) => {
    setState((prev) => ({
      ...prev,
      opportunities: prev.opportunities.map((o) => (o.id === id ? { ...o, stage } : o)),
    }));
  }, []);

  return (
    <DaliciaContext.Provider
      value={{
        state,
        hydrated,
        toasts,
        notify,
        dismissToast,
        resetDemoData,
        updateCompany,
        addQuote,
        updateQuoteStatus,
        deleteQuote,
        convertQuoteToInvoice,
        convertQuoteToProject,
        addDocument,
        updateDocumentStatus,
        deleteDocument,
        saveCatalogProduct,
        deleteCatalogProducts,
        addCatalogTaxonomy,
        addProject,
        updateProject,
        updateProjectStatus,
        shiftPhase,
        addPhase,
        toggleTask,
        addTask,
        addMessage,
        addFolder,
        addFile,
        addProgressBilling,
        invoiceProgressBilling,
        sendClosureReport,
        toggleClosureLotStatus,
        signClosureReport,
        addExpense,
        updateExpenseStatus,
        deleteExpense,
        addContact,
        deleteContact,
        startTimer,
        pauseOrResumeTimer,
        stopTimer,
        tickActiveTimers,
        addOpportunity,
        moveOpportunity,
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
