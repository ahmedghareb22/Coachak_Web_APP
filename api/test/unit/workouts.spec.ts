import { CreateWorkoutSchema } from '../../src/workouts/schemas/workout.schemas';
import {
  calculateSetVolume,
  calculateWorkoutVolume,
} from '../../src/workouts/volume.util';

describe('workouts schemas', () => {
  it('accepts create workout with exercise ids and force flag', () => {
    const parsed = CreateWorkoutSchema.parse({
      exerciseIds: ['00000000-0000-4000-8000-000000000001'],
      force: true,
    });
    expect(parsed.force).toBe(true);
    expect(parsed.exerciseIds).toEqual([
      '00000000-0000-4000-8000-000000000001',
    ]);
  });

  it('defaults force to false', () => {
    const parsed = CreateWorkoutSchema.parse({});
    expect(parsed.force).toBe(false);
  });
});

describe('workouts volume helpers', () => {
  it('calculates set volume with decimals', () => {
    expect(calculateSetVolume(5, 22.5)).toBe(112.5);
  });

  it('sums multiple sets for workout volume', () => {
    expect(
      calculateWorkoutVolume([
        { reps: 5, weight: 100 },
        { reps: 5, weight: 100 },
      ]),
    ).toBe(1000);
  });
});
