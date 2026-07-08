import { describe, expect, it } from 'vitest';
import {
  shouldRedirectToApp,
  shouldRedirectToLogin,
} from '@/lib/auth/route-rules';

describe('route-rules', () => {
  it('redirects protected routes without cookie', () => {
    expect(shouldRedirectToLogin('/en/dashboard', false)).toBe(true);
    expect(shouldRedirectToLogin('/ar/onboarding', false)).toBe(true);
    expect(shouldRedirectToLogin('/en/vision/session/squat', false)).toBe(true);
    expect(shouldRedirectToLogin('/en/login', false)).toBe(false);
  });

  it('redirects auth routes when cookie exists', () => {
    expect(shouldRedirectToApp('/en/login', true)).toBe(true);
    expect(shouldRedirectToApp('/ar/register', true)).toBe(true);
    expect(shouldRedirectToApp('/en/dashboard', true)).toBe(false);
  });
});
