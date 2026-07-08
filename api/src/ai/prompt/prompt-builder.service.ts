import { Injectable } from '@nestjs/common';
import { AiError } from '../../common/errors/ai-error';
import { ContextObject } from '../schemas/context.schema';
import { getTemplate } from './templates/registry';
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

@Injectable()
export class PromptBuilderService {
  build(
    requestType: string,
    context: ContextObject,
    params?: Record<string, unknown>,
  ): BuiltPrompt {
    const template = getTemplate(requestType);
    if (!template) {
      throw new AiError(
        'PROMPT_BUILD_FAILED',
        `Unknown request type: ${requestType}`,
        requestType,
      );
    }
    const { systemPrompt, userPrompt } = template.build(context, params);
    return {
      systemPrompt,
      userPrompt,
      schema: template.schema,
      version: template.version,
      requestType: template.requestType,
    };
  }
}
