"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateSetVolume = calculateSetVolume;
exports.calculateWorkoutVolume = calculateWorkoutVolume;
function calculateSetVolume(reps, weight) {
    const w = Number(weight ?? 0);
    if (!Number.isFinite(w) || w <= 0)
        return 0;
    return reps * w;
}
function calculateWorkoutVolume(sets) {
    return sets.reduce((sum, set) => sum + calculateSetVolume(Number(set.reps ?? 0), set.weight ?? 0), 0);
}
//# sourceMappingURL=volume.util.js.map