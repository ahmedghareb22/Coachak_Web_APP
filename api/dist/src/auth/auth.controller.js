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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const common_1 = require("@nestjs/common");
const throttler_1 = require("@nestjs/throttler");
const env_1 = require("../config/env");
const auth_error_1 = require("../common/errors/auth-error");
const zod_validation_pipe_1 = require("../common/validation/zod-validation.pipe");
const auth_service_1 = require("./auth.service");
const session_service_1 = require("./session.service");
const token_service_1 = require("./token.service");
const google_auth_guard_1 = require("./guards/google-auth.guard");
const public_decorator_1 = require("./decorators/public.decorator");
const current_user_decorator_1 = require("./decorators/current-user.decorator");
const auth_schema_1 = require("./schemas/auth.schema");
let AuthController = class AuthController {
    authService;
    sessionService;
    tokenService;
    constructor(authService, sessionService, tokenService) {
        this.authService = authService;
        this.sessionService = sessionService;
        this.tokenService = tokenService;
    }
    async register(dto) {
        const result = await this.authService.register(dto);
        return {
            success: true,
            data: { userId: result.userId, verificationRequired: true },
        };
    }
    async login(dto, req, res) {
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
    async refresh(req, res) {
        const rawRefreshToken = req.cookies?.refreshToken;
        if (!rawRefreshToken) {
            this.clearRefreshCookie(res);
            throw new auth_error_1.AuthError('UNAUTHORIZED', 'No active session');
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
                    expiresIn: env_1.env.JWT_ACCESS_TTL,
                },
            };
        }
        catch (error) {
            this.clearRefreshCookie(res);
            throw error;
        }
    }
    async logout(user, res) {
        await this.sessionService.revokeSession(user.sessionId);
        this.clearRefreshCookie(res);
        return { success: true, data: { loggedOut: true } };
    }
    async logoutAll(user, res) {
        const revoked = await this.sessionService.revokeAllSessions(user.id);
        this.clearRefreshCookie(res);
        return { success: true, data: { revoked } };
    }
    async verifyEmail(dto) {
        await this.authService.verifyEmail(dto);
        return { success: true, data: { verified: true } };
    }
    async resendVerification(dto) {
        await this.authService.resendVerification(dto);
        return { success: true, data: { sent: true } };
    }
    async forgotPassword(dto) {
        await this.authService.forgotPassword(dto);
        return { success: true, data: { sent: true } };
    }
    async resetPassword(dto) {
        await this.authService.resetPassword(dto);
        return { success: true, data: { reset: true } };
    }
    googleRedirect() {
        return;
    }
    async googleCallback(req, res) {
        try {
            const user = await this.authService.resolveGoogleLogin(req.user);
            const { rawRefreshToken } = await this.sessionService.createSession(user.id, {
                userAgent: req.headers['user-agent'],
                ipAddress: req.ip,
            });
            this.setRefreshCookie(res, rawRefreshToken);
            const locale = user.preferredLanguage ?? 'ar';
            res.redirect(`${env_1.env.WEB_APP_URL}/${locale}/google-callback`);
        }
        catch {
            res.redirect(`${env_1.env.WEB_APP_URL}/ar/login?error=oauth_failed`);
        }
    }
    async listSessions(user) {
        const sessions = await this.sessionService.listSessions(user.id, user.sessionId);
        return { success: true, data: { sessions } };
    }
    async revokeSession(user, sessionId) {
        const session = await this.sessionService.listSessions(user.id);
        const target = session.find((s) => s.id === sessionId);
        if (!target) {
            throw new auth_error_1.AuthError('FORBIDDEN', 'Session not found');
        }
        await this.sessionService.revokeSession(sessionId);
        return { success: true, data: { revoked: true } };
    }
    setRefreshCookie(res, rawRefreshToken) {
        res.cookie('refreshToken', rawRefreshToken, {
            httpOnly: true,
            secure: env_1.env.AUTH_COOKIE_SECURE,
            sameSite: 'lax',
            domain: env_1.env.AUTH_COOKIE_DOMAIN,
            path: '/',
            maxAge: env_1.env.JWT_REFRESH_TTL * 1000,
        });
    }
    clearRefreshCookie(res) {
        res.clearCookie('refreshToken', {
            domain: env_1.env.AUTH_COOKIE_DOMAIN,
            path: '/',
        });
    }
};
exports.AuthController = AuthController;
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.HttpCode)(201),
    (0, throttler_1.Throttle)({ default: { limit: 5, ttl: 60000 } }),
    (0, common_1.Post)('register'),
    __param(0, (0, common_1.Body)(new zod_validation_pipe_1.ZodValidationPipe(auth_schema_1.RegisterSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "register", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, throttler_1.Throttle)({ default: { limit: 5, ttl: 60000 } }),
    (0, common_1.Post)('login'),
    __param(0, (0, common_1.Body)(new zod_validation_pipe_1.ZodValidationPipe(auth_schema_1.LoginSchema))),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "login", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Post)('refresh'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "refresh", null);
__decorate([
    (0, common_1.Post)('logout'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "logout", null);
__decorate([
    (0, common_1.Post)('logout-all'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "logoutAll", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Post)('verify-email'),
    __param(0, (0, common_1.Body)(new zod_validation_pipe_1.ZodValidationPipe(auth_schema_1.VerifyEmailSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "verifyEmail", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, throttler_1.Throttle)({ default: { limit: 5, ttl: 60000 } }),
    (0, common_1.Post)('resend-verification'),
    __param(0, (0, common_1.Body)(new zod_validation_pipe_1.ZodValidationPipe(auth_schema_1.ResendVerificationSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "resendVerification", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, throttler_1.Throttle)({ default: { limit: 5, ttl: 60000 } }),
    (0, common_1.Post)('forgot-password'),
    __param(0, (0, common_1.Body)(new zod_validation_pipe_1.ZodValidationPipe(auth_schema_1.ForgotPasswordSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "forgotPassword", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Post)('reset-password'),
    __param(0, (0, common_1.Body)(new zod_validation_pipe_1.ZodValidationPipe(auth_schema_1.ResetPasswordSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "resetPassword", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.UseGuards)(google_auth_guard_1.GoogleAuthGuard),
    (0, common_1.Get)('google'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "googleRedirect", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.UseGuards)(google_auth_guard_1.GoogleAuthGuard),
    (0, common_1.Get)('google/callback'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "googleCallback", null);
__decorate([
    (0, common_1.Get)('sessions'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "listSessions", null);
__decorate([
    (0, common_1.Delete)('sessions/:id'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "revokeSession", null);
exports.AuthController = AuthController = __decorate([
    (0, common_1.Controller)('auth'),
    __metadata("design:paramtypes", [auth_service_1.AuthService,
        session_service_1.SessionService,
        token_service_1.TokenService])
], AuthController);
//# sourceMappingURL=auth.controller.js.map