import { Inter, IBM_Plex_Sans_Arabic, Space_Grotesk } from 'next/font/google';
import { notFound } from 'next/navigation';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { routing } from '@/lib/i18n/routing';
import { Providers } from '../providers';
import '@/styles/globals.css';

const APP_TIME_ZONE = 'Asia/Riyadh';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

const arabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-arabic',
});

const numeric = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-numeric',
});

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as 'ar' | 'en')) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();
  const dir = locale === 'ar' ? 'rtl' : 'ltr';
  const fontClass =
    locale === 'ar'
      ? `${arabic.variable} ${numeric.variable}`
      : `${inter.variable} ${numeric.variable}`;

  return (
    <html lang={locale} dir={dir} suppressHydrationWarning>
      <body className={`${fontClass} min-h-screen bg-bg font-sans text-text antialiased`}>
        <Providers locale={locale} timeZone={APP_TIME_ZONE} messages={messages}>
          {children}
        </Providers>
      </body>
    </html>
  );
}
