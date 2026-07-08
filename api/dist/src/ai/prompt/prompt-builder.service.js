"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PromptBuilderService = void 0;
const common_1 = require("@nestjs/common");
const ai_error_1 = require("../../common/errors/ai-error");
const registry_1 = require("./templates/registry");
require("./templates/diagnostic.template");
require("./templates/recommendation.template");
require("./templates/plan.template");
let PromptBuilderService = class PromptBuilderService {
    build(requestType, context, params) {
        const template = (0, registry_1.getTemplate)(requestType);
        if (!template) {
            throw new ai_error_1.AiError('PROMPT_BUILD_FAILED', `Unknown request type: ${requestType}`, requestType);
        }
        const { systemPrompt, userPrompt } = template.build(context, params);
        return {
            systemPrompt,
            userPrompt,
            schema: template.schema,
            version: template.version,
            requestType: template.requestType,
        };
    }
};
exports.PromptBuilderService = PromptBuilderService;
exports.PromptBuilderService = PromptBuilderService = __decorate([
    (0, common_1.Injectable)()
], PromptBuilderService);
//# sourceMappingURL=prompt-builder.service.js.map