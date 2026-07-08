import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../database/prisma.service';
import { resolveExerciseLocale } from './exercise-locale.util';
import type { ExerciseFilters } from './schemas/exercise-filters.schema';

type ExerciseRow = {
  id: string;
  name: string | null;
  nameAr: string | null;
  category: string | null;
  muscleGroup: string | null;
  difficulty: string | null;
  instructions: string | null;
  instructionsAr: string | null;
  commonMistakes: string | null;
  commonMistakesAr: string | null;
  targetedMuscles: string[];
  equipment: string[];
  mediaUrl: string | null;
};

@Injectable()
export class ExercisesService {
  constructor(private readonly prisma: PrismaService) {}

  private localizeName(exercise: ExerciseRow, locale: 'ar' | 'en'): string {
    if (locale === 'ar' && exercise.nameAr) return exercise.nameAr;
    return exercise.name ?? '';
  }

  private localizeField(
    en: string | null,
    ar: string | null,
    locale: 'ar' | 'en',
  ): string | null {
    if (locale === 'ar' && ar) return ar;
    return en;
  }

  private async getUserContext(userId: string) {
    return this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: {
        preferredLanguage: true,
        equipment: true,
        injuries: true,
      },
    });
  }

  private equipmentWarning(
    exerciseEquipment: string[],
    userEquipment: string[],
  ): boolean {
    if (exerciseEquipment.length === 0) return false;
    return !exerciseEquipment.some((item) => userEquipment.includes(item));
  }

  private injuryWarning(
    muscleGroup: string | null,
    injuries: string[],
  ): boolean {
    if (!muscleGroup || injuries.length === 0) return false;
    const normalized = muscleGroup.toLowerCase();
    return injuries.some(
      (injury) =>
        normalized.includes(injury.toLowerCase()) ||
        injury.toLowerCase().includes(normalized),
    );
  }

  async list(userId: string, filters: ExerciseFilters) {
    const user = await this.getUserContext(userId);
    const locale = resolveExerciseLocale(user.preferredLanguage);
    const where: Prisma.ExerciseWhereInput = {};

    if (filters.category) where.category = filters.category;
    if (filters.muscleGroup) where.muscleGroup = filters.muscleGroup;
    if (filters.difficulty) where.difficulty = filters.difficulty;

    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { nameAr: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    if (filters.favoritesOnly) {
      where.favorites = { some: { userId } };
    }

    const skip = (filters.page - 1) * filters.pageSize;
    const [total, exercises, favoriteIds] = await Promise.all([
      this.prisma.exercise.count({ where }),
      this.prisma.exercise.findMany({
        where,
        skip,
        take: filters.pageSize,
        orderBy: { name: 'asc' },
      }),
      this.prisma.favoriteExercise.findMany({
        where: { userId },
        select: { exerciseId: true },
      }),
    ]);

    const favoriteSet = new Set(favoriteIds.map((f) => f.exerciseId));

    return {
      items: exercises.map((exercise) => ({
        id: exercise.id,
        name: this.localizeName(exercise, locale),
        category: exercise.category,
        muscleGroup: exercise.muscleGroup,
        difficulty: exercise.difficulty,
        isFavorite: favoriteSet.has(exercise.id),
        equipmentWarning: this.equipmentWarning(
          exercise.equipment,
          user.equipment,
        ),
      })),
      page: filters.page,
      pageSize: filters.pageSize,
      total,
      totalPages: Math.ceil(total / filters.pageSize) || 0,
    };
  }

  async getById(userId: string, id: string) {
    const user = await this.getUserContext(userId);
    const locale = resolveExerciseLocale(user.preferredLanguage);

    const exercise = await this.prisma.exercise.findUnique({ where: { id } });
    if (!exercise) {
      throw new NotFoundException('Exercise not found');
    }

    const favorite = await this.prisma.favoriteExercise.findUnique({
      where: { userId_exerciseId: { userId, exerciseId: id } },
    });

    return {
      id: exercise.id,
      name: this.localizeName(exercise, locale),
      category: exercise.category,
      muscleGroup: exercise.muscleGroup,
      targetedMuscles: exercise.targetedMuscles,
      difficulty: exercise.difficulty,
      instructions: this.localizeField(
        exercise.instructions,
        exercise.instructionsAr,
        locale,
      ),
      commonMistakes: this.localizeField(
        exercise.commonMistakes,
        exercise.commonMistakesAr,
        locale,
      ),
      equipment: exercise.equipment,
      mediaUrl: exercise.mediaUrl,
      isFavorite: Boolean(favorite),
      equipmentWarning: this.equipmentWarning(
        exercise.equipment,
        user.equipment,
      ),
      injuryWarning: this.injuryWarning(exercise.muscleGroup, user.injuries),
    };
  }

  async favorite(userId: string, exerciseId: string) {
    const exercise = await this.prisma.exercise.findUnique({
      where: { id: exerciseId },
    });
    if (!exercise) throw new NotFoundException('Exercise not found');

    await this.prisma.favoriteExercise.upsert({
      where: { userId_exerciseId: { userId, exerciseId } },
      create: { userId, exerciseId },
      update: {},
    });

    return { exerciseId, favorited: true };
  }

  async unfavorite(userId: string, exerciseId: string) {
    await this.prisma.favoriteExercise.deleteMany({
      where: { userId, exerciseId },
    });
    return { exerciseId, favorited: false };
  }
}
