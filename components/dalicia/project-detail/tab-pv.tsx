'use client';

import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  FilePlus2,
  Info,
  PenTool,
  Printer,
  RotateCcw,
  Send,
  ShieldCheck,
} from 'lucide-react';
import type { ClosureReport, ExternalSignTarget, Project } from '@/lib/dalicia-types';
import { useDalicia } from '@/lib/dalicia-store';
import { formatDateFr, formatMoney } from '@/lib/dalicia-format';
import { SendDocumentModal } from '../send-document-modal';
import { ModalShell, StatusTag, statusToneFor } from '../ui-primitives';

export function TabPV({
  project,
  onPreviewPortal,
}: {
  project: Project;
  onPreviewPortal?: (target: ExternalSignTarget) => void;
}) {
  const {
    state,
    isBoss,
    createClosureReportForProject,
    sendClosureReport,
    toggleClosureLotStatus,
    signClosureReport,
  } = useDalicia();
  const [signingOpen, setSigningOpen] = useState(false);
  const [sendOpen, setSendOpen] = useState(false);

  const report = state.closureReports.find((r) => r.projectId === project.id) ?? null;

  if (!report) {
    return (
      <div className="surface-card rounded-xl p-10 text-center">
        <FilePlus2 className="mx-auto h-10 w-10 text-ink-muted" />
        <h3 className="mt-3 text-base font-bold text-ink">
          Aucun PV de réception généré pour « {project.name} »
        </h3>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-muted">
          Générez le procès-verbal pré-rempli à partir du chantier et du devis associé pour
          l’envoyer par e-mail ou SMS à votre client.
        </p>
        {isBoss && (
          <button
            type="button"
            onClick={() => createClosureReportForProject(project.id)}
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-sun px-5 text-sm font-bold text-ink hover:bg-sun-hover"
          >
            <FilePlus2 className="h-4 w-4" /> Générer le PV de réception
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header action bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-mono text-lg font-bold text-ink">{report.number}</h2>
          <StatusTag label={report.status} tone={statusToneFor(report.status)} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-white px-3.5 text-xs font-semibold text-ink hover:bg-mist"
          >
            <Printer className="h-4 w-4" /> Imprimer
          </button>
          {onPreviewPortal && (
            <button
              type="button"
              onClick={() => onPreviewPortal({ kind: 'pv', id: report.id })}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-white px-3.5 text-xs font-semibold text-ink hover:bg-mist"
            >
              <ExternalLink className="h-4 w-4" /> Lien client
            </button>
          )}
          <button
            type="button"
            onClick={() => setSendOpen(true)}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-sun px-4 text-[13px] font-bold text-ink hover:bg-sun-hover"
          >
            <Send className="h-4 w-4" /> Envoyer (Email / SMS)
          </button>
          <button
            type="button"
            onClick={() => setSigningOpen(true)}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-ink px-4 text-[13px] font-bold text-white hover:bg-ink-hover"
          >
            <PenTool className="h-4 w-4 text-[#f5c533]" /> Signer sur place
          </button>
        </div>
      </div>

      {/* Main 2-column layout: Timeline + Printable Document */}
      <div className="grid gap-6 xl:grid-cols-[260px_1fr] items-start">
        <aside className="no-print space-y-5 pt-2">
          {report.events.map((ev, idx) => (
            <div key={ev.id} className="relative flex gap-3.5">
              {idx < report.events.length - 1 && (
                <span className="absolute left-[13px] top-8 h-[calc(100%+4px)] w-px bg-line" />
              )}
              <span
                className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                  ev.kind === 'signed'
                    ? 'bg-[#d9f3e7] text-[#117a55]'
                    : ev.kind === 'opened'
                    ? 'bg-[#d9f3e7] text-[#159a6c]'
                    : ev.kind === 'sent'
                    ? 'bg-[#e8f2fc] text-[#1f6299]'
                    : 'bg-mist text-ink-muted'
                }`}
              >
                {ev.kind === 'signed' ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : ev.kind === 'opened' ? (
                  <Eye className="h-3.5 w-3.5" />
                ) : ev.kind === 'sent' ? (
                  <Send className="h-3.5 w-3.5" />
                ) : (
                  <Info className="h-3.5 w-3.5" />
                )}
              </span>
              <div className="pb-1">
                <p className="text-[13px] font-bold text-ink">{ev.label}</p>
                {ev.detail && <p className="text-xs text-ink-muted">{ev.detail}</p>}
                <p className="mt-0.5 text-[11px] text-ink-muted tabular">{ev.timestamp}</p>
              </div>
            </div>
          ))}
        </aside>

        <article className="surface-card rounded-xl p-6 sm:p-10">
          <div className="flex flex-col justify-between gap-4 border-b-2 border-[#f5c533] pb-6 sm:flex-row sm:items-start">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-ink text-white">
                <span className="text-lg font-extrabold leading-none text-[#f5c533]">
                  {state.company.shortCode}
                </span>
                <span className="mt-0.5 text-[8px] font-semibold tracking-wider text-white/80">
                  RÉNOV
                </span>
              </div>
              <div>
                <h3 className="text-[15px] font-extrabold text-ink">{state.company.name}</h3>
                <p className="text-xs text-ink-muted">{state.company.address}</p>
                <p className="text-xs text-ink-muted">SIRET {state.company.siret}</p>
                <p className="text-xs text-ink-muted">
                  {state.company.phone} · {state.company.email}
                </p>
              </div>
            </div>

            <div className="sm:text-right">
              <h4 className="text-[20px] font-extrabold leading-tight tracking-[-0.02em] text-ink">
                Procès-verbal de réception
                <br />
                des travaux
              </h4>
              <p className="mt-1 font-mono text-xs text-ink-muted tabular">
                N° {report.number} · Établi le {formatDateFr(report.createdDate)}
              </p>
            </div>
          </div>

          <div className="mt-7">
            <div className="flex items-center gap-2.5 text-xs font-extrabold uppercase tracking-[0.06em] text-ink">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ink text-[11px] text-white">
                1
              </span>
              Les parties
            </div>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-line bg-[#fafbfc] p-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-ink-muted">
                  Maître d’ouvrage
                </p>
                <p className="mt-1.5 text-sm font-bold text-ink">{report.clientName}</p>
                <p className="text-xs text-ink-muted">{report.clientAddress}</p>
                <p className="text-xs text-ink-muted">
                  {report.clientEmail} {report.clientPhone ? `· ${report.clientPhone}` : ''}
                </p>
              </div>
              <div className="rounded-lg border border-line bg-[#fafbfc] p-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-ink-muted">
                  Entreprise
                </p>
                <p className="mt-1.5 text-sm font-bold text-ink">{state.company.name}</p>
                <p className="text-xs text-ink-muted">SAS · SIRET {state.company.siret}</p>
                <p className="text-xs text-ink-muted">
                  Représentée par {state.company.managerName}, gérant
                </p>
              </div>
            </div>
          </div>

          <div className="mt-7">
            <div className="flex items-center gap-2.5 text-xs font-extrabold uppercase tracking-[0.06em] text-ink">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ink text-[11px] text-white">
                2
              </span>
              Objet de la réception
            </div>
            <dl className="mt-3 divide-y divide-line text-[13px]">
              <div className="grid grid-cols-[140px_1fr] py-2">
                <dt className="text-ink-muted">Chantier</dt>
                <dd className="font-semibold text-ink">
                  {project.name}, {project.address}, {project.city}
                </dd>
              </div>
              <div className="grid grid-cols-[140px_1fr] py-2">
                <dt className="text-ink-muted">Marché</dt>
                <dd className="font-medium text-ink">{report.quoteRef}</dd>
              </div>
              <div className="grid grid-cols-[140px_1fr] py-2">
                <dt className="text-ink-muted">Montant des travaux</dt>
                <dd className="font-mono font-bold text-ink tabular">
                  {formatMoney(report.amountHtCents)} HT, soit {formatMoney(report.amountTtcCents)} TTC (TVA {report.vatRate} %)
                </dd>
              </div>
              <div className="grid grid-cols-[140px_1fr] py-2">
                <dt className="text-ink-muted">Période des travaux</dt>
                <dd className="font-medium text-ink">{report.workPeriod}</dd>
              </div>
            </dl>
          </div>

          <div className="mt-7">
            <div className="flex items-center gap-2.5 text-xs font-extrabold uppercase tracking-[0.06em] text-ink">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ink text-[11px] text-white">
                3
              </span>
              Travaux réceptionnés
            </div>
            <div className="mt-3 overflow-x-auto rounded-lg border border-line">
              <table className="w-full text-left text-[13px]">
                <thead className="bg-[#fafbfc] text-[11px] font-semibold uppercase tracking-[0.05em] text-ink-muted">
                  <tr>
                    <th className="px-4 py-2.5">Lot</th>
                    <th className="px-4 py-2.5 text-right">Montant HT</th>
                    <th className="px-4 py-2.5 text-right">État</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {report.lots.map((lot) => (
                    <tr key={lot.id}>
                      <td className="px-4 py-2.5 font-medium text-ink">{lot.description}</td>
                      <td className="px-4 py-2.5 text-right font-mono text-ink tabular">
                        {formatMoney(lot.amountHtCents)}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => toggleClosureLotStatus(report.id, lot.id)}
                          title="Cliquer pour basculer Conforme / Réserve"
                        >
                          <StatusTag label={lot.status} tone={statusToneFor(lot.status)} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {report.signatureDataUrl && (
            <div className="mt-8 rounded-xl border border-[#bde6d5] bg-[#f3fbf7] p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#117a55]">
                    <ShieldCheck className="h-4 w-4" /> {report.status}
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">Signé le {report.signedAt}</p>
                  {report.reservesText && (
                    <p className="mt-2 text-xs text-ink">
                      <strong>Réserves :</strong> {report.reservesText}
                    </p>
                  )}
                </div>
                <div className="rounded-lg border border-line bg-white p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={report.signatureDataUrl}
                    alt="Signature du maître d’ouvrage"
                    className="h-16 w-44 object-contain"
                  />
                </div>
              </div>
            </div>
          )}
        </article>
      </div>

      {sendOpen && (
        <SendDocumentModal
          open={true}
          onClose={() => setSendOpen(false)}
          kind="pv"
          id={report.id}
          number={report.number}
          title={project.name}
          clientName={report.clientName}
          defaultEmail={report.clientEmail}
          defaultPhone={report.clientPhone}
          totalTtcCents={report.amountTtcCents}
          onSent={(channel, recipient) => sendClosureReport(report.id, channel, recipient)}
          onPreviewPortal={onPreviewPortal}
        />
      )}

      {signingOpen && (
        <SignatureModal
          report={report}
          project={project}
          companyName={state.company.name}
          onClose={() => setSigningOpen(false)}
          onSign={(payload) => {
            signClosureReport(report.id, payload);
            setSigningOpen(false);
          }}
        />
      )}
    </div>
  );
}

function SignatureModal({
  report,
  project,
  companyName,
  onClose,
  onSign,
}: {
  report: ClosureReport;
  project: Project;
  companyName: string;
  onClose: () => void;
  onSign: (payload: { withReserves: boolean; reservesText: string; signatureDataUrl: string }) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [withReserves, setWithReserves] = useState(false);
  const [reservesText, setReservesText] = useState(report.reservesText);
  const [accepted, setAccepted] = useState(false);
  const [hasStroke, setHasStroke] = useState(false);
  const drawingRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.strokeStyle = '#11224a';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }, []);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    drawingRef.current = true;
    const { x, y } = getPoint(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPoint(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    setHasStroke(true);
  };

  const onPointerUp = () => {
    drawingRef.current = false;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    setHasStroke(false);
  };

  const handleConfirm = () => {
    if (!canvasRef.current || !accepted || !hasStroke) return;
    const dataUrl = canvasRef.current.toDataURL('image/png');
    onSign({ withReserves, reservesText, signatureDataUrl: dataUrl });
  };

  return (
    <ModalShell
      title={`Signature — ${project.name}`}
      subtitle={`${companyName} · Signature électronique sécurisée`}
      onClose={onClose}
      maxWidth="max-w-xl"
    >
      <div className="space-y-5">
        <div className="grid gap-3 rounded-lg bg-mist/70 p-3 text-xs sm:grid-cols-3">
          <div>
            <p className="text-ink-muted">Maître d’ouvrage</p>
            <p className="font-bold text-ink">{report.clientName}</p>
          </div>
          <div>
            <p className="text-ink-muted">Référence</p>
            <p className="font-mono font-bold text-ink">{report.number}</p>
          </div>
          <div>
            <p className="text-ink-muted">Travaux</p>
            <p className="font-semibold text-ink">{report.workPeriod}</p>
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-bold text-ink">Votre décision</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setWithReserves(false)}
              className={`rounded-xl border-2 p-3.5 text-left transition ${
                !withReserves ? 'border-ink bg-white' : 'border-line bg-[#fafbfc]'
              }`}
            >
              <p className="text-[13px] font-bold text-ink">Réception sans réserve</p>
              <p className="mt-0.5 text-[11px] text-ink-muted">
                Les travaux sont conformes au devis
              </p>
            </button>
            <button
              type="button"
              onClick={() => setWithReserves(true)}
              className={`rounded-xl border-2 p-3.5 text-left transition ${
                withReserves ? 'border-[#d97706] bg-[#fffaf0]' : 'border-line bg-[#fafbfc]'
              }`}
            >
              <p className="text-[13px] font-bold text-ink">Réception avec réserves</p>
              <p className="mt-0.5 text-[11px] text-ink-muted">Listez les points à reprendre</p>
            </button>
          </div>
          {withReserves && (
            <textarea
              rows={2}
              value={reservesText}
              onChange={(e) => setReservesText(e.target.value)}
              placeholder="Décrivez précisément les réserves constatées..."
              className="mt-3 w-full rounded-lg border border-line px-3 py-2 text-xs outline-none focus:border-[#d97706]"
            />
          )}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-xs font-bold text-ink">Signature du maître d’ouvrage</span>
            <button
              type="button"
              onClick={clearCanvas}
              className="inline-flex items-center gap-1 text-xs font-semibold text-ink-muted hover:text-ink"
            >
              <RotateCcw className="h-3 w-3" /> Effacer
            </button>
          </div>
          <div className="relative overflow-hidden rounded-xl border-2 border-dashed border-[#c5d0db] bg-white">
            <canvas
              ref={canvasRef}
              width={520}
              height={170}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerLeave={onPointerUp}
              className="h-[160px] w-full cursor-crosshair touch-none"
            />
            {!hasStroke && (
              <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-ink-muted/70">
                Dessinez votre signature ici (souris ou tactile)
              </span>
            )}
            <div className="pointer-events-none absolute inset-x-6 bottom-8 border-b border-line" />
          </div>
        </div>

        <label className="flex cursor-pointer items-start gap-2.5 text-xs text-ink">
          <input
            type="checkbox"
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-line accent-[#111e31]"
          />
          <span>J’ai lu le procès-verbal et j’accepte la réception des travaux.</span>
        </label>

        <button
          type="button"
          disabled={!accepted || !hasStroke}
          onClick={handleConfirm}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-sun text-sm font-bold text-ink transition hover:bg-sun-hover disabled:cursor-not-allowed disabled:opacity-45"
        >
          <PenTool className="h-4 w-4" /> Signer le PV de réception
        </button>
      </div>
    </ModalShell>
  );
}
