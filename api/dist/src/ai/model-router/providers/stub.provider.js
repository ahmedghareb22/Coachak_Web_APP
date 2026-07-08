"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StubModelProvider = void 0;
const common_1 = require("@nestjs/common");
const stub_util_1 = require("../stub.util");
const zod_fill_util_1 = require("../zod-fill.util");
let StubModelProvider = class StubModelProvider {
    name = 'stub';
    failureMode;
    setFailureMode(mode) {
        this.failureMode = mode;
    }
    generateStructured(req) {
        this.throwIfFailureMode();
        const raw = (0, zod_fill_util_1.fillSchemaDeterministic)(req.schema, req.userPrompt);
        return Promise.resolve({
            raw,
            usage: {
                inputTokens: req.userPrompt.length,
                outputTokens: 64,
            },
            model: 'stub-v1',
        });
    }
    embed(text) {
        this.throwIfFailureMode();
        return Promise.resolve((0, stub_util_1.deterministicEmbed)(text));
    }
    throwIfFailureMode() {
        if (this.failureMode === 'timeout') {
            throw new Error('MODEL_TIMEOUT');
        }
        if (this.failureMode === 'unavailable') {
            throw new Error('MODEL_UNAVAILABLE');
        }
        if (this.failureMode === 'rateLimited') {
            throw new Error('MODEL_RATE_LIMITED');
        }
    }
};
exports.StubModelProvider = StubModelProvider;
exports.StubModelProvider = StubModelProvider = __decorate([
    (0, common_1.Injectable)()
], StubModelProvider);
//# sourceMappingURL=stub.provider.js.map