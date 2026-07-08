import { ContextObject } from '../schemas/context.schema';
import './templates/diagnostic.template';
import './templates/recommendation.template';
import './templates/plan.template';
export interface BuiltPrompt {
    systemPrompt: string;
    userPrompt: string;
    schema: import('zod').ZodType;
    version: string;
    requestType: string;
}
export declare class PromptBuilderService {
    build(requestType: string, context: ContextObject, params?: Record<string, unknown>): BuiltPrompt;
}
