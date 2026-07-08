import { Body, Controller, Get, Post } from '@nestjs/common';
import { z } from 'zod';
import { PrismaService } from '../database/prisma.service';
import { Roles } from '../auth/decorators/roles.decorator';
import { ZodValidationPipe } from '../common/validation/zod-validation.pipe';

const AdminExerciseSchema = z.object({
  name: z.string().min(1),
  category: z.string().optional(),
  muscleGroup: z.string().optional(),
  difficulty: z.string().optional(),
  instructions: z.string().optional(),
});

@Controller('admin')
@Roles('admin')
export class AdminController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('users')
  async listUsers() {
    const users = await this.prisma.user.findMany({
      take: 50,
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        emailVerified: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    return { success: true, data: { users } };
  }

  @Get('analytics')
  async analytics() {
    const [totalUsers, verifiedUsers] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { emailVerified: true } }),
    ]);
    return { success: true, data: { totalUsers, verifiedUsers } };
  }

  @Post('exercises')
  async createExercise(
    @Body(new ZodValidationPipe(AdminExerciseSchema))
    body: z.infer<typeof AdminExerciseSchema>,
  ) {
    const exercise = await this.prisma.exercise.create({ data: body });
    return { success: true, data: exercise };
  }
}
