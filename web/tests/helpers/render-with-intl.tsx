import { render, type RenderOptions } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import ar from '@/messages/ar.json';
import en from '@/messages/en.json';

export function renderWithIntl(
  ui: React.ReactElement,
  locale: 'ar' | 'en' = 'en',
  options?: Omit<RenderOptions, 'wrapper'>,
) {
  const messages = locale === 'ar' ? ar : en;
  return render(
    <NextIntlClientProvider locale={locale} messages={messages}>
      {ui}
    </NextIntlClientProvider>,
    options,
  );
}
