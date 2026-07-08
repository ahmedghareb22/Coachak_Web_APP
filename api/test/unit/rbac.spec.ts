import { RegisterSchema } from '../../src/auth/schemas/auth.schema';
import { RolesGuard } from '../../src/auth/guards/roles.guard';
import { Reflector } from '@nestjs/core';
import { AuthError } from '../../src/common/errors/auth-error';

describe('RBAC', () => {
  it('strips role from register schema', () => {
    const parsed = RegisterSchema.parse({
      email: 'x@x.com',
      password: 'password123',
      fullName: 'X',
      role: 'admin',
    });
    expect('role' in parsed).toBe(false);
  });

  it('denies non-admin roles when admin required', () => {
    const reflector = {
      getAllAndOverride: () => ['admin'],
    } as unknown as Reflector;
    const guard = new RolesGuard(reflector);
    const context = {
      getHandler: () => undefined,
      getClass: () => undefined,
      switchToHttp: () => ({
        getRequest: () => ({ user: { role: 'user' } }),
      }),
    } as never;

    expect(() => guard.canActivate(context)).toThrow(AuthError);
  });

  it('allows admin roles when admin required', () => {
    const reflector = {
      getAllAndOverride: () => ['admin'],
    } as unknown as Reflector;
    const guard = new RolesGuard(reflector);
    const context = {
      getHandler: () => undefined,
      getClass: () => undefined,
      switchToHttp: () => ({
        getRequest: () => ({ user: { role: 'admin' } }),
      }),
    } as never;

    expect(guard.canActivate(context)).toBe(true);
  });

  it('allows any authenticated role when no roles metadata is set', () => {
    const reflector = {
      getAllAndOverride: () => undefined,
    } as unknown as Reflector;
    const guard = new RolesGuard(reflector);
    const context = {
      getHandler: () => undefined,
      getClass: () => undefined,
      switchToHttp: () => ({
        getRequest: () => ({ user: { role: 'user' } }),
      }),
    } as never;

    expect(guard.canActivate(context)).toBe(true);
  });
});
