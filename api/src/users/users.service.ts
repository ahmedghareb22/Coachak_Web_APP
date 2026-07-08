import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../database/prisma.service';
import { MemoryEngineService } from '../ai/memory/memory-engine.service';
import { SessionService } from '../auth/session.service';
import type {
  UpdateOnboardingDto,
  UpdateProfileDto,
} from './schemas/user.schema';

const REQUIRED_ONBOARDING_FIELDS = [
  'goal',
  'experienceLevel',
  'workoutDays',
] as const;

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly sessionService: SessionService,
    private readonly memoryEngine: MemoryEngineService,
  ) {}

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
    });
    return this.toProfileView(user);
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const data: Prisma.UserUpdateInput = { ...dto };
    if (dto.weightKg !== undefined) {
      data.weightKg = dto.weightKg;
    }

    const user = await this.prisma.user.update({
      where: { id: userId },
      data,
    });

    return this.toProfileView(user);
  }

  async getOnboarding(userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
    });
    const missing = REQUIRED_ONBOARDING_FIELDS.filter((field) => {
      if (field === 'workoutDays') {
        return !user.workoutDays || user.workoutDays.length === 0;
      }
      const value = user[field as keyof typeof user];
      return value === null || value === undefined || value === '';
    });

    return {
      goal: user.goal,
      experienceLevel: user.experienceLevel,
      equipment: user.equipment,
      workoutDays: user.workoutDays,
      dietaryPreferences: user.dietaryPreferences,
      allergies: user.allergies,
      injuries: user.injuries,
      completed: Boolean(user.onboardingCompletedAt),
      missing,
    };
  }

  async updateOnboarding(userId: string, dto: UpdateOnboardingDto) {
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(dto.goal !== undefined ? { goal: dto.goal } : {}),
        ...(dto.experienceLevel !== undefined
          ? { experienceLevel: dto.experienceLevel }
          : {}),
        ...(dto.equipment !== undefined ? { equipment: dto.equipment } : {}),
        ...(dto.workoutDays !== undefined
          ? { workoutDays: dto.workoutDays }
          : {}),
        ...(dto.dietaryPreferences !== undefined
          ? { dietaryPreferences: dto.dietaryPreferences }
          : {}),
        ...(dto.allergies !== undefined ? { allergies: dto.allergies } : {}),
        ...(dto.injuries !== undefined ? { injuries: dto.injuries } : {}),
      },
    });

    const hasGoal = Boolean(user.goal);
    const hasExperience = Boolean(user.experienceLevel);
    const hasWorkoutDays = user.workoutDays.length > 0;

    if (
      hasGoal &&
      hasExperience &&
      hasWorkoutDays &&
      !user.onboardingCompletedAt
    ) {
      await this.prisma.user.update({
        where: { id: userId },
        data: { onboardingCompletedAt: new Date() },
      });
    }

    return this.getOnboarding(userId);
  }

  async deleteAccount(userId: string): Promise<void> {
    await this.sessionService.revokeAllSessions(userId);
    await this.memoryEngine.deleteAllForUser(userId);
    await this.prisma.user.delete({ where: { id: userId } });
  }

  private toProfileView(user: {
    id: string;
    email: string | null;
    fullName: string | null;
    age: number | null;
    gender: string | null;
    heightCm: number | null;
    weightKg: Prisma.Decimal | null;
    goal: string | null;
    activityLevel: string | null;
    fitnessLevel: string | null;
    preferredLanguage: string | null;
    role: string;
    emailVerified: boolean;
    onboardingCompletedAt: Date | null;
  }) {
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      age: user.age,
      gender: user.gender,
      heightCm: user.heightCm,
      weightKg: user.weightKg ? Number(user.weightKg) : null,
      goal: user.goal,
      activityLevel: user.activityLevel,
      fitnessLevel: user.fitnessLevel,
      preferredLanguage: user.preferredLanguage,
      role: user.role,
      emailVerified: user.emailVerified,
      onboardingCompleted: Boolean(user.onboardingCompletedAt),
    };
  }
}
