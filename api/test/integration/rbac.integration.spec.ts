/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument */
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import * as argon2 from 'argon2';
import { PrismaService } from '../../src/database/prisma.service';
import { createIntegrationApp } from './test-app';

describe('RBAC (integration)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const password = 'CoachakDemo123!';

  beforeAll(async () => {
    app = await createIntegrationApp();
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: {
        email: {
          in: ['admin-rbac@coachak.test', 'user-rbac@coachak.test'],
        },
      },
    });
    await app.close();
  });

  async function ensureUser(
    email: string,
    role: 'admin' | 'user',
  ): Promise<string> {
    const passwordHash = await argon2.hash(password, {
      type: argon2.argon2id,
    });

    const user = await prisma.user.upsert({
      where: { email },
      update: { role, passwordHash, emailVerified: true },
      create: {
        email,
        fullName: role === 'admin' ? 'RBAC Admin' : 'RBAC User',
        passwordHash,
        role,
        emailVerified: true,
      },
    });

    return user.id;
  }

  async function login(email: string) {
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email, password })
      .expect(201);

    return res.body.data.accessToken as string;
  }

  it('enforces admin-only access and hides sensitive fields', async () => {
    await ensureUser('admin-rbac@coachak.test', 'admin');
    await ensureUser('user-rbac@coachak.test', 'user');

    await request(app.getHttpServer()).get('/api/v1/admin/users').expect(401);

    const userToken = await login('user-rbac@coachak.test');
    await request(app.getHttpServer())
      .get('/api/v1/admin/users')
      .set('Authorization', `Bearer ${userToken}`)
      .expect(403)
      .expect((res) => {
        expect(res.body.error.code).toBe('FORBIDDEN');
      });

    const adminToken = await login('admin-rbac@coachak.test');
    const adminRes = await request(app.getHttpServer())
      .get('/api/v1/admin/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    expect(adminRes.body.data.users.length).toBeGreaterThan(0);
    expect(JSON.stringify(adminRes.body)).not.toContain('passwordHash');
  });
});
