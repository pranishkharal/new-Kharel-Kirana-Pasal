import { NextRequest, NextResponse } from 'next/server';
import { cookieOptions, customerCookie, signedIn, signupCookie } from '@/lib/customer';
import { beginPhoneSignup, claimPhoneSignup, signInByPhone, signupSeconds } from '@/lib/data-store';
import { isSameOriginRequest } from '@/lib/security';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { nepalMobile, sanitizeText } from '@/lib/sanitize';

function error(message: string, status = 400) {
  return NextResponse.json({ message }, { status });
}

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request) || !request.headers.get('content-type')?.startsWith('application/json')) {
    return error('Invalid request.', 403);
  }
  const body = await request.json().catch(() => null);
  const signupToken = request.cookies.get(signupCookie)?.value;
  const oldToken = request.cookies.get(customerCookie)?.value;

  if (body?.action === 'check') {
    const token = signupToken && claimPhoneSignup(signupToken, oldToken);
    if (!token) return error('This request has ended. If approved, sign in with your password.', 410);
    if (token === 'pending') return NextResponse.json({ pending: true }, { status: 202 });
    return signedIn(request, token);
  }

  const register = body?.action === 'signup';
  if (!register && body?.action !== 'login') return error('Choose sign in or sign up.');
  const phone = nepalMobile(body.phone);
  if (!phone) return error('Enter a 10-digit Nepal mobile number starting with 9.');
  const password = body.password;
  if (typeof password !== 'string' || !password || password.length > 128) return error('Enter your password.');
  const key = register ? 'signup' : 'login';
  const windowMs = 15 * 60_000;
  if (!checkRateLimit(key + ':ip:' + getClientIp(request), register ? 15 : 40, windowMs).allowed ||
      !checkRateLimit(key + ':phone:' + phone, register ? 4 : 10, windowMs).allowed) {
    return error('Too many attempts. Try again in 15 minutes.', 429);
  }

  if (!register) {
    const token = signInByPhone(phone, password, oldToken);
    if (!token) return error('Check your number and password. New accounts need SMS verification first.', 401);
    return signedIn(request, token);
  }

  const name = sanitizeText(body.name, 80);
  if (!name) return error('Enter your full name.');
  if (password.trim().length < 10) return error('Choose a password with at least 10 characters.');
  const result = beginPhoneSignup(phone, name, password, signupToken);
  if (result.error !== undefined) return error(result.error, 409);
  const response = NextResponse.json({ signup: result.signup }, { status: 202 });
  response.cookies.set(signupCookie, result.token, cookieOptions(request, signupSeconds));
  return response;
}
