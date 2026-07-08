import { ZodType } from 'zod';
import { AiRequestLogService } from '../../common/telemetry/ai-request-log.service';
import type { AiConfig } from '../../config/ai.config';
import { ContextEngineService } from '../context/context-engine.service';
import { MemoryEngineService } from '../memory/memory-engine.service';
import { ModelRouterService } from '../model-router/model-router.service';
import { PromptBuilderService } from '../prompt/prompt-builder.service';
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
export declare class AiPipelineService {
    private readonly contextEngine;
    private readonly memoryEngine;
    private readonly promptBuilder;
    private readonly modelRouter;
    private readonly aiRequestLog;
    private readonly aiConfig;
    constructor(contextEngine: ContextEngineService, memoryEngine: MemoryEngineService, promptBuilder: PromptBuilderService, modelRouter: ModelRouterService, aiRequestLog: AiRequestLogService, aiConfig: AiConfig);
    generate<T>(input: AiGenerateInput<T>): Promise<AiGenerateResult<T>>;
    private callModel;
}
