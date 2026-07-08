import { AiPipelineService } from '../pipeline/ai-pipeline.service';
export declare class PlannerEngineService {
    private readonly pipeline;
    constructor(pipeline: AiPipelineService);
    generateDailyPlan(userId: string, date?: string): Promise<import("../pipeline/ai-pipeline.service").AiGenerateResult<{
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
    }>>;
    generateWeeklyPlan(userId: string, weekOf?: string): Promise<import("../pipeline/ai-pipeline.service").AiGenerateResult<{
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
    }>>;
}
