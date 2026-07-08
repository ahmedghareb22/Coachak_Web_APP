"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResendVerificationSchema = exports.VerifyEmailSchema = exports.ResetPasswordSchema = exports.ForgotPasswordSchema = exports.LoginSchema = exports.RegisterSchema = void 0;
const zod_1 = require("zod");
exports.RegisterSchema = zod_1.z.object({
    email: zod_1.z.string().email().toLowerCase(),
    password: zod_1.z.string().min(8),
    fullName: zod_1.z.string().min(1).max(100),
});
exports.LoginSchema = zod_1.z.object({
    email: zod_1.z.string().email().toLowerCase(),
    password: zod_1.z.string().min(1),
});
exports.ForgotPasswordSchema = zod_1.z.object({
    email: zod_1.z.string().email().toLowerCase(),
});
exports.ResetPasswordSchema = zod_1.z.object({
    token: zod_1.z.string().min(1),
    password: zod_1.z.string().min(8),
});
exports.VerifyEmailSchema = zod_1.z.object({
    token: zod_1.z.string().min(1),
});
exports.ResendVerificationSchema = zod_1.z.object({
    email: zod_1.z.string().email().toLowerCase(),
});
//# sourceMappingURL=auth.schema.js.map