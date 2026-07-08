/// <reference lib="webworker" />

import type {
  PoseWorkerInboundMessage,
  PoseWorkerOutboundMessage,
} from './pose-worker.types';

const MODEL_PATH = '/models/pose_landmarker_full.task';

type Landmarker = {
  detect: (image: ImageBitmap) => {
    landmarks: Array<Array<{ x: number; y: number; z?: number; visibility?: number }>>;
  };
  close: () => void;
};

let landmarker: Landmarker | null = null;

function post(message: PoseWorkerOutboundMessage) {
  self.postMessage(message);
}

async function initLandmarker() {
  const { FilesetResolver, PoseLandmarker } = await import('@mediapipe/tasks-vision');
  const vision = await FilesetResolver.forVisionTasks(
    'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm',
  );
  landmarker = (await PoseLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath: MODEL_PATH,
      delegate: 'GPU',
    },
    runningMode: 'IMAGE',
    numPoses: 1,
  })) as unknown as Landmarker;
}

self.onmessage = async (event: MessageEvent<PoseWorkerInboundMessage>) => {
  const message = event.data;

  if (message.type === 'init') {
    try {
      await initLandmarker();
      post({ type: 'ready' });
    } catch {
      post({ type: 'error', code: 'model_load_failed' });
    }
    return;
  }

  if (message.type === 'dispose') {
    landmarker?.close();
    landmarker = null;
    return;
  }

  if (message.type === 'frame') {
    if (!landmarker) {
      post({ type: 'error', code: 'inference_failed' });
      message.bitmap.close();
      return;
    }

    try {
      const result = landmarker.detect(message.bitmap);
      const raw = result.landmarks[0];
      message.bitmap.close();
      if (!raw) {
        post({ type: 'result', landmarks: null, timestamp: message.timestamp });
        return;
      }
      post({
        type: 'result',
        timestamp: message.timestamp,
        landmarks: raw.map((point) => ({
          x: point.x,
          y: point.y,
          z: point.z ?? 0,
          visibility: point.visibility ?? 1,
        })),
      });
    } catch {
      message.bitmap.close();
      post({ type: 'error', code: 'inference_failed' });
    }
  }
};

export {};
