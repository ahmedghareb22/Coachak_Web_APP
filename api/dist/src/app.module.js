"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const config_1 = require("@nestjs/config");
const throttler_1 = require("@nestjs/throttler");
const logger_module_1 = require("./common/logging/logger.module");
const ai_exception_filter_1 = require("./common/errors/ai-exception.filter");
const auth_exception_filter_1 = require("./common/errors/auth-exception.filter");
const prisma_module_1 = require("./database/prisma.module");
const redis_module_1 = require("./redis/redis.module");
const ai_config_1 = require("./config/ai.config");
const ai_module_1 = require("./ai/ai.module");
const app_controller_1 = require("./app.controller");
const auth_module_1 = require("./auth/auth.module");
const email_module_1 = require("./email/email.module");
const users_module_1 = require("./users/users.module");
const admin_module_1 = require("./admin/admin.module");
const dashboard_module_1 = require("./dashboard/dashboard.module");
const notifications_module_1 = require("./notifications/notifications.module");
const exercises_module_1 = require("./exercises/exercises.module");
const workouts_module_1 = require("./workouts/workouts.module");
const workout_templates_module_1 = require("./workout-templates/workout-templates.module");
const personal_records_module_1 = require("./personal-records/personal-records.module");
const vision_module_1 = require("./vision/vision.module");
const jwt_auth_guard_1 = require("./auth/guards/jwt-auth.guard");
const roles_guard_1 = require("./auth/guards/roles.guard");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            logger_module_1.AppLoggerModule,
            config_1.ConfigModule.forRoot({ isGlobal: true, load: [ai_config_1.aiConfig] }),
            throttler_1.ThrottlerModule.forRoot([{ ttl: 60000, limit: 20 }]),
            prisma_module_1.PrismaModule,
            redis_module_1.RedisModule,
            email_module_1.EmailModule,
            auth_module_1.AuthModule,
            users_module_1.UsersModule,
            admin_module_1.AdminModule,
            ai_module_1.AiModule,
            dashboard_module_1.DashboardModule,
            notifications_module_1.NotificationsModule,
            exercises_module_1.ExercisesModule,
            workouts_module_1.WorkoutsModule,
            workout_templates_module_1.WorkoutTemplatesModule,
            personal_records_module_1.PersonalRecordsModule,
            vision_module_1.VisionModule,
        ],
        controllers: [app_controller_1.AppController],
        providers: [
            { provide: core_1.APP_FILTER, useClass: ai_exception_filter_1.AiExceptionFilter },
            { provide: core_1.APP_FILTER, useClass: auth_exception_filter_1.AuthExceptionFilter },
            { provide: core_1.APP_GUARD, useClass: jwt_auth_guard_1.JwtAuthGuard },
            { provide: core_1.APP_GUARD, useClass: roles_guard_1.RolesGuard },
            { provide: core_1.APP_GUARD, useClass: throttler_1.ThrottlerGuard },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map