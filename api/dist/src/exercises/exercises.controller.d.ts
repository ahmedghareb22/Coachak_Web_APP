import { type AuthenticatedUser } from '../auth/decorators/current-user.decorator';
import { ExercisesService } from './exercises.service';
export declare class ExercisesController {
    private readonly exercisesService;
    constructor(exercisesService: ExercisesService);
    list(user: AuthenticatedUser, query: unknown): Promise<{
        success: boolean;
        data: {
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
        };
    }>;
    getById(user: AuthenticatedUser, id: string): Promise<{
        success: boolean;
        data: {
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
        };
    }>;
    favorite(user: AuthenticatedUser, id: string): Promise<{
        success: boolean;
        data: {
            exerciseId: string;
            favorited: boolean;
        };
    }>;
    unfavorite(user: AuthenticatedUser, id: string): Promise<{
        success: boolean;
        data: {
            exerciseId: string;
            favorited: boolean;
        };
    }>;
}
