import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { SessionService } from './session.service';
import { TokenService } from './token.service';
import { type AuthenticatedUser } from './decorators/current-user.decorator';
import { type ForgotPasswordDto, type LoginDto, type RegisterDto, type ResendVerificationDto, type ResetPasswordDto, type VerifyEmailDto } from './schemas/auth.schema';
export declare class AuthController {
    private readonly authService;
    private readonly sessionService;
    private readonly tokenService;
    constructor(authService: AuthService, sessionService: SessionService, tokenService: TokenService);
    register(dto: RegisterDto): Promise<{
        success: boolean;
        data: {
            userId: string;
            verificationRequired: boolean;
        };
    }>;
    login(dto: LoginDto, req: Request, res: Response): Promise<{
        success: boolean;
        data: {
            accessToken: string;
            expiresIn: number;
            user: import("./auth.service").SafeUserView;
        };
    }>;
    refresh(req: Request, res: Response): Promise<{
        success: boolean;
        data: {
            accessToken: string;
            expiresIn: number;
        };
    }>;
    logout(user: AuthenticatedUser, res: Response): Promise<{
        success: boolean;
        data: {
            loggedOut: boolean;
        };
    }>;
    logoutAll(user: AuthenticatedUser, res: Response): Promise<{
        success: boolean;
        data: {
            revoked: number;
        };
    }>;
    verifyEmail(dto: VerifyEmailDto): Promise<{
        success: boolean;
        data: {
            verified: boolean;
        };
    }>;
    resendVerification(dto: ResendVerificationDto): Promise<{
        success: boolean;
        data: {
            sent: boolean;
        };
    }>;
    forgotPassword(dto: ForgotPasswordDto): Promise<{
        success: boolean;
        data: {
            sent: boolean;
        };
    }>;
    resetPassword(dto: ResetPasswordDto): Promise<{
        success: boolean;
        data: {
            reset: boolean;
        };
    }>;
    googleRedirect(): void;
    googleCallback(req: Request & {
        user: {
            providerAccountId: string;
            email: string | null;
            emailVerified: boolean;
            fullName: string;
        };
    }, res: Response): Promise<void>;
    listSessions(user: AuthenticatedUser): Promise<{
        success: boolean;
        data: {
            sessions: import("./session.service").SessionView[];
        };
    }>;
    revokeSession(user: AuthenticatedUser, sessionId: string): Promise<{
        success: boolean;
        data: {
            revoked: boolean;
        };
    }>;
    private setRefreshCookie;
    private clearRefreshCookie;
}
