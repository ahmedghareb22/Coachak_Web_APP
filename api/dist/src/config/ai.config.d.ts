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
export declare const aiConfig: (() => AiConfig) & import("@nestjs/config").ConfigFactoryKeyHost<AiConfig>;
export declare const AI_CONFIG_KEY: string | symbol;
