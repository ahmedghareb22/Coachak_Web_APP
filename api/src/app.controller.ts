import { Controller, Get } from '@nestjs/common';
import { env } from './config/env';
import { Public } from './auth/decorators/public.decorator';

@Controller()
export class AppController {
  @Public()
  @Get()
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

  @Public()
  @Get('health')
  health() {
    return {
      success: true,
      data: {
        status: 'ok',
        provider: env.AI_MODEL_PROVIDER,
      },
    };
  }
}
