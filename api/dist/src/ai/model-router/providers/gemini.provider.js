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
exports.GeminiProvider = void 0;
const common_1 = require("@nestjs/common");
const generative_ai_1 = require("@google/generative-ai");
const ai_config_1 = require("../../../config/ai.config");
let GeminiProvider = class GeminiProvider {
    config;
    name = 'gemini';
    client;
    constructor(config) {
        this.config = config;
        this.client = new generative_ai_1.GoogleGenerativeAI(config.geminiApiKey);
    }
    async generateStructured(req) {
        try {
            const model = this.client.getGenerativeModel({
                model: this.config.modelName,
                generationConfig: {
                    temperature: req.generation?.temperature ?? this.config.generation.temperature,
                    maxOutputTokens: req.generation?.maxOutputTokens ??
                        this.config.generation.maxOutputTokens,
                    responseMimeType: 'application/json',
                    responseSchema: req.jsonSchema,
                },
            });
            const result = await model.generateContent({
                contents: [
                    {
                        role: 'user',
                        parts: [{ text: `${req.systemPrompt}\n\n${req.userPrompt}` }],
                    },
                ],
            });
            const text = result.response.text();
            const raw = JSON.parse(text);
            const usage = result.response.usageMetadata;
            return {
                raw,
                usage: {
                    inputTokens: usage?.promptTokenCount,
                    outputTokens: usage?.candidatesTokenCount,
                },
                model: this.config.modelName,
            };
        }
        catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            if (message.includes('429') || message.toLowerCase().includes('rate')) {
                throw new Error('MODEL_RATE_LIMITED');
            }
            if (message.toLowerCase().includes('timeout')) {
                throw new Error('MODEL_TIMEOUT');
            }
            throw new Error('MODEL_UNAVAILABLE');
        }
    }
    async embed(text) {
        try {
            const model = this.client.getGenerativeModel({
                model: this.config.embeddingModel,
            });
            const result = await model.embedContent(text);
            const values = result.embedding.values;
            if (values.length !== 768) {
                throw new Error('MODEL_UNAVAILABLE');
            }
            return values;
        }
        catch {
            throw new Error('MODEL_UNAVAILABLE');
        }
    }
};
exports.GeminiProvider = GeminiProvider;
exports.GeminiProvider = GeminiProvider = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(ai_config_1.AI_CONFIG_KEY)),
    __metadata("design:paramtypes", [Object])
], GeminiProvider);
//# sourceMappingURL=gemini.provider.js.map