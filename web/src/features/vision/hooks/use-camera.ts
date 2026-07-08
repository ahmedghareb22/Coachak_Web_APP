'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export type CameraStatus =
  | 'idle'
  | 'requesting'
  | 'granted'
  | 'denied'
  | 'unavailable'
  | 'ended';

type UseCameraOptions = {
  enabled?: boolean;
  facingMode?: 'user' | 'environment';
};

export function useCamera(options: UseCameraOptions = {}) {
  const { enabled = false, facingMode = 'user' } = options;
  const [status, setStatus] = useState<CameraStatus>('idle');
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [videoElement, setVideoElement] = useState<HTMLVideoElement | null>(null);

  const streamRef = useRef<MediaStream | null>(null);
  const videoElementRef = useRef<HTMLVideoElement | null>(null);
  const currentFacing = useRef(facingMode);
  const startingRef = useRef(false);

  const videoRef = useCallback((element: HTMLVideoElement | null) => {
    videoElementRef.current = element;
    setVideoElement(element);
  }, []);

  const stopTracks = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoElementRef.current) {
      videoElementRef.current.srcObject = null;
    }
  }, []);

  const stopStream = useCallback(() => {
    stopTracks();
    setStream(null);
  }, [stopTracks]);

  const startCamera = useCallback(async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setStatus('unavailable');
      setError('unavailable');
      return;
    }
    if (startingRef.current) return;
    startingRef.current = true;

    setStatus('requesting');
    setError(null);

    try {
      stopTracks();
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: currentFacing.current },
        audio: false,
      });
      streamRef.current = mediaStream;
      setStream(mediaStream);
      setStatus('granted');
    } catch (err) {
      const name = err instanceof DOMException ? err.name : 'Error';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setStatus('denied');
        setError('denied');
      } else {
        setStatus('unavailable');
        setError('unavailable');
      }
    } finally {
      startingRef.current = false;
    }
  }, [stopTracks]);

  useEffect(() => {
    const element = videoElementRef.current;
    if (!stream || !element) return;
    element.srcObject = stream;
    element.muted = true;
    element.playsInline = true;
    const play = () => {
      void element.play().catch(() => undefined);
    };
    if (element.readyState >= 1) {
      play();
    } else {
      element.addEventListener('loadedmetadata', play, { once: true });
    }
  }, [stream, videoElement]);

  const switchCamera = useCallback(async () => {
    currentFacing.current =
      currentFacing.current === 'user' ? 'environment' : 'user';
    if (streamRef.current) {
      await startCamera();
    }
  }, [startCamera]);

  useEffect(() => {
    if (enabled && status === 'idle') {
      const id = window.setTimeout(() => {
        void startCamera();
      }, 0);
      return () => window.clearTimeout(id);
    }
    if (!enabled && (streamRef.current || status !== 'idle')) {
      const id = window.setTimeout(() => {
        stopStream();
        setStatus('idle');
      }, 0);
      return () => window.clearTimeout(id);
    }
  }, [enabled, startCamera, status, stopStream]);

  useEffect(() => {
    if (!stream) return;
    const [track] = stream.getVideoTracks();
    if (!track) return;
    const onEnded = () => {
      setStatus('ended');
      setError('ended');
    };
    track.addEventListener('ended', onEnded);
    return () => track.removeEventListener('ended', onEnded);
  }, [stream]);

  useEffect(() => () => stopTracks(), [stopTracks]);

  return {
    status,
    stream,
    error,
    videoRef,
    videoElement,
    startCamera,
    stopStream,
    switchCamera,
  };
}
