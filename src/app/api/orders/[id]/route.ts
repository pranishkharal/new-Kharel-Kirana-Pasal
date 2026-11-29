import { NextResponse } from 'next/server';
import { getOrderById, updateOrderStatus, recordOrderPayment } from '@/lib/data-store';
import { OrderStatus, PaymentStatus } from '@/types';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const order = await getOrderById(id);
    if (!order) {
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
  try {
    const { id } = await params;
    const body = await request.json();

    let updatedOrder = null;

    if (body.status) {
      updatedOrder = await updateOrderStatus(
        id,
        body.status as OrderStatus,
        body.notes,
        body.updated_by || 'staff'
      );
    }

    if (body.payment_status) {
      updatedOrder = await recordOrderPayment(
        id,
        body.payment_status as PaymentStatus,
        body.updated_by || 'cashier'
      );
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
