'use client';

import { useEffect, useState } from 'react';
import { Building2, CalendarDays, Clock3, FileText, LayoutDashboard, Menu, Search, Zap } from 'lucide-react';
import { DaliciaProvider, useDalicia } from '@/lib/dalicia-store';
import type { NavPage, ProjectTab, QuoteLine } from '@/lib/dalicia-types';
import { Sidebar } from '@/components/dalicia/sidebar';
import { CommandPalette } from '@/components/dalicia/command-palette';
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

function DaliciaShell() {
  const { state } = useDalicia();
  const [page, setPage] = useState<NavPage>('dashboard');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [projectInitialTab, setProjectInitialTab] = useState<ProjectTab>('informations');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quoteModalState, setQuoteModalState] = useState<{ open: boolean; title?: string; lines?: QuoteLine[] }>({ open: false });
  const [openInvoiceModalOnMount, setOpenInvoiceModalOnMount] = useState(false);
  const [openExpenseModalOnMount, setOpenExpenseModalOnMount] = useState(false);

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

  const selectedProject = selectedProjectId
    ? state.projects.find((p) => p.id === selectedProjectId) ?? null
    : null;

  return (
    <div className="flex min-h-screen bg-cloud text-ink">
      <Sidebar
        activePage={page}
        onNavigate={navigate}
        onOpenSearch={() => setSearchOpen(true)}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Compact mobile-only header bar */}
        <header className="no-print sticky top-0 z-20 flex h-14 items-center justify-between border-b border-line bg-white/95 px-4 backdrop-blur lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Ouvrir le menu"
            className="rounded-lg p-2 text-ink hover:bg-mist"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-sun text-ink">
              <Zap className="h-4 w-4 fill-current" />
            </span>
            <span className="text-[17px] font-extrabold tracking-[-0.04em] text-ink">dalicia.</span>
          </div>
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Rechercher"
            className="rounded-lg p-2 text-ink hover:bg-mist"
          >
            <Search className="h-5 w-5" />
          </button>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 pb-24 sm:p-6 sm:pb-24 lg:p-8 lg:pb-10">
          {page === 'dashboard' && (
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

          {page === 'assistant' && (
            <QuoteTemplatesView
              onUseTemplate={(title, lines) => setQuoteModalState({ open: true, title, lines })}
            />
          )}

          {page === 'opportunities' && <OpportunitiesView />}

          {page === 'messages' && <MessagesInboxView onOpenProject={(id) => openProject(id)} />}

          {page === 'contacts' && <ContactsView />}

          {page === 'quotes' && (
            <QuotesView
              onCreate={() => setQuoteModalState({ open: true })}
              onOpenTemplates={() => navigate('assistant')}
              onOpenProject={(id) => openProject(id)}
            />
          )}

          {page === 'invoices' && (
            <BillingDocumentsView
              key="invoice"
              kind="invoice"
              initialModalOpen={openInvoiceModalOnMount}
              onClearModalFlag={() => setOpenInvoiceModalOnMount(false)}
            />
          )}
          {page === 'credit-notes' && <BillingDocumentsView key="credit-note" kind="credit-note" />}
          {page === 'purchase-orders' && <BillingDocumentsView key="purchase-order" kind="purchase-order" />}
          {page === 'delivery-notes' && <BillingDocumentsView key="delivery-note" kind="delivery-note" />}

          {page === 'catalog' && <CatalogView />}

          {page === 'billing-settings' && <SettingsView isBillingOnly />}

          {page === 'expenses' && (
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
              />
            ) : (
              <ProjectsView onSelectProject={(id) => openProject(id)} />
            ))}

          {page === 'profitability' && (
            <GlobalProfitabilityView onOpenProject={(id) => openProject(id, 'rentabilite')} />
          )}

          {page === 'progress-billings' && (
            <GlobalProgressBillingsView onOpenProject={(id, tab) => openProject(id, tab)} />
          )}

          {page === 'closure-reports' && (
            <GlobalClosureReportsView onOpenProject={(id, tab) => openProject(id, tab)} />
          )}

          {page === 'pointage' && <PointageView />}

          {page === 'visibility' && <VisibilityView />}

          {page === 'settings' && <SettingsView />}
        </main>
      </div>

      {/* Mobile bottom tab bar */}
      <nav className="no-print fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-line bg-white/95 px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur lg:hidden">
        {(
          [
            ['Accueil', 'dashboard', LayoutDashboard],
            ['Planning', 'planning', CalendarDays],
            ['Pointage', 'pointage', Clock3],
            ['Devis', 'quotes', FileText],
            ['Chantiers', 'projects', Building2],
          ] as const
        ).map(([label, key, Icon]) => {
          const active = page === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => navigate(key)}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-lg text-[10px] font-semibold ${
                active ? 'text-ink' : 'text-ink-muted'
              }`}
            >
              <span
                className={`flex h-7 w-10 items-center justify-center rounded-full ${
                  active && key === 'pointage' ? 'bg-sun text-ink' : active ? 'bg-mist text-ink' : ''
                }`}
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={active ? 2.2 : 1.75} />
              </span>
              {label}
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

      {quoteModalState.open && (
        <CreateQuoteModal
          initialTitle={quoteModalState.title}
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
    <DaliciaProvider>
      <DaliciaShell />
    </DaliciaProvider>
  );
}
