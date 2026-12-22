'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  FileCheck2,
  PenTool,
  Printer,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { formatDateFr, formatMoney } from '@/lib/dalicia-format';
import { useDalicia } from '@/lib/dalicia-store';
import type { ExternalSignTarget } from '@/lib/dalicia-types';
import { StatusTag, statusToneFor } from './ui-primitives';

function SignatureCanvas({
  onChange,
}: {
  onChange: (dataUrl: string | null) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [hasInk, setHasInk] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.strokeStyle = '#111e31';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }, []);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handleDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    drawingRef.current = true;
    const { x, y } = getPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handleMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    setHasInk(true);
  };

  const handleUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    if (canvasRef.current && hasInk) {
      onChange(canvasRef.current.toDataURL('image/png'));
    }
  };

  const clear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasInk(false);
    onChange(null);
  };

  return (
    <div className="space-y-2">
      <div className="relative overflow-hidden rounded-xl border-2 border-dashed border-[#cbd5e1] bg-[#fafbfc]">
        <canvas
          ref={canvasRef}
          width={640}
          height={200}
          onPointerDown={handleDown}
          onPointerMove={handleMove}
          onPointerUp={handleUp}
          onPointerCancel={handleUp}
          onPointerLeave={handleUp}
          className="h-44 w-full touch-none cursor-crosshair"
        />
        {!hasInk && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-[13px] text-[#94a3b8]">
            Signez ici avec la souris ou le doigt
          </div>
        )}
      </div>
      <div className="flex items-center justify-between text-[12px] text-[#6d7c8f]">
        <span>Tracé manuscrit horodaté</span>
        <button
          type="button"
          onClick={clear}
          className="inline-flex items-center gap-1 font-semibold text-[#526072] hover:text-[#111e31]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Effacer
        </button>
      </div>
    </div>
  );
}

