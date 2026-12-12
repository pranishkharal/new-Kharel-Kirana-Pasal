import { NextResponse } from 'next/server';
import { trackOrders } from '@/lib/data-store';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { getAdminSessionFromRequest, signReceiptToken } from '@/lib/security';
import { maskCustomerName, maskPhoneNumber, sanitizeText } from '@/lib/sanitize';

export async function GET(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`track_order:${ip}`, 20, 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { success: false, message: 'Too many tracking requests. Please wait a minute.' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSeconds) } }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const query = sanitizeText(
      searchParams.get('query') ||
        searchParams.get('number') ||
        searchParams.get('phone'),
      40
    );

    if (!query) {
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
          message: `No order found for "${query}". Please check your Order Number (e.g. NKP-2026-0001) or 10-digit phone number.`,
        },
        { status: 404 }
      );
    }

    const adminSession = getAdminSessionFromRequest(request);
    const searchedByFullPhone = query.replace(/\D/g, '').length >= 10;

    // Privacy-minimized DTO: mask personal PII on unauthenticated public lookup
    const safeOrders = orders.map((order) => {
      const canSeeReceipt = Boolean(adminSession) || searchedByFullPhone;
      return {
        ...order,
        customer_name: adminSession ? order.customer_name : maskCustomerName(order.customer_name),
        customer_phone: adminSession ? order.customer_phone : maskPhoneNumber(order.customer_phone),
        customer_notes: adminSession ? order.customer_notes : undefined,
        ...(canSeeReceipt ? { receipt_token: signReceiptToken(order.id) } : {}),
      };
    });

    return NextResponse.json({
      success: true,
      data: safeOrders[0],
      orders: safeOrders,
      count: safeOrders.length,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Error tracking order' },
      { status: 500 }
    );
  }
}
