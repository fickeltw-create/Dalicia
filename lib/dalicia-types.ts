export type NavPage =
  | 'dashboard'
  | 'assistant'
  | 'opportunities'
  | 'messages'
  | 'contacts'
  | 'quotes'
  | 'invoices'
  | 'credit-notes'
  | 'purchase-orders'
  | 'delivery-notes'
  | 'catalog'
  | 'billing-settings'
  | 'expenses'
  | 'planning'
  | 'tasks'
  | 'projects'
  | 'profitability'
  | 'progress-billings'
  | 'closure-reports'
  | 'pointage'
  | 'visibility'
  | 'settings';

export type ProjectTab =
  | 'informations'
  | 'rentabilite'
  | 'planning'
  | 'taches'
  | 'fichiers'
  | 'feuilles-temps'
  | 'avancements'
  | 'pv';

export type QuoteStatus = 'Brouillon' | 'Envoyé' | 'Accepté' | 'Décliné';
export type InvoiceStatus = 'Brouillon' | 'Envoyé' | 'Payé' | 'Impayé';
export type ProjectStatus = 'En cours' | 'En retard' | 'Terminé' | 'Archivé';
export type ExpenseStatus = 'À valider' | 'Validée' | 'Payée' | 'Non payée';
export type DocumentKind = 'invoice' | 'credit-note' | 'purchase-order' | 'delivery-note';
export type UserRole = 'boss' | 'worker';

export type DocumentEvent = {
  id: string;
  label: string;
  detail?: string;
  timestamp: string;
  kind: 'created' | 'updated' | 'sent' | 'opened' | 'signed' | 'paid';
};

export type QuoteLine = {
  id: string;
  reference?: string;
  description: string;
  quantity: number;
  unit: string;
  unitPriceCents: number;
  vatRate: number;
};

export type Quote = {
  id: string;
  number: string;
  date: string; // ISO YYYY-MM-DD
  validUntil: string;
  clientId: string;
  clientName: string;
  owner: string;
  title: string;
  projectId?: string;
  projectName?: string;
  totalHtCents: number;
  vatRate: number;
  totalTtcCents: number;
  status: QuoteStatus;
  lines: QuoteLine[];
  signatureDataUrl?: string | null;
  signedAt?: string | null;
  events?: DocumentEvent[];
};

export type BillingDocument = {
  id: string;
  kind: DocumentKind;
  number: string;
  date: string;
  dueDate: string;
  clientName: string;
  clientEmail?: string;
  clientPhone?: string;
  title: string;
  projectId?: string;
  projectName?: string;
  quoteNumber?: string;
  totalHtCents: number;
  totalTtcCents: number;
  status: InvoiceStatus;
  signatureDataUrl?: string | null;
  signedAt?: string | null;
  events?: DocumentEvent[];
};

export type Contact = {
  id: string;
  initials: string;
  name: string;
  type: 'Particulier' | 'Professionnel' | 'Fournisseur';
  email: string;
  phone: string;
  address: string;
  city: string;
  vatNumber?: string;
  color: string;
  notes?: string;
};

export type TeamMember = {
  id: string;
  initials: string;
  name: string;
  role: string;
  accountRole: UserRole;
  email: string;
  phone?: string;
  pin?: string;
  hourlyRateCents: number;
  color: string;
  weeklyCapacityHours: number;
};

export type CatalogComponent = {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  unitPriceCents: number;
};

export type CatalogProduct = {
  id: string;
  reference: string;
  title: string;
  description: string;
  category: string;
  isComposed: boolean;
  purchasePriceCents: number | null;
  salePriceCents: number | null;
  defaultQty: number;
  unit: string;
  vatRate: number;
  image?: string;
  components: CatalogComponent[];
};

export type ProjectPhase = {
  id: string;
  projectId: string;
  name: string;
  startDay: number;
  durationDays: number;
  color: string;
  assigneeId: string;
};

export type ProjectTask = {
  id: string;
  projectId: string;
  title: string;
  assigneeId: string;
  dayOffset: number;
  dueDate: string;
  done: boolean;
  priority: 'Haute' | 'Normale' | 'Basse';
};

export type ProjectMessage = {
  id: string;
  projectId: string;
  author: string;
  authorInitials: string;
  authorColor: string;
  isSelf: boolean;
  text: string;
  timestamp: string;
  attachmentUrl?: string;
  attachmentName?: string;
};

