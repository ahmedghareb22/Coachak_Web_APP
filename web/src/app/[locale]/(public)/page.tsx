import { getTranslations } from 'next-intl/server';
import { Link } from '@/lib/i18n/navigation';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default async function PublicLandingPage() {
  const t = await getTranslations('common');

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <Card className="w-full max-w-lg text-center">
        <CardHeader>
          <CardTitle>{t('appName')}</CardTitle>
          <CardDescription>{t('emptyDescription')}</CardDescription>
        </CardHeader>
        <CardContent>
          <Link href="/dashboard">
            <Button>{t('getStarted')}</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
