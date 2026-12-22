'use client';

import { useMemo, useState } from 'react';
import { Mail, MapPin, MessageSquare, Pencil, Phone, Plus, Search, Trash2 } from 'lucide-react';
import { useDalicia } from '@/lib/dalicia-store';
import type { Contact } from '@/lib/dalicia-types';
import { ConfirmDialog } from './confirm-dialog';
import { ModalShell, StatusTag } from './ui-primitives';

export function ContactsView() {
  const { state, addContact, updateContact, deleteContact } = useDalicia();
  const [filter, setFilter] = useState<'Tous' | Contact['type']>('Tous');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Contact | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Contact | null>(null);

  const [name, setName] = useState('');
  const [type, setType] = useState<Contact['type']>('Particulier');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('69006 Lyon');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.contacts.filter((c) => {
      if (filter !== 'Tous' && c.type !== filter) return false;
      if (!q) return true;
      return `${c.name} ${c.email} ${c.city} ${c.phone}`.toLowerCase().includes(q);
    });
  }, [state.contacts, filter, search]);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setType('Particulier');
    setEmail('');
    setPhone('');
    setAddress('');
    setCity('69006 Lyon');
    setModalOpen(true);
  };

  const openEdit = (contact: Contact) => {
    setEditing(contact);
    setName(contact.name);
    setType(contact.type);
    setEmail(contact.email);
    setPhone(contact.phone);
    setAddress(contact.address);
    setCity(contact.city);
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!name.trim()) return;
    const payload = {
      name: name.trim(),
      type,
      email: email.trim(),
      phone: phone.trim(),
      address: address.trim(),
      city: city.trim(),
      color: type === 'Professionnel' ? '#159a6c' : type === 'Fournisseur' ? '#475569' : '#2779bd',
    };
    if (editing) {
      updateContact(editing.id, payload);
    } else {
      addContact(payload);
    }
    setModalOpen(false);
    setEditing(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[28px] font-extrabold tracking-[-0.03em] text-ink">Contacts</h1>
          <p className="mt-0.5 text-sm text-ink-muted">
            Clients particuliers, professionnels et fournisseurs avec accès direct e-mail, appel et SMS.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 items-center gap-2 self-start rounded-lg bg-sun px-4 text-[13.5px] font-bold text-ink hover:bg-sun-hover whitespace-nowrap"
        >
          <Plus className="h-4 w-4" /> Ajouter un contact
        </button>
      </div>

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="inline-flex items-center gap-1 rounded-lg bg-mist p-1">
          {(['Tous', 'Particulier', 'Professionnel', 'Fournisseur'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-md px-3.5 py-1.5 text-[12.5px] font-semibold transition whitespace-nowrap ${
                filter === tab ? 'bg-white text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-lg border border-line bg-white px-3 sm:max-w-xs">
          <Search className="h-4 w-4 shrink-0 text-ink-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un contact..."
            className="w-full bg-transparent text-[13px] text-ink outline-none placeholder:text-ink-muted"
          />
        </label>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((contact) => (
          <div key={contact.id} className="surface-card rounded-xl p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span
                  style={{ backgroundColor: contact.color }}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                >
                  {contact.initials}
                </span>
                <div className="min-w-0">
                  <h2 className="truncate text-[15px] font-bold text-ink">{contact.name}</h2>
                  <div className="mt-0.5">
                    <StatusTag
                      label={contact.type}
                      tone={contact.type === 'Professionnel' ? 'emerald' : contact.type === 'Fournisseur' ? 'slate' : 'blue'}
                    />
                  </div>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-0.5">
                <button
                  type="button"
                  aria-label="Modifier contact"
                  onClick={() => openEdit(contact)}
                  className="rounded p-1.5 text-ink-muted hover:bg-mist hover:text-ink"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Supprimer contact"
                  onClick={() => setDeleteTarget(contact)}
                  className="rounded p-1.5 text-ink-muted hover:bg-[#fcebeb] hover:text-[#b43636]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <div className="mt-4 space-y-1.5 border-t border-line pt-3 text-xs text-ink-muted">
              <p className="flex items-center gap-2 truncate">
                <Mail className="h-3.5 w-3.5 shrink-0" /> {contact.email || '—'}
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0" /> {contact.phone || '—'}
              </p>
              <p className="flex items-center gap-2 truncate">
                <MapPin className="h-3.5 w-3.5 shrink-0" /> {contact.address}, {contact.city}
              </p>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {contact.email && (
                <a
                  href={`mailto:${encodeURIComponent(contact.email)}`}
                  className="inline-flex items-center gap-1 rounded-lg border border-line bg-white px-2.5 py-1.5 text-[11.5px] font-semibold text-ink hover:bg-mist"
                >
                  <Mail className="h-3 w-3 text-[#2779bd]" /> E-mail
                </a>
              )}
              {contact.phone && (
                <>
                  <a
                    href={`tel:${encodeURIComponent(contact.phone.replace(/\s+/g, ''))}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-line bg-white px-2.5 py-1.5 text-[11.5px] font-semibold text-ink hover:bg-mist"
                  >
                    <Phone className="h-3 w-3 text-[#159a6c]" /> Appeler
                  </a>
                  <a
                    href={`sms:${encodeURIComponent(contact.phone.replace(/\s+/g, ''))}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-line bg-white px-2.5 py-1.5 text-[11.5px] font-semibold text-ink hover:bg-mist"
                  >
                    <MessageSquare className="h-3 w-3 text-[#111e31]" /> SMS
                  </a>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <ModalShell
          title={editing ? 'Modifier le contact' : 'Ajouter un contact'}
          onClose={() => setModalOpen(false)}
          maxWidth="max-w-md"
        >
          <div className="space-y-4">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-ink">Nom complet / Raison sociale</span>
              <input value={name} onChange={(e) => setName(e.target.value)} className="h-10 w-full rounded-lg border border-line px-3 text-sm outline-none" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-ink">Type</span>
              <select value={type} onChange={(e) => setType(e.target.value as Contact['type'])} className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm outline-none">
                <option>Particulier</option>
                <option>Professionnel</option>
                <option>Fournisseur</option>
              </select>
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-ink">E-mail</span>
                <input value={email} onChange={(e) => setEmail(e.target.value)} className="h-10 w-full rounded-lg border border-line px-3 text-sm outline-none" />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-ink">Téléphone</span>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} className="h-10 w-full rounded-lg border border-line px-3 text-sm outline-none" />
              </label>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-ink">Adresse</span>
                <input value={address} onChange={(e) => setAddress(e.target.value)} className="h-10 w-full rounded-lg border border-line px-3 text-sm outline-none" />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-ink">Ville</span>
                <input value={city} onChange={(e) => setCity(e.target.value)} className="h-10 w-full rounded-lg border border-line px-3 text-sm outline-none" />
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-line px-4 py-2 text-xs font-semibold text-ink-muted">Annuler</button>
              <button type="button" onClick={handleSave} className="rounded-lg bg-sun px-4 py-2 text-xs font-bold text-ink hover:bg-sun-hover">Enregistrer</button>
            </div>
          </div>
        </ModalShell>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Supprimer « ${deleteTarget?.name ?? ''} » ?`}
        description="Ce contact sera définitivement retiré de votre carnet."
        confirmLabel="Supprimer"
        onConfirm={() => {
          if (deleteTarget) deleteContact(deleteTarget.id);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
