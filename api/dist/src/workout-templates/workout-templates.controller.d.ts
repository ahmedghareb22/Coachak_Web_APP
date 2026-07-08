import { type AuthenticatedUser } from '../auth/decorators/current-user.decorator';
import { WorkoutTemplatesService } from './workout-templates.service';
export declare class WorkoutTemplatesController {
    private readonly templatesService;
    constructor(templatesService: WorkoutTemplatesService);
    list(user: AuthenticatedUser): Promise<{
        success: boolean;
        data: {
            items: {
                id: string;
                name: string;
                exerciseCount: number;
                updatedAt: string;
            }[];
        };
    }>;
    create(user: AuthenticatedUser, body: unknown): Promise<{
        success: boolean;
        data: {
            id: string;
            name: string;
            items: {
                id: string;
                exerciseId: string;
                exerciseName: string;
                sortOrder: number;
                defaultSets: number | null;
                defaultReps: number | null;
                defaultWeight: number | null;
                exerciseAvailable: boolean;
            }[];
        };
    }>;
    getById(user: AuthenticatedUser, id: string): Promise<{
        success: boolean;
        data: {
            id: string;
            name: string;
            items: {
                id: string;
                exerciseId: string;
                exerciseName: string;
                sortOrder: number;
                defaultSets: number | null;
                defaultReps: number | null;
                defaultWeight: number | null;
                exerciseAvailable: boolean;
            }[];
        };
    }>;
    update(user: AuthenticatedUser, id: string, body: unknown): Promise<{
        success: boolean;
        data: {
            id: string;
            name: string;
            items: {
                id: string;
                exerciseId: string;
                exerciseName: string;
                sortOrder: number;
                defaultSets: number | null;
                defaultReps: number | null;
                defaultWeight: number | null;
                exerciseAvailable: boolean;
            }[];
        };
    }>;
    duplicate(user: AuthenticatedUser, id: string): Promise<{
        success: boolean;
        data: {
            id: string;
            name: string;
            items: {
                id: string;
                exerciseId: string;
                exerciseName: string;
                sortOrder: number;
                defaultSets: number | null;
                defaultReps: number | null;
                defaultWeight: number | null;
                exerciseAvailable: boolean;
            }[];
        };
    }>;
    delete(user: AuthenticatedUser, id: string): Promise<{
        success: boolean;
        data: {
            deleted: boolean;
        };
    }>;
    getSchedule(user: AuthenticatedUser): Promise<{
        success: boolean;
        data: {
            workoutDays: string[];
            entries: {
                weekday: "sun" | "tue" | "thu" | "mon" | "wed" | "fri" | "sat";
                templateId: string | null;
                templateName: string | null;
                isWorkoutDay: boolean;
            }[];
        };
    }>;
    upsertSchedule(user: AuthenticatedUser, weekday: string, body: unknown): Promise<{
        success: boolean;
        data: {
            weekday: string;
            templateId: string | null;
            templateName: string | null;
        };
    }>;
}
