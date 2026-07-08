import { Inject, Injectable } from '@nestjs/common';
import type { AiConfig } from '../../config/ai.config';
import { AI_CONFIG_KEY } from '../../config/ai.config';
import { GeminiProvider } from './providers/gemini.provider';
import { StubModelProvider } from './providers/stub.provider';
import {
  ModelProvider,
  StructuredRequest,
  StructuredResponse,
} from './model-provider.interface';

@Injectable()
export class ModelRouterService {
  readonly active: ModelProvider;

  constructor(
    @Inject(AI_CONFIG_KEY) config: AiConfig,
    stubProvider: StubModelProvider,
    geminiProvider: GeminiProvider,
  ) {
    this.active = config.provider === 'gemini' ? geminiProvider : stubProvider;
  }

  async generateStructured(
    req: StructuredRequest<unknown>,
  ): Promise<StructuredResponse> {
    return this.active.generateStructured(req);
  }

  async embed(text: string): Promise<number[]> {
    return this.active.embed(text);
  }
}
