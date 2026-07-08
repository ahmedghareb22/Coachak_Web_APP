import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import {
  CurrentUser,
  type AuthenticatedUser,
} from '../auth/decorators/current-user.decorator';
import { ZodValidationPipe } from '../common/validation/zod-validation.pipe';
import {
  CreateVisionSessionSchema,
  VisionSessionListQuerySchema,
} from './schemas/create-vision-session.schema';
import { VisionService } from './vision.service';

@Controller('vision/sessions')
export class VisionController {
  constructor(private readonly visionService: VisionService) {}

  @Post()
  @HttpCode(201)
  async create(
    @CurrentUser() user: AuthenticatedUser,
    @Body(new ZodValidationPipe(CreateVisionSessionSchema)) body: unknown,
  ) {
    const data = await this.visionService.createSummary(
      user.id,
      body as Parameters<VisionService['createSummary']>[1],
    );
    return { success: true, data };
  }

  @Get()
  async list(
    @CurrentUser() user: AuthenticatedUser,
    @Query(new ZodValidationPipe(VisionSessionListQuerySchema)) query: unknown,
  ) {
    const data = await this.visionService.listSummaries(
      user.id,
      query as Parameters<VisionService['listSummaries']>[1],
    );
    return { success: true, data };
  }

  @Get(':id')
  async getById(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    const data = await this.visionService.getSummary(user.id, id);
    return { success: true, data };
  }
}
