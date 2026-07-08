import { resolveExerciseLocale } from '../../src/exercises/exercise-locale.util';
import {
  calculateSetVolume,
  calculateWorkoutVolume,
} from '../../src/workouts/volume.util';

describe('exercise-locale.util', () => {
  it('prefers user preferred language', () => {
    expect(resolveExerciseLocale('ar')).toBe('ar');
    expect(resolveExerciseLocale('en')).toBe('en');
  });

  it('falls back to accept-language', () => {
    expect(resolveExerciseLocale(null, 'ar-SA,ar;q=0.9')).toBe('ar');
  });

  it('defaults to en', () => {
    expect(resolveExerciseLocale(null, 'en-US')).toBe('en');
  });
});

describe('volume.util', () => {
  it('returns 0 for bodyweight sets', () => {
    expect(calculateSetVolume(10, 0)).toBe(0);
  });

  it('calculates workout volume', () => {
    expect(
      calculateWorkoutVolume([
        { reps: 10, weight: 50 },
        { reps: 8, weight: 60 },
      ]),
    ).toBe(980);
  });
});
