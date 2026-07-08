import type { AiConfig } from '../../config/ai.config';
import { GeminiProvider } from './providers/gemini.provider';
import { StubModelProvider } from './providers/stub.provider';
import { ModelProvider, StructuredRequest, StructuredResponse } from './model-provider.interface';
export declare class ModelRouterService {
    readonly active: ModelProvider;
    constructor(config: AiConfig, stubProvider: StubModelProvider, geminiProvider: GeminiProvider);
    generateStructured(req: StructuredRequest<unknown>): Promise<StructuredResponse>;
    embed(text: string): Promise<number[]>;
}
