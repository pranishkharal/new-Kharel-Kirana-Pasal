import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { ADMIN_SESSION_COOKIE, verifySessionToken } from '@/lib/security';

function applySecurityHeaders(response: NextResponse, request: NextRequest, isSensitiveRoute: boolean): NextResponse {
  const isDev = process.env.NODE_ENV === 'development';
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    "connect-src 'self' https:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ');

  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  response.headers.set('X-DNS-Prefetch-Control', 'off');
  response.headers.set('Cross-Origin-Opener-Policy', 'same-origin');
  response.headers.set('Content-Security-Policy', csp);

  const isHttps =
    request.headers.get('x-forwarded-proto') === 'https' ||
    request.url.startsWith('https://');
  if (isHttps) {
    response.headers.set(
      'Strict-Transport-Security',
      'max-age=63072000; includeSubDomains; preload'
    );
  }

  if (isSensitiveRoute) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  }

  return response;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isAdminPage = pathname === '/admin' || pathname.startsWith('/admin/');
  const isAdminLogin = pathname === '/admin/login';
  const isAdminApi = pathname.startsWith('/api/admin');
  const isAdminAuthApi = pathname.startsWith('/api/admin/auth');
  const isSensitiveRoute =
    isAdminPage ||
    isAdminApi ||
    pathname.startsWith('/receipt') ||
    pathname.startsWith('/api/orders') ||
    pathname.startsWith('/api/settings');

  // Block unauthenticated access to Admin APIs at the perimeter
  if (isAdminApi && !isAdminAuthApi) {
    const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
    const session = verifySessionToken(token);
    if (!session) {
      const res = NextResponse.json(
        { success: false, message: 'Authentication required.' },
        { status: 401 }
      );
      return applySecurityHeaders(res, request, true);
    }
  }

  // Redirect unauthenticated Admin Panel page visits to dedicated login portal
  if (isAdminPage && !isAdminLogin) {
    const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
    const session = verifySessionToken(token);
    if (!session) {
      const loginUrl = new URL('/admin/login', request.url);
      const res = NextResponse.redirect(loginUrl);
      return applySecurityHeaders(res, request, true);
    }
  }

  const response = NextResponse.next();
  return applySecurityHeaders(response, request, isSensitiveRoute);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
