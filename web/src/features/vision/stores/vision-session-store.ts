import { create } from 'zustand';
import type { Severity, VisionExerciseKey, VisionSessionStatus } from '../engine/types';

type CueState = { code: string; severity: Severity } | null;

type VisionSessionState = {
  status: VisionSessionStatus;
  exerciseKey: VisionExerciseKey | null;
  phase: string;
  reps: number;
  holdSeconds: number;
  score: number;
  currentCue: CueState;
  errorTally: Record<string, { severity: Severity; occurrences: number }>;
  muted: boolean;
  startedAt: number | null;
  lowConfidence: boolean;
  selectExercise: (key: VisionExerciseKey) => void;
  setStatus: (status: VisionSessionStatus) => void;
  applyFrameResult: (result: {
    phase: string;
    reps: number;
    holdSeconds: number;
    cue: CueState;
    scoreDelta: number;
    lowConfidence: boolean;
  }) => void;
  commitRep: () => void;
  tickHold: (seconds: number) => void;
  raiseCue: (cue: CueState) => void;
  toggleMute: () => void;
  end: () => void;
  reset: () => void;
};

const initialState = {
  status: 'idle' as VisionSessionStatus,
  exerciseKey: null as VisionExerciseKey | null,
  phase: 'idle',
  reps: 0,
  holdSeconds: 0,
  score: 100,
  currentCue: null as CueState,
  errorTally: {} as Record<string, { severity: Severity; occurrences: number }>,
  muted: false,
  startedAt: null as number | null,
  lowConfidence: false,
};

export const useVisionSessionStore = create<VisionSessionState>((set) => ({
  ...initialState,

  selectExercise: (key) => set({ exerciseKey: key }),

  setStatus: (status) =>
    set((state) => ({
      status,
      startedAt:
        status === 'active' && state.startedAt == null
          ? Date.now()
          : state.startedAt,
    })),

  applyFrameResult: (result) =>
    set((state) => {
      const nextScore = Math.max(0, state.score - result.scoreDelta);
      let errorTally = state.errorTally;
      if (result.cue) {
        const existing = errorTally[result.cue.code];
        errorTally = {
          ...errorTally,
          [result.cue.code]: {
            severity: result.cue.severity,
            occurrences: (existing?.occurrences ?? 0) + 1,
          },
        };
      }
      return {
        phase: result.phase,
        reps: result.reps,
        holdSeconds: result.holdSeconds,
        score: nextScore,
        currentCue: result.cue,
        errorTally,
        lowConfidence: state.lowConfidence || result.lowConfidence,
      };
    }),

  commitRep: () => set((state) => ({ reps: state.reps + 1 })),

  tickHold: (seconds) => set({ holdSeconds: seconds }),

  raiseCue: (cue) => set({ currentCue: cue }),

  toggleMute: () => set((state) => ({ muted: !state.muted })),

  end: () => set({ status: 'ended' }),

  reset: () => set({ ...initialState }),
}));

export function getSessionDurationSeconds(startedAt: number | null): number {
  if (!startedAt) return 0;
  return Math.max(0, Math.round((Date.now() - startedAt) / 1000));
}
