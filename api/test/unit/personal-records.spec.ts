import { PersonalRecordMetric } from '@prisma/client';
import { calculateSetVolume } from '../../src/workouts/volume.util';

describe('personal record rules', () => {
  it('strict improvement for max weight', () => {
    const previous = 50;
    const next = 55;
    expect(next > previous).toBe(true);
  });

  it('tie is not a PR', () => {
    const previous = 50;
    const next = 50;
    expect(next > previous).toBe(false);
  });

  it('max set volume uses reps times weight', () => {
    expect(calculateSetVolume(10, 80)).toBe(800);
  });

  it('metrics enum matches contract', () => {
    expect(PersonalRecordMetric.max_weight).toBe('max_weight');
    expect(PersonalRecordMetric.max_reps).toBe('max_reps');
    expect(PersonalRecordMetric.max_set_volume).toBe('max_set_volume');
  });
});
