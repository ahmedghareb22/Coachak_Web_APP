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
exports.SessionService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../database/prisma.service");
const redis_service_1 = require("../redis/redis.service");
const env_1 = require("../config/env");
const auth_error_1 = require("../common/errors/auth-error");
const token_hash_util_1 = require("./token-hash.util");
let SessionService = class SessionService {
    prisma;
    redis;
    constructor(prisma, redis) {
        this.prisma = prisma;
        this.redis = redis;
    }
    async createSession(userId, meta) {
        const rawRefreshToken = (0, token_hash_util_1.generateOpaqueToken)();
        const refreshTokenHash = (0, token_hash_util_1.hashToken)(rawRefreshToken);
        const expiresAt = new Date(Date.now() + env_1.env.JWT_REFRESH_TTL * 1000);
        const session = await this.prisma.session.create({
            data: {
                userId,
                refreshTokenHash,
                userAgent: meta?.userAgent ?? null,
                ipAddress: meta?.ipAddress ?? null,
                expiresAt,
            },
        });
        return { sessionId: session.id, rawRefreshToken };
    }
    async rotateSession(rawRefreshToken) {
        const tokenHash = (0, token_hash_util_1.hashToken)(rawRefreshToken);
        const session = await this.prisma.session.findFirst({
            where: { refreshTokenHash: tokenHash },
            include: { user: true },
        });
        if (!session) {
            throw new auth_error_1.AuthError('INVALID_TOKEN', 'Invalid session token');
        }
        if (session.revokedAt || session.expiresAt < new Date()) {
            throw new auth_error_1.AuthError('TOKEN_EXPIRED', 'Session has expired');
        }
        if (session.replacedById) {
            await this.revokeAllSessions(session.userId);
            throw new auth_error_1.AuthError('INVALID_TOKEN', 'Session reuse detected');
        }
        const { sessionId, rawRefreshToken: newRaw } = await this.createSession(session.userId, {
            userAgent: session.userAgent ?? undefined,
            ipAddress: session.ipAddress ?? undefined,
        });
        await this.prisma.session.update({
            where: { id: session.id },
            data: { replacedById: sessionId, lastUsedAt: new Date() },
        });
        return {
            sessionId,
            userId: session.userId,
            role: session.user.role,
            rawRefreshToken: newRaw,
        };
    }
    async revokeSession(sessionId) {
        await this.prisma.session.update({
            where: { id: sessionId },
            data: { revokedAt: new Date() },
        });
        await this.redis.setJson(`session:revoked:${sessionId}`, true, env_1.env.JWT_ACCESS_TTL);
    }
    async revokeAllSessions(userId) {
        const sessions = await this.prisma.session.findMany({
            where: { userId, revokedAt: null },
            select: { id: true },
        });
        if (sessions.length === 0)
            return 0;
        await this.prisma.session.updateMany({
            where: { userId, revokedAt: null },
            data: { revokedAt: new Date() },
        });
        await Promise.all(sessions.map((s) => this.redis.setJson(`session:revoked:${s.id}`, true, env_1.env.JWT_ACCESS_TTL)));
        return sessions.length;
    }
    async isDenylisted(sessionId) {
        const value = await this.redis.getJson(`session:revoked:${sessionId}`);
        return Boolean(value);
    }
    async listSessions(userId, currentSessionId) {
        const now = new Date();
        const sessions = await this.prisma.session.findMany({
            where: {
                userId,
                revokedAt: null,
                expiresAt: { gt: now },
                replacedById: null,
            },
            orderBy: { lastUsedAt: 'desc' },
        });
        return sessions.map((session) => ({
            id: session.id,
            current: session.id === currentSessionId,
            userAgent: session.userAgent,
            ipAddress: session.ipAddress,
            createdAt: session.createdAt,
            lastUsedAt: session.lastUsedAt,
            expiresAt: session.expiresAt,
        }));
    }
};
exports.SessionService = SessionService;
exports.SessionService = SessionService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        redis_service_1.RedisService])
], SessionService);
//# sourceMappingURL=session.service.js.map