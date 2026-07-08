import { Body, Controller, Delete, Get, Put } from '@nestjs/common';
import { ZodValidationPipe } from '../common/validation/zod-validation.pipe';
import {
  CurrentUser,
  type AuthenticatedUser,
} from '../auth/decorators/current-user.decorator';
import { UsersService } from './users.service';
import {
  UpdateOnboardingSchema,
  UpdateProfileSchema,
  type UpdateOnboardingDto,
  type UpdateProfileDto,
} from './schemas/user.schema';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  async getProfile(@CurrentUser() user: AuthenticatedUser) {
    const profile = await this.usersService.getProfile(user.id);
    return { success: true, data: profile };
  }

  @Put('me')
  async updateProfile(
    @CurrentUser() user: AuthenticatedUser,
    @Body(new ZodValidationPipe(UpdateProfileSchema)) dto: UpdateProfileDto,
  ) {
    const profile = await this.usersService.updateProfile(user.id, dto);
    return { success: true, data: profile };
  }

  @Get('me/onboarding')
  async getOnboarding(@CurrentUser() user: AuthenticatedUser) {
    const onboarding = await this.usersService.getOnboarding(user.id);
    return { success: true, data: onboarding };
  }

  @Put('me/onboarding')
  async updateOnboarding(
    @CurrentUser() user: AuthenticatedUser,
    @Body(new ZodValidationPipe(UpdateOnboardingSchema))
    dto: UpdateOnboardingDto,
  ) {
    const onboarding = await this.usersService.updateOnboarding(user.id, dto);
    return { success: true, data: onboarding };
  }

  @Delete('me')
  async deleteAccount(@CurrentUser() user: AuthenticatedUser) {
    await this.usersService.deleteAccount(user.id);
    return { success: true, data: { deleted: true } };
  }
}
