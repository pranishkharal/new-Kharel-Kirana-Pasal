import { NextResponse } from 'next/server';
import { getOrderById, updateOrderStatus, recordOrderPayment } from '@/lib/data-store';
import { OrderStatus, PaymentStatus } from '@/types';
import {
  getAdminSessionFromRequest,
  logSecurityEvent,
  requireAdminAuth,
  verifyReceiptToken,
} from '@/lib/security';
import { getClientIp } from '@/lib/rate-limit';
import { sanitizeText } from '@/lib/sanitize';
import { currentCustomer } from '@/lib/customer';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const receiptToken = searchParams.get('token');

    const session = getAdminSessionFromRequest(request);
    const hasReceiptAccess = verifyReceiptToken(id, receiptToken);

    if (!session && !hasReceiptAccess) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized access to order details.' },
        { status: 401 }
      );
    }

    const order = await getOrderById(id);
    if (!order || (!session && order.customer_id && order.customer_id !== currentCustomer(request)?.id)) {
      return NextResponse.json(
        { success: false, message: 'Order not found' },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, data: order });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Error fetching order' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = requireAdminAuth(request, ['owner', 'admin', 'staff', 'cashier']);
  if ('response' in auth) return auth.response;

  try {
    const { id } = await params;
    const body = await request.json();

    let updatedOrder = null;

    if (body.status) {
      const validStatuses: OrderStatus[] = [
        'pending',
        'confirmed',
        'preparing',
        'ready_for_pickup',
        'completed',
        'cancelled',
      ];
      if (!validStatuses.includes(body.status)) {
        return NextResponse.json(
          { success: false, message: 'Invalid order status' },
          { status: 400 }
        );
      }

      updatedOrder = await updateOrderStatus(
        id,
        body.status as OrderStatus,
        sanitizeText(body.notes, 200),
        `${auth.session.username} (${auth.session.role})`
      );
    }

    if (body.payment_status) {
      const validPayments: PaymentStatus[] = [
        'unpaid',
        'pending_verification',
        'paid',
        'refunded',
      ];
      if (!validPayments.includes(body.payment_status)) {
        return NextResponse.json(
          { success: false, message: 'Invalid payment status' },
          { status: 400 }
        );
      }

      updatedOrder = await recordOrderPayment(
        id,
        body.payment_status as PaymentStatus,
        `${auth.session.username} (${auth.session.role})`
      );

      logSecurityEvent({
        event: 'ORDER_PAYMENT_UPDATED',
        actor: auth.session.username,
        ip: getClientIp(request),
        details: `Order ${updatedOrder.order_number} payment marked ${body.payment_status}.`,
        severity: 'info',
      });
    }

    if (!updatedOrder) {
      return NextResponse.json(
        { success: false, message: 'No valid update field provided (status or payment_status)' },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, data: updatedOrder });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to update order' },
      { status: 400 }
    );
  }
}
