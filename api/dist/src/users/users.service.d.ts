import { PrismaService } from '../database/prisma.service';
import { MemoryEngineService } from '../ai/memory/memory-engine.service';
import { SessionService } from '../auth/session.service';
import type { UpdateOnboardingDto, UpdateProfileDto } from './schemas/user.schema';
export declare class UsersService {
    private readonly prisma;
    private readonly sessionService;
    private readonly memoryEngine;
    constructor(prisma: PrismaService, sessionService: SessionService, memoryEngine: MemoryEngineService);
    getProfile(userId: string): Promise<{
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
    }>;
    updateProfile(userId: string, dto: UpdateProfileDto): Promise<{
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
    }>;
    getOnboarding(userId: string): Promise<{
        goal: string | null;
        experienceLevel: string | null;
        equipment: string[];
        workoutDays: string[];
        dietaryPreferences: string[];
        allergies: string[];
        injuries: string[];
        completed: boolean;
        missing: ("goal" | "experienceLevel" | "workoutDays")[];
    }>;
    updateOnboarding(userId: string, dto: UpdateOnboardingDto): Promise<{
        goal: string | null;
        experienceLevel: string | null;
        equipment: string[];
        workoutDays: string[];
        dietaryPreferences: string[];
        allergies: string[];
        injuries: string[];
        completed: boolean;
        missing: ("goal" | "experienceLevel" | "workoutDays")[];
    }>;
    deleteAccount(userId: string): Promise<void>;
    private toProfileView;
}
