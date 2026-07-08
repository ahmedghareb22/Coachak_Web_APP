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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppController = void 0;
const common_1 = require("@nestjs/common");
const env_1 = require("./config/env");
const public_decorator_1 = require("./auth/decorators/public.decorator");
let AppController = class AppController {
    root() {
        return {
            success: true,
            data: {
                service: 'Coachak API',
                milestone: 'AI Intelligence Platform',
                status: 'ok',
                basePath: '/api/v1',
                healthPath: '/api/v1/health',
                aiPaths: [
                    'POST /api/v1/ai/diagnostic',
                    'POST /api/v1/ai/recommendations',
                    'GET /api/v1/ai/daily-plan',
                    'GET /api/v1/ai/weekly-plan',
                    'POST /api/v1/ai/memory',
                    'GET /api/v1/ai/memory',
                    'DELETE /api/v1/ai/memory',
                ],
            },
        };
    }
    health() {
        return {
            success: true,
            data: {
                status: 'ok',
                provider: env_1.env.AI_MODEL_PROVIDER,
            },
        };
    }
};
exports.AppController = AppController;
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AppController.prototype, "root", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Get)('health'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AppController.prototype, "health", null);
exports.AppController = AppController = __decorate([
    (0, common_1.Controller)()
], AppController);
//# sourceMappingURL=app.controller.js.map