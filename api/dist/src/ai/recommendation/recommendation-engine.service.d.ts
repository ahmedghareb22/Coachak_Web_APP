import { AiPipelineService } from '../pipeline/ai-pipeline.service';
import { RecommendationType } from '../schemas/context.schema';
export declare class RecommendationEngineService {
    private readonly pipeline;
    constructor(pipeline: AiPipelineService);
    generate(userId: string, type: RecommendationType, situation?: string): Promise<import("../pipeline/ai-pipeline.service").AiGenerateResult<{
        type: "workout" | "sleep" | "hydration" | "nutrition" | "recovery";
        recommendation: string;
        reason: string;
        suggestedAction: string;
        confidence?: number | undefined;
    }>>;
}
