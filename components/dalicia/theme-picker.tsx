'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { DALICIA_THEMES, useDaliciaTheme } from '@/lib/dalicia-theme';

export function ThemeMenuButton({ compact = false }: { compact?: boolean }) {
  const { theme, themeMeta, setTheme } = useDaliciaTheme();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Changer de thème"
        className={`liquid-pill inline-flex items-center gap-2 rounded-full transition-all duration-150 hover:scale-[1.02] active:scale-[0.98] ${
          compact ? 'h-9 px-2.5' : 'h-10 pl-2.5 pr-3.5'
        }`}
      >
        <span
          className="h-4 w-4 shrink-0 rounded-full ring-1 ring-white/70 shadow-sm"
          style={{ background: themeMeta.orbGradient }}
        />
        {!compact && (
          <span className="text-[12.5px] font-semibold tracking-[-0.01em] text-ink whitespace-nowrap">
            {themeMeta.name}
          </span>
        )}
        <ChevronDown
          className={`h-3.5 w-3.5 text-ink-muted transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="liquid-pill absolute right-0 top-[calc(100%+8px)] z-50 w-60 overflow-hidden rounded-[22px] p-1.5"
        >
          <div className="px-3 pb-1.5 pt-2 text-[10.5px] font-bold uppercase tracking-wider text-ink-muted">
            Thème Liquid Glass
          </div>
          <div className="space-y-1">
            {DALICIA_THEMES.map((item) => {
              const active = item.id === theme;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  onClick={() => {
                    setTheme(item.id);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-[15px] px-2.5 py-2 text-left transition-all ${
                    active ? 'bg-mist' : 'hover:bg-mist/60'
                  }`}
                >
                  <span
                    className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-[11px] shadow-sm ring-1 ring-white/60"
                    style={{ background: item.previewBg }}
                  >
                    <span
                      className="h-4 w-4 rounded-full shadow-sm ring-1 ring-white/80"
                      style={{ background: item.orbGradient }}
                    />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13px] font-semibold tracking-[-0.01em] text-ink">
                      {item.name}
                    </div>
                    <div className="truncate text-[11px] text-ink-muted">{item.subtitle}</div>
                  </div>
                  {active && (
                    <span
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white shadow-sm"
                      style={{ backgroundColor: item.accent }}
                    >
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
