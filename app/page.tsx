'use client';

import { useEffect, useState } from 'react';
import {
  Building2,
  CalendarDays,
  Clock3,
  FileText,
  Inbox,
  LayoutDashboard,
  ListChecks,
  Menu,
  Search,
} from 'lucide-react';
import { DaliciaProvider, useDalicia } from '@/lib/dalicia-store';
import { DaliciaThemeProvider } from '@/lib/dalicia-theme';
import type {
  ExternalSignTarget,
  NavPage,
  ProjectTab,
  QuoteLine,
  TeamMember,
} from '@/lib/dalicia-types';
import { Sidebar } from '@/components/dalicia/sidebar';
import { CommandPalette } from '@/components/dalicia/command-palette';
import { ThemeMenuButton } from '@/components/dalicia/theme-picker';
import { ToastStack } from '@/components/dalicia/ui-primitives';
import { DashboardView } from '@/components/dalicia/dashboard-view';
import { QuotesView } from '@/components/dalicia/quotes-view';
import { BillingDocumentsView } from '@/components/dalicia/invoices-view';
import { CatalogView } from '@/components/dalicia/catalog-view';
import { ProjectsView } from '@/components/dalicia/projects-view';
import { ProjectDetailView } from '@/components/dalicia/project-detail/project-detail';
import { PlanningView } from '@/components/dalicia/planning-view';
import { ExpensesView } from '@/components/dalicia/expenses-view';
import { ContactsView } from '@/components/dalicia/contacts-view';
import { PointageView } from '@/components/dalicia/pointage-view';
import { CreateQuoteModal } from '@/components/dalicia/create-quote-modal';
import { ClientPortalView } from '@/components/dalicia/client-portal-view';
import { AccountSwitcherModal } from '@/components/dalicia/account-switcher-modal';
import {
  GlobalClosureReportsView,
  GlobalProfitabilityView,
  GlobalProgressBillingsView,
  MessagesInboxView,
  OpportunitiesView,
  QuoteTemplatesView,
  SettingsView,
  TasksGlobalView,
  VisibilityView,
} from '@/components/dalicia/secondary-views';

function parseSignParam(raw: string | null): ExternalSignTarget | null {
  if (!raw) return null;
  const idx = raw.indexOf(':');
  if (idx <= 0) return null;
  const kind = raw.slice(0, idx);
  const id = raw.slice(idx + 1);
  if (!id) return null;
  if (kind === 'quote' || kind === 'invoice' || kind === 'pv') {
    return { kind, id };
  }
  return null;
}

