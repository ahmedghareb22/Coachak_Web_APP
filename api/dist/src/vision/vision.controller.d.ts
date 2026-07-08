import { type AuthenticatedUser } from '../auth/decorators/current-user.decorator';
import { VisionService } from './vision.service';
export declare class VisionController {
    private readonly visionService;
    constructor(visionService: VisionService);
    create(user: AuthenticatedUser, body: unknown): Promise<{
        success: boolean;
        data: {
            session: {
                id: string;
                exerciseKey: "squat" | "biceps_curl" | "push_up" | "deadlift" | "lunge" | "plank" | "jumping_jacks";
                exerciseId: string | null;
                trackingMode: "reps" | "hold";
                repCount: number | null;
                holdSeconds: number | null;
                score: number | null;
                durationSeconds: number;
                aborted: boolean;
                lowConfidence: boolean;
                createdAt: string;
            } | {
                topErrors: {
                    code: string;
                    severity: import("./schemas/vision.constants").VisionSeverity;
                    occurrences: number;
                }[];
                id: string;
                exerciseKey: "squat" | "biceps_curl" | "push_up" | "deadlift" | "lunge" | "plank" | "jumping_jacks";
                exerciseId: string | null;
                trackingMode: "reps" | "hold";
                repCount: number | null;
                holdSeconds: number | null;
                score: number | null;
                durationSeconds: number;
                aborted: boolean;
                lowConfidence: boolean;
                createdAt: string;
            };
        };
    }>;
    list(user: AuthenticatedUser, query: unknown): Promise<{
        success: boolean;
        data: {
            items: ({
                id: string;
                exerciseKey: "squat" | "biceps_curl" | "push_up" | "deadlift" | "lunge" | "plank" | "jumping_jacks";
                exerciseId: string | null;
                trackingMode: "reps" | "hold";
                repCount: number | null;
                holdSeconds: number | null;
                score: number | null;
                durationSeconds: number;
                aborted: boolean;
                lowConfidence: boolean;
                createdAt: string;
            } | {
                topErrors: {
                    code: string;
                    severity: import("./schemas/vision.constants").VisionSeverity;
                    occurrences: number;
                }[];
                id: string;
                exerciseKey: "squat" | "biceps_curl" | "push_up" | "deadlift" | "lunge" | "plank" | "jumping_jacks";
                exerciseId: string | null;
                trackingMode: "reps" | "hold";
                repCount: number | null;
                holdSeconds: number | null;
                score: number | null;
                durationSeconds: number;
                aborted: boolean;
                lowConfidence: boolean;
                createdAt: string;
            })[];
            page: number;
            pageSize: number;
            total: number;
        };
    }>;
    getById(user: AuthenticatedUser, id: string): Promise<{
        success: boolean;
        data: {
            id: string;
            exerciseKey: "squat" | "biceps_curl" | "push_up" | "deadlift" | "lunge" | "plank" | "jumping_jacks";
            exerciseId: string | null;
            trackingMode: "reps" | "hold";
            repCount: number | null;
            holdSeconds: number | null;
            score: number | null;
            durationSeconds: number;
            aborted: boolean;
            lowConfidence: boolean;
            createdAt: string;
        } | {
            topErrors: {
                code: string;
                severity: import("./schemas/vision.constants").VisionSeverity;
                occurrences: number;
            }[];
            id: string;
            exerciseKey: "squat" | "biceps_curl" | "push_up" | "deadlift" | "lunge" | "plank" | "jumping_jacks";
            exerciseId: string | null;
            trackingMode: "reps" | "hold";
            repCount: number | null;
            holdSeconds: number | null;
            score: number | null;
            durationSeconds: number;
            aborted: boolean;
            lowConfidence: boolean;
            createdAt: string;
        };
    }>;
}
