'use client';

import { useState } from 'react';
import { Briefcase, Check, HardHat, KeyRound, Lock, X } from 'lucide-react';
import { useDalicia } from '@/lib/dalicia-store';
import type { TeamMember } from '@/lib/dalicia-types';

export function AccountSwitcherModal({
  open,
  onClose,
  onSwitched,
}: {
  open: boolean;
  onClose: () => void;
  onSwitched?: (member: TeamMember) => void;
}) {
  const { state, currentUser, switchUser, notify } = useDalicia();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [requirePin, setRequirePin] = useState(false);
  const [pinInput, setPinInput] = useState('');

  if (!open) return null;

  const bossMembers = state.team.filter((m) => m.accountRole === 'boss');
  const workerMembers = state.team.filter((m) => m.accountRole === 'worker');

  const handleSelect = (member: TeamMember) => {
    if (requirePin && member.pin) {
      setSelectedId(member.id);
      setPinInput('');
      return;
    }
    switchUser(member.id);
    onSwitched?.(member);
    onClose();
  };

  const handleVerifyPin = (member: TeamMember) => {
    if (member.pin && pinInput.trim() !== member.pin) {
      notify('Code PIN incorrect', 'warning');
      return;
    }
    switchUser(member.id);
    onSwitched?.(member);
    setSelectedId(null);
    setPinInput('');
    onClose();
  };

  const renderMember = (member: TeamMember) => {
    const active = member.id === currentUser.id;
    const isPendingPin = selectedId === member.id;
    return (
      <div
        key={member.id}
        className={`rounded-xl border p-3.5 transition ${
          active
            ? 'border-[#111e31] bg-[#f4f6f8]'
            : 'border-[#e4e9ee] bg-white hover:border-[#cbd5e1]'
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => handleSelect(member)}
            className="flex min-w-0 flex-1 items-center gap-3 text-left"
          >
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[12px] font-bold text-white"
              style={{ backgroundColor: member.color }}
            >
              {member.initials}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="truncate text-[13.5px] font-bold text-[#111e31]">
                  {member.name}
                </span>
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[10.5px] font-bold ${
                    member.accountRole === 'boss'
                      ? 'bg-[#fef7d8] text-[#8a6500]'
                      : 'bg-[#e6f3fc] text-[#1f629a]'
                  }`}
                >
                  {member.accountRole === 'boss' ? 'Gérant' : 'Ouvrier'}
                </span>
              </div>
              <p className="truncate text-[12px] text-[#6d7c8f]">
                {member.role} · {member.email}
              </p>
            </div>
          </button>

          {active ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#111e31] px-2.5 py-1 text-[11px] font-semibold text-[#f5c533]">
              <Check className="h-3.5 w-3.5" />
              Actif
            </span>
          ) : (
            <button
              type="button"
              onClick={() => handleSelect(member)}
              className="shrink-0 rounded-lg border border-[#dce2e9] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#111e31] hover:bg-[#f4f6f8]"
            >
              Basculer
            </button>
          )}
        </div>

        {isPendingPin && (
          <div className="mt-3 flex items-center gap-2 border-t border-[#e8edf2] pt-3">
            <Lock className="h-4 w-4 text-[#6d7c8f]" />
            <input
              type="password"
              maxLength={6}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleVerifyPin(member);
              }}
              placeholder={`PIN (démo : ${member.pin})`}
              className="w-40 rounded-lg border border-[#dce2e9] px-2.5 py-1.5 font-mono text-[13px] focus:border-[#2779bd] focus:outline-none"
              autoFocus
            />
            <button
              type="button"
              onClick={() => handleVerifyPin(member)}
              className="rounded-lg bg-[#f5c533] px-3 py-1.5 text-[12px] font-bold text-[#111e31]"
            >
              Valider
            </button>
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              className="text-[12px] font-semibold text-[#6d7c8f] hover:text-[#111e31]"
            >
              Annuler
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-[22px] border border-line bg-[var(--bg-surface-solid)] shadow-[var(--shadow-float)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <div>
            <h3 className="text-[16px] font-bold tracking-[-0.015em] text-ink">
              Changer de compte
            </h3>
            <p className="text-[12px] text-ink-muted">
              Testez les parcours Gérant et Ouvrier terrain
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-ink-muted transition hover:bg-mist hover:text-ink"
            aria-label="Fermer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[75vh] space-y-5 overflow-y-auto px-6 py-5">
          <div className="flex items-center justify-between rounded-2xl border border-line bg-[var(--bg-surface-muted)]/60 px-3.5 py-2.5">
            <div className="flex items-center gap-2 text-[12.5px] font-semibold text-ink-muted">
              <KeyRound className="h-4 w-4 text-ink" />
              Exiger le code PIN au changement de compte
            </div>
            <button
              type="button"
              onClick={() => {
                setRequirePin((v) => !v);
                setSelectedId(null);
              }}
              className={`h-6 w-11 rounded-full transition ${
                requirePin ? 'bg-[#111e31]' : 'bg-[#dce2e9]'
              }`}
              aria-label="Activer vérification PIN"
            >
              <span
                className={`block h-[18px] w-[18px] rounded-full bg-white shadow transition ${
                  requirePin ? 'translate-x-[22px]' : 'translate-x-[3px]'
                }`}
              />
            </button>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6d7c8f]">
              <Briefcase className="h-3.5 w-3.5" />
              Direction / Gérant
            </div>
            {bossMembers.map(renderMember)}
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6d7c8f]">
              <HardHat className="h-3.5 w-3.5" />
              Équipe terrain (Pointage & Chantiers)
            </div>
            {workerMembers.map(renderMember)}
          </div>
        </div>
      </div>
    </div>
  );
}
