// ============================================================================
// NEW KHAREL KIRANA PASAL — GMAIL SMTP MAILER (Server-Only)
// Sends real 6-digit one-time verification codes over TLS via Gmail SMTP
// ============================================================================

if (typeof window !== 'undefined') {
  throw new Error('SECURITY VIOLATION: Mailer module cannot run in browser.');
}

import nodemailer from 'nodemailer';

function getGmailCredentials(): { user: string; pass: string } | null {
  const user = process.env.SMTP_GMAIL_USER?.trim();
  const pass = process.env.SMTP_GMAIL_APP_PASSWORD?.replace(/\s+/g, '').trim();
  if (!user || !pass) return null;
  return { user, pass };
}

export function isGmailConfigured(): boolean {
  return Boolean(getGmailCredentials());
}

export async function sendRecoveryCodeEmail(params: {
  toEmail: string;
  recipientName: string;
  username: string;
  otpCode: string;
}): Promise<void> {
  const creds = getGmailCredentials();
  if (!creds) {
    throw new Error(
      'Gmail SMTP is not configured on the server yet. Add SMTP_GMAIL_USER and SMTP_GMAIL_APP_PASSWORD in .env.local.'
    );
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: creds.user,
      pass: creds.pass,
    },
  });

  const safeName = params.recipientName.replace(/[<>]/g, '');
  const safeUser = params.username.replace(/[<>]/g, '');

  await transporter.sendMail({
    from: `"New Kharel Kirana Pasal Security" <${creds.user}>`,
    to: params.toEmail,
    subject: `Your Admin Password Reset Code: ${params.otpCode} — New Kharel Kirana Pasal`,
    text:
      `Namaste ${safeName},\n\n` +
      `We received a request to reset the Admin Portal password for account "@${safeUser}".\n\n` +
      `Your 6-digit One-Time Verification Code is:\n\n` +
      `    ${params.otpCode}\n\n` +
      `This code expires in 10 minutes and can be tried at most 5 times.\n\n` +
      `If you did NOT request this code, ignore this email cleanly and change your password in /admin/security.\n` +
      `Never share this 6-digit code with anyone.\n\n` +
      `— New Kharel Kirana Pasal (Tulsipur-9, Beluwa, Dang)`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; background: #f4f1ea; padding: 24px; border-radius: 16px; color: #1c1917;">
        <div style="background: #14532d; color: #fdfcf9; padding: 18px 22px; border-radius: 12px 12px 0 0;">
          <h2 style="margin: 0; font-size: 18px;">New Kharel Kirana Pasal</h2>
          <p style="margin: 4px 0 0; font-size: 12px; color: #fde68a;">Protected Admin Security Verification</p>
        </div>
        <div style="background: #fdfcf9; padding: 22px; border: 1px solid #d6d3cd; border-top: none; border-radius: 0 0 12px 12px;">
          <p style="margin-top: 0;">Namaste <strong>${safeName}</strong>,</p>
          <p style="font-size: 14px; line-height: 1.5;">
            Use this 6-digit one-time verification code to reset the password for account <code>@${safeUser}</code>:
          </p>
          <div style="background: #eef6f0; border: 2px solid #14532d; border-radius: 12px; padding: 16px; text-align: center; margin: 18px 0;">
            <span style="font-size: 30px; font-weight: 900; letter-spacing: 6px; color: #14532d; font-family: monospace;">${params.otpCode}</span>
          </div>
          <p style="font-size: 13px; color: #44403c;">
            • Valid for <strong>10 minutes</strong> (maximum 5 attempts).<br/>
            • Never share this code with anyone.<br/>
            • If you didn&apos;t request a reset, ignore this email safely.
          </p>
        </div>
      </div>
    `,
  });
}
