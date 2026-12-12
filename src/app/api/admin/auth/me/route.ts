import { NextResponse } from 'next/server';
import { getAdminSessionFromRequest, isSetupNeeded } from '@/lib/security';

export async function GET(request: Request) {
  const needsSetup = isSetupNeeded();
  const session = getAdminSessionFromRequest(request);

  if (!session) {
    return NextResponse.json({
      success: true,
      authenticated: false,
      needsSetup,
      user: null,
    });
  }

  return NextResponse.json({
    success: true,
    authenticated: true,
    needsSetup: false,
    user: {
      id: session.sub,
      username: session.username,
      full_name: session.full_name,
      role: session.role,
    },
  });
}
