import { PrismaService } from '../database/prisma.service';
import { EmailService } from '../email/email.service';
import { PasswordService } from './password.service';
import { SessionService } from './session.service';
import { TokenService } from './token.service';
import type { ForgotPasswordDto, LoginDto, RegisterDto, ResendVerificationDto, ResetPasswordDto, VerifyEmailDto } from './schemas/auth.schema';
export type SafeUserView = {
    id: string;
    email: string | null;
    fullName: string | null;
    role: string;
    onboardingCompleted: boolean;
};
export declare class AuthService {
    private readonly prisma;
    private readonly passwordService;
    private readonly tokenService;
    private readonly sessionService;
    private readonly emailService;
    constructor(prisma: PrismaService, passwordService: PasswordService, tokenService: TokenService, sessionService: SessionService, emailService: EmailService);
    register(dto: RegisterDto): Promise<{
        userId: string;
    }>;
    login(dto: LoginDto, meta?: {
        userAgent?: string;
        ipAddress?: string;
    }): Promise<{
        accessToken: string;
        expiresIn: number;
        rawRefreshToken: string;
        user: SafeUserView;
    }>;
    verifyEmail(dto: VerifyEmailDto): Promise<void>;
    resendVerification(dto: ResendVerificationDto): Promise<void>;
    forgotPassword(dto: ForgotPasswordDto): Promise<void>;
    resetPassword(dto: ResetPasswordDto): Promise<void>;
    resolveGoogleLogin(googleProfile: {
        providerAccountId: string;
        email: string | null;
        emailVerified: boolean;
        fullName: string;
    }): Promise<{
        id: string;
        email: string | null;
        fullName: string | null;
        age: number | null;
        gender: string | null;
        heightCm: number | null;
        weightKg: import("@prisma/client-runtime-utils").Decimal | null;
        goal: string | null;
        activityLevel: string | null;
        createdAt: Date;
        passwordHash: string | null;
        role: string;
        emailVerified: boolean;
        preferredLanguage: string | null;
        fitnessLevel: string | null;
        experienceLevel: string | null;
        equipment: string[];
        workoutDays: string[];
        dietaryPreferences: string[];
        allergies: string[];
        injuries: string[];
        onboardingCompletedAt: Date | null;
        updatedAt: Date | null;
    }>;
    private toSafeUser;
}
