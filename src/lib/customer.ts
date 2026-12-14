import { NextRequest, NextResponse } from 'next/server';
import { customerForSession, sessionSeconds } from './data-store';
import { extractCookieFromRequest } from './security';

export const customerCookie = 'nkp_customer';
export const challengeCookie = 'nkp_google_challenge';
export const signupCookie = 'nkp_phone_signup';

export function cookieOptions(request: NextRequest, maxAge: number) {
  return {
    httpOnly: true, sameSite: 'lax' as const, path: '/', maxAge,
    secure: request.nextUrl.protocol === 'https:' || request.headers.get('x-forwarded-proto') === 'https',
  };
}

export function signedIn(request: NextRequest, token: string) {
  const response = NextResponse.json({ success: true });
  response.cookies.set(customerCookie, token, cookieOptions(request, sessionSeconds));
  response.cookies.delete(challengeCookie);
  response.cookies.delete(signupCookie);
  return response;
}

export function currentCustomer(request: Request) {
  const customer = customerForSession(extractCookieFromRequest(request, customerCookie));
  if (!customer || customer.name?.trim()) return customer;
  const handle = customer.email?.split('@')[0].split('+')[0] || '';
  const name = handle.replace(/[^\p{L}\p{M}]+/gu, ' ').trim()
    .replace(/(^| )\p{L}/gu, letter => letter.toUpperCase()).slice(0, 80);
  return { ...customer, name };
}
