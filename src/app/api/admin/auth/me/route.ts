import { NextResponse } from 'next/server';
import { getAdminSessionFromRequest, isSetupNeeded } from '@/lib/security';
import { isGmailConfigured } from '@/lib/mailer';

export async function GET(request: Request) {
  const needsSetup = isSetupNeeded();
  const gmailRecoveryEnabled = isGmailConfigured();
  const session = getAdminSessionFromRequest(request);

  if (!session) {
    return NextResponse.json({
      success: true,
      authenticated: false,
      needsSetup,
      gmailRecoveryEnabled,
      user: null,
    });
  }

  return NextResponse.json({
    success: true,
    authenticated: true,
    needsSetup: false,
    gmailRecoveryEnabled,
    user: {
      id: session.sub,
      username: session.username,
      full_name: session.full_name,
      role: session.role,
      email: session.email ?? null,
    },
  });
}
