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
exports.RecommendationEngineService = void 0;
const common_1 = require("@nestjs/common");
const ai_pipeline_service_1 = require("../pipeline/ai-pipeline.service");
const recommendation_schema_1 = require("../schemas/recommendation.schema");
let RecommendationEngineService = class RecommendationEngineService {
    pipeline;
    constructor(pipeline) {
        this.pipeline = pipeline;
    }
    async generate(userId, type, situation) {
        return this.pipeline.generate({
            userId,
            requestType: `recommendation.${type}`,
            situation,
            schema: recommendation_schema_1.RecommendationSchema,
        });
    }
};
exports.RecommendationEngineService = RecommendationEngineService;
exports.RecommendationEngineService = RecommendationEngineService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [ai_pipeline_service_1.AiPipelineService])
], RecommendationEngineService);
//# sourceMappingURL=recommendation-engine.service.js.map