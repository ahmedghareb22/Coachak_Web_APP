import { describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { Flame } from 'lucide-react';
import { StatWidget } from '@/features/dashboard/components/stat-widget';
import en from '@/messages/en.json';

vi.mock('@/hooks/use-reduced-motion', () => ({
  useReducedMotion: () => true,
}));

describe('Dashboard reduced motion', () => {
  it('renders progress widgets when reduced motion is preferred', () => {
    const { container } = render(
      <NextIntlClientProvider locale="en" messages={en}>
        <StatWidget
          title="Calories"
          icon={Flame}
          metric={{ current: 1200, target: 2200, unit: 'kcal', known: true }}
          isLoading={false}
          isError={false}
          emptyTitle="Empty"
          emptyDescription="No data"
          ariaLabel="Calories progress"
        />
      </NextIntlClientProvider>,
    );

    const indicator = container.querySelector('[data-state]');
    expect(indicator).toBeTruthy();
    expect(container.querySelector('.transition-transform')).toBeTruthy();
  });
});
