export type VolumeSet = {
  reps?: number | null;
  weight?: number | string | { toString(): string } | null;
};

export function calculateSetVolume(
  reps: number,
  weight: number | string | { toString(): string } | null | undefined,
): number {
  const w = Number(weight ?? 0);
  if (!Number.isFinite(w) || w <= 0) return 0;
  return reps * w;
}

export function calculateWorkoutVolume(sets: VolumeSet[]): number {
  return sets.reduce(
    (sum, set) =>
      sum + calculateSetVolume(Number(set.reps ?? 0), set.weight ?? 0),
    0,
  );
}
