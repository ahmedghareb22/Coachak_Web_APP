"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExercisesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../database/prisma.service");
const exercise_locale_util_1 = require("./exercise-locale.util");
let ExercisesService = class ExercisesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    localizeName(exercise, locale) {
        if (locale === 'ar' && exercise.nameAr)
            return exercise.nameAr;
        return exercise.name ?? '';
    }
    localizeField(en, ar, locale) {
        if (locale === 'ar' && ar)
            return ar;
        return en;
    }
    async getUserContext(userId) {
        return this.prisma.user.findUniqueOrThrow({
            where: { id: userId },
            select: {
                preferredLanguage: true,
                equipment: true,
                injuries: true,
            },
        });
    }
    equipmentWarning(exerciseEquipment, userEquipment) {
        if (exerciseEquipment.length === 0)
            return false;
        return !exerciseEquipment.some((item) => userEquipment.includes(item));
    }
    injuryWarning(muscleGroup, injuries) {
        if (!muscleGroup || injuries.length === 0)
            return false;
        const normalized = muscleGroup.toLowerCase();
        return injuries.some((injury) => normalized.includes(injury.toLowerCase()) ||
            injury.toLowerCase().includes(normalized));
    }
    async list(userId, filters) {
        const user = await this.getUserContext(userId);
        const locale = (0, exercise_locale_util_1.resolveExerciseLocale)(user.preferredLanguage);
        const where = {};
        if (filters.category)
            where.category = filters.category;
        if (filters.muscleGroup)
            where.muscleGroup = filters.muscleGroup;
        if (filters.difficulty)
            where.difficulty = filters.difficulty;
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
                equipmentWarning: this.equipmentWarning(exercise.equipment, user.equipment),
            })),
            page: filters.page,
            pageSize: filters.pageSize,
            total,
            totalPages: Math.ceil(total / filters.pageSize) || 0,
        };
    }
    async getById(userId, id) {
        const user = await this.getUserContext(userId);
        const locale = (0, exercise_locale_util_1.resolveExerciseLocale)(user.preferredLanguage);
        const exercise = await this.prisma.exercise.findUnique({ where: { id } });
        if (!exercise) {
            throw new common_1.NotFoundException('Exercise not found');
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
            instructions: this.localizeField(exercise.instructions, exercise.instructionsAr, locale),
            commonMistakes: this.localizeField(exercise.commonMistakes, exercise.commonMistakesAr, locale),
            equipment: exercise.equipment,
            mediaUrl: exercise.mediaUrl,
            isFavorite: Boolean(favorite),
            equipmentWarning: this.equipmentWarning(exercise.equipment, user.equipment),
            injuryWarning: this.injuryWarning(exercise.muscleGroup, user.injuries),
        };
    }
    async favorite(userId, exerciseId) {
        const exercise = await this.prisma.exercise.findUnique({
            where: { id: exerciseId },
        });
        if (!exercise)
            throw new common_1.NotFoundException('Exercise not found');
        await this.prisma.favoriteExercise.upsert({
            where: { userId_exerciseId: { userId, exerciseId } },
            create: { userId, exerciseId },
            update: {},
        });
        return { exerciseId, favorited: true };
    }
    async unfavorite(userId, exerciseId) {
        await this.prisma.favoriteExercise.deleteMany({
            where: { userId, exerciseId },
        });
        return { exerciseId, favorited: false };
    }
};
exports.ExercisesService = ExercisesService;
exports.ExercisesService = ExercisesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ExercisesService);
//# sourceMappingURL=exercises.service.js.map