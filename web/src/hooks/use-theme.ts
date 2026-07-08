'use client';

import { useTheme } from 'next-themes';

export type ThemeMode = 'system' | 'light' | 'dark';

export function useAppTheme() {
  const { theme, setTheme, resolvedTheme, systemTheme } = useTheme();

  return {
    mode: (theme ?? 'system') as ThemeMode,
    resolved: (resolvedTheme ?? systemTheme ?? 'light') as 'light' | 'dark',
    setMode: setTheme,
  };
}
