"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiPipelineService = void 0;
const common_1 = require("@nestjs/common");
const ai_error_1 = require("../../common/errors/ai-error");
const ai_request_log_service_1 = require("../../common/telemetry/ai-request-log.service");
const structured_output_util_1 = require("../../common/structured-output/structured-output.util");
const ai_config_1 = require("../../config/ai.config");
const context_engine_service_1 = require("../context/context-engine.service");
const memory_engine_service_1 = require("../memory/memory-engine.service");
const model_router_service_1 = require("../model-router/model-router.service");
const prompt_builder_service_1 = require("../prompt/prompt-builder.service");
let AiPipelineService = class AiPipelineService {
    contextEngine;
    memoryEngine;
    promptBuilder;
    modelRouter;
    aiRequestLog;
    aiConfig;
    constructor(contextEngine, memoryEngine, promptBuilder, modelRouter, aiRequestLog, aiConfig) {
        this.contextEngine = contextEngine;
        this.memoryEngine = memoryEngine;
        this.promptBuilder = promptBuilder;
        this.modelRouter = modelRouter;
        this.aiRequestLog = aiRequestLog;
        this.aiConfig = aiConfig;
    }
    async generate(input) {
        const start = performance.now();
        let outcome = 'error';
        let errorCode;
        let provider = this.modelRouter.active.name;
        let model = 'unknown';
        let promptVersion = 'unknown';
        let usage;
        try {
            if (!input.userId) {
                throw new ai_error_1.AiError('MISSING_USER_CONTEXT', 'userId is required', input.requestType);
            }
            let memory = [];
            if (input.situation) {
                try {
                    memory = await this.memoryEngine.retrieveRelevant(input.userId, input.situation);
                }
                catch {
                    memory = [];
                }
            }
            let context;
            try {
                context = await this.contextEngine.assembleContext(input.userId, 'ar', memory);
            }
            catch {
                throw new ai_error_1.AiError('CONTEXT_ASSEMBLY_FAILED', 'Failed to assemble context', input.requestType);
            }
            const prompt = this.promptBuilder.build(input.requestType, context, {
                ...input.params,
                ...(input.situation ? { situation: input.situation } : {}),
            });
            promptVersion = prompt.version;
            provider = this.modelRouter.active.name;
            const jsonSchema = (0, structured_output_util_1.toJsonSchema)(prompt.schema);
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
            let parsed = (0, structured_output_util_1.parseStructured)(input.schema, response.raw);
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
                parsed = (0, structured_output_util_1.parseStructured)(input.schema, response.raw);
            }
            if (!parsed.success) {
                throw new ai_error_1.AiError('OUTPUT_VALIDATION_FAILED', parsed.error, input.requestType);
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
        }
        catch (err) {
            const latencyMs = Math.round(performance.now() - start);
            if (err instanceof ai_error_1.AiError) {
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
            }
            else if (message === 'MODEL_UNAVAILABLE') {
                errorCode = 'MODEL_UNAVAILABLE';
            }
            else if (message === 'MODEL_RATE_LIMITED') {
                errorCode = 'MODEL_RATE_LIMITED';
            }
            else {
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
            throw new ai_error_1.AiError(errorCode, 'AI request failed', input.requestType);
        }
    }
    async callModel(req) {
        try {
            return await this.modelRouter.generateStructured(req);
        }
        catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            if (message === 'MODEL_TIMEOUT') {
                throw new ai_error_1.AiError('MODEL_TIMEOUT', 'Model timed out');
            }
            if (message === 'MODEL_UNAVAILABLE') {
                throw new ai_error_1.AiError('MODEL_UNAVAILABLE', 'Model unavailable');
            }
            if (message === 'MODEL_RATE_LIMITED') {
                throw new ai_error_1.AiError('MODEL_RATE_LIMITED', 'Model rate limited');
            }
            throw err;
        }
    }
};
exports.AiPipelineService = AiPipelineService;
exports.AiPipelineService = AiPipelineService = __decorate([
    (0, common_1.Injectable)(),
    __param(5, (0, common_1.Inject)(ai_config_1.AI_CONFIG_KEY)),
    __metadata("design:paramtypes", [context_engine_service_1.ContextEngineService,
        memory_engine_service_1.MemoryEngineService,
        prompt_builder_service_1.PromptBuilderService,
        model_router_service_1.ModelRouterService,
        ai_request_log_service_1.AiRequestLogService, Object])
], AiPipelineService);
//# sourceMappingURL=ai-pipeline.service.js.map