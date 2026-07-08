import {
  calculateCalorieTarget,
  calculateHydrationTarget,
  calculateProteinTarget,
  calculateWeeklyWorkoutTarget,
} from '../../src/dashboard/targets.util';

describe('targets.util', () => {
  const baseUser = {
    age: 28,
    gender: 'male',
    heightCm: 180,
    weightKg: 85 as never,
    goal: 'muscle_gain',
    activityLevel: 'moderate',
    workoutDays: ['sun', 'tue', 'thu'],
  };

  it('calculates calorie target for muscle gain', () => {
    expect(calculateCalorieTarget(baseUser)).toBeGreaterThan(2000);
  });

  it('calculates protein target from body weight', () => {
    expect(calculateProteinTarget(baseUser)).toBe(170);
  });

  it('returns null when profile data is missing', () => {
    expect(
      calculateCalorieTarget({ ...baseUser, age: null, weightKg: null }),
    ).toBeNull();
  });

  it('uses hydration habit target when available', () => {
    expect(
      calculateHydrationTarget(baseUser, {
        id: '1',
        userId: 'u1',
        habitType: 'hydration',
        targetValue: 3000,
        currentValue: 1000,
        date: new Date(),
      }),
    ).toBe(3000);
  });

  it('defaults weekly workout target to 3 when workout days empty', () => {
    expect(calculateWeeklyWorkoutTarget({ ...baseUser, workoutDays: [] })).toBe(
      3,
    );
  });
});
