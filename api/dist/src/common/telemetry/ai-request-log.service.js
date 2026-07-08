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
exports.AiRequestLogService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../database/prisma.service");
let AiRequestLogService = class AiRequestLogService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async logAiRequest(entry) {
        await this.prisma.aiRequestLog.create({
            data: {
                userId: entry.userId ?? null,
                requestType: entry.requestType,
                modelProvider: entry.modelProvider,
                modelName: entry.modelName,
                promptVersion: entry.promptVersion,
                latencyMs: entry.latencyMs,
                outcome: entry.outcome,
                errorCode: entry.errorCode ?? null,
                inputTokens: entry.inputTokens ?? null,
                outputTokens: entry.outputTokens ?? null,
                estimatedCost: entry.estimatedCost ?? null,
            },
        });
    }
};
exports.AiRequestLogService = AiRequestLogService;
exports.AiRequestLogService = AiRequestLogService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AiRequestLogService);
//# sourceMappingURL=ai-request-log.service.js.map