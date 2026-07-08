import { describe, expect, it, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { VisionSummaryCard } from '@/features/vision/components/vision-summary-card';
import { renderWithIntl } from '../helpers/render-with-intl';

describe('VisionSummaryCard', () => {
  it('renders rep mode summary and save action', () => {
    const onSave = vi.fn();
    renderWithIntl(
      <VisionSummaryCard
        exerciseKey="squat"
        durationSeconds={120}
        summary={{
          reps: 10,
          holdSeconds: 0,
          score: 91,
          topErrors: [{ code: 'knees_inward', severity: 'moderate', occurrences: 2 }],
          lowConfidence: false,
        }}
        onSave={onSave}
      />,
    );

    expect(screen.getByText(/session summary/i)).toBeInTheDocument();
    expect(screen.getByText('120s')).toBeInTheDocument();
    expect(screen.getByText('91')).toBeInTheDocument();
    expect(screen.getByText('10')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /save session/i }));
    expect(onSave).toHaveBeenCalledTimes(1);
  });

  it('renders hold mode and incomplete warning', () => {
    renderWithIntl(
      <VisionSummaryCard
        exerciseKey="plank"
        durationSeconds={60}
        lowConfidence
        summary={{
          reps: 0,
          holdSeconds: 45,
          score: 80,
          topErrors: [],
          lowConfidence: true,
        }}
      />,
    );

    expect(screen.getByText('45s')).toBeInTheDocument();
    expect(screen.getByText(/Some results may be incomplete/i)).toBeInTheDocument();
  });

  it('shows save error and restart action', () => {
    const onRestart = vi.fn();
    renderWithIntl(
      <VisionSummaryCard
        exerciseKey="squat"
        durationSeconds={10}
        saveError
        onRestart={onRestart}
        summary={{
          reps: 1,
          holdSeconds: 0,
          score: 100,
          topErrors: [],
          lowConfidence: false,
        }}
      />,
    );

    expect(screen.getByText(/Could not save session/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /train again/i }));
    expect(onRestart).toHaveBeenCalledTimes(1);
  });
});
