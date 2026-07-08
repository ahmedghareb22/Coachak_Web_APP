import { getTranslations } from 'next-intl/server';
import { Link } from '@/lib/i18n/navigation';
import { Button } from '@/components/ui/button';

export default async function NotFound() {
  const t = await getTranslations('errors');

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 p-6">
      <h1 className="text-2xl font-semibold">{t('not_found')}</h1>
      <Link href="/dashboard">
        <Button>{t('not_found')}</Button>
      </Link>
    </div>
  );
}
