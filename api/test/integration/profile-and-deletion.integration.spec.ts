/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument */
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { PrismaService } from '../../src/database/prisma.service';
import { generateOpaqueToken, hashToken } from '../../src/auth/token-hash.util';
import { createIntegrationApp } from './test-app';

describe('Profile and deletion (integration)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const email = `profile-${Date.now()}@coachak.test`;
  const password = 'CoachakDemo123!';

  beforeAll(async () => {
    app = await createIntegrationApp();
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    await prisma.aiMemory.deleteMany({
      where: { user: { email } },
    });
    await prisma.authToken.deleteMany({
      where: { user: { email } },
    });
    await prisma.session.deleteMany({
      where: { user: { email } },
    });
    await prisma.user.deleteMany({ where: { email } });
    await app.close();
  });

  async function loginVerifiedUser() {
    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ email, password, fullName: 'Profile User' })
      .expect(201);

    const user = await prisma.user.findUnique({ where: { email } });
    const rawToken = generateOpaqueToken();
    await prisma.authToken.create({
      data: {
        userId: user!.id,
        type: 'email_verification',
        tokenHash: hashToken(rawToken),
        expiresAt: new Date(Date.now() + 86_400_000),
      },
    });

    await request(app.getHttpServer())
      .post('/api/v1/auth/verify-email')
      .send({ token: rawToken })
      .expect(201);

    const loginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email, password })
      .expect(201);

    return {
      accessToken: loginRes.body.data.accessToken as string,
      userId: user!.id,
    };
  }

  it('updates profile, validates input, and deletes account with memory cleanup', async () => {
    const { accessToken, userId } = await loginVerifiedUser();

    await request(app.getHttpServer())
      .put('/api/v1/users/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ fullName: 'Updated Name', age: 30 })
      .expect(200)
      .expect((res) => {
        expect(res.body.data.fullName).toBe('Updated Name');
        expect(res.body.data.age).toBe(30);
      });

    await request(app.getHttpServer())
      .put('/api/v1/users/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ age: 5 })
      .expect(422);

    await prisma.aiMemory.create({
      data: {
        userId,
        summary: 'integration test memory',
      },
    });

    await request(app.getHttpServer())
      .delete('/api/v1/users/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    const user = await prisma.user.findUnique({ where: { id: userId } });
    const sessions = await prisma.session.count({ where: { userId } });
    const memories = await prisma.aiMemory.count({ where: { userId } });

    expect(user).toBeNull();
    expect(sessions).toBe(0);
    expect(memories).toBe(0);
  });
});
