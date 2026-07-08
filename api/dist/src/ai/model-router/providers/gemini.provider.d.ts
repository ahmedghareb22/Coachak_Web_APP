import type { AiConfig } from '../../../config/ai.config';
import { ModelProvider, StructuredRequest, StructuredResponse } from '../model-provider.interface';
export declare class GeminiProvider implements ModelProvider {
    private readonly config;
    readonly name = "gemini";
    private readonly client;
    constructor(config: AiConfig);
    generateStructured(req: StructuredRequest<unknown>): Promise<StructuredResponse>;
    embed(text: string): Promise<number[]>;
}
