'use client';

import { useState } from 'react';
import { Check, Plus, Search, X } from 'lucide-react';

export type NewQuoteValues = {
  client: string;
  title: string;
  totalCents: number;
};

type CreateQuoteModalProps = {
  onClose: () => void;
  onSave: (values: NewQuoteValues) => Promise<void>;
};

export function CreateQuoteModal({ onClose, onSave }: CreateQuoteModalProps) {
  const [client, setClient] = useState('');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [saving, setSaving] = useState(false);
  const [created, setCreated] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    if (!client.trim() || !title.trim()) {
      setError('Indiquez un client et un titre pour continuer.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave({ client: client.trim(), title: title.trim(), totalCents: Math.round(Number(amount.replace(',', '.')) * 100) || 0 });
      setCreated(true);
    } catch {
      setError('Le devis n’a pas pu être enregistré. Réessayez.');
    } finally {
      setSaving(false);
    }
  };

  return <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/45 p-0 backdrop-blur-sm sm:items-center sm:p-6"><div className="w-full max-w-lg rounded-t-2xl bg-white p-6 shadow-2xl sm:rounded-2xl sm:p-7"><div className="flex items-start justify-between"><div><p className="text-xs font-semibold uppercase tracking-[0.12em] text-sky">Nouveau document</p><h2 className="mt-1 text-xl font-bold tracking-[-0.03em] text-ink">Créer un devis</h2><p className="mt-1 text-sm text-slate-500">Préparez une proposition claire pour votre prochain client.</p></div><button aria-label="Fermer" type="button" onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-mist hover:text-ink"><X className="h-5 w-5" /></button></div>{created ? <div className="py-10 text-center"><span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"><Check className="h-6 w-6" /></span><h3 className="mt-4 text-lg font-bold text-ink">Devis créé avec succès</h3><p className="mt-2 text-sm text-slate-500">Votre nouveau devis est prêt à être complété.</p><button type="button" onClick={onClose} className="mt-6 rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white hover:bg-ink-light">Continuer</button></div> : <><div className="mt-7 space-y-4"><label className="block"><span className="mb-1.5 block text-xs font-semibold text-ink">Client</span><div className="flex items-center gap-2 rounded-lg border border-line px-3 py-2.5"><Search className="h-4 w-4 text-slate-400" /><input value={client} onChange={(event) => setClient(event.target.value)} placeholder="Rechercher un client..." className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400" /></div></label><label className="block"><span className="mb-1.5 block text-xs font-semibold text-ink">Titre du devis</span><input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Ex. Rénovation complète salle de bain" className="h-11 w-full rounded-lg border border-line px-3 text-sm outline-none transition focus:border-sky focus:ring-2 focus:ring-sky/10" /></label><label className="block"><span className="mb-1.5 block text-xs font-semibold text-ink">Montant estimé TTC</span><div className="flex items-center rounded-lg border border-line px-3"><input value={amount} onChange={(event) => setAmount(event.target.value)} inputMode="decimal" placeholder="0,00" className="h-11 w-full bg-transparent text-sm outline-none placeholder:text-slate-400" /><span className="text-sm font-semibold text-slate-400">€</span></div></label></div>{error && <p className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">{error}</p>}<div className="mt-7 flex justify-end gap-2 border-t border-line pt-5"><button type="button" onClick={onClose} className="rounded-lg px-4 py-2.5 text-sm font-semibold text-slate-500 hover:bg-mist">Annuler</button><button type="button" disabled={saving} onClick={() => void submit()} className="inline-flex items-center gap-2 rounded-lg bg-sun px-4 py-2.5 text-sm font-semibold text-ink hover:bg-sun-dark disabled:cursor-wait disabled:opacity-60"><Plus className="h-4 w-4" />{saving ? 'Enregistrement…' : 'Créer le devis'}</button></div></>}</div></div>;
}
