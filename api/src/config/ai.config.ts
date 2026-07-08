import { registerAs } from '@nestjs/config';
import { env } from './env';

export interface AiConfig {
  provider: 'stub' | 'gemini';
  modelName: string;
  embeddingModel: string;
  geminiApiKey: string;
  generation: {
    temperature: number;
    maxOutputTokens: number;
    timeoutMs: number;
  };
  repairAttempts: number;
}

export const aiConfig = registerAs('ai', (): AiConfig => ({
  provider: env.AI_MODEL_PROVIDER,
  modelName: env.AI_MODEL_NAME,
  embeddingModel: env.AI_EMBEDDING_MODEL,
  geminiApiKey: env.GEMINI_API_KEY,
  generation: {
    temperature: env.AI_GEN_TEMPERATURE,
    maxOutputTokens: env.AI_GEN_MAX_OUTPUT_TOKENS,
    timeoutMs: env.AI_MODEL_TIMEOUT_MS,
  },
  repairAttempts: env.AI_REPAIR_ATTEMPTS,
}));

export const AI_CONFIG_KEY = aiConfig.KEY;
