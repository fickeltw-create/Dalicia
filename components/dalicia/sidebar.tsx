'use client';

import { useState } from 'react';
import {
  Activity,
  ArrowLeftRight,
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
  type LucideIcon,
} from 'lucide-react';
import type { NavPage } from '@/lib/dalicia-types';
import { useDalicia } from '@/lib/dalicia-store';

type SubItem = { label: string; page: NavPage };

export function Sidebar({
  activePage,
  onNavigate,
  onOpenSearch,
  onOpenAccountSwitcher,
  open,
  onClose,
}: {
  activePage: NavPage;
  onNavigate: (page: NavPage) => void;
  onOpenSearch: () => void;
  onOpenAccountSwitcher: () => void;
  open: boolean;
  onClose: () => void;
}) {
  const { state, currentUser, isBoss } = useDalicia();
  const [billingOpen, setBillingOpen] = useState(true);
  const [planningOpen, setPlanningOpen] = useState(false);
  const [projectsOpen, setProjectsOpen] = useState(true);

  const unreadCount = state.messages.length;
  const activeTimer = state.timeEntries.find(
    (t) => t.workerId === currentUser.id && t.status === 'En cours'
  );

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
        className="group flex w-full items-center gap-3 rounded-[10px] px-3 py-2 text-left text-[13px] font-medium transition-all duration-150"
        style={{
          backgroundColor: active ? 'var(--sidebar-active-bg)' : 'transparent',
          color: active ? 'var(--sidebar-active-text)' : 'var(--sidebar-text)',
        }}
        onMouseEnter={(e) => {
          if (!active) e.currentTarget.style.backgroundColor = 'var(--sidebar-hover-bg)';
        }}
        onMouseLeave={(e) => {
          if (!active) e.currentTarget.style.backgroundColor = 'transparent';
        }}
      >
        <Icon
          className="h-[16px] w-[16px] shrink-0 transition-colors"
          style={{
            color: active ? 'var(--sidebar-icon-active)' : 'var(--sidebar-icon)',
          }}
          strokeWidth={active ? 2 : 1.75}
        />
        <span className="flex-1 truncate whitespace-nowrap">{label}</span>
        {badge && (
          <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#ff3b30] px-1.5 text-[10px] font-bold text-white tabular shadow-sm">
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
        className="flex w-full items-center rounded-[8px] px-3 py-1.5 text-left text-[12.5px] font-medium transition-all duration-150"
        style={{
          backgroundColor: active ? 'var(--sidebar-active-bg)' : 'transparent',
          color: active ? 'var(--sidebar-active-text)' : 'var(--sidebar-text-muted)',
        }}
        onMouseEnter={(e) => {
          if (!active) e.currentTarget.style.backgroundColor = 'var(--sidebar-hover-bg)';
        }}
        onMouseLeave={(e) => {
          if (!active) e.currentTarget.style.backgroundColor = 'transparent';
        }}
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
          className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm lg:hidden"
        />
      )}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-40 flex w-[258px] shrink-0 flex-col border-r backdrop-blur-2xl transition-[transform,background-color,border-color] duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{
          backgroundColor: 'var(--sidebar-bg)',
          borderColor: 'var(--sidebar-border)',
          WebkitBackdropFilter: 'blur(26px) saturate(180%)',
          backdropFilter: 'blur(26px) saturate(180%)',
        }}
      >
        {/* Clean Apple-style wordmark — just the name with capital first letter */}
        <div className="flex h-[68px] items-center justify-between px-5">
          <button
            type="button"
            onClick={() => {
              onNavigate(isBoss ? 'dashboard' : 'pointage');
              onClose();
            }}
            className="whitespace-nowrap text-left transition-opacity hover:opacity-80"
          >
            <span
              className="text-[22px] font-bold tracking-[-0.04em]"
              style={{ color: 'var(--sidebar-brand-color)' }}
            >
              Dalicia
            </span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="rounded-lg p-1.5 transition lg:hidden"
            style={{ color: 'var(--sidebar-text-muted)' }}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Global Search Trigger */}
        <div className="mb-3 px-3.5">
          <button
            type="button"
            onClick={onOpenSearch}
            className="flex h-9 w-full items-center gap-2 rounded-[10px] border px-3 text-[12.5px] transition-all"
            style={{
              backgroundColor: 'var(--sidebar-search-bg)',
              borderColor: 'var(--sidebar-border)',
              color: 'var(--sidebar-text-muted)',
            }}
          >
            <Search className="h-3.5 w-3.5 shrink-0" />
            <span className="flex-1 text-left">Rechercher</span>
            <kbd
              className="rounded border px-1.5 py-0.5 font-mono text-[10px]"
              style={{
                borderColor: 'var(--sidebar-border)',
                color: 'var(--sidebar-text-muted)',
              }}
            >
              ⌘K
            </kbd>
          </button>
        </div>

        {/* Navigation scoped by Boss vs Worker role */}
        {isBoss ? (
          <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-4">
            {renderPrimary('Modèles devis', Sparkles, 'assistant')}
            {renderPrimary('Dashboard', LayoutDashboard, 'dashboard')}
            {renderPrimary('Opportunités', Activity, 'opportunities')}
            {renderPrimary('Messages', Inbox, 'messages', String(Math.min(unreadCount, 9)))}
            {renderPrimary('Contacts', UsersRound, 'contacts')}

            <div className="my-2.5 h-px" style={{ backgroundColor: 'var(--sidebar-divider)' }} />

            <button
              type="button"
              onClick={() => setBillingOpen((v) => !v)}
              className="flex w-full items-center gap-3 rounded-[10px] px-3 py-2 text-left text-[13px] font-medium transition-colors"
              style={{
                color: isBillingActive ? 'var(--sidebar-text-strong)' : 'var(--sidebar-text)',
              }}
            >
              <FileText
                className="h-[16px] w-[16px] shrink-0"
                style={{
                  color: isBillingActive ? 'var(--sidebar-icon-active)' : 'var(--sidebar-icon)',
                }}
                strokeWidth={1.75}
              />
              <span className="flex-1 whitespace-nowrap">Facturation</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                  billingOpen ? '' : '-rotate-90'
                }`}
                style={{ color: 'var(--sidebar-icon)' }}
              />
            </button>
            {billingOpen && (
              <div
                className="ml-[20px] space-y-0.5 border-l pl-3"
                style={{ borderColor: 'var(--sidebar-divider)' }}
              >
                {billingSub.map(renderSub)}
              </div>
            )}

            {renderPrimary('Dépenses', WalletCards, 'expenses')}

            <button
              type="button"
              onClick={() => {
                setPlanningOpen((v) => !v);
                onNavigate('planning');
                onClose();
              }}
              className="flex w-full items-center gap-3 rounded-[10px] px-3 py-2 text-left text-[13px] font-medium transition-colors"
              style={{
                backgroundColor:
                  activePage === 'planning' || activePage === 'pointage'
                    ? 'var(--sidebar-active-bg)'
                    : 'transparent',
                color:
                  activePage === 'planning' || activePage === 'pointage'
                    ? 'var(--sidebar-active-text)'
                    : 'var(--sidebar-text)',
              }}
            >
              <CalendarDays
                className="h-[16px] w-[16px] shrink-0"
                style={{ color: 'var(--sidebar-icon)' }}
                strokeWidth={1.75}
              />
              <span className="flex-1 whitespace-nowrap">Planification</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                  planningOpen ? '' : '-rotate-90'
                }`}
                style={{ color: 'var(--sidebar-icon)' }}
              />
            </button>
            {planningOpen && (
              <div
                className="ml-[20px] space-y-0.5 border-l pl-3"
                style={{ borderColor: 'var(--sidebar-divider)' }}
              >
                {renderSub({ label: 'Planning équipe', page: 'planning' })}
                {renderSub({
                  label: activeTimer ? 'Pointage (actif)' : 'Pointage mobile',
                  page: 'pointage',
                })}
              </div>
            )}

            {renderPrimary('Tâches', ListChecks, 'tasks')}

            <button
              type="button"
              onClick={() => setProjectsOpen((v) => !v)}
              className="flex w-full items-center gap-3 rounded-[10px] px-3 py-2 text-left text-[13px] font-medium transition-colors"
              style={{
                color: isProjectsActive ? 'var(--sidebar-text-strong)' : 'var(--sidebar-text)',
              }}
            >
              <Building2
                className="h-[16px] w-[16px] shrink-0"
                style={{
                  color: isProjectsActive ? 'var(--sidebar-icon-active)' : 'var(--sidebar-icon)',
                }}
                strokeWidth={1.75}
              />
              <span className="flex-1 whitespace-nowrap">Chantiers</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                  projectsOpen ? '' : '-rotate-90'
                }`}
                style={{ color: 'var(--sidebar-icon)' }}
              />
            </button>
            {projectsOpen && (
              <div
                className="ml-[20px] space-y-0.5 border-l pl-3"
                style={{ borderColor: 'var(--sidebar-divider)' }}
              >
                {projectsSub.map(renderSub)}
              </div>
            )}

            {renderPrimary('Pointage', Clock3, 'pointage', activeTimer ? 'ON' : undefined)}
            {renderPrimary('Visibilité', Globe, 'visibility')}
          </nav>
        ) : (
          <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-4">
            <p
              className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider"
              style={{ color: 'var(--sidebar-text-muted)' }}
            >
              Espace ouvrier
            </p>
            {renderPrimary('Pointage', Clock3, 'pointage', activeTimer ? 'ON' : undefined)}
            {renderPrimary('Mes chantiers', Building2, 'projects')}
            {renderPrimary('Planning', CalendarDays, 'planning')}
            {renderPrimary('Mes tâches', ListChecks, 'tasks')}
            {renderPrimary('Messages', Inbox, 'messages', String(Math.min(unreadCount, 9)))}
          </nav>
        )}

        {/* Bottom settings and account switcher */}
        <div
          className="space-y-1 border-t px-3 py-3"
          style={{ borderColor: 'var(--sidebar-divider)' }}
        >
          {isBoss && (
            <button
              type="button"
              onClick={() => {
                onNavigate('settings');
                onClose();
              }}
              className="flex w-full items-center gap-3 rounded-[10px] px-3 py-2 text-left text-[13px] font-medium transition-colors"
              style={{
                backgroundColor:
                  activePage === 'settings' ? 'var(--sidebar-active-bg)' : 'transparent',
                color:
                  activePage === 'settings' ? 'var(--sidebar-active-text)' : 'var(--sidebar-text)',
              }}
            >
              <Settings
                className="h-[16px] w-[16px]"
                style={{
                  color:
                    activePage === 'settings'
                      ? 'var(--sidebar-icon-active)'
                      : 'var(--sidebar-icon)',
                }}
                strokeWidth={1.75}
              />
              <span className="flex-1 whitespace-nowrap">Paramètres & Équipe</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              onOpenAccountSwitcher();
              onClose();
            }}
            className="flex w-full items-center gap-3 rounded-[10px] px-3 py-2 text-left transition-colors"
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--sidebar-hover-bg)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            <span
              style={{
                backgroundColor: isBoss ? 'var(--accent-bg)' : currentUser.color,
                color: isBoss ? 'var(--accent-text)' : '#ffffff',
              }}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold shadow-sm"
            >
              {currentUser.initials}
            </span>
            <span className="min-w-0 flex-1">
              <span
                className="block truncate text-[12.5px] font-semibold"
                style={{ color: 'var(--sidebar-text-strong)' }}
              >
                {currentUser.name}
              </span>
              <span
                className="block truncate text-[11px]"
                style={{ color: 'var(--sidebar-text-muted)' }}
              >
                {isBoss ? 'Gérant · Changer' : 'Ouvrier · Changer'}
              </span>
            </span>
            <ArrowLeftRight
              className="h-3.5 w-3.5 shrink-0"
              style={{ color: 'var(--sidebar-text-muted)' }}
            />
          </button>
        </div>
      </aside>
    </>
  );
}

export { BarChart3, BookOpen, FileCheck2, FileSpreadsheet, Paperclip, Receipt, Truck };
