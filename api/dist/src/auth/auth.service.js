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
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../database/prisma.service");
const email_service_1 = require("../email/email.service");
const auth_error_1 = require("../common/errors/auth-error");
const env_1 = require("../config/env");
const password_service_1 = require("./password.service");
const session_service_1 = require("./session.service");
const token_service_1 = require("./token.service");
const token_hash_util_1 = require("./token-hash.util");
let AuthService = class AuthService {
    prisma;
    passwordService;
    tokenService;
    sessionService;
    emailService;
    constructor(prisma, passwordService, tokenService, sessionService, emailService) {
        this.prisma = prisma;
        this.passwordService = passwordService;
        this.tokenService = tokenService;
        this.sessionService = sessionService;
        this.emailService = emailService;
    }
    async register(dto) {
        if (!this.passwordService.isStrongEnough(dto.password)) {
            throw new auth_error_1.AuthError('VALIDATION_ERROR', 'Password does not meet strength requirements');
        }
        const existing = await this.prisma.user.findUnique({
            where: { email: dto.email },
        });
        if (existing) {
            return { userId: existing.id };
        }
        const passwordHash = await this.passwordService.hash(dto.password);
        const autoVerifyEmail = env_1.env.NODE_ENV === 'development';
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
        const rawToken = (0, token_hash_util_1.generateOpaqueToken)();
        await this.prisma.authToken.create({
            data: {
                userId: user.id,
                type: 'email_verification',
                tokenHash: (0, token_hash_util_1.hashToken)(rawToken),
                expiresAt: new Date(Date.now() + env_1.env.EMAIL_VERIFICATION_TTL * 1000),
            },
        });
        const link = `${env_1.env.WEB_APP_URL}/ar/verify-email?token=${rawToken}`;
        await this.emailService.sendVerificationEmail(user.email, link, 'ar');
        return { userId: user.id };
    }
    async login(dto, meta) {
        const user = await this.prisma.user.findUnique({
            where: { email: dto.email },
        });
        if (!user || !user.passwordHash) {
            throw new auth_error_1.AuthError('INVALID_CREDENTIALS', 'Incorrect email or password');
        }
        const valid = await this.passwordService.verify(user.passwordHash, dto.password);
        if (!valid) {
            throw new auth_error_1.AuthError('INVALID_CREDENTIALS', 'Incorrect email or password');
        }
        if (!user.emailVerified) {
            if (env_1.env.NODE_ENV === 'development') {
                await this.prisma.user.update({
                    where: { id: user.id },
                    data: { emailVerified: true },
                });
                user.emailVerified = true;
            }
            else {
                throw new auth_error_1.AuthError('EMAIL_NOT_VERIFIED', 'Please verify your email before signing in');
            }
        }
        const { sessionId, rawRefreshToken } = await this.sessionService.createSession(user.id, meta);
        const accessToken = this.tokenService.signAccessToken({
            sub: user.id,
            role: user.role,
            sid: sessionId,
        });
        return {
            accessToken,
            expiresIn: env_1.env.JWT_ACCESS_TTL,
            rawRefreshToken,
            user: this.toSafeUser(user),
        };
    }
    async verifyEmail(dto) {
        const tokenHash = (0, token_hash_util_1.hashToken)(dto.token);
        const authToken = await this.prisma.authToken.findFirst({
            where: { tokenHash, type: 'email_verification' },
        });
        if (!authToken) {
            throw new auth_error_1.AuthError('INVALID_TOKEN', 'Invalid verification token');
        }
        if (authToken.consumedAt) {
            throw new auth_error_1.AuthError('TOKEN_CONSUMED', 'Verification token already used');
        }
        if (authToken.expiresAt < new Date()) {
            throw new auth_error_1.AuthError('TOKEN_EXPIRED', 'Verification token has expired');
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
    async resendVerification(dto) {
        const user = await this.prisma.user.findUnique({
            where: { email: dto.email },
        });
        if (!user || user.emailVerified)
            return;
        const rawToken = (0, token_hash_util_1.generateOpaqueToken)();
        await this.prisma.authToken.create({
            data: {
                userId: user.id,
                type: 'email_verification',
                tokenHash: (0, token_hash_util_1.hashToken)(rawToken),
                expiresAt: new Date(Date.now() + env_1.env.EMAIL_VERIFICATION_TTL * 1000),
            },
        });
        const link = `${env_1.env.WEB_APP_URL}/ar/verify-email?token=${rawToken}`;
        await this.emailService.sendVerificationEmail(user.email, link, 'ar');
    }
    async forgotPassword(dto) {
        const user = await this.prisma.user.findUnique({
            where: { email: dto.email },
        });
        if (!user)
            return;
        const rawToken = (0, token_hash_util_1.generateOpaqueToken)();
        await this.prisma.authToken.create({
            data: {
                userId: user.id,
                type: 'password_reset',
                tokenHash: (0, token_hash_util_1.hashToken)(rawToken),
                expiresAt: new Date(Date.now() + env_1.env.PASSWORD_RESET_TTL * 1000),
            },
        });
        const link = `${env_1.env.WEB_APP_URL}/ar/reset-password?token=${rawToken}`;
        await this.emailService.sendPasswordResetEmail(user.email, link, 'ar');
    }
    async resetPassword(dto) {
        if (!this.passwordService.isStrongEnough(dto.password)) {
            throw new auth_error_1.AuthError('VALIDATION_ERROR', 'Password does not meet strength requirements');
        }
        const tokenHash = (0, token_hash_util_1.hashToken)(dto.token);
        const authToken = await this.prisma.authToken.findFirst({
            where: { tokenHash, type: 'password_reset' },
        });
        if (!authToken) {
            throw new auth_error_1.AuthError('INVALID_TOKEN', 'Invalid reset token');
        }
        if (authToken.consumedAt) {
            throw new auth_error_1.AuthError('TOKEN_CONSUMED', 'Reset token already used');
        }
        if (authToken.expiresAt < new Date()) {
            throw new auth_error_1.AuthError('TOKEN_EXPIRED', 'Reset token has expired');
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
    async resolveGoogleLogin(googleProfile) {
        if (!googleProfile.email || !googleProfile.emailVerified) {
            throw new auth_error_1.AuthError('OAUTH_FAILED', 'Google account has no verified email');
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
    toSafeUser(user) {
        return {
            id: user.id,
            email: user.email,
            fullName: user.fullName,
            role: user.role,
            onboardingCompleted: Boolean(user.onboardingCompletedAt),
        };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        password_service_1.PasswordService,
        token_service_1.TokenService,
        session_service_1.SessionService,
        email_service_1.EmailService])
], AuthService);
//# sourceMappingURL=auth.service.js.map