import { Injectable } from '@nestjs/common';
import { AiPipelineService } from '../pipeline/ai-pipeline.service';
import {
  DailyPlan,
  DailyPlanSchema,
  WeeklyPlan,
  WeeklyPlanSchema,
} from '../schemas/plan.schema';

@Injectable()
export class PlannerEngineService {
  constructor(private readonly pipeline: AiPipelineService) {}

  async generateDailyPlan(userId: string, date?: string) {
    return this.pipeline.generate<DailyPlan>({
      userId,
      requestType: 'plan.daily',
      params: { date },
      schema: DailyPlanSchema,
    });
  }

  async generateWeeklyPlan(userId: string, weekOf?: string) {
    return this.pipeline.generate<WeeklyPlan>({
      userId,
      requestType: 'plan.weekly',
      params: { weekOf },
      schema: WeeklyPlanSchema,
    });
  }
}
