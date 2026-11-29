import { NextResponse } from 'next/server';
import { getDashboardStats } from '@/lib/data-store';

export async function GET() {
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
