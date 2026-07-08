import { Module } from '@nestjs/common';
import { AiController } from './ai.controller';
import { ContextEngineService } from './context/context-engine.service';
import { MemoryEngineService } from './memory/memory-engine.service';
import { PromptBuilderService } from './prompt/prompt-builder.service';
import { ModelRouterService } from './model-router/model-router.service';
import { StubModelProvider } from './model-router/providers/stub.provider';
import { GeminiProvider } from './model-router/providers/gemini.provider';
import { AiPipelineService } from './pipeline/ai-pipeline.service';
import { RecommendationEngineService } from './recommendation/recommendation-engine.service';
import { PlannerEngineService } from './planner/planner-engine.service';
import { AiRequestLogService } from '../common/telemetry/ai-request-log.service';

@Module({
  controllers: [AiController],
  providers: [
    AiRequestLogService,
    ContextEngineService,
    MemoryEngineService,
    PromptBuilderService,
    StubModelProvider,
    GeminiProvider,
    ModelRouterService,
    AiPipelineService,
    RecommendationEngineService,
    PlannerEngineService,
  ],
  exports: [AiPipelineService, ContextEngineService, MemoryEngineService],
})
export class AiModule {}
