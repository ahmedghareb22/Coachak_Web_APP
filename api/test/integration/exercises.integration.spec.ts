/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-assignment */
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import * as argon2 from 'argon2';
import { PrismaService } from '../../src/database/prisma.service';
import { createIntegrationApp } from './test-app';

describe('Exercises (integration)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let accessToken = '';
  let exerciseId = '';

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

    const exercise = await prisma.exercise.create({
      data: {
        name: 'Test Squat',
        nameAr: 'اختبار',
        category: 'strength',
        muscleGroup: 'legs',
        difficulty: 'beginner',
      },
    });
    exerciseId = exercise.id;

    const loginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'rich@coachak.test', password: 'CoachakDemo123!' })
      .expect(201);
    accessToken = loginRes.body.data.accessToken;

    await prisma.favoriteExercise.deleteMany({ where: { userId: user.id } });
  });

  afterAll(async () => {
    await app.close();
  });

  it('lists exercises', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/exercises')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(res.body.data.items.length).toBeGreaterThan(0);
  });

  it('gets exercise detail', async () => {
    const res = await request(app.getHttpServer())
      .get(`/api/v1/exercises/${exerciseId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(res.body.data.id).toBe(exerciseId);
  });

  it('returns 401 without auth', async () => {
    await request(app.getHttpServer()).get('/api/v1/exercises').expect(401);
  });

  it('favorites an exercise', async () => {
    await request(app.getHttpServer())
      .post(`/api/v1/exercises/${exerciseId}/favorite`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(201);
  });
});