function DaliciaShell() {
  const { state, isBoss, hydrated } = useDalicia();
  const [page, setPage] = useState<NavPage>('dashboard');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [projectInitialTab, setProjectInitialTab] = useState<ProjectTab>('informations');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountSwitcherOpen, setAccountSwitcherOpen] = useState(false);
  const [externalTarget, setExternalTarget] = useState<ExternalSignTarget | null>(null);
  const [isPortalPreview, setIsPortalPreview] = useState(false);
  const [quoteModalState, setQuoteModalState] = useState<{
    open: boolean;
    title?: string;
    clientName?: string;
    lines?: QuoteLine[];
  }>({ open: false });
  const [openInvoiceModalOnMount, setOpenInvoiceModalOnMount] = useState(false);
  const [openExpenseModalOnMount, setOpenExpenseModalOnMount] = useState(false);

  // Detect external client signing link ?sign=quote:<id> | invoice:<id> | pv:<id>
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const parsed = parseSignParam(params.get('sign'));
    if (parsed) {
      setExternalTarget(parsed);
      setIsPortalPreview(false);
    }
  }, []);

  // Redirect worker out of boss-only routes if switched
  useEffect(() => {
    if (!hydrated) return;
    const workerAllowed: NavPage[] = ['pointage', 'projects', 'planning', 'tasks', 'messages'];
    if (!isBoss && !workerAllowed.includes(page)) {
      setPage('pointage');
      setSelectedProjectId(null);
    }
  }, [isBoss, page, hydrated]);

  // Global ⌘K / Ctrl+K shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const navigate = (nextPage: NavPage) => {
    setPage(nextPage);
    setSelectedProjectId(null);
    setSidebarOpen(false);
  };

  const openProject = (id: string, tab: ProjectTab = 'informations') => {
    setProjectInitialTab(tab);
    setSelectedProjectId(id);
    setPage('projects');
    setSidebarOpen(false);
  };

  const handleAccountSwitched = (member: TeamMember) => {
    setSelectedProjectId(null);
    setPage(member.accountRole === 'boss' ? 'dashboard' : 'pointage');
  };

  const previewPortal = (target: ExternalSignTarget) => {
    setExternalTarget(target);
    setIsPortalPreview(true);
  };

  if (externalTarget) {
    return (
      <>
        <ClientPortalView
          target={externalTarget}
          isPreview={isPortalPreview}
          onExit={() => {
            setExternalTarget(null);
            setIsPortalPreview(false);
            if (window.location.search.includes('sign=')) {
              const url = new URL(window.location.href);
              url.searchParams.delete('sign');
              window.history.replaceState({}, '', url.toString());
            }
          }}
        />
        <ToastStack />
      </>
    );
  }

  const selectedProject = selectedProjectId
    ? state.projects.find((p) => p.id === selectedProjectId) ?? null
    : null;

  const mobileTabs = isBoss
    ? ([
        ['Accueil', 'dashboard', LayoutDashboard],
        ['Planning', 'planning', CalendarDays],
        ['Pointage', 'pointage', Clock3],
        ['Devis', 'quotes', FileText],
        ['Chantiers', 'projects', Building2],
      ] as const)
    : ([
        ['Pointage', 'pointage', Clock3],
        ['Chantiers', 'projects', Building2],
        ['Planning', 'planning', CalendarDays],
        ['Tâches', 'tasks', ListChecks],
        ['Messages', 'messages', Inbox],
      ] as const);

  return (
    <div className="flex min-h-screen w-full max-w-full overflow-x-clip text-ink">
      <Sidebar
        activePage={page}
        onNavigate={navigate}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenAccountSwitcher={() => setAccountSwitcherOpen(true)}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-x-clip">
        {/* Compact mobile-only Liquid Glass header with single top-corner theme menu */}
        <header className="no-print apple-glass sticky top-0 z-20 flex h-14 w-full items-center justify-between border-b border-line px-3.5 lg:hidden">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Ouvrir le menu"
              className="rounded-full p-2 text-ink transition hover:bg-mist"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
          <span className="text-[19px] font-bold tracking-[-0.04em] text-ink">Dalicia</span>
          <div className="flex items-center gap-1.5">
            <ThemeMenuButton compact />
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Rechercher"
              className="rounded-full p-2 text-ink transition hover:bg-mist"
            >
              <Search className="h-[18px] w-[18px]" />
            </button>
          </div>
        </header>

        <main className="mx-auto w-full min-w-0 max-w-[1440px] flex-1 px-3.5 pb-28 pt-4 sm:px-6 sm:pt-5 lg:px-8 lg:pb-10 lg:pt-5">
          {/* Desktop single top-corner Liquid Glass theme menu */}
          <div className="no-print hidden lg:mb-3 lg:flex lg:items-center lg:justify-end">
            <ThemeMenuButton />
          </div>
          {page === 'dashboard' && isBoss && (
            <DashboardView
              onNavigate={navigate}
              onOpenProject={(id) => openProject(id)}
              onCreateQuote={() => setQuoteModalState({ open: true })}
              onCreateInvoice={() => {
                setOpenInvoiceModalOnMount(true);
                navigate('invoices');
              }}
              onCreateExpense={() => {
                setOpenExpenseModalOnMount(true);
                navigate('expenses');
              }}
            />
          )}

          {page === 'assistant' && isBoss && (
            <QuoteTemplatesView
              onUseTemplate={(title, lines) => setQuoteModalState({ open: true, title, lines })}
            />
          )}

          {page === 'opportunities' && isBoss && (
            <OpportunitiesView
              onConvertToQuote={(op) =>
                setQuoteModalState({
                  open: true,
                  title: op.title,
                  clientName: op.clientName,
                  lines: [
                    {
                      id: `ql-op-${Date.now()}`,
                      description: op.title,
                      quantity: 1,
                      unit: 'forfait',
                      unitPriceCents: op.valueHtCents,
                      vatRate: state.company.defaultVatRate,
                    },
                  ],
                })
              }
            />
          )}

          {page === 'messages' && <MessagesInboxView onOpenProject={(id) => openProject(id)} />}

          {page === 'contacts' && isBoss && <ContactsView />}

          {page === 'quotes' && isBoss && (
            <QuotesView
              onCreate={() => setQuoteModalState({ open: true })}
              onOpenTemplates={() => navigate('assistant')}
              onOpenProject={(id) => openProject(id)}
              onPreviewPortal={previewPortal}
            />
          )}

          {page === 'invoices' && isBoss && (
            <BillingDocumentsView
              key="invoice"
              kind="invoice"
              initialModalOpen={openInvoiceModalOnMount}
              onClearModalFlag={() => setOpenInvoiceModalOnMount(false)}
              onPreviewPortal={previewPortal}
            />
          )}
          {page === 'credit-notes' && isBoss && (
            <BillingDocumentsView key="credit-note" kind="credit-note" onPreviewPortal={previewPortal} />
          )}
          {page === 'purchase-orders' && isBoss && (
            <BillingDocumentsView key="purchase-order" kind="purchase-order" onPreviewPortal={previewPortal} />
          )}
          {page === 'delivery-notes' && isBoss && (
            <BillingDocumentsView key="delivery-note" kind="delivery-note" onPreviewPortal={previewPortal} />
          )}

          {page === 'catalog' && isBoss && <CatalogView />}

          {page === 'billing-settings' && isBoss && (
            <SettingsView isBillingOnly onSwitchAccount={handleAccountSwitched} />
          )}

          {page === 'expenses' && isBoss && (
            <ExpensesView
              initialModalOpen={openExpenseModalOnMount}
              onClearModalFlag={() => setOpenExpenseModalOnMount(false)}
            />
          )}

          {page === 'planning' && <PlanningView onOpenProject={(id) => openProject(id, 'planning')} />}

          {page === 'tasks' && <TasksGlobalView onOpenProject={(id) => openProject(id, 'taches')} />}

          {page === 'projects' &&
            (selectedProject ? (
              <ProjectDetailView
                key={`${selectedProject.id}-${projectInitialTab}`}
                project={selectedProject}
                initialTab={projectInitialTab}
                onBack={() => setSelectedProjectId(null)}
                onCreateQuote={() => setQuoteModalState({ open: true })}
                onPreviewPortal={previewPortal}
              />
            ) : (
              <ProjectsView onSelectProject={(id) => openProject(id)} />
            ))}

          {page === 'profitability' && isBoss && (
            <GlobalProfitabilityView onOpenProject={(id) => openProject(id, 'rentabilite')} />
          )}

          {page === 'progress-billings' && isBoss && (
            <GlobalProgressBillingsView onOpenProject={(id, tab) => openProject(id, tab)} />
          )}

          {page === 'closure-reports' && isBoss && (
            <GlobalClosureReportsView onOpenProject={(id, tab) => openProject(id, tab)} />
          )}

          {page === 'pointage' && <PointageView />}

          {page === 'visibility' && isBoss && <VisibilityView />}

          {page === 'settings' && isBoss && <SettingsView onSwitchAccount={handleAccountSwitched} />}
        </main>
      </div>

      {/* Floating Liquid Glass mobile bottom tab bar (iOS 26 style) */}
      <nav className="no-print liquid-pill fixed inset-x-3 bottom-[max(10px,env(safe-area-inset-bottom))] z-20 grid grid-cols-5 rounded-[28px] p-1.5 lg:hidden">
        {mobileTabs.map(([label, key, Icon]) => {
          const active = page === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => navigate(key)}
              className={`flex min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-[22px] text-[10px] font-semibold transition-all duration-150 ${
                active
                  ? 'bg-sun shadow-sm'
                  : 'text-ink-muted hover:text-ink'
              }`}
              style={active ? { color: 'var(--accent-text)' } : undefined}
            >
              <Icon className="h-[18px] w-[18px]" strokeWidth={active ? 2.25 : 1.75} />
              <span className="leading-none">{label}</span>
            </button>
          );
        })}
      </nav>

      {searchOpen && (
        <CommandPalette
          onClose={() => setSearchOpen(false)}
          onNavigate={navigate}
          onSelectProject={(id) => openProject(id)}
          onCreateQuote={() => setQuoteModalState({ open: true })}
        />
      )}

      {accountSwitcherOpen && (
        <AccountSwitcherModal
          open={true}
          onClose={() => setAccountSwitcherOpen(false)}
          onSwitched={handleAccountSwitched}
        />
      )}

      {quoteModalState.open && (
        <CreateQuoteModal
          initialTitle={quoteModalState.title}
          initialClientName={quoteModalState.clientName}
          initialLines={quoteModalState.lines}
          onClose={() => setQuoteModalState({ open: false })}
        />
      )}

      <ToastStack />
    </div>
  );
}

export default function Home() {
  return (
    <DaliciaThemeProvider>
      <DaliciaProvider>
        <DaliciaShell />
      </DaliciaProvider>
    </DaliciaThemeProvider>
  );
}
