'use client';

import { useEffect, useMemo, useState } from 'react';
import { supabase, type ExpenseRow, type ProjectRow, type QuoteRow, type TimeEntryRow } from '@/lib/supabase';
import { CreateQuoteModal, type NewQuoteValues } from '@/components/dalicia/create-quote-modal';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  FileCheck2,
  FilePlus2,
  FileText,
  FolderKanban,
  GalleryVerticalEnd,
  House,
  LayoutDashboard,
  ListChecks,
  Menu,
  MoreHorizontal,
  Paperclip,
  Plus,
  Receipt,
  Search,
  Settings,
  Sparkles,
  TrendingUp,
  UserRound,
  UsersRound,
  WalletCards,
  X,
  Zap,
  type LucideIcon,
} from 'lucide-react';

const projectImages = [
  'https://images.pexels.com/photos/4567374/pexels-photo-4567374.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/41306790/pexels-photo-41306790.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  'https://images.pexels.com/photos/28885519/pexels-photo-28885519.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
];

type PageKey = 'dashboard' | 'quotes' | 'projects' | 'planning' | 'expenses' | 'contacts' | 'clock';
type Status = 'Accepté' | 'Envoyé' | 'Brouillon' | 'Refusé';
type QuoteItem = { id?: string; number: string; date: string; client: string; detail: string; total: string; totalCents: number; status: Status };
type ProjectItem = { id?: string; name: string; address: string; dates: string; progress: number; image: string; color?: string; members: string[] };
type ExpenseItem = { id?: string; supplier: string; title: string; project: string; date: string; total: string; totalCents: number; status: string };
type ClockItem = { id: string; project: string; task: string; worker: string; date: string; startTime: string | null; endTime: string | null; status: string }; 

function formatMoney(cents: number): string { return new Intl.NumberFormat('fr-BE', { style: 'currency', currency: 'EUR' }).format(cents / 100); }
function formatDate(date: string): string { return new Intl.DateTimeFormat('fr-BE').format(new Date(`${date}T00:00:00`)); }
function formatProjectDates(start: string, end: string): string { return `${formatDate(start)} → ${formatDate(end)}`; }
function toStatus(value: string): Status { return value === 'Accepté' || value === 'Envoyé' || value === 'Brouillon' || value === 'Refusé' ? value : 'Brouillon'; }
function mapQuote(row: QuoteRow): QuoteItem { return { id: row.id, number: row.number, date: formatDate(row.quote_date), client: row.client, detail: row.detail, total: formatMoney(row.total_cents), totalCents: row.total_cents, status: toStatus(row.status) }; }
function mapProject(row: ProjectRow, index: number): ProjectItem { return { id: row.id, name: row.name, address: row.address, dates: formatProjectDates(row.start_date, row.end_date), progress: row.progress, image: row.image_url ?? projectImages[index % projectImages.length], members: Array.isArray(row.members) ? row.members : [] }; }
function mapExpense(row: ExpenseRow): ExpenseItem { return { id: row.id, supplier: row.supplier, title: row.title, project: row.project, date: formatDate(row.expense_date), total: formatMoney(row.total_cents), totalCents: row.total_cents, status: row.status }; }
function mapClock(row: TimeEntryRow): ClockItem { return { id: row.id, project: row.project, task: row.task, worker: row.worker, date: row.entry_date, startTime: row.start_time, endTime: row.end_time, status: row.status }; }

type NavItem = {
  label: string;
  icon: LucideIcon;
  page?: PageKey;
  badge?: string;
};

const primaryNav: NavItem[] = [
  { label: 'Assistant IA', icon: Sparkles },
  { label: 'Dashboard', icon: LayoutDashboard, page: 'dashboard' },
  { label: 'Opportunités', icon: Activity },
  { label: 'Messages', icon: Bell, badge: '3' },
  { label: 'Contacts', icon: UsersRound, page: 'contacts' },
];

const billingNav: NavItem[] = [
  { label: 'Devis', icon: FileText, page: 'quotes' },
  { label: 'Factures', icon: Receipt },
  { label: 'Factures d’avoir', icon: FileCheck2 },
  { label: 'Bons de commande', icon: Paperclip },
  { label: 'Bibliothèque d’ouvrages', icon: GalleryVerticalEnd },
];

const lowerNav: NavItem[] = [
  { label: 'Dépenses', icon: WalletCards, page: 'expenses' },
  { label: 'Planification', icon: CalendarDays, page: 'planning' },
  { label: 'Tâches', icon: ListChecks },
  { label: 'Chantiers', icon: Building2, page: 'projects' },
  { label: 'Visibilité', icon: TrendingUp },
];

const fallbackQuotes: QuoteItem[] = [
  { number: '2026047', date: '02/06/2026', client: 'Claire et Antoine Lefèvre', detail: 'Rénovation complète appartement T4', total: '29 035,60 €', totalCents: 2903560, status: 'Accepté' },
  { number: '2026046', date: '29/05/2026', client: 'Marc Rousseau', detail: 'Salle de bain clé en main', total: '12 480,00 €', totalCents: 1248000, status: 'Envoyé' },
  { number: '2026045', date: '27/05/2026', client: 'SCI Les Terrasses', detail: 'Ravalement façade et isolation', total: '38 920,50 €', totalCents: 3892050, status: 'Accepté' },
  { number: '2026044', date: '22/05/2026', client: 'Nathalie Garnier', detail: 'Cuisine ouverte, dépose cloison porteuse', total: '18 650,00 €', totalCents: 1865000, status: 'Envoyé' },
  { number: '2026043', date: '19/05/2026', client: 'Pierre et Julie Moreau', detail: 'Aménagement combles 32 m²', total: '24 310,80 €', totalCents: 2431080, status: 'Refusé' },
];

const fallbackProjects: ProjectItem[] = [
  { name: 'Rénovation T4 Lefèvre', address: '18 rue des Tilleuls, 69006 Lyon', dates: '29 juin → 25 septembre 2026', progress: 68, image: projectImages[0], color: 'blue', members: ['KB', 'TL', 'SM'] },
  { name: 'Ravalement façade', address: '57 cours Gambetta, 69003 Lyon', dates: '15 juin → 30 septembre 2026', progress: 42, image: projectImages[1], color: 'orange', members: ['KB', 'TL'] },
  { name: 'Salle de bain Rousseau', address: '24 rue des Charmettes, 69100 Villeurbanne', dates: '07 septembre → 02 octobre 2026', progress: 18, image: projectImages[2], color: 'green', members: ['SM', 'LP'] },
];

const fallbackExpenses: ExpenseItem[] = [
  { supplier: 'Matériaux BâtirPro', title: 'Plaques de plâtre & isolant', project: 'Rénovation T4 Lefèvre', date: '18/12/2026', total: '1 284,50 €', totalCents: 128450, status: 'À valider' },
  { supplier: 'LocaMat', title: 'Location échafaudage', project: 'Ravalement façade', date: '16/12/2026', total: '720,00 €', totalCents: 72000, status: 'Validée' },
  { supplier: 'Brico Dépôt', title: 'Outillage et consommables', project: 'Salle de bain Rousseau', date: '14/12/2026', total: '386,20 €', totalCents: 38620, status: 'Validée' },
];

