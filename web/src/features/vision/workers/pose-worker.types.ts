import type { Landmark } from '../engine/types';

export type PoseWorkerInitMessage = { type: 'init' };

export type PoseWorkerFrameMessage = {
  type: 'frame';
  bitmap: ImageBitmap;
  timestamp: number;
};

export type PoseWorkerDisposeMessage = { type: 'dispose' };

export type PoseWorkerInboundMessage =
  | PoseWorkerInitMessage
  | PoseWorkerFrameMessage
  | PoseWorkerDisposeMessage;

export type PoseWorkerReadyMessage = { type: 'ready' };

export type PoseWorkerResultMessage = {
  type: 'result';
  landmarks: Landmark[] | null;
  timestamp: number;
};

export type PoseWorkerErrorMessage = {
  type: 'error';
  code: 'model_load_failed' | 'inference_failed';
};

export type PoseWorkerOutboundMessage =
  | PoseWorkerReadyMessage
  | PoseWorkerResultMessage
  | PoseWorkerErrorMessage;
