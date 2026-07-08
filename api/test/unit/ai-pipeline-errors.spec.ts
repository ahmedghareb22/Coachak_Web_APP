import { AiError } from '../../src/common/errors/ai-error';
import { parseStructured } from '../../src/common/structured-output/structured-output.util';
import { DiagnosticSchema } from '../../src/ai/schemas/diagnostic.schema';
import { StubModelProvider } from '../../src/ai/model-router/providers/stub.provider';
import { toJsonSchema } from '../../src/common/structured-output/structured-output.util';

describe('AiError', () => {
  it('carries typed code without sensitive payload', () => {
    const err = new AiError('MODEL_TIMEOUT', 'timed out', 'diagnostic.ping');
    expect(err.code).toBe('MODEL_TIMEOUT');
    expect(err.requestType).toBe('diagnostic.ping');
    expect(err.message).toBe('timed out');
  });
});

describe('StubModelProvider', () => {
  let provider: StubModelProvider;

  beforeEach(() => {
    provider = new StubModelProvider();
  });

  it('returns schema-shaped JSON', async () => {
    const schema = DiagnosticSchema;
    const jsonSchema = toJsonSchema(schema);
    const res = await provider.generateStructured({
      systemPrompt: 'sys',
      userPrompt: 'user-123',
      schema,
      jsonSchema,
    });
    const parsed = parseStructured(schema, res.raw);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.echo).toBeDefined();
      expect(parsed.data.receivedAt).toBeDefined();
    }
  });

  it('maps failure modes to error messages', async () => {
    provider.setFailureMode('timeout');
    let caught = false;
    try {
      await provider.embed('x');
    } catch (e) {
      caught = true;
      expect((e as Error).message).toBe('MODEL_TIMEOUT');
    }
    expect(caught).toBe(true);
    provider.setFailureMode(undefined);
    const vec = await provider.embed('y');
    expect(vec).toHaveLength(768);
  });
});
