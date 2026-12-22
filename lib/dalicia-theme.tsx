'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

export type DaliciaThemeId = 'liquid' | 'ocean' | 'aurore' | 'emeraude' | 'obsidienne';

export type DaliciaThemeMeta = {
  id: DaliciaThemeId;
  name: string;
  subtitle: string;
  isDark: boolean;
  orbGradient: string;
  accent: string;
  previewBg: string;
};

export const DALICIA_THEMES: DaliciaThemeMeta[] = [
  {
    id: 'liquid',
    name: 'Liquid Glass',
    subtitle: 'Verre fluide Apple 2025',
    isDark: false,
    orbGradient: 'linear-gradient(135deg, #007AFF 0%, #5AC8FA 52%, #AF52DE 100%)',
    accent: '#007AFF',
    previewBg: 'linear-gradient(135deg, #DCEEFF 0%, #EEE5FF 50%, #D9F5FF 100%)',
  },
  {
    id: 'ocean',
    name: 'Océan',
    subtitle: 'Lagon & saphir lumineux',
    isDark: false,
    orbGradient: 'linear-gradient(135deg, #0284C7 0%, #06B6D4 55%, #34D399 100%)',
    accent: '#0284C7',
    previewBg: 'linear-gradient(135deg, #C7ECFF 0%, #CFFAFE 55%, #D1FAE5 100%)',
  },
  {
    id: 'aurore',
    name: 'Aurore',
    subtitle: 'Corail, pêche & violet',
    isDark: false,
    orbGradient: 'linear-gradient(135deg, #FF5E62 0%, #FF9966 48%, #D946EF 100%)',
    accent: '#E11D74',
    previewBg: 'linear-gradient(135deg, #FFE0D6 0%, #FFD6E8 52%, #EBD9FF 100%)',
  },
  {
    id: 'emeraude',
    name: 'Émeraude',
    subtitle: 'Menthe & jade botanique',
    isDark: false,
    orbGradient: 'linear-gradient(135deg, #059669 0%, #10B981 52%, #06B6D4 100%)',
    accent: '#059669',
    previewBg: 'linear-gradient(135deg, #CCF5E4 0%, #D9F9EC 52%, #CCF0F8 100%)',
  },
  {
    id: 'obsidienne',
    name: 'Obsidienne',
    subtitle: 'Verre fumé nocturne',
    isDark: true,
    orbGradient: 'linear-gradient(135deg, #38BDF8 0%, #6366F1 55%, #EC4899 100%)',
    accent: '#38BDF8',
    previewBg: 'linear-gradient(135deg, #0D1B3E 0%, #18133A 55%, #0F2538 100%)',
  },
];

const THEME_STORAGE_KEY = 'dalicia_theme_v2';

type ThemeContextValue = {
  theme: DaliciaThemeId;
  themeMeta: DaliciaThemeMeta;
  setTheme: (next: DaliciaThemeId) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

function isValidTheme(val: string | null): val is DaliciaThemeId {
  return DALICIA_THEMES.some((t) => t.id === val);
}

export function DaliciaThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<DaliciaThemeId>('liquid');

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (isValidTheme(saved)) {
        setThemeState(saved);
        document.documentElement.setAttribute('data-theme', saved);
      } else {
        document.documentElement.setAttribute('data-theme', 'liquid');
      }
    } catch {
      document.documentElement.setAttribute('data-theme', 'liquid');
    }
  }, []);

  const setTheme = useCallback((next: DaliciaThemeId) => {
    setThemeState(next);
    document.documentElement.setAttribute('data-theme', next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  }, []);

  const themeMeta =
    DALICIA_THEMES.find((t) => t.id === theme) ?? DALICIA_THEMES[0];

  return (
    <ThemeContext.Provider value={{ theme, themeMeta, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useDaliciaTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useDaliciaTheme must be used inside DaliciaThemeProvider');
  }
  return ctx;
}
