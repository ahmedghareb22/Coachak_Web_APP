export type VolumeSet = {
    reps?: number | null;
    weight?: number | string | {
        toString(): string;
    } | null;
};
export declare function calculateSetVolume(reps: number, weight: number | string | {
    toString(): string;
} | null | undefined): number;
export declare function calculateWorkoutVolume(sets: VolumeSet[]): number;