const fallbackClock: ClockItem[] = [
  { id: 'clock-demo-1', project: 'Rénovation T4 Lefèvre', task: 'Dépose & préparation', worker: 'Thomas L.', date: '2026-12-22', startTime: '08:00', endTime: '12:00', status: 'Terminée' },
  { id: 'clock-demo-2', project: 'Salle de bain Rousseau', task: 'Pose carrelage salle de bain', worker: 'Sofiane M.', date: '2026-12-22', startTime: '13:00', endTime: null, status: 'En cours' },
];

const schedule = [
  { title: 'Dépose & préparation', project: 'Rénovation T4 Lefèvre', person: 'Thomas L.', date: 'Aujourd’hui', time: '08:00 — 12:00', color: 'bg-coral' },
  { title: 'Pose carrelage salle de bain', project: 'Salle de bain Rousseau', person: 'Sofiane M.', date: 'Aujourd’hui', time: '13:00 — 17:00', color: 'bg-sky' },
  { title: 'Ravalement façade nord', project: 'Ravalement façade', person: 'Lucas P.', date: 'Demain', time: '08:00 — 16:00', color: 'bg-amber' },
];

function formatPageTitle(page: PageKey): string {
  const titles: Record<PageKey, string> = {
    dashboard: 'Bonjour Julien',
    quotes: 'Devis',
    projects: 'Chantiers',
    planning: 'Planification',
    expenses: 'Dépenses',
    contacts: 'Contacts',
    clock: 'Pointage',
  };
  return titles[page];
}

