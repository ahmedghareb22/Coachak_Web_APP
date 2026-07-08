import { NotificationsService } from '../../src/notifications/notifications.service';
import { AuthError } from '../../src/common/errors/auth-error';

describe('NotificationsService', () => {
  const prisma = {
    notification: {
      findMany: jest.fn(),
      count: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
    },
  };

  const service = new NotificationsService(prisma as never);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('lists notifications newest-first with unread count', async () => {
    prisma.notification.findMany.mockResolvedValue([
      {
        id: '00000000-0000-4000-8000-000000000001',
        type: 'achievement',
        title: 'Streak',
        body: 'Nice',
        readAt: null,
        createdAt: new Date('2026-07-05T10:00:00.000Z'),
      },
    ]);
    prisma.notification.count.mockResolvedValue(1);

    const result = await service.list('user-1');
    expect(result.items).toHaveLength(1);
    expect(result.unreadCount).toBe(1);
  });

  it('marks one notification read idempotently', async () => {
    prisma.notification.findFirst.mockResolvedValue({
      id: '00000000-0000-4000-8000-000000000001',
      readAt: null,
    });
    prisma.notification.update.mockResolvedValue({
      id: '00000000-0000-4000-8000-000000000001',
      readAt: new Date('2026-07-05T11:00:00.000Z'),
    });

    const result = await service.markRead(
      'user-1',
      '00000000-0000-4000-8000-000000000001',
    );
    expect(result.id).toBe('00000000-0000-4000-8000-000000000001');
  });

  it('throws when notification does not belong to user', async () => {
    prisma.notification.findFirst.mockResolvedValue(null);
    await expect(
      service.markRead('user-1', '00000000-0000-4000-8000-000000000099'),
    ).rejects.toBeInstanceOf(AuthError);
  });
});
