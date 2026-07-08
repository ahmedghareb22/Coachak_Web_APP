import { parseStructured } from '../../src/common/structured-output/structured-output.util';
import { fillSchemaDeterministic } from '../../src/ai/model-router/zod-fill.util';
import { RecommendationSchema } from '../../src/ai/schemas/recommendation.schema';

describe('zod-fill RecommendationSchema', () => {
  it('produces valid recommendation stub output including confidence <= 1', () => {
    const raw = fillSchemaDeterministic(
      RecommendationSchema,
      'Generate a workout recommendation. Situation: dashboard_home.',
    );
    const parsed = parseStructured(RecommendationSchema, raw);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.type).toBe('workout');
      if (parsed.data.confidence !== undefined) {
        expect(parsed.data.confidence).toBeLessThanOrEqual(1);
      }
    }
  });
});
