"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AI_CONFIG_KEY = exports.aiConfig = void 0;
const config_1 = require("@nestjs/config");
const env_1 = require("./env");
exports.aiConfig = (0, config_1.registerAs)('ai', () => ({
    provider: env_1.env.AI_MODEL_PROVIDER,
    modelName: env_1.env.AI_MODEL_NAME,
    embeddingModel: env_1.env.AI_EMBEDDING_MODEL,
    geminiApiKey: env_1.env.GEMINI_API_KEY,
    generation: {
        temperature: env_1.env.AI_GEN_TEMPERATURE,
        maxOutputTokens: env_1.env.AI_GEN_MAX_OUTPUT_TOKENS,
        timeoutMs: env_1.env.AI_MODEL_TIMEOUT_MS,
    },
    repairAttempts: env_1.env.AI_REPAIR_ATTEMPTS,
}));
exports.AI_CONFIG_KEY = exports.aiConfig.KEY;
//# sourceMappingURL=ai.config.js.map