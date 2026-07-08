"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var StubEmailProvider_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailService = exports.SmtpEmailProvider = exports.StubEmailProvider = void 0;
const common_1 = require("@nestjs/common");
const nodemailer = __importStar(require("nodemailer"));
const env_1 = require("../config/env");
let StubEmailProvider = StubEmailProvider_1 = class StubEmailProvider {
    logger = new common_1.Logger(StubEmailProvider_1.name);
    sendVerificationEmail(to, link, locale) {
        this.logger.log(`[stub-email] verification (${locale}) for ${to}: ${link}`);
        return Promise.resolve();
    }
    sendPasswordResetEmail(to, link, locale) {
        this.logger.log(`[stub-email] password reset (${locale}) for ${to}: ${link}`);
        return Promise.resolve();
    }
};
exports.StubEmailProvider = StubEmailProvider;
exports.StubEmailProvider = StubEmailProvider = StubEmailProvider_1 = __decorate([
    (0, common_1.Injectable)()
], StubEmailProvider);
let SmtpEmailProvider = class SmtpEmailProvider {
    transporter = nodemailer.createTransport({
        host: env_1.env.SMTP_HOST,
        port: env_1.env.SMTP_PORT,
        secure: env_1.env.SMTP_PORT === 465,
        auth: env_1.env.SMTP_USER && env_1.env.SMTP_PASS
            ? { user: env_1.env.SMTP_USER, pass: env_1.env.SMTP_PASS }
            : undefined,
    });
    async sendVerificationEmail(to, link, locale) {
        const subject = locale === 'ar'
            ? 'تأكيد بريدك الإلكتروني — Coachak'
            : 'Verify your email — Coachak';
        await this.transporter.sendMail({
            from: env_1.env.EMAIL_FROM,
            to,
            subject,
            html: `<p>${locale === 'ar' ? 'اضغط لتأكيد بريدك:' : 'Click to verify your email:'}</p><p><a href="${link}">${link}</a></p>`,
        });
    }
    async sendPasswordResetEmail(to, link, locale) {
        const subject = locale === 'ar'
            ? 'إعادة تعيين كلمة المرور — Coachak'
            : 'Reset your password — Coachak';
        await this.transporter.sendMail({
            from: env_1.env.EMAIL_FROM,
            to,
            subject,
            html: `<p>${locale === 'ar' ? 'اضغط لإعادة تعيين كلمة المرور:' : 'Click to reset your password:'}</p><p><a href="${link}">${link}</a></p>`,
        });
    }
};
exports.SmtpEmailProvider = SmtpEmailProvider;
exports.SmtpEmailProvider = SmtpEmailProvider = __decorate([
    (0, common_1.Injectable)()
], SmtpEmailProvider);
let EmailService = class EmailService {
    stubProvider;
    smtpProvider;
    active;
    constructor(stubProvider, smtpProvider) {
        this.stubProvider = stubProvider;
        this.smtpProvider = smtpProvider;
        this.active =
            env_1.env.EMAIL_PROVIDER === 'smtp' ? this.smtpProvider : this.stubProvider;
    }
    sendVerificationEmail(to, link, locale = 'ar') {
        return this.active.sendVerificationEmail(to, link, locale);
    }
    sendPasswordResetEmail(to, link, locale = 'ar') {
        return this.active.sendPasswordResetEmail(to, link, locale);
    }
};
exports.EmailService = EmailService;
exports.EmailService = EmailService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [StubEmailProvider,
        SmtpEmailProvider])
], EmailService);
//# sourceMappingURL=email.service.js.map