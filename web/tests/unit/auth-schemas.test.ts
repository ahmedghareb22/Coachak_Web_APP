import { describe, expect, it } from 'vitest';
import { loginSchema, registerSchema } from '@/features/auth/schemas/auth-schemas';

describe('auth schemas', () => {
  it('rejects short register passwords', () => {
    expect(() =>
      registerSchema.parse({
        email: 'user@coachak.test',
        password: 'short',
        fullName: 'User',
      }),
    ).toThrow();
  });

  it('accepts valid login credentials', () => {
    const parsed = loginSchema.parse({
      email: ' Rich@coachak.TEST ',
      password: 'CoachakDemo123!',
    });
    expect(parsed.email).toBe('rich@coachak.test');
  });
});
