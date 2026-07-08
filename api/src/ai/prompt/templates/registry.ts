import { ZodType } from 'zod';
import { ContextObject } from '../../schemas/context.schema';

export interface PromptTemplate<T = unknown> {
  requestType: string;
  version: string;
  schema: ZodType<T>;
  build(
    context: ContextObject,
    params?: Record<string, unknown>,
  ): { systemPrompt: string; userPrompt: string };
}

const templateRegistry = new Map<string, PromptTemplate<unknown>>();

export function registerTemplate<T>(template: PromptTemplate<T>): void {
  templateRegistry.set(template.requestType, template);
}

export function getTemplate(
  requestType: string,
): PromptTemplate<unknown> | undefined {
  return templateRegistry.get(requestType);
}

export function getAllTemplates(): Map<string, PromptTemplate<unknown>> {
  return templateRegistry;
}
