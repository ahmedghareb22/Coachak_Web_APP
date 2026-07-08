const PROTECTED_PREFIXES = [
  '/dashboard',
  '/onboarding',
  '/profile',
  '/settings',
  '/workouts',
  '/exercises',
  '/vision',
  '/ai-coach',
  '/nutrition',
  '/analytics',
  '/challenges',
];

const AUTH_PREFIXES = [
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/verify-email',
];

export function stripLocale(pathname: string): string {
  const parts = pathname.split('/').filter(Boolean);
  if (parts[0] === 'ar' || parts[0] === 'en') {
    return '/' + parts.slice(1).join('/');
  }
  return pathname;
}

export function shouldRedirectToLogin(pathname: string, hasCookie: boolean): boolean {
  const path = stripLocale(pathname);
  if (!hasCookie && PROTECTED_PREFIXES.some((prefix) => path.startsWith(prefix))) {
    return true;
  }
  return false;
}

export function shouldRedirectToApp(pathname: string, hasCookie: boolean): boolean {
  const path = stripLocale(pathname);
  if (hasCookie && AUTH_PREFIXES.some((prefix) => path.startsWith(prefix))) {
    return true;
  }
  return false;
}
