import { type AuthenticatedUser } from '../auth/decorators/current-user.decorator';
import { UsersService } from './users.service';
import { type UpdateOnboardingDto, type UpdateProfileDto } from './schemas/user.schema';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    getProfile(user: AuthenticatedUser): Promise<{
        success: boolean;
        data: {
            id: string;
            email: string | null;
            fullName: string | null;
            age: number | null;
            gender: string | null;
            heightCm: number | null;
            weightKg: number | null;
            goal: string | null;
            activityLevel: string | null;
            fitnessLevel: string | null;
            preferredLanguage: string | null;
            role: string;
            emailVerified: boolean;
            onboardingCompleted: boolean;
        };
    }>;
    updateProfile(user: AuthenticatedUser, dto: UpdateProfileDto): Promise<{
        success: boolean;
        data: {
            id: string;
            email: string | null;
            fullName: string | null;
            age: number | null;
            gender: string | null;
            heightCm: number | null;
            weightKg: number | null;
            goal: string | null;
            activityLevel: string | null;
            fitnessLevel: string | null;
            preferredLanguage: string | null;
            role: string;
            emailVerified: boolean;
            onboardingCompleted: boolean;
        };
    }>;
    getOnboarding(user: AuthenticatedUser): Promise<{
        success: boolean;
        data: {
            goal: string | null;
            experienceLevel: string | null;
            equipment: string[];
            workoutDays: string[];
            dietaryPreferences: string[];
            allergies: string[];
            injuries: string[];
            completed: boolean;
            missing: ("goal" | "experienceLevel" | "workoutDays")[];
        };
    }>;
    updateOnboarding(user: AuthenticatedUser, dto: UpdateOnboardingDto): Promise<{
        success: boolean;
        data: {
            goal: string | null;
            experienceLevel: string | null;
            equipment: string[];
            workoutDays: string[];
            dietaryPreferences: string[];
            allergies: string[];
            injuries: string[];
            completed: boolean;
            missing: ("goal" | "experienceLevel" | "workoutDays")[];
        };
    }>;
    deleteAccount(user: AuthenticatedUser): Promise<{
        success: boolean;
        data: {
            deleted: boolean;
        };
    }>;
}
