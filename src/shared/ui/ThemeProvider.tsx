import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { browserStore } from '../lib/storage';

interface ThemeValue {
  isDark: boolean;
  toggle: () => void;
}

const ThemeContext = createContext<ThemeValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [isDark, setIsDark] = useState(() => browserStore.read<string>('theme', 'light') === 'dark');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    browserStore.write('theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const value = useMemo(() => ({ isDark, toggle: () => setIsDark((dark) => !dark) }), [isDark]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeValue {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error('useTheme must be used within ThemeProvider');
  return theme;
}
