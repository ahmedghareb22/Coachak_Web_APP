import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  REDIS_URL: z.string().min(1),
  PORT: z.coerce.number().default(3001),
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  AI_MODEL_PROVIDER: z.enum(['stub', 'gemini']).default('stub'),
  AI_MODEL_NAME: z.string().default('gemini-2.0-flash'),
  AI_EMBEDDING_MODEL: z.string().default('text-embedding-004'),
  GEMINI_API_KEY: z.string().default(''),
  AI_GEN_TEMPERATURE: z.coerce.number().default(0.4),
  AI_GEN_MAX_OUTPUT_TOKENS: z.coerce.number().default(2048),
  AI_MODEL_TIMEOUT_MS: z.coerce.number().default(15000),
  AI_REPAIR_ATTEMPTS: z.coerce.number().default(1),
  JWT_ACCESS_SECRET: z.string().default('dev-access-secret-change-me'),
  JWT_REFRESH_SECRET: z.string().default('dev-refresh-secret-change-me'),
  JWT_ACCESS_TTL: z.coerce.number().default(900),
  JWT_REFRESH_TTL: z.coerce.number().default(2592000),
  AUTH_COOKIE_DOMAIN: z.string().default('localhost'),
  AUTH_COOKIE_SECURE: z.coerce.boolean().default(false),
  ARGON2_MEMORY_COST: z.coerce.number().default(19456),
  ARGON2_TIME_COST: z.coerce.number().default(2),
  EMAIL_PROVIDER: z.enum(['stub', 'smtp']).default('stub'),
  EMAIL_FROM: z.string().default('no-reply@coachak.app'),
  SMTP_HOST: z.string().default(''),
  SMTP_PORT: z.coerce.number().default(587),
  SMTP_USER: z.string().default(''),
  SMTP_PASS: z.string().default(''),
  GOOGLE_CLIENT_ID: z.string().default(''),
  GOOGLE_CLIENT_SECRET: z.string().default(''),
  GOOGLE_CALLBACK_URL: z
    .string()
    .default('http://localhost:3001/api/v1/auth/google/callback'),
  EMAIL_VERIFICATION_TTL: z.coerce.number().default(86400),
  PASSWORD_RESET_TTL: z.coerce.number().default(3600),
  WEB_APP_URL: z.string().default('http://localhost:3000'),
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

export const env = parseEnv();
export type Env = z.infer<typeof envSchema>;
