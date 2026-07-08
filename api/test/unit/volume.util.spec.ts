import {
  calculateSetVolume,
  calculateWorkoutVolume,
} from '../../src/workouts/volume.util';

describe('volume.util', () => {
  it('returns 0 for bodyweight sets', () => {
    expect(calculateSetVolume(10, 0)).toBe(0);
    expect(calculateSetVolume(10, null)).toBe(0);
  });

  it('calculates single set volume', () => {
    expect(calculateSetVolume(10, 50)).toBe(500);
  });

  it('sums workout volume across sets', () => {
    expect(
      calculateWorkoutVolume([
        { reps: 10, weight: 50 },
        { reps: 8, weight: 60 },
        { reps: 12, weight: 0 },
      ]),
    ).toBe(980);
  });

  it('handles decimal weights', () => {
    expect(calculateSetVolume(5, 22.5)).toBe(112.5);
  });
});
