import type { Habit, User } from '@prisma/client';

type TargetUser = Pick<
  User,
  | 'age'
  | 'gender'
  | 'heightCm'
  | 'weightKg'
  | 'goal'
  | 'activityLevel'
  | 'workoutDays'
>;

const ACTIVITY_MULTIPLIERS: Record<string, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

function getWeightKg(user: TargetUser): number | null {
  if (user.weightKg == null) return null;
  return Number(user.weightKg);
}

function calculateBmr(user: TargetUser): number | null {
  const weight = getWeightKg(user);
  if (!weight || !user.heightCm || !user.age) return null;

  const base =
    user.gender === 'female'
      ? 10 * weight + 6.25 * user.heightCm - 5 * user.age - 161
      : 10 * weight + 6.25 * user.heightCm - 5 * user.age + 5;

  return Math.round(base);
}

export function calculateCalorieTarget(user: TargetUser): number | null {
  const bmr = calculateBmr(user);
  if (!bmr) return null;

  const multiplier =
    ACTIVITY_MULTIPLIERS[user.activityLevel ?? 'moderate'] ?? 1.55;
  let tdee = Math.round(bmr * multiplier);

  if (user.goal === 'fat_loss') tdee = Math.round(tdee * 0.85);
  if (user.goal === 'muscle_gain') tdee = Math.round(tdee * 1.1);

  return tdee;
}

export function calculateProteinTarget(user: TargetUser): number | null {
  const weight = getWeightKg(user);
  if (!weight) return null;

  const gramsPerKg =
    user.goal === 'muscle_gain' ? 2.0 : user.goal === 'fat_loss' ? 1.8 : 1.6;
  return Math.round(weight * gramsPerKg);
}

export function calculateHydrationTarget(
  user: TargetUser,
  hydrationHabit: Habit | null | undefined,
): number | null {
  if (hydrationHabit?.targetValue) return hydrationHabit.targetValue;
  const weight = getWeightKg(user);
  if (!weight) return null;
  return Math.round(weight * 35);
}

export function calculateWeeklyWorkoutTarget(user: TargetUser): number {
  return user.workoutDays.length > 0 ? user.workoutDays.length : 3;
}
