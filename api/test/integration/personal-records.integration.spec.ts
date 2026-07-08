import { PersonalRecordListSchema } from '../../src/personal-records/schemas/personal-record.schema';

describe('Personal records contract (integration)', () => {
  it('validates grouped personal record responses', () => {
    const parsed = PersonalRecordListSchema.parse({
      items: [
        {
          exerciseId: '00000000-0000-4000-8000-000000000001',
          exerciseName: 'Bench Press',
          records: [
            {
              metric: 'max_weight',
              value: 100,
              unit: 'kg',
              achievedAt: new Date().toISOString(),
            },
          ],
        },
      ],
    });

    expect(parsed.items.at(0)?.records.at(0)?.metric).toBe('max_weight');
  });

  it('accepts an empty cold-start records list', () => {
    expect(PersonalRecordListSchema.parse({ items: [] })).toEqual({
      items: [],
    });
  });
});
