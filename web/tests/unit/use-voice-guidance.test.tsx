import { describe, expect, it, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import en from '@/messages/en.json';
import { useVoiceGuidance } from '@/features/vision/hooks/use-voice-guidance';

function wrapper({ children }: { children: React.ReactNode }) {
  return (
    <NextIntlClientProvider locale="en" messages={en}>
      {children}
    </NextIntlClientProvider>
  );
}

describe('useVoiceGuidance', () => {
  beforeEach(() => {
    vi.stubGlobal('speechSynthesis', {
      speak: vi.fn(),
      cancel: vi.fn(),
      getVoices: vi.fn(() => [] as SpeechSynthesisVoice[]),
    } satisfies Partial<SpeechSynthesis>);
    vi.stubGlobal(
      'SpeechSynthesisUtterance',
      vi.fn().mockImplementation(function SpeechSynthesisUtteranceMock(
        this: { text: string; voice: null; rate: number },
        text: string,
      ) {
        this.text = text;
        this.voice = null;
        this.rate = 1;
      }),
    );
  });

  it('speaks localized cue text when unmuted', () => {
    const { result } = renderHook(() => useVoiceGuidance(false), { wrapper });
    act(() => {
      result.current.speak('great_form', 'minor');
    });
    expect(window.speechSynthesis.speak).toHaveBeenCalledTimes(1);
  });

  it('does not speak when muted', () => {
    const { result } = renderHook(() => useVoiceGuidance(true), { wrapper });
    act(() => {
      result.current.speak('great_form', 'minor');
    });
    expect(window.speechSynthesis.speak).not.toHaveBeenCalled();
  });

  it('debounces repeated cues within the rate limit window', () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useVoiceGuidance(false), { wrapper });
    act(() => {
      result.current.speak('great_form', 'minor');
      result.current.speak('great_form', 'minor');
    });
    expect(window.speechSynthesis.speak).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });
});
