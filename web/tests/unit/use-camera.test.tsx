import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useCamera } from '@/features/vision/hooks/use-camera';

function createTrack() {
  const listeners = new Map<string, EventListener>();
  return {
    stop: vi.fn(),
    addEventListener: vi.fn((event: string, listener: EventListener) => {
      listeners.set(event, listener);
    }),
    removeEventListener: vi.fn((event: string) => {
      listeners.delete(event);
    }),
    emitEnded: () => listeners.get('ended')?.(new Event('ended')),
  };
}

function createStream(track = createTrack()) {
  return {
    track,
    stream: {
      getTracks: vi.fn(() => [track]),
      getVideoTracks: vi.fn(() => [track]),
    } as unknown as MediaStream,
  };
}

describe('useCamera', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('requests camera and reaches granted state', async () => {
    const { stream } = createStream();
    const getUserMedia = vi.fn().mockResolvedValue(stream);
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia },
    });

    const { result } = renderHook(() => useCamera({ enabled: true }));

    await waitFor(() => expect(result.current.status).toBe('granted'));
    expect(getUserMedia).toHaveBeenCalledWith({
      video: { facingMode: 'user' },
      audio: false,
    });
  });

  it('surfaces denied permission state', async () => {
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: {
        getUserMedia: vi
          .fn()
          .mockRejectedValue(new DOMException('blocked', 'NotAllowedError')),
      },
    });

    const { result } = renderHook(() => useCamera({ enabled: true }));

    await waitFor(() => expect(result.current.status).toBe('denied'));
    expect(result.current.error).toBe('denied');
  });

  it('surfaces unavailable when mediaDevices is missing', async () => {
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: undefined,
    });

    const { result } = renderHook(() => useCamera({ enabled: true }));

    await waitFor(() => expect(result.current.status).toBe('unavailable'));
  });

  it('marks the session ended when the camera track ends', async () => {
    const { stream, track } = createStream();
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: vi.fn().mockResolvedValue(stream) },
    });

    const { result } = renderHook(() => useCamera({ enabled: true }));
    await waitFor(() => expect(result.current.status).toBe('granted'));
    await waitFor(() => expect(track.addEventListener).toHaveBeenCalledWith('ended', expect.any(Function)));

    const onEnded = track.addEventListener.mock.calls.find(
      ([event]) => event === 'ended',
    )?.[1];

    act(() => {
      onEnded?.(new Event('ended'));
    });

    await waitFor(() => expect(result.current.status).toBe('ended'));
    expect(result.current.error).toBe('ended');
  });

  it('stops tracks on cleanup', async () => {
    const { stream, track } = createStream();
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: vi.fn().mockResolvedValue(stream) },
    });

    const { result, unmount } = renderHook(() => useCamera({ enabled: true }));
    await waitFor(() => expect(result.current.status).toBe('granted'));

    unmount();
    expect(track.stop).toHaveBeenCalled();
  });
});
