import { NextResponse } from 'next/server';
import { getDashboardStats } from '@/lib/data-store';
import { requireAdminAuth } from '@/lib/security';

export async function GET(request: Request) {
  const auth = requireAdminAuth(request, ['owner', 'admin', 'staff', 'cashier']);
  if ('response' in auth) return auth.response;

  try {
    const stats = await getDashboardStats();
    return NextResponse.json({ success: true, data: stats });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch admin stats' },
      { status: 500 }
    );
  }
}
