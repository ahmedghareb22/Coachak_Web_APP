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
exports.ModelRouterService = void 0;
const common_1 = require("@nestjs/common");
const ai_config_1 = require("../../config/ai.config");
const gemini_provider_1 = require("./providers/gemini.provider");
const stub_provider_1 = require("./providers/stub.provider");
let ModelRouterService = class ModelRouterService {
    active;
    constructor(config, stubProvider, geminiProvider) {
        this.active = config.provider === 'gemini' ? geminiProvider : stubProvider;
    }
    async generateStructured(req) {
        return this.active.generateStructured(req);
    }
    async embed(text) {
        return this.active.embed(text);
    }
};
exports.ModelRouterService = ModelRouterService;
exports.ModelRouterService = ModelRouterService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(ai_config_1.AI_CONFIG_KEY)),
    __metadata("design:paramtypes", [Object, stub_provider_1.StubModelProvider,
        gemini_provider_1.GeminiProvider])
], ModelRouterService);
//# sourceMappingURL=model-router.service.js.map