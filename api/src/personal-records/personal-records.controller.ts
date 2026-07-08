import { Controller, Get, Query } from '@nestjs/common';
import {
  CurrentUser,
  type AuthenticatedUser,
} from '../auth/decorators/current-user.decorator';
import { PersonalRecordsService } from '../workouts/personal-records.service';

@Controller('personal-records')
export class PersonalRecordsController {
  constructor(
    private readonly personalRecordsService: PersonalRecordsService,
  ) {}

  @Get()
  async list(
    @CurrentUser() user: AuthenticatedUser,
    @Query('exerciseId') exerciseId?: string,
  ) {
    const data = await this.personalRecordsService.list(user.id, exerciseId);
    return { success: true, data };
  }
}
