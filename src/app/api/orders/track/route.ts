import { NextResponse } from 'next/server';
import { trackOrders } from '@/lib/data-store';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query =
      searchParams.get('query') ||
      searchParams.get('number') ||
      searchParams.get('phone');

    if (!query || !query.trim()) {
      return NextResponse.json(
        { success: false, message: 'Order number or 10-digit phone number is required.' },
        { status: 400 }
      );
    }

    const orders = await trackOrders(query);
    if (!orders || orders.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: `No order found for "${query.trim()}". Please check your Order Number (e.g. NKP-2026-0001) or 10-digit phone number.`,
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: orders[0],
      orders,
      count: orders.length,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Error tracking order' },
      { status: 500 }
    );
  }
}
