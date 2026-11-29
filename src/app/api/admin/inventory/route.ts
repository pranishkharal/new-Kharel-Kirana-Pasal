import { NextResponse } from 'next/server';
import { getInventoryLogs, adjustProductStock } from '@/lib/data-store';
import { StockMovementType } from '@/types';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('productId') || undefined;
    const limit = parseInt(searchParams.get('limit') || '100', 10);

    const logs = await getInventoryLogs(productId, limit);
    return NextResponse.json({ success: true, count: logs.length, data: logs });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch inventory logs' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { productId, changeQuantity, movementType, notes, performedBy } = body;

    if (!productId || changeQuantity === undefined || !movementType) {
      return NextResponse.json(
        { success: false, message: 'productId, changeQuantity and movementType are required' },
        { status: 400 }
      );
    }

    const result = await adjustProductStock(
      productId,
      Number(changeQuantity),
      movementType as StockMovementType,
      notes || 'Manual stock adjustment',
      performedBy || 'owner'
    );

    return NextResponse.json({ success: true, data: result });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to adjust stock' },
      { status: 400 }
    );
  }
}
