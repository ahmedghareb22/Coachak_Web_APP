import { ZodType } from 'zod';
import { ContextObject } from '../../schemas/context.schema';
export interface PromptTemplate<T = unknown> {
    requestType: string;
    version: string;
    schema: ZodType<T>;
    build(context: ContextObject, params?: Record<string, unknown>): {
        systemPrompt: string;
        userPrompt: string;
    };
}
export declare function registerTemplate<T>(template: PromptTemplate<T>): void;
export declare function getTemplate(requestType: string): PromptTemplate<unknown> | undefined;
export declare function getAllTemplates(): Map<string, PromptTemplate<unknown>>;
