import { describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import LoginPage from '@/app/[locale]/(public)/(auth)/login/page';
import RegisterPage from '@/app/[locale]/(public)/(auth)/register/page';
import VerifyEmailPage from '@/app/[locale]/(public)/(auth)/verify-email/page';
import { renderWithIntl } from '../helpers/render-with-intl';

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('@/lib/i18n/navigation', () => ({
  Link: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
  useRouter: () => ({ replace: vi.fn() }),
  usePathname: () => '/profile',
}));

vi.mock('@/features/auth/api/use-auth', () => ({
  useLogin: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
  useRegister: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
  useVerifyEmail: () => ({
    mutate: vi.fn(),
    mutateAsync: vi.fn(),
    isPending: false,
    isSuccess: false,
    isError: false,
  }),
}));

describe('auth pages accessibility', () => {
  it.each([
    ['login', LoginPage],
    ['register', RegisterPage],
    ['verify-email', VerifyEmailPage],
  ] as const)('%s has no axe violations in en', async (_name, Page) => {
    const { container } = renderWithIntl(<Page />);
    const results = await axe(container);
    expect(results.violations).toHaveLength(0);
  });

  it('login has no axe violations in ar', async () => {
    const { container } = renderWithIntl(<LoginPage />, 'ar');
    const results = await axe(container);
    expect(results.violations).toHaveLength(0);
  });
});
