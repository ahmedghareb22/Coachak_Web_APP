import { Body, Controller, Delete, Get, Post, Query } from '@nestjs/common';
import { IsIn, IsOptional, IsString } from 'class-validator';
import {
  CurrentUser,
  type AuthenticatedUser,
} from '../auth/decorators/current-user.decorator';
import { AiPipelineService } from './pipeline/ai-pipeline.service';
import { MemoryEngineService } from './memory/memory-engine.service';
import { RecommendationEngineService } from './recommendation/recommendation-engine.service';
import { PlannerEngineService } from './planner/planner-engine.service';
import { DiagnosticSchema } from './schemas/diagnostic.schema';
import { RecommendationTypeSchema } from './schemas/context.schema';

class RecommendationDto {
  @IsIn(RecommendationTypeSchema.options)
  type!: (typeof RecommendationTypeSchema.options)[number];

  @IsOptional()
  @IsString()
  situation?: string;
}

class StoreMemoryDto {
  @IsString()
  summary!: string;
}

@Controller('ai')
export class AiController {
  constructor(
    private readonly pipeline: AiPipelineService,
    private readonly memoryEngine: MemoryEngineService,
    private readonly recommendationEngine: RecommendationEngineService,
    private readonly plannerEngine: PlannerEngineService,
  ) {}

  @Post('diagnostic')
  async diagnostic(@CurrentUser() user: AuthenticatedUser) {
    const result = await this.pipeline.generate({
      userId: user.id,
      requestType: 'diagnostic.ping',
      schema: DiagnosticSchema,
    });
    return { success: true, data: result };
  }

  @Post('recommendations')
  async recommendations(
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: RecommendationDto,
  ) {
    const result = await this.recommendationEngine.generate(
      user.id,
      body.type,
      body.situation,
    );
    return { success: true, data: result };
  }

  @Get('daily-plan')
  async dailyPlan(
    @CurrentUser() user: AuthenticatedUser,
    @Query('date') date?: string,
  ) {
    const result = await this.plannerEngine.generateDailyPlan(user.id, date);
    return { success: true, data: result };
  }

  @Get('weekly-plan')
  async weeklyPlan(
    @CurrentUser() user: AuthenticatedUser,
    @Query('weekOf') weekOf?: string,
  ) {
    const result = await this.plannerEngine.generateWeeklyPlan(user.id, weekOf);
    return { success: true, data: result };
  }

  @Post('memory')
  async storeMemory(
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: StoreMemoryDto,
  ) {
    await this.memoryEngine.storeMemory(user.id, body.summary);
    return { success: true, data: { stored: true } };
  }

  @Get('memory')
  async getMemory(
    @CurrentUser() user: AuthenticatedUser,
    @Query('situation') situation: string,
  ) {
    const items = await this.memoryEngine.retrieveRelevant(user.id, situation);
    return { success: true, data: items };
  }

  @Delete('memory')
  async deleteMemory(@CurrentUser() user: AuthenticatedUser) {
    const deletedCount = await this.memoryEngine.deleteAllForUser(user.id);
    return { success: true, data: { deletedCount } };
  }
}
