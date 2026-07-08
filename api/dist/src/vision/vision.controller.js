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
exports.VisionController = void 0;
const common_1 = require("@nestjs/common");
const current_user_decorator_1 = require("../auth/decorators/current-user.decorator");
const zod_validation_pipe_1 = require("../common/validation/zod-validation.pipe");
const create_vision_session_schema_1 = require("./schemas/create-vision-session.schema");
const vision_service_1 = require("./vision.service");
let VisionController = class VisionController {
    visionService;
    constructor(visionService) {
        this.visionService = visionService;
    }
    async create(user, body) {
        const data = await this.visionService.createSummary(user.id, body);
        return { success: true, data };
    }
    async list(user, query) {
        const data = await this.visionService.listSummaries(user.id, query);
        return { success: true, data };
    }
    async getById(user, id) {
        const data = await this.visionService.getSummary(user.id, id);
        return { success: true, data };
    }
};
exports.VisionController = VisionController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(201),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)(new zod_validation_pipe_1.ZodValidationPipe(create_vision_session_schema_1.CreateVisionSessionSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], VisionController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)(new zod_validation_pipe_1.ZodValidationPipe(create_vision_session_schema_1.VisionSessionListQuerySchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], VisionController.prototype, "list", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], VisionController.prototype, "getById", null);
exports.VisionController = VisionController = __decorate([
    (0, common_1.Controller)('vision/sessions'),
    __metadata("design:paramtypes", [vision_service_1.VisionService])
], VisionController);
//# sourceMappingURL=vision.controller.js.map