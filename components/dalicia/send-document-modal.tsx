'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Link2,
  Mail,
  MessageSquare,
  Send,
  Smartphone,
  X,
} from 'lucide-react';
import { buildExternalSignUrl, formatMoney } from '@/lib/dalicia-format';
import { useDalicia } from '@/lib/dalicia-store';
import type { ExternalSignTarget } from '@/lib/dalicia-types';

type SendChannel = 'email' | 'sms' | 'link';

export function SendDocumentModal({
  open,
  onClose,
  kind,
  id,
  number,
  title,
  clientName,
  defaultEmail,
  defaultPhone,
  totalTtcCents,
  onSent,
  onPreviewPortal,
}: {
  open: boolean;
  onClose: () => void;
  kind: 'quote' | 'invoice' | 'pv';
  id: string;
  number: string;
  title: string;
  clientName: string;
  defaultEmail?: string;
  defaultPhone?: string;
  totalTtcCents?: number;
  onSent: (channel: SendChannel, recipient: string) => void;
  onPreviewPortal?: (target: ExternalSignTarget) => void;
}) {
  const { state, notify } = useDalicia();
  const [channel, setChannel] = useState<SendChannel>('email');
  const [email, setEmail] = useState(defaultEmail ?? '');
  const [phone, setPhone] = useState(defaultPhone ?? '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const kindLabel =
    kind === 'quote' ? 'Devis' : kind === 'invoice' ? 'Facture' : 'PV de réception';

  const signUrl = useMemo(() => buildExternalSignUrl(kind, id), [kind, id]);

  useEffect(() => {
    if (!open) return;
    setEmail(defaultEmail ?? '');
    setPhone(defaultPhone ?? '');
    setCopied(false);

    const amountPart =
      typeof totalTtcCents === 'number' ? ` (${formatMoney(totalTtcCents)} TTC)` : '';
    setSubject(`${kindLabel} n° ${number} — ${state.company.name}`);
    setMessage(
      `Bonjour ${clientName},\n\nVeuillez trouver ci-dessous votre ${kindLabel.toLowerCase()} n° ${number}${amountPart} concernant « ${title} ».\n\nConsultez et signez le document en ligne sans compte via ce lien sécurisé :\n${signUrl}\n\nRestant à votre disposition,\n${state.company.managerName}\n${state.company.name}`
    );
  }, [open, defaultEmail, defaultPhone, kindLabel, number, title, clientName, totalTtcCents, signUrl, state.company]);

  if (!open) return null;

  const smsText = `Bonjour ${clientName}, votre ${kindLabel.toLowerCase()} n° ${number} (${state.company.name}) est disponible pour consultation et signature : ${signUrl}`;

  const mailtoHref = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(message)}`;

  const smsHref = `sms:${encodeURIComponent(phone.replace(/\s+/g, ''))}?body=${encodeURIComponent(
    smsText
  )}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(signUrl);
      setCopied(true);
      notify('Lien de signature copié');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      notify('Copiez le lien affiché ci-dessous', 'info');
    }
  };

  const handleMarkSent = () => {
    const recipient =
      channel === 'email'
        ? email.trim() || 'E-mail client'
        : channel === 'sms'
        ? phone.trim() || 'Mobile client'
        : 'Lien direct';
    if (channel === 'email' && !email.trim()) {
      notify('Renseignez une adresse e-mail client', 'warning');
      return;
    }
    if (channel === 'sms' && !phone.trim()) {
      notify('Renseignez un numéro de téléphone client', 'warning');
      return;
    }
    onSent(channel, recipient);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[65] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#e4e9ee] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#e8edf2] px-6 py-4">
          <div>
            <h3 className="text-[16px] font-bold text-[#111e31]">
              Envoyer {kindLabel.toLowerCase()} {number}
            </h3>
            <p className="text-[12px] text-[#6d7c8f]">
              {clientName} · lien externe de consultation et signature
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#8795a7] hover:bg-[#f4f6f8] hover:text-[#111e31]"
            aria-label="Fermer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Channel switcher */}
        <div className="border-b border-[#eef2f6] bg-[#fafbfc] px-6 py-3">
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'email', label: 'E-mail', icon: Mail },
                { id: 'sms', label: 'SMS', icon: Smartphone },
                { id: 'link', label: 'Lien direct', icon: Link2 },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = channel === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setChannel(item.id)}
                  className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-[13px] font-semibold transition ${
                    active
                      ? 'border-[#111e31] bg-[#111e31] text-white'
                      : 'border-[#e4e9ee] bg-white text-[#526072] hover:bg-[#f4f6f8]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-4 px-6 py-5">
          {channel === 'email' && (
            <>
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-[#526072]">
                  Adresse e-mail du client
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="client@exemple.fr"
                  className="w-full rounded-lg border border-[#dce2e9] px-3 py-2 text-[13px] text-[#111e31] focus:border-[#2779bd] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-[#526072]">Objet</label>
                <input
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full rounded-lg border border-[#dce2e9] px-3 py-2 text-[13px] text-[#111e31] focus:border-[#2779bd] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-[#526072]">Message</label>
                <textarea
                  rows={6}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full rounded-lg border border-[#dce2e9] px-3 py-2 text-[13px] leading-relaxed text-[#111e31] focus:border-[#2779bd] focus:outline-none"
                />
              </div>
            </>
          )}

          {channel === 'sms' && (
            <>
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-[#526072]">
                  Numéro de mobile du client
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="06 12 34 56 78"
                  className="w-full rounded-lg border border-[#dce2e9] px-3 py-2 text-[13px] text-[#111e31] focus:border-[#2779bd] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-semibold text-[#526072]">
                  Aperçu du SMS
                </label>
                <div className="rounded-xl border border-[#e4e9ee] bg-[#f4f6f8] p-3.5 text-[13px] leading-relaxed text-[#111e31]">
                  {smsText}
                </div>
                <p className="mt-1.5 text-[11px] text-[#6d7c8f]">
                  Ouvre l’application SMS sur mobile ou prépare le lien à envoyer.
                </p>
              </div>
            </>
          )}

          {channel === 'link' && (
            <div className="space-y-3">
              <p className="text-[13px] text-[#526072]">
                Partagez ce lien par WhatsApp, e-mail ou SMS. Votre client peut consulter le{' '}
                {kindLabel.toLowerCase()} et signer directement depuis son téléphone sans se connecter.
              </p>
              <div className="flex items-center gap-2">
                <input
                  readOnly
                  value={signUrl}
                  className="min-w-0 flex-1 rounded-lg border border-[#dce2e9] bg-[#fafbfc] px-3 py-2 font-mono text-[12px] text-[#111e31]"
                />
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#dce2e9] bg-white px-3 py-2 text-[12.5px] font-semibold text-[#111e31] hover:bg-[#f4f6f8]"
                >
                  {copied ? <Check className="h-4 w-4 text-[#1e8e4e]" /> : <Copy className="h-4 w-4" />}
                  {copied ? 'Copié' : 'Copier'}
                </button>
              </div>
            </div>
          )}

          {/* Direct external link preview */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e8edf2] bg-[#fafbfc] px-4 py-3">
            <div className="min-w-0">
              <p className="text-[12px] font-semibold text-[#111e31]">
                Portail client (sans connexion)
              </p>
              <p className="truncate text-[11.5px] text-[#6d7c8f]">
                Vérifiez exactement ce que le client verra pour signer
              </p>
            </div>
            {onPreviewPortal && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onPreviewPortal({ kind, id });
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#dce2e9] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#111e31] hover:bg-[#f0f3f7]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Aperçu lien client
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e8edf2] bg-[#fafbfc] px-6 py-4">
          <div className="flex items-center gap-2">
            {channel === 'email' && (
              <a
                href={mailtoHref}
                onClick={() => {
                  if (email.trim()) onSent('email', email.trim());
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#dce2e9] bg-white px-3.5 py-2 text-[13px] font-semibold text-[#111e31] hover:bg-[#f0f3f7]"
              >
                <Mail className="h-4 w-4 text-[#2779bd]" />
                Ouvrir ma messagerie
              </a>
            )}
            {channel === 'sms' && (
              <a
                href={smsHref}
                onClick={() => {
                  if (phone.trim()) onSent('sms', phone.trim());
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#dce2e9] bg-white px-3.5 py-2 text-[13px] font-semibold text-[#111e31] hover:bg-[#f0f3f7]"
              >
                <MessageSquare className="h-4 w-4 text-[#1e8e4e]" />
                Ouvrir SMS
              </a>
            )}
            {channel === 'link' && (
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#dce2e9] bg-white px-3.5 py-2 text-[13px] font-semibold text-[#111e31] hover:bg-[#f0f3f7]"
              >
                <Copy className="h-4 w-4" />
                Copier le lien
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#dce2e9] bg-white px-3.5 py-2 text-[13px] font-semibold text-[#526072] hover:bg-[#f4f6f8]"
            >
              Fermer
            </button>
            <button
              type="button"
              onClick={handleMarkSent}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#f5c533] px-4 py-2 text-[13px] font-bold text-[#111e31] hover:bg-[#e5b522]"
            >
              <Send className="h-3.5 w-3.5" />
              Marquer comme envoyé
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
