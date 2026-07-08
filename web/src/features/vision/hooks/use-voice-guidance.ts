'use client';

import { useCallback, useRef } from 'react';
import { useTranslations } from 'next-intl';
import type { Severity } from '../engine/types';

const MIN_SPEAK_INTERVAL_MS = 2000;

export function useVoiceGuidance(muted: boolean) {
  const t = useTranslations('vision.cues');
  const lastSpokenRef = useRef<{ code: string; at: number } | null>(null);

  const isSupported = useCallback(() => {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }, []);

  const speak = useCallback(
    (cueCode: string, severity: Severity) => {
      if (muted || !isSupported()) return;

      const now = Date.now();
      const last = lastSpokenRef.current;
      if (
        last &&
        last.code === cueCode &&
        now - last.at < MIN_SPEAK_INTERVAL_MS
      ) {
        return;
      }

      const utterance = new SpeechSynthesisUtterance(t(cueCode as never));
      const voices = window.speechSynthesis.getVoices();
      const arabicVoice =
        voices.find((v) => v.lang.startsWith('ar')) ??
        voices.find((v) => v.lang.startsWith('en'));
      if (arabicVoice) utterance.voice = arabicVoice;
      utterance.rate = severity === 'major' ? 1 : 0.95;

      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
      lastSpokenRef.current = { code: cueCode, at: now };
    },
    [isSupported, muted, t],
  );

  const setMuted = useCallback((_muted: boolean) => {
    if (_muted) window.speechSynthesis?.cancel();
  }, []);

  return { speak, setMuted, isSupported };
}
