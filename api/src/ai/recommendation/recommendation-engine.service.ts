import { Injectable } from '@nestjs/common';
import { AiPipelineService } from '../pipeline/ai-pipeline.service';
import {
  Recommendation,
  RecommendationSchema,
} from '../schemas/recommendation.schema';
import { RecommendationType } from '../schemas/context.schema';

@Injectable()
export class RecommendationEngineService {
  constructor(private readonly pipeline: AiPipelineService) {}

  async generate(userId: string, type: RecommendationType, situation?: string) {
    return this.pipeline.generate<Recommendation>({
      userId,
      requestType: `recommendation.${type}`,
      situation,
      schema: RecommendationSchema,
    });
  }
}
