import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { routing } from './lib/i18n/routing';
import {
  shouldRedirectToLogin,
  stripLocale,
} from './lib/auth/route-rules';

const intlMiddleware = createMiddleware(routing);

export function proxy(request: NextRequest) {
  const hasCookie = Boolean(request.cookies.get('refreshToken')?.value);
  const pathname = request.nextUrl.pathname;
  const locale = pathname.split('/')[1] === 'en' ? 'en' : 'ar';

  if (shouldRedirectToLogin(pathname, hasCookie)) {
    const redirectPath = stripLocale(pathname);
    const loginUrl = new URL(`/${locale}/login`, request.url);
    loginUrl.searchParams.set('redirect', redirectPath);
    return NextResponse.redirect(loginUrl);
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
