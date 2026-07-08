"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateCalorieTarget = calculateCalorieTarget;
exports.calculateProteinTarget = calculateProteinTarget;
exports.calculateHydrationTarget = calculateHydrationTarget;
exports.calculateWeeklyWorkoutTarget = calculateWeeklyWorkoutTarget;
const ACTIVITY_MULTIPLIERS = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    very_active: 1.9,
};
function getWeightKg(user) {
    if (user.weightKg == null)
        return null;
    return Number(user.weightKg);
}
function calculateBmr(user) {
    const weight = getWeightKg(user);
    if (!weight || !user.heightCm || !user.age)
        return null;
    const base = user.gender === 'female'
        ? 10 * weight + 6.25 * user.heightCm - 5 * user.age - 161
        : 10 * weight + 6.25 * user.heightCm - 5 * user.age + 5;
    return Math.round(base);
}
function calculateCalorieTarget(user) {
    const bmr = calculateBmr(user);
    if (!bmr)
        return null;
    const multiplier = ACTIVITY_MULTIPLIERS[user.activityLevel ?? 'moderate'] ?? 1.55;
    let tdee = Math.round(bmr * multiplier);
    if (user.goal === 'fat_loss')
        tdee = Math.round(tdee * 0.85);
    if (user.goal === 'muscle_gain')
        tdee = Math.round(tdee * 1.1);
    return tdee;
}
function calculateProteinTarget(user) {
    const weight = getWeightKg(user);
    if (!weight)
        return null;
    const gramsPerKg = user.goal === 'muscle_gain' ? 2.0 : user.goal === 'fat_loss' ? 1.8 : 1.6;
    return Math.round(weight * gramsPerKg);
}
function calculateHydrationTarget(user, hydrationHabit) {
    if (hydrationHabit?.targetValue)
        return hydrationHabit.targetValue;
    const weight = getWeightKg(user);
    if (!weight)
        return null;
    return Math.round(weight * 35);
}
function calculateWeeklyWorkoutTarget(user) {
    return user.workoutDays.length > 0 ? user.workoutDays.length : 3;
}
//# sourceMappingURL=targets.util.js.map