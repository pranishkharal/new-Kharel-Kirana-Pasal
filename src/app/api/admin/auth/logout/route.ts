import { NextResponse } from 'next/server';
import {
  ADMIN_SESSION_COOKIE,
  getAdminSessionFromRequest,
  isSameOriginRequest,
  logSecurityEvent,
} from '@/lib/security';
import { getClientIp } from '@/lib/rate-limit';

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      { success: false, message: 'Cross-site request blocked.' },
      { status: 403 }
    );
  }

  const session = getAdminSessionFromRequest(request);
  if (session) {
    logSecurityEvent({
      event: 'LOGOUT',
      actor: session.username,
      ip: getClientIp(request),
      details: `Signed out from role=${session.role}.`,
      severity: 'info',
    });
  }

  const response = NextResponse.json({ success: true, message: 'Logged out safely.' });
  response.cookies.set(ADMIN_SESSION_COOKIE, '', {
    httpOnly: true,
    sameSite: 'strict',
    path: '/',
    maxAge: 0,
  });
  return response;
}