export type ProjectFolder = {
  id: string;
  projectId: string;
  name: string;
};

export type ProjectFile = {
  id: string;
  projectId: string;
  folderId: string | null;
  name: string;
  ext: 'pdf' | 'jpeg' | 'png' | 'xlsx';
  date: string;
  sizeLabel: string;
  url?: string;
};

export type ProgressLot = {
  id: string;
  description: string;
  quantityLabel: string;
  amountHtCents: number;
  previousPct: number;
  currentPct: number;
};

export type ProgressBilling = {
  id: string;
  projectId: string;
  number: string;
  date: string;
  createdBy: string;
  createdByInitials: string;
  quoteNumber: string;
  totalHtCents: number;
  status: 'Brouillon' | 'Validé' | 'Facturé';
  invoiceStatus: 'À facturer' | 'Envoyé' | 'Payé';
  lots: ProgressLot[];
};

export type ClosureReportLot = {
  id: string;
  description: string;
  amountHtCents: number;
  status: 'Conforme' | 'Réserve';
  note?: string;
};

export type ClosureReportEvent = DocumentEvent;

export type ClosureReport = {
  id: string;
  projectId: string;
  number: string;
  createdDate: string;
  status: 'En attente de signature' | 'Signé sans réserve' | 'Signé avec réserves';
  clientName: string;
  clientAddress: string;
  clientEmail: string;
  clientPhone: string;
  quoteRef: string;
  workPeriod: string;
  amountHtCents: number;
  amountTtcCents: number;
  vatRate: number;
  reservesText: string;
  signatureDataUrl: string | null;
  signedAt: string | null;
  lots: ClosureReportLot[];
  events: ClosureReportEvent[];
};

export type Project = {
  id: string;
  name: string;
  clientId: string;
  clientName: string;
  address: string;
  city: string;
  startDate: string;
  endDate: string;
  progress: number;
  status: ProjectStatus;
  image: string;
  managerId: string;
  memberIds: string[];
  accentColor: string;
  budgetHtCents: number;
  laborCostCents: number;
  subcontractCostCents: number;
  otherCostCents: number;
};

export type Expense = {
  id: string;
  supplier: string;
  title: string;
  category: 'Matériaux' | 'Location' | 'Sous-traitance' | 'Outillage' | 'Autre';
  projectId?: string;
  projectName: string;
  date: string;
  totalHtCents: number;
  totalTtcCents: number;
  status: ExpenseStatus;
  receiptUrl?: string;
  receiptName?: string;
};

export type TimeEntry = {
  id: string;
  projectId: string;
  projectName: string;
  phaseName: string;
  task: string;
  workerId: string;
  workerName: string;
  workerInitials: string;
  workerColor: string;
  date: string;
  startTime: string;
  endTime: string | null;
  durationSeconds: number;
  status: 'En cours' | 'En pause' | 'Terminée';
};

export type Opportunity = {
  id: string;
  title: string;
  clientName: string;
  stage: 'Nouveau' | 'Visite planifiée' | 'Devis envoyé' | 'Négociation' | 'Gagné';
  valueHtCents: number;
  expectedDate: string;
  owner: string;
  notes?: string;
};

export type CompanyProfile = {
  name: string;
  shortCode: string;
  address: string;
  siret: string;
  phone: string;
  email: string;
  managerName: string;
  defaultVatRate: number;
  quoteValidityDays: number;
};

export type ExternalSignTarget =
  | { kind: 'quote'; id: string }
  | { kind: 'invoice'; id: string }
  | { kind: 'pv'; id: string };

export type DaliciaState = {
  currentUserId: string;
  company: CompanyProfile;
  contacts: Contact[];
  team: TeamMember[];
  catalog: CatalogProduct[];
  catalogSections: string[];
  catalogCategories: string[];
  catalogUnits: string[];
  vatRates: number[];
  quotes: Quote[];
  documents: BillingDocument[];
  projects: Project[];
  phases: ProjectPhase[];
  tasks: ProjectTask[];
  messages: ProjectMessage[];
  folders: ProjectFolder[];
  files: ProjectFile[];
  progressBillings: ProgressBilling[];
  closureReports: ClosureReport[];
  expenses: Expense[];
  timeEntries: TimeEntry[];
  opportunities: Opportunity[];
};
