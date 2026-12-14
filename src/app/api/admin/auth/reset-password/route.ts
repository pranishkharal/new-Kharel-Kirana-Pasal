import { NextResponse } from 'next/server';
import {
  isSameOriginRequest,
  logSecurityEvent,
  verifyEmailResetOtpAndChangePassword,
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

  const rl = checkRateLimit(`reset_otp_ip:${ip}`, 10, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        success: false,
        message: 'Too many verification attempts. Please try again later.',
      },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSeconds) } }
    );
  }

  try {
    const body = await request.json();
    const identifier = sanitizeText(body.identifier, 160);
    const otp = sanitizeText(body.otp, 12);
    const newPassword = typeof body.new_password === 'string' ? body.new_password.slice(0, 128) : '';

    if (!identifier || !otp || !newPassword) {
      return NextResponse.json(
        { success: false, message: 'Gmail/username, 6-digit code, and new password are required.' },
        { status: 400 }
      );
    }

    const updated = verifyEmailResetOtpAndChangePassword({
      identifier,
      otpCode: otp,
      newPassword,
    });

    // Clear login rate limits for this account cleanly after successful reset
    resetRateLimit(`admin_login:${ip}`);
    resetRateLimit(`admin_login_user:${updated.username}`);
    resetRateLimit(`admin_login_user:${updated.email.toLowerCase()}`);

    logSecurityEvent({
      event: 'PASSWORD_RESET_VIA_GMAIL_OTP',
      actor: updated.username,
      ip,
      details: `Account "${updated.username}" password reset cleanly via Gmail 6-digit OTP.`,
      severity: 'critical',
    });

    return NextResponse.json({
      success: true,
      message: `Password reset for @${updated.username}. You can now sign in with your new password.`,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message || 'Verification failed.' },
      { status: 400 }
    );
  }
}
