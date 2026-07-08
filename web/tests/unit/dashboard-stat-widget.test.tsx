import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { Flame } from 'lucide-react';
import { StatWidget } from '@/features/dashboard/components/stat-widget';
import en from '@/messages/en.json';

function renderWidget(props: Partial<React.ComponentProps<typeof StatWidget>> = {}) {
  return render(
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
        {...props}
      />
    </NextIntlClientProvider>,
  );
}

describe('StatWidget', () => {
  it('renders populated metric', () => {
    renderWidget();
    expect(screen.getByText('Calories')).toBeInTheDocument();
    expect(screen.getByText(/1200/)).toBeInTheDocument();
  });

  it('renders empty state when metric unknown', () => {
    renderWidget({
      metric: { current: 0, target: 2200, unit: 'kcal', known: false },
      emptyTitle: 'No meals logged yet',
      emptyDescription: 'Log your first meal',
    });
    expect(screen.getByText('No meals logged yet')).toBeInTheDocument();
  });
});
