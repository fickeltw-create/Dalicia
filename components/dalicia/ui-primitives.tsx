'use client';

import { useState, type ReactNode } from 'react';
import { Building2, CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { useDalicia } from '@/lib/dalicia-store';

export type StatusTone = 'emerald' | 'blue' | 'amber' | 'rose' | 'slate';

const TONE_MAP: Record<StatusTone, string> = {
  emerald: 'bg-[#e6f6ef] text-[#117a55]',
  blue: 'bg-[#e8f2fc] text-[#1f6299]',
  amber: 'bg-[#fef4db] text-[#9c6205]',
  rose: 'bg-[#fcebeb] text-[#b43636]',
  slate: 'bg-[#eef2f5] text-[#4b5868]',
};

export function StatusTag({ label, tone = 'slate' }: { label: string; tone?: StatusTone }) {
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ring-black/[0.04] ${TONE_MAP[tone]}`}>
      {label}
    </span>
  );
}

export function statusToneFor(status: string): StatusTone {
  switch (status) {
    case 'Accepté':
    case 'Payé':
    case 'Payée':
    case 'Validé':
    case 'Validée':
    case 'Terminé':
    case 'Terminée':
    case 'Conforme':
    case 'Signé sans réserve':
    case 'Gagné':
      return 'emerald';
    case 'Envoyé':
    case 'Facturé':
      return 'blue';
    case 'En cours':
    case 'En pause':
    case 'À valider':
    case 'En attente de signature':
    case 'Signé avec réserves':
    case 'À facturer':
    case 'Visite planifiée':
    case 'Négociation':
      return 'amber';
    case 'Impayé':
    case 'Non payée':
    case 'En retard':
    case 'Réserve':
      return 'rose';
    default:
      return 'slate';
  }
}

export function ModalShell({
  title,
  subtitle,
  onClose,
  maxWidth = 'max-w-xl',
  children,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  maxWidth?: string;
  children: ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 backdrop-blur-md sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={`flex max-h-[92vh] w-full ${maxWidth} flex-col overflow-hidden rounded-t-[24px] border border-line bg-[var(--bg-surface-solid)] shadow-[var(--shadow-float)] sm:rounded-[22px]`}>
        <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
          <div className="min-w-0">
            <h2 className="truncate text-[18px] font-bold tracking-[-0.025em] text-ink">{title}</h2>
            {subtitle && <p className="mt-0.5 text-xs text-ink-muted">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="shrink-0 rounded-full p-1.5 text-ink-muted transition hover:bg-mist hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

export function ImageWithFallback({
  src,
  alt,
  className = '',
}: {
  src?: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className={`flex items-center justify-center bg-gradient-to-br from-[#e7edf3] to-[#d6e0ea] text-[#6d7f93] ${className}`}>
        <Building2 className="h-8 w-8 opacity-60" strokeWidth={1.5} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function ToastStack() {
  const { toasts, dismissToast } = useDalicia();
  if (!toasts.length) return null;

  return (
    <div className="no-print fixed bottom-20 right-4 z-[60] flex flex-col gap-2 lg:bottom-5 lg:right-5">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="apple-glass flex min-w-[260px] max-w-sm items-center gap-3 rounded-2xl border border-line px-4 py-3 text-sm font-medium text-ink shadow-[var(--shadow-float)]"
        >
          {toast.tone === 'warning' ? (
            <AlertTriangle className="h-4 w-4 shrink-0 text-[#d97706]" />
          ) : toast.tone === 'info' ? (
            <Info className="h-4 w-4 shrink-0 text-[#2779bd]" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#159a6c]" />
          )}
          <span className="flex-1 text-[13px]">{toast.text}</span>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Fermer la notification"
            className="text-ink-muted hover:text-ink"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
