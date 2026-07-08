"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
require("dotenv/config");
const zod_1 = require("zod");
const envSchema = zod_1.z.object({
    DATABASE_URL: zod_1.z.string().min(1),
    REDIS_URL: zod_1.z.string().min(1),
    PORT: zod_1.z.coerce.number().default(3001),
    NODE_ENV: zod_1.z
        .enum(['development', 'test', 'production'])
        .default('development'),
    AI_MODEL_PROVIDER: zod_1.z.enum(['stub', 'gemini']).default('stub'),
    AI_MODEL_NAME: zod_1.z.string().default('gemini-2.0-flash'),
    AI_EMBEDDING_MODEL: zod_1.z.string().default('text-embedding-004'),
    GEMINI_API_KEY: zod_1.z.string().default(''),
    AI_GEN_TEMPERATURE: zod_1.z.coerce.number().default(0.4),
    AI_GEN_MAX_OUTPUT_TOKENS: zod_1.z.coerce.number().default(2048),
    AI_MODEL_TIMEOUT_MS: zod_1.z.coerce.number().default(15000),
    AI_REPAIR_ATTEMPTS: zod_1.z.coerce.number().default(1),
    JWT_ACCESS_SECRET: zod_1.z.string().default('dev-access-secret-change-me'),
    JWT_REFRESH_SECRET: zod_1.z.string().default('dev-refresh-secret-change-me'),
    JWT_ACCESS_TTL: zod_1.z.coerce.number().default(900),
    JWT_REFRESH_TTL: zod_1.z.coerce.number().default(2592000),
    AUTH_COOKIE_DOMAIN: zod_1.z.string().default('localhost'),
    AUTH_COOKIE_SECURE: zod_1.z.coerce.boolean().default(false),
    ARGON2_MEMORY_COST: zod_1.z.coerce.number().default(19456),
    ARGON2_TIME_COST: zod_1.z.coerce.number().default(2),
    EMAIL_PROVIDER: zod_1.z.enum(['stub', 'smtp']).default('stub'),
    EMAIL_FROM: zod_1.z.string().default('no-reply@coachak.app'),
    SMTP_HOST: zod_1.z.string().default(''),
    SMTP_PORT: zod_1.z.coerce.number().default(587),
    SMTP_USER: zod_1.z.string().default(''),
    SMTP_PASS: zod_1.z.string().default(''),
    GOOGLE_CLIENT_ID: zod_1.z.string().default(''),
    GOOGLE_CLIENT_SECRET: zod_1.z.string().default(''),
    GOOGLE_CALLBACK_URL: zod_1.z
        .string()
        .default('http://localhost:3001/api/v1/auth/google/callback'),
    EMAIL_VERIFICATION_TTL: zod_1.z.coerce.number().default(86400),
    PASSWORD_RESET_TTL: zod_1.z.coerce.number().default(3600),
    WEB_APP_URL: zod_1.z.string().default('http://localhost:3000'),
});
function parseEnv() {
    const result = envSchema.safeParse(process.env);
    if (!result.success) {
        const issues = result.error.issues
            .map((i) => `${i.path.join('.')}: ${i.message}`)
            .join('; ');
        throw new Error(`Invalid environment configuration: ${issues}`);
    }
    return result.data;
}
exports.env = parseEnv();
//# sourceMappingURL=env.js.map