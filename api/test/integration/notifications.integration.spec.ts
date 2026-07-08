/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-assignment */
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import * as argon2 from 'argon2';
import { PrismaService } from '../../src/database/prisma.service';
import { createIntegrationApp } from './test-app';

describe('Notifications (integration)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let accessToken = '';
  let userId = '';
  let notificationId = '';

  beforeAll(async () => {
    app = await createIntegrationApp();
    prisma = app.get(PrismaService);

    const passwordHash = await argon2.hash('CoachakDemo123!', {
      type: argon2.argon2id,
    });

    const user = await prisma.user.upsert({
      where: { email: 'rich@coachak.test' },
      update: {},
      create: {
        email: 'rich@coachak.test',
        fullName: 'Ahmed Rich',
        passwordHash,
        emailVerified: true,
        onboardingCompletedAt: new Date(),
      },
    });
    userId = user.id;

    await prisma.notification.deleteMany({ where: { userId } });
    const notification = await prisma.notification.create({
      data: {
        userId,
        type: 'achievement',
        title: 'Test notification',
        body: 'Body',
      },
    });
    notificationId = notification.id;

    const loginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'rich@coachak.test', password: 'CoachakDemo123!' })
      .expect(201);
    accessToken = loginRes.body.data.accessToken;
  });

  afterAll(async () => {
    await prisma.notification.deleteMany({ where: { userId } });
    await app.close();
  });

  it('lists notifications with unread count', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/notifications')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(res.body.data.items.length).toBeGreaterThan(0);
    expect(res.body.data.unreadCount).toBeGreaterThan(0);
  });

  it('marks one notification as read', async () => {
    await request(app.getHttpServer())
      .patch(`/api/v1/notifications/${notificationId}/read`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);
  });

  it('returns 404 for another users notification', async () => {
    const otherUser = await prisma.user.create({
      data: {
        email: `notify-${Date.now()}@coachak.test`,
        fullName: 'Notify User',
        passwordHash: 'hash',
      },
    });
    const otherNotification = await prisma.notification.create({
      data: {
        userId: otherUser.id,
        type: 'system',
        title: 'Private',
      },
    });

    await request(app.getHttpServer())
      .patch(`/api/v1/notifications/${otherNotification.id}/read`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(404);

    await prisma.notification.deleteMany({ where: { userId: otherUser.id } });
    await prisma.user.delete({ where: { id: otherUser.id } });
  });
});
