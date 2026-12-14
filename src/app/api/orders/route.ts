import { NextResponse } from 'next/server';
import { placePickupOrder, getAllOrders } from '@/lib/data-store';
import { OrderStatus } from '@/types';
import {
  isSameOriginRequest,
  requireAdminAuth,
  signReceiptToken,
} from '@/lib/security';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { sanitizeText } from '@/lib/sanitize';
import { currentCustomer } from '@/lib/customer';
import { maxOrderProducts, maxProductUnits } from '@/lib/packs';

export async function GET(request: Request) {
  const auth = requireAdminAuth(request, ['owner', 'admin', 'staff', 'cashier']);
  if ('response' in auth) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const status = (searchParams.get('status') as OrderStatus) || undefined;
    const search = sanitizeText(searchParams.get('search'), 100) || undefined;

    const orders = await getAllOrders({ status, search });
    return NextResponse.json({ success: true, count: orders.length, data: orders });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const customer = currentCustomer(request);
  if (!customer) {
    return NextResponse.json({ success: false, message: 'Sign in with Google or your phone number before ordering.' }, { status: 401 });
  }
  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      { success: false, message: 'Cross-site order submission blocked.' },
      { status: 403 }
    );
  }

  const ip = getClientIp(request);
  const rl = checkRateLimit(`place_order:${ip}`, 10, 5 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        success: false,
        message: 'Too many order submissions. Please wait a few minutes or call 9848113881.',
      },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSeconds) } }
    );
  }

  try {
    const body = await request.json();

    if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > maxOrderProducts) {
      return NextResponse.json(
        { success: false, message: 'Invalid order items list.' },
        { status: 400 }
      );
    }

    const sanitizedItems = body.items.map((it: any) => {
      const qty = Number(it.quantity);
      if (!Number.isInteger(qty) || qty < 1 || qty > maxProductUnits) {
        throw new Error('Item quantity must be an integer between 1 and 500.');
      }
      return {
        product_id: sanitizeText(it.product_id, 64),
        quantity: qty,
      };
    });

    const sanitizedPayload = {
      customer_id: customer.id,
      customer_email: customer.email,
      customer_name: sanitizeText(body.customer_name, 80),
      customer_phone: sanitizeText(body.customer_phone, 20),
      customer_notes: sanitizeText(body.customer_notes, 300) || undefined,
      payment_method: body.payment_method,
      payment_bank_name: sanitizeText(body.payment_bank_name, 60) || undefined,
      payment_reference: sanitizeText(body.payment_reference, 60) || undefined,
      items: sanitizedItems,
    };

    const order = await placePickupOrder(sanitizedPayload);
    const receipt_token = signReceiptToken(order.id);

    return NextResponse.json(
      { success: true, data: { ...order, receipt_token } },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to place order' },
      { status: 400 }
    );
  }
}
