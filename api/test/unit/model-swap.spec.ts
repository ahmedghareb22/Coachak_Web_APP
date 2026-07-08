import { ModelRouterService } from '../../src/ai/model-router/model-router.service';
import { StubModelProvider } from '../../src/ai/model-router/providers/stub.provider';
import { GeminiProvider } from '../../src/ai/model-router/providers/gemini.provider';
import type { AiConfig } from '../../src/config/ai.config';

describe('ModelRouterService swap by config', () => {
  const stub = new StubModelProvider();
  const gemini = { name: 'gemini' } as GeminiProvider;

  it('selects stub when config says stub', () => {
    const config = { provider: 'stub' } as AiConfig;
    const router = new ModelRouterService(config, stub, gemini);
    expect(router.active.name).toBe('stub');
  });

  it('selects gemini when config says gemini', () => {
    const config = { provider: 'gemini' } as AiConfig;
    const router = new ModelRouterService(config, stub, gemini);
    expect(router.active.name).toBe('gemini');
  });
});
