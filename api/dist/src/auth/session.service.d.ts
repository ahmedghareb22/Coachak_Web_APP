import { PrismaService } from '../database/prisma.service';
import { RedisService } from '../redis/redis.service';
export type SessionView = {
    id: string;
    current: boolean;
    userAgent: string | null;
    ipAddress: string | null;
    createdAt: Date;
    lastUsedAt: Date;
    expiresAt: Date;
};
export declare class SessionService {
    private readonly prisma;
    private readonly redis;
    constructor(prisma: PrismaService, redis: RedisService);
    createSession(userId: string, meta?: {
        userAgent?: string;
        ipAddress?: string;
    }): Promise<{
        sessionId: string;
        rawRefreshToken: string;
    }>;
    rotateSession(rawRefreshToken: string): Promise<{
        sessionId: string;
        userId: string;
        role: string;
        rawRefreshToken: string;
    }>;
    revokeSession(sessionId: string): Promise<void>;
    revokeAllSessions(userId: string): Promise<number>;
    isDenylisted(sessionId: string): Promise<boolean>;
    listSessions(userId: string, currentSessionId?: string): Promise<SessionView[]>;
}
