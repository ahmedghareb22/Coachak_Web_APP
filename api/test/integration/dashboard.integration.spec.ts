/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-assignment */
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import * as argon2 from 'argon2';
import { PrismaService } from '../../src/database/prisma.service';
import { AiPipelineService } from '../../src/ai/pipeline/ai-pipeline.service';
import { createIntegrationApp } from './test-app';

describe('Dashboard summary (integration)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let accessToken = '';
  let richUserId = '';

  beforeAll(async () => {
    app = await createIntegrationApp();
    prisma = app.get(PrismaService);

    const passwordHash = await argon2.hash('CoachakDemo123!', {
      type: argon2.argon2id,
    });

    const richUser = await prisma.user.upsert({
      where: { email: 'rich@coachak.test' },
      update: {},
      create: {
        email: 'rich@coachak.test',
        fullName: 'Ahmed Rich',
        passwordHash,
        emailVerified: true,
        onboardingCompletedAt: new Date(),
        age: 28,
        gender: 'male',
        heightCm: 180,
        weightKg: 85,
        goal: 'muscle_gain',
        activityLevel: 'moderate',
        workoutDays: ['sun', 'tue', 'thu'],
      },
    });
    richUserId = richUser.id;

    const loginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'rich@coachak.test', password: 'CoachakDemo123!' })
      .expect(201);
    accessToken = loginRes.body.data.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  it('returns 401 when unauthenticated', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/dashboard/summary')
      .expect(401);
  });

  it('returns populated summary for seeded user', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/dashboard/summary')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.data.greeting.name).toBeTruthy();
    expect(res.body.data.calories).toBeDefined();
    expect(res.body.data.streak).toBeDefined();
  });

  it('does not call AI pipeline during summary fetch', async () => {
    const aiPipeline = app.get(AiPipelineService);
    const generateSpy = jest.spyOn(aiPipeline, 'generate');

    await request(app.getHttpServer())
      .get('/api/v1/dashboard/summary')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(generateSpy).not.toHaveBeenCalled();
    generateSpy.mockRestore();
  });

  it('does not expose another user data', async () => {
    const otherUser = await prisma.user.create({
      data: {
        email: `other-${Date.now()}@coachak.test`,
        fullName: 'Other User',
        passwordHash: 'hash',
        emailVerified: true,
      },
    });

    const summary = await request(app.getHttpServer())
      .get('/api/v1/dashboard/summary')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(summary.body.data.greeting.name).not.toBe('Other User');
    await prisma.user.delete({ where: { id: otherUser.id } });
    expect(richUserId).toBeTruthy();
  });
});
