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
exports.MemoryEngineService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../../database/prisma.service");
const context_engine_service_1 = require("../context/context-engine.service");
const model_router_service_1 = require("../model-router/model-router.service");
const stub_util_1 = require("../model-router/stub.util");
const context_schema_1 = require("../schemas/context.schema");
let MemoryEngineService = class MemoryEngineService {
    prisma;
    modelRouter;
    contextEngine;
    constructor(prisma, modelRouter, contextEngine) {
        this.prisma = prisma;
        this.modelRouter = modelRouter;
        this.contextEngine = contextEngine;
    }
    async storeMemory(userId, summary) {
        const embedding = await this.modelRouter.embed(summary);
        const vectorLiteral = (0, stub_util_1.vectorToPgLiteral)(embedding);
        await this.prisma.$executeRaw(client_1.Prisma.sql `INSERT INTO ai_memory (id, user_id, summary, embedding, created_at)
        VALUES (gen_random_uuid(), ${userId}::uuid, ${summary}, ${client_1.Prisma.raw(`${vectorLiteral}::vector`)}, now())`);
        await this.contextEngine.invalidate(userId);
    }
    async retrieveRelevant(userId, situation, k = 5) {
        const embedding = await this.modelRouter.embed(situation);
        const vectorLiteral = (0, stub_util_1.vectorToPgLiteral)(embedding);
        const rows = await this.prisma.$queryRaw(client_1.Prisma.sql `SELECT id, summary, created_at,
        1 - (embedding <=> ${client_1.Prisma.raw(`${vectorLiteral}::vector`)}) AS relevance_score
        FROM ai_memory
        WHERE user_id = ${userId}::uuid
        ORDER BY embedding <=> ${client_1.Prisma.raw(`${vectorLiteral}::vector`)}
        LIMIT ${k}`);
        return rows.map((row) => context_schema_1.MemoryItemSchema.parse({
            id: row.id,
            summary: row.summary,
            relevanceScore: Math.min(1, Math.max(0, Number(row.relevance_score))),
            createdAt: row.created_at.toISOString(),
        }));
    }
    async deleteAllForUser(userId) {
        const result = await this.prisma.aiMemory.deleteMany({ where: { userId } });
        await this.contextEngine.invalidate(userId);
        return result.count;
    }
};
exports.MemoryEngineService = MemoryEngineService;
exports.MemoryEngineService = MemoryEngineService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        model_router_service_1.ModelRouterService,
        context_engine_service_1.ContextEngineService])
], MemoryEngineService);
//# sourceMappingURL=memory-engine.service.js.map