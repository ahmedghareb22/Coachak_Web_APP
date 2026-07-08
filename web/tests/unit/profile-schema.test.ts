import { describe, expect, it } from 'vitest';
import { profileSchema } from '@/features/auth/schemas/auth-schemas';

describe('profile schema', () => {
  it('rejects invalid age values', () => {
    expect(() => profileSchema.parse({ age: 5 })).toThrow();
  });

  it('accepts valid profile updates', () => {
    const parsed = profileSchema.parse({
      fullName: 'Ahmed Rich',
      age: 28,
      preferredLanguage: 'ar',
    });
    expect(parsed.fullName).toBe('Ahmed Rich');
  });
});
