import { randomBytes } from 'node:crypto';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { NextRequest, NextResponse } from 'next/server';
import { challengeCookie, cookieOptions, currentCustomer, customerCookie, signedIn, signupCookie } from '@/lib/customer';
import {
  endCustomerSession, getShopSettings, pendingSignup, recentOrdersFor, startCustomerSession,
} from '@/lib/data-store';
import { isSameOriginRequest } from '@/lib/security';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { sanitizeText } from '@/lib/sanitize';

const keys = createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'));

export async function GET(request: NextRequest) {
  const customer = currentCustomer(request);
  if (customer) {
    return NextResponse.json({
      signedIn: true, name: customer.name, email: customer.email, phone: customer.phone,
      orders: recentOrdersFor(customer.id),
    });
  }
  if (!request.nextUrl.searchParams.has('challenge')) return NextResponse.json({ signedIn: false });
  const clientId = (await getShopSettings()).google_client_id || process.env.GOOGLE_CLIENT_ID;
  const signup = pendingSignup(request.cookies.get(signupCookie)?.value);
  if (!clientId) return NextResponse.json({ configured: false, signup });
  const nonce = randomBytes(32).toString('hex');
  const response = NextResponse.json({ clientId, nonce, signup });
  response.cookies.set(challengeCookie, nonce, cookieOptions(request, 600));
  return response;
}

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request) || !request.headers.get('content-type')?.startsWith('application/json')) {
    return new Response(null, { status: 403 });
  }
  const clientId = (await getShopSettings()).google_client_id || process.env.GOOGLE_CLIENT_ID;
  const nonce = request.cookies.get(challengeCookie)?.value;
  if (!clientId || !nonce) return new Response(null, { status: 401 });
  if (!checkRateLimit('google:' + getClientIp(request), 30, 60_000).allowed) {
    return new Response(null, { status: 429 });
  }

  let profile;
  try {
    const { credential } = await request.json();
    const { payload } = await jwtVerify(credential, keys, {
      algorithms: ['RS256'], issuer: ['https://accounts.google.com', 'accounts.google.com'],
      audience: clientId, requiredClaims: ['exp', 'iat', 'sub', 'email', 'nonce'],
    });
    if (!payload.sub || payload.nonce !== nonce || payload.email_verified !== true ||
        typeof payload.email !== 'string' || !payload.email) {
      return new Response(null, { status: 401 });
    }
    profile = { id: payload.sub, email: payload.email, name: sanitizeText(payload.name, 80) };
  } catch {
    return new Response(null, { status: 401 });
  }

  const token = startCustomerSession(profile, request.cookies.get(customerCookie)?.value);
  return signedIn(request, token);
}

export function DELETE(request: NextRequest) {
  if (!isSameOriginRequest(request)) return new Response(null, { status: 403 });
  endCustomerSession(request.cookies.get(customerCookie)?.value);
  const response = NextResponse.json({ success: true });
  response.cookies.delete(customerCookie);
  response.cookies.delete(signupCookie);
  return response;
}
