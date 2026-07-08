import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import PersonalRecordsPage from '@/app/[locale]/(app)/workouts/records/page';
import { renderWithIntl } from '../helpers/render-with-intl';

vi.mock('@/components/ui/button', () => ({
  Button: ({
    children,
    asChild,
    ...props
  }: {
    children: React.ReactNode;
    asChild?: boolean;
  }) => (asChild ? <>{children}</> : <button {...props}>{children}</button>),
}));

vi.mock('@/lib/i18n/navigation', () => ({
  Link: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

vi.mock('@/features/workouts/api/use-personal-records', () => ({
  usePersonalRecords: () => ({
    data: {
      items: [
        {
          exerciseId: 'ex-1',
          exerciseName: 'Bench Press',
          records: [
            {
              metric: 'max_weight',
              value: 100,
              unit: 'kg',
              achievedAt: '2026-07-01T10:00:00.000Z',
            },
          ],
        },
      ],
    },
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  }),
}));

describe('PersonalRecordsPage', () => {
  it('renders grouped personal records', () => {
    renderWithIntl(<PersonalRecordsPage />);

    expect(screen.getByText('Bench Press')).toBeInTheDocument();
    expect(screen.getByText('Max weight')).toBeInTheDocument();
    expect(screen.getByText(/100 kg/i)).toBeInTheDocument();
  });
});
