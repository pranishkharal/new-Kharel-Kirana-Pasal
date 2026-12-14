import { NextResponse } from 'next/server';
import {
  ADMIN_SESSION_COOKIE,
  completeInitialOwnerSetup,
  isSameOriginRequest,
  isSetupNeeded,
  logSecurityEvent,
  signSessionToken,
} from '@/lib/security';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { sanitizeText } from '@/lib/sanitize';

export async function POST(request: Request) {
  const ip = getClientIp(request);

  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      { success: false, message: 'Cross-site request blocked.' },
      { status: 403 }
    );
  }

  // Strict rate limit on initial setup attempts
  const rl = checkRateLimit(`admin_setup:${ip}`, 5, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { success: false, message: 'Too many setup attempts. Please wait and try again.' },
      { status: 429 }
    );
  }

  if (!isSetupNeeded()) {
    return NextResponse.json(
      { success: false, message: 'Owner account already exists. Setup is permanently locked.' },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const owner = completeInitialOwnerSetup({
      setupKey: sanitizeText(body.setupKey, 128),
      username: sanitizeText(body.username, 32),
      full_name: sanitizeText(body.full_name, 80),
      phone: sanitizeText(body.phone, 20),
      email: sanitizeText(body.email, 160),
      password: typeof body.password === 'string' ? body.password.slice(0, 128) : '',
    });

    const token = signSessionToken(owner);
    const isHttps =
      request.headers.get('x-forwarded-proto') === 'https' ||
      request.url.startsWith('https://');

    logSecurityEvent({
      event: 'OWNER_SETUP_COMPLETED',
      actor: owner.username,
      ip,
      details: `Initial Owner account initialized${owner.email ? ` (recovery Gmail linked)` : ''} and setup key invalidated.`,
      severity: 'critical',
    });

    const response = NextResponse.json(
      {
        success: true,
        user: {
          id: owner.id,
          username: owner.username,
          full_name: owner.full_name,
          role: owner.role,
          email: owner.email ?? null,
        },
      },
      { status: 201 }
    );

    response.cookies.set(ADMIN_SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'strict',
      secure: isHttps,
      path: '/',
      maxAge: 8 * 60 * 60,
    });

    return response;
  } catch (err: any) {
    logSecurityEvent({
      event: 'OWNER_SETUP_FAILED',
      actor: 'anonymous',
      ip,
      details: err.message || 'Invalid setup key or payload.',
      severity: 'warning',
    });
    return NextResponse.json(
      { success: false, message: err.message || 'Initial setup failed.' },
      { status: 400 }
    );
  }
}
