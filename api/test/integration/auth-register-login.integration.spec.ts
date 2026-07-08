/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument */
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { PrismaService } from '../../src/database/prisma.service';
import { generateOpaqueToken, hashToken } from '../../src/auth/token-hash.util';
import { createIntegrationApp } from './test-app';

describe('Auth register/login (integration)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const email = `register-${Date.now()}@coachak.test`;
  const password = 'CoachakDemo123!';

  beforeAll(async () => {
    app = await createIntegrationApp();
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    await prisma.authToken.deleteMany({
      where: { user: { email } },
    });
    await prisma.user.deleteMany({ where: { email } });
    await app.close();
  });

  it('registers, verifies, logs in, and rejects duplicate users', async () => {
    const registerRes = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ email, password, fullName: 'Test User' })
      .expect(201);

    expect(registerRes.body.success).toBe(true);
    expect(registerRes.body.data.verificationRequired).toBe(true);

    const user = await prisma.user.findUnique({ where: { email } });
    expect(user).toBeTruthy();
    expect(user?.emailVerified).toBe(false);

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

    expect(loginRes.body.data.accessToken).toBeDefined();
    expect(loginRes.headers['set-cookie']).toBeDefined();

    await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email, password: 'WrongPass123!' })
      .expect(401)
      .expect((res) => {
        expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
      });

    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ email, password, fullName: 'Duplicate User' })
      .expect(201);

    const count = await prisma.user.count({ where: { email } });
    expect(count).toBe(1);
  });
});
