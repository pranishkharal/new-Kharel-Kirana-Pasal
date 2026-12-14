import { NextResponse } from 'next/server';
import { approvePhoneSignup, customerAccounts, getCustomerLedgers, getShopSettings } from '@/lib/data-store';
import { configureSmsReceiver, logSecurityEvent, requireAdminAuth, smsReceiverStatus } from '@/lib/security';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { maskPhoneNumber, nepalMobile, sanitizeText } from '@/lib/sanitize';

export async function PATCH(request: Request) {
  const auth = requireAdminAuth(request, ['owner']);
  if ('response' in auth) return auth.response;
  const body = request.headers.get('content-type')?.startsWith('application/json') &&
    await request.json().catch(() => null);
  if (body?.action !== 'pair' && body?.action !== 'disconnect') {
    return NextResponse.json({ message: 'Invalid receiver action.' }, { status: 400 });
  }
  const phone = nepalMobile((await getShopSettings()).phone);
  if (body.action === 'pair' && !phone) {
    return NextResponse.json({ message: 'Set a Nepal mobile number in shop settings first.' }, { status: 400 });
  }
  const key = configureSmsReceiver(body.action === 'pair' ? phone : null);
  logSecurityEvent({
    event: 'sms_receiver_changed', actor: auth.session.username, ip: getClientIp(request),
    details: key ? 'Issued new SMS receiver key' : 'Revoked SMS receiver key',
  });
  return NextResponse.json({ receiver: smsReceiverStatus(phone), key }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request: Request) {
  const auth = requireAdminAuth(request, ['owner', 'admin']);
  if ('response' in auth) return auth.response;
  if (!request.headers.get('content-type')?.startsWith('application/json')) {
    return NextResponse.json({ message: 'Invalid request.' }, { status: 415 });
  }
  if (!checkRateLimit('approve-signup:' + auth.session.sub, 30, 60_000).allowed) {
    return NextResponse.json({ message: 'Please wait a minute and try again.' }, { status: 429 });
  }
  const body = await request.json().catch(() => null);
  const phone = nepalMobile(body?.phone);
  const code = sanitizeText(body?.code, 40).replace(/^NKP\s+/i, '');
  if (!phone || !/^\d{8}$/.test(code) || !approvePhoneSignup(phone, code)) {
    return NextResponse.json({ message: 'No active signup matches this sender and code. Check the original SMS and the 30-minute time limit.' }, { status: 400 });
  }
  logSecurityEvent({
    event: 'phone_signup_approved', actor: auth.session.username, ip: getClientIp(request),
    details: 'Approved customer phone ' + maskPhoneNumber(phone),
  });
  return NextResponse.json({ success: true });
}

export async function GET(request: Request) {
  const auth = requireAdminAuth(request, ['owner', 'admin', 'staff', 'cashier']);
  if ('response' in auth) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const search = sanitizeText(searchParams.get('search'), 80) || undefined;
    const paymentFilter =
      (searchParams.get('paymentFilter') as 'all' | 'unpaid' | 'pending_verification' | 'paid') ||
      'all';

    const customers = await getCustomerLedgers({ search, paymentFilter });

    return NextResponse.json({
      success: true,
      count: customers.length,
      data: customers,
      receiver: auth.session.role === 'owner' ? smsReceiverStatus(nepalMobile((await getShopSettings()).phone)) : undefined,
      accounts: auth.session.role === 'owner' || auth.session.role === 'admin' ? customerAccounts() : undefined,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : 'Failed to load customer payment ledger' },
      { status: 500 }
    );
  }
}
