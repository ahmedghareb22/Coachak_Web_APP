"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiExceptionFilter = void 0;
const common_1 = require("@nestjs/common");
const ai_error_1 = require("./ai-error");
const STATUS_MAP = {
    MISSING_USER_CONTEXT: common_1.HttpStatus.BAD_REQUEST,
    MODEL_RATE_LIMITED: common_1.HttpStatus.TOO_MANY_REQUESTS,
    MODEL_UNAVAILABLE: common_1.HttpStatus.SERVICE_UNAVAILABLE,
    MODEL_TIMEOUT: common_1.HttpStatus.SERVICE_UNAVAILABLE,
    CONTEXT_ASSEMBLY_FAILED: common_1.HttpStatus.INTERNAL_SERVER_ERROR,
    PROMPT_BUILD_FAILED: common_1.HttpStatus.INTERNAL_SERVER_ERROR,
    OUTPUT_VALIDATION_FAILED: common_1.HttpStatus.INTERNAL_SERVER_ERROR,
    UNKNOWN_AI_ERROR: common_1.HttpStatus.INTERNAL_SERVER_ERROR,
};
let AiExceptionFilter = class AiExceptionFilter {
    catch(exception, host) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();
        const status = STATUS_MAP[exception.code] ?? common_1.HttpStatus.INTERNAL_SERVER_ERROR;
        response.status(status).json({
            success: false,
            error: {
                code: exception.code,
                message: exception.message,
                requestId: crypto.randomUUID(),
            },
        });
    }
};
exports.AiExceptionFilter = AiExceptionFilter;
exports.AiExceptionFilter = AiExceptionFilter = __decorate([
    (0, common_1.Catch)(ai_error_1.AiError)
], AiExceptionFilter);
//# sourceMappingURL=ai-exception.filter.js.map