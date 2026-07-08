import type { Habit, User } from '@prisma/client';
type TargetUser = Pick<User, 'age' | 'gender' | 'heightCm' | 'weightKg' | 'goal' | 'activityLevel' | 'workoutDays'>;
export declare function calculateCalorieTarget(user: TargetUser): number | null;
export declare function calculateProteinTarget(user: TargetUser): number | null;
export declare function calculateHydrationTarget(user: TargetUser, hydrationHabit: Habit | null | undefined): number | null;
export declare function calculateWeeklyWorkoutTarget(user: TargetUser): number;
export {};
