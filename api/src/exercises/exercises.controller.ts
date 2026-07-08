import { Controller, Delete, Get, Param, Post, Query } from '@nestjs/common';
import {
  CurrentUser,
  type AuthenticatedUser,
} from '../auth/decorators/current-user.decorator';
import { ZodValidationPipe } from '../common/validation/zod-validation.pipe';
import { ExercisesService } from './exercises.service';
import { ExerciseFiltersSchema } from './schemas/exercise-filters.schema';

@Controller('exercises')
export class ExercisesController {
  constructor(private readonly exercisesService: ExercisesService) {}

  @Get()
  async list(
    @CurrentUser() user: AuthenticatedUser,
    @Query(new ZodValidationPipe(ExerciseFiltersSchema)) query: unknown,
  ) {
    const data = await this.exercisesService.list(
      user.id,
      query as Parameters<ExercisesService['list']>[1],
    );
    return { success: true, data };
  }

  @Get(':id')
  async getById(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    const data = await this.exercisesService.getById(user.id, id);
    return { success: true, data };
  }

  @Post(':id/favorite')
  async favorite(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    const data = await this.exercisesService.favorite(user.id, id);
    return { success: true, data };
  }

  @Delete(':id/favorite')
  async unfavorite(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    const data = await this.exercisesService.unfavorite(user.id, id);
    return { success: true, data };
  }
}
