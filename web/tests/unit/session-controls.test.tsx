import { describe, expect, it, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { SessionControls } from '@/features/vision/components/session-controls';
import { renderWithIntl } from '../helpers/render-with-intl';

describe('SessionControls', () => {
  it('renders start and cancel controls while ready', () => {
    renderWithIntl(
      <SessionControls
        status="ready"
        muted={false}
        onStart={vi.fn()}
        onCancel={vi.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: /start/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
  });

  it('toggles mute with accessible pressed state', () => {
    const onMuteToggle = vi.fn();
    renderWithIntl(
      <SessionControls
        status="active"
        muted={false}
        onPause={vi.fn()}
        onMuteToggle={onMuteToggle}
        onFinish={vi.fn()}
      />,
    );

    const mute = screen.getByRole('button', { name: /mute voice/i });
    expect(mute).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(mute);
    expect(onMuteToggle).toHaveBeenCalledTimes(1);
  });

  it('renders Arabic mute label', () => {
    renderWithIntl(
      <SessionControls
        status="active"
        muted
        onPause={vi.fn()}
        onMuteToggle={vi.fn()}
        onFinish={vi.fn()}
      />,
      'ar',
    );

    expect(screen.getByRole('button', { name: /تشغيل الصوت/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });
});
