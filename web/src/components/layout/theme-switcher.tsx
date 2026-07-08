'use client';

import { Moon, Monitor, Sun } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { useAppTheme } from '@/hooks/use-theme';

export function ThemeSwitcher() {
  const t = useTranslations('a11y');
  const { mode, setMode } = useAppTheme();

  const cycle = () => {
    const order: Array<'system' | 'light' | 'dark'> = ['system', 'light', 'dark'];
    const next = order[(order.indexOf(mode) + 1) % order.length] ?? 'system';
    setMode(next);
  };

  const Icon =
    mode === 'dark' ? Moon : mode === 'light' ? Sun : Monitor;

  return (
    <Button
      variant="icon"
      size="icon"
      onClick={cycle}
      aria-label={t('toggleTheme')}
    >
      <Icon className="size-5" />
    </Button>
  );
}
