import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import WorkoutHistoryPage from '@/app/[locale]/(app)/workouts/history/page';
import PersonalRecordsPage from '@/app/[locale]/(app)/workouts/records/page';
import { renderWithIntl } from '../helpers/render-with-intl';
import en from '@/messages/en.json';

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
  useRouter: () => ({ push: vi.fn() }),
  Link: ({
    children,
    href,
    ...props
  }: {
    children: React.ReactNode;
    href: string;
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock('@/features/workouts/api/use-workouts', () => ({
  useWorkoutHistory: () => ({
    data: { items: [], page: 1, pageSize: 20, total: 0, totalPages: 0 },
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  }),
}));

vi.mock('@/features/workouts/api/use-personal-records', () => ({
  usePersonalRecords: () => ({
    data: { items: [] },
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  }),
}));

describe('Workouts empty states', () => {
  it('defines instructive empty copy for history and records', () => {
    expect(en.workouts.history.title).toBe('Workout history');
    expect(en.workouts.personalRecords.title).toBe('Personal records');
    expect(en.common.emptyTitle).toBeTruthy();
    expect(en.errors.empty_generic).toMatch(/no data/i);
  });

  it('renders history and records page headings for cold-start users', () => {
    renderWithIntl(<WorkoutHistoryPage />);
    expect(screen.getByRole('heading', { name: 'Workout history' })).toBeInTheDocument();

    renderWithIntl(<PersonalRecordsPage />);
    expect(screen.getByRole('heading', { name: 'Personal records' })).toBeInTheDocument();
  });
});
