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
exports.VisionService = void 0;
exports.sortVisionTopErrors = sortVisionTopErrors;
exports.mapVisionSessionView = mapVisionSessionView;
exports.isSupportedExerciseKey = isSupportedExerciseKey;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../database/prisma.service");
const vision_constants_1 = require("./schemas/vision.constants");
function sortVisionTopErrors(errors) {
    return [...errors].sort((a, b) => {
        const occurrenceDiff = (b.occurrences ?? 1) - (a.occurrences ?? 1);
        if (occurrenceDiff !== 0)
            return occurrenceDiff;
        const aSeverity = (a.severity ?? 'minor');
        const bSeverity = (b.severity ?? 'minor');
        return vision_constants_1.SEVERITY_RANK[bSeverity] - vision_constants_1.SEVERITY_RANK[aSeverity];
    });
}
function mapVisionSessionView(session, options = {}) {
    const includeTopErrors = options.includeTopErrors ?? true;
    const exerciseKey = session.exerciseType;
    const base = {
        id: session.id,
        exerciseKey,
        exerciseId: session.exerciseId,
        trackingMode: session.trackingMode,
        repCount: session.repCount,
        holdSeconds: session.holdSeconds,
        score: session.score === null ? null : Number(session.score),
        durationSeconds: session.durationSeconds,
        aborted: session.aborted,
        lowConfidence: session.lowConfidence,
        createdAt: session.createdAt.toISOString(),
    };
    if (!includeTopErrors) {
        return base;
    }
    return {
        ...base,
        topErrors: sortVisionTopErrors(session.errors).map((error) => ({
            code: error.errorCode ?? '',
            severity: (error.severity ?? 'minor'),
            occurrences: error.occurrences,
        })),
    };
}
let VisionService = class VisionService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async resolveExerciseId(exerciseKey) {
        const catalogName = vision_constants_1.EXERCISE_KEY_TO_CATALOG_NAME[exerciseKey];
        const exercise = await this.prisma.exercise.findFirst({
            where: {
                name: { equals: catalogName, mode: 'insensitive' },
            },
            select: { id: true },
        });
        return exercise?.id ?? null;
    }
    async createSummary(userId, dto) {
        const exerciseId = await this.resolveExerciseId(dto.exerciseKey);
        const session = await this.prisma.formAnalysisSession.create({
            data: {
                userId,
                exerciseType: dto.exerciseKey,
                exerciseId,
                trackingMode: dto.trackingMode,
                repCount: dto.trackingMode === 'reps' ? dto.repCount : null,
                holdSeconds: dto.trackingMode === 'hold' ? dto.holdSeconds : null,
                score: dto.score,
                durationSeconds: dto.durationSeconds,
                aborted: dto.aborted,
                lowConfidence: dto.lowConfidence,
                errors: {
                    create: (dto.topErrors ?? []).map((error) => ({
                        errorCode: error.code,
                        severity: error.severity,
                        occurrences: error.occurrences,
                    })),
                },
            },
            include: { errors: true },
        });
        return {
            session: mapVisionSessionView(session),
        };
    }
    async listSummaries(userId, query) {
        const where = {
            userId,
            ...(query.exerciseKey ? { exerciseType: query.exerciseKey } : {}),
        };
        const skip = (query.page - 1) * query.pageSize;
        const [total, sessions] = await Promise.all([
            this.prisma.formAnalysisSession.count({ where }),
            this.prisma.formAnalysisSession.findMany({
                where,
                orderBy: { createdAt: 'desc' },
                skip,
                take: query.pageSize,
            }),
        ]);
        return {
            items: sessions.map((session) => mapVisionSessionView({ ...session, errors: [] }, { includeTopErrors: false })),
            page: query.page,
            pageSize: query.pageSize,
            total,
        };
    }
    async getSummary(userId, sessionId) {
        const session = await this.prisma.formAnalysisSession.findFirst({
            where: { id: sessionId, userId },
            include: { errors: true },
        });
        if (!session) {
            throw new common_1.NotFoundException('Session not found');
        }
        return mapVisionSessionView(session);
    }
};
exports.VisionService = VisionService;
exports.VisionService = VisionService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], VisionService);
function isSupportedExerciseKey(value) {
    return vision_constants_1.SUPPORTED_EXERCISE_KEYS.includes(value);
}
//# sourceMappingURL=vision.service.js.map