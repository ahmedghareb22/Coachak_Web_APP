import { AuthService } from '../../src/auth/auth.service';
import { AuthError } from '../../src/common/errors/auth-error';

describe('resolveGoogleLogin', () => {
  const prisma = {
    socialIdentity: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  };

  const service = new AuthService(
    prisma as never,
    { isStrongEnough: jest.fn(), hash: jest.fn(), verify: jest.fn() },
    {} as never,
    {} as never,
    {} as never,
  );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates a new verified user and identity', async () => {
    prisma.socialIdentity.findUnique.mockResolvedValue(null);
    prisma.user.findUnique.mockResolvedValue(null);
    prisma.user.create.mockResolvedValue({
      id: 'new-user',
      email: 'google@coachak.test',
      role: 'user',
      emailVerified: true,
    });

    const user = await service.resolveGoogleLogin({
      providerAccountId: 'google-1',
      email: 'google@coachak.test',
      emailVerified: true,
      fullName: 'Google User',
    });

    expect(user.id).toBe('new-user');
    expect(prisma.user.create).toHaveBeenCalled();
  });

  it('returns an existing linked user', async () => {
    prisma.socialIdentity.findUnique.mockResolvedValue({
      user: { id: 'linked-user', email: 'linked@coachak.test' },
    });

    const user = await service.resolveGoogleLogin({
      providerAccountId: 'google-2',
      email: 'linked@coachak.test',
      emailVerified: true,
      fullName: 'Linked User',
    });

    expect(user.id).toBe('linked-user');
    expect(prisma.user.create).not.toHaveBeenCalled();
  });

  it('links an existing password user by email', async () => {
    prisma.socialIdentity.findUnique.mockResolvedValue(null);
    prisma.user.findUnique.mockResolvedValue({
      id: 'password-user',
      email: 'existing@coachak.test',
    });
    prisma.socialIdentity.create.mockResolvedValue({});

    const user = await service.resolveGoogleLogin({
      providerAccountId: 'google-3',
      email: 'existing@coachak.test',
      emailVerified: true,
      fullName: 'Existing User',
    });

    expect(user.id).toBe('password-user');
    expect(prisma.socialIdentity.create).toHaveBeenCalled();
  });

  it('rejects unverified or missing email', async () => {
    await expect(
      service.resolveGoogleLogin({
        providerAccountId: 'google-4',
        email: null,
        emailVerified: false,
        fullName: 'No Email',
      }),
    ).rejects.toThrow(AuthError);
  });
});
