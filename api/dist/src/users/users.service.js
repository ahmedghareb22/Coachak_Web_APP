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
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../database/prisma.service");
const memory_engine_service_1 = require("../ai/memory/memory-engine.service");
const session_service_1 = require("../auth/session.service");
const REQUIRED_ONBOARDING_FIELDS = [
    'goal',
    'experienceLevel',
    'workoutDays',
];
let UsersService = class UsersService {
    prisma;
    sessionService;
    memoryEngine;
    constructor(prisma, sessionService, memoryEngine) {
        this.prisma = prisma;
        this.sessionService = sessionService;
        this.memoryEngine = memoryEngine;
    }
    async getProfile(userId) {
        const user = await this.prisma.user.findUniqueOrThrow({
            where: { id: userId },
        });
        return this.toProfileView(user);
    }
    async updateProfile(userId, dto) {
        const data = { ...dto };
        if (dto.weightKg !== undefined) {
            data.weightKg = dto.weightKg;
        }
        const user = await this.prisma.user.update({
            where: { id: userId },
            data,
        });
        return this.toProfileView(user);
    }
    async getOnboarding(userId) {
        const user = await this.prisma.user.findUniqueOrThrow({
            where: { id: userId },
        });
        const missing = REQUIRED_ONBOARDING_FIELDS.filter((field) => {
            if (field === 'workoutDays') {
                return !user.workoutDays || user.workoutDays.length === 0;
            }
            const value = user[field];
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
    async updateOnboarding(userId, dto) {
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
        if (hasGoal &&
            hasExperience &&
            hasWorkoutDays &&
            !user.onboardingCompletedAt) {
            await this.prisma.user.update({
                where: { id: userId },
                data: { onboardingCompletedAt: new Date() },
            });
        }
        return this.getOnboarding(userId);
    }
    async deleteAccount(userId) {
        await this.sessionService.revokeAllSessions(userId);
        await this.memoryEngine.deleteAllForUser(userId);
        await this.prisma.user.delete({ where: { id: userId } });
    }
    toProfileView(user) {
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
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        session_service_1.SessionService,
        memory_engine_service_1.MemoryEngineService])
], UsersService);
//# sourceMappingURL=users.service.js.map