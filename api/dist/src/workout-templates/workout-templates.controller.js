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
exports.WorkoutTemplatesController = void 0;
const common_1 = require("@nestjs/common");
const current_user_decorator_1 = require("../auth/decorators/current-user.decorator");
const zod_validation_pipe_1 = require("../common/validation/zod-validation.pipe");
const template_schemas_1 = require("./schemas/template.schemas");
const workout_templates_service_1 = require("./workout-templates.service");
let WorkoutTemplatesController = class WorkoutTemplatesController {
    templatesService;
    constructor(templatesService) {
        this.templatesService = templatesService;
    }
    async list(user) {
        const data = await this.templatesService.list(user.id);
        return { success: true, data };
    }
    async create(user, body) {
        const data = await this.templatesService.create(user.id, body);
        return { success: true, data };
    }
    async getById(user, id) {
        const data = await this.templatesService.getById(user.id, id);
        return { success: true, data };
    }
    async update(user, id, body) {
        const data = await this.templatesService.update(user.id, id, body);
        return { success: true, data };
    }
    async duplicate(user, id) {
        const data = await this.templatesService.duplicate(user.id, id);
        return { success: true, data };
    }
    async delete(user, id) {
        const data = await this.templatesService.delete(user.id, id);
        return { success: true, data };
    }
    async getSchedule(user) {
        const data = await this.templatesService.getSchedule(user.id);
        return { success: true, data };
    }
    async upsertSchedule(user, weekday, body) {
        const data = await this.templatesService.upsertScheduleEntry(user.id, weekday, body);
        return { success: true, data };
    }
};
exports.WorkoutTemplatesController = WorkoutTemplatesController;
__decorate([
    (0, common_1.Get)('workout-templates'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WorkoutTemplatesController.prototype, "list", null);
__decorate([
    (0, common_1.Post)('workout-templates'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)(new zod_validation_pipe_1.ZodValidationPipe(template_schemas_1.CreateTemplateSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], WorkoutTemplatesController.prototype, "create", null);
__decorate([
    (0, common_1.Get)('workout-templates/:id'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], WorkoutTemplatesController.prototype, "getById", null);
__decorate([
    (0, common_1.Patch)('workout-templates/:id'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)(new zod_validation_pipe_1.ZodValidationPipe(template_schemas_1.UpdateTemplateSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], WorkoutTemplatesController.prototype, "update", null);
__decorate([
    (0, common_1.Post)('workout-templates/:id/duplicate'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], WorkoutTemplatesController.prototype, "duplicate", null);
__decorate([
    (0, common_1.Delete)('workout-templates/:id'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], WorkoutTemplatesController.prototype, "delete", null);
__decorate([
    (0, common_1.Get)('workout-schedule'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WorkoutTemplatesController.prototype, "getSchedule", null);
__decorate([
    (0, common_1.Put)('workout-schedule/:weekday'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('weekday')),
    __param(2, (0, common_1.Body)(new zod_validation_pipe_1.ZodValidationPipe(template_schemas_1.UpsertScheduleSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], WorkoutTemplatesController.prototype, "upsertSchedule", null);
exports.WorkoutTemplatesController = WorkoutTemplatesController = __decorate([
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [workout_templates_service_1.WorkoutTemplatesService])
], WorkoutTemplatesController);
//# sourceMappingURL=workout-templates.controller.js.map