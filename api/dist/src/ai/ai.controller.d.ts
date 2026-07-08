import { type AuthenticatedUser } from '../auth/decorators/current-user.decorator';
import { AiPipelineService } from './pipeline/ai-pipeline.service';
import { MemoryEngineService } from './memory/memory-engine.service';
import { RecommendationEngineService } from './recommendation/recommendation-engine.service';
import { PlannerEngineService } from './planner/planner-engine.service';
import { RecommendationTypeSchema } from './schemas/context.schema';
declare class RecommendationDto {
    type: (typeof RecommendationTypeSchema.options)[number];
    situation?: string;
}
declare class StoreMemoryDto {
    summary: string;
}
export declare class AiController {
    private readonly pipeline;
    private readonly memoryEngine;
    private readonly recommendationEngine;
    private readonly plannerEngine;
    constructor(pipeline: AiPipelineService, memoryEngine: MemoryEngineService, recommendationEngine: RecommendationEngineService, plannerEngine: PlannerEngineService);
    diagnostic(user: AuthenticatedUser): Promise<{
        success: boolean;
        data: import("./pipeline/ai-pipeline.service").AiGenerateResult<{
            echo: string;
            receivedAt: string;
        }>;
    }>;
    recommendations(user: AuthenticatedUser, body: RecommendationDto): Promise<{
        success: boolean;
        data: import("./pipeline/ai-pipeline.service").AiGenerateResult<{
            type: "workout" | "sleep" | "hydration" | "nutrition" | "recovery";
            recommendation: string;
            reason: string;
            suggestedAction: string;
            confidence?: number | undefined;
        }>;
    }>;
    dailyPlan(user: AuthenticatedUser, date?: string): Promise<{
        success: boolean;
        data: import("./pipeline/ai-pipeline.service").AiGenerateResult<{
            date: string;
            workout: {
                title: string;
                focus: string;
                items: string[];
            } | null;
            meals: {
                mealType: "breakfast" | "lunch" | "dinner" | "snack";
                description: string;
                calories: number;
                protein: number;
            }[];
            hydration: {
                targetMl: number;
            };
            recovery: {
                sleepTarget: string;
                notes: string;
            };
            tasks: string[];
        }>;
    }>;
    weeklyPlan(user: AuthenticatedUser, weekOf?: string): Promise<{
        success: boolean;
        data: import("./pipeline/ai-pipeline.service").AiGenerateResult<{
            weekOf: string;
            focus: string;
            days: {
                date: string;
                workout: {
                    title: string;
                    focus: string;
                    items: string[];
                } | null;
                meals: {
                    mealType: "breakfast" | "lunch" | "dinner" | "snack";
                    description: string;
                    calories: number;
                    protein: number;
                }[];
                hydration: {
                    targetMl: number;
                };
                recovery: {
                    sleepTarget: string;
                    notes: string;
                };
                tasks: string[];
            }[];
        }>;
    }>;
    storeMemory(user: AuthenticatedUser, body: StoreMemoryDto): Promise<{
        success: boolean;
        data: {
            stored: boolean;
        };
    }>;
    getMemory(user: AuthenticatedUser, situation: string): Promise<{
        success: boolean;
        data: {
            id: string;
            summary: string;
            relevanceScore: number;
            createdAt: string;
        }[];
    }>;
    deleteMemory(user: AuthenticatedUser): Promise<{
        success: boolean;
        data: {
            deletedCount: number;
        };
    }>;
}
export {};
