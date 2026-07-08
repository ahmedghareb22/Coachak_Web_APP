import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { env } from '../config/env';
import { AuthError } from '../common/errors/auth-error';
import { ZodValidationPipe } from '../common/validation/zod-validation.pipe';
import { AuthService } from './auth.service';
import { SessionService } from './session.service';
import { TokenService } from './token.service';
import { GoogleAuthGuard } from './guards/google-auth.guard';
import { Public } from './decorators/public.decorator';
import {
  CurrentUser,
  type AuthenticatedUser,
} from './decorators/current-user.decorator';
import {
  ForgotPasswordSchema,
  LoginSchema,
  RegisterSchema,
  ResendVerificationSchema,
  ResetPasswordSchema,
  VerifyEmailSchema,
  type ForgotPasswordDto,
  type LoginDto,
  type RegisterDto,
  type ResendVerificationDto,
  type ResetPasswordDto,
  type VerifyEmailDto,
} from './schemas/auth.schema';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly sessionService: SessionService,
    private readonly tokenService: TokenService,
  ) {}

  @Public()
  @HttpCode(201)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @Post('register')
  async register(
    @Body(new ZodValidationPipe(RegisterSchema)) dto: RegisterDto,
  ) {
    const result = await this.authService.register(dto);
    return {
      success: true,
      data: { userId: result.userId, verificationRequired: true },
    };
  }

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @Post('login')
  async login(
    @Body(new ZodValidationPipe(LoginSchema)) dto: LoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.login(dto, {
      userAgent: req.headers['user-agent'],
      ipAddress: req.ip,
    });

    this.setRefreshCookie(res, result.rawRefreshToken);

    return {
      success: true,
      data: {
        accessToken: result.accessToken,
        expiresIn: result.expiresIn,
        user: result.user,
      },
    };
  }

  @Public()
  @Post('refresh')
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const rawRefreshToken = req.cookies?.refreshToken as string | undefined;
    if (!rawRefreshToken) {
      this.clearRefreshCookie(res);
      throw new AuthError('UNAUTHORIZED', 'No active session');
    }

    try {
      const rotated = await this.sessionService.rotateSession(rawRefreshToken);
      const accessToken = this.tokenService.signAccessToken({
        sub: rotated.userId,
        role: rotated.role,
        sid: rotated.sessionId,
      });

      this.setRefreshCookie(res, rotated.rawRefreshToken);

      return {
        success: true,
        data: {
          accessToken,
          expiresIn: env.JWT_ACCESS_TTL,
        },
      };
    } catch (error) {
      this.clearRefreshCookie(res);
      throw error;
    }
  }

  @Post('logout')
  async logout(
    @CurrentUser() user: AuthenticatedUser,
    @Res({ passthrough: true }) res: Response,
  ) {
    await this.sessionService.revokeSession(user.sessionId);
    this.clearRefreshCookie(res);
    return { success: true, data: { loggedOut: true } };
  }

  @Post('logout-all')
  async logoutAll(
    @CurrentUser() user: AuthenticatedUser,
    @Res({ passthrough: true }) res: Response,
  ) {
    const revoked = await this.sessionService.revokeAllSessions(user.id);
    this.clearRefreshCookie(res);
    return { success: true, data: { revoked } };
  }

  @Public()
  @Post('verify-email')
  async verifyEmail(
    @Body(new ZodValidationPipe(VerifyEmailSchema)) dto: VerifyEmailDto,
  ) {
    await this.authService.verifyEmail(dto);
    return { success: true, data: { verified: true } };
  }

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @Post('resend-verification')
  async resendVerification(
    @Body(new ZodValidationPipe(ResendVerificationSchema))
    dto: ResendVerificationDto,
  ) {
    await this.authService.resendVerification(dto);
    return { success: true, data: { sent: true } };
  }

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @Post('forgot-password')
  async forgotPassword(
    @Body(new ZodValidationPipe(ForgotPasswordSchema)) dto: ForgotPasswordDto,
  ) {
    await this.authService.forgotPassword(dto);
    return { success: true, data: { sent: true } };
  }

  @Public()
  @Post('reset-password')
  async resetPassword(
    @Body(new ZodValidationPipe(ResetPasswordSchema)) dto: ResetPasswordDto,
  ) {
    await this.authService.resetPassword(dto);
    return { success: true, data: { reset: true } };
  }

  @Public()
  @UseGuards(GoogleAuthGuard)
  @Get('google')
  googleRedirect() {
    return;
  }

  @Public()
  @UseGuards(GoogleAuthGuard)
  @Get('google/callback')
  async googleCallback(
    @Req()
    req: Request & {
      user: {
        providerAccountId: string;
        email: string | null;
        emailVerified: boolean;
        fullName: string;
      };
    },
    @Res() res: Response,
  ) {
    try {
      const user = await this.authService.resolveGoogleLogin(req.user);
      const { rawRefreshToken } = await this.sessionService.createSession(
        user.id,
        {
          userAgent: req.headers['user-agent'],
          ipAddress: req.ip,
        },
      );

      this.setRefreshCookie(res, rawRefreshToken);

      const locale = user.preferredLanguage ?? 'ar';
      res.redirect(`${env.WEB_APP_URL}/${locale}/google-callback`);
    } catch {
      res.redirect(`${env.WEB_APP_URL}/ar/login?error=oauth_failed`);
    }
  }

  @Get('sessions')
  async listSessions(@CurrentUser() user: AuthenticatedUser) {
    const sessions = await this.sessionService.listSessions(
      user.id,
      user.sessionId,
    );
    return { success: true, data: { sessions } };
  }

  @Delete('sessions/:id')
  async revokeSession(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') sessionId: string,
  ) {
    const session = await this.sessionService.listSessions(user.id);
    const target = session.find((s) => s.id === sessionId);
    if (!target) {
      throw new AuthError('FORBIDDEN', 'Session not found');
    }

    await this.sessionService.revokeSession(sessionId);
    return { success: true, data: { revoked: true } };
  }

  private setRefreshCookie(res: Response, rawRefreshToken: string) {
    res.cookie('refreshToken', rawRefreshToken, {
      httpOnly: true,
      secure: env.AUTH_COOKIE_SECURE,
      sameSite: 'lax',
      domain: env.AUTH_COOKIE_DOMAIN,
      path: '/',
      maxAge: env.JWT_REFRESH_TTL * 1000,
    });
  }

  private clearRefreshCookie(res: Response) {
    res.clearCookie('refreshToken', {
      domain: env.AUTH_COOKIE_DOMAIN,
      path: '/',
    });
  }
}
