import { PrismaService } from '../database/prisma.service';
import { PersonalRecordsService } from './personal-records.service';
import type { CompleteWorkoutSchema, CreateWorkoutSchema, LogSetSchema, UpdateSessionExercisesSchema, WorkoutHistoryQuerySchema } from './schemas/workout.schemas';
import type { z } from 'zod';
type CreateWorkoutDto = z.infer<typeof CreateWorkoutSchema>;
type LogSetDto = z.infer<typeof LogSetSchema>;
type UpdateExercisesDto = z.infer<typeof UpdateSessionExercisesSchema>;
type CompleteWorkoutDto = z.infer<typeof CompleteWorkoutSchema>;
type HistoryQuery = z.infer<typeof WorkoutHistoryQuerySchema>;
export declare class WorkoutsService {
    private readonly prisma;
    private readonly personalRecords;
    constructor(prisma: PrismaService, personalRecords: PersonalRecordsService);
    private abandonStale;
    getActive(userId: string): Promise<{
        workout: null;
    } | {
        workout: {
            id: string;
            workoutName: string | null;
            status: import("@prisma/client").$Enums.WorkoutStatus;
            startedAt: string;
            completedAt: string | null;
            durationMinutes: number | null;
            totalVolume: number;
            exercises: {
                exerciseId: string;
                name: string;
                exerciseAvailable: boolean;
                sets: {
                    id: string;
                    reps: number;
                    weight: number;
                    setOrder: number;
                }[];
                plannedDefaults: {
                    sets: number | undefined;
                    reps: number | undefined;
                    weight: number | undefined;
                } | undefined;
            }[];
        };
    }>;
    create(userId: string, dto: CreateWorkoutDto): Promise<{
        id: string;
        workoutName: string | null;
        status: import("@prisma/client").$Enums.WorkoutStatus;
        startedAt: string;
        completedAt: string | null;
        durationMinutes: number | null;
        totalVolume: number;
        exercises: {
            exerciseId: string;
            name: string;
            exerciseAvailable: boolean;
            sets: {
                id: string;
                reps: number;
                weight: number;
                setOrder: number;
            }[];
            plannedDefaults: {
                sets: number | undefined;
                reps: number | undefined;
                weight: number | undefined;
            } | undefined;
        }[];
    }>;
    getById(userId: string, workoutId: string): Promise<{
        id: string;
        workoutName: string | null;
        status: import("@prisma/client").$Enums.WorkoutStatus;
        startedAt: string;
        completedAt: string | null;
        durationMinutes: number | null;
        totalVolume: number;
        exercises: {
            exerciseId: string;
            name: string;
            exerciseAvailable: boolean;
            sets: {
                id: string;
                reps: number;
                weight: number;
                setOrder: number;
            }[];
            plannedDefaults: {
                sets: number | undefined;
                reps: number | undefined;
                weight: number | undefined;
            } | undefined;
        }[];
    }>;
    logSet(userId: string, workoutId: string, dto: LogSetDto): Promise<{
        set: {
            id: string;
            exerciseId: string;
            reps: number;
            weight: number;
            setOrder: number;
        };
        newPersonalRecords: import("./personal-records.service").NewPersonalRecord[];
    }>;
    updateExercises(userId: string, workoutId: string, dto: UpdateExercisesDto): Promise<{
        id: string;
        workoutName: string | null;
        status: import("@prisma/client").$Enums.WorkoutStatus;
        startedAt: string;
        completedAt: string | null;
        durationMinutes: number | null;
        totalVolume: number;
        exercises: {
            exerciseId: string;
            name: string;
            exerciseAvailable: boolean;
            sets: {
                id: string;
                reps: number;
                weight: number;
                setOrder: number;
            }[];
            plannedDefaults: {
                sets: number | undefined;
                reps: number | undefined;
                weight: number | undefined;
            } | undefined;
        }[];
    }>;
    complete(userId: string, workoutId: string, dto: CompleteWorkoutDto): Promise<{
        id: string;
        durationMinutes: number;
        exerciseCount: number;
        setCount: number;
        totalVolume: number;
        caloriesBurned: number;
        personalRecordsAchieved: number;
    }>;
    abandon(userId: string, workoutId: string): Promise<{
        id: string;
        status: "abandoned";
    }>;
    listHistory(userId: string, query: HistoryQuery): Promise<{
        items: {
            id: string;
            workoutName: string | null;
            completedAt: string;
            durationMinutes: number;
            setCount: number;
            totalVolume: number;
            exerciseCount: number;
        }[];
        page: number;
        pageSize: number;
        total: number;
        totalPages: number;
    }>;
    private requireInProgress;
    private estimateCalories;
    private buildSessionView;
}
export {};
