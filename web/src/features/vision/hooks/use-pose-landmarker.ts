'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Landmark, PoseFrame } from '../engine/types';

type PoseLandmarkerState = {
  isLoading: boolean;
  isReady: boolean;
  error: string | null;
  lastFrame: PoseFrame | null;
};

const MODEL_PATH = '/models/pose_landmarker_full.task';

export function usePoseLandmarker(
  enabled: boolean,
  video: HTMLVideoElement | null,
) {
  const [state, setState] = useState<PoseLandmarkerState>({
    isLoading: false,
    isReady: false,
    error: null,
    lastFrame: null,
  });
  const landmarkerRef = useRef<{ detectForVideo: (video: HTMLVideoElement, ts: number) => { landmarks: Landmark[][] } } | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;

    async function init() {
      setState((s) => ({ ...s, isLoading: true, error: null }));
      try {
        const { FilesetResolver, PoseLandmarker } = await import('@mediapipe/tasks-vision');
        const vision = await FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm',
        );
        const landmarker = await PoseLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: MODEL_PATH,
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numPoses: 1,
        });
        if (cancelled) return;
        landmarkerRef.current = landmarker;
        setState((s) => ({ ...s, isLoading: false, isReady: true }));
      } catch {
        if (cancelled) return;
        setState((s) => ({
          ...s,
          isLoading: false,
          isReady: false,
          error: 'model_load_failed',
        }));
      }
    }

    void init();
    return () => {
      cancelled = true;
      landmarkerRef.current = null;
    };
  }, [enabled]);

  const processFrame = useCallback(() => {
    if (!enabled || !video || !landmarkerRef.current || video.readyState < 2) {
      return;
    }
    try {
      const result = landmarkerRef.current.detectForVideo(video, performance.now());
      const raw = result.landmarks[0];
      if (!raw) return;
      const landmarks: Landmark[] = raw.map((p) => ({
        x: p.x,
        y: p.y,
        z: p.z ?? 0,
        visibility: p.visibility ?? 1,
      }));
      setState((s) => ({
        ...s,
        lastFrame: { landmarks, timestamp: performance.now() },
      }));
    } catch {
      setState((s) => ({ ...s, error: 'inference_failed' }));
    }
  }, [enabled, video]);

  useEffect(() => {
    if (!enabled || !state.isReady || !video) return;

    const tick = () => {
      processFrame();
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [enabled, processFrame, state.isReady, video]);

  return state;
}
