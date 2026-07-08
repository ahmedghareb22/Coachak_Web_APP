'use client';

import type { ReactNode, Ref } from 'react';

type CameraStageProps = {
  videoRef: Ref<HTMLVideoElement>;
  exerciseName: string;
  elapsedLabel: string;
  overlay?: ReactNode;
  controls?: ReactNode;
  feedback?: ReactNode;
};

export function CameraStage({
  videoRef,
  exerciseName,
  elapsedLabel,
  overlay,
  controls,
  feedback,
}: CameraStageProps) {
  return (
    <div className="relative flex min-h-[70vh] flex-col overflow-hidden rounded-2xl bg-black">
      <video
        ref={videoRef}
        className="absolute inset-0 h-full w-full object-cover"
        playsInline
        muted
        autoPlay
      />
      <div className="relative z-10 flex flex-1 flex-col justify-between p-4">
        <div className="flex items-center justify-between gap-3 text-white">
          <h1 className="text-lg font-semibold">{exerciseName}</h1>
          <span className="rounded-full bg-black/50 px-3 py-1 text-sm tabular-nums">
            {elapsedLabel}
          </span>
        </div>
        <div className="pointer-events-none flex flex-1 items-center justify-center">
          {overlay}
        </div>
        <div className="flex flex-col gap-3">
          {feedback}
          {controls}
        </div>
      </div>
    </div>
  );
}
