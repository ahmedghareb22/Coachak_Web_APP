/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument */
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { PrismaService } from '../../src/database/prisma.service';
import { generateOpaqueToken, hashToken } from '../../src/auth/token-hash.util';
import { createIntegrationApp, extractCookie } from './test-app';

describe('Password reset (integration)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const email = `reset-${Date.now()}@coachak.test`;
  const password = 'CoachakDemo123!';
  const newPassword = 'CoachakNew456!';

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

  async function createVerifiedUser() {
    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ email, password, fullName: 'Reset User' })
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

    return user!;
  }

  it('handles forgot-password anti-enumeration and resets safely', async () => {
    await createVerifiedUser();

    const knownRes = await request(app.getHttpServer())
      .post('/api/v1/auth/forgot-password')
      .send({ email })
      .expect(201);

    const unknownRes = await request(app.getHttpServer())
      .post('/api/v1/auth/forgot-password')
      .send({ email: 'missing@coachak.test' })
      .expect(201);

    expect(knownRes.body).toEqual(unknownRes.body);

    const loginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email, password })
      .expect(201);

    const accessToken = loginRes.body.data.accessToken as string;
    const refreshCookie = extractCookie(
      loginRes.headers['set-cookie'],
      'refreshToken',
    );

    const resetToken = generateOpaqueToken();
    const user = await prisma.user.findUnique({ where: { email } });
    await prisma.authToken.create({
      data: {
        userId: user!.id,
        type: 'password_reset',
        tokenHash: hashToken(resetToken),
        expiresAt: new Date(Date.now() + 3_600_000),
      },
    });

    await request(app.getHttpServer())
      .post('/api/v1/auth/reset-password')
      .send({ token: resetToken, password: newPassword })
      .expect(201);

    await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email, password })
      .expect(401);

    await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email, password: newPassword })
      .expect(201);

    await request(app.getHttpServer())
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(401);

    await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Cookie', `refreshToken=${refreshCookie}`)
      .expect(400);

    await request(app.getHttpServer())
      .post('/api/v1/auth/reset-password')
      .send({ token: resetToken, password: 'AnotherPass789!' })
      .expect(400)
      .expect((res) => {
        expect(res.body.error.code).toBe('TOKEN_CONSUMED');
      });

    const expiredToken = generateOpaqueToken();
    await prisma.authToken.create({
      data: {
        userId: user!.id,
        type: 'password_reset',
        tokenHash: hashToken(expiredToken),
        expiresAt: new Date(Date.now() - 1_000),
      },
    });

    await request(app.getHttpServer())
      .post('/api/v1/auth/reset-password')
      .send({ token: expiredToken, password: 'AnotherPass789!' })
      .expect(400)
      .expect((res) => {
        expect(res.body.error.code).toBe('TOKEN_EXPIRED');
      });
  });
});
