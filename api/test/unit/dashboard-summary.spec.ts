import { DashboardService } from '../../src/dashboard/dashboard.service';
import { DashboardSummarySchema } from '../../src/dashboard/schemas/dashboard-summary.schema';

describe('DashboardService', () => {
  const prisma = {
    user: {
      findUniqueOrThrow: jest.fn(),
    },
    nutritionLog: {
      findMany: jest.fn(),
    },
    workout: {
      count: jest.fn(),
      findMany: jest.fn(),
    },
    habit: {
      findFirst: jest.fn(),
    },
    recoveryScore: {
      findMany: jest.fn(),
    },
  };

  const service = new DashboardService(prisma as never);

  beforeEach(() => {
    jest.clearAllMocks();
    prisma.user.findUniqueOrThrow.mockResolvedValue({
      id: 'user-1',
      fullName: 'Ahmed',
      age: 28,
      gender: 'male',
      heightCm: 180,
      weightKg: 85,
      goal: 'muscle_gain',
      activityLevel: 'moderate',
      workoutDays: ['sun', 'tue', 'thu'],
    });
    prisma.nutritionLog.findMany.mockResolvedValue([
      { calories: 400, protein: 30 },
      { calories: 500, protein: 40 },
    ]);
    prisma.workout.count.mockResolvedValue(1);
    prisma.workout.findMany.mockResolvedValue([
      { createdAt: new Date() },
      { createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    ]);
    prisma.habit.findFirst.mockResolvedValue({
      targetValue: 2500,
    });
    prisma.recoveryScore.findMany.mockResolvedValue([
      { score: 80, createdAt: new Date() },
      { score: 75, createdAt: new Date(Date.now() - 86400000) },
    ]);
  });

  it('returns schema-safe populated summary', async () => {
    const summary = await service.getSummary('user-1');
    expect(() => DashboardSummarySchema.parse(summary)).not.toThrow();
    expect(summary.calories.known).toBe(true);
    expect(summary.recovery.known).toBe(true);
  });

  it('returns empty known flags when no data exists', async () => {
    prisma.nutritionLog.findMany.mockResolvedValue([]);
    prisma.workout.count.mockResolvedValue(0);
    prisma.workout.findMany.mockResolvedValue([]);
    prisma.recoveryScore.findMany.mockResolvedValue([]);

    const summary = await service.getSummary('user-1');
    expect(summary.calories.known).toBe(false);
    expect(summary.recovery.known).toBe(false);
  });
});
