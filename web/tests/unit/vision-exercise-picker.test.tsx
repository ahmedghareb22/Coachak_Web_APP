import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { VisionExercisePicker } from '@/features/vision/components/vision-exercise-picker';
import {
  SUPPORTED_VISION_EXERCISES,
} from '@/features/vision/engine/types';
import { renderWithIntl } from '../helpers/render-with-intl';

vi.mock('@/lib/i18n/navigation', async () => {
  const { forwardRef } = await import('react');
  return {
    Link: forwardRef<HTMLAnchorElement, React.AnchorHTMLAttributes<HTMLAnchorElement>>(
    function MockLink({ children, href, ...props }, ref) {
      return (
        <a ref={ref} href={href} {...props}>
          {children}
        </a>
      );
    },
    ),
  };
});

describe('VisionExercisePicker', () => {
  it('renders seven startable launch exercises', () => {
    renderWithIntl(<VisionExercisePicker />);

    const startLinks = screen.getAllByRole('link', { name: /start with camera/i });
    expect(startLinks).toHaveLength(SUPPORTED_VISION_EXERCISES.length);
    expect(startLinks).toHaveLength(7);
    for (const key of SUPPORTED_VISION_EXERCISES) {
      expect(startLinks.some((link) => link.getAttribute('href') === `/vision/session/${key}`)).toBe(
        true,
      );
    }
  });

  it('renders future exercises as non-startable badges', () => {
    renderWithIntl(<VisionExercisePicker />);

    expect(screen.getByText(/coming later/i)).toBeInTheDocument();
    expect(screen.getByText(/bench press/i)).toBeInTheDocument();
    expect(screen.getByText(/shoulder press/i)).toBeInTheDocument();
    expect(screen.getByText(/pull-ups/i)).toBeInTheDocument();
    expect(screen.getByText(/burpees/i)).toBeInTheDocument();
    expect(screen.getByText(/mountain climbers/i)).toBeInTheDocument();
  });
});
