import { NextResponse } from 'next/server';
import {
  isSameOriginRequest,
  issueEmailResetOtp,
  logSecurityEvent,
  rollbackResetOtp,
} from '@/lib/security';
import { isGmailConfigured, sendRecoveryCodeEmail } from '@/lib/mailer';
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

  const rlIp = checkRateLimit(`forgot_otp_ip:${ip}`, 5, 15 * 60 * 1000);
  if (!rlIp.allowed) {
    return NextResponse.json(
      {
        success: false,
        message: `Too many reset code requests. Try again in ${Math.ceil(rlIp.retryAfterSeconds / 60)} minute(s).`,
      },
      { status: 429, headers: { 'Retry-After': String(rlIp.retryAfterSeconds) } }
    );
  }

  if (!isGmailConfigured()) {
    return NextResponse.json(
      {
        success: false,
        smtpUnconfigured: true,
        message:
          'Gmail delivery is not configured on this server yet. Add SMTP_GMAIL_USER and SMTP_GMAIL_APP_PASSWORD in .env.local (or run npm run reset-owner locally on this PC).',
      },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const identifier = sanitizeText(body.identifier, 160).toLowerCase();

    if (!identifier) {
      return NextResponse.json(
        { success: false, message: 'Enter your registered Gmail address or username.' },
        { status: 400 }
      );
    }

    const rlUser = checkRateLimit(`forgot_otp_user:${identifier}`, 3, 15 * 60 * 1000);
    if (!rlUser.allowed) {
      return NextResponse.json(
        {
          success: false,
          message: `Please wait ${Math.ceil(rlUser.retryAfterSeconds / 60)} minute(s) before requesting another code.`,
        },
        { status: 429, headers: { 'Retry-After': String(rlUser.retryAfterSeconds) } }
      );
    }

    const issued = issueEmailResetOtp(identifier);
    if (issued) {
      try {
        await sendRecoveryCodeEmail({
          toEmail: issued.email,
          recipientName: issued.fullName,
          username: issued.username,
          otpCode: issued.otpCode,
        });

        logSecurityEvent({
          event: 'PASSWORD_RESET_CODE_SENT',
          actor: issued.username,
          ip,
          details: `Sent 6-digit recovery code to registered Gmail.`,
          severity: 'warning',
        });
      } catch (mailErr: any) {
        rollbackResetOtp(issued.staffId);
        console.error('Gmail SMTP send failed:', mailErr?.message || mailErr);
        return NextResponse.json(
          {
            success: false,
            message:
              'Could not send email via Gmail SMTP. Check SMTP_GMAIL_USER and your 16-character Google App Password in .env.local.',
          },
          { status: 502 }
        );
      }
    }

    // Generic message so attackers cannot enumerate valid usernames/emails
    return NextResponse.json({
      success: true,
      message:
        'If an active account with a recovery Gmail matches, a 6-digit reset code has been sent. Check your Gmail inbox and spam folder.',
    });
  } catch {
    return NextResponse.json(
      { success: false, message: 'Invalid request payload.' },
      { status: 400 }
    );
  }
}
