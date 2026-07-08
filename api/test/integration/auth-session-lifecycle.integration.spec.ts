/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument */
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { PrismaService } from '../../src/database/prisma.service';
import { generateOpaqueToken, hashToken } from '../../src/auth/token-hash.util';
import { createIntegrationApp, extractCookie } from './test-app';

describe('Auth session lifecycle (integration)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const email = `session-${Date.now()}@coachak.test`;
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

  async function createVerifiedUser() {
    const register = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ email, password, fullName: 'Session User' })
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

    return { userId: register.body.data.userId as string };
  }

  it('protects routes, rotates sessions, and revokes on reuse/logout', async () => {
    await request(app.getHttpServer()).get('/api/v1/users/me').expect(401);

    await createVerifiedUser();

    const loginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email, password })
      .expect(201);

    const accessToken = loginRes.body.data.accessToken as string;
    const oldRefreshCookie = extractCookie(
      loginRes.headers['set-cookie'],
      'refreshToken',
    );

    await request(app.getHttpServer())
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    const refreshRes = await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Cookie', `refreshToken=${oldRefreshCookie}`)
      .expect(201);

    const newRefreshCookie = extractCookie(
      refreshRes.headers['set-cookie'],
      'refreshToken',
    );

    await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Cookie', `refreshToken=${oldRefreshCookie}`)
      .expect(400)
      .expect((res) => {
        expect(res.body.error.code).toBe('INVALID_TOKEN');
      });

    await request(app.getHttpServer())
      .get('/api/v1/auth/sessions')
      .set('Authorization', `Bearer ${refreshRes.body.data.accessToken}`)
      .expect(401);

    const loginAgain = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email, password })
      .expect(201);

    const logoutToken = loginAgain.body.data.accessToken as string;
    const logoutRefresh = extractCookie(
      loginAgain.headers['set-cookie'],
      'refreshToken',
    );

    await request(app.getHttpServer())
      .post('/api/v1/auth/logout')
      .set('Authorization', `Bearer ${logoutToken}`)
      .set('Cookie', `refreshToken=${logoutRefresh}`)
      .expect(201);

    await request(app.getHttpServer())
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${logoutToken}`)
      .expect(401);

    expect(newRefreshCookie).toBeDefined();
  });
});
