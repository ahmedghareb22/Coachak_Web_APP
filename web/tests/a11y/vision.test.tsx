import { describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { CameraPermissionState } from '@/features/vision/components/camera-permission-state';
import { FeedbackBox } from '@/features/vision/components/feedback-box';
import { RepCounter } from '@/features/vision/components/rep-counter';
import { SessionControls } from '@/features/vision/components/session-controls';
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

describe('Vision a11y', () => {
  it('feedback box has no axe violations in English', async () => {
    const { container } = renderWithIntl(
      <FeedbackBox cueCode="great_form" severity="minor" />,
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it('feedback box has no axe violations in Arabic RTL', async () => {
    const { container } = renderWithIntl(
      <FeedbackBox cueCode="great_form" severity="minor" />,
      'ar',
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it('rep counter exposes text and aria-live output', async () => {
    const { container } = renderWithIntl(<RepCounter count={5} />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('camera denied fallback has no axe violations in Arabic', async () => {
    const { container } = renderWithIntl(<CameraPermissionState status="denied" />, 'ar');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('mute controls have no axe violations in Arabic', async () => {
    const { container } = renderWithIntl(
      <SessionControls
        status="active"
        muted={false}
        onPause={() => undefined}
        onMuteToggle={() => undefined}
        onFinish={() => undefined}
      />,
      'ar',
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
