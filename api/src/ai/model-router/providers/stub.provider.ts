import { Injectable } from '@nestjs/common';
import {
  ModelProvider,
  StructuredRequest,
  StructuredResponse,
} from '../model-provider.interface';
import { deterministicEmbed, type StubFailureMode } from '../stub.util';
import { fillSchemaDeterministic } from '../zod-fill.util';

@Injectable()
export class StubModelProvider implements ModelProvider {
  readonly name = 'stub';
  private failureMode?: StubFailureMode;

  setFailureMode(mode: StubFailureMode | undefined): void {
    this.failureMode = mode;
  }

  generateStructured(
    req: StructuredRequest<unknown>,
  ): Promise<StructuredResponse> {
    this.throwIfFailureMode();
    const raw = fillSchemaDeterministic(req.schema, req.userPrompt);
    return Promise.resolve({
      raw,
      usage: {
        inputTokens: req.userPrompt.length,
        outputTokens: 64,
      },
      model: 'stub-v1',
    });
  }

  embed(text: string): Promise<number[]> {
    this.throwIfFailureMode();
    return Promise.resolve(deterministicEmbed(text));
  }

  private throwIfFailureMode(): void {
    if (this.failureMode === 'timeout') {
      throw new Error('MODEL_TIMEOUT');
    }
    if (this.failureMode === 'unavailable') {
      throw new Error('MODEL_UNAVAILABLE');
    }
    if (this.failureMode === 'rateLimited') {
      throw new Error('MODEL_RATE_LIMITED');
    }
  }
}
