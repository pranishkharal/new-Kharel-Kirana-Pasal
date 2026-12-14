import { approvePhoneSignup, getShopSettings } from '@/lib/data-store';
import { authenticateSmsReceiver, logSecurityEvent, recordSmsReceipt } from '@/lib/security';
import { maskPhoneNumber, nepalMobile } from '@/lib/sanitize';
import { checkRateLimit } from '@/lib/rate-limit';

// Accept only the shop device's dedicated key. A shopper session or their
// knowledge of the signup code alone must never authorize this callback.
export async function POST(request: Request) {
  const shop = nepalMobile((await getShopSettings()).phone);
  const authorization = request.headers.get('authorization');
  if (!authenticateSmsReceiver(authorization, shop)) return new Response(null, { status: 401 });
  if (!checkRateLimit('sms-receiver', 120, 60_000).allowed) return new Response(null, { status: 429 });
  if (!request.headers.get('content-type')?.startsWith('application/json')) return new Response(null, { status: 415 });
  const size = Number(request.headers.get('content-length'));
  if (!size || size > 1024) return new Response(null, { status: 413 });

  const body = await request.json().catch(() => null);
  const sender = nepalMobile(body?.sender);
  const message = body?.message;
  const code = typeof message === 'string' && message.match(/^NKP ([0-9]{8}|TEST)$/)?.[1];
  if (!sender || !code) return new Response(null, { status: 400 });
  if (!authenticateSmsReceiver(authorization, shop)) return new Response(null, { status: 401 });

  // Repeated deliveries, stale codes and wrong senders never change an account.
  // Acknowledge them identically so the device doesn't retry or disclose matches.
  if (code !== 'TEST' && approvePhoneSignup(sender, code)) {
    logSecurityEvent({
      event: 'phone_signup_approved', actor: 'shop-sms',
      details: 'SMS matched customer phone ' + maskPhoneNumber(sender),
    });
  }
  recordSmsReceipt();
  return new Response(null, { status: 204 });
}
