/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument */
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { PrismaService } from '../../src/database/prisma.service';
import { ContextEngineService } from '../../src/ai/context/context-engine.service';
import { getProfile } from '../../src/ai/context/sources/profile.source';
import { generateOpaqueToken, hashToken } from '../../src/auth/token-hash.util';
import { createIntegrationApp } from './test-app';

describe('Onboarding (integration)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const email = `onboarding-${Date.now()}@coachak.test`;
  const password = 'CoachakDemo123!';

  beforeAll(async () => {
    app = await createIntegrationApp();
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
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
      .send({ email, password, fullName: 'Onboarding User' })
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

  it('tracks onboarding progress and feeds the context engine', async () => {
    const { accessToken, userId } = await loginVerifiedUser();

    const initial = await request(app.getHttpServer())
      .get('/api/v1/users/me/onboarding')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(initial.body.data.completed).toBe(false);
    expect(initial.body.data.missing).toEqual(
      expect.arrayContaining(['goal', 'experienceLevel', 'workoutDays']),
    );

    await request(app.getHttpServer())
      .put('/api/v1/users/me/onboarding')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ goal: 'muscle_gain' })
      .expect(200)
      .expect((res) => {
        expect(res.body.data.completed).toBe(false);
      });

    await request(app.getHttpServer())
      .put('/api/v1/users/me/onboarding')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        goal: 'muscle_gain',
        experienceLevel: 'intermediate',
        workoutDays: ['sun', 'tue'],
      })
      .expect(200)
      .expect((res) => {
        expect(res.body.data.completed).toBe(true);
      });

    const contextEngine = app.get(ContextEngineService);
    const context = await contextEngine.assembleContext(userId, 'ar');
    expect(context.goals.primaryGoal).toBe('muscle_gain');

    const profile = await getProfile(prisma, userId);
    expect(profile.experienceLevel).toBe('intermediate');
    expect(profile.workoutDays).toEqual(['sun', 'tue']);
  });
});
