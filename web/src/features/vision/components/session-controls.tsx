'use client';

import { Mic, MicOff, Pause, Play, Square, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';

type SessionControlsProps = {
  status: 'ready' | 'active' | 'paused' | 'ended';
  muted: boolean;
  onStart?: () => void;
  onPause?: () => void;
  onResume?: () => void;
  onMuteToggle?: () => void;
  onFinish?: () => void;
  onCancel?: () => void;
};

export function SessionControls({
  status,
  muted,
  onStart,
  onPause,
  onResume,
  onMuteToggle,
  onFinish,
  onCancel,
}: SessionControlsProps) {
  const t = useTranslations('vision.controls');

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {status === 'ready' && onStart && (
        <Button className="min-h-11 min-w-11" onClick={onStart} leftIcon={<Play className="size-4" aria-hidden />}>
          {t('start')}
        </Button>
      )}
      {status === 'active' && onPause && (
        <Button className="min-h-11 min-w-11" variant="secondary" onClick={onPause} leftIcon={<Pause className="size-4" aria-hidden />}>
          {t('pause')}
        </Button>
      )}
      {status === 'paused' && onResume && (
        <Button className="min-h-11 min-w-11" onClick={onResume} leftIcon={<Play className="size-4" aria-hidden />}>
          {t('resume')}
        </Button>
      )}
      {(status === 'active' || status === 'paused') && onMuteToggle && (
        <Button
          className="min-h-11 min-w-11"
          variant="secondary"
          aria-pressed={muted}
          aria-label={muted ? t('unmute') : t('mute')}
          onClick={onMuteToggle}
          leftIcon={muted ? <MicOff className="size-4" aria-hidden /> : <Mic className="size-4" aria-hidden />}
        >
          {muted ? t('unmute') : t('mute')}
        </Button>
      )}
      {(status === 'active' || status === 'paused') && onFinish && (
        <Button className="min-h-11 min-w-11" onClick={onFinish} leftIcon={<Square className="size-4" aria-hidden />}>
          {t('finish')}
        </Button>
      )}
      {status !== 'ended' && onCancel && (
        <Button className="min-h-11 min-w-11" variant="ghost" onClick={onCancel} leftIcon={<X className="size-4" aria-hidden />}>
          {t('cancel')}
        </Button>
      )}
    </div>
  );
}
