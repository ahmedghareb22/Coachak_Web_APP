import { PrismaService } from '../database/prisma.service';
export type NewPersonalRecord = {
    metric: 'max_weight' | 'max_reps' | 'max_set_volume';
    value: number;
    previousValue: number | null;
};
export declare class PersonalRecordsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    evaluateOnSetSave(userId: string, exerciseId: string, reps: number, weight: number, sourceWorkoutId: string, sourceSetId: string): Promise<NewPersonalRecord[]>;
    list(userId: string, exerciseId?: string): Promise<{
        items: {
            exerciseId: string;
            exerciseName: string;
            records: Array<{
                metric: string;
                value: number;
                unit: string;
                achievedAt: string;
            }>;
        }[];
    }>;
    private metricUnit;
}
