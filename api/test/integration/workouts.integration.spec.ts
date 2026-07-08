/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-assignment */
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import * as argon2 from 'argon2';
import { PrismaService } from '../../src/database/prisma.service';
import { createIntegrationApp } from './test-app';

describe('Workouts (integration)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let accessToken = '';
  let userId = '';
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
    userId = user.id;

    const exercise = await prisma.exercise.create({
      data: {
        name: 'Workout Test Press',
        category: 'strength',
        muscleGroup: 'chest',
      },
    });
    exerciseId = exercise.id;

    await prisma.workoutSet.deleteMany({
      where: { workout: { userId } },
    });
    await prisma.workout.deleteMany({ where: { userId } });

    const loginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'rich@coachak.test', password: 'CoachakDemo123!' })
      .expect(201);
    accessToken = loginRes.body.data.accessToken;
  });

  afterAll(async () => {
    await prisma.workoutSet.deleteMany({
      where: { workout: { userId } },
    });
    await prisma.workout.deleteMany({ where: { userId } });
    await app.close();
  });

  it('creates and completes a workout session', async () => {
    const createRes = await request(app.getHttpServer())
      .post('/api/v1/workouts')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ exerciseIds: [exerciseId], workoutName: 'Test Session' })
      .expect(201);

    const workoutId = createRes.body.data.id;

    await request(app.getHttpServer())
      .post(`/api/v1/workouts/${workoutId}/sets`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ exerciseId, reps: 10, weight: 50 })
      .expect(201);

    const completeRes = await request(app.getHttpServer())
      .post(`/api/v1/workouts/${workoutId}/complete`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({})
      .expect(201);

    expect(completeRes.body.data.setCount).toBe(1);
  });

  it('lists completed workout history', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/workouts')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(res.body.data.items.length).toBeGreaterThan(0);
  });
});
