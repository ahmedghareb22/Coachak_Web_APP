import type { FormAnalysisError, FormAnalysisSession } from '@prisma/client';
import { PrismaService } from '../database/prisma.service';
import type { CreateVisionSessionSchema, VisionSessionListQuerySchema } from './schemas/create-vision-session.schema';
import { type SupportedExerciseKey, type VisionSeverity } from './schemas/vision.constants';
import type { z } from 'zod';
type CreateVisionSessionDto = z.infer<typeof CreateVisionSessionSchema>;
type VisionSessionListQuery = z.infer<typeof VisionSessionListQuerySchema>;
type SessionWithErrors = FormAnalysisSession & {
    errors: FormAnalysisError[];
};
export declare function sortVisionTopErrors(errors: Pick<FormAnalysisError, 'errorCode' | 'severity' | 'occurrences'>[]): Pick<{
    id: string;
    errorCode: string | null;
    severity: string | null;
    occurrences: number;
    detectedAt: Date;
    sessionId: string;
}, "errorCode" | "severity" | "occurrences">[];
export declare function mapVisionSessionView(session: SessionWithErrors, options?: {
    includeTopErrors?: boolean;
}): {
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
        severity: VisionSeverity;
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
export declare class VisionService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    private resolveExerciseId;
    createSummary(userId: string, dto: CreateVisionSessionDto): Promise<{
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
                severity: VisionSeverity;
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
    listSummaries(userId: string, query: VisionSessionListQuery): Promise<{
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
                severity: VisionSeverity;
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
    }>;
    getSummary(userId: string, sessionId: string): Promise<{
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
            severity: VisionSeverity;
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
    }>;
}
export declare function isSupportedExerciseKey(value: string): value is SupportedExerciseKey;
export {};
