import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { RedisService } from '../redis/redis.service';
import { env } from '../config/env';
import { AuthError } from '../common/errors/auth-error';
import { generateOpaqueToken, hashToken } from './token-hash.util';

export type SessionView = {
  id: string;
  current: boolean;
  userAgent: string | null;
  ipAddress: string | null;
  createdAt: Date;
  lastUsedAt: Date;
  expiresAt: Date;
};

@Injectable()
export class SessionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async createSession(
    userId: string,
    meta?: { userAgent?: string; ipAddress?: string },
  ): Promise<{ sessionId: string; rawRefreshToken: string }> {
    const rawRefreshToken = generateOpaqueToken();
    const refreshTokenHash = hashToken(rawRefreshToken);
    const expiresAt = new Date(Date.now() + env.JWT_REFRESH_TTL * 1000);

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

  async rotateSession(rawRefreshToken: string): Promise<{
    sessionId: string;
    userId: string;
    role: string;
    rawRefreshToken: string;
  }> {
    const tokenHash = hashToken(rawRefreshToken);
    const session = await this.prisma.session.findFirst({
      where: { refreshTokenHash: tokenHash },
      include: { user: true },
    });

    if (!session) {
      throw new AuthError('INVALID_TOKEN', 'Invalid session token');
    }

    if (session.revokedAt || session.expiresAt < new Date()) {
      throw new AuthError('TOKEN_EXPIRED', 'Session has expired');
    }

    if (session.replacedById) {
      await this.revokeAllSessions(session.userId);
      throw new AuthError('INVALID_TOKEN', 'Session reuse detected');
    }

    const { sessionId, rawRefreshToken: newRaw } = await this.createSession(
      session.userId,
      {
        userAgent: session.userAgent ?? undefined,
        ipAddress: session.ipAddress ?? undefined,
      },
    );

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

  async revokeSession(sessionId: string): Promise<void> {
    await this.prisma.session.update({
      where: { id: sessionId },
      data: { revokedAt: new Date() },
    });
    await this.redis.setJson(
      `session:revoked:${sessionId}`,
      true,
      env.JWT_ACCESS_TTL,
    );
  }

  async revokeAllSessions(userId: string): Promise<number> {
    const sessions = await this.prisma.session.findMany({
      where: { userId, revokedAt: null },
      select: { id: true },
    });

    if (sessions.length === 0) return 0;

    await this.prisma.session.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });

    await Promise.all(
      sessions.map((s) =>
        this.redis.setJson(`session:revoked:${s.id}`, true, env.JWT_ACCESS_TTL),
      ),
    );

    return sessions.length;
  }

  async isDenylisted(sessionId: string): Promise<boolean> {
    const value = await this.redis.getJson<boolean>(
      `session:revoked:${sessionId}`,
    );
    return Boolean(value);
  }

  async listSessions(
    userId: string,
    currentSessionId?: string,
  ): Promise<SessionView[]> {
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
}
