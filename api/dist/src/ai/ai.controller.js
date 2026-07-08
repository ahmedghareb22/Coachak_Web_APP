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
exports.AiController = void 0;
const common_1 = require("@nestjs/common");
const class_validator_1 = require("class-validator");
const current_user_decorator_1 = require("../auth/decorators/current-user.decorator");
const ai_pipeline_service_1 = require("./pipeline/ai-pipeline.service");
const memory_engine_service_1 = require("./memory/memory-engine.service");
const recommendation_engine_service_1 = require("./recommendation/recommendation-engine.service");
const planner_engine_service_1 = require("./planner/planner-engine.service");
const diagnostic_schema_1 = require("./schemas/diagnostic.schema");
const context_schema_1 = require("./schemas/context.schema");
class RecommendationDto {
    type;
    situation;
}
__decorate([
    (0, class_validator_1.IsIn)(context_schema_1.RecommendationTypeSchema.options),
    __metadata("design:type", Object)
], RecommendationDto.prototype, "type", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RecommendationDto.prototype, "situation", void 0);
class StoreMemoryDto {
    summary;
}
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], StoreMemoryDto.prototype, "summary", void 0);
let AiController = class AiController {
    pipeline;
    memoryEngine;
    recommendationEngine;
    plannerEngine;
    constructor(pipeline, memoryEngine, recommendationEngine, plannerEngine) {
        this.pipeline = pipeline;
        this.memoryEngine = memoryEngine;
        this.recommendationEngine = recommendationEngine;
        this.plannerEngine = plannerEngine;
    }
    async diagnostic(user) {
        const result = await this.pipeline.generate({
            userId: user.id,
            requestType: 'diagnostic.ping',
            schema: diagnostic_schema_1.DiagnosticSchema,
        });
        return { success: true, data: result };
    }
    async recommendations(user, body) {
        const result = await this.recommendationEngine.generate(user.id, body.type, body.situation);
        return { success: true, data: result };
    }
    async dailyPlan(user, date) {
        const result = await this.plannerEngine.generateDailyPlan(user.id, date);
        return { success: true, data: result };
    }
    async weeklyPlan(user, weekOf) {
        const result = await this.plannerEngine.generateWeeklyPlan(user.id, weekOf);
        return { success: true, data: result };
    }
    async storeMemory(user, body) {
        await this.memoryEngine.storeMemory(user.id, body.summary);
        return { success: true, data: { stored: true } };
    }
    async getMemory(user, situation) {
        const items = await this.memoryEngine.retrieveRelevant(user.id, situation);
        return { success: true, data: items };
    }
    async deleteMemory(user) {
        const deletedCount = await this.memoryEngine.deleteAllForUser(user.id);
        return { success: true, data: { deletedCount } };
    }
};
exports.AiController = AiController;
__decorate([
    (0, common_1.Post)('diagnostic'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AiController.prototype, "diagnostic", null);
__decorate([
    (0, common_1.Post)('recommendations'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, RecommendationDto]),
    __metadata("design:returntype", Promise)
], AiController.prototype, "recommendations", null);
__decorate([
    (0, common_1.Get)('daily-plan'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('date')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], AiController.prototype, "dailyPlan", null);
__decorate([
    (0, common_1.Get)('weekly-plan'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('weekOf')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], AiController.prototype, "weeklyPlan", null);
__decorate([
    (0, common_1.Post)('memory'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, StoreMemoryDto]),
    __metadata("design:returntype", Promise)
], AiController.prototype, "storeMemory", null);
__decorate([
    (0, common_1.Get)('memory'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('situation')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], AiController.prototype, "getMemory", null);
__decorate([
    (0, common_1.Delete)('memory'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AiController.prototype, "deleteMemory", null);
exports.AiController = AiController = __decorate([
    (0, common_1.Controller)('ai'),
    __metadata("design:paramtypes", [ai_pipeline_service_1.AiPipelineService,
        memory_engine_service_1.MemoryEngineService,
        recommendation_engine_service_1.RecommendationEngineService,
        planner_engine_service_1.PlannerEngineService])
], AiController);
//# sourceMappingURL=ai.controller.js.map