'use client';

import { ThemeProvider } from 'next-themes';
import { NextIntlClientProvider } from 'next-intl';
import type { IntlError } from 'next-intl';
import { Toaster } from 'sonner';
import { QueryProvider } from '@/lib/query/provider';
import { TooltipProvider } from '@/components/ui/tooltip';

type ProvidersProps = {
  children: React.ReactNode;
  locale: string;
  timeZone: string;
  messages: Record<string, unknown>;
};

function handleIntlError(error: IntlError) {
  if (error.code === 'MISSING_MESSAGE') {
    return;
  }
  console.error(error);
}

export function Providers({ children, locale, timeZone, messages }: ProvidersProps) {
  return (
    <NextIntlClientProvider
      locale={locale}
      timeZone={timeZone}
      messages={messages}
      onError={handleIntlError}
      getMessageFallback={({ key }) => key}
    >
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <QueryProvider>
          <TooltipProvider>
            {children}
            <Toaster
              position="top-right"
              className="md:top-4"
              toastOptions={{
                classNames: {
                  toast: 'bg-surface text-text border border-border',
                },
              }}
            />
          </TooltipProvider>
        </QueryProvider>
      </ThemeProvider>
    </NextIntlClientProvider>
  );
}
