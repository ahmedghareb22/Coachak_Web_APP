'use client';

import { Languages } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter } from '@/lib/i18n/navigation';
import { Button } from '@/components/ui/button';

export function LanguageSwitcher() {
  const t = useTranslations('a11y');
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const toggle = () => {
    const next = locale === 'ar' ? 'en' : 'ar';
    localStorage.setItem('coachak.locale', next);
    router.replace(pathname, { locale: next });
  };

  return (
    <Button
      variant="icon"
      size="icon"
      onClick={toggle}
      aria-label={t('toggleLanguage')}
    >
      <Languages className="size-5" />
      <span className="sr-only">{locale === 'ar' ? 'EN' : 'AR'}</span>
    </Button>
  );
}
