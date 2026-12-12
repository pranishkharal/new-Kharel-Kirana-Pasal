import { NextResponse } from 'next/server';
import { getCustomerLedgers } from '@/lib/data-store';
import { requireAdminAuth } from '@/lib/security';
import { sanitizeText } from '@/lib/sanitize';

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
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to load customer payment ledger' },
      { status: 500 }
    );
  }
}
