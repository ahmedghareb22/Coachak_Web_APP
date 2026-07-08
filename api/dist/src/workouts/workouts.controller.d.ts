import { type AuthenticatedUser } from '../auth/decorators/current-user.decorator';
import { WorkoutsService } from './workouts.service';
export declare class WorkoutsController {
    private readonly workoutsService;
    constructor(workoutsService: WorkoutsService);
    getActive(user: AuthenticatedUser): Promise<{
        success: boolean;
        data: {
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
        };
    }>;
    create(user: AuthenticatedUser, body: unknown): Promise<{
        success: boolean;
        data: {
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
    listHistory(user: AuthenticatedUser, query: unknown): Promise<{
        success: boolean;
        data: {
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
        };
    }>;
    getById(user: AuthenticatedUser, id: string): Promise<{
        success: boolean;
        data: {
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
    logSet(user: AuthenticatedUser, id: string, body: unknown): Promise<{
        success: boolean;
        data: {
            set: {
                id: string;
                exerciseId: string;
                reps: number;
                weight: number;
                setOrder: number;
            };
            newPersonalRecords: import("./personal-records.service").NewPersonalRecord[];
        };
    }>;
    updateExercises(user: AuthenticatedUser, id: string, body: unknown): Promise<{
        success: boolean;
        data: {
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
    complete(user: AuthenticatedUser, id: string, body: unknown): Promise<{
        success: boolean;
        data: {
            id: string;
            durationMinutes: number;
            exerciseCount: number;
            setCount: number;
            totalVolume: number;
            caloriesBurned: number;
            personalRecordsAchieved: number;
        };
    }>;
    abandon(user: AuthenticatedUser, id: string): Promise<{
        success: boolean;
        data: {
            id: string;
            status: "abandoned";
        };
    }>;
}
