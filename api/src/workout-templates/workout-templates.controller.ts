import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
} from '@nestjs/common';
import {
  CurrentUser,
  type AuthenticatedUser,
} from '../auth/decorators/current-user.decorator';
import { ZodValidationPipe } from '../common/validation/zod-validation.pipe';
import {
  CreateTemplateSchema,
  UpdateTemplateSchema,
  UpsertScheduleSchema,
} from './schemas/template.schemas';
import { WorkoutTemplatesService } from './workout-templates.service';

@Controller()
export class WorkoutTemplatesController {
  constructor(private readonly templatesService: WorkoutTemplatesService) {}

  @Get('workout-templates')
  async list(@CurrentUser() user: AuthenticatedUser) {
    const data = await this.templatesService.list(user.id);
    return { success: true, data };
  }

  @Post('workout-templates')
  async create(
    @CurrentUser() user: AuthenticatedUser,
    @Body(new ZodValidationPipe(CreateTemplateSchema)) body: unknown,
  ) {
    const data = await this.templatesService.create(
      user.id,
      body as Parameters<WorkoutTemplatesService['create']>[1],
    );
    return { success: true, data };
  }

  @Get('workout-templates/:id')
  async getById(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    const data = await this.templatesService.getById(user.id, id);
    return { success: true, data };
  }

  @Patch('workout-templates/:id')
  async update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(UpdateTemplateSchema)) body: unknown,
  ) {
    const data = await this.templatesService.update(
      user.id,
      id,
      body as Parameters<WorkoutTemplatesService['update']>[2],
    );
    return { success: true, data };
  }

  @Post('workout-templates/:id/duplicate')
  async duplicate(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    const data = await this.templatesService.duplicate(user.id, id);
    return { success: true, data };
  }

  @Delete('workout-templates/:id')
  async delete(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    const data = await this.templatesService.delete(user.id, id);
    return { success: true, data };
  }

  @Get('workout-schedule')
  async getSchedule(@CurrentUser() user: AuthenticatedUser) {
    const data = await this.templatesService.getSchedule(user.id);
    return { success: true, data };
  }

  @Put('workout-schedule/:weekday')
  async upsertSchedule(
    @CurrentUser() user: AuthenticatedUser,
    @Param('weekday') weekday: string,
    @Body(new ZodValidationPipe(UpsertScheduleSchema)) body: unknown,
  ) {
    const data = await this.templatesService.upsertScheduleEntry(
      user.id,
      weekday,
      body as Parameters<WorkoutTemplatesService['upsertScheduleEntry']>[2],
    );
    return { success: true, data };
  }
}