export function ClientPortalView({
  target,
  onExit,
  isPreview = false,
}: {
  target: ExternalSignTarget;
  onExit: () => void;
  isPreview?: boolean;
}) {
  const { state, signQuote, declineQuote, signDocument, signClosureReport, notify } = useDalicia();
  const [signatureDataUrl, setSignatureDataUrl] = useState<string | null>(null);
  const [signerName, setSignerName] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [withReserves, setWithReserves] = useState(false);
  const [reservesText, setReservesText] = useState('');
  const [declineOpen, setDeclineOpen] = useState(false);
  const [declineReason, setDeclineReason] = useState('');

  const quote = target.kind === 'quote' ? state.quotes.find((q) => q.id === target.id) : null;
  const doc = target.kind === 'invoice' ? state.documents.find((d) => d.id === target.id) : null;
  const pv = target.kind === 'pv' ? state.closureReports.find((r) => r.id === target.id) : null;

  const clientNameDefault = quote?.clientName ?? doc?.clientName ?? pv?.clientName ?? '';

  useEffect(() => {
    setSignerName(clientNameDefault);
  }, [clientNameDefault]);

  const notFound = !quote && !doc && !pv;
  const alreadySigned = Boolean(
    (quote && (quote.signatureDataUrl || quote.status === 'Accepté')) ||
      (doc && doc.signatureDataUrl) ||
      (pv && pv.status !== 'En attente de signature')
  );

  const handleSign = () => {
    if (!signerName.trim()) {
      notify('Indiquez votre nom complet', 'warning');
      return;
    }
    if (!acceptedTerms) {
      notify('Veuillez confirmer la case d’accord', 'warning');
      return;
    }
    if (!signatureDataUrl) {
      notify('Veuillez apposer votre signature', 'warning');
      return;
    }
    if (quote) {
      signQuote(quote.id, signatureDataUrl, signerName.trim());
    } else if (doc) {
      signDocument(doc.id, signatureDataUrl, signerName.trim());
    } else if (pv) {
      signClosureReport(pv.id, {
        withReserves,
        reservesText: withReserves ? reservesText.trim() : '',
        signatureDataUrl,
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f6f8] text-[#111e31]">
      {/* Header */}
      <header className="border-b border-[#e4e9ee] bg-white print:hidden">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#111e31] text-[12px] font-bold text-[#f5c533]">
              {state.company.shortCode}
            </div>
            <div>
              <p className="text-[14px] font-bold leading-tight text-[#111e31]">
                {state.company.name}
              </p>
              <p className="text-[11.5px] text-[#6d7c8f]">Espace client sécurisé · Signature externe</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#dce2e9] bg-white px-3 py-1.5 text-[12.5px] font-semibold text-[#111e31] hover:bg-[#f4f6f8]"
            >
              <Printer className="h-3.5 w-3.5" />
              Imprimer / PDF
            </button>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#111e31] px-3 py-1.5 text-[12.5px] font-semibold text-white hover:bg-[#1e314c]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {isPreview ? 'Retour à l’application' : 'Accès équipe'}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        {notFound ? (
          <div className="surface-card rounded-2xl p-10 text-center">
            <FileCheck2 className="mx-auto h-10 w-10 text-[#9aa7b8]" />
            <h1 className="mt-4 text-[18px] font-bold text-[#111e31]">Document introuvable</h1>
            <p className="mt-2 text-[13.5px] text-[#6d7c8f]">
              Ce lien de signature a peut-être expiré ou le document a été supprimé.
            </p>
            <button
              type="button"
              onClick={onExit}
              className="mt-5 rounded-lg bg-[#f5c533] px-4 py-2 text-[13px] font-bold text-[#111e31]"
            >
              Retour à l’accueil
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Document card */}
            <section className="surface-card overflow-hidden rounded-2xl">
              <div className="border-b-2 border-[#f5c533] bg-white p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#111e31] text-[13px] font-bold text-[#f5c533]">
                        {state.company.shortCode}
                      </div>
                      <div>
                        <h2 className="text-[16px] font-bold text-[#111e31]">
                          {state.company.name}
                        </h2>
                        <p className="text-[12px] text-[#6d7c8f]">{state.company.address}</p>
                        <p className="text-[11.5px] text-[#8795a7]">
                          SIRET {state.company.siret} · {state.company.phone}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6d7c8f]">
                      {quote ? 'Devis' : doc ? 'Facture' : 'Procès-verbal de réception'}
                    </p>
                    <h1 className="font-mono text-[22px] font-bold text-[#111e31]">
                      {quote?.number ?? doc?.number ?? pv?.number}
                    </h1>
                    <div className="mt-2">
                      <StatusTag
                        label={quote?.status ?? doc?.status ?? pv?.status ?? ''}
                        tone={statusToneFor(quote?.status ?? doc?.status ?? pv?.status ?? '')}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-6 p-6 sm:p-8">
                {/* Parties */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#e8edf2] bg-[#fafbfc] p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6d7c8f]">
                      Client
                    </p>
                    <p className="mt-1 text-[14px] font-bold text-[#111e31]">
                      {quote?.clientName ?? doc?.clientName ?? pv?.clientName}
                    </p>
                    {pv?.clientAddress && (
                      <p className="text-[12.5px] text-[#526072]">{pv.clientAddress}</p>
                    )}
                    {(doc?.clientEmail || pv?.clientEmail) && (
                      <p className="mt-1 text-[12px] text-[#6d7c8f]">
                        {doc?.clientEmail || pv?.clientEmail}
                      </p>
                    )}
                  </div>
                  <div className="rounded-xl border border-[#e8edf2] bg-[#fafbfc] p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6d7c8f]">
                      Informations
                    </p>
                    <p className="mt-1 text-[13px] font-semibold text-[#111e31]">
                      {quote?.title ?? doc?.title ?? pv?.quoteRef}
                    </p>
                    <p className="mt-1 text-[12.5px] text-[#526072]">
                      Établi le {formatDateFr(quote?.date ?? doc?.date ?? pv?.createdDate ?? '')}
                    </p>
                    {quote && (
                      <p className="text-[12px] text-[#6d7c8f]">
                        Valable jusqu’au {formatDateFr(quote.validUntil)}
                      </p>
                    )}
                    {doc && (
                      <p className="text-[12px] text-[#6d7c8f]">
                        Échéance le {formatDateFr(doc.dueDate)}
                      </p>
                    )}
                    {pv && <p className="text-[12px] text-[#6d7c8f]">{pv.workPeriod}</p>}
                  </div>
                </div>

                {/* Quote Lines */}
                {quote && (
                  <div className="overflow-x-auto rounded-xl border border-[#e8edf2]">
                    <table className="w-full text-left text-[13px]">
                      <thead className="bg-[#f4f6f8] text-[11px] font-semibold uppercase tracking-wider text-[#6d7c8f]">
                        <tr>
                          <th className="px-4 py-2.5">Description</th>
                          <th className="px-4 py-2.5 text-right">Qté</th>
                          <th className="px-4 py-2.5 text-right">PU HT</th>
                          <th className="px-4 py-2.5 text-right">TVA</th>
                          <th className="px-4 py-2.5 text-right">Total HT</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#eef2f6]">
                        {quote.lines.map((line) => (
                          <tr key={line.id}>
                            <td className="px-4 py-3 font-medium text-[#111e31]">
                              {line.description}
                            </td>
                            <td className="tabular px-4 py-3 text-right text-[#526072]">
                              {line.quantity} {line.unit}
                            </td>
                            <td className="tabular px-4 py-3 text-right text-[#526072]">
                              {formatMoney(line.unitPriceCents)}
                            </td>
                            <td className="tabular px-4 py-3 text-right text-[#526072]">
                              {line.vatRate}%
                            </td>
                            <td className="tabular px-4 py-3 text-right font-semibold text-[#111e31]">
                              {formatMoney(Math.round(line.quantity * line.unitPriceCents))}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* PV Lots */}
                {pv && (
                  <div className="overflow-x-auto rounded-xl border border-[#e8edf2]">
                    <table className="w-full text-left text-[13px]">
                      <thead className="bg-[#f4f6f8] text-[11px] font-semibold uppercase tracking-wider text-[#6d7c8f]">
                        <tr>
                          <th className="px-4 py-2.5">Lot réceptionné</th>
                          <th className="px-4 py-2.5 text-right">Montant HT</th>
                          <th className="px-4 py-2.5 text-right">Constat</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#eef2f6]">
                        {pv.lots.map((lot) => (
                          <tr key={lot.id}>
                            <td className="px-4 py-3 font-medium text-[#111e31]">
                              {lot.description}
                            </td>
                            <td className="tabular px-4 py-3 text-right text-[#526072]">
                              {formatMoney(lot.amountHtCents)}
                            </td>
                            <td className="px-4 py-3 text-right">
                              <StatusTag
                                label={lot.status}
                                tone={lot.status === 'Conforme' ? 'emerald' : 'amber'}
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Totals */}
                <div className="flex justify-end">
                  <div className="w-full max-w-xs space-y-2 rounded-xl border border-[#e8edf2] bg-[#fafbfc] p-4 text-[13px]">
                    <div className="flex justify-between text-[#526072]">
                      <span>Total HT</span>
                      <span className="tabular font-semibold text-[#111e31]">
                        {formatMoney(
                          quote?.totalHtCents ?? doc?.totalHtCents ?? pv?.amountHtCents ?? 0
                        )}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-[#e4e9ee] pt-2 text-[15px] font-bold text-[#111e31]">
                      <span>Total TTC</span>
                      <span className="tabular">
                        {formatMoney(
                          quote?.totalTtcCents ?? doc?.totalTtcCents ?? pv?.amountTtcCents ?? 0
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Signature section */}
            <section className="surface-card rounded-2xl p-6 sm:p-8">
              {alreadySigned ? (
                <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e7f7ee] text-[#1e8e4e]">
                      <CheckCircle2 className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="text-[16px] font-bold text-[#111e31]">
                        Document signé électroniquement
                      </h3>
                      <p className="text-[13px] text-[#526072]">
                        Signé le {quote?.signedAt ?? doc?.signedAt ?? pv?.signedAt ?? 'aujourd’hui'}.
                        Une copie est archivée dans le dossier {state.company.name}.
                      </p>
                      {pv?.reservesText && (
                        <p className="mt-2 rounded-lg bg-[#fef7d8] px-3 py-2 text-[12.5px] text-[#7a5a00]">
                          Réserves mentionnées : {pv.reservesText}
                        </p>
                      )}
                    </div>
                  </div>
                  {(quote?.signatureDataUrl || doc?.signatureDataUrl || pv?.signatureDataUrl) && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={quote?.signatureDataUrl ?? doc?.signatureDataUrl ?? pv?.signatureDataUrl ?? ''}
                      alt="Signature client"
                      className="h-20 rounded-lg border border-[#e4e9ee] bg-white p-2"
                    />
                  )}
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="flex items-center gap-2.5">
                    <PenTool className="h-5 w-5 text-[#111e31]" />
                    <h3 className="text-[16px] font-bold text-[#111e31]">
                      {quote
                        ? 'Signer et accepter ce devis'
                        : doc
                        ? 'Accuser réception et signer'
                        : 'Signer le procès-verbal de réception'}
                    </h3>
                  </div>

                  {pv && (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <button
                          type="button"
                          onClick={() => setWithReserves(false)}
                          className={`rounded-xl border px-4 py-3 text-left text-[13px] font-semibold transition ${
                            !withReserves
                              ? 'border-[#1e8e4e] bg-[#e7f7ee] text-[#15693a]'
                              : 'border-[#dce2e9] bg-white text-[#526072]'
                          }`}
                        >
                          Réception sans réserve
                        </button>
                        <button
                          type="button"
                          onClick={() => setWithReserves(true)}
                          className={`rounded-xl border px-4 py-3 text-left text-[13px] font-semibold transition ${
                            withReserves
                              ? 'border-[#d4a017] bg-[#fef7d8] text-[#7a5a00]'
                              : 'border-[#dce2e9] bg-white text-[#526072]'
                          }`}
                        >
                          Réception avec réserves
                        </button>
                      </div>
                      {withReserves && (
                        <textarea
                          rows={3}
                          value={reservesText}
                          onChange={(e) => setReservesText(e.target.value)}
                          placeholder="Décrivez précisément les réserves constatées..."
                          className="w-full rounded-lg border border-[#dce2e9] px-3 py-2 text-[13px] focus:border-[#2779bd] focus:outline-none"
                        />
                      )}
                    </div>
                  )}

                  <div>
                    <label className="mb-1 block text-[12px] font-semibold text-[#526072]">
                      Nom et prénom du signataire
                    </label>
                    <input
                      value={signerName}
                      onChange={(e) => setSignerName(e.target.value)}
                      className="w-full max-w-sm rounded-lg border border-[#dce2e9] px-3 py-2 text-[13px] focus:border-[#2779bd] focus:outline-none"
                    />
                  </div>

                  <SignatureCanvas onChange={setSignatureDataUrl} />

                  <label className="flex items-start gap-2.5 text-[13px] text-[#526072]">
                    <input
                      type="checkbox"
                      checked={acceptedTerms}
                      onChange={(e) => setAcceptedTerms(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-[#cbd5e1]"
                    />
                    <span>
                      Je reconnais avoir pris connaissance du document et j’appose ma signature
                      électronique valant {quote ? 'bon pour accord' : doc ? 'accusé de réception' : 'procès-verbal de réception'}.
                    </span>
                  </label>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-1.5 text-[12px] text-[#6d7c8f]">
                      <ShieldCheck className="h-4 w-4 text-[#1e8e4e]" />
                      Signature horodatée automatiquement
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {quote && quote.status !== 'Décliné' && (
                        <button
                          type="button"
                          onClick={() => setDeclineOpen((v) => !v)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#f3c6c3] bg-white px-4 py-2.5 text-[13px] font-semibold text-[#d93025] hover:bg-[#feeceb]"
                        >
                          <XCircle className="h-4 w-4" />
                          Refuser ce devis
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleSign}
                        className="inline-flex items-center gap-2 rounded-lg bg-[#f5c533] px-5 py-2.5 text-[13.5px] font-bold text-[#111e31] hover:bg-[#e5b522]"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Valider et signer
                      </button>
                    </div>
                  </div>

                  {declineOpen && quote && (
                    <div className="rounded-xl border border-[#f3c6c3] bg-[#fff5f5] p-4">
                      <p className="text-[13px] font-semibold text-[#a51f16]">
                        Motif du refus (facultatif)
                      </p>
                      <textarea
                        rows={2}
                        value={declineReason}
                        onChange={(e) => setDeclineReason(e.target.value)}
                        placeholder="Budget, délais, changement de projet..."
                        className="mt-2 w-full rounded-lg border border-[#f3c6c3] bg-white px-3 py-2 text-[13px] focus:outline-none"
                      />
                      <div className="mt-3 flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setDeclineOpen(false)}
                          className="rounded-lg border border-[#dce2e9] bg-white px-3 py-1.5 text-[12.5px] font-semibold text-[#526072]"
                        >
                          Annuler
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            declineQuote(quote.id, declineReason.trim() || undefined);
                            setDeclineOpen(false);
                          }}
                          className="rounded-lg bg-[#d93025] px-3 py-1.5 text-[12.5px] font-bold text-white"
                        >
                          Confirmer le refus
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
