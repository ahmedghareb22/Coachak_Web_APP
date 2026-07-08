import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { CameraPermissionState } from '@/features/vision/components/camera-permission-state';
import { CameraStage } from '@/features/vision/components/camera-stage';
import { PoseOverlay } from '@/features/vision/components/pose-overlay';
import { POSE_LANDMARK } from '@/features/vision/engine/landmarks';
import { createPoseFrame } from '../fixtures/vision/pose-frame-factory';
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

describe('vision camera components', () => {
  it('renders requesting state', () => {
    renderWithIntl(<CameraPermissionState status="requesting" />);
    expect(screen.getByText(/requesting camera access/i)).toBeInTheDocument();
  });

  it('renders denied fallback with retry and non-camera workout link', () => {
    const onRetry = vi.fn();
    renderWithIntl(<CameraPermissionState status="denied" onRetry={onRetry} />);

    expect(screen.getByRole('heading', { name: /camera access denied/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /log workout without camera/i })).toHaveAttribute(
      'href',
      '/workouts',
    );
  });

  it('renders camera stage video, overlay, feedback, and controls slots', () => {
    renderWithIntl(
      <CameraStage
        videoRef={createRef<HTMLVideoElement>()}
        exerciseName="Squat"
        elapsedLabel="12s"
        overlay={<div>overlay</div>}
        feedback={<div>feedback</div>}
        controls={<button>start</button>}
      />,
    );

    expect(screen.getByText('Squat')).toBeInTheDocument();
    expect(screen.getByText('12s')).toBeInTheDocument();
    expect(screen.getByText('overlay')).toBeInTheDocument();
    expect(screen.getByText('feedback')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /start/i })).toBeInTheDocument();
  });

  it('hides pose overlay when confidence is too low', () => {
    const frame = createPoseFrame({
      [POSE_LANDMARK.LEFT_SHOULDER]: { x: 0.3, y: 0.3 },
      [POSE_LANDMARK.RIGHT_SHOULDER]: { x: 0.7, y: 0.3 },
    });
    const { container } = renderWithIntl(
      <PoseOverlay landmarks={frame.landmarks} confidence={0.1} />,
    );

    expect(container.querySelector('svg')).toBeNull();
  });
});
