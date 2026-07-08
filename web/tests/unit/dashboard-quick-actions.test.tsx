import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NextIntlClientProvider } from 'next-intl';
import { QuickActions } from '@/features/dashboard/components/quick-actions';
import en from '@/messages/en.json';

vi.mock('@/lib/i18n/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock('@/hooks/use-toast', () => ({
  useToast: () => ({ notify: vi.fn() }),
}));

describe('QuickActions', () => {
  it('renders four accessible actions', () => {
    render(
      <NextIntlClientProvider locale="en" messages={en}>
        <QuickActions />
      </NextIntlClientProvider>,
    );

    expect(screen.getByRole('button', { name: 'Start Workout' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Log Meal' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Log Water' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'View Plan' })).toBeInTheDocument();
  });

  it('is keyboard focusable', async () => {
    const user = userEvent.setup();
    render(
      <NextIntlClientProvider locale="en" messages={en}>
        <QuickActions />
      </NextIntlClientProvider>,
    );

    await user.tab();
    expect(document.activeElement?.tagName).toBe('BUTTON');
  });
});
