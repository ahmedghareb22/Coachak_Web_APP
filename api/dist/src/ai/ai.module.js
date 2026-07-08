"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiModule = void 0;
const common_1 = require("@nestjs/common");
const ai_controller_1 = require("./ai.controller");
const context_engine_service_1 = require("./context/context-engine.service");
const memory_engine_service_1 = require("./memory/memory-engine.service");
const prompt_builder_service_1 = require("./prompt/prompt-builder.service");
const model_router_service_1 = require("./model-router/model-router.service");
const stub_provider_1 = require("./model-router/providers/stub.provider");
const gemini_provider_1 = require("./model-router/providers/gemini.provider");
const ai_pipeline_service_1 = require("./pipeline/ai-pipeline.service");
const recommendation_engine_service_1 = require("./recommendation/recommendation-engine.service");
const planner_engine_service_1 = require("./planner/planner-engine.service");
const ai_request_log_service_1 = require("../common/telemetry/ai-request-log.service");
let AiModule = class AiModule {
};
exports.AiModule = AiModule;
exports.AiModule = AiModule = __decorate([
    (0, common_1.Module)({
        controllers: [ai_controller_1.AiController],
        providers: [
            ai_request_log_service_1.AiRequestLogService,
            context_engine_service_1.ContextEngineService,
            memory_engine_service_1.MemoryEngineService,
            prompt_builder_service_1.PromptBuilderService,
            stub_provider_1.StubModelProvider,
            gemini_provider_1.GeminiProvider,
            model_router_service_1.ModelRouterService,
            ai_pipeline_service_1.AiPipelineService,
            recommendation_engine_service_1.RecommendationEngineService,
            planner_engine_service_1.PlannerEngineService,
        ],
        exports: [ai_pipeline_service_1.AiPipelineService, context_engine_service_1.ContextEngineService, memory_engine_service_1.MemoryEngineService],
    })
], AiModule);
//# sourceMappingURL=ai.module.js.map