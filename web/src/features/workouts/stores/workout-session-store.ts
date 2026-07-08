import { create } from 'zustand';
import type { NewPersonalRecord } from '../api/types';

type PendingSet = {
  exerciseId: string;
  reps: number;
  weight: number;
  clientId: string;
};

type WorkoutSessionState = {
  activeExerciseId: string | null;
  restSecondsRemaining: number;
  restTimerActive: boolean;
  defaultRestSeconds: number;
  pendingSets: PendingSet[];
  recentPersonalRecords: NewPersonalRecord[];
  setActiveExercise: (exerciseId: string | null) => void;
  startRestTimer: (seconds?: number) => void;
  adjustRestTimer: (deltaSeconds: number) => void;
  tickRestTimer: () => void;
  stopRestTimer: () => void;
  addPendingSet: (set: Omit<PendingSet, 'clientId'>) => void;
  removePendingSet: (clientId: string) => void;
  clearPendingSets: () => void;
  setRecentPersonalRecords: (records: NewPersonalRecord[]) => void;
  clearRecentPersonalRecords: () => void;
  resetSession: () => void;
};

const DEFAULT_REST_SECONDS = 90;

export const useWorkoutSessionStore = create<WorkoutSessionState>((set, get) => ({
  activeExerciseId: null,
  restSecondsRemaining: 0,
  restTimerActive: false,
  defaultRestSeconds: DEFAULT_REST_SECONDS,
  pendingSets: [],
  recentPersonalRecords: [],

  setActiveExercise: (exerciseId) => set({ activeExerciseId: exerciseId }),

  startRestTimer: (seconds) =>
    set({
      restSecondsRemaining: seconds ?? get().defaultRestSeconds,
      restTimerActive: true,
    }),

  adjustRestTimer: (deltaSeconds) => {
    const next = Math.max(0, get().restSecondsRemaining + deltaSeconds);
    set({ restSecondsRemaining: next });
  },

  tickRestTimer: () => {
    const { restSecondsRemaining, restTimerActive } = get();
    if (!restTimerActive) return;
    if (restSecondsRemaining <= 1) {
      set({ restSecondsRemaining: 0, restTimerActive: false });
      return;
    }
    set({ restSecondsRemaining: restSecondsRemaining - 1 });
  },

  stopRestTimer: () => set({ restTimerActive: false, restSecondsRemaining: 0 }),

  addPendingSet: (setData) =>
    set((state) => ({
      pendingSets: [
        ...state.pendingSets,
        { ...setData, clientId: crypto.randomUUID() },
      ],
    })),

  removePendingSet: (clientId) =>
    set((state) => ({
      pendingSets: state.pendingSets.filter((s) => s.clientId !== clientId),
    })),

  clearPendingSets: () => set({ pendingSets: [] }),

  setRecentPersonalRecords: (records) => set({ recentPersonalRecords: records }),

  clearRecentPersonalRecords: () => set({ recentPersonalRecords: [] }),

  resetSession: () =>
    set({
      activeExerciseId: null,
      restSecondsRemaining: 0,
      restTimerActive: false,
      pendingSets: [],
      recentPersonalRecords: [],
    }),
}));
