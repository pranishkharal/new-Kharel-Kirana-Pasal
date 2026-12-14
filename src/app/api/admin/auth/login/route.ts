import { NextResponse } from 'next/server';
import {
  ADMIN_SESSION_COOKIE,
  authenticateStaff,
  isSameOriginRequest,
  isSetupNeeded,
  logSecurityEvent,
  signSessionToken,
} from '@/lib/security';
import { checkRateLimit, getClientIp, resetRateLimit } from '@/lib/rate-limit';
import { sanitizeText } from '@/lib/sanitize';

export async function POST(request: Request) {
  const ip = getClientIp(request);

  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      { success: false, message: 'Cross-site request blocked.' },
      { status: 403 }
    );
  }

  // Strict brute-force protection: max 5 failed login attempts per 15 minutes per IP
  const limitKey = `admin_login:${ip}`;
  const rl = checkRateLimit(limitKey, 5, 15 * 60 * 1000);
  if (!rl.allowed) {
    logSecurityEvent({
      event: 'LOGIN_RATE_LIMITED',
      actor: 'anonymous',
      ip,
      details: `Blocked brute-force login attempts. Retry after ${rl.retryAfterSeconds}s.`,
      severity: 'critical',
    });
    return NextResponse.json(
      {
        success: false,
        message: `Too many failed login attempts. Try again in ${Math.ceil(rl.retryAfterSeconds / 60)} minute(s).`,
      },
      {
        status: 429,
        headers: { 'Retry-After': String(rl.retryAfterSeconds) },
      }
    );
  }

  if (isSetupNeeded()) {
    return NextResponse.json(
      {
        success: false,
        needsSetup: true,
        message: 'Initial Owner account setup is required before logging in.',
      },
      { status: 400 }
    );
  }

  try {
    const body = await request.json();
    const username = sanitizeText(body.username, 160);
    const password = typeof body.password === 'string' ? body.password.slice(0, 128) : '';

    if (!username || !password) {
      return NextResponse.json(
        { success: false, message: 'Username or Gmail and password are required.' },
        { status: 400 }
      );
    }

    // Secondary per-account lockout closes X-Forwarded-For spoofing brute force
    const userLimitKey = `admin_login_user:${username.toLowerCase()}`;
    const userRl = checkRateLimit(userLimitKey, 8, 15 * 60 * 1000);
    if (!userRl.allowed) {
      logSecurityEvent({
        event: 'ACCOUNT_LOGIN_RATE_LIMITED',
        actor: username,
        ip,
        details: `Account-level brute-force throttle triggered for "${username}".`,
        severity: 'critical',
      });
      return NextResponse.json(
        {
          success: false,
          message: `Account temporarily throttled due to repeated failed attempts. Try again in ${Math.ceil(userRl.retryAfterSeconds / 60)} minute(s).`,
        },
        {
          status: 429,
          headers: { 'Retry-After': String(userRl.retryAfterSeconds) },
        }
      );
    }

    const staff = authenticateStaff(username, password);
    if (!staff) {
      logSecurityEvent({
        event: 'LOGIN_FAILED',
        actor: username || 'unknown',
        ip,
        details: `Invalid password or unknown login "${username}".`,
        severity: 'warning',
      });
      return NextResponse.json(
        { success: false, message: 'Invalid username/Gmail or password.' },
        { status: 401 }
      );
    }

    // Clear failed login counters on success
    resetRateLimit(limitKey);
    resetRateLimit(userLimitKey);
    resetRateLimit(`admin_login_user:${staff.username}`);
    if (staff.email) resetRateLimit(`admin_login_user:${staff.email.toLowerCase()}`);

    const token = signSessionToken(staff);
    const isHttps =
      request.headers.get('x-forwarded-proto') === 'https' ||
      request.url.startsWith('https://');

    logSecurityEvent({
      event: 'LOGIN_SUCCESS',
      actor: staff.username,
      ip,
      details: `Authenticated as role=${staff.role}.`,
      severity: 'info',
    });

    const response = NextResponse.json({
      success: true,
      user: {
        id: staff.id,
        username: staff.username,
        full_name: staff.full_name,
        role: staff.role,
        email: staff.email ?? null,
      },
    });

    response.cookies.set(ADMIN_SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'strict',
      secure: isHttps,
      path: '/',
      maxAge: 8 * 60 * 60, // 8 hours
    });

    return response;
  } catch {
    return NextResponse.json(
      { success: false, message: 'Invalid login request payload.' },
      { status: 400 }
    );
  }
}
