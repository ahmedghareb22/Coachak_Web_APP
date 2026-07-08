import { PrismaService } from '../database/prisma.service';
import type { CreateTemplateSchema, UpdateTemplateSchema, UpsertScheduleSchema } from './schemas/template.schemas';
import type { z } from 'zod';
type CreateTemplateDto = z.infer<typeof CreateTemplateSchema>;
type UpdateTemplateDto = z.infer<typeof UpdateTemplateSchema>;
type UpsertScheduleDto = z.infer<typeof UpsertScheduleSchema>;
export declare class WorkoutTemplatesService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    list(userId: string): Promise<{
        items: {
            id: string;
            name: string;
            exerciseCount: number;
            updatedAt: string;
        }[];
    }>;
    getById(userId: string, id: string): Promise<{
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
    }>;
    create(userId: string, dto: CreateTemplateDto): Promise<{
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
    }>;
    update(userId: string, id: string, dto: UpdateTemplateDto): Promise<{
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
    }>;
    duplicate(userId: string, id: string): Promise<{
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
    }>;
    delete(userId: string, id: string): Promise<{
        deleted: boolean;
    }>;
    getSchedule(userId: string): Promise<{
        workoutDays: string[];
        entries: {
            weekday: "sun" | "tue" | "thu" | "mon" | "wed" | "fri" | "sat";
            templateId: string | null;
            templateName: string | null;
            isWorkoutDay: boolean;
        }[];
    }>;
    upsertScheduleEntry(userId: string, weekday: string, dto: UpsertScheduleDto): Promise<{
        weekday: string;
        templateId: string | null;
        templateName: string | null;
    }>;
}
export {};
