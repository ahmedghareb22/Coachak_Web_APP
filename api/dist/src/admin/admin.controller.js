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
exports.AdminController = void 0;
const common_1 = require("@nestjs/common");
const zod_1 = require("zod");
const prisma_service_1 = require("../database/prisma.service");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
const zod_validation_pipe_1 = require("../common/validation/zod-validation.pipe");
const AdminExerciseSchema = zod_1.z.object({
    name: zod_1.z.string().min(1),
    category: zod_1.z.string().optional(),
    muscleGroup: zod_1.z.string().optional(),
    difficulty: zod_1.z.string().optional(),
    instructions: zod_1.z.string().optional(),
});
let AdminController = class AdminController {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async listUsers() {
        const users = await this.prisma.user.findMany({
            take: 50,
            select: {
                id: true,
                email: true,
                fullName: true,
                role: true,
                emailVerified: true,
                createdAt: true,
            },
            orderBy: { createdAt: 'desc' },
        });
        return { success: true, data: { users } };
    }
    async analytics() {
        const [totalUsers, verifiedUsers] = await Promise.all([
            this.prisma.user.count(),
            this.prisma.user.count({ where: { emailVerified: true } }),
        ]);
        return { success: true, data: { totalUsers, verifiedUsers } };
    }
    async createExercise(body) {
        const exercise = await this.prisma.exercise.create({ data: body });
        return { success: true, data: exercise };
    }
};
exports.AdminController = AdminController;
__decorate([
    (0, common_1.Get)('users'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "listUsers", null);
__decorate([
    (0, common_1.Get)('analytics'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "analytics", null);
__decorate([
    (0, common_1.Post)('exercises'),
    __param(0, (0, common_1.Body)(new zod_validation_pipe_1.ZodValidationPipe(AdminExerciseSchema))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "createExercise", null);
exports.AdminController = AdminController = __decorate([
    (0, common_1.Controller)('admin'),
    (0, roles_decorator_1.Roles)('admin'),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AdminController);
//# sourceMappingURL=admin.controller.js.map