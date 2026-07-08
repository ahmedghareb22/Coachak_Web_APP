"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiError = void 0;
class AiError extends Error {
    code;
    requestType;
    constructor(code, message, requestType) {
        super(message);
        this.name = 'AiError';
        this.code = code;
        this.requestType = requestType;
    }
}
exports.AiError = AiError;
//# sourceMappingURL=ai-error.js.map