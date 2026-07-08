import {
  CreateTemplateSchema,
  UpsertScheduleSchema,
  WeekdayParamSchema,
} from '../../src/workout-templates/schemas/template.schemas';

const exerciseId = '00000000-0000-4000-8000-000000000001';

describe('workout template schemas', () => {
  it('validates template items with defaults', () => {
    const parsed = CreateTemplateSchema.parse({
      name: 'Push Day',
      items: [
        {
          exerciseId,
          sortOrder: 0,
          defaultSets: 3,
          defaultReps: 10,
          defaultWeight: 60,
        },
      ],
    });

    expect(parsed.items.at(0)?.defaultSets).toBe(3);
  });

  it('validates schedule weekdays and nullable template assignment', () => {
    expect(WeekdayParamSchema.parse('mon')).toBe('mon');
    expect(UpsertScheduleSchema.parse({ templateId: null })).toEqual({
      templateId: null,
    });
  });
});
