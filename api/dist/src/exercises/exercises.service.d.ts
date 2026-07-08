import { PrismaService } from '../database/prisma.service';
import type { ExerciseFilters } from './schemas/exercise-filters.schema';
export declare class ExercisesService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    private localizeName;
    private localizeField;
    private getUserContext;
    private equipmentWarning;
    private injuryWarning;
    list(userId: string, filters: ExerciseFilters): Promise<{
        items: {
            id: string;
            name: string;
            category: string | null;
            muscleGroup: string | null;
            difficulty: string | null;
            isFavorite: boolean;
            equipmentWarning: boolean;
        }[];
        page: number;
        pageSize: number;
        total: number;
        totalPages: number;
    }>;
    getById(userId: string, id: string): Promise<{
        id: string;
        name: string;
        category: string | null;
        muscleGroup: string | null;
        targetedMuscles: string[];
        difficulty: string | null;
        instructions: string | null;
        commonMistakes: string | null;
        equipment: string[];
        mediaUrl: string | null;
        isFavorite: boolean;
        equipmentWarning: boolean;
        injuryWarning: boolean;
    }>;
    favorite(userId: string, exerciseId: string): Promise<{
        exerciseId: string;
        favorited: boolean;
    }>;
    unfavorite(userId: string, exerciseId: string): Promise<{
        exerciseId: string;
        favorited: boolean;
    }>;
}
