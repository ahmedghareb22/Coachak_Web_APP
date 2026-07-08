import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  CurrentUser,
  type AuthenticatedUser,
} from '../auth/decorators/current-user.decorator';
import { ZodValidationPipe } from '../common/validation/zod-validation.pipe';
import {
  CompleteWorkoutSchema,
  CreateWorkoutSchema,
  LogSetSchema,
  UpdateSessionExercisesSchema,
  WorkoutHistoryQuerySchema,
} from './schemas/workout.schemas';
import { WorkoutsService } from './workouts.service';

@Controller('workouts')
export class WorkoutsController {
  constructor(private readonly workoutsService: WorkoutsService) {}

  @Get('active')
  async getActive(@CurrentUser() user: AuthenticatedUser) {
    const data = await this.workoutsService.getActive(user.id);
    return { success: true, data };
  }

  @Post()
  async create(
    @CurrentUser() user: AuthenticatedUser,
    @Body(new ZodValidationPipe(CreateWorkoutSchema)) body: unknown,
  ) {
    const data = await this.workoutsService.create(
      user.id,
      body as Parameters<WorkoutsService['create']>[1],
    );
    return { success: true, data };
  }

  @Get()
  async listHistory(
    @CurrentUser() user: AuthenticatedUser,
    @Query(new ZodValidationPipe(WorkoutHistoryQuerySchema)) query: unknown,
  ) {
    const data = await this.workoutsService.listHistory(
      user.id,
      query as Parameters<WorkoutsService['listHistory']>[1],
    );
    return { success: true, data };
  }

  @Get(':id')
  async getById(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    const data = await this.workoutsService.getById(user.id, id);
    return { success: true, data };
  }

  @Post(':id/sets')
  async logSet(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(LogSetSchema)) body: unknown,
  ) {
    const data = await this.workoutsService.logSet(
      user.id,
      id,
      body as Parameters<WorkoutsService['logSet']>[2],
    );
    return { success: true, data };
  }

  @Patch(':id/exercises')
  async updateExercises(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(UpdateSessionExercisesSchema)) body: unknown,
  ) {
    const data = await this.workoutsService.updateExercises(
      user.id,
      id,
      body as Parameters<WorkoutsService['updateExercises']>[2],
    );
    return { success: true, data };
  }

  @Post(':id/complete')
  async complete(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(CompleteWorkoutSchema)) body: unknown,
  ) {
    const data = await this.workoutsService.complete(
      user.id,
      id,
      body as Parameters<WorkoutsService['complete']>[2],
    );
    return { success: true, data };
  }

  @Post(':id/abandon')
  async abandon(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    const data = await this.workoutsService.abandon(user.id, id);
    return { success: true, data };
  }
}
