import { WorkoutTemplatesController } from '../../src/workout-templates/workout-templates.controller';

describe('Workout templates controller contract (integration)', () => {
  const user = {
    id: 'user-1',
    email: 'user@example.com',
    role: 'user',
  } as never;
  const service = {
    list: jest.fn().mockResolvedValue({ items: [] }),
    create: jest
      .fn()
      .mockResolvedValue({ id: 'tpl-1', name: 'Push', items: [] }),
    getById: jest
      .fn()
      .mockResolvedValue({ id: 'tpl-1', name: 'Push', items: [] }),
    update: jest
      .fn()
      .mockResolvedValue({ id: 'tpl-1', name: 'Pull', items: [] }),
    duplicate: jest
      .fn()
      .mockResolvedValue({ id: 'tpl-2', name: 'Push (Copy)', items: [] }),
    delete: jest.fn().mockResolvedValue({ deleted: true }),
    getSchedule: jest.fn().mockResolvedValue({ workoutDays: [], entries: [] }),
    upsertScheduleEntry: jest
      .fn()
      .mockResolvedValue({ weekday: 'mon', templateId: null }),
  };

  const controller = new WorkoutTemplatesController(service as never);

  it('wraps list responses in the API envelope', async () => {
    await expect(controller.list(user)).resolves.toEqual({
      success: true,
      data: { items: [] },
    });
  });

  it('passes user ownership to schedule updates', async () => {
    await controller.upsertSchedule(user, 'mon', { templateId: null });

    expect(service.upsertScheduleEntry).toHaveBeenCalledWith('user-1', 'mon', {
      templateId: null,
    });
  });
});
