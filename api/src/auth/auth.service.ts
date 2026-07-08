import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { EmailService } from '../email/email.service';
import { AuthError } from '../common/errors/auth-error';
import { env } from '../config/env';
import { PasswordService } from './password.service';
import { SessionService } from './session.service';
import { TokenService } from './token.service';
import { generateOpaqueToken, hashToken } from './token-hash.util';
import type {
  ForgotPasswordDto,
  LoginDto,
  RegisterDto,
  ResendVerificationDto,
  ResetPasswordDto,
  VerifyEmailDto,
} from './schemas/auth.schema';

export type SafeUserView = {
  id: string;
  email: string | null;
  fullName: string | null;
  role: string;
  onboardingCompleted: boolean;
};

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwordService: PasswordService,
    private readonly tokenService: TokenService,
    private readonly sessionService: SessionService,
    private readonly emailService: EmailService,
  ) {}

  async register(dto: RegisterDto): Promise<{ userId: string }> {
    if (!this.passwordService.isStrongEnough(dto.password)) {
      throw new AuthError(
        'VALIDATION_ERROR',
        'Password does not meet strength requirements',
      );
    }

    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existing) {
      return { userId: existing.id };
    }

    const passwordHash = await this.passwordService.hash(dto.password);
    const autoVerifyEmail = env.NODE_ENV === 'development';
    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        fullName: dto.fullName,
        passwordHash,
        role: 'user',
        emailVerified: autoVerifyEmail,
      },
    });

    if (autoVerifyEmail) {
      return { userId: user.id };
    }

    const rawToken = generateOpaqueToken();
    await this.prisma.authToken.create({
      data: {
        userId: user.id,
        type: 'email_verification',
        tokenHash: hashToken(rawToken),
        expiresAt: new Date(Date.now() + env.EMAIL_VERIFICATION_TTL * 1000),
      },
    });

    const link = `${env.WEB_APP_URL}/ar/verify-email?token=${rawToken}`;
    await this.emailService.sendVerificationEmail(user.email!, link, 'ar');

    return { userId: user.id };
  }

  async login(
    dto: LoginDto,
    meta?: { userAgent?: string; ipAddress?: string },
  ): Promise<{
    accessToken: string;
    expiresIn: number;
    rawRefreshToken: string;
    user: SafeUserView;
  }> {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user || !user.passwordHash) {
      throw new AuthError('INVALID_CREDENTIALS', 'Incorrect email or password');
    }

    const valid = await this.passwordService.verify(
      user.passwordHash,
      dto.password,
    );
    if (!valid) {
      throw new AuthError('INVALID_CREDENTIALS', 'Incorrect email or password');
    }

    if (!user.emailVerified) {
      if (env.NODE_ENV === 'development') {
        await this.prisma.user.update({
          where: { id: user.id },
          data: { emailVerified: true },
        });
        user.emailVerified = true;
      } else {
        throw new AuthError(
          'EMAIL_NOT_VERIFIED',
          'Please verify your email before signing in',
        );
      }
    }

    const { sessionId, rawRefreshToken } =
      await this.sessionService.createSession(user.id, meta);

    const accessToken = this.tokenService.signAccessToken({
      sub: user.id,
      role: user.role,
      sid: sessionId,
    });

    return {
      accessToken,
      expiresIn: env.JWT_ACCESS_TTL,
      rawRefreshToken,
      user: this.toSafeUser(user),
    };
  }

  async verifyEmail(dto: VerifyEmailDto): Promise<void> {
    const tokenHash = hashToken(dto.token);
    const authToken = await this.prisma.authToken.findFirst({
      where: { tokenHash, type: 'email_verification' },
    });

    if (!authToken) {
      throw new AuthError('INVALID_TOKEN', 'Invalid verification token');
    }
    if (authToken.consumedAt) {
      throw new AuthError('TOKEN_CONSUMED', 'Verification token already used');
    }
    if (authToken.expiresAt < new Date()) {
      throw new AuthError('TOKEN_EXPIRED', 'Verification token has expired');
    }

    await this.prisma.$transaction([
      this.prisma.authToken.update({
        where: { id: authToken.id },
        data: { consumedAt: new Date() },
      }),
      this.prisma.user.update({
        where: { id: authToken.userId },
        data: { emailVerified: true },
      }),
    ]);
  }

  async resendVerification(dto: ResendVerificationDto): Promise<void> {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user || user.emailVerified) return;

    const rawToken = generateOpaqueToken();
    await this.prisma.authToken.create({
      data: {
        userId: user.id,
        type: 'email_verification',
        tokenHash: hashToken(rawToken),
        expiresAt: new Date(Date.now() + env.EMAIL_VERIFICATION_TTL * 1000),
      },
    });

    const link = `${env.WEB_APP_URL}/ar/verify-email?token=${rawToken}`;
    await this.emailService.sendVerificationEmail(user.email!, link, 'ar');
  }

  async forgotPassword(dto: ForgotPasswordDto): Promise<void> {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user) return;

    const rawToken = generateOpaqueToken();
    await this.prisma.authToken.create({
      data: {
        userId: user.id,
        type: 'password_reset',
        tokenHash: hashToken(rawToken),
        expiresAt: new Date(Date.now() + env.PASSWORD_RESET_TTL * 1000),
      },
    });

    const link = `${env.WEB_APP_URL}/ar/reset-password?token=${rawToken}`;
    await this.emailService.sendPasswordResetEmail(user.email!, link, 'ar');
  }

  async resetPassword(dto: ResetPasswordDto): Promise<void> {
    if (!this.passwordService.isStrongEnough(dto.password)) {
      throw new AuthError(
        'VALIDATION_ERROR',
        'Password does not meet strength requirements',
      );
    }

    const tokenHash = hashToken(dto.token);
    const authToken = await this.prisma.authToken.findFirst({
      where: { tokenHash, type: 'password_reset' },
    });

    if (!authToken) {
      throw new AuthError('INVALID_TOKEN', 'Invalid reset token');
    }
    if (authToken.consumedAt) {
      throw new AuthError('TOKEN_CONSUMED', 'Reset token already used');
    }
    if (authToken.expiresAt < new Date()) {
      throw new AuthError('TOKEN_EXPIRED', 'Reset token has expired');
    }

    const passwordHash = await this.passwordService.hash(dto.password);

    await this.prisma.$transaction([
      this.prisma.authToken.update({
        where: { id: authToken.id },
        data: { consumedAt: new Date() },
      }),
      this.prisma.user.update({
        where: { id: authToken.userId },
        data: { passwordHash },
      }),
    ]);

    await this.sessionService.revokeAllSessions(authToken.userId);
  }

  async resolveGoogleLogin(googleProfile: {
    providerAccountId: string;
    email: string | null;
    emailVerified: boolean;
    fullName: string;
  }) {
    if (!googleProfile.email || !googleProfile.emailVerified) {
      throw new AuthError(
        'OAUTH_FAILED',
        'Google account has no verified email',
      );
    }

    const existingIdentity = await this.prisma.socialIdentity.findUnique({
      where: {
        provider_providerAccountId: {
          provider: 'google',
          providerAccountId: googleProfile.providerAccountId,
        },
      },
      include: { user: true },
    });

    if (existingIdentity) {
      return existingIdentity.user;
    }

    const existingUser = await this.prisma.user.findUnique({
      where: { email: googleProfile.email.toLowerCase() },
    });

    if (existingUser) {
      await this.prisma.socialIdentity.create({
        data: {
          userId: existingUser.id,
          provider: 'google',
          providerAccountId: googleProfile.providerAccountId,
          email: googleProfile.email,
        },
      });
      return existingUser;
    }

    return this.prisma.user.create({
      data: {
        email: googleProfile.email.toLowerCase(),
        fullName: googleProfile.fullName,
        role: 'user',
        emailVerified: true,
        socialIdentities: {
          create: {
            provider: 'google',
            providerAccountId: googleProfile.providerAccountId,
            email: googleProfile.email,
          },
        },
      },
    });
  }

  private toSafeUser(user: {
    id: string;
    email: string | null;
    fullName: string | null;
    role: string;
    onboardingCompletedAt: Date | null;
  }): SafeUserView {
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      onboardingCompleted: Boolean(user.onboardingCompletedAt),
    };
  }
}
