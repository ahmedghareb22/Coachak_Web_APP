import {
  hashString,
  deterministicEmbed,
} from '../../src/ai/model-router/stub.util';
import { fillFromZodSchema } from '../../src/ai/model-router/zod-fill.util';
import { DiagnosticSchema } from '../../src/ai/schemas/diagnostic.schema';

describe('stub utilities', () => {
  it('produces deterministic embeddings', () => {
    const a = deterministicEmbed('hello');
    const b = deterministicEmbed('hello');
    const c = deterministicEmbed('world');
    expect(a).toEqual(b);
    expect(a).not.toEqual(c);
    expect(a).toHaveLength(768);
  });

  it('fills zod schema deterministically', () => {
    const a = fillFromZodSchema(DiagnosticSchema, 'seed-a');
    const b = fillFromZodSchema(DiagnosticSchema, 'seed-a');
    const c = fillFromZodSchema(DiagnosticSchema, 'seed-b');
    expect(a).toEqual(b);
    expect(a).not.toEqual(c);
    expect(DiagnosticSchema.safeParse(a).success).toBe(true);
  });

  it('has stable hash', () => {
    expect(hashString('x')).toBe(hashString('x'));
    expect(hashString('x')).not.toBe(hashString('y'));
  });
});
