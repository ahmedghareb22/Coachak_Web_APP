/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-assignment */
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import * as argon2 from 'argon2';
import { PrismaService } from '../../src/database/prisma.service';
import { createIntegrationApp } from './test-app';

describe('Vision sessions (integration)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let accessToken = '';
  let userId = '';
  let otherUserToken = '';
  let squatExerciseId = '';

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

    const otherUser = await prisma.user.upsert({
      where: { email: 'cold@coachak.test' },
      update: {},
      create: {
        email: 'cold@coachak.test',
        fullName: 'Sara Cold',
        passwordHash,
        emailVerified: true,
      },
    });

    await prisma.formAnalysisError.deleteMany({
      where: { session: { userId: { in: [userId, otherUser.id] } } },
    });
    await prisma.formAnalysisSession.deleteMany({
      where: { userId: { in: [userId, otherUser.id] } },
    });

    const squatExercise = await prisma.exercise.findFirst({
      where: { name: { equals: 'Squat', mode: 'insensitive' } },
    });
    squatExerciseId = squatExercise?.id ?? '';

    const loginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'rich@coachak.test', password: 'CoachakDemo123!' })
      .expect(201);
    accessToken = loginRes.body.data.accessToken;

    const otherLoginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'cold@coachak.test', password: 'CoachakDemo123!' })
      .expect(201);
    otherUserToken = otherLoginRes.body.data.accessToken;
  });

  afterAll(async () => {
    await prisma.formAnalysisError.deleteMany({
      where: { session: { userId } },
    });
    await prisma.formAnalysisSession.deleteMany({ where: { userId } });
    await app.close();
  });

  it('creates a vision session summary', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/vision/sessions')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        exerciseKey: 'squat',
        trackingMode: 'reps',
        repCount: 20,
        score: 88,
        durationSeconds: 145,
        topErrors: [
          { code: 'knees_inward', severity: 'moderate', occurrences: 4 },
        ],
      })
      .expect(201);

    expect(res.body.success).toBe(true);
    expect(res.body.data.session.exerciseKey).toBe('squat');
    expect(res.body.data.session.exerciseId).toBe(squatExerciseId);
    expect(res.body.data.session.topErrors).toEqual([
      { code: 'knees_inward', severity: 'moderate', occurrences: 4 },
    ]);
  });

  it('lists vision sessions newest first with pagination metadata', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/vision/sessions?page=1&pageSize=20')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(res.body.data.items.length).toBeGreaterThan(0);
    expect(res.body.data.page).toBe(1);
    expect(res.body.data.pageSize).toBe(20);
    expect(res.body.data.total).toBeGreaterThan(0);
    expect(res.body.data.items[0]).not.toHaveProperty('topErrors');
  });

  it('returns validation error for mode-field mismatch', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/vision/sessions')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        exerciseKey: 'plank',
        trackingMode: 'hold',
        repCount: 5,
        holdSeconds: 30,
        durationSeconds: 40,
      })
      .expect(422);

    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns a single session owned by the user', async () => {
    const createRes = await request(app.getHttpServer())
      .post('/api/v1/vision/sessions')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        exerciseKey: 'plank',
        trackingMode: 'hold',
        holdSeconds: 62,
        score: 91,
        durationSeconds: 70,
      })
      .expect(201);

    const sessionId = createRes.body.data.session.id;

    const getRes = await request(app.getHttpServer())
      .get(`/api/v1/vision/sessions/${sessionId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(getRes.body.data.id).toBe(sessionId);
    expect(getRes.body.data.trackingMode).toBe('hold');
    expect(getRes.body.data.holdSeconds).toBe(62);
  });

  it('returns 404 for another users session without leaking ownership', async () => {
    const createRes = await request(app.getHttpServer())
      .post('/api/v1/vision/sessions')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        exerciseKey: 'squat',
        trackingMode: 'reps',
        repCount: 3,
        durationSeconds: 30,
      })
      .expect(201);

    const sessionId = createRes.body.data.session.id;

    await request(app.getHttpServer())
      .get(`/api/v1/vision/sessions/${sessionId}`)
      .set('Authorization', `Bearer ${otherUserToken}`)
      .expect(404);
  });
});
