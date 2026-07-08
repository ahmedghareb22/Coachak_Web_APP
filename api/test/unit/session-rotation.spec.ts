import { SessionService } from '../../src/auth/session.service';
import { AuthError } from '../../src/common/errors/auth-error';
import { generateOpaqueToken, hashToken } from '../../src/auth/token-hash.util';

describe('SessionService rotation', () => {
  const userId = 'user-1';
  const sessions = new Map<
    string,
    {
      id: string;
      userId: string;
      refreshTokenHash: string;
      userAgent: string | null;
      ipAddress: string | null;
      createdAt: Date;
      lastUsedAt: Date;
      expiresAt: Date;
      revokedAt: Date | null;
      replacedById: string | null;
      user: { role: string };
    }
  >();

  const prisma = {
    session: {
      create: jest.fn(({ data }: { data: Record<string, unknown> }) => {
        const id = `session-${sessions.size + 1}`;
        const session = {
          id,
          userId: data.userId as string,
          refreshTokenHash: data.refreshTokenHash as string,
          userAgent: (data.userAgent as string | null) ?? null,
          ipAddress: (data.ipAddress as string | null) ?? null,
          createdAt: new Date(),
          lastUsedAt: new Date(),
          expiresAt: data.expiresAt as Date,
          revokedAt: null,
          replacedById: null,
          user: { role: 'user' },
        };
        sessions.set(id, session);
        return session;
      }),
      findFirst: jest.fn(
        ({ where }: { where: { refreshTokenHash: string } }) => {
          return [...sessions.values()].find(
            (session) => session.refreshTokenHash === where.refreshTokenHash,
          );
        },
      ),
      update: jest.fn(
        ({
          where,
          data,
        }: {
          where: { id: string };
          data: Record<string, unknown>;
        }) => {
          const session = sessions.get(where.id);
          if (!session) throw new Error('missing session');
          Object.assign(session, data);
          return session;
        },
      ),
      findMany: jest.fn(({ where }: { where: { userId: string } }) =>
        [...sessions.values()].filter(
          (session) =>
            session.userId === where.userId && session.revokedAt === null,
        ),
      ),
      updateMany: jest.fn(),
    },
  };

  const redis = {
    setJson: jest.fn(),
    getJson: jest.fn(),
  };

  const service = new SessionService(prisma as never, redis as never);

  beforeEach(() => {
    sessions.clear();
    jest.clearAllMocks();
  });

  it('rotates a valid session once', async () => {
    const raw = generateOpaqueToken();
    sessions.set('session-1', {
      id: 'session-1',
      userId,
      refreshTokenHash: hashToken(raw),
      userAgent: null,
      ipAddress: null,
      createdAt: new Date(),
      lastUsedAt: new Date(),
      expiresAt: new Date(Date.now() + 60_000),
      revokedAt: null,
      replacedById: null,
      user: { role: 'user' },
    });

    const rotated = await service.rotateSession(raw);
    expect(rotated.userId).toBe(userId);
    expect(rotated.rawRefreshToken).not.toBe(raw);
    expect(sessions.get('session-1')?.replacedById).toBe(rotated.sessionId);
  });

  it('revokes the chain when a replaced token is reused', async () => {
    const raw = generateOpaqueToken();
    sessions.set('session-1', {
      id: 'session-1',
      userId,
      refreshTokenHash: hashToken(raw),
      userAgent: null,
      ipAddress: null,
      createdAt: new Date(),
      lastUsedAt: new Date(),
      expiresAt: new Date(Date.now() + 60_000),
      revokedAt: null,
      replacedById: 'session-2',
      user: { role: 'user' },
    });

    prisma.session.updateMany = jest.fn(() => ({ count: 1 }));

    await expect(service.rotateSession(raw)).rejects.toThrow(AuthError);
    expect(prisma.session.updateMany).toHaveBeenCalled();
  });
});