function StatusBadge({ status }: { status: Status }) {
  const styles: Record<Status, string> = {
    Accepté: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
    Envoyé: 'bg-blue-50 text-blue-700 ring-blue-100',
    Brouillon: 'bg-slate-100 text-slate-600 ring-slate-200',
    Refusé: 'bg-rose-50 text-rose-700 ring-rose-100',
  };
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${styles[status]}`}>{status}</span>;
}

function Sidebar({ activePage, onNavigate, open, onClose }: { activePage: PageKey; onNavigate: (page: PageKey) => void; open: boolean; onClose: () => void }) {
  const [billingOpen, setBillingOpen] = useState(true);
  const [projectsOpen, setProjectsOpen] = useState(true);

  const renderItem = (item: NavItem, nested = false) => {
    const isActive = item.page === activePage;
    const Icon = item.icon;
    return (
      <button
        key={item.label}
        type="button"
        onClick={() => {
          if (item.page) onNavigate(item.page);
          onClose();
        }}
        className={`group flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[13px] font-medium transition-all ${nested ? 'pl-10 text-slate-300' : 'text-slate-300'} ${isActive ? 'bg-white/10 text-white shadow-sm' : 'hover:bg-white/5 hover:text-white'}`}
      >
        <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-sun' : 'text-slate-400 group-hover:text-slate-200'}`} strokeWidth={1.8} />
        <span className="flex-1 truncate">{item.label}</span>
        {item.badge && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-coral px-1.5 text-[10px] font-bold text-white">{item.badge}</span>}
      </button>
    );
  };

  return (
    <>
      {open && <button aria-label="Fermer le menu" type="button" onClick={onClose} className="fixed inset-0 z-30 bg-ink/50 lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[252px] flex-col bg-ink px-3 text-white shadow-2xl transition-transform duration-300 lg:static lg:translate-x-0 lg:shadow-none ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-[76px] items-center justify-between px-3">
          <button type="button" onClick={() => onNavigate('dashboard')} className="flex items-center gap-2.5 text-left">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sun text-ink shadow-lg shadow-sun/10"><Zap className="h-5 w-5 fill-current" /></span>
            <span className="text-[19px] font-bold tracking-[-0.04em]">dalicia<span className="text-sun">.</span></span>
          </button>
          <button aria-label="Fermer" type="button" onClick={onClose} className="rounded-md p-1 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"><X className="h-5 w-5" /></button>
        </div>
        <div className="mb-5 px-2">
          <button type="button" className="flex h-9 w-full items-center gap-2 rounded-lg border border-white/10 bg-white/[0.06] px-3 text-xs text-slate-400 transition hover:border-white/20 hover:text-white"><Search className="h-3.5 w-3.5" /> Rechercher <span className="ml-auto rounded border border-white/10 px-1.5 py-0.5 text-[10px] text-slate-500">⌘K</span></button>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-1 pb-5">
          {primaryNav.map((item) => renderItem(item))}
          <div className="my-4 h-px bg-white/10" />
          <button type="button" onClick={() => setBillingOpen((value) => !value)} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[13px] font-medium text-slate-300 hover:bg-white/5 hover:text-white">
            <Receipt className="h-4 w-4 text-slate-400" strokeWidth={1.8} />
            <span className="flex-1">Facturation</span>
            <ChevronDown className={`h-3.5 w-3.5 text-slate-500 transition-transform ${billingOpen ? '' : '-rotate-90'}`} />
          </button>
          {billingOpen && <div className="mt-1 space-y-0.5 border-l border-white/10">{billingNav.map((item) => renderItem(item, true))}</div>}
          <div className="mt-4 space-y-1">{lowerNav.map((item) => item.label === 'Chantiers' ? (
            <div key={item.label}>
              <button type="button" onClick={() => setProjectsOpen((value) => !value)} className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[13px] font-medium transition ${activePage === 'projects' ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`}>
                <item.icon className={`h-4 w-4 ${activePage === 'projects' ? 'text-sun' : 'text-slate-400'}`} strokeWidth={1.8} /><span className="flex-1">Chantiers</span><ChevronDown className={`h-3.5 w-3.5 text-slate-500 transition-transform ${projectsOpen ? '' : '-rotate-90'}`} />
              </button>
              {projectsOpen && <div className="mt-1 space-y-0.5 border-l border-white/10"><button type="button" onClick={() => { onNavigate('projects'); onClose(); }} className="w-full px-10 py-1.5 text-left text-xs text-slate-400 hover:text-white">Tous les chantiers</button><button type="button" onClick={() => { onNavigate('projects'); onClose(); }} className="w-full px-10 py-1.5 text-left text-xs text-slate-400 hover:text-white">Rentabilité générale</button></div>}
            </div>
          ) : renderItem(item))}</div>
        </nav>
        <div className="space-y-1 border-t border-white/10 px-1 pt-3">
          <button type="button" className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[13px] font-medium text-slate-300 hover:bg-white/5 hover:text-white"><Settings className="h-4 w-4 text-slate-400" /> Paramètres <ChevronDown className="ml-auto h-3.5 w-3.5 text-slate-500" /></button>
          <button type="button" className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left hover:bg-white/5"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-sun text-xs font-bold text-ink">JD</span><span className="flex-1"><span className="block text-xs font-semibold text-white">Julien Dupont</span><span className="block text-[11px] text-slate-400">Administrateur</span></span><MoreHorizontal className="h-4 w-4 text-slate-500" /></button>
        </div>
      </aside>
    </>
  );
}

function Header({ page, onMenu, onCreate }: { page: PageKey; onMenu: () => void; onCreate: () => void }) {
  return (
    <header className="flex items-center justify-between gap-4 border-b border-line bg-white/90 px-5 py-4 backdrop-blur md:px-8 lg:px-10">
      <div className="flex items-center gap-3"><button aria-label="Ouvrir le menu" type="button" onClick={onMenu} className="rounded-lg p-2 text-ink hover:bg-mist lg:hidden"><Menu className="h-5 w-5" /></button><div><p className="hidden text-xs font-medium text-slate-400 sm:block">Mardi 22 décembre 2026</p><h1 className="text-xl font-bold tracking-[-0.03em] text-ink sm:text-[25px]">{formatPageTitle(page)}</h1></div></div>
      <div className="flex items-center gap-2 sm:gap-3"><button aria-label="Notifications" type="button" className="relative rounded-lg p-2.5 text-slate-500 transition hover:bg-mist hover:text-ink"><Bell className="h-[18px] w-[18px]" strokeWidth={1.8} /><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-coral ring-2 ring-white" /></button><div className="hidden h-7 w-px bg-line sm:block" /><button type="button" onClick={onCreate} className="inline-flex h-10 items-center gap-2 rounded-lg bg-sun px-3.5 text-sm font-semibold text-ink shadow-sm transition hover:-translate-y-0.5 hover:bg-sun-dark"><Plus className="h-4 w-4" /> <span className="hidden sm:inline">Créer</span></button></div>
    </header>
  );
}

function StatCard({ label, value, change, direction, icon: Icon, accent }: { label: string; value: string; change: string; direction: 'up' | 'down'; icon: LucideIcon; accent: 'blue' | 'green' | 'orange' | 'navy' }) {
  const accents: Record<typeof accent, string> = { blue: 'bg-sky-soft text-sky', green: 'bg-emerald-50 text-emerald-600', orange: 'bg-orange-50 text-orange-500', navy: 'bg-slate-100 text-ink' };
  return <div className="rounded-xl border border-line bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-card-hover"><div className="flex items-start justify-between"><span className={`flex h-9 w-9 items-center justify-center rounded-lg ${accents[accent]}`}><Icon className="h-[18px] w-[18px]" strokeWidth={1.8} /></span><span className={`inline-flex items-center gap-0.5 rounded-full px-2 py-1 text-[11px] font-semibold ${direction === 'up' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-600'}`}>{direction === 'up' ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}{change}</span></div><p className="mt-5 text-[13px] font-medium text-slate-500">{label}</p><p className="mt-1 text-[25px] font-bold tracking-[-0.04em] text-ink">{value}</p></div>;
}

function RevenueChart() {
  const bars = [35, 48, 42, 70, 58, 66, 78, 54, 61, 82, 72, 91];
  return <div className="mt-5 flex h-[185px] items-end gap-2 sm:gap-3"><div className="flex h-full flex-col justify-between pb-1 text-[10px] text-slate-400"><span>40k</span><span>30k</span><span>20k</span><span>10k</span><span>0</span></div><div className="relative flex h-full flex-1 items-end justify-between gap-1 border-b border-line bg-[linear-gradient(to_bottom,transparent_24%,#edf0f2_25%,transparent_26%,transparent_49%,#edf0f2_50%,transparent_51%,transparent_74%,#edf0f2_75%,transparent_76%)] px-1"><div className="pointer-events-none absolute left-0 right-0 top-[26%] border-t border-dashed border-coral/70" /><span className="pointer-events-none absolute right-1 top-[22%] rounded bg-coral px-1.5 py-0.5 text-[10px] font-semibold text-white">Objectif</span>{bars.map((height, index) => <div key={index} className="group flex h-full flex-1 items-end"><div className={`w-full rounded-t-sm transition-all duration-500 group-hover:bg-ink ${index === 10 ? 'bg-sky' : 'bg-sky/25'}`} style={{ height: `${height}%` }} /></div>)}</div></div>;
}

function Dashboard({ onNavigate, onCreate, quotes }: { onNavigate: (page: PageKey) => void; onCreate: () => void; quotes: QuoteItem[] }) {
  return <div className="space-y-7"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="max-w-xl text-sm leading-6 text-slate-500">Voici ce qui se passe dans votre entreprise aujourd’hui.</p></div><div className="flex gap-2"><button type="button" onClick={() => onCreate()} className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm font-semibold text-ink transition hover:border-slate-300 hover:bg-mist"><Sparkles className="h-4 w-4 text-sky" /> Créer avec l’IA</button><button type="button" onClick={onCreate} className="inline-flex items-center gap-2 rounded-lg bg-ink px-3.5 py-2.5 text-sm font-semibold text-white transition hover:bg-ink-light"><Plus className="h-4 w-4 text-sun" /> Nouveau devis</button></div></div><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><StatCard label="Chiffre d’affaires" value="84 230 €" change="12,8 %" direction="up" icon={CircleDollarSign} accent="blue" /><StatCard label="Encaissé ce mois" value="32 480 €" change="8,4 %" direction="up" icon={WalletCards} accent="green" /><StatCard label="Devis en attente" value="18 650 €" change="3 devis" direction="down" icon={FileText} accent="orange" /><StatCard label="Chantiers en cours" value="8" change="2 nouveaux" direction="up" icon={BriefcaseBusiness} accent="navy" /></div><div className="grid gap-5 xl:grid-cols-[1.4fr_0.6fr]"><section className="rounded-xl border border-line bg-white p-5 shadow-card sm:p-6"><div className="flex items-start justify-between"><div><h2 className="text-base font-bold text-ink">Activité commerciale</h2><p className="mt-1 text-xs text-slate-500">Chiffre d’affaires prévisionnel · 2026</p></div><button type="button" className="flex items-center gap-1 rounded-lg border border-line px-2.5 py-2 text-xs font-semibold text-slate-600 hover:bg-mist">Cette année <ChevronDown className="h-3.5 w-3.5" /></button></div><RevenueChart /><div className="mt-4 grid grid-cols-3 gap-3 border-t border-line pt-4"><div><p className="text-[11px] text-slate-500">Prévisionnel</p><p className="mt-1 text-sm font-bold text-ink">126 480 €</p></div><div><p className="text-[11px] text-slate-500">Déjà facturé</p><p className="mt-1 text-sm font-bold text-ink">84 230 €</p></div><div><p className="text-[11px] text-slate-500">Taux de signature</p><p className="mt-1 text-sm font-bold text-emerald-600">72,4 %</p></div></div></section><section className="rounded-xl border border-line bg-ink p-5 text-white shadow-card sm:p-6"><div className="flex items-start justify-between"><div><p className="text-xs font-medium text-slate-400">Rentabilité globale</p><p className="mt-2 text-3xl font-bold tracking-[-0.04em]">24,6 %</p></div><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-sun"><TrendingUp className="h-4 w-4" /></span></div><div className="mt-8 flex items-center justify-center"><div className="relative flex h-36 w-36 items-center justify-center rounded-full" style={{ background: 'conic-gradient(#f7c948 0 24.6%, rgba(255,255,255,0.11) 24.6% 100%)' }}><div className="flex h-24 w-24 items-center justify-center rounded-full bg-ink"><span className="text-xl font-bold">+19,2k</span></div></div></div><div className="mt-8 border-t border-white/10 pt-4"><div className="flex items-center justify-between text-xs"><span className="text-slate-400">Marge nette ce mois</span><span className="font-semibold text-sun">+4,8 %</span></div><div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full w-[68%] rounded-full bg-sun" /></div></div></section></div><div className="grid gap-5 xl:grid-cols-[1.35fr_0.65fr]"><section className="overflow-hidden rounded-xl border border-line bg-white shadow-card"><div className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-6"><div><h2 className="text-base font-bold text-ink">Devis à suivre</h2><p className="mt-1 text-xs text-slate-500">Les dernières propositions envoyées</p></div><button type="button" onClick={() => onNavigate('quotes')} className="text-xs font-semibold text-sky hover:text-ink">Voir tous les devis <ChevronRight className="ml-1 inline h-3.5 w-3.5" /></button></div><div className="overflow-x-auto"><table className="w-full min-w-[650px] text-left text-sm"><thead className="bg-mist text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400"><tr><th className="px-5 py-3 font-semibold">Référence</th><th className="px-5 py-3 font-semibold">Client</th><th className="px-5 py-3 font-semibold">Montant</th><th className="px-5 py-3 font-semibold">Statut</th></tr></thead><tbody className="divide-y divide-line">{quotes.slice(0, 4).map((quote) => <tr key={quote.number} className="transition hover:bg-mist/60"><td className="px-5 py-3.5 font-semibold text-ink">#{quote.number}</td><td className="px-5 py-3.5"><p className="font-medium text-ink">{quote.client}</p><p className="mt-0.5 text-xs text-slate-400">{quote.detail}</p></td><td className="px-5 py-3.5 font-semibold text-ink">{quote.total}</td><td className="px-5 py-3.5"><StatusBadge status={quote.status} /></td></tr>)}</tbody></table></div></section><section className="rounded-xl border border-line bg-white p-5 shadow-card sm:p-6"><div className="flex items-center justify-between"><div><h2 className="text-base font-bold text-ink">Aujourd’hui</h2><p className="mt-1 text-xs text-slate-500">Votre activité terrain</p></div><button type="button" onClick={() => onNavigate('planning')} className="rounded-lg p-1.5 text-slate-400 hover:bg-mist hover:text-ink"><MoreHorizontal className="h-4 w-4" /></button></div><div className="mt-5 space-y-4">{schedule.slice(0, 3).map((item) => <div key={item.title} className="flex gap-3"><span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${item.color}`} /><div className="min-w-0 flex-1"><div className="flex justify-between gap-2"><p className="truncate text-sm font-semibold text-ink">{item.title}</p><span className="shrink-0 text-[11px] font-medium text-slate-400">{item.time.split(' — ')[0]}</span></div><p className="mt-1 truncate text-xs text-slate-500">{item.project} · {item.person}</p></div></div>)}</div><button type="button" onClick={() => onNavigate('planning')} className="mt-6 w-full rounded-lg border border-line py-2.5 text-xs font-semibold text-ink transition hover:bg-mist">Ouvrir le planning</button></section></div></div>;
}

function QuotesPage({ onCreate, quotes }: { onCreate: () => void; quotes: QuoteItem[] }) {
  const [filter, setFilter] = useState<'Tous' | Status>('Tous');
  const [search, setSearch] = useState('');
  const filteredQuotes = useMemo(() => quotes.filter((quote) => (filter === 'Tous' || quote.status === filter) && `${quote.client} ${quote.detail} ${quote.number}`.toLowerCase().includes(search.toLowerCase())), [filter, search]);
  return <div className="space-y-5"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><p className="text-sm text-slate-500">Gérez vos propositions commerciales et suivez vos signatures.</p></div><div className="flex gap-2"><button type="button" onClick={onCreate} className="inline-flex items-center gap-2 rounded-lg border border-sky/30 bg-white px-3.5 py-2.5 text-sm font-semibold text-sky transition hover:bg-sky-soft"><Sparkles className="h-4 w-4" /> Créer avec l’IA</button><button type="button" onClick={onCreate} className="inline-flex items-center gap-2 rounded-lg bg-sun px-3.5 py-2.5 text-sm font-semibold text-ink transition hover:bg-sun-dark"><Plus className="h-4 w-4" /> Créer un devis</button></div></div><div className="flex flex-col justify-between gap-3 rounded-xl border border-line bg-white p-3 shadow-card sm:flex-row sm:items-center"><div className="flex gap-1 overflow-x-auto">{(['Tous', 'Brouillon', 'Envoyé', 'Accepté', 'Refusé'] as const).map((item) => <button key={item} type="button" onClick={() => setFilter(item)} className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition ${filter === item ? 'bg-ink text-white' : 'text-slate-500 hover:bg-mist hover:text-ink'}`}>{item}{item === 'Tous' && <span className="ml-1.5 text-[10px] opacity-60">24</span>}</button>)}</div><label className="flex h-9 min-w-0 items-center gap-2 rounded-lg border border-line px-3 text-xs text-slate-400 sm:w-72"><Search className="h-3.5 w-3.5 shrink-0" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Rechercher un devis..." className="w-full bg-transparent text-xs text-ink outline-none placeholder:text-slate-400" /></label></div><div className="overflow-hidden rounded-xl border border-line bg-white shadow-card"><div className="flex items-center justify-between border-b border-line px-5 py-4"><div><h2 className="text-sm font-bold text-ink">Tous les devis <span className="ml-1 font-normal text-slate-400">{filteredQuotes.length}</span></h2></div><button type="button" className="flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-2 text-xs font-semibold text-slate-600 hover:bg-mist"><SlidersIcon /> Filtrer</button></div><div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left"><thead className="bg-mist text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400"><tr><th className="px-5 py-3 font-semibold">Numéro</th><th className="px-5 py-3 font-semibold">Date</th><th className="px-5 py-3 font-semibold">Contact</th><th className="px-5 py-3 font-semibold">Titre / Chantier</th><th className="px-5 py-3 text-right font-semibold">Total TTC</th><th className="px-5 py-3 text-right font-semibold">Statut</th><th className="w-10 px-3" /></tr></thead><tbody className="divide-y divide-line">{filteredQuotes.map((quote) => <tr key={quote.number} className="group transition hover:bg-mist/60"><td className="px-5 py-4 text-sm font-bold text-ink">{quote.number}</td><td className="px-5 py-4 text-sm text-slate-500">{quote.date}<span className="mt-0.5 block text-[10px] text-slate-400">02/07/2026</span></td><td className="px-5 py-4"><p className="text-sm font-semibold text-ink">{quote.client}</p><p className="mt-0.5 text-[11px] text-slate-400">Responsable : Julien D.</p></td><td className="px-5 py-4 text-sm text-slate-600">{quote.detail}</td><td className="px-5 py-4 text-right text-sm font-bold text-ink">{quote.total}</td><td className="px-5 py-4 text-right"><StatusBadge status={quote.status} /></td><td className="px-3 py-4 text-right"><button type="button" className="rounded-md p-1.5 text-slate-400 opacity-0 transition group-hover:opacity-100 hover:bg-white hover:text-ink"><MoreHorizontal className="h-4 w-4" /></button></td></tr>)}{filteredQuotes.length === 0 && <tr><td colSpan={7} className="px-5 py-16 text-center text-sm text-slate-500">Aucun devis ne correspond à votre recherche.</td></tr>}</tbody></table></div></div></div>;
}

function SlidersIcon() { return <span className="flex h-3.5 w-3.5 flex-col justify-center gap-0.5"><span className="block h-px w-3 bg-current" /><span className="ml-1 block h-px w-2 bg-current" /><span className="ml-2 block h-px w-1 bg-current" /></span>; }

function ProjectsPage({ projects, onCreate }: { projects: ProjectItem[]; onCreate: () => void }) {
  const [view, setView] = useState<'grid' | 'list'>('grid');
  return <div className="space-y-5"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><p className="text-sm text-slate-500">Retrouvez tous vos chantiers, leur avancement et les équipes mobilisées.</p><button type="button" onClick={onCreate} className="inline-flex items-center gap-2 self-start rounded-lg bg-sun px-3.5 py-2.5 text-sm font-semibold text-ink transition hover:bg-sun-dark"><Plus className="h-4 w-4" /> Ajouter un chantier</button></div><div className="flex flex-col justify-between gap-3 rounded-xl border border-line bg-white p-3 shadow-card sm:flex-row"><div className="flex items-center gap-1"><button type="button" className="rounded-lg bg-ink px-3 py-2 text-xs font-semibold text-white">En cours <span className="ml-1 opacity-60">8</span></button><button type="button" className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-500 hover:bg-mist">Terminés <span className="ml-1 text-slate-400">12</span></button><button type="button" className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-500 hover:bg-mist">Tous</button></div><div className="flex gap-2"><label className="flex h-9 min-w-0 items-center gap-2 rounded-lg border border-line px-3 text-xs text-slate-400 sm:w-72"><Search className="h-3.5 w-3.5 shrink-0" /><input placeholder="Rechercher un chantier..." className="w-full bg-transparent text-xs text-ink outline-none placeholder:text-slate-400" /></label><div className="flex rounded-lg border border-line p-0.5"><button type="button" onClick={() => setView('grid')} className={`rounded-md p-2 ${view === 'grid' ? 'bg-mist text-ink' : 'text-slate-400'}`}><GalleryVerticalEnd className="h-4 w-4" /></button><button type="button" onClick={() => setView('list')} className={`rounded-md p-2 ${view === 'list' ? 'bg-mist text-ink' : 'text-slate-400'}`}><ListChecks className="h-4 w-4" /></button></div></div></div>{view === 'grid' ? <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{projects.map((project) => <article key={project.name} className="group overflow-hidden rounded-xl border border-line bg-white shadow-card transition hover:-translate-y-1 hover:shadow-card-hover"><div className="relative h-44 overflow-hidden"><img src={project.image} alt={project.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /><div className="absolute inset-0 bg-gradient-to-t from-ink/45 to-transparent" /><span className="absolute left-4 top-4 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold text-ink backdrop-blur">En cours</span><button type="button" aria-label="Plus d'options" className="absolute right-3 top-3 rounded-lg bg-white/90 p-2 text-ink backdrop-blur"><MoreHorizontal className="h-4 w-4" /></button></div><div className="p-4"><div className="flex items-start justify-between gap-3"><div><h2 className="text-[15px] font-bold text-ink">{project.name}</h2><p className="mt-1.5 flex items-start gap-1.5 text-xs leading-5 text-slate-500"><House className="mt-0.5 h-3.5 w-3.5 shrink-0" />{project.address}</p></div><span className="text-sm font-bold text-sky">{project.progress}%</span></div><p className="mt-3 text-[11px] font-medium text-slate-400">{project.dates}</p><div className="mt-3 h-1.5 overflow-hidden rounded-full bg-mist"><div className="h-full rounded-full bg-sky transition-all" style={{ width: `${project.progress}%` }} /></div><div className="mt-4 flex items-center justify-between border-t border-line pt-3"><div className="flex -space-x-1.5">{project.members.map((member, index) => <span key={member} className={`flex h-6 w-6 items-center justify-center rounded-full border-2 border-white text-[9px] font-bold text-white ${index === 0 ? 'bg-sky' : index === 1 ? 'bg-coral' : 'bg-emerald-500'}`}>{member}</span>)}</div><button type="button" className="text-xs font-semibold text-slate-500 hover:text-ink">Voir le chantier <ChevronRight className="ml-0.5 inline h-3.5 w-3.5" /></button></div></div></article>)}</div> : <div className="overflow-hidden rounded-xl border border-line bg-white shadow-card"><div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left"><thead className="bg-mist text-[10px] uppercase tracking-[0.08em] text-slate-400"><tr><th className="px-5 py-3">Chantier</th><th className="px-5 py-3">Adresse</th><th className="px-5 py-3">Dates</th><th className="px-5 py-3">Avancement</th><th className="px-5 py-3" /></tr></thead><tbody className="divide-y divide-line">{projects.map((project) => <tr key={project.name} className="hover:bg-mist/60"><td className="px-5 py-4 text-sm font-semibold text-ink">{project.name}</td><td className="px-5 py-4 text-sm text-slate-500">{project.address}</td><td className="px-5 py-4 text-xs text-slate-500">{project.dates}</td><td className="px-5 py-4"><div className="flex items-center gap-3"><div className="h-1.5 w-20 rounded-full bg-mist"><div className="h-full rounded-full bg-sky" style={{ width: `${project.progress}%` }} /></div><span className="text-xs font-semibold text-ink">{project.progress}%</span></div></td><td className="px-5 py-4 text-right"><ChevronRight className="ml-auto h-4 w-4 text-slate-400" /></td></tr>)}</tbody></table></div></div>}</div>;
}

function PlanningPage() {
  const days = ['Lun 21', 'Mar 22', 'Mer 23', 'Jeu 24', 'Ven 25'];
  return <div className="space-y-5"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><p className="text-sm text-slate-500">Organisez les phases et visualisez la charge de votre équipe.</p><div className="flex gap-2"><button type="button" className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-3 py-2.5 text-xs font-semibold text-ink hover:bg-mist"><CalendarDays className="h-4 w-4" /> Cette semaine <ChevronDown className="h-3.5 w-3.5" /></button><button type="button" className="inline-flex items-center gap-2 rounded-lg bg-sun px-3 py-2.5 text-xs font-semibold text-ink hover:bg-sun-dark"><Plus className="h-4 w-4" /> Ajouter une tâche</button></div></div><div className="rounded-xl border border-line bg-white p-4 shadow-card sm:p-5"><div className="flex items-center justify-between border-b border-line pb-4"><div className="flex items-center gap-3"><button type="button" className="rounded-lg border border-line p-2 text-slate-500 hover:bg-mist"><ChevronRight className="h-4 w-4 rotate-180" /></button><button type="button" className="rounded-lg border border-line p-2 text-slate-500 hover:bg-mist"><ChevronRight className="h-4 w-4" /></button><span className="text-sm font-bold text-ink">21 — 27 décembre 2026</span></div><div className="hidden items-center gap-4 text-xs text-slate-500 sm:flex"><span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-coral" /> Préparation</span><span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-sky" /> Travaux</span><span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber" /> Finitions</span></div></div><div className="mt-5 overflow-x-auto"><div className="min-w-[760px]"><div className="grid grid-cols-[180px_repeat(5,1fr)] border-b border-line"><div className="px-3 pb-3 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">Chantiers & tâches</div>{days.map((day, index) => <div key={day} className={`border-l border-line px-3 pb-3 text-center text-xs font-semibold ${index === 1 ? 'text-sky' : 'text-slate-500'}`}>{day}{index === 1 && <span className="mx-auto mt-1 block h-1 w-1 rounded-full bg-sky" />}</div>)}</div><div className="relative"><div className="absolute bottom-0 left-[38%] top-0 border-l-2 border-dashed border-coral/60" /><div className="absolute left-[38%] top-1 rounded bg-coral px-1.5 py-0.5 text-[9px] font-bold text-white">AUJOURD’HUI</div>{['Rénovation T4 Lefèvre', 'Salle de bain Rousseau', 'Ravalement façade'].map((project, projectIndex) => <div key={project} className="grid min-h-[128px] grid-cols-[180px_repeat(5,1fr)] border-b border-line"><div className="px-3 py-5"><p className="text-xs font-bold text-ink">{project}</p><p className="mt-1 text-[10px] text-slate-400">{projectIndex === 0 ? 'Thomas L. · 3 tâches' : projectIndex === 1 ? 'Sofiane M. · 2 tâches' : 'Lucas P. · 4 tâches'}</p></div><div className="relative border-l border-line" />{[0, 1, 2, 3].map((col) => <div key={col} className="relative border-l border-line" />)}<div className={`absolute top-12 h-11 rounded-lg px-3 py-2 text-[11px] font-semibold text-ink shadow-sm ${projectIndex === 0 ? 'left-[19%] w-[34%] bg-coral/20 ring-1 ring-coral/30' : projectIndex === 1 ? 'left-[42%] w-[25%] bg-sky/20 ring-1 ring-sky/30' : 'left-[57%] w-[31%] bg-amber/25 ring-1 ring-amber/30'}`}><span className="block truncate">{projectIndex === 0 ? 'Dépose & préparation' : projectIndex === 1 ? 'Pose carrelage' : 'Ravalement façade nord'}</span><span className="mt-1 block text-[10px] font-normal text-slate-500">{projectIndex === 0 ? '08:00 — 12:00' : '13:00 — 17:00'}</span></div></div>)}</div></div></div></div><div className="grid gap-4 lg:grid-cols-3">{schedule.map((item) => <div key={item.title} className="rounded-xl border border-line bg-white p-4 shadow-card"><div className="flex items-start gap-3"><span className={`mt-1 h-2.5 w-2.5 rounded-full ${item.color}`} /><div><p className="text-sm font-bold text-ink">{item.title}</p><p className="mt-1 text-xs text-slate-500">{item.project}</p><p className="mt-3 text-xs font-semibold text-slate-600">{item.date} · {item.time}</p><div className="mt-3 flex items-center gap-2 text-xs text-slate-500"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-sky-soft text-[9px] font-bold text-sky">{item.person.split(' ').map((part) => part[0]).join('')}</span>{item.person}</div></div></div></div>)}</div></div>;
}

function ExpensesPage({ expenses, onCreate }: { expenses: ExpenseItem[]; onCreate: () => void }) {
  return <div className="space-y-5"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><p className="text-sm text-slate-500">Centralisez vos achats et mesurez leur impact sur chaque chantier.</p><button type="button" onClick={onCreate} className="inline-flex items-center gap-2 self-start rounded-lg bg-sun px-3.5 py-2.5 text-sm font-semibold text-ink hover:bg-sun-dark"><Plus className="h-4 w-4" /> Ajouter une dépense</button></div><div className="grid gap-4 sm:grid-cols-3"><StatCard label="Dépenses du mois" value="8 426 €" change="5,2 %" direction="down" icon={WalletCards} accent="orange" /><StatCard label="À valider" value="1 284 €" change="4 factures" direction="up" icon={FileCheck2} accent="blue" /><StatCard label="Coût moyen / chantier" value="1 053 €" change="2,1 %" direction="down" icon={CircleDollarSign} accent="navy" /></div><div className="overflow-hidden rounded-xl border border-line bg-white shadow-card"><div className="flex items-center justify-between border-b border-line px-5 py-4"><div><h2 className="text-sm font-bold text-ink">Dernières dépenses</h2><p className="mt-1 text-xs text-slate-500">Factures fournisseurs et achats liés à vos chantiers</p></div><button type="button" className="flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-2 text-xs font-semibold text-slate-600 hover:bg-mist"><Paperclip className="h-3.5 w-3.5" /> Importer une facture</button></div><div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left"><thead className="bg-mist text-[10px] uppercase tracking-[0.08em] text-slate-400"><tr><th className="px-5 py-3">Fournisseur</th><th className="px-5 py-3">Désignation</th><th className="px-5 py-3">Chantier</th><th className="px-5 py-3">Date</th><th className="px-5 py-3 text-right">Montant</th><th className="px-5 py-3 text-right">Statut</th></tr></thead><tbody className="divide-y divide-line">{expenses.map((expense) => <tr key={expense.title} className="hover:bg-mist/60"><td className="px-5 py-4 text-sm font-semibold text-ink">{expense.supplier}</td><td className="px-5 py-4 text-sm text-slate-600">{expense.title}</td><td className="px-5 py-4 text-xs text-slate-500">{expense.project}</td><td className="px-5 py-4 text-xs text-slate-500">{expense.date}</td><td className="px-5 py-4 text-right text-sm font-bold text-ink">{expense.total}</td><td className="px-5 py-4 text-right"><span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${expense.status === 'Validée' ? 'bg-emerald-50 text-emerald-700' : 'bg-orange-50 text-orange-600'}`}>{expense.status}</span></td></tr>)}</tbody></table></div></div></div>;
}

function ContactsPage() {
  const contacts = [{ initials: 'CL', name: 'Claire Lefèvre', detail: 'Particulier · 3 documents', color: 'bg-sky' }, { initials: 'MR', name: 'Marc Rousseau', detail: 'Particulier · 1 chantier', color: 'bg-coral' }, { initials: 'ST', name: 'SCI Les Terrasses', detail: 'Professionnel · 2 chantiers', color: 'bg-emerald-500' }, { initials: 'NG', name: 'Nathalie Garnier', detail: 'Particulier · 1 devis', color: 'bg-amber' }];
  return <div className="space-y-5"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><p className="text-sm text-slate-500">Vos clients, partenaires et fournisseurs au même endroit.</p><button type="button" className="inline-flex items-center gap-2 self-start rounded-lg bg-sun px-3.5 py-2.5 text-sm font-semibold text-ink hover:bg-sun-dark"><Plus className="h-4 w-4" /> Ajouter un contact</button></div><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{contacts.map((contact) => <div key={contact.name} className="rounded-xl border border-line bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-card-hover"><div className="flex items-start justify-between"><span className={`flex h-11 w-11 items-center justify-center rounded-full ${contact.color} text-xs font-bold text-white`}>{contact.initials}</span><button type="button" className="text-slate-400 hover:text-ink"><MoreHorizontal className="h-4 w-4" /></button></div><h2 className="mt-5 text-sm font-bold text-ink">{contact.name}</h2><p className="mt-1 text-xs text-slate-500">{contact.detail}</p><button type="button" className="mt-5 flex w-full items-center justify-center gap-1 rounded-lg border border-line py-2 text-xs font-semibold text-slate-600 hover:bg-mist">Voir la fiche <ChevronRight className="h-3.5 w-3.5" /></button></div>)}</div></div>;
}

function CreateModal({ onClose }: { onClose: () => void }) {
  const [created, setCreated] = useState(false);
  return <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/45 p-0 backdrop-blur-sm sm:items-center sm:p-6"><div className="w-full max-w-lg rounded-t-2xl bg-white p-6 shadow-2xl sm:rounded-2xl sm:p-7"><div className="flex items-start justify-between"><div><p className="text-xs font-semibold uppercase tracking-[0.12em] text-sky">Nouveau document</p><h2 className="mt-1 text-xl font-bold tracking-[-0.03em] text-ink">Créer un devis</h2><p className="mt-1 text-sm text-slate-500">Préparez une proposition claire pour votre prochain client.</p></div><button aria-label="Fermer" type="button" onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-mist hover:text-ink"><X className="h-5 w-5" /></button></div>{created ? <div className="py-10 text-center"><span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"><Check className="h-6 w-6" /></span><h3 className="mt-4 text-lg font-bold text-ink">Devis créé avec succès</h3><p className="mt-2 text-sm text-slate-500">Le devis #2026048 est prêt à être complété.</p><button type="button" onClick={onClose} className="mt-6 rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white hover:bg-ink-light">Continuer</button></div> : <><div className="mt-7 space-y-4"><label className="block"><span className="mb-1.5 block text-xs font-semibold text-ink">Client</span><div className="flex items-center gap-2 rounded-lg border border-line px-3 py-2.5"><Search className="h-4 w-4 text-slate-400" /><input placeholder="Rechercher un client..." className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400" /></div></label><label className="block"><span className="mb-1.5 block text-xs font-semibold text-ink">Titre du devis</span><input placeholder="Ex. Rénovation complète salle de bain" className="h-11 w-full rounded-lg border border-line px-3 text-sm outline-none transition focus:border-sky focus:ring-2 focus:ring-sky/10" /></label><div className="grid gap-4 sm:grid-cols-2"><label className="block"><span className="mb-1.5 block text-xs font-semibold text-ink">Chantier lié</span><select className="h-11 w-full rounded-lg border border-line bg-white px-3 text-sm text-slate-600 outline-none"><option>Sélectionner un chantier</option><option>Rénovation T4 Lefèvre</option><option>Salle de bain Rousseau</option></select></label><label className="block"><span className="mb-1.5 block text-xs font-semibold text-ink">TVA par défaut</span><select className="h-11 w-full rounded-lg border border-line bg-white px-3 text-sm text-slate-600 outline-none"><option>21 %</option><option>10 %</option><option>6 %</option></select></label></div></div><div className="mt-7 flex justify-end gap-2 border-t border-line pt-5"><button type="button" onClick={onClose} className="rounded-lg px-4 py-2.5 text-sm font-semibold text-slate-500 hover:bg-mist">Annuler</button><button type="button" onClick={() => setCreated(true)} className="rounded-lg bg-sun px-4 py-2.5 text-sm font-semibold text-ink hover:bg-sun-dark">Créer le devis</button></div></>}</div></div>;
}

function MobileBottomNav({ activePage, onNavigate, onMenu }: { activePage: PageKey; onNavigate: (page: PageKey) => void; onMenu: () => void }) {
  const items: Array<{ label: string; page: PageKey; icon: LucideIcon }> = [
    { label: 'Accueil', page: 'dashboard', icon: LayoutDashboard },
    { label: 'Devis', page: 'quotes', icon: FileText },
    { label: 'Chantiers', page: 'projects', icon: Building2 },
    { label: 'Planning', page: 'planning', icon: CalendarDays },
    { label: 'Plus', page: 'contacts', icon: MoreHorizontal },
  ];
  return <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-line bg-white/95 px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-2 shadow-[0_-8px_24px_rgba(19,34,56,0.08)] backdrop-blur lg:hidden">{items.map(({ label, page, icon: Icon }) => <button key={label} type="button" onClick={() => label === 'Plus' ? onMenu() : onNavigate(page)} className={`flex min-h-12 flex-col items-center justify-center gap-1 rounded-lg text-[10px] font-semibold transition ${activePage === page && label !== 'Plus' ? 'text-sky' : 'text-slate-500 hover:text-ink'}`}><Icon className="h-[18px] w-[18px]" strokeWidth={activePage === page && label !== 'Plus' ? 2.3 : 1.8} />{label}</button>)}</nav>;
}

function ClockPage({ entries, onToggle }: { entries: ClockItem[]; onToggle: () => Promise<void> }) {
  const active = entries.find((entry) => entry.status === 'En cours');
  const todayEntries = entries.filter((entry) => entry.date === '2026-12-22');
  return <div className="mx-auto max-w-xl space-y-5"><div className="rounded-2xl bg-ink p-6 text-white shadow-card sm:p-8"><div className="flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">Mardi 22 décembre</p><h2 className="mt-2 text-2xl font-bold tracking-[-0.04em]">Bonjour Sofiane</h2></div><span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-sun"><Clock3 className="h-5 w-5" /></span></div><div className="mt-8 rounded-xl border border-white/10 bg-white/[0.06] p-4"><p className="text-xs text-slate-400">{active ? 'En cours maintenant' : 'Aucune tâche en cours'}</p><p className="mt-2 text-lg font-bold">{active?.task ?? 'Prêt à démarrer votre journée'}</p><p className="mt-1 text-xs text-slate-400">{active?.project ?? 'Choisissez une tâche depuis votre planning'}</p><button type="button" onClick={() => void onToggle()} className={`mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl text-sm font-bold transition ${active ? 'bg-coral text-white hover:bg-coral/90' : 'bg-sun text-ink hover:bg-sun-dark'}`}>{active ? 'Terminer le pointage' : 'Démarrer le pointage'}<ChevronRight className="h-4 w-4" /></button></div></div><div className="grid grid-cols-2 gap-3"><div className="rounded-xl border border-line bg-white p-4 shadow-card"><p className="text-xs text-slate-500">Aujourd’hui</p><p className="mt-1 text-2xl font-bold text-ink">{todayEntries.filter((entry) => entry.endTime).length * 4}h</p><p className="mt-1 text-[11px] text-emerald-600">Temps validé</p></div><div className="rounded-xl border border-line bg-white p-4 shadow-card"><p className="text-xs text-slate-500">Cette semaine</p><p className="mt-1 text-2xl font-bold text-ink">28h</p><p className="mt-1 text-[11px] text-slate-500">Sur 35h prévues</p></div></div><div className="rounded-xl border border-line bg-white p-5 shadow-card"><div className="flex items-center justify-between"><h3 className="text-sm font-bold text-ink">Mes heures du jour</h3><button type="button" className="text-xs font-semibold text-sky">Voir le détail</button></div><div className="mt-4 space-y-3">{todayEntries.map((entry) => <div key={entry.id} className="flex items-center gap-3 rounded-lg bg-mist/60 p-3"><span className={`h-2.5 w-2.5 rounded-full ${entry.status === 'En cours' ? 'bg-sun' : 'bg-emerald-500'}`} /><div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold text-ink">{entry.task}</p><p className="mt-0.5 text-[11px] text-slate-500">{entry.project}</p></div><span className="text-xs font-semibold text-slate-500">{entry.startTime} — {entry.endTime ?? 'maintenant'}</span></div>)}</div></div></div>;
}

export default function Home() {
  const [activePage, setActivePage] = useState<PageKey>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [quotes, setQuotes] = useState<QuoteItem[]>(fallbackQuotes);
  const [projects, setProjects] = useState<ProjectItem[]>(fallbackProjects);
  const [expenses, setExpenses] = useState<ExpenseItem[]>(fallbackExpenses);
  const [clockEntries, setClockEntries] = useState<ClockItem[]>(fallbackClock);
  const [syncError, setSyncError] = useState('');

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      if (!supabase) return;
      const [quoteResult, projectResult, expenseResult, clockResult] = await Promise.all([
        supabase.from('dalicia_quotes').select('*').order('quote_date', { ascending: false }),
        supabase.from('dalicia_projects').select('*').order('created_at', { ascending: true }),
        supabase.from('dalicia_expenses').select('*').order('expense_date', { ascending: false }),
        supabase.from('dalicia_time_entries').select('*').order('entry_date', { ascending: false }),
      ]);
      if (!mounted) return;
      const error = quoteResult.error ?? projectResult.error ?? expenseResult.error ?? clockResult.error;
      if (error) { setSyncError('Les données en ligne ne sont pas disponibles pour le moment.'); return; }
      if (quoteResult.data?.length) setQuotes((quoteResult.data as QuoteRow[]).map(mapQuote));
      if (projectResult.data?.length) setProjects((projectResult.data as ProjectRow[]).map(mapProject));
      if (expenseResult.data?.length) setExpenses((expenseResult.data as ExpenseRow[]).map(mapExpense));
      if (clockResult.data?.length) setClockEntries((clockResult.data as TimeEntryRow[]).map(mapClock));
    };
    void load();
    return () => { mounted = false; };
  }, []);

  const navigate = (page: PageKey) => { setActivePage(page); setSidebarOpen(false); };
  const saveQuote = async ({ client, title, totalCents }: NewQuoteValues) => {
    const nextNumber = String(Math.max(...quotes.map((quote) => Number(quote.number)), 2026047) + 1);
    const payload = { number: nextNumber, quote_date: '2026-12-22', client, detail: title, total_cents: totalCents, status: 'Brouillon' };
    if (supabase) {
      const { data, error } = await supabase.from('dalicia_quotes').insert(payload).select('*').maybeSingle();
      if (error) throw error;
      if (data) setQuotes((current) => [mapQuote(data as QuoteRow), ...current]);
    } else {
      setQuotes((current) => [{ number: nextNumber, date: '22/12/2026', client, detail: title, total: formatMoney(totalCents), totalCents, status: 'Brouillon' }, ...current]);
    }
  };

  const toggleClock = async () => {
    const active = clockEntries.find((entry) => entry.status === 'En cours');
    if (active) {
      const endedAt = '17:00';
      if (supabase && active.id !== 'clock-demo-2') {
        const { error } = await supabase.from('dalicia_time_entries').update({ end_time: endedAt, status: 'Terminée' }).eq('id', active.id);
        if (error) throw error;
      }
      setClockEntries((current) => current.map((entry) => entry.id === active.id ? { ...entry, endTime: endedAt, status: 'Terminée' } : entry));
      return;
    }
    const payload = { project: 'Salle de bain Rousseau', task: 'Pose carrelage salle de bain', worker: 'Sofiane M.', entry_date: '2026-12-22', start_time: '13:00', end_time: null, status: 'En cours' };
    if (supabase) {
      const { data, error } = await supabase.from('dalicia_time_entries').insert(payload).select('*').maybeSingle();
      if (error) throw error;
      if (data) setClockEntries((current) => [mapClock(data as TimeEntryRow), ...current]);
    } else {
      setClockEntries((current) => [{ id: `clock-${Date.now()}`, project: payload.project, task: payload.task, worker: payload.worker, date: payload.entry_date, startTime: payload.start_time, endTime: null, status: 'En cours' }, ...current]);
    }
  };

  return <div className="flex min-h-screen bg-cloud text-ink"><Sidebar activePage={activePage} onNavigate={navigate} open={sidebarOpen} onClose={() => setSidebarOpen(false)} /><div className="flex min-w-0 flex-1 flex-col"><Header page={activePage} onMenu={() => setSidebarOpen(true)} onCreate={() => setModalOpen(true)} /><main className="mx-auto w-full max-w-[1500px] flex-1 p-4 pb-24 sm:p-5 sm:pb-24 md:p-8 md:pb-24 lg:p-10 lg:pb-10">{syncError && <div className="mb-5 flex items-center justify-between gap-4 rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-xs font-medium text-orange-700"><span>{syncError}</span><button type="button" onClick={() => setSyncError('')} className="text-orange-500"><X className="h-4 w-4" /></button></div>}{activePage === 'dashboard' && <Dashboard quotes={quotes} onNavigate={navigate} onCreate={() => setModalOpen(true)} />}{activePage === 'quotes' && <QuotesPage quotes={quotes} onCreate={() => setModalOpen(true)} />}{activePage === 'projects' && <ProjectsPage projects={projects} onCreate={() => setModalOpen(true)} />}{activePage === 'planning' && <PlanningPage />}{activePage === 'expenses' && <ExpensesPage expenses={expenses} onCreate={() => setModalOpen(true)} />}{activePage === 'contacts' && <ContactsPage />}{activePage === 'clock' && <ClockPage entries={clockEntries} onToggle={toggleClock} />}</main></div><MobileBottomNav activePage={activePage} onNavigate={navigate} onMenu={() => setSidebarOpen(true)} />{modalOpen && <CreateQuoteModal onClose={() => setModalOpen(false)} onSave={saveQuote} />}</div>;
}
