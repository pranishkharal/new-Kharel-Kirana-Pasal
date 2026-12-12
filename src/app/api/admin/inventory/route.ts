import { NextResponse } from 'next/server';
import { getInventoryLogs, adjustProductStock } from '@/lib/data-store';
import { StockMovementType } from '@/types';
import { logSecurityEvent, requireAdminAuth } from '@/lib/security';
import { getClientIp } from '@/lib/rate-limit';
import { sanitizeText } from '@/lib/sanitize';

export async function GET(request: Request) {
  const auth = requireAdminAuth(request, ['owner', 'admin', 'staff']);
  if ('response' in auth) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const productId = sanitizeText(searchParams.get('productId'), 64) || undefined;
    const limit = Math.min(200, Math.max(1, parseInt(searchParams.get('limit') || '100', 10) || 100));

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
  const auth = requireAdminAuth(request, ['owner', 'admin', 'staff']);
  if ('response' in auth) return auth.response;

  try {
    const body = await request.json();
    const productId = sanitizeText(body.productId, 64);
    const changeQuantity = Number(body.changeQuantity);
    const movementType = body.movementType as StockMovementType;
    const notes = sanitizeText(body.notes, 200) || 'Manual stock adjustment';

    if (!productId || !Number.isInteger(changeQuantity) || changeQuantity === 0 || !movementType) {
      return NextResponse.json(
        { success: false, message: 'Valid productId, integer changeQuantity, and movementType are required' },
        { status: 400 }
      );
    }

    const result = await adjustProductStock(
      productId,
      changeQuantity,
      movementType,
      notes,
      `${auth.session.username} (${auth.session.role})`
    );

    logSecurityEvent({
      event: 'INVENTORY_ADJUSTED',
      actor: auth.session.username,
      ip: getClientIp(request),
      details: `Adjusted stock for "${result.product.name}" by ${changeQuantity} (${movementType}).`,
      severity: 'info',
    });

    return NextResponse.json({ success: true, data: result });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to adjust stock' },
      { status: 400 }
    );
  }
}
