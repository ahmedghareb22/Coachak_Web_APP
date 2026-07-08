import { Inject, Injectable } from '@nestjs/common';
import { ZodType } from 'zod';
import { AiError } from '../../common/errors/ai-error';
import { AiRequestLogService } from '../../common/telemetry/ai-request-log.service';
import {
  parseStructured,
  toJsonSchema,
} from '../../common/structured-output/structured-output.util';
import type { AiConfig } from '../../config/ai.config';
import { AI_CONFIG_KEY } from '../../config/ai.config';
import { ContextEngineService } from '../context/context-engine.service';
import { MemoryEngineService } from '../memory/memory-engine.service';
import { ModelRouterService } from '../model-router/model-router.service';
import { PromptBuilderService } from '../prompt/prompt-builder.service';
import type { MemoryItem } from '../schemas/context.schema';

export interface AiGenerateInput<T> {
  userId: string;
  requestType: string;
  situation?: string;
  params?: Record<string, unknown>;
  schema: ZodType<T>;
}

export interface AiGenerateResult<T> {
  data: T;
  provider: string;
  model: string;
  promptVersion: string;
  outcome: 'success' | 'repaired';
  latencyMs: number;
  usage?: {
    inputTokens?: number;
    outputTokens?: number;
    estimatedCost?: number;
  };
}

@Injectable()
export class AiPipelineService {
  constructor(
    private readonly contextEngine: ContextEngineService,
    private readonly memoryEngine: MemoryEngineService,
    private readonly promptBuilder: PromptBuilderService,
    private readonly modelRouter: ModelRouterService,
    private readonly aiRequestLog: AiRequestLogService,
    @Inject(AI_CONFIG_KEY) private readonly aiConfig: AiConfig,
  ) {}

  async generate<T>(input: AiGenerateInput<T>): Promise<AiGenerateResult<T>> {
    const start = performance.now();
    let outcome: 'success' | 'repaired' | 'error' = 'error';
    let errorCode: string | undefined;
    let provider = this.modelRouter.active.name;
    let model = 'unknown';
    let promptVersion = 'unknown';
    let usage: AiGenerateResult<T>['usage'];

    try {
      if (!input.userId) {
        throw new AiError(
          'MISSING_USER_CONTEXT',
          'userId is required',
          input.requestType,
        );
      }

      let memory: MemoryItem[] = [];
      if (input.situation) {
        try {
          memory = await this.memoryEngine.retrieveRelevant(
            input.userId,
            input.situation,
          );
        } catch {
          memory = [];
        }
      }

      let context;
      try {
        context = await this.contextEngine.assembleContext(
          input.userId,
          'ar',
          memory,
        );
      } catch {
        throw new AiError(
          'CONTEXT_ASSEMBLY_FAILED',
          'Failed to assemble context',
          input.requestType,
        );
      }

      const prompt = this.promptBuilder.build(input.requestType, context, {
        ...input.params,
        ...(input.situation ? { situation: input.situation } : {}),
      });
      promptVersion = prompt.version;
      provider = this.modelRouter.active.name;

      const jsonSchema = toJsonSchema(prompt.schema);
      const baseReq = {
        systemPrompt: prompt.systemPrompt,
        userPrompt: prompt.userPrompt,
        schema: prompt.schema,
        jsonSchema,
        generation: {
          temperature: this.aiConfig.generation.temperature,
          maxOutputTokens: this.aiConfig.generation.maxOutputTokens,
          timeoutMs: this.aiConfig.generation.timeoutMs,
        },
      };

      let response = await this.callModel(baseReq);
      model = response.model;
      usage = response.usage;

      let parsed = parseStructured(input.schema, response.raw);
      let repairCount = 0;

      while (!parsed.success && repairCount < this.aiConfig.repairAttempts) {
        repairCount++;
        const repairPrompt = `${baseReq.userPrompt}\n\nPrevious output failed validation: ${parsed.error}. Fix and return valid JSON.`;
        response = await this.callModel({
          ...baseReq,
          userPrompt: repairPrompt,
        });
        model = response.model;
        usage = response.usage;
        parsed = parseStructured(input.schema, response.raw);
      }

      if (!parsed.success) {
        throw new AiError(
          'OUTPUT_VALIDATION_FAILED',
          parsed.error,
          input.requestType,
        );
      }

      outcome = repairCount > 0 ? 'repaired' : 'success';
      const latencyMs = Math.round(performance.now() - start);

      await this.aiRequestLog.logAiRequest({
        userId: input.userId,
        requestType: input.requestType,
        modelProvider: provider,
        modelName: model,
        promptVersion,
        latencyMs,
        outcome,
        inputTokens: usage?.inputTokens,
        outputTokens: usage?.outputTokens,
        estimatedCost: usage?.estimatedCost,
      });

      return {
        data: parsed.data,
        provider,
        model,
        promptVersion,
        outcome,
        latencyMs,
        usage,
      };
    } catch (err) {
      const latencyMs = Math.round(performance.now() - start);
      if (err instanceof AiError) {
        errorCode = err.code;
        await this.aiRequestLog.logAiRequest({
          userId: input.userId,
          requestType: input.requestType,
          modelProvider: provider,
          modelName: model,
          promptVersion,
          latencyMs,
          outcome: 'error',
          errorCode,
        });
        throw err;
      }
      const message = err instanceof Error ? err.message : String(err);
      if (message === 'MODEL_TIMEOUT') {
        errorCode = 'MODEL_TIMEOUT';
      } else if (message === 'MODEL_UNAVAILABLE') {
        errorCode = 'MODEL_UNAVAILABLE';
      } else if (message === 'MODEL_RATE_LIMITED') {
        errorCode = 'MODEL_RATE_LIMITED';
      } else {
        errorCode = 'UNKNOWN_AI_ERROR';
      }
      await this.aiRequestLog.logAiRequest({
        userId: input.userId,
        requestType: input.requestType,
        modelProvider: provider,
        modelName: model,
        promptVersion,
        latencyMs,
        outcome: 'error',
        errorCode,
      });
      throw new AiError(
        errorCode as AiError['code'],
        'AI request failed',
        input.requestType,
      );
    }
  }

  private async callModel(req: {
    systemPrompt: string;
    userPrompt: string;
    schema: ZodType;
    jsonSchema: object;
    generation?: {
      temperature?: number;
      maxOutputTokens?: number;
      timeoutMs?: number;
    };
  }) {
    try {
      return await this.modelRouter.generateStructured(req);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      if (message === 'MODEL_TIMEOUT') {
        throw new AiError('MODEL_TIMEOUT', 'Model timed out');
      }
      if (message === 'MODEL_UNAVAILABLE') {
        throw new AiError('MODEL_UNAVAILABLE', 'Model unavailable');
      }
      if (message === 'MODEL_RATE_LIMITED') {
        throw new AiError('MODEL_RATE_LIMITED', 'Model rate limited');
      }
      throw err;
    }
  }
}
