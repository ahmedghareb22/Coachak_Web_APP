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
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlannerEngineService = void 0;
const common_1 = require("@nestjs/common");
const ai_pipeline_service_1 = require("../pipeline/ai-pipeline.service");
const plan_schema_1 = require("../schemas/plan.schema");
let PlannerEngineService = class PlannerEngineService {
    pipeline;
    constructor(pipeline) {
        this.pipeline = pipeline;
    }
    async generateDailyPlan(userId, date) {
        return this.pipeline.generate({
            userId,
            requestType: 'plan.daily',
            params: { date },
            schema: plan_schema_1.DailyPlanSchema,
        });
    }
    async generateWeeklyPlan(userId, weekOf) {
        return this.pipeline.generate({
            userId,
            requestType: 'plan.weekly',
            params: { weekOf },
            schema: plan_schema_1.WeeklyPlanSchema,
        });
    }
};
exports.PlannerEngineService = PlannerEngineService;
exports.PlannerEngineService = PlannerEngineService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [ai_pipeline_service_1.AiPipelineService])
], PlannerEngineService);
//# sourceMappingURL=planner-engine.service.js.map