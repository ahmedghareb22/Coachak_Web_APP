import { getTranslations } from 'next-intl/server';

export async function Footer() {
  const t = await getTranslations('common');
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-surface px-4 py-6 text-center text-sm text-text-muted md:px-6">
      <p>
        © {year} {t('appName')}
      </p>
    </footer>
  );
}
