import { Module } from '@nestjs/common';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AppLoggerModule } from './common/logging/logger.module';
import { AiExceptionFilter } from './common/errors/ai-exception.filter';
import { AuthExceptionFilter } from './common/errors/auth-exception.filter';
import { PrismaModule } from './database/prisma.module';
import { RedisModule } from './redis/redis.module';
import { aiConfig } from './config/ai.config';
import { AiModule } from './ai/ai.module';
import { AppController } from './app.controller';
import { AuthModule } from './auth/auth.module';
import { EmailModule } from './email/email.module';
import { UsersModule } from './users/users.module';
import { AdminModule } from './admin/admin.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { NotificationsModule } from './notifications/notifications.module';
import { ExercisesModule } from './exercises/exercises.module';
import { WorkoutsModule } from './workouts/workouts.module';
import { WorkoutTemplatesModule } from './workout-templates/workout-templates.module';
import { PersonalRecordsModule } from './personal-records/personal-records.module';
import { VisionModule } from './vision/vision.module';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { RolesGuard } from './auth/guards/roles.guard';

@Module({
  imports: [
    AppLoggerModule,
    ConfigModule.forRoot({ isGlobal: true, load: [aiConfig] }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 20 }]),
    PrismaModule,
    RedisModule,
    EmailModule,
    AuthModule,
    UsersModule,
    AdminModule,
    AiModule,
    DashboardModule,
    NotificationsModule,
    ExercisesModule,
    WorkoutsModule,
    WorkoutTemplatesModule,
    PersonalRecordsModule,
    VisionModule,
  ],
  controllers: [AppController],
  providers: [
    { provide: APP_FILTER, useClass: AiExceptionFilter },
    { provide: APP_FILTER, useClass: AuthExceptionFilter },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
