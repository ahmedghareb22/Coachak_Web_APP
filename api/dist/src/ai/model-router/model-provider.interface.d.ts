import { ZodType } from 'zod';
export interface StructuredRequest<T = unknown> {
    systemPrompt: string;
    userPrompt: string;
    schema: ZodType<T>;
    jsonSchema: object;
    generation?: {
        temperature?: number;
        maxOutputTokens?: number;
        timeoutMs?: number;
    };
}
export interface StructuredResponse {
    raw: unknown;
    usage?: {
        inputTokens?: number;
        outputTokens?: number;
        estimatedCost?: number;
    };
    model: string;
}
export interface ModelProvider {
    readonly name: string;
    generateStructured(req: StructuredRequest<unknown>): Promise<StructuredResponse>;
    embed(text: string): Promise<number[]>;
}
