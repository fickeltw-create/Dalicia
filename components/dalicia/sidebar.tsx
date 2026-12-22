'use client';

import { useState } from 'react';
import {
  Activity,
  BarChart3,
  BookOpen,
  Building2,
  CalendarDays,
  ChevronDown,
  Clock3,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  Globe,
  Inbox,
  LayoutDashboard,
  ListChecks,
  Paperclip,
  Receipt,
  Search,
  Settings,
  Sparkles,
  Truck,
  UsersRound,
  WalletCards,
  X,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type { NavPage } from '@/lib/dalicia-types';
import { useDalicia } from '@/lib/dalicia-store';

type SubItem = { label: string; page: NavPage };

export function Sidebar({
  activePage,
  onNavigate,
  onOpenSearch,
  open,
  onClose,
}: {
  activePage: NavPage;
  onNavigate: (page: NavPage) => void;
  onOpenSearch: () => void;
  open: boolean;
  onClose: () => void;
}) {
  const { state } = useDalicia();
  const [billingOpen, setBillingOpen] = useState(true);
  const [planningOpen, setPlanningOpen] = useState(false);
  const [projectsOpen, setProjectsOpen] = useState(true);

  const unreadCount = state.messages.length;
  const activeTimer = state.timeEntries.find((t) => t.status === 'En cours');

  const billingSub: SubItem[] = [
    { label: 'Devis', page: 'quotes' },
    { label: 'Factures', page: 'invoices' },
    { label: 'Factures d’avoir', page: 'credit-notes' },
    { label: 'Bons de commande', page: 'purchase-orders' },
    { label: 'Bons de livraison', page: 'delivery-notes' },
    { label: 'Bibliothèque d’ouvrages', page: 'catalog' },
    { label: 'Paramètres', page: 'billing-settings' },
  ];

  const projectsSub: SubItem[] = [
    { label: 'Chantiers', page: 'projects' },
    { label: 'Planning production', page: 'planning' },
    { label: 'Rentabilité générale', page: 'profitability' },
    { label: 'États d’avancement', page: 'progress-billings' },
    { label: 'PV de réception', page: 'closure-reports' },
  ];

  const renderPrimary = (label: string, icon: LucideIcon, page: NavPage, badge?: string) => {
    const Icon = icon;
    const active = activePage === page;
    return (
      <button
        key={page}
        type="button"
        onClick={() => {
          onNavigate(page);
          onClose();
        }}
        className={`group flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[13px] font-medium transition-colors ${
          active
            ? 'bg-white/[0.12] text-white'
            : 'text-[#b7c3d3] hover:bg-white/[0.06] hover:text-white'
        }`}
      >
        <Icon
          className={`h-[17px] w-[17px] shrink-0 ${active ? 'text-[#f5c533]' : 'text-[#8193a9] group-hover:text-white'}`}
          strokeWidth={1.75}
        />
        <span className="flex-1 truncate whitespace-nowrap">{label}</span>
        {badge && (
          <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#e0483d] px-1.5 text-[10px] font-bold text-white tabular">
            {badge}
          </span>
        )}
      </button>
    );
  };

  const renderSub = (item: SubItem) => {
    const active = activePage === item.page;
    return (
      <button
        key={item.page}
        type="button"
        onClick={() => {
          onNavigate(item.page);
          onClose();
        }}
        className={`flex w-full items-center rounded-md px-3 py-1.5 text-left text-[12.5px] font-medium transition-colors ${
          active
            ? 'bg-white/[0.12] text-white'
            : 'text-[#9aa9bc] hover:bg-white/[0.05] hover:text-white'
        }`}
      >
        <span className="truncate whitespace-nowrap">{item.label}</span>
      </button>
    );
  };

  const isBillingActive = billingSub.some((s) => s.page === activePage);
  const isProjectsActive = projectsSub.some((s) => s.page === activePage);

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Fermer le menu"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-[#111e31]/55 lg:hidden"
        />
      )}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-40 flex w-[256px] shrink-0 flex-col bg-ink text-white transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="flex h-[68px] items-center justify-between px-4">
          <button
            type="button"
            onClick={() => {
              onNavigate('dashboard');
              onClose();
            }}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sun text-ink">
              <Zap className="h-[18px] w-[18px] fill-current" strokeWidth={2} />
            </span>
            <span className="text-[19px] font-extrabold tracking-[-0.04em] text-white">
              dalicia<span className="text-[#f5c533]">.</span>
            </span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="rounded-md p-1.5 text-[#8fa1b6] hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Global Search Trigger */}
        <div className="mb-3 px-3">
          <button
            type="button"
            onClick={onOpenSearch}
            className="flex h-9 w-full items-center gap-2 rounded-lg border border-white/10 bg-white/[0.06] px-3 text-[12.5px] text-[#9aa9bc] transition hover:border-white/20 hover:text-white"
          >
            <Search className="h-3.5 w-3.5 shrink-0" />
            <span className="flex-1 text-left">Rechercher</span>
            <kbd className="rounded border border-white/15 px-1.5 py-0.5 font-mono text-[10px] text-[#8fa1b6]">
              ⌘K
            </kbd>
          </button>
        </div>

        {/* Main Navigation */}
        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-4">
          {renderPrimary('Modèles devis', Sparkles, 'assistant')}
          {renderPrimary('Dashboard', LayoutDashboard, 'dashboard')}
          {renderPrimary('Opportunités', Activity, 'opportunities')}
          {renderPrimary('Messages', Inbox, 'messages', String(Math.min(unreadCount, 9)))}
          {renderPrimary('Contacts', UsersRound, 'contacts')}

          <div className="my-2.5 h-px bg-white/[0.08]" />

          {/* Facturation Group */}
          <button
            type="button"
            onClick={() => setBillingOpen((v) => !v)}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[13px] font-medium transition-colors ${
              isBillingActive ? 'text-white' : 'text-[#b7c3d3] hover:bg-white/[0.06] hover:text-white'
            }`}
          >
            <FileText
              className={`h-[17px] w-[17px] shrink-0 ${isBillingActive ? 'text-[#f5c533]' : 'text-[#8193a9]'}`}
              strokeWidth={1.75}
            />
            <span className="flex-1 whitespace-nowrap">Facturation</span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-[#8193a9] transition-transform duration-150 ${
                billingOpen ? '' : '-rotate-90'
              }`}
            />
          </button>
          {billingOpen && (
            <div className="ml-[21px] space-y-0.5 border-l border-white/[0.12] pl-3">
              {billingSub.map(renderSub)}
            </div>
          )}

          {renderPrimary('Dépenses', WalletCards, 'expenses')}

          {/* Planification Group */}
          <button
            type="button"
            onClick={() => {
              setPlanningOpen((v) => !v);
              onNavigate('planning');
              onClose();
            }}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[13px] font-medium transition-colors ${
              activePage === 'planning' || activePage === 'pointage'
                ? 'bg-white/[0.12] text-white'
                : 'text-[#b7c3d3] hover:bg-white/[0.06] hover:text-white'
            }`}
          >
            <CalendarDays className="h-[17px] w-[17px] shrink-0 text-[#8193a9]" strokeWidth={1.75} />
            <span className="flex-1 whitespace-nowrap">Planification</span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-[#8193a9] transition-transform duration-150 ${
                planningOpen ? '' : '-rotate-90'
              }`}
            />
          </button>
          {planningOpen && (
            <div className="ml-[21px] space-y-0.5 border-l border-white/[0.12] pl-3">
              {renderSub({ label: 'Planning équipe', page: 'planning' })}
              {renderSub({ label: activeTimer ? 'Pointage (actif)' : 'Pointage mobile', page: 'pointage' })}
            </div>
          )}

          {renderPrimary('Tâches', ListChecks, 'tasks')}

          {/* Chantiers Group */}
          <button
            type="button"
            onClick={() => setProjectsOpen((v) => !v)}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[13px] font-medium transition-colors ${
              isProjectsActive ? 'text-white' : 'text-[#b7c3d3] hover:bg-white/[0.06] hover:text-white'
            }`}
          >
            <Building2
              className={`h-[17px] w-[17px] shrink-0 ${isProjectsActive ? 'text-[#f5c533]' : 'text-[#8193a9]'}`}
              strokeWidth={1.75}
            />
            <span className="flex-1 whitespace-nowrap">Chantiers</span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-[#8193a9] transition-transform duration-150 ${
                projectsOpen ? '' : '-rotate-90'
              }`}
            />
          </button>
          {projectsOpen && (
            <div className="ml-[21px] space-y-0.5 border-l border-white/[0.12] pl-3">
              {projectsSub.map(renderSub)}
            </div>
          )}

          {renderPrimary('Pointage', Clock3, 'pointage', activeTimer ? 'ON' : undefined)}
          {renderPrimary('Visibilité', Globe, 'visibility')}
        </nav>

        {/* Bottom account section */}
        <div className="border-t border-white/[0.08] px-3 py-3 space-y-1">
          <button
            type="button"
            onClick={() => {
              onNavigate('settings');
              onClose();
            }}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[13px] font-medium transition-colors ${
              activePage === 'settings'
                ? 'bg-white/[0.12] text-white'
                : 'text-[#b7c3d3] hover:bg-white/[0.06] hover:text-white'
            }`}
          >
            <Settings className="h-[17px] w-[17px] text-[#8193a9]" strokeWidth={1.75} />
            <span className="flex-1 whitespace-nowrap">Paramètres</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onNavigate('settings');
              onClose();
            }}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors hover:bg-white/[0.06]"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sun text-[11px] font-bold text-ink">
              JD
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12.5px] font-semibold text-white">
                {state.company.managerName}
              </span>
              <span className="block truncate text-[11px] text-[#8fa1b6]">Mon compte</span>
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}

// Keep unused icons cleanly avoided
export { BarChart3, BookOpen, FileCheck2, FileSpreadsheet, Paperclip, Receipt, Truck };
